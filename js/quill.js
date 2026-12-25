/* Pip & Bo - Quill: the hand-drawn look (Dec 2026, first tried on World 1).

   Gavyn, 2026-12-23: "more of a hand drawn, very detailed, and a little bit more mature type of look. Still keep the
   cartoony vibe but I want it to feel more real and grown up."

   What makes it: a pen line in warm dark ink that swells and thins, lifts now and then and crosses itself at corners;
   shadows laid in with hatching; paint under it that shows its strokes; earthy colours, with Pip and Bo the brightest
   things in the picture. A level is drawn this way when its def has  drawn: true.  Then
     - Brush's painters (js/brush.js) are the ones of js/quill-brush.js: same names, same calls
     - the ground (js/terrain.js) and the heroes (js/hero.js) are the ones of js/quill-land.js and js/quill-hero.js
     - everything painted through artSprite, Props or Quill.live() goes through Quill.wrap(c): a stand-in for the 2D context
       that puts ink, hatching and earthy colours on whatever plain shapes a painter fills. So old painters work as they are;
       new ones say more with the pen below
   Paint only: nothing in the rules reads any of it.

     Quill.on()                       is the hand-drawn look on right now?
     Quill.with(fn) / without(fn)     run fn with it on / off, whatever level is up (previews)
     Quill.tone('#rrggbb')            the colour as this look's palette has it: earthier, a touch deeper
   The pen (c is any 2D context; seed keeps a drawing the same every time):
     Quill.path(g => { g.moveTo(..); g.quadraticCurveTo(..); g.arc(..); ... })     a shape to use more than once
     Quill.fill(c, path, colour)      paint it
     Quill.ink(c, path, w, col, o)    draw round it: thick on the shadow side, thin or lifted on the lit one.
                                      o: { seed, wob: how unsteady, even: true (same weight all round), over: crossing px }
     Quill.line(c, [x0, y0, x1, y1, ...], w, col, o)   one stroke through these points; o: { a, b: how long it thins at each
                                      end (0..1), wob, seed, smooth: true (a curve through them) }
     Quill.hatch(c, [x, y, w, h], o)  a field of short strokes, inside whatever is clipped. o: { ang, gap, len, w, col, a,
                                      dens: 0..1 or (x, y) => 0..1, seed, bow }
     Quill.dabs(c, [x, y, w, h], cols, n, o)   n strokes of a dry brush. o: { size: [from, to], ang, turn, a, seed }
     Quill.shade(c, path, col, o)     hatching on a shape's shadow side: o: { k: how far it reaches, gap, a, ang, seed }
   Quill.live(fn)                     run fn with the game's ctx wrapped, for things drawn every frame (ink and colour, no
                                      brush marks, so it stays quick) */
'use strict';

const _qRgb = {};
function qRgba(s) { // '#rgb(a)', '#rrggbb(aa)', 'rgb()', 'rgba()' -> [r, g, b, a], or null
  let v = _qRgb[s]; if (v !== undefined) return v; v = null;
  if (typeof s === 'string') {
    if (s[0] === '#') { const h = s.length < 6 ? s.slice(1).replace(/./g, '$&$&') : s.slice(1); if (/^[0-9a-f]{6,8}$/i.test(h)) v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
    else { const m = /^rgba?\(([^)]+)\)/.exec(s); if (m) { const q = m[1].split(/[\s,/]+/).map(Number); if (q.length >= 3 && q.every(Number.isFinite)) v = [q[0], q[1], q[2], q.length > 3 ? q[3] : 1]; } else if (s === 'white') v = [255, 255, 255, 1]; else if (s === 'black') v = [0, 0, 0, 1]; }
  }
  if (Object.keys(_qRgb).length > 4000) for (const k in _qRgb) delete _qRgb[k];
  return (_qRgb[s] = v);
}

// a mix of two colours, in 32 steps, so the store of them stays small
const qMix = (a, b, t) => tMix(a, b, Math.round(clamp(t, 0, 1) * 32) / 32);

// a path that remembers its points, so the pen can follow it. k marks the corners (1) from the points of a curve (0)
class QuillPath {
  constructor() { this.s = []; this.p = null; }
  _new(x, y) { this.p = { q: [x, y], k: [1], z: false }; this.s.push(this.p); }
  _add(x, y, k) { const q = this.p.q, n = q.length; if (Math.abs(q[n - 2] - x) + Math.abs(q[n - 1] - y) < 1e-3) { if (k) this.p.k[this.p.k.length - 1] = 1; return; } q.push(x, y); this.p.k.push(k); }
  _at() { const q = this.p.q; return [q[q.length - 2], q[q.length - 1]]; }
  _on(x, y) { if (!this.p) this._new(x, y); else if (this.p.z) { const q = this.p.q; this._new(q[0], q[1]); } }
  moveTo(x, y) { this._new(x, y); }
  lineTo(x, y) { if (!this.p) return this._new(x, y); this._on(x, y); this._add(x, y, 1); }
  quadraticCurveTo(a, b, x, y) { this._on(a, b); const [x0, y0] = this._at(), n = clamp(Math.ceil((Math.hypot(a - x0, b - y0) + Math.hypot(x - a, y - b)) / 4), 3, 22); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; this._add(v * v * x0 + 2 * u * v * a + u * u * x, v * v * y0 + 2 * u * v * b + u * u * y, i === n ? 1 : 0); } }
  bezierCurveTo(a, b, d, e, x, y) { this._on(a, b); const [x0, y0] = this._at(), n = clamp(Math.ceil((Math.hypot(a - x0, b - y0) + Math.hypot(d - a, e - b) + Math.hypot(x - d, y - e)) / 4), 4, 26); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; this._add(v * v * v * x0 + 3 * v * v * u * a + 3 * v * u * u * d + u * u * u * x, v * v * v * y0 + 3 * v * v * u * b + 3 * v * u * u * e + u * u * u * y, i === n ? 1 : 0); } }
  ellipse(cx, cy, rx, ry, rot, a0, a1, ccw) {
    let d = a1 - a0; const T2 = Math.PI * 2; if (!ccw) { if (d >= T2) d = T2; else d = ((d % T2) + T2) % T2; } else { if (-d >= T2) d = -T2; else d = -(((-d % T2) + T2) % T2); }
    if (Math.abs(d) > 6.27) d = d < 0 ? -T2 : T2;
    const n = clamp(Math.ceil(Math.abs(d) * Math.sqrt(Math.max(rx, ry)) * 1.9), 4, 64), co = Math.cos(rot), si = Math.sin(rot), whole = Math.abs(d) > 6.27;
    for (let i = 0; i <= n; i++) { const a = a0 + d * i / n, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, x = cx + ex * co - ey * si, y = cy + ex * si + ey * co; if (!i) { if (!this.p || this.p.z || whole && this.p.q.length <= 2) { this._new(x, y); if (whole) this.p.k[0] = 0; } else this._add(x, y, 1); } else this._add(x, y, i === n && !whole ? 1 : 0); }
    if (whole) this.p.z = true;
  }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  arcTo(a, b, x, y, r) {
    if (!this.p) return this._new(a, b); this._on(a, b); const [x0, y0] = this._at(); let ux = x0 - a, uy = y0 - b, vx = x - a, vy = y - b; const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); if (!r || lu < 1e-3 || lv < 1e-3) return this.lineTo(a, b); ux /= lu; uy /= lu; vx /= lv; vy /= lv;
    const half = Math.acos(clamp(ux * vx + uy * vy, -1, 1)) / 2; if (half < 0.01 || half > 1.56) return this.lineTo(a, b); const d = r / Math.tan(half); this._add(a + ux * d, b + uy * d, 0); const n = clamp(Math.ceil(r * 0.7), 3, 12), sx = a + ux * d, sy = b + uy * d, ex = a + vx * d, ey = b + vy * d;
    // (close enough to the arc: a curve that leaves and arrives along the two sides)
    const k = 4 / 3 * Math.tan((3.14159 - 2 * half) / 4) * Math.tan(half); for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t, c1x = sx - ux * d * k, c1y = sy - uy * d * k, c2x = ex - vx * d * k, c2y = ey - vy * d * k; this._add(m * m * m * sx + 3 * m * m * t * c1x + 3 * m * t * t * c2x + t * t * t * ex, m * m * m * sy + 3 * m * m * t * c1y + 3 * m * t * t * c2y + t * t * t * ey, 0); }
  }
  rect(x, y, w, h) { this._new(x, y); this._add(x + w, y, 1); this._add(x + w, y + h, 1); this._add(x, y + h, 1); this.p.z = true; }
  roundRect(x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.lineTo(x + w - r, y); this.quadraticCurveTo(x + w, y, x + w, y + r); this.lineTo(x + w, y + h - r); this.quadraticCurveTo(x + w, y + h, x + w - r, y + h); this.lineTo(x + r, y + h); this.quadraticCurveTo(x, y + h, x, y + h - r); this.lineTo(x, y + r); this.quadraticCurveTo(x, y, x + r, y); this.closePath(); }
  closePath() { if (this.p) this.p.z = true; }
  // its box, and the same path drawn on a context
  box() { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const { q } of this.s) for (let i = 0; i < q.length; i += 2) { if (q[i] < a) a = q[i]; if (q[i] > c) c = q[i]; if (q[i + 1] < b) b = q[i + 1]; if (q[i + 1] > d) d = q[i + 1]; } return [a, b, c - a, d - b]; }
  on(c) { c.beginPath(); for (const { q, z } of this.s) { c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); if (z) c.closePath(); } }
}

