/* Pip & Bo - Games kit (Dec 2026): what the levels of Worlds 9, 11 and 12 share when they run their own step.

   Such a level sets  big: true, cam: { leash: false }  and an empty map (GAMES.field), keeps its heroes in its own
   numbers, and draws them itself. The kit gives it:
     GAMES.field(cols, rows)              an empty map with both spawns, for the def
     GAMES.hide(st)                       in setup: the platformer bodies are not drawn or moved (p.hide)
     GAMES.look(x, y, z, k)               steer the shared camera (js/camera.js) to that middle and zoom; k: how quickly
                                          (per second, Infinity = at once). Cam.kick, Cam.punch, FX.hit and HUD.point work
     GAMES.hero(id, x, y, o)              draw Pip or Bo with the feet at (x, y): o { s: size, rot, face, pose, mood, hands,
                                          gaze, vx, vy, air, stun, shade: false }. The body turns about its middle
     GAMES.at(id, x, y)                   where that hero is this step, for prompts, bubbles, confetti and the camera
     GAMES.front()                        in drawTop(): from here on 0, 0 is the corner of the screen (snow, leaves, heads)
     GAMES.strip(key, o, paint)           in backdrop(): a painted strip that repeats sideways and slides with the camera:
                                          o { par, w, h, y, z, vy, x }: how fast it slides (0..1), its size in px, where its
                                          top sits on the screen when the camera is at o.cy; vy: how fast it slides up and down;
                                          below: a colour that fills the screen under it
     GAMES.vstrip(key, o, paint)          the same for a wall that repeats downwards (long falls): { par, x, w, h }
     GAMES.band(key, y, w, h, x0, x1, paint)   the ground of a long level: one painting repeated between x0 and x1 (in draw())
     GAMES.clouds(pal, n, y0, y1, par, w, a, t, o)   drifting clouds      GAMES.far(x, y, par)   a level spot on a slower layer
     GAMES.pic(key, w, h, res, paint)     any big painting, kept (js/painters.js paints it in a hand-drawn level: see at pic)
     GAMES.art(key, w, h, paint) and GAMES.put(sprite, x, y, w, h)   the same for small things that are drawn often
     GAMES.sky(key, stops, o)             a still sky (Brush.sky)
     GAMES.fan(c, x, y, s, R, up, dim)    one spectator; GAMES.stand(...) a whole grandstand; GAMES.crowd(...) a live one
     GAMES.fireworks(t, n, box, cols)     rockets and bursts (backdrop), lit through Lumen.lamp
     GAMES.beam(x, y, ang, len, w, col, a)   a searchlight       GAMES.flood(c, x, y, h) a floodlight mast
     GAMES.city(c, w, base, R, p, o)      a skyline (p = the strip's wrap)     GAMES.hoop(x, y, r, col, half, t, o)  a ring to go through
     GAMES.star5 / GAMES.bunting / GAMES.judge(c, kind, x, y, s, card, t)   small painters
   Only drawing and small helpers: rules live in the levels. The hand-drawn versions (drawn: true) are in games-drawn.js. */
'use strict';

