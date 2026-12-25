/* Pip & Bo - 22-1 Submarine Duo: how the level is put on the screen (Dec 2026). Rock and corals are painted by deep-pen.js, the
   sub, the ships and the creatures by submarine-art.js, fish and weed by deep-life.js, the views by deep-scenes.js and
   deep-skies.js. What stands behind the play space and belongs to this level alone is painted here. */
'use strict';

const SUBDraw = {
  // ---------- pictures of this level alone (a plain 2D context, by the pen)
  // rock in the shade, further back than the play space: P an outline, dim: how much of the water is before it
  rear(c, L, look, seed, dim, col = '#16283c', o) { const D = DEEP, P = D.shape(L), b = P.box(); D.slab(c, P, look, seed, Object.assign({ S: 74, K: { fold: 1.4, big: 150 } }, o)); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgbaOf(col, dim); c.fillRect(b[0] - 20, b[1] - 20, b[2] + 40, b[3] + 40); c.restore(); },
  // the way through the reef's ridge: its far wall, between the islet above and the hump below. 0, 0 is the level's 3160, 650
  tunnel(c) { this.rear(c, [[-214, -262], [-90, -290], [70, -286], [196, -240], [204, -130], [150, -40], [186, 60], [214, 190], [120, 160], [0, 110], [-110, 120], [-206, 220], [-178, 60], [-150, -20], [-206, -120]], 'reef', 14, 0.52); },
  // a face of rock in the trench with a hollow in it, big enough for something big. 0, 0 is the middle of the hollow
  hollow(c) {
    const D = DEEP; this.rear(c, [[-470, -210], [-300, -262], [-120, -236], [60, -272], [250, -240], [430, -270], [480, 0], [450, 250], [260, 268], [90, 240], [-90, 282], [-280, 246], [-470, 270]], 'trench', 9, 0.4, '#141f36');
    const H1 = D.shape([[-176, -14], [-150, -88, 1], [-84, -118], [-10, -132, 1], [70, -120], [140, -84, 1], [172, -20], [160, 58, 1], [96, 108], [10, 122, 1], [-80, 112], [-152, 64, 1]]); Quill.fill(c, H1, '#0b0d1a'); const q = Quill.cut(c, H1), g = q.createRadialGradient(0, 10, 60, 0, 0, 190); g.addColorStop(0, 'rgba(8,8,18,0)'); g.addColorStop(1, 'rgba(52,66,92,0.75)'); q.fillStyle = g; q.fillRect(-190, -140, 380, 280); Quill.hatch(q, [-190, -140, 380, 280], { ang: -0.9, gap: 6, len: 26, w: 1.4, col: '#0a0a14', a: 0.7, dens: 0.8, seed: 3 }); Quill.glue(q); Quill.ink(c, H1, 3.4, D.INK, { seed: 4 }); const L = []; for (const [a, r] of [[0.4, 176], [1.3, 124], [2.5, 170], [3.6, 172], [4.4, 132], [5.5, 168]]) L.push([Math.cos(a) * r, Math.sin(a) * r * 0.86, Math.cos(a + 0.08) * r * 1.2, Math.sin(a + 0.08) * r * 1.04, Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.2]); Quill.lines(c, L, 2.4, rgbaOf(D.INK, 0.8), { smooth: true, a: 0.1, b: 0.9 });
    c.globalCompositeOperation = 'destination-out'; for (const [x0, y0, x1, y1] of [[0, -276, 0, -170], [0, 286, 0, 180], [-476, 0, -390, 0], [482, 0, 400, 0]]) { const m = c.createLinearGradient(x0, y0, x1, y1); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(-500, -300, 1000, 600); } c.globalCompositeOperation = 'source-over';
  },
  // what looks out of it: a piece of hide round an eye
  peek(c) { const D = DEEP, S = SUBart.SQ, R = Brush.rng(4); D.skin(c, D.ell(0, 2, 142, 98), hexOf(qMix(S.m, '#1a1226', 0.42)), { seed: 6, scale: 0, round: 1.4, marks: [[S.lite, 0.4, g => { for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(R(-130, 130), R(-90, 90), R(2, 6), R(2, 4), 0, 0, 6.3); g.fill(); } }, 0.5]], folds: [[-120, -30, -70, -78, 0, -88], [20, -88, 80, -76, 122, -28], [-118, 36, -60, 82, 10, 88], [40, 86, 90, 66, 120, 34]], foldW: 4, foldD: 5 }); Quill.line(c, [-88, 2, -40, 16, 30, 17, 90, -2], 5, S.ink, { smooth: true }); Quill.line(c, [-84, 9, -40, 23, 30, 24, 84, 6], 2, S.lite, { smooth: true }); },
  // three chimneys of a hot spring, their foot at y 0
  smoker(c) {
    const D = DEEP; for (const [dx, h, w, sd] of [[-27, 62, 25, 3], [25, 76, 23, 5], [0, 104, 31, 7]]) { const R = Brush.rng(sd), A = [], B = []; for (let i = 0; i <= 6; i++) { const u = i / 6, k = w * (0.86 - u * 0.4) * (1 + (i % 2) * 0.1); A.push([dx - k + R(-2, 2), 10 - (h + 10) * u, i % 2]); B.push([dx + k + R(-2, 2), 10 - (h + 10) * u, i % 2]); } const Q = D.shape([...A, ...B.reverse()]); D.slab(c, Q, 'hot', sd, { S: 40, t: { col: '#5f4a48' } }); c.save(); Q.on(c); c.clip(); const g = c.createLinearGradient(0, -h, 0, 10); g.addColorStop(0, 'rgba(255,150,70,0.3)'); g.addColorStop(0.3, 'rgba(60,24,24,0.05)'); g.addColorStop(1, 'rgba(18,14,24,0.55)'); c.fillStyle = g; c.fillRect(dx - 40, -h - 4, 80, h + 20); c.restore(); const M = D.ell(dx, -h, w * 0.48, 5); Quill.fill(c, M, '#e8a24e'); Quill.ink(c, M, 1.6, D.INK, {}); const I = D.ell(dx, -h + 0.6, w * 0.3, 3); Quill.fill(c, I, '#fbe0a0'); const L = []; for (let i = 0; i < 3; i++) { let X = dx + R(-w * 0.3, w * 0.3), Y = -h + 5; const q = [X, Y]; for (let j = 0; j < 4; j++) { X += R(-4, 4); Y += h * 0.14; q.push(X, Y); } L.push(q); } Quill.lines(c, L, 2.6, '#5a2018', { wob: 0.3, b: 0.8, a: 0 }); Quill.lines(c, L, 1.2, '#f0a050', { wob: 0.3, b: 0.8, a: 0 }); }
  },
  // the rib of a whale that lay down here long ago: from the floor at 0, 0 up and over to the right
  rib(c, v) { const D = DEEP, P = D.shape([[-24, 12], [-44, -90], [-42, -180], [-10, -270], [44, -326], [92, -348], [98, -330], [58, -306], [18, -250], [-8, -170], [-10, -86], [10, 12]]); D.skin(c, P, ['#8f8f86', '#85887f', '#979283'][v], { seed: v + 4, scale: 0, round: 1.4, w: 2, folds: [[-30, -40, -34, -130, -20, -200], [-18, -80, -20, -150, 0, -240]], over: (g, H, ink) => Quill.lines(g, [[-34, -70, -22, -62, -14, -66], [-26, -150, -16, -146], [10, -276, 20, -262]], 1.6, rgbaOf(hexOf(ink), 0.7), {}) }); D.bit && [[-26, -30, 26], [-34, -140, 18]].forEach(([x, y, s]) => { c.save(); c.translate(x, y); D.bit(c, 'barnacle', s, v + 3); c.restore(); }); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,34,58,0.42)'; c.fillRect(-60, -360, 180, 380); c.restore(); },
  // a lump of the crust that shuts the way: dead coral grown together with stones, cracked through
  crust(c, v) {
    const D = DEEP, R = Brush.rng(v * 7 + 3), P = [], n = 9 + v % 3, r = 52; for (let i = 0; i < n; i++) { const a = (i + R(-0.2, 0.2)) / n * 6.283, q = r * R(0.78, 1.04); P.push([Math.cos(a) * q, Math.sin(a) * q * 0.86, i % 3 === 0 ? 1 : 0]); }
    for (const [a, s, k] of [[-1.2 + v * 0.7, 26, 'finger'], [1.9 + v, 22, 'stag'], [3.6 + v * 0.4, 20, 'finger']]) { c.save(); c.rotate(a); c.translate(0, -r * 0.7); D.coral(c, k, s, v + 3, '#8d8480'); c.restore(); } D.slab(c, D.shape(P), 'trench', v + 2, { S: 58, K: { fold: 1.7, big: 60 }, t: { col: ['#857a78', '#7b7684', '#8a7a6e', '#7f7a7c', '#76727e'][v] } });
    const L = [[-r * 0.7, R(-14, 6), -20, R(-8, 8), -4, R(-14, 4), 14, R(-4, 14), r * 0.72, R(-12, 14)], [-4, -6, R(-14, 2), -26, R(-10, 10), -44]]; Quill.lines(c, L, 3, D.INK, { a: 0.2, b: 0.8, wob: 0.6 }); Quill.lines(c, L.map(q => q.map((k, i) => k + (i & 1 ? 1.6 : 0.8))), 1, 'rgba(236,206,164,0.55)', { a: 0.2, b: 0.8, wob: 0.6 }); if (v % 2) { c.save(); c.translate(-20, -16); D.bit(c, 'barnacle', 22, v); c.restore(); }
  },
  // an old ship's rope in a bow round the weed, stiff with salt
  bow(c) { const D = DEEP, T1 = (q, w = 9) => { Quill.line(c, q, w + 3.4, '#2a1c14', { smooth: true, a: 0, b: 0, wob: 0.2 }); Quill.line(c, q, w, '#c8a466', { smooth: true, a: 0, b: 0, wob: 0.2 }); const L = []; for (let i = 0; i + 3 < q.length; i += 2) for (let k = 0; k < 4; k++) { const u = k / 4, x = q[i] + (q[i + 2] - q[i]) * u, y = q[i + 1] + (q[i + 3] - q[i + 1]) * u, a = Math.atan2(q[i + 3] - q[i + 1], q[i + 2] - q[i]) + 0.9; L.push([x - Math.cos(a) * w * 0.44, y - Math.sin(a) * w * 0.44, x + Math.cos(a) * w * 0.44, y + Math.sin(a) * w * 0.44]); } Quill.lines(c, L, 1.2, '#6f4e2a', { a: 0, b: 0 }); }; T1([-30, 5, -14, 8, 0, 9, 14, 8, 30, 5], 10); T1([-30, -5, -14, -2, 0, -1, 14, -2, 30, -5], 10); T1([-2, 2, -12, -14, -28, -20, -36, -11, -26, -2, -4, 3], 7); T1([2, 2, 12, -14, 28, -20, 36, -11, 26, -2, 4, 3], 7); T1([-4, 5, -12, 20, -20, 34], 7); T1([4, 5, 9, 22, 18, 36], 7); const K = D.ell(0, 3, 10, 9); Quill.form(c, K, '#d8b678', { w: 1.8, seed: 4 }); Quill.lines(c, [[-6, -3, 2, 9], [-1, -5, 7, 6]], 1.3, '#6f4e2a', {}); Quill.lines(c, [[-20, 34, -26, 42], [-20, 34, -19, 44], [-20, 34, -14, 42], [18, 36, 14, 45], [18, 36, 20, 46], [18, 36, 26, 43]], 1.8, '#c8a466', { a: 0, b: 0.7 }); },
  eelhole(c) { const D = DEEP, H1 = D.shape([[-33, -4], [-24, -17, 1], [0, -23], [25, -17], [34, 0, 1], [24, 17], [-2, 21, 1], [-25, 16]]); Quill.fill(c, H1, '#0e0b16'); Quill.ink(c, H1, 5, D.INK, { seed: 3 }); Quill.line(c, [-34, 6, -24, 19, 0, 25, 24, 20, 35, 4], 2.6, '#a89a86', { smooth: true, seed: 5 }); },
  dizzyPic(c) { const L = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.57, r = i & 1 ? 5 : 12; L.push([Math.cos(a) * r, Math.sin(a) * r, 1]); } const P = DEEP.shape(L); Quill.fill(c, P, '#f0c860'); Quill.shade(c, P, '#7a4a1c', { a: 0.4, gap: 2, cross: false }); Quill.ink(c, P, 1.6, DEEP.INK, { seed: 3 }); },
  smokePic(c, v) { QB.cloud(c, 0, 34, 88, [{ lite: '#6a6068', mid: '#47404c', dark: '#26212e' }, { lite: '#58505c', mid: '#3a3442', dark: '#1e1a26' }][v % 2], v * 3 + 2); },
  sp(name, box, k, ...a) { return DEEP.pic('sub' + name + a.join(), box, c => this[name](c, ...a), k); },
  dizzy(x, y, r, a) { DEEP.put(ctx, this.sp('dizzyPic', [-15, -15, 15, 15], 1.4), x, y, a, r / 12); },

  // ---------- the water: which view, how dark
  backdrop(st) {
    const y = Cam.cy, x = Cam.cx, up = st.wreck.lift >= 3 ? clamp((2200 - y) / 1100, 0, 1) : 0; let scene = 'sea-reef', next = null, k = 0;
    if (x > 11000) { scene = 'sea-wreck'; next = 'sea-reef'; k = up; } else if (x > 8700 && y > 2500) { scene = 'sea-trench'; } else if (y > 1080 && x > 5200) { scene = 'sea-kelp'; next = 'sea-trench'; k = clamp((y - 1080) / 330, 0, 1); if (k >= 1) scene = 'sea-trench'; } else if (x > 2950) { next = 'sea-kelp'; k = clamp((x - 2950) / 560, 0, 1); if (k >= 1) scene = 'sea-kelp'; }
    st.dk = x > 11000 ? 0.42 * (1 - up) * clamp((12100 - x) / 1000 + 0.6, 0.6, 1) : clamp((y - 1150) / 800, 0, 1) * 0.78;
    Lumen.look({ caustics: y < 420 ? 0.06 : 0.13, day: 1 }); SEA.back({ surface: SUBD.sea, scene, next, k, dark: x > 11000 ? 0 : clamp((y - 1500) / 1200, 0, 1) * 0.2, sky: sy => DOLart.sky(x > 9000 ? 'sky-sunset' : 'sky-lagoon', Math.min(H + 260, sy)) });
    if (up > 0) { const c = Quill.raw(ctx), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,186,110,0.26)'); g.addColorStop(1, 'rgba(214,120,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  },
  // ---------- behind the land
  back(st) {
    const t = reduceMotion ? 0 : G.clock, S = SUBD, V = Cam.view(), seen = (x, w) => x + w > V.x && x - w < V.x + V.w, L = S.land;
    if (st.rayT >= 0 && st.rayT < 13) SEA.ray(1700 + st.rayT * 170, 470 + Math.sin(st.rayT * 0.8) * 60, 1.7, t, 1, 0.92);
    SEA.school(12, 'tang', 700, 640, 1500, 150, 46, 0.62, 3, st.claw); SEA.school(14, 'silver', 1500, 500, 1500, 120, -60, 0.7, 5, st.claw); SEA.school(9, 'pink', 900, 780, 1300, 90, 34, 0.55, 7, st.claw); SEA.school(7, 'stripe', 2300, 720, 800, 110, 30, 0.72, 9, st.claw); SEA.school(6, 'blue', 1300, 700, 1200, 160, -38, 0.6, 11, st.claw);
    if (V.x < 3000) SEA.turtle(1100 + ((t * 26) % 1500), 470, 0.9, t);
    if (seen(3160, 250) && V.y < 960) blitSprite(this.sp('tunnel', [-236, -312, 236, 240], 1), 3160, 650);
    // the forest: rows of kelp behind the play space
    if (V.x + V.w > 3300 && V.x < 5700 && V.y < 1150) for (let i = 0; i < 46; i++) { const x = 3400 + i * 47 + (i * 37) % 23; if (seen(x, 110) && x < 5520) DEEP.wood(x, L.y(x) + 8, 330 + (i * 97) % 300, i, i % 4 === 3 ? 'dim' : 'mist', i % 4 === 3 ? 0.8 : 1); }
    SEA.school(10, 'green', 3500, 700, 1700, 160, 44, 0.62, 13, st.claw); SEA.school(8, 'coral', 3600, 860, 1500, 110, -36, 0.6, 15, st.claw); SEA.school(9, 'violet', 5300, 1180, 700, 60, 30, 0.5, 17, st.claw); if (V.x < 5500 && V.x + V.w > 3900) SEA.turtle(5300 - ((t * 24) % 1500), 560, 0.8, t, -1);
    if (Cam.see(5880, 2340, 520)) this.sleeper(st, t);
    this.cave(V, t);
    for (const [x, y, s, col] of [[5660, 1290, 18, '#7fd8ff'], [5760, 1640, 24, '#c79bff'], [6060, 2060, 22, '#ff9fe0'], [5640, 2700, 26, '#7fd8ff'], [6080, 2720, 20, '#c79bff'], [6600, 3150, 24, '#7fd8ff'], [7300, 3130, 18, '#ff9fe0'], [8120, 3230, 26, '#c79bff'], [9300, 3120, 22, '#7fd8ff'], [10050, 3230, 24, '#ff9fe0'], [11500, 2900, 26, '#c79bff'], [12960, 2800, 28, '#7fd8ff'], [11420, 2200, 22, '#ff9fe0'], [12900, 1700, 24, '#c79bff'], [11500, 1200, 20, '#7fd8ff']]) if (Cam.see(x, y, 90)) SEA.jelly(x + Math.sin(t * 0.4 + x) * 30, y + Math.sin(t * 0.7 + y) * 24, s, t, col, 4);
    // the wreck (and the squid that shoves it from behind)
    const q = st.sq; if (V.x + V.w > 11300) {
      SEA.school(12, 'dusk', 11200, 3000, 1800, 200, 38, 0.7, 21, st.claw); SEA.school(10, 'silver', 11200, 1900, 1800, 400, -44, 0.7, 23); SEA.school(9, 'blue', 11200, 1250, 1800, 300, 40, 0.7, 27); SEA.school(9, 'violet', 11200, 800, 1800, 300, 40, 0.6, 25); if (st.wreck.lift) SEA.whale(11900 + (st.t * 20) % 500, 1640, 0.9, 1, -0.05, 0.85);
      if (q.mode === 'help') SUBart.squid(q.x, q.y, { t: G.clock, s: 1, rot: st.wreck.lift === 3 ? -0.62 : st.wreck.lift === 4 ? -0.4 : -0.1, mood: 'happy', look: [0.6, -0.6], reach: 1 });
      this.ship(st, 12960, true);
    }
    if (V.x < 1100) this.ship(st, S.crane[0] - 176, false);
  },
  // the big sleeper in its hollow: an arm or two hangs over the edge, and an eye that opens when somebody comes near
  sleeper(st, t) {
    const q = st.sq, X = 5880, Y = 2340, s = st.sub; blitSprite(this.sp('hollow', [-486, -290, 496, 296], 1), X, Y); if (q.mode !== 'sleep') return;
    blitSprite(this.sp('peek', [-152, -106, 152, 110], 1.2), X, Y); if (q.eye > 0.02) {
      const r = 86, h = r * 0.8 * q.eye, d = Math.hypot(s.x - X, s.y - Y) || 1, c = Quill.raw(ctx), sp = DEEP.pic('sqbigeye', [-100, -100, 100, 100], g => SUBart.eyePic(g, 86, ''), 1.2); ctx.save(); c.beginPath(); c.ellipse(X, Y, r + 3, h + 3, 0, 0, 6.3); c.fillStyle = SUBart.SQ.ink; c.fill(); c.beginPath(); c.ellipse(X, Y, r, h, 0, 0, 6.3); ctx.save(); c.clip(); blitSprite(sp, X, Y); const lx = X + (s.x - X) / d * 32, ly = Y + (s.y - Y) / d * 20; c.fillStyle = '#120a16'; c.beginPath(); c.ellipse(lx, ly, 20, 42, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,252,238,0.92)'; c.beginPath(); c.ellipse(lx + 12, ly - 20, 8, 6, 0.4, 0, 6.3); c.fill(); const sh = c.createLinearGradient(0, Y - h, 0, Y); sh.addColorStop(0, 'rgba(30,10,24,0.6)'); sh.addColorStop(0.6, 'rgba(30,10,24,0)'); c.fillStyle = sh; c.fillRect(X - r, Y - h, r * 2, h); ctx.restore(); for (const [w, col, k] of [[11, SUBart.SQ.ink, 7], [7, '#8a3a48', 7], [2, SUBart.SQ.lite, 5]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(X, Y, r + k, h + k, 0, 0, 6.3); c.stroke(); } ctx.restore(); if (q.eye > 0.3) Lumen.lamp(X, Y, 240, '#ffb84a', 0.6);
    }
    for (const [x, y, d, l, p] of [[-120, 74, -1, 150, 0], [104, 92, 1, 170, 2], [150, -20, 1, 110, 4]]) { const P = []; for (let i = 0; i <= 11; i++) { const u = i / 11, a = 1.2 - d * 0.5 * u + d * Math.pow(u, 3) * -2.2; P.push([X + x + d * Math.sin(u * 2.2) * 46 * (0.6 + u), Y + y + l * u * Math.sin(a + 0.4) + Math.sin(t * 0.8 + p + u * 4) * 9 * u]); } SUBart.limb(P, 17, 3.4); }
  },
  // the long cave: glow-worms, then hot springs, then the ribs of something enormous
  cave(V, t) {
    if (V.y + V.h < 2900 || V.x > 11000 || V.x + V.w < 6200) return; const S = SUBD, seen = (x, w) => x + w > V.x && x - w < V.x + V.w, c = Quill.raw(ctx);
    for (let i = 0; i < 90; i++) { const x = 6300 + i * 24 + hash(i, 3) % 20, q = S.cave(x); if (!seen(x, 20) || x > 8000) continue; const l = 30 + hash(i, 5) % 90, y = q.c - q.h - 6, sw = Math.sin(t + i) * 5; c.strokeStyle = 'rgba(24,34,56,0.8)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y + l * 0.6, x + sw, y + l); c.stroke(); c.strokeStyle = 'rgba(160,200,214,0.6)'; c.lineWidth = 1; c.stroke(); for (let j = 1; j <= 4; j++) { const bx = x + sw * (j / 4) ** 2, by = y + l * j / 4, a = 0.55 + 0.45 * Math.sin(t * 2.4 + i + j); c.fillStyle = 'rgba(20,34,56,0.9)'; c.beginPath(); c.ellipse(bx, by, 3.4, 4.2, 0, 0, 6.3); c.fill(); c.fillStyle = j & 1 ? `rgba(166,232,224,${a})` : `rgba(206,204,240,${a})`; c.beginPath(); c.ellipse(bx, by, 2.3, 3.1, 0, 0, 6.3); c.fill(); } if (i % 9 === 0) Lumen.lamp(x, y + 50, 130, '#7fd8ff', 0.5); }
    for (const [x, s] of [[8150, 1], [8420, 1.35], [8640, 0.9], [8900, 1.25], [9180, 1.05], [9330, 1.4]]) {
      if (!seen(x, 160)) continue; const y = S.land.y(x) + 12; for (let i = 0; i < 9; i++) { const u = (t * 0.26 + i / 9) % 1, a = Math.min(1, u * 8) * (1 - u); if (a < 0.02) continue; ctx.save(); ctx.globalAlpha = a * 0.85; DEEP.put(ctx, this.sp('smokePic', [-54, -22, 54, 40], 1, i % 2), x + Math.sin(t * 1.1 + u * 6 + x) * 18 * u, y - (100 + u * 200) * s, i + u * 1.4, (0.22 + u * 0.9) * s); ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(this.sp('smoker', [-62, -118, 62, 24], 1.5), 0, 0); ctx.restore(); if (!Quill.scouting && Math.random() < 0.06) FX.bubbles(x, y - 100 * s, 1); Lumen.lamp(x, y - 104 * s, 190 * s, '#ff9a54', 0.6);
    }
    for (let i = 0; i < 9; i++) { const x = 9560 + i * 132; if (!seen(x, 190)) continue; const q = S.cave(x), h = q.h * (1.9 - Math.abs(i - 4) * 0.1); ctx.save(); ctx.translate(x, q.c + q.h + 20); ctx.scale(1, h / 340); blitSprite(this.sp('rib', [-66, -364, 112, 26], 1.2, i % 3), 0, 0); ctx.restore(); }
  },
  ship(st, x, home) { const t = G.clock, y = SUBD.sea + Math.sin(t * 1.3) * 3; if (home && !(st.wreck.lift === 4)) return; for (let i = 0; i < 7; i++) { const u = (t * 0.16 + i / 7) % 1, d = home ? -1 : 1; ctx.save(); ctx.globalAlpha = 0.75 * Math.min(1, u * 7) * (1 - u); DEEP.put(ctx, DEEP.pic('shipsteam' + i % 2, [-54, -22, 54, 40], c => QB.cloud(c, 0, 34, 88, { lite: '#fff6e2', mid: '#d5d2c8', dark: '#a2a5ac' }, i % 2 * 3 + 5), 1), x - d * (107 + u * 60), y - 142 - u * 92, i + u, 0.16 + u * 0.55); ctx.restore(); } ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9) * 0.012); if (home) ctx.scale(-1, 1); blitSprite(DEEP.pic('ship' + (home ? 1 : 0), [-204, -230, 196, 46], c => SUBart.ship(c, home), 1.5), 0, 0); SUBart.pelican(134, -70, t); ctx.restore(); },

  // ---------- the play space
  draw(st) {
    const t = reduceMotion ? 0 : G.clock, S = SUBD, V = Cam.view(), q = st.sq, s = st.sub, c = st.claw, D = DEEP, g = Quill.raw(ctx);
    // currents: bubbles streaming
    for (const u of S.streams) { if (u[1] < V.x || u[0] > V.x + V.w) continue; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const h = hash(i, u[0]), a = (h % 100) / 100, k = (t * 0.5 + (h >>> 8) % 100 / 100) % 1, x = u[4] ? u[0] + k * (u[1] - u[0]) : u[0] + a * (u[1] - u[0]), y = u[4] ? u[2] + a * (u[3] - u[2]) + k * u[5] * 0.6 : u[3] - k * (u[3] - u[2]), f = Math.sin(k * 3.14); if (i % 2) { g.strokeStyle = `rgba(236,250,240,${0.42 * f})`; g.lineWidth = 1.2 + a; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - u[4] * 0.08 + 3, y - u[5] * 0.08, x - u[4] * 0.2, y - u[5] * 0.2); g.stroke(); } else D.bubble(x, y, 4 + a * 7, 0.9 * f); } }
    for (const e of st.eels) if (Cam.see(e.x, e.y, 260)) { D.put(ctx, this.sp('eelhole', [-40, -30, 40, 32], 1.4), e.x, e.y, e.a + 1.57); D.eel(SUBD.eelPath(e), 27, e.x > 5500 ? 'plum' : e.x < 4300 ? 'rust' : 'moss', { open: e.st === 'out' ? 0.9 : e.st === 'warn' ? 0.5 + Math.sin(t * 40) * 0.2 : 0.1, root: 0.8 }); }
    if (q.mode === 'wake' || q.mode === 'chase' || q.mode === 'ram' || q.mode === 'stuck' || q.mode === 'glad') this.squid(st, t);
    // the wreck; a bag still made fast to her masthead
    const w = st.wreck; for (const b of st.bags) if (!b.took && b.y < 3000 && Cam.see(b.x, b.y + 200, 320)) { const ca = Math.cos(w.tilt), sa = Math.sin(w.tilt), mx = w.x + 42 * ca + 436 * sa, my = w.y + 42 * sa - 436 * ca, P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([b.x + (mx - b.x) * u + Math.sin(u * 3.14) * (14 + Math.sin(t * 0.9) * 8), b.y + 24 + (my - b.y - 24) * u]); } D.line2(P, 3, '#c9ac78'); }
    if (Cam.see(w.x, w.y - 200, 560)) {
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.tilt); blitSprite(D.pic('galleon', [-440, -482, 520, 52], k => SUBart.galleon(k), 1.35), 0, 0); const k = 0.5 + 0.5 * Math.sin(t * 3); for (const [i, [x, y]] of [[-20, -40], [30, -46], [8, -34]].entries()) { const r = 9 * Math.max(0, Math.sin(t * 2.2 + i * 2.1)); if (r > 0.6) { g.fillStyle = 'rgba(255,248,214,0.95)'; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.fill(); } } void k; ctx.restore(); Lumen.lamp(w.x - 330, w.y - 240, 150, '#ffb85c', 0.6); Lumen.lamp(w.x, w.y - 50, 110, '#ffd86a', 0.45); st.rings.forEach((r, i) => { const p = S.ringAt(st, i); SUBart.ring(p[0], p[1], c.hold && c.hold.kind === 'bag' && r[2] < 0); });
    }
    S.land.draw();
    for (const k of st.walls) if (Cam.see(k.x, k.y, 420)) this.wall(k, t);
    for (const k of st.clams) if (Cam.see(k.x, k.y, 90)) SUBart.clam(k.x, k.y, k.open, k.pearl, t);
    // the plug
    if (Cam.see(st.plug.x, st.plug.y, 90)) { const p = st.plug, j = p.pull && c.hold === p ? p.strain : 0; D.put(ctx, D.pic('plug', [-92, -98, 92, 88], k => SUBart.boulder(k), 1.5), p.x + Math.sin(t * 60) * 3 * j - 9 * j, p.y + Math.cos(t * 53) * 2 * j, p.a); if (c.hold === p) HUD.meter(p.x, p.y - 96, 84, p.strain, '#e2b65a'); }
    for (const p of st.pearls) if (!p.got && Cam.see(p.x, p.y, 20)) D.pearl(p.x, p.y + Math.sin(t * 2 + p.t) * 3);
    for (const p of st.loose) { ctx.globalAlpha = p.life < 2 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 9)) : 1; D.pearl(p.x, p.y); ctx.globalAlpha = 1; }
    for (const p of st.coins) D.coin(p.x, p.y, Math.cos(p.t * 5));
    const keg = () => D.pic('powder', [-28, -32, 28, 28], k => D.keg(k, 44, { powder: 1 }), 1.5); for (const o of st.things) if (o.live && Cam.see(o.x, o.y, 60)) { if (o.kind === 'puffer') SUBart.puffer(o.x, o.y, 18 + 14 * Math.min(1, o.puff || (Math.abs(o.x - s.x) < 110 ? 0.3 : 0)), t + o.t, o.vx < -10 ? -1 : 1, o.puff > 0.2); else D.put(ctx, keg(), o.x, o.y, Math.sin(o.t) * 0.2 + (o.thrown > 0 ? o.t * 9 : 0)); }
    for (const r of st.rocks) D.put(ctx, D.pic('fall' + r.i % 4 + '|' + Math.round(r.r), [-r.r - 14, -r.r - 14, r.r + 14, r.r + 14], k => D.slab(k, D.stone(r.r * 1.08, r.i % 4 + 3), 'trench', r.i % 4 + 3, { S: 20 }), 1.4), r.x + (r.wait > 0 ? Math.sin(t * 60) * 2 : 0), r.y, r.a);
    for (const a of st.anglers) if (Cam.see(a.x, a.y, 90)) a.lure = SUBart.angler(a.x, a.y, 1.12, a.face, t + a.t, a.scare > 0, a.bite > 0);
    if (st.anchor.done || q.mode === 'stuck') this.anchor(st, t);
    for (const b of st.bags) if (Cam.see(b.x, b.y, 130)) { if (!b.took && b.y > 3000) blitSprite(D.pic('bagcrate', [-32, -56, 32, 14], k => QB.crate(k, 0, 6, 46, {}), 1.4), b.x, b.y + 62); const k = b.fill * (1 + 0.03 * Math.sin(t * 3 + b.i)); D.put(ctx, D.pic('bag', [-46, -112, 46, 34], n => SUBart.bag(n), 1.6), b.x, b.y, Math.sin(t * 1.4 + b.i) * 0.06 - (c.hold === b ? clamp(s.vx / 900, -0.4, 0.4) : 0), k); }
    // the fish that were stuck behind the plug
    if (st.fishBurst && st.fishBurst.t < 4) { const f = st.fishBurst; for (let i = 0; i < 34; i++) { const h = hash(i, 77), a = -0.9 + (h % 100) / 100 * 1.8, d = f.t * (260 + (h >>> 7) % 220) - (h >>> 12) % 120; if (d < 0) continue; SEA.fish(['tang', 'pink', 'blue', 'coral', 'stripe', 'violet'][i % 6], f.x - Math.cos(a) * d, f.y + Math.sin(a) * d + Math.sin(t * 6 + i) * 9, { s: 0.6 + (h >>> 5) % 10 * 0.03, face: -1 }); } }
    this.crew(st, t);
    SEA.surface(S.sea);
  },
  crew(st, t) {
    const s = st.sub, c = st.claw, q = st.sq, S = SUBD, g = Quill.raw(ctx), chase = q.mode === 'chase' || q.mode === 'wake', mood = st.hugT ? 'wow' : s.wob > 0.3 ? 'wow' : chase ? 'scared' : q.eye > 0.3 && q.mode === 'sleep' ? 'scared' : st.wreck.lift >= 3 ? 'happy' : c.hold && c.hold.need ? 'fierce' : st.pop > 0 ? 'happy' : '';
    if (st.phase === 'hang') DEEP.line2([[S.crane[0], S.crane[1]], [(S.crane[0] + s.x) / 2, (S.crane[1] + s.y - 68) / 2], [s.x + Math.sin(s.tilt) * 68, s.y - 68]], 3.4, '#b8945c');
    if (st.hugT) SUBart.limb([[q.x - 20, q.y - 60], [s.x - 40, s.y - 92], [s.x + 40, s.y - 88], [s.x + 92, s.y - 10], [s.x + 50, s.y + 40], [s.x - 10, s.y + 50]], 22, 5);
    // the nose lamp's beam
    if (st.dk > 0.05) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.tilt); ctx.scale(s.face, 1); const L = g.createLinearGradient(66, 0, 330, 0); L.addColorStop(0, `rgba(255,240,196,${0.3 * Math.min(1, st.dk * 2)})`); L.addColorStop(1, 'rgba(255,240,196,0)'); g.fillStyle = L; g.beginPath(); g.moveTo(70, -15); g.lineTo(340, -86); g.lineTo(340, 76); g.lineTo(70, -2); g.fill(); ctx.restore(); }
    SUBart.sub(s.x, s.y + (s.air ? 0 : Math.sin(t * 1.7) * 2), { tilt: s.tilt, face: s.face, prop: s.prop, wob: s.wob, wheel: (st.A ? st.A[0] * 0.8 + st.A[1] * 0.5 : 0) + s.vx * 0.002, joy: st.B || [0, 0], moods: [mood, mood], gaze: [clamp(c.ox / 100, -1, 1), clamp(c.oy / 100, -1, 1)] });
    const [ax, ay] = S.shoulder(st); if (st.phase === 'go' && S.can(st)) { const r = 27 + Math.sin(t * 10) * 2; for (const [w, col] of [[4.4, 'rgba(40,26,20,0.55)'], [2.2, '#ffe9b0']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(c.x, c.y, r, r, 0, 0, 6.3); g.stroke(); } }
    SUBart.arm(ax, ay, c.x, c.y, c.shut, { lamp: true, bend: c.bend });
  },
  squid(st, t) {
    const q = st.sq, s = st.sub, a = q.arm, dz = q.stun > 0.3, mood = q.mode === 'stuck' ? 'sad' : q.mode === 'glad' ? (q.t < 0.4 ? 'hurt' : 'happy') : dz ? 'hurt' : 'mad', d = Math.hypot(s.x - q.x, s.y - q.y) || 1;
    if (a.st !== 'idle' && q.mode === 'chase') { const P = [], x0 = q.x - 40, y0 = q.y - 50; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([x0 + (a.x - x0) * u, y0 + (a.y - y0) * u - Math.sin(u * 3.14) * (a.st === 'hold' ? 34 + Math.sin(t * 20) * 5 : 66) + Math.sin(t * 7 + u * 8) * 9 * (1 - u) * u * 4]); } if (a.st === 'aim') { const l = P[14], g = Quill.raw(ctx), k = 0.5 + 0.4 * Math.sin(t * 30); for (const [w, col] of [[7, 'rgba(50,14,16,0.5)'], [4, `rgba(236,96,70,${k})`]]) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash([16, 9]); g.beginPath(); g.ellipse(l[0], l[1], 36, 36, t * 2, 0, 6.3); g.stroke(); } g.setLineDash([]); Lumen.lamp(l[0], l[1], 120, '#ff6a4a', 0.8); } SUBart.limb(P, 20, 9, null, { club: true }); }
    SUBart.squid(q.x + (dz ? Math.sin(t * 30) * 4 : 0) + (q.mode === 'stuck' ? Math.sin(t * 9) * 3 : 0), q.y + Math.sin(t * 3) * 5, { t: t * (dz ? 0.4 : 1), s: q.mode === 'stuck' || q.mode === 'glad' ? 0.92 : 1.06, mood, look: [(s.x - q.x) / d, (s.y - q.y) / d], reach: q.mode === 'chase' && !dz ? 0.6 + 0.4 * Math.sin(t * 2) : 0.1, rot: q.mode === 'chase' ? clamp((s.y - q.y) / 900, -0.2, 0.2) : 0 });
    if (dz) for (let i = 0; i < 4; i++) { const k = t * 5 + i * 1.57; this.dizzy(q.x - 60 + Math.cos(k) * 66, q.y - 104 + Math.sin(k) * 13, 10, k); } Lumen.lamp(q.x - 40, q.y - 40, 240, '#ff9a7a', 0.6);
  },
  anchor(st, t) {
    const n = st.anchor, q = st.sq; if (!n.done) { const k = st.claw.hold === n ? n.strain : 0, P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([q.x + 20 + (n.x + 14 - q.x) * u, q.y + 30 + (n.y + 4 - q.y - 30) * u + Math.sin(t * 5 - u * 4) * 10 * u * (1 - k)]); } SUBart.limb(P, 22, 13); }
    ctx.save(); ctx.translate(n.x + (st.claw.hold === n ? Math.sin(t * 60) * 3 * n.strain + 14 * n.strain : 0), n.y); ctx.rotate(n.done ? n.a : 1.15); ctx.scale(0.8, 0.8); blitSprite(DEEP.pic('anchor', [-56, -72, 56, 60], c => DEEP.anchorPic(c), 1.6), 0, 54); ctx.restore(); if (st.claw.hold === n) HUD.meter(n.x, n.y - 90, 90, n.strain, '#e2b65a');
  },
  // a crust of dead coral and stones across the way; it flies apart when it breaks
  wall(k, t) {
    const m = Math.round(k.h * 2 / 58), n = m * 2; for (let i = 0; i < n; i++) { const h = hash(i, k.x), r = i & 1, u = ((i >> 1) + 0.5 + r * 0.45) / m * 2 - 1, off = (r ? 22 : -16) + (h % 17) - 8; let x = k.up ? k.x + u * k.h : k.x + off, y = k.up ? k.y + off : k.y + u * k.h, a = (h >>> 5) % 628 / 100, al = 1; if (k.broken) { const q = k.t, d = 160 + h % 200; al = clamp(1.6 - q, 0, 1); if (al <= 0) continue; x += (k.up ? u * 200 : d) * q; y += (k.up ? d : u * 200) * q + 60 * q * q; a += q * ((h % 9) - 4); } ctx.globalAlpha = al; DEEP.put(ctx, this.sp('crust', [-74, -74, 74, 74], 1.4, h % 5), x, y, a, 0.86 + (h >>> 9) % 30 / 100); ctx.globalAlpha = 1; } void t;
  },
  // ---------- in front: kelp, specks, the dark, and what to press
  top(st) {
    const t = reduceMotion ? 0 : G.clock, S = SUBD, V = Cam.view(), s = st.sub, c = st.claw, L = S.land, q = st.sq;
    for (const k of st.knots) if (Cam.see(k.x, 660, 460)) this.curtain(k, st, t);
    if (V.y < 1100) for (const [x, h] of [[3620, 360], [3980, 300], [4560, 260], [5290, 330], [5400, 300]]) { const y = L.y(x) + 20, a = clamp(Math.hypot(clamp(s.y, y - h, y) - s.y, x - s.x) / 90 - 0.9, 0.3, 1); ctx.globalAlpha = a; DEEP.kelp(x, y, h, x, 'dim', 1.5); ctx.globalAlpha = 1; }
    SEA.specks(st.dk > 0.3 ? 46 : 34, st.dk > 0.3 ? '#a8d8ff' : '#eaffff', st.dk > 0.3 ? 0.55 : 0.4);
    DEEP.splashes();
    if (st.dk > 0.01) { const holes = [[c.x, c.y, 250, '#fff3c8', 1.5], [s.x, s.y - 10, 150, '#ffe0a0', 0.9], [s.x + s.face * 170, s.y, 190, '#fff3c8', 0.8]]; for (const a of st.anglers) if (a.lure) holes.push([a.lure[0], a.lure[1], 74, '#9affd0', 1]); if (q.mode !== 'sleep' && q.mode !== 'away') holes.push([q.x - 50, q.y, 250, '#ff9a7a', 0.9]); else if (q.eye > 0.1) holes.push([5880, 2340, 170, '#ffc24a', 0.9]); if (q.arm.st === 'aim') holes.push([q.arm.x, q.arm.y, 100, '#ff6a4a', 1]); for (const o of st.things) if (o.live) holes.push([o.x, o.y, 60, '#ffd08a', 0.6]); for (const b of st.bags) holes.push([b.x, b.y - 40, 130, '#ffb85c', 0.8]); if (V.x > 11000) holes.push([st.wreck.x - 330, st.wreck.y - 240, 210, '#ffb85c', 1], [st.wreck.x, st.wreck.y - 60, 170, '#ffd86a', 0.9]); if (q.mode === 'stuck') holes.push([st.anchor.x, st.anchor.y, 130, '#ffe0a0', 0.9]); if (V.y + V.h > 2900 && V.x < 11000 && !Lumen.on()) for (const x of [8150, 8420, 8640, 8900, 9180, 9330]) holes.push([x, L.y(x) - 100, 240]); SEA.dark(st.dk, holes); }
    // what to press
    if (st.phase !== 'go' || G.mode !== 'play') return; const pl = S.plan(st), z = [[s.x + 66, s.y - 64], [s.x - 66, s.y - 64]], say = (id, w, str) => HUD.prompt(id, w, str, { at: z[id] });
    if (st.t < 9 && st.got === 0) { say(0, ['left', 'right'], 'Steer'); say(1, ['left', 'right'], 'Reach!'); }
    if (pl.why === 'pull') { say(0, pl.sx < s.x ? 'left' : 'right', 'Pull!'); say(1, pl.sx < s.x ? 'left' : 'right', 'Pull!'); } else if (!c.hold && S.can(st)) say(1, 'act', pl.why === 'pinch' ? 'Pinch it!' : 'Grab'); else if (pl.why === 'throw') say(1, 'act', 'Throw!');
    if (pl.turbo && pl.why === 'go' && st.walls.some(w => !w.broken && Math.hypot(w.x - s.x, w.y - s.y) < 420)) say(0, 'act', 'Turbo!');
    if (pl.why === 'plug' && Math.abs(s.x - 2975) < 200) HUD.point(st.plug.x - 54, st.plug.y - 16, { id: 1 }); else if (pl.why === 'knot') HUD.point(pl.tx, pl.ty - 22, { id: 1 }); else if (pl.why === 'anchor') HUD.point(st.anchor.x, st.anchor.y - 40, { id: 1 }); else if (pl.why === 'bag') HUD.point(pl.bag.x, pl.bag.y - 60, { id: 1 }); else if (pl.why === 'hook') HUD.point(pl.tx, pl.ty - 26, { col: C.gold }); else if (pl.why === 'pinch') HUD.point(q.arm.x, q.arm.y - 22, { id: 1 });
  },
  // A curtain of weed, tied up with an old rope: nine stems, five to the right and four to the left. Tied and wide open each half is
  // one picture that sways (DEEP.stand), so that the leaves aren't copied over each other; only while it opens every stem is drawn
  curtain(k, st, t) {
    const e = k.open * k.open * (3 - 2 * k.open), hold = st.claw.hold === k ? k.strain : 0, y0 = SUBD.sea + 14, yk = SUBD.foot(k.x) + 14, pin = y => (1 - e) * Math.exp(-(((y - k.y) / 74) ** 2)), at = i => (i - 4) * 15 * (1 - e) + (i < 4 ? -1 : 1) * e * (110 + Math.abs(i - 4) * 26);
    for (const side of [0, 1]) {
      const all = side ? [8, 7, 6, 5, 4] : [0, 1, 2, 3], far = at(all[0]), near = at(all[all.length - 1]), lean = y => Math.sin(t * 0.9 + k.i + side * 2.2 + (yk - y) / (yk - y0) * 5) * 7 * (1 - pin(y)) - hold * 40 * Math.exp(-(((y - k.y) / 120) ** 2));
      const stem = (i, c, dx) => { const X = at(i), y1 = SUBD.foot(k.x + X) + 14, P = []; for (let j = 0; j <= 14; j++) { const y = y1 + (y0 - y1) * j / 14; P.push([X - X * pin(y) * 0.8 + dx(y), y]); } DEEP.weed(P, i + k.i * 9, i % 3 === 1 ? 'dim' : 'kelp', y => 0.92 - 0.6 * pin(y), c); };
      // (an open one lets the submarine show through)
      const s = st.sub.x - k.x, gap = Math.max(0, Math.min(far, near) - s, s - Math.max(far, near)), al = 1 - e * (1 - clamp(gap / 80 - 0.6, 0.3, 1)), still = e === 0 || e === 1;
      const cv = still && DEEP.stand('curtain' + k.i + side + (e ? 'open' : 'tied'), ['kelp', 'dim'], [Math.min(far, near) - 100, y0 - 90, Math.max(far, near) + 100, yk + 130], c => { for (const i of all) stem(i, c, () => 0); });
      if (cv) { ctx.globalAlpha = al; DEEP.sway(cv, k.x, 0, lean, { step: 34 }); } else { ctx.globalAlpha = 1 - (1 - al) ** 0.5; ctx.save(); ctx.translate(k.x, 0); for (const i of all) stem(i, null, lean); ctx.restore(); }
    } ctx.globalAlpha = 1;
    if (!k.done) { const x = k.x - hold * 40, y = k.y; Lumen.lamp(x, y, 90, '#ffe9a8', 0.35); DEEP.put(ctx, this.sp('bow', [-44, -30, 44, 50], 1.5), x, y, hold * Math.sin(t * 50) * 0.05, 1.1); if (st.claw.hold === k) HUD.meter(x, y - 44, 70, k.strain, '#e2b65a'); }
  },
};
Quill.pens(SUBDraw, ['rear', 'tunnel', 'hollow', 'peek', 'smoker', 'rib', 'crust', 'bow', 'eelhole', 'dizzyPic', 'smokePic']);
