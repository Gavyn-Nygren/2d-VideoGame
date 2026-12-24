/* Pip & Bo - World page previews: World 35 Wizard Academy (35-1 Moonwick Academy). See js/previews/preview-core.js. */
'use strict';

/* 35-1 Moonwick Academy: a school day in six quick looks, all with the classes' own pictures (js/levels/world35/art-*.js):
     Broom Flying       over the roofs at sunset, Bo kicks, Pip steers, a trail of blue stars
     Light Spell        the crypt in the dark, and the big shadow that rolls after them until the wand flashes
     Shrink and Grow    a giant cat, a tiny Bo and a huge Pip who pats it
     Beast Taming       home over the clouds on a thunderpuff, the little lost ones behind
     The Final Exam     the Blot in the candle-lit Great Hall, and all ten spells in one
     Graduation         lanterns, fireworks, hats in the air
   Every helper starts with pw35. pw35Shot draws in the game's own pixels, (cx, cy) in the middle, zoomed z times (1 = as
   far as the screen shows). */
const PW35_LOOKS = [['Broom Flying', 2.6], ['Light Spell', 2.8], ['Shrink and Grow', 2.4], ['Beast Taming', 2.4], ['The Final Exam', 2.9], ['Graduation', 2.8]];
function pw35Shot(v, z, cx, cy, fn) { const lamp = Lumen.lamp; v.game(() => { Lumen.lamp = () => {}; ctx.save(); ctx.translate(v.W / 2, v.H / 2); ctx.scale(z / 3, z / 3); ctx.translate(-cx, -cy); try { fn(); } finally { ctx.restore(); Lumen.lamp = lamp; } }); }
// a hero inside a shot, feet at x, y in the shot's pixels
const pw35Hero = (v, z, cx, cy, id, x, y, o = {}) => v.hero(id, v.W / 2 + (x - cx) * z / 3, v.H / 2 + (y - cy) * z / 3, Object.assign({ shadow: false }, o, { s: (o.k || 1) * z / 3 / 0.9 }));

function pw35Broom(v, e, t) {
  const z = 1.5, y = -Math.sin(e * 2.3) * 34, r = -Math.cos(e * 2.3) * 0.13, bob = Math.sin(t * 6) * 3, kick = Math.max(0, Math.sin(t * 11));
  v.scene('mwRoofs', 40 + e * 95, { y: y * 0.1 });
  pw35Shot(v, z, 0, 0, () => {
    for (let i = 0; i < 18; i++) { const u = (t * 1.7 + i / 18) % 1; ctx.fillStyle = Brush.a(i % 3 ? '#8fd8ff' : '#ffffff', 1 - u); WZA.star(ctx, -96 - u * 200, y + bob + Math.sin(i * 2.1 + t * 3) * (4 + u * 16) + u * r * 260, 7.5 - u * 4, 0.34, 4, t * 3 + i); ctx.fill(); }
    ctx.save(); ctx.translate(0, y + bob); ctx.rotate(r); blitSprite(WZBROOM.stick(), 0, 0); ctx.save(); ctx.translate(-58, 1); ctx.scale(1 + kick * 0.14, 1 - kick * 0.1); blitSprite(WZBROOM.bristles(), 0, 0); ctx.restore(); WZA.put(WZBROOM.lamps(0), 74, 16, 0.86); WZA.glow(74, 16, 44, '#ffc860', 0.5); ctx.restore();
  });
  const at = (x, h) => [x * Math.cos(r) - h * Math.sin(r), y + bob + x * Math.sin(r) + h * Math.cos(r)];
  { const [x, h] = at(-26, 0); pw35Hero(v, z, 0, 0, 1, x, h, { face: 1, pose: 'sit', rot: r, air: false, sq: kick * 0.2, mood: 'grit', hands: [[10, -12 - kick * 3], [17, -12]] }); }
  { const [x, h] = at(24, 0); pw35Hero(v, z, 0, 0, 0, x, h, { face: 1, pose: 'sit', rot: r, air: false, mood: 'happy', hands: [[13, -9], [16, -8]] }); }
  if (e > 1.1) v.bubble('Wheee!', 196, 44 + y / 3, { size: 10 });
}

