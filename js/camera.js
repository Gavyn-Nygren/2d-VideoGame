/* Pip & Bo - Camera: a moving, zooming camera for tile levels, and maps bigger than one screen (Dec 2026).

   A level (or a room) switches it on with `cam` in its def, and `big: true` lets its map be any size (every row the same
   width; any number of rows). With neither, nothing here runs and a level is one still screen as before.

     big: true,
     cam: {
       zoom: 1.4,        // how close it comes when the two are together (1 = the old view, 32 x 18 tiles)
       min: 0.8,         // how far it may pull back to keep both in view (0.8 = 40 x 22.5 tiles)
       look: 90,         // px it leads the way the pair is running
       pad: [150, 95],   // px kept between a hero and the edge of the picture before it pulls back
       leash: true,      // past the furthest view, a hero stops at the edge of the picture (sideways) instead of leaving it
       y: 0.56,          // where the pair stands in the picture, from the top (0..1)
       low: 56,          // px of ground kept under the lower one's feet when they are far apart in height (28-4: they sit on camels)
     }

   From a level's mode (all last until changed, cleared by a new level or room):
     Cam.show(x, y, w, h, secs)      look at this box for a while (a gate opening far off), then come back. The game goes on.
     Cam.lock({ x, y, w, h } | null) stay inside this box (a boss arena). null lets go
     Cam.lead = { x, y } | null      an extra point to keep in the picture (a chasing boulder, a boss)
     Cam.auto = vx | 0               the picture itself moves on at vx px/s (a chase); heroes can't fall behind its left edge:
                                     onLeft(p) is called for one who is pushed off (default: kill)
     Cam.punch(k)                    a quick push in (0.04 light .. 0.12 heavy)
     Cam.kick(x, y)                  a jolt that way in px (a landing, a cannon)
     Cam.shot = { x, y, w, h, t, min }  a director's camera, set every step: this box, for t more seconds (min: how far out it
                                     may go, default zoom 0.5). wide: true lets it pull back past the map's edges, for a level
                                     that paints its world well beyond them (35-1's clock tower)
     hook opening(st)                a mode that sets the camera itself in every step (cx, cy, _z) puts it on the first picture
                                     here: it runs right after the camera was cleared for a new level, before the ready card
     Cam.settle()                    be where it would like to be at once
     Cam.roll = 0.2                  the whole picture leans, in radians (a ship heeling over). HUD.prompt's `at` spots don't lean
   For drawing:
     Cam.on, Cam.x, Cam.y, Cam.z     the picture's top-left corner in the level, and the zoom (0, 0, 1 with no camera)
     Cam.view()                      { x, y, w, h } of the level the picture shows: skip what is outside it
     Cam.sx(x), Cam.sy(y)            a spot in the level -> a spot on the screen (HUD drawing: arrows, prompts)
     Cam.see(x, y, m)                is it in the picture (with m px to spare)?
   It moves in step() (120 times a second, the same every run), so what depends on it (leash, auto) is fair to test bots. */
'use strict';

