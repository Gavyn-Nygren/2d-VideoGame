/* Pip & Bo - Level 4-4 Paint the Floor: drawing a frame, the things you can use (tubes, pads, portals, rollers, the bell, the
   golden bucket), the last seconds and the count. The rules are in paint-the-floor.js, the wet paint in
   paint-the-floor-paint.js, the places in paint-the-floor-places.js. */
'use strict';

function ptfBack(st) {
  if (!st.own) return; if (!st.S) ptfOpen(st);
  const now = G.clock, dt = clamp(now - (st.drawT == null ? now : st.drawT), 0, 0.05); st.drawT = now; ptfWork(st, dt);
  const P = st.floor.paint, A = st.S[0]; if (P.far) P.far(st, now); ctx.drawImage(A.pic, 0, 0, A.w, A.h); if (P.behind) P.behind(st, now);
  ptfDigit(st); if (st.night > 0.01) ptfNight(st, 0);
}
function ptfDraw(st) {
  if (!st.own) return; const S = st.S[1], P = st.floor.paint, t = G.clock; if (P.under) P.under(st, t);
  ctx.drawImage(S.pic, 0, 0, S.w, S.h); if (st.night > 0.01) ptfNight(st, 1); ptfCells(st);
  for (const q of st.tubes) ptfTube(q, t); for (const q of st.pads) (P.pad || ptfPad)(q, t); for (const q of st.ports) ptfPort(q, t, st);
  if (st.bell) ptfBell(st.bell, t); for (const j of st.jets) ptfJet(j, t); for (const r of st.rolls) { const u = clamp((G.time - r.t0) / 0.3, 0, 1), b = Math.sin(t * 4) * 2; ctx.save(); ctx.globalAlpha = u; ctx.translate(r.x, r.y - 3 + b * 0.5); ctx.rotate(-0.18 + Math.sin(t * 2) * 0.05); blitSprite(ptfRollerArt(-1), 0, 0); ctx.restore(); Lumen.lamp(r.x, r.y - 18, 90, '#fff4d0', 0.5); if (Math.sin(t * 5 + r.x) > 0.94) FX.glint(r.x + 8, r.y - 26); }
  for (const g of st.rings) { ctx.globalAlpha = 1 - g.r / st.K.bellR; ctx.strokeStyle = PTF_COL[g.k]; ctx.lineWidth = 16; circle(g.x, g.y, g.r); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; circle(g.x, g.y, g.r + 5); ctx.stroke(); ctx.globalAlpha = 1; }
  if (st.wash && P.wash) P.wash(st, t); ptfBucketShow(st, t);
  // a soft white patch behind each hero, so they stand out in front of all that paint
  if (st.night < 1) for (const p of G.players) if (p.alive) { ctx.globalAlpha = 1 - st.night; blitSprite(artSprite('ptfHalo', 88, 88, 44, 44, c => { const g = c.createRadialGradient(0, 0, 8, 0, 0, 40); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.45, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-44, -44, 88, 88); }, 1), p.x + p.w / 2, p.y + p.h / 2 - 3); ctx.globalAlpha = 1; }
  // the count: a bright line that runs over the place
  if (G.match && G.match.phase === 'bell' && st.sweep > 0 && st.sweep < 1) { const x = st.sweep * st.cols * T, h = st.rows * T, g = ctx.createLinearGradient(x - 90, 0, x + 6, 0); g.addColorStop(0, 'rgba(255,236,170,0)'); g.addColorStop(0.9, 'rgba(255,236,170,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0.75)'); ctx.fillStyle = g; ctx.fillRect(x - 90, 0, 96, h); for (let y = 120; y < h; y += 170) Lumen.lamp(x, y, 170, '#ffe9a0', 0.7); }
}
function ptfTop(st) {
  if (!st.own) return; const t = G.clock, live = G.match && G.match.phase === 'live', P = st.floor.paint;
  for (const q of st.blobs) { const a = Math.atan2(q.vy, q.vx), v = Math.hypot(q.vx, q.vy), s = 1 + v / 700; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); ctx.fillStyle = PTF_DEEP[q.k]; ctx.beginPath(); ctx.ellipse(0, 0.8, q.r * s + 1, q.r / Math.sqrt(s) + 1, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = PTF_COL[q.k]; ctx.beginPath(); ctx.ellipse(0, 0, q.r * s, q.r / Math.sqrt(s), 0, 0, 6.3); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(q.x - q.r * 0.3, q.y - q.r * 0.4, q.r * 0.24); ctx.fill(); }
  for (const p of G.players) {
    if (!p.alive) continue; const k = p.id, cx = p.x + p.w / 2;
    // covered in the other's paint: it runs down them, and their feet leave it
    const cv = st.cover[k]; if (cv > 0) { const w = p.w * p.sx, h = (p.h + 6) * p.sy, top = p.y + p.h - h, o = 1 - k; ctx.globalAlpha = clamp(cv / 0.35, 0, 1); for (const [col, d] of [[PTF_DEEP[o], 1.2], [PTF_COL[o], 0]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, top + 4 + d * 0.6, w * 0.6 + d, 6 + d, 0, 0, 6.3); ctx.fill(); for (const [dx, l, r] of [[-0.42, 15, 3], [-0.14, 9, 2.6], [0.2, 18, 3.4], [0.45, 11, 2.6]]) { rr(cx + dx * w - r - d, top + 4, (r + d) * 2, l + d + Math.sin(t * 3 + dx * 9) * 1.5, r); ctx.fill(); } } ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.2, top + 1, 4, 1.4, -0.2, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
    // diving: a cone of paint comes down with them
    if (live && !p.grounded && st.dive[k] === 2 && st.diveT[k] >= st.K.diveHang) { const g = ctx.createLinearGradient(0, p.y - 60, 0, p.y + p.h); g.addColorStop(0, Brush.a(PTF_COL[k], 0)); g.addColorStop(1, Brush.a(PTF_COL[k], 0.75)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 3, p.y - 60); ctx.lineTo(cx + 3, p.y - 60); ctx.quadraticCurveTo(cx + 14, p.y, cx + 16, p.y + p.h - 4); ctx.lineTo(cx - 16, p.y + p.h - 4); ctx.quadraticCurveTo(cx - 14, p.y, cx - 3, p.y - 60); ctx.fill(); ctx.fillStyle = PTF_COL[k]; ctx.beginPath(); ctx.ellipse(cx, p.y + p.h + 1, 15, 6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(cx - 6, p.y + p.h - 1, 4, 1.5, 0, 0, 6.3); ctx.fill(); }
    // pushing a paint roller (it blinks in its last 1.5 s)
    const rh = st.rollHeld[k]; if (rh > 0) { if (rh > 1.5 || Math.floor(t * 8) % 2 === 0) { ctx.save(); ctx.translate(cx + p.face * 20, p.y + p.h - 1); ctx.scale(p.face, 1); blitSprite(ptfRollerArt(st.cover[k] > 0 ? 1 - k : k), 0, 0); ctx.restore(); } }
    // splat recharging: a drop over the head that fills up; full: it shines for a moment
    if (live && st.cool[k] > 0) ptfDrop(cx, p.y - 24, 1 - st.cool[k] / st.coolMax[k], PTF_COL[k]);
    if (st.night > 0.01) Lumen.lamp(cx, p.y + 8, 120, PTF_LITE[k], 0.75 * st.night);
  }
  const q = st.tip; if (q && live && G.time - q.t0 < q.life) HUD.prompt(q.k, 'act', q.text);
  if (P.front) P.front(st, t);
}
// the lights are out: the place sinks into the dark, the paint glows
function ptfNight(st, s) {
  const S = st.S[s], n = st.night, V = st.view || Cam.view(), t = G.clock; ctx.save();
  if (s === 0) { ctx.fillStyle = `rgba(5,7,24,${0.88 * n})`; ctx.fillRect(V.x - 2, V.y - 2, V.w + 4, V.h + 4); } else { const c = st.nightCv || (st.nightCv = document.createElement('canvas')); if (st.nightOf !== st.floorI) { st.nightOf = st.floorI; c.width = S.w; c.height = S.h; const g = c.getContext('2d'); g.drawImage(S.art, 0, 0, S.w, S.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0d2a'; g.fillRect(0, 0, S.w, S.h); } ctx.globalAlpha = 0.86 * n; ctx.drawImage(c, 0, 0, S.w, S.h); }
  if (S.glow) { ctx.globalAlpha = n * (0.8 + 0.08 * Math.sin(t * 3)); ctx.drawImage(S.glow, 0, 0, S.w, S.h); } ctx.restore();
}

/* ---------- the last five seconds: a number splats on the wall ---------- */
function ptfDigitArt(n) {
  return artSprite('ptfDigit' + n, 460, 460, 230, 230, c => {
    const R = Brush.rng(n * 17 + 3), blot = (col, d, dx, dy) => { c.fillStyle = col; circleOn(c, dx, dy, 118 + d); c.fill(); const Q = Brush.rng(n * 17 + 3); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + Q(-0.15, 0.15), r = Q(128, 196), b = Q(8, 20); c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = b * 0.9 + d; c.beginPath(); c.moveTo(dx + Math.cos(a) * 90, dy + Math.sin(a) * 90); c.lineTo(dx + Math.cos(a) * r, dy + Math.sin(a) * r); c.stroke(); circleOn(c, dx + Math.cos(a) * r, dy + Math.sin(a) * r, b + d * 0.5); c.fill(); } for (let i = 0; i < 5; i++) { const x = Q(-80, 80), l = Q(120, 205); c.lineWidth = Q(9, 15) + d; c.beginPath(); c.moveTo(dx + x, dy + 60); c.lineTo(dx + x, dy + l); c.stroke(); } };
    blot('#8a5a10', 6, 2, 5); blot('#ffc53d', 0, 0, 0); c.save(); c.globalAlpha = 0.6; c.strokeStyle = '#fff2c0'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 103, 3.5, 4.6); c.stroke(); c.beginPath(); c.arc(0, 0, 103, 4.8, 4.95); c.stroke(); c.restore();
    c.font = '190px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = '#4a2c08'; c.strokeText(String(n), 0, 10); c.fillStyle = '#ffffff'; c.fillText(String(n), 0, 10);
  }, 1.2);
}
function ptfDigit(st) {
  const n = st.lastDigit, m = G.match; if (!n || !m || m.phase !== 'live') return; const a = G.time - st.digitT, s = a < 0.12 ? 1.9 - 0.9 * (a / 0.12) : 1 + 0.07 * Math.exp(-(a - 0.12) * 9) * Math.cos((a - 0.12) * 40), o = clamp((1 - a) / 0.16, 0, 1);
  ctx.save(); ctx.translate(st.cols * T / 2, 292); ctx.scale(s, s); ctx.rotate((n % 2 ? 1 : -1) * 0.07); ctx.globalAlpha = o * Math.min(1, a / 0.06); blitSprite(ptfDigitArt(n), 0, 0); ctx.restore();
}

/* ---------- the things to use ---------- */
// a big tube of paint lying on the floor, its nozzle to the side it squirts to
function ptfTubeArt(empty) {
  return artSprite('ptfTube' + empty, 100, 60, 50, 50, c => {
    const O = '#3a3550', g = c.createLinearGradient(0, -34, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#e9e6f2'); g.addColorStop(1, '#a49fbc'); c.lineJoin = 'round';
    const body = d => { c.beginPath(); c.moveTo(-40 - d, -5 + d * 0.4); if (empty) { c.quadraticCurveTo(-20, -14 - d, -6, -10 - d); c.quadraticCurveTo(10, -22 - d, 22 + d, -25 - d); } else { c.quadraticCurveTo(-22, -28 - d, 0, -31 - d); c.quadraticCurveTo(14, -32 - d, 22 + d, -27 - d); } c.lineTo(22 + d, -2 + d); c.quadraticCurveTo(-10, d, -40 - d, -1 + d); c.closePath(); };
    c.fillStyle = O; body(2); c.fill(); c.fillStyle = g; body(0); c.fill(); c.save(); body(0); c.clip(); const b = c.createLinearGradient(-24, 0, 14, 0); b.addColorStop(0, '#ff6b4a'); b.addColorStop(0.48, '#ff9a5a'); b.addColorStop(0.52, '#7fb0ff'); b.addColorStop(1, '#5b95ff'); c.fillStyle = b; c.fillRect(-24, -40, 36, 50); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-40, empty ? -13 : -25, 70, 4); c.fillStyle = 'rgba(40,30,70,0.22)'; c.fillRect(-40, -7, 70, 9); c.restore();
    c.fillStyle = O; rrOn(c, -46, -13, 9, 16, 2); c.fill(); c.fillStyle = '#c9c4da'; rrOn(c, -44.6, -11.6, 6, 13, 1.5); c.fill(); // the crimped end
    c.fillStyle = O; rrOn(c, 21, -22, 11, 17, 3); c.fill(); rrOn(c, 30, -19, 12, 11, 3); c.fill(); c.fillStyle = '#d8d4e6'; rrOn(c, 22.4, -20.6, 8, 14, 2); c.fill(); c.fillStyle = '#f4f2fa'; rrOn(c, 31, -17.6, 9.6, 8, 2); c.fill(); c.strokeStyle = 'rgba(58,53,80,0.4)'; c.lineWidth = 1; for (const x of [25, 27.6]) { c.beginPath(); c.moveTo(x, -20); c.lineTo(x, -7); c.stroke(); }
  }, 1.4);
}
function ptfTube(q, t) {
  const e = q.cool > 0, f = e ? 1 - q.cool / PAINT.tubeCool : 1, sq = q.sq > 0 ? Math.sin(q.sq * 6.28) * 0.35 : 0, br = e ? 0 : Math.sin(t * 4) * 0.03;
  ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.dir * (1 + sq * 0.5 - br), (1 - sq + br) * 0.92); ctx.globalAlpha = 1; blitSprite(ptfTubeArt(f < 0.6 ? 1 : 0), 0, 0); ctx.restore();
  if (!e) { const a = 5 * Math.abs(Math.sin(t * 4)); ctx.save(); ctx.translate(q.x, q.y - 48 - a); ctx.fillStyle = '#3a3550'; ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(0, 6); ctx.fill(); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(-6, -6.4); ctx.lineTo(6, -6.4); ctx.lineTo(0, 3); ctx.fill(); ctx.restore(); }
}
function ptfJet(j, t) {
  const y = j.ty * T - 11, x0 = j.x0, x1 = j.x, L = Math.abs(x1 - x0), a = j.done ? clamp(j.done / 0.25, 0, 1) : 1, n = Math.max(2, Math.ceil(L / 14)); if (L < 4) return;
  const line = (w, col, dy) => { ctx.strokeStyle = col; ctx.lineWidth = w * a; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, yy = y + dy + u * u * 9 + Math.sin(u * L * 0.05 - t * 30) * 2.4 * u; if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); } ctx.stroke(); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  line(17, PTF_DEEP[j.k], 1.5); line(14, PTF_COL[j.k], 0); line(3, 'rgba(255,255,255,0.8)', -4); if (!j.done) { ctx.fillStyle = PTF_COL[j.k]; for (let i = 0; i < 5; i++) { circle(x1 + _fxR(-6, 10) * j.dir, y + _fxR(-12, 12), _fxR(3, 8)); ctx.fill(); } }
}
// a drum skin / a stretched canvas you bounce on
function ptfPad(q, t) {
  const u = q.t > 0 ? Math.sin(q.t / 0.45 * 9.4) * (q.t / 0.45) : 0; blitSprite(artSprite('ptfPad', 60, 34, 30, 30, c => { c.fillStyle = '#3a3550'; c.beginPath(); c.ellipse(0, -3, 25, 6, 0, 0, 6.3); c.fill(); c.strokeStyle = '#3a3550'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, -2); c.lineTo(-8, -14); c.moveTo(18, -2); c.lineTo(8, -14); c.moveTo(-18, -14); c.lineTo(-8, -2); c.moveTo(18, -14); c.lineTo(8, -2); c.stroke(); c.strokeStyle = '#e8e4f2'; c.lineWidth = 3; c.stroke(); }, 1.4), q.x, q.y);
  const y = q.y - 17 + u * 7; ctx.fillStyle = '#3a3550'; ctx.beginPath(); ctx.ellipse(q.x, y, 26, 6.5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ff7ab0'; ctx.beginPath(); ctx.ellipse(q.x, y - 1, 23.5, 4.8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffd0e4'; ctx.beginPath(); ctx.ellipse(q.x, y - 1.8 + u * 2, 17, 2.8, 0, 0, 6.3); ctx.fill();
  for (let i = 0; i < 2; i++) { const a = (t * 0.9 + i * 0.5) % 1; ctx.globalAlpha = 0.7 * Math.sin(a * 3.14); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); const Y = q.y - 30 - a * 22; ctx.moveTo(q.x - 8, Y + 5); ctx.lineTo(q.x, Y - 2); ctx.lineTo(q.x + 8, Y + 5); ctx.stroke(); } ctx.globalAlpha = 1;
}
// a portal: a gold frame with a wet picture in it that turns
const PTF_PORT = { O: ['#ff5fa8', '#ffc2de', '#a41f66'], Q: ['#ff5fa8', '#ffc2de', '#a41f66'], U: ['#28c7a8', '#b8f8e4', '#0f7a68'], V: ['#28c7a8', '#b8f8e4', '#0f7a68'] };
function ptfPort(q, t, st) {
  const c3 = PTF_PORT[q.ch], y = q.y - 9, dir = q.x < st.cols * T / 2 ? 1 : -1, w = 25, h = 33; ctx.save(); ctx.translate(q.x, y); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 6.3); ctx.clip(); ctx.fillStyle = c3[2]; ctx.fillRect(-w, -h, w * 2, h * 2);
  for (let i = 5; i > 0; i--) { const u = ((i / 5 + t * 0.35) % 1); ctx.strokeStyle = i & 1 ? c3[0] : c3[1]; ctx.lineWidth = 6 * u + 1; ctx.globalAlpha = Math.min(1, (1 - u) * 3) * 0.9; ctx.beginPath(); for (let a = 0; a <= 5.2; a += 0.35) { const r = u * (0.72 + a * 0.06), A = a + t * 2 * dir + i; ctx.lineTo(Math.cos(A) * w * r, Math.sin(A) * h * r); } ctx.stroke(); } ctx.globalAlpha = 1; if (q.t > 0) { ctx.fillStyle = Brush.a(PTF_COL[q.k || 0], clamp(q.t / 0.6, 0, 1)); ctx.fillRect(-w, -h, w * 2, h * 2); } ctx.restore();
  blitSprite(artSprite('ptfFrame', 90, 110, 45, 55, c => { for (const [lw, col] of [[13, '#4a2c10'], [10, '#d99a2c'], [5, '#ffd873'], [1.6, '#fff4c8']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(0, 0, 27, 35, 0, 0, 6.3); c.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = Math.cos(a) * 28, y2 = Math.sin(a) * 36.5; c.fillStyle = '#4a2c10'; circleOn(c, x, y2, 5); c.fill(); c.fillStyle = i % 3 ? '#e8b040' : '#fff0b0'; circleOn(c, x, y2, 3.4); c.fill(); } c.fillStyle = '#4a2c10'; c.beginPath(); c.moveTo(-15, -38); c.quadraticCurveTo(0, -56, 15, -38); c.fill(); c.fillStyle = '#ffd873'; c.beginPath(); c.moveTo(-10, -40); c.quadraticCurveTo(0, -51, 10, -40); c.fill(); }, 1.4), 0, 0);
  ctx.restore(); Lumen.lamp(q.x, y, 120, c3[0], 0.55 + 0.15 * Math.sin(t * 3));
}
function ptfBell(b, t) {
  const dt = 1 / 60; b.v += (-b.swing * 46 - b.v * 1.1) * dt; b.swing = clamp(b.swing + b.v * dt, -0.9, 0.9); const on = b.cool <= 0; ctx.save(); ctx.translate(b.x, b.y - 40); ctx.rotate(b.swing); blitSprite(artSprite('ptfBell', 90, 100, 45, 10, c => {
    const O = '#5a3410', g = c.createLinearGradient(-26, 0, 28, 0); g.addColorStop(0, '#c07c1e'); g.addColorStop(0.35, '#ffe08a'); g.addColorStop(0.7, '#e8a52e'); g.addColorStop(1, '#a8641a'); const bell = d => { c.beginPath(); c.moveTo(-10 - d, 10 - d); c.quadraticCurveTo(-18 - d, 14, -19 - d, 36); c.quadraticCurveTo(-21 - d, 52, -32 - d, 60 + d); c.lineTo(32 + d, 60 + d); c.quadraticCurveTo(21 + d, 52, 19 + d, 36); c.quadraticCurveTo(18 + d, 14, 10 + d, 10 - d); c.closePath(); };
    c.strokeStyle = O; c.lineWidth = 6; circleOn(c, 0, 5, 6); c.stroke(); c.strokeStyle = '#e8b040'; c.lineWidth = 3; c.stroke(); c.fillStyle = O; circleOn(c, 0, 66, 9); c.fill(); c.fillStyle = '#d99a2c'; circleOn(c, 0, 66, 6.6); c.fill(); c.fillStyle = O; bell(2.4); c.fill(); c.fillStyle = g; bell(0); c.fill(); c.strokeStyle = 'rgba(90,52,16,0.6)'; c.lineWidth = 2; for (const [y, w] of [[32, 18.6], [51, 25]]) { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 5, w, y); c.stroke(); } c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-7, 28, 2.6, 11, 0.12, 0, 6.3); c.fill(); }, 1.4), 0, 0); if (!on) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#3a3550'; ctx.beginPath(); ctx.moveTo(-10, 10); ctx.quadraticCurveTo(-18, 14, -19, 36); ctx.quadraticCurveTo(-21, 52, -32, 60); ctx.lineTo(32, 60); ctx.quadraticCurveTo(21, 52, 19, 36); ctx.quadraticCurveTo(18, 14, 10, 10); ctx.fill(); } ctx.restore();
  if (on) { Lumen.lamp(b.x, b.y - 6, 130, '#ffe08a', 0.5 + 0.15 * Math.sin(t * 4)); if (Math.sin(t * 3.1) > 0.985) FX.glint(b.x - 8 + Math.sin(t * 9) * 12, b.y - 14, '#fff6c8', 12); }
}
function ptfRollerArt(k) { // on the floor at 0, 0, pushed to the right; k -1: a fresh one
  return artSprite('ptfRoll' + k, 90, 80, 45, 70, c => {
    const O = '#2c2840', col = k < 0 ? '#fbf8ff' : PTF_COL[k], dk = k < 0 ? '#c4bed6' : PTF_DEEP[k], li = k < 0 ? '#ffffff' : PTF_LITE[k]; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, s] of [[6.4, O], [3.2, '#b9b4cc']]) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(3, -10); c.lineTo(3, -25); c.lineTo(-12, -25); c.lineTo(-16, -31); c.stroke(); } c.save(); c.translate(-16, -31); c.rotate(-0.55); c.fillStyle = O; rrOn(c, -6, -25, 11, 27, 5); c.fill(); c.fillStyle = '#ff9a3c'; rrOn(c, -4.4, -23.4, 7.8, 23.6, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-3, -21, 1.8, 17); c.restore();
    c.fillStyle = O; rrOn(c, -14, -21, 34, 22, 9); c.fill(); const g = c.createLinearGradient(0, -19, 0, 0); g.addColorStop(0, li); g.addColorStop(0.35, col); g.addColorStop(1, dk); c.fillStyle = g; rrOn(c, -12, -19, 30, 18, 7.6); c.fill(); c.strokeStyle = Brush.a(dk, 0.55); c.lineWidth = 1; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-9 + i * 4, -18); c.lineTo(-7.4 + i * 4, -2); c.stroke(); } c.fillStyle = 'rgba(255,255,255,0.85)'; rrOn(c, -8, -16.6, 17, 2.6, 1.3); c.fill();
    if (k >= 0) { c.fillStyle = col; for (const [x, r] of [[-9, 3], [0, 2.4], [9, 3.6], [15, 2.4]]) { circleOn(c, x, 0, r); c.fill(); } }
  }, 1.4);
}
function ptfDrop(x, y, f, col) {
  const path = d => { ctx.beginPath(); ctx.moveTo(x, y - 10 - d); ctx.bezierCurveTo(x + 3, y - 5, x + 7 + d, y - 1, x + 7 + d, y + 3); ctx.arc(x, y + 3, 7 + d, 0, 3.1416); ctx.bezierCurveTo(x - 7 - d, y - 1, x - 3, y - 5, x, y - 10 - d); ctx.closePath(); };
  path(1.6); ctx.fillStyle = 'rgba(28,26,54,0.75)'; ctx.fill(); path(0); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(); ctx.save(); path(0); ctx.clip(); const t = y + 10 - 20 * clamp(f, 0, 1); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 8, t); ctx.quadraticCurveTo(x - 4, t - 2 * Math.sin(G.clock * 8), x, t); ctx.quadraticCurveTo(x + 4, t + 2 * Math.sin(G.clock * 8), x + 8, t); ctx.lineTo(x + 8, y + 12); ctx.lineTo(x - 8, y + 12); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - 2.8, y + 1, 1.3, 2.8, 0.3, 0, 6.3); ctx.fill();
}
function ptfBucketArt() {
  return artSprite('ptfBucket', 90, 90, 45, 60, c => {
    const O = '#6a3f0a', g = c.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#d08a1a'); g.addColorStop(0.35, '#ffe79a'); g.addColorStop(0.7, '#ffc53d'); g.addColorStop(1, '#b87412'); c.lineJoin = 'round';
    c.strokeStyle = O; c.lineWidth = 5; c.beginPath(); c.arc(0, -30, 21, 3.3, 6.12); c.stroke(); c.strokeStyle = '#ffd873'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = O; c.beginPath(); c.moveTo(-25, -34); c.lineTo(25, -34); c.lineTo(20, 2); c.lineTo(-20, 2); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-22, -32); c.lineTo(22, -32); c.lineTo(17.6, -0.6); c.lineTo(-17.6, -0.6); c.closePath(); c.fill();
    c.fillStyle = 'rgba(106,63,10,0.45)'; c.fillRect(-20.6, -13, 41, 3); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.moveTo(-14, -29); c.lineTo(-9, -29); c.lineTo(-9.6, -5); c.lineTo(-13, -5); c.fill(); c.fillStyle = O; c.beginPath(); c.ellipse(0, -33, 26, 7, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffd873'; c.beginPath(); c.ellipse(0, -33.4, 23.6, 5.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff8dc'; c.beginPath(); c.ellipse(0, -33, 20, 4, 0, 0, 6.3); c.fill(); for (const [x, l] of [[-13, 12], [-4, 7], [9, 15]]) { rrOn(c, x - 3, -32, 6, l, 3); c.fill(); }
    c.fillStyle = '#ffffff'; for (const [x, y, r] of [[13, -18, 5], [-2, -8, 3.4]]) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
  }, 1.4);
}
function ptfBucketShow(st, t) {
  for (const f of st.fx) if (f.kind === 'tip') { const u = clamp((G.time - f.t0) / 0.4, 0, 1); ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(f.x, f.y - 14 - 40 * u); ctx.rotate(u * 5); blitSprite(ptfBucketArt(), 0, 14); ctx.restore(); }
  const b = st.bucket; if (!b) return; const u = clamp(b.t / st.K.bucketFall, 0, 1), y = b.y - (1 - u) * 420, sw = (1 - u) * Math.sin(t * 5) * 0.2, bob = u >= 1 ? Math.sin(t * 5) * 2 : 0;
  ctx.fillStyle = `rgba(28,26,54,${0.1 + 0.25 * u})`; ctx.beginPath(); ctx.ellipse(b.x, b.y, 8 + 18 * u, 3, 0, 0, 6.3); ctx.fill(); Lumen.lamp(b.x, y - 20, 170, '#ffd873', 0.9);
  if (u >= 1) { ctx.save(); ctx.translate(b.x, b.y - 22); ctx.globalAlpha = 0.4; ctx.fillStyle = '#ffe9a8'; for (let i = 0; i < 10; i++) { ctx.rotate(0.628); const l = 50 + 8 * Math.sin(t * 4 + i * 2); ctx.beginPath(); ctx.moveTo(-4 + Math.sin(t) * 0, -16); ctx.lineTo(4, -16); ctx.lineTo(9, -l); ctx.lineTo(-9, -l); ctx.fill(); } ctx.restore(); }
  ctx.save(); ctx.translate(b.x, y - 2 + bob); ctx.rotate(sw); if (u < 1) { ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 5); ctx.strokeStyle = '#6a3f0a'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const x of [-46, -16, 16, 46]) { ctx.moveTo(0, -50); ctx.lineTo(x, -112); } ctx.stroke(); ctx.fillStyle = '#6a3f0a'; ctx.beginPath(); ctx.arc(0, -110, 52, 3.1416, 0); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.fillStyle = i & 1 ? '#ffffff' : '#ffc53d'; ctx.beginPath(); ctx.moveTo(0, -159); ctx.quadraticCurveTo(-49 + i * 24.5, -150, -49 + i * 24.5, -111); ctx.quadraticCurveTo(-37 + i * 24.5, -119, -24.5 + i * 24.5, -111); ctx.quadraticCurveTo(-24.5 + i * 24.5, -150, 0, -159); ctx.fill(); } ctx.restore(); }
  blitSprite(ptfBucketArt(), 0, 0); ctx.restore(); if (u >= 1 && G.match && G.match.phase === 'live') HUD.point(b.x, b.y - 58, { col: C.gold, id: 'bucket' });
}

