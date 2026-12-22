/* Pip & Bo - 32-2 Bridge Collapse: the pictures (Dec 2026). The rules are in bridge-collapse.js.

   HEROCITY.bridgeArt: one giant bridge in four weathers (st.k), each with its own sky, city, water and bus: 0 a bright noon with the
   traffic jam (the city bus), 1 sunset over the shipping lane with a container ship going under (the zoo bus), 2 a night storm
   (the double-decker), 3 the morning after with a rainbow and the fire boats (the band bus). What slides or stands is painted
   once (K.tiles, K.still, Lens.pic); the living things are drawn live. Comic style: ink, flat colour, printed dots. Drawn on the
   level's screen under Lens.apply; the road is at y = GY (400). */
'use strict';

(() => {
  const K = HEROCITY, INK = K.INK, TAU = Math.PI * 2, A = K.subwayArt, B = K.bridgeArt = {}, GY = 400, SEA = 326;
  const mod = (a, n) => ((a % n) + n) % n, h = K.hash;
  const line = (col, w, pts) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  const poly = (col, lw, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const ball = (x, y, r, col, lw = 1.2) => { circle(x, y, r); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const pic = (key, x, y, box, fn, k = 1.4) => Lens.pic('w32b' + key, x, y, box, c => K.onto(c, fn), k);
  const bands = list => { ctx.fillStyle = list[0][1]; ctx.fillRect(0, 0, W, H); for (const [y, col, f] of list.slice(1)) { ctx.fillStyle = col; ctx.fillRect(0, y, W, H - y); K.dotFade(0, W, y - f, y, col, 11, 0.74, 0); } };
  const rays = (x, y, n, r, col, w = 0.07) => { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * r, y + Math.sin(a - w) * r); ctx.lineTo(x + Math.cos(a + w) * r, y + Math.sin(a + w) * r); } ctx.fill(); };

  /* ---------- the four weathers ---------- */
  const CITY = [
    { far: [['#9fd8ff'], ['#b8e4ff']], mid: [['#5fb8f0', '#3a8fd0'], ['#ff9a8a', '#d86a5a'], ['#ffd07a', '#e0a040'], ['#8ad8c0', '#4fae94']], near: [['#e8503a', '#a82a1e', '#ffa08a'], ['#2e8be8', '#1c5cae', '#9ad4ff'], ['#ffb02e', '#c87a14', '#ffe08a'], ['#2fae6a', '#1a7a46', '#9af0b8']], win: '#e8f8ff' },
    { far: [['#ffc24a'], ['#ff9a5a']], mid: [['#f0562e', '#b8301e'], ['#e8307a', '#a81a52'], ['#ffa02a', '#d8701a'], ['#7a3ac8', '#4f1f96']], near: [['#8e1f4a', '#5a0f2e', '#ff7a8a'], ['#1f3f9a', '#12245e', '#6fb0ff'], ['#a8401a', '#6a240c', '#ffb04a'], ['#0e7a72', '#084a46', '#5fe0c0']], win: '#ffe14a' },
    { far: [['#2f55c0'], ['#3f49b0']], mid: [['#2f6fe8', '#1c3fa8'], ['#16a8b8', '#0c6f86'], ['#c83a9a', '#8a1f6a'], ['#3a4fd0', '#26338e']], near: [['#a01f6a', '#5e0f40', '#ff7ac0'], ['#0e7f8a', '#084a54', '#5fe0e0'], ['#c84a1e', '#7a2a0c', '#ffb04a'], ['#1a5fc0', '#0e3478', '#7ac0ff']], win: '#ffe14a' },
    { far: [['#ffb8a0'], ['#ffcf9a']], mid: [['#e87aa8', '#b84a7a'], ['#6a8af0', '#4560c0'], ['#ff9a6a', '#d06a3a']], near: [['#3a4fb8', '#243486', '#8aa4ff'], ['#a83a7a', '#742452', '#ff9ac8'], ['#c8562e', '#8a3214', '#ffb07a'], ['#14847a', '#0a5650', '#7af0e0']], win: '#fff3a0' },
  ];
  const WATER = [{ sea: '#1fa0d8', dk: '#1566b0', foam: '#ffffff', ln: '#0e4f8e', glint: ['#bff0ff', '#ffffff'] }, { sea: '#d8506a', dk: '#7a1f6a', foam: '#ffe0b0', ln: '#5a1450', glint: ['#ffe14a', '#ffb04a'] },
    { sea: '#1f3a9a', dk: '#0c1450', foam: '#d8e6ff', ln: '#0a1040', glint: ['#ffe14a', '#ff7ac0', '#7af0ff'] }, { sea: '#4a86e8', dk: '#2450b0', foam: '#fff0f4', ln: '#1c3f8e', glint: ['#ffd0e0', '#fff0a8'] }];
  const SKY = [
    () => { bands([[0, '#1f8fe8'], [120, '#4fb8f8', 90], [220, '#a8e4ff', 90], [290, '#e6fbff', 50]]); rays(170, 96, 20, 620, 'rgba(255,255,255,0.22)', 0.06); ball(170, 96, 46, '#fff6a0', 2.5); ctx.save(); circle(170, 96, 45); ctx.clip(); K.dotFade(120, 220, 96, 146, '#ffc83a', 8, 0.66); ctx.restore(); },
    () => { ctx.save(); ctx.translate(0, -26); K.sky(0, 2, { mode: 'dusk', moonX: 640, moonY: -30, life: false }); ctx.restore(); },
    () => { bands([[0, '#0a0f3e'], [130, '#1b2f8e', 110], [240, '#3a4fc0', 100], [300, '#c83a9a', 50]]); },
    () => { // the storm is over: a rainbow, the sun low over the water
      bands([[0, '#3a5fe0'], [100, '#8a7af0', 80], [180, '#ff9ac0', 80], [250, '#ffd08a', 60], [300, '#fff2b0', 36]]); rays(690, SEA - 10, 22, 700, 'rgba(255,250,200,0.4)', 0.06);
      const C2 = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#3fd06a', '#3a9af0', '#8a5ae0']; ctx.save(); ctx.globalAlpha = 0.85; C2.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(300, SEA + 60, 300 - i * 10.5, Math.PI, 0); ctx.stroke(); }); ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(300, SEA + 60, 307, Math.PI, 0); ctx.stroke(); ball(690, SEA - 10, 58, '#fffbd0', 2.5);
    },
  ];
  const cloud = (x, y, s, fill, dot) => { const parts = [[0, 0, 26 * s], [36 * s, -12 * s, 34 * s], [80 * s, -4 * s, 28 * s], [114 * s, 6 * s, 18 * s], [-28 * s, 8 * s, 17 * s]]; const p = () => { K.cloudBlob(x, y, parts); ctx.rect(x - 42 * s, y + 6 * s, 172 * s, 18 * s); }; p(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.save(); p(); ctx.clip(); K.dotFade(x - 60 * s, x + 150 * s, y - 8 * s, y + 28 * s, dot, 7, 0.7); ctx.restore(); };
  const CLOUD = [['#ffffff', '#8fd0f4'], ['#ffd0a0', '#e8506a'], ['#55639e', '#161c46'], ['#fff0f4', '#ff9ac0']];
  function clouds(k, m) { const [a, b] = CLOUD[k], n = k === 2 ? 5 : 3; for (let i = 0; i < n; i++) cloud(50 + i * (820 / n) + h(m * 7 + i) * 40, (k === 2 ? 44 : 100) + h(m + i * 3) * 66, (k === 2 ? 1.35 : 0.8) + h(i + m * 5) * 0.4, a, b); }

  /* ---------- the water: glints, boats, inked crests ---------- */
  function boat(kind, x, y, t) {
    if (kind === 0) { // a ferry
      pic('ferry', x, y, [-90, -74, 90, 12], () => { poly('#ffffff', 2.2, [[-82, -20], [82, -20], [66, 2], [-68, 2]]); ctx.fillStyle = '#e8222e'; ctx.fillRect(-74, -12, 150, 5); K.inkRect(-56, -42, 112, 22, '#fff8e0', 2); K.inkRect(-30, -58, 60, 16, '#fff8e0', 2); K.inkRect(6, -72, 14, 15, '#e8222e', 1.6); ctx.fillStyle = '#2e7bff'; for (let k = 0; k < 9; k++) ctx.fillRect(-50 + k * 11.6, -36, 7, 9); for (let k = 0; k < 5; k++) ctx.fillRect(-25 + k * 10.6, -54, 7, 8); });
    } else if (kind === 1) { // a sail boat
      pic('sail', x, y, [-50, -96, 60, 14], () => { poly('#ff5ab4', 2, [[0, -86], [46, -14], [0, -14]]); poly('#ffffff', 2, [[-5, -70], [-32, -14], [-5, -14]]); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(6, -40, 20, 6); poly('#a8401a', 2, [[-44, -10], [54, -10], [38, 8], [-30, 8]]); });
    } else { // a tug puffing smoke
      for (let k = 0; k < 4; k++) { const u = (t * 0.5 + k * 0.25) % 1; ctx.globalAlpha = 1 - u * 0.6; ball(x + 8 + u * 46, y - 56 - u * 40, 7 + u * 12, '#f2f2f2', 1.5); } ctx.globalAlpha = 1;
      pic('tug', x, y, [-56, -58, 56, 12], () => { K.inkRect(2, -52, 13, 26, INK, 1); ctx.fillStyle = '#e8222e'; ctx.fillRect(2, -47, 13, 6); K.inkRect(-24, -34, 38, 22, '#fff3a0', 2); ctx.fillStyle = '#2e7bff'; ctx.fillRect(-18, -29, 10, 9); ctx.fillRect(-4, -29, 10, 9); poly('#2fc45a', 2.5, [[-48, -14], [48, -14], [34, 6], [-38, 6]]); ctx.fillStyle = '#ffffff'; ctx.fillRect(-42, -8, 84, 3.4); });
    }
  }
  function water(k, cx, t) {
    const P = WATER[k], V = Lens.view(), rough = k === 2 ? 1.7 : 1;
    ctx.fillStyle = P.sea; ctx.fillRect(-80, SEA, W + 160, H); K.dotFade(-60, W + 60, SEA + 30, H, P.dk, 10, 0.74, Math.round(cx * 0.2)); ctx.fillStyle = INK; ctx.fillRect(-80, SEA - 1.5, W + 160, 2.5);
    for (let i = 0; i < 44; i++) { const x = mod(i * 53 + h(i) * 30 - cx * 0.14, W + 160) - 80, n = 3 + Math.floor(h(i + 4) * 4); if (x < V.x - 20 || x > V.x + V.w + 20) continue; ctx.fillStyle = P.glint[i % P.glint.length]; for (let q = 0; q < n; q++) { const w = 13 - q * 1.6; ctx.fillRect(x - w / 2 + Math.sin(t * 2 + i + q) * 3, SEA + 5 + q * 8, w, 3.4); } }
    if (k !== 2) { boat(0, mod(t * 12 - cx * 0.16 + 300, 1700) - 260, SEA + 14, t); boat(1, mod(t * 8 - cx * 0.2 + 1080, 1600) - 200, SEA + 28 + Math.sin(t * 1.6) * 2, t); }
    boat(2, mod(900 - t * 20 - cx * 0.28, 1700) - 220, SEA + 46 + Math.sin(t * 2) * 2 * rough, t);
    for (let r = 0; r < 6; r++) {
      const y = SEA + 34 + r * 34, sc = (0.6 + r * 0.17) * (k === 2 ? 1.25 : 1), step = 96 * sc, off = mod(t * (14 + r * 7) * rough + cx * (0.2 + r * 0.06) + r * 37, step), x0 = V.x - step * 1.5, x1 = V.x + V.w + step;
      if (y - 20 > V.y + V.h) break; const a = Math.floor(x0 / step) * step - off;
      ctx.beginPath(); for (let x = a; x < x1; x += step) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14 * sc, y - 13 * sc, x + 30 * sc, y - 9 * sc); ctx.quadraticCurveTo(x + 40 * sc, y - 16 * sc, x + 50 * sc, y - 4 * sc); ctx.quadraticCurveTo(x + 36 * sc, y - 6 * sc, x + 30 * sc, y); ctx.closePath(); } K.inkFill(P.foam, 1.3);
      ctx.strokeStyle = P.ln; ctx.lineWidth = 2; ctx.beginPath(); for (let x = a; x < x1; x += step) { ctx.moveTo(x - 30 * sc, y + 5); ctx.quadraticCurveTo(x - 10 * sc, y - 2, x, y + 1); } ctx.stroke();
    }
  }
  // the container ship of part 2: as high as the bridge's railing, it slides right behind the road
  const ship = () => {
    poly('#1f3f9a', 3, [[-380, 0], [390, 0], [430, -70], [-400, -70]]); ctx.save(); poly('#1f3f9a', 0, [[-380, 0], [390, 0], [430, -70], [-400, -70]]); ctx.clip(); ctx.fillStyle = '#e8222e'; ctx.fillRect(-420, -20, 860, 24); ctx.fillStyle = '#ffffff'; ctx.fillRect(-420, -62, 860, 7); K.dotFade(-400, 430, -46, 0, 'rgba(10,16,64,0.5)', 9, 0.66); ctx.restore(); K.word('Big Wanda', 250, -40, 30, '#ffffff', { lw: 5 });
    const cc = ['#2fc45a', '#ffb02e', '#e8222e', '#ff5ab4', '#19a89a', '#2e7bff']; for (let r = 0; r < 4; r++) for (let c = 0; c < 9 - (r > 2 ? 4 : r); c++) { const x = -250 + c * 66 + r * 20, y = -70 - (r + 1) * 32; K.inkRect(x, y, 64, 31, cc[(c * 5 + r * 2) % 6], 2); ctx.fillStyle = 'rgba(20,18,28,0.25)'; for (let q = 6; q < 62; q += 9) ctx.fillRect(x + q, y + 4, 3, 23); }
    K.inkRect(-370, -190, 86, 120, '#ffffff', 2.6); K.inkRect(-384, -206, 114, 18, '#ffb02e', 2.4); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) K.inkRect(-362 + c * 19, -178 + r * 32, 13, 16, '#2e7bff', 1); K.inkRect(-352, -250, 34, 44, '#e8222e', 2.4); ctx.fillStyle = '#ffffff'; ctx.fillRect(-351, -238, 32, 9);
  };
  // a curling comic wave, foam fingers and all (the storm)
  const curl = () => {
    ctx.beginPath(); ctx.moveTo(-150, 90); ctx.bezierCurveTo(-90, 80, -70, -20, -10, -52); ctx.bezierCurveTo(40, -78, 96, -50, 92, -8); ctx.bezierCurveTo(74, -34, 40, -30, 34, 0); ctx.bezierCurveTo(28, 44, 80, 80, 150, 90); ctx.closePath(); K.inkFill('#2f63d8', 3); ctx.save(); ctx.clip(); K.dotFade(-150, 150, 0, 90, '#12246e', 9, 0.74); ctx.strokeStyle = '#8ac0ff'; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-120 + k * 24, 92); ctx.bezierCurveTo(-70 + k * 20, 60, -56 + k * 16, 0, -4 + k * 10, -34 + k * 8); ctx.stroke(); } ctx.restore();
    ctx.beginPath(); for (const [x, y, r] of [[-22, -50, 14], [0, -62, 16], [26, -68, 17], [52, -62, 16], [74, -48, 14], [88, -28, 12], [92, -8, 9], [70, -30, 8]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } K.inkFill('#ffffff', 2.4); for (const [x, y, r] of [[104, 12, 5], [84, 14, 4], [112, -14, 4], [60, -84, 4], [20, -92, 5]]) ball(x, y, r, '#ffffff', 1.4);
  };
  const fireboat = () => { poly('#e8222e', 2.8, [[-76, -26], [84, -26], [62, 6], [-62, 6]]); ctx.fillStyle = '#ffffff'; ctx.fillRect(-68, -17, 142, 6); K.inkRect(-40, -54, 58, 28, '#ffffff', 2.2); for (let k = 0; k < 3; k++) K.inkRect(-34 + k * 17, -48, 12, 12, '#2e7bff', 1); K.inkRect(-24, -70, 26, 16, '#e8222e', 2); K.inkRect(40, -46, 8, 20, '#8fa6d8', 1.6); K.inkRect(-60, -46, 8, 20, '#8fa6d8', 1.6); K.word('Fire', 46, -14, 13, '#ffe14a', { lw: 3 }); };
  function jet(x, y, dir, t, k) { ctx.lineCap = 'round'; for (const [col, w] of [[INK, 13], ['#7ad0ff', 9], ['#ffffff', 3.5]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dir * 60, y - 190 - Math.sin(t * 2 + k) * 10, x + dir * 150, y - 90); ctx.stroke(); } ctx.lineCap = 'butt'; for (let q = 0; q < 9; q++) { const u = (t * 0.9 + q / 9) % 1; ball(x + dir * (140 + u * 40 + h(q + k) * 20), y - 96 + u * u * 90, 5 - u * 2, '#bfeaff', 1.1); } }

  B.back = (st, k, cx, t) => {
    const V = Lens.view(), P = CITY[k];
    K.still('bsky' + k, SKY[k]);
    K.tiles('bcl' + k, cx * 0.03 + t * (k === 2 ? 16 : 6), 10, 240, 900, 2, m => clouds(k, m), 1.2);
    if (k === 2) { const ph = (t * 0.45) % 1, q = Math.floor(t * 0.45); if (ph < 0.14) { const x = 160 + h(q + 7) * 620; poly('#fff36a', 3.5, [[x, 70], [x - 34, 170], [x - 8, 170], [x - 46, 290], [x + 26, 154], [x + 2, 154], [x + 30, 70]]); if (ph < 0.03) { ctx.fillStyle = 'rgba(255,255,240,0.16)'; ctx.fillRect(-60, 0, W + 120, H); } } } else K.skyLife(cx + 40 * k, t + k * 9, { mode: k === 0 ? 'dusk' : 'dusk' });
    K.tiles('bfar' + k, cx * 0.05, 60, SEA + 4, 900, 2, (m, x0) => K.cityLayer(x0, 0, 1, SEA - 6, 90, 190, P.far, k === 2 ? '#ffe14a' : '#ffffff', 1, 90, 1, false, { loop: 20 }), 1.2);
    K.tiles('bmid' + k, cx * 0.1, 60, SEA + 4, 960, 2, (m, x0) => K.cityLayer(x0, 0, 1, SEA, 60, 160, P.mid, P.win, 2, 120, 1.5, false, { loop: 16 }), 1.2);
    K.tiles('bnear' + k, cx * 0.16, 110, SEA + 4, 900, 2, (m, x0) => { K.cityLayer(x0, 0, 1, SEA + 26, 60, 122, P.near, P.win, 3, 150, 2, true, { loop: 12 }); K.inkRect(-4, SEA - 10, 908, 16, k === 2 ? '#26338e' : '#c8b090', 1.6); }, 1.2);
    water(k, cx, t);
    if (k === 1) { const x = mod(1500 - cx * 0.42 - t * 24, 2700) - 700; if (x > V.x - 480 && x < V.x + V.w + 480) pic('ship', x, SEA + 88 + Math.sin(t) * 2, [-420, -262, 440, 8], ship, 1.3); }
    if (k === 2) for (let i = 0; i < 5; i++) { const x = mod(i * 300 - cx * 0.45 - t * 46, 1500) - 200; if (x > V.x - 180 && x < V.x + V.w + 180) pic('curl', x, SEA + 66 + Math.sin(t * 1.7 + i * 2) * 20, [-156, -100, 156, 94], curl, 1.3); }
    if (k === 3) for (let i = 0; i < 2; i++) { const x = mod(i * 760 + 420 - cx * 0.3, 1520) - 260; if (x < V.x - 260 || x > V.x + V.w + 260) continue; const y = SEA + 40 + Math.sin(t * 1.8 + i) * 3; jet(x - 56, y - 46, -1, t, i); jet(x + 44, y - 46, 1, t, i + 3); pic('fire', x, y, [-84, -76, 90, 12], fireboat, 1.3); }
    for (let g = 0; g < 5; g++) { const x = mod(g * 260 - t * 40 - cx * 0.12, 1300) - 100; if (k !== 2) A.gull(x, 120 + (g % 3) * 40 + Math.sin(t * 2 + g) * 8, t * 9 + g, 0.8); }
  };

  /* ---------- the bridge: towers, cables, road ---------- */
  const RED = '#e8322a', DKR = '#a81420', LTR = '#ff8a72', SPAN = 900;
  const towerPic = () => {
    for (const x of [-58, 32]) { K.inkRect(x, -30, 26, 640, RED, 2.6); ctx.fillStyle = LTR; ctx.fillRect(x + 1, -30, 6, 640); ctx.fillStyle = DKR; ctx.fillRect(x + 19, -30, 7, 640); ctx.fillStyle = INK; for (let y = 6; y < 600; y += 17) { circle(x + 13, y, 1.8); ctx.fill(); } }
    for (const y of [26, 128, 230]) { ctx.lineCap = 'round'; for (const [col, w] of [[INK, 14], [RED, 9], [LTR, 2.5]]) { line(col, w, [[-30, y + 24], [30, y + 88]]); line(col, w, [[30, y + 24], [-30, y + 88]]); } ctx.lineCap = 'butt'; K.inkRect(-68, y, 136, 22, RED, 2.4); ctx.fillStyle = LTR; ctx.fillRect(-66, y + 1, 132, 4); K.dotFade(-66, 66, y + 8, y + 22, DKR, 6, 0.66); for (let x = -56; x <= 56; x += 16) { ctx.fillStyle = INK; circle(x, y + 12, 1.8); ctx.fill(); } }
    K.inkRect(-20, 334, 40, 26, '#ffe14a', 2); K.word('P + B', 0, 348, 15, '#e8222e', { lw: 0 });
  };
  // tilt: 0 standing .. 1 gone (the last bridge falls behind them)
  B.towers = (st, cx, t) => {
    const V = Lens.view(), i0 = Math.floor((cx + V.x - 200 - 300) / SPAN), i1 = Math.ceil((cx + V.x + V.w + 100 - 300) / SPAN), F = st.front, mid = GY - 74, far = st.edge || 1e9; // (st.edge: the bridge ends here)
    for (let i = i0; i <= i1; i++) {
      const tx = i * SPAN + 300; if (tx > far) continue;
      if (F < tx + 200) { // the cables between this tower and the next, and their hangers (some snapped)
        const cy = u => (1 - u) * (1 - u) * -14 + 2 * u * (1 - u) * (mid * 2 + 14) * 0.98 + u * u * -14, end = Math.min(1, (far - tx) / SPAN);
        for (let q = 1; q < 15 * end; q++) { const u = q / 15, x = tx + u * SPAN, y = cy(u), sn = h(i * 31 + q) < 0.24; if (x < cx + V.x - 30 || x > cx + V.x + V.w + 30) continue; line(INK, 5, [[x, y], [x + (sn ? Math.sin(t * 2 + q) * 9 : 0), sn ? y + (GY - y) * 0.5 : GY - 6]]); line(LTR, 2, [[x, y], [x + (sn ? Math.sin(t * 2 + q) * 9 : 0), sn ? y + (GY - y) * 0.5 : GY - 6]]); }
        ctx.save(); if (end < 1) { ctx.beginPath(); ctx.rect(tx - 50, -60, far - tx + 50, H + 60); ctx.clip(); } for (const [col, w, d] of [[INK, 17, 0], [RED, 12, 0], [LTR, 3, -3]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx, -14 + d); ctx.quadraticCurveTo(tx + SPAN / 2, mid * 2 + 14 + d, tx + SPAN, -14 + d); ctx.stroke(); } ctx.restore();
      }
      if (tx < cx + V.x - 260 || tx > cx + V.x + V.w + 90) continue;
      const fall = clamp((F - tx) / 260, 0, 1.6); ctx.save(); ctx.translate(tx, 0); if (fall > 0) { ctx.translate(-fall * 40, fall * fall * 190); ctx.translate(0, 480); ctx.rotate(-fall * 0.5); ctx.translate(0, -480); }
      pic('tower', 0, 0, [-74, -32, 74, 612], towerPic, 1.35); ball(0, -4, 6, Math.sin(t * 3 + i) > 0 ? '#ff5a4a' : '#7a1a1a', 1.2); ctx.restore();
    }
  };
  const ROAD = [['#7a86b8', '#5a6498'], ['#7a5a9a', '#543a78'], ['#3a4a9a', '#263278'], ['#7a7ac0', '#5a5a9a']];
  function slab(w, k, a, b) { // the middle of the road's top edge is 0, 0; a, b: a broken end on the left / right
    const x = -w / 2, [r1, r2] = ROAD[k], lit = k === 1 || k === 2;
    // the railing at the back, with lamps and flags
    for (let q = 14; q < w - 8; q += 26) K.inkRect(x + q, -44, 5, 36, '#ffffff', 1.5); for (const y of [-46, -28]) { K.inkRect(x, y, w, 6, '#ffffff', 1.5); ctx.fillStyle = lit ? '#b8c4f0' : '#cfe0f4'; ctx.fillRect(x, y + 3.6, w, 2.4); }
    for (let q = 110; q < w - 60; q += 300) { K.inkRect(x + q - 4, -150, 8, 142, '#19a89a', 1.8); ctx.fillStyle = '#7af0e0'; ctx.fillRect(x + q - 3, -150, 2.5, 140); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + q, -146); ctx.quadraticCurveTo(x + q + 4, -166, x + q + 30, -164); ctx.stroke(); ctx.strokeStyle = '#19a89a'; ctx.lineWidth = 5; ctx.stroke(); if (lit) { ctx.fillStyle = 'rgba(255,240,150,0.3)'; ctx.beginPath(); ctx.moveTo(x + q + 24, -158); ctx.lineTo(x + q - 34, -8); ctx.lineTo(x + q + 104, -8); ctx.lineTo(x + q + 42, -158); ctx.fill(); } K.inkRect(x + q + 20, -168, 26, 10, lit ? '#fff3a0' : '#ffffff', 1.8); poly(['#ff5ab4', '#ffe14a', '#2e7bff'][Math.floor(q / 300) % 3], 1.8, [[x + q + 5, -130], [x + q + 36, -126], [x + q + 28, -112], [x + q + 36, -96], [x + q + 5, -92]]); K.star(x + q + 17, -111, 8, 3.6, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    // the road seen a little from above: back lane, dashes, the lane they run on, the kerb
    K.inkRect(x, -10, w, 22, r1, 2); ctx.fillStyle = r2; ctx.fillRect(x, 3, w, 7); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, -9, w, 2); ctx.fillStyle = '#ffe14a'; for (let q = 14; q < w - 24; q += 58) ctx.fillRect(x + q, -4, 28, 3);
    K.inkRect(x, 9, w, 8, '#fff3a8', 1.6); ctx.fillStyle = '#e8322a'; for (let q = 0; q < w; q += 44) ctx.fillRect(x + q, 10, Math.min(22, w - q), 6);
    // steel under it: a riveted beam, the lattice, the lower chord, a pipe
    K.inkRect(x, 17, w, 14, '#18a892', 2); ctx.fillStyle = '#7af0dc'; ctx.fillRect(x, 18.5, w, 3); ctx.fillStyle = INK; for (let q = 9; q < w; q += 18) { circle(x + q, 25, 1.7); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.rect(x - 1, 30, w + 2, 50); ctx.clip(); ctx.fillStyle = 'rgba(11,60,70,0.55)'; ctx.fillRect(x, 30, w, 40); ctx.lineCap = 'round'; for (const [col, lw] of [[INK, 11], ['#18a892', 6.5], ['#7af0dc', 2]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let q = 0; q < w; q += 52) { ctx.moveTo(x + q, 32); ctx.lineTo(x + q + 26, 68); ctx.lineTo(x + q + 52, 32); } ctx.stroke(); } ctx.lineCap = 'butt'; ctx.restore();
    K.inkRect(x, 66, w, 11, '#18a892', 2); ctx.fillStyle = '#7af0dc'; ctx.fillRect(x, 67.5, w, 2.6);
    for (const [ex, d, on] of [[x, -1, a], [x + w, 1, b]]) if (on) { // the broken end: lumps of road, bent bars, a danger board
      ctx.lineCap = 'round'; for (let q = 0; q < 6; q++) { const y = -2 + q * 13, l = 10 + h(q * 3 + w) * 20, up = (h(q + w) - 0.5) * 16; line(INK, 7, [[ex, y], [ex + d * l, y + up]]); line('#ff9a4a', 3.4, [[ex, y], [ex + d * l, y + up]]); } ctx.lineCap = 'butt';
      poly(r1, 2, [[ex, -10], [ex + d * 12, -7], [ex + d * 6, 0], [ex + d * 14, 6], [ex + d * 3, 12], [ex + d * 9, 20], [ex, 26]]);
      K.inkRect(ex - d * 34 - 21, -66, 42, 24, '#ffe14a', 2); ctx.save(); ctx.beginPath(); ctx.rect(ex - d * 34 - 20, -65, 40, 22); ctx.clip(); for (let q = -3; q < 5; q++) poly(INK, 0, [[ex - d * 34 - 20 + q * 14, -43], [ex - d * 34 - 13 + q * 14, -43], [ex - d * 34 + 1 + q * 14, -65], [ex - d * 34 - 6 + q * 14, -65]]); ctx.restore(); ball(ex - d * 34, -73, 6.5, '#ff5a2a', 1.8);
    }
  }
  B.slab = (st, s, k, dy, rot, t, a, b) => {
    const w = s.x1 - s.x0; ctx.save(); ctx.translate((s.x0 + s.x1) / 2, GY + dy); ctx.rotate(rot);
    const u = s.crack ? clamp(s.t / 2.2, 0, 1) : 0; if (u > 0) ctx.translate(Math.sin(t * 50) * u * 2.4, u * u * 5);
    pic('slab' + k + '|' + w + (a ? 'a' : '') + (b ? 'b' : ''), 0, 0, [-w / 2 - 36, -176, w / 2 + 36, 82], () => slab(w, k, a, b), 1.32);
    if (s.crack) { const n = 3 + Math.floor(u * 4); ctx.lineJoin = 'miter'; for (let q = 0; q < n; q++) { const x = -w / 2 + (q + 0.5) * w / n + 6; const z = [[x, -10], [x + 10, 0], [x - 5, 12], [x + 8, 26], [x - 3, 44]]; line(INK, 5, z); line(u > 0.5 ? '#ff5a2a' : '#ffe14a', 1.6, z); } ctx.fillStyle = Math.sin(t * 10) > 0 ? '#ff3a2a' : '#ffb02e'; ctx.fillRect(-w / 2, 9, w, 5); }
    ctx.restore();
  };
  // a lump of the falling bridge
  B.lump = (x, y, r, q) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); if (q < 0.5) { K.inkRect(-26, -9, 52, 14, ROAD[3][0], 2); K.inkRect(-26, 5, 52, 8, '#fff3a8', 1.6); } else if (q < 0.75) { line(INK, 12, [[-30, -8], [30, 10]]); line('#18a892', 7, [[-30, -8], [30, 10]]); } else poly('#7a7ac0', 2, [[-16, -10], [10, -14], [18, 4], [-4, 13]]); ctx.restore(); };

  /* ---------- the traffic jam: cars left on the back lane ---------- */
  const CAR = [['#ffd02a', 'taxi'], ['#ff5a4a', 'sedan'], ['#2e8bff', 'pickup'], ['#ffffff', 'pizza'], ['#ff7ac0', 'mini'], ['#2fc45a', 'sedan'], ['#ff9a2a', 'mini'], ['#8a7af0', 'pickup']];
  function carPic(col, kind) {
    ctx.fillStyle = 'rgba(20,18,28,0.4)'; ctx.beginPath(); ctx.ellipse(0, 0, 58, 5, 0, 0, TAU); ctx.fill();
    const glass = '#bff0ff', body = p => { ctx.beginPath(); p(); ctx.closePath(); K.inkFill(col, 2.2); };
    if (kind === 'pizza') { body(() => rr(-56, -52, 112, 44, 7)); ctx.fillStyle = '#e8222e'; ctx.fillRect(-55, -22, 110, 8); poly('#ffb02e', 1.8, [[-44, -44], [-14, -44], [-29, -22]]); for (const [a, b] of [[-34, -39], [-25, -39], [-29, -31]]) ball(a, b, 2.6, '#e8222e', 0.6); K.word('Pizza', 4, -34, 14, '#e8222e', { lw: 0 }); ctx.beginPath(); rr(28, -46, 24, 18, 4); K.inkFill(glass, 1.6); }
    else if (kind === 'pickup') { body(() => { ctx.moveTo(-58, -26); ctx.lineTo(-2, -26); ctx.lineTo(4, -46); ctx.lineTo(30, -46); ctx.lineTo(40, -28); ctx.lineTo(58, -24); ctx.lineTo(58, -8); ctx.lineTo(-58, -8); }); ctx.beginPath(); ctx.moveTo(8, -28); ctx.lineTo(11, -41); ctx.lineTo(27, -41); ctx.lineTo(34, -28); ctx.closePath(); K.inkFill(glass, 1.6); for (const [a, c, r] of [[-44, '#ff9a2a', 9], [-28, '#2fc45a', 10], [-13, '#ff5ab4', 8]]) ball(a, -32, r, c, 1.6); }
    else { const m = kind === 'mini' ? 0.82 : 1; body(() => { ctx.moveTo(-56 * m, -26); ctx.quadraticCurveTo(-40 * m, -29, -32 * m, -30); ctx.lineTo(-20 * m, -48); ctx.lineTo(18 * m, -48); ctx.lineTo(34 * m, -30); ctx.quadraticCurveTo(54 * m, -28, 57 * m, -20); ctx.lineTo(57 * m, -8); ctx.lineTo(-57 * m, -8); }); for (const q of [[[-26, -30], [-16, -43], [-2, -43], [-2, -30]], [[4, -30], [4, -43], [15, -43], [27, -30]]]) { ctx.beginPath(); q.forEach(([a, b], i) => (i ? ctx.lineTo(a * m, b) : ctx.moveTo(a * m, b))); ctx.closePath(); K.inkFill(glass, 1.5); } if (kind === 'taxi') { K.inkRect(-14, -58, 28, 11, '#ffffff', 1.6); K.word('Taxi', 0, -52, 9, INK, { lw: 0 }); for (let q = -50; q < 50; q += 14) { ctx.fillStyle = INK; ctx.fillRect(q, -22, 7, 5); } } }
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-46, -18, 70, 2.6); K.dotFade(-54, 54, -20, -8, 'rgba(20,18,28,0.35)', 5, 0.6); ball(52, -18, 4, '#fff6c0', 1); K.inkRect(-58, -20, 5, 7, '#ff3a3a', 1); for (const x of [-33, 33]) { ball(x, -7, 10, '#26263a', 1.8); ball(x, -7, 4, '#ffffff', 0.8); }
  }
  B.cars = (st, cx, t) => {
    const V = Lens.view(), k = st.k;
    for (const s of st.c.segs) {
      if (s.gone || s.crack || s.x1 < cx + V.x - 80 || s.x0 > cx + V.x + V.w + 80) continue;
      for (let x = s.x0 + 90, i = 0; x < s.x1 - 80; x += 150 + h(x) * 90, i++) {
        if (h(x + k * 9) < 0.34 || x < st.front + 40 || x > (st.c.endX - 30)) continue; const q = Math.floor(h(x + 3 + k) * CAR.length), [col, kind] = CAR[q], hop = Math.max(0, Math.sin(t * 5 + x)) * 1.5;
        if (kind !== 'pizza' && h(x + 5) < 0.6) A.critter(x, 'scared', x + (kind === 'pickup' ? 18 : -8), GY - 42 - hop, 0.62);
        pic('car' + q, x, GY - 5, [-64, -66, 64, 8], () => carPic(col, kind), 1.35);
      }
    }
  };

  /* ---------- the four buses: 0, 0 = the road under the middle ---------- */
  B.BUS = [{ w: 172, h: 78 }, { w: 176, h: 80 }, { w: 168, h: 116 }, { w: 178, h: 80 }];
  const WIN = [[[-62, -50], [-32, -50], [-2, -50], [28, -50]], [[-62, -50], [-24, -50], [14, -50]], [[-60, -90], [-30, -90], [0, -90], [30, -90], [-60, -46], [-30, -46], [0, -46]], [[-64, -50], [-34, -50], [-4, -50], [26, -50]]];
  function busBody(k) {
    const { w, h: q } = B.BUS[k], x = -w / 2, top = -q, shell = () => { ctx.beginPath(); rr(x, top, w, q - 11, 13); };
    const [col, dk, stripe] = [['#ffd02a', '#ff9a1e', '#e8222e'], ['#3fcf6a', '#17914a', '#fff3a8'], ['#ff4438', '#b8141e', '#ffffff'], ['#3a8bff', '#1c4fc0', '#ffffff']][k];
    ctx.save(); ctx.translate(4, 4); shell(); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); shell(); K.inkFill(col, 2.8);
    ctx.save(); shell(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x, top + 2, w, 5); K.dotFade(x, x + w, -34, -10, dk, 7, 0.68); ctx.fillStyle = INK; ctx.fillRect(x, -34, w, 17); ctx.fillStyle = stripe; ctx.fillRect(x, -32.5, w, 14);
    if (k === 1) { ctx.fillStyle = '#17914a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(x + 12 + i * 20, top + 14 + (i % 2) * 44, 9, 5, i, 0, TAU); ctx.fill(); } }
    if (k === 2) { ctx.fillStyle = INK; ctx.fillRect(x, -70, w, 5); ctx.fillStyle = '#ffe14a'; ctx.fillRect(x, -69, w, 3); }
    if (k === 3) { for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#ffe14a'; ctx.fillRect(x + i * 15, top, 15, 9); } ctx.fillStyle = INK; ctx.fillRect(x, top + 9, w, 1.8); } ctx.restore();
    for (const [wx, wy] of WIN[k]) { ctx.beginPath(); rr(wx - 13, wy - 16, 27, 28, 5); K.inkFill('#d8f6ff', 1.8); }
    // the driver's window, door, lamps, bumper
    ctx.beginPath(); rr(w / 2 - 32, (k === 2 ? -62 : top + 12), 26, 30, 6); K.inkFill('#8fe0ff', 1.8); ctx.fillStyle = 'rgba(255,255,255,0.8)'; poly('rgba(255,255,255,0.8)', 0, [[w / 2 - 14, (k === 2 ? -60 : top + 14)], [w / 2 - 9, (k === 2 ? -60 : top + 14)], [w / 2 - 22, (k === 2 ? -34 : top + 40)], [w / 2 - 27, (k === 2 ? -34 : top + 40)]]);
    K.inkRect(x - 3, -18, 8, 9, '#ff3a3a', 1.4); ball(w / 2 - 5, -20, 5, '#fff6c0', 1.6); K.inkRect(w / 2 - 14, -12, 18, 6, '#c8d6f0', 1.6);
    const nm = ['City bus', 'Zoo bus', 'Sky tours', 'Brass band'][k]; K.word(nm, -8, -25, 14, ['#ffffff', '#17704a', '#b8141e', '#1c4fc0'][k], { lw: k ? 0 : 3, rot: 0, shadow: 0 });
    for (const wx of [x + 34, w / 2 - 36]) { ctx.beginPath(); ctx.arc(wx, -11, 17, Math.PI, 0); K.inkFill(dk, 1.6); }
  }
  const giraffe = t => { ctx.save(); ctx.rotate(Math.sin(t * 2.4) * 0.12); pic('giraffe', 0, 0, [-14, -92, 34, 14], () => { ctx.beginPath(); rr(-9, -64, 18, 78, 7); K.inkFill('#ffd06a', 2.2); ctx.fillStyle = '#c8702a'; for (const [a, b, r] of [[-3, -46, 5], [4, -30, 5], [-3, -14, 5.5], [4, 0, 5]]) { circle(a, b, r); ctx.fill(); } for (const q of [-4, 5]) { line(INK, 5, [[q, -72], [q, -84]]); line('#ffd06a', 2.4, [[q, -72], [q, -84]]); ball(q, -86, 3, '#8a4a1a', 1.2); } poly('#ffd06a', 2, [[-8, -72], [-14, -80], [-4, -78]]); ctx.beginPath(); ctx.ellipse(8, -67, 18, 11, 0.12, 0, TAU); K.inkFill('#ffd06a', 2.2); ctx.beginPath(); ctx.ellipse(21, -64, 8, 7, 0.1, 0, TAU); K.inkFill('#fff0c8', 1.6); ctx.fillStyle = INK; circle(23, -67, 1.4); ctx.fill(); ball(6, -71, 4.4, '#ffffff', 1); ctx.fillStyle = INK; circle(7.4, -71, 2); ctx.fill(); }, 1.6); ctx.restore(); };
  const tuba = () => { ctx.lineCap = 'round'; for (const [c, w] of [[INK, 12], ['#ffc83a', 7.5]]) line(c, w, [[0, 6], [0, -22]]); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-6, -18); ctx.quadraticCurveTo(-8, -36, -25, -44); ctx.lineTo(25, -44); ctx.quadraticCurveTo(8, -36, 6, -18); ctx.closePath(); K.inkFill('#ffc83a', 2); ctx.beginPath(); ctx.ellipse(0, -44, 25, 6, 0, 0, TAU); K.inkFill('#ffe9a0', 2); ctx.beginPath(); ctx.ellipse(0, -44, 14, 3, 0, 0, TAU); ctx.fillStyle = '#b87a14'; ctx.fill(); };
  // o: held, mood, drop (0..1 squash), t
  B.bus = (k, x, y, o) => {
    const t = o.t, q = B.BUS[k], s = o.drop || 0, held = o.held;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); else if (held) ctx.rotate(Math.sin(t * 3) * 0.03); ctx.scale(1 + s * 0.07, 1 - s * 0.11);
    if (!held && !o.fly) { ctx.fillStyle = 'rgba(20,18,28,0.45)'; ctx.beginPath(); ctx.ellipse(0, 1, q.w * 0.54, 7, 0, 0, TAU); ctx.fill(); }
    if (k === 1) { ctx.save(); ctx.translate(-38, -q.h + 6); giraffe(t); ctx.restore(); }
    if (k === 3) { ctx.save(); ctx.translate(-46, -q.h + 4); ctx.rotate(-0.16 + Math.sin(t * 7) * 0.05); ctx.scale(1, 1 + Math.sin(t * 14) * 0.05); pic('tuba', 0, 0, [-30, -56, 30, 14], tuba, 1.6); ctx.restore(); ctx.save(); ctx.translate(30, -q.h); K.inkRect(-20, -20, 40, 20, '#ffffff', 2); ctx.fillStyle = '#e8222e'; for (let i = 0; i < 4; i++) poly('#e8222e', 0, [[-20 + i * 10, -20], [-15 + i * 10, 0], [-10 + i * 10, -20]]); K.inkRect(-22, -23, 44, 5, '#ffc83a', 1.6); ctx.restore(); }
    pic('bus' + k, 0, 0, [-q.w / 2 - 8, -q.h - 6, q.w / 2 + 12, 4], () => busBody(k), 1.45);
    WIN[k].forEach(([wx, wy], i) => { const bob = Math.sin(t * 9 + i * 2) * (o.mood === 'calm' ? 0.4 : 1.8); ctx.save(); ctx.beginPath(); rr(wx - 12, wy - 15, 25, 26, 4); ctx.clip(); if (k === 1) beast(i, wx, wy, t); else A.critter(i * 5 + k * 17 + 2, o.mood, wx + 0.5, wy + 13 + bob, 0.68); ctx.restore(); });
    if (k === 1) { ctx.lineCap = 'round'; const a = Math.sin(t * 5) * 8; for (const [c, w] of [[INK, 12], ['#8fa6d8', 7.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-22, -46); ctx.quadraticCurveTo(-20, -24, -4, -22 + a * 0.4); ctx.quadraticCurveTo(6, -20 + a, 4, -32 + a); ctx.stroke(); } ctx.lineCap = 'butt'; }
    A.critter(41 + k, o.mood === 'calm' ? 'calm' : 'scared', q.w / 2 - 19, (k === 2 ? -34 : -q.h + 40), 0.6);
    for (const wx of [-q.w / 2 + 34, q.w / 2 - 36]) { const wy = held || o.fly ? -7 + Math.sin(t * 6 + wx) * 1.5 : -10; ball(wx, wy, 12.5, '#26263a', 2); ball(wx, wy, 6, '#ffffff', 1.2); ctx.save(); ctx.translate(wx, wy); ctx.rotate(o.fly ? t * 12 : x * 0.02); ctx.fillStyle = INK; ctx.fillRect(-5, -1, 10, 2); ctx.fillRect(-1, -5, 2, 10); ctx.restore(); }
    if (k === 3) for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1; ctx.globalAlpha = 1 - u * u; ctx.save(); ctx.translate(-50 + Math.sin(u * 5 + i * 2) * 14 - u * 26, -q.h - 52 - u * 60); ctx.rotate(Math.sin(t * 4 + i) * 0.3); line(INK, 5, [[5, 4], [5, -14], [15, -10]]); line(['#ffe14a', '#ff7ac0', '#7af0ff'][i], 2, [[5, 4], [5, -14], [15, -10]]); ctx.beginPath(); ctx.ellipse(1, 5, 6, 4.4, -0.3, 0, TAU); K.inkFill(['#ffe14a', '#ff7ac0', '#7af0ff'][i], 1.4); ctx.restore(); ctx.globalAlpha = 1; }
    ctx.restore();
  };
  function beast(i, x, y, t) { // the zoo bus: a lion, an elephant, a penguin
    const j = Math.sin(t * 8 + i * 2) * 1.5; if (i === 0) { ctx.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * TAU; ctx.moveTo(x + Math.cos(a) * 9 + 5, y + Math.sin(a) * 9 + j); ctx.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9 + j, 5, 0, TAU); } K.inkFill('#d8641e', 1.2); ball(x, y + j, 8.5, '#ffc83a', 1.2); } else if (i === 1) { for (const q of [-1, 1]) ball(x + q * 9, y - 1 + j, 8, '#8fa6d8', 1.3); ball(x, y + j, 9.5, '#a8bcf0', 1.3); } else { ball(x, y + 5 + j, 12, '#26263a', 1.2); ctx.beginPath(); ctx.ellipse(x, y + 8 + j, 7.5, 11, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    for (const q of [-1, 1]) { ball(x + q * 3.8, y - 2 + j, 3, '#ffffff', 0.8); ctx.fillStyle = INK; circle(x + q * 3.8 + 0.8, y - 2 + j, 1.4); ctx.fill(); } if (i === 2) poly('#ff9a2a', 1, [[x - 3, y + 2 + j], [x + 3, y + 2 + j], [x, y + 7 + j]]); else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y + 4 + j, 2.6, 2.2, 0, 0, TAU); ctx.fill(); }
  }

  /* ---------- live wires ---------- */
  B.bolt = (x0, y0, x1, y1, seed, t, w = 3.4) => { const p = [[x0, y0]], n = 6; for (let k = 1; k < n; k++) { const u = k / n; p.push([K.lerp(x0, x1, u) + (h(seed + k + Math.floor(t * 20)) - 0.5) * 24, K.lerp(y0, y1, u)]); } p.push([x1, y1]); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(INK, w + 5, p); line('#fff36a', w, p); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; };
  // w.ph: idle | warn | hit | held; hx, hy = the rubber hand that holds it aside
  B.wire = (w, x, t, u, hx, hy) => {
    const hit = w.ph === 'hit', warn = w.ph === 'warn', held = w.ph === 'held', ex = held ? hx : x + (hit ? 0 : Math.sin(t * 2.6 + x) * 22), ey = held ? hy : hit ? GY - 8 : K.lerp(GY - 150, GY - 124, u) + Math.sin(t * 4 + x) * 8;
    // the broken mast it hangs from
    K.inkRect(x + 58, GY - 300, 12, 292, '#4a5fc8', 2); ctx.fillStyle = '#8fa6ff'; ctx.fillRect(x + 59, GY - 300, 3.5, 290); K.inkRect(x - 8, GY - 290, 84, 9, '#4a5fc8', 2); for (const q of [4, 26]) { ball(x + q, GY - 276, 5, '#ffb02e', 1.4); ball(x + q, GY - 267, 4, '#ffb02e', 1.4); }
    ctx.lineCap = 'round'; for (const [c, lw] of [[INK, 10], ['#ff8a2a', 5.5], ['#ffe0b0', 1.6]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x + 4, GY - 264); ctx.bezierCurveTo(x + 50 * Math.sin(t * 2 + x), GY - 214, ex + (held ? 46 : 30), ey - 60, ex, ey); ctx.stroke(); } ctx.lineCap = 'butt';
    if (warn || hit) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, GY + 2, 38, 9, 0, 0, TAU); ctx.fillStyle = 'rgba(255,58,58,0.45)'; ctx.fill(); ctx.clip(); K.dotScreen(x - 40, GY - 8, x + 40, GY + 12, '#e8222e', 6, 1.4 + 1.6 * u); ctx.restore(); }
    const n = held ? 3 : hit ? 5 : warn ? 4 : 2; for (let k = 0; k < n; k++) { const a = t * 30 + k * TAU / n, r = held ? 20 : hit ? 40 : 18 + u * 16; if (!hit && !warn && !held && (t * 3 + k) % 1 > 0.4) continue; B.bolt(ex, ey, ex + Math.cos(a) * r, ey + Math.sin(a) * r, k * 7 + x, t, 2.4); }
    K.star(ex, ey, 9 + u * 7 + Math.sin(t * 24) * 2, 4, t * 9); K.inkFill('#ffffff', 1.8);
    if (hit) { B.bolt(x - 6, ey - 100, x - 12, GY - 2, x, t, 6); B.bolt(x + 12, ey - 90, x + 20, GY - 2, x + 3, t, 5); }
  };

  /* ---------- the stretchy hero as a bridge: pts = [x, y] from the feet to the hands, id, gold, strain ---------- */
  B.rubber = (id, pts, t, o = {}) => {
    const n = pts.length - 1, [fx, fy] = pts[0], [hx, hy] = pts[n], d = Math.sign(hx - fx) || 1, col = o.gold ? '#ffc83a' : PCOL[id], w = o.w || 24;
    const path = off => { ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y + off) : ctx.moveTo(x, y + off))); };
    const M = pts[n >> 1]; if (o.cape !== false) { ctx.beginPath(); ctx.moveTo(M[0] - 14, M[1] - 8); ctx.quadraticCurveTo(M[0] - 24, M[1] - 40 + Math.sin(t * 9) * 7, M[0] - 60, M[1] - 38 + Math.sin(t * 9) * 10); ctx.quadraticCurveTo(M[0] - 40, M[1] - 18, M[0] + 14, M[1] - 8); ctx.closePath(); K.inkFill(id === 0 ? '#e8222e' : '#ffd23a', 1.8); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(0); ctx.strokeStyle = INK; ctx.lineWidth = w + 7; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); path(-w * 0.3); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3.4; ctx.stroke(); path(w * 0.28); ctx.strokeStyle = 'rgba(20,18,28,0.25)'; ctx.lineWidth = 5; ctx.stroke();
    // the stripes of the suit, pulled wide by the stretch
    for (let k = 2; k < n - 2; k += 2) { const [x, y] = pts[k]; line('#ffe14a', 5, [[x, y - w * 0.42], [x - d * 4, y], [x, y + w * 0.42]]); }
    if (o.strain > 0.55 && !o.gold) { ctx.globalAlpha = clamp((o.strain - 0.55) * 2.6 * (0.6 + 0.4 * Math.sin(t * 20)), 0, 1); path(0); ctx.strokeStyle = '#ff2a1e'; ctx.lineWidth = w * 0.7; ctx.stroke(); ctx.globalAlpha = 1; for (let k = 3; k < n; k += 5) { const u = (t * 1.6 + k * 0.17) % 1; ctx.beginPath(); ctx.ellipse(pts[k][0], pts[k][1] - 18 - u * 18, 3, 5, 0, 0, TAU); K.inkFill('#7ad8ff', 1); } }
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    if (o.feet !== false) for (const q of [0, 1]) { ctx.beginPath(); rr(fx - 13 - d * (4 + q * 9), fy + 3 + (o.fd || 0), 20, 13, 5); K.inkFill('#fff3a8', 1.6); }
    // the head at the far end, teeth clenched, and two hands with a good grip
    const s = 1.45, cx = hx - d * 9, cy = hy - 15; for (const q of [0, 1]) ball(hx + d * (7 + q * 5), hy + 6 + q * 5, 7, '#ffffff', 1.6);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(d * s, s); if (id === 0) { ctx.beginPath(); ctx.ellipse(-2, -15, 8, 4, -0.5, 0, TAU); K.inkFill('#4fc44a', 1.2); } circle(0, 0, 13.5); K.inkFill(col, 1.6); ctx.save(); circle(0, 0, 13.5); ctx.clip(); K.dotFade(-14, 14, 2, 14, 'rgba(20,18,28,0.35)', 5, 0.6); ctx.fillStyle = '#ffe14a'; ctx.fillRect(-14, -8, 28, 9.5); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(-13.4, -8, 26.8, 9.5);
    const big = o.strain > 0.6 ? 5 : 4.2; for (const e of [-3, 6]) { ball(e, -3.4, big, '#ffffff', 1); ctx.fillStyle = INK; circle(e + 1.4, -3.2, 1.9); ctx.fill(); }
    ctx.beginPath(); rr(-4, 4.4, 13, 5.4, 2); K.inkFill('#ffffff', 1); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.beginPath(); for (const e of [-0.8, 2.5, 5.8]) { ctx.moveTo(e, 4.4); ctx.lineTo(e, 9.8); } ctx.moveTo(-4, 7.1); ctx.lineTo(9, 7.1); ctx.stroke(); ctx.restore();
  };

  /* ---------- the safe end of a part, and the square on the far shore ---------- */
  B.gate = (st, x, word, t, joy) => {
    pic('gate' + word, x, GY, [-20, -262, 330, 14], () => {
      for (const q of [0, 262]) { K.inkRect(q, -210, 40, 216, '#2e7bff', 2.8); ctx.fillStyle = '#8fc0ff'; ctx.fillRect(q + 1, -210, 8, 214); K.dotFadeX(-210, 4, q + 16, q + 40, '#1c3fa8', 8, 0.7); K.inkRect(q - 6, -8, 52, 14, '#fff3a8', 2); }
      K.inkRect(-14, -256, 330, 62, '#2fc45a', 3.2); K.dotFade(-12, 314, -226, -196, '#17914a', 8, 0.7); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(-6, -248, 314, 46); K.word(word, 151, -224, 44, '#ffffff', { lw: 7, shadow: 3 });
      ctx.fillStyle = '#ffe14a'; for (let q = 0; q < 11; q++) poly(['#ffe14a', '#ff5ab4', '#ffffff'][q % 3], 1.4, [[44 + q * 20, -194], [62 + q * 20, -194], [53 + q * 20, -174]]);
    }, 1.32);
    for (let i = 0; i < 6; i++) A.critter(i * 9 + 4 + st.k * 31, joy ? 'joy' : i % 2 ? 'calm' : 'scared', x + 58 + i * 36, GY - 24 - (joy ? Math.abs(Math.sin(t * 8 + i)) * 14 : 0), 1.05);
  };
  B.plaza = (x, t, joy) => { // the far shore: a square full of people
    const V = Lens.view(); pic('plaza', x, GY, [-40, -250, 860, 150], () => {
      ctx.beginPath(); ctx.moveTo(-34, 150); ctx.lineTo(-20, 40); ctx.lineTo(-36, 18); ctx.lineTo(0, -4); ctx.lineTo(860, -4); ctx.lineTo(860, 150); ctx.closePath(); K.inkFill('#c87a4a', 3); ctx.save(); ctx.clip(); K.dotFade(-40, 860, 40, 140, '#7a3a2a', 10, 0.74); ctx.strokeStyle = 'rgba(20,18,28,0.4)'; ctx.lineWidth = 2; for (let y = 30; y < 150; y += 22) for (let q = -40 + (y / 22 % 2) * 26; q < 860; q += 52) ctx.strokeRect(q, y, 52, 22); ctx.restore();
      K.inkRect(-8, -8, 880, 20, '#fff3a8', 2.4); for (let q = 0; q < 860; q += 46) { ctx.fillStyle = (q / 46) % 2 ? '#ffb02e' : '#ff7a5a'; ctx.fillRect(q, -5, 44, 9); }
      for (const [q, c, tt] of [[60, '#e8503a', 150], [560, '#2e8be8', 176], [690, '#ffb02e', 140]]) { K.inkRect(q, -tt, 118, tt - 8, c, 2.6); K.dotFadeX(-tt, -8, q + 60, q + 118, 'rgba(20,18,28,0.35)', 8, 0.7); for (let r = 0; r < 3; r++) for (let w = 0; w < 4; w++) K.inkRect(q + 12 + w * 26, -tt + 14 + r * 38, 16, 22, '#fff3a0', 1.6); K.inkRect(q - 6, -tt - 10, 130, 12, '#ffffff', 2); }
      for (const q of [200, 530]) { K.inkRect(q - 6, -64, 12, 58, '#8a4a2a', 2); K.cloudBlob(q, -86, [[0, -16, 30], [-24, 2, 22], [24, 2, 22], [0, 10, 22]]); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#3fcf6a'; ctx.fill(); }
      K.inkRect(210, -232, 320, 60, '#e8222e', 3); K.word('Safe!  Hooray!', 370, -201, 40, '#ffffff', { lw: 7, shadow: 3 }); for (const q of [214, 520]) K.inkRect(q, -172, 8, 166, '#c8d6f0', 1.8);
    }, 1.3);
    for (let i = 0; i < 17; i++) { const q = x + 40 + i * 46; if (q > V.x + V.w + 40 + G.mst.cam.x) break; A.critter(i * 7 + 5, joy ? 'joy' : 'scared', q, GY - 24 - (joy ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 16 : 0), 1.05); }
  };
  B.firework = (x, y, u, col, seed) => { const r = K.smooth(Math.min(1, u * 1.4)) * 74, n = 14; ctx.globalAlpha = clamp((1 - u) * 2.2, 0, 1); ctx.lineCap = 'round'; for (const [c, w] of [[INK, 8], [col, 4.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU + seed; ctx.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45 + u * u * 20); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r + u * u * 30); } ctx.stroke(); } ctx.lineCap = 'butt'; for (let k = 0; k < n; k += 2) { const a = k / n * TAU + seed; K.star(x + Math.cos(a) * r * 1.14, y + Math.sin(a) * r * 1.14 + u * u * 34, 6, 2.6, u * 4); K.inkFill('#ffffff', 1); } ctx.globalAlpha = 1; };
  B.badge = (x, y, t) => { const a = Math.sin(t * 2 + x) * 0.2; ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4); K.star(0, 0, 18, 8.4, a); K.inkFill('#ffe14a', 2); K.star(1, 2, 10, 4.6, a); ctx.fillStyle = '#ffb02e'; ctx.fill(); ctx.fillStyle = '#ffffff'; circle(-4, -6, 2.6); ctx.fill(); ctx.restore(); };
})();
