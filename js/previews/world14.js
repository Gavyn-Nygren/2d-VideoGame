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
  const PW14T = { V: 120, L: 960, pics: {} };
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
  // Pip rides Zippy, Bo rides Noodle (the level's own raptor art, smaller). Two halves of 3.5 s: the raptor behind
  // hops up for a floating speed egg and DASHES past to lead; then the other one does the same. A log to hop in the
  // first half, a low branch to duck in the second. Everything that scrolls repeats exactly every 7 s, so there's no seam.
  const pw14rDino = [
    { body: '#ffcf4a', dark: '#d98f1f', stripe: '#ff8a3d', belly: '#fff2bf', feather: '#ff6b4a', featherDk: '#c8442c' },
    { body: '#b9a0ff', dark: '#7a5fd0', stripe: '#8a6ee8', belly: '#f1e9ff', feather: '#5b95ff', featherDk: '#2f5fc4' },
  ];
  const pw14rK = {
    dirt: '#b07a44', dirtDk: '#946233', dirtDk2: '#7d522b', grass: '#7ccf4f', grassDk: '#3f8f3a', grassHi: '#a8e86e',
    bark: '#8a5a32', barkDk: '#6a4224', leaf: '#4f9a3f', leafHi: '#6fbf4a', leafDk: '#3a7a30', hat: '#ecd9a4', hatDk: '#bfa46a',
    egg: '#fff4d6', eggSpot: '#3fb8a8', eggSpot2: '#ff9a3d',
  };
  // loop, half, trail speed (px/s), trail height, where the leader and the chaser run, the chaser's lag behind the leader
  const pw14rL = 7, pw14rHalf = 3.5, pw14rSp = 120, pw14rGy = 150, pw14rFront = 196, pw14rBack = 114;
  const pw14rLag = (pw14rFront - pw14rBack) / pw14rSp;
  const pw14rTAU = Math.PI * 2;
  // a speed egg (the level's: a zig-zag stripe and spots)
  const pw14rEgg = (v, x, y, s) => {
    const ctx = v.ctx, K = pw14rK;
    ctx.fillStyle = '#c8b48a'; ctx.beginPath(); ctx.ellipse(x, y + 0.8 * s, 9.6 * s, 12.6 * s, 0, 0, pw14rTAU); ctx.fill();
    ctx.fillStyle = K.egg; ctx.beginPath(); ctx.ellipse(x, y, 9 * s, 12 * s, 0, 0, pw14rTAU); ctx.fill();
    ctx.strokeStyle = K.eggSpot2; ctx.lineWidth = 2.2 * s; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y + s); ctx.lineTo(x - 4 * s, y - 3 * s); ctx.lineTo(x, y + 2 * s); ctx.lineTo(x + 4 * s, y - 3 * s); ctx.lineTo(x + 8 * s, y + s); ctx.stroke();
    ctx.fillStyle = K.eggSpot;
    for (const [dx, dy, r] of [[-3, -7, 1.8], [4, -8, 1.3], [2, 7, 1.8], [-5, 6, 1.2]]) { v.circle(x + dx * s, y + dy * s, r * s); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - 3.5 * s, y - 5 * s, 2 * s, 3.4 * s, -0.3, 0, pw14rTAU); ctx.fill();
  };
  // a raptor and its rider, feet at (x, y), drawn like the level's (raptorDrawRider) at scale s.
  // o: ph (leg cycle), air, duck 0..1, dash 0..1, mood ('happy' | 'wow'), egg (an egg floats over the rider), gy (trail under it)
  const pw14rRider = (v, id, x, y, o) => {
    const ctx = v.ctx, D = pw14rDino[id], K = pw14rK, ink = v.c.ink, s = o.s || 0.62;
    const col = id ? v.c.bo : v.c.pip, dk = id ? v.c.boDark : v.c.pipDark;
    const air = !!o.air, dK = o.duck || 0, ph = o.ph, dash = o.dash || 0, wow = o.mood === 'wow';
    const bob = air ? 0 : Math.abs(Math.sin(ph)) * 3;
    const hh = v.clamp((o.gy - y) / 70, 0, 0.7);
    ctx.fillStyle = 'rgba(28,26,54,' + (0.22 * (1 - hh)) + ')'; ctx.beginPath(); ctx.ellipse(x + 1, o.gy, 19 * (1 - hh * 0.5), 3.2, 0, 0, pw14rTAU); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (dash > 0) { // the dash: a warm aura and speed lines
      ctx.globalAlpha = dash;
      ctx.fillStyle = 'rgba(255,197,61,0.3)'; ctx.beginPath(); ctx.ellipse(0, -28, 54, 31, 0, 0, pw14rTAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,248,214,0.95)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (const oy of [-48, -30, -12]) { const len = 34 + v.rand(Math.floor(v.t * 18) * 7 + oy + 60) * 34; ctx.beginPath(); ctx.moveTo(-62, oy); ctx.lineTo(-62 - len, oy); ctx.stroke(); }
      ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
    }
    const hipX = -4, hipY = -30 + dK * 9 + bob;
    const leg = (k, isNear) => { // thigh, shin, toes and a little claw (running cycle, tucked in the air)
      const a = ph + k * Math.PI;
      let fx, fy;
      if (air) { fx = hipX + 8 + (k ? -6 : 4); fy = hipY + 20; } else { fx = hipX + 6 + Math.cos(a) * 15; fy = -Math.max(0, Math.sin(a)) * 11; }
      const kx = (hipX + 4 + fx) / 2 + 8, ky = (hipY + 4 + fy) / 2 - 2;
      ctx.strokeStyle = isNear ? D.body : D.dark; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(hipX + 4, hipY + 2); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx - 3, fy - 4); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.strokeStyle = isNear ? D.dark : '#5a4a3a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(fx - 2, fy); ctx.lineTo(fx + 9, fy); ctx.moveTo(fx, fy - 1); ctx.quadraticCurveTo(fx + 4, fy - 9, fx + 7, fy - 6); ctx.stroke();
      ctx.lineCap = 'butt';
    };
    leg(1, false);
    // the tail with its feather tuft, the body, the belly and back stripes
    const wag = Math.sin(ph * 0.5 + id) * 5 - (air ? 6 : 0);
    ctx.fillStyle = D.body; ctx.beginPath(); ctx.moveTo(hipX - 12, hipY - 12); ctx.quadraticCurveTo(hipX - 36, hipY - 18 + wag * 0.4, hipX - 56, hipY - 18 + wag); ctx.quadraticCurveTo(hipX - 36, hipY - 4 + wag * 0.3, hipX - 10, hipY + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = D.feather; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(hipX - 58 - k * 2, hipY - 20 + wag + (k - 1) * 5, 9, 3.4, (k - 1) * 0.35, 0, pw14rTAU); ctx.fill(); }
    ctx.fillStyle = D.body; ctx.beginPath(); ctx.ellipse(hipX + 2, hipY - 4, 24, 13 - dK * 2, -0.08 - dK * 0.05, 0, pw14rTAU); ctx.fill();
    ctx.fillStyle = D.belly; ctx.beginPath(); ctx.ellipse(hipX + 6, hipY + 2, 15, 6, -0.1, 0, pw14rTAU); ctx.fill();
    ctx.strokeStyle = D.stripe; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const sx = hipX - 14 + k * 9; ctx.beginPath(); ctx.moveTo(sx, hipY - 15); ctx.lineTo(sx + 3, hipY - 9); ctx.stroke(); }
    ctx.lineCap = 'butt';
    leg(0, true);
    // the neck and head (low and forward when ducking or dashing)
    const low = Math.max(dK, dash), hx = hipX + 34 + low * 8, hy = hipY - 26 + low * 18 - (dK > dash ? dK * 9 : 0);
    ctx.strokeStyle = D.body; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hipX + 16, hipY - 6); ctx.quadraticCurveTo(hipX + 24, hipY - 14, hx - 4, hy + 4); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = D.feather; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(hx - 10 - k * 4, hy - 9 + k * 3, 7, 3, -0.9 - k * 0.2, 0, pw14rTAU); ctx.fill(); }
    ctx.fillStyle = D.body; ctx.beginPath(); ctx.ellipse(hx, hy, 13, 10, 0, 0, pw14rTAU); ctx.fill();
    v.rr(hx, hy - 6, 17, 12, 6); ctx.fill(); // the snout
    ctx.fillStyle = D.belly; v.rr(hx + 2, hy + 1, 15, 5, 3); ctx.fill();
    const big = wow ? 1.25 : 1;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(hx + 2, hy - 3, 4.6 * big, 5.2 * big, 0, 0, pw14rTAU); ctx.fill();
    ctx.fillStyle = ink; v.circle(hx + 3.6, hy - 2.6, 2.6); ctx.fill(); ctx.fillStyle = '#fff'; v.circle(hx + 4.4, hy - 3.8, 1); ctx.fill();
    ctx.fillStyle = ink; v.circle(hx + 14, hy - 3, 1); ctx.fill(); // nostril
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
    if (dash > 0.3 || wow) { ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.arc(hx + 9, hy + 2, 4.5, 0, Math.PI); ctx.fill(); ctx.beginPath(); ctx.arc(hx + 9, hy + 2, 4.5, 0, Math.PI); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(hx + 4, hy + 2.5); ctx.quadraticCurveTo(hx + 10, hy + 5.5, hx + 16, hy + 1.5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,120,140,0.5)'; v.circle(hx - 2, hy + 3, 2.6); ctx.fill();
    // a little feathered arm, flapping
    ctx.save(); ctx.translate(hipX + 18, hipY - 4); ctx.rotate(0.6 + Math.sin(ph * 2) * 0.4);
    ctx.fillStyle = D.feather; ctx.beginPath(); ctx.ellipse(6, 0, 9, 3.5, 0, 0, pw14rTAU); ctx.fill(); ctx.fillStyle = D.featherDk; ctx.beginPath(); ctx.ellipse(9, 2, 5, 2, 0, 0, pw14rTAU); ctx.fill();
    ctx.restore();
    // the saddle and the rider in a safari hat, holding the reins (hugging low when ducking)
    const sx = hipX - 2, sy = hipY - 14;
    ctx.fillStyle = col; v.rr(sx - 12, sy - 1, 24, 6, 3); ctx.fill();
    ctx.fillStyle = '#8a5a32'; v.rr(sx - 9, sy - 4, 18, 6, 3); ctx.fill();
    const hug = low, rx = sx + hug * 5, ry = sy - 12 + hug * 4, rw = 18, rh = 20 - hug * 5;
    ctx.strokeStyle = '#6a4224'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx + 8, ry + 2); ctx.quadraticCurveTo(hx - 8, hy + 10, hx - 4, hy + 4); ctx.stroke();
    if (id === 1) { ctx.fillStyle = col; ctx.strokeStyle = dk; ctx.lineWidth = 1.8; v.circle(rx - 6, ry - rh / 2 + 1, 3.6); ctx.fill(); ctx.stroke(); v.circle(rx + 6, ry - rh / 2 + 1, 3.6); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = col; ctx.strokeStyle = dk; ctx.lineWidth = 2;
    v.rr(rx - rw / 2, ry - rh / 2, rw, rh, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; v.rr(rx - rw / 2 + 2, ry - rh / 2 + 2, 6, 6, 3); ctx.fill();
    ctx.fillStyle = col; v.circle(rx + 9, ry + 3, 3); ctx.fill(); ctx.stroke(); // a hand on the reins
    const ey = ry - 2;
    for (const ex of [2, 7]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(rx + ex, ey, 2.4 * big, 3 * big, 0, 0, pw14rTAU); ctx.fill(); ctx.fillStyle = ink; v.circle(rx + ex + 0.9, ey + 0.4, 1.3); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,120,140,0.5)'; v.circle(rx + 8.5, ey + 4.5, 1.8); ctx.fill();
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.2;
    if (wow) { ctx.beginPath(); ctx.ellipse(rx + 4.5, ey + 5, 1.4, 1.8, 0, 0, pw14rTAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(rx + 4.5, ey + 4, 2.2, 0.2, Math.PI - 0.2); ctx.stroke(); }
    const ht = ry - rh / 2 - 1; // the safari hat (Pip's sprout pokes out of the top)
    ctx.fillStyle = K.hatDk; ctx.beginPath(); ctx.ellipse(rx + 1, ht + 1, 13, 3.2, -0.05, 0, pw14rTAU); ctx.fill();
    ctx.fillStyle = K.hat; ctx.beginPath(); ctx.ellipse(rx, ht - 1, 9.5, 8, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(rx - 9.5, ht - 3, 19, 2.6);
    if (id === 0) { ctx.strokeStyle = '#3f8f5c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(rx, ht - 9); ctx.lineTo(rx + 1, ht - 13); ctx.stroke(); ctx.fillStyle = '#5cc27f'; ctx.beginPath(); ctx.ellipse(rx + 4.5, ht - 14, 4.6, 2.3, -0.5, 0, pw14rTAU); ctx.fill(); }
    ctx.restore();
    if (o.egg) pw14rEgg(v, x + 18 * s / 0.62, y - 60 * s / 0.62 + Math.sin(v.t * pw14rTAU) * 2, 0.55);
  };
  // the jungle behind the trail: sunset sky, the sleepy volcano, a pterodactyl, hills, palms and round trees
  const pw14rScene = (v, t) => {
    const ctx = v.ctx, K = pw14rK, gy = pw14rGy, scroll = t * pw14rSp;
    const g = ctx.createLinearGradient(0, 0, 0, v.H);
    g.addColorStop(0, '#f6a85e'); g.addColorStop(0.45, '#ffd08a'); g.addColorStop(1, '#fff1c9');
    ctx.fillStyle = g; ctx.fillRect(0, 0, v.W, v.H);
    const gl = ctx.createRadialGradient(252, 52, 10, 252, 52, 62);
    gl.addColorStop(0, 'rgba(255,240,180,0.7)'); gl.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = gl; v.circle(252, 52, 62); ctx.fill();
    v.fillCircle(252, 52, 19, '#fff3c0');
    // the volcano, puffing little smoke clouds
    const vx = 88, vt = 66;
    ctx.fillStyle = '#c99a7a'; ctx.beginPath(); ctx.moveTo(vx - 80, 132); ctx.lineTo(vx - 18, vt); ctx.quadraticCurveTo(vx, vt - 4, vx + 18, vt); ctx.lineTo(vx + 80, 132); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dcae8a'; ctx.beginPath(); ctx.moveTo(vx - 18, vt); ctx.quadraticCurveTo(vx, vt - 4, vx + 18, vt); ctx.lineTo(vx + 9, vt + 13); ctx.lineTo(vx - 3, vt + 7); ctx.lineTo(vx - 12, vt + 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,140,90,0.45)'; ctx.beginPath(); ctx.ellipse(vx, vt - 1, 14, 2.6, 0, 0, pw14rTAU); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const k = v.phase(t, pw14rL, i * pw14rL / 4), py = vt - 6 - k * 50, px = vx + Math.sin(k * 5 + i) * 5 + k * 13;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - k)) + ')';
      v.circle(px, py, 4 + k * 9); ctx.fill(); v.circle(px + 5 + k * 4, py + 2, 3 + k * 7); ctx.fill();
    }
    // a pterodactyl gliding by, far away
    { const px = 360 - v.phase(t, pw14rL) * 420, py = 34 + Math.sin(t * pw14rTAU / pw14rL * 2) * 5, f = Math.sin(t * pw14rTAU * 2) * 3;
      ctx.strokeStyle = 'rgba(120,80,70,0.55)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - 10, py - f); ctx.quadraticCurveTo(px - 4, py - 4, px, py); ctx.quadraticCurveTo(px + 4, py - 4, px + 10, py - f); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 5, py - 1); ctx.stroke(); ctx.lineCap = 'butt'; }
    // far hills (still), then a jungle line that drifts slowly (4 shapes, 42 px apart: 168 px every loop)
    ctx.fillStyle = v.c.hillFar; ctx.beginPath(); ctx.moveTo(0, v.H);
    for (let x = 0; x <= v.W; x += 8) ctx.lineTo(x, 112 + Math.sin(x * 0.014 + 1.2) * 9 + Math.sin(x * 0.045) * 3);
    ctx.lineTo(v.W, v.H); ctx.fill();
    ctx.fillStyle = v.c.hillNear;
    const off1 = (scroll * 0.2) % 168;
    for (let i = -1; i * 42 - off1 < v.W + 30; i++) {
      const x = i * 42 - off1, k = ((i % 4) + 4) % 4, hgt = [26, 18, 32, 22][k];
      if (k % 2 === 0) { // a palm
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, 134); ctx.quadraticCurveTo(x - 4, 134 - hgt * 0.6, x + 2, 130 - hgt); ctx.stroke();
        for (let j = 0; j < 5; j++) { const a = -2.6 + j * 0.55; ctx.beginPath(); ctx.ellipse(x + 2 + Math.cos(a) * 8, 130 - hgt + Math.sin(a) * 4 + 3, 9, 2.6, a, 0, pw14rTAU); ctx.fill(); }
      } else { v.circle(x, 132 - hgt * 0.6, 10 + hgt * 0.3); ctx.fill(); v.circle(x + 11, 134 - hgt * 0.45, 8 + hgt * 0.25); ctx.fill(); }
    }
    ctx.fillRect(0, 128, v.W, gy - 126);
    // trees next to the trail (4 kinds, 105 px apart: 420 px every loop)
    const off2 = (scroll * 0.5) % 420, base = gy + 1;
    for (let i = -1; i * 105 - off2 < v.W + 30; i++) {
      const sx = i * 105 - off2 + 30, k = ((i % 4) + 4) % 4;
      if (k === 0 || k === 2) { // a tall palm with coconuts
        const th = k ? 66 : 76;
        ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx, base); ctx.quadraticCurveTo(sx + 8, base - th * 0.6, sx + 2, base - th); ctx.stroke(); ctx.lineCap = 'butt';
        ctx.fillStyle = '#4f9a3f';
        for (let j = 0; j < 6; j++) { const a = -Math.PI + j * 0.62 + Math.sin(t * pw14rTAU / pw14rL * 3 + i) * 0.05; ctx.beginPath(); ctx.ellipse(sx + 2 + Math.cos(a) * 12, base - th + Math.sin(a) * 5 + 4, 13, 3.2, a, 0, pw14rTAU); ctx.fill(); }
        ctx.fillStyle = '#8a5a32'; v.circle(sx + 1, base - th + 3, 2.4); ctx.fill(); v.circle(sx + 4, base - th + 4, 2); ctx.fill();
      } else if (k === 1) { // a round jungle tree with pink flowers
        ctx.fillStyle = K.barkDk; ctx.fillRect(sx - 3.5, base - 34, 7, 34);
        ctx.fillStyle = K.leafDk; v.circle(sx, base - 38, 18); ctx.fill();
        ctx.fillStyle = K.leaf; v.circle(sx - 9, base - 41, 13); ctx.fill(); v.circle(sx + 10, base - 37, 12); ctx.fill();
        ctx.fillStyle = '#ff8fa8'; for (let j = 0; j < 4; j++) { v.circle(sx - 12 + j * 8, base - 42 + (j % 2) * 7, 1.8); ctx.fill(); }
      } else { // a clump of giant ferns
        ctx.fillStyle = '#4f9a3f';
        for (let j = 0; j < 7; j++) { const a = -Math.PI * 0.92 + j * 0.3; ctx.beginPath(); ctx.ellipse(sx + Math.cos(a) * 14, base - 4 + Math.sin(a) * 16, 14, 2.4, a, 0, pw14rTAU); ctx.fill(); }
        ctx.fillStyle = '#6fbf4a';
        for (let j = 0; j < 5; j++) { const a = -Math.PI * 0.85 + j * 0.34; ctx.beginPath(); ctx.ellipse(sx + Math.cos(a) * 10, base - 4 + Math.sin(a) * 11, 10, 1.8, a, 0, pw14rTAU); ctx.fill(); }
      }
    }
    // the dirt trail with pebbles, a little fossil and grassy tufts (20 and 30 slots: 840 px every loop)
    ctx.fillStyle = K.dirt; ctx.fillRect(0, gy, v.W, v.H - gy);
    ctx.fillStyle = K.dirtDk; ctx.fillRect(0, gy + 17, v.W, 7); ctx.fillStyle = K.dirtDk2; ctx.fillRect(0, gy + 30, v.W, v.H);
    const off3 = scroll % 840;
    for (let i = 0; i < 10; i++) {
      const slot = Math.floor(off3 / 42) + i, k = slot % 20, px = slot * 42 - off3 + v.rand(k + 40) * 26, py = gy + 8 + v.rand(k + 70) * 18;
      if (k === 7) { // a fossil bone
        ctx.strokeStyle = '#f0e2c0'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.lineTo(px + 5, py - 1.5); ctx.stroke(); ctx.lineCap = 'butt';
        ctx.fillStyle = '#f0e2c0'; for (const [dx, dy] of [[-5.5, -1], [-5.5, 1.2], [5.5, -2.6], [5.5, -0.4]]) { v.circle(px + dx, py + dy, 1.6); ctx.fill(); }
      } else { ctx.fillStyle = v.rand(k + 90) < 0.5 ? 'rgba(80,50,30,0.35)' : 'rgba(255,230,190,0.28)'; ctx.beginPath(); ctx.ellipse(px, py, 2.5 + v.rand(k + 110) * 2.5, 1.5 + v.rand(k + 130), 0, 0, pw14rTAU); ctx.fill(); }
    }
    ctx.fillStyle = K.grassDk; ctx.fillRect(0, gy - 1, v.W, 5);
    ctx.fillStyle = K.grass; ctx.fillRect(0, gy - 2, v.W, 4);
    ctx.fillStyle = K.grassHi; ctx.fillRect(0, gy - 2, v.W, 1.2);
    ctx.fillStyle = K.grass;
    for (let i = 0; i < 13; i++) {
      const slot = Math.floor(off3 / 28) + i, k = slot % 30, tx = slot * 28 - off3 + v.rand(k + 160) * 10;
      ctx.beginPath(); ctx.moveTo(tx - 3, gy - 1); ctx.lineTo(tx - 1, gy - 5 - v.rand(k + 190) * 2); ctx.lineTo(tx, gy - 1); ctx.lineTo(tx + 2, gy - 6); ctx.lineTo(tx + 3, gy - 1); ctx.fill();
    }
  };
  // a mossy log with a red mushroom on top (feet at gy, left end at x)
  const pw14rLog = (v, x, gy) => {
    const ctx = v.ctx, w = 30, h = 15;
    ctx.fillStyle = 'rgba(28,26,54,0.2)'; ctx.beginPath(); ctx.ellipse(x + w / 2, gy, w * 0.6, 2.5, 0, 0, pw14rTAU); ctx.fill();
    ctx.fillStyle = '#7a4a26'; v.rr(x, gy - h, w, h, 6); ctx.fill();
    ctx.fillStyle = '#9a6232'; v.rr(x + 1.5, gy - h + 1.5, w - 3, h - 5, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(60,34,16,0.45)'; ctx.lineWidth = 1; for (const yy of [-10, -6]) { ctx.beginPath(); ctx.moveTo(x + 4, gy + yy); ctx.lineTo(x + w - 8, gy + yy + 0.6); ctx.stroke(); }
    ctx.fillStyle = '#e0b07a'; ctx.beginPath(); ctx.ellipse(x + w - 3, gy - h / 2, 4, h / 2 - 0.5, 0, 0, pw14rTAU); ctx.fill();
    ctx.strokeStyle = '#b07a44'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(x + w - 3, gy - h / 2, 2, h / 4, 0, 0, pw14rTAU); ctx.stroke();
    const mx = x + 11;
    ctx.fillStyle = '#fff2d6'; ctx.fillRect(mx - 1, gy - h - 4.5, 2, 4.5);
    ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.ellipse(mx, gy - h - 4.5, 4.5, 3.4, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; v.circle(mx - 1.6, gy - h - 6, 0.8); ctx.fill(); v.circle(mx + 1.6, gy - h - 5.7, 0.7); ctx.fill();
  };
  // a low leafy branch bending down from the canopy (its underside at bot), drawn in front of the raptors
  const pw14rBranch = (v, x, bot, t) => {
    const ctx = v.ctx, K = pw14rK, w = 34;
    ctx.strokeStyle = K.barkDk; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + w + 26, -4); ctx.quadraticCurveTo(x + w + 22, bot - 24, x + w + 6, bot - 9); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = K.leafDk; for (let k = 0; k < 3; k++) { v.circle(x + w + 14 + k * 12, 6 + (k % 2) * 6, 13); ctx.fill(); }
    ctx.fillStyle = K.leaf; for (let k = 0; k < 3; k++) { v.circle(x + w + 8 + k * 14, -2 + (k % 2) * 5, 10); ctx.fill(); }
    ctx.fillStyle = K.barkDk; v.rr(x - 8, bot - 10, w + 18, 9, 4.5); ctx.fill();
    ctx.fillStyle = K.bark; v.rr(x - 7, bot - 10, w + 15, 6, 3); ctx.fill();
    for (let k = 0; k < 4; k++) { const lx = x + 2 + k * (w - 4) / 3, sw = Math.sin(t * pw14rTAU + k) * 0.15; ctx.fillStyle = k % 2 ? K.leaf : K.leafHi; ctx.beginPath(); ctx.ellipse(lx, bot - 2 + (k % 2), 6, 3.6, 0.3 + sw, 0, pw14rTAU); ctx.fill(); }
  };
  // a word that pops up and floats away over k = 0..1
  const pw14rWord = (v, str, x, y, k, col, size = 12) => {
    if (k <= 0 || k >= 1) return;
    const ctx = v.ctx, pop = k < 0.15 ? v.ease.back(k / 0.15) : 1;
    ctx.save(); ctx.globalAlpha *= k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.translate(x, y - k * 8); ctx.scale(pop, pop); v.label(str, 0, 0, size, col); ctx.restore();
  };
  definePreview('Raptor Race', {
    blurb: 'Ride racing raptors! Hop logs, duck branches, grab a speed egg and DASH past.',
    loop: pw14rL,
    still: 2.62,
    draw(v, t) {
      const ctx = v.ctx, gy = pw14rGy, Sp = pw14rSp, L = pw14rL, Hf = pw14rHalf, F = pw14rFront, Bk = pw14rBack;
      pw14rScene(v, t);
      const half = t < Hf ? 0 : 1, u = t - half * Hf, chaser = half ? 1 : 0;
      // where a thing that reaches the leader at time tp is now (wrapped, so things from the other half show up in time)
      const at = tp => { let d = tp - t; d = ((d + L / 2) % L + L) % L - L / 2; return F + Sp * d; };
      const logTp = 0.55, eggTp = 1.5, grabU = eggTp + pw14rLag, dash0 = 2.45, dash1 = 3.45;
      // the log (first half) and the branch (second half)
      pw14rLog(v, at(logTp) - 15, gy);
      // the floating speed eggs, one per half (glowing; gone once the chaser grabs it)
      for (const h of [0, 1]) {
        if (half === h && u >= grabU) continue;
        const ex = at(h * Hf + eggTp), ey = gy - 64 + Math.sin(t * pw14rTAU) * 3;
        if (ex < -20 || ex > v.W + 20) continue;
        ctx.fillStyle = 'rgba(255,215,90,' + (0.3 + 0.1 * Math.sin(t * pw14rTAU * 2)) + ')'; v.circle(ex, ey, 13); ctx.fill();
        pw14rEgg(v, ex, ey, 0.62);
        v.sparkle(ex + 8, ey - 8, v.phase(t, 0.875), '#fff6c8', 4);
      }
      // the two racers
      const words = [];
      const rider = id => {
        const isC = id === chaser, near = id ? 3 : -3, ph = t * 44 * Math.PI / L + id * 1.3;
        let x, y = gy + near, air = false, duck = 0, dash = 0, mood = 'happy', egg = false, extra = 0;
        const myTp = p => (isC ? p + pw14rLag : p);
        if (isC) {
          const k = v.ease.inOut(v.seg(u, dash0, dash1));
          x = v.lerp(Bk, F, k); extra = 4 * Math.PI * k;
          dash = Math.min(v.seg(u, dash0 - 0.05, dash0 + 0.1), 1 - v.seg(u, dash1 - 0.25, Hf));
          // hop up for the egg
          const gk = v.seg(u, grabU - 0.3, grabU + 0.3);
          if (gk > 0 && gk < 1) { y += v.hop(gk, 32); air = true; mood = 'wow'; }
          egg = u >= grabU && u < dash0;
          if (u >= grabU - 0.02 && u < grabU + 0.6) words.push(['Got it!', x + 2, gy - 96, v.seg(u, grabU - 0.02, grabU + 0.6), '#fff6c8']);
          if (u >= dash0) { words.push(['DASH!', x + 14, gy - 66, v.seg(u, dash0, dash0 + 0.85), v.c.gold, 15]); v.sparkle(x + 18, gy - 60, v.seg(u, dash0 - 0.05, dash0 + 0.3), '#fff6c8', 9); }
        } else {
          x = v.lerp(F, Bk, v.ease.inOut(v.seg(u, dash0 + 0.05, dash1 + 0.05)));
          if (u > dash0 + 0.15 && u < dash1 - 0.1) mood = 'wow';
        }
        // the log to hop (first half) or the branch to duck (second half)
        const pass = myTp(logTp);
        if (!half) {
          const hk = v.seg(u, pass - 0.27, pass + 0.27);
          if (hk > 0 && hk < 1) { y += v.hop(hk, 24); air = true; }
          if (u > pass - 0.15 && u < pass + 0.6) words.push(['Hop!', x + 4, gy - 72, v.seg(u, pass - 0.15, pass + 0.6), '#ffffff']);
        } else {
          duck = Math.min(v.seg(u, pass - 0.42, pass - 0.24), 1 - v.seg(u, pass + 0.2, pass + 0.38));
          if (u > pass - 0.3 && u < pass + 0.45) words.push(['Duck!', x + 4, gy - 72, v.seg(u, pass - 0.3, pass + 0.45), '#ffffff']);
        }
        pw14rRider(v, id, x, y, { ph: ph + extra, air, duck, dash, mood, egg, gy: gy + near });
      };
      rider(1 - chaser); rider(chaser); // the raptor behind (the one that dashes) is drawn on top
      pw14rBranch(v, at(Hf + logTp) - 17, gy - 43, t);
      for (const w of words) pw14rWord(v, w[0], w[1], w[2], w[3], w[4], w[5]);
      // a little face-off pill
      ctx.font = '700 10px "Atkinson Hyperlegible", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(28,26,54,0.78)'; v.rr(v.W / 2 - 38, 6, 76, 17, 8.5); ctx.fill();
      v.text('Pip', v.W / 2 - 20, 15, 10, v.c.pip, 'center', true); v.text('vs', v.W / 2, 15, 10, '#fff', 'center', true); v.text('Bo', v.W / 2 + 20, 15, 10, v.c.bo, 'center', true);
    },
  });
  // ----- END 14-4 Raptor Race preview -----
}
