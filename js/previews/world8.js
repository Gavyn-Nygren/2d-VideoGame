/* Pip & Bo - Level previews for World 8 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* ---------- 8-1 Plinko Drop ---------- */

// Pip in the chip, as in the level (js/levels/world8/plinko-tower-art.js plkDrawChip)
function pw8Chip(v, x, y, r, o = {}) {
  const c = v.ctx, wide = o.wow || o.joy; c.save(); c.translate(x, y); c.scale(1 + (o.sq || 0), 1 - (o.sq || 0)); c.save(); c.rotate(o.a || 0); LUCKY.chip(c, r, '#f0603a'); c.restore();
  c.fillStyle = '#ff7a52'; circleOn(c, 0, 0, r * 0.64); c.fill(); v.line(0, -r, 0, -r * 1.35, '#3f8a3a', r * 0.14); for (const d of [-1, 1]) { c.fillStyle = d < 0 ? '#5fb84e' : '#7ed06a'; c.beginPath(); c.ellipse(d * r * 0.3, -r * 1.45, r * 0.34, r * 0.17, d * -0.5, 0, 6.3); c.fill(); }
  for (const q of [-0.27, 0.27]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(q * r, -r * 0.1, r * 0.2, r * 0.26, 0, 0, 6.3); c.fill(); c.fillStyle = v.c.ink; c.beginPath(); c.ellipse(q * r + (o.lx || 0) * r * 0.08, -r * 0.08 + (o.ly || 0) * r * 0.1, r * 0.11, r * 0.15, 0, 0, 6.3); c.fill(); }
  c.fillStyle = '#7a1c26'; c.beginPath(); c.ellipse(0, r * 0.32, r * (wide ? 0.2 : 0.14), r * (wide ? 0.2 : 0.06), 0, 0, 6.3); c.fill(); c.restore();
}

// 8-1: the lucky cat yawns; Bo runs under the falling chip and kicks Pip up into its mouth
definePreview('Plinko Drop', {
  blurb: 'A long fall down the Lucky Palace: Pip is the chip, Bo keeps it flying.',
  loop: 6, still: 3.05,
  draw(v, t) {
    const c = v.ctx, Z = 0.36, X0 = 36, Y0 = 1826, px = x => (x - X0) * Z, py = y => (y - Y0) * Z, into = q => { q.save(); q.scale(Z, Z); q.translate(-X0, -Y0); };
    pvScene(v, 'plk81', q => { into(q); for (const f of PLKA.secs[1][4]) { q.save(); f(q); q.restore(); } q.restore(); });
    // where the chip flies: two hops on the tray, then into the yawn
    const hops = [[0, 0.9, 700, 1780, 640, 2232, 0], [0.9, 2.3, 640, 2232, 330, 2232, 300], [2.3, 3.3, 330, 2232, 480, 1996, 190]], h = hops.find(q => t < q[1]); let x = 480, y = 1996, vy = 0, gone = !h;
    if (h) { const u = (t - h[0]) / (h[1] - h[0]); x = v.lerp(h[2], h[4], u); y = h[6] ? v.lerp(h[3], h[5], u) - 4 * h[6] * u * (1 - u) : v.lerp(h[3], h[5], u * u); vy = h[6] ? (h[5] - h[3]) - 4 * h[6] * (1 - 2 * u) : 300; }
    const open = v.ease.inOut(v.seg(t, 2.2, 2.6)) * (1 - v.ease.in(v.seg(t, 3.35, 3.55))), fed = t > 3.5, joy = fed && t < 5.6;
    c.save(); into(c); c.save(); PLKA.cat(c, 'face', { K: { fed: joy ? 1 : 0, t: joy ? t - 3.5 : 9, ouch: 0 }, b: { x, y }, open }); c.restore();
    // the waving paw
    c.save(); c.translate(282, 2150); c.rotate(-1.75 + Math.sin(t * Math.PI) * 0.28); for (const [l, k] of [[5, '#7a4a3c'], [0, '#fff4e2']]) { c.fillStyle = k; c.beginPath(); c.moveTo(-30, -28 - l); c.lineTo(110, -30 - l); c.bezierCurveTo(200 + l, -46 - l, 200 + l, 46 + l, 110, 30 + l); c.lineTo(-30, 28 + l); c.bezierCurveTo(-46 - l, 20, -46 - l, -20, -30, -28 - l); c.fill(); } c.fillStyle = '#ff9aa4'; c.beginPath(); c.ellipse(140, 0, 15, 18, 0, 0, 6.3); c.fill(); for (const d of [-22, 0, 22]) { circleOn(c, 166 - Math.abs(d) * 0.25, d, 7); c.fill(); } c.strokeStyle = '#d8363a'; c.lineWidth = 15; c.beginPath(); c.moveTo(74, -34); c.quadraticCurveTo(84, 0, 74, 34); c.stroke(); c.restore();
    c.restore();
    // Bo runs below with the spring tray
    const bx = t < 0.9 ? v.lerp(430, 655, v.ease.inOut(v.seg(t, 0, 0.8))) : t < 2.3 ? v.lerp(655, 318, v.ease.inOut(v.seg(t, 1.0, 2.15))) : t < 4.2 ? 318 : v.lerp(318, 430, v.ease.inOut(v.seg(t, 4.2, 5.4))), kick = Math.max(0, 1 - Math.abs(t - 0.95) / 0.12, 1 - Math.abs(t - 2.35) / 0.12), run = (t > 0.05 && t < 0.75) || (t > 1.05 && t < 2.1) || (t > 4.2 && t < 5.4);
    const BX = px(bx), BY = py(2300), ty = BY - 27 - kick * 7; v.hero(1, BX, BY + (run ? v.hop(v.phase(t, 0.22), 2) : fed && t < 4.2 ? v.hop(v.phase(t, 0.4), 7) : 0), { mood: joy ? 'joy' : kick > 0 ? 'grit' : 'happy', face: t < 0.9 ? 1 : -1 });
    c.strokeStyle = '#ffdf90'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 5; i++) c.lineTo(BX + (i & 1 ? 3 : -3), BY - 22 + (ty + 3 - BY + 22) * i / 5); c.stroke(); c.fillStyle = '#6a3a14'; c.beginPath(); c.ellipse(BX, ty + 2, 24, 4.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#d9a441'; c.beginPath(); c.ellipse(BX, ty, 24, 4.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#c8354a'; c.beginPath(); c.ellipse(BX, ty - 0.6, 21, 3.2, 0, 0, 6.3); c.fill();
    if (!gone) pw8Chip(v, px(x), py(y), 9.5, { a: x / 30, sq: h[1] - t < 0.05 || t - h[0] < 0.07 && t > 0.5 ? 0.22 : 0, wow: vy < -60 || t > 2.6, ly: vy < 0 ? -1 : 1, lx: 0 });
    if (kick > 0) { c.strokeStyle = 'rgba(255,240,190,' + kick.toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(BX, ty - 3, 30 - kick * 8, 9 - kick * 2, 0, 0, 6.3); c.stroke(); }
    // gulp: the coins fly
    if (fed) { const u = v.seg(t, 3.5, 4.9); if (u < 1) for (let i = 0; i < 16; i++) { const a = -1.57 + (i - 7.5) * 0.2, r = 30 + v.rand(i) * 60; c.save(); c.translate(px(480) + Math.cos(a) * r * u * 1.4, py(1990) + Math.sin(a) * r * Math.sin(u * 2.4) + 70 * u * u); c.scale(Math.cos(t * 9 + i), 1); LUCKY.coin(c, 4.6); c.restore(); } const k = v.ease.back(v.seg(t, 3.5, 3.75)); if (t < 5.4) { c.save(); c.translate(px(480), py(2080)); c.scale(k, k); LUCKY.sign(c, '+100', 22, '#ffd873'); c.restore(); } v.confetti(px(480), py(1990), v.seg(t, 3.5, 5.2), 24); }
    const f = v.seg(t, 5.65, 6); if (f > 0) { c.fillStyle = 'rgba(40,12,20,' + (f < 1 ? f : 1).toFixed(3) + ')'; c.fillRect(0, 0, v.W, v.H); } else if (t < 0.35) { c.fillStyle = 'rgba(40,12,20,' + (1 - t / 0.35).toFixed(3) + ')'; c.fillRect(0, 0, v.W, v.H); }
  },
});

