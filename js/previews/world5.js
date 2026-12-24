/* Pip & Bo - Level previews for World 5 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* Each level of Road Trip paints itself in its own colours (def.theme in level-list.js), so a preview lays that theme
   over the world's for the length of one frame (pw5Themed). Every top-level helper starts with pw5. */
function pw5Themed(v, theme, fn) {
  const c0 = v.c;
  v.c = Object.assign({}, c0, theme);
  try { fn(); } finally { v.c = c0; }
}
// a soft loop seam: the whole frame fades through col (a = 0..1)
function pw5Veil(v, a, col) {
  if (a <= 0) return;
  v.ctx.save(); v.ctx.globalAlpha = Math.min(1, a); v.ctx.fillStyle = col; v.ctx.fillRect(0, 0, v.W, v.H); v.ctx.restore();
}

/* ---------- 5-1 Two-Seat Car ---------- */
// a picture from the game's own painters, on the preview's canvas: (x, y) is where its foot stands
function pw5Pic(v, sp, x, y, s = 1, rot = 0) {
  const k = _spriteScale * (sp.k || 1), c = v.ctx; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(sp, -sp.px / k, -sp.py / k, sp.width / k, sp.height / k); c.restore();
}
const pw5Prop = (v, key, n, x, y, s) => { const A = TP_ART[key], b = A.b; pw5Pic(v, artSprite('TP' + key + n, b[0] + b[2], b[1] + b[3], b[0], b[1], c => A.paint(c, n), 1.3), x, y, s); };
// their car with both of them in it, driving right
function pw5Car(v, x, y, o = {}) {
  const s = o.s || 1, c = v.ctx; if (!o.air) { c.fillStyle = 'rgba(24,18,48,0.28)'; v.rr(x - 30 * s, y - 8 * s, 58 * s, 22 * s, 8 * s); c.fill(); }
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); pw5Pic(v, tripCarSprite('trip', o.d || 0, TRIP_CAR.trip.col), 0, 0, s); v.hero(0, -2 * s, -9 * s, { s: 0.7 * s, face: 1, mood: o.mood }); v.hero(1, -8 * s, 0, { s: 0.7 * s, face: 1, mood: o.mood });
  c.fillStyle = '#ffcf4a'; v.rr(-24 * s, -2 * s, 36 * s, 11 * s, 3 * s); c.fill(); c.fillStyle = '#e0a52e'; c.fillRect(-23 * s, 5 * s, 34 * s, 4 * s); c.restore();
}
function pw5Road(v, key, land, tar, o = {}) {
  pw5Pic(v, artSprite('pw5r' + key, 640, 190, 0, 0, c => {
    c.fillStyle = land; c.fillRect(0, 0, 640, 190); for (let i = 0; i < 420; i++) { const x = v.rand(i) * 640, y = v.rand(i + 999) * 190; c.strokeStyle = i & 1 ? 'rgba(255,255,220,0.35)' : 'rgba(30,70,40,0.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.5, y - 4); c.moveTo(x + 2, y); c.lineTo(x + 4, y - 3.4); c.stroke(); if (i % 9 === 0) { c.fillStyle = ['#ffffff', '#ffe25a', '#ff9fc2'][i % 3]; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill(); } }
    c.fillStyle = o.kerb || '#c3ad7c'; c.fillRect(0, 78, 640, 78); c.fillStyle = tar; c.fillRect(0, 86, 640, 62); for (let i = 0; i < 260; i++) { c.fillStyle = i & 1 ? 'rgba(255,255,255,0.13)' : 'rgba(20,14,40,0.16)'; c.fillRect(v.rand(i + 50) * 640, 87 + v.rand(i + 70) * 59, 1.4, 1.2); } c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 16; i++) c.fillRect(i * 40, 115.6, 22, 2.8);
  }, 1.4), -(o.x || 0) % 320, 0);
}
// a farm road with sheep in the way: a honk clears it; then the city at night and a jump over the open bridge
definePreview('Two-Seat Car', {
  blurb: 'One of you steers, the other has the pedals. A long road trip, from morning to night!',
  loop: 7.2, still: 1.5,
  draw(v, t) {
    const c = v.ctx, two = t > 3.5, u = two ? t - 3.5 : t;
    if (!two) {
      const go = u < 1 ? u * 46 : u < 2 ? 46 + (u - 1) * 6 : 52 + (u - 2) * (u - 2) * 90, x = go * 1.4; pw5Road(v, 'day', '#9acc58', '#a39788', { x });
      for (const [k, n, px, py, s] of [['barn', 0, 40, 66, 0.44], ['tree', 0, 128, 70, 0.5], ['cow', 0, 176, 62, 0.7], ['mill', 0, 246, 74, 0.6], ['tree', 7, 318, 68, 0.52], ['cow', 1, 380, 66, 0.7], ['sunfl', 0, 432, 74, 0.8], ['tree', 2, 486, 70, 0.5]]) { pw5Prop(v, k, n, px - x * 0.98, py, s); if (k === 'mill') pw5Pic(v, artSprite('tripSails', 130, 130, 65, 65, c => Brush.sails(c, 0, 0, 62, '#fff7e6', 0), 1.3), px - x * 0.98, py - 87 * s, s, t * 0.55); }
      const run = u > 1.35 ? (u - 1.35) * 150 : 0; for (let i = 0; i < 6; i++) { const X = 236 + (i % 2) * 24 - x + 68, Y = 96 + i * 13 + u * 7 + run; if (Y < 230 && X > -30) pw5Pic(v, tripAnimal('sheep', 0, Math.sin(t * 14 + i) > 0 ? 1 : 0), X, Y - (run ? Math.abs(Math.sin(t * 14 + i)) * 7 : 0), 0.86); }
      const cx = 96 + (u > 2 ? (u - 2) * 60 : 0); pw5Car(v, cx, 128 + Math.sin(t * 30) * 0.4, { s: 1.05, mood: u > 1.2 && u < 1.8 ? 'grit' : 'happy' });
      if (u > 1.1 && u < 1.75) for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,246,200,' + (0.9 - i * 0.2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(cx + 22, 118, 16 + i * 10 + (u - 1.1) * 26, -0.55, 0.55); c.stroke(); } if (u > 1.1 && u < 2) v.label('HONK!', cx + 6, 78, 17, v.c.gold);
      pw5Prop(v, 'rail', 0, 60 - x, 176, 0.9); pw5Prop(v, 'rail', 0, 114 - x, 176, 0.9); pw5Prop(v, 'bale', 1, 200 - x, 176, 0.9); pw5Prop(v, 'rail', 0, 300 - x, 176, 0.9); pw5Prop(v, 'rail', 0, 354 - x, 176, 0.9);
    } else {
      const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#141c44'); g.addColorStop(1, '#223468'); c.fillStyle = g; c.fillRect(0, 0, 320, 180); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))) + ')'; c.fillRect(v.rand(i) * 320, v.rand(i + 40) * 60, 1.4, 1.4); }
      for (const [n, px, s] of [[0, 34, 0.42], [9, 104, 0.36], [2, 262, 0.4], [6, 326, 0.42]]) pw5Prop(v, 'block', n, px, 122, s); c.fillStyle = 'rgba(16,22,58,0.35)'; c.fillRect(0, 0, 320, 122);
      c.fillStyle = '#17508a'; c.fillRect(0, 122, 320, 60); for (let i = 0; i < 16; i++) { c.fillStyle = i % 3 ? 'rgba(160,210,255,0.35)' : 'rgba(255,214,130,0.6)'; c.fillRect((v.rand(i) * 340 + t * 8) % 330 - 8, 130 + v.rand(i + 9) * 46, 14, 1.6); }
      const half = (x, d) => { c.save(); c.translate(x, 122); c.rotate(-0.42 * d); c.fillStyle = '#c9503f'; c.fillRect(d > 0 ? 0 : -72, 0, 72, 9); c.fillStyle = '#5b6178'; c.fillRect(d > 0 ? 0 : -72, -4, 72, 5); c.fillStyle = '#ffd447'; c.fillRect(d > 0 ? 64 : -72, -4, 8, 13); c.restore(); }; c.fillStyle = '#5b6178'; c.fillRect(0, 118, 48, 6); c.fillRect(272, 118, 48, 6); c.fillStyle = '#8f8aa0'; c.fillRect(0, 124, 48, 60); c.fillRect(272, 124, 48, 60); half(48, 1); half(272, -1);
      const k = u / 3.7, a = v.seg(k, 0, 0.2), j = v.seg(k, 0.2, 0.62), l = v.seg(k, 0.62, 0.9), X = a < 1 ? v.lerp(-40, 50, a) + 0 : j < 1 ? v.lerp(50, 232, j) : v.lerp(232, 360, l), up = a < 1 ? 0 : j < 1 ? 26 * Math.min(1, j * 4) * (1 - 0 * j) + 58 * 4 * j * (1 - j) * 0.62 : 26 * (1 - v.clamp(l * 3, 0, 1)), rot = a < 1 ? 0 : j < 1 ? v.lerp(-0.42, 0.42, j) : 0.42 * (1 - v.clamp(l * 3, 0, 1));
      for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? 'rgba(255,170,70,0.8)' : 'rgba(255,240,170,0.9)'; c.beginPath(); c.arc(X - 28 - i * 8, 108 - up + Math.sin(t * 30 + i) * 2, 6 - i * 0.8, 0, 7); if (k < 0.5) c.fill(); } pw5Car(v, X, 112 - up, { s: 0.95, rot, air: 1, mood: j > 0 && j < 1 ? 'wow' : 'joy' }); if (j > 0.05 && j < 0.95) v.label('TURBO!', 160, 30, 20, v.c.gold);
    }
    pw5Veil(v, 1 - v.seg(t, 0, 0.18) + v.seg(t, 3.34, 3.5) * (t < 3.5 ? 1 : 0) + (t >= 3.5 ? 1 - v.seg(t, 3.5, 3.68) : 0) + v.seg(t, 7.02, 7.2), '#1c1e26');
  },
});

