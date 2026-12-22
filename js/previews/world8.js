/* Pip & Bo - Level previews for World 8 (see js/previews/preview-core.js for how to write one). */
'use strict';

// World 8 colours (the levels' own: plinko felt, roulette velvet, the pink prize ticket)
const pw8Col = {
  felt: '#2c1f5e', felt2: '#3a2a78', frame: '#7a2a6e', frameHi: '#a63c8f', pink: '#ff5fa2', ticket: '#ff8fc7', ticketInk: '#7a1f4a',
  bulb: '#fff3b0', bulbOff: 'rgba(255,214,120,0.45)', peg: '#f3e2b0', red: '#e8344e', redDk: '#9c1730',
};

// draw scene(v, t) and, over the last `fade` seconds of the loop, fade into the opening frame (scene at t - loop).
// The fading-in copy gets over = true: it may skip whatever looks the same in both frames (it is already there),
// so the fade frames stay cheap; it must still cover everything that differs with something opaque.
function pw8Fade(v, t, loop, fade, scene) {
  scene(v, t, false);
  if (t > loop - fade) {
    v.ctx.save(); v.ctx.globalAlpha = v.ease.inOut(v.seg(t, loop - fade, loop)); scene(v, t - loop, true); v.ctx.restore();
  }
}
// the backdrop only inside the box (x, y, w, h): paint(v) draws the full backdrop, the clip keeps it small
function pw8Patch(v, x, y, w, h, paint) {
  v.ctx.save(); v.ctx.beginPath(); v.ctx.rect(x, y, w, h); v.ctx.clip(); paint(v); v.ctx.restore();
}
// many circles in one fill: a = [x, y, r, x, y, r, ...]
function pw8Dots(v, a, col) {
  const ctx = v.ctx;
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < a.length; i += 3) { ctx.moveTo(a[i] + a[i + 2], a[i + 1]); ctx.arc(a[i], a[i + 1], a[i + 2], 0, Math.PI * 2); }
  ctx.fill();
}
// a row of chasing bulbs from (x0, y) to (x1, y)
function pw8Bulbs(v, x0, x1, y, gap, t, r = 2.6) {
  const ph = Math.floor(t * 6), on = [], off = [];
  for (let x = x0, k = 0; x <= x1; x += gap, k++) ((k + ph) % 3 === 0 ? on : off).push(x, y, (k + ph) % 3 === 0 ? r + 0.8 : r);
  pw8Dots(v, on, pw8Col.bulb); pw8Dots(v, off, pw8Col.bulbOff);
}
// a pink pretend ticket centred on (x, y)
function pw8Ticket(v, x, y, s = 1, rot = -0.15) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = pw8Col.ticket; v.rr(-9, -6, 18, 12, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-2, -5, 1.5, 10);
  v.fillCircle(4, 0, 2.5, v.c.gold);
  ctx.restore();
}
// an arcade star token (never a money coin); sx squashes it sideways (spinning in the air)
function pw8Token(v, x, y, r = 6, sx = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.2, sx), 1);
  v.fillCircle(0, 0, r, v.c.goldDark);
  v.fillCircle(0, -0.6, r - 1.3, v.c.gold);
  v.fillCircle(-r * 0.35, -r * 0.4, r * 0.25, 'rgba(255,255,255,0.55)');
  v.star(0, -0.5, r * 0.55, 'rgba(185,133,15,0.85)');
  ctx.restore();
}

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