const Quill = {
  INK: '#2a1f1a', LIGHT: [0.53, -0.85],   // the light comes from the upper right, as in js/brush.js
  _force: 0, _stamps: new Map(), _tones: {},

  on() { if (this._force) return this._force > 0; const L = G.level; return !!(L && L.def.drawn && G.mode !== 'title'); },
  // do the painters in the background (js/painters.js) paint this level's pictures? A hand-drawn level's, and those of a level with
  // a style of its own that asks for them (def.painted: World 32's comic; its look stays as it is, only the work moves)
  helped() { const L = G.level; return this.on() || !this._force && !!(L && L.def.painted && G.mode !== 'title'); },
  with(fn) { const f = this._force; this._force = 1; try { return fn(); } finally { this._force = f; } },
  without(fn) { const f = this._force; this._force = -1; try { return fn(); } finally { this._force = f; } },
  raw(c) { return c._c || c; },

  // ----- a level opens. A drawn level has a great many pictures to paint, so for its first moments (the card with the controls
  // is up) only some are painted each frame, the far land first, and the level fills in like a page being painted. Until its
  // turn comes a picture is `none`. Inside whole(fn) nothing waits: a picture that is made of others, and the heroes.
  // Tools that step the game by hand (G.manual) get everything at once.
  opens: false, none: Object.assign(document.createElement('canvas'), { width: 1, height: 1, px: 0, py: 0, k: 2 }), _whole: 0, _for: null, _from: 0, _until: 0, _wait: 0, _made: 0,
  whole(fn) { this._whole++; try { return fn(); } finally { this._whole--; } },
  over() { return performance.now() > this._until; },
  waits() { this._wait++; },
  // (On the menus a preview may show the level itself, v.game: a few pictures a frame there too, like the rest of js/previews/preview-core.js.)
  later() { if (PV.paced && !this._whole) { if (performance.now() <= PV.until) return false; return PV.busy = true; } if (!(this.opens || this.scouting) || this._whole || !this.over() || this._made++ < (this.scouting ? 1 : 2)) return false; this._wait++; return true; },
  opening() {   // render() calls this at the start of every frame
    Painters.tick(); const now = performance.now(); if (this._for !== G.level) { this._for = G.level; this._from = now; this.opens = this.on() && !G.manual; this._wait = 1; this._spots = null; }
    if (this.opens && (!this._wait || now - this._from > 6000)) this.opens = false; this._wait = this._made = 0; this._until = now + 26;
  },
  // ----- and then the rest of it, before anybody gets there. The level's own drawing hooks run for a stretch that is not in the
  // picture yet, on a canvas of one pixel, so that they paint what they will need: all the time while the card with the controls
  // is up, one picture every few frames once the two are on their way. render() calls this at its end. (What a hook does
  // besides drawing, such as sparks, it leaves out while Quill.scouting.)
  // Never the hook pictures() here: it walks through the whole level, later rounds and rooms too, and changes it on the way. The
  // painters may do that, they have a copy of the game to themselves. Here it was the game somebody was playing: the race in 14-4
  // started over for ever, 10-1 stood in its last room before it began.
  scouting: false, _spots: null, _sky: false, _n: 0,
  coming(k) { return this.scouting ? 1 : k; },   // how far something has come that fades in later (a dawn): all the way, for a scout
  ahead() {
    Painters.end(); if (Painters.on || this.opens || G.manual || !Cam.on || !G.lmode || (G.mode !== 'ready' && G.mode !== 'play') || !this.on()) return;
    const card = G.mode === 'ready', V = Cam.view(), w = W / Cam.cfg.min, h = H / Cam.cfg.min; if (!card && ++this._n % 8) return;
    if (!this._spots) { this._spots = []; for (let y = 0; y < Cam.mapH(); y += h) for (let x = 0; x < Cam.mapW(); x += w) this._spots.push([x, y]); this._sky = true; }
    let best = this._sky ? 0 : -1, near = this._sky ? 0 : card ? Infinity : 1500; this._spots.forEach(([x, y], i) => { const d = Math.hypot(x + w / 2 - V.x - V.w / 2, y + h / 2 - V.y - V.h / 2); if (d < near) { near = d; best = i; } });
    if (best < 0 || !this._spots.length) return;
    const g = ctx, was = [Cam.x, Cam.y, Cam.z], pen = this._live, [x, y] = this._spots[best]; this._wait = this._made = 0; this._until = performance.now() + (card ? 22 : 0);
    ctx = this.none.getContext('2d'); Cam.x = x; Cam.y = y; Cam.z = Cam.cfg.min; this.scouting = true;
    try { if (this._sky) Backdrop.soon(); else for (const k of ['back', 'draw', 'drawTop']) drawHook(k); } finally { this.scouting = false; ctx = g; [Cam.x, Cam.y, Cam.z] = was; this._live = pen; this.none.width = 1; } // (none is empty again: a speck of colour on it showed as grey boxes in the sky)
    if (!this._wait) { if (this._sky) this._sky = false; else this._spots.splice(best, 1); }
  },

  // ----- colour
  // candy colours become paint: less bright the brighter they were, a little warmer, highlights off white
  tone(col) {
    const was = this._tones[col]; if (was) return was; const v = qRgba(col); if (!v) return col;
    const q = this.toneRgb(v[0], v[1], v[2]), out = v[3] >= 1 ? '#' + q.map(n => n.toString(16).padStart(2, '0')).join('') : `rgba(${q[0]},${q[1]},${q[2]},${v[3]})`;
    return (this._tones[col] = out);
  },
  toneRgb(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = 0.3 * r + 0.59 * g + 0.11 * b, sat = mx ? (mx - mn) / mx : 0;
    const k = 1 - 0.34 * Math.pow(sat, 0.8), dk = 1 - 0.1 * sat * (l / 255);
    if (g >= mx && g > b * 1.15) { const q = clamp((g - Math.max(r, b)) / 70, 0, 1); r += (g - r) * 0.34 * q; b *= 1 - 0.12 * q; }   // (candy green turns to olive)
    let o = [r, g, b].map(v => (l + (v - l) * k) * dk);
    // a glaze of ochre over everything, umber in the darks
    const w = l / 255, gl = [255, 238, 205], um = [44, 32, 30];
    o = o.map((v, i) => { v = v * (1 - 0.13 * w) + v * gl[i] / 255 * 0.13 * w; return v + (um[i] - v) * 0.12 * (1 - w); });
    return o.map(v => clamp(Math.round(v), 0, 255));
  },
  // the ink that goes round a thing of this colour: nearly black, with a little of the colour in it. far = 0..1 paler
  inkOf(col, far = 0) { const v = qRgba(col) || [90, 70, 60, 1], i = [38, 27, 24], k = 0.2; const o = i.map((n, j) => Math.round(n * (1 - k) + v[j] * 0.42 * k + (v[j] - n) * far)); return `rgb(${o[0]},${o[1]},${o[2]})`; },

  // ----- noise: smooth, -1..1, the same for the same seed
  n1(s, x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), h = k => (hash(k + s * 131, (s ^ 0x55) * 57 + 11) % 2001) / 1000 - 1; return h(i) * (1 - u) + h(i + 1) * u; },

  // ----- the pen
  path(fn) { const g = new QuillPath(); fn(g); return g; },
  fill(c, P, col) { P.on(c); c.fillStyle = col; c.fill(); },
  // what of the painter's own space can be seen on the canvas of c: [left, top, right, bottom]. What lies outside is not painted:
  // ground and backdrops are painted in pieces, and most of a pattern falls beside the piece
  sight(c) {
    const m = c.getTransform(), W1 = c.canvas.width, H1 = c.canvas.height, d = m.a * m.d - m.b * m.c; if (Math.abs(d) < 1e-9) return [-1e9, -1e9, 1e9, 1e9]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 4; i++) { const X = (i & 1 ? W1 : 0) - m.e, Y = (i & 2 ? H1 : 0) - m.f, x = (m.d * X - m.c * Y) / d, y = (m.a * Y - m.b * X) / d; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0 - 2, y0 - 2, x1 + 2, y1 + 2];
  },
  // does a stroke along q, w wide, come into view? (V = sight(c); a smooth one may swing out a little past its points)
  seen(V, q, w, smooth) {
    let x0 = q[0], x1 = x0, y0 = q[1], y1 = y0; for (let i = 2; i < q.length; i += 2) { const x = q[i], y = q[i + 1]; if (x < x0) x0 = x; else if (x > x1) x1 = x; if (y < y0) y0 = y; else if (y > y1) y1 = y; }
    const m = w + 1 + (smooth ? (x1 - x0 + y1 - y0) * 0.2 : 0); return x1 + m > V[0] && x0 - m < V[2] && y1 + m > V[1] && y0 - m < V[3];
  },
  _P: new Float64Array(512), _S: new Float32Array(256), _E: new Float32Array(1024),
  _room(n) { if (this._S.length < n) { const k = n * 2; const P = new Float64Array(k * 2); P.set(this._P); this._P = P; this._S = new Float32Array(k); this._E = new Float32Array(k * 4); } },
  // adds a stroke's outline to the current path. pts: [x, y, ...] close together, n of them; side(nx, ny) scales the weight.
  // (it is drawn many thousand times for one level. The noise is n1's, its two neighbours kept from point to point; points that
  // the outline does not need, because it runs straight there to a twentieth of a pixel, are left out)
  ribbon(c, pts, w, o = {}, n = pts.length >> 1) {
    if (n < 2) return; this._room(n); const S = this._S, E = this._E, seed = o.seed || 1, wob = o.wob === undefined ? 0.35 : o.wob, side = o.side; let len = 0; S[0] = 0;
    for (let i = 1; i < n; i++) { const dx = pts[i * 2] - pts[i * 2 - 2], dy = pts[i * 2 + 1] - pts[i * 2 - 1]; len += Math.sqrt(dx * dx + dy * dy); S[i] = len; } if (len < 0.2) return;
    const ta = (o.a === undefined ? 0.22 : o.a) * len, tb = (o.b === undefined ? 0.3 : o.b) * len, fq = 1 / Math.max(7, w * 9), s1 = seed, s2 = seed + 9, s3 = seed + 5, k1 = s1 * 131, k2 = s2 * 131, k3 = s3 * 131, m1 = (s1 ^ 0x55) * 57 + 11, m2 = (s2 ^ 0x55) * 57 + 11, m3 = (s3 ^ 0x55) * 57 + 11;
    let i1 = -1, i2 = -1, i3 = -1, a1 = 0, b1 = 0, a2 = 0, b2 = 0, a3 = 0, b3 = 0; const last = n * 4 - 2;
    for (let i = 0; i < n; i++) {
      const a = i ? i - 1 : 0, b = i < n - 1 ? i + 1 : i; let tx = pts[b * 2] - pts[a * 2], ty = pts[b * 2 + 1] - pts[a * 2 + 1]; const l = Math.sqrt(tx * tx + ty * ty) || 1; tx /= l; ty /= l; const s = S[i];
      let q = s * fq, j = Math.floor(q), f = q - j, u = f * f * (3 - 2 * f); if (j !== i1) { a1 = j === i1 + 1 && i1 >= 0 ? b1 : hash(j + k1, m1) % 2001 / 1000 - 1; b1 = hash(j + 1 + k1, m1) % 2001 / 1000 - 1; i1 = j; }
      const e = Math.min(ta ? Math.min(1, 0.14 + s / ta) : 1, tb ? Math.min(1, 0.1 + (len - s) / tb) : 1); let k = w * 0.5 * e * (0.84 + 0.34 * (a1 * (1 - u) + b1 * u)), d = 0; if (side) k *= side(-ty, tx);
      if (wob) {
        q = s * 0.085; j = Math.floor(q); f = q - j; u = f * f * (3 - 2 * f); if (j !== i2) { a2 = j === i2 + 1 && i2 >= 0 ? b2 : hash(j + k2, m2) % 2001 / 1000 - 1; b2 = hash(j + 1 + k2, m2) % 2001 / 1000 - 1; i2 = j; } d = (a2 * (1 - u) + b2 * u) * wob;
        q = s * 0.31; j = Math.floor(q); f = q - j; u = f * f * (3 - 2 * f); if (j !== i3) { a3 = j === i3 + 1 && i3 >= 0 ? b3 : hash(j + k3, m3) % 2001 / 1000 - 1; b3 = hash(j + 1 + k3, m3) % 2001 / 1000 - 1; i3 = j; } d += (a3 * (1 - u) + b3 * u) * wob * 0.4;
      }
      const x = pts[i * 2] - ty * d, y = pts[i * 2 + 1] + tx * d; E[i * 2] = x - ty * k; E[i * 2 + 1] = y + tx * k; E[last - i * 2] = x + ty * k; E[last - i * 2 + 1] = y - tx * k;
    }
    // out along one side and back along the other. From the last point kept (X, Y) a sleeve reaches out: as long as the next ones
    // stay inside it, a straight line does for them. (No closePath: filling closes it, and closePath gets slower with every
    // stroke that is in the path)
    let X = E[0], Y = E[1], px = X, py = Y, ux = 0, uy = 0, vx = 0, vy = 0, far = -1; c.moveTo(X, Y);
    for (let i = 2; i <= last; i += 2) {
      const x = E[i], y = E[i + 1]; let dx = x - X, dy = y - Y, r = Math.sqrt(dx * dx + dy * dy);
      if (far >= 0 && (r < far || ux * dy - uy * dx < 0 || dx * vy - dy * vx < 0 || dx * (ux + vx) + dy * (uy + vy) < 0)) { c.lineTo(px, py); X = px; Y = py; dx = x - X; dy = y - Y; r = Math.sqrt(dx * dx + dy * dy); far = -1; }
      if (r > 0.05) { const h = 0.05 / r, lx = dx + dy * h, ly = dy - dx * h, hx = dx - dy * h, hy = dy + dx * h; if (far < 0) { ux = lx; uy = ly; vx = hx; vy = hy; } else { if (ux * ly - uy * lx > 0) { ux = lx; uy = ly; } if (hx * vy - hy * vx > 0) { vx = hx; vy = hy; } } far = r; }
      px = x; py = y;
    }
    c.lineTo(px, py);
  },
  // points close enough together for the weight to change along a straight line
  dense(q, step) { const o = [q[0], q[1]]; for (let i = 2; i < q.length; i += 2) { const x0 = q[i - 2], y0 = q[i - 1], x1 = q[i], y1 = q[i + 1], l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.min(60, Math.ceil(l / step))); for (let k = 1; k <= n; k++) o.push(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); } return o; },
  // the same, laid out in _P; gives how many
  lay(q, step) {
    let n = 1; for (let i = 2; i < q.length; i += 2) { const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1]; n += Math.max(1, Math.min(60, Math.ceil(Math.sqrt(dx * dx + dy * dy) / step))); } this._room(n + 1); const P = this._P; let z = 2; P[0] = q[0]; P[1] = q[1];
    for (let i = 2; i < q.length; i += 2) { const x0 = q[i - 2], y0 = q[i - 1], x1 = q[i], y1 = q[i + 1], dx = x1 - x0, dy = y1 - y0, m = Math.max(1, Math.min(60, Math.ceil(Math.sqrt(dx * dx + dy * dy) / step))); for (let k = 1; k <= m; k++) { P[z++] = x0 + dx * k / m; P[z++] = y0 + dy * k / m; } } return z >> 1;
  },
  // a smooth curve through the points
  curve(q, closed) {
    const n = q.length / 2; if (n < 3) return q; const at = i => { i = closed ? (i + n) % n : clamp(i, 0, n - 1); return [q[i * 2], q[i * 2 + 1]]; }, o = [q[0], q[1]];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const [ax, ay] = at(i - 1), [bx, by] = at(i), [cx, cy] = at(i + 1), [dx, dy] = at(i + 2), m = clamp(Math.ceil(Math.hypot(cx - bx, cy - by) / 4), 2, 14); for (let k = 1; k <= m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; o.push(0.5 * (2 * bx + (cx - ax) * t + (2 * ax - 5 * bx + 4 * cx - dx) * t2 + (3 * bx - ax - 3 * cx + dx) * t3), 0.5 * (2 * by + (cy - ay) * t + (2 * ay - 5 * by + 4 * cy - dy) * t2 + (3 * by - ay - 3 * cy + dy) * t3)); } }
    return o;
  },
  line(c, q, w, col, o = {}) { c.fillStyle = col || this.INK; c.beginPath(); const n = this.lay(o.smooth ? this.curve(q) : q, Math.max(2.5, w * 2)); this.ribbon(c, this._P, w, o, n); c.fill(); },
  // many strokes of one colour at once: list of point lists. o.each: filled one by one, which is far cheaper for a few strokes
  // that lie far apart (one path is filled as a mask as large as all of them together); where two cross, a colour that lets
  // light through shows twice
  lines(c, list, w, col, o = {}) { c.fillStyle = col || this.INK; c.beginPath(); const V = this.sight(c), O = Object.assign({}, o), fn = typeof w === 'function', sd = o.seed || 1; for (let i = 0; i < list.length; i++) { const W0 = fn ? w(i) : w; let q = list[i]; if (!this.seen(V, q, W0, o.smooth)) continue; if (o.smooth) q = this.curve(q); O.seed = sd + i * 7; const n = this.lay(q, Math.max(2.5, W0 * 2)); this.ribbon(c, this._P, W0, O, n); if (o.each) { c.fill(); c.beginPath(); } } if (!o.each) c.fill(); },
  ink(c, P, w, col, o = {}) {
    const [lx, ly] = this.LIGHT, seed = o.seed || 1; c.fillStyle = col || this.INK; c.beginPath(); let n = 0;
    for (const { q, k, z } of P.s) {
      const m = k.length; if (m < 2) continue; let area = 0; for (let i = 0; i < m; i++) { const j = (i + 1) % m; area += q[i * 2] * q[j * 2 + 1] - q[j * 2] * q[i * 2 + 1]; }
      const sg = area > 0 ? 1 : -1, side = o.even || !z ? null : (nx, ny) => { const d = (nx * lx + ny * ly) * sg; return clamp(1 + d * 0.52 + (o.lift || 0), 0.3, 1.6); };  // (ribbon's normal points inwards on a clockwise path)
      // cut it where it turns a corner; each piece is a stroke of its own
      const cut = [], turn = i => { const a = (i - 1 + m) % m, b = (i + 1) % m, ux = q[i * 2] - q[a * 2], uy = q[i * 2 + 1] - q[a * 2 + 1], vx = q[b * 2] - q[i * 2], vy = q[b * 2 + 1] - q[i * 2 + 1]; return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)); };
      for (let i = 0; i < m; i++) if (k[i] && (z || i && i < m - 1) && turn(i) > 0.62) cut.push(i);
      const runs = [];
      if (z) { if (!cut.length) { const r = q.slice(); r.push(q[0], q[1], q[2], q[3]); runs.push([r, 1]); } else cut.forEach((a, j) => { const b = cut[(j + 1) % cut.length], r = []; let i = a; do { r.push(q[i * 2], q[i * 2 + 1]); i = (i + 1) % m; } while (i !== b); r.push(q[b * 2], q[b * 2 + 1]); runs.push([r, 0]); }); }
      else { const e = [0, ...cut, m - 1]; for (let j = 0; j + 1 < e.length; j++) runs.push([q.slice(e[j] * 2, e[j + 1] * 2 + 2), 0]); }
      for (const [r, round] of runs) {
        const v = r.length, ov = round ? 0 : o.over === undefined ? Math.min(1.1, w * 0.7) : o.over;
        if (ov && v >= 4) { let dx = r[0] - r[2], dy = r[1] - r[3], l = Math.hypot(dx, dy) || 1; r[0] += dx / l * ov; r[1] += dy / l * ov; dx = r[v - 2] - r[v - 4]; dy = r[v - 1] - r[v - 3]; l = Math.hypot(dx, dy) || 1; r[v - 2] += dx / l * ov; r[v - 1] += dy / l * ov; }
        const m2 = this.lay(r, Math.max(2.5, w * 2.2)); this.ribbon(c, this._P, w, { seed: seed + n++ * 13, wob: o.wob, side, a: round ? 0.06 : 0.12, b: round ? 0.06 : 0.16 }, m2);
      }
    }
    c.fill();
  },
  hatch(c, box, o = {}) {
    const [x, y, w, h] = box, R = Brush.rng(o.seed || 7), ang = o.ang === undefined ? 0.9 : o.ang, gap = o.gap || 4, len = o.len || 14, wd = o.w || 0.8, dens = o.dens === undefined ? 1 : o.dens, fn = typeof dens === 'function', bow = o.bow === undefined ? 0.06 : o.bow;
    const cx = x + w / 2, cy = y + h / 2, r = Math.hypot(w, h) / 2, co = Math.cos(ang), si = Math.sin(ang), ga = c.globalAlpha; c.fillStyle = o.col || this.INK; c.globalAlpha = ga * (o.a === undefined ? 0.6 : o.a); c.beginPath(); const V = this.sight(c);
    for (let v = -r; v < r; v += gap * R(0.8, 1.2)) for (let u = -r + R(-len, 0); u < r; ) {
      const l = len * R(0.6, 1.35), um = u + l / 2, vv = v + R(-0.2, 0.2) * gap, mx = cx + um * co - vv * si, my = cy + um * si + vv * co; u += l * R(0.8, 1.15);
      if (mx < x - l || mx > x + w + l || my < y - l || my > y + h + l) continue; const d = fn ? dens(mx, my) : dens; if (d <= 0.02 || R() > d * 1.5) continue;
      const k = l / 2 * (0.55 + 0.45 * Math.min(1, d * 1.2)), t = wd * (0.35 + 0.65 * d) * R(0.75, 1.2) * 0.5, b = l * bow * R(0.4, 1.4), x0 = mx - co * k, y0 = my - si * k, x1 = mx + co * k, y1 = my + si * k, nx = -si, ny = co; if (mx + l < V[0] || mx - l > V[2] || my + l < V[1] || my - l > V[3]) continue;
      c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * (b + t * 2), my + ny * (b + t * 2), x1, y1); c.quadraticCurveTo(mx + nx * (b - t * 2), my + ny * (b - t * 2), x0, y0);
    }
    c.fill(); c.globalAlpha = ga;
  },
  // ----- the brush
  // the pixels of c's canvas that a box of the painter's own space covers: [left, top, wide, high]
  frame(c, [x, y, w, h]) {
    const m = c.getTransform(), X = [m.a * x + m.c * y, m.a * (x + w) + m.c * y, m.a * x + m.c * (y + h), m.a * (x + w) + m.c * (y + h)], Y = [m.b * x + m.d * y, m.b * (x + w) + m.d * y, m.b * x + m.d * (y + h), m.b * (x + w) + m.d * (y + h)], l = Math.max(0, Math.floor(Math.min(...X) + m.e)), t = Math.max(0, Math.floor(Math.min(...Y) + m.f));
    return [l, t, Math.min(c.canvas.width, Math.ceil(Math.max(...X) + m.e)) - l, Math.min(c.canvas.height, Math.ceil(Math.max(...Y) + m.f)) - t];
  },
  // Paint inside a shape: c = Quill.cut(c, P) gives a loose sheet that lies exactly over c; c = Quill.glue(c) cuts the shape out
  // of it, lays it down and gives c back. The same picture as with save, clip and restore, but a clip makes every single stroke
  // several times as slow. For shapes with many strokes in them (a cliff, a hill, a wall); a small thing is clipped
  cut(c, P) {
    const r = this.raw(c), [x, y, w, h] = this.frame(r, P.box()), g = this.loose(Math.max(1, w), Math.max(1, h)), m = r.getTransform();
    g.setTransform(m.a, m.b, m.c, m.d, m.e - x, m.f - y); g.lineCap = r.lineCap; g.lineJoin = r.lineJoin; g.save(); g._under = { c, r, P, x, y, w, h, ok: w > 0 && h > 0 }; return r === c ? g : this.wrap(g);
  },
  glue(c) {
    const g = this.raw(c), { c: back, r, P, x, y, w, h, ok } = g._under; g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; this.fill(g, P, '#000');
    if (ok) { r.save(); r.setTransform(1, 0, 0, 1, 0, 0); r.drawImage(g.canvas, 0, 0, w, h, x, y, w, h); r.restore(); } this.used(g); return back;
  },
  // loose sheets: loose(w, h) gives the pen of a clean one, at least that big, used(g) puts it back for the next. A canvas that is
  // new or has a new size makes a painter in the background wait for the page when it is laid down, a hundredth of a second each
  // while the page is busy, and a big picture takes a thousand of them. So they are kept, in sizes that go up in steps
  _pile: new Map(),
  loose(w, h) {
    const up = n => { let k = 64; while (k < n) k *= 2; return k > 64 && k * 0.75 >= n ? k * 0.75 : k; }, W1 = up(w), H1 = up(h), g = (this._pile.get(W1 + 'x' + H1) || []).pop();
    if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W1, H1); g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 1; return g; }
    const cv = document.createElement('canvas'); cv.width = W1; cv.height = H1; return cv.getContext('2d');
  },
  used(g) { const { width: w, height: h } = g.canvas, k = w + 'x' + h, l = this._pile.get(k) || []; g._under = null; if (l.length < (w * h > 5e5 ? 1 : 4)) l.push(g); this._pile.set(k, l); },
  // the mark of a dry brush, in one colour
  // (shades that nobody can tell apart share one: painting a new mark takes far longer than using it)
  _near: new Map(),
  near(col) { let n = this._near.get(col); if (!n) { const q = (qRgba(col) || [128, 128, 128, 1]).slice(0, 3).map(k => Math.min(255, Math.round(k / 7) * 7)); n = `rgb(${q[0]},${q[1]},${q[2]})`; if (this._near.size > 4000) this._near.clear(); this._near.set(col, n); } return n; },
  stamp(col, v) {
    col = this.near(col); const key = col + v; let s = this._stamps.get(key); if (s) return s; if (this._stamps.size > 600) this._stamps.clear();
    s = document.createElement('canvas'); s.width = 96; s.height = 36; this.dip(s.getContext('2d'), col, v); this._stamps.set(key, s); return s;
  },
  // (each of the four marks is painted once, in black, and dipped in the colour)
  dip(c, col, v) { c.globalCompositeOperation = 'copy'; c.drawImage(this.mark(v), 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 96, 36); },
  // the same marks for the brush below, fifty to a sheet, { cv, x, y }: a new canvas for each would make a painter in the background
  // wait for the page every time (see loose)
  _inks: new Map(), _trays: [], _dip: null,
  inked(col, v) {
    col = this.near(col); const key = col + v; let s = this._inks.get(key); if (s) return s; if (this._inks.size >= 600) this._inks.clear();
    const n = this._inks.size, t = Math.floor(n / 50), d = this._dip || (this._dip = this.loose(96, 36)), pen = this._trays[t] || (this._trays[t] = this.loose(512, 384));
    this.dip(d, col, v); s = { cv: pen.canvas, x: 1 + n % 5 * 98, y: 1 + Math.floor(n % 50 / 5) * 38 }; pen.clearRect(s.x - 1, s.y - 1, 98, 38); pen.drawImage(d.canvas, 0, 0, 96, 36, s.x, s.y, 96, 36); this._inks.set(key, s); return s;
  },
  mark(v) {
    let s = this._stamps.get(v); if (s) return s; s = document.createElement('canvas'); s.width = 96; s.height = 36; const c = s.getContext('2d'), R = Brush.rng(v * 31 + 5);
    for (let i = 0; i < 30; i++) { const y = 3 + 30 * (i + R(0, 1)) / 30, e = Math.sin((y - 1) / 34 * 3.1416), x0 = 48 - 46 * e * R(0.72, 1), x1 = 48 + 46 * e * R(0.62, 1), g = c.createLinearGradient(x0, 0, x1, 0), a = R(0.25, 0.8); g.addColorStop(0, `rgba(0,0,0,${a * 0.2})`); g.addColorStop(R(0.12, 0.3), `rgba(0,0,0,${a})`); g.addColorStop(R(0.5, 0.8), `rgba(0,0,0,${a * R(0.5, 1)})`); g.addColorStop(1, `rgba(0,0,0,0)`); c.strokeStyle = g; c.lineWidth = R(0.8, 2.4); c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(48, y + R(-2, 2), x1, y + R(-1, 1)); c.stroke(); }
    this._stamps.set(v, s); return s;
  },
  // one mark laid down by hand: c.drawImage(Quill.stamp(col, v), x, y, w, h), only that no painter has to wait for it
  press(c, col, v, x, y, w, h) { if (c.imageSmoothingQuality !== 'low') { c.drawImage(this.stamp(col, v), x, y, w, h); return; } const q = this.inked(col, v); c.drawImage(q.cv, q.x, q.y, 96, 36, x, y, w, h); },
  // a brush for many marks one after the other: dab(x, y, which way, how long, how high to its length, colour, which of the four
  // marks, how strong). It sets the place itself, which is far quicker than save, translate, rotate and restore for each; done()
  // puts the context back. With `box` (all the marks lie in it, [x, y, w, h]) they are painted side by side on a loose sheet
  // that is laid down once at the end: the same picture, but inside a clipped shape five times as fast
  brush(c, box) {
    const m0 = c.getTransform(), V = this.sight(c), ga = c.globalAlpha, s = this; let m = m0, to = null, tray = c.imageSmoothingQuality === 'low', bx = 0, by = 0, bw = 0, bh = 0;
    if (box) {
      [bx, by, bw, bh] = this.frame(c, box); if (bw < 1 || bh < 1) return { dab() {}, done() {} };
      to = c; c = this.loose(bw, bh); tray = true; m = { a: m0.a, b: m0.b, c: m0.c, d: m0.d, e: m0.e - bx, f: m0.f - by };
    }
    return { dab(x, y, a, l, k, col, v, al) { const r = l * 0.55; if (x + r < V[0] || x - r > V[2] || y + r < V[1] || y - r > V[3]) return; const co = Math.cos(a), si = Math.sin(a); c.setTransform(m.a * co + m.c * si, m.b * co + m.d * si, m.c * co - m.a * si, m.d * co - m.b * si, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f); c.globalAlpha = al; if (tray) { const q = s.inked(col, v); c.drawImage(q.cv, q.x, q.y, 96, 36, -l / 2, -l * k / 2, l, l * k); } else c.drawImage(s.stamp(col, v), -l / 2, -l * k / 2, l, l * k); }, done() { if (to) { const g = c; c = to; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(g.canvas, 0, 0, bw, bh, bx, by, bw, bh); s.used(g); } c.setTransform(m0); c.globalAlpha = ga; } };
  },
  dabs(c, box, cols, n, o = {}) {
    const [x, y, w, h] = box, R = Brush.rng(o.seed || 3), sz = o.size || [18, 46], ga = c.globalAlpha, turn = o.turn === undefined ? 0.35 : o.turn;
    if (n < 1) return; const e = sz[1] * 0.56, B = this.brush(c, n > 7 ? [x - e, y - e, w + e * 2, h + e * 2] : null); for (let i = 0; i < n; i++) { const s = R(sz[0], sz[1]), X = x + R() * w, Y = y + R() * h, col = R.pick(cols), a = (typeof o.ang === 'function' ? o.ang(X, Y) : o.ang || 0) + R(-turn, turn); if (o.keep && !o.keep(X, Y)) continue; const al = R(0.6, 1.2); B.dab(X, Y, a, s, 0.38, col, R.int(1, 4), ga * (o.a === undefined ? 0.4 : o.a) * al); } B.done();
  },
  // hatching that fills a shape's shadow side (lower left) and thins out towards the light
  shade(c, P, col, o = {}) {
    const [x, y, w, h] = P.box(), k = o.k === undefined ? 0.62 : o.k, [lx, ly] = this.LIGHT, ex = Math.abs(lx) * w / 2 + Math.abs(ly) * h / 2 || 1, cx = x + w / 2, cy = y + h / 2, m = Math.min(w, h);
    const d = (X, Y) => clamp((-((X - cx) * lx + (Y - cy) * ly) / ex + k - 0.5) * 1.5, 0, 1), gap = o.gap || clamp(m * 0.075, 2.1, 5);
    c.save(); P.on(c); c.clip(); this.hatch(c, [x, y, w, h], { ang: o.ang === undefined ? -0.95 : o.ang, gap, len: o.len || clamp(m * 0.4, 6, 26), w: o.w || clamp(gap * 0.26, 0.6, 1.2), col, a: o.a === undefined ? 0.5 : o.a, dens: d, seed: o.seed || 5 });
    if (o.cross !== false && m > 26) this.hatch(c, [x, y, w, h], { ang: (o.ang === undefined ? -0.95 : o.ang) + 1.15, gap: gap * 1.25, len: clamp(m * 0.3, 6, 18), w: clamp(gap * 0.22, 0.5, 1), col, a: (o.a === undefined ? 0.5 : o.a) * 0.8, dens: (X, Y) => d(X, Y) * 1.7 - 0.9, seed: (o.seed || 5) + 3 });
    c.restore();
  },

  // ----- whole things at once, for creatures and props
  // a body: paint, brush marks that follow it, hatching on its shadow side, ink round it. o: { w: ink, ang, size, a, shade, k, gap, seed, ink, mark: () => paint inside before the hatching }
  form(c, P, col, o = {}) {
    const b = P.box(), m = Math.min(b[2], b[3]), ink = o.ink || Quill.inkOf(hexOf(col)), sd = o.seed || 1; this.fill(c, P, col); c.save(); P.on(c); c.clip();
    this.dabs(c, b, [qMix(col, '#ffe9bd', 0.36), qMix(col, '#231a24', 0.34), col], Math.min(120, Math.round(6 + b[2] * b[3] / (o.per || 150))), { size: o.size || [clamp(m * 0.3, 6, 50), clamp(m * 0.8, 10, 110)], ang: o.ang === undefined ? (b[2] > b[3] ? 0 : 1.57) : o.ang, turn: o.turn === undefined ? 0.4 : o.turn, a: o.a || 0.34, seed: sd });
    if (o.mark) o.mark(b, ink); c.restore(); if (o.shade !== 0) this.shade(c, P, ink, { a: o.shade || 0.5, k: o.k, gap: o.gap, seed: sd, cross: o.cross }); this.ink(c, P, o.w || clamp(0.7 + Math.sqrt(m) * 0.12, 0.9, 2.4), ink, { seed: sd, wob: o.wob === undefined ? clamp(m * 0.008, 0.08, 0.4) : o.wob });
  },
  // a path with tufts along it. step: how far apart, out: how long, where(x, y) -> 0..: longer or shorter there
  shaggy(P, step = 7, out = 4, seed = 1, lean = 0.5, where) {
    const R = Brush.rng(seed + 11), g = new QuillPath(); for (const { q, z } of P.s) {
      let area = 0; const m = q.length / 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; area += q[i * 2] * q[j * 2 + 1] - q[j * 2] * q[i * 2 + 1]; } const sg = area > 0 ? 1 : -1, r = z ? q.concat(q[0], q[1]) : q, S = [0]; for (let i = 2; i < r.length; i += 2) S.push(S[S.length - 1] + Math.hypot(r[i] - r[i - 2], r[i + 1] - r[i - 1]));
      const len = S[S.length - 1], n = Math.max(4, Math.round(len / step)), at = v => { let i = 1; while (i < S.length - 1 && S[i] < v) i++; const f = (v - S[i - 1]) / (S[i] - S[i - 1] || 1); return [r[i * 2 - 2] + (r[i * 2] - r[i * 2 - 2]) * f, r[i * 2 - 1] + (r[i * 2 + 1] - r[i * 2 - 1]) * f]; };
      let a = at(0); g.moveTo(a[0], a[1]); for (let i = 1; i <= n; i++) { const b = i === n && z ? at(0) : at(len * i / n), tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = ty / l * sg, ny = -tx / l * sg, k = out * R(0.5, 1.25) * (where ? where(a[0], a[1]) : 1), mx = (a[0] + b[0]) / 2 + tx * lean + nx * k, my = (a[1] + b[1]) / 2 + ty * lean + ny * k; g.quadraticCurveTo(a[0] + tx * 0.35 + nx * k * 0.7, a[1] + ty * 0.35 + ny * k * 0.7, mx, my); g.lineTo(b[0], b[1]); a = b; } if (z) g.closePath();
    } return g;
  },
  // hairs: n slivers in each colour over a box (clip first). dir(x, y) -> which way they lie
  fur(c, box, cols, n, dir, o = {}) {
    const [x, y, w, h] = box, R = Brush.rng(o.seed || 5), l0 = o.l0 || 6, l1 = o.l1 || 15, wd = o.w || 1.1, ga = c.globalAlpha; for (const col of cols) { c.fillStyle = col; c.globalAlpha = ga * (o.a || 0.6); c.beginPath(); for (let i = 0; i < n; i++) { const X = x + R() * w, Y = y + R() * h; if (o.keep && !o.keep(X, Y)) continue; const a = dir(X, Y) + R(-0.35, 0.35), l = R(l0, l1), t = wd * R(0.6, 1.3), co = Math.cos(a), si = Math.sin(a), b = l * R(-0.12, 0.2); c.moveTo(X - si * t * 0.5, Y + co * t * 0.5); c.quadraticCurveTo(X + co * l * 0.5 - si * (b + t * 0.4), Y + si * l * 0.5 + co * (b + t * 0.4), X + co * l, Y + si * l); c.quadraticCurveTo(X + co * l * 0.5 - si * (b - t * 0.4), Y + si * l * 0.5 + co * (b - t * 0.4), X + si * t * 0.5, Y - co * t * 0.5); } c.fill(); } c.globalAlpha = ga;
  },
  // lines cut into stone or wood: the groove, and the light on its far lip
  carve(c, list, w, ink, o = {}) { this.lines(c, list.map(q => q.map((v, i) => v + (i & 1 ? w * 0.55 : w * 0.4))), w * 0.8, o.lite || 'rgba(255,240,208,0.5)', Object.assign({ smooth: true, wob: 0.2, a: 0.1, b: 0.15 }, o)); this.lines(c, list, w, ink, Object.assign({ smooth: true, wob: 0.2, a: 0.1, b: 0.15 }, o)); },
  // the painters of a kit that are written with the pen: each gets the plain context, and colours are taken as given
  pens(kit, names) { for (const k of names) { const f = kit[k]; kit[k] = function (c, ...a) { const u = Quill.pure; Quill.pure = true; try { return f.call(kit, Quill.raw(c), ...a); } finally { Quill.pure = u; } }; } return kit; },

  // ----- the stand-in for a 2D context
  wrap(c, o) { c = c._c || c; return new QuillCtx(c, o); },
  // run fn with the game's plain ctx, from wherever it is called
  bare(fn) { const g = ctx; if (!g._c) return fn(); ctx = g._c; try { return fn(); } finally { ctx = g; } },
  live(fn) { const g = ctx; if (g._c || !this.on()) return fn(); ctx = this._live && this._live._c === g ? this._live : (this._live = new QuillCtx(g, { quick: true })); try { return fn(); } finally { ctx = g; } },
};

