/* Pip & Bo - 32-1 Runaway Subway: the pictures (Dec 2026). The rules are in runaway-subway.js.

   HEROCITY.subwayArt: the four places the train races through (st.k), each with its own backdrop, ground, dangers and thing that
   falls on the roof: 0 the tunnel (pipes, girders), 1 the glass tube under the river (an octopus, anchors), 2 the high line over
   the city at sunset (signal arms, a giant donut) with the broken bridge the train leaps over, 3 the harbour at dawn (crane hooks,
   a cargo box) with the end of the track. Everything that slides is painted once (K.tiles, K.still) and only the living things
   are drawn live. All in the comic style: ink, flat colour, printed dots. Drawn on the level's screen, under Lens.apply. */
'use strict';

(() => {
  const K = HEROCITY, INK = K.INK, TAU = Math.PI * 2, A = K.subwayArt = {};
  const mod = (a, n) => ((a % n) + n) % n, h = K.hash;
  const line = (col, w, pts) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  const poly = (col, lw, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const ball = (x, y, r, col, lw = 1.2) => { circle(x, y, r); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const bands = (list, off = 0) => { // flat bands of colour joined by printed dots: [y, colour, height of the fade]
    ctx.fillStyle = list[0][1]; ctx.fillRect(0, 0, W, H);
    for (const [y, col, f] of list.slice(1)) { ctx.fillStyle = col; ctx.fillRect(0, y, W, H - y); K.dotFade(0, W, y - f, y, col, 11, 0.74, off); }
  };

  /* ---------- passengers: cats, bears, rabbits, dogs and frogs, painted once per mood ---------- */
  const FUR = ['#ffb35a', '#c98a5a', '#fff3e0', '#d8b48a', '#7ad06a', '#b9a4e8'], SHIRT = ['#ff5a2e', '#2e7bff', '#2fc45a', '#ff5ab4', '#ffb81e', '#19a89a'];
  A.critter = (seed, mood, x, y, s = 1) => {
    const kind = Math.floor(h(seed) * 5), fur = FUR[Math.floor(h(seed + 1) * FUR.length)], sh = SHIRT[Math.floor(h(seed + 2) * SHIRT.length)], key = 'w32crit|' + kind + fur + sh + mood;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Lens.pic(key, 0, 0, [-24, -52, 24, 22], c => K.onto(c, () => {
      const up = mood === 'joy' || mood === 'scared';
      ctx.lineCap = 'round'; for (const q of [-1, 1]) { const ex = q * (up ? 17 : 13), ey = up ? -34 : 6; line(INK, 8.5, [[q * 8, -4], [ex, ey]]); line(sh, 5, [[q * 8, -4], [ex, ey]]); ball(ex, ey, 3.6, fur, 1); } ctx.lineCap = 'butt';
      ctx.beginPath(); rr(-11, -10, 22, 34, 8); K.inkFill(sh, 1.2);
      // ears behind the head
      if (kind === 0) for (const q of [-1, 1]) poly(fur, 1.2, [[q * 4, -30], [q * 13, -42], [q * 13, -24]]);
      if (kind === 1) for (const q of [-1, 1]) ball(q * 10, -33, 5, fur);
      if (kind === 2) for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 5, -41, 3.6, 10, q * 0.15, 0, TAU); K.inkFill(fur, 1.2); }
      if (kind === 4) for (const q of [-1, 1]) ball(q * 7, -34, 5.5, fur);
      ctx.beginPath(); ctx.ellipse(0, -21, 14, 12.5, 0, 0, TAU); K.inkFill(fur, 1.2);
      if (kind === 3) for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 13, -20, 4, 9, q * 0.25, 0, TAU); K.inkFill('#8a5a3a', 1.1); }
      const ey = kind === 4 ? -34 : -23, big = mood === 'scared' ? 4.2 : 3.2;
      if (mood === 'joy') { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * 5.5, ey + 1, 3, Math.PI + 0.2, -0.2); ctx.stroke(); } ctx.lineCap = 'butt'; }
      else for (const q of [-1, 1]) { ball(q * 5.5, ey, big, '#ffffff', 0.8); ctx.fillStyle = INK; circle(q * 5.5 + 1, ey + (mood === 'scared' ? -0.5 : 0.6), 1.5); ctx.fill(); }
      ctx.fillStyle = INK; ctx.beginPath(); if (mood === 'calm') { ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.arc(0, -17.5, 3.4, 0.2, Math.PI - 0.2); ctx.stroke(); } else { ctx.ellipse(0, -14.5, mood === 'joy' ? 5 : 3.6, mood === 'joy' ? 3.6 : 4.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff6a7a'; ctx.beginPath(); ctx.ellipse(0, -12.6, 2.6, 1.7, 0, 0, TAU); ctx.fill(); }
      if (kind !== 4) { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, -19.4, 2, 1.4, 0, 0, TAU); ctx.fill(); }
    }), 1.8 * Math.max(1, s));
    ctx.restore();
  };

  /* ---------- 0: the tunnel ---------- */
  const TUN = { brick: '#c2542a', brickLn: '#7a2a10', tile: '#fbe7a8', tileLn: 'rgba(20,18,28,0.5)', band: '#e8222e', lamp: '#fff3a0', mosaic: ['#19a89a', '#ffe14a', '#e8222e', '#2e7bff'], plate: '#1c3fa8' };
  const POSTERS = [['#ffe14a', 'ZAP COLA', '#e8222e'], ['#2e7bff', 'HERO CON', '#ffe14a'], ['#ff5ab4', 'POW! GUM', '#ffffff'], ['#19a89a', 'CAT SHOW', '#fff3a0'], ['#e8222e', 'BIFF BARS', '#ffe14a'], ['#7af0ff', 'ZOOM FIZZ', '#e8222e'], ['#ffb02e', 'ROBO RAMA', '#14121c'], ['#2fc45a', 'MEGA MOVIE', '#ffffff']];
  function poster(x, y, i, w = 62, q = 74) {
    const [bg, word, fg] = POSTERS[mod(i, POSTERS.length)]; ctx.fillStyle = INK; ctx.fillRect(x + 4, y + 4, w, q); K.inkRect(x, y, w, q, bg, 1.5);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, q); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); const cx = x + w / 2, cy = y + q * 0.62;
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 0.12) * 90, cy + Math.sin(a - 0.12) * 90); ctx.lineTo(cx + Math.cos(a + 0.12) * 90, cy + Math.sin(a + 0.12) * 90); } ctx.fill();
    K.dotFade(x, x + w, y + q * 0.6, y + q, 'rgba(20,18,28,0.35)', 6, 0.5); ctx.restore(); K.star(cx, cy + 6, 16, 7, 0.2); K.inkFill(fg, 1); word.split(' ').forEach((wd, n) => K.word(wd, cx, y + 13 + n * 15, 16, fg, { lw: 3.5 }));
  }
  function wall(m, x0) {
    const P = TUN, w = 600; ctx.fillStyle = '#0f1650'; ctx.fillRect(0, 0, w + 1, 300);
    // the vault and its lit ribs
    K.dotFade(0, w + 1, 10, 86, '#2647b8', 9, 0.72, x0); K.inkRect(-4, 78, w + 8, 10, '#19a89a', 1.4); ctx.fillStyle = '#5fe0cc'; ctx.fillRect(0, 79, w + 1, 2.5);
    // bricks
    ctx.fillStyle = P.brick; ctx.fillRect(0, 89, w + 1, 220); ctx.strokeStyle = P.brickLn; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let y = 98, r = 0; y < 300; y += 10, r++) { ctx.moveTo(0, y); ctx.lineTo(w + 1, y); for (let x = (r % 2) * 15; x <= w; x += 30) { ctx.moveTo(x, y); ctx.lineTo(x, y - 10); } } ctx.stroke();
    ctx.fillStyle = 'rgba(255,170,90,0.45)'; for (let k = 0; k < 40; k++) { const r = Math.floor(h(k + m * 50) * 20); ctx.fillRect(Math.floor(h(k * 3 + m) * 20) * 30 + (r % 2) * 15 + 1, 89 + r * 10, 28, 8); }
    if (m === 3) { station(w); return; }
    // the tile band
    ctx.fillStyle = P.tile; ctx.fillRect(0, 124, w + 1, 88); K.dotFade(0, w + 1, 160, 212, 'rgba(190,120,20,0.35)', 8, 0.6);
    ctx.strokeStyle = 'rgba(20,18,28,0.32)'; ctx.lineWidth = 1.1; ctx.beginPath(); for (let x = 0; x <= w; x += 30) { ctx.moveTo(x, 124); ctx.lineTo(x, 212); } for (let y = 146; y < 210; y += 22) { ctx.moveTo(0, y); ctx.lineTo(w, y); } ctx.stroke();
    for (let x = 0, k = m * 20; x < w; x += 30, k++) { ctx.fillStyle = P.mosaic[k % 4]; ctx.fillRect(x + 2, 126, 26, 8); ctx.fillRect(x + 2, 202, 26, 8); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); for (const y of [124, 135.5, 200.5, 212]) { ctx.moveTo(0, y); ctx.lineTo(w + 1, y); } ctx.stroke();
    // what hangs on it
    const set = [['post', 'post', 'arch', 'graf'], ['plate', 'arch', 'post', 'box'], ['graf', 'post', 'post', 'arch'], [], ['arch', 'plate', 'box', 'post'], ['post', 'graf', 'arch', 'plate']][m];
    set.forEach((what, i) => {
      const x = 46 + i * 140 + h(m * 9 + i) * 16;
      if (what === 'post') poster(x, 132, m * 3 + i, 60, 72);
      else if (what === 'graf') K.word(['KAPOW', 'P + B', 'ZOOM!', 'WOW'][(m + i) % 4], x + 50, 170, 40, ['#7af0ff', '#ff7ac0', '#ffe14a', '#5fe08a'][(m + i) % 4], { rot: -0.09, lw: 8, shadow: 3 });
      else if (what === 'plate') { ctx.fillStyle = INK; ctx.fillRect(x + 4, 146, 128, 42); K.inkRect(x, 142, 128, 42, P.plate, 1.6); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 2; ctx.strokeRect(x + 4, 146, 120, 34); K.word(['Hero sq.', 'Downtown', 'Main st.'][m % 3], x + 64, 164, 23, '#ffffff', { lw: 3.5 }); }
      else if (what === 'box') { K.inkRect(x, 140, 44, 60, '#2fc45a', 1.6); K.inkRect(x + 6, 148, 32, 14, '#14121c', 0); for (let q = 0; q < 3; q++) ball(x + 12 + q * 10, 155, 3.4, ['#ff3b30', '#ffe14a', '#3fe06a'][q], 0); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 22, 200); ctx.bezierCurveTo(x + 22, 250, x + 70, 230, x + 80, 300); ctx.stroke(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 2; ctx.stroke(); }
      else { // a side tunnel with eyes in the dark
        ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 158); ctx.arc(x + 42, 158, 42, Math.PI, 0); ctx.lineTo(x + 84, 300); ctx.closePath(); K.inkFill('#3a1408', 2); ctx.save(); ctx.clip(); K.dotFade(x, x + 84, 110, 200, INK, 7, 0.78); ctx.fillStyle = INK; ctx.fillRect(x, 200, 84, 100); for (const [ex, ey] of [[30, 178], [54, 192]]) for (const q of [-1, 1]) ball(x + ex + q * 5, ey, 3.4, '#ffe14a', 0); ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x + 42, 158, 47, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 4; ctx.stroke();
      }
    });
    // pipes with flanges and a wheel, lamps with flat cones of light, ribs
    for (const [y, col, hi] of [[216, '#ffb02e', '#ffe08a'], [230, '#19a89a', '#7af0e0']]) { K.inkRect(-4, y, w + 8, 10, col, 1.2); ctx.fillStyle = hi; ctx.fillRect(0, y + 2, w + 1, 2.5); for (let x = 40; x < w; x += 200) K.inkRect(x, y - 3, 9, 16, col, 1); }
    ctx.strokeStyle = INK; ctx.lineWidth = 7; circle(330, 224, 15); ctx.stroke(); ctx.strokeStyle = '#2e7bff'; ctx.lineWidth = 3.5; ctx.stroke();
    for (const x of [90, 390]) { ctx.fillStyle = 'rgba(255,244,170,0.34)'; ctx.beginPath(); ctx.moveTo(x - 10, 100); ctx.lineTo(x - 84, 300); ctx.lineTo(x + 84, 300); ctx.lineTo(x + 10, 100); ctx.fill(); K.inkRect(x - 17, 88, 34, 13, '#14121c', 1); K.inkRect(x - 12, 92, 24, 8, P.lamp, 0); }
    for (const x of [0, 240, 600]) rib(x);
  }
  function rib(x) { K.inkRect(x - 12, -6, 24, 312, '#19a89a', 1.6); ctx.fillStyle = '#5fe0cc'; ctx.fillRect(x - 9, 0, 5, 300); ctx.fillStyle = '#0c5c56'; ctx.fillRect(x + 6, 0, 5, 300); ctx.fillStyle = INK; for (let y = 10; y < 300; y += 18) { circle(x + 1, y, 2); ctx.fill(); } }
  function station(w) { // the train races through a lit station: hats fly, arms up
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(0, 89, w + 1, 211); ctx.strokeStyle = 'rgba(20,18,28,0.22)'; ctx.lineWidth = 1.1; ctx.beginPath(); for (let x = 0; x <= w; x += 40) { ctx.moveTo(x, 89); ctx.lineTo(x, 300); } for (let y = 110; y < 300; y += 22) { ctx.moveTo(0, y); ctx.lineTo(w, y); } ctx.stroke();
    K.dotFade(0, w + 1, 180, 290, '#ffb02e', 9, 0.66); K.inkRect(-4, 118, w + 8, 12, '#e8222e', 1.4); K.inkRect(-4, 100, w + 8, 6, '#2e7bff', 1.2);
    ctx.fillStyle = INK; ctx.fillRect(172, 142, 264, 48); K.inkRect(166, 136, 264, 48, '#1c3fa8', 2); K.word('Main street', 298, 161, 34, '#ffffff', { lw: 4.5, shadow: 2 });
    poster(50, 140, 5, 66, 78); poster(500, 140, 2, 66, 78);
    for (let k = 0; k < 9; k++) A.critter(k * 7 + 3, k % 3 ? 'scared' : 'joy', 60 + k * 62, 226 + (k % 2) * 6, 1.15);
    for (const [x, y, c] of [[150, 196, '#e8222e'], [330, 204, '#2fc45a'], [470, 194, '#2e7bff']]) { ctx.beginPath(); ctx.ellipse(x, y, 15, 4, 0.4, 0, TAU); K.inkFill(c, 1.2); ctx.beginPath(); ctx.ellipse(x + 2, y - 5, 9, 7, 0.4, Math.PI, 0); K.inkFill(c, 1.2); }
    rib(0); rib(600);
  }

  /* ---------- 1: the glass tube under the river ---------- */
  function riverFar(m) { // a sunken town in the deep: flat shapes, no ink
    const w = 800, C1 = '#0f4f9a', C2 = '#0b3f86'; ctx.fillStyle = C1;
    ctx.beginPath(); ctx.moveTo(0, 300); for (let x = 0; x <= w; x += 40) ctx.lineTo(x, 214 + Math.sin(x / w * TAU * 2 + m) * 12 * Math.sin(x / w * Math.PI)); ctx.lineTo(w + 1, 300); ctx.fill();
    if (m === 0) { ctx.beginPath(); ctx.moveTo(120, 230); ctx.lineTo(150, 170); ctx.lineTo(400, 150); ctx.lineTo(430, 205); ctx.lineTo(380, 232); ctx.fill(); ctx.fillRect(210, 90, 9, 80); ctx.fillRect(320, 76, 9, 86); poly(C1, 0, [[214, 96], [270, 128], [214, 152]]); poly(C1, 0, [[324, 82], [392, 122], [324, 146]]); ctx.fillStyle = '#7af0ff'; for (let k = 0; k < 5; k++) { circle(190 + k * 42, 186, 5); ctx.fill(); } }
    if (m === 1) { for (let k = 0; k < 5; k++) { const x = 120 + k * 110, q = 70 + h(k) * 60; ctx.fillStyle = k % 2 ? C1 : C2; ctx.fillRect(x, 230 - q, 60, q); ctx.beginPath(); ctx.arc(x + 30, 230 - q, 30, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#ffe14a'; if (k % 2) for (let y = 240 - q; y < 215; y += 22) ctx.fillRect(x + 24, y, 11, 12); } }
    if (m === 2) { ctx.save(); ctx.translate(380, 190); ctx.fillStyle = C2; ctx.beginPath(); ctx.ellipse(0, 0, 150, 40, 0, 0, TAU); ctx.fill(); ctx.fillRect(-30, -68, 62, 40); ctx.fillRect(4, -92, 7, 30); ctx.fillStyle = '#ffe14a'; for (let k = -2; k < 3; k++) { circle(k * 44, -4, 8); ctx.fill(); } ctx.restore(); }
    K.dotFade(0, w + 1, 200, 290, '#08306a', 9, 0.72);
  }
  function weed(x, y, q, col, s) { ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 16 * s, y - q * 0.33, x + 18 * s, y - q * 0.66, x - 6 * s, y - q); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.stroke(); ctx.lineCap = 'butt'; }
  function riverMid(m) {
    const w = 700;
    for (let k = 0; k < 5; k++) { const x = 60 + k * 140 + h(m * 7 + k) * 40, q = 60 + h(m + k * 3) * 60; if (k % 2) { weed(x - 14, 262, q, '#2fc45a', 1); weed(x + 6, 262, q * 1.3, '#19a89a', -1); weed(x + 24, 262, q * 0.8, '#8fe05a', 1); } else { ctx.beginPath(); ctx.ellipse(x, 262, 54, 40, 0, 0, TAU); K.inkFill('#3a55c8', 1.8); ctx.save(); ctx.clip(); K.dotFade(x - 54, x + 54, 234, 262, '#1c2f8e', 8, 0.7); ctx.restore(); const cc = ['#ff5ab4', '#ff8a2a', '#ffe14a'][k / 2]; for (const [dx, r] of [[-20, 9], [-4, 13], [14, 10]]) { line(INK, 10, [[x + dx, 232], [x + dx * 1.5, 232 - r * 2.4]]); line(cc, 6, [[x + dx, 232], [x + dx * 1.5, 232 - r * 2.4]]); ball(x + dx * 1.5, 230 - r * 2.4, r * 0.62, cc, 1.4); } } }
  }
  function tubeRib(m) { // the glass: a steel ring, and long flat reflections
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; poly('rgba(255,255,255,0.18)', 0, [[90, 62], [150, 62], [70, 300], [10, 300]]); poly('rgba(255,255,255,0.18)', 0, [[168, 62], [184, 62], [104, 300], [88, 300]]);
    K.inkRect(296, 40, 28, 270, '#c8d6f0', 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(300, 40, 6, 270); K.dotFadeX(40, 300, 306, 324, '#6f86b8', 6, 0.7); ctx.fillStyle = INK; for (let y = 56; y < 300; y += 26) { circle(311, y, 2.4); ctx.fill(); }
    if (m === 1) { ctx.fillStyle = INK; ctx.fillRect(226, 116, 62, 34); K.inkRect(222, 112, 62, 34, '#ffe14a', 1.6); K.word('Do not', 253, 122, 13, '#e8222e', { lw: 0 }); K.word('knock', 253, 136, 15, '#e8222e', { lw: 0 }); }
    K.inkRect(-4, 52, 348, 14, '#8fa6d8', 1.8); ctx.fillStyle = '#e6eeff'; ctx.fillRect(0, 54, 341, 4); ctx.fillStyle = '#ffe14a'; for (let x = 24; x < 340; x += 80) { K.inkRect(x, 64, 30, 6, '#fff6c0', 1.2); }
  }
  function fish(x, y, s, dir, col, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); const w = Math.sin(t * 11 + x) * 4; poly(col, 1.2 / s, [[-12, 0], [-24, -8 + w], [-21, 0], [-24, 8 + w]]); ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, TAU); K.inkFill(col, 1.2); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-4, -7, 4, 14); ball(8, -2, 3, '#ffffff', 0.6); ctx.fillStyle = INK; circle(9, -2, 1.5); ctx.fill(); ctx.restore(); }
  function whale(x, y, t) {
    Lens.pic('w32whale', x, y, [-190, -80, 200, 90], c => K.onto(c, () => {
      const body = () => { ctx.beginPath(); ctx.moveTo(150, 0); ctx.bezierCurveTo(150, -70, 20, -78, -60, -36); ctx.quadraticCurveTo(-110, -10, -150, -20); ctx.lineTo(-184, -48); ctx.quadraticCurveTo(-176, -14, -160, -4); ctx.quadraticCurveTo(-180, 12, -178, 40); ctx.lineTo(-146, 14); ctx.quadraticCurveTo(-90, 40, -30, 48); ctx.bezierCurveTo(60, 66, 150, 60, 150, 0); ctx.closePath(); };
      body(); K.inkFill('#4a86e8', 3); ctx.save(); body(); ctx.clip(); ctx.fillStyle = '#e6f2ff'; ctx.beginPath(); ctx.ellipse(60, 58, 130, 40, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(150, 22 + k * 7); ctx.quadraticCurveTo(70, 26 + k * 8, -10, 30 + k * 6); ctx.stroke(); } K.dotFade(-190, 160, -20, -78, '#1c3fa8', 9, 0.6); ctx.restore();
      ball(96, -8, 7, '#ffffff', 1.4); ctx.fillStyle = INK; circle(98, -6, 3.6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(110, 8, 18, 0.6, 1.9); ctx.stroke();
    }), 1.4);
    ctx.save(); ctx.translate(x + 20, y + 40); ctx.rotate(Math.sin(t * 1.6) * 0.25); ctx.beginPath(); ctx.ellipse(-24, 18, 36, 12, 0.5, 0, TAU); K.inkFill('#2e5fd8', 2.5); ctx.restore();
  }
  function octopus(st, x, y, t, eye) {
    const k = 1 + Math.sin(t * 2) * 0.03;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / k, k);
    Lens.pic('w32octo', 0, 0, [-130, -120, 130, 110], c => K.onto(c, () => {
      const b = () => { ctx.beginPath(); ctx.moveTo(-70, 90); ctx.bezierCurveTo(-130, 40, -120, -112, 0, -112); ctx.bezierCurveTo(120, -112, 130, 40, 70, 90); ctx.closePath(); };
      b(); K.inkFill('#ff6a3a', 3.5); ctx.save(); b(); ctx.clip(); K.dotFade(-130, 130, 10, 100, '#c8260e', 10, 0.74); ctx.fillStyle = '#ffa27a'; for (const [dx, dy, r] of [[-56, -60, 13], [-30, -84, 8], [58, -66, 11], [30, -90, 6], [76, -28, 8]]) { circle(dx, dy, r); ctx.fill(); } ctx.restore();
      for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 36, -2, 29, 33, 0, 0, TAU); K.inkFill('#fff8e6', 3); }
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, -48); ctx.lineTo(-18, -30); ctx.moveTo(70, -48); ctx.lineTo(18, -30); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 62, 18, Math.PI + 0.3, -0.3); ctx.stroke(); ctx.lineCap = 'butt';
    }), 1.5);
    ctx.fillStyle = INK; for (const q of [-1, 1]) { const a = Math.atan2(eye.y - y, eye.x - x); circle(q * 36 + Math.cos(a) * 12, -2 + Math.sin(a) * 14, 12); ctx.fill(); } ctx.fillStyle = '#ffffff'; for (const q of [-1, 1]) { circle(q * 36 + 3, -10, 4); ctx.fill(); }
    ctx.restore();
  }
  // one of its arms, reaching down to (x, y): curls, suckers
  A.arm = (x, y, top, t, w = 26) => {
    const pt = u => [x + Math.sin(u * 4 + t * 3) * 22 * (1 - u) + (u > 0.8 ? -(u - 0.8) * 90 : 0), K.lerp(top, y - 8, u)], n = 14;
    ctx.lineCap = 'round'; for (const pass of [0, 1]) for (let i = 0; i < n; i++) { const a = pt(i / n), b = pt((i + 1) / n), lw = w * (1 - i / n * 0.55); ctx.strokeStyle = pass ? '#ff6a3a' : INK; ctx.lineWidth = pass ? lw : lw + 6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.lineCap = 'butt'; for (let i = 2; i < n; i += 1.4) { const a = pt(i / n); ball(a[0] + 4, a[1], 4 * (1 - i / n * 0.5), '#ffd0b0', 0.8); }
  };

  /* ---------- 2: the high line over the city at sunset ---------- */
  const DUSK = { far: [['#ffc24a'], ['#ff9a5a']], mid: [['#f0562e', '#b8301e'], ['#e8307a', '#a81a52'], ['#ffa02a', '#d8701a'], ['#7a3ac8', '#4f1f96']], near: [['#8e1f4a', '#5a0f2e', '#ff7a8a'], ['#1f3f9a', '#12245e', '#6fb0ff'], ['#a8401a', '#6a240c', '#ffb04a'], ['#0e7a72', '#084a46', '#5fe0c0']] };
  function roofs(m) { // close by: tall things only, so the heroes on the roof keep a clear sky behind them
    const x = 200;
    if (m === 0) { K.inkRect(x, 196, 160, 120, '#8e1f4a', 2.5); K.waterTower(x + 96, 196, 1.15); }
    if (m === 1) { for (const q of [24, 176]) K.inkRect(x + q, 150, 9, 170, '#1f3f9a', 2); K.inkRect(x, 74, 220, 84, '#ffe14a', 3); K.dotFadeX(74, 158, x + 110, x + 220, '#ffb02e', 9, 0.72); K.word('Zap cola', x + 110, 104, 40, '#e8222e', { lw: 6, shadow: 3, rot: -0.03 }); K.word('It bites back!', x + 110, 140, 18, INK, { lw: 0 }); }
    if (m === 2) { K.inkRect(x + 30, 118, 44, 200, '#a8401a', 2.5); K.inkRect(x + 24, 108, 56, 14, '#ffb04a', 2); K.inkRect(x + 100, 156, 34, 170, '#8e1f4a', 2.5); K.inkRect(x + 94, 148, 46, 12, '#ff7a8a', 2); }
    if (m === 3) { K.inkRect(x + 80, 130, 10, 190, '#0e7a72', 2); ball(x + 85, 104, 46, '#ff9ac8', 3); ball(x + 85, 104, 16, '#ff7a2a', 3); ctx.lineCap = 'round'; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = 26 + h(k) * 12; line(['#ffffff', '#ffe14a', '#2e7bff', '#2fc45a'][k % 4], 4, [[x + 85 + Math.cos(a) * r, 104 + Math.sin(a) * r], [x + 85 + Math.cos(a + 0.16) * (r + 3), 104 + Math.sin(a + 0.16) * (r + 3)]]); } ctx.lineCap = 'butt'; }
  }

  /* ---------- 3: the harbour at dawn ---------- */
  function dawnSky() {
    bands([[0, '#1c3fa8'], [104, '#6a5fe0', 70], [150, '#ff7ab0', 60], [186, '#ffb35a', 44], [214, '#ffe88a', 34]]);
    ctx.save(); ctx.translate(640, 236); ctx.fillStyle = 'rgba(255,246,190,0.5)'; ctx.beginPath(); for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.06) * 620, Math.sin(a - 0.06) * 620); ctx.lineTo(Math.cos(a + 0.06) * 620, Math.sin(a + 0.06) * 620); } ctx.fill(); ctx.restore();
    ball(640, 236, 62, '#fff6b8', 2.5);
    ctx.fillStyle = '#2f8fd8'; ctx.fillRect(0, 236, W, 304); K.dotFade(0, W, 250, 420, '#1c5fb8', 12, 0.74); ctx.fillStyle = INK; ctx.fillRect(0, 234.5, W, 2.5);
    ctx.fillStyle = '#ffe88a'; for (let k = 0; k < 26; k++) { const y = 242 + k * 5, w = 100 - k * 2 + h(k) * 40; ctx.fillRect(640 - w / 2 + (h(k + 9) - 0.5) * 50, y, w, 2.6); }
    ctx.fillStyle = '#4f7fe0'; ctx.beginPath(); ctx.moveTo(0, 236); for (let x = 0; x <= 420; x += 20) ctx.lineTo(x, 236 - (16 + h(x) * 20) * Math.sin(x / 420 * Math.PI)); ctx.fill();
  }
  function ships(m) {
    const w = 900;
    if (m === 0) { // a cargo ship full of boxes
      poly('#c8260e', 2.4, [[150, 208], [560, 208], [530, 250], [180, 250]]); ctx.fillStyle = '#ffffff'; ctx.fillRect(160, 212, 390, 6); const cc = ['#2fc45a', '#ffb02e', '#2e7bff', '#ff5ab4', '#19a89a'];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7 - r; k++) K.inkRect(182 + k * 40 + r * 14, 190 - r * 17, 38, 16, cc[(k * 3 + r * 2) % 5], 1.4);
      K.inkRect(484, 150, 56, 58, '#ffffff', 2); K.inkRect(490, 158, 44, 10, '#16307a', 1); K.inkRect(500, 124, 22, 27, '#ffe14a', 2);
    } else { // a lighthouse on its rock, two sail boats
      ctx.beginPath(); ctx.ellipse(260, 250, 90, 26, 0, Math.PI, 0); K.inkFill('#6a4a8a', 2.4); poly('#ffffff', 2.4, [[236, 230], [284, 230], [276, 110], [244, 110]]); ctx.save(); poly('rgba(0,0,0,0)', 0, [[236, 230], [284, 230], [276, 110], [244, 110]]); ctx.clip(); ctx.fillStyle = '#e8222e'; for (const y of [122, 164, 206]) ctx.fillRect(230, y, 60, 20); ctx.restore(); K.inkRect(238, 88, 44, 22, '#ffe14a', 2); poly('#e8222e', 2, [[232, 88], [260, 66], [288, 88]]);
      for (const [x, s, c] of [[560, 1, '#ff5ab4'], [720, 0.7, '#ffe14a']]) { ctx.save(); ctx.translate(x, 250); ctx.scale(s, s); poly(c, 2, [[0, -18], [0, -96], [54, -20]]); poly('#ffffff', 2, [[-6, -18], [-6, -80], [-40, -20]]); poly('#a8401a', 2, [[-50, -14], [60, -14], [42, 6], [-34, 6]]); ctx.restore(); }
    }
  }
  function cranes(m) { // harbour cranes and stacks of boxes on the quay, then the hangers of the bridge
    if (m === 1) { for (const [dx, s] of [[60, 1], [330, 0.9]]) { const x = 100 + dx, cc = dx > 100 ? '#19a89a' : '#ff8a2a'; for (const q of [0, 90 * s]) { line(INK, 13, [[x + q, 300], [x + q, 100]]); line(cc, 8, [[x + q, 300], [x + q, 100]]); } line(INK, 9, [[x, 230], [x + 90 * s, 150]]); line(cc, 5, [[x, 230], [x + 90 * s, 150]]); K.inkRect(x - 130, 90, 330, 13, cc, 2); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 126, 90); ctx.lineTo(x + 45, 44); ctx.lineTo(x + 196, 90); ctx.stroke(); K.inkRect(x + 38, 44, 13, 48, cc, 2); K.inkRect(x - 14, 104, 30, 24, '#ffe14a', 1.8); } }
    else for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r * 2; k++) { const x = 140 + k * 78 + r * 80, y = 262 - r * 34; K.inkRect(x, y, 76, 33, ['#e8222e', '#2e7bff', '#ffb02e', '#2fc45a', '#a01f6a'][(k * 2 + r) % 5], 2); ctx.fillStyle = 'rgba(20,18,28,0.28)'; for (let q = 6; q < 74; q += 9) ctx.fillRect(x + q, y + 4, 3, 25); }
  }

  /* ---------- the ground beside the train, one piece of 840 px per place ---------- */
  const GND = [
    () => { ctx.fillStyle = '#2a3a8a'; ctx.fillRect(0, 0, 841, 140); K.dotFade(0, 841, 24, 100, '#0f1650', 9, 0.74); for (let x = 0; x < 840; x += 70) K.inkRect(x, 24, 44, 9, '#c2542a', 1.2); K.inkRect(-4, 42, 850, 6, '#5fe0cc', 1.4); for (let x = 30; x < 840; x += 280) { ctx.beginPath(); ctx.ellipse(x + 60, 84, 60, 9, 0, 0, TAU); ctx.fillStyle = '#3f63d8'; ctx.fill(); } },
    () => { ctx.fillStyle = '#0e6a78'; ctx.fillRect(0, 0, 841, 140); K.dotFade(0, 841, 20, 90, '#083a50', 9, 0.74); for (let x = 20; x < 840; x += 210) { ctx.beginPath(); ctx.ellipse(x + 70, 34, 66, 9, 0, 0, TAU); K.inkFill('#7ae0ff', 1.2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 40, 31, 34, 2.5); } for (let x = 0; x < 840; x += 120) { K.inkRect(x, 52, 14, 90, '#c8d6f0', 1.6); } K.inkRect(-4, 54, 850, 10, '#c8d6f0', 1.6); for (let x = 60; x < 840; x += 140) { K.star(x, 96, 12, 6, x); K.inkFill('#ff8a2a', 1.4); } },
    () => { ctx.fillStyle = '#7a1f4a'; ctx.fillRect(0, 60, 841, 90); K.dotFade(0, 841, 70, 130, '#3a0f3a', 9, 0.74); for (let x = 0; x < 840; x += 105) { const c = ['#ffb02e', '#ff7a8a', '#6fb0ff', '#5fe0c0'][(x / 105) % 4]; K.inkRect(x + 8, 78 + (x % 210) / 10, 86, 80, ['#a8401a', '#1f3f9a', '#8e1f4a', '#0e7a72'][(x / 105) % 4], 1.8); ctx.fillStyle = c; for (let q = 0; q < 4; q++) ctx.fillRect(x + 18 + q * 20, 96 + (x % 210) / 10, 10, 12); }
      K.inkRect(-4, 14, 850, 11, '#2fb8a8', 1.8); K.inkRect(-4, 54, 850, 10, '#2fb8a8', 1.8); for (let x = 0; x < 840; x += 60) { line(INK, 9, [[x, 24], [x + 30, 56], [x + 60, 24]]); line('#5fe0cc', 5, [[x, 24], [x + 30, 56], [x + 60, 24]]); } for (let x = 0; x < 840; x += 420) K.inkRect(x + 190, 60, 34, 90, '#19a89a', 2); },
    () => { ctx.fillStyle = '#1c5fb8'; ctx.fillRect(0, 40, 841, 100); K.dotFade(0, 841, 60, 130, '#123f8e', 10, 0.74); ctx.fillStyle = '#ffffff'; for (let x = 0; x < 840; x += 84) { ctx.beginPath(); ctx.ellipse(x + 30, 74 + (x % 168) / 5, 24, 5, 0, Math.PI, 0); ctx.fill(); } K.inkRect(-4, 12, 850, 16, '#c87a3a', 1.8); ctx.fillStyle = INK; for (let x = 0; x < 840; x += 42) ctx.fillRect(x, 12, 2, 16); for (let x = 0; x < 840; x += 140) { K.inkRect(x + 50, 28, 22, 120, '#a8552a', 2); K.dotFadeX(28, 140, x + 60, x + 72, '#6a2a10', 6, 0.7); K.inkRect(x + 46, 44, 30, 9, '#ffe14a', 1.5); } },
  ];
  // GY = the rail; wx = how far; gone(x0, x1) = a hole in the track, in screen px (null: none)
  A.ground = (st, k, wx, GY, hole) => {
    const paint = () => { K.tiles('gnd' + k, wx, GY, GY + 140, 840, 1, () => { ctx.save(); ctx.translate(0, GY); GND[k](); ctx.fillStyle = '#ffe14a'; ctx.fillRect(0, 2, 841, 7); ctx.fillStyle = INK; for (let x = 0; x < 840; x += 24) { ctx.beginPath(); ctx.moveTo(x + 6, 2); ctx.lineTo(x + 14, 2); ctx.lineTo(x + 8, 9); ctx.lineTo(x, 9); ctx.fill(); } ctx.fillRect(0, 9, 841, 2.5); ctx.fillRect(0, 0, 841, 2.5); ctx.restore(); }); K.inkRect(-60, GY - 6, W + 120, 6, '#ffffff', 1.4); };
    if (!hole) { paint(); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(-80, 0, hole[0] + 80, H + 80); ctx.rect(hole[1], 0, W + 200, H + 80); ctx.clip(); paint(); ctx.restore();
    for (const [x, q] of [[hole[0], 1], [hole[1], -1]]) { if (x < -90 || x > W + 90) continue; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - q * 6, GY - 3); ctx.quadraticCurveTo(x + q * 26, GY - 4, x + q * 40, GY + (q > 0 ? -24 : 26)); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke(); ctx.lineCap = 'butt'; for (let i = 0; i < 4; i++) poly(['#c2542a', '#5fe0cc'][i % 2], 1.6, [[x - q * 4, GY + 8 + i * 14], [x + q * (10 + h(i) * 20), GY + 12 + i * 14], [x - q * 4, GY + 20 + i * 14]]); }
  };

  /* ---------- the backdrop: everything behind the train ---------- */
  A.back = (st, k, wx, t, o = {}) => {
    const V = Lens.view(), up = o.up || 0; // (up: how high the train flies: the land sinks)
    if (k === 0) { ctx.fillStyle = '#0f1650'; ctx.fillRect(-60, 0, W + 120, H); K.tiles('tun', wx * 0.85, 0, 300, 600, 6, wall); const u = (t * 0.23) % 1; for (let q = 0; q < 3; q++) { const rx = V.x + V.w - ((t * 150 + q * 34) % 2600), ry = 215; if (rx > V.x - 20) { ctx.beginPath(); ctx.ellipse(rx, ry - 4, 9, 5, 0, 0, TAU); K.inkFill('#6a5a7a', 1); line(INK, 2, [[rx + 8, ry - 3], [rx + 16, ry - 7 + Math.sin(t * 20 + q) * 2]]); ctx.fillStyle = '#ffe14a'; circle(rx - 6, ry - 5, 1.2); ctx.fill(); } } if (u > 2) ctx.fill(); }
    else if (k === 1) {
      K.still('river', () => { bands([[0, '#0a2f7a'], [120, '#0f5fb0', 90], [190, '#1690c8', 80], [262, '#1fb8d0', 60]]); ctx.fillStyle = 'rgba(190,246,255,0.2)'; for (const [x, w] of [[70, 60], [240, 34], [430, 80], [700, 46], [860, 70]]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w - 130, H); ctx.lineTo(x - 190, H); ctx.fill(); } });
      K.tiles('rfar', wx * 0.1, 50, 300, 800, 3, riverFar);
      const fx = (sp, off, span) => mod(off - wx * sp - t * 30, span) - 200;
      for (let g = 0; g < 4; g++) { const gx = fx(0.16, g * 430 + 120, 1720), gy = 100 + (g % 3) * 42, c = ['#ffe14a', '#ff7ac0', '#7af0ff', '#ffa02a'][g]; if (gx < V.x - 90 || gx > V.x + V.w + 90) continue; for (let f = 0; f < 6; f++) fish(gx + (f % 3) * 34 + (f > 2 ? 16 : 0), gy + Math.floor(f / 3) * 24 + Math.sin(t * 3 + f) * 5, 0.75 + (g % 2) * 0.25, -1, c, t + f); }
      const wh = mod(700 - wx * 0.08 - t * 14, 2300) - 260; if (wh < W + 200) whale(wh, 138 + Math.sin(t * 0.8) * 10, t);
      if (st.octo > 0) { const R = st.run[st.lift]; octopus(st, K.lerp(W + 180, V.x + V.w * 0.72, K.smooth(st.octo)), 158 + Math.sin(t * 1.3) * 10, t, { x: R.x - st.cam.x, y: R.y }); }
      K.tiles('rmid', wx * 0.45, 90, 300, 700, 3, riverMid);
      for (let b = 0; b < 16; b++) { const x = mod(h(b) * 1300 - wx * 0.6, 1100) - 60, y = 290 - ((t * (30 + h(b + 2) * 40) + h(b + 5) * 240) % 240), r = 3 + h(b + 8) * 6; circle(x + Math.sin(t * 3 + b) * 4, y, r); ctx.fillStyle = 'rgba(220,250,255,0.4)'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke(); }
      K.tiles('tube', wx * 0.95, 40, 310, 340, 3, tubeRib);
    } else if (k === 2) {
      ctx.save(); ctx.translate(0, up * 0.1); K.still('sunset', () => { ctx.save(); ctx.translate(0, -30); ctx.scale(1, 1.06); K.sky(0, 2, { mode: 'dusk', moonX: 610, moonY: -80, life: false }); ctx.restore(); }); ctx.restore();
      ctx.save(); ctx.translate(0, up * 0.12); K.skyLife(wx * 0.15, t, { mode: 'dusk' }); K.tiles('cfar', wx * 0.05, 20, 400, 900, 2, (m, x0) => K.cityLayer(x0, 0, 1, 330, 130, 236, DUSK.far, '#fff3a0', 1, 90, 1, false, { loop: 20 })); ctx.restore();
      ctx.save(); ctx.translate(0, up * 0.25); K.tiles('cmid', wx * 0.13, 20, 420, 960, 2, (m, x0) => K.cityLayer(x0, 0, 1, 340, 110, 206, DUSK.mid, '#ffe14a', 2, 120, 1.5, false, { loop: 16 })); ctx.restore();
      ctx.save(); ctx.translate(0, up * 0.45); K.tiles('cnear', wx * 0.28, 60, 440, 900, 3, (m, x0) => K.cityLayer(x0, 0, 1, 360, 110, 190, DUSK.near, '#ffe14a', 3, 150, 2.2, true, { loop: 18 })); ctx.restore();
      ctx.save(); ctx.translate(0, up * 0.75); K.tiles('croof', wx * 0.62, 30, 330, 760, 4, roofs); ctx.restore();
    } else {
      K.still('dawn', dawnSky); K.skyLife(wx * 0.1, t + 30, { mode: 'dusk' });
      K.tiles('ships', wx * 0.07, 40, 262, 900, 2, ships); K.tiles('quay', wx * 0.3, 30, 310, 760, 2, cranes);
      ctx.fillStyle = '#ffffff'; for (let g = 0; g < 14; g++) { const x = mod(h(g) * 1200 - wx * 0.35, 1100) - 60, y = 262 + h(g + 4) * 60; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + g); ctx.fillRect(x, y, 22 + h(g + 7) * 20, 2.6); } ctx.globalAlpha = 1;
      // the cables of the bridge, close behind the train
      const P = 1500, off = mod(wx * 0.9, P); for (let i = -1; i < 2; i++) { const x0 = i * P - off + 300; if (x0 > W + 60 || x0 + P < -60) continue; K.inkRect(x0 - 16, -10, 32, 330, '#e8222e', 2.4); ctx.fillStyle = '#ff7a5a'; ctx.fillRect(x0 - 12, 0, 7, 320); ctx.beginPath(); ctx.moveTo(x0, 10); ctx.quadraticCurveTo(x0 + P / 2, 330, x0 + P, 10); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 6; ctx.stroke(); for (let q = 1; q < 15; q++) { const u = q / 15, y = 10 * (1 - u) * (1 - u) + 660 * u * (1 - u) + 10 * u * u; line(INK, 4, [[x0 + u * P, y], [x0 + u * P, 300]]); line('#ff8a6a', 1.8, [[x0 + u * P, y], [x0 + u * P, 300]]); } }
      // gulls
      for (let g = 0; g < 5; g++) { const x = mod(g * 260 - t * 40 - wx * 0.12, 1300) - 100, y = 90 + (g % 3) * 34 + Math.sin(t * 2 + g) * 8; A.gull(x, y, t * 9 + g, 0.8); }
    }
  };
  A.gull = (x, y, f, s = 1, sit) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = sit ? 0 : Math.sin(f) * 10; if (sit) { line('#ff8a2a', 2.5, [[-3, 8], [-3, 15]]); line('#ff8a2a', 2.5, [[3, 8], [3, 15]]); } ctx.beginPath(); ctx.ellipse(0, 0, 13, 7.5, 0, 0, TAU); K.inkFill('#ffffff', 1.5); ball(-12, -6, 5.6, '#ffffff', 1.5); poly('#ff8a2a', 1, [[-17, -7], [-25, -4], [-17, -3]]); ctx.fillStyle = INK; circle(-13, -7, 1.3); ctx.fill(); poly('#c8d6f0', 1.3, sit ? [[-4, -3], [16, 0], [4, 5]] : [[-5, -2], [6, -8 - w * 1.8], [10, -1]]); ctx.restore(); };

  /* ---------- dangers and falling things ---------- */
  A.sweep = (k, x, bot, t) => { // hanging into the way of the hero on the roof, its lowest point at y = bot
    if (k === 1) { A.arm(x, bot, -30, t); return; }
    if (k === 2) { K.inkRect(x - 7, -20, 14, bot - 20, '#2fb8a8', 1.8); K.inkRect(x - 60, 40, 130, 12, '#2fb8a8', 1.8); K.inkRect(x - 17, bot - 56, 34, 54, INK, 1.5); const on = Math.sin(t * 14) > 0; ball(x, bot - 42, 10, on ? '#ff3a3a' : '#7a1a1a', 1); ball(x, bot - 17, 10, on ? '#7a5a10' : '#ffe14a', 1); return; }
    if (k === 3) { line(INK, 7, [[x, -20], [x, bot - 46]]); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 3; ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x, bot - 46); ctx.stroke(); ctx.setLineDash([]); K.inkRect(x - 14, bot - 58, 28, 22, '#ffe14a', 2); ctx.fillStyle = INK; for (let q = -10; q < 12; q += 9) poly(INK, 0, [[x + q, bot - 58], [x + q + 4, bot - 58], [x + q, bot - 36], [x + q - 4, bot - 36]]); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(x, bot - 17, 12, -Math.PI / 2, Math.PI * 0.85); ctx.stroke(); ctx.strokeStyle = '#c8d6f0'; ctx.lineWidth = 7.5; ctx.stroke(); ctx.lineCap = 'butt'; return; }
    K.inkRect(x - 9, -20, 18, bot + 6, '#19a89a', 1.6); ctx.fillStyle = '#ffe14a'; for (let y = 70; y < bot - 20; y += 24) ctx.fillRect(x - 9, y, 18, 9); ctx.beginPath(); rr(x - 16, bot - 18, 32, 20, 6); K.inkFill('#5fe0cc', 1.8); ball(x, bot + 2, 5, Math.sin(t * 14) > 0 ? '#ff3a3a' : '#7a1a1a', 1);
  };
  A.junk = (k, look, x, GY, w, q, t) => { // on the walkway, x = its middle
    const x0 = x - w / 2, y0 = GY - q; ctx.fillStyle = 'rgba(20,18,28,0.4)'; ctx.beginPath(); ctx.ellipse(x, GY + 1, w * 0.62, 5, 0, 0, TAU); ctx.fill();
    if (k === 1 && look === 0) { // a crab
      const s = Math.sin(t * 10) * 3; ctx.lineCap = 'round'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { line(INK, 5, [[x + d * 14, GY - 12], [x + d * (24 + i * 4), GY - 1]]); line('#ff5a3a', 2.4, [[x + d * 14, GY - 12], [x + d * (24 + i * 4), GY - 1]]); } ctx.lineCap = 'butt'; for (const d of [-1, 1]) { line(INK, 7, [[x + d * 17, GY - 16], [x + d * 27, GY - 27 + s * d]]); circle(x + d * 27, GY - 30 + s * d, 8); K.inkFill('#ff5a3a', 1.6); poly('#14121c', 0, [[x + d * 27, GY - 30 + s * d], [x + d * 22, GY - 40 + s * d], [x + d * 31, GY - 40 + s * d]]); } ctx.beginPath(); ctx.ellipse(x, GY - 13, 21, 12, 0, 0, TAU); K.inkFill('#ff5a3a', 1.8); for (const d of [-1, 1]) { line(INK, 3, [[x + d * 6, GY - 22], [x + d * 7, GY - 30]]); ball(x + d * 7, GY - 31, 4.4, '#ffffff', 1); ctx.fillStyle = INK; circle(x + d * 7 - 1, GY - 31, 1.8); ctx.fill(); }
    } else if (k === 1 && look === 1) { ctx.beginPath(); ctx.arc(x, GY - 8, 22, Math.PI, 0); ctx.closePath(); K.inkFill('#b9a4e8', 1.8); ctx.strokeStyle = INK; ctx.lineWidth = 2; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x, GY - 8); ctx.lineTo(x + i * 8, GY - 28); ctx.stroke(); } K.inkRect(x - 22, GY - 9, 44, 9, '#8a6fd0', 1.5); ball(x, GY - 9, 5, '#ffffff', 1); }
    else if (k === 2 && look === 0) { K.inkRect(x - 11, y0 + 8, 22, q - 8, '#e8222e', 1.8); K.inkRect(x - 18, y0 + 14, 36, 8, '#e8222e', 1.6); ctx.beginPath(); ctx.arc(x, y0 + 8, 11, Math.PI, 0); K.inkFill('#ff6a5a', 1.8); ball(x, y0 + 20, 4, '#ffe14a', 1); }
    else if (k === 2 && look === 1) { K.inkRect(x0, y0, w, q, '#ffe14a', 2); K.word('Bump!', x, y0 + q / 2, 17, '#e8222e', { lw: 3 }); for (const d of [-14, 14]) K.inkRect(x + d - 2, GY - 3, 4, 4, INK, 0); }
    else if (k === 3 && look === 0) { K.inkRect(x0, y0 + 6, w, q - 6, '#4a86e8', 2); for (let i = 0; i < 3; i++) fish(x0 + 12 + i * 11, y0 + 4 - (i % 2) * 4, 0.55, -1, ['#c8d6f0', '#ff9a5a', '#c8d6f0'][i], t * 0.4 + i); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0 + 18); ctx.lineTo(x0 + w, y0 + 18); ctx.stroke(); }
    else if (k === 3 && look === 1) { K.inkRect(x - 12, y0 + 8, 24, q - 8, '#3a4a6a', 2); ctx.beginPath(); ctx.ellipse(x, y0 + 7, 19, 8, 0, 0, TAU); K.inkFill('#6a82b0', 2); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, GY - 9, 17, 5, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffd8a0'; ctx.lineWidth = 4; ctx.stroke(); }
    else if (look === 2) { ball(x, GY - q / 2, q / 2 + 1, '#ff9a3a', 1.8); ball(x, GY - q / 2, q / 2 - 5, '#2e7bff', 1.2); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 2; for (let r = 4; r < q / 2 - 5; r += 4) { circle(x, GY - q / 2, r); ctx.stroke(); } }
    else if (look === 1) { ctx.beginPath(); rr(x0, y0, w, q, 4); K.inkFill('#2fc45a', 1.8); ball(x, y0 + 11, 7, Math.sin(t * 12) > 0 ? '#ff3a3a' : '#7a1a1a', 1); K.inkRect(x0, GY - 11, w, 5, '#ffe14a', 0.8); }
    else { K.inkRect(x0, y0, w, q, '#ff9a3a', 1.8); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x0 + 4, y0 + 4, w - 8, q - 8); ctx.beginPath(); ctx.moveTo(x0 + 4, y0 + 4); ctx.lineTo(x0 + w - 4, GY - 4); ctx.stroke(); K.dotFade(x0, x0 + w, y0 + q * 0.5, GY, '#b8501a', 6, 0.6); }
  };
  A.LOAD = ['girder', 'anchor', 'donut', 'cargo box'];
  A.LOADH = [18, 60, 46, 58]; // how tall each is
  A.load = (k, x, y, rot, alpha = 1) => { // the thing that falls on the roof: x, y = the middle of its underside
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
    if (k === 0) { ctx.translate(0, -9); K.inkRect(-66, -10, 132, 20, '#e8401e', 2.4); ctx.fillStyle = '#ff7a4a'; ctx.fillRect(-66, -10, 132, 5); ctx.fillRect(-66, 5, 132, 5); ctx.fillStyle = '#8e1a10'; ctx.fillRect(-66, -2.5, 132, 5); ctx.fillStyle = INK; for (let q = -58; q <= 58; q += 16.5) { circle(q, -7, 2); ctx.fill(); circle(q, 7.5, 2); ctx.fill(); } }
    else if (k === 1) { const path = () => { ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -6); ctx.moveTo(-24, -44); ctx.lineTo(24, -44); ctx.moveTo(-42, -32); ctx.quadraticCurveTo(-34, -5, 0, -6); ctx.quadraticCurveTo(34, -5, 42, -32); }; ctx.lineCap = 'round'; path(); ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.stroke(); path(); ctx.strokeStyle = '#8fa6d8'; ctx.lineWidth = 11; ctx.stroke(); path(); ctx.save(); ctx.translate(-2, -2); ctx.strokeStyle = '#d6e4ff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); for (const d of [-1, 1]) poly('#8fa6d8', 2, [[d * 34, -30], [d * 50, -28], [d * 44, -46]]); ctx.strokeStyle = INK; ctx.lineWidth = 9; circle(0, -66, 9); ctx.stroke(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 4.5; ctx.stroke(); }
    else if (k === 2) { ctx.beginPath(); ctx.ellipse(0, -23, 62, 23, 0, 0, TAU); K.inkFill('#d8904a', 2.6); ctx.beginPath(); ctx.moveTo(-61, -27); for (let i = 0; i <= 12; i++) { const u = -61 + i * 10.2; ctx.quadraticCurveTo(u + 2, -14 - (i % 2) * 8, u + 5, -20 + (i % 2) * 5); } ctx.quadraticCurveTo(58, -48, 0, -48); ctx.quadraticCurveTo(-58, -48, -61, -27); K.inkFill('#ff7ac0', 2); ctx.beginPath(); ctx.ellipse(0, -34, 18, 6, 0, 0, TAU); K.inkFill('#a8602a', 2); ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, px = Math.cos(a) * (32 + h(i) * 14), py = -33 + Math.sin(a) * 9; line(['#ffffff', '#ffe14a', '#2e7bff', '#2fc45a'][i % 4], 3.4, [[px, py], [px + 5, py + (h(i + 3) - 0.5) * 6]]); } }
    else { K.inkRect(-70, -56, 140, 56, '#2e7bff', 2.6); K.dotFadeX(-56, 0, 0, 70, '#1c3fa8', 8, 0.7); ctx.fillStyle = 'rgba(20,18,28,0.45)'; for (let q = -62; q < 68; q += 13) ctx.fillRect(q, -52, 4, 48); K.word('Bananas', -4, -28, 29, '#ffe14a', { lw: 5, rot: -0.03 }); }
    ctx.restore();
  };

  /* ---------- the train ---------- */
  const BAND = ['#e8222e', '#19a89a', '#e8307a', '#ff7a3a'];
  A.car = (st, i, x, top, bot, w, cab, t, look) => {
    const band = BAND[st.k], lit = st.k === 0 ? '#fff3a0' : '#dff4ff', sh = Math.sin(t * 9 + i) * 0.8;
    const shape = () => { ctx.beginPath(); if (cab) { ctx.moveTo(0, top); ctx.lineTo(w - 30, top); ctx.quadraticCurveTo(w + 50, top + 8, w + 52, top + 104); ctx.lineTo(w + 52, bot); ctx.lineTo(0, bot); ctx.closePath(); } else rr(0, top, w, bot - top, 10); };
    Lens.pic('w32car|' + st.k + '|' + (cab ? 'c' : i % 3), x, 0, [-8, top - 22, w + (cab ? 62 : 8), bot + 32], c => K.onto(c, () => {
      shape(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter'; ctx.fillStyle = '#35b5e8'; ctx.fill();
      ctx.save(); shape(); ctx.clip(); K.dotFade(0, w + 60, top + 50, top + 118, '#1877b8', 8, 0.66); ctx.fillStyle = '#8fe0ff'; ctx.fillRect(0, top, w + 60, 16); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(-4, top + 130, w + 60, bot - top); K.dotFade(0, w + 60, top + 134, bot, '#ffb02e', 7, 0.7); ctx.fillStyle = band; ctx.fillRect(0, top + 118, w + 60, 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, top + 122, w + 60, 2.5); ctx.fillStyle = INK; ctx.fillRect(0, top + 115.5, w + 60, 2.5); ctx.fillRect(0, top + 130, w + 60, 2.5);
      if (i % 3 === 1 && !cab) K.word('Zoom!', 236, top + 146, 22, '#ff5ab4', { rot: -0.05, lw: 4 }); if (i % 3 === 2) K.word('P+B', 170, top + 146, 20, '#2fc45a', { rot: 0.05, lw: 4 }); ctx.restore();
      K.inkRect(4, top - 5, w - 8, 7, '#1877b8', 1.6); ctx.fillStyle = '#5fc4f0'; ctx.fillRect(6, top - 4, w - 12, 2.4);
      ctx.beginPath(); rr(w * 0.42, top - 15, 74, 11, 4); K.inkFill('#bfeafc', 1.5); ctx.fillStyle = INK; for (let j = 0; j < 6; j++) ctx.fillRect(w * 0.42 + 7 + j * 11, top - 12, 5, 6);
      for (let j = 0; j < (cab ? 3 : 4); j++) { const x1 = 26 + j * 82, y1 = top + 28; ctx.fillStyle = INK; rr(x1, y1, 72, 78, 10); ctx.fill(); ctx.fillStyle = lit; rr(x1 + 4, y1 + 4, 64, 70, 7); ctx.fill(); K.dotFade(x1 + 5, x1 + 67, y1 + 40, y1 + 73, st.k === 0 ? 'rgba(255,160,40,0.8)' : 'rgba(110,180,255,0.7)', 6, 0.62); }
      const dx = w - 66; if (!cab) { K.inkRect(dx, top + 24, 50, bot - top - 30, '#7ad0f0', 1.6); ctx.fillStyle = INK; ctx.fillRect(dx + 24, top + 24, 2.5, bot - top - 30); for (const q of [6, 30]) { K.inkRect(dx + q, top + 34, 14, 50, lit, 1.5); } K.word(String(i + 1), 11, top + 104, 19, '#ffffff', { lw: 4.5, align: 'left' }); }
      else { ctx.beginPath(); ctx.moveTo(w - 62, top + 28); ctx.lineTo(w + 20, top + 34); ctx.lineTo(w + 40, top + 96); ctx.lineTo(w - 62, top + 100); ctx.closePath(); K.inkFill('#16307a', 2); poly('rgba(255,255,255,0.5)', 0, [[w - 50, top + 34], [w - 26, top + 35], [w - 46, top + 96], [w - 58, top + 97]]); K.inkRect(w + 38, bot - 14, 18, 16, '#6a82b0', 2); }
      for (const bx of [74, w - 70]) { ctx.beginPath(); rr(bx - 54, bot - 4, 108, 16, 4); K.inkFill('#1c2a6a', 1.6); }
    }), 1.35);
    // passengers: scared, brave again as the brakes go on; the driver
    const V = Lens.view(), n = st.levers.filter(l => l.done).length, joy = st.joy > 0 || st.state === 'end';
    for (let j = 0; j < (cab ? 3 : 4); j++) for (let q = 0; q < 2; q++) { const sd = i * 10 + j * 2 + q * 5, px = x + 26 + j * 82 + 20 + q * 32; if (h(sd) > 0.82 || px < V.x - 30 + st.cam.x || px > V.x + V.w + 30 + st.cam.x) continue; ctx.save(); ctx.beginPath(); rr(x + 30 + j * 82, top + 32, 64, 70, 7); ctx.clip(); A.critter(sd, joy ? 'joy' : h(sd + 7) < 0.3 + n / st.n * 0.4 ? 'calm' : 'scared', px + Math.sin(t * 9 + sd) * 2, top + 86 + Math.abs(Math.sin(t * (joy ? 11 : 6) + sd)) * -(joy ? 7 : 2) + sh, 0.92); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; if (!q) poly('rgba(255,255,255,0.6)', 0, [[x + 34 + j * 82, top + 38], [x + 50 + j * 82, top + 38], [x + 34 + j * 82, top + 64]]); }
    if (cab) { A.critter(77, joy ? 'joy' : 'scared', x + w - 18, top + 88, 0.95); if (st.k < 2) { ctx.fillStyle = 'rgba(255,248,170,0.34)'; ctx.beginPath(); ctx.moveTo(x + w + 52, top + 128); ctx.lineTo(x + w + 640, top + 10); ctx.lineTo(x + w + 640, top + 260); ctx.closePath(); ctx.fill(); } ball(x + w + 46, top + 128, 10, '#fff6c0', 1.8); }
    if (cab && st.state !== 'push' && st.state !== 'end') K.word('No brakes!', x + w - 118, top + 146, 22, Math.sin(t * 8) > 0 ? '#e8222e' : '#7a2a2a', { lw: 4, rot: -0.04 });
    // wheels
    for (const bx of [x + 74, x + w - 70]) for (const wx of [bx - 32, bx + 32]) { if (wx < V.x - 30 + st.cam.x || wx > V.x + V.w + 30 + st.cam.x) continue; ball(wx, bot + 6, 13.5, '#2a3a8a', 1.8); ball(wx, bot + 6, 5, '#ffb02e', 1); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; const a0 = st.dist / 14; for (let j = 0; j < 3; j++) { const a = a0 + j * TAU / 3; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * 6, bot + 6 + Math.sin(a) * 6); ctx.lineTo(wx + Math.cos(a) * 12, bot + 6 + Math.sin(a) * 12); ctx.stroke(); } if (st.levers[i].done && st.v > 10 && Math.sin(t * 40 + wx) > 0) for (let j = 0; j < 4; j++) K.inkRect(wx - 16 - j * 9 - h(t * 60 + j + wx) * 8, bot + 15 - j * 4 - h(t * 70 + j) * 9, 7, 2.6, j % 2 ? '#ffffff' : '#ffe14a', 0.7); }
  };
  A.joint = (x, top, bot, w) => { K.inkRect(x - 2, top + 16, w + 4, bot - top - 40, '#1c2a6a', 1.6); ctx.fillStyle = INK; for (let j = 0; j < 5; j++) ctx.fillRect(x + 3 + j * 6, top + 20, 3, bot - top - 48); K.inkRect(x - 5, top - 2, w + 10, 9, '#ffb02e', 1.6); };
  A.lever = (x, y, p, next, done, flash, t) => {
    if (next) { const r = 38 + 5 * Math.sin(t * 10); ctx.beginPath(); for (let q = 0; q < 20; q++) { const a = q / 20 * TAU + t, r2 = q % 2 ? r * 0.7 : r; ctx.lineTo(x + Math.cos(a) * r2, y - 22 + Math.sin(a) * r2); } ctx.closePath(); K.inkFill('#ffe14a', 2); }
    ctx.beginPath(); rr(x - 22, y - 14, 44, 20, 4); K.inkFill('#14121c', 1); K.word('Brake', x, y - 3, 14, '#ffe14a', { lw: 0 });
    ctx.save(); ctx.translate(x, y - 12); ctx.rotate(K.lerp(-1.0, 0.95, p)); K.inkRect(-3.5, -44, 7, 42, '#ffffff', 1.6); ctx.beginPath(); rr(-11, -58, 22, 17, 6); K.inkFill(done ? '#2fc45a' : '#e8222e', 2); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-7, -55, 5, 9); ctx.restore();
    if (p > 0 && !done) { ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(x, y - 88, 17, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 6; ctx.stroke(); ctx.lineCap = 'butt'; }
    if (flash > 0) { ctx.globalAlpha = clamp(flash * 1.6, 0, 1); ctx.beginPath(); for (let q = 0; q < 16; q++) { const a = q / 16 * TAU, r2 = q % 2 ? 30 : 62; ctx.lineTo(x + Math.cos(a) * r2, y - 30 + Math.sin(a) * r2); } ctx.closePath(); K.inkFill('#ffffff', 2); ctx.globalAlpha = 1; }
  };
  // a token
  A.token = (x, y, t) => { const b = Math.sin(t * 4 + x) * 3, w = Math.abs(Math.cos(t * 2.4 + x * 0.02)); ctx.save(); ctx.translate(x, y + b); ctx.scale(0.35 + 0.65 * w, 1); ball(0, 0, 11.5, '#ffd04a', 1.6); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0.3, Math.PI - 0.3); ctx.fill(); K.star(0, 0, 7, 3, 0); ctx.fillStyle = '#c8501a'; ctx.fill(); ctx.fillStyle = '#ffffff'; circle(-5, -5, 2); ctx.fill(); ctx.restore(); };
  // the end of the line: two bumpers, a sign and the open water
  A.end = (x, GY, t) => { for (const q of [0, 26]) { K.inkRect(x - 40 + q, GY - 36, 10, 36, '#3a4a6a', 2); } K.inkRect(x - 48, GY - 46, 52, 15, '#e8222e', 2.2); ctx.fillStyle = '#ffffff'; for (let q = -42; q < 0; q += 16) ctx.fillRect(x + q, GY - 45, 7, 13); K.inkRect(x - 92, GY - 112, 8, 112, '#a8552a', 2); ctx.save(); ctx.translate(x - 88, GY - 122); ctx.rotate(-0.05); K.inkRect(-60, -26, 120, 50, '#ffe14a', 3); K.word('End of', 0, -10, 21, INK, { lw: 0 }); K.word('the line!', 0, 9, 23, '#e8222e', { lw: 0 }); ctx.restore(); if (Math.sin(t * 8) > 0) ball(x - 88, GY - 154, 9, '#ff3a3a', 2); else ball(x - 88, GY - 154, 9, '#7a1a1a', 2); };
})();
