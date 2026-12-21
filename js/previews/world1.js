/* Pip & Bo - Level previews for World 1, Sunny Meadow (see js/previews/preview-core.js for how to write one). */
'use strict';

// 1-1: Bo holds a button so Pip gets through the gate, then Pip holds the far button so Bo gets through too
definePreview('Hold the Door', {
  blurb: 'Hold gates, a balloon and a windmill for each other, and outrun a giant hay bale.',
  loop: 6, still: 2.1,
  draw(v, t) {
    const gy = 150, k = t / 6, ctx = v.ctx, gx = 164, bA = 70, bB = 228, door = 292;
    v.backdrop(gy);
    // who stands on which button
    const boRun = v.ease.inOut(v.seg(k, 0.5, 0.7)), pipRun = v.ease.inOut(v.seg(k, 0.2, 0.42));
    const boX = k < 0.5 ? v.lerp(30, bA, v.ease.inOut(v.seg(k, 0, 0.12))) : v.lerp(bA, door + 8, boRun);
    const pipX = k < 0.74 ? v.lerp(120, bB, pipRun) : v.lerp(bB, door - 12, v.ease.inOut(v.seg(k, 0.74, 0.84)));
    const onA = k > 0.12 && k < 0.5, onB = k > 0.42 && k < 0.74;
    const open = k < 0.12 ? 0 : k < 0.18 ? v.ease.out(v.seg(k, 0.12, 0.18)) : k < 0.74 ? 1 : 1 - v.seg(k, 0.74, 0.8);
    v.button(bA, gy, '#ffc53d', onA ? 1 : 0);
    v.button(bB, gy, '#ffc53d', onB ? 1 : 0);
    // the gate: gold bars that slide up into the stone wall above while a button is held
    ctx.save(); ctx.beginPath(); ctx.rect(gx - 14, 0, 28, gy); ctx.clip();
    ctx.fillStyle = '#ffc53d';
    for (let b = 0; b < 4; b++) { v.rr(gx - 11 + b * 6, gy - 54 - open * 46, 4, 54, 2); ctx.fill(); }
    ctx.restore();
    v.block(gx - 16, -4, 32, gy - 50, false);
    v.door(door, gy, k > 0.8 ? 1 : 0);
    const happy = k > 0.82;
    v.hero(1, boX, gy + (boRun > 0 && boRun < 1 ? v.hop(v.phase(t, 0.36), 5) : 0), { face: 1, sq: onA ? 0.12 : 0, mood: happy ? 'joy' : boRun > 0 && boRun < 1 ? 'grit' : 'happy' });
    v.hero(0, pipX, gy + (pipRun > 0 && pipRun < 1 ? v.hop(v.phase(t, 0.36), 5) : 0), { face: k > 0.42 && k < 0.74 ? -1 : 1, sq: onB ? 0.12 : 0, mood: happy ? 'joy' : pipRun > 0 && pipRun < 1 ? 'grit' : 'happy' });
    if (k > 0.14 && k < 0.36) v.bubble('Go!', bA, gy - 32);
    if (k > 0.47 && k < 0.66) v.bubble('Your turn!', bB, gy - 32);
    v.confetti(door, gy - 30, v.seg(k, 0.82, 1));
  },
});

// a padlock on a door with its feet at (x, y), fading out as it opens (k 0..1)
function pw1Lock(v, x, y, k = 0) {
  if (k >= 1) return;
  const ctx = v.ctx, cy = y - 14 - k * 10;
  ctx.save(); ctx.globalAlpha *= 1 - k;
  ctx.strokeStyle = v.c.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, cy - 4, 4.5, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = v.c.gold; v.rr(x - 7, cy - 4, 14, 11, 3); ctx.fill();
  v.fillCircle(x, cy + 1, 2, v.c.doorIn);
  ctx.restore();
}
// the game's big key (js/render.js drawKey), centred on (x, y)
function pw1Key(v, x, y, s = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  v.fillCircle(2, 0, 12, 'rgba(255,215,90,0.3)');
  ctx.fillStyle = v.c.gold; ctx.strokeStyle = v.c.goldDark; ctx.lineWidth = 2;
  v.circle(-4, 0, 5); ctx.fill(); ctx.stroke();
  ctx.fillRect(0, -1.8, 11, 3.6); ctx.fillRect(7, 1, 2.6, 4.5); ctx.fillRect(10.4, 1, 2, 3.4);
  v.fillCircle(-4, 0, 1.7, v.c.goldDark);
  ctx.restore();
}

