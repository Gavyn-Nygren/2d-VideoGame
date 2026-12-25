/* Pip & Bo - Lens: a zooming, shaking view for scrolling levels that keep a camera of their own (Dec 2026; Worlds 37 to 39).

   Those levels draw in "their screen": x - st.camX, 960 x 540. The lens looks at that screen through a zoom, so an old level
   can lean in on the heroes, pull back for a giant and jolt with a blow without a change to its rules. (New tile levels use
   js/camera.js instead.) Paint only: nothing in the rules may read it.

     Lens.cut(z, x, y)               be there at once (a new room). Lens.cut() = the plain view
     Lens.to(dt, z, x, y, rate)      ease there, every tick: zoom z round the spot (x, y) of the level's screen. The view stays
                                     inside that screen (z >= 1); give o.free = true for levels that draw past its edges
     Lens.fit(points, z0, z1, pad)   { z, x, y } that keeps the points in view, zoom between z0 (furthest) and z1 (closest)
     Lens.kick(x, y)  Lens.punch(k)  a jolt in px, a quick push in (0.03 light .. 0.12 heavy)
     Lens.apply()                    in backdrop / draw / drawTop: the level's screen from here on (inside a save / restore)
     Lens.flow(camX, camY)           once a frame at the start of draw: G.particles (FX.*) travel with the level
     Lens.sx(x), Lens.sy(y)          a spot on the level's screen -> on the real screen (HUD arrows, FX spots)
     Lens.fx(x, y, (X, Y) => ...)    call FX with a spot of the level's screen:  Lens.fx(x, y, (X, Y) => FX.hit(X, Y))
     Lens.view()                     { x, y, w, h } of the level's screen that shows
     Lens.see(x, m)                  is x in it, with m px to spare?
     Lens.layer(p, camX, camY, paint, q)   a layer of the land that slides at p times the speed (0.1 far hills .. 1 the play
                                     space .. 1.4 close to the glass; q = the same for up and down) and leans in less the
                                     further it is. paint(v) draws in the land's own coordinates, v = what shows of it;
                                     Lens.strip works inside it (x0 = 0). Instead of apply(), not inside it
   Pictures: things that cost time to paint are painted once, sharp enough for the closest zoom, and copied.
     Lens.pic(key, x, y, box, paint, k)    paint(c) paints round 0, 0; box = [left, top, right, bottom] it reaches; k = the
                                     closest zoom it is seen at (default 1.6). The least used ones are let go again
     Lens.strip(key, x0, y0, h, len, w, paint, o)   a long painted land, x0 = where its x = 0 is on the level's screen: painted
                                     in pieces w wide as they come into view, paint(c, xa, xb) in the land's own coordinates
                                     (skip what is outside xa..xb); o.k as above, o.over = px things may reach past a piece
     Lens.forget(prefix)             let pictures go whose key starts with prefix
   A level can also use it as its whole camera: Lens.free = true after Lens.cut(), and x, y in the level's own coordinates.
   Heroes: Lens.hero(id, x, y, o)    Pip or Bo with the feet at x, y. o: s (size), rot, face, vx (runs the legs), vy, air, pose,
                                     hands, mood, gaze, sx, sy, stun
   Lens.time(paused)                 the clock pill at the top right (levels with ownHUD). HUD.count goes under it
   Lens.iris(k, x, y)                a round shutter closing on a spot: 0 open .. 1 shut (between two rooms). In the hud hook */
'use strict';

