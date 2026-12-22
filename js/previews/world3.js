/* Pip & Bo - Level previews for World 3 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* World 3 props, drawn like js/levels/golf.js (scaled to the preview). Every helper starts with pw3. */
// the partner curled up as the ball: white with their colour round the edge, Bo's ears or Pip's sprout on top
function pw3Ball(v, id, x, y, o = {}) {
  const ctx = v.ctx, r = 10, col = id ? v.c.bo : v.c.pip, dark = id ? v.c.boDark : v.c.pipDark;
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, y);
  if (id === 1) {
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 1.5;
    for (const ex of [-6, 6]) { v.circle(ex, -r + 1, 3.8); ctx.fill(); ctx.stroke(); }
  } else {
    v.line(0, -r, 1, -r - 4, '#3f8f5c', 1.6);
    ctx.fillStyle = '#5cc27f'; ctx.beginPath(); ctx.ellipse(4, -r - 5, 4.5, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  v.fillCircle(0, 0, r, o.fill || '#fbfaf5');
  ctx.save(); ctx.rotate(o.spin || 0); if (o.suit) LK_SUITS[o.suit].body(ctx, r); ctx.fillStyle = o.dots || 'rgba(28,26,54,0.13)';
  if (!o.suit) for (let i = 0; i < 6; i++) { const a = i * 1.05; v.circle(Math.cos(a) * 6, Math.sin(a) * 6, 1.4); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = 2.8; v.circle(0, 0, r); ctx.stroke();
  const lx = o.lx == null ? 1.2 : o.lx, ly = o.ly || 0;
  for (const ex of [-3.4, 3.4]) {
    if (o.dizzy) { v.line(ex - 1.8, -3.3, ex + 1.8, 0.3, v.c.ink, 1.4); v.line(ex + 1.8, -3.3, ex - 1.8, 0.3, v.c.ink, 1.4); continue; }
    v.fillCircle(ex + lx, -1.5 + ly, 1.9, v.c.ink);
    v.fillCircle(ex + lx + 0.6, -2.1 + ly, 0.6, '#fff');
  }
  ctx.restore();
}
// the club from the golfer's hands to just behind the ball at (bx, by); off = radians swung back (+) or through (-)
function pw3Club(v, x, gy, face, bx, by, off) {
  const ctx = v.ctx, hx = x + face * 4, hy = gy - 15, headX = bx - face * 12, headY = by + 7;
  const len = Math.hypot(headX - hx, headY - hy), ang = Math.atan2(headY - hy, headX - hx) + face * off;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
  v.line(0, 0, len, 0, '#8d8aa6', 3);
  ctx.fillStyle = '#d9dbe8'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.5;
  v.rr(len - 3, -2, 8, 9, 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// the club's swing: charge from c0 to c1 (power 0..pow), whack, follow through, then back to rest
function pw3Swing(v, t, c0, c1, pow = 1) {
  if (t < c0) return { off: 0, p: 0 };
  if (t < c1) { const p = v.seg(t, c0, c1) * pow; return { off: 0.5 * v.seg(t, c0, c0 + 0.12) + p * 2.1, p }; }
  const back = 0.5 + pow * 2.1;
  if (t < c1 + 0.12) return { off: v.lerp(back, -2.3, v.ease.in(v.seg(t, c1, c1 + 0.12))), p: 0 };
  return { off: v.lerp(-2.3, 0, v.ease.inOut(v.seg(t, c1 + 1.1, c1 + 1.6))), p: 0 };
}

/* The golf courses themselves (js/levels/world3/links.js): a preview shows the real course through a small window. */
const PW3 = {};
function pw3Pic(v, sp, x, y, s = 1, rot = 0) { // a picture from the game's own painters: (x, y) is its anchor
  const k = _spriteScale * (sp.k || 1), c = v.ctx;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(sp, -sp.px / k, -sp.py / k, sp.width / k, sp.height / k); c.restore();
}
function pw3Course(name) { // the course with its props set along it
  if (!PW3[name]) { const C = lkBuild(LINKS[name]); if (C.setup) C.setup({ C, w: lkNewWorld(C), preview: true }); PW3[name] = C; }
  return PW3[name];
}
// a stretch of a course, land and props: world box (x0, y0, w, h) seen by a camera whose top left is (cx, cy) at zoom z
function pw3Land(v, name, x0, y0, w, h, cx, cy, z) {
  const C = pw3Course(name), sp = artSprite('pw3' + name + x0 + '_' + y0, w * z, h * z, 0, 0, c => {
    c.scale(z, z); c.translate(-x0, -y0);
    for (const p of C.props) {
      const A = LK_ART[p.key], s = p.s || 1; if (!A.paint || p.x < x0 - 300 || p.x > x0 + w + 300) continue;
      c.save(); c.translate(p.x, p.y); c.scale(p.flip ? -s : s, s); A.paint(c, p.n || 0); c.restore();
    }
    for (let X = x0; X < x0 + w; X += LK_CH) {
      c.save(); c.beginPath(); c.rect(X, y0, LK_CH + 0.6, h); c.clip();
      for (const L of C.lands) if (L.x1 > X - 40 && L.x0 < X + LK_CH + 40) lkPaintLand(c, C, L, X, y0, Math.max(LK_CH, h));
      c.restore();
    }
  }, 2);
  pw3Pic(v, sp, (x0 - cx) * z, (y0 - cy) * z);
}
// the bay behind: the level's own sky (k: 0 morning, 2 sunset), its sun and the sea down from y
function pw3Bay(v, k, y, t, sx, sy) {
  const c = v.ctx, dusk = k === 2;
  pw3Pic(v, artSprite('pw3sky' + k, 320, 180, 0, 0, q => Brush.sky(q, 320, 180, TEE_SKY[k], { seed: 4 + k, streaks: 2 }), 2), 0, 0);
  c.fillStyle = dusk ? 'rgba(255,200,120,0.4)' : 'rgba(255,246,206,0.5)'; v.circle(sx, sy, 20); c.fill(); v.fillCircle(sx, sy, 10, dusk ? '#fff0c2' : '#fffbe6');
  for (let i = 0; i < 4; i++) pw3Pic(v, artSprite('pw3cl' + (i & 1) + k, 110, 50, 55, 35, q => Brush.cloud(q, 0, 0, 76 + (i & 1) * 10, dusk ? { lite: '#ffe9cf', mid: '#f3b9a4', dark: '#b98aae' } : { lite: '#ffffff', mid: '#e6f0fb', dark: '#a9c3e4' }, 3 + (i & 1) * 5), 2), (i * 103 + t * 4) % 420 - 50, 26 + (i * 17 % 34), 0.6 + (i % 3) * 0.16);
  const g = c.createLinearGradient(0, y, 0, 180); g.addColorStop(0, dusk ? '#ffc4a6' : '#9fd3ea'); g.addColorStop(0.3, dusk ? '#a08cb8' : '#5fb0d6'); g.addColorStop(1, dusk ? '#4a5cb0' : '#2a86b8');
  c.fillStyle = g; c.fillRect(0, y, 320, 180 - y);
  for (let i = 0; i < 40; i++) { const u = v.rand(i + 3), Y = y + 3 + (170 - y) * u * u; c.fillStyle = i % 3 ? 'rgba(255,255,255,0.35)' : 'rgba(20,70,120,0.22)'; c.fillRect((v.rand(i) * 340 + t * (2 + 9 * u)) % 340 - 14, Y, 5 + 13 * u, 0.7 + u * 0.8); }
  for (let i = 0; i < 16; i++) if (Math.sin(t * 5 + i * 2.1) > -0.3) { const u = i / 16; c.fillStyle = 'rgba(255,248,214,0.7)'; c.fillRect(sx - 6 - 12 * u + v.rand(i) * 20 * u, y + 2 + 60 * u * u, 8 + 14 * u, 1.1); }
}
// the flag of a course, its pole in the cup at (x, y); done: green with a tick
function pw3Flag(v, x, y, t, done, n) {
  const c = v.ctx; v.line(x, y, x, y - 44, '#e9ecf2', 2.4); v.fillCircle(x, y - 45, 2, v.c.gold);
  c.fillStyle = done ? '#3fbf6a' : '#f0483a'; c.beginPath(); c.moveTo(x + 1, y - 43); for (let i = 1; i <= 6; i++) c.lineTo(x + 1 + i * 4, y - 43 + i * 0.9 + Math.sin(t * 7 - i) * 1.1); for (let i = 6; i >= 0; i--) c.lineTo(x + 1 + i * 4, y - 28 - i * 0.6 + Math.sin(t * 7 - i) * 1.1); c.fill();
  v.text(done ? '✓' : n, x + 11, y - 35, 9, '#fff');
}
// the power ring round the ball
function pw3Ring(v, x, y, k) {
  const c = v.ctx, a = Math.PI * 0.62; c.lineCap = 'round';
  c.strokeStyle = 'rgba(16,20,34,0.6)'; c.lineWidth = 5.4; c.beginPath(); c.arc(x, y, 17, a, a + 5.5); c.stroke();
  c.strokeStyle = k > 0.8 ? '#ff6b4a' : v.c.gold; c.lineWidth = 3.2; c.beginPath(); c.arc(x, y, 17, a, a + 5.5 * Math.max(0.02, k)); c.stroke();
}
function pw3Veil(v, a, col = '#1c1e26') { if (a <= 0) return; v.ctx.save(); v.ctx.globalAlpha = Math.min(1, a); v.ctx.fillStyle = col; v.ctx.fillRect(0, 0, v.W, v.H); v.ctx.restore(); }

// 3-1: Pip whacks Bo along the stars to the first green; then, at sunset, Bo floats into the golden cup on the lighthouse
definePreview('Tee for Two', {
  blurb: 'Pip swings the club and Bo IS the ball. Six flags along the bay!',
  loop: 7.6, still: 1.45,
  draw(v, t) {
    const c = v.ctx, two = t >= 3.7, name = 'Tee for Two';
    if (!two) {
      const z = 0.52, hit = 0.75, k = v.seg(t, hit, 2.3), roll = v.seg(t, 2.3, 2.75), arc = 4 * k * (1 - k);
      const bx = roll > 0 ? v.lerp(1190, 1330, v.ease.out(roll)) : v.lerp(262, 1190, k), by = (roll > 0 ? 1088 : v.lerp(1048, 1088, k)) - arc * 215;
      const cam = v.lerp(110, 890, v.ease.inOut(v.seg(t, 0.85, 2.35))), cy = 800 - arc * 36, X = x => (x - cam) * z, Y = y => (y - cy) * z;
      pw3Bay(v, 0, 84 + arc * 6, t, 250 - cam * 0.02, 36);
      pw3Land(v, name, 0, 700, 1600, 560, cam, cy, z);
      const S = pw3Course(name).starsAt;
      for (let i = 0; i < 9; i++) { const s = S[i + 0 < S.length ? S.findIndex(q => q.x === 420) + i : 0]; if (!s) break; const at = hit + (s.x - 262) / 928 * 1.55; if (t < at) v.star(X(s.x), Y(s.y), 6.4, v.c.gold, Math.sin(t * 3 + i) * 0.14); else v.sparkle(X(s.x), Y(s.y), v.seg(t, at, at + 0.35), '#fff4c0', 9); }
      const done = t > 2.8, sw = pw3Swing(v, t, 0.1, hit, 1);
      if (X(262) > -60) { c.save(); c.translate(X(228), Y(1056)); v.hero(0, 0, 0, { s: 0.95, face: 1, mood: t < hit ? 'grit' : 'wow' }); c.restore(); if (t < hit + 0.7) pw3Club(v, X(228), Y(1056), 1, X(268), Y(1050), sw.off); }
      pw3Flag(v, X(1332), Y(1098), t, done, '1');
      if (!done) {
        if (k > 0 && k < 1) for (let i = 1; i < 9; i++) { const q = Math.max(0, k - i * 0.022), a = 4 * q * (1 - q); c.fillStyle = 'rgba(255,226,120,' + (0.6 - i * 0.06) + ')'; v.circle(X(v.lerp(262, 1190, q)), Y(v.lerp(1048, 1088, q) - a * 215), 5.5 - i * 0.5); c.fill(); }
        c.save(); c.translate(X(bx), Y(by)); c.scale(0.86, 0.86); pw3Ball(v, 1, 0, 0, { spin: k * 9 + roll * 5, lx: 1.4, ly: k > 0 && k < 0.5 ? -1 : 0.6 }); c.restore();
        if (t < hit && t > 0.1) pw3Ring(v, X(262), Y(1048), sw.p);
      } else {
        const j = v.seg(t, 2.85, 3.2); c.save(); c.translate(X(1290) , Y(1100) + v.hop(j, 26) + (j >= 1 ? v.hop(v.phase(t, 0.42), 6) : 0)); v.hero(1, 0, 0, { s: 0.95, face: -1, mood: 'joy' }); c.restore(); v.confetti(X(1332), Y(1085), v.seg(t, 2.8, 3.8), 22);
      }
    } else {
      const u = t - 3.7, z = 0.44, top = v.seg(u, 0, 1.25), run = v.seg(u, 1.35, 2.35), out = v.seg(u, 2.35, 2.95), done = u > 2.98, LX = 10250, x0 = v.lerp(LX - 250, LX - 130, v.ease.inOut(v.seg(u, 1.1, 2.4))), y0 = v.lerp(372, 850, v.ease.inOut(v.seg(u, 1.2, 2.3)));
      const X = x => (x - x0) * z, Y = y => (y - y0) * z;
      pw3Bay(v, 2, 96 - (y0 - 372) * 0.06, u, 60, 62);
      { const a = u * 1.3 + 0.4, e = Math.cos(a); c.save(); c.globalCompositeOperation = 'screen'; for (const s of [1, -1]) { const L = 250 * e * s, g = c.createLinearGradient(X(LX), 0, X(LX) + (L || 1), 0); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X(LX), Y(596)); c.lineTo(X(LX) + L, Y(596) - 8 - 16 * Math.abs(e)); c.lineTo(X(LX) + L, Y(596) + 8 + 16 * Math.abs(e)); c.fill(); } c.restore(); }
      pw3Pic(v, teeLHArt(), X(LX), Y(1160), z);
      c.save(); c.translate(X(LX), Y(1160)); c.scale(z, z); c.fillStyle = '#3d3a4c'; v.rr(-34, -590, 68, 60, 5); c.fill(); c.fillStyle = '#fff2b8'; v.rr(-30, -586, 60, 54, 3); c.fill(); c.fillStyle = '#3d3a4c'; for (const q of [-11, 9]) c.fillRect(q, -588, 3, 56);
      for (let i = 0; i < 6; i++) { const yy = -478 + i * 78, q = i & 1 ? 12 : -14, near = run > 0 && run < 1 && Math.abs(run * 6 - i - 0.5) < 0.6; c.fillStyle = '#6b2c33'; v.rr(q - 11, yy - 15, 22, 31, 10); c.fill(); c.fillStyle = near ? '#fffbe0' : '#ffd98a'; v.rr(q - 8, yy - 12, 16, 25, 8); c.fill(); if (near) { c.fillStyle = 'rgba(255,246,190,0.4)'; v.circle(q, yy, 30); c.fill(); v.fillCircle(q, yy + 2, 8, v.c.bo); } } c.restore();
      pw3Land(v, name, 10020, 1000, 960, 480, x0, y0, z);
      pw3Flag(v, X(10542), Y(1154), t, done, '6');
      if (top < 1) { // drifting in under the parasol
        const bx = v.lerp(LX - 260, LX, v.ease.out(top)), by = v.lerp(440, 560, top * top); c.save(); c.translate(X(bx), Y(by)); c.save(); c.rotate(0.2 * (1 - top)); v.line(0, -6, 0, -24, '#7a5638', 1.6); c.fillStyle = '#4f8df0'; c.beginPath(); c.moveTo(-20, -20); c.quadraticCurveTo(-16, -36, 0, -36); c.quadraticCurveTo(16, -36, 20, -20); c.quadraticCurveTo(13, -24, 7, -20); c.quadraticCurveTo(0, -24, -7, -20); c.quadraticCurveTo(-13, -24, -20, -20); c.fill(); c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(0, -36); c.lineTo(7, -20); c.quadraticCurveTo(0, -24, -7, -20); c.fill(); c.restore(); c.scale(0.8, 0.8); pw3Ball(v, 1, 0, 0, { spin: top * 3, ly: 1 }); c.restore();
      }
      pw3Pic(v, teeCupArt(), X(LX), Y(560), z); v.sparkle(X(LX), Y(520), v.seg(u, 1.2, 1.7), '#fff4c0', 16);
      if (out > 0 && !done) { c.save(); c.translate(X(v.lerp(10310, 10540, out)), Y(1143)); c.scale(0.8, 0.8); pw3Ball(v, 1, 0, 0, { spin: out * 9, lx: 1.4 }); c.restore(); }
      if (done) { for (const [id, x] of [[0, 10590], [1, 10490]]) v.hero(id, X(x), Y(1156) + v.hop(v.phase(t, 0.44, id * 0.2), 10), { s: 0.95, face: id ? 1 : -1, mood: 'joy' }); v.confetti(X(10540), Y(1130), v.seg(u, 2.98, 3.9), 26); }
      else if (u > 1.6) v.hero(0, X(10590), Y(1156), { s: 0.95, face: -1, mood: 'wow' });
    }
    pw3Veil(v, 1 - v.seg(t, 0, 0.18) + (two ? 1 - v.seg(t, 3.7, 3.88) : v.seg(t, 3.54, 3.7)) + v.seg(t, 7.42, 7.6));
  },
});

// the fair behind: the level's own sky (0 noon, 2 dusk), its big wheel, tents, stalls and guests; hy: where the sky ends
function pw3Fair(v, k, hy, gy, cam, t, joy) {
  const c = v.ctx, dusk = k === 2, at = (x, p) => 160 + (x - cam) * p, wrap = (x, w) => ((x % w) + w) % w;
  pw3Pic(v, artSprite('pw3bh' + k, 320, 180, 0, 0, q => Brush.sky(q, 320, 180, BH_SKY[k], { seed: 6 + k, streaks: 3 }), 2), 0, 0);
  const cp = dusk ? { lite: '#f7b49a', mid: '#a56c94', dark: '#5a477e' } : { lite: '#ffffff', mid: '#e4eef8', dark: '#a3bcdc' };
  for (let i = 0; i < 4; i++) pw3Pic(v, artSprite('pw3bc' + (i & 1) + k, 130, 60, 65, 42, q => Brush.cloud(q, 0, 0, 92 + (i & 1) * 12, cp, 5 + (i & 1) * 4), 2), wrap(i * 113 + t * 4 - cam * 0.03, 440) - 60, 24 + (i * 23 % 40), 0.5 + (i % 3) * 0.16);
  const f = Brush.ridge(9, 1500, -8, 11, 6), o = cam * 0.05; c.fillStyle = dusk ? '#5c5480' : '#8fb7ae'; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 322; x += 6) c.lineTo(x, hy + f(wrap(x + o, 1500))); c.lineTo(322, 180); c.fill();
  const g = c.createLinearGradient(0, hy, 0, gy); g.addColorStop(0, dusk ? '#8a7a78' : '#9cc98a'); g.addColorStop(1, dusk ? '#5d6a56' : '#5fae48'); c.fillStyle = g; c.fillRect(0, hy, 320, 180 - hy); c.fillStyle = dusk ? '#a88480' : '#e8d09c'; c.fillRect(0, v.lerp(hy, gy, 0.5), 320, (gy - hy) * 0.22);
  { const x = wrap(230 - cam * 0.09, 460) - 70, y = hy + 6; pw3Pic(v, bhLegArt(), x, y, 0.62); pw3Pic(v, bhWheelArt(), x, y - 76, 0.62, t * 0.3); for (let i = 0; i < 12; i++) { const a = t * 0.3 + i * 0.5236; pw3Pic(v, bhCabArt(i % 6), x + Math.cos(a) * 64, y - 76 + Math.sin(a) * 64, 0.62); } if (dusk) for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; v.fillCircle(x + Math.cos(a) * 64, y - 76 + Math.sin(a) * 64, 1.3, Math.sin(t * 6 - i * 0.6) > 0 ? '#ffe28a' : '#c98a6a'); } }
  for (let i = -1; i < 4; i++) { const n = wrap(i + Math.floor(cam * 0.12 / 170), 3), x = i * 170 - wrap(cam * 0.12, 170) + 60; pw3Pic(v, artSprite('pw3bt' + n, 420, 330, 210, 320, q => Brush.tent(q, 0, 0, 300, [{ a: '#e8483a', b: '#fff3dc' }, { a: '#38a3d6', b: '#fff3dc' }, { a: '#4fbf6a', b: '#fff0c0' }][n]), 1), x, hy + 12, 0.2); }
  for (let i = -1; i < 4; i++) { const n = wrap(i + Math.floor(cam * 0.2 / 128), 4), x = i * 128 - wrap(cam * 0.2, 128) + 40, y = v.lerp(hy, gy, 0.44), A = LK_ART.bhStall, B = A.b; pw3Pic(v, artSprite('lkbhStall_' + n, B[0] + B[2], B[1] + B[3], B[0], B[1], q => A.paint(q, n), 1.3), x, y, 0.34); if (dusk) { c.fillStyle = 'rgba(255,214,130,0.6)'; c.fillRect(x - 22.8, y - 37, 45.6, 16.6); } }
  for (let i = 0; i < 13; i++) { const h = v.rand(i + 7), x = wrap(i * 47 + h * 30 + t * (i & 1 ? 9 : -11) * (0.6 + h) - cam * 0.26, 380) - 30, y = v.lerp(hy, gy, 0.58 + 0.1 * (i % 3) / 2) - Math.abs(Math.sin(t * (joy ? 11 : 6) + i)) * (joy ? 7 : 1.4); pw3Pic(v, bhFolk(i, joy), x, y, 0.33); }
}
// guests on the course itself
function pw3Guests(v, x, y, n, seed, t, joy) { for (let i = 0; i < n; i++) pw3Pic(v, bhFolk(seed + i * 3, joy), x + i * 13, y - Math.abs(Math.sin(t * (joy ? 9 + i : 2.4) + i * 1.7)) * (joy ? 9 : 1), 0.62); }
function pw3Beach(v, x, y, o, back = []) { // Pip in the beach-ball suit, with a streak
  const c = v.ctx; back.forEach(([X, Y], i) => { c.fillStyle = 'rgba(255,255,255,' + 0.34 * (1 - i / back.length) + ')'; v.circle(X, Y, 8 * (1 - i / back.length)); c.fill(); });
  c.save(); c.translate(x, y); c.scale(0.86, 0.86); pw3Ball(v, 0, 0, 0, Object.assign({ suit: 'beach' }, o)); c.restore();
}
// 3-2: Bo tees off, Pip dives onto a cushion just as Bo pumps it, and sails over the wall to the green; then, at dusk, from
// cannon to cannon and into the top cup under the fireworks
definePreview('Bounce House', {
  blurb: 'Pip is the ball. Dive onto the cushions while Bo pumps them up!',
  loop: 8, still: 1.98,
  draw(v, t) {
    const c = v.ctx, two = t >= 4, name = 'Bounce House';
    if (!two) {
      const z = 0.46, hit = 0.65, top = 1.3, dn = 1.72, up = 2.35, land = 2.95, q = BH_PADS[2], py = 1196;
      const P = u => {
        if (u < hit) return [265, 1236]; if (u < top) { const k = v.seg(u, hit, top); return [v.lerp(265, 800, k), v.lerp(1236, 1010, v.ease.out(k))]; }
        if (u < dn) { const k = v.seg(u, top, dn); return [v.lerp(800, 862, k), v.lerp(1010, py, k * k)]; }
        if (u < up) { const k = v.seg(u, dn, up); return [v.lerp(862, 1090, k), v.lerp(py, 800, v.ease.out(k))]; }
        if (u < land) { const k = v.seg(u, up, land); return [v.lerp(1090, 1390, k), v.lerp(800, 1236, k * k)]; }
        const k = v.seg(u, land, 3.4); return [v.lerp(1390, 1540, v.ease.out(k)), 1236 - v.hop(v.seg(u, land, 3.12), 24)];
      };
      const [bx, by] = P(t), done = t > 3.38, e = v.ease.inOut, cam = v.lerp(130, 1010, e(v.seg(t, 0.7, 3))), cy = 912 - 170 * e(v.seg(t, 1.75, 2.35)) + 170 * e(v.seg(t, 2.4, 2.95)), X = x => (x - cam) * z, Y = y => (y - cy) * z;
      pw3Fair(v, 0, Y(1030), Y(1245), cam, t, done);
      pw3Land(v, name, 0, 860, 1800, 480, cam, cy, z);
      const full = v.seg(t, dn - 0.06, dn + 0.05) * (1 - v.seg(t, dn + 0.3, dn + 0.7)), wob = t > dn ? 0.3 * Math.exp(-(t - dn) * 5) * Math.cos((t - dn) * 26) : 0;
      pw3Guests(v, X(640), Y(1250), 3, 1, t, t > dn && t < dn + 1); pw3Guests(v, X(1600), Y(1250), 4, 4, t, done);
      for (const p of BH_PADS.slice(0, 4)) { c.save(); c.translate(X(p.x), Y(p.y)); c.scale(z, z); c.translate(-p.x, -p.y); bhPadArt(c, p, full, p === q ? wob : 0); c.restore(); }
      const sw = pw3Swing(v, t, 0.08, hit, 0.9); if (X(265) > -70) { v.hero(1, X(226), Y(1250), { s: 0.95, face: 1, mood: t < hit ? 'grit' : 'wow' }); if (t < hit + 0.7) pw3Club(v, X(226), Y(1250), 1, X(268), Y(1240), sw.off); }
      for (let i = 0; i < 7; i++) { const u = v.lerp(dn + 0.12, land - 0.12, i / 6), s = P(u); if (t < u) v.star(X(s[0]), Y(s[1]), 5.6, v.c.gold, Math.sin(t * 3 + i) * 0.14); else v.sparkle(X(s[0]), Y(s[1]), v.seg(t, u, u + 0.3), '#fff4c0', 12); }
      pw3Flag(v, X(1544), Y(1250), t, done, '1');
      if (t > top && t < dn) { c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6; for (const d of [-7, 0, 7]) { c.beginPath(); c.moveTo(X(bx) + d, Y(by) - 14); c.lineTo(X(bx) + d, Y(by) - 30 - 14 * v.seg(t, top, dn)); c.stroke(); } }
      if (!done) { if (t < hit && t > 0.1) pw3Ring(v, X(265), Y(1236), sw.p); const back = []; if (t > hit + 0.08) for (let i = 1; i < 8; i++) { const w = P(Math.max(hit, t - i * 0.026)); back.push([X(w[0]), Y(w[1])]); } pw3Beach(v, X(bx), Y(by), { spin: t < hit ? 0 : t * 7, lx: 1.4, ly: t > top && t < dn ? 1.6 : t > dn && t < up ? -1.4 : 0 }, back); }
      else { const j = v.seg(t, 3.4, 3.7); v.hero(0, X(1500), Y(1250) + v.hop(j, 24) + (j >= 1 ? v.hop(v.phase(t, 0.42), 6) : 0), { s: 0.95, face: 1, mood: 'joy' }); v.confetti(X(1544), Y(1230), v.seg(t, 3.38, 4), 20); }
      if (t > dn && t < dn + 0.6) v.text('BOING!', X(870), Y(1130) - 16 * v.seg(t, dn, dn + 0.6), 15, '#fff');
    } else {
      const u = t - 4, z = 0.34, Q = BH_GUNS, F = [0.62, 1.42, 2.2], A = [-0.82, -0.62, -0.5], L = 0.42, end = [8680, 860], mz = i => [Q[i].x + Math.cos(A[i]) * 46, Q[i].y + Math.sin(A[i]) * 46];
      const ang = i => { const f = F[i], g = i ? F[i - 1] + L : -0.4; return u < f ? A[i] + 0.75 * Math.sin((u - f) * 4.2) * (u > g ? 1 : 0.8) : A[i]; }, P = w => {
        for (let i = 0; i < 3; i++) { if (w < F[i]) { const a = w === u ? ang(i) : A[i]; return [Q[i].x + Math.cos(a) * 46, Q[i].y + Math.sin(a) * 46, i]; } const T = i < 2 ? L : 0.7; if (w < F[i] + T) { const k = v.seg(w, F[i], F[i] + T), a = mz(i), b = i < 2 ? [Q[i + 1].x, Q[i + 1].y] : end; return [v.lerp(a[0], b[0], k), v.lerp(a[1], b[1], k) - 4 * k * (1 - k) * (i < 2 ? 70 : 90), -1]; } } return [end[0], end[1], -1]; };
      const [bx, by, on] = P(u), done = u > 2.9, e = v.ease.inOut, cam = v.lerp(6760, 7960, e(v.seg(u, 0.3, 2.8))), cy = v.lerp(790, 500, e(v.seg(u, 0.5, 2.1))) + 90 * e(v.seg(u, 2.3, 2.9)), X = x => (x - cam) * z, Y = y => (y - cy) * z;
      pw3Fair(v, 2, Math.min(118, Y(1090)), Math.min(178, Y(1255)), cam, t, done);
      if (done) [[78, 40, '#ffd25a', 0], [170, 26, '#ff8a6a', 0.18], [262, 48, '#9fe6b0', 0.36]].forEach(([x, y, col, d], k) => { const w = u - 2.92 - d; if (w < 0) return; const r = 52 * (1 - Math.exp(-3.4 * w)); c.lineCap = 'round'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + k, R = r * (i % 3 ? 1 : 0.6), R0 = R - 11 * Math.exp(-w * 1.4), g = 12 * w * w; c.strokeStyle = i % 3 ? col : '#fff6d8'; c.globalAlpha = Math.max(0, 1 - w * 0.75); c.beginPath(); c.moveTo(x + Math.cos(a) * R0, y + Math.sin(a) * R0 + g); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R + g); c.stroke(); } c.globalAlpha = 1; });
      pw3Land(v, name, 6700, 660, 2300, 700, cam, cy, z);
      pw3Guests(v, X(8480), Y(874), 3, 2, t, done); pw3Flag(v, X(8690), Y(874), t, done, '4');
      const inGun = on >= 0; if (inGun) pw3Beach(v, X(bx), Y(by), { spin: 0, lx: 1.6, ly: -0.8 });
      Q.forEach((q, i) => { const a = ang(i), kick = u > F[i] ? 12 * Math.exp(-(u - F[i]) * 8) : 0; pw3Pic(v, bhPole(q), X(q.x), Y(q.foot), z); if (on === i) pw3Beach(v, X(bx), Y(by), { spin: 0, lx: 1.6, ly: -0.8 }); pw3Pic(v, bhGunArt(q), X(q.x - Math.cos(a) * kick), Y(q.y - Math.sin(a) * kick), z * 1.15, a); pw3Pic(v, bhHubArt(), X(q.x), Y(q.y + 6), z); v.puff(X(mz(i)[0]), Y(mz(i)[1]), v.seg(u, F[i], F[i] + 0.4), 16, '#fff0dc'); });
      if (!inGun && !done) { const back = []; for (let i = 1; i < 9; i++) { const w = P(u - i * 0.02); if (w[2] < 0) back.push([X(w[0]), Y(w[1])]); } pw3Beach(v, X(bx), Y(by), { spin: u * 9, lx: 1.6, ly: -0.4 }, back); }
      if (done) v.hero(0, X(8610), Y(874) + v.hop(v.phase(t, 0.42), 9), { s: 0.95, face: 1, mood: 'joy' });
      for (let i = 0; i < 3; i++) if (u > F[i] && u < F[i] + 0.45) v.text('POP!', X(mz(i)[0]) + 6, Y(mz(i)[1]) - 20 - 14 * v.seg(u, F[i], F[i] + 0.45), 13, '#fff');
    }
    pw3Veil(v, 1 - v.seg(t, 0, 0.18) + (two ? 1 - v.seg(t, 4, 4.18) : v.seg(t, 3.84, 4)) + v.seg(t, 7.82, 8));
  },
});