const GAMES = {
  _pics: new Map(), _h: [null, null],
  field(cols, rows, a = [4, 4], b = [6, 4]) { return Array.from({ length: rows }, (_, y) => { const r = new Array(cols).fill('.'); if (y === a[1]) r[a[0]] = '1'; if (y === b[1]) r[b[0]] = '2'; return r.join(''); }); },
  hide() { for (const p of G.players) p.hide = true; },
  look(x, y, z, k = 5) {
    const a = k === Infinity ? 1 : 1 - Math.exp(-k * DT), q = this._cam && this._cam.L === G.level ? this._cam : (this._cam = { L: G.level, x, y, z });
    q.x += (x - q.x) * a; q.y += (y - q.y) * a; q.z += (z - q.z) * a;
    Cam.cx = q.x; Cam.cy = q.y; Cam._z = q.z; Cam.place();
  },
  // drawTop() draws in the level's own coordinates: from here on it draws on the screen (0, 0 to W, H)
  front() { ctx.translate(Cam.x, Cam.y); ctx.scale(1 / Cam.z, 1 / Cam.z); },
  at(id, x, y) { const p = G.players[id]; p.x = x - PW / 2; p.y = y - PH; },
  hero(id, x, y, o = {}) {
    const p = G.players[id], q = this._h[id] = this._h[id] || {};
    Object.assign(q, { id, w: PW, h: PH, x: -PW / 2, y: -PH, vx: o.vx || 0, vy: o.vy || 0, face: o.face === undefined ? 1 : o.face, grounded: !o.air, tileGround: false, alive: true, hide: false,
      sx: o.sx || 1, sy: o.sy || 1, stun: o.stun ? 1 : 0, blink: p.blink, stompSafe: 0, pose: o.pose || '', mood: o.mood || null, hands: o.hands || null, gaze: o.gaze || null, noShade: o.shade === false || !!o.air });
    ctx.save(); ctx.translate(x, y); if (o.s) ctx.scale(o.s, o.s); if (o.rot) { ctx.translate(0, -PH / 2); ctx.rotate(o.rot); ctx.translate(0, PH / 2); } drawPlayer(q); ctx.restore();
  },

  // ----- big paintings
  // In a hand-drawn level (js/quill.js) they are painted by the painters in the background (js/painters.js). Until one is ready
  // pic() gives an empty picture of one pixel that has W and H like any other, and  wait: true . paint gets the pen's stand-in
  // context then, as with artSprite: old painters come out inked, those listed in Quill.pens() get the bare one.
  // A level paints what later parts of it need ahead of time in a hook  pictures() : call GAMES.pic, sky, strip ... for all of it.
  // The store lets the oldest go when it holds more than MOST pixels, never one that was on the screen a moment ago
  MOST: 1.6e8, _px: 0, _seen: 0, _frame: 0, _blanks: new Map(),
  // first: what the whole view stands on, painted before anything smaller
  pic(key, w, h, res, paint, first) {
    const drawn = Quill.on(), P = typeof Pictures === 'undefined' ? null : Pictures, sc = Math.max(1, Math.min(P ? P.finest : 2.5, canvas.width / W)) * res, k = (drawn ? 'Q|' : '') + key + '|' + canvas.width; let cv = this._pics.get(k);
    if (this._seen !== Quill._until) { this._seen = Quill._until; this._frame++; }
    if (cv) { this._pics.delete(k); this._pics.set(k, cv); cv.used = this._frame; return cv; }
    const make = () => { const o = document.createElement('canvas'); o.width = Math.ceil(w * sc); o.height = Math.ceil(h * sc); o.W = w; o.H = h; const c = o.getContext('2d'); c.scale(sc, sc); if (drawn) Quill.whole(() => paint(Quill.wrap(c), w, h)); else paint(c, w, h); return o; };
    if (drawn && !Quill._whole) { cv = Painters.ask('G|' + k, make, null, Quill.scouting, first ? Painters.SMALL + 1 : w * h * sc * sc); if (cv === true || !cv && Quill.later()) return this.blank(w, h); }
    if (!cv) cv = make();
    if (P) P.still(cv); this.keep(k, cv); return cv;
  },
  blank(w, h) { const k = w + 'x' + h; let b = this._blanks.get(k); if (!b) { b = document.createElement('canvas'); b.width = b.height = 1; this._blanks.set(k, Object.assign(b, { W: w, H: h, soft: true, wait: true })); } return b; },
  keep(k, cv) {
    const P = typeof Pictures === 'undefined' ? null : Pictures, room = () => (P ? P.more(this._px, this.MOST) : this._px < this.MOST); this._px = cv.width * cv.height; for (const q of this._pics.values()) this._px += q.width * q.height; cv.used = this._frame; this._pics.set(k, cv);
    for (const [k2, q] of this._pics) { if (room() || k2 === k || this._frame - q.used < 6) break; this._pics.delete(k2); this._px -= q.width * q.height; }
  },
  // a small painting for something in the level (a gull, a buoy), kept with the game's other sprites; put() copies it into that box
  art(key, w, h, paint, k = 1.5) { const sp = artSprite(key, w, h, 0, 0, paint, k); sp.W = w; sp.H = h; return sp; },
  put(sp, x, y, w, h) { ctx.drawImage(sp, x, y, w || sp.W, h || sp.H); },
  sky(key, stops, o) { const cv = this.pic('sky' + key, W, H, 1, c => Brush.sky(c, W, H, stops, o || {})); ctx.drawImage(cv, 0, 0, W, H); },
  spot(par, vy, cy) { const z = Cam.on ? Cam.z : 1, s = 1 + (z - 1) * Math.min(1, par) * 0.7; return { s, x: -(Cam.x + W / z / 2) * par * (par >= 1 ? z / s : 1), y: vy ? ((cy || 0) - (Cam.y + H / z / 2)) * vy : 0 }; },
  strip(key, o, paint) {
    const w = o.w || 1440, h = o.h || H, blur = o.blur || 0, res = (o.res || 1) * (blur > 1.5 && !Quill.on() ? 0.5 : 1);   // (drawn by hand: nothing is blurred, what is far away has paler ink)
    const cv = this.pic(key, w, h, res, c => { const R = Brush.rng(o.seed || 7); paint(c, w, h, R, (x, half, fn) => Brush.wrap(w, x, half, fn)); });
    if (blur && !cv.soft && !Quill.on()) { const b = Brush.blur(cv, blur * cv.width / w); b.soft = true; b.W = w; b.H = h; this.keep(key + '|' + canvas.width, b); return this.strip(key, o, paint); }
    const q = this.spot(o.par, o.vy, o.cy), W2 = w * q.s, y = H / 2 + ((o.y || 0) + q.y - H / 2) * q.s; let x = W / 2 + (q.x + (o.x || 0)) * q.s; x = ((x % W2) + W2) % W2 - W2;
    if (y > H || (y + h * q.s < 0 && !o.below)) return null;
    if (!cv.wait) for (; x < W; x += W2) if (x + W2 > 0) ctx.drawImage(cv, x, y, W2 + 0.7, h * q.s);
    if (o.below && y + h * q.s < H) { ctx.fillStyle = o.below; ctx.fillRect(0, y + h * q.s - 1, W, H - y - h * q.s + 1); }
    return { y, s: q.s, at: (u, v) => { let X = W / 2 + (q.x + (o.x || 0) + u) * q.s; X = ((X % W2) + W2) % W2; if (X > W + 200) X -= W2; return [X, y + v * q.s]; } };
  },
  // where a place in the level sits on the screen when it slides par times as fast: [x, y, zoom]
  far(x, y, par) { const z = Cam.z; return [W / 2 + (x - Cam.x - W / z / 2) * z * par, H / 2 + (y - Cam.y - H / z / 2) * z * par, z]; },
  // one cloud w px wide with its foot near (x, y), one of three shapes
  puff(pal, k, x, y, w) { ctx.drawImage(this.pic('cloud' + pal.id + k, 420, 330, 0.8, c => Brush.cloud(c, 210, 235, 300, pal, 11 + k * 5)), x - w * 0.7, y - w * 0.7, w * 1.4, w * 1.1); },
  // clouds that drift round and round: n of them between screen heights y0 and y1 (with the camera at o.cy), pal { id, lite, mid, dark }
  clouds(pal, n, y0, y1, par, w0, a, t, o = {}) {
    const vy = o.vy === undefined ? par : o.vy, dy = ((o.cy || 0) - Cam.cy) * vy;
    for (let i = 0; i < n; i++) { const h = hash(i, o.seed || 3), w = w0 * (0.6 + ((h >>> 17) % 100) / 125), k = (h >>> 3) % 3, sp = W + w * 1.4, x = ((((h % 1000) / 1000 * sp + i * sp / n * 0.4 - Cam.cx * par - t * (o.v || 5) * (0.6 + (h >>> 9) % 10 / 12)) % sp) + sp) % sp - w * 0.7, y = y0 + ((h >>> 7) % 100) / 100 * (y1 - y0) + dy; if (y < -w * 0.4 || y > H + w * 0.4) continue; ctx.globalAlpha = a; this.puff(pal, k, x, y, w); ctx.globalAlpha = 1; }
  },
  // the ground (or any long band) of a level, painted once and repeated every w px between the level's x0 and x1. Draw it in draw()
  band(key, y, w, h, x0, x1, paint, res = 1.2) { const a = Math.max(x0, Cam.x), b = Math.min(x1, Cam.x + W / Cam.z), cv = this.pic(key, w, h, res, c => { const R = Brush.rng(9); paint(c, w, h, R, (x, half, fn) => Brush.wrap(w, x, half, fn)); }); if (cv.wait) return; for (let x = x0 + Math.floor((a - x0) / w) * w; x < b; x += w) { const cut = Math.min(w, x1 - x); if (cut > 0) ctx.drawImage(cv, 0, 0, cv.width * cut / w, cv.height, x, y, cut + 0.7, h); } },
  vstrip(key, o, paint) {
    const w = o.w, h = o.h || 900, cv = this.pic(key, w, h, o.res || 1, c => { const R = Brush.rng(o.seed || 7); paint(c, w, h, R, (y, half, fn) => Brush.wrap(h, y, half, fn)); }); if (cv.wait) return;
    const z = Cam.on ? Cam.z : 1, s = 1 + (z - 1) * Math.min(1, o.par) * 0.9, H2 = h * s, cam = (Cam.y + H / z / 2) * o.par * (o.par >= 1 ? z / s : 1); let y = H / 2 - cam * s; y = ((y % H2) + H2) % H2 - H2;
    const x = W / 2 + (o.x - (Cam.x + W / z / 2) * (o.px === undefined ? o.par : o.px)) * s; if (x > W || x + w * s < 0) return;
    ctx.save(); if (o.from !== undefined) { const Y0 = (o.from - Cam.y) * z; if (Y0 > H) { ctx.restore(); return; } ctx.beginPath(); ctx.rect(0, Math.max(0, Y0), W, H); ctx.clip(); }
    for (; y < H; y += H2) if (y + H2 > 0) ctx.drawImage(cv, x, y, w * s, H2 + 0.7); ctx.restore();
  },

  // ----- the crowd
  // one spectator, about 20 px high at s = 1; the same R gives the same person with the arms down or up
  fan(c, x, y, s, R, up, dim = 0) {
    const kind = R.int(0, 9), sh = R.pick(['#e2574c', '#4f86d8', '#f0b53d', '#5fb56b', '#b86fd0', '#f28b4a', '#40b3b0', '#f4f1ea', '#e87fa8']), k = q => (dim ? Brush.mix(q, '#141a3c', dim) : q), fl = R(), dy = R(-1.4, 1.4), hat = R(), arm = R() < 0.72;
    const fur = kind < 6 ? R.pick(['#f3c9a0', '#d79a6c', '#8f5c3d', '#f6d9b8', '#b97b4f']) : ['#a9714a', '#f0a24e', '#7fc46a', '#f4f2ee'][kind - 6];
    c.save(); c.translate(x, y + (up ? -2.4 : 0) + dy); c.scale(s, s); c.lineCap = 'round';
    c.strokeStyle = k(Brush.dark(sh, 0.15)); c.lineWidth = 3; c.beginPath();
    if (up && arm) { c.moveTo(-5, -5); c.lineTo(-8, -15); c.moveTo(5, -5); c.lineTo(8, -15); } else { c.moveTo(-5.4, -5); c.lineTo(-6.6, 1); c.moveTo(5.4, -5); c.lineTo(6.6, 1); } c.stroke();
    if (up && arm) { c.fillStyle = k(fur); circleOn(c, -8.2, -16, 1.8); c.fill(); circleOn(c, 8.2, -16, 1.8); c.fill(); if (fl < 0.16) { c.fillStyle = k(fl < 0.08 ? C.pip : C.bo); c.beginPath(); c.moveTo(8, -26); c.lineTo(18, -23); c.lineTo(8, -19); c.closePath(); c.fill(); c.strokeStyle = k('#7a5a40'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(8, -26); c.lineTo(8, -14); c.stroke(); } }
    c.fillStyle = k(sh); c.beginPath(); c.moveTo(-6.4, 3); c.quadraticCurveTo(-7, -7.4, 0, -7.6); c.quadraticCurveTo(7, -7.4, 6.4, 3); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(1, -7, 3, 9);
    const hy = -11.6;
    if (kind === 6) { c.fillStyle = k(Brush.dark(fur, 0.12)); circleOn(c, -4.4, hy - 4, 2.2); c.fill(); circleOn(c, 4.4, hy - 4, 2.2); c.fill(); }
    if (kind === 7) { c.fillStyle = k(fur); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 1.4, hy - 4); c.lineTo(d * 5.2, hy - 8); c.lineTo(d * 5.2, hy - 1.6); c.closePath(); c.fill(); } }
    if (kind === 9) { c.fillStyle = k(fur); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 2.4, hy - 7.6, 1.6, 4.4, d * 0.16, 0, 6.3); c.fill(); } }
    c.fillStyle = k(fur); circleOn(c, 0, hy, 5.2); c.fill(); if (kind === 8) { circleOn(c, -3, hy - 4.4, 2.3); c.fill(); circleOn(c, 3, hy - 4.4, 2.3); c.fill(); }
    if (kind < 6) { c.fillStyle = k(R.pick(['#3a2a24', '#6b4426', '#d9a441', '#1f1c26', '#b0502f', '#8f8b96'])); c.beginPath(); c.arc(0, hy - 0.8, 5.5, 3.0, 6.42); c.quadraticCurveTo(0, hy - 4, -5.4, hy - 0.2); c.fill(); }
    if (hat < 0.18) { c.fillStyle = k(sh); c.beginPath(); c.arc(0, hy - 1.6, 5.6, 3.14, 6.28); c.closePath(); c.fill(); c.fillRect(0, hy - 2.6, 8, 1.8); }
    c.fillStyle = k('#2a2030'); circleOn(c, -1.8, hy + 0.6, 0.8); c.fill(); circleOn(c, 1.8, hy + 0.6, 0.8); c.fill(); if (up) { c.beginPath(); c.ellipse(0, hy + 2.8, 1.5, 1.2, 0, 0, 6.3); c.fill(); } else { c.strokeStyle = k('#2a2030'); c.lineWidth = 0.7; c.beginPath(); c.arc(0, hy + 1.6, 1.6, 0.3, 2.8); c.stroke(); }
    c.restore();
  },
  // a grandstand: rows of steps with people on them. o: { rows, rh: row height, s: size, dim, step, rail, seed, up, gap: how full (0..1), aisle: px between stairs }
  stand(c, x, y, w, o = {}) {
    const rh = o.rh || 26, n = o.rows || 5, s = o.s || 1, dim = o.dim || 0, a = o.step || '#5a6690', ais = o.aisle || 330, k = q => (dim ? Brush.mix(q, '#141a3c', dim * 0.8) : q);
    for (let r = 0; r < n; r++) {
      const yy = y + r * rh, R = Brush.rng((o.seed || 3) * 31 + r * 7 + 1);
      if (!o.fansOnly) { c.fillStyle = k(Brush.mix(a, '#1a1f45', 0.45 - r / n * 0.25)); c.fillRect(x, yy, w, rh + 1); c.fillStyle = k(Brush.lite(a, 0.18 + r / n * 0.1)); c.fillRect(x, yy + rh - 5, w, 2); c.fillStyle = 'rgba(8,10,30,0.3)'; c.fillRect(x, yy + rh - 3, w, 3); }
      const N = Math.floor(w / (15 * s)); for (let i = 0; i < N; i++) { const fx = x + (i + 0.5) * w / N + ((r & 1) ? 5 : 0), e = R() < (o.gap || 0.94), q = Brush.rng((o.seed || 3) * 977 + r * 131 + i * 17), da = ((fx % ais) + ais) % ais; if (!e || da < 24 || fx > x + w - 6) continue; this.fan(c, fx, yy + rh - 5, s, q, o.up, dim + (1 - r / n) * 0.12); }
      if (!o.fansOnly) for (let ax = Math.ceil(x / ais) * ais; ax < x + w; ax += ais) { c.fillStyle = k(Brush.lite(a, 0.34)); c.fillRect(ax, yy + 2, 22, rh / 2 - 3); c.fillStyle = k(Brush.lite(a, 0.2)); c.fillRect(ax, yy + rh / 2, 22, rh / 2 - 3); c.fillStyle = k('#ffd76a'); c.fillRect(ax - 1.5, yy - 3, 2, rh - 4); }
    }
  },
  // the same stand alive: two paintings (sitting, arms up) and a wave that runs along it. Draw at screen or level coords.
  // cheer 0..1: how many are on their feet; x, y, w, h = the stand's box; paint(c, up) paints it at 0, 0
  crowd(key, x, y, w, h, t, cheer, paint, res = 1) {
    const A = this.pic(key + 'a', w, h, res, c => paint(c, false)), B = this.pic(key + 'b', w, h, res, c => paint(c, true)), sx = B.width / w;
    if (!A.wait) ctx.drawImage(A, x, y, w, h); if (reduceMotion || B.wait) return;
    const cw = 32, n = Math.ceil(w / cw);
    for (let i = 0; i < n; i++) { const wave = Math.sin(t * 2.1 - i * 0.22) > 0.86, hop = cheer > 0 && Math.sin(t * 9 + i * 2.4 + (i * i) % 7) > 1 - cheer * 1.7; if (!wave && !hop) continue; const ww = Math.min(cw, w - i * cw); ctx.drawImage(B, i * cw * sx, 0, ww * sx, B.height, x + i * cw, y, ww, h); }
    if (cheer > 0.2) for (let i = 0; i < 6; i++) { const h2 = hash(i + Math.floor(t * 9), 77); if (h2 % 100 < cheer * 60) { const fx = x + h2 % Math.floor(w), fy = y + 10 + (h2 >>> 9) % Math.floor(h - 20); ctx.drawImage(softPuff('#ffffff'), fx - 11, fy - 11, 22, 22); } }
  },

  // ----- a city: many kinds of building along `base`, about a quarter of the windows lit. o: { col, lit: [cols], n, min, max, k: lit part, haze }
  city(c, w, base, R, p, o = {}) {
    const n = o.n || Math.round(w / 70), lit = o.lit || ['#ffd98a', '#ffe9b8', '#ffb86a', '#bfe4ff'], h0 = o.min || 60, h1 = o.max || 200, K = o.k === undefined ? 0.24 : o.k;
    for (let i = 0; i < n; i++) {
      const bw = R(34, 84), bh = R(h0, h1) * (R() < 0.2 ? 1.3 : 1), x = (i + R(0.1, 0.9)) * w / n, kind = R.int(0, 6), col = Brush.mix(o.col, R.pick(['#5a4a7a', '#2f4a72', '#7a5262', '#3c5a66', '#6a6480']), R(0.05, 0.3)), s = R.int(1, 99999);
      p(x, bw, X => {
        const Q = Brush.rng(s), y = base - bh, l = X - bw / 2, g = c.createLinearGradient(l, 0, l + bw, 0); g.addColorStop(0, Brush.dark(col, 0.18)); g.addColorStop(0.6, col); g.addColorStop(1, Brush.lite(col, 0.14)); c.fillStyle = g;
        if (kind === 0) { c.fillRect(l, y, bw, bh); c.fillRect(l + bw * 0.2, y - 16, bw * 0.6, 16); c.fillRect(l + bw * 0.38, y - 30, bw * 0.24, 15); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(X, y - 30); c.lineTo(X, y - 56); c.stroke(); }
        else if (kind === 1) { c.beginPath(); c.moveTo(l, base); c.lineTo(l, y + 14); c.lineTo(l + bw, y - 10); c.lineTo(l + bw, base); c.fill(); }
        else if (kind === 2) { c.fillRect(l, y, bw, bh); c.fillStyle = Brush.dark(col, 0.25); c.fillRect(l - 3, y - 4, bw + 6, 6); c.fillStyle = Brush.mix('#8a5a44', col, 0.45); c.fillRect(X - 9, y - 24, 18, 14); c.beginPath(); c.moveTo(X - 11, y - 24); c.lineTo(X, y - 33); c.lineTo(X + 11, y - 24); c.fill(); c.fillRect(X - 7, y - 11, 2, 9); c.fillRect(X + 5, y - 11, 2, 9); }
        else if (kind === 3) { c.beginPath(); c.moveTo(l, base); c.lineTo(l, y + 20); c.quadraticCurveTo(X, y - 24, l + bw, y + 20); c.lineTo(l + bw, base); c.fill(); }
        else if (kind === 4) { for (let j = 0; j < 4; j++) c.fillRect(l + j * bw * 0.1, y + bh * (3 - j) * 0.2, bw * (1 - j * 0.2), bh); c.beginPath(); c.moveTo(X - 4, y + 2); c.lineTo(X, y - 34); c.lineTo(X + 4, y + 2); c.fill(); }
        else if (kind === 5) { c.fillRect(l, y, bw * 0.46, bh); c.fillRect(l + bw * 0.54, y + bh * 0.16, bw * 0.46, bh); c.fillRect(l, y + bh * 0.4, bw, 5); }
        else { c.fillRect(l, y, bw, bh); c.fillStyle = Brush.lite(col, 0.1); for (let j = 1; j < 5; j++) c.fillRect(l + j * bw / 5 - 1, y, 2, bh); c.fillStyle = Brush.mix('#c9524a', col, 0.55); c.fillRect(l + 4, y - 14, bw - 8, 11); }
        const wx = Q.pick([7, 8, 10]), wy = Q.pick([9, 11, 13]);
        for (let a = y + 26; a < base - 6; a += wy) for (let b = l + 6; b < l + bw - 6; b += wx) { const on = Q() < K, q = Q(); if (kind === 5 && b > l + bw * 0.42 && b < l + bw * 0.58) continue; if (kind === 4 && (a < y + bh * 0.62 && (b < l + bw * 0.31 || b > l + bw * 0.66))) continue; c.fillStyle = on ? Brush.a(lit[Math.floor(q * lit.length)], 0.5 + q * 0.5) : 'rgba(10,14,40,0.28)'; c.fillRect(b, a, wx * 0.5, wy * 0.5); }
        if (Q() < 0.25) { c.fillStyle = '#ff6a5a'; circleOn(c, X, y - (kind === 0 ? 57 : kind === 4 ? 35 : 5), 1.7); c.fill(); }
      });
    }
    if (o.haze) { const g = c.createLinearGradient(0, base - h1 * 0.7, 0, base); g.addColorStop(0, Brush.a(o.haze, 0)); g.addColorStop(1, Brush.a(o.haze, 0.75)); c.fillStyle = g; c.fillRect(0, base - h1 * 0.7, w, h1 * 0.7 + 2); }
  },
  // a glowing hoop. half -1: the part behind whoever goes through, 1: the part in front. tall: a hoop to swim or fly through sideways
  hoop(x, y, r, col, half, t, o = {}) {
    const k = o.tall ? 1.5708 : 0, f = o.flat || 0.3, a = o.a === undefined ? 1 : o.a; ctx.save(); ctx.translate(x, y); ctx.rotate(k); ctx.globalAlpha *= a; ctx.lineCap = 'butt'; const s0 = half < 0 ? Math.PI : 0, s1 = s0 + Math.PI, arc = (R, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, R, R * f, 0, s0, s1); ctx.stroke(); };
    arc(r, 15, rgbaOf(col, 0.2)); arc(r, 9, Brush.dark(hexOf(col), 0.4)); arc(r, 6.4, col); ctx.translate(0, -1.4); arc(r, 2.2, Brush.lite(hexOf(col), 0.65)); ctx.translate(0, 1.4);
    for (let i = 0; i < 10; i++) { const q = i * 0.6283 + (reduceMotion ? 0 : t * 1.3); if ((Math.sin(q) < 0) !== (half < 0)) continue; ctx.fillStyle = '#ffffff'; circle(Math.cos(q) * r, Math.sin(q) * r * f, 2.1); ctx.fill(); }
    ctx.restore();
  },

  // ----- light and party
  fireworks(t, n, box, cols = ['#ffd76a', '#ff8fa0', '#8fd8ff', '#a5f0b4', '#d9a8ff']) {
    if (reduceMotion) t = 3; const P = 3.4; ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const tt = t + i * P / n + i * 0.37, c = Math.floor(tt / P), u = (tt / P - c) * P, h = hash(c * 7 + i, 41), x = box[0] + (h % 1000) / 1000 * box[2], y = box[1] + ((h >>> 10) % 1000) / 1000 * box[3], col = cols[(h >>> 20) % cols.length], r0 = 46 + (h >>> 5) % 46;
      if (u < 0.8) { const e = u / 0.8, yy = y + (H - y) * (1 - e) * (1 - e); ctx.strokeStyle = rgbaOf(col, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 26 * (1 - e) + 6); ctx.stroke(); }
      else if (u < 2.7) {
        const v = (u - 0.8) / 1.9, e = 1 - Math.pow(1 - v, 3), a = 1 - v * v; ctx.lineWidth = 1.9;
        for (let k = 0; k < 30; k++) { const g = k * 0.2094 + (h & 7), rr2 = r0 * e * (k & 1 ? 1 : 0.66), X = x + Math.cos(g) * rr2, Y = y + Math.sin(g) * rr2 + 26 * v * v, l = 9 * (1 - v) + 1.5; ctx.strokeStyle = rgbaOf(k % 3 ? col : '#ffffff', a); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - Math.cos(g) * l, Y - Math.sin(g) * l); ctx.stroke(); }
        if (v < 0.35) { const q = softPuff(col), s = r0 * 1.7; ctx.globalAlpha = (0.35 - v) * 1.1; ctx.drawImage(q, x - s, y - s, s * 2, s * 2); ctx.globalAlpha = 1; }
      }
    }
    ctx.restore();
  },
  beam(x, y, ang, len, w, col, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(1, rgbaOf(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.12, 0); ctx.lineTo(-w / 2, -len); ctx.lineTo(w / 2, -len); ctx.lineTo(w * 0.12, 0); ctx.closePath(); ctx.fill(); ctx.restore(); },
  flood(c, x, y, h, on = true) {
    Brush.beam(c, x - 7, y, x - 2, y - h, 5, '#6d7690', 1); Brush.beam(c, x + 7, y, x + 2, y - h, 5, '#6d7690', 2); c.strokeStyle = '#4b5470'; c.lineWidth = 2; for (let i = 0; i < h / 22; i++) { const u = i * 22 / h, v = Math.min(1, (i + 1) * 22 / h); c.beginPath(); c.moveTo(x - 7 + 5 * u, y - h * u); c.lineTo(x + 7 - 5 * v, y - h * v); c.stroke(); }
    c.fillStyle = '#2f3750'; rrOn(c, x - 32, y - h - 40, 64, 42, 5); c.fill(); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { c.fillStyle = on ? '#fffbe0' : '#7f8aa8'; circleOn(c, x - 24 + i * 12, y - h - 32 + j * 13, 4.6); c.fill(); if (on) { c.fillStyle = '#ffffff'; circleOn(c, x - 25 + i * 12, y - h - 33 + j * 13, 2); c.fill(); } }
  },
  star5(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, q = i & 1 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); },
  bunting(c, x0, y0, x1, y1, sag, cols, n = 10) { c.strokeStyle = '#4b3a4a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, v = 1 - u, x = v * v * x0 + 2 * v * u * (x0 + x1) / 2 + u * u * x1, y = v * v * y0 + 2 * v * u * ((y0 + y1) / 2 + sag * 2) + u * u * y1; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x, y + 13); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y); c.lineTo(x, y + 13); c.closePath(); c.fill(); } },
  // the three judges: an owl, a top-hat penguin and a frog, about 60 px high at s = 1, feet at (x, y). card: what they hold up
  judge(c, kind, x, y, s, card, t) {
    c.save(); c.translate(x, y); c.scale(s, s); const b = Math.sin(t * 3 + kind * 2) * 1.2; c.lineJoin = 'round';
    const eye = (ex, ey, r) => { c.fillStyle = '#fff'; circleOn(c, ex, ey, r); c.fill(); c.fillStyle = '#20182c'; circleOn(c, ex, ey + 0.6, r * 0.5); c.fill(); c.fillStyle = '#fff'; circleOn(c, ex - r * 0.18, ey + 0.6 - r * 0.2, r * 0.18); c.fill(); };
    c.translate(0, b * 0.4);
    if (kind === 0) { const g = c.createLinearGradient(0, -50, 0, 0); g.addColorStop(0, '#b57b4a'); g.addColorStop(1, '#7d4d31'); c.fillStyle = g; c.strokeStyle = '#4a2a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-24, -34, -15, -50); c.lineTo(-7, -44); c.quadraticCurveTo(0, -48, 7, -44); c.lineTo(15, -50); c.quadraticCurveTo(24, -34, 17, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ecd3a6'; c.beginPath(); c.ellipse(0, -14, 11, 14, 0, 0, 6.3); c.fill(); c.strokeStyle = '#c49a68'; c.lineWidth = 1.4; for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 6, -20 + j * 6, 2.6, 0.3, 2.8); c.stroke(); } eye(-7, -36, 7); eye(7, -36, 7); c.fillStyle = '#f0a63a'; c.beginPath(); c.moveTo(-3, -32); c.lineTo(3, -32); c.lineTo(0, -26); c.closePath(); c.fill(); }
    if (kind === 1) { c.fillStyle = '#28304c'; c.strokeStyle = '#141a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(-21, -46, 0, -48); c.quadraticCurveTo(21, -46, 15, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f7f5f0'; c.beginPath(); c.ellipse(0, -15, 10.5, 15, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(-4.6, -35, 5.6, 7, 0, 0, 6.3); c.ellipse(4.6, -35, 5.6, 7, 0, 0, 6.3); c.fill(); eye(-4.6, -36, 4); eye(4.6, -36, 4); c.fillStyle = '#f0a63a'; c.beginPath(); c.moveTo(-4, -31); c.lineTo(4, -31); c.lineTo(0, -26.5); c.closePath(); c.fill(); c.fillStyle = '#d8433c'; c.beginPath(); c.moveTo(-7, -25); c.lineTo(0, -21.5); c.lineTo(-7, -18); c.closePath(); c.moveTo(7, -25); c.lineTo(0, -21.5); c.lineTo(7, -18); c.closePath(); c.fill(); c.fillStyle = '#17192a'; rrOn(c, -14, -49, 28, 4, 2); c.fill(); c.fillRect(-9, -65, 18, 17); c.fillStyle = '#d8433c'; c.fillRect(-9, -53, 18, 3.6); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(3, -64, 3, 11); }
    if (kind === 2) { const g = c.createLinearGradient(0, -44, 0, 0); g.addColorStop(0, '#8fd46a'); g.addColorStop(1, '#4b9a47'); c.fillStyle = g; c.strokeStyle = '#2c6034'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-24, -40, 0, -41); c.quadraticCurveTo(24, -40, 18, 0); c.closePath(); c.fill(); c.stroke(); for (const d of [-1, 1]) { c.fillStyle = '#8fd46a'; circleOn(c, d * 9, -42, 7.6); c.fill(); c.stroke(); eye(d * 9, -43, 5.4); } c.fillStyle = '#dff2b8'; c.beginPath(); c.ellipse(0, -11, 12, 11, 0, 0, 6.3); c.fill(); c.strokeStyle = '#2c6034'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, -31, 9, 0.35, 2.8); c.stroke(); }
    if (card) { const y0 = -84 + b; c.strokeStyle = '#7d5230'; c.lineWidth = 4; c.beginPath(); c.moveTo(16, -14); c.lineTo(20, y0 + 20); c.stroke(); c.fillStyle = 'rgba(20,16,40,0.3)'; rrOn(c, 1, y0 - 10, 42, 32, 5); c.fill(); c.fillStyle = '#fffaf0'; rrOn(c, -1, y0 - 13, 42, 32, 5); c.fill(); c.strokeStyle = card.col || '#ffc53d'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#20233a'; c.font = '19px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(card.str, 20, y0 + 4); }
    c.restore();
  },
};
KEPT.push(GAMES._pics);
if (typeof Pictures !== 'undefined') Pictures.stores.push(() => GAMES._px);
