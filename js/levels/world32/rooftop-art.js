/* Pip & Bo - 32-3 Rooftop Chase: the pictures (Dec 2026). The rules are in rooftop-chase.js.

   HEROCITY.roofArt: one chase over four neighbourhoods (st.k): 0 the museum quarter under a huge moon, 1 neon alley, 2 the building
   site before dawn (open steel, cranes), 3 the old town at sunrise with the thief's airship. Each has its own sky, city, houses,
   roof furniture and hooks. The thief is the Magpie: too much loot to fly. Buildings and furniture are painted once
   (Lens.pic), the living things are drawn live. Comic style: ink, flat colour, printed dots. Under Lens.apply. */
'use strict';

(() => {
  const K = HEROCITY, INK = K.INK, TAU = Math.PI * 2, A = K.subwayArt, R = K.roofArt = {}, h = K.hash;
  const mod = (a, n) => ((a % n) + n) % n;
  const line = (col, w, pts) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  const bar = (col, w, pts) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(INK, w + 4.5, pts); line(col, w, pts); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; };
  const poly = (col, lw, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const ball = (x, y, r, col, lw = 1.2) => { circle(x, y, r); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const oval = (x, y, a, b, rot, col, lw = 1.4) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, rot, 0, TAU); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const pic = (key, x, y, box, fn, k = 1.35) => Lens.pic('w32r' + key, x, y, box, c => K.onto(c, fn), k);
  const bands = list => { ctx.fillStyle = list[0][1]; ctx.fillRect(0, 0, W, H); for (const [y, col, f] of list.slice(1)) { ctx.fillStyle = col; ctx.fillRect(0, y, W, H - y); K.dotFade(0, W, y - f, y, col, 11, 0.74, 0); } };
  const rays = (x, y, n, r, col, w) => { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * r, y + Math.sin(a - w) * r); ctx.lineTo(x + Math.cos(a + w) * r, y + Math.sin(a + w) * r); } ctx.fill(); };
  const cloud = (x, y, s, fill, dot) => { const p = () => { K.cloudBlob(x, y, [[0, 0, 26 * s], [36 * s, -12 * s, 34 * s], [80 * s, -4 * s, 28 * s], [114 * s, 6 * s, 18 * s], [-28 * s, 8 * s, 17 * s]]); ctx.rect(x - 42 * s, y + 6 * s, 172 * s, 18 * s); }; p(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.save(); p(); ctx.clip(); K.dotFade(x - 60 * s, x + 150 * s, y - 8 * s, y + 28 * s, dot, 7, 0.7); ctx.restore(); };

  /* ---------- the skies and the far city ---------- */
  const SKY = [
    () => { // the biggest moon in the city
      bands([[0, '#0a1450'], [130, '#1b3aa0', 110], [260, '#2f7ad0', 110], [370, '#7ac8f0', 80]]); for (let i = 0; i < 46; i++) { const x = h(i) * W, y = 10 + h(i + 50) * 240, s = 2 + h(i + 3) * 4; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); }
      ball(690, 180, 148, 'rgba(160,210,255,0.28)', 0); ctx.save(); circle(690, 180, 148); ctx.clip(); K.dotScreen(540, 30, 840, 330, 'rgba(255,255,255,0.4)', 10, 2); ctx.restore(); ball(690, 180, 112, '#fff6b8', 3); ctx.save(); circle(690, 180, 110); ctx.clip(); K.dotFadeX(60, 300, 700, 810, '#ffc24a', 10, 0.7); for (const [dx, dy, r] of [[-46, -30, 20], [26, 26, 15], [-20, 54, 10], [46, -48, 10], [-70, 30, 8], [10, -70, 7]]) { circle(690 + dx, 180 + dy, r); ctx.fillStyle = '#f0d27a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(); } ctx.restore();
    },
    () => { bands([[0, '#120a40'], [110, '#3a1a8a', 90], [210, '#c82a8a', 110], [320, '#ff6a5a', 90], [400, '#ffc04a', 60]]); for (let i = 0; i < 20; i++) { ctx.fillStyle = '#ffffff'; circle(h(i) * W, 8 + h(i + 9) * 110, 1.2 + h(i + 2) * 1.6); ctx.fill(); } },
    () => { bands([[0, '#123a6a'], [110, '#1f8a9a', 90], [210, '#ffb35a', 110], [310, '#ff7a3a', 80], [410, '#ffe08a', 60]]); rays(260, 420, 18, 640, 'rgba(255,240,170,0.35)', 0.06); ball(260, 410, 66, '#fff3a0', 2.5); },
    () => { bands([[0, '#4a8af0'], [100, '#8ac0ff', 80], [190, '#ffc0d0', 90], [280, '#ffe0a0', 80], [360, '#fff6c8', 60]]); rays(620, 330, 22, 720, 'rgba(255,255,255,0.4)', 0.06); ball(620, 330, 74, '#fff6a0', 2.5); ctx.save(); circle(620, 330, 73); ctx.clip(); K.dotFade(540, 700, 330, 410, '#ffb84a', 9, 0.68); ctx.restore(); },
  ];
  const CITY = [
    { far: [['#3f78d0'], ['#3a68c0']], mid: [['#2454b0', '#173a84'], ['#2a6a9a', '#1a4870'], ['#3a4ab0', '#26307e']], near: [['#1a3a8a', '#0f2460', '#7ab0ff'], ['#7a2a5a', '#4a163a', '#ff9ac0'], ['#0f6a74', '#084650', '#5fe0d8']], win: '#ffe14a' },
    { far: [['#ff8ac0'], ['#ff9a7a']], mid: [['#c8307a', '#8a1a5a'], ['#5a3ac0', '#3a2288'], ['#e8602a', '#a83a14']], near: [['#1f2f9a', '#121c62', '#7af0ff'], ['#8a1a6a', '#5a0f48', '#ff8ae0'], ['#0e6f8a', '#084a5e', '#7af0ff']], win: '#7af0ff' },
    { far: [['#ffcf8a'], ['#ffb87a']], mid: [['#e8803a', '#b0561e'], ['#d85a3a', '#9a3420'], ['#2f9a9a', '#1a6a70']], near: [['#1f5a7a', '#103a52', '#8ae0e8'], ['#a83a2a', '#701f16', '#ffb08a'], ['#c8782a', '#8a4a12', '#ffe0a0']], win: '#fff3a0' },
    { far: [['#ffd0c0'], ['#d0d8ff']], mid: [['#ffa08a', '#e0705a'], ['#8ab0f8', '#5a80d8'], ['#ffd07a', '#e0a040']], near: [['#e86a5a', '#b03a34', '#ffd0c0'], ['#3a7ad8', '#2250a0', '#b0d8ff'], ['#2fa88a', '#187060', '#a0f0d8']], win: '#ffffff' },
  ];
  const CL = [['#8ab4f0', '#2a4aa8'], ['#ff9ad0', '#a01a7a'], ['#ffe0b0', '#e87a3a'], ['#ffffff', '#ffb0c0']];
  const WORDS = ['Pow!', 'Eat', 'Jazz', 'Hero', 'Zap!', 'Hotel', 'Noodles', 'Wow'], NEON = ['#ff5ac8', '#7af0ff', '#ffe14a', '#5ff08a', '#ff8a3a'];
  R.neon = (x, y, w, q, i, t, vert) => { // a neon board: the tubes hum and now and then one goes out
    const col = NEON[i % 5], on = Math.sin(t * 7 + i * 5) > -0.93, word = WORDS[mod(i * 3 + 1, 8)]; ctx.fillStyle = INK; ctx.fillRect(x + 5, y + 5, w, q); K.inkRect(x, y, w, q, '#161a50', 2.6); ctx.strokeStyle = on ? col : '#3a3a6a'; ctx.lineWidth = 4; ctx.strokeRect(x + 7, y + 7, w - 14, q - 14); if (on) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; ctx.strokeRect(x + 7, y + 7, w - 14, q - 14); }
    const s = String(word), c2 = on ? NEON[(i + 1) % 5] : '#4a4a7a'; if (vert) { const n = Math.min(s.length, 5), st = (q - 26) / n; for (let k = 0; k < n; k++) K.word(s[k], x + w / 2, y + 14 + st * (k + 0.5), Math.min(st * 1.05, w * 0.62), c2, { lw: 4 }); } else K.word(s, x + w / 2, y + q / 2 + 1, Math.min(q * 0.62, (w - 24) / (s.length * 0.46)), c2, { lw: 5 });
  };
  R.back = (st, k, cx, t) => {
    const V = Lens.view(), P = CITY[k]; K.still('rsky' + k, SKY[k]);
    if (k === 0) K.beams(cx * 0.3, t);
    K.tiles('rcl' + k, cx * 0.03 + t * 6, 20, 270, 900, 2, m => { for (let i = 0; i < 3; i++) cloud(60 + i * 290 + h(m * 7 + i) * 50, 90 + h(m + i * 3) * 100, 0.75 + h(i + m * 5) * 0.4, CL[k][0], CL[k][1]); }, 1.2);
    K.skyLife(cx + 60 * k, t + k * 13, { mode: k > 1 ? 'dusk' : 'night' });
    if (k === 3) for (let i = 0; i < 3; i++) balloon(mod(i * 420 + 240 - cx * 0.06 - t * 5, 1260) - 140, 130 + i * 34 + Math.sin(t * 0.8 + i) * 8, 0.62 + i * 0.14, i);
    K.tiles('rfar' + k, cx * 0.05, 90, 470, 900, 2, (m, x0) => K.cityLayer(x0, 0, 1, 430, 150, 270, P.far, P.win, 1, 90, 1, false, { loop: 20 }), 1.2);
    K.tiles('rmid' + k, cx * 0.12, 110, 500, 960, 2, (m, x0) => K.cityLayer(x0, 0, 1, 450, 110, 230, P.mid, P.win, 2, 120, 1.5, false, { loop: 16 }), 1.2);
    if (k === 1) for (let i = 0; i < 6; i++) { const x = mod(i * 260 - cx * 0.2, 1560) - 240, vt = i % 2 === 0; if (x < V.x - 170 || x > V.x + V.w + 20) continue; K.inkRect(x + (vt ? 22 : 60), 300, 9, 200, '#1f2f9a', 2); R.neon(x, vt ? 150 + h(i) * 40 : 210 + h(i) * 40, vt ? 56 : 150, vt ? 170 : 70, i, t, vt); }
    if (k === 2) for (let i = 0; i < 3; i++) { const x = mod(i * 520 + 120 - cx * 0.16, 1560) - 260; if (x > V.x - 330 && x < V.x + V.w + 330) K.crane(x, 480, 300 + h(i + 3) * 50, t, i); }
    K.tiles('rnear' + k, cx * 0.26, 170, H + 20, 900, 2, (m, x0) => { if (k === 2) site(m, x0); else K.cityLayer(x0, 0, 1, 500, 90, 210, P.near, P.win, 3, 150, 2.2, true, { loop: 12 }); }, 1.2);
    ctx.fillStyle = ['#0f2460', '#3a0f5a', '#6a2a1a', '#7a4a8a'][k]; ctx.globalAlpha = 0.55; ctx.fillRect(-60, 478, W + 120, 90); ctx.globalAlpha = 1; K.dotFade(-60, W + 60, 420, 480, ['#0f2460', '#3a0f5a', '#6a2a1a', '#a86a9a'][k], 10, 0.6, Math.round(cx * 0.26));
    if (k === 1) for (let i = 0; i < 5; i++) { const u = (t * 0.25 + i * 0.2) % 1, x = mod(i * 230 - cx * 0.4, 1150) - 90; ctx.globalAlpha = (1 - u) * 0.6; ball(x + Math.sin(u * 6 + i) * 12, 500 - u * 200, 14 + u * 28, '#ffc0e8', 1.6); ctx.globalAlpha = 1; }
  };
  R.site = (m, x0) => site(m, x0); // (32-4's wrecking yard uses it too)
  function site(m, x0) { // half-built towers of open steel, lamps strung between them
    for (let i = 0; i < 4; i++) { const w = 130 + h(m * 9 + i) * 50, x = 20 + i * 225, top = 230 + h(m * 5 + i) * 110, c = ['#c8501e', '#1f7a80', '#a83a2a', '#2a5a8a'][(m * 3 + i) % 4], c2 = ['#ff9a5a', '#5fd8d0', '#ff8a6a', '#7ab8f0'][(m * 3 + i) % 4]; for (let y = top; y < H + 20; y += 52) { if (h(y + i * 7 + m) < 0.4) { ctx.fillStyle = 'rgba(255,220,140,0.55)'; ctx.fillRect(x, y, w, 52); } K.inkRect(x - 6, y, w + 12, 9, c, 1.8); ctx.fillStyle = c2; ctx.fillRect(x - 5, y + 1, w + 10, 2.4); if (h(y + i) < 0.5) line(INK, 3, [[x, y + 9], [x + w / 2, y + 52], [x + w, y + 9]]); } for (const q of [0, 0.5, 1]) { K.inkRect(x + w * q - 5, top - 34 * (q !== 0.5), 10, H, c, 1.8); ctx.fillStyle = c2; ctx.fillRect(x + w * q - 4, top - 30 * (q !== 0.5), 2.6, H); } }
    for (let q = 10; q < 900; q += 40) { const y = 262 + Math.sin(q / 900 * TAU * 2) * 14; ball(q, y, 5, '#fff3a0', 1.2); } }
  function balloon(x, y, s, i) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); pic('hab' + i, 0, 0, [-64, -90, 64, 92], () => { const c = [['#ff5a4a', '#ffe14a'], ['#3a8bff', '#ffffff'], ['#ff7ac0', '#fff3a0']][i]; const env = () => { ctx.beginPath(); ctx.moveTo(-18, 52); ctx.bezierCurveTo(-76, 0, -62, -82, 0, -82); ctx.bezierCurveTo(62, -82, 76, 0, 18, 52); ctx.closePath(); }; env(); K.inkFill(c[0], 3); ctx.save(); env(); ctx.clip(); ctx.fillStyle = c[1]; for (const q of [-44, 0, 44]) { ctx.beginPath(); ctx.ellipse(q * 0.8, -16, 11, 74, q * 0.004, 0, TAU); ctx.fill(); } K.dotFadeX(-90, 60, 10, 60, 'rgba(20,18,28,0.4)', 8, 0.6); ctx.restore(); line(INK, 2, [[-16, 52], [-10, 68]]); line(INK, 2, [[16, 52], [10, 68]]); K.inkRect(-13, 66, 26, 18, '#c8702a', 2); }, 1); ctx.restore(); }

  /* ---------- the buildings you run on: 0, 0 = the left end of the roof ---------- */
  const HOUSE = [
    [{ b: '#3a6ad0', d: '#1f429a', c: '#cfe0ff' }, { b: '#b8405e', d: '#7e2440', c: '#ffd0d8' }, { b: '#1f9088', d: '#0f5e60', c: '#c8fff0' }, { b: '#5a6ab8', d: '#38427e', c: '#dce4ff' }],
    [{ b: '#c8307a', d: '#841a56', c: '#ff8ae0' }, { b: '#2452c0', d: '#14327e', c: '#7af0ff' }, { b: '#e8602a', d: '#a03a12', c: '#ffe14a' }, { b: '#0f8090', d: '#085460', c: '#7af0ff' }],
    [{ b: '#ff8a2e', d: '#c8561a', c: '#ffd07a' }, { b: '#19a89a', d: '#0f6e66', c: '#8af0e0' }, { b: '#e8442e', d: '#a02418', c: '#ffa08a' }],
    [{ b: '#ff9a7a', d: '#d8644a', c: '#fff3e0' }, { b: '#6aa8f0', d: '#3f76c8', c: '#ffffff' }, { b: '#ffc45a', d: '#d8902a', c: '#fff6d0' }, { b: '#5ac8a0', d: '#2f9070', c: '#f0fff0' }],
  ];
  function house(w, k, seed, B) {
    const P = HOUSE[k][seed % HOUSE[k].length];
    if (k === 2) { steel(w, P, seed); return; }
    K.inkRect(0, 8, w, B, P.b, 3); ctx.save(); ctx.beginPath(); ctx.rect(0, 8, w, B); ctx.clip();
    const sw = Math.min(80, w * 0.2); ctx.fillStyle = P.d; ctx.fillRect(w - sw, 8, sw, B); K.dotFadeX(8, B, w - sw - 44, w - sw, P.d, 8, 0.6);
    ctx.strokeStyle = 'rgba(20,18,28,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let q = 0; q < w / 26; q++) { const x = 12 + h(seed + q * 3) * (w - 50), y = 34 + h(seed + q * 5 + 1) * 220; for (let r = 0; r < 3; r++) { const o = (r % 2) * 9; ctx.moveTo(x + o, y + r * 7); ctx.lineTo(x + o + 15, y + r * 7); ctx.moveTo(x + o + 20, y + r * 7); ctx.lineTo(x + o + 28, y + r * 7); } } ctx.stroke();
    const n = Math.max(2, Math.floor((w - 24) / 58)), cw = (w - 24) / n;
    for (let r = 0; r < Math.ceil((B - 40) / 62); r++) for (let c = 0; c < n; c++) {
      const x = 12 + c * cw + cw / 2, y = 50 + r * 62, q = h(seed + r * 11 + c * 7), lit = k === 3 ? q > 0.8 : q > 0.35, arch = k === 0 && seed % 2 === 0;
      if (h(seed + c * 17 + r * 3) < 0.1) { K.inkRect(x - 20, y - 6, 40, 44, '#ffe14a', 2); K.word(['Wanted', 'Pow!', 'Heroes'][c % 3], x, y + 3, 12, '#e8222e', { lw: 0 }); R.bird(x, y + 34, 0.5, 0, 1, 0); continue; }
      ctx.beginPath(); if (arch) { ctx.moveTo(x - 16, y + 38); ctx.lineTo(x - 16, y + 4); ctx.arc(x, y + 4, 16, Math.PI, 0); ctx.lineTo(x + 16, y + 38); ctx.closePath(); } else ctx.rect(x - 16, y - 4, 32, 42); K.inkFill(lit ? (k === 1 ? ['#ffe14a', '#7af0ff', '#ff9ae0'][c % 3] : '#ffe68a') : k === 3 ? '#cfeaff' : '#14286e', 2.4);
      ctx.save(); ctx.beginPath(); ctx.rect(x - 15, y - 12, 30, 49); ctx.clip(); if (lit && q > 0.72) A.critter(seed + c * 5 + r, q > 0.86 ? 'scared' : 'calm', x, y + 38, 0.72); else if (lit) { ctx.fillStyle = c % 2 ? '#ff6a5a' : '#2fc4b0'; for (const e of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + e * 16, y - 12); ctx.lineTo(x + e * 5, y - 12); ctx.quadraticCurveTo(x + e * 7, y + 20, x + e * 16, y + 30); ctx.fill(); } } else { ctx.fillStyle = 'rgba(255,255,255,0.45)'; poly('rgba(255,255,255,0.45)', 0, [[x - 12, y + 22], [x + 8, y - 2], [x + 14, y - 2], [x - 12, y + 30]]); } ctx.restore();
      ctx.fillStyle = INK; ctx.fillRect(x - 1.2, y - 4, 2.4, 42); K.inkRect(x - 20, y + 38, 40, 6, P.c, 1.4); if (h(seed + r * 5 + c * 13) < 0.3) { for (let e = 0; e < 5; e++) ball(x - 14 + e * 7, y + 34, 4.5, e % 2 ? '#2fae5a' : ['#ff5ab4', '#ffe14a', '#ffffff'][e % 3], 0.9); K.inkRect(x - 18, y + 36, 36, 8, '#e08a2e', 1.2); }
    }
    ctx.restore();
    if (k === 1) { const x = w * 0.2 + h(seed) * w * 0.3; bar(NEON[seed % 5], 4, [[8, 30], [w - 8, 30]]); line('#ffffff', 1.4, [[8, 30], [w - 8, 30]]); K.inkRect(x, 96, 92, 40, '#161a50', 2.4); K.word(WORDS[seed % 8], x + 46, 117, 26, NEON[(seed + 2) % 5], { lw: 4 }); }
    // the edge of the roof: a low wall behind, the roof itself seen a little from above, the cornice
    K.inkRect(-4, -20, w + 8, 14, P.d, 2.2); K.inkRect(-7, -25, w + 14, 8, P.c, 2.2); K.inkRect(-6, -8, w + 12, 15, k === 3 ? '#e8b090' : k === 1 ? '#5a4a9a' : '#6a82c8', 2.2); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-4, -7, w + 8, 2.4);
    K.inkRect(-8, 6, w + 16, 13, P.c, 2.6); ctx.fillStyle = '#ffffff'; ctx.fillRect(-6, 7, w + 12, 3); if (k !== 1) { ctx.fillStyle = INK; for (let x = 4; x < w - 6; x += 17) ctx.fillRect(x, 20, 9, 6); }
  }
  function steel(w, P, seed) { // open floors of steel: boards to run on, tarps, lamps
    for (let y = 60; y < 260; y += 66) { ctx.fillStyle = 'rgba(20,40,70,0.55)'; ctx.fillRect(4, y - 44, w - 8, 48); K.inkRect(-4, y, w + 8, 14, P.b, 2.2); ctx.fillStyle = P.c; ctx.fillRect(-3, y + 1.5, w + 6, 3.4); K.inkRect(-4, y + 11, w + 8, 4, P.d, 0); if (h(seed + y) < 0.55) { const x = 30 + h(seed + y + 2) * (w - 150), c = ['#2e8bff', '#ffe14a', '#2fc45a'][y % 3]; ctx.beginPath(); ctx.moveTo(x, y - 50); ctx.lineTo(x + 96, y - 50); ctx.quadraticCurveTo(x + 88, y - 24, x + 98, y); ctx.quadraticCurveTo(x + 48, y - 12, x, y); ctx.closePath(); K.inkFill(c, 2.2); K.dotFade(x, x + 96, y - 30, y - 2, 'rgba(20,18,28,0.35)', 6, 0.6); } }
    const n = Math.max(2, Math.round(w / 130)); for (let c = 0; c <= n; c++) { const x = c / n * (w - 16); K.inkRect(x, 8, 16, 260, P.b, 2.4); ctx.fillStyle = P.c; ctx.fillRect(x + 1.5, 10, 4, 256); ctx.fillStyle = INK; for (let y = 24; y < 260; y += 15) { circle(x + 11, y, 1.7); ctx.fill(); } if (c < n && h(seed + c) < 0.7) { bar(P.d, 5, [[x + 20, 24], [x + w / n - 4, 56]]); bar(P.d, 5, [[x + w / n - 4, 24], [x + 20, 56]]); } }
    for (let x = 24; x < w - 8; x += 40) { K.inkRect(x, -34, 4, 28, '#ffffff', 1.4); } bar('#ff5a2a', 2.6, [[4, -32], [w - 4, -32]]); for (let x = 30; x < w - 20; x += 80) poly(['#ffe14a', '#ff5ab4', '#2e8bff'][(x / 80 | 0) % 3], 1.2, [[x, -31], [x + 14, -31], [x + 7, -18]]);
    for (let x = 0, i = 0; x < w; x += 62, i++) { K.inkRect(x, -8, Math.min(60, w - x), 14, ['#e8b060', '#d89a48', '#f0c078'][(i + seed) % 3], 1.8); ctx.fillStyle = INK; circle(x + 6, -1, 1.4); ctx.fill(); circle(x + Math.min(60, w - x) - 7, -1, 1.4); ctx.fill(); } K.inkRect(-8, 5, w + 16, 17, P.b, 2.6); ctx.fillStyle = P.c; ctx.fillRect(-6, 7, w + 12, 4); ctx.save(); ctx.beginPath(); ctx.rect(-7, 13, w + 14, 8); ctx.clip(); ctx.fillStyle = INK; for (let x = -10; x < w + 10; x += 26) poly(INK, 0, [[x, 22], [x + 12, 22], [x + 20, 12], [x + 8, 12]]); ctx.restore();
  }
  R.house = (b, k) => { const w = b.x1 - b.x0, B = Math.max(260, 535 - b.top); pic('house' + k + '|' + w + '|' + b.seed, b.x0, b.top, [-12, -38, w + 12, B + 8], () => house(w, k, b.seed, B), 1.3); };

  /* ---------- roof furniture, behind the runners ---------- */
  const KIT = [['tower', 'chimney', 'coop', 'laundry', 'skylight', 'statue'], ['sign', 'dish', 'fan', 'noodle', 'sign', 'laundry'], ['mixer', 'pipes', 'loo', 'lamp', 'sacks', 'lamp'], ['garden', 'laundry', 'tower', 'parasol', 'coop', 'garden']];
  const STUFF = {
    chimney: () => { K.inkRect(-22, -70, 44, 66, '#b8452e', 2.4); K.dotFadeX(-70, -4, 0, 22, '#7a2414', 6, 0.7); K.inkRect(-27, -78, 54, 12, '#ffd0a0', 2.2); for (const q of [-12, 10]) K.inkRect(q - 6, -92, 13, 15, '#e8703a', 1.8); },
    coop: () => { K.inkRect(-46, -58, 92, 54, '#e8a050', 2.4); poly('#d8322e', 2.4, [[-54, -56], [0, -90], [54, -56]]); for (const q of [-28, 0, 28]) { ctx.beginPath(); ctx.arc(q, -34, 11, Math.PI, 0); ctx.lineTo(q + 11, -20); ctx.lineTo(q - 11, -20); ctx.closePath(); K.inkFill('#3a1a10', 1.8); } K.inkRect(-46, -18, 92, 6, '#ffe0a0', 1.4); for (const [x, y, d] of [[-28, -24, 1], [6, -92, -1], [30, -24, -1]]) { oval(x, y, 9, 6.5, -0.2 * d, '#c8d6f0', 1.6); ball(x + d * 7, y - 6, 4.6, '#8fa6d8', 1.4); poly('#ff9a2a', 0.8, [[x + d * 11, y - 7], [x + d * 16, y - 5], [x + d * 11, y - 4]]); } },
    skylight: () => { poly('#7af0ff', 2.6, [[-56, -4], [-34, -44], [34, -44], [56, -4]]); poly('rgba(255,255,255,0.6)', 0, [[-40, -8], [-24, -40], [-10, -40], [-26, -8]]); for (const q of [-24, 0, 24]) line(INK, 3, [[q * 0.7, -44], [q * 1.3, -4]]); line(INK, 3, [[-46, -24], [46, -24]]); poly('#14286e', 1.6, [[8, -20], [24, -38], [30, -22], [40, -12], [20, -6]]); K.word('Museum', 0, -58, 20, '#ffe14a', { lw: 4 }); },
    statue: () => { K.inkRect(-20, -24, 40, 20, '#cfe0ff', 2.2); ball(0, -58, 14, '#8fb4f0', 2); oval(0, -36, 17, 15, 0, '#8fb4f0', 2); for (const q of [-1, 1]) { poly('#8fb4f0', 1.8, [[q * 12, -46], [q * 38, -70], [q * 34, -44], [q * 16, -32]]); poly('#8fb4f0', 1.6, [[q * 5, -70], [q * 13, -80], [q * 12, -66]]); ball(q * 5, -60, 3, '#ffe14a', 1); } poly('#ffffff', 1, [[-5, -50], [0, -44], [5, -50]]); },
    dish: () => { bar('#c8d6f0', 6, [[0, -4], [0, -40]]); ctx.save(); ctx.translate(4, -58); ctx.rotate(-0.6); oval(0, 0, 40, 26, 0, '#ffffff', 2.6); K.dotFade(-40, 40, 0, 26, '#8fa6d8', 7, 0.66); bar('#ff5ac8', 3, [[0, 0], [0, -34]]); ball(0, -36, 6, '#ffe14a', 1.8); ctx.restore(); K.inkRect(-18, -10, 36, 8, '#5a6ab8', 2); },
    fan: () => { K.inkRect(-34, -58, 68, 54, '#5fd8e0', 2.4); K.dotFade(-34, 34, -30, -6, '#1a8a9a', 6, 0.68); ball(0, -31, 21, '#123a5a', 2.2); K.inkRect(-40, -64, 80, 8, '#ff8ae0', 2); },
    noodle: () => { K.inkRect(-48, -46, 96, 42, '#ff5a4a', 2.4); for (let q = 0; q < 6; q++) poly(q % 2 ? '#ffffff' : '#ffe14a', 1.6, [[-54 + q * 18, -78], [-36 + q * 18, -78], [-34 + q * 18, -54], [-52 + q * 18, -54]]); K.inkRect(-44, -56, 5, 14, INK, 0); K.inkRect(39, -56, 5, 14, INK, 0); ctx.beginPath(); ctx.arc(-16, -48, 14, 0, Math.PI); ctx.closePath(); K.inkFill('#ffffff', 1.8); for (const q of [0, 1, 2]) line('#ffc83a', 2.4, [[-24 + q * 7, -49], [-20 + q * 7, -62]]); A.critter(12, 'calm', 20, -40, 0.8); K.word('Noodles', 0, -22, 20, '#ffffff', { lw: 4 }); },
    mixer: () => { ctx.save(); ctx.translate(0, -44); ctx.rotate(-0.35); ctx.beginPath(); ctx.moveTo(-34, -18); ctx.lineTo(4, -28); ctx.lineTo(36, -13); ctx.lineTo(36, 13); ctx.lineTo(4, 28); ctx.lineTo(-34, 18); ctx.closePath(); K.inkFill('#ffb02e', 2.6); ctx.fillStyle = '#e8442e'; ctx.fillRect(-2, -26, 9, 52); oval(36, 0, 5, 13, 0, '#3a4a6a', 2); ctx.restore(); bar('#2e8bff', 5, [[-22, -8], [-8, -34]]); bar('#2e8bff', 5, [[22, -8], [6, -34]]); for (const q of [-20, 22]) ball(q, -11, 9, '#26263a', 2); },
    pipes: () => { for (const [x, y] of [[-30, -16], [0, -16], [30, -16], [-15, -42], [15, -42], [0, -67]]) { ball(x, y, 14, ['#5fd8d0', '#8af0e0', '#3fb8b0'][Math.abs(x + y) % 3], 2.2); ball(x, y, 7, '#123a4a', 1.4); } for (const q of [-1, 1]) K.inkRect(q * 50 - 3, -40, 6, 36, '#ff8a2e', 1.8); },
    loo: () => { K.inkRect(-24, -88, 48, 84, '#2e8bff', 2.6); K.inkRect(-28, -96, 56, 11, '#8fc0ff', 2.2); K.inkRect(-16, -78, 32, 68, '#5fa8ff', 1.8); ctx.beginPath(); ctx.arc(0, -66, 6, 0.6, TAU - 0.6); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ball(10, -42, 2.6, '#ffe14a', 1); K.dotFade(-24, 24, -40, -6, 'rgba(20,18,28,0.35)', 6, 0.6); },
    lamp: () => { for (const q of [-18, 18]) bar('#ffb02e', 4, [[q, -4], [0, -66]]); bar('#ffb02e', 4, [[0, -4], [0, -78]]); for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 19, -88); ctx.rotate(q * 0.25); K.inkRect(-15, -11, 30, 22, '#3a4a6a', 2.2); K.inkRect(-11, -7, 22, 14, '#fff6c0', 1.4); ctx.restore(); } },
    sacks: () => { for (const [x, y] of [[-26, -12], [6, -12], [36, -12], [-10, -28], [22, -28], [6, -44]]) { ctx.beginPath(); rr(x - 18, y - 9, 36, 18, 8); K.inkFill('#e8d0a0', 2.2); K.word('P+B', x, y, 9, '#b8501e', { lw: 0 }); } },
    garden: () => { K.inkRect(-54, -22, 108, 18, '#b8562e', 2.4); const c = ['#ff5a7a', '#ffe14a', '#ffffff', '#ff9a2a']; for (let q = 0; q < 6; q++) { const x = -44 + q * 18, y = -42 - h(q) * 22; bar('#2fae5a', 3, [[x, -22], [x, y]]); for (let p = 0; p < 6; p++) { const a = p / 6 * TAU; ball(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4.4, c[q % 4], 1); } ball(x, y, 4, q % 4 === 1 ? '#ff8a2a' : '#ffd03a', 1); } for (let q = 0; q < 7; q++) oval(-50 + q * 17, -24, 9, 6, 0, '#3fc46a', 1.4); },
    parasol: () => { bar('#ffffff', 5, [[0, -4], [0, -84]]); for (let q = 0; q < 6; q++) { const a = -58 + q * 19.4; poly(q % 2 ? '#ffffff' : '#ff5a4a', 1.8, [[0, -104], [a, -72], [a + 19.4, -72]]); } bar('#ffb02e', 5, [[-44, -8], [-20, -20], [28, -20], [44, -36]]); A.critter(33, 'calm', 4, -24, 0.8); },
    laundry: () => { for (const q of [-66, 66]) bar('#e8a050', 5, [[q, -4], [q, -84]]); },
  };
  R.stuff = (st, cx, t) => {
    const V = Lens.view(), k = st.k, L = cx + V.x - 120, Q = cx + V.x + V.w + 120;
    for (const b of st.c.b) {
      if (b.x1 < L || b.x0 > Q) continue;
      for (let x = b.x0 + 78, i = 0; x < b.x1 - 66; x += 168 + h(b.seed + i) * 60, i++) {
        if (x < L || x > Q || st.c.props.some(p => Math.abs(p.x0 + 20 - x) < 80) || st.c.fans.some(f => Math.abs(f.x - x) < 120) || st.c.piles.some(f => Math.abs(f.x - x) < 130) || h(b.seed * 3 + i) < 0.12) continue; const kind = KIT[k][Math.floor(h(b.seed + i * 5 + 2) * 6)], y = b.top - 6;
        if (kind === 'tower') { Lens.pic('w32rtower', x, y, [-50, -178, 56, 4], c => K.onto(c, () => K.waterTower(0, 0, 1.12)), 1.35); continue; }
        if (kind === 'sign') { for (const q of [-40, 40]) bar('#5a6ab8', 5, [[x + q, y], [x + q, y - 44]]); R.neon(x - 66, y - 104, 132, 62, b.seed + i, t); continue; }
        pic(kind, x, y, [-78, -120, 78, 4], STUFF[kind]);
        if (kind === 'chimney') for (let q = 0; q < 3; q++) { const u = (t * 0.4 + q / 3) % 1; ctx.globalAlpha = 1 - u; ball(x - 12 + u * 26 + Math.sin(u * 6) * 5, y - 96 - u * 54, 6 + u * 13, k === 0 ? '#bcd4ff' : '#ffffff', 1.5); ctx.globalAlpha = 1; }
        if (kind === 'fan') { ctx.save(); ctx.translate(x, y - 31); ctx.rotate(t * 9); for (let q = 0; q < 4; q++) { ctx.rotate(TAU / 4); oval(9, 0, 8, 4, 0, '#ffffff', 1); } ctx.restore(); }
        if (kind === 'laundry') { ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 66, y - 82); ctx.quadraticCurveTo(x, y - 66, x + 66, y - 82); ctx.stroke(); for (let q = 0; q < 4; q++) { const u = (q + 0.6) / 4.2, lx = x - 66 + u * 132, ly = y - 82 + Math.sin(u * Math.PI) * 8, w = Math.sin(t * 3 + q + x) * 0.16; ctx.save(); ctx.translate(lx, ly); ctx.rotate(w); const c = ['#ff5a4a', '#ffffff', '#ffe14a', '#5ab8ff'][(q + b.seed) % 4]; if (q % 2) { poly(c, 1.8, [[-13, 0], [13, 0], [21, 10], [13, 16], [12, 32], [-12, 32], [-13, 16], [-21, 10]]); K.star(0, 16, 6, 2.6, 0); ctx.fillStyle = '#e8222e'; ctx.fill(); } else { poly(c, 1.8, [[-11, 0], [11, 0], [13, 30], [3, 30], [0, 12], [-3, 30], [-13, 30]]); } ctx.restore(); } }
        if (kind === 'lamp') { ctx.globalAlpha = 0.28; for (const q of [-1, 1]) poly('#fff6b0', 0, [[x + q * 19, y - 88], [x + q * 120, y + 4], [x + q * 40, y + 4]]); ctx.globalAlpha = 1; }
      }
    }
  };
  // the roof fan that blows you up a storey: f.t = seconds since the last ride
  R.fan = (f, t) => {
    const x = f.x, y = f.y, on = f.t < 0.7; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const u = (t * (on ? 2.6 : 1.1) + i / 9) % 1, q = (i % 3 - 1) * 19 + Math.sin(t * 5 + i) * 4, h0 = 215 * u, l = (on ? 60 : 34) * (1 - u * 0.6); ctx.globalAlpha = (1 - u) * 0.95; line(INK, 7, [[x + q, y - 10 - h0], [x + q, y - 10 - h0 - l]]); line(i % 2 ? '#ffffff' : '#9ff6ff', 3.6, [[x + q, y - 10 - h0], [x + q, y - 10 - h0 - l]]); } ctx.globalAlpha = 1;
    for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i * 0.5) % 1, cy = y - 40 - u * 130; ctx.globalAlpha = Math.sin(u * Math.PI); poly('#ffe14a', 2.6, [[x - 21, cy + 13], [x, cy - 9], [x + 21, cy + 13], [x + 21, cy + 25], [x, cy + 4], [x - 21, cy + 25]]); ctx.globalAlpha = 1; } ctx.lineCap = 'butt';
    K.inkRect(x - 44, y - 11, 88, 14, '#19a89a', 2.6); oval(x, y - 9, 38, 9, 0, '#123a5a', 2.6); ctx.save(); ctx.translate(x, y - 9); ctx.scale(1, 0.24); ctx.rotate(t * (on ? 26 : 13)); for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); oval(18, 0, 16, 9, 0.2, '#d6f4ff', 2); } ctx.restore();
    for (const q of [-1, 1]) { const w = Math.sin(t * 17 + q) * 5; bar('#ffb02e', 3, [[x + q * 42, y - 8], [x + q * 42, y - 30]]); poly(q > 0 ? '#ff5ab4' : '#ffe14a', 1.8, [[x + q * 42, y - 30], [x + q * 47 + w, y - 62], [x + q * 34 + w, y - 56]]); }
  };
  R.pipe = (x, y, a, i) => { const c = ['#5fd8d0', '#ff8a5a', '#ffe14a'][i % 3]; ball(x, y, 17, c, 3); ctx.save(); circle(x, y, 16); ctx.clip(); K.dotFade(x - 18, x + 18, y + 2, y + 17, 'rgba(20,18,28,0.45)', 6, 0.7); ctx.restore(); ball(x, y, 9, '#123a4a', 2); ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (let q = 0; q < 3; q++) { ctx.rotate(TAU / 3); ctx.fillStyle = '#ffffff'; circle(12.8, 0, 2.3); ctx.fill(); } ctx.restore(); };
  R.pile = q => { K.inkRect(q.x - 62, q.y - 9, 96, 9, '#e8a050', 2.2); for (const e of [-60, 30]) K.inkRect(q.x + e, q.y - 46, 7, 44, '#ff8a2e', 2); const n = 2 + q.n; [[-32, -26], [2, -26], [-15, -55], [-32, -55], [2, -55]].slice(0, n).forEach(([a, b], i) => R.pipe(q.x + a, q.y + b, i, i)); };
  // things to jump over
  R.box = (p, k, t) => {
    const w = p.x1 - p.x0, q = p.base - p.top;
    if (p.kind === 'ac') { if (k === 2) pic('crate' + w + q, p.x0, p.base, [-6, -q - 10, w + 8, 4], () => { K.inkRect(0, -q, w, q, '#e8a050', 2.6); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(5, -q + 5, w - 10, q - 10); line(INK, 3, [[5, -q + 5], [w - 5, -5]]); K.dotFade(0, w, -q * 0.5, 0, '#a8602a', 6, 0.6); K.word('Zap!', w / 2, -q / 2, 14, '#ffffff', { lw: 3.5 }); }); else K.ac(p.x0, p.base, w, q, t); }
    else K.vent(p.x0, p.base, w, q);
  };

  /* ---------- the hook over a wide gap ---------- */
  R.hook = (st, g, t, near) => {
    const x = g.ax, y = g.ay, k = st.k;
    if (k === 2) { const s = Math.sin(t * 0.8 + x) * 6; pic('jib', x, y - 46, [-300, -34, 170, 12], () => { K.inkRect(-290, -8, 450, 10, '#ffb02e', 2.6); bar('#ffb02e', 4, [[-290, -26], [140, -26]]); for (let q = -290; q < 140; q += 24) { line(INK, 5, [[q, -8], [q + 12, -26], [q + 24, -8]]); line('#ffb02e', 2.4, [[q, -8], [q + 12, -26], [q + 24, -8]]); } K.inkRect(-20, -14, 40, 22, '#e8442e', 2.4); }); for (const q of [-6, 6]) line(INK, 3, [[x + q, y - 40], [x + s * 0.2 + q * 0.6, y - 10]]); ctx.beginPath(); rr(x - 13, y - 22, 26, 17, 5); K.inkFill('#ffe14a', 2.4); }
    else if (k === 1) { bar('#7af0ff', 5, [[g.a - 6, y - 6], [x + 34, y - 6]]); bar('#7af0ff', 4, [[g.a - 6, y + 40], [x - 40, y - 6]]); K.inkRect(g.a - 14, y - 40, 12, 420, '#2452c0', 2.4); R.neon(x - 118, y + 6, 96, 74, Math.round(x / 50), t); }
    else if (k === 0) { bar('#e8f0ff', 6, [[g.a - 8, y + 70], [x, y]]); K.inkRect(g.a - 22, y + 56, 22, 340, '#3a6ad0', 2.4); const f = Math.sin(t * 4) * 5; ctx.beginPath(); ctx.moveTo(x - 24, y + 14); ctx.lineTo(x - 26, y + 62 + f); ctx.quadraticCurveTo(x - 60, y + 50, x - 92, y + 62 - f); ctx.lineTo(x - 84, y + 40); ctx.closePath(); K.inkFill('#e8222e', 2.4); K.star(x - 48, y + 44, 9, 4, 0.2); ctx.fillStyle = '#ffe14a'; ctx.fill(); }
    else { bar('#c8702a', 6, [[g.a - 8, y + 8], [x + 30, y + 8]]); K.inkRect(g.a - 20, y - 30, 14, 420, '#c8702a', 2.4); ctx.save(); ctx.translate(g.a - 13, y - 34); ctx.rotate(Math.sin(t * 0.9) * 0.4); bar('#ffd03a', 4, [[-26, 0], [30, 0]]); poly('#ffd03a', 1.8, [[30, -9], [46, 0], [30, 9]]); poly('#ffd03a', 1.8, [[-14, -4], [-20, -26], [-4, -16], [10, -30], [16, -4]]); ctx.restore(); }
    if (near) K.spikes(x, y, 25, '#ffe14a', t, 11); ctx.lineWidth = 11; ctx.strokeStyle = INK; circle(x, y, 12); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = near ? '#ffe14a' : '#ffffff'; circle(x, y, 12); ctx.stroke();
  };

  /* ---------- guard drones ---------- */
  R.drone = (d, a, half, t, seenIt) => {
    const x = d.x, y = d.y + Math.sin(t * 3 + d.ph) * 5, alarm = d.alarm > 0, col = alarm ? '#ff3b4a' : seenIt ? '#ffe14a' : '#d6f4ff', len = 590;
    ctx.save(); ctx.translate(x, y + 16); const cone = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(-a - half) * len, Math.cos(-a - half) * len); ctx.lineTo(Math.sin(-a + half) * len, Math.cos(-a + half) * len); ctx.closePath(); };
    cone(); ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; ctx.save(); cone(); ctx.clip(); ctx.globalAlpha = 0.6; K.dotScreen(-len * 0.7, 0, len * 0.7, len, col, 10, 2.2); ctx.globalAlpha = 1; ctx.restore(); ctx.setLineDash([12, 8]); for (const [c, w] of [[INK, 4.5], [col, 2.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const q of [-half, half]) { ctx.moveTo(0, 0); ctx.lineTo(Math.sin(-a + q) * len, Math.cos(-a + q) * len); } ctx.stroke(); } ctx.setLineDash([]); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(d.dir * 0.07); for (const q of [-46, 46]) { bar('#5f6ac0', 6, [[q * 0.45, 0], [q, -14]]); oval(q, -20, 6 + 24 * Math.abs(Math.sin(t * 40 + q)), 4.5, 0, '#d6f4ff', 2); }
    pic('drone', 0, 0, [-44, -26, 44, 34], () => { ctx.beginPath(); rr(-38, -16, 76, 32, 15); K.inkFill('#3f4ea8', 3); ctx.save(); ctx.beginPath(); rr(-38, -16, 76, 32, 15); ctx.clip(); K.dotFade(-38, 38, 0, 16, '#1c2560', 6, 0.7); ctx.fillStyle = '#8fa0ff'; ctx.fillRect(-28, -13, 56, 5); ctx.restore(); K.word('Guard', 0, -4, 10, '#ffffff', { lw: 0 }); for (const q of [-1, 1]) { K.inkRect(q * 28 - 5, 2, 10, 6, '#ffb02e', 1.4); } }, 1.4);
    ball(0, 14, 12, '#ffffff', 2.4); const e = Math.sin(-a) * 5; ball(e, 16, 6.5, alarm && Math.sin(t * 20) > 0 ? '#ff3b30' : seenIt ? '#ffb02e' : '#ff5a5a', 1.4); ctx.fillStyle = INK; circle(e, 16.5, 2.6); ctx.fill(); if (alarm) line(INK, 4, [[-13, 2], [13, 6]]); ctx.restore();
    if (seenIt && !alarm) K.word('?', x, y - 46, 40, '#ffe14a', { lw: 7, shadow: 3 }); if (alarm) K.word('!', x, y - 48, 46, '#ff3b4a', { lw: 7, shadow: 3 });
  };

  /* ---------- the Magpie ---------- */
  // feet at x, y; run 0..1 (legs), flap 0..1 (wings), t; face 1 = right
  R.bird = (x, y, s, run, face, t, o = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * s, s); const lg = run ? Math.sin(t * 22) : 0, bob = run ? -Math.abs(Math.cos(t * 22)) * 5 : 0;
    if (o.webbed) { // wrapped up like a parcel
      oval(0, -24, 21, 27, 0, '#ffffff', 2.8); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.moveTo(-19, -40 + q * 7); ctx.quadraticCurveTo(0, -32 + q * 7, 19, -42 + q * 7); ctx.stroke(); }
    } else {
      ctx.lineCap = 'round'; for (const q of [-1, 1]) { const fx = q * 5 + q * lg * 11, fy = -Math.max(0, q * Math.cos(t * 22)) * 8 * (run ? 1 : 0); bar('#ff9a2a', 3, [[q * 4, -14], [fx, fy - 2], [fx + 8, fy - 1]]); } ctx.lineCap = 'butt'; ctx.translate(0, bob);
      poly('#1f2f7a', 2, [[-12, -24], [-52, -40 + lg * 3], [-56, -30 + lg * 3], [-44, -22], [-14, -14]]); poly('#2fc4b0', 0, [[-26, -28], [-50, -37 + lg * 3], [-52, -33 + lg * 3], [-28, -22]]); // the long tail
      oval(0, -28, 19, 20, 0.2, '#26264a', 2.6); ctx.save(); ctx.beginPath(); ctx.ellipse(0, -28, 18, 19, 0.2, 0, TAU); ctx.clip(); oval(7, -20, 14, 15, 0, '#ffffff', 0); ctx.fillStyle = '#e8222e'; for (let q = 0; q < 4; q++) ctx.fillRect(-20, -36 + q * 8, 42, 3.4); ctx.restore();
      const f = o.flap ? Math.sin(t * 24) * 26 : lg * 5; ctx.beginPath(); ctx.moveTo(4, -34); ctx.quadraticCurveTo(-16, -40 - f, -22, -22 - f); ctx.quadraticCurveTo(-6, -14 - f * 0.4, 6, -24); ctx.closePath(); K.inkFill('#3a5ae0', 2.2);
    }
    ball(9, -52, 14, '#26264a', 2.6); if (!o.webbed) { oval(9, -44, 9, 5, 0, '#ffffff', 0); } poly('#ffc83a', 2, [[20, -56], [40, -48 + (o.laugh ? -3 : 0)], [20, -46]]); if (o.laugh) poly('#ff9a2a', 1.6, [[19, -46], [33, -41], [19, -41]]);
    K.inkRect(-4, -60, 26, 10, '#e8222e', 1.8); for (const q of [6, 16]) { ball(q, -55, 4.4, '#ffffff', 1.2); ctx.fillStyle = INK; circle(q + 1.4, -55 + (o.webbed ? 1.5 : 0), 2); ctx.fill(); } poly('#e8222e', 1.4, [[-4, -56], [-16, -62 + lg * 2], [-14, -52 + lg * 2]]); oval(6, -65, 13, 5.5, -0.12, '#3a8bff', 2); poly('#3a8bff', 1.8, [[-3, -67], [4, -77], [16, -74], [18, -66]]);
    if (o.sack !== false && !o.webbed) { ctx.save(); ctx.translate(-16, -46 + lg); oval(-9, -4, 21, 19, 0.2, '#e8a050', 2.6); K.dotFade(-30, 12, -4, 14, '#a8602a', 6, 0.6); bar('#ffffff', 3, [[2, -14], [10, -4]]); K.word('$', -9, -3, 21, '#ffe14a', { lw: 4.5 }); for (const [a, b, c] of [[-20, -22, '#7af0ff'], [-6, -26, '#ff5ab4'], [4, -20, '#5ff07a']]) poly(c, 1.4, [[a, b - 6], [a + 6, b], [a, b + 7], [a - 6, b]]); ctx.restore(); }
    ctx.restore();
  };
  R.jewel = (x, y, col, t) => { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 3); const c = ['#7af0ff', '#ff5ab4', '#5ff07a', '#ffe14a'][col % 4]; poly(c, 2.4, [[-9, -13], [9, -13], [16, -4], [0, 15], [-16, -4]]); poly('rgba(255,255,255,0.75)', 0, [[-7, -11], [1, -11], [-4, -4], [-13, -4]]); line(INK, 1.4, [[-15, -4], [15, -4]]); line(INK, 1.2, [[-6, -4], [0, 13], [6, -4]]); const u = (t * 0.7 + x * 0.01) % 1; if (u < 0.3) { ctx.fillStyle = '#ffffff'; K.star(9, -12, 9 * Math.sin(u / 0.3 * Math.PI), 2.4, u * 3); ctx.fill(); } ctx.restore(); };

  /* ---------- the Magpie's airship: x, y = the floor of the nest under it ---------- */
  R.airship = (x, y, t, o = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.1) * 0.02);
    for (const q of [-1, 1]) { ctx.save(); ctx.translate(-178, -112 + q * 26); ctx.restore(); }
    ctx.save(); ctx.translate(-206, -118); for (let q = 0; q < 2; q++) oval(0, 0, 5, 44 * Math.abs(Math.sin(t * 22 + q * 1.6)) + 5, 0, '#ffe0a0', 2); ball(0, 0, 8, '#ffb02e', 2); ctx.restore();
    pic('ship', 0, 0, [-206, -214, 236, 34], () => {
      for (const [a, b] of [[-54, -30], [54, 30], [-16, -10], [16, 10]]) line(INK, 3, [[a, -66], [b, -8]]);
      poly('#e8222e', 3, [[-150, -150], [-204, -196], [-196, -120], [-204, -46], [-146, -88]]); const env = () => { ctx.beginPath(); ctx.ellipse(10, -124, 178, 70, 0, 0, TAU); }; env(); K.inkFill('#26264a', 3.6); ctx.save(); env(); ctx.clip(); ctx.beginPath(); ctx.ellipse(30, -96, 178, 46, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); K.dotFade(-170, 200, -100, -54, '#8fa6d8', 9, 0.7); ctx.fillStyle = '#3a5ae0'; ctx.fillRect(-90, -200, 16, 160); ctx.fillStyle = '#5a7aff'; ctx.beginPath(); ctx.ellipse(-20, -168, 110, 12, -0.03, 0, TAU); ctx.fill(); ctx.restore();
      poly('#ffc83a', 3, [[176, -146], [234, -120], [178, -100]]); line(INK, 3, [[182, -122], [226, -119]]); K.inkRect(96, -162, 76, 26, '#e8222e', 2.6); for (const q of [120, 150]) { ball(q, -149, 10, '#ffffff', 2); ctx.fillStyle = INK; circle(q + 4, -148, 4.6); ctx.fill(); } K.word('Finders keepers', -4, -92, 21, '#e8222e', { lw: 0 });
      ctx.beginPath(); ctx.moveTo(-62, -14); ctx.quadraticCurveTo(-52, 30, 0, 30); ctx.quadraticCurveTo(52, 30, 62, -14); ctx.closePath(); K.inkFill('#c8803a', 3); ctx.lineCap = 'round'; for (let q = 0; q < 26; q++) { const a = -56 + h(q) * 104, b = -8 + h(q + 7) * 28, l = 14 + h(q + 3) * 16, e = (h(q + 5) - 0.5) * 0.9; line(q % 3 ? '#8a4a1a' : '#ffc07a', 3, [[a, b], [a + Math.cos(e) * l, b + Math.sin(e) * l]]); } ctx.lineCap = 'butt';
    }, 1.45);
    if (o.lamp !== false) { ball(40, 22, 9, o.lit ? '#fff6a0' : '#8a8aa0', 2.2); }
    ctx.restore();
  };
  R.web = (x0, y0, x1, y1, t, sag = 0) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag; ctx.lineCap = 'round'; for (const [c, w] of [[INK, 8.5], ['#ffffff', 4.6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); } const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 17), ux = (x1 - x0) / L, uy = (y1 - y0) / L; ctx.strokeStyle = '#8fb4f0'; ctx.lineWidth = 1.8; ctx.beginPath(); for (let k = 1; k < n; k++) { const u = k / n, x = K.lerp(x0, x1, u), y = K.lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag * 0.5; ctx.moveTo(x - uy * 3 - ux * 3, y + ux * 3 - uy * 3); ctx.lineTo(x + uy * 3 + ux * 3, y - ux * 3 + uy * 3); } ctx.stroke(); ctx.lineCap = 'butt'; };
  R.splat = (x, y, s = 1) => { ctx.lineCap = 'round'; for (const [c, w] of [[INK, 7], ['#ffffff', 3.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + 0.3, r = (15 + h(k) * 8) * s; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.stroke(); } ctx.lineWidth = 1.8; ctx.strokeStyle = '#8fb4f0'; circle(x, y, 9 * s); ctx.stroke(); ctx.lineCap = 'butt'; };
})();
