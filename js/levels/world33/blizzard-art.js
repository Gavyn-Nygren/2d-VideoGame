/* Pip & Bo - 33-3 Blizzard Whiteout: its skies and its storm, drawn by hand (Dec 2026). The land is in snow-land.js, what stands
   on it in snow-things.js and snow-places.js, who lives there in snow-beasts.js; blizzard-draw.js puts them all together.
     BLIZ.scenes()        'w33peaks' (late dusk under the storm's lid, a last strip of light far off) and 'w33night' (the same
                          valley once the storm has gone: stars, moon, northern lights)
     BLIZ.fog(k, lights)  the whiteout itself: a sheet of fog over the picture with a hole round every light
     BLIZ.wind(k)         gusts, drawn as long brush lines
     BLIZ.flakes(k, ...)  snow in three depths, blown sideways
     BLIZ.flame(...)      a flame out of four painted ones */
'use strict';

Object.assign(BLIZ, {
  _fog: null, _noise: null,
  // drifting snow, painted once with a dry brush in long strokes: it slides through the fog
  noise() {
    if (this._noise) return this._noise;
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const c = cv.getContext('2d'), R = Brush.rng(5);
    for (let i = 0; i < 260; i++) { const x = R(0, 1024), y = R(0, 400), l = R(120, 420), h = l * R(0.06, 0.16), lite = R() < 0.6, st = Quill.stamp(lite ? '#eef3f1' : '#5b7088', 1 + i % 4), a = R(-0.1, 0.05); for (const X of [x - 1024, x, x + 1024]) { c.save(); c.translate(X, y); c.rotate(a); c.globalAlpha = lite ? 0.24 : 0.2; c.drawImage(st, -l / 2, -h / 2, l, h); c.restore(); } }
    return (this._noise = cv);
  },
  // k 0..1 how thick; lights: [x, y, r, strength] in the level's coordinates. Drawn over the whole picture
  fog(k, lights, wind = 1, top = '#7f93a8', low = '#c2ced4') {
    if (k < 0.02) return;
    const w = 480, h = 270, F = this._fog || (this._fog = Object.assign(document.createElement('canvas'), { width: w, height: h })), c = F.getContext('2d'), t = reduceMotion ? 0 : G.clock, q = w / W;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgbaOf(top, k)); g.addColorStop(1, rgbaOf(low, k)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const N = this.noise(); c.globalCompositeOperation = 'source-atop';
    for (const [sp, s, a, y] of [[50, 0.72, 0.95, -8], [140, 1.05, 0.8, -60]]) { c.globalAlpha = a; const W2 = 1024 * s, x = -((((t * sp * wind + (Cam.on ? Cam.x : 0) * 0.35 * s * q) % W2) + W2) % W2); for (let X = x; X < w; X += W2) c.drawImage(N, X, y, W2, 400 * s); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, s = 1] of lights) {
      const X = Cam.sx(x) * q, Y = Cam.sy(y) * q, R = r * (Cam.on ? Cam.z : 1) * q; if (X < -R || X > w + R || Y < -R || Y > h + R) continue;
      const e = c.createRadialGradient(X, Y, 0, X, Y, R); e.addColorStop(0, `rgba(0,0,0,${s})`); e.addColorStop(0.42, `rgba(0,0,0,${s * 0.8})`); e.addColorStop(0.75, `rgba(0,0,0,${s * 0.3})`); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(X - R, Y - R, R * 2, R * 2);
    }
    c.globalCompositeOperation = 'source-over';
    ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(F, 0, 0, W, H); ctx.restore();
  },
  // the wind as somebody would draw it: long lines that swell, dip and curl over at the end. k 0..1
  wind(k, vx = 0) {
    if (k < 0.03) return; const t = reduceMotion ? 0 : G.clock, L = [], L2 = []; ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0);
    for (let i = 0; i < 15; i++) { const h = hash(i, 33), sp = 560 + h % 420 + vx * 0.5, u = ((t * sp + h % 2600) % 2600), x = W + 420 - u, y = 24 + (h >>> 5) % 480, l = 150 + (h >>> 9) % 190, a = 7 + (h >>> 3) % 9; if (x > W + 30 || x + l < -30) continue; const q = []; for (let j = 0; j <= 9; j++) { const v = j / 9; q.push(x + v * l, y + Math.sin(v * 5 + t * 2 + i) * a * (0.4 + v)); } (i & 1 ? L : L2).push(q); if (i % 4 === 0) { const X = x, Y = q[1], r = 7 + h % 6, c2 = []; for (let j = 0; j <= 9; j++) { const b = 1.57 + j * 0.5; c2.push(X + Math.cos(b) * r * (1 - j * 0.07), Y - r + Math.sin(b) * r * (1 - j * 0.07)); } L2.push(c2); } }
    ctx.globalAlpha = Math.min(1, k); FLOOD.lines(L, 2.6, 'rgba(250,252,248,0.62)', { smooth: true, a: 0.5, b: 0.6 }); FLOOD.lines(L2, 1.5, 'rgba(250,252,248,0.8)', { smooth: true, a: 0.4, b: 0.5 }); ctx.restore();
  },
  // snow in the air. depth 0 far (behind the level), 1 the level's own, 2 close to the eye
  flakes(depth, k, wind = 1, vx = 0) {
    if (k <= 0) return; const t = reduceMotion ? G.clock * 0.25 : G.clock, z = Cam.on ? Cam.z : 1, camx = Cam.on ? Cam.x : 0, camy = Cam.on ? Cam.y : 0, c = Quill.raw(ctx);
    const [n, par, sp, fall, len, r0, col, al] = [[230, 0.25, 170, 70, 3, 1, '#dfe8ec', 0.7], [180, 1, 330, 130, 4, 1.6, '#fcfdf7', 0.92], [26, 1.7, 620, 210, 9, 3.4, '#fcfdf7', 0.5]][depth];
    c.save(); const s = canvas.width / W; c.setTransform(s, 0, 0, s, 0, 0); c.fillStyle = col; c.globalAlpha *= al;
    const m = Math.round(n * k), ww = W + 80, hh = H + 60, v = sp * wind + vx * par * 0.4, sl = clamp(Math.hypot(v, fall) / 330, 0.35, 3) * len, a = Math.atan2(fall, -v), dx = Math.cos(a), dy = Math.sin(a);
    // each a small round flake that draws a tail behind it
    c.beginPath(); for (let i = 0; i < m; i++) {
      const h = hash(i, depth * 91 + 7), u = 0.7 + (h % 97) / 160, sway = Math.sin(t * 1.7 + (h % 63)) * 12, r = r0 * [0.6, 0.85, 1.1, 1.5][(h >>> 7) & 3], l = sl * u + r;
      const x = ((((h % 4096) / 4096 * ww - t * v * u - camx * par * z) % ww) + ww) % ww - 40, y = ((((h >>> 12) % 4096 / 4096 * hh + t * fall * u - camy * par * z + sway) % hh) + hh) % hh - 30;
      c.moveTo(x - dx * l * 1.7, y - dy * l * 1.7); c.lineTo(x - dy * r, y + dx * r); c.arc(x, y, r, a + 1.571, a - 1.571, true); c.closePath();
    }
    c.fill(); c.restore();
  },
  // a flame, its foot at x, y; k its size
  flame(x, y, k = 1, t = G.clock) { const n = reduceMotion ? 0 : Math.floor(t * 9 + x * 0.13) & 3; BLIZ.put('flame' + n, x, y, { s: k * 0.68, sy: 1 + (reduceMotion ? 0 : Math.sin(t * 23 + x) * 0.08) }); },
});

