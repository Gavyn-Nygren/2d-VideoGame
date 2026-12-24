/* Pip & Bo - Level 5-3 Ice Slide: who and what is on the mountain. The yeti, penguins, everything that stands on the
   slopes, the hut at the top and the camp by the lake; then the level's drawing hooks and what is on the HUD. */
'use strict';

/* ---------- the yeti (drawn in ice-slide-yeti.js) ---------- */
function iceYetiShow(st) {
  const Y = st.yeti, t = G.clock, R = ICE_RIDES[3]; if (!Y) { if (st.k >= 2) { const [x, y] = R.yeti; if (Cam.see(x, y - 40, 120)) { ctx.save(); ctx.translate(x, y - 3); ctx.scale(0.94, 0.94); iceYetiDraw(ctx, { t, pose: 'sleep' }); ctx.restore(); } } return; }
  let pose = 'run', u = 0, x = Y.x, y = Y.y; const act = Y.act > 0;
  if (Y.mode === 'wake') { pose = 'roar'; y = Y.y; } else if (Y.mode === 'leap') pose = 'leap'; else if (Y.mode === 'swim') { const wy = R.lakeY + 26; ctx.save(); ctx.fillStyle = 'rgba(10,40,80,0.5)'; ctx.beginPath(); ctx.ellipse(x, wy, 56, 15, 0, 0, 6.3); ctx.ellipse(x + 44, wy - 3, 24, 13, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(10,40,80,0.5)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (const s of [-1, 1]) { const a = Math.sin(t * 7) * 0.7 * s; ctx.beginPath(); ctx.moveTo(x + 10, wy); ctx.lineTo(x + 10 + Math.cos(a) * 34, wy + 14 + Math.sin(a) * 12); ctx.stroke(); } ctx.fillStyle = 'rgba(230,255,255,0.7)'; for (let i = 0; i < 6; i++) { circle(x + 60 - i * 15, wy - 18 + Math.sin(t * 6 + i) * 3, 2 + i % 3); ctx.fill(); } ctx.restore(); return; } else if (Y.mode === 'up') pose = 'up';
  else if (act && Y.hold >= 0) pose = 'hold'; else if (act && Y.kind === 'stomp') { pose = 'stomp'; u = 1 - Y.act / 0.7; } else if (act && Y.kind === 'throw') { pose = 'throw'; u = 1 - Y.act / 0.8; } if (y === null || y === undefined || !Cam.see(x, y - 60, 160)) return;
  const s = Y.mode === 'run' && !Y.air ? clamp(rideSlope(st.ride, x, -1), -0.6, 0.6) : 0;
  if (pose === 'up') { const v = Math.min(1, Y.t * 3), e = 1 - Math.pow(1 - v, 3); ctx.save(); ctx.fillStyle = '#0c3050'; ctx.beginPath(); ctx.ellipse(x, R.lakeY + 3, 66, 9, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.rect(x - 130, R.lakeY - 260, 260, 262); ctx.clip(); ctx.translate(x, R.lakeY + 4 + (1 - e) * 130); iceYetiDraw(ctx, { t, pose: 'up' }); ctx.restore(); ctx.fillStyle = '#e8fbff'; for (let i = 0; i < 7; i++) { const a = i / 6 * 3.14; ctx.save(); ctx.translate(x + Math.cos(a) * 64, R.lakeY + 3 + Math.sin(a) * 6); ctx.rotate(i); rr(-8, -4, 16, 8, 2); ctx.fill(); ctx.restore(); } return; }
  if (pose === 'leap') ctx.save(); else { ctx.save(); ctx.fillStyle = 'rgba(20,30,80,0.25)'; if (!Y.air) { ctx.beginPath(); ctx.ellipse(x, y + 1, 56, 6, Math.atan(s), 0, 6.3); ctx.fill(); } } ctx.translate(x, y); ctx.rotate(Math.atan(s) * 0.8 + (pose === 'leap' ? Math.min(0.5, Y.t * 0.16) : 0)); iceYetiDraw(ctx, { t, pose, u }); ctx.restore();
}

/* ---------- penguins ---------- */
const ICE_WATCH = [[[11.5, 2, 1], [20.5, 2, 1.05], [21.2, 2, 0.85]], [[3.6, 3.4, 1], [4.6, 3.4, 0.85], [27, 3.2, 1]], [[5.4, 4.2, 1], [26.4, 3.4, 1.05], [27.4, 3.4, 0.85]], []];
const ICE_PERCH = [[], [[4.1, 3.4, 2.6], [27, 3.2, 1.8]], [[5.4, 4.2, 1.8], [26.9, 3.4, 2.5]], []]; // [tile x, tile y, how wide]: they hang from the ceiling
function iceWatchers(st, k) { // on ledges high up, looking on
  const D = ICE_ROOMS[k], t = G.clock, ch = st.cheerT > 0 && st.k === k ? Math.abs(Math.sin(st.cheerT * 9)) : 0; if (!Cam.see(D.x * T + 480, D.y * T + 200, 900)) return;
  for (const [x, y, l] of ICE_PERCH[k]) blitSprite(ICE_INK.perch(k, Math.round(l * T), Math.round((y - 1) * T), Math.round(x)), (D.x + x) * T, (D.y + y) * T);
  ICE_WATCH[k].forEach(([x, y, s], i) => { const X = (D.x + x) * T, Y = (D.y + y) * T - (k ? 4 : 6), n = G.players.reduce((a, p) => (Math.abs(p.x - X) < Math.abs(a.x - X) ? p : a)); icePenguin(ctx, X, Y - ch * 5 * (1 + i % 2), 1.15 * s, clamp((n.x - X) / 60, -1, 1), { cheer: ch, blink: Math.sin(t * 0.7 + i * 2.3) > 0.98, scarf: ['#e0584a', '#54b08a', '#e8b04a'][(i + k) % 3] }); });
}
function iceSliders(st) { // four penguins who come along for the ride
  const R = st.ride, t = st.rideT, lead = Math.max(st.rd[0].x, st.rd[1].x); if (R.yeti) return; if (!st.peng || st.peng.R !== R) st.peng = { R, x: [0, 1, 2, 3].map(i => R.x0 + 60 - i * 70) };
  st.peng.x.forEach((_, i) => { const x = clamp(lead + [330, -150, 210, -230][i] + Math.sin(t * 0.8 + i * 1.7) * 70 - Math.max(0, 1.6 - t) * 420, R.x0 - 200, R.x1 - 60), who = i & 1; let y = rideY(R, x, who), a = 0; if (y === null) { const e = R.land.findIndex(q => q.x0 > x), A = R.land[e - 1], B = R.land[e]; if (!A || !B) return; const u = (x - A.x1) / (B.x0 - A.x1); y = iceCurve(A, A.x1) * (1 - u) + iceCurve(B, B.x0) * u - Math.sin(u * 3.14) * 70; a = (u - 0.5) * 0.9; } else { a = Math.atan(rideSlope(R, x, who)); for (const q of R.things) if (!q.gone && Math.abs(q.x - x) < 90 && (q.t === 'log' || q.t === 'man' || q.solid) && q.t !== 'door') y -= 46 * Math.cos((q.x - x) / 90 * 1.57); } if (!Cam.see(x, y, 40)) return; icePenguin(ctx, x, y, 1.15, 1, { belly: true, a, flap: t * 14 + i, scarf: ['#e0584a', '#54b08a', '#e8b04a', '#ffffff'][i] }); });
}

/* ---------- what stands on the slopes (drawn in ice-slide-props.js) ---------- */
function iceThings(st, k) {
  const live = st.mode === 'ride' && st.k === k, R = live ? st.ride : ICE_RIDES[k], V = Cam.view(); if (!live && st.k > k) return; let n = 0;
  R.things.forEach((q, i) => { if (q.t === 'man') n++; if (q.gone && q.t !== 'door' || q.t === 'gap' || q.x < V.x - 90 || q.x > V.x + V.w + 90) return; const f = ICE_THING[q.t]; if (!f) return; if (q.t === 'ice' && !live) q = Object.assign({}, q, { dy: -q.up }); const s = q.t === 'ice' && !q.solid ? 0 : rideSlope(R, q.x, q.lane === undefined ? -1 : q.lane); ctx.save(); ctx.translate(q.x, q.y + 1); if (q.t !== 'door' && q.t !== 'bell') ctx.rotate(Math.atan(s)); f(q, n); ctx.restore(); });
  // flags on both sides of a crevasse
  R.things.forEach(q => { if (q.t !== 'gap') return; for (const s of [-1, 1]) { const x = q.x + s * (q.w / 2 + 16), y = rideY(R, x, -1); if (y === null || !Cam.see(x, y, 90)) continue; ICE_PROP.flag(x, y, s > 0); } });
  if (!live) return;
  for (const w of st.waves) { const y = rideY(R, w.x, -1); if (y === null) continue; const h = 30 * Math.min(1, w.t * 6) * clamp((1.5 - w.t) * 4, 0, 1); ctx.save(); ctx.translate(w.x, y); ctx.rotate(Math.atan(rideSlope(R, w.x, -1))); ctx.scale(1, h / 30); if (h > 1) blitSprite(ICE_PROP.wave(), 0, 0); ctx.restore(); }
  for (const b of st.balls) { if (b.t < 0) continue; const u = b.t / b.d, x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * 3.14) * 190; ctx.strokeStyle = 'rgba(255,80,60,' + (0.4 + 0.5 * u).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(b.x1, b.y1, 26 - 6 * u, 7 - 2 * u, Math.atan(rideSlope(R, b.x1, -1)), 0, 6.3); ctx.stroke(); ctx.save(); ctx.translate(x, y); ctx.rotate(u * 7); blitSprite(iceBall(), 0, 0); ctx.restore(); if (G.tickN % 3 === 0) FX.dust(x, y, 0, 1, 'rgba(255,255,255,0.8)'); }
}
function iceSlabs(st, k) { // the slabs of an ice bridge; their ends reach in behind the cliffs, so the land is drawn after them
  const live = st.mode === 'ride' && st.k === k, R = live ? st.ride : ICE_RIDES[k], V = Cam.view(); if (!live && st.k > k) return;
  R.slabs.forEach((s, i) => { if (s.x1 < V.x || s.x0 > V.x + V.w) return; const X = (s.x0 + s.x1) / 2, a = rideCurveY(k, s.x0), b = rideCurveY(k, s.x1), dy = s.dy || 0, sh = s.t !== undefined && !s.down ? Math.sin(G.clock * 70 + s.x0) * 1.8 : 0; if (dy > 640) return; ctx.save(); ctx.translate(X, (a + b) / 2 + dy + sh); ctx.rotate(Math.atan((b - a) / (s.x1 - s.x0)) + dy * 0.0012 * (hash(Math.round(X), 3) % 2 ? 1 : -1)); blitSprite(ICE_INK.slab(k, i), 0, 0); ctx.restore(); });
}
const rideCurveY = (k, x) => { const c = ICE_RIDES[k].land.find(q => x >= q.x0 - 1 && x <= q.x1 + 1); return c ? iceCurve(c, clamp(x, c.x0, c.x1)) : 0; };

/* ---------- top and bottom of the mountain ---------- */
function iceHut() { // the hut at the top, a sign, skis, a flag
  const D = ICE_ROOMS[0], x = D.x * T, y = (D.y + 6) * T; if (!Cam.see(x + 100, y - 60, 400)) return;
  blitSprite(ICE_PROP.hut(), x + 62, y + 2); BackLife.smoke(G.clock, x + 118, y - 190, 1.2); Lumen.lamp(x + 24, y - 54, 90, '#ffc070', 0.5); Lumen.lamp(x + 104, y - 54, 90, '#ffc070', 0.5);
  blitSprite(artSprite('iceSkis', 120, 130, 60, 116, c => { // skis in a rack
    c.fillStyle = '#5f4030'; for (const X of [-38, 34]) c.fillRect(X - 3.5, -62, 7, 64); for (const [dx, a, col] of [[-26, -0.05, '#a8463a'], [-16, 0.03, '#a8463a'], [4, -0.04, '#3f7466'], [14, 0.04, '#3f7466']]) { c.save(); c.translate(dx, 2); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-3.6, 0); c.lineTo(-3.4, -92); c.quadraticCurveTo(0, -103, 3.4, -92); c.lineTo(3.6, 0); c.closePath(); c.fill(); c.fillStyle = '#eadfc4'; c.fillRect(-3.4, -84, 6.8, 5); c.fillRect(-3.4, -40, 6.8, 10); c.restore(); }
    c.fillStyle = '#7d5740'; rrOn(c, -44, -60, 86, 7, 2); c.fill(); rrOn(c, -44, -24, 86, 7, 2); c.fill(); InkLand.snow(Quill.raw(c), [[-46, 0], [44, 0]], Object.assign({ d: 10, seed: 3 }, ICE_ROCK[0].snow));
  }, 2), x + 200, y + 1); Brush.barrel(ctx, x + 14, y + 1, 32, {}); InkLand.snow(Quill.raw(ctx), [[x - 1, y - 31], [x + 29, y - 31]], Object.assign({ d: 6, seed: 4 }, ICE_ROCK[0].snow));
}
function iceSign(x, y, str, w) { // a board on two posts in the snow, the word cut into it
  blitSprite(artSprite('iceSg' + str, w + 70, 100, w / 2 + 35, 82, c => {
    c.fillStyle = '#6a4030'; for (const s of [-1, 1]) c.fillRect(s * w * 0.3 - 3.5, -42, 7, 46); c.fillStyle = '#4a2e30'; c.beginPath(); c.moveTo(-w / 2, -68); c.lineTo(w / 2, -68); c.lineTo(w / 2 + 19, -51); c.lineTo(w / 2, -34); c.lineTo(-w / 2, -34); c.closePath(); c.fill(); Brush.boards(c, -w / 2 + 3, -65, w - 5, 28, '#8a5f3e', 6, { row: 14 }); PIZ_INK.word(c, str, 2.6, -50.2, 16, '#3a2420', { w: 3.6, gap: 1.8, tip: 0.1 }); PIZ_INK.word(c, str, 2, -51, 16, '#f8e8c0', { w: 3.2, gap: 1.8, tip: 0.1 });
    const S = ICE_ROCK[0].snow, r = Quill.raw(c); InkLand.snow(r, [[-w / 2 - 4, -68], [w / 2 + 3, -68]], Object.assign({ d: 9, seed: 5 }, S)); for (const s of [-1, 1]) { const P = Quill.path(g => { g.moveTo(s * w * 0.3 - 17, 2); g.quadraticCurveTo(s * w * 0.3 - 10, -8, s * w * 0.3, -9); g.quadraticCurveTo(s * w * 0.3 + 11, -8, s * w * 0.3 + 17, 2); g.closePath(); }); Quill.fill(r, P, S.white); Quill.shade(r, P, S.shade, { a: 0.6, k: 0.4 }); Quill.ink(r, P, 1.4, S.ink, { seed: 4, wob: 0.3 }); }
  }, 2), x, y);
}
function iceCamp() { // where the car is, with a fire, a tent and somebody's fish on a stick
  const R = ICE_RIDES[3], x = R.x1, y = R.lakeY, t = G.clock; if (!Cam.see(x, y - 60, 500)) return;
  blitSprite(ICE_PROP.camp(), x + 26, y + 3); blitSprite(LAVA_COAST.carSnow(), x + 146, y + 3); // (the yellow car from the trip, its top closed for the winter)
  const fx = x + 24, f = 0.9 + 0.1 * Math.sin(t * 13); QThings.campfire(fx, y + 1, 0.86); for (let i = 5; i >= 0; i--) { const u = ((reduceMotion ? 0.2 : t) * 0.16 + i / 6) % 1; lavaPuff(fx + 26 * u * u + Math.sin(u * 7 + i) * 4, y - 52 - u * 92, 6 + 13 * u, 0, 0.62 * Math.min(1, u * 5) * (1 - u), i * 1.7); } Lumen.lamp(fx, y - 26, 260, '#ffa050', 0.9 * f); Lumen.lamp(x - 100, y - 14, 90, '#ffd98a', 0.4);
  icePenguin(ctx, x - 6, y, 1.2, -1, { cheer: G.mst.endT > 0 ? Math.abs(Math.sin(t * 8)) : 0, scarf: '#e8b04a' }); icePenguin(ctx, x + 62, y, 1.05, -1, { cheer: G.mst.endT > 0 ? Math.abs(Math.sin(t * 8 + 1)) : 0, scarf: '#54b08a' });
}

