/* Pip & Bo - Terrain: the ground of every tile level, painted as one piece of land instead of tile by tile (Dec 2026).

   All '#' tiles that touch are drawn as one mass: rounded corners, a lit edge towards the sun, a shaded foot, a body with
   its own material (earth with layers, stones and roots; rock faces; snow; sand; ice; wood; metal ...) that gets darker
   the deeper it goes, and a cover on every open top (grass with blades and flowers, snow, sand, moss, icing ...). It is
   painted in pieces of 16 x 9 tiles into pictures that are kept, so detail costs nothing while playing.

   What it looks like: TERRAINS below, picked by  def.theme.terrain  (a name, or { base: 'meadow', ...changes }), else by
   world (TERRAIN_OF), else 'classic', which takes the world's own stone and grass colours.
     body kind   'earth' | 'rock' | 'blocks' (hewn masonry) | 'snow' | 'sand' | 'ice' | 'wood' | 'metal' | 'candy' | 'plain'
     top  kind   'grass' | 'snow' | 'sand' | 'moss' | 'icing' | 'slab' | 'none'
     under       'roots' | 'icicles' | 'moss' | 'drips' | ''        what hangs from ceilings
     by          [[col, { changes }], ...]  the land looks different from that column on (a multiple of 16; put it in a gap)
   A back wall (the inside of a cave, a castle, a cellar): def.back = rows like the map; any character but '.' and ' ' is
   wall behind the play space (one of the letters in TERRAIN_BACKS picks another material). It counts as backdrop for the
   light, so heroes and props throw their shadow on it.
   Worlds with a masonry stone look (js/render.js stoneLook: brick, vault, cobble) keep it; artPlain worlds keep theirs. */
'use strict';

const TERRAINS = {
  classic: { body: 'rock', col: null, col2: null, deep: null, top: 'grass', grass: null, grass2: null, flowers: ['#fff4c2', '#ffd1e6', '#ffffff'], under: 'roots' },
  meadow: { body: 'earth', col: '#9a6540', col2: '#7d4d31', deep: '#4a2c38', stone: '#a8917c', top: 'grass', grass: '#7cc94e', grass2: '#3f8f3c', flowers: ['#fff6cf', '#ffd447', '#ff9fb8', '#ffffff', '#b8a2ff'], under: 'roots' },
  forest: { body: 'earth', col: '#7b5a3f', col2: '#5f422f', deep: '#241a2c', stone: '#8a8d84', top: 'grass', grass: '#5fae4c', grass2: '#2c6f41', flowers: ['#fff6cf', '#ffb35c', '#ffffff'], under: 'roots' },
  links: { body: 'earth', col: '#a87c50', col2: '#8a603e', deep: '#46302f', stone: '#c0a98c', top: 'grass', grass: '#8ad65c', grass2: '#4a9f45', mown: true, flowers: ['#ffffff', '#fff2a8'], under: 'roots' },
  cave: { body: 'rock', col: '#6d6a86', col2: '#514e6e', deep: '#17152c', stone: '#8c89a8', top: 'moss', grass: '#7fae62', grass2: '#456f4c', flowers: [], under: 'drips' },
  castle: { body: 'rock', col: '#8b8794', col2: '#6b6779', deep: '#272438', stone: '#a5a1ad', top: 'slab', grass: '#b3adb8', grass2: '#7c7789', flowers: [], under: 'moss' },
  crypt: { body: 'rock', col: '#8b7d6d', col2: '#6d6054', deep: '#231a18', stone: '#a8977f', top: 'slab', grass: '#a8977f', grass2: '#74675a', flowers: [], under: 'moss' },
  snow: { body: 'rock', col: '#7c96bd', col2: '#5f7aa6', deep: '#24345e', stone: '#a9c0dd', top: 'snow', grass: '#ffffff', grass2: '#bcd7f0', flowers: [], under: 'icicles' },
  ice: { body: 'ice', col: '#8fc7ee', col2: '#6aa9da', deep: '#2c5c9c', stone: '#d8f2ff', top: 'snow', grass: '#ffffff', grass2: '#c5e6fa', flowers: [], under: 'icicles' },
  desert: { body: 'sand', col: '#d9974f', col2: '#bd7639', deep: '#6a342c', stone: '#efc07a', top: 'sand', grass: '#f6d28a', grass2: '#dba357', flowers: [], under: '' },
  beach: { body: 'sand', col: '#e0b273', col2: '#c79257', deep: '#7b5140', stone: '#f4d9a4', top: 'sand', grass: '#fbe6b0', grass2: '#e5bd78', flowers: [], under: 'roots' },
  candy: { body: 'candy', col: '#c9718f', col2: '#a9557a', deep: '#552447', stone: '#ffd9e6', top: 'icing', grass: '#fff2f8', grass2: '#ffb7d6', flowers: ['#7fe0d0', '#ffd447', '#ff7fae', '#9fb8ff'], under: 'drips' },
  volcano: { body: 'rock', col: '#5b4450', col2: '#443240', deep: '#170f1c', stone: '#7b5f66', top: 'none', grass: '#8a6a66', grass2: '#5b4450', flowers: [], under: 'drips' },
  wood: { body: 'wood', col: '#a8703f', col2: '#865331', deep: '#3f2520', stone: '#c38c57', top: 'none', grass: '#c98b5a', grass2: '#8a5833', flowers: [], under: '' },
  metal: { body: 'metal', col: '#6f7f95', col2: '#56657b', deep: '#20283a', stone: '#94a4b8', top: 'none', grass: '#a9b8c9', grass2: '#6f7f95', flowers: [], under: '' },
};
// which terrain a world's tile levels get (index = world number - 1); the rest keep their own colours in the new style
const TERRAIN_OF = { 0: 'meadow', 2: 'links' };
// bodies painted by a world's own file: TERRAIN_BODIES.name = (c, t, each, box) => ...; each(nx, ny, fn(x, y, hash, tx, ty)) walks the
// piece in steps of nx x ny tiles, box = [x0, y0, x1, y1] in px. Paint the same thing for the same spot, whatever the piece
const TERRAIN_BODIES = {};
const TERRAIN_BACKS = { r: 'cave', w: 'wood', b: 'castle', e: 'meadow', f: 'forest', i: 'ice', m: 'metal', g: 'crypt' };