// one of a level's own paintings, painted once and copied (key, box w x h, origin ox, oy), at x, y
function pwArt(v, key, w, h, ox, oy, paint, x, y, k = 1, rot = 0, sy = 1) {
  const sp = artSprite('pv' + key, w, h, ox, oy, paint), c = v.ctx, q = sp.width / (Math.ceil(ox * sp.width / w) / ox * w) || 1, f = w / sp.width * q;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k * sy); c.drawImage(sp, -ox, -oy, sp.width * f, sp.height * f); c.restore();
}

// 1-2: up the giant tree, one on the other's head, the chick on top and the cat below
definePreview('Boost Me Up', {
  blurb: 'Climb a giant apple tree on each other’s heads, with a huge cat right behind you.',
  loop: 6, still: 1.2,
  draw(v, t) {
    const c = v.ctx, beat = 3, u = v.phase(t, beat), step = 62, W1 = v.W, mid = W1 * 0.5;
    const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#6f8fc9'); g.addColorStop(0.45, '#f3cfa6'); g.addColorStop(1, '#ff9d63'); c.fillStyle = g; c.fillRect(0, 0, W1, v.H); v.sun(W1 - 52, 74); v.clouds(t);
    const sc = (Math.floor(t / beat) + v.ease.inOut(v.seg(u, 0.52, 0.86))) * step; // how far they have climbed
    for (let q = -1; q < 3; q++) pwArt(v, 'trunk', 420, 254, 210, 0, a => BMUart.trunk(a, 60 * T, 250, true), mid, q * 124 + (sc % 124), 0.62);
    for (const [x, y, k] of [[24, 30, 1], [W1 - 30, 150, 2], [14, 170, 3]]) pwArt(v, 'heap' + k, 420, 330, 210, 165, q => BMUart.leaves(q, 340, 250, k), x, ((y + sc) % 260) - 20, 0.36);
    const row = i => 108 - i * step + sc, side = i => (i & 1 ? 1 : -1);
    for (let i = Math.floor(t / beat) - 1; i < t / beat + 3; i++) pwArt(v, 'bough' + (i & 1), 290, 100, 35, 34, q => BMUart.bough(q, 220, side(i) < 0 ? 1 : -1, 5 + (i & 1)), mid + side(i) * 34 - 78, row(i), 0.7);
    // one hops on the other's head, up, then the ladder of friends goes on
    const i = Math.floor(t / beat), x0 = mid + side(i) * 40, x1 = mid + side(i + 1) * 40, y0 = row(i), y1 = row(i + 1), on = v.ease.out(v.seg(u, 0.1, 0.22)), up = v.seg(u, 0.34, 0.5), up2 = v.seg(u, 0.58, 0.8);
    let px = v.lerp(x0 - 24, x0, on), py = y0 - 25 * on - Math.sin(on * 3.14) * 12; if (up > 0) { px = v.lerp(x0, x1 - 20, up); py = v.lerp(y0 - 25, y1, up) - Math.sin(up * 3.14) * 24; }
    const bx = v.lerp(x0, x1 + 4, up2), by = v.lerp(y0, y1, up2) - Math.sin(up2 * 3.14) * 30;
    const cy = v.H - 14 - Math.abs(Math.sin(t * 2)) * 5; for (const s of [-1, 1]) pwArt(v, 'paw', 72, 220, 36, 48, BMUart.catPaw, mid + s * 62, cy - 18 + Math.sin(t * 4 + s) * 12, 0.5, s * 0.14);
    pwArt(v, 'cat', 280, 260, 140, 156, BMUart.catHead, mid, cy, 0.52); c.save(); c.translate(mid, cy); c.scale(0.52, 0.52); BMUart.catFace(c, { lx: side(i) * 0.4, ly: -0.8, open: 0.3 + 0.2 * Math.sin(t * 5), wide: 0.7, shut: 0, t }); c.restore();
    v.hero(1, bx, by, { face: side(i + 1), shadow: false, mood: 'grit' }); v.hero(0, px, py, { face: side(i + 1), shadow: false, mood: 'wow' });
    c.save(); c.translate(px, py - 27); c.scale(0.9, 0.9); BMUart.chick(c, t, up > 0 && up < 1 ? Math.sin(t * 30) * 0.7 : 0); c.restore();
  },
});

