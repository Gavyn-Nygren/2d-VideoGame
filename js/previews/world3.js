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
// the power meter beside the golfer (fills green, gold, then red)
function pw3Meter(v, x, y, f) {
  const ctx = v.ctx, mh = 34;
  ctx.fillStyle = 'rgba(28,26,54,0.8)'; v.rr(x - 3, y - 3, 16, mh + 6, 5); ctx.fill();
  ctx.fillStyle = f < 0.5 ? v.c.grass : f < 0.85 ? v.c.gold : '#ff6b6b';
  if (f > 0.02) { v.rr(x, y + mh * (1 - f), 10, mh * f, 3); ctx.fill(); }
}
// the cup in the ground at (x, y) with its flag (gold, green once the ball is in: sunk 0..1); wave 0..1 loops
function pw3Cup(v, x, y, sunk, wave) {
  const ctx = v.ctx, w = Math.sin(wave * Math.PI * 2) * 2.5, fx = x + 6;
  ctx.fillStyle = v.c.doorIn; ctx.fillRect(x - 12, y - 3, 24, 15);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 12, y - 3, 24, 4);
  ctx.fillStyle = '#e9e4f5'; ctx.fillRect(fx - 1.5, y - 48, 3, 52);
  ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.2;
  for (const [col, a] of [[v.c.gold, 1], [v.c.grass, sunk]]) {
    if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(fx + 1.5, y - 48); ctx.lineTo(fx + 26, y - 40 + w); ctx.lineTo(fx + 1.5, y - 32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
// the golfer stands in the same spot at both ends of the loop, so it is drawn outside the fade: three joy hops once
// the ball is in (at inT), the club put away, then back in hand (and a calm face) while the scene fades to its start
function pw3Golfer(v, id, x, gy, t, loop, inT, mood, sw, bx, by, hopH) {
  const after = t > inT, fk = v.seg(t, loop - 0.5, loop);
  const j = after && t < inT + 1.5 ? v.hop(v.phase(t - inT, 0.5), hopH) : 0;
  v.hero(id, x, gy + j, { face: 1, mood: after ? (fk > 0.3 ? 'happy' : 'joy') : mood });
  const ca = !after || t < inT + 0.4 ? 1 : fk;
  if (ca <= 0) return;
  v.ctx.save(); v.ctx.globalAlpha *= ca; pw3Club(v, x, gy + j, 1, bx, by, sw.off); v.ctx.restore();
}
// how green the flag is: once the ball drops in, until the end-of-loop fade
const pw3Sunk = (v, t, loop, inT) => (t > inT ? 1 - v.seg(t, loop - 0.5, loop) : 0);
// a hero popping up out of the cup (k 0..1), hidden below the green
function pw3Pop(v, id, x, y, k, o) {
  if (k <= 0) return;
  const ctx = v.ctx;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, v.W, y + 1); ctx.clip();
  v.hero(id, x, y + (1 - v.ease.back(k)) * 30, Object.assign({ shadow: k >= 1 }, o));
  ctx.restore();
}
// the partner curling up into the ball on the tee: a squash, a puff, and there is the ball
function pw3Curl(v, id, t, x0, bx, gy, t0) {
  const hk = v.seg(t, t0, t0 + 0.4), sk = v.seg(t, t0 + 0.4, t0 + 0.55);
  if (sk < 1) v.hero(id, v.lerp(x0, bx, v.ease.inOut(hk)), gy + v.hop(hk, 14), { face: -1, s: 1 - sk * 0.5, sq: sk * 0.6, mood: sk > 0 ? 'blink' : 'happy', shadow: sk < 0.5 });
  v.puff(bx, gy - 4, v.seg(t, t0 + 0.5, t0 + 0.85));
}
// windmill sails (cream with orange tips) round a brown hub; a = angle of the first sail
function pw3Mill(v, x, y, a, arms, len, hw, lit) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y);
  for (let k = 0; k < arms; k++) {
    ctx.save(); ctx.rotate(a + k * Math.PI * 2 / arms);
    ctx.fillStyle = '#f6efdf'; ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = 2;
    v.rr(5, -hw, len - 5, hw * 2, hw); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,107,74,0.85)'; v.rr(len * 0.45, -hw + 1.5, len * 0.5, hw * 2 - 3, 2); ctx.fill();
    ctx.restore();
  }
  v.fillCircle(0, 0, 7, lit ? '#ffe3ae' : '#7a3b2e');
  v.fillCircle(0, 0, 2.6, '#f6efdf');
  ctx.restore();
}
// a portal (an oval of colour with a swirl); ph turns the swirl, flash 0..1 makes it swell
function pw3Portal(v, x, y, col, ph, flash = 0) {
  const ctx = v.ctx, s = 1 + flash * 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(28,26,54,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 7, 12, 0, ph + k * Math.PI, ph + k * Math.PI + 1.8); ctx.stroke(); }
  ctx.restore();
}
// the ball's boost: its fuel bar above it and white puffs behind it (dir = which way it flies)
function pw3Boost(v, x, y, k, col, dir) {
  if (k <= 0 || k >= 1) return;
  const ctx = v.ctx;
  ctx.save();
  for (let q = 0; q < 4; q++) { ctx.globalAlpha = 0.9 - q * 0.2; v.fillCircle(x - dir * (13 + q * 7), y + 2 + q * 1.5, 4 - q * 0.7, col); }
  ctx.restore();
  ctx.fillStyle = 'rgba(28,26,54,0.75)'; v.rr(x - 15, y - 26, 30, 8, 4); ctx.fill();
  ctx.fillStyle = '#fff'; v.rr(x - 13, y - 24.5, 26 * (1 - k), 5, 2.5); ctx.fill();
}
// the end of every loop: the actors fade from the last moment back into the first
function pw3Fade(v, t, loop, fade, actors) {
  const k = v.seg(t, loop - fade, loop), ctx = v.ctx;
  if (k <= 0) { actors(t); return; }
  ctx.save(); ctx.globalAlpha *= 1 - k; actors(t); ctx.restore();
  ctx.save(); ctx.globalAlpha *= k; actors(0); ctx.restore();
}
// a short word that pops up and drifts up a little over k = 0..1
function pw3Pop2(v, str, x, y, k, size, col, rise = 8) {
  if (k <= 0 || k >= 1) return;
  const ctx = v.ctx;
  ctx.save(); ctx.globalAlpha *= 1 - v.seg(k, 0.7, 1);
  v.label(str, x, y - k * rise, size * (0.7 + 0.3 * v.ease.back(v.seg(k, 0, 0.25))), col);
  ctx.restore();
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

// 3-4: Bo putts Pip into the purple portal down in the tunnel; Pip zips out of the other one up high and lands on the green
definePreview('Portal Park', {
  blurb: 'Two long holes that scroll! Putt into a portal and zoom across the course.',
  loop: 8, still: 3.3,
  draw(v, t) {
    // the course is wider than the scene: the view pans with the ball, then glides back to the tee for the next loop
    const gy = 170, ctx = v.ctx, purple = '#b48cff', ph = t / 8 * Math.PI * 2 * 5;
    const inX = 200, inY = gy - 16, outX = 262, outY = 64, mesa = 100, green = 128, cupX = 620, ringX = 500, ringY = 98;
    const cam = 360 * (v.ease.inOut(v.seg(t, 1.7, 3.8)) - v.ease.inOut(v.seg(t, 7.0, 7.85)));
    v.sky(); v.sun(v.W - 40, 30, 14); v.clouds(t * 3); v.hills(mesa + 20, cam);
    ctx.save(); ctx.translate(-cam, 0);
    // tee and pond, the tall wall, the mesa behind it, the windmill, the spike pit with its ring, the green
    v.ground(gy, 0, 90); v.water(90, gy + 2, 62, 14, t); v.ground(gy + 14, 90, 62); v.ground(gy, 152, 60);
    v.block(212, 30, 30, gy - 30 + 12); v.block(242, mesa, 112, gy - mesa + 12); v.ground(gy, 354, 126);
    v.block(400, 112, 38, 16); pw3Mill(v, 419, 104, t * 0.9 + 0.3, 3, 34, 4, false);
    v.ground(gy + 12, 480, 50, false); v.spikes(482, gy + 2, 46);
    v.block(530, green, 160, gy - green + 12);
    pw3Portal(v, inX, inY, purple, ph, 1 - v.seg(Math.abs(t - 2.1), 0, 0.25));
    pw3Portal(v, outX, outY, purple, -ph, 1 - v.seg(Math.abs(t - 2.15), 0, 0.25));
    const ringHit = v.seg(t, 3.28, 3.6);
    if (t < 3.28 || t > 7) { ctx.strokeStyle = v.c.goldDark || '#c98a1b'; ctx.lineWidth = 5; v.circle(ringX, ringY, 12); ctx.stroke(); ctx.strokeStyle = v.c.gold; ctx.lineWidth = 3; v.circle(ringX, ringY, 12); ctx.stroke(); }
    else v.sparkle(ringX, ringY, ringHit, v.c.gold, 12);
    const inT = 4.37;
    pw3Cup(v, cupX, green, pw3Sunk(v, t, 8, inT), t / 1.6);
    {
      const sw = pw3Swing(v, t, 0.65, 1.3, 0.55);
      pw3Golfer(v, 1, 32, gy, t, 8, inT, t > 0.65 && t < 1.3 ? 'grit' : t > 1.3 ? 'wow' : 'happy', sw, 58, gy - 10, 6);
      if (t > 0.65 && t < 1.32) pw3Meter(v, 5, gy - 40, sw.p);
    }
    pw3Fade(v, t, 8, 0.5, tt => {
      const done = tt > inT;
      // chip over the pond, roll into the portal, zap out on top of the wall and fly the course to the cup
      let bx = 58, by = gy - 10, spin = 0, show = tt > 0.55 && !done, boost = 0;
      const arc = (k, x0, y0, x1, y1, hh) => [v.lerp(x0, x1, k), v.lerp(y0, y1, k) - 4 * hh * k * (1 - k)];
      if (tt > 1.35 && tt < 1.9) { [bx, by] = arc(v.seg(tt, 1.35, 1.9), 58, gy - 10, 172, gy - 10, 46); spin = tt * 12; }
      else if (tt >= 1.9 && tt < 2.1) { bx = v.lerp(172, inX, v.seg(tt, 1.9, 2.1)); by = gy - 10; spin = tt * 14; }
      else if (tt >= 2.1 && tt < 2.15) show = false;
      else if (tt >= 2.15 && tt < 3.0) { [bx, by] = arc(v.seg(tt, 2.15, 3.0), outX, outY, 470, 104, 34); spin = tt * 14; }
      else if (tt >= 3.0 && tt < 3.6) { [bx, by] = arc(v.seg(tt, 3.0, 3.6), 470, 104, 548, green - 10, 14); spin = tt * 14; boost = v.seg(tt, 3.05, 3.55); }
      else if (tt >= 3.6 && tt < inT) { const k = v.ease.out(v.seg(tt, 3.6, 4.25)); bx = v.lerp(548, cupX, k); by = green - 10 + v.seg(tt, 4.25, inT) * 14; spin = 50 + k * 6; }
      if (tt < 0.6) pw3Curl(v, 0, tt, 84, 58, gy, 0.05);
      if (show) {
        if (tt > 1.92 && tt < 2.1) for (let q = 0; q < 3; q++) v.line(bx - 16 - q * 2, by - 5 + q * 5, bx - 30 - q * 6, by - 5 + q * 5, 'rgba(255,255,255,0.85)', 2);
        pw3Boost(v, bx, by, boost, v.c.pip, 1);
        pw3Ball(v, 0, bx, by, { spin, lx: tt > 1.3 ? 1.8 : 1.2 });
      }
      pw3Pop2(v, 'ZAP!', inX - 26, inY - 26, v.seg(tt, 2.05, 2.6), 14, purple);
      pw3Pop2(v, 'ZAP!', outX + 4, outY - 28, v.seg(tt, 2.15, 2.7), 14, purple);
      if (done) {
        const pk = v.seg(tt, inT + 0.13, inT + 0.43);
        pw3Pop(v, 0, cupX - 2, green + (pk >= 1 ? v.hop(v.phase(tt - inT - 0.43, 0.55), 7) : 0), pk, { face: -1, mood: 'joy' });
        v.sparkle(cupX, green - 8, v.seg(tt, inT, inT + 0.38), '#fff', 10);
        v.confetti(cupX, green - 20, v.seg(tt, inT + 0.03, inT + 1.7));
        pw3Pop2(v, 'IN!', cupX - 40, green - 30, v.seg(tt, inT + 0.08, inT + 2), 20, v.c.gold);
      }
    });
    ctx.restore();
  },
});