const Terra = {
  // the ground is painted in pieces of CW x CH tiles, kept as pictures. `max` painted ones are kept (empty ones cost
  // nothing); it must hold everything a screen can show, front and back, with a ring round it, or it would paint for ever
  CW: 16, CH: 9, PAD: 26, map: new Map(), max: 84, painted: 0, frame: 0, job: null, rest: 0, _look: 0, _spare: [], _looks: {}, _grass: null,

  look(name) {
    let o = name !== undefined ? name : C.terrain || TERRAIN_OF[THEME_W] || 'classic';
    if (typeof o === 'string') o = { base: o };
    const t = Object.assign({}, TERRAINS.classic, TERRAINS[o.base] || null, o);
    if (!t.col) { t.col = C.stone; t.col2 = C.stoneEdge; t.stone = C.stoneLight; t.deep = tShade(C.stoneEdge, 0.55); }
    if (!t.grass) { t.grass = C.grass; t.grass2 = C.grassDark; }
    return t;
  },
  zone(t, cx) {
    if (!t || !t.by) return t; let n = -1; t.by.forEach((q, i) => { if (cx * this.CW >= q[0]) n = i; }); if (n < 0) return t;
    const o = t.by[n][1]; let r = this._looks[t.by[n][0] + JSON.stringify(o)]; if (!r) r = this._looks[t.by[n][0] + JSON.stringify(o)] = Object.assign({}, t, o, { by: null }); return r;
  },
  id(t) { return [t.base, t.body, t.col, t.col2, t.deep, t.stone, t.top, t.grass, t.grass2, t.under, t.mown, (t.flowers || []).join()].join(); },
  solid(tx, ty) { const g = G.level.grid; return ty >= g.length ? tile(tx, g.length - 1) === '#' : tile(tx, ty) === '#'; },

  // draw every piece in view; true when done (render()'s tile loop then skips '#')
  draw(back) {
    if (G.level.def.noTiles) return true; // (def.noTiles: the map is only its size and the two starts; js/crag.js or the level paints the land)
    if (artPlain() || stoneLook()) return false;
    const m = ctx.getTransform(), L = G.level;
    if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return false;
    const V = Cam.view(), sharp = Math.min(Pictures.finest, Math.max(1, canvas.width / W * (Cam.on ? Math.max(1, Cam.art()) : 1)));
    const x0 = Math.floor(V.x / T / this.CW), x1 = Math.floor((V.x + V.w) / T / this.CW), y0 = Math.floor(V.y / T / this.CH), y1 = Math.floor((V.y + V.h) / T / this.CH);
    const mx = Math.ceil((L.cols || COLS) / this.CW) - 1, my = Math.ceil((L.rows || ROWS) / this.CH) - 1;
    const t = back ? null : this.look(), look = back ? '' : this.id(t);
    if (!back) this.frame++;
    if (this.job && this.job.level !== L) { this._spare.push(this.job.cv); this.job = null; } // (half painted for a level that is gone)
    let made = 0;
    for (let cy = Math.max(0, y0); cy <= Math.min(my, y1); cy++) for (let cx = Math.max(0, x0); cx <= Math.min(mx, x1); cx++) { const z = this.zone(t, cx), q = this.piece(cx, cy, z, z === t ? look : this.id(z), sharp, back); made += this.blit(q) || 0; if (q === this.hole) this.rough(cx, cy, z || this.look(), back); }
    if (!made) this.ahead(x0, y0, x1, y1, mx, my, t, look, sharp, back);
    return true;
  },
  // Paint what is about to come into view, a little at a time (about 3 ms a frame), so running into it never hitches.
  // Nearest first: the ring just past the picture, then further out while there is room to keep it
  ahead(x0, y0, x1, y1, mx, my, t, look, sharp, back) {
    const t0 = performance.now(), J = this.job;
    if (J) {
      if (J.back !== !!back || this.rest-- > 0) return;
      do if (J.steps.next().done) { this.finish(J); break; } while (performance.now() - t0 < 3);
      this.rest = Quill.on() ? Math.min(5, Math.floor((performance.now() - t0) / 5)) : 0; return; // (one step of a hand-drawn ground takes longer: a few frames of rest after it)
    }
    const helped = Painters.on && Quill.on(); if (!Cam.on || Loading.unseen && !helped) return; if (helped && ++this._look % 6) return;
    for (let r = 1; r <= (helped ? 2 : 4); r++) {
      if (r > 1 && this.painted > this.max * 0.75) return;
      for (let cy = Math.max(0, y0 - r); cy <= Math.min(my, y1 + r); cy++) for (let cx = Math.max(0, x0 - r); cx <= Math.min(mx, x1 + r); cx++) {
        if (cx > x0 - r && cx < x1 + r && cy > y0 - r && cy < y1 + r) continue;
        const id = this.key(cx, cy, back), ch = this.map.get(id), z = this.zone(t, cx), lk = z === t ? look : this.id(z);
        if (ch && ch.look === lk && ch.sharp === sharp) continue; const sig = this.sig(cx, cy, back);
        if (helped && this.sent(id, cx, cy, lk, sharp, back, sig, true)) continue;
        const n = this.start(id, cx, cy, z, lk, sharp, back, sig);
        if (n.steps) { this.job = n; return; }
      }
    }
  },
  key(cx, cy, back) { return G.level.def.name + '|' + (G.level.def.roomIndex || 0) + '|' + (back ? 'b' : 'f') + cx + ',' + cy; },
  sig(cx, cy, back) {
    if (back) return G.level.backSig || 1;
    const X0 = cx * this.CW, Y0 = cy * this.CH; let sig = 7;
    for (let y = Y0 - 4; y <= Y0 + this.CH + 3; y++) for (let x = X0 - 2; x <= X0 + this.CW + 1; x++) { const c = tile(x, y); sig = (Math.imul(sig, 33) + (c === '%' ? 46 : c.charCodeAt(0))) | 0; }   // ('%', a door the level paints itself, is air to the ground: it need not be painted again when it opens)
    return sig;
  },
  // is there anything at all to paint in a piece?
  any(cx, cy, back) {
    const X0 = cx * this.CW, Y0 = cy * this.CH, S = back ? (x, y) => this.backAt(x, y) : this.solid;
    for (let y = Y0 - 2; y <= Y0 + this.CH + 1; y++) for (let x = X0 - 2; x <= X0 + this.CW + 1; x++) if (S(x, y)) return true;
    return false;
  },
  piece(cx, cy, t, look, sharp, back) {
    const id = this.key(cx, cy, back), sig = this.sig(cx, cy, back), ch = this.map.get(id);
    if (ch && ch.look === look && ch.sharp === sharp) {
      this.map.delete(id); this.map.set(id, ch); ch.used = this.frame;
      // a tile in it changed (a door, a crumbling block): the old picture stays up for the few frames the new one takes
      if (ch.sig !== sig && !this.job) { const n = this.start(id, cx, cy, t, look, sharp, back, sig); if (n.steps) this.job = n; }
      return this.map.get(id);
    }
    if (Loading.unseen && !Pictures.more(this.painted / 0.9, this.max)) return { empty: true, fresh: true };
    const far = this.sent(id, cx, cy, look, sharp, back, sig); if (far) return far;
    const J = this.job; // (it was being painted ahead and is needed now: finish it)
    if (J && J.id === id && J.look === look && J.sharp === sharp) { while (!J.steps.next().done); return this.finish(J); }
    const n = this.start(id, cx, cy, t, look, sharp, back, sig);
    if (!n.steps) return n;
    while (!n.steps.next().done);
    return this.finish(n);
  },
  // A hand-drawn level: the painters in the background (js/painters.js) paint its ground. The piece if it has come, one with
  // nothing on it while it is on its way, null if the page has to paint it. later: it is not in the picture yet
  hole: { empty: true, fresh: false },
  sent(id, cx, cy, look, sharp, back, sig, later) {
    if (!Painters.on || !Quill.on() || !this.any(cx, cy, back)) return null;
    const cv = Painters.ask(['T', id, sig, look, sharp].join('|'), null, { cx, cy, look, sharp, back: !!back, sig }, later); if (!cv) return null; if (cv === true) return this.hole;
    const ch = { id, sig, look, sharp, back: !!back, x: (cx * this.CW) * T - this.PAD, y: (cy * this.CH) * T - this.PAD, fresh: true, used: this.frame, level: null, cv: Pictures.still(cv), empty: false, steps: null };
    this.keep(ch); return ch;
  },
  // (what a painter does with an order: the picture of the piece, or nothing if the land is not the same any more)
  order(q) {
    const t = this.zone(q.back ? null : this.look(), q.cx); if ((q.back ? '' : this.id(t)) !== q.look || this.sig(q.cx, q.cy, q.back) !== q.sig) return null;
    const n = this.start('order', q.cx, q.cy, t, q.look, q.sharp, q.back, q.sig); if (!n.steps) return null; while (!n.steps.next().done); return n.cv;
  },
  // terrain: { rough: true }     a piece a painter is still busy with shows its bare shape in the rock's own colour, so on a slow
  // computer nothing stands in the air until the picture comes
  rough(cx, cy, t, back) {
    if (!t.rough) return; const c = Quill.raw(ctx), X0 = cx * this.CW, Y0 = cy * this.CH, x1 = X0 + this.CW - 1, y1 = Y0 + this.CH - 1, kinds = new Set();
    for (let y = Y0; y <= y1; y++) for (let x = X0; x <= x1; x++) { const k = back ? this.backAt(x, y) : this.solid(x, y) && '#'; if (k) kinds.add(k); }
    for (const k of kinds) { const q = back ? this.look(TERRAIN_BACKS[k] || undefined) : t; this.outline(c, X0, Y0, x1, y1, back ? (x, y) => this.backAt(x, y) === k : this.solid, 8, 0); c.fillStyle = tMix(q.col, q.deep, back ? 0.56 : 0.18); c.fill(); }
  },
  // begin a piece: an empty one is ready at once, any other comes with the steps that paint it
  start(id, cx, cy, t, look, sharp, back, sig) {
    const P = this.PAD, X0 = cx * this.CW, Y0 = cy * this.CH, ch = { id, sig, look, sharp, back: !!back, x: X0 * T - P, y: Y0 * T - P, fresh: true, used: this.frame, level: G.level, cv: null, empty: true, steps: null };
    if (!this.any(cx, cy, back)) { this.keep(ch); return ch; }
    const cv = ch.cv = this._spare.pop() || document.createElement('canvas');
    cv.width = Math.ceil((this.CW * T + 2 * P) * sharp); cv.height = Math.ceil((this.CH * T + 2 * P) * sharp);
    const c = cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, (P - X0 * T) * sharp, (P - Y0 * T) * sharp);
    ch.empty = false; ch.steps = back ? this.paintBack(c, X0, Y0, sharp) : this.paint(c, X0, Y0, t, sharp);
    return ch;
  },
  finish(ch) { Pictures.still(ch.cv); ch.steps = ch.level = null; if (this.job === ch) this.job = null; this.keep(ch); return ch; },
  keep(ch) {
    const old = this.map.get(ch.id); if (old) { this.map.delete(ch.id); this.drop(old); }
    if (ch.cv) this.painted++;
    this.map.set(ch.id, ch); ch.used = this.frame;
    // the longest unseen ones make room (never one that is on the screen)
    let go = Pictures.more(this.painted - 1, this.max) ? 0 : 2;
    if (go) for (const [k, o] of this.map) if (o.cv && o !== ch && o.used < this.frame - 1) { this.map.delete(k); this.drop(o); if (!--go || Pictures.more(this.painted - 1, this.max)) break; }
    if (this.map.size > 900 * Pictures.room) this.map.delete(this.map.keys().next().value);
  },
  drop(ch) { if (!ch.cv) return; this.painted--; if (this._spare.length < 4) this._spare.push(ch.cv); ch.cv = null; },
  blit(ch) {
    const f = ch.fresh; ch.fresh = false;
    if (!ch.empty) {
      const m = ctx.getTransform(), k = m.a / ch.sharp, P = this.PAD * ch.sharp, sm = ctx.imageSmoothingEnabled;
      // (neighbours overlap by the same pixels, clipped to 3 px past the piece except where grass or roots stick out)
      if (Math.abs(k - 1) < 1e-4) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(ch.cv, Math.round(m.a * ch.x + m.e), Math.round(m.d * ch.y + m.f)); ctx.setTransform(m); }
      // ('high' stays on for whatever is drawn after the ground this frame: finer small pictures, and js/pictures.js keeps it cheap)
      else { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(ch.cv, ch.x, ch.y, ch.cv.width / ch.sharp, ch.cv.height / ch.sharp); }
      ctx.imageSmoothingEnabled = sm;
    }
    return f ? 1 : 0;
  },

  // ----- painting
  // the outline of all solid tiles in a window, corners rounded, hollows filled a little
  outline(c, x0, y0, x1, y1, S, r, wob) {
    c.beginPath();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x * T, Y = y * T;
      if (S(x, y)) {
        const u = !S(x, y - 1), d = !S(x, y + 1), l = !S(x - 1, y), R = !S(x + 1, y);
        const a = u && l ? r : 0, b = u && R ? r : 0, e = d && R ? r : 0, f = d && l ? r : 0, o = 0.35;
        const x2 = X + T + (R ? 0 : o), y2 = Y + T + (d ? 0 : o);
        c.moveTo(X + a, Y); c.lineTo(x2 - b, Y); if (b) c.quadraticCurveTo(x2, Y, x2, Y + b); c.lineTo(x2, y2 - e); if (e) c.quadraticCurveTo(x2, y2, x2 - e, y2);
        c.lineTo(X + f, y2); if (f) c.quadraticCurveTo(X, y2, X, y2 - f); c.lineTo(X, Y + a); if (a) c.quadraticCurveTo(X, Y, X + a, Y); c.closePath();
        // the sides aren't ruled with a pen: small bulges
        if (wob) for (const [open, sx, sg] of [[l, X, -1], [R, X + T, 1]]) if (open) for (let i = 0; i < 2; i++) {
          const h = hash(x * 5 + sg, y * 7 + i), by = Y + 9 + i * 12 + (h % 5), br = 4 + (h >>> 4) % 4;
          c.moveTo(sx + br * 0.4, by - br); c.ellipse(sx, by, (0.8 + ((h >>> 8) % 10) / 9) * wob, br, 0, 0, Math.PI * 2);
        }
        if (wob && d) for (let i = 0; i < 2; i++) { const h = hash(x * 3 + i, y * 11 + 5), bx = X + 7 + i * 15 + (h % 4); c.moveTo(bx + 5, Y + T); c.ellipse(bx, Y + T, 5 + (h >>> 5) % 4, (1 + ((h >>> 8) % 10) / 6) * wob, 0, 0, Math.PI * 2); }
      } else {
        const f = r * 0.8, bl = S(x - 1, y) && S(x, y + 1), br = S(x + 1, y) && S(x, y + 1), tl = S(x - 1, y) && S(x, y - 1), tr = S(x + 1, y) && S(x, y - 1);
        if (tl) { c.moveTo(X, Y); c.lineTo(X + f, Y); c.quadraticCurveTo(X, Y, X, Y + f); c.closePath(); }
        if (tr) { c.moveTo(X + T, Y); c.lineTo(X + T, Y + f); c.quadraticCurveTo(X + T, Y, X + T - f, Y); c.closePath(); }
        if (bl && wob) { c.moveTo(X, Y + T); c.lineTo(X, Y + T - 3); c.quadraticCurveTo(X, Y + T, X + 3, Y + T); c.closePath(); }
        if (br && wob) { c.moveTo(X + T, Y + T); c.lineTo(X + T - 3, Y + T); c.quadraticCurveTo(X + T, Y + T, X + T, Y + T - 3); c.closePath(); }
      }
    }
  },
  tmp(w, h, i) { const a = this._tmp || (this._tmp = []); const cv = a[i] || (a[i] = document.createElement('canvas')); cv.width = w; cv.height = h; return cv; },
  // how far inside the mass each spot is, as a soft picture: 0 at the surface, 1 three tiles in
  depth(X0, Y0, S, reach) {
    const n = 3, m = Math.ceil(reach) + 1, w = (this.CW + 2 * m) * n, h = (this.CH + 2 * m) * n, D = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = S(X0 - m + Math.floor(i / n), Y0 - m + Math.floor(j / n)) ? 99 : 0;
    const d1 = 1 / n, d2 = 1.414 / n;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; let v = D[k]; if (!v) continue; if (i) v = Math.min(v, D[k - 1] + d1); if (j) v = Math.min(v, D[k - w] + d1); if (i && j) v = Math.min(v, D[k - w - 1] + d2); if (j && i < w - 1) v = Math.min(v, D[k - w + 1] + d2); D[k] = v; }
    for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { const k = j * w + i; let v = D[k]; if (!v) continue; if (i < w - 1) v = Math.min(v, D[k + 1] + d1); if (j < h - 1) v = Math.min(v, D[k + w] + d1); if (i < w - 1 && j < h - 1) v = Math.min(v, D[k + w + 1] + d2); if (j < h - 1 && i) v = Math.min(v, D[k + w - 1] + d2); D[k] = v; }
    return { D, w, h, n, m };
  },
  depthPic(X0, Y0, S, col, a, from, reach) {
    const { D, w, h, n, m } = this.depth(X0, Y0, S, reach), cv = this.tmp(w, h, 2), c = cv.getContext('2d'), im = c.createImageData(w, h), rgb = hexRgb(col);
    for (let k = 0; k < D.length; k++) { let u = clamp((D[k] - from) / (reach - from), 0, 1); u = u * u * (3 - 2 * u); im.data[k * 4] = rgb[0]; im.data[k * 4 + 1] = rgb[1]; im.data[k * 4 + 2] = rgb[2]; im.data[k * 4 + 3] = 255 * a * u; }
    c.putImageData(im, 0, 0);
    return c2 => { c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high'; c2.drawImage(cv, (X0 - m) * T, (Y0 - m) * T, w / n * T, h / n * T); };
  },
  // (in steps, so that it can be spread over several frames: each `yield` is a place to pause)
  *paint(c, X0, Y0, t, sharp) {
    const S = this.solid, a = X0 - 2, b = X0 + this.CW + 1, e = Y0 - 2, f = Y0 + this.CH + 1;
    const r = t.round !== undefined ? t.round : t.body === 'metal' || t.body === 'wood' ? 3 : 8, wob = t.body === 'metal' || t.body === 'wood' || t.top === 'slab' || TERRAIN_BODIES[t.body] ? 0 : 1.5;
    c.lineCap = 'round'; c.lineJoin = 'round';
    this.outline(c, a, e, b, f, S, r, wob); c.fillStyle = t.col; c.fill();
    c.globalCompositeOperation = 'source-atop';
    yield; this.body(c, t, a, e, b, f, S); yield;
    // darker inside, so a mass reads as deep and the edge you run on stands out
    this.depthPic(X0, Y0, S, t.deep, 0.66, 0.55, 4.6)(c);
    yield; this.edges(c, X0, Y0, t, sharp, S, r, wob, a, e, b, f); yield;
    c.globalCompositeOperation = 'source-over';
    this.under(c, t, a, e, b, f, S);
    this.cover(c, t, a, e, b, f, S);
  },
  // a lit band along the edges that face the light, a shaded one along the others
  edges(c, X0, Y0, t, sharp, S, r, wob, a, e, b, f) {
    const cv = this.tmp(c.canvas.width, c.canvas.height, 0), q = cv.getContext('2d'), M = c.getTransform();
    for (const [dx, dy, col, al] of [[2.4, 3, tTint(t.stone || t.col, 0.45), 0.5], [-2.6, -4, t.deep, 0.5], [-5.5, -8, t.deep, 0.26]]) {
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cv.width, cv.height);
      q.setTransform(M); this.outline(q, a, e, b, f, S, r, wob); q.fillStyle = col; q.fill();
      q.globalCompositeOperation = 'destination-out'; q.translate(dx, dy); this.outline(q, a - 1, e - 1, b + 1, f + 1, S, r, wob); q.fillStyle = '#000'; q.fill();
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = al; c.drawImage(cv, 0, 0); c.restore();
    }
  },
  body(c, t, a, e, b, f, S) {
    const x0 = a * T, x1 = (b + 1) * T, y0 = e * T, y1 = (f + 1) * T, kind = t.body, lt = tTint(t.col, 0.2), dk = t.col2;
    const each = (nx, ny, fn) => { for (let y = Math.floor(e / ny) * ny - ny; y <= f + ny; y += ny) for (let x = Math.floor(a / nx) * nx - nx; x <= b + nx; x += nx) fn(x * T, y * T, hash(x * 13 + 7, y * 17 + 3), x, y); };
    // big soft patches of lighter and darker ground, whatever it is made of
    each(3, 2, (x, y, h) => { c.fillStyle = h & 1 ? rgbaOf(lt, 0.2) : rgbaOf(hexOf(dk), 0.3); c.beginPath(); c.ellipse(x + h % 90, y + (h >>> 7) % 60, 40 + (h >>> 5) % 50, 14 + (h >>> 9) % 18, ((h >>> 12) % 10 - 5) * 0.05, 0, Math.PI * 2); c.fill(); });
    if (TERRAIN_BODIES[kind]) TERRAIN_BODIES[kind](c, t, each, [x0, y0, x1, y1]);
    else if (kind === 'earth' || kind === 'sand') {
      // layers laid down one on the other
      for (let k = Math.floor(y0 / 34); k <= Math.ceil(y1 / 34); k++) {
        const h = hash(k, 977), y = k * 34 + h % 16, w = 3 + (h >>> 5) % 8, up = X => Math.sin(X * 0.011 + k * 1.7) * 9 + Math.sin(X * 0.037 + k) * 3.2;
        c.beginPath(); for (let X = x0 - 20; X <= x1 + 20; X += 14) c.lineTo(X, y + up(X)); for (let X = x1 + 20; X >= x0 - 20; X -= 14) c.lineTo(X, y + w + up(X) + Math.sin(X * 0.05 + k * 3) * 2.2); c.closePath();
        c.fillStyle = h & 64 ? rgbaOf(lt, 0.34) : rgbaOf(hexOf(dk), 0.45); c.fill();
      }
      // crumbs
      each(1, 1, (x, y, h) => { for (let i = 0; i < 4; i++) { const q = hash(h & 0xffff, i); c.fillStyle = q & 1 ? rgbaOf(lt, 0.55) : rgbaOf(hexOf(dk), 0.7); c.beginPath(); c.ellipse(x + q % 30, y + (q >>> 6) % 30, 0.8 + (q >>> 12) % 3 * 0.6, 0.7 + (q >>> 15) % 2 * 0.5, 0, 0, Math.PI * 2); c.fill(); } });
      if (kind === 'earth') {
        each(2, 2, (x, y, h) => { if (h % 3) this.pebble(c, x + 6 + (h >>> 4) % 44, y + 6 + (h >>> 9) % 44, 3.4 + (h >>> 14) % 6, t.stone, h, t); });
        // now and then something buried: a bone, a shell, a gem, an old boot of a root
        each(9, 7, (x, y, h) => this.buried(c, x + 20 + h % 200, y + 20 + (h >>> 8) % 150, h, t));
      } else each(3, 2, (x, y, h) => { if (h % 4 === 0) this.pebble(c, x + 8 + h % 60, y + 8 + (h >>> 8) % 40, 2.4 + (h >>> 14) % 4, t.stone, h, t); });
    } else if (kind === 'rock') {
      // faces of rock: big blocky facets, each with a lit top-left and a dark crack under it
      each(2, 1.5, (x, y, h) => {
        const ox = ((Math.round(y / T / 1.5) & 1) * 30), X = x + ox + h % 12, Y = y + (h >>> 4) % 10, w = 46 + (h >>> 7) % 20, hh = 32 + (h >>> 11) % 14, j = i => ((h >>> (i * 3)) % 9) - 4;
        const P = [[X + 8 + j(1), Y + j(2)], [X + w * 0.6, Y - 3 + j(3)], [X + w + j(4), Y + 8 + j(5)], [X + w - 3 + j(6), Y + hh * 0.7], [X + w * 0.55 + j(7), Y + hh + j(1)], [X + 4 + j(3), Y + hh * 0.78]];
        const face = (dx, dy) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy))); c.closePath(); };
        face(1.5, 2.5); c.fillStyle = rgbaOf(hexOf(dk), 0.85); c.fill();
        face(0, 0); c.fillStyle = h & 2 ? tMix(t.col, t.stone, 0.3) : h & 4 ? tMix(t.col, t.col2, 0.25) : t.col; c.fill();
        c.strokeStyle = rgbaOf(hexOf(tTint(t.stone, 0.3)), 0.55); c.lineWidth = 1.5; c.beginPath(); c.moveTo(P[5][0] + 1, P[5][1]); c.lineTo(P[0][0] + 1, P[0][1] + 1); c.lineTo(P[1][0], P[1][1] + 1); c.lineTo(P[2][0] - 2, P[2][1] + 0.5); c.stroke();
        c.strokeStyle = rgbaOf(hexOf(dk), 0.5); c.lineWidth = 1.2; c.beginPath(); c.moveTo(X + w * 0.4 + j(2), Y + 8); c.lineTo(X + w * 0.5 + j(4), Y + hh * 0.45); c.lineTo(X + w * 0.42 + j(5), Y + hh * 0.7); if (h & 8) c.stroke();
        for (let i = 0; i < 3; i++) { c.fillStyle = rgbaOf(hexOf(dk), 0.4); circleOn(c, X + 10 + ((h >>> (i * 4)) % 34), Y + 8 + ((h >>> (i * 5)) % 20), 0.8 + ((h >>> i) % 3) * 0.4); c.fill(); }
      });
    } else if (kind === 'ice') {
      each(2, 1, (x, y, h) => { c.fillStyle = rgbaOf(hexOf(tTint(t.stone, 0.4)), 0.14 + (h % 5) * 0.03); c.beginPath(); c.moveTo(x + h % 40, y); c.lineTo(x + 24 + h % 40, y); c.lineTo(x + 4 + h % 40, y + 46); c.lineTo(x - 14 + h % 40, y + 46); c.closePath(); c.fill(); });
      each(2, 2, (x, y, h) => { const X = x + h % 50, Y = y + (h >>> 6) % 50; c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 9, Y + 12); c.lineTo(X + 5, Y + 22); c.moveTo(X + 9, Y + 12); c.lineTo(X + 20, Y + 15); if (h & 1) c.stroke(); c.fillStyle = 'rgba(255,255,255,0.5)'; circleOn(c, X + 20, Y + 30, 1.6 + (h >>> 9) % 3 * 0.6); c.fill(); });
    } else if (kind === 'candy') {
      each(2, 1, (x, y, h, tx, ty) => { const yy = y + 15; c.fillStyle = rgbaOf(hexOf(ty & 1 ? tTint(t.col, 0.3) : dk), 0.55); c.beginPath(); for (let X = x - 2; X <= x + 62; X += 8) c.lineTo(X, yy + Math.sin(X * 0.04) * 4); for (let X = x + 62; X >= x - 2; X -= 8) c.lineTo(X, yy + 10 + Math.sin(X * 0.04) * 4); c.closePath(); c.fill(); });
      each(1, 1, (x, y, h) => { if (h % 3) return; const q = t.flowers; c.save(); c.translate(x + h % 26, y + (h >>> 6) % 26); c.rotate(h % 6); c.fillStyle = q[(h >>> 9) % q.length]; rrOn(c, -4, -1.4, 8, 2.8, 1.4); c.fill(); c.restore(); });
    } else if (kind === 'wood') {
      for (let y = Math.floor(e / 1) * T; y < y1; y += 15) { const k = y / 15; for (let x = Math.floor(x0 / 90) * 90 - 90 + (k & 1) * 45; x < x1; x += 90) { const h = hash(x / 45, k); c.fillStyle = tMix(t.col, h & 1 ? t.stone : t.col2, 0.12 + (h >>> 3) % 4 * 0.09); c.fillRect(x + 0.6, y + 0.6, 88.8, 13.8); c.strokeStyle = rgbaOf(hexOf(dk), 0.5); c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 2; i++) { const yy = y + 4 + i * 5; c.moveTo(x + 4, yy); c.quadraticCurveTo(x + 40, yy + ((h >>> i) % 5) - 2, x + 86, yy); } c.stroke(); c.fillStyle = rgbaOf(hexOf(t.deep), 0.6); circleOn(c, x + 4.5, y + 7.5, 1.1); c.fill(); circleOn(c, x + 85.5, y + 7.5, 1.1); c.fill(); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x + 1, y + 1, 88, 1.4); } }
    } else if (kind === 'blocks') {
      // hewn stone laid in courses, each block bevelled, some cracked, now and then a carved one (t.carve = its colour)
      c.fillStyle = rgbaOf(hexOf(t.deep), 0.8); c.fillRect(x0 - 60, y0 - T, x1 - x0 + 120, y1 - y0 + 2 * T); // (the joints, all in one: block by block leaves thin lines between them)
      for (let ty = e - 1; ty <= f + 1; ty++) for (let k = Math.floor(a / 2) - 1; k <= Math.ceil(b / 2) + 1; k++) {
        const h = hash(k * 11 + 3, ty * 29 + 5), X0 = k * 60 + (ty & 1) * 30, Y = ty * T, parts = h % 5 === 0 ? [[0, 30], [30, 30]] : h % 5 === 1 ? [[0, 22], [22, 38]] : [[0, 60]];
        parts.forEach(([dx, w], i) => {
          const q = hash(h & 0xffff, i + 2), X = X0 + dx + 0.8, A = w - 1.6, B = T - 1.6, col = q % 7 === 0 ? tMix(t.col, t.stone, 0.42) : tMix(t.col, q & 8 ? t.stone : t.col2, (q >>> 4) % 4 * 0.13);
          c.fillStyle = col; rrOn(c, X, Y + 0.8, A, B, 3); c.fill();
          c.fillStyle = rgbaOf(hexOf(tTint(t.stone, 0.35)), 0.5); rrOn(c, X + 1.5, Y + 1.4, A - 3, 2, 1); c.fill(); c.fillRect(X + A - 2.2, Y + 4, 1.2, B - 8); c.fillStyle = rgbaOf(hexOf(t.deep), 0.34); rrOn(c, X + 1, Y + B - 2.6, A - 2, 3, 1.4); c.fill(); c.fillRect(X + 0.6, Y + 3, 1.8, B - 6);
          for (let j = 0; j < 4; j++) { c.fillStyle = (q >>> j) & 1 ? 'rgba(255,255,255,0.1)' : rgbaOf(hexOf(t.deep), 0.2); circleOn(c, X + 3 + (q >>> (j * 3)) % Math.max(1, Math.floor(A - 6)), Y + 6 + (q >>> (j * 4)) % 18, 0.8 + (q >>> j) % 3 * 0.5); c.fill(); }
          if (q % 9 === 2) { c.strokeStyle = rgbaOf(hexOf(t.deep), 0.55); c.lineWidth = 1.1; c.beginPath(); c.moveTo(X + A * 0.3, Y + 1); c.lineTo(X + A * 0.42, Y + 11); c.lineTo(X + A * 0.34, Y + 18); c.lineTo(X + A * 0.46, Y + 28); c.stroke(); }
          if (t.carve && w > 50 && q % 6 === 0) { const cx = X + A / 2, cy = Y + 15; c.lineWidth = 2; for (const [o, cc] of [[1, rgbaOf(hexOf(t.deep), 0.7)], [0, t.carve]]) { c.strokeStyle = cc; c.beginPath(); if (q & 64) { for (let u = 0; u < 9; u += 0.4) c.lineTo(cx + Math.cos(u) * u * 1.05, cy + o + Math.sin(u) * u * 0.95); } else { c.moveTo(cx - 18, cy + o + 7); for (const [x2, y2] of [[-18, -7], [-6, -7], [-6, 3], [6, 3], [6, -7], [18, -7], [18, 7]]) c.lineTo(cx + x2, cy + o + y2); } c.stroke(); } }
        });
      }
    } else if (kind === 'metal') {
      each(2, 2, (x, y, h) => { c.fillStyle = tMix(t.col, h & 1 ? t.stone : t.col2, 0.12 + (h >>> 3) % 3 * 0.1); rrOn(c, x + 1, y + 1, 58, 58, 3); c.fill(); c.strokeStyle = rgbaOf(hexOf(t.deep), 0.55); c.lineWidth = 1.6; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x + 4, y + 2.2, 52, 1.6); for (const [i, j] of [[6, 6], [54, 6], [6, 54], [54, 54]]) { c.fillStyle = rgbaOf(hexOf(t.deep), 0.6); circleOn(c, x + i, y + j + 0.8, 2.1); c.fill(); c.fillStyle = t.stone; circleOn(c, x + i, y + j, 1.8); c.fill(); } if (h % 5 === 0) for (let i = 0; i < 4; i++) { c.fillStyle = rgbaOf(hexOf(t.deep), 0.6); rrOn(c, x + 16, y + 18 + i * 7, 28, 3, 1.5); c.fill(); } });
    }
  },
  pebble(c, x, y, r, col, h, t) {
    c.save(); c.translate(x, y); c.rotate(((h >>> 3) % 9 - 4) * 0.12);
    c.fillStyle = rgbaOf(hexOf(t.deep), 0.4); c.beginPath(); c.ellipse(0.8, 1.8, r * 1.08, r * 0.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = tMix(col, t.col, 0.18 + (h >>> 7) % 4 * 0.12); c.beginPath(); c.ellipse(0, 0, r, r * 0.74, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.24)'; c.beginPath(); c.ellipse(-r * 0.25, -r * 0.28, r * 0.55, r * 0.26, -0.2, 0, Math.PI * 2); c.fill();
    c.restore();
  },
  buried(c, x, y, h, t) {
    c.save(); c.translate(x, y); c.rotate(((h >>> 3) % 20 - 10) * 0.07);
    const w = rgbaOf(hexOf(tMix('#fff3dc', t.col, 0.22)), 0.95), k = (h >>> 12) % 5;
    if (k === 0) { c.strokeStyle = w; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.stroke(); c.fillStyle = w; for (const s of [-1, 1]) { circleOn(c, s * 11, -2.4, 3); c.fill(); circleOn(c, s * 11, 2.4, 3); c.fill(); } }
    else if (k === 1) { c.strokeStyle = w; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < 30; i++) { const a = i * 0.42, r = 1 + i * 0.36; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); }
    else if (k === 2) { for (const [dx, s, col] of [[-6, 0.8, '#8fd8ff'], [2, 1.15, '#b99cff'], [9, 0.7, '#7ff0c8']]) { c.fillStyle = tMix(col, t.col, 0.2); c.beginPath(); c.moveTo(dx - 4 * s, 7); c.lineTo(dx - 4 * s, -4 * s); c.lineTo(dx, -11 * s); c.lineTo(dx + 4 * s, -4 * s); c.lineTo(dx + 4 * s, 7); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.moveTo(dx - 4 * s, 7); c.lineTo(dx - 4 * s, -4 * s); c.lineTo(dx, -11 * s); c.lineTo(dx - 0.6 * s, 7); c.closePath(); c.fill(); } }
    else if (k === 3) { c.fillStyle = w; c.beginPath(); c.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2); c.fill(); c.fillRect(-6, 5, 10, 6); c.fillStyle = t.deep; circleOn(c, -4, 0, 2.6); c.fill(); circleOn(c, 4, 0, 2.6); c.fill(); c.fillRect(-0.7, 3.6, 1.6, 2.4); for (let i = 0; i < 3; i++) c.fillRect(-4 + i * 3, 8, 0.9, 3); }
    c.restore();
  },
  // what hangs from ceilings and creeps down the sides
  under(c, t, a, e, b, f, S) {
    if (!t.under) return;
    for (let y = e; y <= f; y++) for (let x = a; x <= b; x++) {
      if (!S(x, y)) continue;
      const X = x * T, Y = (y + 1) * T, h = hash(x * 7 + 1, y * 3 + 9);
      if (!S(x, y + 1)) for (let i = 0; i < 3; i++) {
        const q = hash(h & 0xffff, i + 5), bx = X + 4 + i * 9 + q % 6, len = 4 + (q >>> 5) % 12;
        if (t.under === 'roots') { if (q % 5 < 3) { c.strokeStyle = q & 32 ? t.col2 : tMix(t.col2, t.deep, 0.4); c.lineWidth = 1.7; c.beginPath(); c.moveTo(bx, Y - 2); c.quadraticCurveTo(bx + ((q >>> 9) % 7) - 3, Y + len * 0.6, bx + ((q >>> 12) % 9) - 4, Y + len); c.stroke(); } }
        else if (t.under === 'icicles') { if (q % 4) { c.fillStyle = tMix(t.grass2, '#ffffff', 0.3); c.beginPath(); c.moveTo(bx - 3, Y - 1); c.lineTo(bx + 3, Y - 1); c.lineTo(bx + 0.4, Y + len * 1.2); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(bx - 2, Y - 1); c.lineTo(bx - 0.4, Y - 1); c.lineTo(bx + 0.2, Y + len * 0.9); c.closePath(); c.fill(); } }
        else if (t.under === 'drips') { c.fillStyle = tMix(t.col2, t.deep, 0.2); c.beginPath(); c.moveTo(bx - 5, Y - 1.5); c.quadraticCurveTo(bx - 1.4, Y + 1, bx, Y + len * 0.9); c.quadraticCurveTo(bx + 1.4, Y + 1, bx + 5, Y - 1.5); c.closePath(); c.fill(); }
        else if (t.under === 'moss') { if (q % 3 === 0) { c.strokeStyle = '#5f8a57'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx, Y - 2); c.quadraticCurveTo(bx + 1, Y + len * 0.6, bx - 1, Y + len); c.stroke(); c.fillStyle = '#7fae62'; circleOn(c, bx - 1, Y + len, 1.5); c.fill(); circleOn(c, bx + 1, Y + len * 0.5, 1.3); c.fill(); } }
      }
    }
  },
  // the cover on every open top
  cover(c, t, a, e, b, f, S) {
    if (t.top === 'none') return;
    for (let y = e; y <= f + 1; y++) for (let x = a; x <= b; x++) {
      if (!S(x, y) || S(x, y - 1) || '^sw'.includes(tile(x, y - 1)) && t.top !== 'slab') continue;
      let x2 = x; while (x2 < b && S(x2 + 1, y) && !S(x2 + 1, y - 1)) x2++;
      const openL = !S(x - 1, y), openR = !S(x2 + 1, y), wallL = S(x - 1, y - 1), wallR = S(x2 + 1, y - 1);
      this.strip(c, t, x * T - (openL ? 2.5 : 0), (x2 + 1) * T + (openR ? 2.5 : 0), y * T, openL, openR, wallL, wallR);
      x = x2;
    }
  },
  strip(c, t, X0, X1, Y, openL, openR) {
    const kind = t.top, lt = tTint(t.grass, 0.3), dk = t.grass2, wave = (X, k) => Math.sin(X * 0.09 + k) * 1.3 + Math.sin(X * 0.23 + k * 2.1) * 1.1;
    if (kind === 'slab') {
      // a worn paving course: stones of uneven length with a lit lip
      for (let k = Math.floor(X0 / 34); k <= X1 / 34; k++) { const h = hash(k, Y), a = Math.max(X0, k * 34 + h % 7), b = Math.min(X1, (k + 1) * 34 + hash(k + 1, Y) % 7); if (b - a < 2) continue; c.fillStyle = tMix(t.grass, t.grass2, 0.1 + h % 4 * 0.12); rrOn(c, a + 0.5, Y - 0.5, b - a - 1, 9, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(a + 2, Y, b - a - 4, 1.6); c.fillStyle = rgbaOf(hexOf(t.deep), 0.35); c.fillRect(a + 1, Y + 7.4, b - a - 2, 2.2); }
      return;
    }
    const deepY = kind === 'grass' ? 8 : kind === 'moss' ? 5 : 9, drip = kind === 'grass' ? 5 : kind === 'icing' ? 11 : kind === 'moss' ? 6 : 4;
    const hem = (X, k) => { const i = Math.floor(X / 11), h = hash(i + k * 91, Y), u = (X / 11 - i), hump = Math.sin(u * Math.PI); return deepY + hump * (2 + (h % 10) / 10 * drip) + wave(X, k) * 0.5; };
    const band = (k, off, up) => {
      c.beginPath(); c.moveTo(X0, Y + 3);
      if (openL) c.quadraticCurveTo(X0 - 0.5, Y - up, X0 + 5, Y - up); else c.lineTo(X0, Y - up);
      for (let X = X0 + (openL ? 5 : 0); X <= X1 - (openR ? 5 : 0); X += 6) c.lineTo(X, Y - up + (kind === 'grass' ? 0 : wave(X, 0) * 0.35));
      if (openR) { c.lineTo(X1 - 5, Y - up); c.quadraticCurveTo(X1 + 0.5, Y - up, X1, Y + 3); } else c.lineTo(X1, Y - up);
      for (let X = X1; X >= X0; X -= 2.2) c.lineTo(X, Y + hem(X, k) - off);
      c.lineTo(X0, Y + hem(X0, k) - off); c.closePath();
    };
    // its shadow on the ground under it, the cover's dark hem, its body, its lit top
    c.fillStyle = rgbaOf(hexOf(t.deep), 0.34); band(1, -4, 0); c.fill();
    c.fillStyle = dk; band(1, 0, 1.4); c.fill();
    c.fillStyle = tMix(t.grass, dk, 0.35); band(2, 3, 1.4); c.fill();
    c.fillStyle = t.grass; band(3, 5.5, 1.6); c.fill();
    c.fillStyle = lt; c.globalAlpha = 0.85; rrOn(c, X0 + (openL ? 3 : 0), Y - 1.7, X1 - X0 - (openL ? 3 : 0) - (openR ? 3 : 0), 2.1, 1); c.fill(); c.globalAlpha = 1;
    if (kind === 'snow' || kind === 'sand' || kind === 'icing') {
      for (let k = Math.floor(X0 / 16); k * 16 < X1; k++) { const h = hash(k, Y + 3), X = k * 16 + h % 14; if (X < X0 + 4 || X > X1 - 4) continue; c.fillStyle = kind === 'icing' ? t.flowers[h % t.flowers.length] : h & 1 ? 'rgba(255,255,255,0.8)' : rgbaOf(hexOf(dk), 0.6); if (kind === 'icing') { c.save(); c.translate(X, Y + 3); c.rotate(h % 5); rrOn(c, -3, -1, 6, 2, 1); c.fill(); c.restore(); } else { c.beginPath(); c.ellipse(X, Y + 2 + (h >>> 6) % 4, 1 + (h >>> 9) % 3, 0.8, 0, 0, Math.PI * 2); c.fill(); } }
      if (kind === 'snow') for (let k = Math.floor(X0 / 46); k * 46 < X1; k++) { const h = hash(k, Y + 11), X = k * 46 + h % 30, w = 9 + (h >>> 6) % 10; if (X - w < X0 + 2 || X + w > X1 - 2) continue; c.fillStyle = dk; c.beginPath(); c.ellipse(X, Y + 0.4, w, 4.2 + h % 3, 0, Math.PI, 0); c.fill(); c.fillStyle = t.grass; c.beginPath(); c.ellipse(X - 1, Y + 0.2, w - 1.6, 3.4 + h % 3, 0, Math.PI, 0); c.fill(); }
      return;
    }
    // blades: three rows, dark behind, light in front, leaning with the slope of the noise
    const tall = kind === 'moss' ? 0.45 : t.mown ? 0.55 : 1;
    for (let row = 0; row < 3; row++) {
      const cols = [dk, tMix(t.grass, dk, 0.3), row === 2 ? lt : t.grass], step = 3.4;
      for (let k = Math.floor(X0 / step); k * step < X1; k++) {
        const h = hash(k * 3 + row, Y + 17), X = k * step + (h % 5) * 0.6, edge = Math.min(X - X0, X1 - X); if (edge < 2 || h % 7 === 0) continue;
        const L = (3 + (h >>> 4) % 5 + (row === 0 ? 2.5 : 0)) * tall * (0.7 + 0.5 * Math.sin(X * 0.045 + row)), lean = Math.sin(X * 0.03 + row * 2) * 2.4 + ((h >>> 8) % 5 - 2) * 0.8;
        c.fillStyle = cols[(h >>> 11) % 3 === 0 ? 0 : 1 + (h & 1)]; c.beginPath(); c.moveTo(X - 1.3, Y + 1); c.quadraticCurveTo(X - 0.6 + lean * 0.3, Y - L * 0.55, X + lean, Y - Math.max(1.5, L)); c.quadraticCurveTo(X + 0.9 + lean * 0.3, Y - L * 0.4, X + 1.5, Y + 1); c.closePath(); c.fill();
      }
    }
    // flowers, clover, toadstools
    if (kind === 'grass' && t.flowers.length) for (let k = Math.floor(X0 / 23); k * 23 < X1; k++) {
      const h = hash(k * 5 + 2, Y + 31), X = k * 23 + h % 17; if (X < X0 + 7 || X > X1 - 7) continue;
      const pick = (h >>> 6) % 9, col = t.flowers[(h >>> 10) % t.flowers.length];
      if (pick < 3) { const sH = 4 + (h >>> 13) % 5; c.strokeStyle = dk; c.lineWidth = 1.1; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 0.6, Y - sH * 0.5, X + 0.4, Y - sH); c.stroke(); c.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + h; circleOn(c, X + 0.4 + Math.cos(a) * 1.9, Y - sH + Math.sin(a) * 1.9, 1.35); c.fill(); } c.fillStyle = col === '#ffd447' ? '#e08a2c' : '#ffc53d'; circleOn(c, X + 0.4, Y - sH, 1.15); c.fill(); }
      else if (pick === 3) { c.fillStyle = dk; for (let i = 0; i < 3; i++) { circleOn(c, X + i * 3 - 3, Y - 1.8 - (i & 1) * 1.4, 1.7); c.fill(); } }
      else if (pick === 4 && !t.mown && h % 3 === 0) { c.fillStyle = '#f7ead2'; rrOn(c, X - 1.4, Y - 5, 2.8, 5.6, 1.2); c.fill(); c.fillStyle = '#d9503f'; c.beginPath(); c.ellipse(X, Y - 4.6, 5, 3.9, 0, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = '#fff3e4'; circleOn(c, X - 1.8, Y - 6.2, 0.9); c.fill(); circleOn(c, X + 1.6, Y - 5.6, 0.7); c.fill(); }
    }
  },

  // ----- the wall behind (def.back)
  backAt(x, y) { const b = G.level.def.back, r = b && b[clamp(y, 0, b.length - 1)]; const ch = r && r[clamp(x, 0, r.length - 1)]; return ch && ch !== '.' && ch !== ' ' ? ch : ''; },
  drawBack() { if (G.level.def.back && !artPlain()) this.draw(true); },
  // the inside of a piece, in steps where its painter has any (js/quill-land.js)
  *bodySteps(c, t, a, e, b, f, S) { this.body(c, t, a, e, b, f, S); },
  *paintBack(c, X0, Y0) {
    const B = (x, y) => !!this.backAt(x, y), a = X0 - 2, b = X0 + this.CW + 1, e = Y0 - 2, f = Y0 + this.CH + 1, kinds = new Set();
    for (let y = e; y <= f; y++) for (let x = a; x <= b; x++) { const k = this.backAt(x, y); if (k) kinds.add(k); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const k of kinds) {
      const t0 = this.look(TERRAIN_BACKS[k] || undefined), t = Object.assign({}, t0, { col: tMix(t0.col, t0.deep, 0.52), col2: tMix(t0.col2, t0.deep, 0.62), stone: tMix(t0.stone || t0.col, t0.deep, 0.5) });
      for (const n of ['col', 'col2', 'stone']) t[n] = hexOf(t[n]);
      c.save(); this.outline(c, a, e, b, f, (x, y) => this.backAt(x, y) === k, 8, 1.5); c.clip();
      c.fillStyle = t.col; c.fillRect(a * T, e * T, (b - a + 1) * T, (f - e + 1) * T);
      yield* this.bodySteps(c, t, a, e, b, f, B); c.restore();
      // it falls into shadow just inside its rim
      const dk = hexOf(t0.deep); for (let y = e; y <= f; y++) for (let x = a; x <= b; x++) if (this.backAt(x, y)) for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (!this.backAt(x + dx, y + dy)) {
        const X = x * T, Y = y * T, D = 15, x2 = dx > 0 ? X + T - D : X, y2 = dy > 0 ? Y + T - D : Y, g = c.createLinearGradient(dx > 0 ? X + T : X, dy > 0 ? Y + T : Y, dx > 0 ? X + T - D : dx < 0 ? X + D : X, dy > 0 ? Y + T - D : dy < 0 ? Y + D : Y);
        g.addColorStop(0, rgbaOf(dk, 0.7)); g.addColorStop(1, rgbaOf(dk, 0)); c.fillStyle = g; c.fillRect(x2, y2, dx ? D : T + 0.4, dy ? D : T + 0.4);
      }
      yield;
    }
  },

  // ----- live: tall tufts that sway, and part when a hero runs through them
  live() {
    if (G.level.def.noTiles) return;
    if (artPlain() || stoneLook()) return;
    const t = this.look(); if ((t.top !== 'grass' && !t.by) || t.mown) return;
    const V = Cam.view(), clock = reduceMotion ? 0 : G.clock, x0 = Math.floor(V.x / T), x1 = Math.ceil((V.x + V.w) / T), y0 = Math.max(1, Math.floor(V.y / T)), y1 = Math.min((G.level.rows || ROWS) - 1, Math.ceil((V.y + V.h) / T));
    const cols = [t.grass2, tMix(t.grass, t.grass2, 0.4), t.grass];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const h = hash(x * 31 + 5, y * 7 + 2); if (h % 5 || !this.solid(x, y) || tile(x, y - 1) !== '.' || (t.by && this.zone(t, Math.floor(x / this.CW)).top !== 'grass')) continue;
      const X = x * T + 6 + (h >>> 5) % 18, Y = y * T;
      let push = 0; for (const p of G.players) if (p.alive) { const d = X - (p.x + p.w / 2); if (Math.abs(d) < 20 && Math.abs(p.y + p.h - Y) < 14) push += (d >= 0 ? 1 : -1) * (1 - Math.abs(d) / 20) * 9; }
      const sway = Math.sin(clock * 1.7 + X * 0.03) * 1.8 + Math.sin(clock * 3.1 + X * 0.11) * 0.7 + push;
      for (let i = 0; i < 5; i++) { const L = 8 + ((h >>> (i * 3)) % 6), dx = (i - 2) * 2.1, lean = (i - 2) * 1.7 + sway; ctx.fillStyle = cols[(i + (h >>> 9)) % 3]; ctx.beginPath(); ctx.moveTo(X + dx - 1.4, Y + 1); ctx.quadraticCurveTo(X + dx + lean * 0.25, Y - L * 0.6, X + dx + lean, Y - L); ctx.quadraticCurveTo(X + dx + 1 + lean * 0.2, Y - L * 0.4, X + dx + 1.5, Y + 1); ctx.closePath(); ctx.fill(); }
    }
  },
};
Pictures.stores.push(() => { let n = 0; for (const ch of Terra.map.values()) if (ch.cv) n += ch.cv.width * ch.cv.height; return n; });
KEPT.push(() => { for (const ch of Terra.map.values()) Pictures.free(ch.cv); Terra.map.clear(); Terra.painted = 0; Terra.job = null; Terra._spare = []; });
// '#rrggbb' of any colour mixCol / shade / tint gave (they return 'rgb(r,g,b)')
function hexOf(c) { if (c[0] === '#') return c; const m = /(\d+)[^\d]+(\d+)[^\d]+(\d+)/.exec(c); return m ? '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('') : '#808080'; }
// mixes that give '#rrggbb' back, so they can be mixed again
const _tMix = {};
function tMix(a, b, t) { const k = a + b + t; return _tMix[k] || (_tMix[k] = mixHex(hexOf(a), hexOf(b), t)); }
const tTint = (c, t) => tMix(c, '#ffffff', t), tShade = (c, t) => tMix(c, '#141428', t);