// 1-3: hopping along the painted stones while they swap colour, with the stone giant watching from behind
definePreview('Your Color, My Color', {
  blurb: 'Orange stones hold only Pip, blue ones hold only Bo. Wake a stone giant and slide home on a rainbow.',
  loop: 7.2, still: 1.1,
  draw(v, t) {
    const c = v.ctx, W1 = v.W, g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#333f80'); g.addColorStop(0.5, '#9c86ba'); g.addColorStop(1, '#ffcfae'); c.fillStyle = g; c.fillRect(0, 0, W1, v.H); v.clouds(t * 0.6);
    // the giant: awake, blinking, looking from one to the other
    const beat = 1.2, n = Math.floor(t / beat), u = v.phase(t, beat), gx = W1 * 0.5, gy = v.H + 26 + Math.sin(t * 1.4) * 2, k = 0.62;
    pwArt(v, 'giant', 480, 340, 240, 316, q => TCart.giant(q), gx, gy, k);
    c.save(); c.translate(gx, gy); c.scale(k, k); for (const s of [-1, 1]) { const [m, l] = TC_COL[s < 0 ? 0 : 1], ex = s * 78, ey = -178, o = v.phase(t, 3.6) > 3.45 ? 0.1 : 1, lx = Math.sin(t * 6.283 / 7.2); c.fillStyle = '#1c1e40'; c.beginPath(); c.ellipse(ex, ey, 40, 6 + 17 * o, s * -0.1, 0, 6.3); c.fill(); const q = c.createRadialGradient(ex, ey, 2, ex, ey, 38); q.addColorStop(0, '#fff'); q.addColorStop(0.35, l); q.addColorStop(1, m); c.fillStyle = q; c.beginPath(); c.ellipse(ex, ey, 36, 3 + 16 * o, s * -0.1, 0, 6.3); c.fill(); if (o > 0.5) { c.fillStyle = '#1c1e40'; c.beginPath(); c.ellipse(ex + lx * 15, ey + 7, 9, 13, 0, 0, 6.3); c.fill(); } } c.fillStyle = '#1c1e40'; rrOn(c, -62, -108, 124, 9, 5); c.fill(); c.fillStyle = '#c6cad2'; for (let i = 0; i < 6; i++) { rrOn(c, -56 + i * 19, -107, 16, 7, 2); c.fill(); } c.restore();
    // four stones in two rows that swap on every beat; each hero hops to the next one of their own colour, and round again
    const xs = [0.14, 0.38, 0.62, 0.86].map(q => q * W1), rows = [98, 160], col = (i, r, b) => (i + r + b) & 1;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const id = col(i, r, n), flash = u > 0.78 && Math.sin(t * 50) > 0; for (const s of [0, 1]) { c.globalAlpha = flash && s ? 0.6 : 1; pwArt(v, 'slab' + (flash && s ? 1 - id : id) + (s ? 2 : 1), 34, 30, 2, 1, q => TCart.slab(q, flash && s ? 1 - id : id, s ? 2 : 1), xs[i] - 24 + s * 24, rows[r] + Math.sin(t * 2 + i + r) * 1.2, 0.8); } c.globalAlpha = 1; }
    const path = [0, 1, 2, 3, 2, 1], hop = (id, r) => { const a = path[(n + 0) % 6], b = path[(n + 1) % 6], j = v.ease.inOut(v.seg(u, 0.72, 1)); v.hero(id, v.lerp(xs[a], xs[b], j), rows[r] - Math.sin(v.seg(u, 0.72, 1) * 3.14) * 30, { face: b > a ? 1 : -1, shadow: false, mood: j > 0 && j < 1 ? 'wow' : 'happy' }); };
    hop(0, 0); hop(1, 1);
    // the bell that keeps the beat
    const by = 22, sw = Math.sin(t * 3.14 / beat) * 0.35; c.save(); c.translate(W1 * 0.5, by - 26); c.rotate(sw); pwArt(v, 'bell', 64, 70, 32, 40, q => TCart.bell(q), 0, 34, 0.86); c.restore(); if (u < 0.35) { c.strokeStyle = `rgba(255,236,176,${1 - u / 0.35})`; c.lineWidth = 3; c.beginPath(); c.arc(W1 * 0.5, by + 10, 16 + u * 90, 0, 6.3); c.stroke(); }
  },
});