function pw35Glow(v, e, t) {
  const z = 1.25, cx = 8700 + e * 120, cy = 300, flash = v.seg(e, 1.7, 2.3), back = v.ease.out(v.seg(e, 1.75, 2.3)), bx = cx - 205 + v.seg(e, 0, 1.7) * 110 - back * 230, lx = cx + 70, F = WIZGLOW.floor, R = 118 * (1 + 0.8 * Math.sin(flash * Math.PI));
  pw35Shot(v, z, cx, cy, () => {
    for (let i = Math.floor((cx - 420) / 430); i * 430 < cx + 420; i++) { ctx.fillStyle = '#23264a'; ctx.fillRect(i * 430, F - 470, 431, 470); blitSprite(WZGLOW.bay(2), i * 430, F + 1); }
    for (const [k, x] of [['papers', 8560], ['tomb', 8720], ['bust', 8870], ['desk', 9010], ['papers', 9150]]) WZA.put(WZGLOW.prop(k), x, F + 1);
    for (let i = Math.floor((cx - 420) / 512); i * 512 < cx + 420; i++) blitSprite(WZGLOW.slabs(2), i * 512, F);
  });
  // the dark, with the wand's circle in it
  const c = v.ctx, k = z / 3, X = v.W / 2 + (lx - cx) * k, Y = v.H / 2 + (F - 26 - cy) * k, g = c.createRadialGradient(X, Y, R * k * 0.6, X, Y, R * k * 1.5); g.addColorStop(0, 'rgba(9,10,32,0)'); g.addColorStop(0.55, 'rgba(9,10,32,0.5)'); g.addColorStop(1, 'rgba(9,10,32,0.86)'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  pw35Hero(v, z, cx, cy, 0, lx - 34, F, { face: 1, vx: 170, mood: 'scared', air: false }); pw35Hero(v, z, cx, cy, 1, lx, F, { face: flash > 0 && flash < 1 ? -1 : 1, vx: flash > 0 && flash < 1 ? 0 : 170, mood: flash > 0 ? 'grit' : 'wow', air: false });
  pw35Shot(v, z, cx, cy, () => {
    WZGLOW.big({ big: { on: true, x: bx, push: back > 0 ? 1 : 0 } }, { x: cx - 420, y: cy - 240, w: 840, h: 480 }, 0, t);
    const s = flash > 0 && flash < 1 ? 26 : 15, x = lx + 20, y = F - 34; WZA.glow(x, y, s * 3, '#ffd88a', 0.5); ctx.fillStyle = '#fffdf0'; WZA.star(ctx, x, y, s, 0.4, 4, t * 1.4); ctx.fill();
    if (flash > 0 && flash < 1) { ctx.globalAlpha = 1 - flash; ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 10 * (1 - flash) + 1; ctx.beginPath(); ctx.arc(lx, F - 26, 240 * Math.sqrt(flash), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  });
}

function pw35Size(v, e, t) {
  const z = 1.05, cx = 0, cy = -165, pat = v.seg(e, 0.9, 2.2), grow = v.ease.back(v.seg(e, 0.35, 0.75)), F = 0;
  v.scene('mwStore', 120, { y: 6 });
  pw35Shot(v, z, cx, cy, () => { Brush.boards(ctx, -520, F, 1040, 130, '#9a6238', 3, { row: 22 }); ctx.fillStyle = 'rgba(255,230,180,0.5)'; ctx.fillRect(-520, F, 1040, 3); WZA.shade(-60, F + 2, 300, 0.4); WZSIZE.cat(-50, F, 'sit', 1, { happy: pat > 0 ? 1 : 0 }); });
  const wave = pat > 0 && pat < 1 ? Math.sin(pat * 18) * 8 : 0;
  pw35Hero(v, z, cx, cy, 0, 175, F, { k: 1 + 3.4 * grow, face: -1, mood: pat > 0 ? 'joy' : 'wow', pose: 'none', air: false, hands: pat > 0 ? [[-17, -16 + wave], null] : null });
  pw35Hero(v, z, cx, cy, 1, 320, F, { k: 1.1, face: -1, mood: 'happy', air: false });
  if (e > 0.35 && e < 1.2) pw35Shot(v, z, cx, cy, () => { const u = v.seg(e, 0.35, 1.2); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 60 + 130 * v.ease.out(u) + (i % 3) * 16; ctx.fillStyle = Brush.a(i % 2 ? '#a8e4cc' : '#fff4cc', 1 - u); WZA.star(ctx, 175 + Math.cos(a) * r * 0.8, -110 + Math.sin(a) * r * 0.8, 9 - 5 * u, 0.34, 4, a); ctx.fill(); } });
  if (e > 1.2) v.bubble('Prrrr!', 92, 40, { size: 11 });
}

let pw35Land = null;   // the meadow, in three pieces with gaps to hop over
function pw35Beast(v, e, t) {
  const z = 1.3, F = 0, cy = -120, jump = v.seg(e, 0.9, 1.7), hop = jump > 0 && jump < 1 ? -Math.sin(jump * Math.PI) * 84 : 0, tilt = jump > 0 && jump < 1 ? (jump - 0.5) * 0.34 : 0, X = 40;
  v.scene('mwDawn', 30 + e * 100, { y: 0 });
  pw35Shot(v, z, 0, cy, () => {
    const cam = e * 380; if (!pw35Land) pw35Land = [[-900, 55], [225, 1255], [1425, 2700]].map(([a, b], i) => Slope.make(Object.assign({ id: 'pw35land' + i, f: () => F, x0: a - (i ? 0 : 200), x1: b, from: a, to: b, depth: 138 }, WZBEAST.land(0))));
    ctx.save(); ctx.translate(-cam, 0); for (const q of pw35Land) q.draw({ x: cam - 420, y: -330, w: 840, h: 480 }, 1.3); ctx.restore();
    for (let i = 0; i < 3; i++) { const u = t * 9 + i * 2, y = -Math.abs(Math.sin(u)) * 12; WZBEAST.pup(X - 150 - i * 62, F + y, 1, i, { face: 1, run: true }); }
    ctx.save(); ctx.translate(X, F + hop); ctx.rotate(tilt); WZBEAST.puff(0, 0, 1, 1, { run: true, air: hop < 0, stat: 0.8, mood: 'happy', look: [0.7, 0.05] }); ctx.restore();
  });
  const at = (x, h) => [X + x * Math.cos(tilt) - h * Math.sin(tilt), F + hop + x * Math.sin(tilt) + h * Math.cos(tilt)], top = -62 - (hop < 0 ? 0 : Math.abs(Math.sin(t * 13)) * 5);
  { const [x, y] = at(-25, top); pw35Hero(v, z, 0, cy, 0, x, y, { face: 1, pose: 'sit', rot: tilt, air: false, mood: 'joy' }); } { const [x, y] = at(22, top); pw35Hero(v, z, 0, cy, 1, x, y, { face: 1, pose: 'sit', rot: tilt, air: false, mood: hop < 0 ? 'wow' : 'happy', hands: [[14, -12], [17, -11]] }); }
}

function pw35Exam(v, e, t) {
  const z = 1.24, F = WIZEXAM.floor, cx = 712, cy = F - 168, on = v.seg(e, 0.7, 2.7), beam = on > 0 && on < 1, hit = v.seg(e, 2.45, 2.9), mx = 560, my = F - 118, k = v.ease.out(v.seg(e, 0.8, 1.9));
  pw35Shot(v, z, cx, cy, () => {
    WZEXAM.look({ roar: beam ? 0 : 1 - v.seg(e, 0.3, 0.7), aim: [430, F - 20], cl: { n: 10, both: on * 0.7 }, strikeT: hit > 0 ? 0.01 : 0 });
    if (beam) { WZEXAM.rope10(mx, my, 790, 196, t, k); WZA.glow(mx, my, 60 + 30 * k, '#ffe8a0', 0.5); ctx.fillStyle = '#fffdf0'; WZA.star(ctx, mx, my, 22 + 22 * k, 0.45, 5, t * 3); ctx.fill(); WZA.glow(790, 196, 60 + 50 * k, '#fff0c8', 0.5); }
  });
  for (const id of [0, 1]) { const x = id ? 508 : 448; pw35Hero(v, z, cx, cy, id, x, F, { k: 1.25, face: 1, air: false, mood: beam ? 'grit' : e < 0.7 ? 'scared' : 'joy', hands: beam ? [[15, -24], [17, -18]] : null }); }
  if (beam) pw35Shot(v, z, cx, cy, () => { for (const id of [0, 1]) WZA.beam((id ? 508 : 448) + 22, F - 32, mx, my, id ? 'door' : 'flame', t, 1); });
  if (e > 1) v.bubble('Together!', 58, 118, { size: 10.5 });
}

function pw35Grad(v, e, t) {
  const z = 1.2, F = 0, cy = -130, up = v.seg(e, 0.5, 2.1), top = -30;
  v.scene('mwCourtC', 40, { y: 4 });
  for (const [x, y, d, col] of [[70, 40, 0.3, '#ffd86a'], [250, 34, 0.8, '#8fd8ff'], [160, 24, 1.3, '#ff9ab0'], [40, 66, 1.7, '#a8f0a0']]) { const k = v.seg(e, d, d + 0.9); if (k > 0 && k < 1) { const c = v.ctx, r = (18 + (d * 10) % 9) * v.ease.out(k) + 8 * k, fall = k * k * 12; c.save(); c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha = 1 - k * k;
    for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13 + d, q = r * [1, 0.64, 0.84][i % 3], X = Math.cos(a), Y = Math.sin(a); c.lineWidth = 1.1 * (1 - k) + 0.3; c.beginPath(); c.moveTo(x + X * q * 0.6, y + Y * q * 0.6 + fall * 0.5); c.quadraticCurveTo(x + X * q * 0.88, y + Y * q * 0.88 + fall * 0.68, x + X * q, y + Y * q + fall); c.stroke(); } c.restore();
    v.glow(x, y, 40 * (1 - k), col, 0.5); } }
  pw35Shot(v, z, 0, cy, () => { WZA.stones(ctx, -480, F, 960, 130, '#8f8698', 5, { row: 22, len: 46 }); ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.fillRect(-480, F, 960, 3); });
  for (const id of [0, 1]) { const x = id ? 62 : -62, h = up > 0 && up < 1 ? v.hop(v.phase(e, 0.46, id * 0.2), 20) : 0; v.shadow(v.W / 2 + x * z / 3, v.H / 2 + (F - cy) * z / 3, 22); pw35Hero(v, z, 0, cy, id, x, F + h, { k: 1.9, face: id ? -1 : 1, mood: 'joy', air: false, outfit: up > 0 && up < 0.96 ? 'moonwickBare' : undefined }); }
  if (up > 0 && up < 0.96) pw35Shot(v, z, 0, cy, () => { for (const id of [0, 1]) { const s = id ? 1 : -1; ctx.save(); ctx.translate(s * (62 - up * 14), F + top * 1.9 - Math.sin(up * Math.PI) * 175); ctx.rotate(s * up * Math.PI * 2); WZA.hat(id, 0, 0, 1.12, 10, true); ctx.restore(); } });
  v.confetti(160, 40, v.seg(e, 0.8, 2.8), 26);
}

// On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still and
// shows its last whole picture (first of all the shut classroom doors), never a school without its walls. (As pw39Whole of World 39.)
const pw35Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now(); if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw35 && v.pw35.name === name ? v.pw35 : (v.pw35 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 }); if (h.at >= 0) h.lag = mod(t - h.at);   // (the clock stood still at h.at)
    // (a waiting card gets a little more time with each try: where drawing alone takes the frame's 5 ms, nothing would ever be painted)
    const waits = h.at >= 0 || !h.last && !h.done, u = mod(t - h.lag), full = waits && now > PV.until + 60; if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
    const was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; }   // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else { PV.paced = false; try { pw35Doors(v, 1); } finally { PV.paced = true; } }
    c.restore();
  } }));
};
const pw35Doors = (v, k) => v.game(() => { ctx.save(); ctx.scale(1 / 3, 1 / 3); WZA.doors(k); ctx.restore(); });

pw35Whole('Moonwick Academy', {
  blurb: 'A whole school day of magic: ten spells, a big exam against the Blot, and a graduation duel!',
  loop: PW35_LOOKS.reduce((a, q) => a + q[1], 0), still: 1.5,
  draw(v, t) {
    let n = 0, e = t; while (n < PW35_LOOKS.length - 1 && e >= PW35_LOOKS[n][1]) e -= PW35_LOOKS[n++][1];
    const c = v.ctx, [name, len] = PW35_LOOKS[n]; v.t = t; c.save(); c.beginPath(); c.rect(0, 0, v.W, v.H); c.clip();
    [pw35Broom, pw35Glow, pw35Size, pw35Beast, pw35Exam, pw35Grad][n](v, e, t);
    v.pill(name, 8, 166, { size: 9.5, align: 'left' });
    // the classroom doors swing between two lessons
    const k = Math.max(1 - v.seg(e, 0, 0.22), v.seg(e, len - 0.2, len)); if (k > 0) pw35Doors(v, k);
    c.restore();
  },
});
