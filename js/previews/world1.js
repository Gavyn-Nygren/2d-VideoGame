/* Pip & Bo - Level previews for World 1, Sunny Meadow (see js/previews/preview-core.js for how to write one). */
'use strict';

// 1-1, three moments of the walk, with the level's own paintings: Bo holds the gate, the balloon carries them up the
// cliff, and the bale breaks loose behind them
definePreview('Hold the Door', {
  blurb: 'Hold gates, a balloon and a windmill for each other, and outrun a giant hay bale.',
  loop: 9, still: 7.2,
  draw(v, t) {
    const ctx = v.ctx, cut = [0, 3, 5.7, 9], fade = 0.24, i = t < cut[1] ? 0 : t < cut[2] ? 1 : 2;
    const shot = [this.gate, this.balloon, this.run];
    shot[i].call(this, v, t - cut[i]);
    const left = cut[i + 1] - t; // the next moment wipes in from the right
    if (left < fade) { const k = v.ease.in(1 - left / fade); ctx.save(); ctx.beginPath(); ctx.moveTo(v.W + 30 - k * (v.W + 60), 0); ctx.lineTo(v.W + 40, 0); ctx.lineTo(v.W + 40, v.H); ctx.lineTo(v.W - k * (v.W + 60), v.H); ctx.closePath(); ctx.clip(); shot[(i + 1) % 3].call(this, v, 0); ctx.restore(); }
  },
  gate(v, t) {
    const gy = 146, k = 0.52, gx = 176, ctx = v.ctx, step = v.seg(t, 0.15, 0.6), up = v.ease.inOut(v.seg(t, 0.62, 1.15)), go = v.seg(t, 1.2, 2.5);
    v.scene('meadow', 40 + t * 3); v.ground(gy);
    v.pic('gatehouse', [-110, -520, 110, 12], c => HTDart.gatehouse(c), gx, gy + 1, k);
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(gx + s * 64 * k, gy - 498 * k); ctx.scale(k, k); v.game(() => HTDart.flag(ctx, v.t, { x: s, col: s < 0 ? C.pip : C.bo })); ctx.restore(); }
    ctx.save(); ctx.beginPath(); ctx.rect(gx - 40, gy - 90 * k, 80, 90 * k + 2); ctx.clip(); v.pic('port', [-15, -118, 15, 2], c => HTDart.portcullis(c), gx, gy - up * 84 * k, k); ctx.restore();
    const boX = v.lerp(44, 86, v.ease.out(step)); v.button(86, gy, '#ffc53d', step >= 1 ? 1 : 0);
    v.hero(1, boX, gy - (step >= 1 ? 2 : 0), { s: 1.1, face: 1, mood: t > 1.2 ? 'joy' : 'happy', gaze: [1, -0.2] });
    v.hero(0, v.lerp(124, 266, go), gy, { s: 1.1, face: 1, mood: go > 0.98 ? 'joy' : 'happy' });
    if (t > 0.7 && t < 1.9) v.bubble('Go!', 90, gy - 40, { size: 12 });
    v.sparkle(262, gy - 40, v.seg(t, 2.4, 2.9));
  },
  balloon(v, t) {
    const ctx = v.ctx, k = 0.42, rise = v.ease.inOut(v.seg(t, -0.6, 2.9)), y = v.lerp(178, 98, rise), x = 138 + Math.sin(t * 0.9) * 3, puff = v.pingpong(v.phase(t, 0.9)), cy = v.lerp(26, 110, rise);
    v.scene('meadow', 190 + t * 2, { y: v.lerp(-10, 26, rise) });
    v.block(232, cy, 100, 260); v.pic('sign', [-60, -70, 60, 10], c => Brush.tree(c, 0, 4, 66, { leaf: '#5fae46' }, 3, 'oak'), 296, cy, 0.9);
    v.pic('bag', [-140, -320, 140, 8], c => HTDart.balloon(c), x, y - 104 * k, k * (1 + puff * 0.02), { rot: Math.sin(t * 1.2) * 0.02 });
    for (const s of [-1, 1]) for (const q of [49, 34]) v.line(x + s * q * k, y - 24 * k, x + s * 14 * k, y - 106 * k, '#6b4a36', 1);
    v.glow(x, y - 100 * k, 26 + puff * 10, '#ffb057', 0.5); ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.moveTo(x - 3, y - 92 * k); ctx.quadraticCurveTo(x, y - (118 + puff * 34) * k, x + 3, y - 92 * k); ctx.fill();
    v.pic('basketB', [-56, -34, 56, 8], c => HTDart.basketBack(c), x, y, k * 1.15);
    v.hero(0, x - 11, y + 1, { s: 0.92, face: 1, pose: t > 0.9 ? 'cheer' : '', mood: 'happy', shadow: false, air: false, vx: 0 }); v.hero(1, x + 11, y + 1, { s: 0.92, face: 1, mood: 'wow', shadow: false, air: false, vx: 0, gaze: [0.6, 0.9] });
    v.pic('basket', [-60, -28, 60, 26], c => HTDart.basket(c), x, y, k * 1.15);
  },
  run(v, t) {
    const ctx = v.ctx, sp = 150, off = t * sp, slope = 0.16, gy = u => 118 + (u - 60) * slope, bx = 62 + v.ease.out(v.seg(t, 0, 0.7)) * 22 - (1 - v.seg(t, 0, 0.5)) * 60, R = 95 * 0.56, hop = id => { const u = v.phase(t, 0.82, id * 0.36); return u < 0.42 ? v.hop(u / 0.42, 17) : 0; };
    const jolt = Math.sin(t * 38) * 0.9;
    ctx.save(); ctx.translate(0, jolt); v.scene('meadow', 330 + off * 0.8, { y: -8 });
    // the farm gates they left behind burst as the bale rolls through
v.pic('hill', [0, 0, 1760, 330], c => v.game(() => { Slope.paint(c, { f: () => 24, x0: -99, x1: 1999, from: -99, to: 1999, depth: 420, t: Terra.look('meadow'), id: 'pv' }, 0, 1760, 0, 330); }), -20 - off, gy(-20 - off) - 12, 0.5, { rot: Math.atan(slope) });
    ctx.save(); ctx.fillStyle = 'rgba(30,20,50,0.25)'; ctx.translate(bx, gy(bx) + 1); ctx.rotate(Math.atan(slope)); ctx.beginPath(); ctx.ellipse(0, 0, 40, 5, 0, 0, 7); ctx.fill(); ctx.restore();
    for (let i = 0; i < 9; i++) { const u = v.phase(t, 0.55, i * 0.061), a = -2.5 + v.rand(i) * 1.3; v.fillCircle(bx - 18 + Math.cos(a) * u * 46, gy(bx) - 4 + Math.sin(a) * u * 34 + u * u * 26, 7 * (1 - u) + 1, `rgba(214,178,120,${0.6 * (1 - u)})`); }
    v.pic('bale', [-107, -107, 107, 107], c => HTDart.bale(c), bx, gy(bx) - R + 2, 0.56, { rot: off / R });
    v.pic('baleL', [-101, -101, 101, 101], c => HTDart.baleLight(c), bx, gy(bx) - R + 2, 0.56);
    const br = v.phase(t, 1.5, 0.7) * 1.5; if (br < 0.75) for (let i = 0; i < 6; i++) { const a = -0.2 - v.rand(i + 20) * 1.5, u = br, px = bx + 40 + Math.cos(a) * 130 * u - u * 60, py = gy(bx) - 34 + Math.sin(a) * 120 * u + 190 * u * u; v.pic('plank' + (i % 3), [-6, -34, 6, 34], c => Brush.boards(c, -5, -32, 10, 64, '#c98b4e', 3 + i, { up: true, row: 10, nails: 0 }), px, py, 0.36, { rot: u * (9 + i * 2), a: 1 - v.seg(u, 0.5, 0.75) }); }
    for (let i = 0; i < 12; i++) { const u = v.phase(t, 0.7, i * 0.058), a = v.rand(i + 5) * 6.28; v.line(bx + Math.cos(a) * (R + u * 18), gy(bx) - R + Math.sin(a) * (R + u * 18), bx + Math.cos(a + 0.12) * (R + 6 + u * 20), gy(bx) - R + Math.sin(a + 0.12) * (R + 6 + u * 20), `rgba(247,215,116,${1 - u})`, 1.4); }
    const lead = 186 + Math.sin(t * 1.7) * 8, tail = lead + 48 + Math.sin(t * 1.1 + 1) * 7;
    v.hero(0, lead, gy(lead) + 1 + hop(0), { s: 1.15, face: 1, vx: 290, air: hop(0) < -1, vy: v.phase(t, 0.82) < 0.21 ? -220 : 260, mood: 'scared', gaze: [-0.9, -0.2] });
    v.hero(1, tail, gy(tail) + 1 + hop(1), { s: 1.15, face: 1, vx: 290, air: hop(1) < -1, vy: v.phase(t, 0.82, 0.36) < 0.21 ? -220 : 260, mood: 'wow' });
    ctx.restore(); if (t > 0.25 && t < 2.4) { ctx.save(); ctx.translate(236, 46); ctx.rotate(-0.07); const p = 1 + 0.08 * Math.sin(t * 16); ctx.scale(p, p); v.label('RUN!', 0, 0, 30, '#ffd447'); ctx.restore(); }
  },
});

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

