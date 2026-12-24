/* Pip & Bo - 11-1 Synchro Diving: what is drawn when (Dec 2026). The rules are in synchro-diving.js, the paintings in
   synchro-diving-art.js (DVpen), the crowds, cities and clouds in games-drawn.js. Drawn with the pen of js/quill.js.
   dvSide(st, s, y) says what stands at that side of the shaft (0 left, 1 right) y px down: a tower, a house, the cliff, or nothing
   but air. Every ring and paper tape is tied to it, or carried by balloons where there is nothing to tie it to. */
'use strict';

const DV_LOOKS = [
  { day: 1, dayCol: '#fff0dc', sun: [700, 250], sunCol: '#f2b070', rays: 0.26, mist: 0, shadowTint: '#4a3044' },
  { day: 0.88, dayCol: '#d2dae6', sun: [250, 90], sunCol: '#dfe4e8', rays: 0.07, mist: 0, shadowTint: '#1c2438' },
  { day: 0.88, dayCol: '#d2d6e4', sun: [730, 80], sunCol: '#e6e4da', rays: 0.05, mist: 0, shadowTint: '#1e2036' },
  { day: 0.92, dayCol: '#d8e2ea', sun: [700, 90], sunCol: '#ece8d8', rays: 0.1, mist: 0, shadowTint: '#182a3c' },
  { day: 0.92, dayCol: '#dcdee8', sun: [560, 130], sunCol: '#f0e8d6', rays: 0.13, mist: 0.08, mistCol: '#98a4b8', shadowTint: '#1e2034' },
];
const DV_CLOUD = { a: { id: 'dva', lite: '#f6dcb6', mid: '#dba88c', dark: '#96707c' }, n: { id: 'dvn', lite: '#9aa4b8', mid: '#66718c', dark: '#3c4660' }, g: { id: 'dvg', lite: '#c4c0c8', mid: '#8a8ba2', dark: '#5a5f7c' }, w: { id: 'dvw', lite: '#dcdcdc', mid: '#b4b8c2', dark: '#868ea0' } };
const DV_WATER = { pool: ['#dfe6d2', '#5f979a', '#274f58'], harbour: ['#c2cfcc', '#3c6679', '#17323f'], lagoon: ['#d2e2d2', '#42808a', '#1a3c48'] };

const dvSide = (st, s, y) => {
  if (st.k <= 1) return s ? 960 : 240; if (st.k === 4) return s ? 1000 : 200;
  return y > st.water - (s ? 2500 : 3100) ? (s ? 976 : 224) : null;
};

