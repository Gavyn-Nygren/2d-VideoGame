/* Pip & Bo - Slope: painted land along any curve (Dec 2026), for the levels that run over hills instead of tiles (chases,
   buggies, rolling things). It wears the same looks as the tile ground (TERRAINS in js/terrain.js): layers, stones and
   bones inside, darker the deeper it goes, grass, sand, snow or mud on top. Painted in pieces that are kept.

     const land = Slope.make({ f: x => y, x0, x1, look, depth, id })     once, in setup
         f       the height of the ground at x, in the level's own coordinates (the level's rules read it too)
         x0, x1  where this piece of land begins and ends (its sides are rounded off); leave one out for "goes on for ever"
         look    a TERRAINS name or { base: 'forest', ...changes }; top 'mud' is a wet, shining cover, 'dust' a bare one.
                 hill: a painter of QLand for what lies on it in a hand-drawn level (World 14's 'dinoSand')
         depth   how far down to paint (default: 420 px under the lowest spot of the piece); a function x => px where it is not
                 the same everywhere (at the edge of a high cliff, say): it is asked once for each 360 px
         id      a name for the kept pictures (default: a number)
         from, to   paint it only between these (its sides stay straight there: it goes on as tile ground, say)
         deco(c, x, y, h)   paint something on the ground every 30 px or so (h is a number to pick with), kept with the land
     land.draw()          in the draw hook: only what is in the picture is painted. view: { x, y, w, h } if the level has a
                          camera of its own (default Cam.view()), k: how sharp (its closest zoom)
   Slope.slope(f, x)      the angle of the ground there, for things that stand on it */
'use strict';