const Lens = {
  z: 1, x: W / 2, y: H / 2, _p: 0, kx: 0, ky: 0, free: false, _was: null, _v: null,
  cut(z = 1, x = W / 2, y = H / 2) { this.z = z; this.x = x; this.y = y; this._p = this.kx = this.ky = 0; this._was = null; this.hold(); },
  hold() { if (this.free) return; this.z = Math.max(1, this.z); const w = W / this.z / 2, h = H / this.z / 2; this.x = clamp(this.x, w, W - w); this.y = clamp(this.y, h, H - h); },
  to(dt, z, x, y, rate = 2.4) {
    this.z += (z - this.z) * Math.min(1, dt * rate * (z < this.z ? 1.7 : 1)); this.x += (x - this.x) * Math.min(1, dt * rate * 1.6); this.y += (y - this.y) * Math.min(1, dt * rate * 1.6);
    this._p *= Math.exp(-dt * 8); this.kx *= Math.exp(-dt * 12); this.ky *= Math.exp(-dt * 12); this.hold();
  },
  fit(pts, z0 = 1, z1 = 1.6, pad = 130, padY = pad * 0.7) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
    return { z: clamp(Math.min(W / (b - a + pad * 2), H / (d - c + padY * 2)), z0, z1), x: (a + b) / 2, y: (c + d) / 2 };
  },
  kick(x, y) { if (!reduceMotion) { this.kx += x; this.ky += y; } },
  punch(k) { if (!reduceMotion) this._p = Math.max(this._p, k); },
  get zz() { return this.z * (1 + this._p); },
  apply() { const z = this.zz; ctx.translate(W / 2 + this.kx * 0.6, H / 2 + this.ky * 0.6); ctx.scale(z, z); ctx.translate(-this.x, -this.y); },
  sx(x) { return W / 2 + this.kx * 0.6 + (x - this.x) * this.zz; },
  sy(y) { return H / 2 + this.ky * 0.6 + (y - this.y) * this.zz; },
  fx(x, y, fn) { fn(this.sx(x), this.sy(y)); },
  layer(p, camX, camY, paint, q = p) {
    const z = 1 + (this.zz - 1) * (0.3 + 0.7 * p), sx = (camX + this.x - W / 2) * p, sy = (camY + this.y - H / 2) * q;
    ctx.save(); ctx.translate(W / 2 + this.kx * 0.6 * p, H / 2 + this.ky * 0.6 * p); ctx.scale(z, z); ctx.translate(-W / 2 - sx, -H / 2 - sy);
    this._v = { x: sx + W / 2 - W / 2 / z - 2, y: sy + H / 2 - H / 2 / z - 2, w: W / z + 4, h: H / z + 4 }; paint(this._v); this._v = null; ctx.restore();
  },
  view() { if (this._v) return this._v; const w = W / this.zz, h = H / this.zz; return { x: this.x - w / 2 - this.kx * 0.6 / this.zz, y: this.y - h / 2 - this.ky * 0.6 / this.zz, w, h }; },
  see(x, m = 0) { const v = this.view(); return x > v.x - m && x < v.x + v.w + m; },
  flow(cx = 0, cy = 0) {
    const n = { z: this.zz, x: this.x + cx, y: this.y + cy, kx: this.kx * 0.6, ky: this.ky * 0.6 }, o = this._was; this._was = n;
    if (!o || Math.abs(n.x - o.x) > W * 0.7 || Math.abs(n.y - o.y) > H * 0.7) return;
    const k = n.z / o.z, dx = W / 2, dy = H / 2;
    for (const q of G.particles) { q.x = dx + n.kx + ((q.x - dx - o.kx) / o.z + o.x - n.x) * n.z; q.y = dy + n.ky + ((q.y - dy - o.ky) / o.z + o.y - n.y) * n.z; if (Math.abs(k - 1) > 1e-4) q.size *= k; }
  },

  // ----- pictures
  _pics: new Map(), _px: 0, _res: 0, _soon: false, most: 7e7,
  _get(key, box, paint, k) {
    const sc = canvas.width / W; if (sc !== this._res) { this._pics.clear(); this._px = 0; this._res = sc; }
    let q = this._pics.get(key); if (q) { this._pics.delete(key); this._pics.set(key, q); q.used = Pictures.frame; return q; }
    if (Loading.unseen && !Pictures.more(this._px / 0.9, this.most)) return { cv: Pictures.blank, n: 0, used: 0 };
    const r = Math.min(4, sc * k), w = Math.max(1, Math.ceil((box[2] - box[0]) * r)), h = Math.max(1, Math.ceil((box[3] - box[1]) * r)), drawn = Quill.helped() && !Quill._whole;
    const make = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.scale(r, r); c.translate(-box[0], -box[1]); c.lineJoin = 'round'; paint(c); return cv; };
    // (a hand-drawn level: a painter in the background has it, js/painters.js)
    let cv = drawn && Painters.ask('N|' + key, make, null, this._soon, w * h); if (cv === true) return { cv: Pictures.blank, n: 0, used: 0 }; if (!cv) cv = drawn ? Quill.whole(make) : make();
    Pictures.still(cv); q = { cv, n: cv.width * cv.height, used: Pictures.frame }; this._pics.set(key, q); this._px += q.n;
    // the ones not seen for longest make room, but never one that was up in the last two seconds: on a big screen the pictures of
    // one view can be more than the limit, and each frame then threw away and painted again what the next one needed
    let go = q.n * 2; // (twice as much as came in, not everything above the limit at once)
    for (const [k2, v] of this._pics) { if (go <= 0 || Pictures.more(this._px, this.most) || k2 === key || Pictures.frame - v.used < 120) break; this._pics.delete(k2); this._px -= v.n; go -= v.n; Pictures.free(v.cv); }
    return q;
  },
  pic(key, x, y, box, paint, k = 1.6) { const q = this._get(key, box, paint, k); ctx.drawImage(q.cv, x + box[0], y + box[1], box[2] - box[0], box[3] - box[1]); },
  strip(key, x0, y0, h, len, w, paint, o = {}) {
    const V = this.view(), k = o.k || 1.6, top = o.top || 0, a = Math.max(0, Math.floor((V.x - x0) / w)), n = Math.ceil(len / w) - 1, b = Math.min(n, Math.floor((V.x + V.w - x0) / w)), piece = i => this._get(key + '|' + i, [i * w, top, i * w + w + 0.7, h], c => paint(c, i * w, i * w + w), k);
    if (y0 + h < V.y || y0 + top > V.y + V.h) return;
    for (let i = a; i <= b; i++) { const q = piece(i); ctx.drawImage(q.cv, x0 + i * w, y0 + top, w + 0.7, h - top); }
    // one piece ahead, in a quiet frame, so that a fast level never waits for its land
    for (const i of [b + 1, b + 2, a - 1]) if (o.ahead !== false && i >= 0 && i <= n && b >= a && !this._pics.has(key + '|' + i) && this._did !== G.clock) { this._did = G.clock; this._soon = true; piece(i); this._soon = false; break; }
  },
  forget(prefix) { for (const [k, v] of [...this._pics]) if (k.startsWith(prefix)) { this._pics.delete(k); this._px -= v.n; } },

  hero(id, x, y, o = {}) {
    const p = G.players[id], keep = {}, set = { x: -PW / 2, y: -PH, alive: true, vx: o.vx || 0, vy: o.vy || 0, face: o.face === undefined ? 1 : o.face, stun: o.stun ? 0.5 : 0, grounded: !o.air, sx: o.sx || 1, sy: o.sy || 1, pose: o.pose || '', hands: o.hands || null, mood: o.mood || '', gaze: o.gaze || null, _poseT: undefined, tileGround: null };
    for (const k in set) { keep[k] = p[k]; p[k] = set[k]; }
    ctx.save(); ctx.translate(x, y); if (o.rot) { ctx.translate(0, -PH / 2 * (o.s || 1)); ctx.rotate(o.rot); ctx.translate(0, PH / 2 * (o.s || 1)); } if (o.s) ctx.scale(o.s, o.s);
    drawPlayer(p); ctx.restore();
    Object.assign(p, keep);
  },
  time(paused) {
    const big = hudBig(), fs = big ? 20 : 14, h = big ? 38 : 28, s = fmtTime(G.time); ctx.font = '700 ' + fs + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
    pill(W - HUD.right, 12, ctx.measureText(s).width + fs * 2, h, 'right'); text(s, W - HUD.right - fs, 12 + h / 2 + 0.5, fs, paused ? '#9aa3ad' : C.paper, 'right', 'body');
  },
  iris(k, x = W / 2, y = H / 2) {
    if (k <= 0) return; const r = Math.max(0, 1 - k) * 1150; ctx.save(); ctx.fillStyle = '#0b0d12'; ctx.beginPath(); ctx.rect(-20, -20, W + 40, H + 40); if (r > 1) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2, true); } ctx.fill('evenodd');
    if (r > 1 && r < 700) { ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 6; circle(x, y, r + 2); ctx.stroke(); } ctx.restore();
  },
};
Pictures.stores.push(() => Lens._px);
KEPT.push(() => { for (const q of Lens._pics.values()) Pictures.free(q.cv); Lens._pics.clear(); Lens._px = 0; });
