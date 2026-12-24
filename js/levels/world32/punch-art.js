/* Pip & Bo - World 32, 32-4 Power Punch Showdown: the five arenas (Dec 2026, the redraw). The rules are in power-punch-showdown.js,
   the ledges, the crowds, what sweeps through and the power-ups in punch-things.js.

   HEROCITY.punchArt = R. ar.k = 0 the title fight on a roof with a boxing ring and a billboard, 1 the deck of the hero blimp over the
   clouds at noon, 2 the roofs of the Sunset Express on the bridge, 3 the wrecking yard in a thunderstorm, 4 a table of rock on the moon.
   Inked with INKER, kept pictures (K.put, K.still, K.tiles), under Lens.apply.
     R.back(k, t)      the sky and everything far away
     R.floor(ar, t)    what they fight on (its top is at ar.GY from ar.L to ar.R; past its ends is the long drop)
     R.flash(t)        how bright the lightning is now (0..1)
     R.front(k, t)     in front of the fighters: rain, bridge posts, mist */
'use strict';

(() => {
  const K = HEROCITY, I = INKER, T = K.city, INK = I.INK, TAU = Math.PI * 2, RA = K.roofArt, R = K.punchArt = {}, h = K.hash, put = K.put, dk = I.dk, lt = I.lt, mix = I.mix, { poly, oval, glow, star } = RA;
  const mod = (a, n) => ((a % n) + n) % n, cl = (v, a = 0, b = 1) => clamp(v, a, b), rgba = (c, a) => rgbaOf(c, a), PIP = '#b9432f', BO = '#34607f', CREAM = '#efe3c4';
  R.PIP = PIP; R.BO = BO; R.CREAM = CREAM;

  T.LIGHT.gala = Object.assign({}, T.LIGHT.night, { sky: [[0, '#14173a'], [0.34, '#342a58'], [0.6, '#7c3a58'], [0.8, '#c9664e'], [1, '#eeb068']], cloud: ['#e2917a', '#95506a', '#48305c', '#1a1636'], far: ['#7a4a66', '#6a4468'], mid: ['#3c3260', '#4d3056', '#2c3c5e'], near: ['#33304f', '#4c2f45', '#28445a', '#553540'], haze: '#b8605a', lit: 0.46 });

  /* ---------- the skies ---------- */
  function moonSky() {
    I.wash(-80, -80, W + 80, H + 80, [[0, '#070914'], [0.55, '#10183a'], [1, '#2a3a68']]); const Q = I.rng(9);
    // the milky way: a slanting band of dust, thousands of stars in it
    ctx.save(); ctx.translate(400, 190); ctx.rotate(-0.42); for (let i = 0; i < 7; i++) { ctx.save(); ctx.scale(1, 0.2 + i * 0.05); glow(-330 + i * 120, 0, 190, ['#6a78c0', '#8a6aa0', '#7f90cc'][i % 3], 0.3); ctx.restore(); } I.tone(-620, -74, 620, 74, '#b9c0ea', (x, y) => cl(0.34 - Math.abs(y) / 210) * (0.3 + I.nz(x / 60, 4) * 0.9), { cell: 5 }); ctx.fillStyle = '#e9e6f4'; ctx.beginPath(); for (let i = 0; i < 900; i++) { const x = Q(-640, 640), y = (Q() + Q() + Q() - 1.5) * 74, r = Q(0.25, 0.8); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fill(); ctx.restore();
    ctx.fillStyle = '#f6efd8'; ctx.beginPath(); for (let i = 0; i < 240; i++) { const x = Q(-60, W + 60), y = Q(-60, 470), r = Q(0.4, 1.3) * (Q() < 0.1 ? 1.7 : 1); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fill(); for (let i = 0; i < 16; i++) I.glint(Q(0, W), Q(0, 380), Q(3, 7), '#fdf8e6');
    // the earth, half in its own night
    const ex = 706, ey = 158, r = 112; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(ex, ey, r * 0.9, ex, ey, r * 2.2); g.addColorStop(0, 'rgba(110,170,220,0.5)'); g.addColorStop(1, 'rgba(110,170,220,0)'); ctx.fillStyle = g; ctx.fillRect(ex - 260, ey - 260, 520, 520); ctx.restore();
    I.shape(() => circle(ex, ey, r), '#3f7fa6', { lw: 2.4, sh: 0, in() {
      I.wash(ex - r, ey - r, ex + r, ey + r, [[0, '#8cc0cf'], [0.35, '#4a8db0'], [1, '#28587e']]); const land = [[[-70, -62], [-34, -84], [6, -76], [20, -52], [-4, -40], [-12, -18], [-34, -8], [-44, 14], [-58, -14], [-78, -32]], [[-34, 20], [-8, 16], [10, 36], [2, 62], [-14, 92], [-26, 64], [-38, 42]], [[36, -70], [72, -58], [96, -24], [84, 4], [60, -2], [52, 20], [66, 48], [46, 74], [34, 34], [22, 6], [34, -24], [26, -46]]];
      for (const L of land) { const p = () => { ctx.beginPath(); L.forEach(([x, y], i) => { const [a, b] = L[(i + 1) % L.length], mx = ex + (x + a) / 2, my = ey + (y + b) / 2; if (!i) { const z = L[L.length - 1]; ctx.moveTo(ex + (x + z[0]) / 2, ey + (y + z[1]) / 2); } ctx.quadraticCurveTo(ex + x, ey + y, mx, my); }); ctx.closePath(); }; I.shape(p, '#7f9a5c', { lw: 1.3, sh: 9, sc: '#56743f', cell: 3.2 }); }
      I.spots(ex - 60, ey - 70, 150, 100, 26, '#b79a62', { r: 4, seed: 3 }); for (const [x, y, l, w] of [[-92, -20, 84, 9], [-40, -46, 60, 6], [6, 6, 70, 9], [-66, 52, 96, 10], [16, 52, 60, 6], [-10, -88, 60, 7], [40, -20, 46, 6]]) { I.lines([[ex + x, ey + y, ex + x + l * 0.5, ey + y - 9, ex + x + l, ey + y + 3]], w, { q: true, a: 0, b: 0, col: '#f4f1e2', wob: 1 }); I.lines([[ex + x + 4, ey + y + 4, ex + x + l * 0.5, ey + y - 3, ex + x + l - 5, ey + y + 6]], 1.2, { q: true, a: 0, b: 0, col: '#4a6f8a' }); }
      I.tone(ex - r, ey - r, ex + r, ey + r, '#0c1230', (x, y) => cl(((x - ex) * 0.8 + (y - ey) * 0.5) / r * 1.25 - 0.12) * 1.1, { cell: 4.4 }); ctx.fillStyle = 'rgba(9,12,34,0.72)'; ctx.beginPath(); ctx.arc(ex, ey, r + 2, -0.78, 1.9); ctx.bezierCurveTo(ex + 30, ey + 66, ex + 66, ey - 30, ex + Math.cos(-0.78) * r, ey + Math.sin(-0.78) * r); ctx.fill(); } });
    ctx.strokeStyle = 'rgba(214,238,244,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ex, ey, r - 2, 2.2, 5.1); ctx.stroke();
    // a comet
    I.lines([[196, 92, 330, 36], [198, 95, 300, 62], [198, 90, 280, 40]], [7, 4, 3], { a: 1, b: 0, col: 'rgba(200,214,240,0.5)' }); I.fill(() => circle(196, 93, 4.6), '#fbf6e2');
  }
  const SKY = [
    () => { T.sky('gala', { stars: 90, horizon: 480, seed: 12, clouds: [[150, 236, 380, 90], [830, 262, 420, 104], [500, 300, 300, 50]] }); for (const [x, y, r, c] of [[200, 470, 260, '#e8734a'], [560, 480, 300, '#f2a04e'], [860, 460, 240, '#c8506a']]) glow(x, y, r, c, 0.3); },
    () => T.sky('noon', { sun: [176, 92, 40], rays: 24, horizon: 540, seed: 21, clouds: [[620, 214, 460, 130], [210, 300, 360, 90], [930, 330, 320, 90]] }),
    () => T.sky('dusk', { sun: [480, 326, 112], rays: 30, horizon: 470, seed: 33, clouds: [[150, 190, 380, 84], [850, 170, 400, 92], [520, 104, 300, 46]] }),
    () => T.sky('storm', { horizon: 480, seed: 44, clouds: [[40, 140, 420, 140], [330, 118, 460, 130], [660, 150, 460, 150], [930, 128, 420, 140], [220, 230, 380, 84], [610, 246, 420, 80]] }),
    moonSky,
  ];
  const haze = (y0, y1, c, a) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, a)); ctx.fillStyle = g; ctx.fillRect(-80, y0, W + 160, y1 - y0 + 60); };

  /* ---------- far things ---------- */
  const beam = (x, y, a, w, l, op) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, y); ctx.rotate(a); const g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, 'rgba(255,232,196,' + op + ')'); g.addColorStop(1, 'rgba(255,232,196,0.03)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-w, -l); ctx.lineTo(w, -l); ctx.lineTo(6, 0); ctx.fill(); ctx.restore(); };
  // a stroke of lightning behind the towers, the same one for as long as it burns
  function strike(x, a, seed) { const S = [], go = (px, py, w, ang, n) => { for (let i = 0; i < n; i++) { const g = ang + (h(seed * 3.1 + i * 7 + py) - 0.5) * 1.5, l = 20 + h(seed + i * 3 + px) * 30, qx = px + Math.sin(g) * l, qy = py + Math.cos(g) * l; S.push([px, py, qx, qy, w * (1 - i / n * 0.6)]); if (w > 3 && h(seed + i * 11) < 0.4) go(qx, qy, w * 0.5, g + (h(i + seed) < 0.5 ? -0.8 : 0.8), 4); px = qx; py = qy; } }; go(x, 20, 6, 0, 13); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; for (const [c, k, e] of [['rgba(170,214,226,0.35)', 2.6, 6], ['#eef6e8', 1, 0]]) { ctx.strokeStyle = c; for (const [p, q, r, z, w] of S) { ctx.lineWidth = w * k + e; ctx.beginPath(); ctx.moveTo(p, q); ctx.lineTo(r, z); ctx.stroke(); } } ctx.restore(); }
  // a biplane that tows a banner
  function plane(x, y, t) {
    put('fplane', x, y, [-66, -44, 372, 44], () => {
      I.lines([[54, 0, 96, -8], [54, 2, 96, 14]], 1.3, { a: 1, b: 1 }); const w = u => Math.sin(u * 0.045) * 4, P = []; for (let q = 96; q <= 360; q += 12) P.push([q, -17 + w(q)]); for (let q = 360; q >= 96; q -= 12) P.push([q, 21 + w(q)]);
      I.shape(P, CREAM, { lw: 2.2, sh: 0, in() { for (let q = 120; q < 360; q += 70) I.right(q, -20, q + 34, 26, '#b9a477', { cell: 3.4, k: 0.55 }); ctx.fillStyle = PIP; ctx.fillRect(96, -22, 9, 48); } }); 'FIGHT! FIGHT! FIGHT!'.split('').forEach((c, i) => I.letters(c, 118 + i * 11.8, 2 + w(118 + i * 11.8), 21, '#a5342a'));
      const wing = (y0, x0) => { I.shape([[x0 - 13, y0], [x0 + 15, y0 - 2], [x0 + 17, y0 + 4], [x0 - 12, y0 + 6]], '#d9a640', { lw: 1.7, sh: 2, tone: false }); }; I.lines([[-24, -20, -20, 9], [-6, -21, -4, 9], [-24, -20, -4, 9]], 1.5, { a: 1, b: 1 }); wing(9, -13);
      I.shape(() => { ctx.beginPath(); ctx.moveTo(-46, -4); ctx.quadraticCurveTo(-44, -13, -30, -13); ctx.lineTo(34, -8); ctx.lineTo(46, -26); ctx.lineTo(56, -26); ctx.lineTo(53, 1); ctx.lineTo(30, 8); ctx.lineTo(-30, 11); ctx.quadraticCurveTo(-46, 9, -46, -4); ctx.closePath(); }, '#a9392e', { lw: 2.1, sh: 6, cell: 3 }); I.lines([[-32, -13, -34, 10], [-28, 3, 40, -1]], 1.2, { a: 0.6, b: 0.4 }); wing(-24, -14); T.folk(23, 'joy', 6, -9, 0.42, { hat: false }); I.box(-3, -13, 20, 5, dk('#a9392e', 0.2), { sh: 0, lw: 1.2 });
      I.lines([[-20, 11, -24, 22], [-10, 11, -20, 22]], 1.8, { a: 1, b: 1 }); I.shape(() => circle(-22, 24, 6), '#3a3440', { lw: 1.4, sh: 2, tone: false }); I.shape(() => circle(-48, -2, 4), '#d9a640', { lw: 1.2 });
    }, 1.5); ctx.fillStyle = 'rgba(240,232,208,0.45)'; ctx.beginPath(); ctx.ellipse(x - 52, y - 2, 3, 21, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke();
  }
  // a hanger bridge that rushes by behind the train
  const TR = 480;
  const truss = () => { const c = '#8f3a34', y = u => 92 * (1 - u) * (1 - u) + 1000 * u * (1 - u) + 92 * u * u; const S = []; for (let j = 1; j < 14; j++) { const u = j / 14; S.push([u * TR, y(u), u * TR, 452]); } I.lines(S, 2.6, { a: 1, b: 1, wob: 0 }); I.lines(S.map(([a, b, d, e]) => [a - 0.6, b, d - 0.6, e]), 0.9, { a: 1, b: 1, wob: 0, col: '#d98a62' }); const C = []; for (let j = 0; j <= 24; j++) C.push(j / 24 * TR, y(j / 24)); I.cable(C, 6.5, c, { twist: 9 }); };
  const tower = () => { const c = '#8f3a34'; for (const x of [-26, 10]) I.box(x, 60, 16, 410, c, { sh: 6, lw: 2.1 }); const X = []; for (let y = 108; y < 450; y += 56) X.push([-14, y, 14, y + 56], [14, y, -14, y + 56]); I.bars(X, 3.4, c, { lw: 1.3 }); for (let y = 104; y < 460; y += 56) I.girder(-30, y - 5, 60, 10, c, { lw: 1.7, rust: 0 }); I.box(-34, 50, 68, 16, lt(c, 0.12), { sh: 22, lw: 2.2 }); I.shape(() => { ctx.beginPath(); ctx.arc(0, 50, 11, Math.PI, 0); ctx.closePath(); }, '#d9a640', { lw: 1.8, sh: 6 }); I.lines([[0, 39, 0, 20]], 2.2, { a: 1, b: 0.6 }); };
  // a tower crane with its jib right over the yard: x = its mast, dir = where the jib points, hx = what it carries hangs there
  function crane(i, x, dir, y, len) {
    put('ycrane' + i, x, 0, [dir > 0 ? -108 : -len - 24, -70, dir > 0 ? len + 24 : 108, H + 20], () => {
      const c = '#c08a34'; ctx.save(); ctx.scale(dir, 1); I.lit(I.light[0] * dir, I.light[1], () => {
        const Z = []; for (let q = y; q < H + 20; q += 26) Z.push([-13, q, 13, q + 26], [13, q, -13, q + 26]); I.bars(Z, 2.4, c, { lw: 1 }); I.bars([[-15, y, -15, H + 20], [15, y, 15, H + 20]], 5.4, c, { lw: 1.7 }); for (let q = y; q < H; q += 78) I.girder(-19, q - 3, 38, 6, c, { lw: 1.4, rust: 0 });
        const J = [], n = Math.round((len - 24) / 24); for (let q = 0; q < n; q++) { const a = 18 + q * 24; J.push([a, y, a + 12, y - 19], [a + 12, y - 19, a + 24, y]); } for (let q = 0; q < 3; q++) J.push([-18 - q * 22, y, -29 - q * 22, y - 15], [-29 - q * 22, y - 15, -40 - q * 22, y]); I.bars(J, 2.2, c, { lw: 0.9 }); I.bars([[-88, y, len + 18, y], [18, y - 19, len, y - 19], [len, y - 19, len + 18, y]], 4.4, c, { lw: 1.6 }); I.cable([-78, y - 4, 0, y - 62, len * 0.62, y - 21], 1.6, '#8d9298', { lw: 1 });
        I.shape([[-15, y - 2], [0, y - 66], [15, y - 2]], c, { lw: 1.9, sh: 8 }); I.box(-92, y + 1, 34, 34, '#7d7f88', { sh: 11, lw: 2, grit: 1 }); I.box(15, y + 4, 28, 30, '#a5433a', { sh: 8, lw: 2 }); I.shape(() => rr(20, y + 8, 18, 14, 2), '#ffe2a0', { lw: 1.4 }); }); ctx.restore();
    }, 1.35);
  }
  function rocket(x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1; ctx.globalAlpha = (1 - u) * 0.9; put('rpuff' + i, Math.sin(i * 3) * 6, 46 + u * 74, [-22, -22, 22, 22], () => I.puff(0, 0, 17, '#d9d3cc', { seed: i }), 1.4, 0.3 + u * 0.9); } ctx.globalAlpha = 1;
    put('rocket2', 0, 0, [-30, -56, 30, 54], () => { I.shape([[-8, 28], [-12, 40], [0, 54], [12, 40], [8, 28]], '#e8923c', { lw: 1.4, sh: 0 }); I.fill([[-4, 28], [0, 44], [4, 28]], '#fff0b0'); for (const q of [-1, 1]) I.shape([[q * 9, 4], [q * 25, 24], [q * 25, 36], [q * 9, 27]], '#a9392e', { lw: 1.8, sh: 5, tone: false }); I.shape(() => { ctx.beginPath(); ctx.moveTo(0, -54); ctx.quadraticCurveTo(22, -16, 11, 29); ctx.lineTo(-11, 29); ctx.quadraticCurveTo(-22, -16, 0, -54); ctx.closePath(); }, '#e9e2cf', { lw: 2.1, sh: 8, cell: 3, in() { I.fill([[-20, -54], [20, -54], [20, -32], [-20, -32]], '#a9392e'); ctx.fillStyle = '#a9392e'; ctx.fillRect(-20, 16, 40, 5); } }); I.shape(() => circle(0, -13, 7), '#7fb4bd', { lw: 2, sh: 3, tone: false }); }, 1.5); ctx.restore();
  }
  // the moon's mountains and a base with people in its windows
  const ridge = (key, y, amp, col, sc, lw, n) => put('ridge' + key, 0, 0, [-80, y - amp - 24, W + 80, H + 40], () => {
    const P = [[-78, H + 38]], Q = I.rng(amp); for (let i = 0; i <= n; i++) { const x = -78 + i * (W + 156) / n; P.push([x, y - (i % 2 ? Q(0.55, 1) : Q(0.05, 0.4)) * amp]); } P.push([W + 78, H + 38]);
    I.shape(() => { ctx.beginPath(); P.forEach(([a, b], i) => { if (!i) return ctx.moveTo(a, b); const p = P[i - 1]; if (i > 1 && i < P.length - 1) ctx.quadraticCurveTo(p[0] + (a - p[0]) * 0.5, p[1] + (b - p[1]) * (b < p[1] ? 0.18 : 0.8), a, b); else ctx.lineTo(a, b); }); ctx.closePath(); }, col, { lw, sh: 0, in() {
      for (let i = 2; i < P.length - 2; i += 1) if (P[i][1] < P[i - 1][1] && P[i][1] < P[i + 1][1]) { const [a, b] = P[i], [e, f] = P[i + 1]; I.fill([[a, b - 3], [e + 4, f], [e - 8, f + amp * 0.6], [a + 6, f + amp * 0.45], [a - 6, b + (f - b) * 0.5], [a + 5, b + (f - b) * 0.22]], sc); I.hatch(a - 14, b, e - a + 20, f - b + 30, { ang: 1.1, gap: 4.6, len: 15, w: 1.1, d: (u, v) => cl(0.75 - Math.abs(u - a - (v - b) * 0.45) / 26), seed: i }); }
      I.down(-80, y - amp * 0.2, W + 80, y + 90, sc, { k: 0.75, cell: 4.6 }); const C1 = I.rng(amp + 3); for (let i = 0; i < 11; i++) { const x = C1(-40, W + 40), a = C1(12, 34), q = y + C1(16, 74); I.fill(oval(x, q, a, a * 0.26), sc); I.lines([[x - a, q, x, q + a * 0.36, x + a, q]], 1.6, { q: true, a: 0.2, b: 0.2, col: lt(col, 0.45) }); I.lines([[x - a, q, x, q - a * 0.34, x + a, q]], 1.6, { q: true, a: 0, b: 0 }); } } });
  }, 1.3);
  function base(x, y, t, i) {
    put('mbase' + i, x, y, [-120, -96, 120, 14], () => {
      I.lines([[-104, 2, 106, 2]], 5, { a: 0.3, b: 0.3 }); I.box(-104, -24, 208, 27, '#a9b0c4', { sh: 34, lw: 2, sc: '#545c84' }); I.rivets(-98, -20, 96, -20, 14, 1); for (let q = -92; q < 60; q += 34) { I.shape(() => rr(q, -16, 22, 12, 3), '#ffdf95', { lw: 1.5 }); I.lines([[q + 11, -16, q + 11, -4]], 1, { a: 1, b: 1 }); }
      for (const [q, r] of i ? [[-44, 34], [36, 48]] : [[-40, 50], [48, 36]]) { const D = () => { ctx.beginPath(); ctx.arc(q, -23, r, Math.PI, 0); ctx.closePath(); }; I.shape(D, '#d6d9e2', { lw: 2.2, sh: r * 0.36, sc: '#6a7298', cell: 3.4 }); const G1 = () => { ctx.beginPath(); ctx.arc(q, -25, r * 0.7, Math.PI, 0); ctx.closePath(); }; I.shape(G1, '#e9c987', { lw: 1.8, in() { I.wash(q - r, -r, q + r, -23, [[0, '#8fb9bd'], [1, '#ffe6a2']]); T.folk(q + 60, 'calm', q - r * 0.26, -24, r / 66); T.folk(q + 71, 'joy', q + r * 0.28, -24, r / 66); I.lines([[q - r * 0.5, -34, q - r * 0.1, -25 - r * 0.6]], 2.4, { col: 'rgba(255,255,255,0.6)', a: 0, b: 0 }); } }); I.lines([[q, -25 - r * 0.7, q, -25]], 1.5, { a: 1, b: 1 }); I.box(q - r - 3, -27, r * 2 + 6, 5, '#8f97b4', { sh: 10, lw: 1.6 }); }
      I.lines([[96, -24, 96, -78], [88, -64, 104, -64]], 2.4, { a: 1, b: 1 }); I.shape(() => { ctx.beginPath(); ctx.arc(96, -80, 12, 0.3, 0.3 + Math.PI); ctx.closePath(); }, '#d6d9e2', { lw: 1.7, sh: 4, tone: false });
    }, 1.4); const on = Math.sin(t * 4 + i) > 0; if (on) glow(x + 96, y - 80, 20, '#ff7a5a', 0.7); ctx.fillStyle = on ? '#ff8a6a' : '#7a2a22'; circle(x + 96, y - 82, 2.6); ctx.fill();
  }

  /* ---------- the back of every arena ---------- */
  R.flash = t => { const u = mod(t, 5.3); return u < 0.12 ? 1 : u < 0.2 ? 0.2 : u < 0.5 ? 1 - (u - 0.2) / 0.3 : 0; };
  R.back = (k, t) => {
    K.still('psky' + k, SKY[k], 1.25); const row = (key, s, y0, y1, w, base, a, b, tier, L, seed) => K.tiles('p' + key + k, s, y0, y1, w, 2, m => T.row(0, w, base, a, b, { tier, L, seed: m + seed + k * 7 }), 1.3);
    if (k === 0) {
      for (const [x, s, a] of [[170, 0.5, 0], [540, 0.37, 2], [820, 0.44, 4]]) beam(x, 480, Math.sin(t * s + a) * 0.5, 58, 520, 0.34);
      T.blimp(mod(-t * 9 + 700, 1400) - 220, 92 + Math.sin(t * 0.5) * 5, 0.8, t, 'night'); T.copter(mod(t * 26, 1400) - 200, 150 + Math.sin(t * 0.9) * 8, 0.6, t); row('far', 0, 90, 480, 960, 474, 130, 250, 0, 'gala', 2);
      for (let i = 0; i < 3; i++) { const j = Math.floor(t * 0.36 + i * 0.41), u = (t * 0.36 + i * 0.41) - j; if (u < 0.85) K.bridgeArt.firework([110, 838, 300][i] + (h(j) - 0.5) * 80, 120 + i * 24, u / 0.85, ['#efb84a', '#7fbf8f', '#e0705a'][i], i); }
      row('mid', 40, 110, 510, 960, 506, 120, 236, 1, 'gala', 5); K.still('pnear0', () => { T.row(150, 810, 590, 210, 330, { tier: 2, L: 'gala', seed: 31, w: 132, haze: 0.4 }); haze(400, H, '#4a2a4a', 0.6); }, 1.35);
    } else if (k === 1) {
      K.tiles('pc1', t * 7, 90, 330, 960, 2, m => { const L = T.LIGHT.noon; for (let i = 0; i < 3; i++) T.cloud(150 + i * 320 + h(m * 7 + i) * 40, 200 + h(m + i * 3) * 90, 190 + h(i + m * 5) * 70, 46 + h(i + m) * 18, L.cloud, m * 5 + i + 60); }, 1.25);
      row('far', t * 8, 250, 600, 900, 590, 120, 250, 0, 'noon', 3); plane(mod(-t * 46, 1600) - 300, 132 + Math.sin(t) * 5, t); for (let i = 0; i < 2; i++) RA.hab(mod(i * 640 + 300 - t * 9, 1200) - 110, 226 + i * 40 + Math.sin(t * 0.8 + i * 2) * 8, 0.74 + i * 0.16, i, t); row('mid', t * 18, 300, 650, 960, 640, 130, 260, 1, 'noon', 9);
      K.tiles('pc2', t * 32, 360, H + 30, 960, 2, m => { const L = T.LIGHT.noon; I.wash(-1, 470, 961, H + 30, [[0, rgba('#e9efe6', 0)], [0.5, '#e4ebe4'], [1, '#c4d4da']]); for (let i = 0; i < 4; i++) T.cloud(120 + i * 240 + h(m * 3 + i) * 20, 500 + h(m + i) * 14, 226, 74 + h(i + m) * 20, L.cloud, m * 9 + i + 80); for (let i = 0; i < 4; i++) T.cloud(110 + i * 240, H + 26, 230, 60, L.cloud, m * 9 + i + 90); }, 1.25);
      for (let g = 0; g < 4; g++) T.bird(mod(g * 300 - t * (34 + g * 4), 1300) - 100, 190 + (g % 3) * 56 + Math.sin(t * 2 + g) * 8, 0.9, t * 8 + g, '#f3efe4');
    } else if (k === 2) {
      row('far', t * 26, 150, 480, 900, 462, 100, 210, 0, 'dusk', 4); for (let g = 0; g < 4; g++) T.bird(mod(g * 290 - t * (60 + g * 5), 1300) - 100, 130 + (g % 3) * 40 + Math.sin(t * 2 + g) * 8, 0.8, t * 8 + g, '#f0d2b0'); row('mid', t * 78, 180, 480, 960, 470, 90, 190, 1, 'dusk', 6);
      // the river, on fire with the evening
      K.still('priver', () => { I.wash(-60, 452, W + 60, H + 40, [[0, '#e8935a'], [0.35, '#a8565a'], [1, '#4a2a52']]); I.lines([[-60, 453, W + 60, 453]], 2.2, { a: 1, b: 1 }); I.tone(300, 454, 660, 540, '#ffe2a0', (x, y) => cl(0.85 - Math.abs(x - 480) / (60 + (y - 452) * 1.3)), { cell: 5 }); }); ctx.fillStyle = '#ffdc9a'; ctx.beginPath(); for (let i = 0; i < 26; i++) { const x = mod(i * 91 - t * (120 + i % 4 * 46), 1140) - 90, y = 459 + (i * 37) % 62, l = 26 + i % 3 * 18; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 2.4, x + l, y); ctx.quadraticCurveTo(x + l / 2, y + 1.6, x, y); } ctx.fill();
      const V = Lens.view(), s = t * 300, a0 = Math.floor((s + V.x - 60) / TR), a1 = Math.ceil((s + V.x + V.w + 40) / TR); for (let i = a0; i <= a1; i++) put('truss2', i * TR - s, 0, [-8, 70, TR + 8, 460], truss, 1.25); for (let i = a0; i <= a1; i++) put('btower', i * TR - s, 0, [-42, 12, 42, 474], tower, 1.3);
      K.tiles('pdeck', s, 440, 482, 480, 1, () => { I.girder(-4, 450, 488, 26, '#7a342e', { lw: 2, ends: false }); I.lines([[0, 446, 480, 446]], 4, { a: 1, b: 1 }); }, 1.3);
    } else if (k === 3) {
      const f = R.flash(t); if (f > 0) { ctx.globalAlpha = f * 0.4; ctx.fillStyle = '#cfe4ea'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.globalAlpha = 1; strike(170 + h(Math.floor(t / 5.3)) * 620, f, Math.floor(t / 5.3)); }
      row('far', 0, 150, 490, 960, 484, 100, 210, 0, 'storm', 8); K.tiles('psite', 60, 150, H + 24, 900, 2, m => { RA.site(m, 0); }, 1.25); K.still('pgloom', () => { ctx.fillStyle = 'rgba(16,28,48,0.42)'; ctx.fillRect(0, 150, W, H); haze(380, H + 20, '#22384c', 0.8); });
      crane(0, 74, 1, 74, 420); crane(1, 886, -1, 52, 300);
    } else {
      const u = (t * 0.045) % 1; rocket(-90 + u * 1160, 330 - Math.sin(u * Math.PI) * 250, -Math.cos(u * Math.PI) * 0.7 + Math.PI / 2, t); ridge('a', 420, 92, '#6f7aa6', '#343d6c', 1.8, 15); base(172, 446, t, 0); base(836, 452, t + 2, 1); ridge('b', 486, 44, '#9aa3c2', '#49527f', 2.2, 13);
      put('mflag', 300, 470, [-12, -92, 74, 8], () => { I.lines([[0, 3, 0, -84]], 4.6, { a: 1, b: 1 }); I.lines([[-0.6, 3, -0.6, -84]], 1.8, { a: 1, b: 1, col: '#e6e2d6' }); I.shape([[2, -84], [66, -80], [64, -42], [2, -46]], PIP, { lw: 2, sh: 7 }); I.letters('P + B', 33, -62, 21, CREAM, { lw: 2.4 }); I.lines([[1, -84, 68, -80]], 2.4, { a: 1, b: 1 }); I.spots(-10, -2, 22, 7, 9, '#343d6c', { r: 2 }); }, 1.5);
    }
  };

  /* ---------- what they fight on ---------- */
  const beacon = (x, y, t, d) => { // a warning lamp at each end, on its own foot
    const on = Math.sin(t * 5 + d) > 0; put('beacon' + on, x, y, [-10, -30, 10, 3], () => { I.box(-7, -5, 14, 6, '#5a5f68', { sh: 4, lw: 1.5 }); I.box(-3.4, -13, 6.8, 9, '#8d9298', { sh: 2, lw: 1.3, tone: false }); I.shape(() => { ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-6.4, -26, 0, -26); ctx.quadraticCurveTo(6.4, -26, 6, -12); ctx.closePath(); }, on ? '#ff7a58' : '#8a2a22', { lw: 1.7, sh: 3, tone: false }); I.lines([[-3, -15, -2.6, -22]], 1.6, { col: '#ffe9d0', a: 0, b: 0 }); }, 2); if (on) glow(x, y - 18, 40, '#ff6a48', 0.55);
  };
  // the roof of round one is a boxing ring: posts with pads, three ropes along the back
  function ring(ar) {
    const w = ar.R - ar.L; put('ring', ar.L, ar.GY, [-16, -76, w + 16, 92], () => {
      I.shape([[8, -9], [w - 8, -9], [w + 2, 6], [-2, 6]], '#cfc2a0', { lw: 1.8, sh: 0, in() { I.spots(0, -9, w, 15, 60, '#8a7a5c', { r: 1.6, seed: 3 }); I.shape(oval(w / 2, -1.5, 92, 6), PIP, { lw: 0 }); I.shape(oval(w / 2, -1.5, 82, 4.8), '#cfc2a0', { lw: 0 }); I.wash(0, -9, w, -2, [[0, 'rgba(40,20,50,0.5)'], [1, 'rgba(40,20,50,0)']]); } });
      const N = 16; for (const [y, c] of [[-24, CREAM], [-40, PIP], [-56, CREAM]]) { const q = []; for (let i = 0; i <= N; i++) q.push(18 + i * (w - 36) / N, y + Math.sin(i / N * Math.PI) * 5); I.cable(q, 3.4, c, { lw: 1.4 }); } for (let i = 1; i < 4; i++) { const x = 18 + i * (w - 36) / 4; I.lines([[x, -52, x, -20]], 3, { a: 1, b: 1 }); I.lines([[x - 0.5, -52, x - 0.5, -20]], 1.1, { a: 1, b: 1, col: '#d8d0bc' }); }
      for (const [x, c] of [[10, PIP], [w - 10, BO]]) { I.cyl(x - 5, -66, 10, 68, '#8d9298', { lw: 1.9 }); I.shape(() => circle(x, -67, 6), '#c9a040', { lw: 1.7, sh: 3, tone: false }); I.box(x - 8, -62, 16, 44, c, { sh: 5, lw: 2 }); for (const y of [-48, -34]) I.lines([[x - 8, y, x + 8, y]], 1.4, { a: 1, b: 1 }); I.box(x - 9, -3, 18, 6, '#5a5f68', { sh: 5, lw: 1.6 }); }
      // the banner on the wall
      I.lines([[w / 2 - 176, 16, w / 2 - 170, 34], [w / 2 + 176, 16, w / 2 + 170, 34]], 2, { a: 1, b: 1 }); I.shape(() => { ctx.beginPath(); ctx.moveTo(w / 2 - 170, 33); ctx.quadraticCurveTo(w / 2, 40, w / 2 + 170, 33); ctx.lineTo(w / 2 + 166, 80); ctx.quadraticCurveTo(w / 2, 88, w / 2 - 166, 80); ctx.closePath(); }, CREAM, { lw: 2.3, sh: 8, sc: '#b39a72', in() { ctx.fillStyle = PIP; ctx.fillRect(w / 2 - 180, 30, 360, 8); ctx.fillRect(w / 2 - 180, 78, 360, 10); for (const x of [-120, -30, 66, 130]) I.hatch(w / 2 + x, 38, 14, 46, { ang: 1.45, gap: 4, len: 26, w: 1, d: 0.5 }); } }); I.letters('Fight night on the roof', w / 2, 60, 27, '#3a2530', { w: 300 });
    }, 1.45);
  }
  function hull(ar, t) {
    for (const q of [-1, 1]) { const x = 480 + q * 392, y = 506; put('pod' + q, x, y, [-46, -18, 46, 18], () => { I.bars([[-q * 44, 8, -q * 10, 0], [-q * 44, -4, -q * 10, -2]], 4, '#8d9298', { lw: 1.5 }); I.shape(() => { ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-22, -13, 6, -12); ctx.quadraticCurveTo(28, -9, 28, 0); ctx.quadraticCurveTo(28, 9, 6, 12); ctx.quadraticCurveTo(-22, 13, -26, 0); ctx.closePath(); }, '#d9a640', { lw: 2.2, sh: 7 }); I.lines([[-8, -12, -10, 12], [2, -12, 0, 12]], 1.4, { a: 1, b: 1 }); }, 1.5); ctx.fillStyle = 'rgba(240,232,208,0.5)'; ctx.beginPath(); ctx.ellipse(x + q * 33, y, 4, 36, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = INK; circle(x + q * 32, y, 4.4); ctx.fill(); }
    put('hull', 480, 440, [-486, -112, 440, 112], () => {
      const c = '#a9392e', e = () => { ctx.beginPath(); ctx.ellipse(0, 126, 410, 134, 0, 0, TAU); };
      I.shape([[-388, 104], [-468, -8], [-424, -14], [-322, 52]], '#d9a640', { lw: 2.6, sh: 10, in() { for (let i = 1; i < 5; i++) I.lines([[-388 - 80 * i / 5, 104 - 112 * i / 5, -322 - 102 * i / 5, 52 - 66 * i / 5]], 1.3, { a: 1, b: 1 }); } });
      I.shape(e, c, { lw: 3, sh: 0, in() {
        for (const [q, w] of [[-206, 62], [206, 62], [0, 74]]) { I.shape(() => { ctx.beginPath(); ctx.moveTo(q - w * 0.8, -20); ctx.quadraticCurveTo(q * 1.2 - w * 1.05, 60, q * 1.28 - w * 1.1, 130); ctx.lineTo(q * 1.28 + w * 1.1, 130); ctx.quadraticCurveTo(q * 1.2 + w * 1.05, 60, q + w * 0.8, -20); ctx.closePath(); }, CREAM, { lw: 1.8, sh: 0 }); }
        for (const q of [-330, -274, -136, -70, 70, 136, 274, 330]) I.lines([[q * 0.86, -10, q * 1.06, 50, q * 1.12, 124]], 1.2, { q: true, a: 0.6, b: 1 }); I.lines([[-420, 74, 0, 62, 420, 74]], 1.2, { q: true, a: 0.3, b: 0.3 }); for (let i = 0; i < 34; i++) { const x = -396 + i * 24; I.fill(() => circle(x, 31 + Math.pow(Math.abs(x) / 410, 2.6) * 74, 1.6), 'rgba(21,17,27,0.6)'); }
        I.tone(-420, 20, 420, 130, dk(c, 0.62), (x, y) => cl((y - 34) / 90) * 0.95, { cell: 5 }); I.wash(-420, 70, 420, 130, [[0, 'rgba(30,14,44,0)'], [1, 'rgba(30,14,44,0.55)']]); I.lines([[-300, 22, -20, 8, 250, 16]], 7, { q: true, a: 0, b: 0, col: 'rgba(255,246,220,0.6)' }); } });
      I.letters('PIP', -103, 60, 60, '#efb93f', { lw: 6, shadow: INK }); I.letters('BO', 104, 60, 60, '#5f9ab8', { lw: 6, shadow: INK }); I.shape(star(0, 62, 36, 15), '#efb93f', { lw: 2.6, sh: 7 });
      // the deck: planks on brackets, a rope rail along the back
      const S = []; for (let x = -320; x <= 320; x += 64) S.push([x, 0, x, -31]); I.lines(S, 4.4, { a: 1, b: 1, wob: 0 }); I.lines(S.map(q => [q[0] - 0.6, 0, q[2] - 0.6, -31]), 1.8, { a: 1, b: 1, wob: 0, col: '#c9b48a' }); for (const y of [-29, -16]) { const q = []; for (let x = -320; x <= 320; x += 16) q.push(x, y + Math.abs(Math.sin((x + 320) / 64 * Math.PI)) * 5); I.cable(q, 2.4, '#e2cf9f', { lw: 1.2, twist: 5 }); }
      for (let x = -300; x < 320; x += 62) I.shape([[x - 7, 10], [x + 7, 10], [x + 4, 25], [x - 4, 25]], '#8d9298', { lw: 1.6, sh: 3, tone: false }); I.box(-328, -9, 656, 20, '#b98548', { sh: 0, lw: 2.2 }); I.dry(-326, -8, 652, 18, '#7a4f2c', { n: 90, len: 44, w: 1.1, seed: 5 }); I.lines([[-328, -1, 328, -1]], 1.4, { a: 1, b: 1 }); const J = []; for (let x = -290; x < 326; x += 41) J.push([x, -1, x, 11]); for (let x = -270; x < 326; x += 58) J.push([x + 5, -9, x, -1]); I.lines(J, 1.3, { a: 1, b: 1 }); ctx.fillStyle = 'rgba(255,240,200,0.55)'; ctx.fillRect(-326, 0.4, 652, 1.8);
    }, 1.45);
  }
  function train(ar, t) {
    K.tiles('ptrack', t * 760, 500, H + 20, 480, 1, () => { ctx.fillStyle = '#2a1a34'; ctx.fillRect(0, 512, 480.7, 40); for (let i = 0; i < 10; i++) { I.box(i * 48 + 6, 522, 30, 13, '#7a4a34', { sh: 8, lw: 1.5, tone: false }); } I.cyl(-2, 515, 485, 8, '#a08a80', { flat: true, lw: 0 }); I.lines([[0, 515, 480.7, 515], [0, 523, 480.7, 523]], [1.4, 2.2], { a: 1, b: 1, wob: 0 }); }, 1.25);
    I.wash(-60, 526, W + 60, 556, [[0, 'rgba(24,12,34,0)'], [1, 'rgba(24,12,34,0.85)']]); const j = Math.sin(t * 31) * 0.6; ctx.save(); ctx.translate(0, j); const w = (ar.R - ar.L) / 2 - 5;
    put('gangway', 480, 440, [-14, 2, 14, 72], () => { for (let i = 0; i < 5; i++) I.box(-11 + i * 4.4, 8, 4.4, 58, i % 2 ? '#3a3340' : '#57505c', { sh: 0, lw: 1.1, edge: false }); }, 1.6);
    for (const [x0, i] of [[ar.L, 0], [485, 1]]) put('pcar' + i, x0, 440, [-12, -14, w + 14, 86], () => {
      const c = '#2f7f7c', cream = '#e8d9b4'; for (const q of [60, w - 60]) { I.shape([[q - 46, 60], [q + 46, 60], [q + 34, 76], [q - 34, 76]], '#4a4652', { lw: 1.9, sh: 12 }); for (const e of [-24, 24]) { I.shape(() => circle(q + e, 71, 13), '#6b6670', { lw: 2.2, sh: 5 }); I.shape(() => circle(q + e, 71, 4), '#c9a040', { lw: 1.3 }); } }
      I.box(0, 6, w, 58, cream, { sh: 0, lw: 0 }); ctx.fillStyle = c; ctx.fillRect(0, 44, w, 20); I.down(0, 44, w, 64, dk(c, 0.55), { k: 0.8, cell: 3.6 }); ctx.fillStyle = '#c0713c'; ctx.fillRect(0, 41, w, 3.4); I.wash(0, 6, w, 20, [[0, 'rgba(30,14,44,0.55)'], [1, 'rgba(30,14,44,0)']]); I.lines([[0, 41, w, 41], [0, 45, w, 45]], 1.1, { a: 1, b: 1 }); I.rivets(8, 61, w - 8, 61, 13, 1.1, '#8fc0b8');
      for (let q = 13, n = 0; q < w - 38; q += 46, n++) { if ((n + i * 3) % 7 === 5) { I.box(q + 2, 13, 28, 51, dk(c, 0.1), { sh: 6, lw: 1.7 }); I.shape(() => rr(q + 8, 18, 16, 20, 3), '#ffdf95', { lw: 1.4 }); I.fill(() => circle(q + 26, 46, 1.8), '#e8c35a'); continue; } const P = () => { ctx.beginPath(); rr(q, 14, 35, 25, 5); }; I.fill(() => { ctx.beginPath(); rr(q - 3, 11, 41, 31, 7); }, INK); I.fill(() => { ctx.beginPath(); rr(q - 1.6, 12.4, 38.2, 28.2, 6); }, '#c0713c'); I.shape(P, '#ffdc92', { lw: 1.5, in() { I.wash(q, 12, q + 36, 40, [[0, '#ffe8ac'], [1, '#d9904e']]); T.folk(n * 3 + i * 7 + 2, n % 3 ? 'joy' : 'scared', q + 18, 45, 0.72); I.lines([[q + 4, 34, q + 12, 16], [q + 9, 36, q + 16, 20]], 2, { col: 'rgba(255,255,255,0.5)', a: 0, b: 0 }); } }); }
      if (!i) { I.shape(() => rr(w / 2 - 88, 47, 176, 15, 3), '#efb93f', { lw: 1.6, sh: 0 }); I.letters('SUNSET EXPRESS', w / 2, 55, 14, '#7a2a28'); } else { I.shape(() => rr(w / 2 - 70, 47, 140, 15, 3), '#efb93f', { lw: 1.6, sh: 0 }); I.letters('CITY TO COAST', w / 2, 55, 14, '#7a2a28'); }
      // the roof: a lip, a walk of ribbed steel
      I.shape(() => { ctx.beginPath(); ctx.moveTo(-6, 9); ctx.lineTo(-3, -6); ctx.lineTo(w + 3, -6); ctx.lineTo(w + 6, 9); ctx.closePath(); }, '#a5433a', { lw: 2.3, sh: 0, in() { ctx.fillStyle = lt('#a5433a', 0.36); ctx.fillRect(-6, -8, w + 12, 8.4); I.wash(-6, 2, w + 6, 10, [[0, 'rgba(40,12,40,0)'], [1, 'rgba(40,12,40,0.5)']]); const S = []; for (let q = 6; q < w; q += 9) S.push([q + 2, -6, q, 0]); I.lines(S, 1, { a: 1, b: 1, col: 'rgba(60,20,36,0.7)' }); I.lines([[-6, 0.6, w + 6, 0.6]], 1.5, { a: 1, b: 1 }); } }); I.rivets(4, 5, w - 4, 5, 15, 1.2, '#e8a88a');
      I.lines([[0, 9, 0, 64]], 2.2, { a: 1, b: 1 }); I.lines([[w, 9, w, 64], [0, 64, w, 64]], 2.6, { a: 1, b: 1 });
    }, 1.45);
    ctx.restore();
  }
  function rock(ar) {
    const w = ar.R - ar.L; put('mesa', ar.L, 440, [-22, -16, w + 22, 122], () => {
      const c = '#c3c7d6', sc = '#4f5784', L = [[-8, -2], [w + 8, -2], [w + 13, 12], [w - 6, 26], [w - 22, 30], [w - 34, 52], [w - 66, 60], [w - 84, 84], [w - 124, 92], [w - 138, 122], [142, 122], [128, 96], [88, 88], [72, 62], [38, 54], [26, 30], [4, 26], [-14, 12]];
      I.shape(L, c, { lw: 3, sh: 18, sc, cell: 4.4, in() {
        I.tone(-20, 14, w + 20, 122, sc, (x, y) => cl((y - 18) / 104) * 0.95, { cell: 4.8 }); const Q = I.rng(5), F = []; for (let i = 0; i < 34; i++) { const x = Q(6, w - 6), y = Q(18, 30); F.push([x, y, x + Q(-7, 7), y + Q(16, 30), x + Q(-10, 10), y + Q(34, 76)]); } I.lines(F, 1.9, { q: true, a: 0.9, b: 0 }); for (let i = 0; i < 6; i++) { const x = Q(10, w - 60), y = Q(24, 70), l = Q(30, 90); I.lines([[x, y, x + l * 0.5, y + Q(2, 7), x + l, y + Q(-3, 4)]], 1.2, { q: true, a: 0, b: 0 }); I.lines([[x + 4, y + 2.5, x + l * 0.5, y + 8, x + l - 4, y + 3]], 1.6, { q: true, a: 0, b: 0, col: lt(c, 0.5) }); } I.hatch(0, 24, w, 98, { ang: 1.2, gap: 5, len: 20, w: 1.2, d: (x, y) => cl(I.nz(x / 40, 8) * 1.5 - 0.5) * cl((y - 20) / 60), seed: 6 });
        ctx.fillStyle = lt(c, 0.5); ctx.fillRect(-20, -4, w + 40, 13); I.wash(-20, 6, w + 20, 14, [[0, rgba(sc, 0)], [1, rgba(sc, 0.55)]]); } });
      I.shape(() => { ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(w * 0.25, -13, w * 0.5, -10); ctx.quadraticCurveTo(w * 0.78, -13, w + 10, 2); ctx.quadraticCurveTo(w * 0.5, 9, -10, 2); ctx.closePath(); }, lt(c, 0.36), { lw: 1.7, sh: 0, in() { I.spots(0, -9, w, 14, 70, dk(c, 0.3), { r: 1.8, seed: 9 }); } }); for (const [x, a] of [[84, 30], [212, 40], [334, 20], [446, 44], [566, 28]]) { I.fill(oval(x, -1, a, 4.4), '#7a82a8'); I.lines([[x - a, -1, x, -8.6, x + a, -1]], 1.7, { q: true, a: 0.1, b: 0.1 }); I.lines([[x - a * 0.9, 0, x, 6, x + a * 0.9, 0]], 1.5, { q: true, a: 0, b: 0, col: '#f2f1ea' }); }
      I.lines([[-10, 2, w * 0.5, 9.5, w + 10, 2]], 2.4, { q: true, a: 1, b: 1 }); for (const x of [30, 150, 268, 390, 512, 618]) I.shape([[x - 7, 5], [x - 4, -3], [x + 3, -5], [x + 8, 4]], c, { lw: 1.4, sh: 3, tone: false }); for (let i = 0; i < 8; i++) { const x = 118 + i * 9 + (i % 2) * 2; I.fill(oval(x, -4 + (i % 2) * 2.4, 2.6, 1.1), '#5d6590'); }
    }, 1.45);
  }
  R.floor = (ar, t) => {
    if (ar.k === 0) { RA.house({ x0: ar.L, x1: ar.R, top: ar.GY, seed: 5 }, 0); ring(ar); } else if (ar.k === 1) hull(ar, t); else if (ar.k === 2) train(ar, t); else if (ar.k === 3) { RA.house({ x0: ar.L, x1: ar.R, top: ar.GY, seed: 8 }, 2); wet(ar, t); } else rock(ar);
    const e = ar.k ? 7 : 30; beacon(ar.L + e, ar.GY, t, 0); beacon(ar.R - e, ar.GY, t, 1.6);
  };
  // rain on the boards: rings where the drops land
  const wet = (ar, t) => { ctx.strokeStyle = '#d6e6ea'; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.8; ctx.beginPath(); for (let i = 0; i < 16; i++) { const q = t * 1.9 + i * 0.37, u = q % 1, x = ar.L + 20 + h(i + Math.floor(q) * 5) * (ar.R - ar.L - 40), y = ar.GY - 4 + (i % 3) * 3, r = 3 + u * 8; ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 0.5, x + r, y); for (const e of [-1, 1]) { ctx.moveTo(x + e * u * 7, y - 6 * u); ctx.lineTo(x + e * (u * 7 + 2), y - 6 * u - 3); } } ctx.stroke(); ctx.globalAlpha = 1; };

  /* ---------- in front of the fighters ---------- */
  R.front = (k, t) => {
    if (k === 3) { for (const [n, w, a, l, v] of [[46, 1, 0.4, 22, 1.4], [30, 2, 0.6, 34, 1.9]]) { ctx.strokeStyle = 'rgba(206,226,234,' + a + ')'; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < n; i++) { const u = (t * (v + h(i + n) * 0.7) + h(i + 9)) % 1, x = h(i + n * 3) * (W + 260) - 60 - u * 130, y = -50 + u * 640; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.2, y + l); } ctx.stroke(); } }
    if (k === 2) { const x = W + 200 - mod(t * 1300, 3600); if (x > -160) put('fpost', x, 0, [-60, -80, 90, 620], () => { I.box(0, -70, 24, 690, '#3a1c30', { sh: 9, lw: 2.2 }); I.girder(-56, 34, 140, 15, '#3a1c30', { lw: 2, rust: 0 }); I.lines([[-40, 48, 0, 96], [64, 48, 24, 96]], 6, { a: 1, b: 1 }); }, 1.1); }
    if (k === 1) K.tiles('pc3', t * 66, 470, H + 40, 1200, 2, m => T.cloud(300 + m * 420, H + 34, 340, 62, T.LIGHT.noon.cloud, m + 40), 1.1);
  };
})();