Object.assign(MODES.dive, {
  // ---------- the pictures of all five dives, asked for while the first one opens
  pictures() {
    const st = G.mst, was = Object.assign({}, st), hs = st.h.map(h => Object.assign({}, h)), cam = [Cam.x, Cam.y, Cam.z];
    try {
      for (let k = 0; k < DV.dives.length; k++) {
        this.begin(st, k); st.name = false; const D = st.D, spots = [];
        if (D.ride) for (let x = 400; x < D.ride; x += 700) for (const y of [820, 1080]) spots.push([x, y, 0.86]); else for (let y = DV.top - 120; y < st.water + 420; y += 620) spots.push([600, y, 0.8]);
        // (what stands between two views, torn tapes, and every beat of a wing or a fin)
        if (k === 4) dvBuild(st, DV_ENCORE, st.water); for (const q of st.items) { this.item(st, q, 9, -1); if (q.k === 'flip') this.item(st, Object.assign({}, q, { done: true, ok: [0, 0] }), 9, -1); }
        for (const [x, y, z] of spots) { Cam.z = z; Cam.x = x - W / 2 / z; Cam.y = y - H / 2 / z; Cam.cx = x; Cam.cy = y; if (k === 4 && y > st.water - 700) st.whale = { x: 600, y: st.water - 300, t: 0 }; st.ph = 'fall'; if (D.ride) st.ph = 'ride'; this.backdrop(); this.draw(); this.drawTop(); }
      }
      for (let i = 0; i < 8; i++) { for (const b of ['gull', 'bat']) this.beat(b, 0, 0, i / 8); this.put('jelly', 0, 0, 80, 110, 40, 40, [i / 8], { k: 2 }); for (const h of [0, 1]) this.put('dolphin', 0, 0, 190, 104, 100, 54, [h, i / 8], { k: 2 }); }
      for (let i = 0; i < 3; i++) { this.put('warn', 0, 0, 136, 136, 68, 68, [i]); this.put('smoke', 0, 0, 50, 46, 25, 23, [i]); } this.put('rocket', 0, 0, 30, 76, 14, 32); for (const r of [6, 9.5, 20]) this.pearl(0, 0, r); for (let i = 0; i < 6; i++) QWater.foam(0, 0, 9, i, QWater.FALL); QWater.sheet(80, QWater.FALL); this.moonBay(); this.gauge();
    } finally { Object.assign(st, was); st.h.forEach((h, i) => Object.assign(h, hs[i])); st.look = -1; [Cam.x, Cam.y, Cam.z] = cam; Cam.cx = Cam.x + W / Cam.z / 2; Cam.cy = Cam.y + H / Cam.z / 2; }
  },

  // ---------- behind everything
  moonBay: () => GAMES.pic('dvMoonBay', W, 300, 1, c => DVpen.bay(c, W, 300, ['#a8b0a4', '#54748a', '#2a485e'], { at: 700, seed: 8 })),
  gauge: () => GAMES.pic('dvGauge', 40, 330, 1.6, q => { q = Quill.raw(q); q.translate(20, 22); DVpen.gauge(q, 270); }),
  beat(name, x, y, f, o) { this.put(name, x, y, 100, 104, 48, 54, [f], Object.assign({ k: 2 }, o)); },
  pearl(x, y, r) { const d = r > 15 ? 52 : r > 8 ? 26 : 20; this.put('pearl', x, y, d, d, d / 2, d / 2, [r], { k: 2.4 }); },
  puffs(st, n, y0, y1, par, w0, a, pal, seed) { // clouds between two heights
    const span = (y1 - y0) / n; for (let i = 0; i < n; i++) { const h = hash(i, seed), y = y0 + (i + (h % 97) / 97) * span, x = 600 + ((h >>> 7) % 1000 - 500) / 500 * 760 / par * 0.9, w = w0 * (0.7 + ((h >>> 17) % 100) / 140), [X, Y, z] = GAMES.far(x + (reduceMotion ? 0 : st.T * 7 * par), y, par), s = w * z * par, k = (h >>> 3) % 3; if (Y < -s * 0.4 || Y > H + s * 0.4 || X < -s || X > W + s) continue; ctx.globalAlpha = a; GAMES.puff(pal, k, X, Y, s); ctx.globalAlpha = 1; }
  },
  backdrop() {
    const st = G.mst, k = st.k; if (G.mode !== 'play' && st.T === 0 && !Quill.scouting) this.cam(st, Infinity); if (st.look !== k) { st.look = k; if (!Quill.scouting) Lumen.look(DV_LOOKS[k]); } const t = reduceMotion ? 0 : st.T, base = st.water - 60;
    if (k === 0) {
      GAMES.sky('dv0', [[0, '#4a5a78'], [0.26, '#8a7484'], [0.5, '#cf8a72'], [0.74, '#ecb878'], [1, '#f3dca8']], { sun: [700, 268, 40, '#ffcf8a'], seed: 5 });
      this.puffs(st, 9, st.water - 3300, st.water - 300, 0.16, 1500, 1, DV_CLOUD.a, 3);
      GAMES.strip('dvCity0', { par: 0.1, w: 1500, h: 360, y: 40, vy: 0.13, cy: base, seed: 11 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#a87c70', min: 70, max: 190, k: 0.3, haze: '#e8b488', n: 27, air: 0.55 }); GAMES.city(c, w, h, R, p, { col: '#7f5f5c', min: 40, max: 120, k: 0.32, haze: '#d89c7c', n: 24, air: 0.3 }); });
      this.stadium(st, base, 0.08, t);
    } else if (k === 1 || k === 2) {
      GAMES.sky('dvNight' + k, k === 1 ? [[0, '#141f34'], [0.45, '#2b3c56'], [0.8, '#5c5a6c'], [1, '#a88274']] : [[0, '#101a2e'], [0.5, '#243850'], [0.85, '#44607a'], [1, '#8a9c9c']], { moon: k === 1 ? [250, 104, 34, '#ece6d0'] : [730, 92, 30, '#f0e8d2'], stars: 210, seed: 9 + k });
      if (k === 2) { for (let i = 0; i < 3; i++) GAMES.beam(170 + i * 310, H + 60, Math.sin(t * 0.35 + i * 2.1) * 0.42, 720, 150, '#f0e4c0', 0.12); GAMES.fireworks(st.T, 4, [90, 60, 780, 220]); }
      this.puffs(st, k === 1 ? 10 : 16, DV.top - 900, st.water - 900, 0.22, 1300, 0.92, DV_CLOUD.n, 5 + k);
      GAMES.strip('dvCityF' + k, { par: 0.07, w: 1500, h: 380, y: 60, vy: k === 1 ? 0.07 : 0.045, cy: base, seed: 21 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#46536e', min: 80, max: 230, k: 0.26, haze: '#7c7480', n: 30, air: 0.5 }); });
      GAMES.strip('dvCityN' + k, { par: 0.16, w: 1700, h: 420, y: 70, vy: k === 1 ? 0.13 : 0.09, cy: base, seed: 31 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#333c54', min: 70, max: 270, k: 0.22, haze: '#4c5266', n: 26, air: 0.2 }); });
      if (k === 1) this.stadium(st, base, 0.34, t); else this.harbour(st, base, t);
      this.puffs(st, k === 1 ? 8 : 15, DV.top - 500, st.water - 1100, 0.55, 640, 0.62, DV_CLOUD.n, 15 + k);
    } else if (k === 3) this.moonSea(st, t);
    else this.gorge(st, t);
    return true;
  },
  // the grandstand round the sea pool: rows of people over a harbour wall hung with cloth
  stadium(st, base, dim, t) {
    const y0 = -210, h = 560, w = 1500, q = GAMES.spot(0.5, 0.5, base), z = Cam.z, s = 1 + (z - 1) * 0.35, Y = H / 2 + (y0 + q.y - H / 2) * s, night = dim > 0.2; if (Y >= H) return;
    const X = W / 2 + (q.x - w / 2) * s; ctx.save(); ctx.translate(X, Y); ctx.scale(s, s);
    for (const x of X > 0 ? [0, -w] : X + w * s < W ? [0, w] : [0]) GAMES.crowd('dvStand' + (night ? 'n' : 'd'), x, 0, w, h, t, st.cheer, (c, up) => {
      Brush.boards(c, 0, 48, w, 16, night ? '#5c5a62' : '#9a7a62', 3, { row: 16 }); for (let i = 0; i < 9; i++) GAMES.bunting(c, i * w / 9, 48, (i + 1) * w / 9, 48, 14, ['#ff7f48', '#ffd447', '#639cff', '#f4f1ea', '#5fb56b'], 9);
      GAMES.stand(c, 0, 70, w, { rows: 14, rh: 30, s: 1.15, dim, step: night ? '#6c6a78' : '#a08474', up, seed: 5 }); DVpen.quay(c, w, 486, 74, night);
    }); ctx.restore();
    for (const fx of [0.17, 0.37, 0.57, 0.84]) { const x = X + fx * w * s, y = Y + 50 * s, cv = GAMES.pic('dvFlood', 90, 230, 1, c => GAMES.flood(c, 45, 228, 180)); ctx.drawImage(cv, x - 45 * s, y - 226 * s, 90 * s, 230 * s); if (night) { const g = softPuff('#fff2cc'), r = 58 * s; ctx.globalAlpha = 0.32; ctx.drawImage(g, x - r, y - 196 * s - r, r * 2, r * 2); ctx.globalAlpha = 1; GAMES.beam(x, y - 194 * s, Math.PI + (0.5 - fx) * 1.1, 520, 330, '#ffedc2', 0.1); } }
    // the pool runs on under the wall
    const b = Y + h * s - 2; if (b < H) { const g = ctx.createLinearGradient(0, b, 0, b + 160); g.addColorStop(0, night ? '#3a5560' : '#8f9a8c'); g.addColorStop(1, night ? '#22404c' : '#5f8a8c'); ctx.fillStyle = g; ctx.fillRect(0, b, W, H - b); }
  },
  harbour(st, base, t) { // the bay under the city: water with the lights standing in it, and boats
    const q = GAMES.spot(0.3, 0.34, base), Y = 300 + q.y; if (Y > H + 40) return;
    ctx.drawImage(GAMES.pic('dvBay', W, 420, 1, c => { const R = Brush.rng(6), L = []; for (let i = 0; i < 34; i++) L.push([R(0, W), R.pick(['#e8bc74', '#dc9c5c', '#c8d0c8'])]); DVpen.bay(c, W, 420, ['#8c9894', '#40607a', '#1c3448'], { lamps: L }); }), 0, Y, W, 420); if (Y + 420 < H) { ctx.fillStyle = '#1c3448'; ctx.fillRect(0, Y + 418, W, H - Y - 418); }
    this.glints(t, Y + 6, 90, 40, 480, 1);
    GAMES.strip('dvBoats', { par: 0.3, w: 1400, h: 150, y: 232, vy: 0.34, cy: base, seed: 8 }, (c, w, h, R, p) => { for (let i = 0; i < 8; i++) { const x = (i + R(0.2, 0.8)) * w / 8, s = R(0.7, 1.05), sd = R.int(1, 900); p(x, 90, X => { c.save(); c.translate(X, 122); c.scale(s, s); DVpen.boat(c, i % 3, sd); c.restore(); }); } });
  },
  // small lights that dance on far water, h px high from y, round x
  glints(t, y, h, n, x, wide) { ctx.fillStyle = '#f6e8c0'; for (let i = 0; i < n; i++) { const q = hash(i, 9), u = (i % 12 + 0.5) / 12, X = x + ((q % 200) / 100 - 1) * (30 + u * 130) * wide * 2.4, a = Math.sin(t * (1.6 + (q >>> 9) % 10 / 8) + i * 2); if (a < 0.2) continue; const w = 5 + u * 16; ctx.globalAlpha = (a - 0.2) * 0.8; ctx.beginPath(); ctx.ellipse(X, y + u * u * h, w, 0.7 + u, 0, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; },
  moonSea(st, t) {
    GAMES.sky('dvMoon', [[0, '#18263c'], [0.4, '#38536c'], [0.7, '#76909a'], [0.86, '#c0c4b4']], { moon: [700, 96, 44, '#f4ecd4'], stars: 170, seed: 14 });
    const S = 900, sy = Cam.sy(S); this.puffs(st, 4, S - 900, S - 420, 0.08, 3400, 0.8, DV_CLOUD.n, 61);
    GAMES.strip('dvHillsM', { par: 0.05, w: 1600, h: 260, y: 118, vy: 0.2, cy: 900, seed: 3 }, (c, w, h) => { const a = Quill.air; Quill.air = 0.55; GAMES.range(c, w, h, { base: 170, amp: 70, n: 4, col: '#5a6c84', lite: '#8a9aa8', dark: '#3c4c66', seed: 6 }); Quill.air = a; });
    GAMES.strip('dvCityM', { par: 0.12, w: 1700, h: 240, y: 118, vy: 0.32, cy: 900, seed: 41 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#3f4c66', min: 40, max: 150, k: 0.26, haze: '#76868e', n: 30, air: 0.3 }); });
    GAMES.strip('dvBridge', { par: 0.24, w: 2100, h: 310, y: 82, vy: 0.5, cy: 900, seed: 4 }, (c, w, h) => DVpen.bridge(c, w, h));
    // the sea out to the skyline
    const Y = Math.min(sy, H / 2 + (322 + (GAMES.spot(0.2, 0.5, 900)).y - H / 2) * Cam.z ** 0.3); if (sy > Y) { ctx.drawImage(this.moonBay(), 0, Y, W, Math.max(40, sy - Y + 4)); this.glints(t, Y + 4, Math.max(10, sy - Y - 8), 46, 700, 1); }
    GAMES.strip('dvBoatsM', { par: 0.45, w: 2300, h: 150, y: 214, vy: 0.75, cy: 900, seed: 18 }, (c, w, h, R, p) => { for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) * w / 9, s = R(0.6, 0.9), sd = R.int(1, 900); p(x, 90, X => { c.save(); c.translate(X, 122); c.scale(s, s); DVpen.boat(c, i % 3, sd); c.restore(); }); } });
    // below: two banks of weed, sliding at their own pace
    const D = H - sy; if (D <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(0, sy, W, D); ctx.clip(); const u = ctx.createLinearGradient(0, sy, 0, sy + 470); u.addColorStop(0, '#6ea4aa'); u.addColorStop(0.35, '#3a7488'); u.addColorStop(1, '#1c4256'); ctx.fillStyle = u; ctx.fillRect(0, sy, W, D);
    GAMES.strip('dvDeep0', { par: 0.35, w: 1500, h: 400, y: 236, vy: 1.0, cy: 960, seed: 24 }, (c, w, h, R, p) => { const F = Brush.ridge(5, w, 260, 80, 4), a = Quill.air; Quill.air = 0.45; Brush.hill(c, w, h, F, { top: '#5c8c96', bot: '#2c5668', rim: '#a8c0b8', tex: 'sand', seed: 2 }); for (let i = 0; i < 15; i++) { const x = (i + R(0, 0.9)) * w / 15, k = R(70, 170), sd = R.int(1, 99); p(x, 40, X => DVpen.kelp(c, X, F(((X % w) + w) % w) + 10, k, sd)); } Quill.air = a; });
    GAMES.strip('dvDeep1', { par: 0.7, w: 2400, h: 640, y: 44, vy: 1.0, cy: 960, seed: 25 }, (c, w, h) => { const r = Quill.raw(c), m = r.getTransform().a, cv = document.createElement('canvas'); cv.width = 1200 * m; cv.height = 640 * m; const d = cv.getContext('2d'); d.scale(m, m); DVpen.under(d, 1200, 640, 'harbour', { open: true }); d.globalCompositeOperation = 'destination-in'; const f = d.createLinearGradient(0, 330, 0, 480); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); d.fillStyle = f; d.fillRect(0, 0, 1200, 640); for (const i of [0, 1]) { r.save(); if (i) { r.translate(2400, 0); r.scale(-1, 1); } r.drawImage(cv, 0, 0, 1200, 640); r.restore(); } });
    ctx.restore();
  },
  gorge(st, t) {
    GAMES.sky('dvGorge', [[0, '#1c2740'], [0.4, '#40506e'], [0.72, '#7c7688'], [1, '#c09a94']], { stars: 220, seed: 17 });
    // the giant moon stands still however far they fall; it swells when the whale throws them at it
    st.moonBig = st.moonBig || 0; const up = st.encore && st.whale && st.whale.up && st.h[0].vy < 500 && st.water - st.h[0].y > 900 ? 1 : 0; if (!Quill.scouting) st.moonBig += (up - st.moonBig) * 0.03; const r = 108 + st.moonBig * 74, mx = 480 - (Cam.cx - 600) * 0.05, my = 178 + st.moonBig * 60, cv = GAMES.pic('dvBigMoon', 720, 720, 1, c => { DVpen.moon(c, 360, 360, 120); const g = c.createRadialGradient(360, 360, 250, 360, 360, 358); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, 720, 720); c.globalCompositeOperation = 'source-over'; }); ctx.drawImage(cv, mx - 3 * r, my - 3 * r, r * 6, r * 6); st.moonAt = [mx, my, r];
    this.puffs(st, 12, DV.top - 700, st.water - 300, 0.2, 1500, 0.7, DV_CLOUD.g, 23);
    // the walls behind, and the falls between them
    for (const s of [0, 1]) for (const [p, X, w, a] of [[0.3, 236, 300, 'far'], [0.52, 70, 330, 'mid']]) {
      const z = Cam.z, sc = 1 + (z - 1) * p, h = 900, off = (((-(Cam.cy) * p + (s ? 330 : 0) + (a === 'mid' ? 200 : 0)) % h) + h) % h, H2 = h * sc, cx = X - w - (Cam.cx - 600) * p * (s ? -1 : 1) + (a === 'mid' ? 60 : 0), pic = GAMES.pic('dvWall' + a, 260, 900, 1.2, c => { const q = Quill.air; Quill.air = a === 'mid' ? 0.35 : 0.6; DVpen.cliff(c, 260, 900, (yy, hf, fn) => Brush.wrap(900, yy, hf, fn), a === 'mid' ? '#737a92' : '#9094a6', a === 'mid' ? 51 : 61, false); Quill.air = q; });
      if (a === 'mid') this.fall2(s ? W - cx - w * sc * 0.8 : cx + w * sc * 0.8, 34, t, s);
      ctx.save(); if (s) { ctx.translate(W, 0); ctx.scale(-1, 1); } for (let y = off * sc - H2; y < H; y += H2) ctx.drawImage(pic, cx, y, w * sc, H2 + 1); ctx.restore();
    }
    this.puffs(st, 8, DV.top + 500, st.water - 500, 0.6, 560, 0.42, DV_CLOUD.g, 33);
  },
  // a far waterfall down the whole screen at x: two painted sheets that slide
  fall2(x, w, t, sd) { const K = { deep: '#7c8ca0', mid: '#a8b4be', lite: '#d4d8d4', foam: '#f0eee2', line: '#5c687c' }; for (const [cv, v, h] of [[QWater.sheet(32, K), 170, 256], [QWater.veil(32, K), 300, 300]]) { if (cv.wait || cv.width < 4) continue; const o = ((t * v - Cam.cy * 0.5 + sd * 90) % h + h) % h, k = v > 200 ? 1 : 256 / 288; ctx.globalAlpha = v > 200 ? 0.8 : 0.72; for (let y = o - h; y < H; y += h) ctx.drawImage(cv, 0, 0, cv.width, cv.height * k, x - w / 2, y, w, h + 0.7); } ctx.globalAlpha = 1; },

  // ---------- the shaft and what stands at its sides
  // one picture repeated down a wall in the level's own space
  wall(key, x, w, h, y0, y1, flip, paint, res = 1.3) { const cv = GAMES.pic(key, w, h, res, c => paint(c, w, h, (y, half, fn) => Brush.wrap(h, y, half, fn))), a = Math.max(y0, Cam.y), b = Math.min(y1, Cam.y + H / Cam.z); if (cv.wait) return; for (let y = y0 + Math.floor((a - y0) / h) * h; y < b; y += h) { const cut = Math.min(h, y1 - y); if (cut <= 0) break; ctx.save(); if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); } else ctx.translate(x, y); ctx.drawImage(cv, 0, 0, cv.width, cv.height * cut / h, 0, 0, w, cut + 0.6); ctx.restore(); } },
  // the picture reaches past the painted sides when the two are far apart: the same wall once more, turned round
  wide(x) { return x < 600 ? Cam.x < x : Cam.x + W / Cam.z > x; },
  see(y, m = 160) { return y > Cam.y - m && y < Cam.y + H / Cam.z + m; },
  // a small painting of DVpen with its own spot (ox, oy) on (x, y); flip mirrors it
  put(name, x, y, w, h, ox, oy, args = [], o = {}) { const cv = GAMES.art('dv_' + name + args.join('_'), w, h, c => { c = Quill.raw(c); c.translate(ox, oy); DVpen[name](c, ...args); }, o.k || 1.6), s = o.s || 1; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * s * (o.sx || 1), s * (o.sy || 1)); if (o.skew) ctx.transform(1, o.skew, 0, 1, 0, 0); ctx.drawImage(cv, -ox, -oy, w, h); ctx.restore(); },
  draw() {
    const st = G.mst, t = reduceMotion ? 0 : st.T; if (st.D.ride) { this.drawRide(st, t); return; }
    const k = st.k, y1 = st.water + 24;
    if (k <= 1) for (const s of [0, 1]) {
      const x = s ? 1035 : 165, a = Math.max(0, Math.floor((Cam.y - DV.top) / 200) - 1), b = Math.min(Math.floor((st.D.drop - 60) / 200), Math.ceil((Cam.y + H / Cam.z - DV.top) / 200));
      this.wall('dvTower', x - 75, 150, 200, DV.top, y1, s, c => { c = Quill.raw(c); c.translate(75, 7); DVpen.tower(c); });
      for (let j = Math.max(1, a); j <= b; j++) { const y = DV.top + j * 200; if (j & 1) this.put('banner', x, y + 26, 156, 146, 78, 10, [(j >> 1) + s & 3]); else { this.put('lantern', x, y + 13, 30, 52, 15, 4, [0, 0, 1.2]); Lumen.lamp(x, y + 40, 170, '#ffd390', k ? 0.5 : 0.2); } }
      if (this.see(st.water, 120)) this.put('pier', x, st.water - 40, 210, 126, 105, 24, [], { flip: s });
    } else if (k === 2) for (const s of [0, 1]) this.house(st, s, y1, t);
    else for (const s of [0, 1]) { const rock = (c, w, h, p) => { DVpen.cliff(Quill.raw(c), w, h, p, '#6a7084', 9, true); }; this.wall('dvCliff', s ? DV.R + 26 : DV.L - 286, 260, 900, DV.top - 34, st.water + 70, s, rock, 1.5); if (this.wide(s ? DV.R + 284 : DV.L - 284)) this.wall('dvCliff', s ? DV.R + 284 : DV.L - 544, 260, 900, DV.top - 34, st.water + 70, 1 - s, rock, 1.5); if (this.see(DV.top - 100, 200)) this.put('cap', s ? DV.R + 292 : DV.L - 292, DV.top - 234, 280, 250, 8, 10, [], { flip: s }); }
    this.boards(st, t);
    if (k === 4) { const z = Cam.z, m = st.moonAt; if (m) Lumen.lamp(Cam.x + m[0] / z, Cam.y + m[1] / z, m[2] * 2.1 / z, '#fff0d0', 0.3); }
    if (st.water - Cam.y < H / Cam.z + 260) this.jury(st, t);
    for (const q of st.items) if (this.see(q.y, 300)) this.item(st, q, t, -1);
    if (st.whale) this.drawWhale(st, t);
    st.h.forEach(h => this.ribbon(st, h)); st.h.forEach(h => this.diver(st, h, t));
    if (st.h.some(h => h.flip) || st.ph === 'fall') this.rush(st, t);
  },
  // the ribbon of cloth each of them pulls
  ribbon(st, h) {
    const a = h.tail, n = a.length; if (n < 4) return; const c = Quill.raw(ctx), gold = st.streak > 2, col = gold ? '#d9a63f' : DV_COL[h.id][0], L = [], R = []; for (let i = 0; i < n; i++) { const p = a[Math.max(0, i - 1)], q = a[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, u = i / (n - 1), w = 1 + 5.4 * u * (1 - 0.3 * u) + Math.sin(i * 0.9 + st.T * 9) * 0.7 * u; L.push([a[i][0] - dy / l * w, a[i][1] + dx / l * w]); R.push([a[i][0] + dy / l * w, a[i][1] - dx / l * w]); }
    const go = () => { c.beginPath(); for (const q of L) c.lineTo(q[0], q[1]); for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); }; const g = c.createLinearGradient(a[0][0], a[0][1], a[n - 1][0], a[n - 1][1]); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(0.35, rgbaOf(col, 0.6)); g.addColorStop(1, rgbaOf(col, 0.92)); c.save(); c.lineJoin = 'round'; go(); c.fillStyle = g; c.fill(); const k = c.createLinearGradient(a[0][0], a[0][1], a[n - 1][0], a[n - 1][1]); k.addColorStop(0.1, 'rgba(38,26,24,0)'); k.addColorStop(1, 'rgba(38,26,24,0.8)'); c.strokeStyle = k; c.lineWidth = 1.1; for (const E of [L, R]) { c.beginPath(); for (const q of E) c.lineTo(q[0], q[1]); c.stroke(); } const m = c.createLinearGradient(a[0][0], a[0][1], a[n - 1][0], a[n - 1][1]); m.addColorStop(0.2, 'rgba(255,240,206,0)'); m.addColorStop(1, 'rgba(255,240,206,0.6)'); c.strokeStyle = m; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(a[i][0] * 0.6 + R[i][0] * 0.4, a[i][1] * 0.6 + R[i][1] * 0.4); c.stroke(); c.restore();
    if (gold) Lumen.lamp(h.x, h.y - 13, 120, '#ffd98a', 0.45); else if (h.wet || st.k) Lumen.lamp(h.x, h.y - 13, 130, h.wet ? '#fff0d8' : '#fff2dc', 0.32);
  },
  diver(st, h, t) {
    const o = st.h[1 - h.id], g = [clamp((o.x - h.x) / 120, -1, 1), clamp((o.y - h.y) / 120, -1, 1)], b = { gaze: g, vx: 0, vy: h.vy, face: h.face };
    if (h.wet) { if (st.ph === 'score') GAMES.hero(h.id, h.x, h.y + 8, Object.assign(b, { pose: 'swim', mood: 'happy', air: true, vy: 0, hands: [[-15, -34 + Math.sin(t * 9) * 3], [15, -34 - Math.sin(t * 9) * 3]] })); else GAMES.hero(h.id, h.x, h.y, Object.assign(b, { pose: 'swim', air: true, vx: 90, vy: 0, rot: h.rot, face: h.vx < 0 ? -1 : 1 })); return; }
    if (st.ph === 'board') { const wait = !st.beat; GAMES.hero(h.id, h.x, h.y + (h.dip || 0) * 8, Object.assign(b, { air: h.y < DV.top - 6, vy: 0, mood: h.ready ? 'happy' : null, sy: 1 - (h.dip || 0) * 0.16, sx: 1 + (h.dip || 0) * 0.1, hands: wait && !h.ready ? null : [[-13, -24 - Math.sin(t * 8) * 2], [13, -24 + Math.sin(t * 8) * 2]] })); return; }
    if (h.bonk > 0) { GAMES.hero(h.id, h.x, h.y, Object.assign(b, { air: true, rot: h.rot, stun: true, mood: 'scared' })); return; }
    if (st.whale && st.whale.hold && !st.whale.up) { GAMES.hero(h.id, h.x, h.y, Object.assign(b, { vy: 0, mood: st.whale.hold > 0.7 ? 'scared' : 'wow', shade: false, hands: st.whale.hold > 0.7 ? [[-14, -26 + Math.sin(t * 30)], [14, -26 - Math.sin(t * 30)]] : null })); return; }
    const f = h.flip, k = h.tuck, w = Math.sin(t * 13 + h.id) * 2.4; let hands = [[-16 - Math.abs(h.vx) * 0.004, -20 + w], [16, -20 - w]];
    if (f) hands = [[-8, -7], [8, -7]]; else if (k > 0.3) hands = [[-4, -38], [4, -38]]; else if (Math.abs(o.x - h.x) < 60 && Math.abs(o.y - h.y) < 30) { const d = o.x > h.x ? 1 : -1; hands[d > 0 ? 1 : 0] = [(o.x - h.x) / 2, -16]; }
    GAMES.hero(h.id, h.x, h.y, Object.assign(b, { air: true, rot: h.rot, hands, sx: f ? 1.06 : 1 - k * 0.06, sy: f ? 0.88 : 1 + k * 0.1, mood: st.streak > 2 ? 'happy' : k > 0.5 ? 'fierce' : st.moon > 0 ? 'wow' : null }));
  },
  // the air rushing past, in a few thin strokes
  rush(st, t) { const v = Math.max(st.h[0].vy, st.h[1].vy), a = clamp((v - 230) / 420, 0, 0.5); if (a <= 0 || reduceMotion) return; const c = Quill.raw(ctx), y0 = Cam.y, vh = H / Cam.z; c.fillStyle = '#f6ecd4'; for (let i = 0; i < 24; i++) { const h = hash(i, 71), x = Cam.x + (h % 1000) / 1000 * W / Cam.z, sp = vh + 300, y = y0 - 150 + ((((h >>> 8) % 900) - y0 * (1.4 + (h % 5) * 0.12)) % sp + sp) % sp, l = 46 + v * 0.13; c.globalAlpha = a * (0.3 + (h >>> 20) % 50 / 90); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1.5, y + l * 0.6, x, y + l); c.quadraticCurveTo(x - 1.1, y + l * 0.5, x, y); c.fill(); } c.globalAlpha = 1; },
  boards(st, t) {
    if (!this.see(DV.top, 620)) return; const k = st.k, b = st.h;
    if (k === 2) { ctx.drawImage(GAMES.pic('dvShip', 1100, 470, 1.3, c => { c = Quill.raw(c); c.translate(570, 190); DVpen.airship(c); }), 30, DV.top - 322 - 190, 1100, 470); for (const s of [0, 1]) this.put('outrigger', s ? 840 : 360, DV.top, 120, 110, 44, 86, [], { flip: s }); for (let i = 0; i < 9; i += 2) Lumen.lamp(400 + i * 50, DV.top - 115, 120, '#ffd390', 0.45); return; }
    if (k === 4) { for (const s of [0, 1]) this.put('ledge', s ? DV.R + 40 : DV.L - 40, DV.top, 300, 150, 44, 20, [200], { flip: s }); return; }
    for (const s of [0, 1]) { const h = b[s], dip = st.ph === 'board' ? h.dip || 0 : Math.sin(st.t * 30) * Math.exp(-st.t * 4) * 0.8; this.put('awning', s ? 1035 : 165, DV.top, 190, 210, 95, 196, [s], { flip: s }); this.put('board', s ? 960 : 240, DV.top, 180, 110, 22, 42, [k === 0], { flip: s, skew: k === 0 ? dip * 0.05 : 0 }); Lumen.lamp(s ? 1035 : 165, DV.top - 86, 150, '#ffd390', k ? 0.6 : 0.25); }
  },
  // the two houses on the way down to the harbour, with flags on iron arms
  house(st, s, y1, t) {
    const Y = st.water - (s ? 2500 : 3100), x = s ? 976 : -76, w = 300, face = (c, w, h) => { DVpen.facade(Quill.raw(c), w, h, s); }; if (Cam.y + H / Cam.z < Y - 160) return; this.wall('dvHouse' + s, x, w, 480, Y, y1, false, face); if (this.wide(s ? x + w : x)) this.wall('dvHouse' + s, s ? x + w : x - w, w, 480, Y, y1, true, face);
    if (this.see(Y, 200)) { if (this.wide(s ? x + w : x)) this.put('roof', s ? x + w * 2 + 15 : x + 15, Y + 1, 332, 152, 1, 149, [s], { flip: true }); this.put('roof', x - 15, Y + 1, 332, 152, 1, 149, [s]); Lumen.lamp(s ? 1070 : 130, Y - 40, 150, '#ffd390', 0.55); }
    for (let i = 0; i < 5; i++) { const y = Y + 250 + i * 560; if (this.see(y) && y < st.water - 200) this.put('arm', s ? x + 2 : x + w - 2, y, 76, 134, 8, 8, [i + s * 2 & 3], { flip: s }); } for (let i = 0; i < 9; i++) if (this.see(Y + 260 + i * 320)) Lumen.lamp(x + 150, Y + 260 + i * 320, 170, '#ffc880', 0.34);
  },

  // ---------- rings, tapes, creatures
  // what holds a ring at (x, y), r wide: a boom of the tower or house, a pole out of the cliff, or two gas balloons
  held(st, x, y, r, id, other, t) {
    const d = [dvSide(st, 0, y), dvSide(st, 1, y)]; let s = x < 600 ? 0 : 1; if (other !== undefined && (other - x) * (s ? 1 : -1) > 0 && (other < 600) === (x < 600)) s = 1 - s;   // (another ring is in the way: from the other side)
    if (d[s] === null && d[1 - s] !== null && Math.abs(d[1 - s] - x) < 430) s = 1 - s;
    if (d[s] === null) { for (const m of [-1, 1]) { const X = x + m * (r + 13) + Math.sin(t * 1.3 + m + y) * 2.4, Y = y - 34 + Math.sin(t * 1.7 + m * 2 + y) * 2; GAMES.cord(ctx, x + m * (r - 2), y, X, Y, 0, 1.4, '#c0a272'); this.put('gasBag', X, Y, 60, 78, 30, 72, [id, 24]); } return; }
    const l = Math.max(60, Math.round((Math.abs(d[s] - x) - r + (st.k === 4 ? 22 : 4)) / 20) * 20), X = s ? x + r + l - 5 : x - r - l + 5; this.put(st.k === 4 ? 'pole' : 'boom', X, y, l + 40, 120, 20, 62, [l], { flip: s });
  },
  item(st, q, t, half) {
    const T = st.T;
    if (q.k === 'pair') for (const i of [0, 1]) { const v = q.t[i], ok = v > 0, age = ok ? T - v : 0; if (half < 0) this.held(st, q.xs[i], q.y, q.r + 6, i, q.xs[1 - i], t); const s = ok ? 1 + Math.sin(Math.min(1, age * 2.4) * 3.14) * 0.16 : 1; GAMES.hoop(q.xs[i], q.y, (q.r + 6) * s, v === -9 ? '#8a8078' : PCOL[i], half, t + i, { a: 1 }); if (half < 0 && v === null) Lumen.lamp(q.xs[i], q.y, 120, PCOL[i], 0.35); }
    else if (q.k === 'heart') {
      const v = Math.max(q.t[0] || 0, q.t[1] || 0), age = q.done ? T - v : 9, lost = !q.done && q.t[0] !== null && q.t[1] !== null, r = q.r + 10, s = q.done ? 1 + Math.sin(Math.min(1, age * 2) * 3.14) * 0.12 : 1;
      if (half < 0) { const l = dvSide(st, 0, q.y), g = dvSide(st, 1, q.y); if (l !== null && g !== null) this.put('ropes', l, q.y - 70, g - l + 20, 120, 10, 0, [0, q.x - r - l, q.x + r - l, g - l]); else for (const m of [-1, 1]) { const X = q.x + m * (r + 22) + Math.sin(t * 1.1 + m) * 3, Y = q.y - 44 + Math.sin(t * 1.5 + m * 2) * 2; GAMES.cord(ctx, q.x + m * (r - 2), q.y, X, Y, 0, 1.8, '#c0a272'); this.put('gasBag', X, Y, 90, 112, 45, 104, [2, 36]); } if (!lost) Lumen.lamp(q.x, q.y, 190, '#ffd98a', q.done ? 0.3 : 0.55); }
      GAMES.hoop(q.x, q.y, r * s, lost ? '#8a8078' : '#ffcb3d', half, t, { a: 1 }); if (half > 0) this.put('heart', q.x, q.y + r * 0.3 + 2, 60, 56, 30, 30, [17], { s: (q.done ? s : 1 + Math.sin(t * 5) * 0.05), k: 2 });
    }
    else if (q.k === 'flip') {
      if (half > 0) return; const l = dvSide(st, 0, q.y), g = dvSide(st, 1, q.y), x0 = l === null ? DV.L - 6 : l + 18, x1 = g === null ? DV.R + 6 : g - 18, w = Math.round((x1 - x0) / 10) * 10, y = q.y - 38;
      for (const [m, X, side] of [[0, x0, l], [1, x1, g]]) if (side === null) { const bx = X + (m ? 26 : -26) + Math.sin(t * 1.1 + m) * 2, by = q.y - 58; GAMES.cord(ctx, X + (m ? 14 : -14), q.y - 14, bx, by, 0, 1.8, '#c0a272'); this.put('gasBag', bx, by, 90, 112, 45, 104, [2, 36]); }
      if (!q.done) { this.put('tape', x0, y, w + 44, 70, 22, 4, [w, 0], { k: 1.5 }); for (const u of [0.3, 0.5, 0.7]) Lumen.lamp(x0 + u * w, q.y, 140, '#f0e4bc', 0.3); return; }
      // torn in two: the halves swing down against their sides
      const a = T - Math.max(...q.ok), u = 1.32 - 1.32 * Math.exp(-a * 3.2) * Math.cos(a * 5); this.put('tape', x0, y, w + 44, 70, 22, 4 + 0, [w, 1], { k: 1.5, rot: u }); ctx.save(); ctx.translate(x0 + w, y); ctx.rotate(-u); ctx.translate(-w, 0); this.put('tape', 0, 0, w + 44, 70, 22, 4, [w, 2], { k: 1.5 }); ctx.restore();
    }
    else if (q.k === 'star') { if (half > 0 || q.by) return; const s = Math.cos(t * 3 + q.x * 0.02 + q.y * 0.01), sp = QThings.pic('star', 26, 28, 13, 14, c => QThings.star(c), 2.6), w = Math.max(0.25, Math.abs(s)) * 1.7; ctx.save(); ctx.translate(q.x, q.y + Math.sin(t * 3 + q.y) * 2); ctx.scale(w, 1.7); ctx.drawImage(sp, -13, -14, 26, 28); ctx.restore(); }
    else if (q.k === 'pearl') { if (half > 0 || q.by) return; const y = q.y + Math.sin(t * 2 + q.x) * 3; this.pearl(q.x, y, 9.5); if (hash(q.x | 0, 3) % 3 === 0) { const c = Quill.raw(ctx); c.strokeStyle = 'rgba(240,244,228,0.5)'; c.lineWidth = 1; c.beginPath(); c.arc(q.x + 13, y - 12 - (t * 20 + q.x) % 24, 2.6, 0, 6.3); c.stroke(); } }
    else if (half > 0) return;
    else if (q.k === 'gull' || q.k === 'bats') {
      const bat = q.k === 'bats', v = Math.cos(T * q.w + q.y) * q.w, one = (x, y, s, p) => { const f = Math.floor(t * (bat ? 22 : 12) + p) % 8; this.beat(bat ? 'bat' : 'gull', x, y, f / 8, { s, flip: !bat && v < 0, rot: bat ? clamp(v * 0.12, -0.3, 0.3) : 0 }); }; one(q.x, q.y, bat ? 1.05 : 1.2, q.x0); if (bat) { one(q.x - 38, q.y - 26 + Math.sin(t * 5) * 5, 0.62, 3); one(q.x + 40, q.y - 18 - Math.sin(t * 5) * 5, 0.56, 6); }
    }
    else if (q.k === 'balloon') { if (!q.by) this.put('balloons', q.x, q.y + Math.sin(t * 2 + q.x) * 4, 90, 130, 44, 48, [], { s: 1.15, rot: Math.sin(t * 1.4 + q.x) * 0.06 }); }
    else if (q.k === 'rocket') this.rocket(st, q, t);
    else if (q.k === 'ledge') { const x = q.s < 0 ? DV.L - 40 : DV.R + 40; this.put('ledge', x, q.y, q.w + 90, 150, 44, 20, [q.w], { flip: q.s > 0 }); if (hash(q.w, 3) & 1) { const lx = x - q.s * (q.w - 50); this.put('post', lx, q.y + 2, 50, 76, 25, 72); Lumen.lamp(lx + 9, q.y - 40, 170, '#ffd08a', 0.7); } }
  },
  rocket(st, q, t) {
    if (!q.st || q.over) return; const c = Quill.raw(ctx);
    if (!q.boom) {
      const u = Math.min(1, q.st / 0.9), e = 1 - Math.pow(1 - u, 2), Y = q.y + (1 - e) * 620; ctx.globalAlpha = 0.72 + 0.28 * Math.sin(t * 14); this.put('warn', q.x, q.y, 136, 136, 68, 68, [Math.floor(t * 6) % 3]); ctx.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const y = Y + 34 + i * 19 + (t * 60 % 19), a = 0.75 * (1 - i / 9) * Math.min(1, q.st * 3); ctx.globalAlpha = a; this.put('smoke', q.x + Math.sin(i * 1.7 + q.x) * (1 + i * 0.7), y, 50, 46, 25, 23, [i % 3], { s: 0.5 + i * 0.11 }); } ctx.globalAlpha = 1;
      c.fillStyle = '#ffdf96'; c.beginPath(); c.moveTo(q.x - 4, Y + 16); c.quadraticCurveTo(q.x + Math.sin(t * 40) * 3, Y + 46, q.x + 4, Y + 16); c.fill(); c.fillStyle = '#e8844a'; c.beginPath(); c.moveTo(q.x - 2, Y + 16); c.lineTo(q.x + Math.sin(t * 33) * 2, Y + 30); c.lineTo(q.x + 2, Y + 16); c.fill(); this.put('rocket', q.x, Y, 30, 76, 14, 32, [], { rot: Math.sin(t * 9) * 0.05 }); Lumen.lamp(q.x, Y + 20, 130, '#ffb46a', 0.7); if (!Quill.scouting && Math.random() < 0.5) FX.sparks(q.x, Y + 20, 1, '#ffd98a', 1.57, 0.4, 160); return;
    }
    const v = q.bt / 0.6, col = ['#e8b858', '#d9806c', '#a8c0c4'][Math.floor(q.x) % 3]; if (!q.pop) { this.put('warn', q.x, q.y, 136, 136, 68, 68, [0]); this.put('rocket', q.x, q.y, 30, 76, 14, 32, [], { rot: Math.sin(q.bt * 60) * 0.16 }); return; }
    const e = (v - 0.5) * 2; c.save(); c.lineCap = 'round'; for (const [w, k] of [[5, 0], [2.6, 1]]) for (let i = 0; i < 26; i++) { const a = i * 0.2417, r = (24 + (i % 3) * 16) + e * 46; c.strokeStyle = k ? rgbaOf(i % 3 ? col : '#fff4d8', 1 - e * 0.7) : `rgba(60,34,30,${0.55 * (1 - e)})`; c.lineWidth = w; c.beginPath(); c.moveTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); c.lineTo(q.x + Math.cos(a) * (r - 16), q.y + Math.sin(a) * (r - 16)); c.stroke(); } c.restore(); ctx.globalAlpha = 0.6 * (1 - e); for (let i = 0; i < 6; i++) this.put('smoke', q.x + Math.cos(i * 1.05) * (18 + e * 34), q.y + Math.sin(i * 1.05) * (16 + e * 30), 50, 46, 25, 23, [i % 3], { s: 1 + e }); ctx.globalAlpha = 1; Lumen.lamp(q.x, q.y, 260, col, 1.4 * (1 - e));
  },
  jury(st, t) { // the three judges on their own raft
    const y = st.water - 30 + Math.sin(t * 1.5) * 2, on = st.ph === 'score'; for (let i = 0; i < 3; i++) { const card = on && st.cards && st.t > 0.35 * (i + 1) ? { str: st.cards[i], col: ['#ff7f48', '#ffc53d', '#639cff'][i] } : null; GAMES.judge(ctx, i, 510 + i * 90, y - 26, 0.95, card, t); }
    ctx.drawImage(GAMES.pic('dvRaft', 420, 150, 1.6, c => { c = Quill.raw(c); c.translate(210, 90); DVpen.raft(c); }), 390, y - 90, 420, 150); for (const x of [428, 772]) Lumen.lamp(x, y - 56, 150, '#ffd98a', 0.45);
  },
  drawWhale(st, t) {
    const w = st.whale; if (!w || w.gone) return; const cv = GAMES.pic('dvWhale', 680, 800, 1.3, c => { c = Quill.raw(c); c.translate(340, 12); DVpen.whale(c); }); ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(Math.sin(t * 2) * 0.02); ctx.scale(w.hold && !w.up ? 1 + Math.min(1, w.hold) * 0.05 : 1, 1); ctx.drawImage(cv, -340, -12, 680, 800); ctx.restore();
    // it blows: a great column of water that opens out at the top
    if (w.up && w.ut < 1.6) { const a = Math.min(1, (1.6 - w.ut) * 1.4), hh = Math.min(1600, w.ut * 2400), K = QWater.FALL; ctx.save(); ctx.globalAlpha = a; ctx.translate(0, w.y * 2 + 8); ctx.scale(1, -1); const y = w.y; ctx.beginPath(); ctx.moveTo(w.x - 24, y); ctx.quadraticCurveTo(w.x - 38, y + hh * 0.6, w.x - 118, y + hh); ctx.lineTo(w.x + 118, y + hh); ctx.quadraticCurveTo(w.x + 38, y + hh * 0.6, w.x + 24, y); ctx.closePath(); ctx.clip(); const sp = QWater.sheet(80, K), v = 340, o = (t * 1500 % v + v) % v; for (let b = y - v + o; b < y + hh; b += v) ctx.drawImage(sp, 0, 0, sp.width, sp.height * 256 / 288, w.x - 120, b, 240, v + 1); ctx.restore(); ctx.globalAlpha = a; for (let i = 0; i < 16; i++) { const u = (i / 16 + t * 0.9) % 1, X = 24 + u * u * 96; QWater.foam(w.x + (i & 1 ? X : -X), w.y - u * hh, 9 + u * 22, i, K, a); } for (let i = 0; i < 7; i++) QWater.foam(w.x + (i - 3) * 38, w.y - hh + 10 + Math.abs(i - 3) * 14, 30, i, K, a); ctx.globalAlpha = 1; if (!Quill.scouting && Math.random() < 0.6) FX.splash(w.x, w.y, 0.8, '#e6ece2'); }
  },

  // ---------- the sea in front: what is under it, its skin, the shell
  // the skin of the water from X0 to X1 along f(x): the wave's body, a rim of foam, a pen line that comes and goes
  skin(f, X0, X1, col, t, deep = 22) {
    const c = Quill.raw(ctx), Q = []; for (let x = X0; x <= X1 + 10; x += 10) Q.push([x, f(x)]); const S = Q[0][1]; c.save(); c.lineJoin = c.lineCap = 'round'; const g = c.createLinearGradient(0, S - 4, 0, S + deep); g.addColorStop(0, rgbaOf(col[1], 1)); g.addColorStop(1, rgbaOf(col[1], 0)); c.beginPath(); for (const q of Q) c.lineTo(q[0], q[1]); c.lineTo(X1 + 10, S + deep); c.lineTo(X0, S + deep); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(28,38,44,0.75)'; c.lineWidth = 1.6; c.beginPath(); for (const q of Q) c.lineTo(q[0], q[1] - 1.6); c.stroke(); c.strokeStyle = col[0]; c.lineWidth = 3.4; c.beginPath(); for (const q of Q) c.lineTo(q[0], q[1] + 0.6); c.stroke();
    // strokes of foam and of ink that wander along under it
    for (const [n, w, cl, d, l, v] of [[9, 2.4, rgbaOf(col[0], 0.75), 6, 60, 14], [8, 1.2, 'rgba(24,36,44,0.6)', 9.5, 44, 9]]) { c.strokeStyle = cl; c.lineWidth = w; const sp = 1400 / n; for (let i = Math.floor((X0 - t * v) / sp) - 1; i * sp + t * v < X1 + 60; i++) { const h = hash(i + 4000, n), x0 = i * sp + t * v + h % 90, m = l * (0.5 + h % 60 / 60), y = d + (h >>> 7) % 7; c.beginPath(); for (let j = 0; j <= 5; j++) { const x = x0 + m * j / 5; c.lineTo(x, f(x) + y + Math.sin(j / 5 * 3.14) * 1.4); } c.stroke(); } } c.restore();
  },
  fishes(t, n, seed, at) { for (let i = 0; i < n; i++) { const h = hash(i, seed), [x, y, d, s] = at(i, h); this.put('fish', x, y, 44, 26, 22, 13, [i % 5], { flip: d < 0, s, skew: Math.sin(t * 11 + i) * 0.1, k: 2 }); } },
  sea(st, t, kind) {
    const S = st.water, X0 = Cam.x, X1 = Cam.x + W / Cam.z, b = Cam.y + H / Cam.z; if (S > b + 20) return; const c = Quill.raw(ctx), cv = GAMES.pic('dvUnder' + kind, 1200, 640, 1.4, q => DVpen.under(Quill.raw(q), 1200, 640, kind)); if (cv.wait) { c.fillStyle = DV_WATER[kind][1]; c.fillRect(X0, S, X1 - X0, b - S); } else { c.save(); c.globalAlpha = 0.95; c.drawImage(cv, -150, S, 1500, 700); for (const x of [-150, 1350]) if (this.wide(x)) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(cv, x < 600 ? 0 : -1500, S, 1500, 700); c.restore(); } c.globalAlpha = 1; c.restore(); }
    // light that wanders over everything down there
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(232,236,200,0.13)'; c.lineWidth = 2.6; for (let j = 0; j < 5; j++) { c.beginPath(); for (let x = X0; x <= X1 + 14; x += 14) c.lineTo(x, S + 34 + j * 66 + Math.sin(x * 0.021 + t * 1.3 + j * 1.7) * 11 + Math.sin(x * 0.047 - t * 1.9 + j) * 6); c.stroke(); } c.restore();
    Lumen.warp(X0, S + 10, X1 - X0, Math.max(0, b - S), 1.2, 'water');
    if (!Quill.scouting) st.wave = Math.max(0, (st.wave || 0) - 0.012); this.skin(x => S + Math.sin(x * 0.03 + t * 2.2) * 2.4 + Math.sin(x * 0.071 - t * 3) * 1.4 + Math.sin((x - 600) * 0.05 - t * 11) * 9 * (st.wave || 0) * Math.exp(-Math.abs(x - 600) / 260), X0, X1, DV_WATER[kind], t);
    this.fishes(t, 9, 91, (i, h) => { const d = h & 1 ? 1 : -1; return [600 + d * ((((h % 1500) + t * (40 + h % 50)) % 1500) - 750), S + 120 + (h >>> 8) % 340 + Math.sin(t * 2 + i) * 8, d, 0.8 + (h >>> 5) % 40 / 80]; });
    const q = st.clam; if (!q) return; const o = q.open, wait = !o && st.h.some(h => h.wet > 0.6), p = 0.5 + 0.5 * Math.sin(t * 5);
    // the shell. Light comes out of it when it waits for the two; a button of pearl on its lip glows for each who is there
    if (wait || o > 0) { const a = o > 0 ? 0.5 * o : 0.2 + p * 0.16; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const g0 = -1.57 + (i - 4) * 0.3 + Math.sin(t * 0.7 + i) * 0.05, l = 130 + (i % 3) * 34, w = 0.055 + (i % 2) * 0.03, g = c.createRadialGradient(q.x, q.y, 20, q.x, q.y, l); g.addColorStop(0, `rgba(255,236,190,${a})`); g.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(g0 - w) * l, q.y + Math.sin(g0 - w) * l); c.lineTo(q.x + Math.cos(g0 + w) * l, q.y + Math.sin(g0 + w) * l); c.fill(); } c.restore(); }
    this.put('shell', q.x, q.y + 6, 170, 60, 85, 50, [false], { sy: -1 }); if (o > 0) { Lumen.lamp(q.x, q.y - 10, 240, '#ffe2b0', 0.7 * o); this.pearl(q.x, q.y - 6 - o * 12, 20); } this.put('shell', q.x, q.y + 6 - o * 34, 170, 90, 85, 80, [true], { sy: 1 - o * 0.45 });
    st.h.forEach((h, i) => { const on = q.t[i] < 0.1 || o > 0, x = q.x - 30 + i * 60, y = q.y + 15; this.pearl(x, y, 6); if (on) { c.globalAlpha = 0.85; c.fillStyle = DV_COL[i][0]; c.beginPath(); c.arc(x, y, 5, 0, 6.3); c.fill(); c.globalAlpha = 1; Lumen.lamp(x, y, 70, PCOL[i], 0.9); } });
  },
  drawTop() {
    const st = G.mst, t = reduceMotion ? 0 : st.T; if (st.D.ride) { this.rideTop(st, t); this.curtain(st); return; }
    for (const q of st.items) if ((q.k === 'pair' || q.k === 'heart') && this.see(q.y, 120)) this.item(st, q, t, 1);
    this.sea(st, t, st.D.sea); const wet = st.h.filter(h => h.wet); if (wet.length || Quill.scouting) { for (const q of st.items) if (q.k === 'pearl' && !q.by) this.item(st, q, t, -1); for (const h of wet) { this.ribbon(st, h); this.diver(st, h, t); } }
    if (st.k === 1 || st.k === 2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const z = canvas.width / W; ctx.scale(z, z); this.puffs(st, st.k === 1 ? 5 : 10, DV.top + 300, st.water - 1300, 1.5, 460, 0.2, DV_CLOUD.w, 44); ctx.restore(); }
    this.curtain(st);
  },
  // from one dive to the next: a wave of water runs up over the picture, foam along its crest and its foot
  curtain(st) {
    if (!(st.wipe > 0)) return; const u = 1 - st.wipe, c = Quill.raw(ctx); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const z = canvas.width / W; c.scale(z, z); const top = u < 0.5 ? H + 60 - (H + 130) * Math.pow(u / 0.5, 0.8) : -70, bot = u < 0.5 ? H + 80 : H + 80 - (H + 190) * Math.pow((u - 0.5) / 0.5, 1.3), T = st.T * 9, f = x => top + Math.sin(x * 0.02 + T) * 16 + Math.sin(x * 0.05 - T * 0.7) * 8, b = x => bot + Math.sin(x * 0.018 - T) * 18 + Math.sin(x * 0.047 + T * 0.6) * 9, go = () => { c.beginPath(); for (let x = -12; x <= W + 12; x += 12) c.lineTo(x, f(x)); for (let x = W + 12; x >= -12; x -= 12) c.lineTo(x, b(x)); };
    go(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fb0ac'); g.addColorStop(0.5, '#4f8a92'); g.addColorStop(1, '#2a5a68'); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.lineCap = 'round'; for (let i = 0; i < 30; i++) { const h = hash(i, 29), x = h % W, y = (((h >>> 6) % 760) - ((st.T * (300 + h % 200)) % 760) + 760) % 760 - 100, l = 60 + (h >>> 4) % 120; c.strokeStyle = i % 3 ? 'rgba(240,238,216,0.34)' : 'rgba(24,46,56,0.4)'; c.lineWidth = i % 3 ? 4 : 1.8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(i) * 10, y + l / 2, x, y + l); c.stroke(); } c.lineWidth = 1.4; for (let i = 0; i < 26; i++) { const h = hash(i, 23), y = ((h >>> 6) % 700) - ((st.T * (160 + h % 200)) % 700); c.strokeStyle = 'rgba(244,242,224,0.7)'; c.beginPath(); c.arc(h % W, (y + 700) % 700 - 60, 3 + (h >>> 3) % 9, 0, 6.3); c.stroke(); } c.restore(); c.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(z, z); for (let i = 0; i < 26; i++) { const x = i * 40 - 20 + Math.sin(i * 3 + T * 0.4) * 10; if (top > -60) QWater.foam(x, f(x) + 4, 26 + i % 3 * 7, i, QWater.FALL); if (bot < H + 60) QWater.foam(x + 14, b(x) - 4, 22 + i % 4 * 5, i + 2, QWater.FALL); } ctx.restore();
  },

  // ---------- the dolphins' part
  drawRide(st, t) {
    const S = 900; for (const q of st.items) if (q.k === 'hoop' && q.x > Cam.x - 160 && q.x < Cam.x + W / Cam.z + 160) this.mast(st, q, t);
    for (const q of st.items) { if (q.x < Cam.x - 140 || q.x > Cam.x + W / Cam.z + 140) continue; this.rideItem(st, q, t, -1); }
    st.h.forEach(h => this.ribbon(st, h));
    for (const h of [...st.h].sort((a, b) => b.id - a.id)) { const a = (h.a || 0) + h.rot, ox = Math.sin(a) * 16, oy = -Math.cos(a) * 16, f = Math.floor((t * 9 + h.id * 3) % 8); this.put('dolphin', h.x, h.y - 2, 190, 104, 100, 54, [h.id, f / 8], { rot: a, k: 2 }); GAMES.hero(h.id, h.x - 8 + ox, h.y - 2 + oy, { pose: 'sit', rot: a * 0.7, air: true, vx: 160, vy: 0, face: 1, stun: h.bonk > 0, mood: h.bonk ? 'scared' : h.y < S ? 'happy' : null, hands: h.y < S && !h.bonk ? [[-10, -34], [12, -36]] : [[10, -12], [13, -11]] }); }
  },
  // each pair of rings has a float with a mast over the water and a rope down to the sea bed
  mast(st, q, t) {
    const S = 900, up = Math.min(q.ys[0], q.ys[1]), dn = Math.max(q.ys[0], q.ys[1]), r = q.r + 8, l = Math.max(24, Math.round((S - up - r) / 10) * 10), a = Math.sin(t * 1.2 + q.x) * 0.02; ctx.save(); ctx.translate(q.x, S); ctx.rotate(a); const cv = GAMES.pic('dvRope', 24, 440, 1.6, c => { DVpen.line(Quill.raw(c), 440); }), y0 = 8; ctx.drawImage(cv, -12, y0, 24, 440); ctx.restore(); this.put('mast', q.x, S + 1 + Math.sin(t * 1.4 + q.x) * 1.4, 92, l + 40, 46, l + 14, [l], { rot: a });
  },
  rideItem(st, q, t, half) {
    const T = st.T;
    if (q.k === 'hoop') { for (const i of q.both ? [0] : [0, 1]) { const v = q.both ? (q.done ? Math.max(...q.t) : null) : q.t[i], ok = v > 0, age = ok ? T - v : 9, lost = q.both ? !q.done && q.t[0] !== null && q.t[1] !== null : v === -9; GAMES.hoop(q.xs[i], q.ys[i], (q.r + 8) * (ok ? 1 + Math.sin(Math.min(1, age * 2.4) * 3.14) * 0.14 : 1), lost ? '#8a8078' : q.both ? '#ffcb3d' : PCOL[i], half, t, { tall: true, a: 1 }); if (half < 0 && !lost) Lumen.lamp(q.xs[i], q.ys[i], 170, q.both ? '#ffd98a' : PCOL[i], 0.45); } }
    else if (half > 0) return; else if (q.k === 'star') this.item(st, q, t, -1);
    else if (q.k === 'buoy') { this.put('buoy', q.x, q.y + Math.sin(t * 2 + q.x) * 4, 90, 130, 45, 96, [], { rot: Math.sin(t * 1.6 + q.x) * 0.12 }); Lumen.lamp(q.x, q.y - 70, 170, '#ffd98a', Math.sin(t * 4 + q.x) > 0 ? 0.8 : 0.3); }
    else if (q.k === 'jelly') { this.put('jelly', q.x, q.y, 80, 110, 40, 40, [Math.floor((t * 4 + q.x0) % 8) / 8], { k: 2 }); Lumen.lamp(q.x, q.y, 140, '#e8b0c0', 0.6); }
  },
  rideTop(st, t) {
    const S = 900, X0 = Cam.x, X1 = Cam.x + W / Cam.z, b = Cam.y + H / Cam.z, c = Quill.raw(ctx); for (const q of st.items) if (q.k === 'hoop' && q.x > X0 - 140 && q.x < X1 + 140) this.rideItem(st, q, t, 1);
    if (b > S) { const g = c.createLinearGradient(0, S, 0, S + 420); g.addColorStop(0, 'rgba(150,196,192,0.2)'); g.addColorStop(1, 'rgba(18,48,66,0.32)'); c.fillStyle = g; c.fillRect(X0, S, X1 - X0, b - S); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(236,232,196,0.05)'; for (let i = 0; i < 7; i++) { const w = 60 + i * 9, x = X0 + ((i * 170 - Cam.x * 0.4) % 1190 + 1190) % 1190 - 100; c.beginPath(); c.moveTo(x, S); c.lineTo(x + w, S); c.lineTo(x + w - 110, b); c.lineTo(x - 190, b); c.fill(); } c.restore(); }
    this.skin(x => S + Math.sin(x * 0.018 + t * 2) * 4 + Math.sin(x * 0.043 - t * 2.8) * 2.4, X0, X1, ['#e2e6d2', '#4a7a88'], t, 26); Lumen.warp(X0, S + 8, X1 - X0, Math.max(0, b - S), 1.1, 'water');
    this.fishes(t, 26, 63, (i, h) => { const n = i % 3, vx = 34 + n * 16; return [X0 + ((((h % 1700) + n * 400 - t * vx - Cam.x * (0.9 + n * 0.05)) % 1700) + 1700) % 1700 - 200, S + 90 + n * 96 + (h >>> 9) % 60 + Math.sin(t * 2 + i) * 6, -1, 0.7 + (h >>> 4) % 40 / 80]; });
    // foam where a dolphin runs along the top
    if (Quill.scouting) return; for (const h of st.h) if (Math.abs(h.y - S) < 26 && !h.bonk && Math.random() < 0.5) FX.splash(h.x + 50, S, 0.25, '#eef0e0'); if (Math.random() < 0.3) for (const h of st.h) if (h.y > S + 20) FX.bubbles(h.x - 60, h.y - 8, 1);
  },
  hud() {
    const st = G.mst; if (G.mode !== 'play') return; HUD.count(0, (c, x, y) => GAMES.star5(c, x, y, 11, '#ffcb3d'), Math.round(st.pts)); if (st.streak > 1) HUD.count(1, (c, x, y) => { c.save(); c.translate(x, y); DVpen.heart(c, 10); c.restore(); }, st.streak);
    const D = st.D;
    st.h.forEach((h, i) => {
      if (D.ride) { if (st.t > 0.6 && st.t < 6.5) HUD.prompt(i, h.y > 900 ? ['jump', 'down'] : ['down'], h.y > 900 ? 'Swim' : 'Dive'); return; }
      if (st.ph === 'board') { if (!st.beat) { if (!h.ready) HUD.prompt(i, 'jump', 'Ready'); } else { const b = 0.74, n = Math.round(st.bt / b), on = Math.abs(st.bt - n * b) < 0.2 && n >= (D.spring ? 1 : 3) && n <= 3; if (on) HUD.prompt(i, 'jump', n === 3 ? 'Jump!' : 'Bounce!'); } return; }
      if (st.ph !== 'fall') return;
      if (h.wet) { const c = st.clam; if (h.wet > 0.5 && !h.out && c) { if (!c.open && h.wet < 4.5) HUD.prompt(i, 'down', 'Shell'); else HUD.prompt(i, 'jump', 'Up'); } return; }
      if (st.water - h.y < 420 && h.vy > 0 && h.tuck < 0.5 && !(st.whale && !st.whale.up)) HUD.prompt(i, 'down', 'Head first!'); else for (const q of st.items) if (q.k === 'flip' && q.ok[i] === null && q.y - h.y < 150 && q.y - h.y > -60) { HUD.prompt(i, 'jump', 'Flip!'); break; }
    });
    // how far down they are: a knot for each on a rope at the left
    if (!D.ride && st.ph === 'fall') { const y0 = 160, l = 270, x = 28, S = st.water, c = Quill.raw(ctx), cv = this.gauge(); c.drawImage(cv, x - 20, y0 - 22, 40, 330); st.h.forEach((h, i) => { const u = clamp((h.y - DV.top) / (S - DV.top), 0, 1); DVpen.knot(c, x + (i ? 5 : -5), y0 + l * u, DV_COL[i][0]); }); }
  },
});
