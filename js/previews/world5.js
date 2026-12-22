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
const pw5LavaTheme = { skyTop: '#ffb08a', skyBot: '#ffe6c4', hillFar: '#e5a493', hillNear: '#cf8a82', stone: '#4b3a55', stoneLight: '#5d4968',
  stoneEdge: '#2f2338', grass: '#ffb35c', grassDark: '#d9773a', sun: 'rgba(255, 236, 190, 0.95)', sunGlow: 'rgba(255, 170, 120, 0.35)' };
// a step in a player's colour (drawColorBlock), top-left (x, y), size sz; on 0 = a dashed ghost, 1 = solid; flash 0..1
function pw5Step(v, x, y, sz, id, on, flash) {
  const ctx = v.ctx, col = id ? v.c.bo : v.c.pip, dark = id ? v.c.boDark : v.c.pipDark;
  if (on < 1) {
    ctx.save(); ctx.globalAlpha *= 1 - on;
    ctx.save(); ctx.globalAlpha *= 0.12; ctx.fillStyle = col; ctx.fillRect(x + 2, y + 2, sz - 4, sz - 4); ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.6; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.strokeRect(x + 2, y + 2, sz - 4, sz - 4); ctx.restore();
    ctx.restore();
    if (on <= 0) return;
  }
  ctx.save(); ctx.globalAlpha *= on;
  ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, sz - 2, sz - 2);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, sz - 2, sz - 2); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3.5;
  for (let q = -sz; q < sz * 2; q += 10) { ctx.beginPath(); ctx.moveTo(x + q, y + sz); ctx.lineTo(x + q + sz, y); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, sz - 2, sz - 2);
  v.fillCircle(x + sz * 0.36, y + sz * 0.45, 1.8, 'rgba(28,26,54,0.55)'); v.fillCircle(x + sz * 0.64, y + sz * 0.45, 1.8, 'rgba(28,26,54,0.55)');
  if (flash > 0 && flash < 1) { ctx.globalAlpha *= 0.8 * (1 - flash); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, sz, sz); }
  ctx.restore();
}
// a lava button (feet at y): the cap in the owner's colour, a little block on it in the partner's colour
function pw5LavaButton(v, x, y, owner, down) {
  const ctx = v.ctx, own = owner ? v.c.bo : v.c.pip, par = owner ? v.c.pip : v.c.bo;
  ctx.fillStyle = v.c.stoneEdge; v.rr(x - 13, y - 5, 26, 5, 2); ctx.fill();
  if (down) { ctx.fillStyle = own; v.rr(x - 11, y - 7, 22, 3, 2); ctx.fill(); return; }
  ctx.fillStyle = owner ? v.c.boDark : v.c.pipDark; v.rr(x - 11, y - 13, 22, 9, 4); ctx.fill();
  ctx.fillStyle = own; v.rr(x - 11, y - 15, 22, 9, 4); ctx.fill();
  ctx.fillStyle = par; v.rr(x - 5.5, y - 13, 11, 6, 1.5); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
}
// a dot zipping from a pressed button to the steps it builds, along an arc lift px high (f 0..1), in the partner's colour
function pw5Zip(v, x0, y0, x1, y1, f, col, lift = 40) {
  if (f <= 0 || f >= 1) return;
  const ctx = v.ctx, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - lift;
  ctx.save(); ctx.setLineDash([2, 7]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
  ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  const u = 1 - f, px = u * u * x0 + 2 * u * f * mx + f * f * x1, py = u * u * y0 + 2 * u * f * my + f * f * y1;
  v.fillCircle(px, py, 5, col); v.fillCircle(px, py, 2.4, '#fff');
}
// the rising lava (MODES.lava.drawLava): surface at y, a wobbly crest, glowing blobs
function pw5Lava(v, y, t) {
  if (y >= v.H + 6) return;
  const ctx = v.ctx, W = v.W, H = v.H;
  const wave = x => y + 2.2 * Math.sin(2 * Math.PI * (x / 60 + 0.7 * t)) + 1.1 * Math.sin(2 * Math.PI * (x / 23 - 1.3 * t));
  const gl = ctx.createLinearGradient(0, y - 40, 0, y);
  gl.addColorStop(0, 'rgba(255,140,60,0)'); gl.addColorStop(1, 'rgba(255,140,60,0.3)');
  ctx.fillStyle = gl; ctx.fillRect(0, y - 40, W, 40);
  const g = ctx.createLinearGradient(0, y - 6, 0, H);
  g.addColorStop(0, '#ffb347'); g.addColorStop(0.3, '#ff6a2a'); g.addColorStop(1, '#d8431f');
  ctx.beginPath(); ctx.moveTo(0, H + 2);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, wave(x));
  ctx.lineTo(W, H + 2); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = 'rgba(255,214,120,0.25)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse((i * 97 + t * 14) % (W + 60) - 30, y + 12 + i * 5, 20, 4, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let x = 0; x <= W; x += 8) { if (x) ctx.lineTo(x, wave(x) + 1.5); else ctx.moveTo(x, wave(x) + 1.5); }
  ctx.stroke();
}