/* ---------- 8-2 Roulette Wheel ---------- */

// 8-2: Pip leaps over the ball, it drops into Hearts, both run; the rest falls away and Bo with it
definePreview('Roulette Wheel', {
  blurb: 'Run to the colour the ball picks before the rest of the wheel falls away!',
  loop: 7, still: 4.35,
  draw(v, t) {
    const c = v.ctx, k = 0.27, CX = 160, CY = 101, TAU = Math.PI * 2, th = 0.35 + 0.16 * t, P = (X, Y, Z = 0) => [CX + X * k, CY + Y * k * 0.6 - Z * k], at = (r, a) => [Math.cos(a + th) * r, Math.sin(a + th) * r];
    v.pic('set', [120, 105, 1320, 860], q => { for (const f of ROULA.set.grand) { q.save(); f(q); q.restore(); } ROULA.bowl(q, 'grand'); }, CX - 720 * k, CY - 482 * k, k);
    // the guests round the back
    const gasp = t > 4 && t < 5.2, glad = t > 5.2 && t < 6.6; for (let i = 0; i < 16; i++) { const L = i < 8, a = L ? 3.5 + i * 0.13 : 5.92 - (i - 8) * 0.13, r = 548 + (i & 1) * 44, [x, y] = P(Math.cos(a) * r, Math.sin(a) * r * 1.03), kind = ['pig', 'bear', 'cat', 'sheep', 'duck', 'bunny'][(i * 7 + (i >> 1) * 3) % 6], m = gasp ? 'scared' : 'joy'; v.pic('g' + kind + m, [-44, -70, 44, 16], q => { q.scale(1.35, 1.35); YARD.critter(q, kind, { mood: m, arms: gasp ? [[-9, -22], [11, -22]] : [[-19, -33], [21, -33]] }); }, x, y - (glad ? Math.abs(Math.sin(t * 7 + i)) * 4 : 0), k); }
    // the plates: whole, or in pieces on their way down
    const fall = v.seg(t, 3.9, 4.75), back = v.seg(t, 5.5, 5.95), z = back > 0 ? -140 * (1 - v.ease.out(back)) : -fall * fall * 420, ring = n => v.pic('r' + n, [-410, -410, 410, 410], q => { for (let i = 0; i < 12; i++) ROULA.plate(q, 'grand', n, i); }, 0, 0, k);
    const wheel = (dz, wedge) => { c.save(); c.translate(CX, CY - dz * k); c.scale(1, 0.6); c.rotate(th); if (wedge >= 0) { c.beginPath(); c.arc(0, 0, 402 * k, -Math.PI / 6 + wedge * TAU / 6, Math.PI / 6 + wedge * TAU / 6); c.arc(0, 0, 60 * k, Math.PI / 6 + wedge * TAU / 6, -Math.PI / 6 + wedge * TAU / 6, true); c.closePath(); c.clip(); } ring(0); ring(1); c.restore(); };
    const side = (wedge, dz) => { const a0 = -Math.PI / 6 + wedge * TAU / 6 + th, W = ROUL_WEDGES[wedge]; for (let d = 30; d > 0; d -= 6) { c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(...P(Math.cos(a0 + i * TAU / 48) * 400, Math.sin(a0 + i * TAU / 48) * 400, dz - d)); for (let i = 8; i >= 0; i--) c.lineTo(...P(Math.cos(a0 + i * TAU / 48) * 62, Math.sin(a0 + i * TAU / 48) * 62, dz - d)); c.closePath(); c.fillStyle = Brush.dark(W.dk, 0.45); c.fill(); } };
    const boA = 2.62 - 0.84 * v.ease.out(v.seg(t, 2.5, 3.9)), bo = at(300, boA), boZ = t < 4 ? 0 : -Math.pow(t - 4, 2) * 900, boOut = t > 4.75 && t < 5.9;
    const boy = (x, y, o) => v.hero(1, x, y, Object.assign({ face: -1 }, o));
    if (t > 3.9 && t < 5.95) {
      c.save(); c.beginPath(); c.ellipse(CX, CY, 402 * k, 402 * k * 0.6, 0, 0, Math.PI); c.lineTo(CX - 402 * k, 0); c.lineTo(CX + 402 * k, 0); c.closePath(); c.clip(); v.pic('pit', [-430, -262, 430, 298], q => ROULA.pit(q, 'grand'), CX, CY, k);
      const L = [0, 1, 2, 3, 4, 5].map(w => ({ w, y: Math.sin(w * TAU / 6 + th) })).sort((a, b) => a.y - b.y); for (const { w } of L) { if (w !== 1 && z > -400) { side(w, z); wheel(z, w); } if (w === 2 && !boOut && t < 4.75) { const [x, y] = P(bo[0], bo[1], boZ); boy(x, y, { mood: 'scared', pose: 'cheer', air: true, s: 0.66 }); } if (w === 1) { side(1, 0); wheel(0, 1); } } c.restore();
    } else wheel(0, -1);
    // called: the others dim, Hearts gets a bright edge
    const lit = v.seg(t, 2.15, 2.4) * (1 - v.seg(t, 5.3, 5.6)); if (lit > 0) { const a0 = Math.PI / 6 + th, edge = () => { c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(...P(Math.cos(a0 + i * TAU / 60) * 398, Math.sin(a0 + i * TAU / 60) * 398)); for (let i = 10; i >= 0; i--) c.lineTo(...P(Math.cos(a0 + i * TAU / 60) * 64, Math.sin(a0 + i * TAU / 60) * 64)); c.closePath(); }; if (t < 3.9) { c.save(); edge(); c.ellipse(CX, CY, 401 * k, 401 * k * 0.6, 0, 0, TAU); c.fillStyle = `rgba(12,6,28,${0.5 * lit})`; c.fill('evenodd'); c.restore(); } edge(); c.strokeStyle = `rgba(255,250,225,${lit})`; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); }
    // the ball: round the rim, at Pip, off the hub into Hearts
    const roll = (x, y, z2, a) => { c.save(); c.fillStyle = 'rgba(14,6,24,0.35)'; c.beginPath(); c.ellipse(...P(x + 10, y + 6), 11, 5.5, 0, 0, TAU); c.fill(); const [X, Y] = P(x, y, z2 + 30); c.fillStyle = '#4a3a4a'; v.circle(X, Y, 11.4); c.fill(); const g = c.createRadialGradient(X + 3, Y - 4.5, 1, X, Y, 10.8); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#f2e8dc'); g.addColorStop(1, '#a8929c'); c.fillStyle = g; v.circle(X, Y, 10.8); c.fill(); v.circle(X, Y, 10.8); c.clip(); for (let i = 0; i < 5; i++) { const u = a + i * TAU / 5; v.star(X + Math.cos(u) * 7, Y + Math.sin(u) * 7, 3, ['#c23a48', '#2f5fa8', '#e0a030'][i % 3]); } c.restore(); };
    const hole = at(318, TAU / 6 - 0.26), pip0 = [-170, 30]; let ball; if (t < 0.7) { const a = 4.2 - (0.7 - t) * 4.2; ball = [Math.cos(a) * 436, Math.sin(a) * 436, 4]; } else if (t < 1.5) { const u = (t - 0.7) / 0.8; ball = [v.lerp(Math.cos(4.2) * 380, -250, u), v.lerp(Math.sin(4.2) * 380, 230, u), 0]; } else if (t < 2.15) { const u = (t - 1.5) / 0.65; ball = [v.lerp(-250, hole[0], u), v.lerp(230, hole[1], u), Math.abs(Math.sin(u * 9.42)) * 46 * (1 - u * 0.5)]; }
    const sunk = () => { if (t < 2.15 || t > 5.75) return; const [x, y] = P(hole[0], hole[1]); c.save(); c.fillStyle = 'rgba(20,8,24,0.75)'; c.beginPath(); c.ellipse(x, y, 12, 7, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y, 12, 6.6, 0, 0, Math.PI); c.lineTo(x - 12, y - 26); c.lineTo(x + 12, y - 26); c.closePath(); c.clip(); roll(hole[0], hole[1], -32, 1); c.restore(); };
    // Pip: a leap over the ball, a run round to Hearts, a leap onto it, a cheer
    let pip, po = { face: 1 }; const pipIn = at(250, 0.92), leap = v.seg(t, 0.95, 1.4), run = v.seg(t, 2.35, 3.85); if (t < 2.35) { const u = v.seg(t, 0.95, 1.4); pip = [pip0[0] + (u > 0 ? -70 * v.ease.inOut(u) : 0) + 8 * t, pip0[1] - 30 * u, v.hop(leap, 62)]; po = { face: u > 0 && u < 1 ? -1 : 1, mood: t < 1 ? 'scared' : 'happy', air: leap > 0 && leap < 1 }; } else if (run < 1) { const a0 = 3.14, a1 = 0.92 + th, u = v.ease.inOut(run), a = v.lerp(a0, a1, u), r = v.lerp(252, 250, u); pip = [Math.cos(a) * r, Math.sin(a) * r, v.hop(v.seg(t, 3.5, 3.85), 40)]; po = { face: 1, mood: 'grit', air: t > 3.5 }; } else { pip = [...pipIn, t > 4.3 && t < 5.4 ? Math.abs(Math.sin((t - 4.3) * 5.7)) * 34 : 0]; po = { face: t < 4.6 ? -1 : 1, mood: t < 4.3 ? 'wow' : 'joy', pose: t > 4.3 && t < 5.4 ? 'cheer' : '' }; }
    const hub = () => { v.pic('hub', [-80, -112, 80, 50], q => { const L = ROUL_LOOK.grand; for (const [r, dy, col] of [[62, 8, Brush.dark(L.wood, 0.5)], [62, 0, L.trim], [56, -3, L.wood], [46, -8, Brush.dark(L.trim, 0.3)], [46, -13, L.trim], [38, -16, Brush.dark(L.wood, 0.25)]]) { q.fillStyle = col; q.beginPath(); q.ellipse(0, dy, r, r * 0.6, 0, 0, 6.3); q.fill(); } const g = q.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, Brush.dark(L.trim, 0.45)); g.addColorStop(0.62, Brush.lite(L.trim, 0.55)); g.addColorStop(1, Brush.dark(L.trim, 0.3)); q.fillStyle = g; q.beginPath(); q.moveTo(-31, -16); q.bezierCurveTo(-14, -34, -11, -52, -9, -84); q.lineTo(9, -84); q.bezierCurveTo(11, -52, 14, -34, 31, -16); q.quadraticCurveTo(0, 2, -31, -16); q.fill(); circleOn(q, 0, -90, 14); q.fill(); }, CX, CY, k); };
    const L2 = [{ y: 0, f: hub }, { y: pip[1], f: () => { const [x, y] = P(...pip); v.hero(0, x, y, Object.assign({ s: 0.66 }, po)); } }]; if (ball) L2.push({ y: ball[1], f: () => roll(...ball, t * 9) }); sunk();
    if (t < 4) { const b0 = at(300, boA); L2.push({ y: b0[1], f: () => { const [x, y] = P(...(t < 2.5 ? at(300, 2.62) : b0)); boy(x, y, { mood: t > 3.4 ? 'scared' : t < 2.4 ? 'happy' : 'grit', s: 0.66, face: t < 2.5 ? -1 : 1 }); } }); } else if (t > 5.9) { const u = v.seg(t, 5.9, 6.6), g = at(300, 2.62); L2.push({ y: 400, f: () => boy(...P(g[0] * u, g[1] * u, 60 * (1 - u) + Math.sin(u * 3.14) * 150), { mood: 'wow', rot: u * 6.28, air: true, s: 0.66 }) }); }
    L2.sort((a, b) => a.y - b.y); for (const i of L2) i.f();
    if (lit > 0 && t < 3.9) { const [x, y] = P(hole[0], hole[1], 128); c.fillStyle = 'rgba(20,12,28,0.88)'; v.circle(x, y, 11); c.fill(); c.strokeStyle = '#ffe29a'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, 9, -1.57, -1.57 + TAU * (1 - v.seg(t, 2.2, 3.9))); c.stroke(); c.fillStyle = '#ff9ab0'; c.save(); c.translate(x, y); LUCKY.suit(c, 'heart', 0, 0, 5.4); c.restore(); }
    if (t > 1.05 && t < 1.8) v.label('HOP!', CX - 62, 74 - (t - 1.05) * 12, 13, '#c8f0a0'); if (t > 4.1 && t < 5) v.label('WAAAH!', P(bo[0], bo[1])[0], P(bo[0], bo[1])[1] - 26, 13, '#8ab4ff');
    const f = v.seg(t, 6.7, 7); if (f > 0 || t < 0.3) { c.fillStyle = `rgba(40,12,20,${f > 0 ? f : 1 - t / 0.3})`; c.fillRect(0, 0, v.W, v.H); }
  },
});

