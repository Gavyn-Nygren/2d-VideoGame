/* Pip & Bo - Level previews for World 6 (see js/previews/preview-core.js for how to write one). */
'use strict';

// a still picture behind a preview, painted once with the game's own painters: pvScene(v, 'key', c => ...). Worlds 6 to 8 use it.
const pvScenes = new Map();
function pvScene(v, key, paint) {
  let cv = pvScenes.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = v.W * 3; cv.height = v.H * 3; const c = cv.getContext('2d'); c.scale(3, 3); paint(c); pvScenes.set(key, cv); }
  v.ctx.drawImage(cv, 0, 0, v.W, v.H);
}

/* World 6 props, drawn like the levels' own (js/levels/world6/), scaled to the preview. Every helper starts with pw6. */
// a level's own colours over the world theme (its def's theme in js/levels/level-list.js)
const pw6Theme = v => { if (v.level && v.level.theme) v.c = Object.assign({}, v.c, v.level.theme); };
// the loop's seam: scene(t, part) draws the scenery (part 1, the same at both ends of the loop) and/or the cast (part 2);
// over the last `fade` seconds only the cast cross-fades into its t = 0 pose, so no hidden layer shows through
function pw6Loop(v, t, loop, fade, scene) {
  if (t <= loop - fade) { scene(t, 3); return; }
  const a = v.ease.inOut(v.seg(t, loop - fade, loop)), ctx = v.ctx;
  scene(t, 1);
  // each pass stays solid for half the fade, so a figure that stands in the same place at both ends never looks see-through
  ctx.save(); ctx.globalAlpha *= Math.min(1, 2 - 2 * a); scene(t, 2); ctx.restore();
  ctx.save(); ctx.globalAlpha *= Math.min(1, 2 * a); scene(0, 2); ctx.restore();
}
// a clock for a wave of w rad/s that makes whole cycles over the loop, so ripples meet up at the seam
const pw6Cyc = (t, loop, w) => t * Math.max(1, Math.round(w * loop / (Math.PI * 2))) * Math.PI * 2 / (w * loop);
// clouds that drift a little and come back to where they started
const pw6Clouds = (v, t, loop) => v.clouds(6 + Math.sin(t / loop * Math.PI * 2) * 2.5);

