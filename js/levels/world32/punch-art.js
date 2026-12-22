/* Pip & Bo - 32-4 Power Punch Showdown: the pictures (Dec 2026). The rules are in power-punch-showdown.js.

   HEROCITY.punchArt: five arenas, a new one every round: 0 the title fight on the roof under a giant PIP vs BO billboard, 1 the
   deck of the hero blimp over the clouds at noon, 2 the roofs of the Sunset Express, 3 the wrecking yard in a thunderstorm,
   4 the moon. back(k, t) the sky and the far scenery, floor(ar, t) what you fight on, plat(q, t) the ledges, crowd(ar, t, joy)
   the animals who watch, plus the wrecking ball, the low signal and the front layer. Comic style: ink, flat colour,
   printed dots. Everything is under Lens.apply; still things are painted once (Lens.pic). */
'use strict';

(() => {
  const K = HEROCITY, INK = K.INK, TAU = Math.PI * 2, A = K.subwayArt, RA = K.roofArt, R = K.punchArt = {}, h = K.hash;
  const mod = (a, n) => ((a % n) + n) % n;
  const line = (col, w, pts) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  const bar = (col, w, pts) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(INK, w + 4.5, pts); line(col, w, pts); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; };
  const poly = (col, lw, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const ball = (x, y, r, col, lw = 1.2) => { circle(x, y, r); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const oval = (x, y, a, b, rot, col, lw = 1.4) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, rot, 0, TAU); if (lw) K.inkFill(col, lw); else { ctx.fillStyle = col; ctx.fill(); } };
  const pic = (key, x, y, box, fn, k = 1.35) => Lens.pic('w32p' + key, x, y, box, c => K.onto(c, fn), k);
  const bands = list => { ctx.fillStyle = list[0][1]; ctx.fillRect(0, 0, W, H); for (const [y, col, f] of list.slice(1)) { ctx.fillStyle = col; ctx.fillRect(0, y, W, H - y); K.dotFade(0, W, y - f, y, col, 11, 0.74, 0); } };
  const rays = (x, y, n, r, col, w) => { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * r, y + Math.sin(a - w) * r); ctx.lineTo(x + Math.cos(a + w) * r, y + Math.sin(a + w) * r); } ctx.fill(); };
  const stars = (n, y1, big) => { for (let i = 0; i < n; i++) { const x = h(i) * W, y = 6 + h(i + 50) * y1, s = 1.5 + h(i + 3) * big; ctx.fillStyle = i % 7 ? '#ffffff' : '#ffe14a'; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); } };
  const cloud = (x, y, s, fill, dot) => { const p = () => { K.cloudBlob(x, y, [[0, 0, 26 * s], [36 * s, -12 * s, 34 * s], [80 * s, -4 * s, 28 * s], [114 * s, 6 * s, 18 * s], [-28 * s, 8 * s, 17 * s]]); ctx.rect(x - 42 * s, y + 6 * s, 172 * s, 18 * s); }; p(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.save(); p(); ctx.clip(); K.dotFade(x - 60 * s, x + 150 * s, y - 8 * s, y + 28 * s, dot, 7, 0.7); ctx.restore(); };
  const clip = (path, fn) => { ctx.save(); path(); ctx.clip(); fn(); ctx.restore(); };

  /* ---------- the skies ---------- */
  const SKY = [
    () => { bands([[0, '#0c1250'], [120, '#24309c', 100], [230, '#c8285a', 110], [330, '#ff6a3a', 90], [410, '#ffc04a', 60]]); stars(34, 170, 3.4); },
    () => { bands([[0, '#1f7af0'], [120, '#4aa4ff', 100], [240, '#8accff', 110], [350, '#d6f2ff', 90]]); rays(170, 96, 20, 900, 'rgba(255,255,255,0.22)', 0.06); ball(170, 96, 54, '#fff3a0', 2.6); clip(() => circle(170, 96, 53), () => K.dotFade(110, 230, 96, 150, '#ffb84a', 8, 0.68)); },
    () => { bands([[0, '#7a1a5a'], [90, '#d8304a', 80], [180, '#ff6a2e', 90], [290, '#ffb03a', 90], [380, '#ffe88a', 60]]); rays(480, 350, 26, 900, 'rgba(255,240,150,0.3)', 0.05); ball(480, 350, 128, '#ffe14a', 3); clip(() => circle(480, 350, 127), () => { K.dotFade(340, 620, 330, 470, '#ff7a2e', 11, 0.72); ctx.fillStyle = '#ff7a2e'; for (let i = 0; i < 5; i++) ctx.fillRect(340, 372 + i * 19, 290, 3 + i * 2.4); }); },
    () => { bands([[0, '#0c2a3e'], [120, '#175468', 100], [240, '#2a8a8c', 110], [360, '#8ad0a8', 90]]); for (let i = 0; i < 9; i++) cloud(-40 + i * 128, 34 + h(i) * 40, 1.05 + h(i + 4) * 0.4, '#2a4a62', '#0c2234'); for (let i = 0; i < 7; i++) cloud(-90 + i * 170, 96 + h(i + 9) * 34, 0.8 + h(i + 2) * 0.4, '#3f7080', '#17404e'); },
    () => {
      bands([[0, '#050818'], [200, '#0c1a4a', 160], [380, '#1f3f8a', 130]]); stars(90, 400, 4.4);
      ball(716, 168, 134, 'rgba(120,200,255,0.24)', 0); ball(716, 168, 112, '#2a8af0', 3.4); clip(() => circle(716, 168, 110), () => { for (const [x, y, a, b, r] of [[-46, -46, 42, 24, 0.4], [-14, -16, 24, 34, -0.3], [52, 8, 40, 30, 0.7], [-60, 50, 32, 22, 0.1], [36, 78, 36, 16, -0.2], [66, -62, 24, 14, 0.3]]) oval(716 + x, 168 + y, a, b, r, '#3fc46a', 2.2); ctx.lineCap = 'round'; for (const [x, y, l] of [[-90, -10, 60], [10, 44, 70], [20, -78, 44], [-40, 82, 50]]) line('#ffffff', 9, [[716 + x, 168 + y], [716 + x + l, 168 + y - 5]]); ctx.lineCap = 'butt'; K.dotFadeX(50, 290, 730, 826, '#0a2a7a', 11, 0.74); });
      ball(146, 116, 30, '#ffb03a', 2.6); clip(() => circle(146, 116, 29), () => K.dotFadeX(80, 150, 146, 178, '#c8501e', 7, 0.7)); ctx.save(); ctx.translate(146, 116); ctx.rotate(-0.35); for (const [c, w] of [[INK, 9], ['#ffe9a8', 4.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, 56, 13, 0, 0.35, Math.PI - 0.35); ctx.stroke(); } ctx.restore();
    },
  ];
  const CITY = [
    { far: [['#7a2a8a'], ['#8a2a6a']], mid: [['#2a3ab0', '#18226e'], ['#a82a6a', '#6e1444'], ['#1f6aa0', '#0f3f66']], near: [['#161f6a', '#0c1242', '#7ab0ff'], ['#5a1244', '#34082a', '#ff9ac0'], ['#0f4f6a', '#08303f', '#5fe0d8']], win: '#ffe14a' },
    { far: [['#b0d8ff'], ['#c4e4ff']], mid: [['#ff9a8a', '#e06a5a'], ['#7ab0f8', '#4a80d8'], ['#ffd07a', '#e0a040']], near: [['#e8604a', '#b03a30', '#ffd0c0'], ['#3a7ad8', '#2250a0', '#b0d8ff']], win: '#ffffff' },
    { far: [['#e0503a'], ['#c83a4a']], mid: [['#a82a4a', '#6e1430'], ['#c8401e', '#8a240e'], ['#7a2a6a', '#4a1440']], near: [['#4a1440', '#2a0826', '#ff8a5a'], ['#6e1a2a', '#40101a', '#ffb04a']], win: '#ffe14a' },
  ];
  R.back = (k, t) => {
    const V = Lens.view(), P = CITY[k]; K.still('psky' + k, SKY[k]);
    const layer = (key, cx, y0, y1, w, base, a, b, cols, i, st, lw, det, loop) => K.tiles(key + k, cx, y0, y1, w, 2, (m, x0) => K.cityLayer(x0, 0, 1, base, a, b, cols, P.win, i, st, lw, det, { loop }), 1.2);
    if (k === 0) {
      K.beams(20, t); K.beams(420, t + 2.6); K.skyLife(60, t, { mode: 'night' });
      layer('pfar', 0, 110, 470, 900, 430, 130, 240, P.far, 1, 90, 1, false, 20); layer('pmid', 60, 130, 500, 960, 455, 110, 220, P.mid, 2, 120, 1.5, false, 16); layer('pnear', 150, 200, H + 20, 900, 500, 90, 190, P.near, 3, 150, 2.2, true, 12);
      for (let i = 0; i < 3; i++) { const u = (t * 0.42 + i * 0.37) % 1.5; if (u < 1) K.bridgeArt.firework([90, 868, 250][i] + (h(Math.floor(t * 0.42 + i * 0.37)) - 0.5) * 60, 110 + i * 26, u, ['#ffe14a', '#5ff08a', '#ff5ac8'][i], i); }
    } else if (k === 1) {
      layer('pfar', t * 8, 220, 560, 900, 540, 120, 230, P.far, 1, 90, 1, false, 20);
      K.tiles('pcl1', t * 12, 120, 330, 960, 2, m => { for (let i = 0; i < 3; i++) cloud(60 + i * 310 + h(m * 7 + i) * 50, 190 + h(m + i * 3) * 80, 0.8 + h(i + m * 5) * 0.4, '#ffffff', '#8ac4ff'); }, 1.2);
      plane(mod(-t * 46, 1500) - 220, 118 + Math.sin(t) * 5, t); for (let i = 0; i < 2; i++) hab(mod(i * 640 + 300 - t * 9, 1200) - 110, 240 + i * 44 + Math.sin(t * 0.8 + i * 2) * 8, 0.7 + i * 0.16, i);
      layer('pmid', t * 20, 280, 600, 960, 600, 120, 250, P.mid, 2, 120, 1.5, false, 16);
      K.tiles('pcl2', t * 34, 330, 560, 960, 2, m => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 490, 960, 80); for (let i = 0; i < 5; i++) cloud(20 + i * 192 + h(m * 3 + i) * 30, 462 + h(m + i) * 26, 1.15 + h(i + m) * 0.4, '#ffffff', '#9ad0ff'); }, 1.2);
    } else if (k === 2) {
      layer('pfar', t * 26, 160, 470, 900, 440, 100, 210, P.far, 1, 90, 1, false, 20); K.skyLife(40, t, { mode: 'dusk' }); layer('pmid', t * 80, 170, 500, 960, 470, 90, 200, P.mid, 2, 120, 1.5, false, 16);
      // the river and the far side of the bridge rush by
      ctx.fillStyle = '#c8301e'; ctx.fillRect(-60, 452, W + 120, 110); for (let i = 0; i < 16; i++) { const x = mod(i * 91 - t * (120 + i % 4 * 40), 1100) - 80, y = 460 + (i * 37) % 70; line('#ffd04a', 3, [[x, y], [x + 40 + i % 3 * 24, y]]); }
      const s = t * 300, S = 480; ctx.lineJoin = 'round'; for (let i = Math.floor((s + V.x - 60) / S); i <= Math.ceil((s + V.x + V.w) / S); i++) { const x = i * S - s; pic('truss', x, 0, [-26, 60, S + 28, 470], () => { for (const [q, w] of [[INK, 11], ['#7a1a3a', 6]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 100); ctx.quadraticCurveTo(S / 2, 520, S, 100); ctx.stroke(); } for (let j = 1; j < 12; j++) { const u = j / 12, y = 100 * (1 - u) * (1 - u) + 1040 * u * (1 - u) + 100 * u * u; line(INK, 3.4, [[u * S, y], [u * S, 440]]); } K.inkRect(-13, 74, 26, 390, '#a8243a', 3); K.dotFadeX(80, 460, 0, 13, '#5a0f2a', 6, 0.7); K.inkRect(-19, 66, 38, 14, '#ff9a4a', 2.6); K.inkRect(-14, 432, S + 28, 14, '#a8243a', 3); }, 1.1); }
    } else if (k === 3) {
      const f = R.flash(t); if (f > 0) { ctx.globalAlpha = f * 0.35; ctx.fillStyle = '#d6fff0'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.globalAlpha = 1; bolt(170 + h(Math.floor(t / 5.3)) * 620, f); }
      for (let i = 0; i < 2; i++) K.crane([120, 700][i], 480, 330 + i * 46, t, i); K.tiles('psite', 60, 150, H + 20, 900, 2, (m, x0) => RA.site(m, x0), 1.2);
      ctx.fillStyle = '#0c2a3e'; ctx.globalAlpha = 0.5; ctx.fillRect(-60, 470, W + 120, 130); ctx.globalAlpha = 1; K.dotFade(-60, W + 60, 400, 470, '#0c2a3e', 10, 0.6);
    } else {
      const u = (t * 0.045) % 1; rocket(-90 + u * 1160, 330 - Math.sin(u * Math.PI) * 250, -Math.cos(u * Math.PI) * 0.7 + Math.PI / 2, t);
      const ridge = (key, y, amp, col, dot, lw) => pic(key, 0, 0, [-70, y - amp - 20, W + 70, H + 30], () => { const p = () => { ctx.beginPath(); ctx.moveTo(-60, H + 26); for (let i = 0; i <= 18; i++) { const x = -60 + i * 60; ctx.quadraticCurveTo(x - 30, y - h(i + amp) * amp - 12, x, y - h(i * 3 + amp) * amp); } ctx.lineTo(W + 60, H + 26); ctx.closePath(); }; p(); K.inkFill(col, lw); clip(p, () => { K.dotFade(-60, W + 60, y - amp * 0.4, y + 90, dot, 9, 0.7); for (let i = 0; i < 9; i++) oval(-20 + i * 122 + h(i) * 40, y + 20 + h(i + amp) * 50, 20 + h(i + 5) * 16, 6 + h(i) * 4, 0, dot, 1.6); }); });
      ridge('ridge1', 400, 70, '#7a8ad8', '#4a58a8', 2); base(150, 424, t); base(842, 430, t + 2); ridge('ridge2', 468, 36, '#a8b4e8', '#6a78c0', 2.6);
      pic('flag', 300, 462, [-10, -84, 66, 6], () => { bar('#ffffff', 3, [[0, 0], [0, -76]]); poly('#e8222e', 2.4, [[2, -76], [56, -70], [54, -36], [2, -40]]); K.word('P+B', 28, -56, 17, '#ffe14a', { lw: 3.5 }); });
    }
  };
  R.flash = t => { const u = mod(t, 5.3); return u < 0.12 ? 1 : u < 0.2 ? 0.2 : u < 0.5 ? 1 - (u - 0.2) / 0.3 : 0; };
  const bolt = (x, a) => { ctx.globalAlpha = a; const p = [[x, 40]]; for (let i = 1; i < 8; i++) p.push([x + (h(i + Math.floor(x)) - 0.5) * 90, 40 + i * 46]); ctx.lineJoin = 'miter'; line(INK, 13, p); line('#ffe14a', 8, p); line('#ffffff', 3, p); ctx.globalAlpha = 1; };
  function plane(x, y, t) { ctx.save(); ctx.translate(x, y); pic('plane', 0, 0, [-60, -34, 330, 34], () => { line(INK, 2, [[46, 0], [84, -4]]); K.inkRect(84, -18, 236, 32, '#fff6d8', 2.6); K.word('Fight! Fight! Fight!', 202, -2, 21, '#e8222e', { lw: 0 }); poly('#e8222e', 2.6, [[-46, -2], [-30, -13], [34, -10], [50, -26], [54, -2], [40, 10], [-30, 12]]); oval(0, 2, 30, 7, 0.06, '#ffe14a', 2.2); ball(-14, -11, 9, '#9fe8ff', 2); }); oval(-50, 0, 3.5, 20 * Math.abs(Math.sin(t * 30)) + 4, 0, '#ffffff', 1.6); ctx.restore(); }
  function hab(x, y, s, i) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); pic('hab' + i, 0, 0, [-64, -90, 64, 92], () => { const c = [['#ff5a4a', '#ffe14a'], ['#2fc45a', '#ffffff']][i], env = () => { ctx.beginPath(); ctx.moveTo(-18, 52); ctx.bezierCurveTo(-76, 0, -62, -82, 0, -82); ctx.bezierCurveTo(62, -82, 76, 0, 18, 52); ctx.closePath(); }; env(); K.inkFill(c[0], 3); clip(env, () => { ctx.fillStyle = c[1]; for (const q of [-44, 0, 44]) { ctx.beginPath(); ctx.ellipse(q * 0.8, -16, 11, 74, q * 0.004, 0, TAU); ctx.fill(); } K.dotFadeX(-90, 60, 10, 60, 'rgba(20,18,28,0.4)', 8, 0.6); }); line(INK, 2, [[-16, 52], [-10, 68]]); line(INK, 2, [[16, 52], [10, 68]]); K.inkRect(-13, 66, 26, 18, '#c8702a', 2); }, 1); ctx.restore(); }
  function rocket(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); for (let i = 0; i < 4; i++) { const u = (t * 2 + i / 4) % 1; ctx.globalAlpha = 1 - u; ball(Math.sin(i * 3) * 5, 40 + u * 60, 6 + u * 10, i % 2 ? '#ffffff' : '#ffe14a', 1.6); } ctx.globalAlpha = 1; pic('rocket', 0, 0, [-26, -48, 26, 48], () => { poly('#ff7a2e', 2, [[-8, 28], [0, 46], [8, 28]]); for (const q of [-1, 1]) poly('#e8222e', 2.2, [[q * 10, 6], [q * 23, 30], [q * 9, 26]]); ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(20, -14, 11, 28); ctx.lineTo(-11, 28); ctx.quadraticCurveTo(-20, -14, 0, -46); K.inkFill('#ffffff', 2.6); poly('#e8222e', 0, [[0, -44], [9, -26], [-9, -26]]); ball(0, -8, 7, '#7af0ff', 2.2); }); ctx.restore(); }
  function base(x, y, t) { pic('base', x, y, [-96, -88, 96, 8], () => { K.inkRect(-90, -26, 180, 30, '#d6dcff', 2.6); for (const [q, r] of [[-38, 44], [40, 34]]) { ctx.beginPath(); ctx.arc(q, -24, r, Math.PI, 0); ctx.closePath(); K.inkFill('#ffffff', 2.8); clip(() => { ctx.beginPath(); ctx.arc(q, -24, r - 1, Math.PI, 0); ctx.closePath(); }, () => K.dotFadeX(-90, -20, q, q + r, '#8a98d8', 7, 0.7)); ctx.beginPath(); ctx.arc(q, -26, r * 0.62, Math.PI, 0); ctx.closePath(); K.inkFill('#ffe68a', 2.2); } A.critter(3, 'calm', -46, -26, 0.62); A.critter(8, 'calm', -28, -26, 0.62); A.critter(14, 'calm', 40, -26, 0.6); for (const q of [-70, -30, 10, 50]) K.inkRect(q, -16, 18, 10, '#7af0ff', 1.6); }); const on = Math.sin(t * 4) > 0; bar('#d6dcff', 2.4, [[x + 40, y - 60], [x + 40, y - 84]]); ball(x + 40, y - 88, 5, on ? '#ff3b30' : '#7a1a1a', 1.6); }

  /* ---------- the crowd: animals who watch and cheer ---------- */
  const fan = (i, x, y, s, t, joy, helm) => {
    const hop = joy ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 12 : Math.sin(t * 2 + i) * 1.5, m = joy ? 'joy' : 'calm'; pic('fan' + i % 16 + m + s, x, y - hop, [-26 * s, -62 * s, 26 * s, 8 * s], () => A.critter(i, m, 0, 0, s));
    if (helm) { ctx.globalAlpha = 0.3; ball(x, y - hop - 24 * s, 21 * s, '#bff0ff', 0); ctx.globalAlpha = 1; for (const [c, w] of [[INK, 4], ['#ffffff', 1.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; circle(x, y - hop - 24 * s, 21 * s); ctx.stroke(); } }
    if (joy && i % 3 === 0) { const w = Math.sin(t * 12 + i) * 0.35; ctx.save(); ctx.translate(x + 12 * s, y - hop - 30 * s); ctx.rotate(w); const c = PCOL[i % 2]; bar('#ffffff', 2.4, [[0, 0], [0, -30]]); poly(c, 1.8, [[1, -30], [26, -23], [1, -14]]); ctx.restore(); }
  };
  R.crowd = (ar, t, joy) => {
    const k = ar.k;
    if (k === 0) for (const [bx, w, y, sd] of [[-20, 112, 392, 1], [868, 120, 378, 40]]) { RA.house({ x0: bx, x1: bx + w, top: y, seed: sd % 7 + 2 }, 0); for (let i = 0; i < 4; i++) fan(sd + i * 3, bx + 16 + i * 26, y - 4, 0.95, t, joy); }
    else if (k === 3) for (const [bx, w, y, sd] of [[-30, 124, 372, 5], [866, 130, 390, 22]]) { RA.house({ x0: bx, x1: bx + w, top: y, seed: sd }, 2); for (let i = 0; i < 4; i++) { fan(sd + i * 5, bx + 18 + i * 28, y - 6, 0.95, t, joy); ctx.beginPath(); ctx.arc(bx + 18 + i * 28, y - 6 - 30 - (joy ? Math.abs(Math.sin(t * 9 + (sd + i * 5) * 1.7)) * 12 : 0), 13, Math.PI, 0); ctx.closePath(); K.inkFill('#ffe14a', 2); } }
    else if (k === 4) for (let i = 0; i < 9; i++) fan(i * 5 + 2, i < 5 ? 14 + i * 29 : 838 + (i - 5) * 32, 486 - (i % 2) * 14, 0.9, t, joy, true);
    else if (k === 1) for (const [x, y, i] of [[70, 330, 3], [890, 300, 9]]) { const b = Math.sin(t * 1.1 + i) * 10; pic('gondola', x, y + b, [-52, -138, 52, 42], () => { for (const q of [-30, 30]) line(INK, 3, [[q, 6], [q * 0.8, -62]]); const e = () => { ctx.beginPath(); ctx.ellipse(0, -96, 50, 38, 0, 0, TAU); }; e(); K.inkFill('#ffb02e', 3); clip(e, () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, -140, 28, 90); K.dotFade(-50, 50, -92, -56, '#c8601e', 7, 0.7); }); }, 1.35); fan(i, x - 16, y + b + 8, 0.85, t, joy); fan(i + 4, x + 16, y + b + 8, 0.85, t, joy); pic('basket', x, y + b, [-42, -8, 42, 40], () => { K.inkRect(-36, -2, 72, 36, '#c8702a', 2.6); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; for (let q = -30; q < 34; q += 10) line(INK, 1.4, [[q, 0], [q, 34]]); K.inkRect(-40, -6, 80, 9, '#ffd07a', 2.2); }); }
  };

  /* ---------- what you fight on ---------- */
  const lamp = (x, y, t, d) => { const on = Math.sin(t * 5 + d) > 0; K.inkRect(x - 2.5, y - 16, 5, 16, '#ffffff', 1.4); if (on) K.spikes(x, y - 19, 14, '#ff3b30', t, 8); ball(x, y - 19, 5, on ? '#ff5a4a' : '#7a1a14', 1.8); };
  const post = (x, y, col) => { K.inkRect(x - 6, y - 40, 12, 42, col, 2.4); K.inkRect(x - 9, y - 46, 18, 9, '#ffe14a', 2.2); };
  const FLOOR = [
    (ar, t) => { RA.house({ x0: ar.L, x1: ar.R, top: ar.GY, seed: 4 }, 0); K.inkRect(ar.L - 4, ar.GY - 1, ar.R - ar.L + 8, 9, '#3a5ae0', 2.4); ctx.fillStyle = '#fff3a8'; ctx.fillRect(ar.L - 3, ar.GY, ar.R - ar.L + 6, 3); },
    (ar, t) => {
      for (const q of [-1, 1]) { const x = 480 + q * 372, y = 512; oval(x + q * 36, y, 5, 34 * Math.abs(Math.sin(t * 24 + q)) + 5, 0, '#ffffff', 2); bar('#ffb02e', 8, [[x, y], [x + q * 32, y]]); }
      pic('blimp', 480, 440, [-470, -110, 470, 112], () => {
        poly('#ffb02e', 3.4, [[-330, 60], [-462, -96], [-398, -100], [-290, 6]]); poly('#ffb02e', 3.4, [[-330, 70], [-450, 108], [-300, 108]]); const e = () => { ctx.beginPath(); ctx.ellipse(0, 122, 404, 132, 0, 0, TAU); }; e(); K.inkFill('#e8322e', 4);
        clip(e, () => { ctx.fillStyle = '#ffffff'; for (const q of [-230, 0, 230]) { ctx.beginPath(); ctx.moveTo(q - 46, -20); ctx.quadraticCurveTo(q * 1.22 - 58, 60, q * 1.3 - 60, 130); ctx.lineTo(q * 1.3 + 60, 130); ctx.quadraticCurveTo(q * 1.22 + 58, 60, q + 46, -20); ctx.closePath(); K.inkFill('#ffffff', 2.4); } K.dotFade(-410, 410, 40, 120, 'rgba(120,16,40,0.7)', 10, 0.72); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-40, 16, 300, 7, 0, 0, TAU); ctx.fill(); });
        K.word('Pip', -116, 62, 58, '#ffe14a', { lw: 8, shadow: 4 }); K.word('Bo', 118, 62, 58, '#5ab8ff', { lw: 8, shadow: 4 }); K.star(0, 58, 34, 15, 0); K.inkFill('#ffe14a', 3);
        for (let x = -326; x < 326; x += 54) K.inkRect(x, -3, 52, 13, ['#e8b060', '#d89a48', '#f0c078'][Math.abs(x / 54 | 0) % 3], 2); ctx.fillStyle = '#fff3a8'; ctx.fillRect(-328, -2, 654, 3); for (let x = -310; x < 320; x += 62) bar('#ffffff', 2.4, [[x, 10], [x, 20]]);
      });
    },
    (ar, t) => {
      ctx.fillStyle = '#4a1024'; ctx.fillRect(-60, 520, W + 120, 60); for (let i = 0; i < 22; i++) { const x = mod(i * 52 - t * 760, 1144) - 90; K.inkRect(x, 522, 30, 12, '#a8542a', 1.6); } line(INK, 8, [[-60, 520], [W + 60, 520]]); line('#ffd8b0', 3, [[-60, 520], [W + 60, 520]]);
      const j = Math.sin(t * 31) * 0.7; ctx.save(); ctx.translate(0, j); for (let i = 0; i < 5; i++) K.inkRect(472 + i * 4 - 2, 448, 4, 60, i % 2 ? '#3a3a4a' : '#6a6a80', 1.4);
      for (const [x0, i] of [[ar.L, 0], [484, 1]]) { const w = (ar.R - ar.L) / 2 - 4;
        pic('car' + i, x0, 440, [-10, -10, w + 12, 88], () => { for (const q of [50, 92, w - 92, w - 50]) { ball(q, 74, 12, '#3a3a4a', 2.6); ball(q, 74, 4.5, '#ffe14a', 1.4); } K.inkRect(0, 8, w, 62, '#ffffff', 3); ctx.fillStyle = '#19a89a'; ctx.fillRect(2, 48, w - 4, 11); ctx.fillStyle = '#0f6e66'; ctx.fillRect(2, 59, w - 4, 4); K.dotFade(2, w - 2, 50, 69, 'rgba(20,18,28,0.35)', 6, 0.6); for (let q = 14, n = 0; q < w - 40; q += 47, n++) { ctx.beginPath(); rr(q, 17, 36, 27, 6); K.inkFill('#ffd86a', 2.4); clip(() => { ctx.beginPath(); rr(q + 1, 18, 34, 25, 5); }, () => A.critter(n * 3 + i * 7, n % 3 ? 'calm' : 'scared', q + 18, 47, 0.62)); } K.inkRect(-4, -1, w + 8, 12, '#e8442e', 2.8); ctx.fillStyle = '#ffd0a0'; ctx.fillRect(-2, 0, w + 4, 3); for (let q = 10; q < w - 4; q += 22) { ctx.fillStyle = INK; circle(q, 7, 1.4); ctx.fill(); } }); }
      K.inkRect(ar.L + 118, 488, 150, 21, '#ffe14a', 2.2); K.word('Sunset Express', ar.L + 193, 499, 17, '#e8222e', { lw: 0 }); ctx.restore();
    },
    (ar, t) => { RA.house({ x0: ar.L, x1: ar.R, top: ar.GY, seed: 8 }, 2); ctx.globalAlpha = 0.85; for (let i = 0; i < 9; i++) { const u = (t * 1.9 + i * 0.37) % 1, x = ar.L + 20 + h(i + Math.floor(t * 1.9 + i * 0.37) * 5) * (ar.R - ar.L - 40); ctx.strokeStyle = '#d6fff0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, ar.GY - 2, 3 + u * 9, 1 + u * 3, 0, Math.PI, 0); ctx.stroke(); } ctx.globalAlpha = 1; },
    (ar, t) => { const w = ar.R - ar.L; pic('moon', ar.L, 440, [-14, -8, w + 14, 116], () => { const p = () => { ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(w + 6, 0); ctx.quadraticCurveTo(w + 12, 26, w - 26, 42); ctx.lineTo(w - 50, 78); ctx.lineTo(w - 110, 88); ctx.lineTo(w - 150, 114); ctx.lineTo(150, 114); ctx.lineTo(96, 84); ctx.lineTo(46, 74); ctx.lineTo(24, 40); ctx.quadraticCurveTo(-12, 24, -6, 0); ctx.closePath(); }; p(); K.inkFill('#e8ecff', 4); clip(p, () => { K.dotFade(-10, w + 10, 14, 90, '#8a98e0', 10, 0.8); ctx.fillStyle = '#fffbe0'; ctx.fillRect(-8, 0, w + 16, 6); for (const [x, y, a] of [[80, 24, 30], [210, 44, 40], [330, 22, 22], [430, 52, 46], [560, 24, 30], [150, 70, 20], [300, 88, 26], [510, 86, 22]]) { oval(x, y, a, a * 0.36, 0, '#8a98e0', 2.4); oval(x + 2, y + a * 0.09, a * 0.8, a * 0.22, 0, '#5a68b8', 0); } }); }); },
  ];
  R.floor = (ar, t) => {
    FLOOR[ar.k](ar, t);
    if (ar.k === 0) { post(ar.L + 2, ar.GY, '#e8222e'); post(ar.R - 2, ar.GY, '#2e8bff'); } lamp(ar.L + (ar.k ? 6 : 18), ar.GY, t, 0); lamp(ar.R - (ar.k ? 6 : 18), ar.GY, t, 1.6);
  };
  // the giant billboard (arena 0): its top edge is a ledge
  R.billboard = (q, gy, t) => {
    const x0 = 344, w = 272, y = q.y + 12, bh = 118; for (const x of [x0 + 34, x0 + w - 34]) { K.inkRect(x - 6, y + bh - 4, 12, gy - y - bh + 4, '#8a98b8', 2.4); } for (const e of [-1, 1]) bar('#8a98b8', 4, [[480 + e * 100, y + bh], [480 + e * 60, gy]]);
    pic('board', x0, y, [-10, -6, w + 18, bh + 18], () => {
      ctx.fillStyle = INK; ctx.fillRect(7, 7, w, bh); K.inkRect(0, 0, w, bh, '#e8222e', 3.4); K.inkRect(10, 10, w - 20, bh - 20, '#ffe14a', 2.6); clip(() => { ctx.beginPath(); ctx.moveTo(11, 11); ctx.lineTo(w / 2 + 18, 11); ctx.lineTo(w / 2 - 18, bh - 11); ctx.lineTo(11, bh - 11); ctx.closePath(); }, () => { ctx.fillStyle = '#ff8a5a'; ctx.fillRect(0, 0, w, bh); rays(60, 62, 14, 200, '#ffb47a', 0.11); }); clip(() => { ctx.beginPath(); ctx.moveTo(w - 11, 11); ctx.lineTo(w / 2 + 18, 11); ctx.lineTo(w / 2 - 18, bh - 11); ctx.lineTo(w - 11, bh - 11); ctx.closePath(); }, () => { ctx.fillStyle = '#4a98ff'; ctx.fillRect(0, 0, w, bh); rays(w - 60, 62, 14, 200, '#8ac0ff', 0.11); }); line(INK, 5, [[w / 2 + 18, 11], [w / 2 - 18, bh - 11]]);
      K.big(0, 62, 92, 1.75, { face: 1, kit: 'champ' }); K.big(1, w - 62, 92, 1.75, { face: -1, kit: 'champ' }); K.burst(w / 2, bh / 2, 'VS', 0.5, -0.1);
    });
    for (let i = 0; i < 34; i++) { const u = i / 34 * (2 * w + 2 * bh), p = u < w ? [u, 5] : u < w + bh ? [w - 5, u - w] : u < 2 * w + bh ? [2 * w + bh - u, bh - 5] : [5, 2 * w + 2 * bh - u]; ball(x0 + p[0], y + p[1], 3, (i + Math.floor(t * 7)) % 3 ? '#fff3a8' : '#b84a10', 1); }
  };

  /* ---------- the ledges ---------- */
  R.plat = (q, ar, t) => {
    const w = q.x1 - q.x0, x = q.x0, y = q.y;
    if (q.kind === 'sign') R.billboard(q, ar.GY, t);
    if (q.kind === 'walk' || q.kind === 'sign') { if (q.kind === 'walk') pic('legs' + w, x, y, [-6, 0, w + 6, ar.GY - y + 2], () => { const b = ar.GY - y; for (const e of [12, w - 12]) K.inkRect(e - 5, 6, 10, b - 6, '#0f6e8a', 2.2); bar('#19a8c8', 3.4, [[14, 18], [w - 14, b - 12]]); bar('#19a8c8', 3.4, [[w - 14, 18], [14, b - 12]]); }); pic('walk' + w, x, y, [-6, -5, w + 8, 18], () => { K.inkRect(0, 0, w, 10, '#19a8c8', 2.6); ctx.fillStyle = '#fff3a8'; ctx.fillRect(1, 0, w - 2, 3); ctx.fillStyle = INK; for (let e = 6; e < w - 2; e += 8) ctx.fillRect(e, 4, 1.7, 5); clip(() => { ctx.beginPath(); ctx.rect(0, 10, w, 5); }, () => { ctx.fillStyle = '#ffe14a'; ctx.fillRect(0, 10, w, 5); for (let e = -4; e < w; e += 16) poly(INK, 0, [[e, 15], [e + 7, 15], [e + 12, 10], [e + 5, 10]]); }); }); }
    else if (q.kind === 'balloon') { const c = q.x0 + w / 2; oval(c - w * 0.5 - 6, y + 32, 3.5, 15 * Math.abs(Math.sin(t * 26 + x)) + 3, 0, '#ffffff', 1.6); pic('mini' + q.i, c, y, [-w / 2 - 22, -6, w / 2 + 14, 66], () => { poly('#ffe14a', 2.4, [[-w / 2 + 14, 24], [-w / 2 - 18, 6], [-w / 2 - 14, 32], [-w / 2 - 18, 56], [-w / 2 + 14, 40]]); const e = () => { ctx.beginPath(); ctx.ellipse(0, 32, w / 2 + 6, 28, 0, 0, TAU); }, c2 = ['#2fae5a', '#2e8bff', '#ff8a2e'][q.i % 3]; e(); K.inkFill(c2, 3); clip(e, () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-w, 28, w * 2, 9); K.dotFade(-w, w, 34, 60, 'rgba(20,18,40,0.5)', 7, 0.72); }); K.star(0, 32, 15, 6.5, 0); K.inkFill('#ffe14a', 2.2); K.inkRect(-w / 2 + 4, 0, w - 8, 9, '#fff3a8', 2.6); }); }
    else if (q.kind === 'cabin') pic('cabin' + q.i, x, y, [-8, -5, w + 8, ar.GY - y + 3], () => { const b = ar.GY - y; K.inkRect(4, 4, w - 8, b - 4, q.i ? '#2e8bff' : '#ffb02e', 3); K.dotFade(4, w - 4, b * 0.5, b, 'rgba(20,18,28,0.4)', 7, 0.66); for (let e = 14; e < w - 12; e += 13) line(INK, 1.6, [[e, 12], [e, b - 4]]); K.inkRect(w / 2 - 34, b * 0.32, 68, 34, '#ffffff', 2.4); K.word(q.i ? 'Jewels' : 'Pizza', w / 2, b * 0.32 + 18, 21, '#e8222e', { lw: 0 }); K.inkRect(-3, 0, w + 6, 10, '#ffffff', 2.8); ctx.fillStyle = '#fff3a8'; ctx.fillRect(-2, 0, w + 4, 3.4); });
    else if (q.kind === 'drone') { for (const e of [12, w - 12]) { oval(x + e, y + 22, 6 + 19 * Math.abs(Math.sin(t * 40 + e)), 4, 0, '#ffffff', 1.8); bar('#5f6ac0', 5, [[x + e, y + 8], [x + e, y + 19]]); } pic('dplat', x, y, [-6, -5, w + 6, 42], () => { ctx.beginPath(); rr(w / 2 - 30, 4, 60, 28, 12); K.inkFill('#3f4ea8', 2.8); K.dotFade(w / 2 - 28, w / 2 + 28, 16, 31, '#1c2560', 6, 0.7); ball(w / 2, 20, 8, '#ff5a5a', 2.2); K.inkRect(0, 0, w, 9, '#8fa0ff', 2.8); ctx.fillStyle = '#fff3a8'; ctx.fillRect(1, 0, w - 2, 3); }); }
    else if (q.kind === 'girder') { for (const e of [14, w - 14]) { line(INK, 5.5, [[x + e, y], [q.hx, -60]]); line('#ffd07a', 2.4, [[x + e, y], [q.hx, -60]]); } pic('girder' + w, x, y, [-6, -5, w + 6, 24], () => { K.inkRect(0, 0, w, 20, '#ff6a2e', 2.8); ctx.fillStyle = '#fff3a8'; ctx.fillRect(1, 0, w - 2, 3); K.inkRect(0, 5, w, 9, '#c8421a', 1.6); for (let e = 8; e < w; e += 15) { ctx.fillStyle = INK; circle(e, 9.5, 1.8); ctx.fill(); } }); }
    else pic('rock' + q.i + w, x, y, [-10, -6, w + 10, 60], () => { const p = () => { ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(w + 3, 0); ctx.lineTo(w - 8, 20); ctx.lineTo(w * 0.72, 30); ctx.lineTo(w * 0.52, 55); ctx.lineTo(w * 0.3, 34); ctx.lineTo(10, 24); ctx.closePath(); }; p(); K.inkFill('#c8d0ff', 3.2); clip(p, () => { K.dotFade(-4, w + 4, 8, 46, '#6a78c8', 8, 0.8); ctx.fillStyle = '#fffbe0'; ctx.fillRect(-4, 0, w + 8, 4.5); oval(w * 0.3, 14, 13, 4.5, 0, '#7a88d0', 2); oval(w * 0.7, 16, 10, 3.6, 0, '#7a88d0', 2); }); for (const [e, c] of [[0.42, '#7af0ff'], [0.6, '#ff8ae0']]) poly(c, 1.8, [[w * e - 5, 36], [w * e, 24], [w * e + 5, 36], [w * e, 54]]); });
  };

  /* ---------- things that come through ---------- */
  R.ball = (z, t) => { const x = z.x, y = z.y; for (let i = 0; i < 24; i++) { const u = i / 24, cx = K.lerp(z.px, x, u), cy = K.lerp(z.py, y, u); if (cy > -70) { oval(cx, cy, i % 2 ? 4 : 7, 11, Math.atan2(z.px - x, y - z.py), i % 2 ? '#8a98b8' : '#d6e0f0', 2); } } ctx.save(); ctx.translate(x, y); ctx.rotate(z.a * 0.8); pic('ball', 0, 0, [-46, -54, 46, 46], () => { K.inkRect(-9, -50, 18, 16, '#ffb02e', 2.6); ball(0, 0, 38, '#3f4e7a', 4); clip(() => circle(0, 0, 36), () => { K.dotFade(-40, 40, -4, 38, '#141c3a', 8, 0.78); oval(-13, -15, 12, 7, -0.6, '#c8d6ff', 0); }); for (const e of [-1, 1]) { ball(e * 12, -4, 8, '#ffffff', 2); ctx.fillStyle = INK; circle(e * 11, -2, 3.6); ctx.fill(); line(INK, 5, [[e * 21, -16], [e * 4, -9]]); } ctx.beginPath(); ctx.arc(0, 18, 11, Math.PI * 1.1, -0.1 * Math.PI); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); }); ctx.restore(); };
  R.signal = (x, y0, y1, t) => { for (const e of [-24, 24]) { K.inkRect(x + e - 5, -70, 10, y0 + 74, '#d6e0f0', 2.6); } pic('signal', x, y0, [-52, -8, 56, y1 - y0 + 10], () => { const hh = y1 - y0; ctx.fillStyle = INK; ctx.fillRect(-42, 7, 92, hh); K.inkRect(-46, 0, 92, hh, '#ffffff', 3.4); clip(() => { ctx.beginPath(); ctx.rect(-44, 2, 88, hh - 4); }, () => { for (let e = -90; e < 60; e += 34) poly('#e8222e', 0, [[e, hh], [e + 17, hh], [e + 17 + hh * 0.6, 0], [e + hh * 0.6, 0]]); }); K.word('Low!', 0, hh / 2 + 1, 32, '#ffe14a', { lw: 7 }); }); for (let i = 0; i < 5; i++) line(i % 2 ? '#ffffff' : INK, 3, [[x + 58, y0 + 8 + i * 11], [x + 120 + h(i) * 70, y0 + 8 + i * 11]]); };
  R.lane = (y0, y1, t) => { ctx.globalAlpha = 0.24; ctx.fillStyle = '#e8222e'; ctx.fillRect(-60, y0, W + 120, y1 - y0); ctx.globalAlpha = 1; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 90; for (const y of [y0, y1]) { line(INK, 5, [[-60, y], [W + 60, y]]); line('#ffe14a', 2.4, [[-60, y], [W + 60, y]]); } ctx.setLineDash([]); ctx.lineDashOffset = 0; };
  R.shadow = (x, y, t) => { ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 60; for (const [c, w] of [[INK, 6], ['#ffe14a', 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y + 3, 118, 9, 0, 0, TAU); ctx.stroke(); } ctx.setLineDash([]); ctx.lineDashOffset = 0; };
  R.warn = (x, y, t) => { const s = 1 + Math.sin(t * 16) * 0.12; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); poly('#ffe14a', 4, [[0, -36], [36, 28], [-36, 28]]); K.word('!', 0, 6, 46, '#e8222e', { lw: 0 }); ctx.restore(); };

  /* ---------- in front of the fighters ---------- */
  R.front = (k, t) => {
    if (k === 3) { ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(214,255,240,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 70; i++) { const u = (t * (1.5 + h(i) * 0.7) + h(i + 9)) % 1, x = h(i + 3) * (W + 260) - 60 - u * 130, y = -50 + u * 640; ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 28); } ctx.stroke(); ctx.lineCap = 'butt'; }
    if (k === 2) { const x = W + 200 - mod(t * 1300, 2900); if (x > -160) { K.inkRect(x, -70, 26, 680, '#4a1024', 3); K.inkRect(x - 60, 40, 146, 14, '#4a1024', 3); } }
    if (k === 1) K.tiles('pcl3', t * 70, 470, 580, 1200, 2, m => { cloud(140 + m * 400, 552, 1.3, '#ffffff', '#8ac4ff'); }, 1.1);
  };
})();
