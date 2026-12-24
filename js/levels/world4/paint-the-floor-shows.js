/* Pip & Bo - Level 4-4 Paint the Floor: drawing a frame, the things you can use (tubes, pads, portals, rollers, the bell, the
   golden bucket), the last seconds and the count. The rules are in paint-the-floor.js, the wet paint in
   paint-the-floor-paint.js, the places in paint-the-floor-places.js. */
'use strict';

function ptfBack(st) {
  if (!st.own) return; if (Quill.scouting) ptfScout(st); if (!st.S) ptfOpen(st);
  const now = G.clock, dt = clamp(now - (st.drawT == null ? now : st.drawT), 0, 0.05), P = st.floor.paint; st.drawT = now; if (P.far) P.far(st, now); if (!st.S) return; // (its pictures are still being painted)
  ptfWork(st, dt); if (!st.S) return; const A = st.S[0]; Quill.bare(() => ctx.drawImage(A.pic, 0, 0, A.w, A.h)); if (P.behind) P.behind(st, now);
  ptfDigit(st); if (st.night > 0.01) Quill.bare(() => ptfNight(st, 0));
}
function ptfDraw(st) {
  if (!st.own) return; const S = st.S && st.S[1], P = st.floor.paint, t = G.clock; if (P.under) P.under(st, t);
  if (S) Quill.bare(() => { ctx.drawImage(S.pic, 0, 0, S.w, S.h); if (st.night > 0.01) ptfNight(st, 1); ptfCells(st); });
  for (const q of st.tubes) ptfTube(q, t); for (const q of st.pads) (P.pad || ptfPad)(q, t); for (const q of st.ports) ptfPort(q, t, st);
  if (st.bell) ptfBell(st.bell, t); for (const j of st.jets) ptfJet(j, t); for (const r of st.rolls) { const u = clamp((G.time - r.t0) / 0.3, 0, 1), b = Math.sin(t * 4) * 2; ctx.save(); ctx.globalAlpha = u; ctx.translate(r.x, r.y - 3 + b * 0.5); ctx.rotate(-0.18 + Math.sin(t * 2) * 0.05); blitSprite(ptfRollerArt(-1), 0, 0); ctx.restore(); Lumen.lamp(r.x, r.y - 18, 90, '#fff4d0', 0.5); if (Math.sin(t * 5 + r.x) > 0.94) FX.glint(r.x + 8, r.y - 26); }
  Quill.bare(() => { for (const g of st.rings) { ctx.globalAlpha = 1 - g.r / st.K.bellR; for (const [w, col] of [[19, PTF_INK[g.k]], [15, PTF_COL[g.k]], [2.6, 'rgba(255,246,226,0.8)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; circle(g.x, g.y, g.r + (w < 4 ? 4 : 0)); ctx.stroke(); } ctx.globalAlpha = 1; } });
  if (st.wash && P.wash) P.wash(st, t); ptfBucketShow(st, t);
  // a soft pale patch behind each hero, so they stand out in front of all that paint
  if (st.night < 1) for (const p of G.players) if (p.alive) { ctx.globalAlpha = 1 - st.night; blitSprite(artSprite('ptfHalo', 88, 88, 44, 44, c => { c = Quill.raw(c); const g = c.createRadialGradient(0, 0, 8, 0, 0, 40); g.addColorStop(0, 'rgba(255,247,230,0.72)'); g.addColorStop(0.45, 'rgba(255,247,230,0.44)'); g.addColorStop(1, 'rgba(255,247,230,0)'); c.fillStyle = g; c.fillRect(-44, -44, 88, 88); }, 1), p.x + p.w / 2, p.y + p.h / 2 - 3); ctx.globalAlpha = 1; }
  // the count: a bright line that runs over the place
  if (G.match && G.match.phase === 'bell' && st.sweep > 0 && st.sweep < 1) { const x = st.sweep * st.cols * T, h = st.rows * T, g = ctx.createLinearGradient(x - 90, 0, x + 6, 0); g.addColorStop(0, 'rgba(255,236,170,0)'); g.addColorStop(0.9, 'rgba(255,236,170,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0.75)'); ctx.fillStyle = g; ctx.fillRect(x - 90, 0, 96, h); for (let y = 120; y < h; y += 170) Lumen.lamp(x, y, 170, '#ffe9a0', 0.7); }
}
function ptfTop(st) {
  if (!st.own) return; const t = G.clock, live = G.match && G.match.phase === 'live', P = st.floor.paint; Quill.bare(() => {
  for (const q of st.blobs) { const a = Math.atan2(q.vy, q.vx), v = Math.hypot(q.vx, q.vy), s = 1 + v / 700; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); ctx.fillStyle = PTF_DEEP[q.k]; ctx.beginPath(); ctx.ellipse(0, 0.8, q.r * s + 1, q.r / Math.sqrt(s) + 1, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = PTF_COL[q.k]; ctx.beginPath(); ctx.ellipse(0, 0, q.r * s, q.r / Math.sqrt(s), 0, 0, 6.3); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(255,246,226,0.8)'; circle(q.x - q.r * 0.3, q.y - q.r * 0.4, q.r * 0.24); ctx.fill(); }
  for (const p of G.players) {
    if (!p.alive) continue; const k = p.id, cx = p.x + p.w / 2;
    // covered in the other's paint: it runs down them, and their feet leave it
    const cv = st.cover[k]; if (cv > 0) { const w = p.w * p.sx, h = (p.h + 6) * p.sy, top = p.y + p.h - h, o = 1 - k; ctx.globalAlpha = clamp(cv / 0.35, 0, 1); for (const [col, d] of [[PTF_DEEP[o], 1.2], [PTF_COL[o], 0]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, top + 4 + d * 0.6, w * 0.6 + d, 6 + d, 0, 0, 6.3); ctx.fill(); for (const [dx, l, r] of [[-0.42, 15, 3], [-0.14, 9, 2.6], [0.2, 18, 3.4], [0.45, 11, 2.6]]) { rr(cx + dx * w - r - d, top + 4, (r + d) * 2, l + d + Math.sin(t * 3 + dx * 9) * 1.5, r); ctx.fill(); } } ctx.fillStyle = 'rgba(255,246,226,0.8)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.2, top + 1, 4, 1.4, -0.2, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
    // diving: a cone of paint comes down with them
    if (live && !p.grounded && st.dive[k] === 2 && st.diveT[k] >= st.K.diveHang) { const g = ctx.createLinearGradient(0, p.y - 60, 0, p.y + p.h); g.addColorStop(0, Brush.a(PTF_COL[k], 0)); g.addColorStop(1, Brush.a(PTF_COL[k], 0.75)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 3, p.y - 60); ctx.lineTo(cx + 3, p.y - 60); ctx.quadraticCurveTo(cx + 14, p.y, cx + 16, p.y + p.h - 4); ctx.lineTo(cx - 16, p.y + p.h - 4); ctx.quadraticCurveTo(cx - 14, p.y, cx - 3, p.y - 60); ctx.fill(); ctx.fillStyle = PTF_COL[k]; ctx.beginPath(); ctx.ellipse(cx, p.y + p.h + 1, 15, 6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,246,226,0.75)'; ctx.beginPath(); ctx.ellipse(cx - 6, p.y + p.h - 1, 4, 1.5, 0, 0, 6.3); ctx.fill(); }
    // pushing a paint roller (it blinks in its last 1.5 s)
    const rh = st.rollHeld[k]; if (rh > 0) { if (rh > 1.5 || Math.floor(t * 8) % 2 === 0) { ctx.save(); ctx.translate(cx + p.face * 20, p.y + p.h - 1); ctx.scale(p.face, 1); blitSprite(ptfRollerArt(st.cover[k] > 0 ? 1 - k : k), 0, 0); ctx.restore(); } }
    // splat recharging: a drop over the head that fills up; full: it shines for a moment
    if (live && st.cool[k] > 0) ptfDrop(cx, p.y - 24, 1 - st.cool[k] / st.coolMax[k], PTF_COL[k]);
    if (st.night > 0.01) Lumen.lamp(cx, p.y + 8, 120, PTF_LITE[k], 0.75 * st.night);
  }
  });
  const q = st.tip; if (q && live && G.time - q.t0 < q.life) HUD.prompt(q.k, 'act', q.text);
  if (P.front) P.front(st, t);
}
// the lights are out: the place sinks into the dark, the paint glows
function ptfNight(st, s) {
  if (!st.S) return; const S = st.S[s], n = st.night, V = st.view || Cam.view(), t = G.clock; ctx.save();
  if (s === 0) { ctx.fillStyle = `rgba(12,14,30,${0.88 * n})`; ctx.fillRect(V.x - 2, V.y - 2, V.w + 4, V.h + 4); } else { const c = st.nightCv || (st.nightCv = document.createElement('canvas')); if (st.nightOf !== st.floorI) { st.nightOf = st.floorI; c.width = S.w; c.height = S.h; const g = c.getContext('2d'); g.drawImage(S.art, 0, 0, S.w, S.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#12142a'; g.fillRect(0, 0, S.w, S.h); } ctx.globalAlpha = 0.86 * n; ctx.drawImage(c, 0, 0, S.w, S.h); }
  if (S.glow) { ctx.globalAlpha = n * (0.8 + 0.08 * Math.sin(t * 3)); ctx.drawImage(S.glow, 0, 0, S.w, S.h); } ctx.restore();
}

/* ---------- the last five seconds: a number splats on the wall ---------- */
function ptfDigitArt(n) {
  return artSprite('ptfDigit' + n, 460, 460, 230, 230, c => {
    c = Quill.raw(c); const R = Brush.rng(n * 17 + 3), q = [], A = []; for (let i = 0; i < 15; i++) A.push([i / 15 * 6.283 + R(-0.15, 0.15), R(20, 88), R(0.05, 0.1)]); for (let i = 0; i < 220; i++) { const a = i / 220 * 6.283; let r = 116 + 5 * Math.sin(a * 3 + n) + 3 * Math.sin(a * 7); for (const [b, h, w] of A) { let d = Math.abs(a - b); d = Math.min(d, 6.283 - d); r += h * Math.exp(-(d * d) / (w * w)); } q.push(Math.cos(a) * r, Math.sin(a) * r); }
    const P = W4.poly(q), col = '#e9b544', ink = '#4a2c12', drips = []; for (let i = 0; i < 6; i++) { const x = R(-80, 80), l = R(150, 214); drips.push(W4.loop([x - 6, 60, x - 5, l - 12, x - 7, l - 4, x, l + 5, x + 7, l - 4, x + 5, l - 12, x + 6, 60])); } for (const D of drips) { Quill.ink(c, D, 6, ink, { seed: 1 }); Quill.fill(c, D, col); } Quill.ink(c, P, 7, ink, { seed: n }); Quill.fill(c, P, col); W4.inside(c, P, () => { Quill.dabs(c, [-200, -200, 400, 400], ['#f6cf6c', '#c98a2c', '#f0c052'], 90, { size: [40, 130], a: 0.4, turn: 0.8, seed: n }); Quill.hatch(c, [-200, -60, 380, 260], { ang: -0.95, gap: 9, len: 26, w: 1.8, col: ink, a: 0.4, dens: (X, Y) => clamp((Y - X) / 190 - 0.2, 0, 0.7), seed: n }); }); for (let i = 0; i < 13; i++) { const a = R(0, 6.28), d = R(176, 218), r = R(3, 8), D = Quill.path(g => g.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, 6.3)); Quill.fill(c, D, col); Quill.ink(c, D, 2, ink, {}); } Quill.lines(c, [[52, -90, 84, -58, 98, -22], [-60, -88, -34, -101]], 9, 'rgba(255,246,220,0.75)', { smooth: true, a: 0.5, b: 0.6 });
    c.font = '190px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 19; c.strokeStyle = ink; c.strokeText(String(n), 0, 10); c.fillStyle = '#fff6e2'; c.fillText(String(n), 0, 10);
  }, 1.4);
}
function ptfDigit(st) {
  const n = st.lastDigit, m = G.match; if (!n || !m || m.phase !== 'live') return; const a = G.time - st.digitT, s = a < 0.12 ? 1.9 - 0.9 * (a / 0.12) : 1 + 0.07 * Math.exp(-(a - 0.12) * 9) * Math.cos((a - 0.12) * 40), o = clamp((1 - a) / 0.16, 0, 1);
  ctx.save(); ctx.translate(st.cols * T / 2, 292); ctx.scale(s, s); ctx.rotate((n % 2 ? 1 : -1) * 0.07); ctx.globalAlpha = o * Math.min(1, a / 0.06); blitSprite(ptfDigitArt(n), 0, 0); ctx.restore();
}

/* ---------- the things to use ---------- */
// a big tube of paint lying on the floor, its nozzle to the side it squirts to
function ptfTubeArt(empty) {
  return W4.pic('ptfTube' + empty, 108, 64, 52, 50, c => {
    const M = ['#d9d6cf', '#fbf7ea', '#a7a6a8', '#77787e', '#2f2a2c'], body = W4.loop(empty ? [-40, -5, -22, -12, -6, -10, 10, -20, 22, -25, 23, -12, 22, -2, -8, -1, -40, -1] : [-40, -5, -26, -22, -6, -30, 10, -31, 22, -26, 23, -12, 22, -2, -8, -1, -40, -1]); QB.shadow(c, 0, 0, 42, 0.3);
    Quill.form(c, body, M[0], { w: 1.8, seed: 3, ink: M[4], mark: () => { for (const [x, l, k] of [[-24, 19, 0], [-5, 18, 1]]) { c.fillStyle = PTF_COL[k]; c.fillRect(x, -40, l, 44); Quill.dabs(c, [x, -36, l, 38], [PTF_LITE[k], PTF_DEEP[k]], 9, { size: [8, 20], a: 0.3, seed: k }); } Quill.lines(c, [[-24, -40, -24, 4], [-5, -40, -5, 4], [13, -40, 13, 4]], 1.2, M[4], { a: 0, b: 0 }); PtfPen.star(c, 4, empty ? -9 : -15, 6.4, '#f4e2ac', M); } });
    Quill.lines(c, empty ? [[-30, -6, -16, -9, -4, -7], [-10, -4, 4, -9, 14, -8]] : [[-34, -8, -30, -14], [16, -24, 18, -8]], 1, 'rgba(47,42,44,0.55)', { smooth: true }); Quill.lines(c, [empty ? [-2, -10, 14, -20] : [-16, -23, 2, -28, 16, -27]], 2.2, 'rgba(255,250,234,0.85)', { smooth: true });
    W4.slab(c, -46, -13, 8, 15, M[2], 3, { w: 1.4 }); W4.slab(c, 22, -22, 8, 16, M[2], 4, { w: 1.4 }); W4.slab(c, 30, -19, 11, 11, '#c9a25c', 5, { w: 1.4 }); Quill.lines(c, [[33, -18, 33, -9], [36, -18, 36, -9], [39, -18, 39, -9]], 0.9, 'rgba(47,42,44,0.6)', { a: 0, b: 0 });
  }, 1.8);
}
function ptfArrow(x, y, dir) { blitSprite(W4.pic('ptfArrow' + dir, 28, 26, 14, 13, c => { const d = dir; Quill.form(c, W4.poly([-8, -5 * d, 0, -2.4 * d, 8, -5 * d, 0, 8 * d]), '#f0c25a', { w: 1.7, ink: '#4a2c12', cross: false, seed: 2 }); }, 1.8), x, y); }
function ptfTube(q, t) {
  const e = q.cool > 0, f = e ? 1 - q.cool / PAINT.tubeCool : 1, sq = q.sq > 0 ? Math.sin(q.sq * 6.28) * 0.35 : 0, br = e ? 0 : Math.sin(t * 4) * 0.03;
  ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.dir * (1 + sq * 0.5 - br), (1 - sq + br) * 0.92); ctx.globalAlpha = 1; blitSprite(ptfTubeArt(f < 0.6 ? 1 : 0), 0, 0); ctx.restore();
  if (!e) ptfArrow(q.x, q.y - 50 - 5 * Math.abs(Math.sin(t * 4)), 1);
}
function ptfJet(j, t) {
  const y = j.ty * T - 11, x0 = j.x0, x1 = j.x, L = Math.abs(x1 - x0), a = j.done ? clamp(j.done / 0.25, 0, 1) : 1, n = Math.max(2, Math.ceil(L / 14)); if (L < 4) return;
  Quill.bare(() => { const line = (w, col, dy) => { ctx.strokeStyle = col; ctx.lineWidth = w * a; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, yy = y + dy + u * u * 9 + Math.sin(u * L * 0.05 - t * 30) * 2.4 * u; if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); } ctx.stroke(); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    line(18, PTF_INK[j.k], 0.6); line(14.6, PTF_COL[j.k], 0); line(4, Brush.a(PTF_DEEP[j.k], 0.6), 4.4); line(2.6, 'rgba(255,246,226,0.8)', -4); if (!j.done) for (let i = 0; i < 5; i++) { const X = x1 + _fxR(-6, 10) * j.dir, Y = y + _fxR(-12, 12), r = _fxR(3, 8); ctx.fillStyle = PTF_INK[j.k]; circle(X, Y, r + 1.4); ctx.fill(); ctx.fillStyle = PTF_COL[j.k]; circle(X, Y, r); ctx.fill(); } });
}
// a folding stool whose canvas you bounce on
function ptfPad(q, t) {
  const u = q.t > 0 ? Math.sin(q.t / 0.45 * 9.4) * (q.t / 0.45) : 0, K = PTF_PAPER.wood; blitSprite(W4.pic('ptfPad', 68, 36, 34, 30, c => { QB.shadow(c, 0, 0, 27, 0.3); for (const s of [-1, 1]) PtfPen.strut(c, s * 20, -17, -s * 20, -1, 5, s < 0 ? [K[2], K[0], K[3], K[3], K[4]] : K, 3 + s); PtfPen.strut(c, -22, -2.4, 22, -2.4, 4, K, 5); Quill.form(c, Quill.path(g => g.arc(0, -9, 2.6, 0, 6.3)), '#c9a25c', { w: 1, cross: false }); }, 1.8), q.x, q.y);
  ptfSkin(q.x, q.y - 18 + u * 6, 27, '#b9503c', u); for (let i = 0; i < 2; i++) { const a = (t * 0.9 + i * 0.5) % 1; ctx.globalAlpha = 0.85 * Math.sin(a * 3.14); ptfArrow(q.x, q.y - 34 - a * 20, -1); } ctx.globalAlpha = 1;
}
function ptfSkin(x, y, r, rim, u) { Quill.bare(() => { ctx.fillStyle = '#33262a'; ctx.beginPath(); ctx.ellipse(x, y, r + 1.4, 6.8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = rim; ctx.beginPath(); ctx.ellipse(x, y - 0.8, r - 0.6, 5.2, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#efe3cb'; ctx.beginPath(); ctx.ellipse(x, y - 1.4 + u * 1.6, r - 4.4, 3.8, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(51,38,42,0.45)'; ctx.lineWidth = 0.9; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(x + i * 6 - 3, y + 0.6 + u); ctx.lineTo(x + i * 6 + 2, y - 2.4 + u); } ctx.stroke(); }); }
// a portal: a gold frame with a wet picture in it that turns
const PTF_PORT = { O: ['#c9587c', '#f0bcc4', '#7a2a48'], Q: ['#c9587c', '#f0bcc4', '#7a2a48'], U: ['#3f9c88', '#bfe2cc', '#1d5c54'], V: ['#3f9c88', '#bfe2cc', '#1d5c54'] };
function ptfPort(q, t, st) {
  const c3 = PTF_PORT[q.ch], y = q.y - 9, dir = q.x < st.cols * T / 2 ? 1 : -1, w = 25, h = 33; ctx.save(); ctx.translate(q.x, y); Quill.bare(() => { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 6.3); ctx.clip(); ctx.fillStyle = c3[2]; ctx.fillRect(-w, -h, w * 2, h * 2);
    for (let i = 5; i > 0; i--) { const u = ((i / 5 + t * 0.35) % 1); for (const [lw, col] of [[6 * u + 2.6, '#2c1a24'], [6 * u + 1, i & 1 ? c3[0] : c3[1]]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.globalAlpha = Math.min(1, (1 - u) * 3) * 0.9; ctx.beginPath(); for (let a = 0; a <= 5.2; a += 0.35) { const r = u * (0.72 + a * 0.06), A = a + t * 2 * dir + i; ctx.lineTo(Math.cos(A) * w * r, Math.sin(A) * h * r); } ctx.stroke(); } } ctx.globalAlpha = 1; if (q.t > 0) { ctx.fillStyle = Brush.a(PTF_COL[q.k || 0], clamp(q.t / 0.6, 0, 1)); ctx.fillRect(-w, -h, w * 2, h * 2); } ctx.restore(); });
  blitSprite(W4.pic('ptfFrame', 90, 112, 45, 57, c => { const ink = '#3f2611', ring = (r, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(0, 0, 27 + r, 35 + r, 0, 0, 6.3); c.stroke(); }; ring(0, 14, ink); ring(0, 11, '#c08a34'); ring(1.6, 4.6, '#e3b75c'); ring(2.6, 1.6, '#f8e2a4'); ring(-3.6, 1.2, ink); const L = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; if (Math.cos(a) < 0.2 || Math.sin(a) > 0.2) L.push([Math.cos(a) * 23, Math.sin(a) * 31, Math.cos(a + 0.05) * 31, Math.sin(a + 0.05) * 39]); } Quill.lines(c, L, 0.9, rgbaOf(ink, 0.55), {}); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.26, x = Math.cos(a) * 28, y2 = Math.sin(a) * 36.5; Quill.form(c, Quill.path(g => g.arc(x, y2, i % 3 ? 4 : 5.2, 0, 6.3)), i % 3 ? '#d09a44' : '#ecc46a', { w: 1.2, ink, cross: false, seed: i }); } Quill.form(c, W4.loop([-16, -36, -10, -46, 0, -53, 10, -46, 16, -36, 0, -40]), '#d8a24a', { w: 1.5, ink, seed: 3 }); PtfPen.star(c, 0, -45, 5, '#f8e2a4', [0, 0, 0, 0, ink]); }, 1.8), 0, 0);
  ctx.restore(); Lumen.lamp(q.x, y, 110, c3[0], 0.4 + 0.1 * Math.sin(t * 3));
}
function ptfBell(b, t) {
  const dt = 1 / 60; b.v += (-b.swing * 46 - b.v * 1.1) * dt; b.swing = clamp(b.swing + b.v * dt, -0.9, 0.9); const on = b.cool <= 0; ctx.save(); ctx.translate(b.x, b.y - 40); ctx.rotate(b.swing); blitSprite(W4.pic('ptfBell' + (on ? 1 : 0), 90, 100, 45, 10, c => {
    const ink = '#3f2611', col = on ? '#d39c3e' : '#8f8272'; Quill.ink(c, Quill.path(g => g.arc(0, 5, 6, 0, 6.3)), 5.4, ink, { wob: 0 }); Quill.ink(c, Quill.path(g => g.arc(0, 5, 6, 0, 6.3)), 2.8, col, { wob: 0 }); Quill.form(c, Quill.path(g => g.arc(0, 66, 7.4, 0, 6.3)), on ? '#a8742c' : '#6f665c', { w: 1.5, ink, cross: false }); Quill.form(c, W4.loop([-10, 10, -17, 20, -19, 38, -23, 52, -32, 61, 0, 63, 32, 61, 23, 52, 19, 38, 17, 20, 10, 10, 0, 8]), col, { w: 2, ink, seed: 4, mark: () => { Quill.lines(c, [[-24, 31, 0, 35, 24, 31], [-26, 35, 0, 39, 26, 35], [-32, 52, 0, 57, 32, 52]], 1.3, rgbaOf(ink, 0.7), { smooth: true, a: 0, b: 0 }); } }); Quill.lines(c, [[9, 16, 13, 28, 14, 42]], 3, 'rgba(255,244,206,0.75)', { smooth: true, a: 0.5, b: 0.6 });
  }, 1.8), 0, 0); ctx.restore();
  if (on) { Lumen.lamp(b.x, b.y - 6, 120, '#ffe08a', 0.36 + 0.1 * Math.sin(t * 4)); if (Math.sin(t * 3.1) > 0.985) FX.glint(b.x - 8 + Math.sin(t * 9) * 12, b.y - 14, '#fff6c8', 12); }
}
function ptfRollerArt(k) { // on the floor at 0, 0, pushed to the right; k -1: a fresh one
  return W4.pic('ptfRoll' + k, 90, 80, 45, 70, c => {
    const col = k < 0 ? '#ece2cc' : PTF_COL[k], ink = '#2f2426', bar = [3, -11, 3, -26, -12, -26, -16, -32]; QB.shadow(c, 2, 0, 18, 0.3); Quill.line(c, bar, 6, ink, { a: 0, b: 0, wob: 0 }); Quill.line(c, bar, 3.2, '#b9b6b0', { a: 0, b: 0, wob: 0 }); c.save(); c.translate(-16, -31); c.rotate(-0.55); Quill.form(c, W4.loop([-4, 2, -5, -8, -4, -20, 0, -25, 4, -20, 5, -8, 4, 2]), '#a8562e', { w: 1.5, ink, seed: 2 }); Quill.lines(c, [[-4, -4, 4, -4]], 1.2, ink, {}); c.restore();
    const P = W4.loop([-13, -4, -14, -11, -11, -19, 4, -20, 18, -18, 20, -10, 18, -2, 3, 0, -10, -1]); Quill.form(c, P, col, { w: 1.8, ink, seed: 5, ang: 0.02 }); const F = []; for (let i = 0; i < 26; i++) { const x = -11 + (i * 7 % 29), y = -17 + (i * 5 % 15); F.push([x, y, x + 1.6, y + 2.4]); } Quill.lines(c, F, 0.8, rgbaOf(ink, 0.45), {}); Quill.lines(c, [[-8, -17, 4, -18, 14, -16]], 2, 'rgba(255,248,230,0.8)', { smooth: true });
    if (k >= 0) for (const [x, r] of [[-9, 3], [0, 2.4], [9, 3.6], [15, 2.4]]) Quill.form(c, Quill.path(g => g.arc(x, 0, r, 0, 6.3)), col, { w: 1, ink, cross: false });
  }, 1.8);
}
function ptfDrop(x, y, f, col) {
  const path = d => { ctx.beginPath(); ctx.moveTo(x, y - 10 - d); ctx.bezierCurveTo(x + 3, y - 5, x + 7 + d, y - 1, x + 7 + d, y + 3); ctx.arc(x, y + 3, 7 + d, 0, 3.1416); ctx.bezierCurveTo(x - 7 - d, y - 1, x - 3, y - 5, x, y - 10 - d); ctx.closePath(); };
  path(1.6); ctx.fillStyle = '#2f2426'; ctx.fill(); path(0); ctx.fillStyle = '#efe3cb'; ctx.fill(); ctx.save(); path(0); ctx.clip(); const t = y + 10 - 20 * clamp(f, 0, 1); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 8, t); ctx.quadraticCurveTo(x - 4, t - 2 * Math.sin(G.clock * 8), x, t); ctx.quadraticCurveTo(x + 4, t + 2 * Math.sin(G.clock * 8), x + 8, t); ctx.lineTo(x + 8, y + 12); ctx.lineTo(x - 8, y + 12); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(255,246,226,0.75)'; ctx.beginPath(); ctx.ellipse(x - 2.8, y + 1, 1.3, 2.8, 0.3, 0, 6.3); ctx.fill();
}
function ptfBucketArt() {
  return W4.pic('ptfBucket', 90, 90, 45, 60, c => {
    const ink = '#4a2c12', col = '#dba53e'; Quill.lines(c, [[-22, -32, -17, -46, 0, -52, 17, -46, 22, -32]], 5, ink, { smooth: true, a: 0, b: 0 }); Quill.lines(c, [[-22, -32, -17, -46, 0, -52, 17, -46, 22, -32]], 2.6, '#f0ce7a', { smooth: true, a: 0, b: 0 });
    Quill.form(c, W4.poly([-24, -33, 24, -33, 19, 0, -19, 0]), col, { w: 2, ink, seed: 3, mark: () => { Quill.lines(c, [[-24, -14, 0, -11, 24, -14], [-23, -10, 0, -7, 23, -10]], 1.1, rgbaOf(ink, 0.65), { smooth: true, a: 0, b: 0 }); } }); Quill.lines(c, [[14, -29, 11, -6]], 3, 'rgba(255,246,210,0.75)', {}); Quill.form(c, Quill.path(g => g.ellipse(0, -33, 25, 6.4, 0, 0, 6.3)), '#f3d27c', { w: 1.8, ink, cross: false }); Quill.fill(c, Quill.path(g => g.ellipse(0, -32.6, 20.6, 4.2, 0, 0, 6.3)), '#fff3cc'); for (const [x, l] of [[-13, 11], [-4, 6], [8, 14]]) Quill.form(c, W4.loop([x - 3, -31, x - 3, -31 + l * 0.7, x, -29 + l, x + 3, -31 + l * 0.7, x + 3, -31]), '#fff3cc', { w: 1.1, ink, cross: false }); PtfPen.star(c, 1, -15, 7, '#fff3cc', [0, 0, 0, 0, ink]);
  }, 1.8);
}
function ptfBucketShow(st, t) {
  for (const f of st.fx) if (f.kind === 'tip') { const u = clamp((G.time - f.t0) / 0.4, 0, 1); ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(f.x, f.y - 14 - 40 * u); ctx.rotate(u * 5); blitSprite(ptfBucketArt(), 0, 14); ctx.restore(); }
  const b = st.bucket; if (!b) return; const u = clamp(b.t / st.K.bucketFall, 0, 1), y = b.y - (1 - u) * 420, sw = (1 - u) * Math.sin(t * 5) * 0.2, bob = u >= 1 ? Math.sin(t * 5) * 2 : 0;
  ctx.fillStyle = `rgba(28,26,54,${0.1 + 0.25 * u})`; ctx.beginPath(); ctx.ellipse(b.x, b.y, 8 + 18 * u, 3, 0, 0, 6.3); ctx.fill(); Lumen.lamp(b.x, y - 20, 170, '#ffd873', 0.9);
  if (u >= 1) { ctx.save(); ctx.translate(b.x, b.y - 22); ctx.globalAlpha = 0.4; ctx.fillStyle = '#ffe9a8'; for (let i = 0; i < 10; i++) { ctx.rotate(0.628); const l = 50 + 8 * Math.sin(t * 4 + i * 2); ctx.beginPath(); ctx.moveTo(-4 + Math.sin(t) * 0, -16); ctx.lineTo(4, -16); ctx.lineTo(9, -l); ctx.lineTo(-9, -l); ctx.fill(); } ctx.restore(); }
  ctx.save(); ctx.translate(b.x, y - 2 + bob); ctx.rotate(sw); if (u < 1) { ctx.globalAlpha = Math.min(1, (1 - u) * 5); blitSprite(W4.pic('ptfChute', 120, 124, 60, 168, c => { const ink = '#4a2c12', L = []; for (const x of [-46, -23, 0, 23, 46]) L.push([0, -50, x, -112]); Quill.lines(c, L, 1.3, ink, { a: 0, b: 0 }); for (let i = 0; i < 4; i++) { const x0 = -49 + i * 24.5, x1 = x0 + 24.5, P = Quill.path(g => { g.moveTo(0, -161); g.quadraticCurveTo(x0 * 0.98, -152, x0, -111); g.quadraticCurveTo((x0 + x1) / 2, -119, x1, -111); g.quadraticCurveTo(x1 * 0.98, -152, 0, -161); g.closePath(); }); Quill.form(c, P, i & 1 ? '#f3ead2' : '#d8a24a', { w: 1.6, ink, seed: i + 2, cross: false }); } }, 1.8), 0, 0); ctx.globalAlpha = 1; }
  blitSprite(ptfBucketArt(), 0, 0); ctx.restore(); if (u >= 1 && G.match && G.match.phase === 'live') HUD.point(b.x, b.y - 58, { col: C.gold, id: 'bucket' });
}

/* ---------- the score ---------- */
// between two rounds the winner's paint runs down over everything and off again (white after a tie): the next place stands behind it
function ptfSheet(st, m) { Quill.bare(() => {
  const a = m.phase === 'end' && m.end && !m.end.final ? clamp((m.t - (MATCH.end - 0.55)) / 0.5, 0, 1) : 0, b = a ? 0 : clamp((G.clock - (st.openAt == null ? -9 : st.openAt)) / 0.6, 0, 1); if (!a && b >= 1) return; if (a) st.sheetK = m.end.winner; const t = G.clock, k = st.sheetK >= 0 ? st.sheetK : -1, col = k < 0 ? '#efe3cb' : PTF_COL[k], deep = k < 0 ? '#a5937d' : PTF_DEEP[k], lite = k < 0 ? '#fffaf0' : PTF_LITE[k], ink = k < 0 ? '#3a2d29' : PTF_INK[k];
  if (reduceMotion) { ctx.globalAlpha = a || 1 - b; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; return; }
  const lo = x => (a ? -70 + (H + 150) * a * a * (3 - 2 * a) : H + 90) + 46 * Math.sin(x * 0.021 + 1.3) + 26 * Math.sin(x * 0.057), hi = x => (b > 0 || !a ? -110 + (H + 230) * b * b : -200) + 34 * Math.sin(x * 0.026 + 4) + 16 * Math.sin(x * 0.07);
  for (const [d, c] of [[10, ink], [7, deep], [0, col]]) { ctx.fillStyle = c; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 12) ctx.lineTo(x, hi(x) - d * 0.4); for (let x = W + 20; x >= -20; x -= 12) ctx.lineTo(x, lo(x) + d); ctx.closePath(); ctx.fill(); if (a) for (let i = 0; i < 22; i++) { const x = 20 + i * 44 + (hash(i, 5) % 20), l = 30 + hash(i, 9) % 90, r = 7 + hash(i, 2) % 8; rr(x - r, lo(x) - 20, r * 2, l + d, r); ctx.fill(); } }
  // light along its upper edge, on the drops, and streaks that slide down
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; if (!a) { ctx.beginPath(); for (let x = -20; x <= W + 20; x += 12) ctx.lineTo(x, hi(x) + 13); ctx.stroke(); } else for (let i = 0; i < 22; i++) { const x = 20 + i * 44 + (hash(i, 5) % 20), l = 30 + hash(i, 9) % 90, r = 7 + hash(i, 2) % 8; ctx.lineWidth = r * 0.36; ctx.beginPath(); ctx.moveTo(x - r * 0.45, lo(x) + l - 42); ctx.lineTo(x - r * 0.45, lo(x) + l - 28); ctx.stroke(); }
  for (let i = 0; i < 30; i++) { const x = 16 + i * 33 + hash(i, 4) % 14, l = 26 + hash(i, 8) % 70, y = ((hash(i, 3) % 900 + t * (380 + hash(i, 6) % 240)) % (H + 260)) - 130; if (y > hi(x) + 40 && y + l < lo(x) - 6) { ctx.strokeStyle = i % 3 ? Brush.a(lite, 0.5) : Brush.a(deep, 0.3); ctx.lineWidth = 4 + hash(i, 7) % 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + l); ctx.stroke(); } }
}); }
function ptfHud(st) {
  const m = G.match; if (!st.own || !m) return; if (m.phase === 'end' || m.phase === 'ready') ptfSheet(st, m); const big = hudBig(), now = G.time, N = st.n, bell = m.phase === 'bell', over = m.phase === 'end' || m.phase === 'over', hide = m.phase === 'live' && m.timeLeft <= st.K.hideAt;
  const c = bell ? st.counted : st.count, S = big ? { w: 640, h: 48, y: 484, fs: 26, bw: 350, bh: 22 } : { w: 470, h: 36, y: 496, fs: 19, bw: 280, bh: 16 }, grow = bell || (over && m.t < 9) ? 1 : 0; st.hudG = approach(st.hudG || 0, grow, 0.06); const k0 = 1 + 0.32 * st.hudG, cy = S.y + S.h / 2;
  if (m.phase === 'ready' || m.phase === 'count' || m.phase === 'intro') { st.cov = 0; return; }
  st.cov = approach(st.cov || 0, hide ? 1 : 0, bell ? 0.1 : 0.04);
  ctx.save(); ctx.translate(W / 2, cy - 10 * st.hudG); ctx.scale(k0, k0); ctx.translate(-W / 2, -cy); Quill.tag(W / 2 - S.w / 2, S.y, S.w, S.h); const x0 = W / 2 - S.w / 2, bx = W / 2 - S.bw / 2, by = cy - S.bh / 2;
  const slot = () => rr(bx, by, S.bw, S.bh, 5); Quill.bare(() => { ctx.fillStyle = '#efe3cb'; slot(); ctx.fill(); ctx.save(); slot(); ctx.clip(); ctx.strokeStyle = 'rgba(74,58,48,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = bx - 10; x < bx + S.bw; x += 7) { ctx.moveTo(x + 8, by); ctx.lineTo(x, by + S.bh); } ctx.stroke(); // paper that fills up from both ends
    for (const k of [0, 1]) { const f = S.bw * c[k] / N, X = k ? bx + S.bw - f : bx, e = k ? X : X + f, d = k ? -1 : 1; if (f < 0.5) continue; const edge = o => { ctx.beginPath(); ctx.moveTo(k ? bx + S.bw : bx, by); for (let i = 0; i <= 6; i++) ctx.lineTo(e + d * (1.5 + o + 2 * Math.sin(now * 5 + i * 1.3 + k)), by + S.bh * i / 6); ctx.lineTo(k ? bx + S.bw : bx, by + S.bh); ctx.closePath(); ctx.fill(); }; ctx.fillStyle = PTF_INK[k]; edge(1.6); ctx.fillStyle = PTF_COL[k]; edge(0); ctx.fillStyle = Brush.a(PTF_DEEP[k], 0.4); ctx.fillRect(Math.min(X, X + f), by + S.bh - 4, f, 4); ctx.fillStyle = 'rgba(255,246,226,0.6)'; ctx.fillRect(Math.min(X, X + f) + 3, by + 2.6, Math.max(0, f - 6), 2); }
    ctx.restore(); ctx.strokeStyle = '#2a1c16'; ctx.lineWidth = 1.8; slot(); ctx.stroke(); ctx.fillStyle = '#f4e4be'; ctx.fillRect(W / 2 - 1, by - 3, 2, S.bh + 6); });
  const r0 = Math.round(100 * c[0] / N), r1 = Math.round(100 * c[1] / N), dec = !hide && r0 === r1 && c[0] !== c[1], lead = c[0] === c[1] ? -1 : c[0] > c[1] ? 0 : 1, pulse = bell ? (st.slamT && now - st.slamT < 0.3 ? 1 - (now - st.slamT) / 0.3 : 0) : Math.max(0, 1 - (now - st.leadT) / 0.25);
  for (let k = 0; k < 2; k++) { const s = hide || (st.cov > 0.5 && !bell && !over) ? (k ? '?? ' : '') + NAMES[k] + (k ? '' : ' ??') : k === 0 ? NAMES[0] + ' ' + paintPct(c[0], N, dec) + '%' : paintPct(c[1], N, dec) + '% ' + NAMES[1], sc = k === lead && !hide ? 1 + 0.3 * pulse : 1; ctx.save(); ctx.translate(k ? x0 + S.w - 16 : x0 + 16, cy + 0.5); ctx.scale(sc, sc); text(s, 0, 0, dec ? S.fs - 3 : S.fs, PTF_LITE[k], k ? 'right' : 'left'); ctx.restore(); if (st.cb[k] && !hide) { ctx.fillStyle = C.gold; ctx.beginPath(); ptfStar(k ? bx + S.bw + 9 : bx - 9, cy, 7 * (0.85 + 0.15 * Math.sin(now * 8))); ctx.fill(); } }
  // the last ten seconds: gold paint over the bar, nobody knows
  if (st.cov > 0) Quill.bare(() => { const w = S.bw + 14, h = S.bh + 12, u = st.cov; ctx.save(); ctx.beginPath(); ctx.rect(bx - 8, by - 8, w * Math.min(1, u * 1.2) + 2, h + 30); ctx.clip(); ctx.fillStyle = '#4a2c12'; rr(bx - 8, by - 6.6, w + 2, h + 2.4, 9); ctx.fill(); ctx.fillStyle = '#e0ac44'; rr(bx - 7, by - 6, w, h, 8); ctx.fill(); for (let i = 0; i < 9; i++) { const X = bx + 6 + i * (w - 26) / 8, l = 5 + (hash(i, 3) % 9) * u; rr(X - 3, by + h - 12, 6, l + 6, 3); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.65)'; rr(bx + 4, by - 3, w - 30, 2.4, 1.2); ctx.fill(); ctx.restore(); if (u >= 0.9) for (const X of [-60, 0, 60]) text('?', W / 2 + X, cy + 1 + Math.sin(now * 7 + X) * 1.6, S.fs + 2, '#4a2c12', 'center'); });
  ctx.restore();
}
