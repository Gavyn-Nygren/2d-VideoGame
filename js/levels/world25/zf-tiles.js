/* Pip & Bo - 25-1 Defend the Heart: the ground, the blocks and what stands on them, painted.
   The farm is painted in chunks of 6 x 6 cells (kept pictures); a chunk is painted again when a cell in or near it changes
   (st.touched). Natural ground is one body of earth over one body of rock (big textures that run on from cell to cell, a
   dark outline, a lit lip and turf where it meets the air), darker the deeper it lies; what is dug out shows the back wall.
   What players build is a picture per kind, its outline only where the wall ends. Cracks, hits and turret heads are live. */
'use strict';

const ZFT = (() => {
  const { CO, RO, idx, cellAt } = ZFK, CH = 6, PAD = 12;
  const COL = { dirt: '#7d5236', stone: '#7e8294', wood: '#b07a45', metal: '#8ea6b6', crystal: '#ff86b4', turret: '#6d7889', iron: '#c98f62', coins: '#ffc53d' };
  const isN = c => !!c && c.by < 0;
  const tex = {};
  // a seamless picture n cells square
  function texture(key, n, sc, paint) {
    const k = key + sc; if (tex[k]) return tex[k]; const S = n * T;
    return (tex[k] = Backdrop.pic(S, S, sc, c => { const R = Brush.rng(key.length * 7 + 3), at = (x, y, r, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (x + ox > -r && x + ox < S + r && y + oy > -r && y + oy < S + r) { c.save(); c.translate(x + ox, y + oy); fn(); c.restore(); } }; paint(c, S, R, at); }));
  }
  const blobShape = (c, r, k, seed) => { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * 6.283, q = r * (0.8 + 0.28 * ((seed * (i % 8 + 3) * 13 % 17) / 17)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * k); } c.closePath(); };
  const dirtTex = sc => texture('dirt', 12, sc, (c, S, R, at) => {
    c.fillStyle = COL.dirt; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 130; i++) { const r = R(14, 40), col = R() < 0.5 ? '#6d4530' : '#8d6040', a = R(0.12, 0.3), q = R(0.4, 0.8); at(R(0, S), R(0, S), r, () => { c.fillStyle = Brush.a(col, a); blobShape(c, r, q, i + 1); c.fill(); }); }
    for (let i = 0; i < 165; i++) { const r = R(3, 8), sd = i + 2; at(R(0, S), R(0, S), r + 2, () => { c.fillStyle = '#5b3a28'; c.translate(0.6, 1.2); blobShape(c, r, 0.8, sd); c.fill(); c.translate(-0.6, -1.2); c.fillStyle = Brush.mix(COL.dirt, '#a87a52', 0.2 + (sd % 5) * 0.1); blobShape(c, r, 0.8, sd); c.fill(); c.fillStyle = 'rgba(255,224,184,0.28)'; c.beginPath(); c.ellipse(-r * 0.2, -r * 0.34, r * 0.46, r * 0.2, -0.2, 0, 6.3); c.fill(); }); }
    for (let i = 0; i < 48; i++) { const r = R(3, 6.5), col = R.pick(['#a39a92', '#8d8a96', '#b8a890']); at(R(0, S), R(0, S), r + 2, () => { c.fillStyle = Brush.dark(col, 0.5); c.beginPath(); c.ellipse(0.5, 1, r, r * 0.74, 0, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, r, r * 0.72, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-r * 0.25, -r * 0.28, r * 0.4, r * 0.18, -0.3, 0, 6.3); c.fill(); }); }
    for (let i = 0; i < 560; i++) { const r = R(0.5, 1.3), k = R() < 0.4; at(R(0, S), R(0, S), 3, () => { c.fillStyle = k ? 'rgba(255,220,176,0.42)' : 'rgba(52,28,20,0.5)'; circleOn(c, 0, 0, r); c.fill(); }); }
    for (let i = 0; i < 13; i++) { const l = R(18, 40), a = R(-0.6, 0.6); at(R(0, S), R(0, S), 44, () => { c.rotate(a); c.strokeStyle = 'rgba(58,32,22,0.7)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-l / 2, 1); c.quadraticCurveTo(0, 9, l / 2, 1); c.stroke(); c.strokeStyle = 'rgba(214,176,128,0.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, 8, l / 2, 0); c.moveTo(2, 4); c.quadraticCurveTo(6, 9, 5, 14); c.stroke(); }); }
  });
  const stoneTex = sc => texture('stones', 12, sc, (c, S, R, at) => {
    c.fillStyle = '#6a6e82'; c.fillRect(0, 0, S, S);
    // big slabs of rock, each lit on top
    for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) { const x = (i + (j % 2) * 0.5 + R(-0.14, 0.14)) * S / 9, y = (j + R(-0.12, 0.12)) * S / 14, r = R(20, 27), col = Brush.mix(COL.stone, R() < 0.5 ? '#6b7088' : '#9a98a4', R(0.05, 0.4)), sd = i * 7 + j * 3 + 1; at(x, y, r * 1.5, () => { c.scale(1.18, 1); c.fillStyle = '#4a4d62'; blobShape(c, r + 1.6, 0.66, sd); c.fill(); c.fillStyle = col; blobShape(c, r - 0.6, 0.64, sd); c.fill(); c.save(); blobShape(c, r - 0.6, 0.64, sd); c.clip(); c.fillStyle = 'rgba(30,30,56,0.24)'; c.beginPath(); c.ellipse(4, r * 0.56, r * 1.1, r * 0.36, 0.1, 0, 6.3); c.fill(); c.fillStyle = 'rgba(226,232,250,0.22)'; c.beginPath(); c.ellipse(-3, -r * 0.5, r * 0.9, r * 0.2, -0.06, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(40,40,64,0.35)'; c.lineWidth = 0.9; if (sd % 3 === 0) { c.beginPath(); c.moveTo(-r * 0.4, -r * 0.5); c.lineTo(-r * 0.1, -r * 0.05); c.lineTo(-r * 0.3, r * 0.4); c.stroke(); } c.restore(); }); }
    for (let i = 0; i < 440; i++) { const k = R() < 0.4, r = R(0.5, 1.2); at(R(0, S), R(0, S), 3, () => { c.fillStyle = k ? 'rgba(236,240,255,0.4)' : 'rgba(36,36,58,0.5)'; circleOn(c, 0, 0, r); c.fill(); }); }
  });
  // the back wall of a hole: the same earth and rock, far darker and cooler, with claw and pick marks
  const wallTex = (key, src, col, k) => sc => texture(key, 12, sc, (c, S, R) => { c.drawImage(src(sc), 0, 0, S, S); c.fillStyle = Brush.a(col, k); c.fillRect(0, 0, S, S); for (let i = 0; i < 90; i++) { const x = R(10, S - 24), y = R(10, S - 24), a = R(0.5, 1.3); for (let j = 0; j < 3; j++) { c.strokeStyle = 'rgba(14,10,24,0.4)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + j * 3.4, y + j); c.lineTo(x + j * 3.4 + Math.cos(a) * 9, y + j + Math.sin(a) * 9); c.stroke(); c.strokeStyle = 'rgba(210,200,220,0.12)'; c.beginPath(); c.moveTo(x + j * 3.4 + 1, y + j); c.lineTo(x + j * 3.4 + 1 + Math.cos(a) * 9, y + j + Math.sin(a) * 9); c.stroke(); } } });
  const dirtBack = wallTex('dirtback', dirtTex, '#2a1a2c', 0.62), stoneBack = wallTex('stoneback', stoneTex, '#20223e', 0.62);

  /* ---------- a chunk ---------- */
  const F = (x, y, k) => (hash(x * 7 + k, y * 13 + k * 3) % 1000) / 1000;
  const solidN = (x, y) => x < 0 || x >= CO || y >= RO || isN(cellAt(x, y)); // natural and solid (the world goes on past the edges)
  const any = (x, y) => x < 0 || x >= CO || y >= RO || !!cellAt(x, y);
  // the outline of natural ground in this cell: corners rounded where two sides meet the air
  function cellPath(c, x, y, grow = 0) {
    const X = x * T, Y = y * T, u = any(x, y - 1), d = any(x, y + 1), l = any(x - 1, y), r = any(x + 1, y), q = 9, g = grow, a = [!u && !l ? q : 0, !u && !r ? q : 0, !d && !r ? q : 0, !d && !l ? q : 0], gl = l ? 0.4 : g, gr = r ? 0.4 : g, gu = u ? 0.4 : g, gd = d ? 0.4 : g;
    c.moveTo(X - gl + a[0], Y - gu); c.lineTo(X + T + gr - a[1], Y - gu); if (a[1]) c.quadraticCurveTo(X + T + gr, Y - gu, X + T + gr, Y - gu + a[1]); c.lineTo(X + T + gr, Y + T + gd - a[2]); if (a[2]) c.quadraticCurveTo(X + T + gr, Y + T + gd, X + T + gr - a[2], Y + T + gd); c.lineTo(X - gl + a[3], Y + T + gd); if (a[3]) c.quadraticCurveTo(X - gl, Y + T + gd, X - gl, Y + T + gd - a[3]); c.lineTo(X - gl, Y - gu + a[0]); if (a[0]) c.quadraticCurveTo(X - gl, Y - gu, X - gl + a[0], Y - gu); c.closePath();
  }
  const fillTex = (c, t, sc) => { const p = c.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([1 / sc, 0, 0, 1 / sc, 0, 0])); return p; };
  function paintChunk(c, gx, gy, sc) {
    const x0 = gx * CH - 1, y0 = gy * CH - 1, x1 = x0 + CH + 1, y1 = y0 + CH + 1, each = fn => { for (let y = Math.max(0, y0); y <= Math.min(RO - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(CO - 1, x1); x++) fn(x, y, cellAt(x, y)); };
    const st = G.mst;
    // 1. what is dug out: the back wall
    const under = (x, y) => y >= ZF.surf[x], rocky = (x, y) => y >= ZF.stone[x];
    for (const [t, on] of [[dirtBack, (x, y) => !rocky(x, y)], [stoneBack, rocky]]) { c.fillStyle = fillTex(c, t(sc), sc); c.beginPath(); each((x, y) => { if (under(x, y) && on(x, y)) { const top = y === ZF.surf[x] ? 5 : 0; c.rect(x * T - 0.4, y * T - 0.4 + top, T + 0.8, T + 0.8 - top); } }); c.fill(); }
    each((x, y, q) => { // shade under a roof and beside a wall, a lit floor
      if (q || !under(x, y)) return; const X = x * T, Y = y * T; let g;
      if (any(x, y - 1)) { g = c.createLinearGradient(0, Y, 0, Y + 16); g.addColorStop(0, 'rgba(10,6,22,0.62)'); g.addColorStop(1, 'rgba(10,6,22,0)'); c.fillStyle = g; c.fillRect(X, Y, T, 16); }
      if (any(x - 1, y)) { g = c.createLinearGradient(X, 0, X + 11, 0); g.addColorStop(0, 'rgba(10,6,22,0.5)'); g.addColorStop(1, 'rgba(10,6,22,0)'); c.fillStyle = g; c.fillRect(X, Y, 11, T); }
      if (any(x + 1, y)) { g = c.createLinearGradient(X + T, 0, X + T - 7, 0); g.addColorStop(0, 'rgba(10,6,22,0.36)'); g.addColorStop(1, 'rgba(10,6,22,0)'); c.fillStyle = g; c.fillRect(X + T - 7, Y, 7, T); }
    });
    // 2. the ground: rock, then earth over it with a ragged lower edge
    const nat = (grow, on) => { c.beginPath(); each((x, y, q) => { if (isN(q) && (!on || on(x, y, q))) cellPath(c, x, y, grow); }); };
    nat(2); c.fillStyle = '#2c2030'; c.fill();
    nat(0, (x, y, q) => q.k !== 'bed'); c.fillStyle = fillTex(c, stoneTex(sc), sc); c.fill();
    c.save(); nat(0, (x, y, q) => q.k !== 'bed'); c.clip(); const dp = () => { c.beginPath(); each((x, y, q) => { if (!isN(q) || q.k !== 'dirt') return; const X = x * T, Y = y * T; c.rect(X - 0.5, Y - 0.5, T + 1, T + 1); if (solidN(x, y + 1) && !(cellAt(x, y + 1) || {}).ore && (cellAt(x, y + 1) || {}).k === 'stone') { c.moveTo(X - 0.5, Y + T - 1); c.lineTo(X + T + 0.5, Y + T - 1); for (let i = 5; i >= 0; i--) c.lineTo(X + i * 6, Y + T + 2 + F(x, y, i) * 7); c.closePath(); } }); }; dp(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(44,30,40,0.55)'; c.lineWidth = 3; c.stroke(); dp(); c.fillStyle = fillTex(c, dirtTex(sc), sc); c.fill(); c.restore();
    each((x, y, q) => { if (isN(q) && q.k === 'bed') bedrock(c, x, y); });
    each((x, y, q) => { if (isN(q) && q.ore) oreArt(c, x * T + 15, y * T + 15, q.ore, hash(x, y)); });
    each((x, y, q) => { if (!isN(q) || q.ore || q.k === 'bed') return; const h = hash(x * 3 + 1, y * 5) % 41; if (h < 4) buried(c, x * T + 15, y * T + 17, q.k === 'dirt' ? (h ? 3 : 4) : h, x + y); });
    // 3. darker the farther it is from the air (blended from cell to cell)
    const n = CH + 6, dk = document.createElement('canvas'), dc = dk.getContext('2d'); dk.width = dk.height = n; const bx = gx * CH - 3, by = gy * CH - 3;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = bx + i, y = by + j; let d = any(x, y) ? 4.2 : 0; if (d) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (!any(x + dx, y + dy)) d = Math.min(d, Math.hypot(dx, dy)); dc.fillStyle = `rgba(18,14,38,${(clamp((d - 0.8) / 3.4, 0, 1) * 0.34).toFixed(3)})`; dc.fillRect(i, j, 1, 1); }
    c.save(); nat(0); c.clip(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(dk, bx * T, by * T, n * T, n * T); c.restore();
    // 4. edges to the air: a lit top, a dark underside with roots, and turf where grass has always grown
    each((x, y, q) => {
      if (!isN(q) || q.k === 'bed') return; const X = x * T, Y = y * T, u = any(x, y - 1), d = any(x, y + 1), l = any(x - 1, y), r = any(x + 1, y);
      if (!d) { c.fillStyle = 'rgba(16,8,26,0.4)'; c.fillRect(X + (l ? 0 : 5), Y + T - 6, T - (l ? 0 : 5) - (r ? 0 : 5), 6); if (q.k === 'dirt') for (let i = 0; i < 4; i++) { const rx = X + 4 + F(x, y, i + 20) * 22, L = 5 + F(x, y, i + 30) * 11; c.strokeStyle = 'rgba(176,134,92,0.85)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(rx, Y + T - 2); c.quadraticCurveTo(rx + 3, Y + T + L * 0.6, rx - 1, Y + T + L); c.stroke(); } }
      if (!l) { c.fillStyle = 'rgba(16,8,26,0.24)'; c.fillRect(X, Y + 6, 4, T - 10); } if (!r) { c.fillStyle = 'rgba(255,232,196,0.2)'; c.fillRect(X + T - 3, Y + 8, 2.4, T - 14); }
      if (!u) { const turf = y === ZF.surf[x] && !(st.bare && st.bare[idx(x, y)]); if (turf) grass(c, x, y, !any(x - 1, y), !any(x + 1, y)); else { c.fillStyle = q.k === 'dirt' ? 'rgba(255,214,164,0.42)' : 'rgba(226,234,255,0.42)'; rrOn(c, X + (l ? 0 : 6), Y + 0.6, T - (l ? 0 : 6) - (r ? 0 : 6), 2.4, 1.2); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = q.k === 'dirt' ? '#8d6040' : '#8d92a4'; circleOn(c, X + 5 + F(x, y, i) * 20, Y + 0.6, 1.2 + F(x, y, i + 5) * 1.6); c.fill(); } } }
    });
    // 5. blocks
    each((x, y, q) => { if (q && q.by >= 0 && q.k !== 'turret') { const X = x * T, Y = y * T; c.fillStyle = 'rgba(18,10,28,0.92)'; c.beginPath(); const b = [any(x, y - 1), any(x + 1, y), any(x, y + 1), any(x - 1, y)]; c.rect(X - (b[3] ? 0 : 2), Y - (b[0] ? 0 : 2), T + (b[3] ? 0 : 2) + (b[1] ? 0 : 2), T + (b[0] ? 0 : 2) + (b[2] ? 0 : 2)); c.fill(); } });
    each((x, y, q) => { if (q && q.by >= 0) block(c, x, y, q); });
  }
  function bedrock(c, x, y) { const X = x * T, Y = y * T; c.fillStyle = '#3a3650'; c.fillRect(X - 0.5, Y - 0.5, T + 1, T + 1); for (let i = 0; i < 5; i++) { const px = X + F(x, y, i) * 26, py = Y + F(x, y, i + 9) * 24, s = 7 + F(x, y, i + 4) * 11; c.fillStyle = ['#2c2940', '#4a4664', '#343050', '#544f70', '#2a263c'][i]; c.beginPath(); c.moveTo(px, py); c.lineTo(px + s, py + s * 0.2); c.lineTo(px + s * 0.7, py + s * 0.8); c.lineTo(px - s * 0.2, py + s * 0.6); c.closePath(); c.fill(); } c.fillStyle = 'rgba(190,190,240,0.3)'; c.fillRect(X + F(x, y, 7) * 20, Y + F(x, y, 8) * 20, 7, 1.2); }
  function buried(c, x, y, k, h) { // an old bone, a shell, a worm, a boot
    c.save(); c.translate(x, y); c.rotate(k === 4 ? 0.3 : (h % 7) * 0.4 - 1.2); c.lineCap = 'round';
    if (k === 0 || k === 2) { for (const [col, w] of [['rgba(40,34,52,0.7)', 5.4], ['#cfc6b0', 3]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); for (const s of [-1, 1]) for (const u of [-2.2, 2.2]) { circleOn(c, s * 9, u, w * 0.72 + 0.6); c.fill(); } } }
    else if (k === 1) { for (const [col, w] of [['rgba(40,34,52,0.7)', 4.4], ['#bdb4a4', 2.4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let a = 0; a < 11; a += 0.35) c.lineTo(Math.cos(a) * a * 0.95, Math.sin(a) * a * 0.95); c.stroke(); } }
    else if (k === 3) { for (const [col, w] of [['#7c3f44', 4.6], ['#e59a92', 2.8]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-8, 1); c.bezierCurveTo(-3, -7, 2, 7, 8, -1); c.stroke(); } }
    else { c.fillStyle = '#2c1c22'; rrOn(c, -7, -9, 9.6, 15, 3); c.fill(); rrOn(c, -7, 0, 16, 7.6, 3); c.fill(); c.fillStyle = '#a8683e'; rrOn(c, -5.8, -8, 7.2, 13, 2.4); c.fill(); rrOn(c, -5.8, 0.6, 13.6, 4.6, 2.2); c.fill(); c.fillStyle = '#c9a070'; c.fillRect(-5.8, -8, 7.2, 1.8); }
    c.restore();
  }
  function oreArt(c, x, y, k, h) {
    if (k === 'gem') { SkyArt.crystal(c, x - 5, y + 9, 20, -0.25, '#ff86b4'); SkyArt.crystal(c, x + 6, y + 10, 15, 0.35, '#ffb0cc'); return; }
    const A = k === 'gold' ? ['#7a4e10', '#f2b632', '#fff0a8'] : ['#5a3426', '#d08a5c', '#ffd8b8'];
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + h % 7, d = i ? 8.4 : 0, r = i ? 3 + (h >> i) % 3 : 5, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.86; c.fillStyle = A[0]; blob(c, px + 0.6, py + 1.2, r + 1.4, h + i); c.fill(); c.fillStyle = A[1]; blob(c, px, py, r, h + i); c.fill(); c.fillStyle = A[2]; c.beginPath(); c.ellipse(px - r * 0.3, py - r * 0.36, r * 0.42, r * 0.24, -0.5, 0, 6.3); c.fill(); }
  }
  const blob = (c, x, y, r, s) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + s % 5, q = r * (0.85 + ((s * (i + 2)) % 5) * 0.06); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  function grass(c, x, y, L, R2) {
    const X = x * T, Y = y * T, G0 = ['#4c7a34', '#75a845', '#a8cf62'], a = L ? -3 : -0.5, b = R2 ? T + 3 : T + 0.5;
    c.fillStyle = 'rgba(30,18,20,0.35)'; c.fillRect(X, Y + 9, T, 4);
    const lip = (d, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X + a, Y + 4); c.quadraticCurveTo(X + a, Y - 2.5, X + a + 4, Y - 2.5); c.lineTo(X + b - 4, Y - 2.5); c.quadraticCurveTo(X + b, Y - 2.5, X + b, Y + 4); for (let i = 5; i >= 0; i--) { const u = X + a + (b - a) * i / 5; c.quadraticCurveTo(u + 3, Y + d + 4 + F(x, i, 3) * 5, u, Y + d + F(x, i, 5) * 3); } c.closePath(); c.fill(); };
    lip(8, G0[0]); lip(4.4, G0[1]); c.fillStyle = Brush.a(G0[2], 0.95); rrOn(c, X + a + 2, Y - 2.4, b - a - 4, 2.6, 1.3); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = X + i * 3.5 + F(x, y, i + 40) * 3, h = 3.5 + F(x, y, i + 50) * 6.5; c.strokeStyle = [G0[1], G0[2], G0[0], '#c9b552'][(i + x) % 4]; c.lineWidth = 1.7; c.beginPath(); c.moveTo(u, Y - 1); c.quadraticCurveTo(u + 0.5, Y - h * 0.6, u + (F(x, y, i + 60) - 0.5) * 7, Y - h); c.stroke(); }
    const w = hash(x, 77) % 9; if (w < 2) { const u = X + 8 + F(x, y, 70) * 14, col = w ? '#ffd34a' : '#f4f0ff'; for (let i = 0; i < 5; i++) { c.fillStyle = col; circleOn(c, u + Math.cos(i * 1.257) * 2, Y - 7 + Math.sin(i * 1.257) * 2, 1.7); c.fill(); } c.fillStyle = '#d9862f'; circleOn(c, u, Y - 7, 1.3); c.fill(); } else if (w === 3) Brush.mushroom(c, X + 20, Y, 10, { cap: '#d9503f' }, x); else if (w > 6) for (let i = 0; i < 3; i++) { c.fillStyle = ZFS.FALL[(x + i) % 7]; c.save(); c.translate(X + 5 + i * 8, Y - 2.4); c.rotate(F(x, i, 9) * 6); c.beginPath(); c.ellipse(0, 0, 3.4, 1.8, 0, 0, 6.3); c.fill(); c.restore(); }
  }
  /* ----- blocks: each kind has its own look (3 of them, picked by the cell) ----- */
  const same = (x, y, k) => { const c = cellAt(x, y); return !!c && c.by >= 0 && c.k === k; };
  const PAINT = {
    dirt(c, v) { // sandbag and sod: packed earth held by a woven mat
      c.fillStyle = '#84573a'; c.fillRect(0, 0, T, T); for (let j = 0; j < 3; j++) for (let i = -1; i < 2; i++) { const x = i * 17 + (j % 2) * 8.5 + 1 + v, y = j * 10; c.fillStyle = '#5a3826'; rrOn(c, x, y + 0.6, 16.4, 9.6, 4); c.fill(); c.fillStyle = ['#9a6a45', '#8a5c3c', '#a5744c'][(i + j + v + 3) % 3]; rrOn(c, x + 0.7, y + 0.4, 15, 8.4, 3.8); c.fill(); c.fillStyle = 'rgba(255,228,184,0.34)'; rrOn(c, x + 2.4, y + 1.1, 11, 1.8, 0.9); c.fill(); c.strokeStyle = 'rgba(66,38,24,0.4)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + 5, y + 2); c.lineTo(x + 5.6, y + 8); c.moveTo(x + 11, y + 2); c.lineTo(x + 10.6, y + 8); c.stroke(); } },
    wood(c, v) { Brush.boards(c, 0, 0, T, T, ['#b5804a', '#a87342', '#bd8a52'][v], 21 + v * 4, { row: 7.5, nails: 0 }); if (v !== 1) { c.save(); c.translate(15, 15); c.rotate(v ? 0.785 : -0.785); Brush.boards(c, -19, -3.4, 38, 6.8, '#94633a', 5 + v, { row: 7, nails: 0 }); c.strokeStyle = 'rgba(50,26,18,0.55)'; c.lineWidth = 1; c.strokeRect(-19, -3.4, 38, 6.8); c.restore(); } for (const [x, y] of [[4, 4], [26, 4], [4, 26], [26, 26]]) { c.fillStyle = '#3c2c30'; circleOn(c, x, y, 1.7); c.fill(); c.fillStyle = '#c8ccd8'; circleOn(c, x - 0.4, y - 0.5, 0.8); c.fill(); } },
    stone(c, v) { Brush.stones(c, -v * 3, 0, T + v * 3 + 2, T, '#9aa0b0', 31 + v * 5, { row: 10, moss: 0.4 }); },
    metal(c, v) { const g = c.createLinearGradient(0, 0, T, T); g.addColorStop(0, '#b6c8d2'); g.addColorStop(0.45, '#8ea6b6'); g.addColorStop(1, '#657c8e'); c.fillStyle = g; c.fillRect(0, 0, T, T); c.fillStyle = 'rgba(38,52,72,0.35)'; c.fillRect(0, 13.6, T, 2); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(0, 15.6, T, 1); c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(4 + i * 7 + v * 2, 11); c.lineTo(9 + i * 7 + v * 2, 4); } c.stroke(); if (v === 1) { c.save(); c.beginPath(); c.rect(2, 20, 26, 6); c.clip(); c.fillStyle = '#f0bc34'; c.fillRect(2, 20, 26, 6); c.fillStyle = '#30303c'; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(i * 7, 26); c.lineTo(i * 7 + 5, 20); c.lineTo(i * 7 + 8.5, 20); c.lineTo(i * 7 + 3.5, 26); c.fill(); } c.restore(); } for (const [x, y] of [[4, 4.4], [26, 4.4], [4, 26], [26, 26], [15, 4.4], [15, 26]]) { if (v === 1 && y > 20 && x === 15) continue; c.fillStyle = 'rgba(30,40,60,0.55)'; circleOn(c, x + 0.4, y + 0.7, 2.2); c.fill(); c.fillStyle = '#d6e4ec'; circleOn(c, x, y, 1.8); c.fill(); } if (v === 2) { c.fillStyle = 'rgba(176,96,52,0.5)'; for (const [x, y, r] of [[21, 9, 3], [23, 12, 2.2], [8, 24, 2.6]]) { circleOn(c, x, y, r); c.fill(); } } },
    crystal(c, v) { const g = c.createLinearGradient(0, 0, T, T); g.addColorStop(0, '#ffd2e2'); g.addColorStop(0.4, '#ff8ab6'); g.addColorStop(1, '#c43a78'); c.fillStyle = g; c.fillRect(0, 0, T, T); const P = [[[0, 0], [16 + v * 2, 0], [10, 13]], [[16 + v * 2, 0], [30, 0], [30, 14], [18, 17], [10, 13]], [[0, 0], [10, 13], [6, 30], [0, 30]], [[10, 13], [18, 17], [21, 30], [6, 30]], [[18, 17], [30, 14], [30, 30], [21, 30]]]; P.forEach((p, i) => { c.fillStyle = ['rgba(255,255,255,0.5)', 'rgba(255,200,222,0.4)', 'rgba(255,120,170,0.3)', 'rgba(150,20,80,0.24)', 'rgba(110,10,70,0.34)'][i]; c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,240,248,0.65)'; c.lineWidth = 0.9; c.stroke(); }); c.strokeStyle = '#7c8ea0'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, T - 3, T - 3); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.9; c.strokeRect(0.6, 0.6, T - 1.2, T - 1.2); for (const [x, y] of [[3, 3], [27, 3], [3, 27], [27, 27]]) { c.fillStyle = '#dfe9f0'; circleOn(c, x, y, 1.9); c.fill(); } },
    turret(c, v, lv) { c.clearRect(0, 0, T, 11); const g = c.createLinearGradient(0, 0, T, 0); const col = ['#7d8898', '#7f9a6c', '#b0803c'][lv || 0]; g.addColorStop(0, Brush.dark(col, 0.35)); g.addColorStop(0.55, Brush.lite(col, 0.25)); g.addColorStop(1, Brush.dark(col, 0.2)); c.fillStyle = 'rgba(18,10,28,0.92)'; c.beginPath(); c.moveTo(-1, T); c.lineTo(3, 12); c.lineTo(27, 12); c.lineTo(31, T); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(1, T - 1); c.lineTo(5, 14); c.lineTo(25, 14); c.lineTo(29, T - 1); c.closePath(); c.fill(); c.fillStyle = 'rgba(20,20,40,0.45)'; c.fillRect(8, 19, 14, 6); c.fillStyle = lv > 1 ? '#ffd36b' : '#8effb0'; for (let i = 0; i <= (lv || 0); i++) { circleOn(c, 11 + i * 4, 22, 1.5); c.fill(); } for (const x of [4.4, 25.6]) { c.fillStyle = '#e4ebf2'; circleOn(c, x, 27, 1.5); c.fill(); } },
  };
  function block(c, x, y, q) {
    const v = hash(x, y + 5) % 3; c.save(); c.translate(x * T, y * T); if (q.k !== 'turret') { c.beginPath(); c.rect(0, 0, T, T); c.clip(); }
    PAINT[q.k](c, v, q.lv);
    if (q.k !== 'turret') { // one solid wall: a lit top and right side, a shaded foot, only where it ends
      const u = same(x, y - 1, q.k), d = same(x, y + 1, q.k), l = same(x - 1, y, q.k), r = same(x + 1, y, q.k);
      c.fillStyle = 'rgba(255,248,226,0.42)'; if (!u) c.fillRect(0, 0, T, 1.8); c.fillStyle = 'rgba(255,248,226,0.22)'; if (!r) c.fillRect(T - 1.6, 0, 1.6, T); c.fillStyle = 'rgba(20,8,32,0.34)'; if (!d) c.fillRect(0, T - 3, T, 3); c.fillStyle = 'rgba(20,8,32,0.24)'; if (!l) c.fillRect(0, 0, 2.6, T); c.fillStyle = 'rgba(20,8,32,0.3)'; if (d) c.fillRect(0, T - 0.8, T, 0.8); if (r) c.fillRect(T - 0.8, 0, 0.8, T);
    }
    c.restore();
  }
  // a block's picture alone (HUD, the build cursor, crates)
  const icon = (k, lv = 0) => artSprite('zfico' + k + lv, 38, 38, 4, 4, c => { c.fillStyle = 'rgba(18,10,28,0.9)'; if (k !== 'turret') { rrOn(c, -2, -2, T + 4, T + 4, 3); c.fill(); } c.save(); c.beginPath(); c.rect(0, 0, T, T); c.clip(); PAINT[k](c, 0, lv); c.restore(); if (k === 'turret') head(c, 15, 11, 0, 0, lv); }, 1.4);

  /* ---------- the chunks on screen ---------- */
  let CK = { st: null, map: new Map(), sc: 0 };
  KEPT.push(() => { CK = { st: null, map: new Map(), sc: 0 }; });
  function draw(st, V) {
    const sc = Math.min(Pictures.finest, Math.max(1, canvas.width / W) * 1.25);
    if (CK.st !== st || CK.sc !== sc) { CK = { st, map: new Map(), sc }; st.touched.length = 0; }
    const gx1 = Math.ceil(CO / CH), gy1 = Math.ceil(RO / CH);
    for (const i of st.touched) { const x = i % CO, y = (i / CO) | 0; for (let gy = Math.floor((y - 3) / CH); gy <= Math.floor((y + 3) / CH); gy++) for (let gx = Math.floor((x - 3) / CH); gx <= Math.floor((x + 3) / CH); gx++) { const k = CK.map.get(gy * 64 + gx); if (k) k.old = Math.max(k.old, gx * CH <= x + 1 && x - 1 < gx * CH + CH && gy * CH <= y + 1 && y - 1 < gy * CH + CH ? 2 : 1); } }
    st.touched.length = 0; let budget = 3;
    const a0 = clamp(Math.floor(V.x / T / CH), 0, gx1 - 1), a1 = clamp(Math.floor((V.x + V.w) / T / CH), 0, gx1 - 1), b0 = clamp(Math.floor((V.y - 10) / T / CH), 0, gy1 - 1), b1 = clamp(Math.floor((V.y + V.h) / T / CH), 0, gy1 - 1), S = CH * T;
    for (let gy = b0; gy <= b1; gy++) for (let gx = a0; gx <= a1; gx++) {
      const id = gy * 64 + gx; let k = CK.map.get(id);
      if (!k || k.old === 2 || (k.old === 1 && budget > 0)) {
        if (!k) { k = { cv: document.createElement('canvas'), old: 0 }; k.cv.width = k.cv.height = Math.ceil((S + PAD * 2) * sc); CK.map.set(id, k); }
        budget--; k.old = 0; const c = k.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.cv.width, k.cv.height); c.setTransform(sc, 0, 0, sc, (PAD - gx * S) * sc, (PAD - gy * S) * sc); paintChunk(c, gx, gy, sc);
      }
      // only its own cells (and the grass standing over its top edge when there is nothing above)
      const up = PAD; ctx.drawImage(k.cv, PAD * sc, (PAD - up) * sc, S * sc, (S + up) * sc, gx * S - 0.15, gy * S - up, S + 0.3, S + up + 0.15);
    }
  }
  // cracks, white hits, turret heads: live, on top
  function live(st, V, t) {
    const x0 = Math.max(0, Math.floor(V.x / T)), x1 = Math.min(CO - 1, Math.floor((V.x + V.w) / T)), y0 = Math.max(0, Math.floor(V.y / T)), y1 = Math.min(RO - 1, Math.floor((V.y + V.h) / T));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = st.cell[idx(x, y)]; if (!c || c.k === 'bed') continue; const X = x * T, Y = y * T;
      const age = c.born !== undefined ? t - c.born : 9; if (age < 0.22 && age >= 0) { const k = 1 - age / 0.22; ctx.fillStyle = `rgba(255,252,236,${0.75 * k})`; const g = 5 * k; ctx.fillRect(X - g, Y - g, T + g * 2, T + g * 2); }
      if (c.mine > 0 || (c.hp < c.max - 0.01)) { const u = Math.max(c.mine / ZF.stoneHits, 1 - c.hp / c.max), n = u > 0.66 ? 3 : u > 0.33 ? 2 : 1, v = hash(x, y) % 3; blitSprite(artSprite('zfcrk' + n + v, 32, 32, 1, 1, q => cracks(q, n, v), 1.4), X, Y); }
      if (c.hit > 0) { c.hit -= 1 / 60; ctx.fillStyle = `rgba(255,255,255,${0.9 * Math.min(0.22, c.hit)})`; ctx.fillRect(X, Y, T, T); }
      if (c.k === 'turret') { const a = c.aim != null ? c.aim : x < CO / 2 ? Math.PI : 0; head(ctx, X + 15, Y + 11, a, c.rec || 0, c.lv || 0); if (c.hp < c.max * 0.5 && Math.random() < 0.1) FX.smoke(X + 15, Y + 8, 1, 'rgba(70,60,70,0.7)', 6); }
      else if (c.k === 'crystal' && ((hash(x, y) + Math.floor(t * 1.5)) % 23) === 0) { const p = (t * 1.5) % 1; ctx.fillStyle = `rgba(255,255,255,${Math.sin(p * Math.PI) * 0.9})`; const r = 5 * Math.sin(p * Math.PI); ctx.beginPath(); ctx.moveTo(X + 9, Y + 8 - r); ctx.quadraticCurveTo(X + 9, Y + 8, X + 9 + r, Y + 8); ctx.quadraticCurveTo(X + 9, Y + 8, X + 9, Y + 8 + r); ctx.quadraticCurveTo(X + 9, Y + 8, X + 9 - r, Y + 8); ctx.quadraticCurveTo(X + 9, Y + 8, X + 9, Y + 8 - r); ctx.fill(); }
    }
  }
  function cracks(c, n, v) { const P = [[[5, 2, 12, 11, 8, 19, 14, 28], [12, 11, 22, 8, 27, 14], [8, 19, 18, 22, 25, 29], [20, 1, 22, 8]], [[27, 4, 17, 12, 20, 21, 12, 29], [17, 12, 7, 9, 2, 15], [20, 21, 28, 24], [7, 9, 9, 1]], [[14, 1, 15, 10, 6, 17, 9, 28], [15, 10, 25, 15, 23, 25], [6, 17, 1, 14], [25, 15, 29, 9]]][v]; c.lineJoin = c.lineCap = 'round'; for (const [col, w, d] of [['rgba(255,255,255,0.32)', 1.1, 0.8], ['rgba(18,10,24,0.85)', 1.0 + n * 0.28, 0]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i <= Math.min(3, n); i++) { if (i === 3 && n < 3) break; if (i >= n + 1) break; c.beginPath(); for (let k = 0; k < P[i].length; k += 2) c.lineTo(P[i][k] + d, P[i][k + 1] + d); c.stroke(); } } if (n === 3) { c.fillStyle = 'rgba(18,10,24,0.85)'; c.beginPath(); c.moveTo(P[0][2] - 3, P[0][3] - 3); c.lineTo(P[0][2] + 4, P[0][3]); c.lineTo(P[0][2], P[0][3] + 5); c.fill(); } }
  function head(c, x, y, a, rec, lv) { // a turret's gun head: one barrel, two, or a fat one with coils
    c.save(); c.translate(x, y); if (Math.cos(a) < 0) { c.scale(-1, 1); a = Math.PI - a; } c.rotate(a); const b = -rec * 4, col = ['#5d6778', '#5f7a50', '#9a6c30'][lv];
    c.fillStyle = '#1c1a28'; for (const d of lv === 1 ? [-3.6, 3.6] : [0]) { c.fillRect(4 + b, d - (lv === 2 ? 5 : 3.2), 18, lv === 2 ? 10 : 6.4); c.fillStyle = '#aab6c6'; c.fillRect(5 + b, d - (lv === 2 ? 3.8 : 2), 15.6, lv === 2 ? 7.6 : 4); c.fillStyle = '#5a6476'; c.fillRect(5 + b, d + 0.6, 15.6, lv === 2 ? 3 : 1.4); if (lv === 2) { c.fillStyle = '#ffd36b'; for (const k of [8, 12, 16]) c.fillRect(k + b, -4.6, 1.8, 9.2); } c.fillStyle = '#1c1a28'; }
    c.beginPath(); c.arc(0, 0, 9.6, 0, 6.3); c.fill(); const g = c.createRadialGradient(-2, -4, 1, 0, 0, 9); g.addColorStop(0, Brush.lite(col, 0.5)); g.addColorStop(1, Brush.dark(col, 0.2)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 8, 0, 6.3); c.fill(); c.fillStyle = '#2a1020'; c.beginPath(); c.arc(2.6, -1, 3.1, 0, 6.3); c.fill(); c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(2.9, -1.2, 2, 0, 6.3); c.fill(); c.fillStyle = '#ffe0e0'; c.beginPath(); c.arc(2.2, -2, 0.7, 0, 6.3); c.fill(); c.restore();
  }

  /* ---------- trees, the heart, pads, crates and chests ---------- */
  const TREE = [['oak', '#d9862f', 176], ['oak', '#c4552e', 158], ['birch', '#e3b84c', 170], ['oak', '#a89a3c', 186], ['oak', '#e0a23a', 178], ['birch', '#d9862f', 164], ['oak', '#b8452c', 172], ['oak', '#c98f34', 184]];
  const trunkH = 46;
  function trees(st, t) {
    for (const q of st.trees) {
      const x = q.col * T + 15, y = (q.row + 1) * T, [kind, leaf, s] = TREE[q.look % TREE.length], can = c => Brush.tree(c, 0, 0, s, { leaf, trunk: kind === 'birch' ? '#d8cfc6' : '#5f4334' }, 5 + q.look * 3, kind), S = artSprite('zftree' + q.look, 210, 220, 105, 210, can, 1.25);
      const up = q.wood > 0, grown = cellAt(q.col, q.row + 1);
      if (up || q.fall > 0) {
        const sw = Math.sin(t * 1.1 + q.col) * 0.012 + (q.shake > 0 ? Math.sin(t * 60) * 0.03 * q.shake / 0.3 : 0), u = q.fall > 0 ? 1 - q.fall / 0.9 : 0, k = q.grow < 1 ? 0.25 + 0.75 * q.grow : 1;
        if (!up || (grown && !cellAt(q.col, q.row))) { ctx.save(); ctx.translate(x, y - (up ? 0 : 12)); if (!up) ctx.globalAlpha = Math.min(1, (1 - u) * 4); ctx.rotate(sw + (up ? 0 : u * u * 1.5 * (q.fallDir || 1))); ctx.scale(k, k); blitSprite(S, 0, up ? 0 : 12);
          if (up && q.wood < ZF.treeWood) { const n = 1 - q.wood / ZF.treeWood; ctx.fillStyle = '#e8c08a'; ctx.beginPath(); ctx.moveTo(-10, -26); ctx.lineTo(-10 + 15 * n, -19); ctx.lineTo(-10, -12); ctx.fill(); ctx.strokeStyle = '#7a4e30'; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.restore(); }
        if (up && Math.random() < 0.004) FX.leaves(x + (Math.random() - 0.5) * 80, y - s * 0.6, 1, [leaf, ZFS.FALL[q.col % 7]]);
      }
      if (!up && grown && !cellAt(q.col, q.row)) {
        blitSprite(artSprite('zfstump', 50, 40, 25, 34, c => Brush.stump(c, 0, 0, 30, { trunk: '#7b5638' }, 3), 1.3), x, y);
        const g = 1 - Math.max(0, q.regrowT) / ZF.regrow; if (g > 0.25) { ctx.strokeStyle = '#6d8a3c'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 4, y - 14); ctx.quadraticCurveTo(x + 6, y - 18 - g * 8, x + 4, y - 18 - g * 16); ctx.stroke(); ctx.fillStyle = leaf; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + 4 + d * 4 * g, y - 18 - g * 13, 4.4 * g, 2.4 * g, d * -0.5, 0, 6.3); ctx.fill(); } }
      }
    }
  }
  const HP = [[0, 27], [-15, 14], [-29, -3], [-29, -15], [-20, -26], [-9, -27], [0, -17], [9, -27], [20, -26], [29, -15], [29, -3], [15, 14]], HC = [0, -3];
  function heartArt(c, broken) { // a cut crystal heart
    const path = k => { c.beginPath(); HP.forEach(([x, y], i) => (i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k))); c.closePath(); };
    path(1.09); c.fillStyle = '#5a0a2c'; c.fill(); HP.forEach((a, i) => { const b = HP[(i + 1) % HP.length], up = -(a[1] + b[1]) / 50 + (a[0] + b[0]) / 110; c.fillStyle = Brush.mix('#d01f58', up > 0 ? '#ffc2d6' : '#7a0c3c', Math.min(0.85, Math.abs(up) * 0.8 + (i % 2) * 0.1)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] * 0.5 + HC[0], b[1] * 0.5 + HC[1]); c.lineTo(a[0] * 0.5 + HC[0], a[1] * 0.5 + HC[1]); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,214,228,0.45)'; c.lineWidth = 0.8; c.stroke(); });
    c.beginPath(); HP.forEach(([x, y], i) => { const X = x * 0.5 + HC[0], Y = y * 0.5 + HC[1]; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); const g = c.createLinearGradient(-12, -16, 12, 12); g.addColorStop(0, '#ffe4ee'); g.addColorStop(0.5, '#ff6d9c'); g.addColorStop(1, '#d81f5c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,240,246,0.8)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.moveTo(-18, -20); c.lineTo(-11, -22); c.lineTo(-20, -8); c.lineTo(-24, -10); c.closePath(); c.fill();
    if (broken) { c.strokeStyle = '#3a0418'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(8, -25); c.lineTo(-2, -11); c.lineTo(7, 1); if (broken > 1) { c.lineTo(-1, 13); c.moveTo(-2, -11); c.lineTo(-19, -7); c.moveTo(7, 1); c.lineTo(22, -2); } c.stroke(); }
  }
  function shrine(c) { // the old stone ring the heart grew out of
    c.fillStyle = 'rgba(16,8,28,0.35)'; c.beginPath(); c.ellipse(0, 0, 44, 5, 0, 0, 6.3); c.fill();
    for (const [x, w, h, col] of [[-36, 16, 13, '#7e8296'], [20, 17, 12, '#8a8ea2'], [-22, 44, 10, '#6c7086']]) { c.fillStyle = '#34324a'; rrOn(c, x - 1.5, -h - 1.5, w + 3, h + 3, 4); c.fill(); c.fillStyle = col; rrOn(c, x, -h, w, h, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; rrOn(c, x + 2, -h + 1, w - 4, 2, 1); c.fill(); c.fillStyle = 'rgba(20,14,40,0.3)'; c.fillRect(x + 1, -3, w - 2, 3); }
    c.fillStyle = '#d9a93c'; rrOn(c, -17, -14, 34, 5, 2); c.fill(); c.fillStyle = '#ffe9a0'; c.fillRect(-15, -13.6, 30, 1.4); for (const s of [-1, 1]) { c.strokeStyle = '#8a6a34'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 30, -8); c.quadraticCurveTo(s * 34, -26, s * 20, -30); c.stroke(); c.strokeStyle = '#c9a052'; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#7aa84a'; for (const [a, b] of [[33, -18], [28, -28], [36, -9]]) { c.beginPath(); c.ellipse(s * a, b, 4.4, 2.6, s * 0.7, 0, 6.3); c.fill(); } }
  }
  function heart(st, t) {
    const x = ZFK.HX, y = ZFK.HY, u = st.heart / ZF.heartMax, need = ZFG.blastNeed(st), full = st.charge >= need, over = st.phase === 'over' && st.burstDone, beat = Math.pow(Math.max(0, Math.sin(t * (u < 0.4 ? 7 : 3))), 6);
    blitSprite(artSprite('zfshrine', 100, 46, 50, 38, shrine, 1.4), x, y); if (over) { ctx.fillStyle = '#ff86b4'; for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(x - 26 + i * 9, y - 2 - (i % 2) * 2); ctx.rotate(i * 1.3); ctx.fillRect(-3, -2, 6, 4); ctx.restore(); } return; }
    const hy = y - 44 + Math.sin(t * 1.6) * 2.5, shake = st.heartFlash > 0 ? Math.sin(t * 70) * 1.6 : 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R0 = 58 + beat * 12 + (full ? 14 : 0), g = ctx.createRadialGradient(x, hy, 6, x, hy, R0); g.addColorStop(0, full ? 'rgba(255,190,120,0.55)' : 'rgba(255,80,130,0.42)'); g.addColorStop(1, 'rgba(255,60,110,0)'); ctx.fillStyle = g; circle(x, hy, R0); ctx.fill(); ctx.restore();
    // the charge: a ring of sparks that closes round it
    const n = 24, on = Math.round(n * Math.min(1, st.charge / need)); for (let i = 0; i < n; i++) { const a = -1.5708 + i / n * 6.283 + (full ? t * 1.4 : 0), px = x + Math.cos(a) * 41, py = hy + Math.sin(a) * 41; ctx.fillStyle = i < on ? (full ? '#ffe08a' : '#ffb0cc') : 'rgba(255,255,255,0.13)'; circle(px, py, i < on ? 2.5 : 1.4); ctx.fill(); }
    ctx.save(); ctx.translate(x + shake, hy); const k = 1 + beat * 0.055; ctx.scale(k, k); const br = u < 0.3 ? 2 : u < 0.62 ? 1 : 0; blitSprite(artSprite('zfheart' + br, 72, 66, 36, 34, c => heartArt(c, br), 1.5), 0, 0); if (st.heartFlash > 0.12) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff'; ctx.beginPath(); HP.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.fill(); } ctx.restore();
    if (st.phase === 'over') { const q = Math.min(1, st.overT / 1.7); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) { const a = i * 0.571 + t * 0.4, L = 30 + q * (110 + (i % 3) * 40), w = (0.05 + q * 0.09) * (i % 2 ? 1 : 0.6), g = ctx.createRadialGradient(x, hy, 8, x, hy, L); g.addColorStop(0, `rgba(255,236,226,${q})`); g.addColorStop(1, 'rgba(255,190,210,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + Math.cos(a - w) * L, hy + Math.sin(a - w) * L); ctx.lineTo(x + Math.cos(a + w) * L, hy + Math.sin(a + w) * L); ctx.fill(); } ctx.restore(); }
  }
  // a pad: a wooden stall step with its sign (the picture on it is drawn live)
  const pad = c => { c.fillStyle = 'rgba(16,8,28,0.3)'; c.beginPath(); c.ellipse(0, 0, 20, 3, 0, 0, 6.3); c.fill(); Brush.boards(c, -15, -6, 30, 6, '#a8703f', 4, { up: true, row: 6, nails: 0 }); c.fillStyle = '#f2b632'; c.fillRect(-15, -7, 30, 2); c.strokeStyle = 'rgba(40,18,16,0.7)'; c.lineWidth = 1.2; c.strokeRect(-15, -7, 30, 7); Brush.beam(c, 0, -6, 0, -52, 5, '#7e5434', 3); Brush.boards(c, -30, -88, 60, 38, '#b07a45', 8, { row: 13, nails: 1 }); c.strokeStyle = 'rgba(44,20,16,0.85)'; c.lineWidth = 2; rrOn(c, -30, -88, 60, 38, 2); c.stroke(); };
  function crateArt(c) { Brush.crate(c, 0, 0, 30, { wood: '#c08a4c' }); c.fillStyle = '#e8483a'; c.fillRect(-15, -19, 30, 7); c.fillStyle = '#fff6e4'; c.fillRect(-3, -21, 6, 11); c.fillRect(-6, -18, 12, 5); }
  function chute(c) { c.strokeStyle = 'rgba(240,230,210,0.8)'; c.lineWidth = 1.2; for (const a of [-34, -14, 14, 34]) { c.beginPath(); c.moveTo(a, -74); c.lineTo(a * 0.2, -28); c.stroke(); } for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff3dc' : '#e8573f'; c.beginPath(); c.moveTo(-40 + i * 16, -72); c.quadraticCurveTo(-34 + i * 15, -118, 0, -120); c.quadraticCurveTo(-22 + i * 15, -118, -24 + i * 16, -72); c.quadraticCurveTo(-32 + i * 16, -80, -40 + i * 16, -72); c.fill(); } c.strokeStyle = 'rgba(60,20,30,0.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-40, -72); c.quadraticCurveTo(-38, -120, 0, -120); c.quadraticCurveTo(38, -120, 40, -72); c.stroke(); }
  function chestArt(c, open) { c.fillStyle = 'rgba(10,4,20,0.4)'; c.beginPath(); c.ellipse(0, 0, 22, 3, 0, 0, 6.3); c.fill(); Brush.boards(c, -18, -15, 36, 15, '#8a5a34', 6, { row: 7, nails: 0 }); if (open) { c.fillStyle = '#ffdf7a'; c.beginPath(); c.ellipse(0, -15, 15, 5, 0, 0, 6.3); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffc53d' : '#fff0a8'; circleOn(c, -11 + i * 4.4, -17 - i % 2 * 2, 2.8); c.fill(); } Brush.boards(c, -18, -34, 36, 9, '#6e4528', 7, { row: 5, nails: 0 }); } else { c.save(); c.beginPath(); c.moveTo(-18, -15); c.quadraticCurveTo(-18, -28, 0, -28); c.quadraticCurveTo(18, -28, 18, -15); c.closePath(); c.clip(); Brush.boards(c, -18, -28, 36, 13, '#9a683c', 9, { row: 6, nails: 0 }); c.restore(); } c.strokeStyle = '#e0b040'; c.lineWidth = 2.4; for (const x of [-13, 13]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, open ? -15 : -24); c.stroke(); } c.fillStyle = '#ffd76a'; rrOn(c, -4, -18, 8, 8, 2); c.fill(); c.fillStyle = '#5a3418'; circleOn(c, 0, -14, 1.6); c.fill(); }
  // glowing mushrooms and drips in the hollows: [x, y (floor), size, seed]
  const GLOW = ZF.caves.flatMap(([x0, y0, x1, y1], i) => [[x0 * T + 16, (y1 + 1) * T, 17, i], [x1 * T + 4, (y1 + 1) * T, 13, i + 4], [(x0 + x1 + 1) / 2 * T + 8, (y1 + 1) * T, 11, i + 8]]);
  function hollows(st, t) { for (const [x, y, s, k] of GLOW) { if (!Cam.see(x, y, 60) || cellAt(Math.floor(x / T), Math.floor(y / T) - 1)) continue; blitSprite(artSprite('zfgl' + k, 60, 40, 30, 34, c => { Brush.mushroom(c, 0, 0, s, { cap: k % 2 ? '#58d8c0' : '#7ab8ff' }, k + 2); Brush.mushroom(c, 10, 0, s * 0.6, { cap: '#8ef0d0' }, k + 5); Brush.mushroom(c, -10, 0, s * 0.5, { cap: '#7ab8ff' }, k + 7); }, 1.3), x, y); Lumen.lamp(x, y - 10, 92, '#6ae8d0', 0.55 + 0.1 * Math.sin(t * 2 + k)); } }
  return { COL, draw, live, icon, head, trees, heart, pad, crateArt, chute, chestArt, hollows, trunkH, heartArt, PAINT };
})();
