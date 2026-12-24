/* Pip & Bo - Level 5-4 Rising Lava: the temple itself. The still parts (the wall behind the play space with its columns,
   statues, banners and paintings, and the rock, ledges and walkways in front) are painted once in pieces of ten rows and
   kept (lavaPiece); everything that moves is in rising-lava-cast.js.
   Each part of the climb has its own stone and its own things on the wall (LAVA_LOOK, LAVA_WALLS). */
'use strict';

const LAVA_LOOK = [
  { scene: 'lava1', stone: '#b48f69', wall: '#4b4459', trim: '#e6c48c', inlay: '#4aa595', grow: '#6f9a5a', glow: '#ff9a4a' },
  { scene: 'lava2', stone: '#a8735c', wall: '#4a3a4a', trim: '#e8b56a', inlay: '#3c9c98', grow: '', glow: '#ff9a4a' },
  { scene: 'lava3', stone: '#8f8b7e', wall: '#3d464c', trim: '#c9a05c', inlay: '#c07a3c', grow: '', glow: '#ff9a4a' },
  { scene: 'lava4', stone: '#6d5663', wall: '#3d3345', trim: '#b98672', inlay: '#ff8a3d', grow: '', glow: '#ff7a34', wild: 1 },
  { scene: 'lava5', stone: '#7b6673', wall: '#453b55', trim: '#d2ab86', inlay: '#cf5a40', grow: '', glow: '#ff8a3d', wild: 1 },
];
const LAVA_VIEW = {
  rows: 10,                 // rows in a painted piece
  pics: new Map(), keep: 9, job: 0,
  // the block pattern of a stone: 360 x 360, rows of one tile, repeating both ways
  stone(col, inlay, wild, seed) {
    return artSprite('lavastone' + col + seed, 360, 360, 0, 0, c => {
      const R = Brush.rng(seed + 31); c.fillStyle = Brush.dark(col, 0.5); c.fillRect(0, 0, 360, 360);
      if (wild) { // grown rock: facets and cracks
        c.fillStyle = col; c.fillRect(0, 0, 360, 360);
        for (let i = 0; i < 150; i++) { const x = R(0, 360), y = R(0, 360), s = R(16, 52), k = R(), a = R(0, 6.3); c.fillStyle = Brush.a(k < 0.5 ? Brush.dark(col, 0.42) : Brush.lite(col, 0.24), R(0.1, 0.3)); for (const dx of [-360, 0, 360]) for (const dy of [-360, 0, 360]) { if (x + dx < -60 || x + dx > 420 || y + dy < -60 || y + dy > 420) continue; c.save(); c.translate(x + dx, y + dy); c.rotate(a); c.beginPath(); c.moveTo(-s, -s * 0.3); c.lineTo(0, -s * 0.6); c.lineTo(s * 0.9, -s * 0.1); c.lineTo(s * 0.3, s * 0.5); c.lineTo(-s * 0.5, s * 0.4); c.fill(); c.restore(); } }
        for (let i = 0; i < 12; i++) { const x = R(20, 340), y = R(20, 300), hot = R() < 0.4; c.strokeStyle = hot ? Brush.a(inlay, 0.85) : Brush.a('#120a18', 0.5); c.lineWidth = hot ? 1.8 : 1.4; c.beginPath(); c.moveTo(x, y); let X = x, Y = y; for (let k = 0; k < 4; k++) { X = clamp(X + R(-16, 16), 4, 356); Y = Math.min(356, Y + R(8, 18)); c.lineTo(X, Y); } c.stroke(); }
        return;
      }
      for (let j = 0; j < 12; j++) {
        const cut = []; let x = 0; while (x < 330) { cut.push(x); x += R.pick([30, 45, 60, 60, 75]); } const off = j & 1 ? 22 : 0;
        cut.forEach((x0, i) => { const x1 = i < cut.length - 1 ? cut[i + 1] : 360, w = x1 - x0, k = R(), b = k < 0.14 ? Brush.dark(col, 0.16) : k > 0.86 ? Brush.lite(col, 0.13) : Brush.mix(col, k < 0.5 ? '#8a6a5c' : '#a9a2ac', R(0, 0.22)), glyph = w >= 45 && R() < 0.2 ? R.int(0, 3) : -1, q0 = R.at();
          for (const dx of [0, -360]) { R.at(q0); const X = x0 + off + dx + 1, Y = j * 30 + 1, A = w - 2, B = 28; if (X > 360 || X + A < 0) continue;
            c.fillStyle = b; rrOn(c, X, Y, A, B, 3.5); c.fill(); c.fillStyle = Brush.a('#fff0d8', 0.2); rrOn(c, X + 1.5, Y + 1, A - 3, 2.2, 1); c.fill(); c.fillStyle = Brush.a('#180c1c', 0.26); rrOn(c, X + 1, Y + B - 4, A - 2, 4, 2); c.fill(); c.fillRect(X + A - 2, Y + 3, 2, B - 6);
            for (let n = 0; n < 5; n++) { c.fillStyle = Brush.a(R() < 0.45 ? '#ffffff' : '#180c1c', R(0.05, 0.14)); circleOn(c, X + R(3, A - 3), Y + R(4, B - 4), R(0.6, 2.2)); c.fill(); }
            if (R() < 0.16) { c.strokeStyle = Brush.a('#180c1c', 0.45); c.lineWidth = 1; const cx = X + R(6, A - 6); c.beginPath(); c.moveTo(cx, Y); c.lineTo(cx + 4, Y + 9); c.lineTo(cx - 2, Y + 17); c.lineTo(cx + 2, Y + 24); c.stroke(); }
            if (glyph >= 0) LAVA_VIEW.glyph(c, X + A / 2, Y + 14, glyph, 9, Brush.dark(b, 0.36), Brush.a(inlay, 0.75)); } });
      }
    });
  },
  // small carvings: steps, sun, eye, wave
  glyph(c, x, y, k, r, cut, fill) {
    c.save(); c.translate(x, y); c.strokeStyle = cut; c.fillStyle = fill; c.lineWidth = r * 0.24; c.lineJoin = 'miter';
    if (k === 0) { c.beginPath(); for (const [a, b] of [[-1, 0.8], [-1, 0.2], [-0.5, 0.2], [-0.5, -0.3], [0, -0.3], [0, -0.85], [0.5, -0.85], [0.5, -0.3], [1, -0.3], [1, 0.8]]) c.lineTo(a * r, b * r); c.closePath(); c.fill(); c.stroke(); }
    else if (k === 1) { for (let i = 0; i < 8; i++) { const a = i * 0.7854; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } circleOn(c, 0, 0, r * 0.46); c.fill(); c.stroke(); }
    else if (k === 2) { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 1.1, r, 0); c.quadraticCurveTo(0, r * 1.1, -r, 0); c.fill(); c.stroke(); c.fillStyle = cut; circleOn(c, 0, 0, r * 0.26); c.fill(); }
    else { c.beginPath(); c.arc(0, 0, r * 0.75, 0.4, 5.4); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.32, 0.4, 5.4); c.stroke(); }
    c.restore();
  },
  // which part a row belongs to (the rock between two parts: half each)
  partAt(r) { const st = G.mst; for (let i = st.secs.length - 1; i > 0; i--) if (r <= st.secs[i].floorR + (st.secs[i - 1].part.join === 'lift' ? 4 : -1)) return i; return 0; },
  // rock that is painted here ('#' in the map; the walls of the crater end in a jagged rim, above it only the air holds you)
  rockAt(r, c) {
    const st = G.mst, g = st.rockMap; if (c < 0 || c >= LAVA.cols) return true; if (r >= st.N) return true; if (r < 0 || !g[r * LAVA.cols + c]) return false;
    const S = st.secs[st.secs.length - 1]; if (r > S.floorR) return true;
    const o = LAVA.off, side = c <= o ? o - c : c >= o + 31 ? c - o - 31 : -1; return side < 0 || r >= S.topR + 2 + ((hash(c, 77) >>> 0) % 3) - side * 0.6 || (side === 0 && r >= S.topR + 1);
  },
  prepare(st) { const g = st.rockMap = new Uint8Array(st.N * LAVA.cols); st.plank = new Uint8Array(st.N * LAVA.cols); for (let r = 0; r < st.N; r++) for (let c = 0; c < LAVA.cols; c++) { if (st.tall[r][c] === '#') g[r * LAVA.cols + c] = 1; if (st.tall[r][c] === '=') st.plank[r * LAVA.cols + c] = 1; } for (const D of st.seals) for (let k = 0; k < D.w; k++) g[D.r * LAVA.cols + D.c + k] = 0; },
  // the two pictures of piece k (0 = the top ten rows): { back, front }
  piece(k) {
    const st = G.mst, sc = Math.max(1, Math.min(2.5, canvas.width / W)), key = k + '|' + sc, was = this.pics.get(key);
    if (was) { this.pics.delete(key); this.pics.set(key, was); return was; }
    while (this.pics.size >= this.keep) this.pics.delete(this.pics.keys().next().value);
    const w = LAVA.cols * T, h = this.rows * T, y0 = k * h, pic = f => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * sc); cv.height = Math.ceil(h * sc); const c = cv.getContext('2d'); c.scale(sc, sc); c.translate(0, -y0); c.beginPath(); c.rect(0, y0, w, h); c.clip(); f(c, y0, y0 + h); return cv; };
    const q = { back: pic((c, a, b) => this.back(c, a, b, st)), front: pic((c, a, b) => this.front(c, a, b, st)) }; this.pics.set(key, q); return q;
  },
  // paint the pieces in the picture, and get the next one above ready while there is time
  show(which) {
    const v = Cam.view(), h = this.rows * T, a = Math.max(0, Math.floor(v.y / h)), b = Math.min(Math.floor((G.mst.N * T - 1) / h), Math.floor((v.y + v.h) / h)), m = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
    for (let k = a; k <= b; k++) ctx.drawImage(this.piece(k)[which], 0, k * h, LAVA.cols * T, h + 0.5);
    ctx.imageSmoothingEnabled = m; if (which === 'front' && a > 0 && ++this.job % 20 === 0) this.piece(a - 1);
  },

  /* ---------- in front: rock, ledges, walkways ---------- */
  front(c, y0, y1, st) {
    const C0 = LAVA.cols, r0 = Math.floor(y0 / T) - 1, r1 = Math.ceil(y1 / T) + 1, rk = (r, q) => this.rockAt(r, q);
    // the body, in the stone of its part
    for (let r = r0; r <= r1; r++) { const L = LAVA_LOOK[this.partAt(r)], sp = this.stone(L.stone, L.inlay, L.wild, this.partAt(r)), sc = sp.width / 360; for (let q = 0; q < C0; q++) { if (!rk(r, q)) continue; let e = q; while (e + 1 < C0 && rk(r, e + 1) && (e + 1) % 12) e++; const sx = (q % 12) * 30, sy = (((r % 12) + 12) % 12) * 30; c.drawImage(sp, sx * sc, sy * sc, (e - q + 1) * 30 * sc, 30 * sc, q * T, r * T, (e - q + 1) * 30 + 0.4, 30.4); q = e; } }
    // deeper in, darker
    const dk = document.createElement('canvas'), n = r1 - r0 + 5; dk.width = C0 + 4; dk.height = n; const d = dk.getContext('2d'), im = d.createImageData(C0 + 4, n);
    for (let i = 0; i < n; i++) for (let j = 0; j < C0 + 4; j++) { const r = r0 - 2 + i, q = j - 2; let a = 0; if (rk(r, clamp(q, 0, C0 - 1))) { let D = 5; for (let s = 1; s < 5 && D === 5; s++) for (let t = -s; t <= s; t++) if (![[r - s, q + t], [r + s, q + t], [r + t, q - s], [r + t, q + s]].every(([y, x]) => rk(y, x))) { D = s; break; } a = [0, 0.05, 0.34, 0.56, 0.7, 0.8][D]; } const o = (i * (C0 + 4) + j) * 4; im.data[o] = 20; im.data[o + 1] = 11; im.data[o + 2] = 26; im.data[o + 3] = a * 255; }
    d.putImageData(im, 0, 0); c.save(); c.beginPath(); for (let r = r0; r <= r1; r++) for (let q = 0; q < C0; q++) if (rk(r, q)) c.rect(q * T, r * T, T + 0.3, T + 0.3); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(dk, -2 * T, (r0 - 2) * T, (C0 + 4) * T, n * T); c.restore();
    // edges
    for (let r = r0; r <= r1; r++) for (let q = 0; q < C0; q++) {
      if (!rk(r, q)) continue; const x = q * T, y = r * T, L = LAVA_LOOK[this.partAt(r)], h = hash(q, r) >>> 0, up = !rk(r - 1, q), dn = !rk(r + 1, q), lf = !rk(r, q - 1), rt = !rk(r, q + 1);
      if (lf) { c.fillStyle = Brush.a('#fff0d8', 0.22); c.fillRect(x, y, 2.2, T); c.fillStyle = Brush.a('#180c1c', 0.2); c.fillRect(x + 2.2, y, 1.5, T); } if (rt) { c.fillStyle = Brush.a('#180c1c', 0.4); c.fillRect(x + T - 3, y, 3, T); }
      if (L.wild && (lf || rt)) { c.fillStyle = Brush.dark(L.stone, 0.2); const s = lf ? -1 : 1, X = lf ? x : x + T; c.beginPath(); c.moveTo(X, y); c.lineTo(X + s * (3 + h % 6), y + 8 + h % 9); c.lineTo(X + s * (1 + (h >>> 4) % 4), y + 20); c.lineTo(X, y + T); c.fill(); }
      if (dn) { c.fillStyle = Brush.a('#120814', 0.5); c.fillRect(x, y + T - 4, T, 4); if (L.wild) { const w = 8 + h % 12, l = 8 + (h >>> 5) % 20; c.fillStyle = Brush.dark(L.stone, 0.34); c.beginPath(); c.moveTo(x + 2, y + T - 1); c.lineTo(x + 2 + w / 2, y + T + l); c.lineTo(x + 2 + w, y + T - 1); c.fill(); } else { c.fillStyle = Brush.dark(L.stone, 0.32); for (let i = 0; i < 2; i++) { c.fillRect(x + 2 + i * 15, y + T, 10, 5); c.fillStyle = Brush.a('#120814', 0.35); c.fillRect(x + 2 + i * 15, y + T + 3.4, 10, 1.6); c.fillStyle = Brush.dark(L.stone, 0.32); } } }
      if (up) {
        if (L.wild) { c.fillStyle = Brush.lite(L.stone, 0.2); c.beginPath(); c.moveTo(x, y + 5); c.lineTo(x, y); c.lineTo(x + T, y); c.lineTo(x + T, y + 5 + h % 4); c.lineTo(x + 18, y + 4); c.lineTo(x + 9, y + 8 + h % 5); c.fill(); c.fillStyle = Brush.a('#ffe8d0', 0.4); c.fillRect(x, y, T, 1.6); if (h % 5 === 0) Brush.rock(c, x + 8 + h % 14, y + 1, 7 + h % 7, { mid: Brush.lite(L.stone, 0.08) }, h % 97); }
        else { // a cornice with a pattern of steps
          c.fillStyle = L.trim; c.fillRect(x, y, T, 8); c.fillStyle = Brush.lite(L.trim, 0.45); c.fillRect(x, y, T, 1.8); c.fillStyle = Brush.dark(L.trim, 0.4); for (const e of [0, 15]) { c.fillRect(x + e + 2, y + 3.4, 3, 3); c.fillRect(x + e + 6.5, y + 3.4, 6, 1.4); } c.fillStyle = Brush.a('#120814', 0.4); c.fillRect(x, y + 8, T, 2.6);
          if (lf) { c.fillStyle = Brush.dark(L.trim, 0.12); c.fillRect(x - 3, y, 3, 8); c.fillStyle = Brush.lite(L.trim, 0.45); c.fillRect(x - 3, y, 3, 1.8); } if (rt) { c.fillStyle = Brush.dark(L.trim, 0.3); c.fillRect(x + T, y, 3, 8); }
        }
        if (L.grow && h % 3) { for (let i = 0; i < 7; i++) { const g = hash(q * 7 + i, r) >>> 0; c.strokeStyle = g & 1 ? L.grow : Brush.dark(L.grow, 0.3); c.lineWidth = 1.5; const X = x + 2 + (g % 26); c.beginPath(); c.moveTo(X, y + 2); c.quadraticCurveTo(X + ((g >>> 5) % 7) - 3, y - 5, X + ((g >>> 7) % 13) - 6, y - 5 - (g >>> 3) % 7); c.stroke(); } if (h % 4 === 0) for (let i = 0; i < 5; i++) { const g = hash(q + i * 5, r + 9) >>> 0; c.fillStyle = g & 1 ? L.grow : Brush.lite(L.grow, 0.14); circleOn(c, x + g % 30, y + 6 + (g >>> 6) % 13, 2 + (g >>> 4) % 3); c.fill(); } }
      }
    }
    // the walkways: a deck of old planks on a carved beam, roped to the walls
    for (let r = Math.max(0, r0); r <= Math.min(st.N - 1, r1); r++) for (let q = 0; q < C0; q++) { if (st.plank[r * C0 + q] !== 1) continue; let e = q; while (e + 1 < C0 && st.plank[r * C0 + e + 1] === 1) e++; this.deck(c, q * T, r * T, (e - q + 1) * T, LAVA_LOOK[this.partAt(r)], r); q = e; }
  },
  deck(c, x, y, w, L, seed) {
    const R = Brush.rng(seed + 7), wd = '#8a6244';
    c.fillStyle = Brush.a('#120814', 0.32); c.fillRect(x, y + 20, w, 7); c.fillStyle = Brush.dark(L.stone, 0.24); c.fillRect(x, y + 9, w, 12); c.fillStyle = Brush.a('#fff0d8', 0.16); c.fillRect(x, y + 9, w, 1.4); c.fillStyle = Brush.a('#120814', 0.4); c.fillRect(x, y + 18.5, w, 2.5);
    for (let X = x + 8; X < x + w - 8; X += 22) { c.fillStyle = Brush.a(L.inlay, 0.6); c.beginPath(); c.moveTo(X, y + 17); c.lineTo(X + 5, y + 12); c.lineTo(X + 10, y + 17); c.fill(); }
    for (let X = x; X < x + w - 1;) { const bw = Math.min(R(26, 46), x + w - X), b = Brush.mix(wd, R() < 0.5 ? '#6a4632' : '#a87c56', R(0, 0.45)); c.fillStyle = b; c.fillRect(X + 0.6, y, bw - 1.2, 9.5); c.fillStyle = Brush.lite(b, 0.34); c.fillRect(X + 0.6, y, bw - 1.2, 1.8); c.fillStyle = Brush.dark(b, 0.42); c.fillRect(X + 0.6, y + 7.8, bw - 1.2, 1.8); for (let i = 0; i < 2; i++) { c.fillStyle = Brush.a('#2a1510', 0.28); c.fillRect(X + R(2, bw * 0.5), y + R(3, 6), R(5, bw * 0.45), 0.8); } c.fillStyle = '#3a2a22'; circleOn(c, X + 3.4, y + 4.6, 0.9); c.fill(); circleOn(c, X + bw - 3.4, y + 4.6, 0.9); c.fill(); X += bw; }
    for (let X = x + 74; X < x + w - 40; X += 150) { c.fillStyle = '#c9a97a'; for (let i = 0; i < 3; i++) { c.fillRect(X + i * 4, y - 0.6, 3, 22); } c.fillStyle = 'rgba(60,34,24,0.35)'; c.fillRect(X + 2, y, 1, 21); c.fillRect(X + 6, y, 1, 21); }
  },

  /* ---------- behind: the walls at both sides, columns, lintels, and what the part is about ---------- */
  back(c, y0, y1, st) {
    for (const S of st.secs) {
      const L = LAVA_LOOK[S.i], top = S.i === st.secs.length - 1 ? S.topR * T - 260 : (S.part.join === 'lift' ? S.topR - 6 : S.topR) * T, bot = S.i ? (S.floorR + (st.secs[S.i - 1].part.join === 'lift' ? 5 : 0)) * T : st.N * T;
      if (bot < y0 || top > y1) continue; c.save(); c.beginPath(); c.rect(0, top, 1200, bot - top); c.clip(); LAVA_WALLS[S.part.key](c, S, L, y0, y1, top, bot, st); c.restore();
    }
  },
  // a stretch of back wall, x0..x1, in dark blocks; soft light from above on its inner side
  wall(c, x0, x1, y0, y1, L, seed) {
    const sp = this.stone(L.wall, Brush.mix(L.wall, L.inlay, 0.45), L.wild, seed + 40), sc = sp.width / 360, a = Math.floor(y0 / 360) * 360; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    for (let y = a; y < y1; y += 360) for (let x = Math.floor(x0 / 360) * 360; x < x1; x += 360) c.drawImage(sp, 0, 0, 360 * sc, 360 * sc, x, y, 360.4, 360.4);
    c.restore();
  },
  shade(c, x0, x1, y0, y1, a0, a1) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(18,10,24,${a0})`); g.addColorStop(1, `rgba(18,10,24,${a1})`); c.fillStyle = g; c.fillRect(Math.min(x0, x1), y0, Math.abs(x1 - x0), y1 - y0); },
  // a carved beam across the open middle
  lintel(c, x0, x1, y, h, L, k = 0) {
    c.fillStyle = Brush.a('#120814', 0.4); c.fillRect(x0, y + h, x1 - x0, 12); c.fillStyle = Brush.lite(L.wall, 0.1); c.fillRect(x0, y, x1 - x0, h); c.fillStyle = Brush.a('#ffffff', 0.13); c.fillRect(x0, y, x1 - x0, 2); c.fillStyle = Brush.a('#120814', 0.34); c.fillRect(x0, y + h - 4, x1 - x0, 4); c.fillRect(x0, y + 7, x1 - x0, 1.6);
    for (let x = x0 + 22, i = 0; x < x1 - 14; x += 44, i++) this.glyph(c, x, y + h * 0.56, (i + k) % 4, h * 0.26, Brush.dark(L.wall, 0.4), Brush.a(i & 1 ? L.inlay : L.trim, 0.55));
  },
  // a guardian: seated, hands on the knees, a tall headdress. s = its height
  guardian(c, x, y, s, col, face) {
    c.save(); c.translate(x, y); c.scale(face * s / 100, s / 100); const d = Brush.dark(col, 0.42), l = Brush.lite(col, 0.22);
    c.fillStyle = Brush.dark(col, 0.3); rrOn(c, -30, -34, 60, 34, 3); c.fill(); c.fillStyle = Brush.dark(col, 0.18); c.fillRect(-34, -8, 68, 8); c.fillStyle = l; c.fillRect(-34, -8, 68, 1.6);
    c.fillStyle = col; rrOn(c, -17, -66, 34, 38, 9); c.fill(); for (const q of [-1, 1]) { c.fillStyle = Brush.lite(col, 0.06); rrOn(c, q * 14 - 8, -40, 16, 34, 6); c.fill(); c.fillStyle = l; rrOn(c, q * 14 - 8, -41, 16, 8, 4); c.fill(); c.fillStyle = col; rrOn(c, q * 20 - 6, -64, 12, 28, 6); c.fill(); }
    c.fillStyle = col; rrOn(c, -13, -86, 26, 24, 8); c.fill(); c.fillStyle = d; for (const q of [-1, 1]) { c.fillRect(q * 6 - 3, -77, 6, 2.6); } c.fillRect(-5, -68, 10, 2); c.fillStyle = l; c.fillRect(-2, -78, 3.4, 8);
    for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, -83); c.rotate(i * 0.3); c.fillStyle = i & 1 ? Brush.mix(col, '#d8a24a', 0.5) : d; c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-5, -14, 0, -20); c.quadraticCurveTo(5, -14, 4, 0); c.fill(); c.restore(); }
    c.fillStyle = Brush.mix(col, '#d8a24a', 0.6); c.fillRect(-15, -88, 30, 5); circleOn(c, 0, -54, 5); c.fill(); c.fillStyle = 'rgba(18,10,24,0.24)'; c.fillRect(-34, -100, 20, 100);
    c.restore();
  },
  niche(c, x, y, w, h) { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#171020'); g.addColorStop(1, '#3a2632'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.7); c.quadraticCurveTo(x, y - h * 1.22, x + w / 2, y - h * 0.7); c.lineTo(x + w / 2, y); c.fill(); c.strokeStyle = 'rgba(236,206,160,0.3)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(18,10,24,0.5)'; c.lineWidth = 1.4; c.stroke(); },
  banner(c, x, y, w, h, col, k, seed) {
    const R = Brush.rng(seed); c.fillStyle = 'rgba(18,10,24,0.3)'; c.fillRect(x - w / 2 + 6, y + 6, w, h - 10); c.fillStyle = '#4a3428'; rrOn(c, x - w / 2 - 6, y - 5, w + 12, 7, 3); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2, y + h - 8); for (let i = 5; i >= 0; i--) c.lineTo(x - w / 2 + (i + 0.5) / 6 * w, y + h - (i & 1 ? R(0, 5) : R(9, 20))); c.lineTo(x - w / 2, y + h - 6); c.fill();
    c.fillStyle = Brush.a('#ffffff', 0.1); c.fillRect(x - w / 2, y, w * 0.24, h - 14); c.fillStyle = Brush.a('#120814', 0.22); c.fillRect(x + w * 0.24, y, w * 0.26, h - 12); c.fillStyle = Brush.mix(col, '#f2cf86', 0.6); c.fillRect(x - w / 2, y + 7, w, 3); c.fillRect(x - w / 2, y + h - 30, w, 3); this.glyph(c, x, y + h * 0.42, k, w * 0.32, Brush.dark(col, 0.4), '#f2cf86');
  },
};

/* ---------- what stands on the walls, part by part ---------- */
// torches (x, height over the floor, size) burn in rising-lava-cast.js
const LAVA_TORCH = {
  stairs: [[236, 4.2, 1], [964, 4.2, 1], [236, 16.8, 1], [964, 16.8, 1], [236, 26.6, 0.9], [964, 26.6, 0.9]],
  masks: [[222, 5, 1], [978, 5, 1], [222, 17.4, 1], [978, 17.4, 1], [222, 29.6, 1], [978, 29.6, 1]],
  machine: [[218, 6, 1], [982, 6, 1], [218, 18, 1], [982, 23, 1], [218, 37, 1], [982, 37.4, 1]],
  run: [], crater: [],
};
const LAVA_WALLS = {
  // both side walls and the two rows of columns that carry the walkways
  sides(c, S, L, y0, y1, top, bot, w = 200, col = 330) {
    const V = LAVA_VIEW; for (const s of [0, 1]) { const x0 = s ? 1050 - w : 150, x1 = s ? 1050 : 150 + w; V.wall(c, x0, x1, Math.max(top, y0), Math.min(bot, y1), L, S.i); if (s) V.shade(c, x1, x0, y0, y1, 0.62, 0.12); else V.shade(c, x0, x1, y0, y1, 0.62, 0.12); }
    for (const x of [col, 1200 - col]) LAVA_ART.column(c, x, top, bot, 66, Brush.lite(L.wall, 0.08), S.i * 5 + (x > 600 ? 1 : 0));
  },
  bays(S) { const P = S.part, rows = P.map.map((r, k) => [r, P.map.length - 1 - k]).filter(([r, h]) => h && /={20,}/.test(r)).map(q => q[1]); return rows; },
  stairs(c, S, L, y0, y1, top, bot) {
    const V = LAVA_VIEW, Y = h => (S.floorR - h) * T; LAVA_WALLS.sides(c, S, L, y0, y1, top, bot);
    // the old pillar between the two shafts stands in front; behind it an arch, and over the first walkway a big sun window
    V.lintel(c, 330, 870, Y(13) + 22, 34, L); V.lintel(c, 330, 870, Y(29) + 22, 34, L, 2); V.lintel(c, 150, 330, Y(21), 26, L, 1); V.lintel(c, 870, 1050, Y(21), 26, L, 3);
    for (const s of [0, 1]) { const X = x => (s ? 1200 - x : x); V.niche(c, X(236), Y(7.6), 84, 118); V.guardian(c, X(236), Y(7.6), 98, '#5f9088', s ? -1 : 1); V.niche(c, X(214), Y(22) - 26, 70, 96); V.guardian(c, X(214), Y(22) - 26, 80, '#7d7a88', s ? -1 : 1);
      V.banner(c, X(270), Y(20.4), 44, 128, s ? '#33777c' : '#a8493c', s ? 3 : 1, 5 + s); V.banner(c, X(196), Y(28), 38, 92, s ? '#a8493c' : '#33777c', s ? 1 : 3, 8 + s); }
    // roots and ferns down here where it is still damp
    for (let i = 0; i < 26; i++) { const R = Brush.rng(i + 300), x = R() < 0.5 ? R(152, 360) : R(840, 1048), y = Y(0) - R(0, 12); Brush.fern(c, x, Y(0) + 2, R(22, 52), { leaf: R.pick(['#4c7f5c', '#5f9a5e', '#3f6e5c']) }, i); void y; }
    for (let i = 0; i < 9; i++) { const R = Brush.rng(i + 340), x = R() < 0.5 ? R(160, 330) : R(870, 1040), y = R(Y(26), Y(9)); c.strokeStyle = '#3c5a48'; c.lineWidth = R(1.6, 3.4); c.beginPath(); c.moveTo(x, y); let X = x; for (let k = 0; k < 6; k++) { X += R(-9, 9); c.lineTo(X, y + k * R(14, 24)); if (R() < 0.7) { c.fillStyle = R.pick(['#5f9a5e', '#4c7f5c']); c.save(); c.translate(X, y + k * 19); c.rotate(R(-1, 1)); c.beginPath(); c.ellipse(5, 0, 7, 3, 0, 0, 6.3); c.fill(); c.restore(); } } c.stroke(); }
  },
  masks(c, S, L, y0, y1, top, bot) {
    const V = LAVA_VIEW, Y = h => (S.floorR - h) * T; LAVA_WALLS.sides(c, S, L, y0, y1, top, bot, 196, 326);
    V.lintel(c, 326, 874, Y(25) + 22, 34, L); V.lintel(c, 326, 874, Y(38) + 22, 34, L, 2); V.lintel(c, 150, 326, Y(12.6), 24, L, 1); V.lintel(c, 874, 1050, Y(12.6), 24, L, 3);
    for (const s of [0, 1]) { const X = x => (s ? 1200 - x : x);
      LAVA_ART.face(c, X(240), Y(9.4), 92, s ? '#7a6a78' : '#8a6458', 3 + s, 0.25); LAVA_ART.face(c, X(200), Y(21), 62, s ? '#94704f' : '#5f7f7c', 7 + s, 0.2); LAVA_ART.face(c, X(274), Y(22.4), 50, s ? '#5f7f7c' : '#94704f', 9 + s, 0.2);
      V.banner(c, X(200), Y(31.8), 40, 104, s ? '#b0532f' : '#2f7d80', s ? 2 : 0, 25 + s); }
    // the old paintings: two little figures who climb, and the mountain that wakes up
    for (const s of [0, 1]) { const x0 = s ? 890 : 160, y = Y(2.4); c.fillStyle = 'rgba(222,190,150,0.16)'; c.fillRect(x0, y - 84, 150, 84); c.strokeStyle = 'rgba(222,190,150,0.35)'; c.lineWidth = 2; c.strokeRect(x0, y - 84, 150, 84);
      const fig = (x, yy, col, up) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3.4; c.lineCap = 'round'; circleOn(c, x, yy - 21, 5); c.fill(); c.beginPath(); c.moveTo(x, yy - 16); c.lineTo(x, yy - 7); c.lineTo(x - 5, yy); c.moveTo(x, yy - 7); c.lineTo(x + 6, yy - 1); c.moveTo(x - 7, yy - (up ? 20 : 8)); c.lineTo(x, yy - 13); c.lineTo(x + 7, yy - (up ? 20 : 9)); c.stroke(); };
      if (s) { c.fillStyle = 'rgba(190,84,52,0.75)'; c.beginPath(); c.moveTo(x0 + 24, y - 6); c.lineTo(x0 + 62, y - 52); c.lineTo(x0 + 86, y - 52); c.lineTo(x0 + 128, y - 6); c.fill(); for (let i = -2; i <= 2; i++) { c.strokeStyle = 'rgba(230,150,70,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 74, y - 54); c.quadraticCurveTo(x0 + 74 + i * 10, y - 78, x0 + 74 + i * 20, y - 62 + Math.abs(i) * 4); c.stroke(); } }
      else { for (let k = 0; k < 4; k++) { c.fillStyle = k & 1 ? 'rgba(226,140,70,0.8)' : 'rgba(76,140,176,0.8)'; c.fillRect(x0 + 12 + k * 34, y - 10 - k * 15, 26, 7); } fig(x0 + 26, y - 11, 'rgba(76,140,176,0.95)', 1); fig(x0 + 94, y - 41, 'rgba(226,140,70,0.95)', 1); } }
    // gold plates and feathers on the columns
    for (const x of [326, 874]) for (const h of [6, 19, 31]) { c.fillStyle = '#9a6c34'; circleOn(c, x, Y(h), 24); c.fill(); c.fillStyle = '#d6a04c'; circleOn(c, x, Y(h), 20); c.fill(); V.glyph(c, x, Y(h), 1, 14, '#7a5226', '#f0cb78'); }
  },
  machine(c, S, L, y0, y1, top, bot) {
    const V = LAVA_VIEW, Y = h => (S.floorR - h) * T; LAVA_WALLS.sides(c, S, L, y0, y1, top, bot, 190, 320);
    V.lintel(c, 320, 880, Y(14) + 22, 30, L); V.lintel(c, 320, 880, Y(33) + 22, 30, L, 2); V.lintel(c, 320, 880, Y(48) + 22, 30, L, 1);
    // timber frames and bronze pipes in front of the walls
    for (const s of [0, 1]) { const X = x => (s ? 1200 - x : x); for (const h of [0, 14, 28, 42]) { const a = Y(h), b = Y(h + 13); Brush.beam(c, X(172), a, X(172), b, 14, '#6d5040', h + s); Brush.beam(c, X(282), a, X(282), b, 14, '#64493a', h + 3 + s); Brush.beam(c, X(162), b + 6, X(296), b + 6, 14, '#765846', h + 5 + s); Brush.beam(c, X(176), a - 14, X(278), b + 40, 9, '#5a4236', h + 7 + s); }
      c.strokeStyle = '#6a4826'; c.lineWidth = 15; c.beginPath(); c.moveTo(X(306), bot); c.lineTo(X(306), Y(22)); c.lineTo(X(250), Y(24.5)); c.lineTo(X(250), top); c.stroke(); c.strokeStyle = '#a87a40'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,226,160,0.4)'; c.lineWidth = 2; c.stroke();
      for (let h = 3; h < 48; h += 6) { const x = h < 22 ? 306 : 250; c.fillStyle = '#c79650'; rrOn(c, X(x) - 11, Y(h), 22, 9, 3); c.fill(); c.fillStyle = 'rgba(40,20,10,0.35)'; c.fillRect(X(x) - 11, Y(h) + 6, 22, 3); }
      for (const h of [9, 30]) { c.fillStyle = '#7a5630'; circleOn(c, X(214), Y(h), 26); c.fill(); c.fillStyle = '#e9dcc0'; circleOn(c, X(214), Y(h), 21); c.fill(); c.strokeStyle = '#4a3020'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = 2.6 + i * 0.52; c.beginPath(); c.moveTo(X(214) + Math.cos(a) * 15, Y(h) + Math.sin(a) * 15); c.lineTo(X(214) + Math.cos(a) * 19, Y(h) + Math.sin(a) * 19); c.stroke(); } c.fillStyle = '#d8462e'; c.beginPath(); c.arc(X(214), Y(h), 19, 5.6, 6.8); c.arc(X(214), Y(h), 14, 6.8, 5.6, true); c.fill(); } }
  },
  run(c, S, L, y0, y1, top, bot) {
    const V = LAVA_VIEW, w = 1200; void top; void bot;
    for (const s of [0, 1]) { // broken walls with ragged inner edges
      c.save(); c.beginPath(); const X = x => (s ? w - x : x); c.moveTo(X(140), y0 - 40); for (let y = Math.floor(y0 / 30) * 30 - 30; y <= y1 + 60; y += 30) { const h = hash(y / 30, 5 + s) >>> 0; c.lineTo(X(236 + Math.sin(y * 0.011 + s * 2) * 60 + h % 34), y); } c.lineTo(X(140), y1 + 60); c.closePath(); c.fillStyle = L.wall; c.fill(); c.strokeStyle = 'rgba(255,190,140,0.3)'; c.lineWidth = 5; c.stroke(); c.clip(); V.wall(c, s ? 780 : 130, s ? 1070 : 420, y0, y1, L, S.i); if (s) V.shade(c, 1060, 820, y0, y1, 0.6, 0.05); else V.shade(c, 140, 380, y0, y1, 0.6, 0.05);
      for (let y = Math.floor(y0 / 90) * 90 - 90; y < y1 + 90; y += 90) { const R = Brush.rng(y + s * 7 + 900), x = X(R(160, 260)); c.strokeStyle = 'rgba(255,128,52,0.9)'; c.lineWidth = R(2, 4.4); c.beginPath(); c.moveTo(x, y); let Q = x, Z = y; for (let k = 0; k < 5; k++) { Q += R(-22, 22); Z += R(14, 26); c.lineTo(Q, Z); } c.stroke(); c.strokeStyle = 'rgba(255,226,150,0.9)'; c.lineWidth = 1.2; c.stroke(); }
      c.restore(); }
    // columns that broke, one leaning over the way
    const Y = h => (S.floorR - h) * T; c.save(); c.translate(420, Y(3)); c.rotate(-0.16); LAVA_ART.column(c, 0, -330, 0, 54, '#5d4c5c', 5); c.restore(); c.save(); c.translate(800, Y(12)); c.rotate(0.3); LAVA_ART.column(c, 0, -300, 0, 50, '#564657', 9); c.restore(); c.save(); c.translate(392, Y(19)); c.rotate(0.12); LAVA_ART.column(c, 0, -240, 0, 46, '#5d4c5c', 12); c.restore();
  },
  crater(c, S, L, y0, y1, top, bot) {
    const V = LAVA_VIEW, Y = h => (S.floorR - h) * T; void top; void bot;
    for (const s of [0, 1]) { // the inside of the crater: it widens as you climb
      const X = x => (s ? 1200 - x : x), edge = y => { const u = clamp((Y(0) - y) / (34 * T), 0, 1.2); return 300 - u * 150 + Math.sin(y * 0.017 + s * 3) * 22 + (hash(Math.round(y / 30), 9 + s) >>> 0) % 26; };
      c.save(); c.beginPath(); c.moveTo(X(100), Math.max(y0 - 40, Y(33))); for (let y = Math.max(Math.floor(y0 / 30) * 30 - 30, Y(33)); y <= y1 + 60; y += 30) c.lineTo(X(edge(y)), y); c.lineTo(X(100), y1 + 60); c.closePath(); c.fillStyle = L.wall; c.fill(); c.strokeStyle = 'rgba(200,196,226,0.35)'; c.lineWidth = 5; c.stroke(); c.clip(); V.wall(c, s ? 760 : 100, s ? 1100 : 440, y0, y1, L, S.i); if (s) V.shade(c, 1060, 820, y0, y1, 0.5, 0.02); else V.shade(c, 140, 380, y0, y1, 0.5, 0.02); c.restore(); }
    // scaffolds that carry the walkways
    for (const [h0, h1] of [[0, 15], [15, 27], [27, 34]]) for (const x of [320, 600, 880]) { Brush.beam(c, x, Y(h0), x, Y(h1) + 20, 13, '#5c463e', h0 + x); if (x !== 880) { Brush.beam(c, x, Y(h1) + 60, x + 110, Y(h1) + 24, 8, '#4e3b36', h0 + x + 1); } if (x !== 320) Brush.beam(c, x, Y(h1) + 60, x - 110, Y(h1) + 24, 8, '#4e3b36', h0 + x + 2); }
    // the sun gate behind the stone
    const gy = Y(34), g0 = c.createRadialGradient(600, gy - 60, 30, 600, gy - 60, 200); g0.addColorStop(0, 'rgba(255,190,96,0.35)'); g0.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g0; c.fillRect(390, gy - 270, 420, 280);
    for (let i = 0; i < 17; i++) { const a = Math.PI + i / 16 * Math.PI; c.save(); c.translate(600, gy - 8); c.rotate(a + Math.PI / 2); c.fillStyle = i & 1 ? '#b98338' : '#8d5f33'; c.beginPath(); c.moveTo(-14, -146); c.lineTo(0, -196 + (i & 1 ? 16 : 0)); c.lineTo(14, -146); c.fill(); c.restore(); }
    c.strokeStyle = '#6a4a34'; c.lineWidth = 34; c.beginPath(); c.arc(600, gy - 8, 138, Math.PI, 0); c.stroke(); c.strokeStyle = '#c08f48'; c.lineWidth = 24; c.beginPath(); c.arc(600, gy - 8, 138, Math.PI, 0); c.stroke(); for (let i = 0; i < 11; i++) { const a = Math.PI + (i + 0.5) / 11 * Math.PI; V.glyph(c, 600 + Math.cos(a) * 138, gy - 8 + Math.sin(a) * 138, i % 4, 9, '#5a3c22', i & 1 ? '#3c9c98' : '#cf5a40'); }
    for (const s of [-1, 1]) { LAVA_ART.column(c, 600 + s * 186, gy - 120, gy, 40, '#8a6a5c', 4 + s); }
  },
};
LOST.push(() => LAVA_VIEW.pics.clear());
