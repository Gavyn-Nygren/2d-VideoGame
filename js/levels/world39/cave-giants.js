/* Pip & Bo - World 39 Crystal Caverns: the two giants, painted (Dec 2026). Loads after cave-art.js; everything is on CAVE.art (A).

   THE WORM faces right at angle 0. r = the radius of its maw. All live (their parts are kept pictures).
     A.wormHead(x, y, r, t, o)    x, y = the middle of the maw. o: ang, open 0..1 (the maw), spin (ring speed), look [x, y] -1..1,
                                  mood 'hungry' 'roar' 'dazed' 'glad' (a gem in the mouth) 'cough', feel 0..1 (feelers forward)
     A.wormBody(path, r, t, o)    path: [[x, y, ang], ...] from the neck back, one every A.SEG * r px; o.tail: the last ones thin out
     A.wormAlong(f, d0, n, r)     a path for it: f(d) -> [x, y] at distance d along its way, n segments from d0 backwards
   THE GOLEM is made of standing stones held together by teal light.
     A.stone(c, pts, seed, o)     one block of it from a list of corners: o.pal, o.moss 0..1, o.rune, o.gems [[x, y, s, ang, col], ...]
     A.golemHand(x, y, s, t, o)   its hand (about 200 px at s = 1): o: ang, flip, open 0..1 (a fist to a flat palm), calm 0..1, up (palm up)
     A.golemHead(x, y, s, t, o)   its head front on (about 240 px wide): o: calm, look [x, y], blink 0..1, open 0..1 (mouth), sleep 0..1, mood */
'use strict';