/* ---------- the scenes (js/backdrop.js loads after the levels, so they are made on the first look) ---------- */
BLIZ.scenes = () => {
  BLIZ.scenes = () => {}; const pure = f => (...a) => DrawnKit.pure(() => f(...a))(), ridge = Brush.ridge.bind(Brush), air = (c, w, h, y0, y1, col, a0, a1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(hexOf(col), a0)); g.addColorStop(1, rgbaOf(hexOf(col), a1)); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(-9, -300, w + 18, h + 600); c.restore(); };
  // the valley, by day's last light and by night: the same drawing in other colours
  const layers = night => {
    const K = night ? { f0: ['#5c7690', '#a4bccb', '#40597a', '#6f8fa8', '#dbe8ee'], f1: ['#4d6985', '#8fabc0', '#33506c', '#587890', '#c6d8e2'], w1: ['#33525f', '#2c4956', '#3b5b66'], s1: ['#8fabbf', '#5a7a95', '#cfe0e8', '#2f4a62'], w2: ['#223f4c', '#1c3743', '#2a4a55'], s2: ['#7d9bb2', '#3f5d79', '#c2d5e0', '#213a50'], sn: '#c9dbe4', ice: { lite: '#bcd6e2', mid: '#7ea6bc', dark: '#4a7490' }, air: '#6f93b0' }
      : { f0: ['#75849a', '#bcb4b6', '#596b86', '#a9a2aa', '#e2dcd8'], f1: ['#647790', '#a3a8b4', '#4a5f7a', '#8f97a6', '#cfd3d6'], w1: ['#4b6670', '#435d69', '#546f76'], s1: ['#a9b7c2', '#7a8ea2', '#dbe0e0', '#4b5f76'], w2: ['#35525c', '#2e4954', '#3e5c62'], s2: ['#9fb1bf', '#5f7790', '#dde4e4', '#36506a'], sn: '#d2dbde', ice: { lite: '#cfdee2', mid: '#93b1c0', dark: '#5f8398' }, air: '#a7afba' };
    return [
      { par: 0.04, w: 1.5, paint: pure((c, w, h) => { WINTER.fells(c, w, h, { base: 398, amp: 250, n: 5, col: K.f0[0], lite: K.f0[1], dark: K.f0[2], haze: K.f0[3], snow: K.f0[4], seed: 12, air: 0.4 }); air(c, w, h, 260, 420, night ? '#7fa0b8' : '#c9b4b2', 0, night ? 0.2 : 0.3); }) },
      { par: 0.09, w: 1.7, paint: pure((c, w, h) => { WINTER.fells(c, w, h, { base: 446, amp: 200, n: 6, col: K.f1[0], lite: K.f1[1], dark: K.f1[2], haze: K.f1[3], snow: K.f1[4], seed: 33, air: 0.3 }); air(c, w, h, 330, 460, K.air, 0, 0.2); }) },
      { par: 0.18, w: 1.8, paint: pure((c, w, h, R, p) => {
        // a village down in the valley, its windows lit, woods over it
        const f = ridge(31, w, 432, 34, 3); WINTER._air(0.3, () => WINTER.woods(c, w, x => f(x) + 12, R, p, { n: 96, s: [44, 96], leaf: K.w1, snow: K.sn, d: [-14, 12], seed: 5 })); WINTER.slope(c, w, h, f, { top: K.s1[0], bot: K.s1[1], rim: K.s1[2], line: K.s1[3], seed: 6 }); WINTER.village(c, w, f, R, p, { snow: K.sn, church: 0.62, n: 15, trees: 56, d: 70, leaf: K.w1[0], tall: 116 }); air(c, w, h, 400, 520, K.air, 0.08, 0.2); }) },
      { par: 0.36, w: 2, paint: pure((c, w, h, R, p) => {
        const f = ridge(47, w, 478, 34, 3); WINTER.woods(c, w, x => f(x) + 14, R, p, { n: 34, s: [110, 214], leaf: K.w2, snow: K.sn, d: [-10, 14], seed: 60 }); for (let i = 0; i < 7; i++) { const x = (i + R(0.2, 0.8)) * w / 7, bw = R(80, 150), bh = R(50, 120); p(x, bw, X => WINTER.berg(c, X, f(x) + 18, bw, bh, i + 4, K.ice)); } WINTER.slope(c, w, h, f, { top: K.s2[0], bot: K.s2[1], rim: K.s2[2], line: K.s2[3], seed: 8 }); air(c, w, h, 380, 560, K.air, 0, 0.1); }) },
    ];
  };
  Backdrop.scene('w33peaks', {
    sky: pure((c, w, h) => { QB.sky(c, w, h, [[0, '#3a4d66'], [0.3, '#61768e'], [0.5, '#9aa3b0'], [0.62, '#dcbfac'], [0.7, '#f3d0aa'], [1, '#cfa594']], { sun: [716, 352, 22, '#ffcf98'], seed: 6 }); GALE.deck(c, w, { y: 196, n: 5, seed: 41, pal: ['#2c3b50', '#3e5068', '#586c83', '#7b8c9d', '#a2abb4', '#c9c4c0', '#efd4ba'] }); }),
    liveSky(t) { BLIZ.rags(t); },
    layers: layers(false),
  });
  Backdrop.scene('w33night', {
    sky: pure((c, w, h) => { QB.sky(c, w, h, [[0, '#0f1a30'], [0.4, '#1f3653'], [0.7, '#3d6079'], [1, '#6f94a0']], { stars: 420, moon: [742, 96, 30, '#f1ecdc'], seed: 9 }); }),
    liveSky(t) { WINTER.aurora(t, 178, 172, { a: 0.72, x: Cam.on ? Cam.x * 0.02 : 0 }); },
    layers: layers(true),
  });
  BLIZ.rags = GALE.rags('peaks', { n: 6, y: [170, 268], w: [150, 320], speed: 54, seed: 15, pal: { lite: '#aab2ba', mid: '#6d7e90', dark: '#3d4d62', ink: '#1a2536' } });
};
LOST.push(() => { BLIZ._noise = null; });