// a stone ledge with a gold top, like v.block but in a single path (cheaper for three of them every frame)
function pw8Ledge(v, x, y, w, h) {
  const ctx = v.ctx;
  ctx.fillStyle = v.c.stone; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = v.c.stoneLight; ctx.beginPath();
  for (let ty = 0; ty < h - 2; ty += 12) for (let tx = (ty / 12) % 2 ? -6 : 0; tx < w; tx += 12) {
    const x0 = Math.max(x, x + tx + 1), x1 = Math.min(x + w, x + tx + 11);
    if (x1 > x0) ctx.rect(x0, y + ty + 1, x1 - x0, Math.min(10, h - ty - 1));
  }
  ctx.fill();
  ctx.fillStyle = v.c.grassDark; v.rr(x - 1, y - 2, w + 2, 7, 3); ctx.fill();
  ctx.fillStyle = v.c.grass; v.rr(x - 1, y - 3, w + 2, 5, 2.5); ctx.fill();
}
// one reel picture (slotsDrawSym) in a 44 x 28 cell with its top-left at (x, y)
function pw8SlotSym(v, ch, x, y, a = 1) {
  const ctx = v.ctx, cx = 45;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(44 / 90, 28 / 60);
  if (ch === 'B') {
    ctx.fillStyle = v.c.goldDark; v.rr(cx - 38, 28, 76, 28, 6); ctx.fill();
    ctx.fillStyle = v.c.gold; v.rr(cx - 38, 28, 76, 23, 6); ctx.fill();
  } else if (ch === '7') {
    ctx.fillStyle = pw8Col.red; ctx.strokeStyle = pw8Col.redDk; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 24, 2); ctx.lineTo(cx + 24, 2); ctx.lineTo(cx + 24, 13); ctx.lineTo(cx + 2, 56); ctx.lineTo(cx - 12, 56); ctx.lineTo(cx + 8, 14); ctx.lineTo(cx - 24, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (ch === 'b') {
    ctx.fillStyle = v.c.gold; ctx.strokeStyle = v.c.goldDark; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - 26, 50); ctx.quadraticCurveTo(cx - 22, 30, cx - 15, 24); ctx.quadraticCurveTo(cx, 6, cx + 15, 24); ctx.quadraticCurveTo(cx + 22, 30, cx + 26, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
    v.fillCircle(cx, 53, 5, v.c.goldDark);
  } else if (ch === 'C') {
    ctx.strokeStyle = '#3f8f3c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 12, 40); ctx.quadraticCurveTo(cx - 4, 14, cx + 6, 8); ctx.moveTo(cx + 13, 42); ctx.quadraticCurveTo(cx + 10, 18, cx + 6, 8); ctx.stroke();
    v.fillCircle(cx - 13, 45, 12, pw8Col.red); v.fillCircle(cx + 14, 46, 12, pw8Col.red);
    v.fillCircle(cx - 17, 41, 3.5, 'rgba(255,255,255,0.7)'); v.fillCircle(cx + 10, 42, 3.5, 'rgba(255,255,255,0.7)');
  } else if (ch === 'L') {
    ctx.fillStyle = '#ffe36b'; ctx.strokeStyle = '#c9a62a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, 34, 26, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (ch === 'B') { ctx.save(); ctx.globalAlpha *= a; v.text('BAR', x + 22, y + 19.5, 10, '#7a4a10', 'center', true); ctx.restore(); }
}

// 8-3: Bo stops the reels from the deck below; Pip hops across on the pictures (a BAR, a tall 7, a cherry trampoline)
// and pulls the JACKPOT lever
definePreview('Slot Machine Run', {
  blurb: 'One stops the spinning reels, the other hops across on the pictures!',
  loop: 7, still: 3.4,
  draw(v, t) { pw8Fade(v, t, 7, 0.5, (v2, tt, over) => this.scene(v2, tt, over)); },
  // over: the fading-in copy at the loop's end. The sky, the cabinet's back and its bulbs, and the left ledge look
  // the same then, so it skips them and repaints only the sky behind the lever and Pip (the reels, deck and ledges are opaque)
  scene(v, t, over) {
    const ctx = v.ctx, yp = 80, cell = 28, wy = yp - cell, rw = 44, deck = 176, panelY = 136;
    const reels = [
      { x0: 76, strip: 'B7BbLB', want: 'B', tStop: 0.75, p0: 0.3 },
      { x0: 132, strip: 'BLBb7B', want: '7', tStop: 1.85, p0: 2.1 },
      { x0: 188, strip: 'BCLBbB', want: 'C', tStop: 3.35, p0: 4.6 },
    ];
    const sp = 4.2, jack = t > 5.0;
    // the cabinet, its bulbs, the two ledges, the panel and the deck below
    if (over) pw8Patch(v, 248, 0, v.W - 248, 70, v2 => v2.sky());
    else {
      v.sky();
      ctx.fillStyle = 'rgba(120,20,60,0.55)'; v.rr(62, 26, 186, panelY - 26, 12); ctx.fill();
      pw8Bulbs(v, 74, 240, 34, 16, t, 2.5);
      pw8Ledge(v, 0, 94, 66, panelY - 94 + 10);
    }
    pw8Ledge(v, 244, 70, 76, panelY - 70 + 10);
    ctx.fillStyle = v.c.stoneEdge; ctx.fillRect(0, panelY + 10, v.W, deck - panelY - 10);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 8; x < v.W; x += 30) ctx.fillRect(x, panelY + 10, 12, deck - panelY - 10);
    pw8Ledge(v, 0, deck, v.W, 8);
    // the reels
    for (const r of reels) {
      const n = r.strip.length, sym = q => r.strip[((q % n) + n) % n];
      const pS = r.p0 + sp * r.tStop;
      let target = Math.ceil(pS + 0.3); while (sym(target) !== r.want) target++;
      const stopped = t >= r.tStop, settle = v.seg(t, r.tStop, r.tStop + 0.25);
      const pos = stopped ? v.lerp(pS, target, v.ease.back(settle)) : r.p0 + sp * t;
      ctx.fillStyle = '#ffd75e'; v.rr(r.x0 - 3, wy - 3, rw + 6, cell * 3 + 6, 6); ctx.fill();
      ctx.fillStyle = '#fffaf0'; v.rr(r.x0, wy, rw, cell * 3, 4); ctx.fill();
      ctx.save(); v.rr(r.x0, wy, rw, cell * 3, 4); ctx.clip();
      const base = Math.floor(pos);
      for (let q = base - 2; q <= base + 2; q++) {
        const y = yp + (pos - q) * cell;
        if (y < wy - cell || y > wy + cell * 3) continue;
        pw8SlotSym(v, sym(q), r.x0, y, stopped ? (q === target ? 1 : 0.4) : 0.85);
      }
      if (!stopped) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(r.x0, wy, rw, cell * 3); }
      ctx.fillStyle = 'rgba(60,20,60,0.25)'; ctx.fillRect(r.x0, wy, rw, 10); ctx.fillRect(r.x0, wy + cell * 3 - 10, rw, 10);
      ctx.restore();
      // the payline frame: red while spinning, gold once a picture is a step (flashing on the jackpot)
      ctx.strokeStyle = jack && Math.floor(t * 8) % 2 ? '#fff' : stopped ? v.c.gold : 'rgba(232,52,78,0.8)'; ctx.lineWidth = stopped ? 2.5 : 2;
      v.rr(r.x0 + 0.5, yp, rw - 1, cell, 3); ctx.stroke();
    }
    // the panel with a STOP button under each reel, and the spotlight where Bo stands
    ctx.fillStyle = '#5a2e60'; ctx.fillRect(62, panelY, 186, 10); ctx.fillStyle = v.c.gold; ctx.fillRect(62, panelY, 186, 2);
    const boX = t < 1.15 ? 98 : t < 2.55 ? v.lerp(98, 154, v.ease.inOut(v.seg(t, 1.15, 1.7))) : v.lerp(154, 210, v.ease.inOut(v.seg(t, 2.55, 3.15)));
    reels.forEach((r, i) => {
      const bx = r.x0 + rw / 2, here = Math.abs(boX - bx) < 6, press = here && t > r.tStop - 0.15 && t < r.tStop + 0.2;
      if (here) {
        ctx.fillStyle = 'rgba(255,236,150,0.3)'; ctx.beginPath(); ctx.moveTo(bx - 10, panelY + 10); ctx.lineTo(bx + 10, panelY + 10); ctx.lineTo(bx + 24, deck); ctx.lineTo(bx - 24, deck); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = press ? '#ff6b7c' : '#d83a50'; ctx.strokeStyle = press ? '#fff3c4' : '#7a1428'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(bx, panelY + 5.5 + (press ? 1 : 0), 11, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (press) v.pill('STOP!', bx + 30, 158, { size: 10, bg: 'rgba(28,26,54,0.85)', col: '#fff' });
    });
    // the JACKPOT lever on the right ledge
    const pull = v.ease.out(v.seg(t, 4.85, 5.05)) * (t < 6.3 ? 1 : 1 - v.seg(t, 6.3, 6.5));
    ctx.fillStyle = v.c.goldDark; v.rr(294, 62, 12, 8, 3); ctx.fill();
    ctx.save(); ctx.translate(300, 64); ctx.rotate(-pull * 0.75);
    v.line(0, 0, 0, -24, '#d9dbe8', 3.5); v.fillCircle(0, -27, 5.5, pw8Col.red); v.fillCircle(-1.8, -29, 1.8, 'rgba(255,255,255,0.55)');
    ctx.restore();
    if (!jack) v.text('JACKPOT', 282, 24, 11, v.c.gold);
    // Pip: hops from the ledge onto each picture as it stops, boings off the cherry, pulls the lever
    let px = 36, py = 94, sq = 0, mood = 'happy';
    const hop = (a, b, x0, y0, x1, y1, h) => { const u = v.seg(t, a, b); px = v.lerp(x0, x1, u); py = v.lerp(y0, y1, u) + v.hop(u, h); };
    if (t > 1.05) hop(1.05, 1.45, 36, 94, 98, 94, 22);
    if (t > 2.2) hop(2.2, 2.6, 98, 94, 154, 80, 24);
    if (t > 3.55) hop(3.55, 3.9, 154, 80, 210, 96, 18);
    if (t > 3.9 && t <= 4.1) { px = 210; py = 96; sq = 0.4 * Math.sin(v.seg(t, 3.9, 4.1) * Math.PI); }
    if (t > 4.1) hop(4.1, 4.6, 210, 96, 266, 70, 46);
    if (t > 4.6) { px = v.lerp(266, 261, v.ease.inOut(v.seg(t, 4.6, 4.85))); py = 70; }
    const flying = (t > 1.05 && t < 1.45) || (t > 2.2 && t < 2.6) || (t > 3.55 && t < 3.9) || (t > 4.1 && t < 4.6);
    if (flying) mood = t > 4.1 ? 'wow' : 'grit';
    if (jack) { mood = 'joy'; py = 70 + v.hop(v.phase(t, 0.5), 8); }
    // the cherry trampoline squash shows under Pip's feet
    v.hero(0, px, py, { face: 1, sq, mood, shadow: !flying });
    const boWalk = (t > 1.15 && t < 1.7) || (t > 2.55 && t < 3.15);
    v.hero(1, boX, deck + (boWalk ? v.hop(v.phase(t, 0.3), 3) : jack ? v.hop(v.phase(t, 0.5, 0.25), 6) : 0), { face: 1, mood: jack ? 'joy' : 'happy' });
    if (t > 3.92 && t < 4.4) v.label('BOING!', 214, 60 - v.seg(t, 3.92, 4.4) * 6, 14, '#ff8fc7');
    // the jackpot: tickets burst out of the reels, confetti, a big gold word
    if (jack && t < 6.5) {
      const a = v.ease.back(v.seg(t, 5.0, 5.3));
      ctx.save(); ctx.translate(154, 20); ctx.scale(a, a); v.label('JACKPOT!', 0, 0, 20, v.c.gold); ctx.restore();
      for (let q = 0; q < 6; q++) {
        const u = v.seg(t, 5.05 + q * 0.08, 6.1 + q * 0.08);
        if (u <= 0 || u >= 1) continue;
        ctx.save(); ctx.globalAlpha = 1 - v.ease.in(u);
        pw8Ticket(v, 98 + (q % 3) * 56 + (q < 3 ? -10 : 10) * u * 2, yp + 14 - 50 * v.ease.out(u) + 40 * u * u, 1.1, (q - 2.5) * 0.3 + u * 2);
        ctx.restore();
      }
    }
    v.confetti(250, 44, v.seg(t, 5.0, 6.2));
  },
});

/* ---------- 8-4 Coin Pusher ---------- */

// 8-4: the fountain sprays star tokens, Pip and Bo drop them in on their own colour, the pusher shoves the pile off
// each side into that player's tube, and Bo's tube reaches the gold line first; then the tubes clear for the next
// round, so the loop needs no fade (the pusher's 3 s sweep fits the 6 s loop twice)
definePreview('Coin Pusher', {
  blurb: 'Drop star tokens on your colour so the pusher shoves them into your tube!',
  loop: 6, still: 2.7,
  draw(v, t) {
    const ctx = v.ctx, roof = 96, bed = 150, eL = 50, eR = 270, hw = 32, ph = 16, ap = 6, cr = 6;
    const pusher = tt => 160 + 56 * Math.sin(tt * Math.PI * 2 / 3);
    const c = pusher(t), split = v.clamp(pusher(t + 0.4), eL, eR);
    const pipX = 104, boX = 216, sway = Math.sin(t * Math.PI / 3), reset = v.seg(t, 5.45, 5.85);
    v.sky(); v.cloud(34 + sway * 10, 30, 0.9); v.cloud(214 - sway * 8, 24, 0.7);
    // the cabinet, the window, the felt bed and its coloured lips, the front panel
    ctx.fillStyle = '#2b1b52'; ctx.fillRect(0, roof, v.W, v.H - roof);
    ctx.fillStyle = '#3b2670'; v.rr(3, roof + 2, v.W - 6, v.H - roof, 10); ctx.fill();
    const g = ctx.createLinearGradient(0, roof + 6, 0, bed); g.addColorStop(0, '#1c2d5e'); g.addColorStop(1, '#2c4f88');
    ctx.fillStyle = g; v.rr(eL - 4, roof + 6, eR - eL + 8, bed - roof, 6); ctx.fill();
    ctx.fillStyle = '#2f8f62'; ctx.fillRect(eL, bed, eR - eL, 4); ctx.fillStyle = '#226b49'; ctx.fillRect(eL, bed + 4, eR - eL, 3);
    ctx.fillStyle = v.c.pip; ctx.fillRect(eL - 4, bed, 4, 7); ctx.fillStyle = v.c.bo; ctx.fillRect(eR, bed, 4, 7);
    ctx.fillStyle = '#211544'; v.rr(62, 160, 196, 18, 6); ctx.fill();
    v.text('COIN PUSHER', 160, 169.5, 11, v.c.gold);
    // the pile on each side of the pusher: it packs tighter as the pusher's face comes at it
    const faceL = c - hw, faceR = c + hw, pile = [];
    const row = (from, to, n, y) => { for (let i = 0; i < n; i++) pile.push(v.lerp(from, to, n > 1 ? i / (n - 1) : 0), y); };
    row(eL + 6, Math.max(eL + 26, faceL - 7), 5, bed - cr);
    row(eL + 12, Math.max(eL + 22, faceL - 14), 2, bed - cr * 2.6);
    row(eR - 6, Math.min(eR - 26, faceR + 7), 5, bed - cr);
    row(eR - 12, Math.min(eR - 22, faceR + 14), 2, bed - cr * 2.6);
    // the tokens Pip and Bo dropped in ride on top of the pile toward the edge
    const dropIn = (x0, tA, side, face, tOff) => {
      const u = v.seg(t, tA, tA + 0.45);
      if (u <= 0 || t > tOff) return;   // from tOff they are the ones tumbling off the edge
      for (let j = 0; j < 2; j++) {
        const xx = side < 0 ? Math.min(x0 - j * 11, face - 8 - j * 11) : Math.max(x0 + j * 11, face + 8 + j * 11);
        if (u < 1) pile.push(x0 - side * j * 11 * u, v.lerp(roof - 34 - j * 6, bed - cr * 2.6, v.ease.in(u)));
        else pile.push(xx, bed - cr * 2.6);
      }
    };
    // the pusher: candy stripes, a tent top, each half tinted for the side it shoves to
    const ys = bed - ph, ya = ys - ap;
    ctx.save(); ctx.beginPath(); ctx.moveTo(c - hw, bed); ctx.lineTo(c - hw, ys); ctx.lineTo(c, ya); ctx.lineTo(c + hw, ys); ctx.lineTo(c + hw, bed); ctx.closePath();
    ctx.fillStyle = '#f6efdf'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#e8445a'; ctx.beginPath();
    for (let q = -4; q < 4; q++) { const sx = c + q * 9; ctx.moveTo(sx, bed); ctx.lineTo(sx + 4.5, bed); ctx.lineTo(sx + 16, ya); ctx.lineTo(sx + 11.5, ya); ctx.closePath(); }
    ctx.fill();
    ctx.fillStyle = 'rgba(255,107,74,0.3)'; ctx.fillRect(c - hw, ya, hw, ph + ap); ctx.fillStyle = 'rgba(91,149,255,0.3)'; ctx.fillRect(c, ya, hw, ph + ap);
    ctx.restore();
    ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(c - hw, bed); ctx.lineTo(c - hw, ys); ctx.lineTo(c, ya); ctx.lineTo(c + hw, ys); ctx.lineTo(c + hw, bed); ctx.stroke();
    // Pip drops at 1.3 s (left of the pusher), Bo at 2.6 s (right of it)
    dropIn(pipX, 1.3, -1, faceL, 2.05); dropIn(boX, 2.6, 1, faceR, 3.45);
    for (let i = 0; i < pile.length; i += 2) pw8Token(v, pile[i], pile[i + 1], cr);
    // tokens shoved off the edges tumble into the tubes: two for Pip, three for Bo
    const tubes = [{ x: 8, col: v.c.pip, n0: 5, add: 2, tA: 2.05 }, { x: 280, col: v.c.bo, n0: 6, add: 3, tA: 3.45 }];
    const slot = (tb, i) => ({ x: tb.x + 10 + (i % 2) * 12 + (Math.floor(i / 2) % 2) * 2, y: 170 - Math.floor(i / 2) * 9 });
    const lineY = 170 - 4 * 9 + 4, win = t > 4.15;
    tubes.forEach((tb, k) => {
      let n = tb.n0;
      for (let q = 0; q < tb.add; q++) if (t > tb.tA + 0.15 * q + 0.5) n++;
      const glow = k === 1 && win ? (0.5 + 0.5 * Math.sin(t * 10)) * (1 - reset) : 0;
      if (glow) { ctx.save(); ctx.globalAlpha = 0.25 + glow * 0.4; ctx.strokeStyle = v.c.gold; ctx.lineWidth = 6; v.rr(tb.x, roof + 4, 32, v.H - roof - 6, 8); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; v.rr(tb.x, roof + 4, 32, v.H - roof - 6, 8); ctx.fill();
      ctx.setLineDash([4, 3]); v.line(tb.x + 3, lineY, tb.x + 29, lineY, v.c.gold, 1.6); ctx.setLineDash([]);
      // the next round: the new tokens fade away and the count goes back
      for (let i = 0; i < n; i++) {
        const s = slot(tb, i), a = i < tb.n0 ? 1 : 1 - reset;
        if (a < 1) { ctx.save(); ctx.globalAlpha = a; pw8Token(v, s.x, s.y, 5.5); ctx.restore(); } else pw8Token(v, s.x, s.y, 5.5);
      }
      ctx.strokeStyle = tb.col; ctx.lineWidth = 2.5; v.rr(tb.x, roof + 4, 32, v.H - roof - 6, 8); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(tb.x + 4, roof + 10, 3, v.H - roof - 20);
      if (reset <= 0) v.label(String(n), tb.x + 16, roof + 13, 13, tb.col);
      else {
        ctx.save(); ctx.globalAlpha = 1 - reset; v.label(String(n), tb.x + 16, roof + 13, 13, tb.col);
        ctx.globalAlpha = reset; v.label(String(tb.n0), tb.x + 16, roof + 13, 13, tb.col); ctx.restore();
      }
      for (let q = 0; q < tb.add; q++) { // the flight from the edge into the tube
        const u = v.seg(t, tb.tA + 0.15 * q, tb.tA + 0.15 * q + 0.5);
        if (u <= 0 || u >= 1) continue;
        const ex = k ? eR - 4 : eL + 4, s = slot(tb, tb.n0 + q);
        pw8Token(v, v.lerp(ex, s.x, u), v.lerp(bed - cr, s.y, u) + v.hop(u, 26), cr, 0.3 + 0.7 * Math.abs(Math.cos(u * 12)));
      }
      const pop = v.seg(t, tb.tA + 0.4, tb.tA + 1.2);
      if (pop > 0 && pop < 1) v.label('+' + tb.add, tb.x + 16 + (k ? -30 : 30), 118 - pop * 10, 15, tb.col);
    });
    // the glass the players stand on: orange where a token would go to Pip, blue where it would go to Bo
    ctx.fillStyle = 'rgba(255,107,74,0.85)'; ctx.fillRect(46, roof, split - 46, 5);
    ctx.fillStyle = 'rgba(91,149,255,0.85)'; ctx.fillRect(split, roof, 274 - split, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(split - 1.5, roof, 3, 5);
    for (const [fx, tA] of [[pipX, 1.3], [boX, 2.6]]) {
      const u = v.seg(t, tA, tA + 0.4);
      if (u > 0 && u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#fff'; v.rr(fx - 8 - 18 * u, roof, 16 + 36 * u, 5, 2.5); ctx.fill(); ctx.restore(); }
    }
    // the fountain and its spray: two tokens to each player
    ctx.fillStyle = v.c.goldDark; ctx.fillRect(154, 0, 12, 20); ctx.fillStyle = v.c.gold; ctx.fillRect(157, 0, 5, 20);
    ctx.fillStyle = v.c.goldDark; v.rr(146, 18, 28, 10, 4); ctx.fill(); ctx.fillStyle = v.c.gold; v.rr(148, 19, 24, 6, 3); ctx.fill();
    v.star(160, 22, 3.2, v.c.goldDark);
    const carry = [0, 0];
    [[pipX, 0.1], [boX, 0.3]].forEach(([hx, t0], id) => {
      for (let j = 0; j < 2; j++) {
        const u = v.seg(t, t0 + j * 0.25, t0 + j * 0.25 + 0.55), held = (id ? 2.6 : 1.3);
        if (u >= 1 && t < held) carry[id]++;
        else if (u > 0 && u < 1) pw8Token(v, v.lerp(160, hx, u), v.lerp(28, roof - 32 - j * 6, u) + v.hop(u, 26), 6, 0.3 + 0.7 * Math.abs(Math.cos(u * 10)));
      }
    });
    // Pip and Bo on the glass, each holding their tokens up, hopping to catch, a little dip to drop them in
    const pose = (id, x, tCatch, tDrop) => {
      const catching = t > tCatch && t < tCatch + 0.6, dropping = t > tDrop - 0.1 && t < tDrop + 0.15;
      const y = roof + (catching ? v.hop(v.seg(t, tCatch, tCatch + 0.6), 6) : 0);
      const cheer = id === 1 && win && t < 5.5;   // Bo's last cheer hop lands at 5.5 s
      const mood = cheer ? 'joy' : id === 0 && win && t < 4.8 ? 'wow' : dropping ? 'grit' : 'happy';
      v.hero(id, x, y + (cheer ? v.hop(v.phase(t, 0.5), 9) : 0), { face: id ? -1 : 1, mood, sq: dropping ? 0.15 : 0 });
      for (let j = 0; j < carry[id]; j++) pw8Token(v, x, y - 32 - j * 6, 6);
    };
    pose(0, pipX, 0.4, 1.3); pose(1, boX, 0.6, 2.6);
    // Bo's tube passes the gold line first
    if (win) {
      const a = v.ease.back(v.seg(t, 4.15, 4.45)) * (1 - v.ease.in(reset));
      if (a > 0.01) { ctx.save(); ctx.translate(250, 60); ctx.scale(a, a); v.label('WIN!', 0, 0, 20, v.c.gold); ctx.restore(); }
      v.star(296, 82 - v.seg(t, 4.15, 5.5) * 6, 8 * v.seg(t, 4.15, 4.3) * (1 - reset), v.c.gold);
    }
    v.confetti(296, 96, v.seg(t, 4.15, 5.4));
  },
});