class QuillCtx {
  constructor(c, o = {}) { this._c = c; this._q = new QuillPath(); this._o = o; this._n = 1; this._fs = c.fillStyle; this._ss = c.strokeStyle; this._st = []; this.pen = 1; this.canvas = c.canvas; }
  // (pen: how heavy the ink is, 0 = none, for a stretch of plain paint: c.pen = 0)
  get fillStyle() { return this._fs; } set fillStyle(v) { this._fs = v; }
  get strokeStyle() { return this._ss; } set strokeStyle(v) { this._ss = v; }
  save() { this._st.push([this._fs, this._ss, this.pen]); this._c.save(); }
  restore() { const s = this._st.pop(); if (s) [this._fs, this._ss, this.pen] = s; this._c.restore(); }
  paintOf(s) { return typeof s === 'string' ? Quill.tone(s) : s && s._q ? s._g : s; }
  colOf(s) { if (typeof s === 'string') return qRgba(s); if (s && s._q && s._q.length) { let a = [0, 0, 0, 0]; for (const q of s._q) for (let i = 0; i < 4; i++) a[i] += q[i] / s._q.length; const mn = Math.min(...s._q.map(q => q[3])); a[3] = mn < 0.6 ? 0.3 : a[3]; return a; } return null; }
  beginPath() { this._q = new QuillPath(); this._c.beginPath(); }
  moveTo(x, y) { this._q.moveTo(x, y); this._c.moveTo(x, y); }
  lineTo(x, y) { this._q.lineTo(x, y); this._c.lineTo(x, y); }
  quadraticCurveTo(a, b, x, y) { this._q.quadraticCurveTo(a, b, x, y); this._c.quadraticCurveTo(a, b, x, y); }
  bezierCurveTo(a, b, d, e, x, y) { this._q.bezierCurveTo(a, b, d, e, x, y); this._c.bezierCurveTo(a, b, d, e, x, y); }
  arc(...a) { this._q.arc(...a); this._c.arc(...a); }
  arcTo(...a) { this._q.arcTo(...a); this._c.arcTo(...a); }
  ellipse(...a) { this._q.ellipse(...a); this._c.ellipse(...a); }
  rect(...a) { this._q.rect(...a); this._c.rect(...a); }
  roundRect(...a) { this._q.roundRect(...a); this._c.roundRect(...a); }
  closePath() { this._q.closePath(); this._c.closePath(); }
  clip(...a) { this._c.clip(...a); }
  fill(rule) {
    const c = this._c, P = this._q, col = this.colOf(this._fs); c.fillStyle = this.paintOf(this._fs); if (rule) c.fill(rule); else c.fill();
    if (!this.pen || !col || !P.s.length || c.globalCompositeOperation !== 'source-over') return; const al = col[3] * c.globalAlpha; if (al < 0.62) return;
    this._mark(P, col, P.box());
  }
  _mark(P, col, b) {
    const c = this._c, m = Math.min(b[2], b[3]), M = Math.max(b[2], b[3]); if (m < 2.4 || M < 4) return;
    const quick = this._o.quick, seed = quick ? 1 + (P.s[0].k.length * 31 + col[0] * 3 + col[1] * 5 + col[2]) % 997 : (this._n = (this._n + 1) % 997) + 1, tn = Quill.toneRgb(col[0], col[1], col[2]), lum = (tn[0] * 0.3 + tn[1] * 0.59 + tn[2] * 0.11) / 255, hex = `rgb(${tn[0]},${tn[1]},${tn[2]})`, dark = Quill.inkOf(hex);
    const f0 = c.fillStyle;
    if (m > 9 && !quick) {
      c.save(); P.on(c); c.clip(); const lt = qMix(hex, '#fff1d8', 0.34), dk = qMix(hex, '#2b1c2a', 0.34);
      Quill.dabs(c, b, [lt, dk, hex], Math.min(60, 3 + b[2] * b[3] / 260), { size: [clamp(m * 0.5, 9, 50), clamp(m * 1.3, 16, 110)], a: 0.2, ang: b[2] > b[3] ? 0 : 1.57, seed }); c.restore();
    }
    if (m > 7 && lum > 0.12) Quill.shade(c, P, dark, { seed, a: quick ? 0.34 : 0.4, k: quick ? 0.42 : 0.52, cross: !quick });
    const w = clamp(0.62 + Math.sqrt(m) * 0.15, 0.7, 2) * this.pen; Quill.ink(c, P, w, dark, { seed, wob: clamp(m * 0.02, 0.08, 0.5) }); c.fillStyle = f0; P.on(c);
  }
  stroke() {
    const c = this._c, w = c.lineWidth, col = this.colOf(this._ss); c.strokeStyle = this.paintOf(this._ss);
    if (!this.pen || !col || w < 0.5 || c.getLineDash().length) { c.stroke(); return; }
    // a wide band (a rope, a beam drawn as a line) keeps its body and gets pen lines along both sides
    if (w > 5 && col[3] * c.globalAlpha > 0.6) { const f = c.strokeStyle, tn = Quill.toneRgb(col[0], col[1], col[2]); c.strokeStyle = Quill.inkOf(`rgb(${tn[0]},${tn[1]},${tn[2]})`); c.lineWidth = w + 1.6; c.stroke(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); return; }
    const f0 = c.fillStyle, seed = this._o.quick ? 7 : (this._n = (this._n + 1) % 997) + 1; c.fillStyle = c.strokeStyle; c.beginPath();
    this._q.s.forEach((s, i) => { let q = s.q; if (q.length < 4) return; if (s.z) q = q.concat(q[0], q[1]); const n = Quill.lay(q, Math.max(2.5, w * 2)); Quill.ribbon(c, Quill._P, w * 1.12, { seed: seed + i, wob: Math.min(0.35, w * 0.16), a: s.z ? 0.04 : 0.12, b: s.z ? 0.04 : 0.18 }, n); });
    c.fill(); c.fillStyle = f0; this._q.on(c);
  }
  fillRect(x, y, w, h) { const c = this._c, col = this.colOf(this._fs); c.fillStyle = this.paintOf(this._fs); c.fillRect(x, y, w, h); if (!this.pen || !col || col[3] * c.globalAlpha < 0.62 || Math.min(Math.abs(w), Math.abs(h)) < 2.4 || c.globalCompositeOperation !== 'source-over') return; const P = new QuillPath(); P.rect(x, y, w, h); this._mark(P, col, P.box()); }
  strokeRect(x, y, w, h) { const q = this._q; this.beginPath(); this.rect(x, y, w, h); this.stroke(); this._q = q; }
  _grad(g) { const o = { _q: [], _g: g, addColorStop: (u, s) => { const v = qRgba(s); if (v) o._q.push(v); g.addColorStop(u, Quill.tone(s)); } }; return o; }
  createLinearGradient(...a) { return this._grad(this._c.createLinearGradient(...a)); }
  createRadialGradient(...a) { return this._grad(this._c.createRadialGradient(...a)); }
  fillText(...a) { this._c.fillStyle = this.paintOf(this._fs); this._c.fillText(...a); }
  strokeText(...a) { this._c.strokeStyle = this.paintOf(this._ss); this._c.strokeText(...a); }
}
for (const k of ['clearRect', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'resetTransform', 'getTransform', 'setLineDash', 'getLineDash', 'measureText', 'getImageData', 'putImageData', 'createImageData', 'createPattern', 'isPointInPath']) QuillCtx.prototype[k] = function (...a) { return this._c[k](...a); };
QuillCtx.prototype.drawImage = function (im, ...a) { this._c.drawImage(im, ...a); };
for (const k of ['globalAlpha', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'globalCompositeOperation', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'font', 'textAlign', 'textBaseline', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'filter']) Object.defineProperty(QuillCtx.prototype, k, { get() { return this._c[k]; }, set(v) { this._c[k] = v; } });
KEPT.push(Quill._stamps); LOST.push(() => { Quill._pile.clear(); Quill._inks.clear(); Quill._trays = []; Quill._dip = null; });