// a tall tower that scrolls up as they climb: three times Pip presses and blue steps pop in for Bo, Bo climbs and
// presses, orange steps pop in for Pip; the lava follows them up and they meet at the door on top
const PW5_TOWER = { worldH: 430, gy: 400, ledges: [300, 200, 100], S: 24 };
definePreview('Rising Lava', {
  blurb: 'Your button makes steps for your partner. Climb the tower before the lava does!',
  loop: 11, still: 6.2,
  draw(v, t) {
    pw5Themed(v, pw5LavaTheme, () => {
      const k = t / 11, { worldH, gy, ledges, S } = PW5_TOWER, ctx = v.ctx;
      const L = 0.28, st0 = 0.04, floors = [gy, ...ledges];
      // where each hero is: [x, y feet] along their flights, from the stage they're in
      const hop = (f, pts) => {   // f 0..1 over a list of points, hopping between them
        const n = pts.length - 1, i = Math.min(n - 1, Math.floor(f * n)), u = f * n - i;
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        return [v.lerp(x0, x1, u), v.lerp(y0, y1, u) + v.hop(u, 14)];
      };
      const flight = (side, y) => (side ? [[286, y - 25], [262, y - 50], [286, y - 75]] : [[34, y - 25], [58, y - 50], [34, y - 75]]);
      let bx = 290, by = gy, px = 60, py = gy, pDown = false, bDown = false;
      for (let s = 0; s < 3; s++) {
        const b = st0 + s * L, f = q => v.seg(k, b + q[0] * L, b + q[1] * L), y = floors[s], top = floors[s + 1];
        if (k < b) break;
        const bPts = [[s ? 240 : 290, y], ...flight(1, y), [240, top]], pPts = [[s ? 80 : 60, y], ...flight(0, y), [80, top]];
        if (s) { px = 80; py = y; bx = 240; by = y; }
        if (k < b + 0.1 * L) { px = v.lerp(s ? 80 : 60, 100, f([0, 0.08])); }
        else px = 100;
        pDown = k > b + 0.08 * L && k < b + 0.62 * L;
        if (k > b + 0.2 * L) [bx, by] = hop(f([0.2, 0.46]), [[240, y], ...bPts.slice(1)]);
        if (k > b + 0.46 * L && k < b + 0.5 * L) { bx = v.lerp(240, 220, f([0.46, 0.5])); by = top; }
        if (k >= b + 0.5 * L) { bx = 220; by = top; }
        bDown = k > b + 0.5 * L && k < b + L;
        if (k > b + 0.62 * L) [px, py] = hop(f([0.62, 0.95]), [[100, y], ...pPts.slice(1)]);
        if (k >= b + 0.95 * L) { px = 80; py = top; }
        if (s === 2 && k > b + 0.5 * L) { bx = v.lerp(220, 240, f([0.5, 0.56])); by = top; }
      }
      const end = st0 + 3 * L;
      if (k > end) { px = v.lerp(80, 148, v.seg(k, end, end + 0.04)); bx = v.lerp(240, 172, v.seg(k, end, end + 0.04)); py = by = ledges[2]; }
      // camera: the lower hero stays on screen (like the game)
      const low = Math.max(py, by), camY = v.clamp(low - 108, 0, worldH - v.H);
      // the lava: follows about a hundred px under the lower hero, sinks away at the end
      const lavaY = k > end + 0.02 ? v.lerp(low + 52, worldH + 20, v.seg(k, end + 0.02, end + 0.1)) : Math.min(worldH + 10, low + 52 + 8 * Math.sin(t * 1.7));
      v.sky(); v.sun(286, 30 + camY * 0.08, 13); v.hills(112 + (worldH - v.H - camY) * 0.25);
      ctx.save(); ctx.translate(0, -camY);
      v.block(0, gy, v.W, worldH - gy + 4);
      for (const y of ledges) v.block(70, y, 180, 12, y === ledges[2]);
      const doorOpen = v.seg(k, end + 0.03, end + 0.05) * (1 - v.seg(k, 0.95, 0.99));
      v.door(160, ledges[2], doorOpen);
      const gone = 1 - v.seg(k, 0.93, 0.98);
      for (let s = 0; s < 3; s++) {
        const b = st0 + s * L, y = floors[s];
        flight(1, y).forEach(([x, yy], i) => { const at = b + (0.09 + i * 0.03) * L; pw5Step(v, x - 12, yy, S, 1, k >= at ? gone : 0, v.seg(k, at, at + 0.03 * L)); });
        flight(0, y).forEach(([x, yy], i) => { const at = b + (0.52 + i * 0.03) * L; pw5Step(v, x - 12, yy, S, 0, k >= at ? gone : 0, v.seg(k, at, at + 0.03 * L)); });
        const live = k >= b && k < b + L;
        pw5LavaButton(v, 100, y, 0, live && pDown || k >= b + 0.08 * L);
        pw5LavaButton(v, 220, floors[s + 1], 1, live && bDown || k >= b + 0.5 * L);
        if (live) {
          pw5Zip(v, 100, y - 10, 286, y - 25, v.seg(k, b + 0.08 * L, b + 0.16 * L), v.c.bo, 30);
          pw5Zip(v, 220, floors[s + 1] - 10, 34, y - 25, v.seg(k, b + 0.5 * L, b + 0.58 * L), v.c.pip, 40);
        }
      }
      const fade = k < 0.03 ? v.seg(k, 0, 0.03) : 1 - v.seg(k, 0.95, 0.99), joy = k > end + 0.04 && k < 0.96;
      const jh = id => (joy ? v.hop(v.phase(t, 0.5, id * 0.25), 8) : 0), near = lavaY - low < 50;
      v.hero(1, bx, by + jh(1), { face: bx > 160 ? -1 : 1, alpha: fade, mood: joy ? 'joy' : near ? 'grit' : 'happy' });
      v.hero(0, px, py + jh(0), { face: px < 160 ? 1 : -1, alpha: fade, mood: joy ? 'joy' : near ? 'wow' : 'happy' });
      pw5Lava(Object.assign(Object.create(v), { H: camY + v.H }), lavaY, t);
      if (joy) v.star(160, ledges[2] - 52 - Math.sin(t * 5) * 3, 9);
      v.confetti(160, ledges[2] - 30, v.seg(k, end + 0.04, 0.97));
      ctx.restore();
      // the climb strip on the right edge: how high they are
      const f = 1 - (low - ledges[2]) / (gy - ledges[2]);
      ctx.fillStyle = 'rgba(40,30,50,0.35)'; v.rr(v.W - 9, 12, 5, v.H - 24, 2.5); ctx.fill();
      ctx.fillStyle = '#ffb347'; v.rr(v.W - 9, 12 + (v.H - 24) * (1 - v.clamp(f, 0, 1)), 5, (v.H - 24) * v.clamp(f, 0, 1), 2.5); ctx.fill();
      if (k > 0.1 && k < 0.2) v.label('STEPS!', 230, 60, 15, v.c.bo);
    });
  },
});