/* ---------- 5-2 Pizza Delivery ---------- */
// the round itself (js/levels/world5/pizza-delivery*.js) with the pair put at X; o: n boxes, lift [left, right] of the two
// ends, s how far the stack has slid, tram, top (up on the tower), del; cx, cy, k the camera
function pw5Round(v, scene, X, o, fn) {
  const c = v.ctx, k = o.k || 0.46, keep = [G.mst, G.players, Pickups.list, Lumen.lamp, Lumen.warp, Cam.view, Cam.z, Cam.see];
  try {
    G.players = [0, 1].map(id => ({ id, x: 0, y: 0, w: PW, h: PH, alive: true })); Lumen.lamp = Lumen.warp = () => {}; Cam.z = 1; Cam.see = () => true;
    let st = pw5Round.st; if (!st) { const list = Pickups.list; Pickups.list = []; st = {}; MODES.pizza.setup(st, null); st.pv = true; st.coins = Pickups.list; Pickups.list = list; pw5Round.st = st; }
    const R = st.R, F = st.lift, Q = st.tram; G.mst = st; Pickups.list = st.coins.filter(q => Math.abs(q.x - X) < 420 && q.x > X + 20); st.clock = v.t; st.X = X; st.V = 0; st.n = o.n; st.s = o.s || 0; st.stop = o.stop || 0; st.load = 0; st.phase = o.del ? 'deliver' : 'play'; st.del = o.del || null;
    Q.x = o.tram ? X : R.tram.x0; Q.on = !!o.tram; Q.v = 20; Q.done = !o.tram && X > R.tram.x1; F.y = o.top ? R.lift.y1 : R.lift.y0; F.done = !!o.top; F.on = false; F.ring = o.ring || 0;
    for (const pc of st.pc) { pc.xc = X + (pc.id ? 1 : -1) * PIZ.span / 2; pc.feet = pizSupport(st, pc.xc); } const m = (st.pc[0].feet + st.pc[1].feet) / 2 + (o.low || 0), late = o.late || [0, 0]; for (const pc of st.pc) pc.lift = v.clamp(m - pc.feet + late[pc.id], PIZ.liftMin, PIZ.liftMax); const g = pizGeom(st); st.tilt = g.a;
    const cx = o.cx || X + 40, cy = o.cy || m - 70, PX = x => v.W / 2 + (x - cx) * k, PY = y => v.H / 2 + (y - cy) * k, inG = f => v.game(() => { c.save(); c.translate(v.W / 2, v.H / 2); c.scale(k, k); c.translate(-cx, -cy); f(); c.restore(); }); Cam.view = () => ({ x: cx - v.W / 2 / k, y: cy - v.H / 2 / k, w: v.W / k, h: v.H / k });
    v.scene(scene, (o.sx === undefined ? cx : o.sx) * k * 0.3, { y: o.sy || 0 }); inG(() => { MODES.pizza.back(); MODES.pizza.draw(); });
    for (const pc of st.pc) { const p = G.players[pc.id], low = Math.max(0, pc.lift) / PIZ.liftMax, joy = o.joy; v.hero(pc.id, PX(pc.xc), PY(pc.feet), { s: k * 1.16, face: 1, vx: o.walk ? 140 : 0, sq: 0.2 * low, mood: joy ? 'joy' : Math.abs(st.s) > 0.45 ? 'scared' : 'happy', pose: 'none', hands: p.hands, gaze: joy ? null : p.gaze }); }
    inG(() => MODES.pizza.drawTop()); if (fn) fn(PX, PY, st, g);
  } finally { [G.mst, G.players, Pickups.list, Lumen.lamp, Lumen.warp, Cam.view, Cam.z, Cam.see] = keep; }
}
// up the harbour hill with the tray (Bo is late once, the stack slides, Bo raises); under the farm gate on the tram; and
// the last pizzas for the party on top of the clock tower
definePreview('Pizza Delivery', {
  blurb: 'One tray, two carriers: raise or lower your end so the pizzas stay on!',
  loop: 11, still: 6,
  draw(v, t) {
    const E = v.ease.inOut;
    if (t < 4) {
      const X = v.lerp(930, 1500, v.seg(t, 0, 4)), late = v.seg(t, 1.3, 1.6) * (1 - E(v.seg(t, 2.1, 2.5))), s = 0.72 * E(v.seg(t, 1.45, 2.1)) * (1 - E(v.seg(t, 2.35, 3)));
      pw5Round(v, 'pizza1', X, { n: 5, walk: true, late: [0, 24 * late], s, sy: 10 }, (PX, PY, st) => { const y = PY((st.pc[0].feet + st.pc[1].feet) / 2 - 125); if (t > 1.6 && t < 2.9) v.label('Raise your end, Bo!', v.clamp(PX(X), 80, 240), y, 13, '#8ec8ff'); });
    } else if (t < 7.4) {
      const u = t - 4, X = v.lerp(9960, 10720, u / 3.4), low = 26 * E(v.seg(u, 1.0, 1.6)) * (1 - E(v.seg(u, 2.75, 3.1)));
      pw5Round(v, 'pizza2', X, { n: 5, tram: true, low, k: 0.44, sy: 4 }, (PX, PY, st) => { if (u > 0.9 && u < 2.1) v.label('Both lower!', PX(X), PY(st.pc[0].feet - 190), 14, v.c.gold); });
    } else {
      const u = t - 7.4, R = PIZ_ROUND.R, q = R.stops[R.stops.length - 1], X = v.lerp(q.cx - 130, q.cx, E(v.seg(u, 0, 0.9))), out = Math.min(q.take, Math.max(0, Math.floor((u - 1.1) / 0.13) + 1)), fly = [];
      for (let i = 0; i < out; i++) { const f = (u - 1.1 - i * 0.13); if (f < 0.36) fly.push({ x: X, y: q.y - 60 - (q.take - i) * 9, t: f }); }
      pw5Round(v, 'pizza5', X, { n: q.take - out, top: true, walk: u < 0.85, stop: R.stops.length - 1, del: u > 1.05 ? { q, n: q.take, out, in: out, fly, done: u > 2.4 } : null, joy: u > 2.3, ring: v.clamp(1 - v.seg(u, 2.1, 3.6), 0, 0.999) * (u > 2.1 ? 1 : 0), cx: q.cx + 46, cy: q.y - 92, k: 0.5, sx: 0, sy: 6 }, (PX, PY) => { v.confetti(PX(q.cx + 60), PY(q.y - 130), v.seg(u, 2.2, 3.5)); if (u > 2.2) v.label('Grazie!', PX(q.cx + 78), PY(q.y - 96), 15, v.c.gold); });
    }
    const cut = (a, q = 0.14) => v.seg(t, a - q, a) * (t < a ? 1 : 0) + (t >= a ? 1 - v.seg(t, a, a + 0.18) : 0); pw5Veil(v, cut(4) + cut(7.4) + cut(11) + (t < 0.18 ? 1 - t / 0.18 : 0), '#ffe2b0');
  },
});