(() => {
  const A = CAVE.art, TAU = Math.PI * 2, B = Brush, mix = B.mix, lite = B.lite, a_ = B.a, dk = (c, t) => tMix(c, '#0a0a18', t), G_ = A.GEM;
  const at = (x, y, ang, k, fn) => { ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  // (kept pictures at R = 150 px; k = the closest they are seen at)
  const pic = (key, box, paint, k = 1.5) => Lens.pic('giant' + key, 0, 0, box, paint, k);

  /* ---------- the worm ---------- */
  const SK = { hide: '#8f4a4e', lit: '#d98a72', dark: '#33182a', belly: '#e0a07c', plate: '#6a5068', plateLit: '#b79aa8', plateDark: '#281a30' };
  A.SEG = 0.56;
  // one armoured ring of the body, 150 px maw size: top at -178, belly at 170
  const ring = (c, x0, x1, h0, h1, seed, o = {}) => {
    const R = B.rng(seed + 5), top = -h0, bot = h1, bow = o.bow === undefined ? 30 : o.bow;
    const P = (d = 0) => { c.beginPath(); c.moveTo(x0 + d, top + 8 + d); c.quadraticCurveTo((x0 + x1) / 2, top - 7 + d, x1 - d, top + d); c.quadraticCurveTo(x1 + bow - d, 0, x1 - d, bot - d); c.quadraticCurveTo((x0 + x1) / 2, bot + 6 - d, x0 + d, bot - 8 - d); c.quadraticCurveTo(x0 + bow + d, 0, x0 + d, top + 8 + d); c.closePath(); };
    let g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, SK.plateDark); g.addColorStop(0.06, SK.plateLit); g.addColorStop(0.26, SK.plate); g.addColorStop(0.55, mix(SK.plate, SK.hide, 0.55)); g.addColorStop(0.72, SK.hide); g.addColorStop(1, SK.dark); c.fillStyle = g; P(); c.fill(); c.save(); P(); c.clip();
    // the belly: soft folds
    for (let i = 0; i < 6; i++) { const y = bot * (0.36 + i * 0.12); g = c.createLinearGradient(0, y - 12, 0, y + 14); g.addColorStop(0, a_(SK.belly, 0.55 - i * 0.06)); g.addColorStop(1, a_(SK.dark, 0.42)); c.fillStyle = g; c.beginPath(); c.ellipse((x0 + x1) / 2 + bow * 0.7, y, (x1 - x0) * 0.62, 11, 0, 0, TAU); c.fill(); }
    // the back plate: growth lines, scars, crusts of crystal dust
    for (let i = 0; i < 9; i++) { const u = i / 8, xx = x0 + (x1 - x0) * u; c.strokeStyle = a_(i & 1 ? SK.plateDark : SK.plateLit, 0.26); c.lineWidth = R(1.5, 5); c.beginPath(); c.moveTo(xx, top); c.quadraticCurveTo(xx + bow, bot * 0.1, xx + 2, bot * 0.42); c.stroke(); }
    for (let i = 0; i < 12; i++) { const x = R(x0, x1 + bow), y = R(top, bot * 0.2), s = R(5, 19); g = c.createRadialGradient(x + s * 0.3, y - s * 0.4, 0, x, y, s); g.addColorStop(0, a_(SK.plateLit, 0.5)); g.addColorStop(0.7, a_(SK.plate, 0.2)); g.addColorStop(1, a_(SK.plateDark, 0.3)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, s, s * 0.8, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 4; i++) { const x = R(x0, x1), y = R(top + 20, bot * 0.1); c.strokeStyle = a_(SK.plateDark, 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(10, 28), y + R(8, 26)); c.stroke(); c.strokeStyle = a_(SK.plateLit, 0.35); c.lineWidth = 1; c.beginPath(); c.moveTo(x + 2, y); c.lineTo(x + 20, y + 14); c.stroke(); }
    // where the next ring overlaps it: dark behind, a worn bright edge in front
    g = c.createLinearGradient(x0, 0, x0 + 46, 0); g.addColorStop(0, a_('#0a0612', 0.75)); g.addColorStop(1, a_('#0a0612', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 10, top - 10); c.lineTo(x0 + 34, top - 10); c.quadraticCurveTo(x0 + bow + 44, 0, x0 + 34, bot + 10); c.lineTo(x0 - 10, bot + 10); c.closePath(); c.fill();
    c.restore(); c.strokeStyle = a_('#ffd9b8', 0.6); c.lineWidth = 3; c.beginPath(); c.moveTo(x1 - 2, top + 4); c.quadraticCurveTo(x1 + bow - 2, 0, x1 - 4, bot * 0.5); c.stroke(); c.strokeStyle = a_('#0a0612', 0.7); c.lineWidth = 3; P(); c.stroke();
    // lights along its side, one to a ring
    for (const [yy, s] of [[-8, 11], [24, 6]]) { const x = (x0 + x1) / 2 + bow * 0.6; A.halo(c, x, yy, s * 4.5, '#ffb347', 0.75); g = c.createRadialGradient(x + 2, yy - 3, 0, x, yy, s); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffc04a'); g.addColorStop(1, '#c4551e'); c.fillStyle = g; c.beginPath(); c.ellipse(x, yy, s * 0.8, s, 0, 0, TAU); c.fill(); }
    // crystals it never got out of its back
    if (o.spikes !== 0) { const cols = [G_.amber, G_.rose, G_.gold]; for (let i = 0; i < 3; i++) A.crystal(c, x0 + (x1 - x0) * (0.2 + i * 0.3) + R(-6, 6), top + 12, R(34, 74) * (o.spikes || 1), R(-0.55, 0.05), R.pick(cols), seed * 7 + i); }
  };
  const segPic = (v, tail) => pic('seg' + v, [-90, -270, 90, 200], c => ring(c, -50, 44, 172, 166, 40 + v, { bow: 26, spikes: [1, 0.7, 1.25][v] }));
  A.wormAlong = (f, d0, n, r) => { const out = []; for (let i = 0; i < n; i++) { const d = d0 - i * A.SEG * r, a = f(d + 8), b = f(d - 8), m = f(d); out.push([m[0], m[1], Math.atan2(a[1] - b[1], a[0] - b[0])]); } return out; };
  A.wormBody = (path, r, t, o = {}) => {
    const V = o.view, n = path.length; ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1c0d1c'; ctx.lineWidth = r * 1.95; ctx.beginPath(); path.slice(0, o.tail ? Math.max(2, n - o.tail) : n).forEach((p, i) => (i && Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) < r * A.SEG * 2.5 ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); for (let i = n - 1; i >= 0; i--) { const [x, y, a] = path[i]; if (V && (x < V.x - r * 2 || x > V.x + V.w + r * 2 || y < V.y - r * 2 || y > V.y + V.h + r * 2)) continue; const taper = o.tail ? clamp((n - i) / o.tail, 0.12, 1) : 1, k = r / 150 * taper * (1 + Math.sin(t * 7 - i * 0.9) * 0.018); at(x, y, a, k, () => segPic(i % 3)); }
  };
  const tooth = v => pic('tooth' + v, [-22, -84, 22, 10], c => A.crystal(c, 0, 4, 82, 0, ['#dff4ff', '#ffe9c4', '#c9f4ea'][v], 60 + v * 3, { w: 0.36 }), 1.2);
  const hook = () => pic('hook', [-30, -150, 90, 24], c => {
    const P = () => { c.beginPath(); c.moveTo(-20, 12); c.bezierCurveTo(-30, -50, -8, -112, 66, -138); c.bezierCurveTo(30, -96, 24, -52, 24, 12); c.closePath(); };
    let g = c.createLinearGradient(-26, 0, 40, 0); g.addColorStop(0, '#2a1424'); g.addColorStop(0.45, '#7d4a52'); g.addColorStop(0.8, '#e6b494'); g.addColorStop(1, '#8a5550'); c.fillStyle = g; P(); c.fill(); c.save(); P(); c.clip(); for (let i = 0; i < 7; i++) { c.strokeStyle = 'rgba(30,10,24,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-34, -i * 18 + 4); c.quadraticCurveTo(4, -i * 19 - 12, 40, -i * 18 + 4); c.stroke(); } g = c.createLinearGradient(0, -138, 0, -60); g.addColorStop(0, 'rgba(255,244,220,0.95)'); g.addColorStop(1, 'rgba(255,244,220,0)'); c.fillStyle = g; c.fillRect(-40, -150, 130, 100); c.restore();
    c.strokeStyle = 'rgba(16,6,18,0.7)'; c.lineWidth = 2.5; P(); c.stroke();
  }, 1.2);
  const collar = () => pic('collar', [-190, -290, 110, 230], c => {
    ring(c, -150, -86, 182, 176, 71, { bow: 34, spikes: 1.2 }); ring(c, -98, -36, 192, 186, 72, { bow: 38, spikes: 1.45 }); ring(c, -50, 8, 188, 182, 73, { bow: 44, spikes: 0 });
    // the lip: a ring of thick, wrinkled hide round the maw
    let g = c.createRadialGradient(24, -60, 40, 6, 0, 205); g.addColorStop(0, SK.lit); g.addColorStop(0.62, SK.hide); g.addColorStop(1, SK.dark); c.fillStyle = g; c.beginPath(); c.ellipse(4, 0, 98, 184, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(12,6,18,0.7)'; c.lineWidth = 3; c.stroke();
    const R = B.rng(9); for (let i = 0; i < 44; i++) { const q = i / 44 * TAU + R(-0.03, 0.03), x = 4 + Math.cos(q) * 87, y = Math.sin(q) * 168, s = R(8, 15), up = -Math.sin(q); g = c.createRadialGradient(x + 3, y - 5, 0, x, y, s); g.addColorStop(0, a_(lite(SK.lit, 0.4), 0.55 + up * 0.35)); g.addColorStop(0.6, a_(SK.hide, 0.7)); g.addColorStop(1, a_(SK.dark, 0.6)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, s * 0.62, s, q, 0, TAU); c.fill(); }
    c.strokeStyle = a_('#ffe0c0', 0.5); c.lineWidth = 3; c.beginPath(); c.ellipse(4, 0, 95, 181, 0, -1.7, 0.4); c.stroke();
  }, 1.5);
  const throat = () => pic('throat', [-90, -166, 90, 166], c => {
    let g = c.createRadialGradient(-26, 6, 4, -8, 0, 162); g.addColorStop(0, '#fff3b8'); g.addColorStop(0.13, '#ffb93c'); g.addColorStop(0.32, '#e2561e'); g.addColorStop(0.62, '#741c2a'); g.addColorStop(1, '#2a0c1c'); c.fillStyle = g; c.beginPath(); c.ellipse(4, 0, 78, 156, 0, 0, TAU); c.fill();
    c.save(); c.clip(); for (const [f, x] of [[0.86, 2], [0.63, -8], [0.42, -17], [0.25, -23]]) { for (const [w, col] of [[15, 'rgba(24,4,16,0.5)'], [8, 'rgba(236,116,96,0.5)'], [2.5, 'rgba(255,214,170,0.55)']]) { c.strokeStyle = col; c.lineWidth = w * f + 1; c.beginPath(); c.ellipse(x, 0, 78 * f, 156 * f, 0, 0, TAU); c.stroke(); } } c.restore();
  }, 1.4);
  A.wormHead = (x, y, r, t, o = {}) => {
    const open = o.open === undefined ? 0.8 : o.open, mood = o.mood || 'hungry', look = o.look || [1, 0], sp = (o.spin === undefined ? 1 : o.spin) * t, cough = mood === 'cough' ? Math.sin(t * 40) * 3 : 0, br = Math.sin(t * 5) * 0.012;
    at(x + cough, y, o.ang || 0, r / 150 * (1 + br), () => {
      // feelers on the far side, then the head
      const feel = (side, far) => { const f = o.feel === undefined ? 0.5 : o.feel, x0 = -26 + (far ? -14 : 16), y0 = -178 * side, w = Math.sin(t * 3.1 + side + (far ? 1 : 0)), x1 = x0 + 46 + f * 34, y1 = y0 - side * (54 - f * 30) + w * 8, x2 = x0 + 118 + f * 70, y2 = y0 - side * (26 - f * 60) + w * 16; for (const [lw, col] of [[11, '#1c0c1c'], [7.5, far ? '#5a3040' : '#a8625c'], [2.4, 'rgba(255,214,186,0.6)']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.stroke(); } const hot = mood === 'glad' ? 1 : 0.7 + 0.3 * Math.sin(t * 6 + side); A.glow(x2, y2, 34, '#ffc45a', 0.7 * hot); ctx.fillStyle = '#ffe9a8'; circle(x2, y2, 8.5); ctx.fill(); ctx.fillStyle = '#ff9d3a'; circle(x2 - 2, y2 + 2, 5); ctx.fill(); ctx.fillStyle = '#fffdf0'; circle(x2 + 2.5, y2 - 3, 2.6); ctx.fill(); };
      feel(1, true); collar();
      // the maw and its three rings of teeth, turning against each other
      const m = 0.34 + open * 0.66; ctx.save(); ctx.scale(0.72 + open * 0.28, m); throat(); ctx.restore();
      [[0.98, 17, 0.62, 4], [0.7, 13, 0.52, -6], [0.44, 9, 0.38, -15]].forEach(([f, n, l, ox], j) => {
        for (let i = 0; i < n; i++) { const q = i / n * TAU + sp * (j & 1 ? -1.5 : 1.1) + j, cx = Math.cos(q), sy = Math.sin(q), ex = 78 * f * (0.72 + open * 0.28), ey = 156 * f * m, px = ox + cx * ex, py = sy * ey; const dx = -cx * 78, dy = -sy * 156, a = Math.atan2(dy, dx) + Math.PI / 2, wide = 0.55 + 0.45 * Math.abs(cx); ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(wide * l * 1.2, l * (0.62 + 0.38 * Math.abs(sy)) * (0.75 + 0.35 * m)); tooth((i + j) % 3); ctx.restore(); }
      });
      A.glow(-14, 0, 120, '#ff8a3a', 0.35 + 0.15 * Math.sin(t * 9));
      // four hooked jaws that close over it
      for (const [q, s] of [[-2.35, 1], [2.35, -1], [-0.72, 1], [0.72, -1]]) { const px = 4 + Math.cos(q) * 90, py = Math.sin(q) * 176, near = q > -1 && q < 1; ctx.save(); ctx.translate(px, py); ctx.scale(near ? 0.95 : 0.8, s * (near ? 0.95 : 0.8)); ctx.rotate(near ? 0.9 - open * 0.75 + Math.sin(t * 6 + q) * 0.04 : 0.55 - open * 0.7); hook(); ctx.restore(); }
      feel(1, false); feel(-1, false);
      // its small, cross eyes on the brow
      for (const [ex, ey, s] of [[-30, -196, 17], [14, -190, 21], [-66, -186, 11]]) {
        ctx.fillStyle = '#231022'; ctx.beginPath(); ctx.ellipse(ex, ey, s * 1.28, s * 1.2, 0, 0, TAU); ctx.fill(); A.glow(ex, ey, s * 2.1, '#ffd23f', 0.4);
        const g = ctx.createRadialGradient(ex + 2, ey - 3, 1, ex, ey, s); g.addColorStop(0, '#fffbd8'); g.addColorStop(0.55, '#ffd84a'); g.addColorStop(1, '#e07a1c'); ctx.fillStyle = g; circle(ex, ey, s); ctx.fill();
        if (mood === 'dazed') { ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 26; k++) { const q = k * 0.55 + t * 6, rr_ = k / 26 * s * 0.8; ctx.lineTo(ex + Math.cos(q) * rr_, ey + Math.sin(q) * rr_); } ctx.stroke(); }
        else { const px = ex + clamp(look[0], -1, 1) * s * 0.4, py = ey + clamp(look[1], -1, 1) * s * 0.4, big = mood === 'glad' ? 0.62 : 0.4; ctx.fillStyle = '#2a0c18'; ctx.beginPath(); ctx.ellipse(px, py, s * big * (mood === 'glad' ? 1 : 0.62), s * big * 1.45, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(px + s * 0.16, py - s * 0.28, s * 0.15); ctx.fill(); }
        if (mood === 'hungry' || mood === 'roar') { ctx.fillStyle = '#4a2438'; ctx.beginPath(); ctx.moveTo(ex - s * 1.35, ey - s * 1.4); ctx.lineTo(ex + s * 1.4, ey - s * 0.75); ctx.lineTo(ex + s * 1.3, ey - s * 0.2); ctx.lineTo(ex - s * 1.25, ey - s * 0.85); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c98a86'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(ex - s * 1.3, ey - s * 1.4); ctx.lineTo(ex + s * 1.4, ey - s * 0.75); ctx.stroke(); }
      }
    });
  };

  /* ---------- the golem ---------- */
  A.STONE = { lit: '#a9b7ad', mid: '#6b7f83', dark: '#1f2d3a', rim: '#d8fff4' };
  // a block from its corners: rounded, bevelled, cracked, mossy on top
  A.stone = (c, pts, seed = 1, o = {}) => {
    const R = B.rng(seed + 91), pal = Object.assign({}, A.STONE, o.pal), n = pts.length; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0, h = y1 - y0, s = Math.min(w, h), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ro = o.round === undefined ? 0.2 : o.round;
    const P = (k = 1) => { const q = pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); c.beginPath(); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n], z = q[(i + n - 1) % n]; const p0 = [a[0] + (z[0] - a[0]) * ro, a[1] + (z[1] - a[1]) * ro], p1 = [a[0] + (b[0] - a[0]) * ro, a[1] + (b[1] - a[1]) * ro]; i ? c.lineTo(p0[0], p0[1]) : c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(a[0], a[1], p1[0], p1[1]); } c.closePath(); };
    let g = c.createLinearGradient(x1, y0, x0, y1); g.addColorStop(0, pal.lit); g.addColorStop(0.4, pal.mid); g.addColorStop(1, pal.dark); c.fillStyle = g; P(); c.fill(); c.save(); P(); c.clip();
    // broken planes and grain
    const m = Math.round(8 + w * h / 1500); for (let i = 0; i < m; i++) { const q = R(s * 0.1, s * 0.4), x = R(x0, x1), y = R(y0, y1), k = R.int(4, 6), a0 = R(0, 6); c.beginPath(); for (let j = 0; j < k; j++) { const a = a0 + j / k * TAU; c.lineTo(x + Math.cos(a) * q * R(0.6, 1.1), y + Math.sin(a) * q * R(0.6, 1.1)); } c.closePath(); g = c.createLinearGradient(x + q, y - q, x - q, y + q); const up = R() < 0.5; g.addColorStop(0, a_(up ? lite(pal.lit, 0.25) : pal.mid, R(0.16, 0.42))); g.addColorStop(1, a_(pal.dark, R(0.06, 0.24))); c.fillStyle = g; c.fill(); }
    for (let i = 0; i < m * 2.2; i++) { c.fillStyle = a_(R() < 0.5 ? pal.dark : lite(pal.lit, 0.4), R(0.1, 0.32)); circleOn(c, R(x0, x1), R(y0, y1), R(0.6, 2)); c.fill(); }
    for (let i = 0; i < 2 + s / 60; i++) { let x = R(x0, x1), y = R(y0, y1); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += R(-s, s) * 0.16; y += R(0.05, 0.2) * s; c.lineTo(x, y); } c.strokeStyle = a_(pal.dark, 0.7); c.lineWidth = R(1.2, 2.6); c.stroke(); c.save(); c.translate(1.4, 1); c.strokeStyle = a_(lite(pal.lit, 0.3), 0.28); c.lineWidth = 1; c.stroke(); c.restore(); }
    // bevel: light from the upper right, dark under and behind
    for (const [lw, al] of [[s * 0.2, 0.12], [s * 0.1, 0.18], [s * 0.04, 0.34]]) { c.save(); c.translate(-lw * 0.35, lw * 0.35); c.strokeStyle = a_(lite(pal.lit, 0.35), al); c.lineWidth = lw; P(); c.stroke(); c.restore(); c.save(); c.translate(lw * 0.45, -lw * 0.45); c.strokeStyle = a_(pal.dark, al * 0.9); c.lineWidth = lw; P(); c.stroke(); c.restore(); }
    // moss creeps down from the top
    if (o.moss) { const ms = ['#3f7a52', '#5a9a58', '#8fc267']; for (let i = 0; i < w / 4 * o.moss + 8; i++) { const x = R(x0, x1), d = Math.pow(R(), 2) * h * 0.4 * o.moss; let ty = y1; for (let j = 0; j < n; j++) { const a = pts[j], b = pts[(j + 1) % n]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) ty = Math.min(ty, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } c.fillStyle = a_(ms[Math.min(2, Math.floor(R() * 3))], R(0.4, 0.85)); c.beginPath(); c.ellipse(x, ty + d, R(3, 9), R(2, 5), 0, 0, TAU); c.fill(); } }
    c.restore();
    if (o.rune) for (const [x, y, q, k] of o.rune) A.rune(c, x, y, q, k);
    c.strokeStyle = a_('#0a1420', 0.75); c.lineWidth = Math.max(1.6, s * 0.022); P(); c.stroke(); c.save(); P(); c.clip(); c.strokeStyle = a_(pal.rim, 0.55); c.lineWidth = Math.max(1.4, s * 0.025); c.translate(-1.2, 1.4); P(); c.stroke(); c.restore();
    if (o.gems) o.gems.forEach(([x, y, q, a, col], i) => A.crystal(c, x, y, q, a || 0, col || G_.teal, seed + i * 5));
  };
  // carved signs, grooves that light can run in
  const RUNES = [
    (c, s) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40 * 11, r = s * (0.1 + 0.9 * i / 40); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.stroke(); },
    (c, s) => { circleOn(c, 0, 0, s * 0.42); c.stroke(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(q) * s * 0.68, Math.sin(q) * s * 0.68); c.lineTo(Math.cos(q) * s, Math.sin(q) * s); c.stroke(); } },
    (c, s) => { for (const y of [-0.55, 0, 0.55]) { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo((i / 10 - 1) * s, y * s + Math.sin(i * 0.63) * s * 0.2); c.stroke(); } },
    (c, s) => { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 1.1, s, 0); c.quadraticCurveTo(0, s * 1.1, -s, 0); c.closePath(); c.stroke(); circleOn(c, 0, 0, s * 0.26); c.stroke(); }];
  A.rune = (c, x, y, s, k = 0, col = '#0d1c28', w = 0.13) => { c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; for (const [lw, cl, d] of [[w * 1.4, 'rgba(216,255,244,0.3)', 1.4], [w, col, 0]]) { c.save(); c.translate(d, d); c.strokeStyle = cl; c.lineWidth = Math.max(1, s * lw); RUNES[k % 4](c, s); c.restore(); } c.restore(); };
  // light in the seams between two stones: red when it hurts, teal when it is calm
  // its mood as a colour: red when it hurts, gold when it wonders, teal when it is well
  A.calmCol = c => (c < 0.5 ? mix('#ff4a3a', '#ffbe5a', clamp(c, 0, 1) * 2) : mix('#ffbe5a', '#46f0dc', clamp(c, 0, 1) * 2 - 1));
  A.heart = (x, y, r, calm, t) => { const col = A.calmCol(calm), k = 0.8 + 0.2 * Math.sin(t * (4 - calm * 2.4)); A.glow(x, y, r * 2.4, col, 0.55 * k); ctx.fillStyle = a_(lite(col, 0.55), 0.95); circle(x, y, r * 0.42); ctx.fill(); };

  const fing = (i, v) => pic('fing' + i + v, [-34, -78, 34, 14], c => A.stone(c, i === 0 ? [[-24, 8], [-27, -44], [-16, -62], [15, -64], [26, -46], [24, 8]] : i === 1 ? [[-22, 8], [-24, -40], [-14, -54], [14, -56], [23, -40], [22, 8]] : [[-20, 8], [-21, -30], [-9, -56], [9, -58], [20, -32], [20, 8]], 120 + i * 3 + v * 11, { moss: v & 1 && i === 0 ? 0.3 : 0, rune: i === 0 ? [[0, -26, 8, v]] : null }), 1.5);
  const palm = () => pic('palm', [-110, -112, 118, 104], c => { A.stone(c, [[-88, 74], [-98, -30], [-78, -88], [-22, -100], [44, -98], [88, -70], [94, 10], [72, 84], [-20, 94]], 131, { moss: 0.5, rune: [[-4, -8, 30, 2]] }); A.bunch(c, 64, 78, 34, G_.teal, 4, { n: 4, halo: 0.4 }); });
  // a finger: three stones on two joints, bent by k (0 straight .. 1 closed)
  const finger = (x, y, a, k, s, v, calm, t) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); A.heart(0, 0, 18, calm, t); let Y = 0; for (let i = 0; i < 3; i++) { ctx.rotate(k * [0.75, 1.25, 1.05][i]); fing(i, v); ctx.translate(0, [-58, -50, 0][i]); if (i < 2) A.heart(0, 0, 14, calm, t); } ctx.restore(); };
  A.golemHand = (x, y, s, t, o = {}) => at(x, y, o.ang || 0, s, () => {
    if (o.flip) ctx.scale(-1, 1); const calm = o.calm === undefined ? 1 : o.calm, k = 1 - (o.open === undefined ? 1 : o.open);
    if (o.arm !== 0) { pic('arm', [-80, 78, 84, 330], c => { A.stone(c, [[-52, 96], [-66, 190], [-58, 310], [54, 316], [66, 196], [50, 98]], 141, { moss: 0.2, rune: [[-2, 190, 22, 1]] }); A.bunch(c, -44, 200, 46, G_.teal, 8, { n: 4, halo: 0.4, lean: -1.1 }); }); A.heart(0, 88, 40, calm, t); }
    finger(-104, 20, -1.0 + k * 0.5, k * 0.7, 0.95, 4, calm, t); palm();
    [[-66, -86, -0.2, 1], [-20, -100, -0.05, 1.08], [30, -98, 0.08, 1.04], [74, -72, 0.26, 0.88]].forEach(([fx, fy, a, z], i) => finger(fx, fy, a * (1 - k), k, z, i, calm, t));
  });
  A.golemHead = (x, y, s, t, o = {}) => at(x, y, o.ang || 0, s, () => {
    const calm = o.calm === undefined ? 1 : o.calm, sl = o.sleep || 0, op = o.open || 0, look = o.look || [0, 0], eye = A.calmCol(calm), blink = Math.max(o.blink || 0, sl * 0.88), mood = o.mood || (calm > 0.6 ? 'kind' : 'cross');
    ctx.save(); ctx.translate(0, 18 + op * 26); pic('jaw', [-110, 20, 110, 130], c => { A.stone(c, [[-84, 34], [-92, 62], [-62, 108], [0, 122], [64, 106], [92, 60], [84, 34]], 161, { moss: 0 }); for (let i = 0; i < 6; i++) A.crystal(c, -55 + i * 22, 44, 17 + (i * 7 % 9), 0, '#c9f4ea', i + 3); }); ctx.restore();
    A.glow(0, 62 + op * 10, 60 + op * 50, eye, 0.2 + op * 0.4);
    pic('skull', [-150, -210, 150, 82], c => {
      A.bunch(c, -70, -100, 92, G_.teal, 21, { n: 6, lean: -0.35, halo: 0.6 }); A.bunch(c, 66, -104, 104, G_.teal, 23, { n: 6, lean: 0.3, halo: 0.6 }); A.bunch(c, 0, -118, 84, G_.ice, 22, { n: 5, halo: 0.6 });
      A.stone(c, [[-120, -30], [-112, 26], [-86, 48], [-74, -34]], 151, { rune: [[-98, 4, 10, 1]] }); A.stone(c, [[120, -30], [112, 26], [86, 48], [74, -34]], 152, { rune: [[98, 4, 10, 1]] });
      A.stone(c, [[-108, -60], [-86, -116], [-30, -134], [32, -134], [88, -114], [108, -58], [98, 26], [66, 62], [0, 72], [-68, 60], [-98, 24]], 153, { moss: 0.7, round: 0.26, rune: [[0, -92, 17, 2]] });
      // deep sockets, a nose like a standing stone, cheeks
      for (const q of [-1, 1]) { const g = c.createRadialGradient(q * 46, -16, 6, q * 46, -14, 36); g.addColorStop(0, '#050a12'); g.addColorStop(0.75, '#101c28'); g.addColorStop(1, 'rgba(16,28,40,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(q * 46, -14, 38, 27, q * 0.08, 0, TAU); c.fill(); }
      A.stone(c, [[-15, -34], [15, -34], [24, 26], [0, 38], [-24, 26]], 155, { round: 0.3 });
    });
    // the eyes: lamps in the sockets with a lid of stone
    if (mood === 'happy') { ctx.lineCap = 'round'; for (const q of [-1, 1]) { A.glow(q * 46, -14, 44, eye, 0.5); for (const [w, col] of [[10, eye], [4.5, '#f4fffc']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(q * 46, -2, 18, Math.PI + 0.3, TAU - 0.3); ctx.stroke(); } } for (const [w, col, d] of [[7, '#0d1c28', 0], [2.4, a_(eye, 0.9), 1]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 38 + d, 44, 0.5, Math.PI - 0.5); ctx.stroke(); } }
    for (const q of [-1, 1]) { const ex = q * 46 + look[0] * 6, ey = -13 + look[1] * 5; if (blink < 0.95 && mood !== 'happy') { A.glow(ex, ey, 46, eye, 0.6 * (1 - blink)); ctx.save(); ctx.beginPath(); ctx.rect(ex - 40, ey - 22 + blink * 38, 80, 60); ctx.clip(); const g = ctx.createRadialGradient(ex, ey, 1, ex, ey, 19); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, lite(eye, 0.45)); g.addColorStop(1, eye); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ex, ey, 20, 17, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(8,24,34,0.8)'; ctx.beginPath(); ctx.ellipse(ex + look[0] * 5, ey + look[1] * 4, 6.5, 9, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      if (sl > 0.3) { ctx.strokeStyle = a_(eye, 0.7 * sl); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(q * 46, -20, 18, 0.35, Math.PI - 0.35); ctx.stroke(); } }
    const br = mood === 'happy' ? -0.16 : mood === 'cross' ? 0.3 : mood === 'sad' ? -0.24 : mood === 'wow' ? 0 : -0.06, up = mood === 'wow' ? -14 : mood === 'happy' ? -10 : mood === 'cross' ? 5 : 0;
    for (const q of [-1, 1]) at(q * 47, -44 + up + blink * 10, -br * q, 1, () => { ctx.scale(q, 1); pic('brow', [-50, -20, 50, 20], c => A.stone(c, [[-42, -10], [-38, 12], [36, 15], [45, 0], [34, -14]], 157, { moss: 0.7, round: 0.3 })); });
  });
})();