/* ---------- fish ---------- */
PICKUP_ART.icefish = (c, t) => { c.save(); c.rotate(-0.3 + Math.sin(t * 3) * 0.12); const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#ffe08a'); g.addColorStop(0.5, '#ffb03a'); g.addColorStop(1, '#e8762a'); c.fillStyle = '#7a3a1e'; c.beginPath(); c.ellipse(-1, 0, 11.4, 7.6, 0, 0, 6.3); c.moveTo(7, 0); c.lineTo(16.6, -8.6); c.lineTo(15, 0); c.lineTo(16.6, 8.6); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(-1, 0, 9.8, 6, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(7, 0); c.lineTo(14.6, -5.8); c.lineTo(13, 0); c.lineTo(14.6, 5.8); c.fill(); c.fillStyle = '#fff3c8'; c.beginPath(); c.ellipse(-2, 2.8, 6, 2, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(140,60,20,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.arc(-6, 0, 4.4, -1.1, 1.1); c.arc(0, 0, 3.4, -1.1, 1.1); c.stroke(); c.fillStyle = '#ffffff'; circleOn(c, -6.4, -1.6, 2.1); c.fill(); c.fillStyle = '#26203c'; circleOn(c, -6.8, -1.6, 1.1); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; circleOn(c, -2, -3.4, 1.4); c.fill(); c.restore(); };

/* ---------- the hooks ---------- */
Object.assign(MODES.ice, {
  backdrop: iceBackdrop,
  draw() {
    const st = G.mst, ps = G.players, t = G.clock, V = Cam.view(); if (!st.ps) return; Lumen.mark();
    for (let k = 0; k < 4; k++) if (iceRideIn(k)) { const R = ICE_RIDES[k], q = iceLand(k); for (const p of R.pools) if (p.x - 84 < V.x + V.w && p.x + p.w + 84 > V.x && p.y < V.y + V.h) iceWaterDraw(p.x - 84, p.y + 14, p.w + 168, 700, k === 3 ? ['#4fa8a8', '#1a5078', '#081f4a'] : k === 2 ? ['#5f9ce0', '#2a4a9c', '#101a4a'] : undefined); iceOutsideCaves(() => { iceMouth(k); q.bank.draw(); }); iceJambs(k); iceOutsideCaves(() => { if (q.roof) q.roof.draw(); iceSlabs(st, k); q.land.draw(); }); }
    iceHut(); for (let k = 0; k < 4; k++) { iceCaveDraw(st, k); iceWatchers(st, k); }
    for (let k = 0; k < 4; k++) if (iceRideIn(k)) { const R = ICE_RIDES[k]; ctx.save(); const D = ICE_ROOMS[k + 1], a = (ICE_ROOMS[k].x + ICE_ROOMS[k].w) * T, b = D ? D.x * T : 1e9; for (const c of R.land) iceTrack(c, a, b, R); ctx.restore(); if (R.rails.length) iceRails(R); iceThings(st, k); }
    iceSign((ICE_ROOMS[0].x + 25) * T, (ICE_ROOMS[0].y + 6) * T, 'DOWN', 74); iceCamp(); iceYetiShow(st); Pickups.draw();
    if (st.mode === 'ride') {
      iceSliders(st); for (const p of ps) { const r = st.rd[p.id]; if (!p.alive) { p.pose = null; p.rot = 0; continue; } if (!r.held && !(r.done && st.endT > 0.3)) iceSled(p, r);
        const done = r.done && st.endT > 0.3; p.rot = done ? 0 : r.rot; p.noShade = r.air; p.pose = r.held > 0 ? 'hang' : r.tum > 0 ? 'none' : done ? (st.ten ? 'cheer' : null) : r.duck && !r.air ? 'crouch' : 'sit'; p.mood = r.tum > 0 || r.held > 0 ? 'scared' : r.whee > 0 || st.ten ? 'joy' : null;
        if (!r.air && !r.done && r.v > 520) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const l = 30 + 26 * Math.sin(t * 20 + i * 2 + p.id), y = r.y - 8 - i * 9; ctx.beginPath(); ctx.moveTo(r.x - 22 - i * 4, y - 4); ctx.lineTo(r.x - 22 - l - i * 4, y - 4 - l * Math.tan(r.rot)); ctx.stroke(); } } }
      return;
    }
    // in a cave: speed trails, their reflections in the ice, and both flying back after a head-on crash
    for (const p of ps) { const s = st.ps[p.id]; p.rot = 0; p.noShade = false; p.pose = null; p.mood = st.cheerT > 0.4 ? 'joy' : null; if (s.mode === 'slide' && p.alive) { p.pose = 'crouch'; p.tilt = -0.14 * s.dir; }
      if (p.alive && s.trail.length > 1) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; const tr = s.trail.concat([[p.x + 11 - (s.dir || s.lastDir) * 8, p.y + p.h - 5]]); for (let i = 1; i < tr.length; i++) { ctx.globalAlpha = i / tr.length * 0.8; for (const dy of [0, -10]) { ctx.beginPath(); ctx.moveTo(tr[i - 1][0], tr[i - 1][1] + dy); ctx.lineTo(tr[i][0], tr[i][1] + dy); ctx.stroke(); } } ctx.globalAlpha = 1; }
      if (p.alive && p.grounded && s.mode !== 'free') { const g = ctx.createLinearGradient(0, p.y + PH, 0, p.y + PH + 20); g.addColorStop(0, Brush.a(PCOL[p.id], 0.42)); g.addColorStop(1, Brush.a(PCOL[p.id], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x + 11, p.y + PH + 2, 11, 17, 0, 0, 3.15); ctx.fill(); }
      const b = s.boing; if (b && !p.alive) { const k = clamp(b.t / ISLIDE.boingT, 0, 1), e = 1 - (1 - k) * (1 - k), lift = Math.min(70, 18 + Math.hypot(b.x1 - b.x0, b.y1 - b.y0) * 0.12), x = b.x0 + (b.x1 - b.x0) * e, y = b.y0 + (b.y1 - b.y0) * e - lift * 4 * k * (1 - k); ctx.save(); if (!reduceMotion) { ctx.translate(x + 11, y + 13); ctx.rotate(-b.face * k * 6.28); ctx.translate(-x - 11, -y - 13); } drawPlayer(Object.assign({}, p, { alive: true, x, y, sx: 1, sy: 1, vy: 0, stun: 1, blink: 0, stompSafe: 0, face: b.face })); ctx.restore(); } }
  },
  drawTop() {
    const st = G.mst; if (!st.ps) return; const t = G.clock;
    if (st.boingFx) { const f = st.boingFx, k = 1 - f.t / 0.9, size = Math.round(22 + 6 * Math.sin(Math.min(1, k * 4) * Math.PI)); ctx.globalAlpha = clamp(f.t / 0.3, 0, 1); ctx.font = size + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeText('Boing!', f.x, f.y - k * 20); ctx.fillStyle = C.gold; ctx.fillText('Boing!', f.x, f.y - k * 20); ctx.globalAlpha = 1; }
    // snow in the air outside
    const V = Cam.view(), out = st.mode === 'ride' ? st.k === 0 && V.x < ICE_RIDES[0].mouth || st.k === 3 && V.x + V.w > ICE_RIDES[3].mouth : st.k === 0; if (out && !reduceMotion) { const c = Quill.raw(ctx); c.fillStyle = 'rgba(250,248,240,0.85)'; c.beginPath(); for (let i = 0; i < 60; i++) { const sp = 26 + (i % 5) * 12, x = V.x + (((i * 151.3 + Math.sin(t * 0.7 + i) * 20 - t * 22 - V.x * (0.9 + (i % 3) * 0.12)) % V.w) + V.w) % V.w, y = V.y + (((i * 83.7 + t * sp - V.y) % V.h) + V.h) % V.h; const r = 1.2 + (i % 4) * 0.6; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill(); }
    if (st.mode !== 'room') return;
    for (const p of G.players) { const s = st.ps[p.id]; if (!p.alive || !(s.resetT >= ISLIDE.resetShow)) continue; const f = clamp(s.resetT / ISLIDE.resetHold, 0, 1), cx = p.x + 11, cy = p.y - 18; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; circle(cx, cy, 10); ctx.stroke(); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = PCOL[p.id]; ctx.beginPath(); ctx.arc(cx, cy, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke(); }
    const g = st.guideShow; if (g && st.guideA > 0.01 && G.players[g.id].alive) { const p = G.players[g.id], d = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1], B: [0, 1] }[g.a], bob = Math.sin(t * 6) * 2.5; ctx.save(); ctx.globalAlpha = st.guideA; ctx.translate(p.x + 11 + d[0] * bob, p.y - 24 + d[1] * bob); if (g.a === 'B') { ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; circle(0, 0, 16); ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = PCOL[g.id]; circle(0, 0, 16); ctx.stroke(); ctx.scale(0.72, 0.72); } ctx.rotate(Math.atan2(d[1], d[0])); ctx.beginPath(); ctx.moveTo(-11, -4.5); ctx.lineTo(1, -4.5); ctx.lineTo(1, -10); ctx.lineTo(13, 0); ctx.lineTo(1, 10); ctx.lineTo(1, 4.5); ctx.lineTo(-11, 4.5); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillStyle = PCOL[g.id]; ctx.fill(); ctx.restore(); }
  },
  hud() {
    const st = G.mst; if (!st.ps) return; const ps = G.players; HUD.count(0, c => { c.save(); c.translate(-3, 0); c.scale(0.86, 0.86); PICKUP_ART.icefish(c, 0); c.restore(); }, st.stats.fish, ICE_FISH.length);
    if (G.mode !== 'play' || G.introT > 0) return;
    if (st.mode === 'room') {
      const first = p => st.stats.slides[p.id] === 0; if (st.k === 0) for (const p of ps) if (first(p) && st.roomT > 1) HUD.prompt(p.id, 'right', 'Slide');
      if (st.k === 1 && st.roomT > 3.4 && !st.saidPost) { st.saidPost = true; HUD.say('An orange block stops only Pip. A blue block stops only Bo.', 5); }
      if (st.k >= 1) for (const p of ps) { const c = Math.floor((p.x + 11) / T), r = Math.floor((p.y + PH + 1) / T); if (st.ps[p.id].mode === 'rest' && st.stats.hops[p.id] === 0 && (tile(c, r - 3) === '=' || tile(c, r - 2) === '=')) HUD.prompt(p.id, 'jump', 'Hop up'); }
      if (st.k === 3 && st.cube && !st.cubeHint && st.roomT > 1.2) HUD.point(st.cube.x + 15, st.cube.y - 6, { col: C.gold, text: st.roomT < 5 ? 'Bump it!' : '' }); if (st.k === 3 && st.stats.bumps) st.cubeHint = true; return;
    }
    if (!st.told) st.told = { jump: [0, 0], duck: [0, 0], bell: [0, 0] }; const N = { log: 'jump', gap: 'jump', bar: 'duck', bell: 'bell', lump: 'jump' }, H2 = st.told;
    const next = p => st.ride.things.find(o => !o.gone && !o.rung && N[o.t] && (o.lane === undefined || o.lane === p.id) && o.x > st.rd[p.id].x && o.x < st.rd[p.id].x + 440), lean = st.k === 0 && st.rideT < 3 && st.rideT > 0.8 && !ps.some(next);
    for (const p of ps) { const r = st.rd[p.id]; if (!p.alive || r.done || r.tum > 0) continue; if (lean) HUD.prompt(p.id, 'right', 'Lean in'); const q = next(p); if (!q) continue; const n = N[q.t]; if (H2[n][p.id] < 2 && q !== H2['q' + p.id]) { HUD.prompt(p.id, n === 'duck' ? 'down' : 'jump', n === 'duck' ? 'Duck!' : n === 'bell' ? 'Ring it!' : 'Jump!'); if (q.x < r.x + 60) { H2[n][p.id]++; H2['q' + p.id] = q; } } }
  },
  // What the background painters (js/painters.js) can't see from the start of the level: the scenery further up, and all that
  // shows only when something happens. They ask for it here once, while the first ride is played
  pictures() {
    const both = f => { f(0); f(1); }; for (const [, scene] of iceZones()) Backdrop.get(scene);
    ICE_ROOMS.forEach((D, k) => {
      ICE_INK.cave(k).draw({ x: D.x * T - 500, y: D.y * T - 500, w: D.w * T + 1000, h: D.h * T + 1000 }); if (k) { const S = D.shut; ICE_INK.plug(k, (S[S.length - 1][1] + 1 - S[0][1]) * T); ICE_INK.lip(k); }
      for (const scarf of ['#e0584a', '#54b08a', '#e8b04a']) for (const blink of [false, true]) icePenguin(ctx, 0, 0, 1, 1, { scarf, blink }); icePenguin(ctx, 0, 0, 1, 1, { scarf: '#ffffff' });
    });
    const L = G.level.grid, water = () => L.forEach((row, y) => { for (let x = row.indexOf('w'); x >= 0; x = row.indexOf('w', x + 1)) drawWater(x * T, y * T, x, y); }), thin = ICE_ROOMS.flatMap(D => D.thin);
    water(); for (const [x, y] of thin) L[y][x] = 'w'; water(); for (const [x, y] of thin) L[y][x] = '%';   // (where thin ice breaks there is water)
    for (const R of ICE_RIDES) for (const q of R.things) if (q.t === 'ice') both(solid => ICE_THING.ice(Object.assign({}, q, { solid: !!solid })));
    both(who => { iceSled({ id: who }, { x: 0, y: 0, rot: 0 }); ICE_PROP.eye(who, true); }); ICE_PROP.wave(); iceBall(); ICE_THING.lump({}); iceYetiDraw(ctx, { t: 0, pose: 'sleep' });
    for (const pose of ['roar', 'run', 'stomp', 'throw', 'hold', 'leap', 'up']) for (let i = 0; i < 12; i++) iceYetiDraw(ctx, { t: i * 0.05, pose, u: i / 11 });
  },
});
