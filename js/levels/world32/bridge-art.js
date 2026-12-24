/* Pip & Bo - World 32, 32-2 Bridge Collapse: the pictures of the places and of the bridge itself (Dec 2026, the redraw).
   The rules are in bridge-collapse.js, the traffic, the buses and the things that happen in bridge-things.js.

   HEROCITY.bridgeArt = B: one giant suspension bridge in four weathers (st.k): 0 noon, 1 sunset over the shipping lane with a container
   ship going by, 2 a night storm, 3 the morning after with a rainbow and the fire boats. Drawn on the level's screen under
   Lens.apply; the road is at y = GY (400), the water's horizon at y = SEA (326).
     B.back(st, k, cx, t)     sky, the city on the far shore, water, boats
     B.towers(st, cx, t)      the towers with their piers, the cables and the hangers (world px, like all that follows)
     B.slab(st, s, k, dy, rot, t, a, b)   a piece of road with railing, lamps and steel; a, b = a broken end left / right
     B.lump(x, y, r, q)       a lump of falling bridge */
'use strict';

(() => {
  const K = HEROCITY, I = INKER, T = K.city, INK = I.INK, TAU = Math.PI * 2, A = K.subwayArt, B = K.bridgeArt = {}, GY = 400, SEA = 326, put = K.put, h = K.hash, dk = I.dk, lt = I.lt, mix = I.mix;
  const mod = (a, n) => ((a % n) + n) % n, cl = (v, a = 0, b = 1) => clamp(v, a, b), L = ['noon', 'dusk', 'storm', 'dawn'];

  /* ---------- the four weathers ---------- */
  const SKY = [
    () => T.sky('noon', { horizon: SEA, sun: [170, 84, 32], rays: 1, clouds: [[470, 236, 260, 60], [830, 214, 230, 74]] }),
    () => T.sky('dusk', { horizon: SEA, sun: [650, 268, 54], rays: 1, clouds: [[210, 226, 300, 62], [880, 210, 240, 58]] }),
    () => T.sky('storm', { horizon: SEA, clouds: [[60, 150, 420, 130], [380, 176, 460, 140], [720, 150, 440, 150], [940, 196, 360, 120], [220, 236, 380, 70], [610, 250, 420, 66]] }),
    () => { // the storm is over: a rainbow, the sun low over the water
      T.sky('dawn', { horizon: SEA, sun: [700, 288, 40], rays: 1, clouds: [[120, 250, 260, 56], [560, 250, 240, 40]] });
      ctx.save(); ctx.beginPath(); ctx.rect(-80, -80, W + 160, SEA + 80); ctx.clip(); ['#c8574a', '#dc9148', '#e8cc6a', '#6fa878', '#5a8cb4', '#7a6a9e'].forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.62; ctx.lineWidth = 9.6; ctx.beginPath(); ctx.arc(300, SEA + 60, 296 - i * 9.4, Math.PI, 0); ctx.stroke(); }); ctx.restore();
      const D = (x, y) => { const d = Math.hypot(x - 300, y - SEA - 60); return d > 240 && d < 302 && y < SEA ? 0.05 + 0.13 * I.nz(x / 60 + y / 80, 3) : 0; }; I.tone(-10, 80, 620, SEA, '#fff2cf', D, { cell: 5 });
    },
  ];
  // small clouds that drift: painted in the light of the weather
  const drift = (k, m) => { const q = T.LIGHT[L[k]].cloud, R = I.rng(m * 7 + k); if (k === 2) { T.cloud(240 + m * 60, 128, 340, 96, q, m + 4); T.cloud(690 - m * 70, 100, 300, 84, q, m + 9); } else { T.cloud(180 + R(0, 90), 116 + R(0, 26), 190, 46, q, m + 4); T.cloud(640 + R(0, 90), 94 + R(0, 40), 230, 62, q, m + 8); } };
  // the promenade of the far shore: a sea wall, lamps, trees
  function shore(w, k) {
    const li = T.LIGHT[L[k]], wall = mix('#8d8378', li.sh, k === 2 ? 0.55 : 0.2), leaf = mix('#5a7a4a', li.sh, k === 2 ? 0.6 : 0.25), lit = k === 1 || k === 2;
    for (let x = 30; x < w - 20; x += 62) { I.lines([[x, SEA - 8, x, SEA - 26]], 2.4, { a: 1, b: 0.6 }); const q = I.rng(x); I.shape(() => { ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 10 + q(0, 3.4); const X = x + Math.cos(a) * r * 1.2, Y = SEA - 32 + Math.sin(a) * r * 0.9; i ? ctx.quadraticCurveTo(x + Math.cos(a - TAU / 18) * r * 1.6, SEA - 32 + Math.sin(a - TAU / 18) * r * 1.2, X, Y) : ctx.moveTo(X, Y); } ctx.closePath(); }, leaf, { lw: 1.4, sh: 6, cell: 2.8 }); }
    for (let x = 62; x < w; x += 124) { I.lines([[x, SEA - 8, x, SEA - 40, x + 7, SEA - 42]], 1.8, { a: 1, b: 1 }); I.fill(() => circle(x + 8, SEA - 40, 2.8), lit ? '#ffe29a' : '#e9e2cc'); }
    I.box(-4, SEA - 12, w + 8, 20, wall, { sh: 0, lw: 0, edge: false }); I.lines([[0, SEA - 12, w, SEA - 12]], 2, { a: 1, b: 1 }); I.lines([[0, SEA - 6, w, SEA - 6]], 0.9, { a: 1, b: 1 }); const J = []; for (let x = 8; x < w; x += 22) J.push([x, SEA - 6, x, SEA + 6]); I.lines(J, 0.9, { a: 1, b: 0.5 });
  }

  /* ---------- the water ---------- */
  const WATER = [['#6fb0bd', '#3f86a0', '#1f5a7c', '#e9f6ea', '#174660'], ['#e8a070', '#a85f72', '#54345e', '#ffe2a6', '#3a2048'], ['#46606f', '#2b4358', '#131f33', '#c4d6da', '#0c1524'], ['#ecc3a2', '#7f93b0', '#34587e', '#fff0cc', '#27406a']];
  function sea(k) { // the still part: how it darkens towards us, and what it mirrors
    const [a, b, c, f, d] = WATER[k]; I.wash(-80, SEA, W + 80, H + 20, [[0, a], [0.2, mix(a, b, 0.7)], [0.5, b], [1, c]]); I.lines([[-80, SEA, W + 80, SEA]], 1.6, { a: 1, b: 1 });
    I.down(-80, SEA + 50, W + 80, H + 10, c, { k: 0.7, cell: 5 }); const S = [], G = [], sx = [170, 650, 420, 700][k], R = I.rng(k + 3);
    for (let i = 0; i < 230; i++) { const u = Math.pow(R(), 1.5), x = R(-70, W + 60), l = 9 + u * 46, y = SEA + 5 + u * 200; S.push([x, y, x + l * 0.5, y - 1 - u * 3, x + l, y]); } I.lines(S, [0.8, 1.5, 1.1], { q: true, a: 0, b: 0, col: rgbaOf(d, 0.55) });
    if (k !== 2) for (let i = 0; i < 130; i++) { const u = R(), y = SEA + 3 + u * 150, x = sx + (R() - 0.5) * (44 + u * 190), l = 6 + u * 28; G.push([x - l / 2, y, x + l / 2, y]); } else for (let i = 0; i < 90; i++) { const x = Math.floor(R(0, 26)) * 38 - 10, y = SEA + 4 + R() * 60; G.push([x - 6, y, x + 6 + R(0, 5), y]); } I.lines(G, k === 2 ? 1.8 : 2.6, { a: 0, b: 0, col: k === 2 ? 'rgba(255,214,120,0.7)' : rgbaOf(f, 0.85) });
  }
  function waves(k, r) { // a row of crests: r 0 far .. 4 near
    const [, , c, f, d] = WATER[k], R = I.rng(k * 9 + r), w = 480, z = 0.5 + r * 0.26, D = [], F = [], H1 = k === 2 ? 1.9 : 1; for (let x = 6; x < w - 60 * z;) { const l = (34 + R(0, 26)) * z, y = 16 + R(-3, 5) * z; if (x + l > w - 4) break; const up = (4 + R(0, 4)) * z * H1;
      I.fill(() => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * 0.42, y - up * 1.7, x + l * 0.6, y - up); ctx.quadraticCurveTo(x + l * 0.8, y - up * 0.2, x + l, y); ctx.quadraticCurveTo(x + l * 0.5, y + 4 * z, x, y); ctx.closePath(); }, mix(c, WATER[k][1], 0.45)); D.push([x - 2, y + 1, x + l * 0.5, y + 5 * z, x + l + 3, y]); D.push([x + l * 0.16, y - up * 0.5, x + l * 0.4, y - up * 1.5, x + l * 0.62, y - up * 0.86]); F.push([x + l * 0.34, y - up * 0.7, x + l * 0.52, y - up * 0.9, x + l * 0.74, y - up * 0.1]); if (k === 2 || r > 2 && R() < 0.4) F.push([x + l * 0.3, y - up, x + l * 0.46, y - up * 1.4, x + l * 0.64, y - up * 0.7]); x += l * R(1.05, 1.7); }
    I.lines(D, 1.1 + r * 0.3, { q: true, a: 0, b: 0, col: d }); I.lines(F, 1 + r * 0.42, { q: true, a: 0, b: 0, col: f });
  }
  const foot = (x0, x1, y, k) => { const f = WATER[k][3], d = WATER[k][4]; I.lines([[x0 - 8, y + 3, (x0 + x1) / 2, y + 7, x1 + 8, y + 3]], 2, { q: true, a: 0, b: 0, col: d }); I.lines([[x0 - 14, y, x0 + 6, y - 2, x0 + 26, y + 1], [x0 + 30, y + 1, (x0 + x1) / 2, y + 4, x1 - 20, y + 1], [x1 - 16, y + 1, x1 + 4, y - 2, x1 + 16, y + 1]], 2.6, { q: true, a: 0, b: 0, col: f }); }; // (the foam where something floats)
  const BOAT = [
    k => { I.shape([[-84, -18], [84, -18], [68, 3], [-70, 3]], '#e9e0cc', { lw: 2, sh: 10, in() { ctx.fillStyle = '#a8433a'; ctx.fillRect(-90, -8, 180, 5); } }); I.box(-58, -40, 116, 22, '#efe6d2', { sh: 14, lw: 1.8 }); I.box(-34, -56, 68, 16, '#efe6d2', { sh: 9, lw: 1.7 }); I.box(4, -72, 15, 17, '#a8433a', { sh: 5, lw: 1.6 }); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 3 ? '#2f4d66' : '#f0c870'; ctx.fillRect(-52 + i * 12, -35, 8, 9); } for (let i = 0; i < 5; i++) { ctx.fillStyle = '#2f4d66'; ctx.fillRect(-28 + i * 12, -51, 8, 7); } I.lines([[-70, -18, -70, -26, -58, -26], [58, -26, 72, -26, 72, -18]], 1.2, { a: 1, b: 1 }); I.lines([[30, -56, 30, -80]], 1.6, { a: 1, b: 0.6 }); foot(-70, 68, 4, k); },
    k => { I.lines([[0, -10, 0, -100]], 2.6, { a: 1, b: 0.8 }); I.shape(() => { ctx.beginPath(); ctx.moveTo(4, -96); ctx.quadraticCurveTo(42, -56, 54, -18); ctx.lineTo(4, -18); ctx.closePath(); }, '#f1e7d0', { lw: 1.8, sh: 10 }); I.shape(() => { ctx.beginPath(); ctx.moveTo(-4, -86); ctx.quadraticCurveTo(-30, -48, -40, -20); ctx.lineTo(-4, -18); ctx.closePath(); }, '#c86a4a', { lw: 1.8, sh: 7 }); I.lines([[4, -70, 26, -62], [4, -46, 42, -40]], 0.9, {}); I.shape([[-50, -13], [62, -13], [44, 5], [-36, 5]], '#7a4a3a', { lw: 2, sh: 7 }); foot(-38, 46, 5, k); },
    k => { I.box(4, -58, 13, 28, '#4a4450', { sh: 5, lw: 1.7 }); ctx.fillStyle = '#c0483c'; ctx.fillRect(5, -51, 11, 6); I.box(-26, -36, 40, 24, '#e9dfc8', { sh: 11, lw: 1.8 }); I.box(-30, -40, 48, 5, '#a8433a', { sh: 9, lw: 1.5 }); for (const x of [-20, -5]) { ctx.fillStyle = '#2f4d66'; ctx.fillRect(x, -30, 10, 9); I.ink([[x, -30], [x + 10, -30], [x + 10, -21], [x, -21]], 1.1); } I.shape(() => { ctx.beginPath(); ctx.moveTo(-50, -13); ctx.quadraticCurveTo(0, -8, 50, -18); ctx.lineTo(36, 6); ctx.lineTo(-40, 6); ctx.closePath(); }, '#3f7564', { lw: 2.1, sh: 8 }); for (const x of [-34, -14, 8, 28]) I.shape(() => circle(x, -4, 5), '#2a2534', { lw: 1.4 }); foot(-42, 40, 6, k); },
  ];
  const boat = (i, k, x, y) => put('boat' + i + k, x, y, [-96, -108, 96, 16], () => BOAT[i](k), 1.4);
  function ship() { // the container ship of part 2: as high as the bridge's railing, it slides by right behind the road
    const cc = ['#4f7f68', '#b5823f', '#a04038', '#7a4a66', '#3f7480', '#4f6086']; for (let r = 3; r >= 0; r--) for (let c = 0; c < 9 - (r > 2 ? 4 : r); c++) { const x = -250 + c * 66 + r * 20, y = -70 - (r + 1) * 32, q = cc[(c * 5 + r * 2) % 6]; I.box(x, y, 64, 31, q, { sh: 14, lw: 1.7, grit: 0.6 }); const N = []; for (let u = 7; u < 60; u += 7) N.push([x + u, y + 4, x + u, y + 27]); I.lines(N, 1.1, { a: 1, b: 1, col: 'rgba(24,14,40,0.6)' }); if ((c + r) % 4 === 1) I.letters(['ZIP', 'NORD', 'KIWI'][(c + r * 2) % 3], x + 26, y + 16, 15, '#f1e3c0', { lw: 0 }); }
    const hull = [[-404, -70], [432, -74], [394, 6], [-384, 6]]; I.shape(hull, '#2f4866', { lw: 3, sh: 40, foot: 1, in() { ctx.fillStyle = '#96403a'; ctx.fillRect(-420, -20, 860, 30); ctx.fillStyle = '#e4d8bd'; ctx.fillRect(-420, -63, 870, 5); ctx.fillStyle = 'rgba(18,10,34,0.35)'; ctx.fillRect(-420, -8, 860, 14); I.down(-400, -56, 430, -20, '#152238', { k: 0.7, cell: 5 }); } }); const N = []; for (let x = -380; x < 410; x += 58) N.push([x, -58, x, -4]); I.lines(N, 1, { a: 0.5, b: 0.5 }); I.dry(-380, -58, 780, 40, '#8a4a2e', { n: 40, ang: 1.57, len: 26, w: 2.4, seed: 4 }); I.letters('BIG WANDA', 262, -40, 30, '#efe3c6', { lw: 4 });
    I.box(-372, -190, 88, 120, '#e6dcc6', { sh: 26, lw: 2.4, foot: 14 }); I.box(-388, -208, 120, 20, '#d09a4a', { sh: 30, lw: 2.2 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = -364 + c * 19, y = -182 + r * 27; ctx.fillStyle = (c + r) % 3 ? '#2f4458' : '#f3cd78'; ctx.fillRect(x, y, 12, 14); I.ink([[x, y], [x + 12, y], [x + 12, y + 14], [x, y + 14]], 1.2); } I.box(-352, -252, 34, 46, '#a04038', { sh: 11, lw: 2.2 }); ctx.fillStyle = '#e9dcc0'; ctx.fillRect(-350, -240, 30, 9); I.lines([[-300, -208, -300, -258], [-310, -240, -290, -240]], 2.4, { a: 1, b: 0.8 }); I.lines([[410, -74, 410, -120], [410, -118, 350, -76]], [3, 1.2], { a: 1, b: 1 });
    I.lines([[-395, 4, 0, 11, 400, 4]], 3, { q: true, a: 0, b: 0, col: '#ffe2a6' }); for (let i = 0; i < 16; i++) I.lines([[-390 + i * 50, 3 + h(i) * 3, -370 + i * 50, -1, -348 + i * 50, 4]], 2.6, { q: true, a: 0, b: 0, col: '#ffe9c0' });
  }
  function curl() { // a breaker in the storm, its foam reaching out like claws
    const body = () => { ctx.beginPath(); ctx.moveTo(-154, 92); ctx.bezierCurveTo(-104, 78, -84, -14, -20, -50); ctx.bezierCurveTo(28, -78, 92, -58, 96, -8); ctx.bezierCurveTo(76, -30, 44, -26, 38, 4); ctx.bezierCurveTo(32, 46, 84, 82, 154, 92); ctx.closePath(); };
    I.shape(body, '#34566c', { lw: 2.8, sh: 0, in() { I.wash(-160, -70, 160, 92, [[0, '#4d7484'], [0.5, '#2f4f66'], [1, '#182a40']]); const S = [], D = []; for (let i = 0; i < 9; i++) { const u = i / 8; S.push([-140 + u * 120, 92, -76 + u * 74, 10 - u * 20, 2 + u * 40, -46 + u * 18]); D.push([-132 + u * 120, 92, -68 + u * 74, 14 - u * 20, 8 + u * 36, -40 + u * 18]); } I.lines(D, 4.6, { q: true, a: 0.4, b: 0.2, col: '#182a40' }); I.lines(S, 2.6, { q: true, a: 0.2, b: 0.2, col: '#8fb0b8' }); I.down(-154, 30, 154, 92, '#0c1524', { cell: 4.6 }); } });
    const foam = [[-28, -48, 12], [-8, -60, 14], [16, -68, 15], [42, -66, 15], [66, -54, 14], [84, -36, 12], [94, -16, 9], [70, -34, 9], [46, -44, 10], [20, -50, 10]]; ctx.fillStyle = INK; ctx.beginPath(); for (const [x, y, r] of foam) { ctx.moveTo(x + r + 2.2, y); ctx.arc(x, y, r + 2.2, 0, TAU); } ctx.fill(); const C = []; for (const [x, y, a] of [[52, -30, 1.9], [70, -22, 1.8], [86, -8, 1.7], [96, 0, 1.6], [34, -38, 2.1], [104, -20, 0.6], [92, -40, -0.1]]) C.push([x, y, x + Math.cos(a) * 9 + 3, y + Math.sin(a) * 9, x + Math.cos(a) * 17, y + Math.sin(a) * 15]); I.lines(C, 9, { q: true, a: 1, b: 0 }); I.lines(C, 5.4, { q: true, a: 1, b: 0, col: '#eef3ea' });
    ctx.fillStyle = '#eef3ea'; ctx.beginPath(); for (const [x, y, r] of foam) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fill(); I.lines(foam.map(([x, y, r]) => [x + r * 0.7, y + r * 0.3, x + r * 0.2, y + r * 0.9, x - r * 0.6, y + r * 0.6]), 2, { q: true, a: 0, b: 0, col: '#9ab4bc' }); for (const [x, y, r] of [[112, 8, 4], [120, -20, 3], [66, -86, 4], [24, -96, 3.6], [100, -50, 3], [126, 14, 2.4]]) I.shape(() => circle(x, y, r), '#eef3ea', { lw: 1.3 });
  }
  function fireboat() {
    I.shape(() => { ctx.beginPath(); ctx.moveTo(-78, -24); ctx.quadraticCurveTo(0, -18, 88, -32); ctx.lineTo(62, 7); ctx.lineTo(-62, 7); ctx.closePath(); }, '#a83a32', { lw: 2.5, sh: 12, in() { ctx.fillStyle = '#e9dcc0'; ctx.fillRect(-90, -12, 180, 5); } }); I.box(-42, -52, 60, 30, '#e9dfc8', { sh: 17, lw: 2 }); I.box(-26, -70, 30, 18, '#a83a32', { sh: 9, lw: 1.9 }); for (let k = 0; k < 3; k++) { ctx.fillStyle = '#2f4d66'; ctx.fillRect(-36 + k * 17, -45, 12, 12); I.ink([[-36 + k * 17, -45], [-24 + k * 17, -45], [-24 + k * 17, -33], [-36 + k * 17, -33]], 1.3); } ctx.fillStyle = '#2f4d66'; ctx.fillRect(-21, -65, 20, 7); for (const x of [-62, 40]) { I.cyl(x, -44, 9, 22, '#aab4ba', { lw: 1.6, hatch: 0 }); I.lines([[x + 4, -42, x + (x < 0 ? -8 : 16), -54]], 6.4, { a: 1, b: 1 }); I.lines([[x + 4, -42, x + (x < 0 ? -8 : 16), -54]], 3.4, { a: 1, b: 1, col: '#d7a443' }); } I.letters('FIRE', 34, -2, 13, '#f1e3c0'); I.lines([[-12, -70, -12, -88]], 1.8, { a: 1, b: 0.6 }); foot(-62, 60, 7, 3);
  }
  function jet(x, y, dir, t, k) { // a fan of water that breaks up into drops
    const up = 190 + Math.sin(t * 2 + k) * 10, P = u => [x + dir * (120 * u * (1 - u) + 150 * u * u), y - 2 * up * u * (1 - u) - 90 * u * u]; I.limb(P, 5, 3, '#a9cfd8', { n: 16, lw: 3.4, sc: '#6b9db4', hi: '#f3fbf2', w: u => 5 + 13 * Math.sin(Math.min(1, u * 1.25) * 1.57) - 17 * Math.max(0, u - 0.62) / 0.38 });
    ctx.fillStyle = INK; for (const w of [1.5, 0]) { // (the jet breaks up into drops that rain down on the water)
      ctx.fillStyle = w ? INK : '#dff0ec'; ctx.beginPath(); for (let q = 0; q < 34; q++) { const z = (t * 0.55 + h(q + k)) % 1, u = 0.6 + z * 0.62, [a, b] = P(u), o = (h(q + 3) - 0.5) * (6 + 34 * z), r = (1.4 + h(q + 7) * 3) * (1 - z * 0.45) + w, X = a + o, Y = b + (h(q + 11) - 0.5) * 16 * z + z * z * 52; if (Y > y + 8) continue; ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, TAU); } ctx.fill(); }
  }
  // lightning: a jagged fork that lights the clouds
  function lightning(x, u) { const p = [[x, 60]]; for (let i = 1; i < 8; i++) p.push([x + (h(x + i) - 0.5) * 70, 60 + i * 34]); const fork = [p[3], [p[3][0] + 34, p[3][1] + 30], [p[3][0] + 28, p[3][1] + 58], [p[3][0] + 62, p[3][1] + 92]]; ctx.save(); ctx.globalAlpha = 1 - u * u; ctx.lineJoin = 'miter'; ctx.lineCap = 'round'; for (const [c, w] of [['rgba(200,226,240,0.35)', 16], [INK, 7], ['#fdf6d0', 3.4]]) { ctx.strokeStyle = c; ctx.beginPath(); p.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.lineWidth = w; ctx.stroke(); ctx.beginPath(); fork.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.lineWidth = w * 0.6; ctx.stroke(); } ctx.restore(); }

  B.back = (st, k, cx, t) => {
    const V = Lens.view(), li = L[k], on = (x, r) => x > V.x - r && x < V.x + V.w + r, row = r => { const w = 480, z = 0.5 + r * 0.26, y = SEA + [14, 34, 62, 100, 150][r], s = cx * (0.15 + r * 0.08) + t * (12 + r * 8) * (k === 2 ? 1.8 : 1) + r * 170; if (y - 30 > V.y + V.h) return; const b = Math.sin(t * 1.3 + r * 1.8) * (k === 2 ? 5 : 2) * z; ctx.save(); ctx.translate(0, y + b); K.tiles('wave' + k + r, s, -22, 30, w, 1, () => waves(k, r), 1.4); ctx.restore(); };
    K.still('bsky' + k, SKY[k], 1.25); K.tiles('bcl' + k, cx * 0.03 + t * (k === 2 ? 15 : 5), 0, 220, 900, 2, m => drift(k, m), 1.3);
    if (k === 2) { const n = Math.floor(t * 0.45), ph = t * 0.45 - n; if (ph < 0.15) { if (ph < 0.035) { ctx.fillStyle = 'rgba(226,240,240,0.2)'; ctx.fillRect(-60, 0, W + 120, SEA); } lightning(150 + h(n + 7) * 640, ph / 0.15); } }
    else { T.blimp(mod(760 - cx * 0.06 - t * 7, 1500) - 240, 104 + Math.sin(t * 0.5) * 5, 0.8, t, li); T.copter(mod(300 + cx * -0.09 + t * 26, 1500) - 200, 74 + Math.sin(t * 0.9) * 9, 0.75, t); }
    K.tiles('bfar' + k, cx * 0.05, 60, SEA + 2, 900, 2, m => T.row(0, 900, SEA - 4, 80, 190, { tier: 0, L: li, seed: m + 2 + k * 5 }), 1.3);
    K.tiles('bmid' + k, cx * 0.1, 80, SEA + 2, 960, 2, m => T.row(0, 960, SEA - 4, 60, 168, { tier: 1, L: li, seed: m + 7 + k * 3 }), 1.3);
    K.tiles('bnear' + k, cx * 0.16, 150, SEA + 9, 900, 2, m => { T.row(0, 900, SEA - 8, 54, 118, { tier: 2, L: li, seed: m + 21 + k * 4, w: 128, haze: 0.24 }); shore(900, k); }, 1.4);
    K.still('sea' + k, () => sea(k), 1.25); row(0);
    if (k !== 2) { const a = mod(t * 12 - cx * 0.16 + 300, 1700) - 260, b = mod(t * 8 - cx * 0.2 + 1080, 1600) - 200; if (on(a, 110)) boat(0, k, a, SEA + 16); if (on(b, 80)) boat(1, k, b, SEA + 28 + Math.sin(t * 1.6) * 2); }
    row(1); { const x = mod(900 - t * 20 - cx * 0.28, 1700) - 220, y = SEA + 48 + Math.sin(t * 2) * (k === 2 ? 5 : 2); if (on(x, 130)) { for (let q = 0; q < 4; q++) { const u = (t * 0.4 + q * 0.25) % 1; ctx.globalAlpha = (1 - u) * 0.9; A.smoke(x + 12 + u * 60, y - 66 - u * 44, 6 + u * 12, q); } ctx.globalAlpha = 1; boat(2, k, x, y); } }
    row(2); if (k === 1) { const x = mod(1500 - cx * 0.42 - t * 24, 2700) - 700; if (on(x, 480)) put('ship', x, SEA + 88 + Math.sin(t) * 2, [-420, -266, 446, 16], ship, 1.3); }
    if (k === 2) for (let i = 0; i < 5; i++) { const x = mod(i * 300 - cx * 0.45 - t * 46, 1500) - 200; if (on(x, 180)) put('curl', x, SEA + 72 + Math.sin(t * 1.7 + i * 2) * 20, [-160, -106, 160, 96], curl, 1.35); }
    if (k === 3) for (let i = 0; i < 2; i++) { const x = mod(i * 760 + 420 - cx * 0.3, 1520) - 260, y = SEA + 42 + Math.sin(t * 1.8 + i) * 3; if (!on(x, 260)) continue; jet(x - 66, y - 54, -1, t, i); jet(x + 56, y - 54, 1, t, i + 3); put('fire', x, y, [-90, -94, 96, 18], fireboat, 1.4); }
    row(3); row(4); if (k !== 2) for (let g = 0; g < 5; g++) T.bird(mod(g * 260 - t * 40 - cx * 0.12, 1300) - 100, 120 + (g % 3) * 40 + Math.sin(t * 2 + g) * 8, 0.95, t * 8 + g);
  };

  /* ---------- the bridge: towers, cables ---------- */
  const RED = ['#b9513d', '#a8453c', '#84414c', '#b4594c'], SPAN = 900, mid = GY - 74, sag = u => (1 - u) * (1 - u) * -14 + 2 * u * (1 - u) * (mid * 2 + 14) * 0.98 + u * u * -14, snapped = (i, q) => h((mod(i, 4)) * 31 + q) < 0.24;
  function tower(k) {
    const c = RED[k]; // a concrete pier in the water, two legs of riveted plate, cross bracing, a crown the cable runs over
    I.box(-92, 500, 184, 120, mix('#8d8478', T.LIGHT[L[k]].sh, 0.25), { sh: 50, lw: 2.6 }); I.box(-100, 490, 200, 14, mix('#a89f90', T.LIGHT[L[k]].sh, 0.2), { sh: 50, lw: 2.2 }); I.spots(-90, 506, 180, 60, 60, '#4a4048', { r: 3, seed: 3 });
    const X = []; for (const y of [36, 138, 240, 342]) X.push([-34, y + 14, 34, y + 92], [34, y + 14, -34, y + 92]); I.bars(X, 9, c, { lw: 2 }); for (const y of [36, 138, 240, 342]) I.shape(() => circle(0, y + 53, 9), lt(c, 0.12), { lw: 1.8, sh: 4 });
    for (const x of [-60, 32]) { I.box(x, -30, 28, 526, c, { sh: 10, lw: 2.5, foot: 60 }); I.rivets(x + 5, -20, x + 5, 480, 15, 1.7, lt(c, 0.6)); I.rivets(x + 15, -20, x + 15, 480, 15, 1.7, lt(c, 0.6)); I.lines([[x + 1, 88, x + 27, 88], [x + 1, 190, x + 27, 190], [x + 1, 292, x + 27, 292]], 1.4, { a: 1, b: 1 }); I.dry(x + 2, 60, 24, 340, '#7a3020', { n: 14, ang: 1.57, len: 46, w: 2.4, seed: x + 70 }); }
    for (const y of [26, 128, 230, 332]) { I.box(-70, y, 140, 20, lt(c, 0.06), { sh: 40, lw: 2.3 }); I.rivets(-62, y + 5, 62, y + 5, 13, 1.6, lt(c, 0.6)); I.rivets(-62, y + 15, 62, y + 15, 13, 1.6, lt(c, 0.6)); }
    I.shape([[-72, -14], [-60, -30], [60, -30], [72, -14], [72, 2], [-72, 2]], lt(c, 0.1), { lw: 2.5, sh: 26 }); I.lines([[-72, -14, 72, -14]], 1.4, { a: 1, b: 1 }); I.lines([[0, -30, 0, -44]], 4, { a: 1, b: 1 }); // (the lamp on its top is drawn live)
    const R1 = []; for (let y = 60; y < 480; y += 9) R1.push([41, y, 51, y]); I.lines([[41, 52, 41, 486], [51, 52, 51, 486]], 2, { a: 1, b: 1, col: dk(c, 0.65) }); I.lines(R1, 1.3, { a: 1, b: 1, col: dk(c, 0.65) }); // (a ladder)
  }
  function cable(k, m) { // from this tower to the next: the far cable, darker, and the near one with its hangers
    const c = RED[k], far = dk(mix(c, T.LIGHT[L[k]].haze, 0.3), 0.32), q = (dx, dy) => { const p = []; for (let x = 0; x <= SPAN; x += 12) p.push(x + dx, sag(x / SPAN) + dy); return p; };
    const F = [], N = []; for (let i = 1; i < 15; i++) { const u = i / 15, x = u * SPAN; if (x + 24 < SPAN) F.push([x + 24, sag(u) + 4, x + 24, GY - 14]); if (!snapped(m, i)) N.push([x, sag(u), x, GY - 6]); } I.lines(F, 2.4, { a: 1, b: 1, wob: 0, col: far }); I.lines([q(24, 2).slice(0, -8)], 6, { a: 1, b: 1, wob: 0, col: far });
    I.lines(N, 5, { a: 1, b: 1, wob: 0 }); I.lines(N, 2, { a: 1, b: 1, wob: 0, col: lt(c, 0.5) }); I.lines([q(0, 0)], 16, { a: 1, b: 1, wob: 0 }); I.lines([q(0, 0)], 11, { a: 1, b: 1, wob: 0, col: c }); I.lines([q(0, 3)], 4, { a: 1, b: 1, wob: 0, col: dk(c, 0.42) }); I.lines([q(0, -3)], 2, { a: 1, b: 1, wob: 0, col: lt(c, 0.6) });
    for (let i = 1; i < 15; i++) { const u = i / 15, x = u * SPAN, y = sag(u); I.box(x - 5, y - 9, 10, 19, lt(c, 0.12), { sh: 3, lw: 1.6 }); }
  }
  // tilt: 0 standing .. 1 gone (the last bridge falls behind them)
  B.towers = (st, cx, t) => {
    const V = Lens.view(), k = st.k, i0 = Math.floor((cx + V.x - 200 - 300) / SPAN), i1 = Math.ceil((cx + V.x + V.w + 100 - 300) / SPAN), F = st.front, far = st.edge || 1e9; // (st.edge: the bridge ends here)
    for (let i = i0; i <= i1; i++) {
      const tx = i * SPAN + 300; if (tx > far || F >= tx + 200) continue; const m = mod(i, 4), end = far - tx;
      ctx.save(); if (end < SPAN) { ctx.beginPath(); ctx.rect(tx - 50, -60, end + 50, H + 60); ctx.clip(); } put('bcab' + k + m, tx, 0, [-10, -34, SPAN + 10, GY - 4], () => cable(k, m), 1.3); ctx.restore();
      ctx.lineCap = 'round'; for (const [c, w] of [[INK, 5], [lt(RED[k], 0.4), 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let q = 1; q < 15; q++) { const x = tx + q / 15 * SPAN, y = sag(q / 15); if (!snapped(m, q) || x > far || x < cx + V.x - 30 || x > cx + V.x + V.w + 30) continue; const s = Math.sin(t * 2 + q) * 9, e = y + (GY - y) * 0.5; ctx.moveTo(x, y); ctx.quadraticCurveTo(x, (y + e) / 2, x + s, e); ctx.lineTo(x + s - 4, e + 6); ctx.moveTo(x + s, e); ctx.lineTo(x + s + 4, e + 7); } ctx.stroke(); } ctx.lineCap = 'butt'; // (a hanger that has snapped swings, frayed at its end)
    }
    for (let i = i0; i <= i1; i++) {
      const tx = i * SPAN + 300; if (tx > far || tx < cx + V.x - 260 || tx > cx + V.x + V.w + 110) continue;
      const fall = cl((F - tx) / 260, 0, 1.6); ctx.save(); ctx.translate(tx, 0); if (fall > 0) { ctx.translate(-fall * 40, fall * fall * 190); ctx.translate(0, 480); ctx.rotate(-fall * 0.5); ctx.translate(0, -480); }
      put('btow' + k, 0, 0, [-104, -48, 104, 624], () => tower(k), 1.35); const on = Math.sin(t * 3 + i) > 0; ctx.fillStyle = INK; circle(0, -46, 7.5); ctx.fill(); ctx.fillStyle = on ? '#f0573f' : '#6a1f22'; circle(0, -46, 5.6); ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,226,200,0.9)'; circle(-2, -48, 1.8); ctx.fill(); } ctx.restore();
    }
  };

  /* ---------- the road ---------- */
  const ROAD = ['#77737a', '#6a5562', '#3c485c', '#767084'], ST = ['#4b8a80', '#40706e', '#2c5560', '#4a8080'];
  function lamp(x, k, i) { // stands on the edge of the road behind the railing: a foot, a post, an arm, a banner between two rods
    const s = ST[k], lit = k === 1 || k === 2; I.box(x - 8, -22, 16, 14, s, { sh: 5, lw: 1.6 }); I.cyl(x - 4, -158, 8, 138, s, { lw: 1.7, hatch: 0 }); const arm = [x, -154, x + 6, -176, x + 34, -172]; I.lines([arm], 8, { q: true, a: 1, b: 1 }); I.lines([arm], 4.4, { q: true, a: 1, b: 1, col: lt(s, 0.15) }); I.shape([[x + 24, -174], [x + 48, -170], [x + 45, -163], [x + 25, -165]], '#d9cfae', { lw: 1.6 });
    if (lit) { const g = ctx.createLinearGradient(0, -165, 0, -8); g.addColorStop(0, 'rgba(255,230,160,0.5)'); g.addColorStop(1, 'rgba(255,230,160,0.05)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 27, -164); ctx.lineTo(x + 44, -163); ctx.lineTo(x + 92, -6); ctx.lineTo(x - 14, -6); ctx.fill(); I.fill([[x + 27, -165], [x + 44, -163], [x + 42, -160], [x + 28, -161]], '#fff2c4'); }
    for (const y of [-128, -76]) I.lines([[x - 26, y, x, y]], 2.6, { a: 1, b: 1 }); const c = ['#a8433a', '#d2a13c', '#3f6f78'][i % 3]; I.shape(() => { ctx.beginPath(); ctx.moveTo(x - 25, -127); ctx.lineTo(x - 5, -127); ctx.lineTo(x - 5, -77); ctx.quadraticCurveTo(x - 15, -83, x - 25, -76); ctx.closePath(); }, c, { lw: 1.6, sh: 6, cell: 2.6 }); I.fill(() => { ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? 3 : 7; ctx.lineTo(x - 15 + Math.cos(a) * r, -104 + Math.sin(a) * r); } ctx.closePath(); }, '#f4e6c4');
  }
  function slab(w, k, a, b) { // the middle of the road's top edge is 0, 0; a, b: a broken end on the left / right
    const x = -w / 2, X = w / 2, r1 = ROAD[k], s = ST[k], wet = k === 2, S = Math.round(w) + k;
    // steel under it: a riveted beam, the lattice, the lower chord, pipes and a cable tray
    ctx.fillStyle = rgbaOf(dk(s, 0.7), 0.72); ctx.fillRect(x, 28, w, 42); const Q = []; for (let q = 0; q + 26 <= w + 1; q += 52) { Q.push([x + q, 32, x + q + 26, 68]); if (q + 52 <= w + 1) Q.push([x + q + 26, 68, x + q + 52, 32]); } I.bars(Q, 7, s, { lw: 1.7 }); I.pipe(x, 44, w, 6, '#a8703e', { gap: 180, off: 70 }); I.cable([x + 2, 52, x + w * 0.3, 60, x + w * 0.6, 53, X - 2, 58], 2.6, '#3a3444');
    I.girder(x, 16, w, 16, s, { ends: false, lw: 2 }); I.girder(x, 64, w, 13, s, { ends: false, lw: 2 }); for (let q = 26; q < w; q += 52) { I.box(x + q - 9, 56, 18, 13, lt(s, 0.1), { sh: 5, lw: 1.4 }); I.rivets(x + q - 5, 62.5, x + q + 5, 62.5, 5, 1.2, lt(s, 0.7)); }
    // the railing at the back
    const P = []; for (let q = 14; q < w - 6; q += 22) P.push([x + q, -44, x + q, -8]); I.lines(P, 5.4, { a: 1, b: 1, wob: 0 }); I.lines(P, 2.6, { a: 1, b: 1, wob: 0, col: lt(s, 0.3) }); for (const y of [-47, -28]) { I.wash(x, y, X, y + 6, [[0, lt(s, 0.6)], [0.4, lt(s, 0.15)], [1, dk(s, 0.3)]]); I.lines([[x, y, X, y], [x, y + 6, X, y + 6]], 1.5, { a: 1, b: 1 }); } for (let q = 110, i = 0; q < w - 60; q += 300, i++) lamp(x + q, k, i + Math.round(w / 100));
    // the road, seen a little from above: old asphalt with patches, cracks and a manhole, the back lane, the line, the lane they run on
    I.wash(x, -10, X, 11, [[0, dk(r1, 0.24)], [0.35, r1], [1, lt(r1, 0.2)]]); ctx.save(); ctx.beginPath(); ctx.rect(x, -10, w, 21); ctx.clip(); I.spots(x, -10, w, 21, w * 0.5, dk(r1, 0.45), { r: 1.5, seed: S }); I.spots(x, -10, w, 21, w * 0.3, lt(r1, 0.4), { r: 1.1, seed: S + 4 }); const R = I.rng(S); for (let q = 40; q < w - 70; q += 130 + R(0, 90)) { if (R() < 0.5) { ctx.fillStyle = dk(r1, 0.32); ctx.fillRect(x + q, -8 + R(0, 6), 38 + R(0, 30), 7); } else I.crack(x + q, -6 + R(0, 10), 26, 0.3 + R(0, 0.4), { seed: q + S, w: 1.2 }); } if (wet) for (let q = 20; q < w - 60; q += 90) { ctx.fillStyle = 'rgba(190,214,220,0.32)'; ctx.beginPath(); ctx.ellipse(x + q + R(0, 40), 4 + R(-2, 3), 30, 2.6, 0, 0, TAU); ctx.fill(); } ctx.restore();
    ctx.fillStyle = '#e2bd58'; for (let q = 14; q < w - 24; q += 58) { ctx.beginPath(); ctx.moveTo(x + q + 2, -4); ctx.lineTo(x + q + 30, -4); ctx.lineTo(x + q + 27, -1); ctx.lineTo(x + q - 1, -1); ctx.fill(); } I.lines([[x, -10, X, -10]], 2, { a: 1, b: 1 });
    // the kerb: worn red and white, joints
    I.wash(x, 9, X, 17, [[0, '#efe6cf'], [1, '#c2b59c']]); ctx.fillStyle = '#b23f35'; for (let q = 0; q < w; q += 44) ctx.fillRect(x + q, 9, Math.min(22, w - q), 8); ctx.fillStyle = 'rgba(20,12,34,0.3)'; ctx.fillRect(x, 14, w, 3); I.spots(x, 9, w, 8, w * 0.12, '#6a5a58', { r: 1.6, seed: S + 2 }); I.lines([[x, 9, X, 9], [x, 17, X, 17]], [1.6, 2.2], { a: 1, b: 1 }); const J = []; for (let q = 22; q < w; q += 22) J.push([x + q, 9, x + q, 17]); I.lines(J, 1, { a: 1, b: 1 });
    for (const [ex, d, on] of [[x, -1, a], [X, 1, b]]) if (on) broken(ex, d, k, S); else { I.lines([[ex, -10, ex, 17]], 1.6, { a: 1, b: 1 }); }
  }
  function broken(ex, d, k, S) { // a broken end: torn asphalt, bent bars, a barrier with a lamp that stands on the road
    const r1 = ROAD[k], s = ST[k], G = []; for (let q = 0; q < 6; q++) { const y = 0 + q * 13, l = 12 + h(q * 3 + S) * 22, up = (h(q + S) - 0.5) * 18; G.push([ex - d * 4, y, ex + d * l * 0.6, y + up * 0.3, ex + d * l, y + up]); } I.lines(G, 6.6, { q: true, a: 1, b: 0.7 }); I.lines(G, 3.2, { q: true, a: 1, b: 0.7, col: '#c8794a' });
    I.shape([[ex - d * 3, -10], [ex + d * 13, -7], [ex + d * 6, -2], [ex + d * 16, 3], [ex + d * 9, 8], [ex + d * 12, 14], [ex - d * 3, 17]], r1, { lw: 2.1, sh: 4 }); I.shape([[ex - d * 3, 17], [ex + d * 14, 20], [ex + d * 5, 27], [ex + d * 9, 33], [ex - d * 3, 32]], s, { lw: 1.9, sh: 4 }); I.shape([[ex - d * 3, 64], [ex + d * 9, 66], [ex + d * 16, 60], [ex + d * 13, 72], [ex - d * 3, 77]], s, { lw: 1.9, sh: 3 }); I.crack(ex - d * 8, -8, 34, d > 0 ? 2.6 : 0.5, { seed: S, w: 1.8 });
    const m = ex - d * 36; for (const q of [-17, 17]) I.bars([[m + q - 6, -9, m + q, -58], [m + q + 6, -9, m + q, -58]], 3.4, '#8a8f98', { lw: 1.3 }); for (const y of [-66, -44]) { I.box(m - 27, y, 54, 14, '#efe3c6', { sh: 0, lw: 2 }); ctx.save(); ctx.beginPath(); ctx.rect(m - 26, y + 1, 52, 12); ctx.clip(); ctx.fillStyle = '#b23f35'; for (let q = -4; q < 5; q++) { const z = m + q * 15; ctx.beginPath(); ctx.moveTo(z + 6, y); ctx.lineTo(z + 13, y); ctx.lineTo(z + 5, y + 14); ctx.lineTo(z - 2, y + 14); ctx.fill(); } ctx.restore(); I.ink([[m - 27, y], [m + 27, y], [m + 27, y + 14], [m - 27, y + 14]], 2); } for (const q of [-19, 19]) { I.box(m + q - 4, -71, 8, 5, '#4a4458', { lw: 1.2, sh: 0 }); I.shape(() => circle(m + q, -76, 5.4), '#eb8b34', { lw: 1.6, sh: 2 }); }
  }
  B.slab = (st, s, k, dy, rot, t, a, b) => {
    const w = s.x1 - s.x0; ctx.save(); ctx.translate((s.x0 + s.x1) / 2, GY + dy); ctx.rotate(rot);
    const u = s.crack ? cl(s.t / 2.2) : 0; if (u > 0) ctx.translate(Math.sin(t * 50) * u * 2.4, u * u * 5);
    put('slab' + k + '|' + w + (a ? 'a' : '') + (b ? 'b' : ''), 0, 0, [-w / 2 - 38, -184, w / 2 + 52, 84], () => slab(w, k, a, b), 1.35);
    if (s.crack) { const n = Math.min(4, Math.floor(u * 5)); put('crk' + w + n, 0, 0, [-w / 2 - 2, -14, w / 2 + 2, 60], () => { const m = 3 + n; for (let q = 0; q < m; q++) { const x = -w / 2 + (q + 0.5) * w / m - 5, z = [[x, -10], [x + 9, -1], [x - 5, 9], [x + 8, 24], [x - 3, 44 + n * 3]]; I.lines([z.flat()], 5 + n, { a: 0.8, b: 0, col: INK }); I.lines([z.slice(0, 4).flat()], 1.6 + n * 0.5, { a: 0.6, b: 0, col: n > 2 ? '#e2532f' : '#f0c04a' }); I.lines([[x + 9, -1, x + 24, 4], [x - 5, 9, x - 20, 14]], 2, {}); } }, 1.5); if (Math.sin(t * 10) > 0) { ctx.fillStyle = 'rgba(226,70,40,0.55)'; ctx.fillRect(-w / 2, 9, w, 8); } }
    ctx.restore();
  };
  B.lump = (x, y, r, q) => { const n = q < 0.5 ? 0 : q < 0.75 ? 1 : 2; put('lump' + n, x, y, [-36, -22, 36, 22], [() => { I.shape([[-27, -9], [24, -11], [29, 3], [-25, 6]], ROAD[3], { lw: 2.2, sh: 6 }); I.shape([[-25, 5], [29, 2], [25, 13], [-21, 14]], '#c9bda4', { lw: 1.8, sh: 5 }); I.lines([[-20, 12, -26, 19], [10, 12, 14, 20]], 2.4, { col: '#8a4a34' }); }, () => I.girder(-31, -7, 62, 14, ST[3], {}), () => I.shape([[-17, -10], [10, -15], [19, 4], [-4, 14]], '#8d8692', { lw: 2.2, sh: 6, hatch: 0.6 })][n], 1.5, 1, 1, r); };
  B.ROAD = ROAD; B.STEEL = ST; B.RED = RED; B.SEA = SEA;
})();