// 1-4: tied together, racing an avalanche down the mountain while Gus the goat surfs it
definePreview('Rope, Chain & Bungee', {
  blurb: 'Tied together over a whole mountain: hold, swing and fling your friend, then outrun an avalanche.',
  loop: 6, still: 1.4,
  draw(v, t) {
    const c = v.ctx, W1 = v.W, H1 = v.H, run = 150, X = t * run, N = 6 * run, g = c.createLinearGradient(0, 0, 0, H1); g.addColorStop(0, '#2f7fd6'); g.addColorStop(0.6, '#a5d8f4'); g.addColorStop(1, '#eef6fb'); c.fillStyle = g; c.fillRect(0, 0, W1, H1); v.sun(W1 - 44, 36, 12); v.clouds(t);
    const Q = { col: '#6f92c8', dark: '#5072ae', lite: '#9ab8e0', snow: '#ffffff', shade: '#a9c6ec', haze: '#cfe4f2' }; for (let i = -1; i < 4; i++) pwArt(v, 'peak' + (i & 1), 300, 200, 150, 190, a => AlpsKit.peak(a, 0, 0, 260, i & 1 ? 130 : 170, i & 1 ? 12 : 16, Q), i * 150 - (X / 3 % 300) + 60, 158, 0.9);
    // the run: ledges going down for ever, with a gap to jump every 1.5 seconds
    const seg = 225, gap = 46, y0 = 138, at = x => ((x % seg) + seg) % seg;
    for (let k = Math.floor((X - 60) / seg); k * seg < X + W1; k++) { const x = k * seg - X; pwArt(v, 'ledge', seg - gap + 40, 130, 20, 24, a => { a.fillStyle = '#5f7bb0'; a.beginPath(); a.moveTo(0, 2); a.lineTo(seg - gap, 2); a.lineTo(seg - gap - 8, 110); a.lineTo(8, 110); a.fill(); Brush.stones(a, 4, 8, seg - gap - 8, 100, '#8aa2cc', 4, { row: 22, moss: 0 }); a.fillStyle = '#ffffff'; rrOn(a, -6, -6, seg - gap + 12, 16, 8); a.fill(); a.fillStyle = '#cfdff2'; for (let q = 0; q < 14; q++) { circleOn(a, q * 13 + 3, 9, 5 + q % 3); a.fill(); } a.fillStyle = '#ffffff'; for (let q = 0; q < 14; q++) { circleOn(a, q * 13 + 4, 6, 6); a.fill(); } }, x, y0); const m = ((k % 4) + 4) % 4; pwArt(v, 'pine' + (m & 1), 90, 130, 45, 122, a => Brush.tree(a, 0, 0, m & 1 ? 84 : 112, { leaf: '#3a7a72', trunk: '#5b4440', snow: '#ffffff' }, 3 + m % 2, 'pine'), x + 124, y0 + 1, 0.9); if (m & 1) pwArt(v, 'snowman' + (m > 1 ? 1 : 0), 70, 100, 35, 92, a => BCart.snowman(a, m > 1 ? 1 : 0), x + 62, y0, 0.62); }
    // the two of them, tied, hopping each gap one after the other
    const feet = x => { const u = at(X + x), a = seg - gap - 26, b = seg + 18, w = u > a ? (u - a) / (b - a) : u < 18 ? (u + seg - a) / (b - a) : 0; return w > 0 ? y0 - Math.sin(w * 3.14) * 46 : y0 + v.hop(v.phase(t + x, 0.3), 3); }, pip = { x: 176, y: feet(176) }, bo = { x: 236, y: feet(236) };
    for (const [w, col, dash] of [[5.4, '#6b4226', []], [3.4, '#f0c78c', []], [3.4, '#d8623a', [3, 4]]]) { c.save(); c.setLineDash(dash); c.lineCap = dash.length ? 'butt' : 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pip.x + 8, pip.y - 10); c.quadraticCurveTo((pip.x + bo.x) / 2, (pip.y + bo.y) / 2 + 2, bo.x - 8, bo.y - 10); c.stroke(); c.restore(); }
    v.hero(0, pip.x, pip.y, { face: 1, shadow: false, mood: 'wow', rot: 0.08 }); v.hero(1, bo.x, bo.y, { face: 1, shadow: false, mood: 'grit', rot: 0.08 });
    // the snow behind them, with a passenger
    const wob = Math.sin(t * 6.283 / 3) * 10, puff = (x, y, r, k) => pwArt(v, 'puff' + k, 230, 190, 115, 100, a => BCart.puff(a, k), x + wob + Math.sin(t * 6.283 * (1 + k) / 1.5 + x) * 3, y + Math.cos(t * 6.283 * (1 + k) / 1.5 + y) * 3, r, 0); puff(16, 44, 0.62, 0); puff(62, 72, 0.52, 1); puff(6, 96, 0.72, 2); puff(80, 112, 0.5, 0); puff(36, 142, 0.66, 1); puff(96, 146, 0.4, 2); puff(10, 188, 0.7, 0); puff(66, 180, 0.56, 1);
    c.save(); c.translate(74 + wob, 76 + Math.sin(t * 6.283) * 4); c.rotate(0.06 + Math.sin(t * 6.283 / 1.5) * 0.08); c.scale(0.72, 0.72); BCart.ski(c); BCart.gus(c, { st: 'watch', t, sq: 0 }); c.restore();
    for (let i = 0; i < 26; i++) { const u = (i * 0.137 + t / 6 * (6 + i % 4)) % 1, y = (i * 53 % H1 + t / 6 * H1 * (2 + i % 3)) % H1; v.fillCircle(W1 * (1.05 - u * 1.1), y, 1.2 + i % 3 * 0.6, 'rgba(255,255,255,0.85)'); }
  },
});