/* ---------- 8-3 Slot Machine Run ---------- */

// 8-3: Bo's brake holds the blue reel for Pip, Pip's holds the orange one for Bo; then the jackpot carries both away
definePreview('Slot Machine Run', {
  blurb: 'Brake the giant reels for each other, then outrun the jackpot!',
  loop: 8, still: 2.05,
  draw(v, t) {
    const c = v.ctx, k = 0.42, gap = 116 * k, GY = 128, pics = ['bar', 'seven', 'bell', 'bar', 'cherry'], E = v.ease.inOut || (u => u * u * (3 - 2 * u));
    v.scene('slotalley', 300 + (t > 5 ? (t - 5) * (t - 5) * 40 : 0));
    const go = t > 5.4 ? Math.pow(t - 5.4, 2) * 34 : 0; // the machine slides by when the tray leaves
    c.save(); c.translate(-go, 0);
    const block = (x, w, y) => { v.pic('blk' + w, [-4, -4, w / k + 4, 240], q => { q.fillStyle = '#2e1614'; rrOn(q, 0, 4, w / k, 240, 6); q.fill(); for (let j = 0; j < 3; j++) for (let i = 0; i < Math.ceil(w / k / 78); i++) { const W2 = w / k / Math.ceil(w / k / 78), X = i * W2, Y = 14 + j * 78; q.fillStyle = (i + j) & 1 ? '#6d4032' : '#5b3329'; rrOn(q, X + 3, Y, W2 - 6, 74, 6); q.fill(); q.fillStyle = '#b8762e'; for (const [a, b] of [[10, 8], [W2 - 10, 8], [10, 66], [W2 - 10, 66]]) { circleOn(q, X + a, Y + b, 3); q.fill(); } if ((i + j) % 3 === 1) for (let s = 0; s < 4; s++) { q.fillStyle = '#1d0c10'; rrOn(q, X + W2 / 2 - 22, Y + 18 + s * 11, 44, 6, 3); q.fill(); } } LUCKY.brass(q, -3, 0, w / k + 6, 13, 4); LUCKY.bulbs(q, Array.from({ length: Math.round(w / 9) }, (_, i) => [(i + 0.5) * w / k / Math.round(w / 9), 24]), 5); }, x, y, k); };
    block(-6, 74, GY); block(216, 120, GY);
    // the reels: pos = how far their pictures have moved (px); held = by whose brake
    const HA = v.seg(t, 0.75, 0.95) * (1 - v.seg(t, 3.25, 3.5)), HB = v.seg(t, 1.75, 1.95) * (1 - v.seg(t, 4.1, 4.35));
    const offA = t < 0.95 ? 128 + (0.95 - t) * 90 : t < 3.3 ? 128 : 128 - (t - 3.3) * 90, offB = t < 1.95 ? 112 - (1.95 - t) * 80 : t < 4.15 ? 112 : 112 + (t - 4.15) * 80;
    const reel = (x, who, off, held) => {
      c.save(); c.beginPath(); c.rect(x - 28, 0, 56, 180); c.clip(); c.fillStyle = '#1c0c16'; c.fillRect(x - 28, 0, 56, 180); const o = ((off % gap) + gap) % gap, n0 = Math.round((off - o) / gap);
      for (let i = -1; i < 5; i++) { const kind = pics[(((i - n0 + who * 2) % 5) + 5) % 5]; v.pic('p' + kind + who, [-68, -4, 68, 122], SLOTA.pic(kind, 116, who), x, o + i * gap, k); }
      const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, 'rgba(24,8,20,0.8)'); g.addColorStop(0.25, 'rgba(24,8,20,0)'); g.addColorStop(0.8, 'rgba(24,8,20,0)'); g.addColorStop(1, 'rgba(24,8,20,0.8)'); c.fillStyle = g; c.fillRect(x - 28, 0, 56, 180); c.restore();
      for (const s of [-1, 1]) v.pic('rail' + who + (held > 0.5 ? 1 : 0), [-10, 0, 10, 430], SLOTA.rail(430, who, held > 0.5), x + s * 29.5, 0, k); v.pic('gbox', [-92, -4, 92, 66], q => SLOTA.gearbox(q), x, -8, k);
      if (held > 0.5) { for (const s of [-1, 1]) for (const y of [62, 132]) { c.fillStyle = '#241018'; v.rr(x + s * 25 - 4, y - 9, 8, 18, 2.4); c.fill(); c.fillStyle = SLOT_COL[who]; v.rr(x + s * 25 - 3, y - 8, 6, 16, 2); c.fill(); } v.glow(x, 96, 60, SLOT_COL[who], 0.3); }
    };
    const XA = 106, XB = 178; reel(XA, 1, offA, HA); reel(XB, 0, offB, HB);
    // the heroes: Pip first, Bo after; each holds the brake while the other one hops
    const path = L => { for (let i = 0; i + 1 < L.length; i++) { const [t0, x0, y0] = L[i], [t1, x1, y1, h] = L[i + 1]; if (t < t1) { if (t <= t0) return [x0, y0, false]; const u = (t - t0) / (t1 - t0); return [v.lerp(x0, x1, u), v.lerp(y0, y1, u) - Math.sin(u * Math.PI) * (h || 0), !!h]; } } const q = L[L.length - 1]; return [q[1], q[2], false]; };
    const yA = 128, yB = 112, ride = t > 5.05, pip = path([[0.95, 26, GY], [1.2, 52, GY], [1.65, XA - 6, yA, 26], [2.05, XA - 4, yA], [2.5, XB, yB, 26], [2.75, XB + 6, yB], [3.15, 236, GY, 20], [3.6, 262, GY], [4.95, 262, GY], [5.35, 238, 112, 22]]);
    const bo = path([[2.45, 12, GY], [2.7, 50, GY], [3.1, XA, yA, 26], [3.25, XA + 6, yA], [3.7, XB, yB, 26], [3.85, XB + 6, yB], [4.25, 228, GY, 20], [4.5, 238, GY], [4.9, 238, GY], [5.3, 210, 112, 22]]);
    c.restore();
    // the coins: a wave from the left, over everything; the tray rides on it
    const w = v.seg(t, 4.35, 5.4), out = t > 5.4 ? 1 : 0, wx = -90 + E(w) * 360, bob = Math.sin(t * 9) * 2, tray = [224, 118 + bob];
    const rideX = out * Math.pow(Math.max(0, t - 6.7), 2) * 260, hero = (id, P, hold) => { const gone = t > 5.35; const x = gone ? P[0] + rideX : P[0], y = gone ? tray[1] - 4 : P[1]; v.hero(id, x, y, { air: P[2], face: 1, mood: ride ? 'joy' : t > 4.4 ? 'scared' : hold ? 'grit' : 'happy', hands: hold ? [[-9, -20], [6, -42]] : gone ? [[-14, -34], [14, -34]] : undefined }); if (hold) { c.strokeStyle = '#2a1420'; c.lineWidth = 4; v.circle(x + 3, y - 27, 5); c.stroke(); c.strokeStyle = SLOT_COL[id]; c.lineWidth = 2.4; v.circle(x + 3, y - 27, 5); c.stroke(); } };
    const heroes = () => { hero(1, bo, HA > 0.3 && t < 2.4); hero(0, pip, HB > 0.3 && t > 3.1); };
    if (!ride) heroes();
    if (w > 0) {
      const fall = v.seg(t, 7.35, 8) * 150, top = X => { const d = wx - X; return (d < 0 ? 128 + d * -0.9 : 128 - 12 * (1 - Math.exp(-d / 30))) + Math.sin(X * 0.09 + t * 8) * 2.4 + fall; };
      c.save(); c.beginPath(); c.moveTo(-10, 190); for (let X = -10; X <= 330; X += 8) c.lineTo(X, top(X) + 6); c.lineTo(330, 190); c.closePath(); c.clip(); const sh = (t * 130) % 107; for (let i = -1; i < 4; i++) for (let j = 0; j < 2; j++) v.pic('coins', [0, 0, 256, 256], q => q.drawImage(SLOTA.coinTile(), 0, 0, 256, 256), i * 107 - 107 + sh, 88 + j * 107 + fall * 0.4, k); const g = c.createLinearGradient(0, 112, 0, 180); g.addColorStop(0, 'rgba(255,240,170,0.25)'); g.addColorStop(0.3, 'rgba(255,220,120,0)'); g.addColorStop(1, 'rgba(70,24,10,0.7)'); c.fillStyle = g; c.fillRect(-10, 60, 340, 130); c.restore();
      if (ride) { v.pic('tray', [-113, -14, 113, 34], q => SLOTA.tray(q), tray[0] + rideX, tray[1] - 3, 0.5, { rot: Math.sin(t * 8) * 0.04 }); heroes(); }
      for (let i = 0; i < 16; i++) { const u = (t * 0.9 + i * 0.618) % 1, X = v.lerp(wx - 230, wx + 26, u); if (X > -8) v.pic('coin', [-20, -20, 20, 20], q => LUCKY.coin(q, 17), X, top(X) - Math.abs(Math.sin(u * 9 + i)) * 13, 0.3 + (i % 3) * 0.06, { rot: t * 6 + i }); }
    }
    const jk = v.seg(t, 4.3, 4.5) * (1 - v.seg(t, 5.7, 6)); if (jk > 0) { c.save(); c.globalAlpha = jk; c.translate(160, 44); const s = 0.7 + 0.3 * v.ease.out(v.seg(t, 4.3, 4.6)); c.scale(s, s); v.label('JACKPOT!', 0, 0, 27, '#ffd34a'); c.restore(); }
    const dark = Math.max(v.seg(t, 7.6, 7.95), 1 - v.seg(t, 0, 0.3)); if (dark > 0) { c.fillStyle = `rgba(20,8,16,${dark})`; c.fillRect(0, 0, 320, 180); }
  },
});