const Slope = {
  CW: 360, PAD: 24, map: new Map(), max: 26, n: 0, none: { cv: Pictures.blank, x: 0, y: 0, sharp: 1 },
  slope(f, x, d = 6) { return Math.atan2(f(x + d) - f(x - d), d * 2); },
  make(o) {
    const q = Object.assign({ x0: -Infinity, x1: Infinity, look: 'meadow', depth: 420, from: -Infinity, to: Infinity, id: 's' + ++this.n }, o); q.t = Terra.look(typeof q.look === 'string' ? { base: q.look } : q.look);
    q.draw = (view, k) => this.draw(q, view, k); return q;
  },
  draw(q, view, k) {
    const V = view || Cam.view(), z = k || (Cam.on ? Math.max(1, Cam.art()) : 1), sharp = Math.min(Pictures.finest, Math.max(1, canvas.width / W * z)), a = Math.floor(Math.max(V.x - 20, q.x0 - 30, q.from) / this.CW), b = Math.floor(Math.min(V.x + V.w + 20, q.x1 + 30, q.to) / this.CW);
    for (let i = a; i <= b; i++) { const p = this.piece(q, i, sharp); if (p) this.put(p); }
    if (V.x + V.w > q.x0 - 900 && V.x < q.x1 + 900 && (b + 1) * this.CW < q.x1 && b >= a) this.piece(q, b + 1, sharp, true);   // (the next one, before it is needed)
  },
  put(p) { const m = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(p.cv, p.x, p.y, p.cv.width / p.sharp, p.cv.height / p.sharp); ctx.imageSmoothingEnabled = m; },
  piece(q, i, sharp, later) {
    const id = (G.level ? G.level.def.name : '') + '|' + q.id + '|' + i; let p = this.map.get(id);
    if (p && p.sharp === sharp && p.q === q) { this.map.delete(id); this.map.set(id, p); return p; }
    const full = !p && !Pictures.more(this.map.size, this.max); if (full && Loading.unseen) return this.none; // (the first ones stay: they are needed first)
    const P = this.PAD, X0 = i * this.CW, X1 = X0 + this.CW, f = q.f; let lo = Infinity, hi = -Infinity;
    for (let x = X0 - P; x <= X1 + P; x += 8) { const y = f(clamp(x, q.x0, q.x1)); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    lo = Math.floor(lo - 46); hi = Math.ceil(hi + (typeof q.depth === 'function' ? q.depth(X0) : q.depth));
    const make = cv => { cv.width = Math.ceil((this.CW + 2) * sharp); cv.height = Math.ceil((hi - lo) * sharp); const c = cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, -X0 * sharp, -lo * sharp); this.paint(c, q, X0 - P, X1 + P, lo, hi); return cv; };
    const far = Quill.on() && !Quill._whole && Painters.ask('L|' + id + '|' + sharp, () => make(document.createElement('canvas')), null, later); if (far === true) return null;   // (a painter in the background has it: js/painters.js)
    if (full) this.map.delete(this.map.keys().next().value);
    p = { cv: Pictures.still(far || make(p ? p.cv : document.createElement('canvas'))), q, sharp, x: X0, y: lo }; this.map.set(id, p); return p;
  },
  paint(c, q, a, b, lo, hi) {
    if (q.paint) { q.paint(c, a, b, lo, hi); return; }   // (a level's own painter: WINTER.land in js/levels/world12/winter-land.js)
    const t = q.t, f = q.f, L = Math.max(a, q.x0, q.from), R = Math.min(b, q.x1, q.to), openL = q.x0 > a, openR = q.x1 < b; if (R <= L) return;
    const edge = (off = 0, s = 6) => { const n = Math.max(1, Math.ceil((R - L) / s)); for (let i = 0; i <= n; i++) { const x = L + (R - L) * i / n; let y = f(x) + off; if (openL && x < q.x0 + 9) y += 9 - Math.sqrt(Math.max(0, 81 - (9 - (x - q.x0)) ** 2)); if (openR && x > q.x1 - 9) y += 9 - Math.sqrt(Math.max(0, 81 - (9 - (q.x1 - x)) ** 2)); c.lineTo(x, y); } };
    c.lineCap = 'round'; c.lineJoin = 'round'; c.save();
    c.beginPath(); edge(); for (let y = f(R) + 12, k = 0; y < hi; y += 13, k++) c.lineTo(R + (openR ? Math.sin(k * 2.3 + R) * 2.4 : 0), y); c.lineTo(R, hi + 5); c.lineTo(L, hi + 5); for (let y = hi, k = 0; y > f(L) + 12; y -= 13, k++) c.lineTo(L + (openL ? Math.sin(k * 1.9 + L) * 2.4 : 0), y); c.closePath(); c.fillStyle = t.col; c.fill(); c.clip();
    Terra.body(c, t, Math.floor(a / T) - 1, Math.floor(lo / T), Math.ceil(b / T) + 1, Math.ceil(hi / T), () => true, f);
    // darker the deeper it goes, whatever the ground does
    if (Quill.on()) QLand.sink(c, f, t, L, R, hi); else for (let x = Math.floor(L / 6) * 6; x < R; x += 6) { const y = f(clamp(x + 3, q.x0, q.x1)), g = c.createLinearGradient(0, y, 0, y + 170); g.addColorStop(0, rgbaOf(hexOf(t.deep), 0)); g.addColorStop(0.14, rgbaOf(hexOf(t.deep), 0.1)); g.addColorStop(1, rgbaOf(hexOf(t.deep), 0.74)); c.fillStyle = g; c.fillRect(x, y - 2, 6.3, hi - y + 4); }
    for (const [o, x, s] of [[openL, q.x0, 1], [openR, q.x1, -1]]) if (o) { const g = c.createLinearGradient(x, 0, x + s * 26, 0); g.addColorStop(0, rgbaOf(hexOf(s > 0 ? t.deep : tTint(t.stone, 0.4)), 0.4)); g.addColorStop(1, rgbaOf(hexOf(t.deep), 0)); c.fillStyle = g; c.fillRect(Math.min(x, x + s * 26), lo, 26, hi - lo); }
    c.restore();
    if (Quill.on() && (t.top === 'grass' || t.hill)) QLand[t.hill || 'hillGrass'](c, f, t, L, R, openL, openR); else if (t.top !== 'none') this.cover(c, q, t, L, R);
    if (q.deco) for (let k = Math.floor(L / 30); k * 30 < R; k++) { const h = hash(k, 611), x = k * 30 + h % 26; if (x > q.x0 + 16 && x < q.x1 - 16) { c.save(); q.deco(c, x, f(x), h); c.restore(); } }
  },
  cover(c, q, t, L, R) {
    const f = q.f, kind = t.top, mud = kind === 'mud', dust = kind === 'dust', lt = hexOf(tTint(t.grass, mud ? 0.5 : 0.3)), dk = t.grass2, deepY = mud ? 9 : dust ? 4 : kind === 'grass' ? 8 : kind === 'moss' ? 5 : 9, drip = mud ? 12 : dust ? 2 : kind === 'icing' ? 11 : 5;
    const hem = (X, k) => { const i = Math.floor(X / 13), h = hash(i + k * 91, 5), u = X / 13 - i; return deepY + Math.sin(u * Math.PI) * (2 + (h % 10) / 10 * drip); };
    const band = (k, off, up) => { c.beginPath(); for (let X = L; X <= R; X += 5) c.lineTo(X, f(X) - up); c.lineTo(R, f(R) - up); for (let X = R; X >= L; X -= 2.4) c.lineTo(X, f(X) + hem(X, k) - off); c.closePath(); };
    c.fillStyle = rgbaOf(hexOf(t.deep), 0.34); band(1, -4, 0); c.fill(); c.fillStyle = dk; band(1, 0, 1.4); c.fill(); c.fillStyle = tMix(t.grass, dk, 0.35); band(2, 3, 1.4); c.fill(); c.fillStyle = t.grass; band(3, 5.5, 1.6); c.fill();
    const line = (off, w, col, al) => { c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let X = L; X <= R; X += 5) c.lineTo(X, f(X) + off); c.stroke(); c.restore(); };
    line(-0.6, 2.1, lt, 0.85);
    if (mud) { // wet: long glints and drips
      for (let k = Math.floor(L / 34); k * 34 < R; k++) { const h = hash(k, 41), x = k * 34 + h % 22; if (x < L + 4 || x > R - 24) continue; const w = 10 + (h >>> 5) % 22; c.save(); c.translate(x, f(x) + 4 + (h >>> 9) % 4); c.rotate(this.slope(f, x)); c.fillStyle = 'rgba(255,244,214,' + (0.25 + (h >>> 12) % 5 * 0.07) + ')'; rrOn(c, 0, 0, w, 1.8, 0.9); c.fill(); c.restore(); }
      return;
    }
    if (kind === 'snow' || kind === 'sand' || kind === 'icing' || dust) { for (let k = Math.floor(L / 14); k * 14 < R; k++) { const h = hash(k, 3), X = k * 14 + h % 12; if (X < L + 4 || X > R - 4) continue; c.fillStyle = h & 1 ? 'rgba(255,255,255,0.7)' : rgbaOf(hexOf(dk), 0.6); c.beginPath(); c.ellipse(X, f(X) + 2 + (h >>> 6) % 4, 1 + (h >>> 9) % 3, 0.8, 0, 0, 6.3); c.fill(); } return; }
    const tall = kind === 'moss' ? 0.45 : t.mown ? 0.55 : 1, step = 3.4;
    for (let row = 0; row < 3; row++) { const cols = [dk, tMix(t.grass, dk, 0.3), row === 2 ? lt : t.grass];
      for (let k = Math.floor(L / step); k * step < R; k++) { const h = hash(k * 3 + row, 17), X = k * step + (h % 5) * 0.6, e = Math.min(X - L, R - X); if (e < 1 || h % 7 === 0) continue; const Y = f(X), l = (3 + (h >>> 4) % 5 + (row === 0 ? 2.5 : 0)) * tall * (0.7 + 0.5 * Math.sin(X * 0.045 + row)), lean = Math.sin(X * 0.03 + row * 2) * 2.4 + ((h >>> 8) % 5 - 2) * 0.8;
        c.fillStyle = cols[(h >>> 11) % 3 === 0 ? 0 : 1 + (h & 1)]; c.beginPath(); c.moveTo(X - 1.3, Y + 1); c.quadraticCurveTo(X - 0.6 + lean * 0.3, Y - l * 0.55, X + lean, Y - Math.max(1.5, l)); c.quadraticCurveTo(X + 0.9 + lean * 0.3, Y - l * 0.4, X + 1.5, Y + 1); c.closePath(); c.fill(); } }
    if (kind === 'grass' && t.flowers.length) for (let k = Math.floor(L / 23); k * 23 < R; k++) { const h = hash(k * 5 + 2, 31), X = k * 23 + h % 17; if (X < L + 7 || X > R - 7 || (h >>> 6) % 9 > 2) continue; const Y = f(X), s = 4 + (h >>> 13) % 5, col = t.flowers[(h >>> 10) % t.flowers.length]; c.strokeStyle = dk; c.lineWidth = 1.1; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 0.4, Y - s); c.stroke(); c.fillStyle = col; for (let i = 0; i < 5; i++) { circleOn(c, X + 0.4 + Math.cos(i * 1.2566 + h) * 1.9, Y - s + Math.sin(i * 1.2566 + h) * 1.9, 1.35); c.fill(); } c.fillStyle = '#ffc53d'; circleOn(c, X + 0.4, Y - s, 1.15); c.fill(); }
  },
};
Pictures.stores.push(() => { let n = 0; for (const p of Slope.map.values()) n += p.cv.width * p.cv.height; return n; });
KEPT.push(() => { for (const p of Slope.map.values()) Pictures.free(p.cv); Slope.map.clear(); });