const CAM_BASE = { zoom: 1.4, min: 0.8, look: 90, pad: [150, 95], leash: true, y: 0.56, low: 56, onLeft: null };
const Cam = {
  on: false, x: 0, y: 0, z: 1, roll: 0, cfg: CAM_BASE, _art: 1, lead: null, auto: 0,
  cx: 0, cy: 0, _z: 1, lx: 0, foot: [0, 0], shot: null, box: null, _p: 0, kx: 0, ky: 0,

  // a level or room was loaded
  reset() {
    const L = G.level, d = L.def;
    this.on = !!d.cam; this.cfg = Object.assign({}, CAM_BASE, typeof d.cam === 'object' ? d.cam : null);
    this._art = Math.max(this.cfg.zoom, this.on ? Math.max(W / this.mapW(), H / this.mapH()) : 0); this.x = 0; this.y = 0; this.z = 1; this._p = 0; this.kx = this.ky = 0; this.lx = 0;
    this.lead = null; this.auto = 0; this.shot = null; this.wide = false; this.box = null; this.roll = 0; G.camX = 0;
    if (!this.on) return;
    G.players.forEach((p, k) => { this.foot[k] = p.y + p.h; });
    this.settle();
  },
  // go where the picture would like to be, at once
  settle() { const t = this.want(); this.cx = t.cx; this.cy = t.cy; this._z = t.z; this.place(); },
  // how sharp to paint pictures that are kept: the closest zoom so far. (A mode may move cfg.zoom all the time; painting
  // for each value of it would paint everything again every frame.)
  art() { const z = this.cfg.zoom; if (z > this._art + 0.001) this._art = Math.ceil(z * 4) / 4; return this._art; },
  mapW: () => (G.level.cols || COLS) * T,
  mapH: () => (G.level.rows || ROWS) * T,
  // where the picture would like to be: its middle and zoom
  want() {
    const f = this.cfg, W0 = this.mapW(), H0 = this.mapH();
    if (this.shot) { const s = this.shot; return { cx: s.x + s.w / 2, cy: s.y + s.h / 2, z: clamp(Math.min(W / s.w, H / s.h), s.wide ? s.min || 0.5 : Math.max(s.min || 0.5, W / W0, H / H0), 1.8) }; }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, n = 0;
    for (const p of G.players) {
      if (!p.alive && !(p.respawnT > 0 && p.respawnT < 0.45)) continue;   // (just before someone comes back, make room for them)
      const s = p.alive ? p : G.level.def.respawn === 'safe' && G.safe && G.safe[p.id] || G.spawnPts[p.id] || p, fy = p.alive ? this.foot[p.id] : s.y + PH;
      x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x + PW); y0 = Math.min(y0, fy - PH); y1 = Math.max(y1, fy); n++;
    }
    if (!n) return { cx: this.cx, cy: this.cy, z: this._z };
    if (this.lead) { x0 = Math.min(x0, this.lead.x); x1 = Math.max(x1, this.lead.x); y0 = Math.min(y0, this.lead.y); y1 = Math.max(y1, this.lead.y); }
    const z = clamp(Math.min(W / (x1 - x0 + f.pad[0] * 2), H / (y1 - y0 + f.pad[1] * 2)), Math.max(f.min, W / W0, H / H0), Math.max(f.zoom, W / W0, H / H0));
    // the pair stands a little below the middle, so there is more to see above them (but far apart, the lower one keeps some ground under the feet)
    const room = Math.max(0, H / z / 2 - (y1 - y0) / 2 - f.low);
    return { cx: (x0 + x1) / 2 + this.lx, cy: (y0 + y1) / 2 - Math.min((f.y - 0.5) * H / z, room), z };
  },
  step(dt) {
    if (!this.on) return;
    const f = this.cfg, live = G.players.filter(p => p.alive);
    // running somewhere: look ahead. Hopping on the spot: hold still (the height followed is the ground they stand on)
    const v = live.length ? live.reduce((a, p) => a + p.vx, 0) / live.length / PHYS.maxRun : 0;
    this.lx += (clamp(v, -1.4, 1.4) * f.look - this.lx) * Math.min(1, dt * 1.6);
    for (const p of live) {
      const y = p.y + p.h, was = this.foot[p.id];
      if (p.grounded || y > was) this.foot[p.id] = y; else if (y < was - 100) this.foot[p.id] = y + 100;
    }
    if (this.shot && (this.shot.t -= dt) <= 0) this.shot = null;
    if (this.shot) this.wide = !!this.shot.wide; else if (this._z >= 0.995) this.wide = false;
    const t = this.want();
    this._z += (t.z - this._z) * Math.min(1, dt * (t.z < this._z ? 4.2 : 1.7));
    if (this.auto) this.cx += this.auto * dt; else this.cx += (t.cx - this.cx) * Math.min(1, dt * 5);
    this.cy += (t.cy - this.cy) * Math.min(1, dt * (t.cy > this.cy ? 5.5 : 3.6));
    this._p *= Math.exp(-dt * 9); this.kx *= Math.exp(-dt * 13); this.ky *= Math.exp(-dt * 13);
    this.place();
    // the edges of the picture: nobody runs out of it sideways
    if (!this.shot) for (const p of live) {
      const l = this.x + 6, r = this.x + W / this.z - 6 - p.w;
      if (this.auto && p.x < l) {
        moveX(p, l - p.x, true); p.vx = Math.max(p.vx, this.auto);
        if (p.x < l - 14) { if (f.onLeft) f.onLeft(p); else kill(p); }
      } else if (f.leash) { // (small steps: a big one would jump into a wall)
        if (p.x < l && p.x > l - 60) { moveX(p, Math.min(9, l - p.x), true); p.vx = Math.max(0, p.vx); }
        else if (p.x > r && p.x < r + 60) { moveX(p, Math.max(-9, r - p.x), true); p.vx = Math.min(0, p.vx); }
      }
    }
  },
  // the picture's corner from its middle and zoom, kept inside the map (or the locked box)
  place() {
    const M = this.wide ? 600 : 0, B = this.box || { x: -M, y: -M, w: this.mapW() + M * 2, h: this.mapH() + M * 2 };
    this.z = Math.max(this._z * (1 + this._p), W / B.w, H / B.h);
    const vw = W / this.z, vh = H / this.z;
    // (the middle itself is kept inside too, so it leaves an edge the moment the heroes turn back)
    this.cx = clamp(this.cx, B.x + vw / 2, Math.max(B.x + vw / 2, B.x + B.w - vw / 2));
    this.cy = clamp(this.cy, B.y + vh / 2, Math.max(B.y + vh / 2, B.y + B.h - vh / 2));
    this.x = clamp(this.cx - vw / 2 + this.kx, B.x, B.x + B.w - vw); this.y = clamp(this.cy - vh / 2 + this.ky, B.y, B.y + B.h - vh);
    G.camX = this.x;
  },
  show(x, y, w, h, secs = 1.6) { if (this.on) this.shot = { x, y, w, h, t: secs }; },
  lock(b) { this.box = b; },
  punch(k) { if (!reduceMotion) this._p = Math.max(this._p, k); },
  kick(x, y) { if (!reduceMotion) { this.kx = x; this.ky = y; } },

  // ----- drawing
  // the level's own coordinates from here on (render() calls it, and a level may, to draw backdrop pieces of its own)
  apply() {
    if (!this.on) { ctx.translate(-Math.round(G.camX || 0), 0); return; }
    if (this.roll) { ctx.translate(W / 2, H / 2); ctx.rotate(this.roll); ctx.translate(-W / 2, -H / 2); }
    const s = canvas.width / W; // (the corner sits on a whole pixel, so cached pictures don't shimmer)
    ctx.scale(this.z, this.z); ctx.translate(-Math.round(this.x * this.z * s) / (this.z * s), -Math.round(this.y * this.z * s) / (this.z * s));
  },
  view() { return this.on ? { x: this.x, y: this.y, w: W / this.z, h: H / this.z } : { x: G.camX || 0, y: 0, w: W, h: H }; },
  sx(x) { return this.on ? (x - this.x) * this.z : x - (G.camX || 0); },
  sy(y) { return this.on ? (y - this.y) * this.z : y; },
  see(x, y, m = 0) { const X = this.sx(x), Y = this.sy(y); return X > -m && X < W + m && Y > -m && Y < H + m; },
  // a hero out of the picture (above or below it): their face in a bubble at the edge, pointing the way
  marks() {
    if (!this.on || G.mode !== 'play' || this.shot) return;
    for (const p of G.players) {
      if (!p.alive || G.mst && G.mst.hideMarks) continue;
      const X = this.sx(p.x + p.w / 2), Y = this.sy(p.y + p.h / 2);
      if (X > -8 && X < W + 8 && Y > -10 && Y < H + 10) continue;
      const mx = clamp(X, 40, W - 40), my = clamp(Y, 44, H - 40), a = Math.atan2(Y - my, X - mx);
      ctx.save(); ctx.translate(mx, my);
      ctx.fillStyle = PDARK[p.id]; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(18, -11); ctx.lineTo(18, 11); ctx.closePath(); ctx.fill(); ctx.restore();
      circle(0, 0, 24); ctx.fill(); ctx.fillStyle = mixCol(PCOL[p.id], '#ffffff', 0.72); circle(0, 0, 20.5); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 20.5, 0, Math.PI * 2); ctx.clip();
      const q = Object.assign({}, p, { x: -PW / 2, y: -PH / 2 + 5, sx: 1, sy: 1, vx: 0, vy: 0, hide: false, grounded: true, pose: 'none' });
      ctx.scale(1.15, 1.15); drawPlayer(q);
      ctx.restore();
    }
  },
};