// the polder behind: sky, clouds, the far town and tulip fields that run to it. storm: lead clouds, rain and a lake
function pw3Polder(v, storm, hy, cam, t) {
  const c = v.ctx, k = storm ? 'storm' : 'day';
  pw3Pic(v, artSprite('pw3wm' + k, 320, 180, 0, 0, q => Brush.sky(q, 320, 180, WM_SKY[k], { seed: 5, streaks: storm ? 0 : 2 }), 2), 0, 0);
  if (!storm) { c.fillStyle = 'rgba(255,248,214,0.5)'; v.circle(262, 34, 19); c.fill(); v.fillCircle(262, 34, 10, '#fffbe6'); }
  const cp = storm ? { lite: '#8790a8', mid: '#5d6786', dark: '#39415f' } : { lite: '#ffffff', mid: '#e2ecf7', dark: '#9db6d6' };
  for (let i = 0; i < (storm ? 9 : 5); i++) pw3Pic(v, artSprite('pw3wc' + (i & 1) + k, 130, 60, 65, 42, q => Brush.cloud(q, 0, 0, 92 + (i & 1) * 12, cp, 3 + (i & 1) * 5), 2), (((i * 97 + t * (storm ? 26 : 5) - cam * 0.03) % 440) + 440) % 440 - 60, (storm ? 6 : 26) + (i * 17 % 32), 0.6 + (i % 3) * (storm ? 0.3 : 0.18));
  { const w = 1500 * 0.36; let x = -((cam * 0.03) % w); while (x > 0) x -= w; for (; x < 320; x += w) pw3Pic(v, wmHorArt(), x, hy, 0.36); }
  if (storm) {
    const g = c.createLinearGradient(0, hy, 0, 180); g.addColorStop(0, '#a9aca8'); g.addColorStop(0.3, '#5e6d86'); g.addColorStop(1, '#2d3c5c'); c.fillStyle = g; c.fillRect(0, hy, 320, 180 - hy);
    for (let i = 0; i < 44; i++) { const u = v.rand(i + 3), y = hy + 2 + (180 - hy) * u * u; c.fillStyle = i % 3 ? 'rgba(255,255,255,0.32)' : 'rgba(20,34,64,0.3)'; c.fillRect((((v.rand(i) * 350 + t * (8 + 40 * u) - cam * 0.5 * u) % 350) + 350) % 350 - 16, y + Math.sin(t * 3 + i) * 1.6 * u, 6 + 16 * u, 0.7 + u); }
    return;
  }
  const at = (x, p) => 160 + (x - cam) * p, D = 88, H1 = 180 - hy; c.fillStyle = '#6fb04a'; c.fillRect(0, hy, 320, H1);
  const kind = i => i % 4 === 3 ? 0 : 1 + (((i * 7) % 5) + 5) % 5;
  for (let i = Math.floor((cam - 1800) / D); i < (cam + 1800) / D; i++) { const k = kind(((i % 60) + 60) % 60); c.fillStyle = k ? Brush.dark(WM_COLS[k], 0.14) : '#7cba50'; c.beginPath(); c.moveTo(at(i * D, 0.03), hy); c.lineTo(at((i + 1) * D, 0.03), hy); c.lineTo(at((i + 1) * D, 1), 180); c.lineTo(at(i * D, 1), 180); c.fill(); }
  for (const p of [0.12, 0.17, 0.23, 0.31, 0.41, 0.53, 0.67, 0.83, 1]) for (let i = Math.floor((cam - 170 / p) / D); i < (cam + 170 / p) / D; i++) { const k = kind(((i % 60) + 60) % 60); if (k) pw3Pic(v, wmRowArt(k), at(i * D, p), hy + H1 * p, p * D / 164); }
  const g = c.createLinearGradient(0, hy - 10, 0, hy + 24); g.addColorStop(0, 'rgba(238,242,228,0)'); g.addColorStop(0.35, 'rgba(238,242,228,0.6)'); g.addColorStop(1, 'rgba(238,242,228,0)'); c.fillStyle = g; c.fillRect(0, hy - 10, 320, 34);
}
// a mill of the course, its foot at y0, drawn at zoom z; hot: the arm that carries someone
function pw3Wheel(v, q, a, X, Y, z, hot) {
  const c = v.ctx; pw3Pic(v, wmTower(q.kind, q.foot - q.y), X(q.x), Y(q.foot), z);
  c.save(); c.translate(X(q.x), Y(q.y)); c.scale(z, z);
  for (let k = 0; k < 4; k++) { pw3Pic(v, wmArmArt(q.kind, q.R), 0, 0, 1, a + k * Math.PI / 2); if (k === hot) { c.save(); c.rotate(a + k * Math.PI / 2); c.strokeStyle = 'rgba(255,246,200,0.9)'; c.lineWidth = 4; v.rr(q.R * 0.3, -11, q.R * 0.7 + 6, wmWd(q.R) + 20, 8); c.stroke(); c.restore(); } }
  v.fillCircle(0, 0, q.R * 0.05 + 7, '#3a2a30'); v.fillCircle(0, 0, q.R * 0.03 + 4, v.c.gold); c.restore();
}
// Bo as a cheese, with a tail of light behind (back: earlier places, newest first)
function pw3Cheese(v, x, y, o, back = []) {
  const c = v.ctx; back.forEach((q, i) => { c.fillStyle = 'rgba(255,240,170,' + (0.5 - i * 0.06) + ')'; v.circle(q[0], q[1], 6 - i * 0.6); c.fill(); });
  c.save(); c.translate(x, y); c.scale(0.92, 0.92); pw3Ball(v, 1, 0, 0, Object.assign({ fill: '#ffd34e', dots: 'rgba(176,110,20,0.7)' }, o)); c.restore();
}