/* ---- 6-1 Monster Feeding ---- */
// a food like monDrawFood: 'apple' | 'cake' | 'fish'
function pw6Food(v, type, x, y, s = 1, rot = 0) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineWidth = 2; ctx.strokeStyle = v.c.ink; ctx.lineJoin = 'round';
  if (type === 'apple') {
    v.fillCircle(0, 1, 9, '#e5413a'); ctx.stroke();
    v.fillCircle(-3.5, -2, 2.6, 'rgba(255,255,255,0.5)');
    v.line(0, -7, 1, -12, '#6b4630', 2);
    ctx.fillStyle = '#5cc27f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(5.5, -11, 4.5, 2.2, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#f6e0b5'; v.rr(-9, -1, 18, 10, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9ccf'; ctx.beginPath(); ctx.arc(0, -1, 9, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    v.fillCircle(0, -11, 3, '#e5413a'); ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.restore();
}
// the catcher's basket, rim centred at (x, y)
function pw6Basket(v, x, y) {
  const ctx = v.ctx;
  ctx.lineWidth = 2; ctx.strokeStyle = v.c.ink; ctx.lineJoin = 'round'; ctx.fillStyle = '#d8a45e';
  ctx.beginPath(); ctx.moveTo(x - 15, y); ctx.lineTo(x + 15, y); ctx.lineTo(x + 11, y + 11); ctx.lineTo(x - 11, y + 11); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#b07a3a'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(x - 13, y + 5); ctx.lineTo(x + 13, y + 5);
  for (const dx of [-7, 0, 7]) { ctx.moveTo(x + dx, y + 2); ctx.lineTo(x + dx * 0.8, y + 10); }
  ctx.stroke();
  ctx.fillStyle = '#e9c48a'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 2; v.rr(x - 16, y - 2, 32, 4, 2); ctx.fill(); ctx.stroke();
}
// the chef's white toque on a hero whose head top is at (x, y)
function pw6Toque(v, x, y) {
  const ctx = v.ctx;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.8;
  v.rr(x - 8, y - 8, 16, 10, 3); ctx.fill(); ctx.stroke();
  for (const [dx, dy, r] of [[-5, -11, 5.5], [5, -11, 5.5], [0, -15, 6.5]]) { v.circle(x + dx, y + dy, r); ctx.fill(); ctx.stroke(); }
  ctx.fillRect(x - 7, y - 11, 14, 6);
}
// the cauldron on its little fire, feet at (x, y)
function pw6Pot(v, x, y, t) {
  const ctx = v.ctx;
  for (let i = -1; i <= 1; i++) {
    const h = 7 + 3 * (0.5 + 0.5 * Math.sin(t * 20 + i * 2));
    ctx.fillStyle = i ? '#ffb347' : '#ffd75a'; ctx.beginPath(); ctx.moveTo(x + i * 6 - 3, y);
    ctx.quadraticCurveTo(x + i * 6 - 1.5, y - h * 0.6, x + i * 6, y - h); ctx.quadraticCurveTo(x + i * 6 + 1.5, y - h * 0.6, x + i * 6 + 3, y); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#3c3a52'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 2;
  ctx.fillRect(x - 9, y - 6, 3, 6); ctx.fillRect(x + 6, y - 6, 3, 6);
  v.circle(x, y - 15, 11); ctx.fill(); ctx.stroke();
  v.fillCircle(x - 4, y - 18, 2.8, 'rgba(255,255,255,0.18)');
  ctx.fillStyle = '#9aa0c0'; v.rr(x - 12, y - 27, 24, 5, 2.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7be08a'; ctx.beginPath(); ctx.ellipse(x, y - 27, 9, 1.8, 0, 0, Math.PI * 2); ctx.fill();
}
// Munch, the purple monster (monDrawBig), feet on y, facing left. o: open (mouth 0..1), g (grumpy 0..100), full, arms (0..1 up), look, t
function pw6Munch(v, x, y, o) {
  const ctx = v.ctx, rx = 34, ry = 36, cy = y - ry, f = -1, t = o.t;
  const body = '#8f7be8', grumpy = !o.full && o.g >= 75, bob = Math.sin(t * 2.6) * 1.5;
  ctx.save(); ctx.translate(x, cy + bob);
  ctx.lineWidth = 2.5; ctx.strokeStyle = v.c.ink; ctx.lineJoin = 'round'; ctx.fillStyle = body;
  const tap = grumpy ? Math.max(0, Math.sin(t * 9)) * 4 : 0;
  v.rr(-f * 13 - 9, ry - 10 - bob, 18, 10, 5); ctx.fill(); ctx.stroke();
  v.rr(f * 13 - 9, ry - 10 - tap - bob, 18, 10, 5); ctx.fill(); ctx.stroke();
  for (const dx of [-1, 1]) {
    ctx.save(); ctx.translate(dx * (rx - 4), 4); ctx.rotate(-dx * (0.3 + 2.2 * o.arms));
    ctx.beginPath(); ctx.ellipse(0, 8, 6, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-rx * 0.35, -ry * 0.5, rx * 0.3, ry * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = v.c.paper; ctx.beginPath(); ctx.moveTo(-f * 6 - 5, -ry + 4); ctx.lineTo(-f * 7, -ry - 11); ctx.lineTo(-f * 6 + 5, -ry + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-f * 5, 14, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
  // face: eyes at (ex +- 8, ey), mouth at (mx, my)
  const ex = f * 7, ey = -15, er = 6, mx = f * 7, my = 2;
  if (grumpy || o.full) { ctx.fillStyle = grumpy ? 'rgba(255,70,70,0.55)' : 'rgba(255,120,160,0.5)'; for (const d of [-1, 1]) { v.circle(ex + d * 14, ey + 10, 4.5); ctx.fill(); } }
  ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const d of [-1, 1]) {
    const exx = ex + d * 8;
    if (o.full) { ctx.beginPath(); ctx.arc(exx, ey + 1, 4, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); continue; }
    ctx.fillStyle = '#fff'; v.circle(exx, ey, er); ctx.fill(); ctx.stroke();
    v.fillCircle(exx + o.look[0], ey + o.look[1], er * 0.48, v.c.ink);
    if (o.g >= 45) { // brows: inner ends down
      const a = o.g >= 75 ? 0.5 : 0.25, L = 5;
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(exx - d * L * Math.cos(a), ey - 9 - L * Math.sin(a)); ctx.lineTo(exx + d * L * Math.cos(a), ey - 9 + L * Math.sin(a)); ctx.stroke(); ctx.lineWidth = 2.5;
    }
  }
  if (o.open > 0.1) {
    const mh = 3 + 9 * o.open, mw = 10;
    ctx.save(); ctx.fillStyle = '#3a1630'; ctx.beginPath(); ctx.ellipse(mx, my, mw, mh, 0, 0, Math.PI * 2); ctx.fill(); ctx.clip();
    ctx.fillStyle = '#ff8fb0'; ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.8, mw * 0.6, mh * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; for (const d of [-0.45, 0.45]) { ctx.beginPath(); ctx.moveTo(mx + d * mw - 2.5, my - mh); ctx.lineTo(mx + d * mw + 2.5, my - mh); ctx.lineTo(mx + d * mw, my - mh + 4); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.beginPath(); ctx.ellipse(mx, my, mw, mh, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (o.full || o.g < 45) { ctx.beginPath(); ctx.arc(mx, my - 4, 7, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke(); }
  else if (o.g < 75) { ctx.beginPath(); ctx.moveTo(mx - 5, my); ctx.lineTo(mx + 5, my + 1); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(mx, my + 5, 5, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  ctx.restore();
}
// the grumpy meter (monDrawMeter): a bar with a mood face at its left end, centred at (x, y)
function pw6Meter(v, x, y, g) {
  const ctx = v.ctx, col = g >= 75 ? '#ff5a5a' : g >= 45 ? '#ffc53d' : '#7be08a';
  ctx.fillStyle = 'rgba(28,26,54,0.7)'; v.rr(x - 30, y - 6, 62, 12, 6); ctx.fill();
  ctx.fillStyle = col; v.rr(x - 28, y - 4, Math.max(6, 58 * v.clamp(g, 0, 100) / 100), 8, 4); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 2; v.circle(x - 31, y, 8); ctx.fill(); ctx.stroke();
  v.fillCircle(x - 34, y - 2, 1.3, v.c.ink); v.fillCircle(x - 28, y - 2, 1.3, v.c.ink);
  ctx.lineWidth = 1.6; ctx.beginPath();
  if (g < 45) ctx.arc(x - 31, y + 0.5, 3, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (g < 75) { ctx.moveTo(x - 34, y + 3.5); ctx.lineTo(x - 28, y + 3.5); }
  else ctx.arc(x - 31, y + 6, 3, 1.2 * Math.PI, 1.8 * Math.PI);
  ctx.stroke();
}

// 6-1: Pip the chef throws an apple, Bo catches it in the basket and feeds grumpy Munch, who cheers up
definePreview('Monster Feeding', {
  blurb: 'One throws the food, one catches it and feeds the hungry monster!',
  loop: 7, still: 1.6,
  scene(v, t, part = 3) {
    const ctx = v.ctx, k = t / 7, gy = 150, kTop = 94, mX = 274;
    pw6Theme(v);
    if (part & 1) {
      v.sky(); v.sun(118, 30); pw6Clouds(v, t, 7); v.hills(gy - 30); v.ground(gy);
      // the kitchen: a stone ledge on the left with the pot
      v.block(-4, kTop, 70, v.H - kTop + 2);
      pw6Pot(v, 16, kTop, t);
    }
    if (!(part & 2)) return;
    // timeline: charge 0.02-0.16, flight 0.16-0.3, carry 0.34-0.48, toss 0.5-0.56, chomp 0.56-0.62, cheer, walk back 0.78-0.94
    const fly = v.seg(k, 0.16, 0.3), toss = v.seg(k, 0.5, 0.56), fed = k >= 0.56;
    const g = k < 0.56 ? v.lerp(30, 88, v.seg(k, 0, 0.56)) : k < 0.62 ? v.lerp(88, 5, v.seg(k, 0.56, 0.62)) : v.lerp(5, 30, v.seg(k, 0.7, 1));
    // Bo: to the X, catch, carry to Munch, back again
    const walk = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.36), 4) : 0);
    let boX = v.lerp(118, 150, v.ease.inOut(v.seg(k, 0.12, 0.26))), boFace = 1;
    if (k > 0.34) boX = v.lerp(150, 226, v.ease.inOut(v.seg(k, 0.34, 0.48)));
    if (k > 0.78) { boX = v.lerp(226, 118, v.ease.inOut(v.seg(k, 0.78, 0.94))); boFace = k < 0.96 ? -1 : 1; }
    const boY = gy + walk(0.12, 0.26) + walk(0.34, 0.48) + walk(0.78, 0.94) + v.hop(toss, 8);
    const rimY = boY - 24 - 12;
    // the aim: a dotted arc and the X where it lands
    const x0 = 56, y0 = kTop - 30, x1 = 150, y1 = gy - 40;
    const arc = u => [v.lerp(x0, x1, u), v.lerp(y0, y1, u) - 4 * 50 * u * (1 - u)];
    if (k > 0.04 && k < 0.3) {
      ctx.save(); ctx.globalAlpha = k < 0.16 ? v.seg(k, 0.04, 0.08) : 1 - v.seg(fly, 0.6, 1);
      for (let i = 1; i < 10; i++) { const [px, py] = arc(i / 10); v.fillCircle(px, py, 2.2, v.c.pip); }
      ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath();
      ctx.moveTo(x1 - 8, gy - 9); ctx.lineTo(x1 + 8, gy + 1); ctx.moveTo(x1 + 8, gy - 9); ctx.lineTo(x1 - 8, gy + 1); ctx.stroke();
      ctx.strokeStyle = v.c.pip; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    }
    // Munch, its meter, and where it looks
    let fx = boX, fy = rimY;
    if (k > 0.16 && k < 0.3) [fx, fy] = arc(fly);
    const near = k > 0.42 && k < 0.58, chomp = k > 0.56 && k < 0.62 ? Math.abs(Math.cos(v.seg(k, 0.56, 0.62) * Math.PI * 2)) : 0;
    const lx = fx - mX, ly = fy - (gy - 50), ld = Math.hypot(lx, ly) || 1;
    pw6Munch(v, mX, gy, { t: pw6Cyc(t, 7, 2.6), g, full: fed && k < 0.86, open: chomp || (near ? v.seg(k, 0.42, 0.5) : 0), arms: fed && k < 0.8 ? 0.6 + 0.4 * Math.sin(t * 14) : near ? 1 : 0, look: [lx / ld * 2.5, ly / ld * 2.5] });
    pw6Meter(v, mX + 2, gy - 98, g);
    // Pip on the ledge in the chef's hat; the next apple pops out of the pot at the end
    const charge = k < 0.16 ? v.seg(k, 0.02, 0.15) : 0, throwK = v.seg(k, 0.16, 0.2), hasFood = k < 0.16 || k > 0.9;
    const pipX = 42, happy = fed && k < 0.84;
    v.hero(0, pipX, kTop, { face: 1, sq: k < 0.16 ? -0.08 * charge : 0.1 * (1 - throwK), mood: happy ? 'joy' : k > 0.02 && k < 0.16 ? 'grit' : 'happy' });
    pw6Toque(v, pipX, kTop - 24);
    if (hasFood) {
      const pk = v.seg(k, 0.9, 0.96);
      if (k > 0.9 && pk < 1) pw6Food(v, 'apple', v.lerp(16, pipX + 12, pk), v.lerp(kTop - 30, kTop - 26, pk) - Math.sin(pk * Math.PI) * 18, 0.8);
      else pw6Food(v, 'apple', pipX + 12 - 4 * charge, kTop - 26 - 4 * charge, 0.8);
    }
    if (k > 0.03 && k < 0.16) { // the charge ring
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,26,54,0.35)'; v.circle(pipX, kTop - 12, 17); ctx.stroke();
      ctx.strokeStyle = charge >= 1 ? v.c.gold : v.c.pip; ctx.beginPath(); ctx.arc(pipX, kTop - 12, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge); ctx.stroke();
    }
    // Bo with the basket on top; the apple rides in it, then flies into Munch's mouth
    v.hero(1, boX, boY, { face: boFace, mood: happy ? 'joy' : k > 0.24 && k < 0.34 ? 'wow' : 'happy' });
    const inBasket = k >= 0.3 && k < 0.5;
    if (inBasket) pw6Food(v, 'apple', boX, rimY - 3, 0.8);
    pw6Basket(v, boX, rimY);
    if (k > 0.16 && k < 0.3) pw6Food(v, 'apple', fx, fy, 0.9, t * 9);
    if (toss > 0 && toss < 1) pw6Food(v, 'apple', v.lerp(boX, mX - 7, toss), v.lerp(rimY - 3, gy - 34, toss) - Math.sin(toss * Math.PI) * 22, 0.8, t * 9);
    // words and the happy end
    if (k > 0.27 && k < 0.36) v.label('Catch!', boX, rimY - 22, 14, '#fff');
    if (k > 0.56 && k < 0.8) v.label('YUM!', mX - 4, gy - 120 - v.ease.out(v.seg(k, 0.56, 0.64)) * 6, 18, v.c.gold);
    if (fed && k < 0.84) {
      v.heart(mX - 40, gy - 82 - v.seg(k, 0.58, 0.84) * 16, 6 * v.seg(k, 0.58, 0.62));
      v.star(v.W / 2 + 30, 40 - v.ease.back(v.seg(k, 0.6, 0.68)) * 6, 12 * v.ease.back(v.seg(k, 0.6, 0.68)) * (1 - v.seg(k, 0.8, 0.84)));
    }
    v.confetti(mX - 20, gy - 70, v.seg(k, 0.57, 0.82));
  },
  draw(v, t) { pw6Loop(v, t, 7, 0.25, (tt, part) => this.scene(v, tt, part)); },
});

/* ---- 6-2 Tug of War ---- */
// the frog lands on the drum for every BOOM; Pip pulls in time, sends a whip down the rope, and Bo's whole crew flies into the mud
definePreview('Tug of War', {
  blurb: 'Pull on the drum\'s BOOM! Three perfect pulls send a whip down the rope.',
  loop: 7, still: 4.35,
  draw(v, t) {
    const ctx = v.ctx, k = t / 7, gy = 132, mid = 160, half = 44, kinds = [['bunny', 'duck'], ['pig', 'cat']];
    pvScene(v, 'tug62', c => {
      c.save(); c.scale(1 / 3, 1 / 3); SCENES.tugfair.sky(c, 960, 540, Brush.rng(11)); Brush.cloud(c, 170, 130, 230, {}, 4); Brush.cloud(c, 800, 170, 260, {}, 9); c.restore();
      c.save(); c.translate(mid, gy); c.scale(0.44, 0.44); TUGart.set(c, 'fair');
      for (const [x, y, kind, side] of TUGart.seats('fair')) { c.save(); c.translate(x, y); c.scale(0.72, 0.72); c.translate(0, 0); if (side) c.scale(-1, 1); YARD.critter(c, kind, { scarf: side ? '#4f86e8' : '#ff7a3c', mood: 'happy' }); c.restore(); }
      TUGart.wall(c, 'fair'); TUGart.ground(c, 'fair');
      c.fillStyle = '#4a2b14'; c.beginPath(); c.moveTo(-70, -2); c.lineTo(70, -2); c.bezierCurveTo(66, 34, 50, 40, 32, 40); c.lineTo(-32, 40); c.bezierCurveTo(-50, 40, -66, 34, -70, -2); c.fill(); c.restore();
    });
    const beats = [0.1, 0.24, 0.38, 0.5, 0.62], last = beats.reduce((m, b) => (k >= b ? b : m), -1), hit = (k - last) * 7, nxt = beats.find(b => b > k), prev = last < 0 ? -0.04 : last;
    const ease = b => v.ease.out(v.seg(k, b, b + 0.045)), whip = v.seg(k, 0.38, 0.47), won = k > 0.62, back = v.seg(k, 0.94, 1), fly = v.seg(k, 0.62, 0.72);
    const ro = (6 * ease(0.1) * (1 - ease(0.24)) - 7 * ease(0.24) - 6 * ease(0.38) - 9 * v.ease.out(v.seg(k, 0.45, 0.5)) - 14 * ease(0.62)) * (1 - back) + Math.sin(t * Math.PI * 4) * 0.8, e = hit < 0.5 && last > 0 ? 1 - hit / 0.5 : 0;
    // the drum and the frog
    const sq = hit < 0.16 ? 1 - hit / 0.16 : 0, u = nxt ? v.seg(k, prev, nxt) : v.phase(t, 0.7), hop = 4 * (nxt ? 23 : 8) * u * (1 - u), at = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
    at(mid, gy - 3, 0.46, () => { ctx.scale(1 + sq * 0.05, 1 - sq * 0.09); TUGart.drum(ctx); });
    at(mid, gy - 24 + sq * 1.4 - hop, 0.5, () => YARD.critter(ctx, 'frog', { mood: sq > 0 || won ? 'joy' : 'happy', arms: hop > 7 ? [[-20, -28], [22, -29]] : [[-17, -10], [18, -10]], scarf: '#ffd34a' }));
    if (hit < 0.35 && last > 0) { ctx.save(); ctx.globalAlpha *= 1 - hit / 0.35; ctx.strokeStyle = '#fff1c9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(mid, gy - 22, 20 + hit * 85, 4.5 + hit * 20, 0, 0, 6.3); ctx.stroke(); v.label('BOOM', mid, gy - 8, 12, '#fff1c9'); ctx.restore(); }
    // the mud in front
    const mud = 31, wave = x => gy + 1 + Math.sin(x * 0.2 + t * Math.PI * 2) * 0.5; const g = ctx.createLinearGradient(0, gy, 0, gy + 17); g.addColorStop(0, '#a8713e'); g.addColorStop(0.35, '#6b4322'); g.addColorStop(1, '#3d2210');
    const pit = () => { ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mid - mud, gy); for (let x = -mud + 3; x < mud; x += 4) ctx.lineTo(mid + x, wave(x)); ctx.lineTo(mid + mud, gy); ctx.bezierCurveTo(mid + mud - 2, gy + 15, mid + mud - 9, gy + 17.5, mid + 14, gy + 17.5); ctx.lineTo(mid - 14, gy + 17.5); ctx.bezierCurveTo(mid - mud + 9, gy + 17.5, mid - mud + 2, gy + 15, mid - mud, gy); ctx.fill(); ctx.strokeStyle = 'rgba(255,226,180,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -mud + 2; x < mud; x += 4) ctx.lineTo(mid + x, wave(x)); ctx.stroke(); };
    // the teams
    const hand = d => mid + ro + d * half, trip = k > 0.46 && !won, boX = d => hand(1) + 8 + d;
    kinds[0].forEach((kind, i) => at(hand(-1) - 26 - i * 21, gy - (won && back === 0 ? Math.abs(Math.sin((t + i * 0.2) * 7)) * 7 : 0), 0.45, () => YARD.critter(ctx, kind, { scarf: '#ff7a3c', lean: won ? 0 : -(0.14 + 0.3 * e), mood: won ? 'joy' : e > 0.3 ? 'strain' : 'happy', arms: won ? [[-19, -33], [21, -33]] : [[13, -13], [20, -13]] })));
    kinds[1].forEach((kind, i) => {
      const f = v.seg(k, 0.65 + i * 0.045, 0.76 + i * 0.045), x0 = mid + 28 + 26 + i * 21, tx = mid + (i ? 12 : -14), bk = back > 0; if (f > 0 && f < 1) at(v.lerp(x0, tx, f), gy - Math.sin(f * Math.PI) * 34 + f * 6 - 7, 0.45, () => { ctx.rotate(-f * 6.3); ctx.translate(0, 15); ctx.scale(-1, 1); YARD.critter(ctx, kind, { scarf: '#4f86e8', mood: 'scared', arms: [[-19, -33], [21, -33]] }); });
      else at(f >= 1 && !bk ? tx : hand(1) + 26 + i * 21, f >= 1 && !bk ? gy + 7 : gy, 0.45, () => { ctx.scale(-1, 1); YARD.critter(ctx, kind, { scarf: '#4f86e8', lean: f >= 1 ? 0 : trip ? 0.4 : -(0.14 + 0.2 * e), mood: f >= 1 && !bk ? 'dizzy' : trip ? 'scared' : e > 0.3 ? 'strain' : 'happy', mud: f >= 1 && !bk ? 1 : 0, arms: f >= 1 && !bk ? [[-17, -10], [17, -9]] : [[13, -13], [20, -13]] }); });
    });
    v.hero(0, hand(-1) - 8, gy + (won && back === 0 ? v.hop(v.phase(t, 0.45), 11) : 0), { s: 0.95, face: 1, rot: won ? 0 : -0.16 - 0.24 * e, mood: won ? 'joy' : 'grit' });
    const bf = won ? fly : 0; v.hero(1, won && !back ? v.lerp(mid + 30, mid + 1, bf) : boX(0), won && !back ? gy + 8 * bf - Math.sin(bf * Math.PI) * 14 : gy, { s: 0.95, face: -1, rot: won ? -0.9 * Math.sin(bf * Math.PI) : trip ? -0.55 : 0.16 + 0.2 * e, shadow: !won, mood: won ? 'dizzy' : trip ? 'wow' : 'grit' });
    pit();
    for (const [a, x] of [[0.7, 1], [0.76, -14], [0.805, 12]]) { const q = v.seg(k, a, a + 0.09); if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const an = -2.7 + i * 0.28; v.fillCircle(mid + x + Math.cos(an) * 26 * q, gy - 2 + Math.sin(an) * 34 * q + 30 * q * q, 2.6 * (1 - q) + 0.5, i & 1 ? '#8a5a30' : '#6b4322'); } }
    // the rope, with the whip's wave running along it
    const y0 = gy - 6, rx = x => { const d = x - v.lerp(hand(-1), hand(1) + 30, whip); return whip > 0 && whip < 1 ? -15 * Math.exp(-d * d / 90) : 0; }, x0 = hand(-1) - 52, x1 = won && !back ? mid + 34 : hand(1) + 52, run = () => { ctx.beginPath(); for (let x = x0; x <= x1; x += 2) ctx.lineTo(x, won && !back && x > mid - mud ? gy - 1 : y0 + rx(x)); ctx.stroke(); };
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#4c2f20'; ctx.lineWidth = 4.2; run(); ctx.strokeStyle = '#d8a865'; ctx.lineWidth = 2.6; run();
    const bx = won && !back ? hand(-1) + 26 : mid + ro; ctx.fillStyle = '#8c1f1a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx + d * 8, y0 - 5); ctx.lineTo(bx + d * 8, y0 + 4.5); ctx.fill(); ctx.fillStyle = '#ff6a58'; ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx + d * 6.8, y0 - 3.6); ctx.lineTo(bx + d * 6.8, y0 + 3.2); ctx.lineTo(bx, y0); ctx.lineTo(bx + d * 4, y0 + 11); ctx.lineTo(bx + d, y0 + 9); ctx.fill(); ctx.fillStyle = '#8c1f1a'; }
    if (hit < 0.6 && last === 0.24) v.label('Perfect!', hand(-1) - 8, gy - 38, 12, '#ffe08a'); if (whip > 0 && k < 0.5) v.label('WHIP!', hand(-1) + 4, gy - 40, 15, '#ffe08a'); if (k > 0.7 && k < 0.82) v.label('SPLASH!', mid, gy - 62, 18, '#fff1c9'); if (k > 0.7) v.confetti(hand(-1), gy - 50, v.seg(k, 0.7, 0.92));
  },
});

/* ---- 6-3 Train Tracks (top-down, 20 px cells) ---- */
// a piece of wooden track along a segment: { x1, y1, x2, y2 } or an arc { cx, cy, r, a0, a1, ccw }
function pw6TrackPath(ctx, g, off) {
  if (g.r == null) {
    const d = Math.hypot(g.x2 - g.x1, g.y2 - g.y1) || 1, nx = -(g.y2 - g.y1) / d * off, ny = (g.x2 - g.x1) / d * off;
    ctx.moveTo(g.x1 + nx, g.y1 + ny); ctx.lineTo(g.x2 + nx, g.y2 + ny);
  } else { ctx.moveTo(g.cx + Math.cos(g.a0) * (g.r + off), g.cy + Math.sin(g.a0) * (g.r + off)); ctx.arc(g.cx, g.cy, g.r + off, g.a0, g.a1, g.ccw); }
}
function pw6Track(v, g, o = {}) {
  const ctx = v.ctx;
  ctx.save(); ctx.lineCap = 'butt';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.ghost) { // a dotted square still to build
    ctx.beginPath(); pw6TrackPath(ctx, g, 0); ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(255,140,40,' + (0.35 + 0.2 * Math.sin(v.t * 8)) + ')'; ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.beginPath(); pw6TrackPath(ctx, g, -5.5); pw6TrackPath(ctx, g, 5.5);
    ctx.strokeStyle = 'rgba(150,70,10,0.8)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); return;
  }
  ctx.beginPath(); pw6TrackPath(ctx, g, 0);
  ctx.strokeStyle = '#a8743f'; ctx.lineWidth = 13; ctx.stroke();
  ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); pw6TrackPath(ctx, g, -2.7); pw6TrackPath(ctx, g, 2.7);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}
// a station hut (trainDrawHut) in a 20 px cell at (x, y), roof in the station's colour
function pw6Hut(v, x, y, col) {
  const ctx = v.ctx;
  ctx.fillStyle = 'rgba(28,26,54,0.16)'; ctx.fillRect(x + 3, y + 17, 18, 4);
  ctx.fillStyle = '#fff6e6'; ctx.fillRect(x + 2, y + 8, 16, 12); ctx.strokeStyle = '#d6c3a0'; ctx.lineWidth = 1.2; ctx.strokeRect(x + 2, y + 8, 16, 12);
  ctx.fillStyle = col; v.rr(x + 7, y + 13, 6, 7, 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 1, y + 9); ctx.lineTo(x + 21, y + 9); ctx.lineTo(x + 10, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(28,26,54,0.45)'; ctx.stroke();
}
// the castle icon (trainIcon 'castle'), size s px
function pw6Castle(v, x, y, s) {
  const ctx = v.ctx, u = s / 16;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
  ctx.fillStyle = '#9a6bff'; ctx.strokeStyle = '#5b3ab8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-5.5, 7); ctx.lineTo(-5.5, -4.5); ctx.lineTo(-3.5, -4.5); ctx.lineTo(-3.5, -2.5); ctx.lineTo(-1, -2.5); ctx.lineTo(-1, -4.5); ctx.lineTo(1, -4.5);
  ctx.lineTo(1, -2.5); ctx.lineTo(3.5, -2.5); ctx.lineTo(3.5, -4.5); ctx.lineTo(5.5, -4.5); ctx.lineTo(5.5, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3b2470'; ctx.beginPath(); ctx.moveTo(-1.8, 7); ctx.lineTo(-1.8, 3); ctx.arc(0, 3, 1.8, Math.PI, 0); ctx.lineTo(1.8, 7); ctx.closePath(); ctx.fill();
  v.line(0, -4.5, 0, -8.5, v.c.ink, 1);
  ctx.fillStyle = '#ff5a6e'; ctx.beginPath(); ctx.moveTo(0, -8.5); ctx.lineTo(4, -7.3); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// the cow icon (trainIcon 'cow'), size s px
function pw6Cow(v, x, y, s) {
  const ctx = v.ctx, u = s / 16;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
  ctx.fillStyle = '#f2b8c6'; ctx.beginPath(); ctx.ellipse(-6.5, -3.5, 2.6, 1.7, -0.5, 0, Math.PI * 2); ctx.ellipse(6.5, -3.5, 2.6, 1.7, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -0.5, 5.6, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = v.c.ink; ctx.beginPath(); ctx.ellipse(-2.4, -3.6, 2.4, 2, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9bb3'; ctx.beginPath(); ctx.ellipse(0, 3.2, 4.2, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  v.fillCircle(-1.5, 3.2, 0.8, v.c.ink); v.fillCircle(1.5, 3.2, 0.8, v.c.ink); v.fillCircle(2.4, -1.6, 0.9, v.c.ink);
  ctx.restore();
}
// a station's badge (trainBadge): a white disc in the station's colour with its icon
function pw6Badge(v, x, y, r, col, icon) {
  const ctx = v.ctx;
  v.fillCircle(x, y, r, '#fff'); ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, r * 0.23); v.circle(x, y, r - 0.5); ctx.stroke();
  if (icon === 'cow') pw6Cow(v, x, y, r * 1.35); else pw6Castle(v, x, y, r * 1.35);
}
// a bunny passenger's head (trainAnimal 'bunny')
function pw6Bunny(v, x, y, s = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(28,26,54,0.55)'; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(-3, -8, 2.2, 5.5, -0.15, 0, Math.PI * 2); ctx.ellipse(3, -8, 2.2, 5.5, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb3c7'; ctx.beginPath(); ctx.ellipse(-3, -8, 1, 3.6, -0.15, 0, Math.PI * 2); ctx.ellipse(3, -8, 1, 3.6, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; v.circle(0, 0, 7); ctx.fill(); ctx.stroke();
  v.fillCircle(-2.5, -1, 1.1, v.c.ink); v.fillCircle(2.5, -1, 1.1, v.c.ink); v.fillCircle(0, 1.8, 1.2, '#ff8fab');
  ctx.restore();
}
// one train car (trainDrawTrain) centred at (x, y), heading ang; kind 0 engine, 1 coach, 2 track wagon
function pw6Car(v, kind, x, y, ang) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(0.8, 0.8);
  if (kind === 0) {
    ctx.fillStyle = '#d23a3a'; v.rr(-12, -9, 24, 18, 6); ctx.fill();
    ctx.fillStyle = '#a82d2d'; v.rr(-12, -9, 9, 18, 5); ctx.fill();
    ctx.fillStyle = '#f2c14e'; ctx.fillRect(-2, -9, 3, 18); v.circle(3.5, 0, 2.5); ctx.fill();
    v.fillCircle(7.5, 0, 3.8, v.c.ink); v.fillCircle(7.5, 0, 2, '#5a5a6a');
    ctx.fillStyle = v.c.ink; v.rr(10.5, -7, 2.5, 14, 1); ctx.fill();
    ctx.strokeStyle = '#8f2424'; ctx.lineWidth = 1.5; v.rr(-12, -9, 24, 18, 6); ctx.stroke();
  } else if (kind === 1) {
    ctx.fillStyle = '#f6ecd2'; v.rr(-12, -9, 24, 18, 6); ctx.fill(); ctx.strokeStyle = '#c9b98f'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#2fb3a8'; v.rr(-10, -6.5, 20, 13, 4); ctx.fill();
  } else {
    ctx.fillStyle = '#b57a45'; v.rr(-12, -9, 24, 18, 5); ctx.fill();
    ctx.fillStyle = '#7d4f28'; v.rr(-9.5, -6.5, 19, 13, 2.5); ctx.fill();
    ctx.fillStyle = '#e0b07a'; for (let i = 0; i < 3; i++) { v.rr(-7.5, -5 + i * 3.7, 15, 2.8, 1.3); ctx.fill(); }
  }
  ctx.restore();
}

// 6-3: Pip lays the missing track, Bo flips the lever, and the bunny rides home to the castle
definePreview('Train Tracks', {
  blurb: 'One lays track for the train, one flips levers to take everyone home.',
  loop: 7.5, still: 1.12,
  // the route: along y 130, a curve at the junction (cell centre 210, 130), then up x 210; returns {x, y, ang}
  pos(s) {
    if (s < 300) return { x: s - 100, y: 130, ang: 0 };
    const L = Math.PI * 5;
    if (s < 300 + L) { const u = (s - 300) / L, a = Math.PI / 2 * (1 - u); return { x: 200 + 10 * Math.cos(a), y: 120 + 10 * Math.sin(a), ang: -u * Math.PI / 2 }; }
    return { x: 210, y: 120 - (s - 300 - L), ang: -Math.PI / 2 };
  },
  scene(v, t, part = 3) {
    const ctx = v.ctx, k = t / 7.5, ty = 130, jx = 210;
    if (part & 1) {
      // the play rug with its soft checker, hedges and trees
      ctx.fillStyle = '#8fd16f'; ctx.fillRect(0, 0, v.W, v.H);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let y = 0; y < 9; y += 2) for (let x = (y / 2) % 2 ? 2 : 0; x < 16; x += 4) ctx.fillRect(x * 20, y * 20, 40, 40);
      for (const [x, y, r] of [[30, 30, 12], [92, 58, 10], [150, 22, 11], [290, 76, 12], [40, 168, 10], [130, 170, 9], [300, 20, 9], [20, 100, 9]]) {
        v.fillCircle(x + 2, y + 4, r, 'rgba(28,26,54,0.16)'); v.fillCircle(x, y, r, '#3f8f5c'); v.fillCircle(x - 3, y - 3, r * 0.55, '#5cb87a');
      }
      // the built line and the line up to the castle
      pw6Track(v, { x1: -10, y1: ty, x2: 160, y2: ty });
      pw6Track(v, { x1: jx, y1: ty - 10, x2: jx, y2: -10 });
      // stations with their badges (like the level's): the Farm down the straight line, the Castle up the curve
      pw6Hut(v, 280, 140, '#c8553d'); pw6Badge(v, 290, 168, 8, '#c8553d', 'cow');
      pw6Hut(v, 224, 22, '#9a6bff'); pw6Badge(v, 234, 13, 8, '#9a6bff', 'castle');
      ctx.fillStyle = '#d8d4cc'; ctx.fillRect(222, 44, 18, 5);
    }
    if (!(part & 2)) return;
    // the two dotted squares that Pip lays, the junction and its two ways
    const lay = [v.seg(k, 0.06, 0.09), v.seg(k, 0.17, 0.2)];
    for (let i = 0; i < 2; i++) {
      const g = { x1: 160 + i * 20, y1: ty, x2: 180 + i * 20, y2: ty };
      if (lay[i] <= 0) pw6Track(v, g, { ghost: true });
      else { const p = 1 + 0.35 * Math.sin(lay[i] * Math.PI); ctx.save(); ctx.translate(170 + i * 20, ty); ctx.scale(p, p); ctx.translate(-170 - i * 20, -ty); pw6Track(v, g); ctx.restore(); }
    }
    const flip = v.ease.inOut(v.seg(k, 0.12, 0.16)), east = { x1: 200, y1: ty, x2: 330, y2: ty };
    const curve = { cx: 200, cy: 120, r: 10, a0: Math.PI / 2, a1: 0, ccw: true };
    pw6Track(v, east, { alpha: 1 - 0.45 * flip });
    pw6Track(v, curve, { alpha: 0.55 + 0.45 * flip });
    // the chevron on the junction slides from the straight leg to the curve
    {
      const a = -flip * Math.PI / 4, cx = 207 + 3 * flip, cy = ty - 4 * flip;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-2.5, -3.5); ctx.lineTo(1.5, 0); ctx.lineTo(-2.5, 3.5);
      ctx.strokeStyle = 'rgba(28,26,54,0.35)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
    }
    // the lever and its lamp (red cross, then a green check)
    {
      const lx = 236, ly = 150, a = (-25 + 50 * flip) * Math.PI / 180 * -1;
      ctx.save(); ctx.setLineDash([3, 3]); v.line(lx, ly, jx, ty, 'rgba(28,26,54,0.25)', 1.5); ctx.restore();
      ctx.save(); ctx.translate(lx, ly + 5); ctx.scale(1.35, 1.35); ctx.translate(-lx, -ly - 5); // a bit bigger than life, to read on a card
      ctx.fillStyle = '#8a5a2b'; v.rr(lx - 6, ly + 3, 12, 6, 2); ctx.fill();
      const hx = lx + Math.sin(a) * 11, hy = ly + 5 - Math.cos(a) * 11;
      v.line(lx, ly + 5, hx, hy, v.c.ink, 2.5); v.fillCircle(hx, hy, 3.5, '#e04040');
      const px = lx - 12, py = ly - 4, green = flip > 0.5, pulse = 1 + 0.5 * Math.sin(v.seg(k, 0.14, 0.2) * Math.PI);
      v.line(px, ly + 7, px, py, '#4a4a5a', 2);
      v.fillCircle(px, py, 8 * pulse, green ? 'rgba(60,207,90,0.3)' : 'rgba(255,74,74,0.3)');
      v.fillCircle(px, py, 5, green ? '#3ccf5a' : '#ff4a4a'); ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.3; v.circle(px, py, 5); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
      if (green) { ctx.moveTo(px - 2.3, py); ctx.lineTo(px - 0.5, py + 2); ctx.lineTo(px + 2.5, py - 2.1); }
      else { ctx.moveTo(px - 2, py - 2); ctx.lineTo(px + 2, py + 2); ctx.moveTo(px + 2, py - 2); ctx.lineTo(px - 2, py + 2); }
      ctx.stroke(); ctx.restore();
    }
    // the train: rolls up to the gap, goes on once it's built, turns at the junction and stops at the castle
    const sStop = 300 + Math.PI * 5 + 80 + 21;
    const s = k < 0.17 ? v.lerp(150, 248, v.ease.out(v.seg(k, 0, 0.17))) : v.lerp(248, sStop, v.ease.inOut(v.seg(k, 0.21, 0.56)));
    const cars = [0, 1, 2].map(i => this.pos(s - i * 21));
    for (const p of cars) { ctx.fillStyle = 'rgba(28,26,54,0.18)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 3, 11, 9, 0, 0, Math.PI * 2); ctx.fill(); }
    v.line(cars[0].x, cars[0].y, cars[1].x, cars[1].y, v.c.ink, 2); v.line(cars[1].x, cars[1].y, cars[2].x, cars[2].y, v.c.ink, 2);
    for (let i = 2; i >= 0; i--) pw6Car(v, i, cars[i].x, cars[i].y, cars[i].ang);
    if (k < 0.5 && k > 0.03) for (let q = 0; q < 3; q++) { // steam
      const f = v.phase(t, 0.6, q / 3); ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - f)) + ')';
      v.circle(cars[0].x - Math.cos(cars[0].ang) * 10 * f + 3, cars[0].y - Math.sin(cars[0].ang) * 10 * f - 6 * f, 3 + 4 * f); ctx.fill();
    }
    // the bunny: rides in the coach with a castle in its bubble, hops off at the castle
    const hopK = v.seg(k, 0.58, 0.66), c = cars[1];
    if (hopK <= 0) {
      pw6Bunny(v, c.x, c.y - 2, 0.9);
      const sa = Math.abs(Math.sin(c.ang)), bx = c.x - 22 * sa, by = c.y - 22 * (1 - sa) - 8 * sa;
      ctx.fillStyle = '#fff'; v.rr(bx - 12, by - 10, 24, 20, 7); ctx.fill(); ctx.strokeStyle = '#9a6bff'; ctx.lineWidth = 2; ctx.stroke();
      pw6Castle(v, bx, by, 14);
    } else {
      const bx = v.lerp(c.x, 231, hopK), by = v.lerp(c.y - 2, 54, hopK) - Math.sin(hopK * Math.PI) * 16;
      pw6Bunny(v, bx, by + (hopK >= 1 ? -Math.abs(Math.sin(t * 9)) * 3 : 0), 0.9 + 0.35 * hopK);
      if (hopK >= 1 && k < 0.9) v.heart(246, 46 - v.seg(k, 0.66, 0.9) * 10, 5);
    }
    // Pip (builder: hard hat, track pieces on the head) and Bo (switcher: conductor's cap)
    const happy = k > 0.64 && k < 0.92;
    const walk = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.3), 3) : 0);
    let pipX = v.lerp(150, 170, v.ease.inOut(v.seg(k, 0.0, 0.06))), pipY = ty - 5;
    if (k > 0.09) pipX = v.lerp(170, 190, v.ease.inOut(v.seg(k, 0.09, 0.14)));
    if (k > 0.2) { const m = v.ease.inOut(v.seg(k, 0.2, 0.26)); pipX = v.lerp(190, 168, m); pipY = v.lerp(ty - 5, 96, m); }
    if (k > 0.92) { const m = v.ease.inOut(v.seg(k, 0.92, 1)); pipX = v.lerp(168, 150, m); pipY = v.lerp(96, ty - 5, m); }
    pipY += walk(0, 0.06) + walk(0.09, 0.14) + walk(0.2, 0.26) + (happy ? v.hop(v.phase(t, 0.5), 8) : 0);
    const carry = k < 0.075 ? 2 : k < 0.185 ? 1 : k > 0.95 ? 2 : 0;
    v.hero(0, pipX, pipY, { face: 1, mood: happy ? 'joy' : 'happy' });
    ctx.fillStyle = '#ffcf33'; ctx.strokeStyle = '#b88a00'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(pipX, pipY - 23, 9, 7, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    v.rr(pipX - 11, pipY - 24, 22, 3, 1.5); ctx.fill(); ctx.stroke();
    for (let i = 0; i < carry; i++) { ctx.fillStyle = '#e0b07a'; ctx.strokeStyle = '#a8743f'; ctx.lineWidth = 1; v.rr(pipX - 8, pipY - 37 - 5 * i, 16, 4, 2); ctx.fill(); ctx.stroke(); }
    const press = v.seg(k, 0.11, 0.16), boX = 256, boY = 162 + (happy ? v.hop(v.phase(t, 0.5, 0.25), 8) : 0);
    v.hero(1, boX - 4 * Math.sin(press * Math.PI), boY, { face: -1, sq: 0.15 * Math.sin(press * Math.PI), mood: happy ? 'joy' : 'happy' });
    ctx.fillStyle = '#2b3a6b'; v.rr(boX - 8 - 4 * Math.sin(press * Math.PI), boY - 30, 16, 7, 3); ctx.fill();
    ctx.beginPath(); ctx.ellipse(boX - 6 - 4 * Math.sin(press * Math.PI), boY - 23, 6, 2, 0, 0, Math.PI * 2); ctx.fill();
    v.fillCircle(boX - 2 - 4 * Math.sin(press * Math.PI), boY - 27, 1.6, '#f2c14e');
    // words and the happy end
    if (k > 0.06 && k < 0.24) v.label('+1', 170 + (k > 0.17 ? 20 : 0), ty + 18 - v.seg(k, k > 0.17 ? 0.17 : 0.06, k > 0.17 ? 0.23 : 0.12) * 8, 13, '#fff');
    if (k > 0.12 && k < 0.24) v.label('Click!', 240, 122, 13, '#fff');
    if (k > 0.15 && k < 0.21) v.label('Toot!', cars[0].x - 6, ty + 20, 12, '#fff');
    v.star(270, 26 - v.ease.back(v.seg(k, 0.66, 0.74)) * 4, 11 * v.ease.back(v.seg(k, 0.66, 0.74)) * (1 - v.seg(k, 0.88, 0.92)));
    v.confetti(230, 40, v.seg(k, 0.65, 0.9));
  },
  draw(v, t) { pw6Loop(v, t, 7.5, 0.5, (tt, part) => this.scene(v, tt, part)); },
});

/* ---- 6-4 Sumo Bounce ---- */
// a sumo ball at (x, y), radius r, painted with the level's own pieces (SUMOart, POOL)
function pw6Ball(v, id, x, y, r, o = {}) {
  const c = v.ctx, k = r / 30, sq = o.sq || 0, m = o.mood || 'happy'; c.save(); c.globalAlpha *= o.alpha === undefined ? 1 : o.alpha; c.translate(x, y); c.scale(1 + sq, 1 - sq); c.scale(k, k);
  const ring = front => { if (!o.float) return; c.save(); c.translate(0, 9); c.scale(1.42, 1.42); POOL.ring(c, '#ff5f6d', front, 27); c.restore(); }; ring(false); SUMOart.top(c, id); SUMOart.ball(c, id, false); c.save(); c.rotate(o.spin || 0); SUMOart.seams(c, id); c.restore(); SUMOart.belt(c, id); ring(true);
  const f = o.face || 1, ink = '#241a33'; for (const s of [-1, 1]) { const ex = s * 9 + f * 4; if (m === 'joy') { c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(ex, -7, 5, 3.5, 5.9); c.stroke(); } else if (m === 'out') { c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 4, -13); c.lineTo(ex + 4, -5); c.moveTo(ex + 4, -13); c.lineTo(ex - 4, -5); c.stroke(); } else { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(ex, -9, 6.6, m === 'grit' ? 5.6 : 8, 0, 0, 6.3); c.fill(); c.fillStyle = ink; circleOn(c, ex + f * 2, -8, m === 'wow' ? 2.4 : 3.8); c.fill(); if (m === 'grit') { c.strokeStyle = ink; c.lineWidth = 3.4; c.beginPath(); c.moveTo(ex - s * 6, -13); c.lineTo(ex + s * 7, -18); c.stroke(); } } }
  c.fillStyle = m === 'joy' || m === 'wow' ? '#7a2a3a' : ink; c.beginPath(); c.ellipse(f * 3, 3, m === 'joy' ? 6 : m === 'wow' ? 4 : 4.4, m === 'joy' ? 5 : m === 'wow' ? 5 : 1.6, 0, 0, 6.3); c.fill();
  for (const h of o.hands || [[-30, 4], [30, 4]]) { c.fillStyle = id ? '#182a66' : '#701a17'; circleOn(c, h[0], h[1], 9.6); c.fill(); c.fillStyle = id ? '#7faaf4' : '#ff9470'; circleOn(c, h[0], h[1], 7.4); c.fill(); }
  c.restore(); if (o.charge > 0) { c.strokeStyle = 'rgba(20,16,34,0.45)'; c.lineWidth = 4; circleOn(c, x, y, r + 7); c.stroke(); c.strokeStyle = o.charge >= 1 ? '#ffd34a' : id ? v.c.bo : v.c.pip; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r + 7, -1.571, -1.571 + 6.283 * o.charge); c.stroke(); }
}
// Bo rolls at Pip, Pip charges up and boings Bo into the pool; the swim ring pops Bo back up, and the mat rocks with the splash
definePreview('Sumo Bounce', {
  blurb: 'Boing the other ball off the mat. The mat tips, jets blow, and an octopus wants its hat back!',
  loop: 7, still: 3.35,
  draw(v, t) {
    const c = v.ctx, k = t / 7, wy = 142, sc = 0.44, X = 160, r = 12, R = 700, hw = 280;
    pvScene(v, 'sumo64', q => { q.save(); q.scale(1 / 3, 1 / 3); SCENES.sumogarden.sky(q, 960, 540, Brush.rng(11)); Brush.cloud(q, 210, 170, 300, {}, 4); Brush.cloud(q, 560, 130, 220, {}, 7); Brush.cloud(q, 880, 230, 260, {}, 9); q.restore(); q.save(); q.translate(X, wy); q.scale(sc, sc); for (let i = 0; i < 9; i++) Brush.tree(q, -370 + i * 92, -4, 120 + i % 3 * 30, { leaf: ['#5fae52', '#74bd55', '#4c9f56'][i % 3] }, i + 3, ['oak', 'birch', 'poplar'][i % 3]); POOL.set.garden(q); for (const [x, y, kind, side, ring] of POOL.floats('garden')) if (!ring) { q.save(); q.translate(x, y); if (side) q.scale(-1, 1); YARD.critter(q, kind, { scarf: side ? '#4f86e8' : '#ff7a3c' }); q.restore(); } POOL.under.garden(q); q.restore(); });
    const hit = 0.4, fly = v.seg(k, hit, 0.56), wet = k > 0.56, up = v.seg(k, 0.64, 0.8), rock = wet ? Math.sin((k - 0.56) * 34) * 0.13 * Math.exp(-(k - 0.56) * 7) : 0, tip = (0.05 * v.seg(k, 0.2, 0.38) * (1 - v.seg(k, 0.44, 0.52)) + rock) * (1 - v.seg(k, 0.95, 1)), top = 86, pv = 96;
    const surf = lx => { const y = POOL.cap(lx, R) - pv; return [X + sc * (lx * Math.cos(tip) - y * Math.sin(tip)), top + sc * (pv + lx * Math.sin(tip) + y * Math.cos(tip))]; };
    // the floats under the mat, the mat
    for (let i = 2; i >= 0; i--) { c.save(); c.translate(X + tip * (i + 1) * 10, wy + 2 - i * 10); c.scale(sc, sc); SUMOart.tube(c, ['#3fb6ff', '#ffd34a', '#ff8fb0'][i], '#ffffff', 118 - i * 13); c.restore(); }
    c.save(); c.translate(X, top + pv * sc); c.rotate(tip); c.scale(sc, sc); c.translate(0, -pv); POOL.mat.garden(c); for (const s of [-1, 1]) { c.save(); c.translate(s * hw, POOL.cap(hw, R)); POOL.end.garden(c); c.restore(); } c.restore();
    // Pip: waits, charges, lets go
    const pl = v.lerp(v.lerp(-70, -110, v.seg(k, 0.12, 0.3)), 40, v.ease.out(v.seg(k, 0.36, 0.44))) - 110 * v.ease.inOut(v.seg(k, 0.84, 1)), ch = v.seg(k, 0.12, 0.34) * (k < 0.36 ? 1 : 0), [px, py] = surf(pl), joy = k > 0.44 && k < 0.8, hp = joy ? v.hop(v.phase(t, 0.5), 9) : 0, dash = k > 0.36 && k < 0.44;
    // Bo: rolls in, is hit, flies, splashes, pops up in a bubble and lands
    const bl = v.lerp(150, 2, v.ease.inOut(v.seg(k, 0.06, 0.36))), [bx0, by0] = surf(k < hit ? bl : 40), ex = 292, back = surf(150); let bx = bx0, by = by0 - r, mood = k > 0.3 ? 'grit' : 'happy', a = 1;
    if (k >= hit) { if (!wet) { bx = v.lerp(bx0, ex, fly); by = v.lerp(by0 - r, wy, fly) - Math.sin(fly * Math.PI) * 46; mood = 'wow'; } else if (up <= 0) { bx = ex; by = wy + 3 + Math.sin(t * 8); mood = 'out'; } else { bx = v.lerp(ex, back[0], up); by = v.lerp(wy, back[1] - r, up) - Math.sin(up * Math.PI) * 62; mood = 'happy'; a = up < 1 ? 0.8 : 1; } }
    pw6Ball(v, 0, px, py - r - hp, r, { float: true, mood: joy ? 'joy' : ch > 0 || dash ? 'grit' : 'happy', charge: ch, sq: ch * 0.12, spin: pl / 30, face: 1, hands: joy ? [[-30, -26], [30, -26]] : dash ? [[34, -10], [33, 10]] : ch > 0 ? [[-36, -4], [26, 6]] : null });
    if (dash) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; for (const d of [-6, 0, 6]) v.line(px - 16, py - r + d, px - 30 - (d ? 0 : 8), py - r + d, 'rgba(255,255,255,0.8)', 2); }
    pw6Ball(v, 1, bx, by, r, { float: k < 0.6 || k > 0.97, mood, spin: k < hit ? bl / 30 : (bx - 160) / 12, face: -1, alpha: a, hands: k >= hit && (!wet || (up > 0 && up < 1)) ? [[-31, -22 + Math.sin(t * 40) * 6], [31, -22 - Math.sin(t * 40) * 6]] : null });
    if (up > 0 && up < 1) { c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 1.6; v.circle(bx, by, r + 5); c.stroke(); c.fillStyle = 'rgba(190,232,255,0.22)'; c.fill(); }
    // the water in front
    const g = c.createLinearGradient(0, wy, 0, v.H); g.addColorStop(0, 'rgba(127,227,240,0.75)'); g.addColorStop(1, 'rgba(26,111,174,0.4)'); const wave = wet ? 3 * Math.exp(-(k - 0.56) * 8) : 0, f = x => wy + 2 + Math.sin(x * 0.07 + t * 1.795) * (0.8 + wave); c.fillStyle = g; c.beginPath(); c.moveTo(0, v.H); for (let x = 0; x <= v.W; x += 8) c.lineTo(x, f(x)); c.lineTo(v.W, v.H); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x <= v.W; x += 8) c.lineTo(x, f(x)); c.stroke();
    const s = v.seg(k, 0.56, 0.68); if (s > 0 && s < 1) for (let i = 0; i < 17; i++) { const an = -2.5 + i * 0.12, d = 20 + (i * 7 % 5) * 9; v.fillCircle(ex + Math.cos(an) * d * 1.5 * s, wy + Math.sin(an) * d * 2.2 * s + 74 * s * s, 3.2 * (1 - s) + 0.8, i & 1 ? '#ffffff' : '#a8ecff'); }
    if (k > hit && k < 0.5) { const q = v.seg(k, hit, 0.5); v.star(bx0 - 4, by0 - r, 15 * (1 - q)); v.label('BOING!', bx0, by0 - 46 - q * 8, 17, '#ffe08a'); } if (k > 0.57 && k < 0.7) v.label('SPLASH!', 276, wy - 40, 16, '#ffffff'); if (joy) v.confetti(px, py - 40, v.seg(k, 0.44, 0.74));
  },
});
