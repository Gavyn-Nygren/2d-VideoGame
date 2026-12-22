/* Pip & Bo - Level 5-4 Rising Lava: what lies behind the climb, one painted scene for each part.
     lava1 the great hall under the volcano    lava2 the cavern of stone faces    lava3 the works    lava4 the cracked chimney
     lava5 the crater under the night sky      lava6 high over the volcano        lava7 the coast at sunrise
   Inside the volcano the light comes from two sides: warm from the lava far below, cool from the crater far above. */
'use strict';

const LAVA_ART = {
  // rock hanging from the top (dir 1) or standing on the bottom (dir -1): teeth of all sizes, lit on the side of the fire
  rock(c, w, h, R, p, o) {
    const n = o.n || 14;
    for (let i = 0; i < n; i++) {
      const x = (i + R(0.05, 0.95)) / n * w, bw = R(o.bw[0], o.bw[1]), len = R(o.len[0], o.len[1]), s = R.int(1, 1e6);
      p(x, bw, X => {
        const Q = Brush.rng(s), y0 = o.y, d = o.dir, pts = [[X - bw / 2, y0]], m = 7;
        for (let k = 1; k < m; k++) pts.push([X - bw / 2 * (1 - k / m) + Q(-0.05, 0.05) * bw, y0 + d * len * Math.pow(k / m, 0.8) + Q(-0.03, 0.03) * len]);
        pts.push([X + Q(-0.06, 0.06) * bw, y0 + d * len]);
        for (let k = m - 1; k >= 1; k--) pts.push([X + bw / 2 * (1 - k / m) + Q(-0.05, 0.05) * bw, y0 + d * len * Math.pow(k / m, 0.8) + Q(-0.03, 0.03) * len]);
        pts.push([X + bw / 2, y0]);
        const g = c.createLinearGradient(0, y0, 0, y0 + d * len); g.addColorStop(0, o.a); g.addColorStop(1, o.b); c.fillStyle = g; c.beginPath(); pts.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill();
        c.save(); c.clip();
        for (let k = 0; k < 6; k++) { const fx = X + Q(-0.42, 0.42) * bw, fw = Q(0.05, 0.14) * bw; c.fillStyle = Brush.a(k & 1 ? o.lit : o.dark, Q(0.14, 0.34)); c.beginPath(); c.moveTo(fx - fw, y0); c.lineTo(fx + fw, y0); c.lineTo(X + (fx - X) * 0.18, y0 + d * len); c.fill(); }
        for (let k = 0; k < 4; k++) { const yy = y0 + d * len * Q(0.15, 0.85); c.strokeStyle = Brush.a(o.dark, 0.35); c.lineWidth = 1.4; c.beginPath(); c.moveTo(X - bw / 2, yy); c.lineTo(X - bw * 0.1, yy + Q(-6, 6)); c.lineTo(X + bw / 2, yy + Q(-8, 8)); c.stroke(); }
        c.restore();
      });
    }
  },
  // a temple column: base, drums, a carved ring and a capital; warm at the foot, cool at the top
  column(c, x, y0, y1, w, col, seed) {
    const R = Brush.rng(seed), n = Math.max(2, Math.round((y1 - y0) / (w * 0.95)));
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.dark(col, 0.45)); g.addColorStop(0.35, col); g.addColorStop(0.62, Brush.lite(col, 0.12)); g.addColorStop(1, Brush.dark(col, 0.5));
    c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0);
    for (let i = 1; i < 6; i++) { c.fillStyle = Brush.a(Brush.dark(col, 0.55), 0.3); c.fillRect(x - w / 2 + i * w / 6 - 1, y0, 2, y1 - y0); }
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; c.fillStyle = Brush.a('#120a18', 0.4); c.fillRect(x - w / 2, y - 1, w, 2); c.fillStyle = Brush.a('#ffffff', 0.08); c.fillRect(x - w / 2, y + 1, w, 1); if (R() < 0.35) { c.fillStyle = Brush.a('#120a18', 0.25); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2 + R(4, w * 0.4), y); c.lineTo(x - w / 2, y + R(6, 22)); c.fill(); } }
    for (const [y, hh, k] of [[y0, w * 0.34, 1.34], [y0 + w * 0.34, w * 0.16, 1.16], [y1 - w * 0.4, w * 0.4, 1.3], [(y0 + y1) / 2, w * 0.3, 1.1]]) {
      c.fillStyle = Brush.mix(col, '#d8a86a', 0.12); c.fillRect(x - w * k / 2, y, w * k, hh); c.fillStyle = Brush.a('#ffffff', 0.14); c.fillRect(x - w * k / 2, y, w * k, 1.5); c.fillStyle = Brush.a('#120a18', 0.35); c.fillRect(x - w * k / 2, y + hh - 2, w * k, 2);
      if (hh > 6) for (let q = 0; q < 6; q++) { c.fillStyle = Brush.a('#120a18', 0.28); const qx = x - w * k / 2 + (q + 0.5) / 6 * w * k; c.beginPath(); c.moveTo(qx - hh * 0.28, y + hh * 0.78); c.lineTo(qx, y + hh * 0.22); c.lineTo(qx + hh * 0.28, y + hh * 0.78); c.fill(); }
    }
  },
  // a stone face with a headdress, s px high; glow: how bright the eyes and the mouth are (painted scenes: dim)
  face(c, x, y, s, col, seed, glow = 0) {
    const R = Brush.rng(seed), d = Brush.dark(col, 0.5), l = Brush.lite(col, 0.16); c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
    for (let i = -4; i <= 4; i++) { c.save(); c.translate(0, -30); c.rotate(i * 0.24); c.fillStyle = i & 1 ? Brush.mix(col, '#3f8a84', 0.32) : Brush.mix(col, '#c98a3e', 0.24); c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-11, -34, 0, -44 - (4 - Math.abs(i)) * 3); c.quadraticCurveTo(11, -34, 8, 0); c.fill(); c.strokeStyle = Brush.a(d, 0.7); c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -36); c.stroke(); c.restore(); }
    c.fillStyle = Brush.dark(col, 0.24); rrOn(c, -44, -38, 88, 88, 15); c.fill(); c.fillStyle = col; rrOn(c, -39, -36, 78, 82, 13); c.fill();
    c.fillStyle = l; rrOn(c, -39, -36, 78, 13, 6); c.fill(); for (let i = -3; i <= 3; i++) { c.fillStyle = Brush.a(d, 0.55); circleOn(c, i * 10.5, -29.5, 3); c.fill(); }
    for (const q of [-1, 1]) { c.fillStyle = Brush.mix(col, '#c98a3e', 0.4); circleOn(c, q * 46, 8, 9); c.fill(); c.fillStyle = d; circleOn(c, q * 46, 8, 4); c.fill();
      c.fillStyle = d; c.beginPath(); c.moveTo(q * 5, -6); c.quadraticCurveTo(q * 18, -20, q * 34, -10); c.quadraticCurveTo(q * 32, 8, q * 18, 8); c.quadraticCurveTo(q * 8, 6, q * 5, -6); c.fill();
      c.fillStyle = Brush.mix('#1c0f16', '#ffb347', glow); circleOn(c, q * 19, -3, 6.5); c.fill(); c.fillStyle = l; c.beginPath(); c.moveTo(q * 2, -14); c.quadraticCurveTo(q * 20, -27, q * 37, -15); c.lineTo(q * 36, -10); c.quadraticCurveTo(q * 20, -20, q * 4, -7); c.fill(); }
    c.fillStyle = l; c.beginPath(); c.moveTo(-5, -10); c.lineTo(5, -10); c.lineTo(11, 14); c.quadraticCurveTo(0, 21, -11, 14); c.fill(); c.fillStyle = d; circleOn(c, -5, 14, 2.4); c.fill(); circleOn(c, 5, 14, 2.4); c.fill();
    c.fillStyle = d; rrOn(c, -28, 21, 56, 22, 8); c.fill(); if (glow) { c.fillStyle = Brush.a('#ff8a3d', glow); rrOn(c, -24, 24, 48, 16, 6); c.fill(); }
    c.fillStyle = Brush.lite(col, 0.3); for (let i = 0; i < 6; i++) { c.fillRect(-24 + i * 8.4, 21, 6, 6.5 + (i % 5 ? 0 : 5)); c.fillRect(-24 + i * 8.4, 37.5, 6, 5.5); }
    for (let i = 0; i < 6; i++) { c.fillStyle = Brush.a('#120a18', R(0.08, 0.2)); circleOn(c, R(-34, 34), R(-30, 42), R(1.5, 5)); c.fill(); } c.strokeStyle = Brush.a('#120a18', 0.45); c.lineWidth = 1.6; c.beginPath(); const cx = R(-30, 30); c.moveTo(cx, -36); c.lineTo(cx + 5, -22); c.lineTo(cx - 3, -8); c.lineTo(cx + 4, 4); c.stroke();
    c.restore();
  },
  // a cog wheel with n teeth and spokes
  cog(c, x, y, r, n, col, a = 0) {
    c.save(); c.translate(x, y); c.rotate(a); const d = Brush.dark(col, 0.45), l = Brush.lite(col, 0.22);
    c.fillStyle = d; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 6.2832); c.beginPath(); c.moveTo(-r * 0.13, -r * 0.86); c.lineTo(-r * 0.085, -r * 1.07); c.lineTo(r * 0.085, -r * 1.07); c.lineTo(r * 0.13, -r * 0.86); c.fill(); c.restore(); }
    c.fillStyle = d; circleOn(c, 0, 0, r * 0.94); c.fill(); c.fillStyle = col; circleOn(c, 0, 0, r * 0.88); c.fill(); c.strokeStyle = l; c.lineWidth = r * 0.03; circleOn(c, 0, 0, r * 0.84); c.stroke();
    c.save(); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * 6.2832); c.beginPath(); c.moveTo(-r * 0.24, -r * 0.7); c.quadraticCurveTo(0, -r * 0.8, r * 0.24, -r * 0.7); c.lineTo(r * 0.12, -r * 0.33); c.lineTo(-r * 0.12, -r * 0.33); c.fill(); c.restore(); } c.restore();
    c.fillStyle = d; circleOn(c, 0, 0, r * 0.25); c.fill(); c.fillStyle = l; circleOn(c, 0, 0, r * 0.17); c.fill(); c.fillStyle = d; circleOn(c, 0, 0, r * 0.08); c.fill();
    for (let i = 0; i < 10; i++) { c.fillStyle = l; const q = (i + 0.5) / 10 * 6.2832; circleOn(c, Math.cos(q) * r * 0.78, Math.sin(q) * r * 0.78, r * 0.03); c.fill(); }
    c.restore();
  },
  // the painted bed of a lava fall; its streaks run in live()
  fall(c, x, y0, y1, w) {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#a5321c'); g.addColorStop(0.25, '#ec6b26'); g.addColorStop(0.5, '#ffb648'); g.addColorStop(0.75, '#ee7228'); g.addColorStop(1, '#a5321c');
    const s = c.createRadialGradient(x, y1, 0, x, y1, w * 3.4); s.addColorStop(0, 'rgba(255,150,70,0.42)'); s.addColorStop(1, 'rgba(255,120,50,0)'); c.fillStyle = s; c.fillRect(x - w * 4, y1 - w * 4, w * 8, w * 8); c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0);
  },
  streaks(t, q, w, len) { if (!q.on) return; const n = 9; for (let i = 0; i < n; i++) { const u = (t * (0.24 + (i % 3) * 0.07) + i * 0.37) % 1, x = q.x + ((i * 0.618) % 1 - 0.5) * w * 0.8 * q.s; ctx.fillStyle = i & 1 ? 'rgba(255,226,140,0.7)' : 'rgba(178,52,26,0.55)'; ctx.fillRect(x, q.y + u * len * q.s - 26, 2.6 * q.s, 44 * q.s); } },
  // the inside of the mountain: cool light from the crater above, the glow of the lava far below
  cave(top, mid, low, glow) {
    return (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.45, mid); g.addColorStop(0.8, low); g.addColorStop(1, glow); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const [x, y, r, a] of [[w * 0.5, -60, 420, 0.4], [w * 0.62, -40, 240, 0.35]]) { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(170,206,226,${a})`); s.addColorStop(1, 'rgba(150,190,220,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h); }
      const s = c.createRadialGradient(w / 2, h + 80, 40, w / 2, h + 80, 620); s.addColorStop(0, 'rgba(255,170,84,0.65)'); s.addColorStop(0.5, 'rgba(224,96,48,0.26)'); s.addColorStop(1, 'rgba(200,80,40,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h);
    };
  },
  shafts(t) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = W * (0.36 + i * 0.1) + Math.sin(t * 0.13 + i * 2) * 14, a = 0.05 + 0.025 * Math.sin(t * 0.4 + i * 1.7), g = ctx.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, `rgba(176,214,236,${a * 2})`); g.addColorStop(1, 'rgba(176,214,236,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 22, 0); ctx.lineTo(x + 26, 0); ctx.lineTo(x + 120 + i * 24, 430); ctx.lineTo(x - 40 + i * 20, 430); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; },
};

/* ---------- 1: the great hall ---------- */
Backdrop.scene('lava1', {
  sky: LAVA_ART.cave('#2c3a4c', '#3b3850', '#6b3d44', '#c4602f'),
  liveSky: t => LAVA_ART.shafts(t),
  layers: [
    { par: 0.08, w: 1.4, tall: 120, blur: 1, paint(c, w, h, R, p) {
      LAVA_ART.rock(c, w, h, R, p, { n: 13, y: -120, dir: 1, bw: [90, 190], len: [150, 330], a: '#2c3346', b: '#46455c', lit: '#8fa6b8', dark: '#1a1a2a' });
      // a city of steps carved out of the far wall, with lit doors
      for (let i = 0; i < 6; i++) { const x = (i + 0.5) / 6 * w, s = R(0.8, 1.25); p(x, 130, X => { const y = 440; for (let k = 0; k < 5; k++) { const bw = (190 - k * 34) * s, by = y - k * 34 * s; c.fillStyle = Brush.mix('#6a5262', '#4d4a62', k / 5); c.fillRect(X - bw / 2, by - 34 * s, bw, 36 * s); c.fillStyle = 'rgba(200,214,226,0.16)'; c.fillRect(X - bw / 2, by - 34 * s, bw, 2); c.fillStyle = 'rgba(20,12,26,0.3)'; for (let q = 0; q < 5 - k; q++) c.fillRect(X - bw / 2 + (q + 0.5) / (5 - k) * bw - 4, by - 24 * s, 8, 24 * s); } c.fillStyle = '#ffb060'; c.fillRect(X - 6 * s, y - 20 * s, 12 * s, 20 * s); c.fillStyle = 'rgba(255,190,110,0.5)'; c.fillRect(X - 3 * s, y - 112 * s, 6 * s, 9 * s); c.fillStyle = Brush.a('#2a1a26', 0.35); c.fillRect(X - 14 * s, y - 170 * s, 28 * s, 170 * s); for (let k = 0; k < 20; k++) { c.fillStyle = 'rgba(230,200,180,0.16)'; c.fillRect(X - 13 * s, y - k * 8.5 * s, 26 * s, 1.4); } }); }
      const g = c.createLinearGradient(0, 430, 0, h); g.addColorStop(0, '#7a4244'); g.addColorStop(0.4, '#d56a34'); g.addColorStop(1, '#ffae52'); c.fillStyle = g; c.fillRect(0, 438, w, h - 438); for (let i = 0; i < 60; i++) { const y = R(448, h); c.fillStyle = R() < 0.5 ? 'rgba(90,34,34,0.4)' : 'rgba(255,226,150,0.35)'; c.fillRect(R(0, w), y, R(14, 70), 1.6 + (y - 440) * 0.02); }
    } },
    { par: 0.2, w: 1.7, tall: 220, paint(c, w, h, R, p) {
      for (let i = 0; i < 7; i++) { const x = (i + 0.5) / 7 * w; p(x, 60, X => { LAVA_ART.column(c, X, -220, 470, 52, '#5a5064', i + 3); if (i % 3 === 1) { c.fillStyle = '#4a4256'; c.beginPath(); c.moveTo(X + 20, -80); c.quadraticCurveTo(X + w / 14, -190, X + w / 7 - 20, -80); c.lineTo(X + w / 7 - 20, -220); c.lineTo(X + 20, -220); c.fill(); } }); }
      for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 60, X => Brush.rock(c, X, 500, R(60, 130), { mid: '#4d3d4c' }, i + 4)); }
      const g = c.createLinearGradient(0, 470, 0, h); g.addColorStop(0, '#5e3a44'); g.addColorStop(1, '#a34c34'); c.fillStyle = g; c.fillRect(0, 486, w, h);
      // chains with fire bowls
      for (const k of [0.21, 0.5, 0.79]) p(k * w, 30, X => { c.strokeStyle = '#2b2230'; c.lineWidth = 2; for (const d of [-14, 14]) { c.beginPath(); c.moveTo(X, -220); c.lineTo(X, 180); c.lineTo(X + d, 214); c.stroke(); } c.fillStyle = '#4b3a34'; c.beginPath(); c.ellipse(X, 214, 18, 9, 0, 0, Math.PI); c.fill(); c.fillRect(X - 18, 211, 36, 4); });
    } },
  ],
  live(t, k, at) {
    if (k === 1) for (const f of [0.21, 0.5, 0.79]) { const q = at(f * W * 1.7, 208); if (q.on) lavaFlame(q.x, q.y + 4, 15 * q.s, t + f * 9); }
  },
});

/* ---------- 2: the cavern of faces ---------- */
Backdrop.scene('lava2', {
  sky: LAVA_ART.cave('#22343f', '#3a3346', '#6a3a40', '#b9552c'),
  liveSky: t => LAVA_ART.shafts(t + 40),
  layers: [
    { par: 0.08, w: 1.4, tall: 120, blur: 1, paint(c, w, h, R, p) {
      LAVA_ART.rock(c, w, h, R, p, { n: 12, y: -120, dir: 1, bw: [110, 220], len: [190, 420], a: '#273544', b: '#443f54', lit: '#8fb0b8', dark: '#171a28' });
      LAVA_ART.rock(c, w, h, R, p, { n: 12, y: h + 10, dir: -1, bw: [110, 210], len: [60, 190], a: '#a34c30', b: '#5d3c4a', lit: '#e08a50', dark: '#2a1a28' });
    } },
    { par: 0.17, w: 1.5, tall: 200, paint(c, w, h, R, p) {
      for (let i = 0; i < 5; i++) { const x = (i + 0.5) / 5 * w, s = i & 1 ? 210 : 290, y = i & 1 ? 120 : 260; p(x, 190, X => { c.fillStyle = '#40384a'; c.beginPath(); c.moveTo(X - s * 0.62, h); c.lineTo(X - s * 0.54, y - s * 0.5); c.quadraticCurveTo(X, y - s * 1.1, X + s * 0.54, y - s * 0.5); c.lineTo(X + s * 0.62, h); c.fill(); LAVA_ART.face(c, X, y, s, i & 1 ? '#5b5266' : '#665162', i + 11, 0.5); }); }
      const g = c.createLinearGradient(0, 440, 0, h); g.addColorStop(0, 'rgba(110,60,66,0)'); g.addColorStop(1, '#a24c32'); c.fillStyle = g; c.fillRect(0, 430, w, h);
    } },
    { par: 0.3, w: 1.6, tall: 300, paint(c, w, h, R, p) {
      LAVA_ART.rock(c, w, h, R, p, { n: 9, y: -300, dir: 1, bw: [60, 130], len: [130, 330], a: '#2d2a3a', b: '#4b3c4c', lit: '#90a4ac', dark: '#161220' });
      for (const k of [0.16, 0.52, 0.84]) p(k * w, 30, X => { c.strokeStyle = '#241b28'; c.lineWidth = 2.4; for (const d of [-20, 20]) { c.beginPath(); c.moveTo(X, -300); c.lineTo(X, 90 + k * 60); c.lineTo(X + d, 130 + k * 60); c.stroke(); } c.fillStyle = '#5a4434'; c.beginPath(); c.ellipse(X, 130 + k * 60, 25, 13, 0, 0, Math.PI); c.fill(); c.fillStyle = '#7a5a3a'; c.fillRect(X - 26, 126 + k * 60, 52, 5); });
    } },
  ],
  live(t, k, at) {
    if (k === 2) for (const f of [0.16, 0.52, 0.84]) { const q = at(f * W * 1.6, 128 + f * 60); if (q.on) lavaFlame(q.x, q.y + 2, 21 * q.s, t + f * 9); }
    if (k === 1) for (let i = 0; i < 5; i++) { const s = i & 1 ? 210 : 290, q = at((i + 0.5) / 5 * W * 1.5, i & 1 ? 120 : 260); if (!q.on) continue; const a = 0.35 + 0.25 * Math.sin(t * 0.8 + i * 2); for (const d of [-0.19, 0.19]) { ctx.fillStyle = `rgba(255,170,80,${a})`; circle(q.x + d * s * q.s, q.y - 0.03 * s * q.s, s * 0.05 * q.s); ctx.fill(); } }
  },
});

/* ---------- 3: the works ---------- */
Backdrop.scene('lava3', {
  sky: LAVA_ART.cave('#2a3c44', '#38424c', '#5d4548', '#b75a30'),
  liveSky: t => LAVA_ART.shafts(t + 80),
  layers: [
    { par: 0.08, w: 1.4, tall: 120, blur: 1, paint(c, w, h, R, p) {
      LAVA_ART.rock(c, w, h, R, p, { n: 12, y: -120, dir: 1, bw: [90, 200], len: [120, 300], a: '#2b3b45', b: '#454d5a', lit: '#94b0b6', dark: '#182028' });
      for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w, r = R(50, 120), y = R(130, 400); p(x, r * 1.1, X => LAVA_ART.cog(c, X, y, r, 16, '#5d5a5e', R(0, 1))); }
      LAVA_ART.rock(c, w, h, R, p, { n: 10, y: h + 10, dir: -1, bw: [120, 220], len: [50, 130], a: '#a34c30', b: '#5a4048', lit: '#e08a50', dark: '#2a1a28' });
    } },
    { par: 0.2, w: 1.7, tall: 220, paint(c, w, h, R, p) {
      LAVA_ART.fall(c, w * 0.25, -220, 500, 44); LAVA_ART.fall(c, w * 0.76, -220, 500, 30);
      for (let i = 0; i < 6; i++) { const x = (i + 0.02) / 6 * w; p(x, 40, X => { Brush.beam(c, X, -220, X, h, 24, '#5c4a42'); for (const y of [-120, 70, 260, 430]) { Brush.beam(c, X, y, X + w / 6, y, 17, '#6a544a'); Brush.beam(c, X + 4, y + 70, X + 74, y + 8, 10, '#54433c'); } }); }
      for (const [k, y, r] of [[0.42, 180, 86], [0.55, 292, 56], [0.94, 120, 70]]) p(k * w, r * 1.1, X => LAVA_ART.cog(c, X, y, r, 14, '#8a6a44', k * 7));
      const g = c.createLinearGradient(0, 470, 0, h); g.addColorStop(0, 'rgba(110,60,56,0)'); g.addColorStop(1, '#a8502f'); c.fillStyle = g; c.fillRect(0, 460, w, h);
    } },
  ],
  live(t, k, at) { if (k === 1) { LAVA_ART.streaks(t, at(W * 1.7 * 0.25, -100), 44, 580); LAVA_ART.streaks(t + 3, at(W * 1.7 * 0.76, -100), 30, 580); } },
});

/* ---------- 4: the cracked chimney ---------- */
Backdrop.scene('lava4', {
  sky: LAVA_ART.cave('#38485a', '#453c50', '#8a3f38', '#ef7a34'),
  liveSky: t => LAVA_ART.shafts(t + 10),
  layers: [
    { par: 0.1, w: 1.3, tall: 120, blur: 0.8, paint(c, w, h, R, p) {
      LAVA_ART.rock(c, w, h, R, p, { n: 14, y: -120, dir: 1, bw: [90, 180], len: [160, 420], a: '#33394c', b: '#5a4454', lit: '#9ab0c0', dark: '#1c1a2a' });
      LAVA_ART.rock(c, w, h, R, p, { n: 14, y: h + 10, dir: -1, bw: [90, 200], len: [120, 330], a: '#d5622e', b: '#6a3e48', lit: '#ffa050', dark: '#331a26' });
    } },
    { par: 0.22, w: 1.5, tall: 240, paint(c, w, h, R, p) {
      for (const [k, ww] of [[0.12, 40], [0.37, 58], [0.66, 34], [0.88, 62]]) p(k * w, 80, X => LAVA_ART.fall(c, X, -240, 520, ww));
      LAVA_ART.rock(c, w, h, R, p, { n: 8, y: -240, dir: 1, bw: [80, 150], len: [150, 380], a: '#2c2838', b: '#4e3844', lit: '#b08078', dark: '#171220' });
      LAVA_ART.rock(c, w, h, R, p, { n: 9, y: h + 10, dir: -1, bw: [80, 170], len: [80, 240], a: '#8a3a2a', b: '#4a303c', lit: '#ff9a50', dark: '#22141e' });
    } },
  ],
  live(t, k, at) { if (k === 1) for (const [f, ww] of [[0.12, 40], [0.37, 58], [0.66, 34], [0.88, 62]]) LAVA_ART.streaks(t * 1.4 + f * 5, at(W * 1.5 * f, -120), ww, 620); },
});

/* ---------- 5: the crater at night ---------- */
const lavaNight = (c, w, h, seed) => Brush.sky(c, w, h, [[0, '#101d3a'], [0.4, '#27406a'], [0.72, '#5b5f86'], [0.9, '#a96a62'], [1, '#e08a52']], { stars: 170, moon: [790, 92, 27, '#e8eefc'], streaks: 5, seed });
Backdrop.scene('lava5', {
  sky: (c, w, h) => lavaNight(c, w, h, 5),
  clouds: { n: 5, y: [90, 250], w: [140, 330], pal: { lite: '#8f94b4', mid: '#5d678e', dark: '#38466e' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.1, w: 1.5, blur: 0.8, paint(c, w, h, R, p) { // the far rim
      const f = Brush.ridge(12, w, 330, 74, 6); Brush.hill(c, w, h, f, { top: '#56506e', bot: '#7a4a4e', rim: '#6f6a8c', seed: 4 });
      for (let i = 0; i < 70; i++) { const x = R(0, w), y = f(x) + R(8, 180); c.fillStyle = Brush.a(R() < 0.4 ? '#ff9a58' : '#2c2a48', R(0.1, 0.24)); p(x, 40, X => { c.beginPath(); c.moveTo(X, y); c.lineTo(X + R(12, 34), y + R(20, 60)); c.lineTo(X - R(4, 20), y + R(30, 70)); c.fill(); }); }
    } },
    { par: 0.24, w: 1.7, tall: 60, paint(c, w, h, R, p) { // the near rim, old temple poles on it
      const f = Brush.ridge(33, w, 430, 80, 7); for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) / 9 * w; p(x, 40, X => { const y = f(x) + 8, H2 = R(70, 130); Brush.beam(c, X, y, X + R(-4, 4), y - H2, 6, '#4a3a3c'); c.fillStyle = R.pick(['#a8483a', '#3f7f80', '#c08a3a']); c.beginPath(); c.moveTo(X, y - H2 + 4); c.quadraticCurveTo(X + 20, y - H2 + R(0, 14), X + 44, y - H2 + 14); c.lineTo(X, y - H2 + 30); c.fill(); }); }
      Brush.hill(c, w, h, f, { top: '#3f3852', bot: '#7d4038', rim: '#5a5270', seed: 9 }); for (let i = 0; i < 40; i++) { const x = R(0, w); p(x, 40, X => Brush.rock(c, X, f(x) + R(6, 90), R(18, 60), { mid: '#4c4055' }, i)); }
      for (let i = 0; i < 16; i++) { const x = R(0, w), y = f(x) + R(30, 120); c.strokeStyle = 'rgba(255,140,64,0.75)'; c.lineWidth = R(1.4, 3); p(x, 40, X => { c.beginPath(); c.moveTo(X, y); c.lineTo(X + R(-12, 12), y + 18); c.lineTo(X + R(-16, 16), y + 40); c.stroke(); }); }
    } },
  ],
  live(t, k) { if (k === 0) lavaPlume(t, W * 0.3, 300, 1); },
});

/* ---------- 6: high over the volcano ---------- */
Backdrop.scene('lava6', {
  sky(c, w, h) {
    Brush.sky(c, w, h, [[0, '#0c1734'], [0.35, '#1f3560'], [0.58, '#4a5a88'], [0.7, '#8a7a94'], [0.74, '#2b4468'], [1, '#16284a']], { stars: 230, moon: [790, 82, 30, '#eef2ff'], streaks: 6, seed: 8 });
    // the sea to the horizon, the moon on it, islands and a coast with lights
    const g = c.createLinearGradient(0, 392, 0, h); g.addColorStop(0, '#5a7296'); g.addColorStop(0.2, '#2f4c74'); g.addColorStop(1, '#152646'); c.fillStyle = g; c.fillRect(0, 392, w, h);
    const R = Brush.rng(8); for (let i = 0; i < 90; i++) { const u = R(), y = 396 + u * u * 140; c.fillStyle = `rgba(226,236,255,${0.5 - u * 0.36})`; c.fillRect(790 + (R() - 0.5) * (30 + u * 150), y, R(6, 26), 1.3); }
    for (const [x, ww, hh] of [[120, 150, 22], [330, 80, 12], [900, 130, 18], [560, 60, 9]]) { c.fillStyle = '#26365a'; c.beginPath(); c.moveTo(x - ww / 2, 398); c.quadraticCurveTo(x - ww * 0.2, 398 - hh * 1.5, x, 398 - hh); c.quadraticCurveTo(x + ww * 0.3, 398 - hh * 1.2, x + ww / 2, 398); c.fill(); }
  },
  clouds: { n: 6, y: [330, 470], w: [170, 380], pal: { lite: '#9aa6c8', mid: '#62719c', dark: '#3a4a76' }, speed: 9, par: 0.1 },
  layers: [
    { par: 0.12, w: 1.6, paint(c, w, h, R, p) { // the land round the mountain: woods, fields, a road, villages
      const f = Brush.ridge(21, w, 470, 18, 5); Brush.hill(c, w, h, f, { top: '#2f4a5a', bot: '#1c3040', rim: '#6c8a9a', tex: 'field', seed: 5 });
      for (let i = 0; i < 90; i++) { const x = R(0, w), y = f(x) + R(6, 66); p(x, 12, X => Brush.tree(c, X, y, R(9, 18), { leaf: '#28485a', trunk: '#1c2c3c' }, i, 'pine')); }
      for (let i = 0; i < 26; i++) { const x = R.pick([0.2, 0.55, 0.82]) * w + R(-70, 70), y = f(x) + R(14, 50); c.fillStyle = '#3a4860'; c.fillRect(x, y, 7, 5); c.fillStyle = R() < 0.6 ? '#ffd890' : '#2a3448'; c.fillRect(x + 2, y + 1.4, 2, 2); }
    } },
  ],
  live(t, k) { void k; void t; },
});

/* ---------- 7: the coast at sunrise ---------- */
Backdrop.scene('lava7', {
  sky(c, w, h) {
    Brush.sky(c, w, h, [[0, '#3f6fae'], [0.35, '#88a9cf'], [0.6, '#f3c7a4'], [0.72, '#ffd99a'], [1, '#ffe7b8']], { sun: [250, 372, 30, '#ffe08a'], streaks: 10, seed: 6 });
    const g = c.createLinearGradient(0, 392, 0, h); g.addColorStop(0, '#f2c79a'); g.addColorStop(0.16, '#7fb4c8'); g.addColorStop(1, '#2f86a8'); c.fillStyle = g; c.fillRect(0, 392, w, h);
    const R = Brush.rng(5); for (let i = 0; i < 90; i++) { const u = R(), y = 396 + u * u * 140; c.fillStyle = `rgba(255,244,210,${0.75 - u * 0.5})`; c.fillRect(250 + (R() - 0.5) * (40 + u * 190), y, R(8, 34), 1.5); }
  },
  clouds: { n: 7, y: [90, 300], w: [130, 330], pal: { lite: '#fff3e2', mid: '#f4cdb8', dark: '#b79ab4' }, speed: 6, par: 0.05 },
  layers: [{ par: 0.05, w: 1.6, blur: 0.6, paint(c, w, h, R, p) {
    p(w * 0.42, 240, X => { // the volcano we came from, still smoking
      const side = () => { c.beginPath(); c.moveTo(X - 262, 400); c.quadraticCurveTo(X - 96, 338, X - 44, 232); c.lineTo(X - 20, 226); c.lineTo(X + 14, 232); c.lineTo(X + 42, 224); c.quadraticCurveTo(X + 104, 342, X + 280, 400); c.closePath(); };
      const g = c.createLinearGradient(X - 200, 230, X + 160, 400); g.addColorStop(0, '#d8a8a0'); g.addColorStop(0.42, '#9a86a4'); g.addColorStop(1, '#6f7198'); side(); c.fillStyle = g; c.fill(); c.save(); side(); c.clip();
      // gullies that run down from the rim, old lava, woods round the foot, mist where it meets the sea
      for (let i = 0; i < 46; i++) { const u = i / 45, x0 = X - 42 + u * 84, x1 = X - 262 + u * 542, l = R(0.45, 1); c.strokeStyle = u < 0.45 ? `rgba(255,222,196,${R(0.1, 0.34)})` : `rgba(66,58,104,${R(0.12, 0.34)})`; c.lineWidth = R(1.4, 5); c.beginPath(); c.moveTo(x0, 230); c.quadraticCurveTo(x0 + (x1 - x0) * 0.2 * l, 230 + 100 * l, x0 + (x1 - x0) * l * l, 230 + 172 * l); c.stroke(); }
      for (const [d, l, ww] of [[2, 116, 6], [-22, 74, 4], [30, 58, 3.4]]) { for (const [q, col] of [[1, '#c8543c'], [0.5, '#ffb45c']]) { c.strokeStyle = col; c.lineWidth = ww * q; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + d, 229); c.bezierCurveTo(X + d * 1.3 + 9, 229 + l * 0.35, X + d * 1.7 - 7, 229 + l * 0.6, X + d * 2.4 + 5, 229 + l); c.stroke(); } }
      for (let i = 0; i < 90; i++) { const u = R(), xx = X - 240 + u * 500, e = Math.abs(u - 0.5) * 2, y = 402 - R(0, 46) * (1 - e * 0.6); Brush.bush(c, xx, y, R(12, 24), { leaf: u < 0.45 ? '#8f9a7c' : '#4f7478' }, i); }
      const f = c.createLinearGradient(0, 356, 0, 402); f.addColorStop(0, 'rgba(255,226,190,0)'); f.addColorStop(1, 'rgba(255,226,190,0.6)'); c.fillStyle = f; c.fillRect(X - 270, 350, 560, 52); c.restore(); c.fillStyle = '#ffb56a'; c.beginPath(); c.ellipse(X - 1, 230, 38, 3.4, 0.02, 0, 6.3); c.fill(); });
    for (const [k, ww, hh] of [[0.1, 170, 40], [0.7, 210, 50], [0.92, 90, 22]]) p(k * w, ww, X => { c.fillStyle = '#7f98a8'; c.beginPath(); c.moveTo(X - ww / 2, 400); c.quadraticCurveTo(X - ww * 0.2, 400 - hh * 1.4, X, 400 - hh); c.quadraticCurveTo(X + ww * 0.3, 400 - hh * 1.3, X + ww / 2, 400); c.fill(); for (let i = 0; i < 9; i++) Brush.tree(c, X - ww * 0.34 + i * ww * 0.08, 400 - hh * 0.8, R(12, 20), { leaf: '#5f8a80', trunk: '#4f6a70' }, i, 'palm'); });
  } }],
  live(t, k, at) { if (k !== 0) return; const q = at(W * 1.6 * 0.42, 232); if (q.on !== false) lavaPlume(t, q.x, q.y, 0.42, true); BackLife.birds(t, 8, 200, 16, 'rgba(70,60,90,0.6)'); },
});

/* ---------- fire and smoke that move ---------- */
function lavaFlame(x, y, s, t) {
  const b = reduceMotion ? 0 : Math.sin(t * 11) * 0.09 + Math.sin(t * 17.3) * 0.06;
  for (const [k, col, dx] of [[1, '#e8502a', 0], [0.74, '#ff9a3d', 0.04], [0.42, '#ffe28a', 0.02]]) { const hh = s * 1.7 * k * (1 + b), w = s * 0.56 * k, l = (reduceMotion ? 0 : Math.sin(t * 7 + k * 2)) * s * 0.14; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 1.2, y - hh * 0.45, x + l + dx * s, y - hh); ctx.quadraticCurveTo(x + w * 1.2, y - hh * 0.42, x + w, y); ctx.quadraticCurveTo(x, y + s * 0.2, x - w, y); ctx.fill(); }
}
// one soft, lumpy ball of smoke, r big. kinds: 0 night, 1 lit by fire, 2 morning, 3 steam
function lavaPuff(x, y, r, kind, a, turn = 0) {
  const sp = artSprite('lavapuff' + kind, 200, 200, 100, 100, c => {
    const [lite, mid, dark] = [['140,146,178', '88,92,124', '52,56,86'], ['255,196,120', '232,122,66', '140,66,58'], ['250,226,214', '196,170,180', '132,116,142'], ['255,255,255', '226,240,246', '178,206,220']][kind], R = Brush.rng(kind + 5);
    const ball = (X, Y, q, col, k) => { const g = c.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(0.6, `rgba(${col},${k * 0.7})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(X, Y, q, 0, 6.3); c.fill(); };
    for (let n = 0; n < 9; n++) { const b = n / 9 * 6.283; ball(Math.cos(b) * 38, Math.sin(b) * 34 + 8, R(38, 50), dark, 0.5); } ball(0, 6, 62, mid, 0.85); for (let n = 0; n < 7; n++) { const b = R(2.6, 6); ball(Math.cos(b) * R(18, 40), Math.sin(b) * R(14, 40), R(22, 36), lite, 0.5); }
  });
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (turn) ctx.rotate(turn); ctx.scale(r / 84, r / 84); blitSprite(sp, 0, 0); ctx.restore();
}
// a column of smoke, lit from below
function lavaPlume(t, x, y, k, day) {
  for (let i = 15; i >= 0; i--) { const u = (i + (t * 0.24) % 1) / 16, n = i - Math.floor(t * 0.24), r = (20 + u * 96) * k, X = x + Math.sin(n * 1.9 + t * 0.2) * (6 + 30 * u) * k + u * u * 150 * k, Y = y - Math.pow(u, 0.85) * 330 * k, w = Math.max(0, 1 - u * 2.1); lavaPuff(X, Y, r, day ? 2 : 0, 0.8 * (1 - u) * Math.min(1, u * 14), n * 1.3); if (w > 0) lavaPuff(X, Y + r * 0.2, r * 0.8, 1, 0.75 * w * (day ? 0.5 : 1) * Math.min(1, u * 14), n * 0.7); }
}