/* ---------- the score ---------- */
// between two rounds the winner's paint runs down over everything and off again (white after a tie): the next place stands behind it
function ptfSheet(st, m) {
  const a = m.phase === 'end' && m.end && !m.end.final ? clamp((m.t - (MATCH.end - 0.55)) / 0.5, 0, 1) : 0, b = a ? 0 : clamp((G.clock - (st.openAt == null ? -9 : st.openAt)) / 0.6, 0, 1); if (!a && b >= 1) return; if (a) st.sheetK = m.end.winner; const t = G.clock, k = st.sheetK >= 0 ? st.sheetK : -1, col = k < 0 ? '#fbf8f6' : PTF_COL[k], deep = k < 0 ? '#b9b1c8' : PTF_DEEP[k], lite = k < 0 ? '#ffffff' : PTF_LITE[k];
  if (reduceMotion) { ctx.globalAlpha = a || 1 - b; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; return; }
  const lo = x => (a ? -70 + (H + 150) * a * a * (3 - 2 * a) : H + 90) + 46 * Math.sin(x * 0.021 + 1.3) + 26 * Math.sin(x * 0.057), hi = x => (b > 0 || !a ? -110 + (H + 230) * b * b : -200) + 34 * Math.sin(x * 0.026 + 4) + 16 * Math.sin(x * 0.07);
  for (const [d, c] of [[7, deep], [0, col]]) { ctx.fillStyle = c; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 12) ctx.lineTo(x, hi(x) - d * 0.4); for (let x = W + 20; x >= -20; x -= 12) ctx.lineTo(x, lo(x) + d); ctx.closePath(); ctx.fill(); if (a) for (let i = 0; i < 22; i++) { const x = 20 + i * 44 + (hash(i, 5) % 20), l = 30 + hash(i, 9) % 90, r = 7 + hash(i, 2) % 8; rr(x - r, lo(x) - 20, r * 2, l + d, r); ctx.fill(); } }
  // light along its upper edge, on the drops, and streaks that slide down
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; if (!a) { ctx.beginPath(); for (let x = -20; x <= W + 20; x += 12) ctx.lineTo(x, hi(x) + 13); ctx.stroke(); } else for (let i = 0; i < 22; i++) { const x = 20 + i * 44 + (hash(i, 5) % 20), l = 30 + hash(i, 9) % 90, r = 7 + hash(i, 2) % 8; ctx.lineWidth = r * 0.36; ctx.beginPath(); ctx.moveTo(x - r * 0.45, lo(x) + l - 42); ctx.lineTo(x - r * 0.45, lo(x) + l - 28); ctx.stroke(); }
  for (let i = 0; i < 30; i++) { const x = 16 + i * 33 + hash(i, 4) % 14, l = 26 + hash(i, 8) % 70, y = ((hash(i, 3) % 900 + t * (380 + hash(i, 6) % 240)) % (H + 260)) - 130; if (y > hi(x) + 40 && y + l < lo(x) - 6) { ctx.strokeStyle = i % 3 ? Brush.a(lite, 0.5) : Brush.a(deep, 0.3); ctx.lineWidth = 4 + hash(i, 7) % 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + l); ctx.stroke(); } }
}
function ptfHud(st) {
  const m = G.match; if (!st.own || !m) return; if (m.phase === 'end' || m.phase === 'ready') ptfSheet(st, m); const big = hudBig(), now = G.time, N = st.n, bell = m.phase === 'bell', over = m.phase === 'end' || m.phase === 'over', hide = m.phase === 'live' && m.timeLeft <= st.K.hideAt;
  const c = bell ? st.counted : st.count, S = big ? { w: 640, h: 48, y: 484, fs: 26, bw: 350, bh: 22 } : { w: 470, h: 36, y: 496, fs: 19, bw: 280, bh: 16 }, grow = bell || (over && m.t < 9) ? 1 : 0; st.hudG = approach(st.hudG || 0, grow, 0.06); const k0 = 1 + 0.32 * st.hudG, cy = S.y + S.h / 2;
  if (m.phase === 'ready' || m.phase === 'count' || m.phase === 'intro') { st.cov = 0; return; }
  st.cov = approach(st.cov || 0, hide ? 1 : 0, bell ? 0.1 : 0.04);
  ctx.save(); ctx.translate(W / 2, cy - 10 * st.hudG); ctx.scale(k0, k0); ctx.translate(-W / 2, -cy); const x0 = pill(W / 2, S.y, S.w, S.h, 'center'), bx = W / 2 - S.bw / 2, by = cy - S.bh / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(bx, by, S.bw, S.bh, S.bh / 2); ctx.fill(); ctx.save(); rr(bx, by, S.bw, S.bh, S.bh / 2); ctx.clip();
  for (const k of [0, 1]) { const f = S.bw * c[k] / N, X = k ? bx + S.bw - f : bx, e = k ? X : X + f, d = k ? -1 : 1; if (f < 0.5) continue; ctx.fillStyle = PTF_COL[k]; ctx.beginPath(); ctx.moveTo(k ? bx + S.bw : bx, by); ctx.lineTo(e, by); for (let i = 0; i <= 6; i++) ctx.lineTo(e + d * (1.5 + 2 * Math.sin(now * 5 + i * 1.3 + k)), by + S.bh * i / 6); ctx.lineTo(k ? bx + S.bw : bx, by + S.bh); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(Math.min(X, X + f) + 3, by + 2.5, Math.max(0, f - 6), 2.4); }
  ctx.restore(); ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 2 - 1, by - 3, 2, S.bh + 6);
  const r0 = Math.round(100 * c[0] / N), r1 = Math.round(100 * c[1] / N), dec = !hide && r0 === r1 && c[0] !== c[1], lead = c[0] === c[1] ? -1 : c[0] > c[1] ? 0 : 1, pulse = bell ? (st.slamT && now - st.slamT < 0.3 ? 1 - (now - st.slamT) / 0.3 : 0) : Math.max(0, 1 - (now - st.leadT) / 0.25);
  for (let k = 0; k < 2; k++) { const s = hide || (st.cov > 0.5 && !bell && !over) ? (k ? '?? ' : '') + NAMES[k] + (k ? '' : ' ??') : k === 0 ? NAMES[0] + ' ' + paintPct(c[0], N, dec) + '%' : paintPct(c[1], N, dec) + '% ' + NAMES[1], sc = k === lead && !hide ? 1 + 0.3 * pulse : 1; ctx.save(); ctx.translate(k ? x0 + S.w - 16 : x0 + 16, cy + 0.5); ctx.scale(sc, sc); text(s, 0, 0, dec ? S.fs - 3 : S.fs, PTF_LITE[k], k ? 'right' : 'left'); ctx.restore(); if (st.cb[k] && !hide) { ctx.fillStyle = C.gold; ctx.beginPath(); ptfStar(k ? bx + S.bw + 9 : bx - 9, cy, 7 * (0.85 + 0.15 * Math.sin(now * 8))); ctx.fill(); } }
  // the last ten seconds: gold paint over the bar, nobody knows
  if (st.cov > 0) { const w = S.bw + 14, h = S.bh + 12, u = st.cov; ctx.save(); ctx.beginPath(); ctx.rect(bx - 8, by - 8, w * Math.min(1, u * 1.2) + 2, h + 30); ctx.clip(); ctx.fillStyle = '#a86a10'; rr(bx - 7, by - 4.5, w, h, h / 2); ctx.fill(); ctx.fillStyle = C.gold; rr(bx - 7, by - 6, w, h, h / 2); ctx.fill(); for (let i = 0; i < 9; i++) { const X = bx + 6 + i * (w - 26) / 8, l = 5 + (hash(i, 3) % 9) * u; rr(X - 3, by + h - 12, 6, l + 6, 3); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.65)'; rr(bx + 4, by - 3, w - 30, 2.8, 1.4); ctx.fill(); ctx.restore(); if (u >= 0.9) for (const X of [-60, 0, 60]) text('?', W / 2 + X, cy + 1 + Math.sin(now * 7 + X) * 1.6, S.fs + 2, '#6a3f0a', 'center'); }
  ctx.restore();
}