// 3-3: Pip hits Bo, a cheese, up to a windmill; Bo grabs a sail and is flung to the flag. Then mill to mill through a storm
definePreview('Windmill Way', {
  blurb: 'Bo is a cheese! Grab the windmill sails and let go at the right moment.',
  loop: 7.8, still: 2.02,
  draw(v, t) {
    const c = v.ctx, two = t >= 4.1, name = 'Windmill Way', TAU = Math.PI * 2, M = WM_WHEELS;
    if (!two) {
      const z = 0.52, hit = 0.7, grab = 1.45, go = 2.25, land = 3.0, q = M[0], a0 = -2.95, a1 = -1.95 + 0, r = 138;
      const armA = u => a0 + (u - grab) * (a1 + TAU - a0 - TAU) / (go - grab), P = u => {
        if (u < hit) return [265, 1164]; const s = [q.x + Math.cos(a0) * r, q.y + Math.sin(a0) * r], e = [q.x + Math.cos(a1) * r, q.y + Math.sin(a1) * r];
        if (u < grab) { const k = v.seg(u, hit, grab); return [v.lerp(265, s[0], k), v.lerp(1164, s[1], k) - 4 * k * (1 - k) * 66]; }
        if (u < go) { const a = armA(u); return [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r]; }
        if (u < land) { const k = v.seg(u, go, land); return [v.lerp(e[0], 1270, k), v.lerp(e[1], 1168, k * k * 0.75 + k * 0.25) - 4 * k * (1 - k) * 26]; }
        return [v.lerp(1270, 1368, v.ease.out(v.seg(u, land, 3.3))), 1168];
      };
      const [bx, by] = P(t), done = t > 3.32, cam = v.lerp(120, 950, v.ease.inOut(v.seg(t, 0.75, 3.05))), cy = 892 - 78 * v.ease.inOut(v.seg(t, 0.8, 1.7)) + 74 * v.ease.inOut(v.seg(t, 2.35, 3)), X = x => (x - cam) * z, Y = y => (y - cy) * z;
      pw3Polder(v, false, 92, cam + 300, t);
      const on = t >= grab && t < go; pw3Wheel(v, q, armA(t), X, Y, z, on ? 0 : -1);
      pw3Land(v, name, 0, 1040, 1700, 320, cam, cy, z);
      const sw = pw3Swing(v, t, 0.1, hit, 0.9); if (X(265) > -60) { v.hero(0, X(228), Y(1172), { s: 0.95, face: 1, mood: t < hit ? 'grit' : 'wow' }); if (t < hit + 0.7) pw3Club(v, X(228), Y(1172), 1, X(270), Y(1166), sw.off); }
      for (let i = 0; i < 6; i++) { const a = a0 + (a1 - a0) * (i + 0.6) / 6, x = X(q.x + Math.cos(a) * r), y = Y(q.y + Math.sin(a) * r), at = grab + (go - grab) * (i + 0.6) / 6; if (t < at) v.star(x, y, 5.6, v.c.gold, Math.sin(t * 3 + i) * 0.14); else v.sparkle(x, y, v.seg(t, at, at + 0.35), '#fff4c0', 9); }
      pw3Flag(v, X(1372), Y(1182), t, done, '1');
      if (!done) { if (t < hit && t > 0.1) pw3Ring(v, X(265), Y(1164), sw.p); const back = []; if (t > hit + 0.1 && t < 3.05) for (let i = 1; i < 8; i++) { const w = P(Math.max(hit, t - i * 0.028)); back.push([X(w[0]), Y(w[1])]); } pw3Cheese(v, X(bx), Y(by), { spin: on ? armA(t) : t * 7 * (t > hit), lx: 1.4, ly: t < grab && t > hit ? -1 : 0.6 }, back); if (on) for (const s of [-1, 1]) v.fillCircle(X(bx) + s * 5 - 4, Y(by) - 9, 2.6, v.c.bo); }
      else { const j = v.seg(t, 3.34, 3.66); v.hero(1, X(1320), Y(1183) + v.hop(j, 24) + (j >= 1 ? v.hop(v.phase(t, 0.42), 6) : 0), { s: 0.95, face: 1, mood: 'joy' }); v.confetti(X(1372), Y(1168), v.seg(t, 3.32, 4.1), 22); }
      if (t > go && t < go + 0.6) v.text('Wheee!', X(q.x) + 6, Y(q.y) - 72 - 14 * v.seg(t, go, go + 0.6), 13, '#fff');
    } else {
      const u = t - 4.1, z = 0.46, r = 160, T = [[0.05, 0.75], [1.35, 2.05], [2.65, 3.4]], a0 = -2.7, a1 = -1.15, seg = T.findIndex(q => u < q[1]), P = w => {
        for (let i = 0; i < 3; i++) { const q = M[5 + i], [g, o] = T[i]; if (w <= o) { if (w >= g || i === 0) { const a = a0 + (a1 - a0) * v.seg(w, g, o); return [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, i, a]; } const p = M[4 + i], k = v.seg(w, T[i - 1][1], g), sx = p.x + Math.cos(a1) * r, sy = p.y + Math.sin(a1) * r, ex = q.x + Math.cos(a0) * r, ey = q.y + Math.sin(a0) * r; return [v.lerp(sx, ex, k), v.lerp(sy, ey, k) - 4 * k * (1 - k) * 40, -1, 0]; } }
        const p = M[7], k = v.seg(w, 3.4, 3.9); return [p.x + Math.cos(a1) * r + 300 * k, p.y + Math.sin(a1) * r - 60 * k, -1, 0];
      };
      const [bx, by, on] = P(u), cam = v.lerp(M[5].x - 330, M[7].x - 300, v.ease.inOut(v.seg(u, 0.4, 3.2))), cy = 660, X = x => (x - cam) * z, Y = y => (y - cy) * z, fl = Math.max(0, 1 - Math.abs(u - 1.5) * 5) + Math.max(0, 1 - Math.abs(u - 1.78) * 9);
      pw3Polder(v, true, 112, cam, t);
      if (fl > 0) { c.fillStyle = 'rgba(214,226,255,' + 0.5 * Math.min(1, fl) + ')'; c.fillRect(0, 0, 320, 180); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); [[214, 0], [206, 22], [216, 30], [200, 58], [209, 64], [196, 112]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.moveTo(200, 58); c.lineTo(182, 76); c.lineTo(184, 88); c.stroke(); }
      for (let i = 0; i < 3; i++) { const q = M[5 + i], [g, o] = T[i]; pw3Wheel(v, q, a0 + (u - g) * (a1 - a0) / (o - g), X, Y, z, on === i ? 0 : -1); }
      pw3Land(v, name, 6660, 1200, 1300, 200, cam, cy, z);
      const back = []; for (let i = 1; i < 8; i++) { const w = P(Math.max(0, u - i * 0.03)); back.push([X(w[0]), Y(w[1])]); } pw3Cheese(v, X(bx), Y(by), { spin: u * 5, lx: 1.4, ly: on < 0 ? 0.8 : -0.4 }, back); if (on >= 0) for (const s of [-1, 1]) v.fillCircle(X(bx) + s * 5 - 4, Y(by) - 9, 2.6, v.c.bo);
      c.strokeStyle = 'rgba(214,226,255,0.42)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 70; i++) { const h = v.rand(i), x = ((h * 380 - u * 210 * (0.8 + h * 0.4)) % 380 + 380) % 380 - 20, y = (v.rand(i + 90) * 200 + u * 420 * (0.8 + h * 0.4)) % 200 - 10; c.moveTo(x, y); c.lineTo(x - 5, y + 11); } c.stroke();
    }
    pw3Veil(v, 1 - v.seg(t, 0, 0.18) + (two ? 1 - v.seg(t, 4.1, 4.28) : v.seg(t, 3.94, 4.1)) + v.seg(t, 7.62, 7.8));
  },
});