/* ---------- 5-3 Ice Slide ---------- */
// a piece of the level's own mountain: the camera at cx, cy (level coordinates), k = how big; under(X, Y) and over(X, Y) add the heroes
function pw5Ice(v, scene, cx, cy, k, o, over) {
  const c = v.ctx, X = x => 160 + (x - cx) * k, Y = y => 90 + (y - cy) * k, t = v.t, m = G.mst, gp = G.players, lamp = Lumen.lamp, cv = Cam.view, cz = Cam.z, camx = Cam.x, inG = fn => v.game(() => { c.save(); c.translate(160, 90); c.scale(k, k); c.translate(-cx, -cy); fn(); c.restore(); });
  v.scene(scene, cx * k * 0.6, { y: o.sky || 0 });
  try {
    G.mst = { mode: 'ride', k: o.k, waves: [], balls: [], endT: 0, cheerT: 0 }; G.players = [0, 1].map(id => ({ id, x: o.at ? o.at[id] : cx, y: cy, alive: true })); Lumen.lamp = () => {}; Cam.view = () => ({ x: cx - 160 / k, y: cy - 90 / k, w: 320 / k, h: 180 / k }); Cam.z = 1; Cam.x = cx - 160 / k;
    inG(() => {
      if (o.cave) { const D = ICE_ROOMS[o.k]; ICE_INK.cave(o.k).draw(); for (let b = 0; b < D.h; b++) for (let a = 0; a < D.w; a++) { const ch = D.map[b][a], x = (D.x + a) * T, y = (D.y + b) * T; if (ch === '=') iceShelfDraw(x, y); else if (ch === 'o' || ch === 'u') icePostDraw(x, y, ch === 'u' ? 1 : 0, t); } }
      else { const R = ICE_RIDES[o.k], q = iceLand(o.k); q.bank.draw(); q.land.draw(); for (const a of R.land) if (a.x1 > cx - 400 && a.x0 < cx + 400) iceTrack(a, cx - 400, cx + 400, R); G.mst.ride = R; const mode = G.mst.mode; G.mst.mode = 'room'; iceSlabs(G.mst, o.k); iceThings(G.mst, o.k); G.mst.mode = mode; }
    });
    over(X, Y, inG);
  } finally { G.mst = m; G.players = gp; Lumen.lamp = lamp; Cam.view = cv; Cam.z = cz; Cam.x = camx; }
}
// one of them on a sledge at x on ride R, `up` px in the air
function pw5Sled(v, inG, X, Y, k, id, R, x, up, o = {}) {
  const e = 14, y0 = rideY(R, x - e, -1), y1 = rideY(R, x + e, -1), y = o.y !== undefined ? o.y : (y0 + y1) / 2 - up, rot = o.rot !== undefined ? o.rot : Math.atan2(y1 - y0, 2 * e); inG(() => iceSled({ id }, { x, y, rot, tum: 0 }));
  v.hero(id, X(x + Math.sin(rot) * 5), Y(y - 5), { s: k * 1.16, face: 1, pose: o.duck ? 'crouch' : 'sit', rot, air: up > 4, vx: 0, mood: o.mood, shadow: false });
}
// over a crevasse on a sledge; in the blue cave Pip is the wall Bo needs; and the yeti is awake
definePreview('Ice Slide', {
  blurb: 'Slide until you bump into each other, then race down the mountain. Do not wake the yeti!',
  loop: 8.6, still: 1.45,
  draw(v, t) {
    const c = v.ctx, E = v.ease, k = 0.62, n = t < 2.7 ? 0 : t < 5.8 ? 1 : 2, u = n === 0 ? t : n === 1 ? t - 2.7 : t - 5.8;
    if (n === 0) {
      const R = ICE_RIDES[0], g = R.things.find(q => q.t === 'gap' && q.w > 250) || R.things.find(q => q.t === 'gap'), a = g.x - g.w / 2 - 14, b = g.x + g.w / 2 + 60, ya = rideY(R, a, -1), yb = rideY(R, b, -1), at = id => a - 330 + (id ? 0 : 46) + 330 * u, lead = at(0);
      pw5Ice(v, 'ice1', lead + 60, v.lerp(ya, yb, v.clamp((lead - a) / (b - a), 0, 1)) - 26, k, { k: 0 }, (X, Y, inG) => { for (const id of [1, 0]) { const x = at(id), f = v.seg(x, a, b), fly = x > a && x < b, y = v.lerp(ya, yb, f) - 4 * 92 * f * (1 - f); pw5Sled(v, inG, X, Y, k, id, R, x, fly ? 30 : 0, fly ? { y, rot: v.lerp(-0.3, 0.35, f), mood: 'joy' } : { mood: x < a ? 'grit' : 'happy' }); } });
    } else if (n === 1) {
      const D = ICE_ROOMS[1], fx = i => (D.x + i) * T + 15, fy = j => (D.y + j) * T, F = fy(14), s1 = v.seg(u, 0.1, 0.8), s2 = v.seg(u, 0.75, 1.5), h = v.seg(u, 1.95, 2.4), up = fy(11), px = v.lerp(fx(4), fx(18), s1), bx = v.lerp(fx(3), fx(17), s2), by = u < 1.95 ? F : h < 1 ? v.lerp(F, up, E.out(h)) - 18 * Math.sin(h * 3.14) : up, away = v.seg(u, 2.45, 3.1) * 190;
      pw5Ice(v, 'ice2', v.lerp(fx(13), fx(15), s1), fy(11.4), k, { k: 1, cave: 1, at: [px, bx] }, (X, Y) => {
        for (const [q, x, y] of [[s1, px, F], [s2, bx, F]]) if (q > 0.02 && q < 1) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X(x) - 11, Y(y) - 3 - i * 5); c.lineTo(X(x) - 30 - i * 5, Y(y) - 3 - i * 5); c.stroke(); } }
        v.hero(0, X(px), Y(F), { s: k * 1.16, face: 1, pose: s1 > 0 && s1 < 1 ? 'crouch' : u > 1.6 ? 'cheer' : '', vx: 0, mood: u > 1.45 ? 'happy' : 'grit' }); v.hero(1, X(bx - away), Y(by), { s: k * 1.16, face: away ? -1 : 1, pose: s2 > 0 && s2 < 1 || away ? 'crouch' : '', vx: 0, air: h > 0 && h < 1, mood: h > 0 ? 'joy' : 'happy' });
        if (u > 1.5 && u < 1.95) v.label('BUMP!', X(fx(17.5)), Y(F) - 34, 13, v.c.gold);
      });
    } else {
      const R = ICE_RIDES[3], L = R.things.find(q => q.t === 'log' && q.x > R.x0 + 3000), B = R.things.find(q => q.t === 'bar' && q.x > L.x), lead = L.x - 250 + u * 300, yy = rideY(R, lead - 60, -1), hop = (x, p) => { const f = v.seg(x, p - 95, p + 95); return 4 * 62 * f * (1 - f); };
      pw5Ice(v, 'ice6', lead - 50, yy - 26, k, { k: 3 }, (X, Y, inG) => {
        const yx = lead - 235, s = Math.atan2(rideY(R, yx + 30, -1) - rideY(R, yx - 30, -1), 60); inG(() => { c.save(); c.translate(yx, rideY(R, yx, -1)); c.rotate(s * 0.8); iceYetiDraw(c, { t, pose: 'run', u: 0 }); c.restore(); });
        for (const id of [1, 0]) { const x = lead - id * 48, duck = Math.abs(x - B.x) < 70; pw5Sled(v, inG, X, Y, k, id, R, x, hop(x, L.x), { duck, mood: 'scared' }); }
      });
    }
    const cut = (a, b) => v.seg(t, a - 0.14, a) * (t < a ? 1 : 0) + (t >= a ? 1 - v.seg(t, a, a + 0.16) : 0); pw5Veil(v, cut(2.7) + cut(5.8) + cut(8.6) + (t < 0.16 ? 1 - t / 0.16 : 0), '#eaf6ff');
  },
});