/* ---------- 8-4 Coin Pusher ---------- */

// 8-4: the real coins (coinWorld) under two heroes who follow a script; worked out once, 30 pictures a second
function pw8Coins() {
  if (pw8Coins.f) return pw8Coins.f; const P = Object.assign({}, COIN), W = coinWorld(P), R = Brush.rng(5), F = [], M = COIN.mid, B = COIN.bed, push = { kind: 'push', x0: M - P.hw, x1: M + P.hw, y0: B - P.ph, y1: B + 1, vx: 0 };
  W.boxes.push({ kind: 'bed', x0: P.L, x1: P.R, y0: B, y1: B + 400 }, { kind: 'lip', x0: P.L, x1: P.L + 7, y0: B - P.lip, y1: B + 1 }, { kind: 'lip', x0: P.R - 7, x1: P.R, y0: B - P.lip, y1: B + 1 }, push);
  for (let i = 0; i < 74; i++) { const x = 344 + (i * 47) % 156 + R() * 3, y = B - 12 - Math.floor(i / 74 * 6) * 18; for (const d of [-1, 1]) W.add(M + d * (M - x), y, P.r); } for (let i = 0; i < 120; i++) W.step(1 / 120); const H2 = [0, 1].map(k => W.add(k ? 700 : 585, B - 120, P.hr, { kind: 'hero', m: P.hm, k, dir: k ? 1 : -1, st: 'run', t: 0 })); for (let i = 0; i < 60; i++) W.step(1 / 120); for (const q of W.b) q.vx = q.vy = 0;
  // [time, who, what, way]
  const S = [[0.5, 0, 'dash', -1], [1.1, 0, 'dash', -1], [0.7, 1, 'jump', 0], [1.02, 1, 'stomp', 1], [1.75, 1, 'dash', 1], [1.7, 0, 'run', 1], [2.35, 1, 'run', -1], [2.5, 0, 'jump', 1], [2.85, 0, 'stomp', -1], [3.35, 0, 'dash', -1], [3.7, 1, 'dash', -1], [4.2, 1, 'dash', -1], [4.3, 0, 'run', 1], [4.8, 1, 'jump', 1], [5.12, 1, 'stomp', 1], [5.5, 0, 'dash', -1], [5.9, 1, 'dash', 1], [6.2, 0, 'dash', -1]].sort((a, b) => a[0] - b[0]);
  const n = [0, 0]; let drop = 0; for (let i = 0; i < 840; i++) {
    const t = i / 120, x = M + Math.sin(t / 5.4 * 6.2832) * -P.amp; push.vx = (x - (push.x0 + P.hw)) * 120; push.x0 = x - P.hw; push.x1 = x + P.hw; if ((drop += 1 / 120) > 0.17) { drop = 0; W.add(M + Math.sin(t * 2) * 100, 60, P.r, { vy: 200 }); }
    while (S.length && S[0][0] <= t) { const [, k, what, d] = S.shift(), s = H2[k]; if (s.st === 'stun') continue; s.t = 0; s.want = d; if (d) s.dir = d; s.st = what === 'jump' ? 'run' : what; if (what === 'jump') s.vy = -575; s.m = what === 'dash' ? P.dashM : what === 'stomp' ? 30 : P.hm; }
    for (const s of H2) { s.t += 1 / 120; const land = s.sup && s.t > 0.1; if (s.st === 'dash') { s.vx = s.dir * P.dashV; if (s.t > 0.22) { s.st = 'run'; s.want = 0; s.m = P.hm; } } else if (s.st === 'stomp') { s.vy = s.t < 0.08 ? -60 : P.stompV; if (land) { s.st = 'run'; s.m = P.hm; s.vy = -100; const w = s.want; s.want = 0; s.boom = i; for (const q of W.b) { const dx = q.x - s.x, dy = q.y - s.y - 6, d = Math.hypot(dx, dy); if (q.kind === 'hero' || d > P.stompR) continue; const f = 1 - d / P.stompR; q.vx += (dx / (d || 1) * 230 + w * 330) * (0.25 + f * 0.8); q.vy -= 130 + 290 * f; } } } else if (s.st === 'stun') { if (s.t > 0.55) s.st = 'run'; } else s.vx += clamp((s.want || 0) * 200 - s.vx, -16, 16); s.x = clamp(s.x, P.L + 26, P.R - 26); }
    W.step(1 / 120); const [a, b] = H2, dx = b.x - a.x; if (Math.abs(dx) < 32 && Math.abs(b.y - a.y) < 26) for (const [s, o] of [[a, b], [b, a]]) if (s.st === 'dash' && (o.x - s.x) * s.dir > 0 && o.st !== 'dash') { o.st = 'stun'; o.t = 0; o.m = P.hm; o.vx = s.dir * 330; o.vy = -300; s.st = 'run'; s.want = 0; s.m = P.hm; o.bonk = i; }
    for (const q of W.b.slice()) if (q.kind !== 'hero' && q.y > B + 90) { n[q.x < M ? 0 : 1]++; W.drop(q); } if (i % 4 === 0) F.push({ x, c: W.b.filter(q => q.kind === 'coin').map(q => [q.x, q.y, q.a, q.id]), h: H2.map(s => ({ x: s.x, y: s.y + P.hr, st: s.st, dir: s.dir, air: !s.sup, boom: i - (s.boom === undefined ? -999 : s.boom), bonk: i - (s.bonk === undefined ? -999 : s.bonk) })), n: n.slice() });
  }
  return (pw8Coins.f = F);
}
definePreview('Coin Pusher', {
  blurb: 'Stand on the shelf and shove an avalanche of coins over your own edge!',
  loop: 7, still: 2.95,
  draw(v, t) {
    const c = v.ctx, F = pw8Coins(), f = F[Math.min(F.length - 1, Math.floor(t * 30))], k = 0.5, X = x => (x - 280) * k, Y = y => (y - 118) * k, L = COIN_LOOK.palace;
    v.pic('cback', [0, 0, 1200, 690], q => { for (const s of COINA.set.palace) { q.save(); s(q); q.restore(); } q.fillStyle = 'rgba(16,8,20,0.72)'; q.fillRect(200, 424, 130, 190); q.fillRect(870, 424, 130, 190); }, X(0), Y(0), k);
    for (const [x, kind] of [[380, 'pig'], [404, 'cat'], [796, 'sheep'], [820, 'fox']]) { c.save(); c.beginPath(); c.rect(X(x < 600 ? 356 : 772), Y(184), 72 * k, 82 * k); c.clip(); v.pic('g' + kind, [-30, -60, 30, 6], q => YARD.critter(q, kind, { mood: 'joy', scarf: null, arms: [[-19, -33], [21, -33]] }), X(x), Y(272) - Math.abs(Math.sin(t * 5 + x)) * 3, k * 0.9); c.restore(); }
    for (const x of [392, 808]) v.pic('rail', [-46, -4, 46, 24], q => { LUCKY.brass(q, -43, 0, 86, 22, 5); LUCKY.bulbs(q, [[-28, 11], [0, 11], [28, 11]], 3.6); }, X(x), Y(266), k);
    const g = c.createLinearGradient(0, Y(300), 0, Y(404)); g.addColorStop(0, 'rgba(24,10,24,0)'); g.addColorStop(1, 'rgba(24,10,24,0.42)'); c.fillStyle = g; c.fillRect(0, Y(300), 320, 104 * k);
    v.pic('cfront', [0, 0, 1200, 690], q => { q.save(); COINA.frame(q, 'palace'); q.restore(); COINA.base(q, 'palace'); }, X(0), Y(0), k);
    v.pic('cpush', [-90, -38, 90, 6], q => { const w = COIN.hw * 2, h = COIN.ph; q.fillStyle = '#1c0d16'; rrOn(q, -w / 2 - 1.5, -h - 1.5, w + 3, h + 3, 6); q.fill(); q.fillStyle = L.wood; rrOn(q, -w / 2, -h, w, h, 5); q.fill(); for (let i = -5; i < 5; i++) { q.fillStyle = i & 1 ? '#ffe2a0' : Brush.dark(L.wood, 0.5); q.beginPath(); q.moveTo(i * 13 + 2, -3); q.lineTo(i * 13 + 10, -h + 8); q.lineTo(i * 13 + 17, -h + 8); q.lineTo(i * 13 + 9, -3); q.fill(); } LUCKY.brass(q, -w / 2, -h, w, 6, 3, L.trim); LUCKY.brass(q, -w / 2, -h, 8, h, 3, L.trim); LUCKY.brass(q, w / 2 - 8, -h, 8, h, 3, L.trim); }, X(f.x), Y(404), k);
    for (const q of f.c) if (q[1] > 250) v.pic('c3', [-11, -11, 11, 11], z => { z.fillStyle = '#6a3a14'; circleOn(z, 0, 0, 9); z.fill(); z.fillStyle = '#a8681e'; circleOn(z, 0, 0, 8); z.fill(); }, X(q[0] + 4.5), Y(q[1] - 5.5), k);
    f.h.forEach((s, id) => v.hero(id, X(s.x), Y(s.y), { s: 0.82, face: s.dir, air: s.air, mood: s.st === 'stun' ? 'dizzy' : s.st === 'dash' || s.st === 'stomp' ? 'grit' : 'happy', pose: s.st === 'dash' ? 'push' : undefined, tilt: s.st === 'dash' ? s.dir * 0.3 : 0, rot: s.st === 'stun' ? Math.sin(t * 14) * 0.6 : 0 }));
    for (const q of f.c) v.pic('c' + (q[3] % 7 === 1 ? 1 : 0), [-11, -11, 11, 11], z => LUCKY.coin(z, 8.1), X(q[0]), Y(q[1]), k, { rot: q[2] });
    for (const s of f.h) { if (s.boom < 36) { const u = s.boom / 36; c.strokeStyle = `rgba(255,236,180,${1 - u})`; c.lineWidth = 3 * (1 - u) + 0.5; v.circle(X(s.x), Y(s.y), 8 + u * 42); c.stroke(); } if (s.bonk < 60) { c.save(); c.translate(X(s.x), Y(s.y) - 38 - s.bonk * 0.1); const z = 1 + Math.max(0, 1 - s.bonk / 12) * 0.5; c.scale(z, z); v.label('BONK!', 0, 0, 17, '#fff3dc'); c.restore(); } }
    const old = F[Math.max(0, Math.floor(t * 30) - 34)]; for (const i of [0, 1]) { const d = f.n[i] - old.n[i]; if (d > 2) v.label('+' + d, i ? 301 : 19, 138, Math.min(26, 13 + d * 0.6), d > 14 ? '#ffe27a' : Brush.lite(SLOT_COL[i], 0.35)); }
    const dark = Math.max(v.seg(t, 6.75, 7), 1 - v.seg(t, 0, 0.2)); if (dark > 0) { c.fillStyle = `rgba(20,8,16,${dark})`; c.fillRect(0, 0, 320, 180); }
  },
});