// ---------- lettering
// Where a level is drawn by hand its words are too: the game's round poster letters (Lilita One) become a pen-cut hand (Almendra),
// its plain small print (Atkinson Hyperlegible) a warmer one (Overlock). Everything that writes on the picture sets ctx.font,
// so that is the one place to change it; boxes are measured with the letters they get.
{
  const own = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'), known = new Map();
  Quill.face = v => { let f = known.get(v); if (f) return f; f = String(v).replace(/^(?:(?:bold|\d00) )?([\d.]+)px "Lilita One"/, (m, n) => '700 ' + (+n * 1.08).toFixed(2) + 'px "Almendra", "Lilita One"').replace(/^(?:bold|\d00) ([\d.]+)px "Atkinson Hyperlegible"/, (m, n) => '900 ' + (+n * 1.06).toFixed(2) + 'px "Overlock", "Atkinson Hyperlegible"'); if (known.size > 400) known.clear(); known.set(v, f); return f; };
  Quill.letters = c => { if (!Object.getOwnPropertyDescriptor(c, 'font')) Object.defineProperty(c, 'font', { configurable: true, get() { return own.get.call(this); }, set(v) { own.set.call(this, Quill.on() ? Quill.face(v) : v); } }); return c; };
  Quill.letters(ctx);   // (the previews' kit does the same with its canvas)
  if (document.fonts && document.fonts.load) for (const f of ['700 20px "Almendra"', '900 20px "Overlock"']) document.fonts.load(f, 'A1').catch(() => 0);   // (A and 1: Almendra's 1 is a file of its own, css/fonts.css)
}
// what a counter or a line of help stands on: a strip of dark stained wood-pulp card, cut by hand, a pen line round it and a
// pale one inside
Quill.tag = (x, y, w, h) => {
  const s = Math.round(x * 0.37 + y * 1.7), n = Quill.n1, cut = d => { const P = [], m = Math.max(3, Math.round(w / 26)); P.push(x + d + 3, y + d + 0.6); for (let i = 1; i < m; i++) P.push(x + w * i / m, y + d + n(s, i * 0.9) * 1.1); P.push(x + w - d - 3.5, y + d + 0.3, x + w - d + n(s, 9) * 0.8, y + d + 3.5, x + w - d - 1.2 + n(s, 11), y + h * 0.52, x + w - d + n(s, 13) * 0.8, y + h - d - 4, x + w - d - 4, y + h - d); for (let i = m - 1; i > 0; i--) P.push(x + w * i / m, y + h - d + n(s + 5, i * 0.8) * 1.1); P.push(x + d + 4, y + h - d + 0.4, x + d + n(s, 15) * 0.8, y + h - d - 4, x + d + 1.3 + n(s, 17), y + h * 0.47, x + d + n(s, 19) * 0.8, y + d + 4, x + d + 3, y + d + 0.6); return P; }, P = cut(0), path = (dx, dy) => { ctx.beginPath(); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i] + dx, P[i + 1] + dy); ctx.closePath(); };
  path(1, 2.6); ctx.fillStyle = 'rgba(20,14,12,0.3)'; ctx.fill(); path(0, 0); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(74,58,48,0.95)'); g.addColorStop(1, 'rgba(44,34,30,0.96)'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); const a = ctx.globalAlpha; for (let i = 0; i * 46 < w; i++) { ctx.globalAlpha = a * 0.34; ctx.drawImage(Quill.stamp(i & 1 ? '#8a6f58' : '#201715', 1 + (i + s) % 4), x + i * 46 - 20, y + h * (0.12 + 0.4 * (hash(i, s) % 100) / 100), 92, 13); } ctx.globalAlpha = a; ctx.restore();
  Quill.lines(ctx, [cut(2.6)], 0.9, 'rgba(236,214,176,0.42)', { wob: 0, seed: s, a: 0.02, b: 0.02 }); Quill.lines(ctx, [P], 1.7, '#1c1413', { wob: 0, seed: s + 3, a: 0.02, b: 0.02 });
};