/* ---------- 5-4 Rising Lava ---------- */
// the level's own second part (The Hall of Masks), stacked by the game's own code: { st, pic: its walls and what is behind them }
let pw5LavaKeep = null;
function pw5LavaPart() {
  if (pw5LavaKeep) return pw5LavaKeep;
  const m = G.mst, add = Pickups.add, S0 = lavaStack(LAVA_PARTS), st = { tall: Array.from({ length: S0.N }, () => Array(LAVA.cols).fill('.')), N: S0.N, secs: S0.secs, buttons: [], groups: {}, icePops: [], hatch: [], twins: [], pads: [], ledges: [], cps: [], slabs: [], masks: [], seals: [], signs: [] };
  try { G.mst = st; Pickups.add = () => ({}); for (const S of st.secs) MODES.lava.build(st, S); LAVA_VIEW.prepare(st); } finally { G.mst = m; Pickups.add = add; }
  return pw5LavaKeep = { st };
}
// the game's drawing round (cx, cy) in level px, k = how big; under and over get to draw in level px
function pw5LavaAt(v, cx, cy, k, scene, sky, fn) {
  const c = v.ctx, X = x => 160 + (x - cx) * k, Y = y => 90 + (y - cy) * k, m = G.mst, gp = G.players, lamp = Lumen.lamp, warp = Lumen.warp, cv = Cam.view, cz = Cam.z, see = Cam.see;
  if (scene) v.scene(scene, cx * k * 0.3, { y: sky });
  try { G.mst = pw5LavaPart().st; G.players = [0, 1].map(id => ({ id, x: 0, y: 0, w: PW, h: PH, alive: true })); Lumen.lamp = Lumen.warp = () => {}; Cam.view = () => ({ x: cx - 160 / k, y: cy - 90 / k, w: 320 / k, h: 180 / k }); Cam.z = 1; Cam.see = () => true; fn(X, Y, f => v.game(() => { c.save(); c.translate(160, 90); c.scale(k, k); c.translate(-cx, -cy); f(); c.restore(); })); }
  finally { G.mst = m; G.players = gp; Lumen.lamp = lamp; Lumen.warp = warp; Cam.view = cv; Cam.z = cz; Cam.see = see; }
}
// up the temple on each other's steps with the lava behind; on the stone on top of the fire fountain; and off to the beach
definePreview('Rising Lava', {
  blurb: 'Your button makes steps for your partner. Climb the temple before the lava gets you!',
  loop: 11.2, still: 2.9,
  draw(v, t) {
    const c = v.ctx, k = 0.52, n = t < 6 ? 0 : t < 8.8 ? 1 : 2, u = n === 0 ? t : n === 1 ? t - 6 : t - 8.8, hs = k * 1.16;
    if (n === 0) {
      // both press, both climb over the steps the other one made, past each other in the middle
      const st = pw5LavaPart().st, F = st.secs[1].floorR * T, k = 0.425, hs = k * 1.16, S = [0, 1].map(id => [0, 1, 2, 3, 4].map(i => ({ id, c: id ? 27 - i * 3 : 11 + i * 3, y: F - (i + 1) * 60, at: (id ? 0.62 : 0.95) + 0.1 + i * 0.13 }))), press = [0.62, 0.95], home = [8.5, 31.5];
      const path = id => { const D = id ? -1 : 1, f = (u - 1.55 - id * 0.12) / 0.5, P = [[home[id] * T, F - 4], ...S[id].map(q => [(q.c + 1) * T, q.y]), [(id ? 11.6 : 28.4) * T, F - 360]], i = Math.max(0, Math.min(P.length - 2, Math.floor(f))), q = v.clamp((f - i) / 0.72, 0, 1), a = P[i], b = P[i + 1]; if (f < 0) { const w = v.ease.inOut(v.seg(u, 0.05, press[id])); return [v.lerp(home[id] + D * 3.4, home[id], w) * T, w > 0.8 ? F - 4 : F, false, w < 1 ? -D : D]; } return [v.lerp(a[0], b[0], q), v.lerp(a[1], b[1], v.ease.inOut(q)) - 4 * 26 * q * (1 - q), q > 0 && q < 1, D]; };
      const H = [path(0), path(1)], cy = v.lerp(F - 128, F - 300, v.ease.inOut(v.seg(u, 1.6, 4.7))), lava = v.lerp(F + 80, F + 26, v.seg(u, 0.4, 1.9)) - 256 * v.seg(u, 1.9, 5.2);
      pw5LavaAt(v, 600, cy, k, 'lava2', (F - cy) * k * 0.45 - 30, (X, Y, inG) => {
        inG(() => { const L = LAVA_VIEW.lands(st); L.back.draw(); for (const [x0, h, z] of LAVA_TORCH.masks) for (const x of [x0, 1200 - x0]) { blitSprite(artSprite('lavatorch', 44, 70, 22, 16, c => LAVA_CAST.torch(c)), x, F - h * T); lavaFlame(x, F - h * T - 1, 16 * z, t + x); } L.front.draw();
          for (const q of S.flat()) for (let i = 0; i < 2; i++) { const f = v.seg(u, q.at + i * 0.06, q.at + 0.2 + i * 0.06), z = v.ease.back(f); if (f > 0) { ctx.save(); ctx.translate((q.c + i) * T + 15, q.y + 15); ctx.scale(z, z); blitSprite(LAVA_CAST.step(q.id, i ? 2 : 0), -15, -15); ctx.restore(); } }
          for (const b of st.buttons) if (b.group === '1A' || b.group === '1O') LAVA_CAST.button({ c: b.c, r: b.r, owner: b.owner, latched: u > press[b.owner] }, {}); });
        for (const id of [0, 1]) { const f = v.seg(u, press[id], press[id] + 0.3), q = S[1 - id][0]; if (f > 0 && f < 1) v.fillCircle(X(v.lerp(home[id] * T, (q.c + 1) * T, f)), Y(v.lerp(F - 20, q.y, f) - Math.sin(f * 3.1) * 40), 3, id ? v.c.pip : v.c.bo); }
        const end = u > 4.9; for (const id of [1, 0]) v.hero(id, X(H[id][0]), Y(H[id][1]) - (end ? Math.abs(Math.sin(t * 9 + id)) * 7 : 0), { s: hs, face: end ? -H[id][3] : H[id][3], air: H[id][2] || undefined, mood: end ? 'joy' : u > 1.6 && !id ? 'scared' : 'happy' });
        inG(() => { const st2 = Object.assign({}, st, { lavaY: lava, freezeT: 0, warned: false, bubbles: [], embers: [] }); MODES.lava.drawLava(st2, t); });
      });
    } else if (n === 1) {
      const tilt = Math.sin(u * 2.2) * 0.24, up = 1 - v.ease.out(v.seg(u, 0, 0.7)), R = { mode: 'dance', t: 2, X: 0, Y: up * 160, y0: 900, half: 122, a: tilt }, at = x => R.Y + x * Math.tan(tilt), px = v.lerp(-40, -92, v.ease.inOut(v.seg(u, 0.5, 1.1))) + v.seg(u, 1.9, 2.4) * 26, bx = v.lerp(40, 88, v.ease.inOut(v.seg(u, 0.7, 1.3))) - v.seg(u, 1.5, 1.9) * 30;
      pw5LavaAt(v, 0, 34, k, 'lava6', 0, (X, Y, inG) => { inG(() => { lavaCone(R, t); lavaFountain(R, R.Y + 34, Cam.view(), t, tilt); ctx.save(); ctx.translate(0, R.Y); ctx.rotate(tilt); blitSprite(LAVA_CAST.disc(240, 2), 0, 0); ctx.restore(); for (const [x, y, a] of [[-92, -78, 1.35], [92, -84, 1.5]]) if (u < a) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4); ctx.scale(1.4, 1.4); PICKUP_ART.lavagem(ctx, t); ctx.restore(); } });
        const j = (x, a) => v.hop(v.seg(u, a - 0.3, a + 0.3), 34); v.hero(0, X(px), Y(at(px)) + j(px, 1.3), { s: hs, face: tilt > 0 ? -1 : 1, rot: tilt * 0.5, mood: 'scared' }); v.hero(1, X(bx), Y(at(bx)) + j(bx, 1.5), { s: hs, face: tilt > 0 ? -1 : 1, rot: tilt * 0.5, mood: 'joy' }); });
    } else {
      const f = v.seg(u, 0, 1.1), y = v.lerp(-60, 60, Math.pow(f, 2)), a = v.lerp(0.14, 0, f), bx = (1 - v.ease.out(v.seg(u, 0.2, 1.3))) * 700;
      pw5LavaAt(v, 110, 0, k, 'lava7', 0, (X, Y, inG) => { inG(() => { const V = Cam.view(), sea = (y, bot, a) => { const P = Quill.path(g => { g.moveTo(V.x - 4, bot); for (let x = V.x - 4; x < V.x + V.w + 12; x += 12) g.lineTo(x, y + Math.sin(x * 0.05 + t * 3) * 3); g.lineTo(V.x + V.w + 8, bot); g.closePath(); }); LAVA_COAST.water(P, V.x - 4, V.x + V.w + 8, y, bot, t * 14, a); }; sea(76, V.y + V.h + 6, 1); if (bx < V.x + V.w + 420) LAVA_COAST.beach(bx, 84);
          for (let i = 12; i > 0; i--) lavaPuff(-110 - i * 30, y + 14 - i * 9 * (1 - f), 13 + i * 3.4, i < 4 && f < 1 ? 1 : 2, 0.7 * (1 - i / 12) * (1 - v.seg(u, 1.1, 1.7)), i * 1.7); ctx.save(); ctx.translate(0, y); ctx.rotate(a); blitSprite(LAVA_CAST.disc(240, 2), 0, 0); ctx.restore();
          });
        const land = u > 1.15; for (const id of [0, 1]) { const x = id ? 58 : -58; v.hero(id, X(x), Y(y + x * a) - (land ? Math.abs(Math.sin(t * 8 + id)) * 9 : 0), { s: hs, face: 1, pose: land ? 'cheer' : 'crouch', vx: 0, mood: land ? 'joy' : 'wow' }); } if (u > 1.1 && u < 1.6) v.puff(X(60), Y(84), v.seg(u, 1.1, 1.6)); v.confetti(170, 40, v.seg(u, 1.15, 2.4)); });
    }
    const cut = (a, q = 0.14) => v.seg(t, a - q, a) * (t < a ? 1 : 0) + (t >= a ? 1 - v.seg(t, a, a + 0.18) : 0); pw5Veil(v, cut(6) + cut(8.8) + cut(11.2) + (t < 0.18 ? 1 - t / 0.18 : 0), '#ffd9a0');
  },
});