// Portal Park as the game draws it, on the small stage: world z with the camera's middle at (cx, cy) and zoom Z (game px)
function pw3Park(v, z, cx, cy, Z, o, over) {
  const c = v.ctx, C0 = pw3Course('Portal Park'), was = [Cam.on, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy], m = G.mst, lamp = Lumen.lamp, k = Z / 3;
  const st = { C: C0, w: { v: [o.col || 0, 0], t: v.t }, b: Object.assign({ x: -999, y: 0, vx: 0, vy: 0, up: 1 }, o.b), phase: 'fly', hole: o.hole, windK: 1, t: v.t, dpZ: z, dpSwT: o.sw === undefined ? -9 : o.sw, trail: [], dpHey: o.hey };
  c.save(); c.scale(1 / 3, 1 / 3);
  try {
    G.mst = st; Lumen.lamp = () => {}; Object.assign(Cam, { on: true, z: Z, cx, cy, x: cx - W / 2 / Z, y: cy - H / 2 / Z });
    v.game(() => {
      blitSprite(dpPic('sky' + z), 0, 0); DP_LIVE[z](v.t, cx - DP_O[z], y => (1150 - cy) * y, st); const world = f => { c.save(); c.scale(Z, Z); c.translate(-Cam.x, -Cam.y); f(); c.restore(); };
      world(() => { lkProps(C0.props); dpBehind(st); }); if (o.land) { c.save(); c.scale(3, 3); pw3Land(v, 'Portal Park', ...o.land, Cam.x, Cam.y, k); c.restore(); } world(() => { dpMid(st); lkProps(C0.props2 || []); dpFront(st); });
    });
  } finally { G.mst = m; Lumen.lamp = lamp;[Cam.on, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy] = was; c.restore(); }
  over(x => (x - cx) * k + 160, y => (y - cy) * k + 90, k);
}
// 3-4: Bo hits Pip, a marble, through the winged ring; Bo turns the doors rose while Pip rolls along the upper town;
// then ring after ring, world after world, down into the golden cup
const PW3_CUT = [0, 2.75, 5.35, 5.9, 6.45, 7.0]; // when each scene starts
function pw3ParkScene(v, i, t) {
  const O = DP_O, c = v.ctx, marble = (x, y, vx, vy, flip) => { for (let q = 6; q > 0; q--) { c.fillStyle = 'rgba(255,240,180,' + (0.42 - q * 0.06) + ')'; v.circle(x - vx * q, y - vy * q, 7 - q * 0.7); c.fill(); } c.save(); c.translate(x, y); c.scale(0.86, flip ? -0.86 : 0.86); pw3Ball(v, 0, 0, 0, { suit: 'marble', spin: t * 9, lx: 1.4 }); c.restore(); };
  if (i === 0) {
    const C0 = pw3Course('Portal Park'), hit = 0.6, inn = 1.3, land = 2.0, end = 2.45, g = x => C0.topAt(x, 860), far = t >= inn; let x = 265, y = 1226;
    if (t > hit && !far) { const k = v.seg(t, hit, inn); x = v.lerp(265, 958, k); y = v.lerp(1226, 1104, k) - 4 * 190 * k * (1 - k); } else if (far) { const k = v.seg(t, inn, land); if (t < land) { x = v.lerp(1500, 2130, k); y = v.lerp(800, g(2130) - 22, k) - 4 * 70 * k * (1 - k); } else { x = v.lerp(2130, 2400, v.ease.out(v.seg(t, land, end))); y = g(Math.min(x, 2380)) - 22; } }
    const cx = far ? v.lerp(1720, 2170, v.ease.inOut(v.seg(t, inn, land + 0.2))) : v.lerp(545, 660, v.ease.inOut(v.seg(t, 0.5, 1.3))), cy = far ? 815 : 1100;
    const one = f => pw3Park(v, 0, f ? 1720 : cx, f ? 815 : cy, 1.12, { hole: 0, col: 0, land: far || f ? [1420, 700, 1200, 420] : [0, 1140, 900, 340] }, (X, Y, k) => {
      if (!far && !f) { const sw = pw3Swing(v, t, 0.06, hit, 0.95); v.hero(1, X(222), Y(1250), { s: 0.8, face: 1, mood: t < hit ? 'grit' : 'joy' }); if (t < hit + 0.35) pw3Club(v, X(222), Y(1250), 1, X(275), Y(1232), sw.off); if (t < hit && t > 0.06) pw3Ring(v, X(265), Y(1226), sw.p); marble(X(x), Y(y), t > hit ? 3 : 0, t > hit ? -1.4 + 3 * v.seg(t, hit, inn) : 0); }
      if (far) { const d = t > end; pw3Flag(v, X(2400), Y(940), t, d, '1'); if (!d) marble(X(x), Y(y), t < land ? 3.2 : 1.2, t < land ? -0.8 + 2 * v.seg(t, inn, land) : 0); else { v.sparkle(X(2400), Y(930), v.seg(t, end, end + 0.3), '#fff', 12); v.confetti(X(2400), Y(900), v.seg(t, end, end + 1), 18); } }
    });
    one(false); if (far && t < inn + 0.24) { c.save(); c.beginPath(); c.rect(0, 0, 320, 180); const k = v.seg(t, inn, inn + 0.24); c.arc(160, 84, 6 + 200 * k * k, 0, 6.2832, true); c.clip('evenodd'); pw3Park(v, 0, 660, 1100, 1.12, { hole: 0, col: 0, land: [0, 1140, 900, 340] }, () => {}); c.restore(); v.ctx.strokeStyle = DP_COL[0]; v.ctx.lineWidth = 4; v.circle(160, 84, 6 + 200 * k * k); v.ctx.stroke(); }
  } else if (i === 1) {
    const u = t - PW3_CUT[1], sw = 1.18, x = O[4] + 1500 + u * 480, col = u < sw ? 0 : 1, y = DP_UP.roof + 25; pw3Park(v, 4, x + 40, 560, 1.12, { hole: 4, col, sw: PW3_CUT[1] + (col ? sw : -9), b: { x, y, up: -1 }, hey: t }, (X, Y) => {
      marble(X(x), Y(y), 3.4, 0, true); // and Bo, down in the street, with the switch
      const q = v.seg(u, sw - 0.12, sw + 0.1), hot = Math.max(0, 1 - Math.abs(u - sw) * 4), cx = 45, cy = 136; c.save(); c.fillStyle = '#4a3424'; v.circle(cx, cy, 36); c.fill(); c.fillStyle = '#e2a63c'; v.circle(cx, cy, 34); c.fill(); v.circle(cx, cy, 30.5); c.clip(); const g = c.createLinearGradient(0, cy - 30, 0, cy + 30); g.addColorStop(0, '#ffcf9a'); g.addColorStop(1, '#e88a7c'); c.fillStyle = g; c.fillRect(0, 90, 100, 90); c.fillStyle = '#6a4a5c'; c.fillRect(0, cy + 22, 100, 20);
      v.hero(1, cx - 6, cy + 24, { s: 1.1, face: 1, mood: hot > 0.2 ? 'joy' : 'happy', hands: [[8, -14], [18, -16 - 3 * hot]] }); const a = (q * 2 - 1) * 0.7; v.line(cx + 16, cy + 5, cx + 16 + Math.sin(a) * 13, cy + 5 - Math.cos(a) * 13, '#4a3020', 3.4); v.fillCircle(cx + 16 + Math.sin(a) * 13, cy + 5 - Math.cos(a) * 13, 3.8, DP_COL[col]); v.rr(cx + 6, cy + 4, 20, 14, 3); c.fillStyle = '#5a3a1c'; c.fill(); v.rr(cx + 7.4, cy + 5.2, 17.2, 11.4, 2.4); c.fillStyle = '#ffd75a'; c.fill(); v.fillCircle(cx + 16, cy + 11, 3.2, DP_COL[col]); c.restore(); if (hot > 0) { c.strokeStyle = Brush.a(DP_COL[1], hot); c.lineWidth = 3; v.circle(cx, cy, 37 + 14 * (1 - hot)); c.stroke(); }
    });
  } else if (i < 5) {
    const L = DP_LEGS[i - 2], u = v.seg(t, PW3_CUT[i], PW3_CUT[i] + 0.55), x = v.lerp(L.x1 - 460, L.x1, u), y = L.y + Math.sin(u * 3.1) * 40 * (i & 1 ? -1 : 1);
    pw3Park(v, L.z, v.lerp(L.x1 - 250, L.x1 - 120, u), L.y + 20, 1.2, { hole: 5, col: L.right, b: { x, y, leg: L.i + 1 }, land: null }, (X, Y) => { for (let k = 0; k < 4; k++) { const sx = L.x1 - 360 + k * 84; if (sx > x) v.star(X(sx), Y(L.y + Math.sin((sx - L.x1 + 460) / 460 * 3.1) * 40 * (i & 1 ? -1 : 1)), 6, v.c.gold, Math.sin(t * 3 + k) * 0.14); else v.sparkle(X(sx), Y(L.y), v.clamp((x - sx) / 120, 0, 1), '#fff4c0', 9); } marble(X(x), Y(y), 4.2, 0); });
  } else {
    const u = t - PW3_CUT[5], cup = O[5] + 2350, top = 1174, inT = 0.62; pw3Park(v, 5, cup - 10, 1040, 1.12, { hole: 5, col: 0, hey: t, land: [cup - 420, 1080, 800, 260] }, (X, Y) => {
      const d = u > inT; pw3Flag(v, X(cup), Y(top), t, d, '6'); if (!d) marble(X(cup), Y(v.lerp(840, top - 14, u / inT)), 0, 2.4); else { const j = v.seg(u, inT + 0.05, inT + 0.4); v.hero(0, X(cup + 62), Y(top - 8) + v.hop(j, 26) + (j >= 1 ? v.hop(v.phase(u, 0.44), 7) : 0), { s: 0.8, face: -1, mood: 'joy' }); v.confetti(X(cup), Y(top - 40), v.seg(u, inT, inT + 0.8), 26); v.sparkle(X(cup), Y(top - 8), v.seg(u, inT, inT + 0.3), '#fff', 13); }
      v.hero(1, X(cup - 74), Y(top - 8) + (d ? v.hop(v.phase(u, 0.4), 9) : 0), { s: 0.8, face: 1, mood: d ? 'joy' : 'wow' });
    });
  }
}
definePreview('Portal Park', {
  blurb: 'One hole, six worlds! Pip rolls through the doors, Bo decides where they lead.',
  loop: 8.3, still: 1.02,
  draw(v, t) {
    const n = PW3_CUT.length; let i = n - 1; while (t < PW3_CUT[i]) i--; const k = v.seg(t, PW3_CUT[i], PW3_CUT[i] + 0.22), was = i ? i - 1 : n - 1;
    if (k < 1 && (i || t > 0)) { pw3ParkScene(v, was, i ? PW3_CUT[i] - 0.001 : 8.29); const x = i === 1 ? 228 : i > 1 && i < 5 ? 240 : 160, y = 90, r = 4 + 330 * k * k; v.ctx.save(); v.circle(x, y, r); v.ctx.clip(); pw3ParkScene(v, i, t); v.ctx.restore(); v.ctx.strokeStyle = DP_COL[i & 1]; v.ctx.lineWidth = 5; v.circle(x, y, r); v.ctx.stroke(); } else pw3ParkScene(v, i, t);
  },
});