// 1-4: three cords in turn. Rope: Bo falls off and climbs back up. Chain: Pip holds it stiff and Bo swings
// right over for a key. Bungee: Pip drops in for the second key and bounces back up. Both keys: hooray!
definePreview('Rope, Chain & Bungee', {
  blurb: 'You’re tied together! Climb a rope, swing on a chain, bounce on a bungee.',
  loop: 7.5, still: 1.3,
  draw(v, t) {
    const ctx = v.ctx, gy = 96, edge = 158, per = 2.5, ph = Math.min(2, Math.floor(t / per)), p = (t - ph * per) / per;
    v.sky(); v.sun(104, 34, 13); v.clouds(t); v.hills(gy + 34);
    v.spikes(edge, 181, 270 - edge);
    v.block(-2, gy, edge + 2, v.H - gy + 2); v.block(270, gy, 52, v.H - gy + 2);
    const walk = (a, b) => (p > a && p < b ? v.hop(v.phase(t, 0.34), 3) : 0);
    const key1 = { x: 204, y: 64 }, key2 = { x: 212, y: 150 };
    // each hero: feet (x, y), plus rot (turns around the body's middle), face, mood
    const pip = { x: 92, y: gy, face: 1, mood: 'happy', rot: 0, sq: 0, air: false };
    const bo = { x: 126, y: gy, face: 1, mood: 'happy', rot: 0, sq: 0, air: false };
    let got1 = ph === 1 ? p > 0.49 : ph === 2 && p < 0.94, got2 = ph === 2 && p > 0.37 && p < 0.94, joy = false;
    const att = h => [h.x, h.y - 12]; // where the cord ties on
    if (ph === 0) {
      // ROPE: Bo walks off, dangles below the edge, climbs back up the rope
      const brace = v.ease.out(v.seg(p, 0.25, 0.35)) - v.ease.inOut(v.seg(p, 0.82, 0.96));
      pip.x = 92 + 16 * brace; if (brace > 0.5) { pip.mood = 'grit'; pip.sq = 0.1; }
      bo.x = v.lerp(126, 152, v.ease.inOut(v.seg(p, 0.1, 0.25))); bo.y += walk(0.1, 0.25);
      if (p > 0.25) { const s = v.seg(p, 0.25, 0.35); bo.x = v.lerp(152, 172, v.ease.out(s)); bo.y = v.lerp(gy, 150, v.ease.in(s)); bo.air = true; bo.mood = 'wow'; }
      if (p > 0.35) { const s = v.seg(p, 0.35, 0.5); bo.x = 172 + Math.sin(s * 9) * 3 * (1 - s); }
      if (p > 0.5) { const s = v.seg(p, 0.5, 0.72); bo.x = 172 - 4 * s; bo.y = v.lerp(150, 104, s) + Math.sin(s * 30) * 1.5; bo.face = -1; bo.mood = 'grit'; }
      if (p > 0.72) { const s = v.seg(p, 0.72, 0.82); bo.x = v.lerp(168, 140, s); bo.y = v.lerp(104, gy, s) + v.hop(s, 12); bo.face = -1; }
      if (p > 0.82) { bo.x = v.lerp(140, 126, v.ease.inOut(v.seg(p, 0.82, 0.96))); bo.y = gy + walk(0.82, 0.96); bo.air = false; bo.mood = 'happy'; bo.face = 1; }
      const [ax, ay] = att(pip), [bx, by] = att(bo), hang = bo.y > gy + 6 && bo.x > edge - 4;
      pw1Cord(v, 'rope', ax, ay, bx, by, { sag: Math.max(0, 40 - Math.abs(bx - ax)) * 0.5, corner: hang ? { x: edge + 1, y: gy - 1 } : null, gold: p > 0.5 && p < 0.72 });
      if (p > 0.38 && p < 0.62) v.bubble('Climb!', bo.x, bo.y - 32);
    } else if (ph === 1) {
      // CHAIN: Pip stands at the edge and holds it stiff; Bo swings right round, past the key, and lands behind
      const L = 58, piv = () => [pip.x + 4, pip.y - 11];
      pip.x = v.lerp(92, 142, v.ease.inOut(v.seg(p, 0.1, 0.24))); pip.y += walk(0.1, 0.24);
      bo.x = v.lerp(126, 172, v.ease.inOut(v.seg(p, 0.03, 0.16))); bo.y += walk(0.03, 0.15);
      const [px, py] = piv();
      const pend = th => [px + L * Math.sin(th), py + L * Math.cos(th)];
      const th0 = 0.45, th1 = Math.PI * 1.5;
      if (p > 0.16) {
        let cx, cy;
        if (p < 0.3) { const s = v.ease.in(v.seg(p, 0.16, 0.3)), [ex, ey] = pend(th0); cx = v.lerp(172, ex, s); cy = v.lerp(gy - 12, ey, s); }
        else { const th = v.lerp(th0, th1, v.ease.inOut(v.seg(p, 0.3, 0.76))); [cx, cy] = pend(th); bo.rot = -th * 4 / 3; }
        bo.x = cx; bo.y = cy + 12; bo.air = p < 0.76; bo.mood = p < 0.76 ? 'wow' : 'joy';
        pip.mood = p < 0.76 ? 'grit' : 'happy'; pip.sq = p < 0.76 ? 0.1 : 0;
      }
      if (p > 0.76) { bo.x = 92; bo.y = gy; bo.rot = 0; bo.air = false; }
      const [bx, by] = [bo.x, bo.y - 12], taut = p > 0.2 && p < 0.76;
      pw1Cord(v, 'chain', px, py, bx, by, { sag: taut ? 0 : Math.max(0, 50 - Math.abs(bx - px)) * 0.4 });
      if (p > 0.3 && p < 0.5) v.bubble('Hold on!', pip.x, gy - 32);
    } else {
      // BUNGEE: Pip drops in, grabs the key at the bottom and bounces right back up over Bo
      pip.x = 146; bo.x = 92;
      if (p > 0.05) { const s = v.seg(p, 0.05, 0.12); pip.x = v.lerp(146, 162, s); pip.y = gy + v.hop(s, 12); pip.air = true; }
      if (p > 0.12) { const s = v.seg(p, 0.12, 0.34); pip.x = v.lerp(162, key2.x, v.ease.out(s)); pip.y = v.lerp(gy, 162, v.ease.in(s)); pip.mood = 'wow'; }
      if (p > 0.34) { const s = v.seg(p, 0.34, 0.44); pip.sq = 0.35 * Math.sin(s * Math.PI); pip.y = 162 + 4 * Math.sin(s * Math.PI); pip.mood = 'grit'; }
      if (p > 0.44) { const s = v.seg(p, 0.44, 0.8); pip.x = v.lerp(key2.x, 92, s); pip.y = v.lerp(162, gy, s) + v.hop(s, 92); pip.rot = s * Math.PI * 2; pip.sq = 0; pip.mood = 'joy'; }
      if (p > 0.8) { pip.x = 92; pip.y = gy; pip.rot = 0; pip.air = false; joy = p < 0.97; }
      bo.x = v.lerp(92, 126, v.ease.inOut(v.seg(p, 0.5, 0.74))); bo.y = gy + walk(0.5, 0.74);
      bo.mood = p > 0.2 && p < 0.44 ? 'grit' : 'happy'; bo.sq = p > 0.25 && p < 0.44 ? 0.1 : 0;
      const [ax, ay] = att(bo), [bx, by] = att(pip), d = Math.hypot(bx - ax, by - ay);
      pw1Cord(v, 'bungee', ax, ay, bx, by, { stretch: v.clamp((d - 60) / 70, 0, 1), sag: Math.max(0, 60 - d) * 0.45 });
      if (p > 0.42 && p < 0.6) v.label('BOING!', 218, 116, 16, '#ff8cc0');
      if (joy) { pip.mood = 'joy'; bo.mood = 'joy'; }
    }
    // keys to collect (bobbing until grabbed)
    if (ph === 1 && !got1) pw1Key(v, key1.x, key1.y + Math.sin(t * 3) * 2);
    if (ph === 1) v.sparkle(key1.x, key1.y, v.seg(p, 0.49, 0.62), v.c.gold, 11);
    if (ph === 2 && p < 0.37) pw1Key(v, key2.x, key2.y + Math.sin(t * 3) * 2);
    if (ph === 2) v.sparkle(key2.x, key2.y, v.seg(p, 0.37, 0.5), v.c.gold, 11);
    for (const h of [pip, bo]) v.hero(h === pip ? 0 : 1, h.x, h.y, { face: h.face, mood: h.mood, rot: h.rot, sq: h.sq, shadow: !h.air });
    // a new cord: a twinkle in the middle, and its name in the corner
    v.sparkle((pip.x + bo.x) / 2, gy - 16, v.seg(p, 0, 0.16), '#fff', 9);
    const names = ['ROPE', 'CHAIN', 'BUNGEE'], bgs = ['#8a5833', '#5d6485', '#d6418a'];
    v.pill(names[ph], 10, 16, { size: 12, align: 'left', body: false, bg: bgs[ph] });
    // the two keys found so far
    ctx.fillStyle = 'rgba(28,26,54,0.55)'; v.rr(250, 6, 62, 22, 11); ctx.fill();
    const fade = ph === 2 ? 1 - v.seg(p, 0.94, 1) : 1;
    [got1, got2].forEach((g, i) => {
      ctx.save(); ctx.globalAlpha *= g ? fade : 0.35; pw1Key(v, 268 + i * 26, 17, 0.75); ctx.restore();
    });
    if (joy) { v.confetti(110, 60, v.seg(p, 0.8, 1)); v.star(281, 40, 7 * v.ease.back(v.seg(p, 0.8, 0.86))); }
  },
});
