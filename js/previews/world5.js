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
const pw5PizzaTheme = { skyTop: '#8fd3f0', skyBot: '#fff1d6', hillFar: '#bcd9e6', hillNear: '#a5c4d6',
  stone: '#5b5873', stoneLight: '#68657f', stoneEdge: '#3f3d55', grass: '#d9d2c3', grassDark: '#a69e8e', plank: '#c98b5a', plankDark: '#8a5833' };
// a closed pizza box (pzBoxShape), centre (x, y), turned rot
function pw5PizzaBox(v, x, y, rot, sc = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.fillStyle = '#f4e4c1'; v.rr(-20, -5, 40, 10, 2); ctx.fill();
  ctx.strokeStyle = '#c49a5a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#e4572e'; ctx.fillRect(-18.5, -1, 37, 3);
  ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.moveTo(-4, -3.5); ctx.lineTo(4, -3.5); ctx.lineTo(0, 3.5); ctx.closePath(); ctx.fill();
  v.fillCircle(0, -1.5, 1.2, '#e2452b');
  ctx.restore();
}

// they carry the tray up a hill (Pip raises the back, Bo lowers the front), over the top, down the other side where
// the stack slides toward Bo until Bo raises his end, and deliver to number 12
definePreview('Pizza Delivery', {
  blurb: 'Keep the tray level up and down the hills: raise your end, lower your end!',
  loop: 9, still: 2.2,
  draw(v, t) {
    pw5Themed(v, pw5PizzaTheme, () => {
      const ctx = v.ctx, k = t / 9, SPAN = 80, base = 150;
      // the street's heights (world x): up a hill, a flat top, down again to the house
      const cosr = (x, a, b, d) => (x <= a ? 0 : x >= b ? d : d * (1 - Math.cos(Math.PI * (x - a) / (b - a))) / 2);
      const gy = x => base - cosr(x, 150, 330, 38) + cosr(x, 410, 560, 38);
      // the pair's middle: walks up, pauses on the slide, walks to the door
      const MX = k < 0.06 ? 80 : k < 0.5 ? v.lerp(80, 470, v.ease.inOut(v.seg(k, 0.06, 0.5))) : k < 0.6 ? 470 + 20 * v.ease.out(v.seg(k, 0.5, 0.6))
        : v.lerp(490, 640, v.ease.inOut(v.seg(k, 0.62, 0.74)));
      const walking = (k > 0.07 && k < 0.49) || (k > 0.63 && k < 0.73);
      const cam = Math.max(0, Math.min(MX - 150, 720 - v.W));
      v.sky(); v.sun(270, 30, 14);
      v.cloud(40 + Math.sin(k * Math.PI * 2) * 6 - cam * 0.05, 26, 0.8); v.cloud(190 - Math.sin(k * Math.PI * 2) * 5 - cam * 0.05, 18, 0.6);
      // far rooftops (parallax)
      ctx.fillStyle = '#b9d3e2';
      for (let b = 0; b < 12; b++) { const x = b * 46 - cam * 0.4, h = 20 + (b * 37 % 23); ctx.fillRect(x, 96 - h, 40, h + 60); }
      ctx.fillStyle = 'rgba(255,241,214,0.4)'; ctx.fillRect(0, 50, v.W, 100);
      // houses up the hillside, each on the ground under it
      const facades = ['#f2c9b6', '#cfe3c8', '#f4e2ad', '#cbd7ec', '#ebcadf', '#e8d7bf', '#c3e2dc', '#d8cdea'], roofs = ['#b8664e', '#7d6a9e', '#4f7f80', '#a5694f'];
      const shut = ['#4f7f80', '#c0583c', '#5b7bb5', '#8a6fb0'];
      ctx.save(); ctx.translate(-cam, 0);
      for (let b = 0; b < 8; b++) {
        const x = b * 74 - 10, w = 68, g = Math.min(gy(x), gy(x + w)), topY = g - 62 - (b % 3) * 10;
        ctx.fillStyle = facades[b]; ctx.fillRect(x, topY, w, base + 40 - topY);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, topY, w + 4, 3);
        ctx.fillStyle = roofs[b % 4]; ctx.beginPath(); ctx.moveTo(x - 4, topY + 1); ctx.lineTo(x + 10, topY - 14); ctx.lineTo(x + w - 10, topY - 14); ctx.lineTo(x + w + 4, topY + 1); ctx.closePath(); ctx.fill();
        for (let c = 0; c < 2; c++) for (let r = 0; r < 2; r++) {
          const wx = x + 12 + c * 30, wy = topY + 8 + r * 24;
          if (wy + 16 > gy(wx) - 26) continue;
          ctx.fillStyle = shut[b % 4]; ctx.fillRect(wx - 4, wy, 3, 16); ctx.fillRect(wx + 15, wy, 3, 16);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(wx - 1, wy - 1, 16, 18); ctx.fillStyle = '#cfe6f3'; ctx.fillRect(wx, wy, 14, 16);
        }
      }
      // number 12 at the end, with the customer at the window
      const door = 640, open = v.seg(k, 0.76, 0.79) * (1 - v.seg(k, 0.95, 0.99));
      ctx.fillStyle = '#ffd6a5'; ctx.fillRect(door - 50, 50, 110, base - 50);
      ctx.fillStyle = '#c0583c'; ctx.beginPath(); ctx.moveTo(door - 58, 52); ctx.lineTo(door + 5, 18); ctx.lineTo(door + 68, 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(door - 32, 60, 34, 26); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(door - 30, 62, 30, 22);
      const bob = open > 0 ? Math.sin(t * 10) * 2 : Math.sin(t * 2);
      v.fillCircle(door - 15, 78 + bob, 7, '#b48cff'); v.fillCircle(door - 18, 76 + bob, 1.3, v.c.ink); v.fillCircle(door - 12, 76 + bob, 1.3, v.c.ink);
      ctx.fillStyle = '#5a3a20'; v.rr(door - 17, base - 42, 34, 42, 6); ctx.fill();
      ctx.fillStyle = open > 0 ? v.c.doorIn : '#8a5833'; v.rr(door - 14, base - 39, 28, 39, 5); ctx.fill();
      if (open > 0) { ctx.save(); ctx.translate(door + 4, base - 22); ctx.rotate(Math.sin(t * 14) * 0.5); v.fillCircle(0, -7, 5, '#f2c29b'); ctx.restore(); }
      ctx.fillStyle = '#fff8ea'; v.rr(door - 11, base - 57, 22, 13, 4); ctx.fill();
      v.text('12', door, base - 50, 10, v.c.ink, 'center', true);
      // the pavement and the stone wall under it
      ctx.beginPath(); ctx.moveTo(cam - 10, v.H);
      for (let x = cam - 10; x <= cam + v.W + 10; x += 4) ctx.lineTo(x, gy(x));
      ctx.lineTo(cam + v.W + 10, v.H); ctx.closePath();
      ctx.fillStyle = '#c4ad92'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(90,60,40,0.16)';
      for (let y = 100, r = 0; y < v.H; y += 12, r++) { ctx.fillRect(cam - 10, y, v.W + 20, 1); for (let x = Math.floor(cam / 26) * 26 + (r % 2) * 13; x < cam + v.W; x += 26) ctx.fillRect(x, y, 1, 12); }
      ctx.restore();
      ctx.strokeStyle = '#e3d8c4'; ctx.lineWidth = 5; ctx.beginPath();
      for (let x = cam - 10; x <= cam + v.W + 10; x += 4) { if (x === cam - 10) ctx.moveTo(x, gy(x) + 2); else ctx.lineTo(x, gy(x) + 2); }
      ctx.stroke();
      // the pair: hands keep the tray level; on the way down Bo is late and the stack slides his way
      const xs = [MX - SPAN / 2, MX + SPAN / 2], feet = xs.map(x => gy(x));
      const step = id => (walking ? v.hop(v.phase(t, 0.34, id * 0.17), 2.5) : 0);
      const mean = (feet[0] + feet[1]) / 2 - 34;
      const late = v.seg(k, 0.44, 0.5) * (1 - v.ease.inOut(v.seg(k, 0.52, 0.6)));   // Bo's end hangs low for a moment
      const hand = [mean, mean + late * 14];
      const slide = v.seg(k, 0.46, 0.53) * (1 - v.ease.inOut(v.seg(k, 0.55, 0.64)));
      const joy = k > 0.86 && k < 0.95;
      ctx.lineCap = 'round';
      for (const id of [0, 1]) {
        const x = xs[id], ft = feet[id] + step(id) + (joy ? v.hop(v.phase(t, 0.5, id * 0.25), 6) : 0);
        const lift = hand[id] - (feet[id] - 34);            // + lowered, - raised
        const sq = Math.max(0, lift) / 30;
        v.hero(id, x, ft, { face: 1, sq, mood: joy ? 'joy' : slide > 0.3 ? 'wow' : lift < -6 ? 'grit' : 'happy' });
        const topY = ft - 24 * (1 - sq * 0.3);
        ctx.strokeStyle = id ? v.c.boDark : v.c.pipDark; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 7, topY + 7); ctx.lineTo(x - 3, hand[id]); ctx.moveTo(x + 7, topY + 7); ctx.lineTo(x + 5, hand[id]); ctx.stroke();
        v.fillCircle(x - 3, hand[id], 3, id ? v.c.bo : v.c.pip); v.fillCircle(x + 5, hand[id], 3, id ? v.c.bo : v.c.pip);
        // raise / lower hints over their heads while they work the hill
        if (k > 0.12 && k < 0.4 && Math.abs(lift) > 6) v.label(lift < 0 ? '▲' : '▼', x, ft - 52, 12, id ? v.c.bo : v.c.pip);
      }
      const a = Math.atan2(hand[1] - hand[0], SPAN);
      ctx.save(); ctx.translate(MX, (hand[0] + hand[1]) / 2); ctx.rotate(a);
      ctx.fillStyle = v.c.plankDark; v.rr(-SPAN / 2 - 9, -6, SPAN + 18, 6, 2); ctx.fill();
      ctx.fillStyle = v.c.plank; v.rr(-SPAN / 2 - 9, -6, SPAN + 18, 4, 2); ctx.fill();
      ctx.fillStyle = '#2f3142'; v.rr(-9, -5, 18, 5, 2.5); ctx.fill();
      ctx.fillStyle = late > 0.2 ? '#ffd23f' : '#9fe870'; v.rr(-8, -4.3, 16, 3.6, 1.8); ctx.fill();
      v.fillCircle(-a * 40, -2.5, 1.8, '#ffffff');
      // the stack: 4 boxes, sheared toward Bo while it slides
      const delivered = Math.floor(v.seg(k, 0.76, 0.86) * 4 + 0.0001), n = 4 - Math.min(4, delivered);
      for (let i = 0; i < n; i++) {
        const f = i / 3, shift = slide * (5 + 16 * f) + (walking ? Math.sin(t * 9) * 0.8 * f : 0);
        pw5PizzaBox(v, shift, -10.5 - i * 10, slide * 0.15 * f, 1.0);
      }
      ctx.restore();
      if (slide > 0.35) {
        const bx = MX + 30, by = (hand[0] + hand[1]) / 2 - 52 + Math.sin(t * 14) * 1.5;
        v.fillCircle(bx, by, 8, '#e4572e'); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.stroke();
        v.text('!', bx, by + 1, 12, '#ffffff');
      }
      // delivered boxes fly in through the door
      for (let i = 0; i < 4; i++) {
        const f = v.seg(k, 0.76 + i * 0.025, 0.79 + i * 0.025);
        if (f <= 0 || f >= 1) continue;
        const y0 = mean - 12 - (3 - i) * 10;
        pw5PizzaBox(v, v.lerp(MX, door, f), v.lerp(y0, base - 22, f) - 36 * Math.sin(Math.PI * f), f * 2.4, 1.0 * (1 - 0.4 * f));
      }
      ctx.restore();
      if (k > 0.14 && k < 0.38) v.bubble('Keep it level!', MX - cam, Math.max(26, mean - 70));
      if (k > 0.47 && k < 0.57) v.label('Raise it, Bo!', MX - cam, Math.max(22, mean - 72), 14, v.c.gold);
      if (k > 0.86 && k < 0.95) v.bubble('Thanks!', door - cam - 15, 46);
      v.confetti(door - cam, base - 50, v.seg(k, 0.86, 0.97));
      pw5Veil(v, k < 0.04 ? 1 - v.seg(k, 0, 0.04) : v.seg(k, 0.95, 1), v.c.skyBot);
    });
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
      if (o.cave) { const D = ICE_ROOMS[o.k], q = iceCavePic(o.k); c.drawImage(q.cv, q.x, q.y, q.w, q.h); for (let b = 0; b < D.h; b++) for (let a = 0; a < D.w; a++) { const ch = D.map[b][a], x = (D.x + a) * T, y = (D.y + b) * T; if (ch === '=') iceShelfDraw(x, y); else if (ch === 'o' || ch === 'u') icePostDraw(x, y, ch === 'u' ? 1 : 0, t); } }
      else { const R = ICE_RIDES[o.k], q = iceLand(o.k); q.bank.draw(); q.land.draw(); for (const a of R.land) if (a.x1 > cx - 400 && a.x0 < cx + 400) iceTrack(a, cx - 400, cx + 400); G.mst.ride = R; const mode = G.mst.mode; G.mst.mode = 'room'; iceThings(G.mst, o.k); G.mst.mode = mode; }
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
      const st = pw5LavaPart().st, F = st.secs[1].floorR * T, o = LAVA.off * T, steps = (id, pts, t0) => pts.map(([x, h], i) => ({ id, x: o + x * T, y: F - h * T, at: t0 + i * 0.13 }));
      const blue = steps(1, [[19, 2], [21, 4], [19, 6], [21, 8]], 0.75), red = steps(0, [[11, 2], [9, 4], [11, 6], [9, 8]], 2.75), led = F - 10 * T;
      const go = (pts, s, t0, dt) => { const f = (u - t0) / dt, i = Math.max(0, Math.min(pts.length - 2, Math.floor(f))), q = v.clamp(f - i, 0, 1), a = pts[i], b = pts[i + 1]; return [v.lerp(a[0], b[0], q), v.lerp(a[1], b[1], v.ease.inOut(q)) - 4 * 26 * q * (1 - q) * (a[1] === b[1] ? 0 : 1), q > 0 && q < 1 && a[1] !== b[1]]; };
      const B = go([[o + 560, F], [o + 600, F - 60], [o + 660, F - 120], [o + 600, F - 180], [o + 660, F - 240], [o + 585, led]], 0, 1.15, 0.3), P0 = v.lerp(o + 250, o + 405, v.ease.inOut(v.seg(u, 0.1, 0.65))), P = u < 3.1 ? [P0, F, false] : go([[o + 405, F], [o + 360, F - 60], [o + 300, F - 120], [o + 360, F - 180], [o + 300, F - 240], [o + 378, led]], 0, 3.1, 0.3), bx = B[0] - 30 * v.seg(u, 2.66, 2.8);
      const cy = v.lerp(F - 110, led - 40, v.ease.inOut(v.seg(u, 1.4, 5))), lava = u < 3.2 ? v.lerp(F + 80, F + 22, v.seg(u, 0.5, 3.2)) : v.lerp(F + 22, F - 232, v.seg(u, 3.2, 5.4));
      pw5LavaAt(v, o + 480, cy, k, 'lava2', (F - cy) * k * 0.45 - 30, (X, Y, inG) => {
        inG(() => { LAVA_VIEW.show('back'); LAVA_VIEW.show('front'); for (const [x, h, s] of LAVA_TORCH.masks) lavaFlame(x, F - h * T - 1, 16 * s, t + x);
          for (const [x, w] of [[12, 3], [17, 3]]) LAVA_CAST.slab({ c0: 0, c1: w - 1, seed: x }, o + x * T, led);
          for (const q of blue.concat(red)) for (let i = 0; i < 2; i++) { const f = v.seg(u, q.at + i * 0.06, q.at + 0.2 + i * 0.06), x = q.x + i * T; if (f <= 0) { ctx.strokeStyle = Brush.a(Brush.lite(PCOL[q.id], 0.22), 0.6); ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]); ctx.strokeRect(x + 2, q.y + 2, 26, 26); ctx.setLineDash([]); } else { const s = v.ease.back(f); ctx.save(); ctx.translate(x + 15, q.y + 15); ctx.scale(s, s); blitSprite(LAVA_CAST.step(q.id, i ? 2 : 0), -15, -15); ctx.restore(); } }
          LAVA_CAST.button({ c: LAVA.off + 13, r: F / T - 1, owner: 0, latched: u > 0.65 }, {}); LAVA_CAST.button({ c: LAVA.off + 18, r: led / T - 1, owner: 1, latched: u > 2.75 }, {}); });
        if (u > 0.65 && u < 0.95) v.fillCircle(X(v.lerp(o + 405, blue[0].x + 30, (u - 0.65) / 0.3)), Y(F - 20 - Math.sin((u - 0.65) / 0.3 * 3.1) * 40), 3, v.c.bo); if (u > 2.75 && u < 3.05) v.fillCircle(X(v.lerp(o + 555, red[0].x + 30, (u - 2.75) / 0.3)), Y(v.lerp(led, F - 60, (u - 2.75) / 0.3)), 3, v.c.pip);
        const near = u > 2 && u < 4.8, end = u > 4.7; v.hero(1, X(bx), Y(B[1]) - (end ? Math.abs(Math.sin(t * 9)) * 7 : 0), { s: hs, face: u > 2.6 ? -1 : B[0] > o + 630 ? -1 : 1, air: B[2] || undefined, mood: end ? 'joy' : 'happy' }); v.hero(0, X(P[0]), Y(P[1]) - (end ? Math.abs(Math.sin(t * 9 + 1)) * 7 : 0), { s: hs, face: u < 3.1 ? 1 : P[0] < o + 330 ? 1 : -1, air: P[2] || undefined, mood: near ? 'scared' : end ? 'joy' : 'happy' });
        inG(() => { const st2 = Object.assign({}, st, { lavaY: lava, freezeT: 0, warned: false, bubbles: [], embers: [] }); MODES.lava.drawLava(st2, t); });
      });
    } else if (n === 1) {
      const tilt = Math.sin(u * 2.2) * 0.24, up = 1 - v.ease.out(v.seg(u, 0, 0.7)), R = { mode: 'dance', t: 2, X: 0, Y: up * 160, y0: 900, half: 122, a: tilt }, at = x => R.Y + x * Math.tan(tilt), px = v.lerp(-40, -92, v.ease.inOut(v.seg(u, 0.5, 1.1))) + v.seg(u, 1.9, 2.4) * 26, bx = v.lerp(40, 88, v.ease.inOut(v.seg(u, 0.7, 1.3))) - v.seg(u, 1.5, 1.9) * 30;
      pw5LavaAt(v, 0, 34, k, 'lava6', 0, (X, Y, inG) => { inG(() => { lavaCone(R, t); lavaFountain(R, R.Y + 34, Cam.view(), t, tilt); ctx.save(); ctx.translate(0, R.Y); ctx.rotate(tilt); blitSprite(LAVA_CAST.disc(240, true), 0, 0); ctx.restore(); for (const [x, y, a] of [[-92, -78, 1.35], [92, -84, 1.5]]) if (u < a) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 4); ctx.scale(1.4, 1.4); PICKUP_ART.lavagem(ctx, t); ctx.restore(); } });
        const j = (x, a) => v.hop(v.seg(u, a - 0.3, a + 0.3), 34); v.hero(0, X(px), Y(at(px)) + j(px, 1.3), { s: hs, face: tilt > 0 ? -1 : 1, rot: tilt * 0.5, mood: 'scared' }); v.hero(1, X(bx), Y(at(bx)) + j(bx, 1.5), { s: hs, face: tilt > 0 ? -1 : 1, rot: tilt * 0.5, mood: 'joy' }); });
    } else {
      const f = v.seg(u, 0, 1.1), y = v.lerp(-60, 60, Math.pow(f, 2)), a = v.lerp(0.14, 0, f), bx = (1 - v.ease.out(v.seg(u, 0.2, 1.3))) * 700;
      pw5LavaAt(v, 110, 0, k, 'lava7', 0, (X, Y, inG) => { inG(() => { const V = Cam.view(), g = ctx.createLinearGradient(0, 74, 0, 200); g.addColorStop(0, '#8fd0d8'); g.addColorStop(0.3, '#3fa3bd'); g.addColorStop(1, '#1f6d92'); ctx.fillStyle = g; ctx.fillRect(V.x, 78, V.w, 200); if (bx < V.x + V.w + 420) MODES.lava.beach(bx, 84, V.y + V.h + 10, t);
          for (let i = 12; i > 0; i--) lavaPuff(-110 - i * 30, y + 14 - i * 9 * (1 - f), 13 + i * 3.4, i < 4 && f < 1 ? 1 : 2, 0.7 * (1 - i / 12) * (1 - v.seg(u, 1.1, 1.7)), i * 1.7); ctx.save(); ctx.translate(0, y); ctx.rotate(a); blitSprite(LAVA_CAST.disc(240, true), 0, 0); ctx.restore();
          ctx.fillStyle = 'rgba(80,170,190,0.55)'; ctx.beginPath(); ctx.moveTo(V.x, 200); ctx.lineTo(V.x, 88); for (let x = V.x; x < Math.min(bx, V.x + V.w); x += 12) ctx.lineTo(x, 88 + Math.sin(x * 0.05 + t * 3) * 3); ctx.quadraticCurveTo(bx - 30, 130, bx + 60, 200); ctx.fill(); });
        const land = u > 1.15; for (const id of [0, 1]) { const x = id ? 58 : -58; v.hero(id, X(x), Y(y + x * a) - (land ? Math.abs(Math.sin(t * 8 + id)) * 9 : 0), { s: hs, face: 1, pose: land ? 'cheer' : 'crouch', vx: 0, mood: land ? 'joy' : 'wow' }); } if (u > 1.1 && u < 1.6) v.puff(X(60), Y(84), v.seg(u, 1.1, 1.6)); v.confetti(170, 40, v.seg(u, 1.15, 2.4)); });
    }
    const cut = (a, q = 0.14) => v.seg(t, a - q, a) * (t < a ? 1 : 0) + (t >= a ? 1 - v.seg(t, a, a + 0.18) : 0); pw5Veil(v, cut(6) + cut(8.8) + cut(11.2) + (t < 0.18 ? 1 - t / 0.18 : 0), '#ffd9a0');
  },
});
