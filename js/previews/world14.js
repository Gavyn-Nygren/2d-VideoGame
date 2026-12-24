/* Pip & Bo - Level previews for World 14 Dino Valley (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw14. The whole file is skipped when the preview engine isn't loaded yet.
   All four levels are hand-drawn, so everything here comes from the levels' own painters (DPEN, RAPTart), half their size. */
'use strict';

if (typeof definePreview === 'function') {
  // a painting of the world's own pen, kept: box = [left, up, right, down] in game px, k = how small it is shown
  const pw14Put = (v, key, box, x, y, k, fn, o) => v.pic(key, box, RAPTart.pen(fn), x, y, k, o);
  // the backdrop x card px along; it fades over into where it began while u goes from 0 to 1
  const pw14Scene = (v, name, x, back, u, y = 0) => { v.scene(name, x, { y }); if (u > 0) { v.ctx.save(); v.ctx.globalAlpha = u; v.scene(name, x - back, { y }); v.ctx.restore(); } };
  // the ground: L card px long and then the same again, in one of the looks of dino-ground.js. f(x) = its height in card px
  const pw14Hill = (L, a) => x => (Math.sin(x / L * 18.85) + 0.5 * Math.sin(x / L * 43.98 + 1) - 0.42) * a;
  function pw14Land(v, look, L, cam, y, f, h = 46) {
    const k = 0.5, W1 = L / k, x0 = -((cam % L + L) % L); for (const x of [x0, x0 + L]) if (x < 324 && x + L > -4) v.pic('land', [-4, -60, W1 + 4, h / k + 20], RAPTart.pen(c => {
      const t = DPEN.lookOf(look), g = q => f(q * k) / k, R = Brush.rng(5), soil = t.body === 'earth', P = Quill.path(q => { for (let X = -160; X <= W1 + 160; X += 8) q.lineTo(X, g(X) + (soil ? 0 : R(-1.4, 1.4))); q.lineTo(W1 + 160, h / k + 90); q.lineTo(-160, h / k + 90); q.closePath(); }), y0 = g(0), G = c.createLinearGradient(0, y0, 0, y0 + 90); G.addColorStop(0, rgbaOf(hexOf(t.deep), 0)); G.addColorStop(1, rgbaOf(hexOf(t.deep), 0.85));
      if (soil) { DPEN.skin(c, P, t.col, { seed: 4, scale: 0, w: 1.4, hatch: 0.4 }); for (let i = 0; i < W1 / 26; i++) { const X = R(16, W1 - 16); QB.rock(c, X, g(X) + R(34, 90), R(8, 22), { mid: t.stone }, i); } } else DPEN.rock(c, P, t.col, { seed: 4, B: 22, W: 46, big: 110, bev: 3, round: 0.8, tints: t.tints });
      c.save(); P.on(c); c.clip(); c.fillStyle = G; c.fillRect(-6, y0 - 60, W1 + 12, h / k + 80); c.restore(); if (t.top) QLand[t.top === 'grass' ? 'hillGrass' : t.top](c, g, t, -3, W1 + 3, false, false);
    }), x, y, k);
  }
  // where a thing of the way is on the card: X = its place along it
  const pw14At = (X, cam, L, back = 280) => ((X - cam + back) % L + L) % L - back;

  // ----- BEGIN 14-1 Egg Rescue preview -----
  // The chase in Red Canyon: Bo and Pip run with the egg on the leaf, a T. rex at their heels. They hop a log together,
  // fling the egg over a stone arch while they duck under it, and catch it again. The ground repeats every 960 px; the far
  // canyon fades over at the end of the loop.
  const PW14E = { V: 160, L: 960, gy: 146 };
  definePreview('Egg Rescue', {
    blurb: 'Carry a dinosaur egg home on one big leaf: over long necks, past geysers and away from a hungry T. rex!',
    loop: 6, still: 3.35,
    draw(v, t) {
      const ctx = v.ctx, { V, L, gy } = PW14E, cam = t * V, hill = pw14Hill(L, 1.6), hx = 176; pw14Scene(v, 'dinocanyon', cam * 0.75, L * 0.75, v.seg(t, 5.3, 6));
      const put = (key, X, box, fn, k = 0.5) => { const x = pw14At(X, cam, L); if (x > -120 && x < 440) pw14Put(v, key, box, x, gy + hill(X) + 1, k, fn); }; pw14Land(v, 'canyon', L, cam, gy, hill);
      for (const [X, s, n] of [[2, 62, 1], [300, 40, 2], [470, 46, 3], [880, 36, 4]]) put('rock' + n, X, [-60, -60, 60, 20], c => { DPEN.boulder(c, 0, 4, s, '#a4603f', n); QLand.tuft(c, s * 0.6, 4, 20, ['#6f5a30', '#9a8244', '#c9ad66'], n * 9); });
      for (const [X, n] of [[130, 1], [610, 2], [800, 3]]) put('cyc' + n, X, [-90, -120, 90, 16], c => DPEN.cycad(c, 0, 0, 66, { leaf: '#87904c' }, n)); put('bones', 4.7 * V + hx, [-120, -100, 130, 16], c => DPEN.bones(c, 0, 2, 92));
      put('log', 1.35 * V + hx, [-60, -60, 60, 14], c => DPEN.log(c, 27, 36, 3, { col: '#86604a', stub: 0, moss: 0 })); put('arch', 3.35 * V + hx, [-130, -150, 150, 24], c => DPEN.archway(c, 118, 62, 34, 1));
      // the T. rex
      const jaw = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI)), rx = 34 + Math.sin(t * Math.PI * 2 / 3) * 9; ctx.fillStyle = 'rgba(60,20,30,0.25)'; ctx.beginPath(); ctx.ellipse(rx - 10, gy + 2, 62, 5, 0, 0, 6.3); ctx.fill();
      ctx.save(); ctx.translate(rx, gy + 1); ctx.scale(0.46, 0.46); DINO.rex(ctx, { run: t * Math.PI * 3, jaw, t, mood: 'mad' }); ctx.restore();
      for (let i = 0; i < 9; i++) { const u = v.phase(t, 0.75, i / 9 * 0.75); ctx.globalAlpha = (1 - u) * 0.55; v.fillCircle(rx - 8 - u * 60 + (i % 3) * 22, gy - 3 - u * 16, 4 + u * 9, '#d9ab80'); } ctx.globalAlpha = 1;
      // the two of them, the leaf and the egg
      const hop = v.seg(t, 1.12, 1.62), duck = v.seg(t, 3.02, 3.16) * (1 - v.seg(t, 3.66, 3.82)), toss = v.seg(t, 2.92, 3.86), gap = 46, X = [hx + gap / 2, hx - gap / 2];
      const Y = X.map((x, i) => gy + v.hop(v.seg(t, i ? 1.2 : 1.05, i ? 1.7 : 1.55), 26)), hand = X.map((x, i) => Y[i] - 26 - (toss > 0 && toss < 0.12 ? 8 : 0) + duck * 12);
      const tilt = hand[0] - hand[1], sag = 4 + Math.sin(t * Math.PI * 6) * 1.2, mid = (hand[0] + hand[1]) / 2, ex = hx + tilt * 0.45, fly = toss > 0.06 && toss < 0.94, ey = fly ? mid - 16 - Math.sin((toss - 0.06) / 0.88 * Math.PI) * 74 : mid - 15 + sag - Math.abs(Math.sin(hop * Math.PI)) * 7;
      const egg = () => { ctx.save(); ctx.translate(fly ? hx : ex, ey); ctx.rotate(fly ? toss * 6.283 : tilt * 0.02 + Math.sin(t * Math.PI * 4) * 0.05); pw14Put(v, 'egg', [-32, -36, 32, 36], 0, 0, 0.5, c => DINO.egg(c, 23, { crack: 3 })); ctx.restore(); };
      const x0 = X[1] - 9, y0 = hand[1], x1 = X[0] + 9, y1 = hand[0], P = u => [(x0 + (x1 - x0) * u) * 2, (y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)) * 2], w = u => Math.pow(Math.sin(Math.min(1, u * 1.04) * 3.1416), 0.45), leaf = back => { ctx.save(); ctx.scale(0.5, 0.5); v.game(() => DPEN.bare(c => DPEN[back ? 'leafBack' : 'leafFront'](c, P, w))); ctx.restore(); };
      leaf(1); if (!fly) egg(); leaf(0);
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
      const ctx = v.ctx, TAU = Math.PI * 2, L = 720, cam = t * 120, gy = 160, hill = pw14Hill(L, 2.6); pw14Scene(v, 'dinoplain', cam * 0.8 + 100, L * 0.8, v.seg(t, 5.3, 6));
      // the burnt hills below, and the jets
      const put = (key, X, box, fn) => { const x = pw14At(X, cam, L, 220); if (x > -80 && x < 400) pw14Put(v, key, box, x, gy + hill(X) + 1, 0.5, fn); }; pw14Land(v, 'fire', L, cam, gy, hill, 30);
      for (const [X, s, n] of [[2, 60, 1], [150, 38, 2], [330, 48, 3], [430, 34, 4], [640, 44, 5]]) put('rock' + n, X, [-60, -60, 60, 20], c => DPEN.boulder(c, 0, 4, s, '#744339', n)); for (const [X, n] of [[90, 1], [390, 2], [600, 3]]) put('snag' + n, X, [-70, -150, 70, 16], c => DPEN.snag(c, 0, 4, 120, '#3f2b28', n));
      for (const [at, go] of [[1.15, 1.35], [3.9, 4.1]]) { const X = at * 120 + 96, x = pw14At(X, cam, L, 220), y = gy + hill(X), on = v.seg(t, go, go + 0.14) * (1 - v.seg(t, go + 0.85, go + 1.15)); if (x > 360) continue; put('vent', X, [-75, -46, 75, 24], c => DPEN.fireVent(c));
        if (on > 0) { v.glow(x, y - 50, 70, '#ff8a3a', 0.4 * on); ctx.save(); ctx.translate(x, y - 12); ctx.scale(0.5, 0.5); v.game(() => DPEN.flame(0, 0, 60, 214 * on, t * 1.5, { seed: at })); ctx.restore(); } }
      // the crew: five wingbeats a loop
      const b = (t / 1.2) % 1, beat = u => { u = (u + 1) % 1; return (u < 0.2 ? 1 - v.ease.inOut(u / 0.2) : v.ease.inOut((u - 0.2) / 0.8)) * 1.8 - 0.8; }, flap = beat(b), tip = beat(b - 0.05), X = 150 + Math.sin(t / 6 * TAU) * 14, Y = 56 - Math.sin((b - 0.1) * TAU) * 5, k = 0.5;
      const kick = v.seg(t, 2.05, 2.4) * (1 - v.seg(t, 2.6, 3.1)), sw = Math.sin(t / 6 * TAU * 3 + 0.9) * 0.34 * (1 - kick) + kick * 0.78, Lv = 58, bx = X + Math.sin(sw) * Lv, by = Y + 14 + Math.cos(sw) * Lv;
      // the chicks behind
      for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(X - 74 - i * 25 + Math.sin(t / 6 * TAU * 2 + i) * 3, Y - 6 + i * 9 + Math.sin(t / 6 * TAU * 4 + i * 2) * 4); ctx.scale(0.62, 0.62); DINO.chick(ctx, { hue: i, flap: Math.sin(t * TAU * 3 + i * 2), peep: Math.sin(t * TAU * 1.5 + i * 2) > 0.5, mood: '' }); ctx.restore(); }
      // vine
      const hx = bx - Math.sin(sw) * 12, hy = by - Math.cos(sw) * 12, mx = (X + 2 + hx) / 2 - Math.cos(t / 6 * TAU * 3 + 0.9) * 4 * (1 - kick), my = (Y + 14 + hy) / 2; ctx.save(); ctx.scale(0.5, 0.5); v.game(() => DPEN.rope([X * 2 + 4, Y * 2 + 28, mx * 2, my * 2, hx * 2, hy * 2], 3.4, { leaf: 34, size: 9, t })); ctx.restore();
      ctx.save(); ctx.translate(X, Y); ctx.rotate(-0.05 + flap * 0.03); const o = { flap, tip, fold: 0, head: Math.sin(t / 6 * TAU * 2) * 0.05, beak: kick > 0.5 ? 0.4 : 0, mood: 'happy', gaze: [0.5, kick * 0.5], shut: false }; ctx.save(); ctx.scale(k, k); DINO.petra(ctx, Object.assign({}, o, { part: -1 })); ctx.restore();
      ctx.save(); ctx.scale(k, k); DINO.petra(ctx, Object.assign({}, o, { part: 1 })); ctx.restore(); v.hero(0, -4, -7, { s: 0.6, face: 1, pose: 'sit', hands: [[9, -11], [12, -9]], shadow: false, vx: 0, air: false, mood: kick > 0.6 ? 'joy' : 'happy' }); ctx.restore();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-sw * 0.8); v.hero(1, 0, 13, { s: 0.6, face: 1, pose: 'hang', hands: [[-3, -26], [3, -24]], shadow: false, vx: 0, air: true, vy: 0, mood: kick > 0.4 ? 'joy' : 'happy' }); ctx.restore();
      // the burning rock, and the kick
      const hit = 2.42, rx = 222, ry = 104; if (t > 1.5 && t < hit) { const u = (t - 1.5) / (hit - 1.5), x = v.lerp(338, rx, u), y = v.lerp(20, ry, u), a = Math.atan2(84, -116); ctx.save(); ctx.translate(x, y); ctx.scale(0.5, 0.5); v.game(() => DPEN.flame(Math.cos(a) * 10, Math.sin(a) * 10, 44, 128, t * 1.6, { turn: a - 1.5708, seed: 3 })); ctx.rotate(-t * 7); pw14Put(v, 'burn', [-32, -32, 32, 32], 0, 0, 1, c => DPEN.fireRock(c, 21, 4)); ctx.restore(); }
      const u = v.seg(t, hit, hit + 0.75); if (u > 0 && u < 1) { for (let i = 0; i < 12; i++) { const a = i * 0.7 - 0.9, r = u * (38 + (i % 4) * 14); ctx.globalAlpha = 1 - u; ctx.fillStyle = ['#ffd76a', '#ff8a3a', '#5a2430'][i % 3]; ctx.save(); ctx.translate(rx + Math.cos(a) * r, ry + Math.sin(a) * r + u * u * 34); ctx.rotate(u * 7 + i); ctx.fillRect(-2.6, -2.2, 5.2, 4.4); ctx.restore(); } ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 3 * (1 - u); ctx.beginPath(); ctx.arc(rx, ry, 10 + u * 36, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; ctx.save(); ctx.translate(rx + 8, ry - 26 - u * 9); ctx.rotate(-0.1); ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; v.label('POW!', 0, 0, 17 * (u < 0.15 ? 0.6 + u * 4 : 1.2 - u * 0.2), '#ffd76a'); ctx.restore(); }
      for (let i = 0; i < 12; i++) { const w = v.phase(t, 3, i / 12 * 3); ctx.globalAlpha = 0.7 * (1 - w); v.fillCircle(330 - w * 380 + (i * 41) % 60, 150 - w * 90 + (i * 53) % 50, 1.3, '#ffcf7a'); } ctx.globalAlpha = 1;
    },
  });
  // ----- END 14-2 Pterodactyl Express preview -----
  //
  // ----- BEGIN 14-3 Tar Pit Pull preview -----
  // The ride down the mud slide on Little Horn, a wave of tar behind: she charges through a boulder, then both hop a low
  // branch. Everything scrolls 960 px in the 8 s loop and repeats after that. 
  const PW14T = { V: 120, L: 960 };
  const pw14tF = x => 134 + Math.sin(x / PW14T.L * Math.PI * 6) * 7 + Math.sin(x / PW14T.L * Math.PI * 14 + 1) * 2.4;
  definePreview('Tar Pit Pull', {
    blurb: 'Haul each other out of the tar, free a baby triceratops and ride her down the valley. Hold on!',
    loop: 8, still: 5.02,
    draw(v, t) {
      const ctx = v.ctx, { V, L } = PW14T, cam = t * V - 96, f = pw14tF, wrap = (x, l) => ((x % l) + l) % l; pw14Scene(v, 'tarjungle', cam * 0.8 + 260, L * 0.8, v.seg(t, 7.2, 8), -6);
      const put = (key, X, box, fn, k = 0.5) => { const x = pw14At(X, cam, L); if (x > -120 && x < 430) pw14Put(v, key, box, x, f(X) + 2, k, fn); };
      for (const [X, n] of [[70, 1], [330, 2], [560, 3], [830, 4]]) put('palm' + n % 2, X, [-150, -290, 150, 16], c => QB.tree(c, 0, 0, 250, { leaf: '#6f8f42' }, 3 + n % 2, 'palm')); for (const [X, n] of [[190, 1], [450, 2], [700, 3]]) put('cyc' + n % 2, X, [-100, -130, 100, 16], c => DPEN.cycad(c, 0, 0, 76, { leaf: '#6f8a44' }, 2 + n % 2));
      // the slide
      pw14Land(v, 'mudslide', L, cam, 0, f, 180); for (const [X, s, n] of [[2, 52, 1], [270, 36, 2], [760, 42, 3]]) put('st' + n, X, [-60, -60, 60, 20], c => { DPEN.boulder(c, 0, 4, s, '#8a7c6c', n, '#6d8046'); QB.fern(c, s * 0.6, 5, 24, { leaf: '#6d8046' }, n); });
      // what is in the way: a boulder she smashes at 1.9 s, a branch at 5 s
      const rx = 1.9 * PW14T.V + 26, bx = 5 * PW14T.V + 6, at = X => wrap(X - cam + 240, 960) - 240, hit = v.seg(t, 1.9, 2.6), jump = v.seg(t, 4.72, 5.3);
      if (t < 1.9 || t > 5) put('rock', rx, [-75, -88, 75, 16], c => DPEN.amberRock(c, 1));
      put('limb', bx, [-60, -290, 150, 24], c => DPEN.lowBough(c, 42, 47, 21, 3));
      // her, and the two on her back
      const hx = 96, X = hx + cam, y = f(X), a = Math.atan2(f(X + 8) - f(X - 8), 16); ctx.save(); ctx.translate(hx, y + 1); ctx.rotate(a); ctx.scale(0.6, 0.6); DINO.trike(ctx, { col: '#8c5339', frill: '#74373b', run: X / 13, head: t > 1.5 && t < 2 ? 0.4 : 0, mood: 'wow' }); ctx.restore();
      [0, 1].forEach(i => { const j = v.hop(v.seg(t, 4.72 + i * 0.05, 5.3 + i * 0.05), 40); v.hero(i, hx - 13 + i * 17, y - 26 + j + Math.sin(t * Math.PI * 6 + i) * 0.8, { s: 0.62, face: 1, mood: jump > 0 && jump < 1 ? 'wow' : t > 1.9 && t < 3 ? 'joy' : 'grit', rot: a }); });
      if (hit > 0 && hit < 1) { for (let i = 0; i < 10; i++) { const q = (i / 10 - 0.5) * 3 - 1.3, r = 60 * v.ease.out(hit); ctx.save(); ctx.globalAlpha = 1 - hit; ctx.translate(at(rx) + Math.cos(q) * r, f(rx) - 16 + Math.sin(q) * r * 0.8 + 40 * hit * hit); ctx.rotate(hit * 8 + i); ctx.fillStyle = ['#8a7c6c', '#d9962e', '#6a5d52'][i % 3]; ctx.fillRect(-3, -2.4, 6, 4.8); ctx.restore(); } if (hit < 0.8) v.label('SMASH!', 128, y - 58 - hit * 10, 15, '#ffcf5a'); }
      // the flood of mud, with the trees it tore out
      const wx = 24 + Math.sin(t * Math.PI / 2) * 4; ctx.save(); ctx.scale(0.5, 0.5); v.game(() => DPEN.flood({ X: wx * 2, foot: f(wx + cam) * 2 + 8, H: 172 + Math.sin(t * Math.PI) * 8, L: -20, g: x => f(x / 2 + cam) * 2, t })); ctx.restore();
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
      pw14Scene(v, 'dinowood', cam * 0.75 + 100, L * 0.75, fade);
      const wrap = x => ((x - cam + 300) % L + L) % L - 300;   // where something of the world is on the screen now
      // the tree that comes down behind the road: one in each half
      for (const h of [0, 1]) { const x = wrap(sp * (h * 3 + 1.1) + 210), k = Math.pow(v.seg(t, h * 3 + 0.35, h * 3 + 1.35), 2.6), gone = t > h * 3 + 1.35 ? Math.exp(-(t - h * 3 - 1.35) * 6) * Math.sin((t - h * 3) * 30) * 0.02 : 0; if (x > 620 || x < -260) continue; ctx.save(); ctx.translate(x, gy + 3); ctx.rotate(-1.52 + 1.5 * k - gone); pw14Put(v, 'tree' + h, [-90, -160, 700, 200], 0, 0, 0.5, c => RAPTart.bigTree(c, { len: 440, seed: 3 + h })); ctx.restore(); }
      // the road
      pw14Land(v, 'wood', L, cam, gy, pw14Hill(L, 0.6)); for (const [X, n] of [[2, 1], [170, 2], [420, 3], [590, 4], [770, 5]]) { const x = wrap(X); if (x < 380) pw14Put(v, 'gr' + n, [-60, -70, 60, 20], x, gy + 1, 0.5, c => { if (n % 2) { DPEN.boulder(c, 0, 4, 44, '#7f8571', n, '#6d8046'); QB.fern(c, 28, 4, 30, { leaf: '#5f7d3e' }, n); } else DPEN.shroom(c, 0, 4, 46, { cap: '#a8643e' }, n); }); }
      const F = 206, Bk = 104, logT = 0.75, hangT = 1.9, dashA = 2.05, dashB = 2.85;
      for (const h of [0, 1]) { const x = wrap(sp * (h * 3 + logT) + F); if (x < 360) pw14Put(v, 'log' + h, [-60, -70, 60, 14], x, gy + 1, 0.6, c => RAPTart.ob(c, 'log', 2, h)); const ex = wrap(sp * (h * 3 + 1.42) + Bk), got = t > h * 3 + 1.42 && t < h * 3 + 3; if (ex < 360 && ex > -30 && !got) { v.glow(ex, gy - 62, 16, '#ffd070', 0.3); pw14Put(v, 'egg', [-24, -28, 24, 28], ex, gy - 62 + Math.sin(t * TAU) * 2, 0.62, c => DINO.egg(c, 15, { col: '#e0b04a', spot: '#b8622c', seed: 3 }), { rot: Math.sin(t * TAU) * 0.12 }); } }
      const words = [];
      const rider = id => {
        const chase = (id === 0) === (half === 0), k = v.ease.inOut(v.seg(u, dashA, dashB)), x = chase ? v.lerp(Bk, F, k) : v.lerp(F, Bk, k), dash = chase ? Math.min(v.seg(u, dashA - 0.05, dashA + 0.1), 1 - v.seg(u, dashB - 0.2, dashB)) : 0, pass = logT + (chase ? (F - Bk) / sp : 0), hk = v.seg(u, pass - 0.3, pass + 0.3), air = hk > 0 && hk < 1, gk = chase ? v.seg(u, 1.2, 1.64) : 0, y = gy + (chase ? 2 : -2) + (air ? v.hop(hk, 32) : 0) + (!air && gk > 0 && gk < 1 ? v.hop(gk, 13) : 0), up = air || gk > 0 && gk < 1, E = RAPTart.pets[id], run = t / 6 * TAU * 14 + id * 1.4, has = chase && u > 1.42 && u < dashA;
        ctx.save(); ctx.fillStyle = 'rgba(16,14,30,0.3)'; ctx.beginPath(); ctx.ellipse(x, gy + 2, 25, 3.4, 0, 0, TAU); ctx.fill(); ctx.translate(x, y);
        if (dash > 0) { ctx.save(); ctx.scale(0.6, 0.6); v.game(() => { for (const [Y, w, l, m] of [[-50, 60, 180, 0], [-76, 30, 116, 3], [-24, 34, 134, 6]]) DPEN.flame(24, Y, w * dash, l * dash, t * 1.3 + m, { turn: -1.5708, seed: m + id * 2, a: 0.88, K: id ? ['#23407c', '#3f78c0', '#8fc0e4', '#eef8f4'] : undefined }); }); ctx.restore(); }
        ctx.save(); ctx.scale(S, S); ctx.rotate(up ? (air ? (hk - 0.5) * 0.4 : 0) : 0); DINO.raptor(ctx, { col: E.col, belly: E.belly, feather: E.feather, tip: E.tip, stripe: E.stripe, iris: E.iris, t, run: up ? run * 0.2 : run, leap: up ? 0.8 : 0, jaw: dash * 0.8, mood: dash > 0 ? 'fierce' : 'happy' }); const by = up ? 0 : Math.sin(run * 2) * 2.2; pw14Put(v, 'sad' + id, [-30, -20, 30, 30], -2, -47 + by, 1, c => RAPTart.saddle(c, id)); ctx.restore();
        if (has) pw14Put(v, 'egg', [-24, -28, 24, 28], -15, -34, 0.31, () => 0, { rot: -0.3 }); v.hero(id, -2, -29 + (up ? 0 : Math.sin(run * 2) * 1.4), { s: 0.62, face: 1, pose: 'sit', hands: [[14, -10], [10, -8]], shadow: false, vx: 0, air: false, mood: dash > 0 ? 'joy' : air ? 'wow' : !chase && u > dashA + 0.2 && u < dashB ? 'wow' : 'happy' });
        ctx.save(); ctx.translate(-2, -29 - 26 * 0.62 + 1.6 + (up ? 0 : Math.sin(run * 2) * 1.4)); ctx.scale(0.62, 0.62); pw14Put(v, 'hel' + id, [-20, -24, 20, 12], 0, 0, 1, c => RAPTart.helmet(c, id), { rot: Math.sin(run * 2) * 0.04 }); ctx.restore(); ctx.restore();
        if (u > dashA && chase) words.push(['RAAH!', x + 6, y - 74, v.seg(u, dashA, dashA + 0.8), '#ffe08a', 15]); if (has && u < 1.98) words.push(['Dash egg!', x, y - 76, v.seg(u, 1.42, 1.98), '#fff0b0', 11]);
      };
      rider(half ? 0 : 1); rider(half ? 1 : 0);
      if (u > 1.35 && u < 1.95) { const k = v.seg(u, 1.35, 1.95), x = wrap(sp * (half * 3 + 1.1) + 210) + 140; for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.5 * (1 - k); v.fillCircle(x - 80 + i * 24, gy - 2 - k * 13 - (i % 3) * 4, 5 + k * 8, '#d8cc9a'); } ctx.globalAlpha = 1; words.push(['THUD!', clamp(x, 40, 280), gy - 42, k, '#ffffff', 13]); }
      for (const [s, x, y, k, col, size] of words) { if (k <= 0 || k >= 1) continue; ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.translate(x, y - k * 8); const q = k < 0.15 ? 0.6 + k * 2.7 : 1; ctx.scale(q, q); v.label(s, 0, 0, size, col); ctx.restore(); }
      for (let i = 0; i < 9; i++) { const w = v.phase(t, 3, i / 9 * 3); Brush.leaf(ctx, 340 - w * 390, 20 + (i * 37) % 90 + w * 46, 6, w * 9 + i, ['#7f9a4a', '#a8a854', '#b5843f'][i % 3]); }
    },
  });
  // ----- END 14-4 Raptor Race preview -----
}
