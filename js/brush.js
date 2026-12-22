/* Pip & Bo - Brush: a box of painters for scenery (Dec 2026). Each one paints a finished, detailed thing on any canvas `c`,
   lit from the upper right unless you flip it, from three or four colours and a seed (the same seed paints the same
   thing). They are meant to be painted once into a picture (a backdrop layer, artSprite) and copied, never every frame.

     const R = Brush.rng(seed)            R() 0..1, R(a, b) a number between, R.int(a, b), R.pick(list), R.sign()
     Brush.ridge(seed, w, base, amp, n)   a height line y = f(x) that repeats every w px (n = how many bumps)
     Brush.mix(a, b, t) lite(c, t) dark(c, t) a(c, alpha)      colour helpers ('#rrggbb' in and out; a() gives rgba)
     Brush.sky(c, w, h, stops, o)         a sky: stops [[0, '#..'], ...], o: { sun: [x, y, r, col], moon, stars, streaks, seed }
     Brush.cloud(c, x, y, w, pal, seed)   a big puffy cloud, w px wide: pal { lite, mid, dark }
     Brush.range(c, w, h, o)              mountains: { base, amp, n, col, lite, dark, snow, seed }
     Brush.hill(c, w, h, f, o)            a hill under the line f: { top, bot, rim, tex: 'grass' | 'field' | 'sand' | 'snow' | '' }
     Brush.tree(c, x, y, s, pal, seed, kind)  s = its height in px. kind: oak pine poplar birch blossom palm willow dead
                                          pal { leaf, trunk } (or lite / mid / dark for the leaves)
     Brush.bush / fern / reeds / rock / stump / mushroom (c, x, y, s, pal, seed)
     Brush.grass(c, x0, x1, f, len, cols, seed)      a fringe of blades along y = f(x)
     Brush.flowers(c, x0, x1, f, cols, seed, every)
     Brush.fence / house / windmill / tower / tent / lamp / sign / banner / barrel / crate (c, x, y, s, pal, seed)
     Brush.stones(c, x, y, w, h, col, seed, { round, moss, row })     masonry for a wall you can stand on or walk past
     Brush.boards(c, x, y, w, h, col, seed, { up, row })              planking;  Brush.beam(c, x0, y0, x1, y1, thick, col)
     Brush.leaf(c, x, y, len, ang, col), Brush.frond(c, x, y, len, ang, pal, seed)   for leaves close to the lens
     Brush.blur(cv, r)                    the canvas, out of focus (no ctx.filter: Safari has none)
     Brush.wrap(w, x, half, fn, R)        for a strip that repeats every w px: calls fn(x), and fn(x -+ w) near its ends
                                         (give it the R that fn rolls, so the copies come out the same)
   To add a painter, keep to the same shape and add it to the sheet: node tools/lumen/brushes.js <out.png> */
'use strict';

const Brush = {
  rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    const f = (a, b) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; f.n++; const u = s / 4294967296; return a === undefined ? u : a + (b - a) * u; };
    f.n = 0; f.at = v => { if (v !== undefined) s = v; return s; };   // how many numbers it gave; its place in the row, to go back to
    f.int = (a, b) => Math.floor(f(a, b + 1)); f.pick = l => l[Math.floor(f() * l.length)]; f.sign = () => (f() < 0.5 ? -1 : 1);
    for (let i = 0; i < 4; i++) f();
    return f;
  },
  mix: (a, b, t) => tMix(a, b, t), lite: (c, t) => tMix(c, '#ffffff', t), dark: (c, t) => tMix(c, '#1a1636', t), a: (c, k) => rgbaOf(hexOf(c), k),
  ridge(seed, w, base, amp, n = 3) {
    const R = this.rng(seed), k = []; for (let i = 1; i <= n + 4; i++) k.push([i, R(0, 6.28), i <= n ? R(0.5, 1) / Math.sqrt(i) : R(0.1, 0.35) / i]);
    const q = 6.283185 / w; return x => { let v = 0; for (const [f, p, a] of k) v += Math.sin(x * q * f + p) * a; return base - v * amp * 0.6; };
  },
  // With R given, the copies past the ends roll the same numbers as the first, so both halves of a prop at the seam fit together.
  wrap(w, x, half, fn, R) {
    const was = R && R.at(), n0 = R && R.n, more = X => { if (!R) { fn(X); return; } const s = R.at(), n = R.n; R.at(was); fn(X); R.at(s); R.n = n; for (let i = 0; i < n1; i++) R(); };
    fn(x); const n1 = R && R.n - n0; if (x - half < 0) more(x + w); if (x + half > w) more(x - w);
  },
  pal(p) { const m = p.leaf || p.mid || '#5fae4c'; return Object.assign({ lite: this.lite(m, 0.28), mid: m, dark: this.dark(m, 0.34), deep: this.dark(m, 0.56), trunk: '#6b4a36' }, p); },

  sky(c, w, h, stops, o = {}) {
    const g = c.createLinearGradient(0, 0, 0, h); for (const [k, col] of stops) g.addColorStop(k, col); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const R = this.rng(o.seed || 3);
    if (o.stars) for (let i = 0; i < o.stars; i++) { const x = R(0, w), y = R(0, h * 0.72), r = R() < 0.1 ? R(1.1, 1.9) : R(0.4, 1); c.fillStyle = 'rgba(255,255,' + R.int(215, 255) + ',' + R(0.35, 0.95) * (1 - y / h * 0.8) + ')'; circleOn(c, x, y, r); c.fill(); if (r > 1.4) { c.fillStyle = 'rgba(255,255,255,0.14)'; circleOn(c, x, y, r * 3.4); c.fill(); } }
    if (o.sun) {
      const [x, y, r, col] = o.sun;
      for (const [k, a] of [[9, 0.32], [4.4, 0.4], [2.1, 0.5]]) { const s = c.createRadialGradient(x, y, r * 0.5, x, y, r * k); s.addColorStop(0, this.a(col, a)); s.addColorStop(0.5, this.a(col, a * 0.28)); s.addColorStop(1, this.a(col, 0)); c.fillStyle = s; c.fillRect(x - r * k, y - r * k, r * k * 2, r * k * 2); }
      const s = c.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r); s.addColorStop(0, '#fffef4'); s.addColorStop(0.72, this.lite(col, 0.55)); s.addColorStop(1, this.lite(col, 0.2)); c.fillStyle = s; circleOn(c, x, y, r); c.fill();
    }
    if (o.moon) {
      const [x, y, r, col] = o.moon;
      const s = c.createRadialGradient(x, y, r * 0.6, x, y, r * 6); s.addColorStop(0, this.a(col, 0.42)); s.addColorStop(0.35, this.a(col, 0.13)); s.addColorStop(1, this.a(col, 0)); c.fillStyle = s; c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
      c.fillStyle = this.lite(col, 0.5); circleOn(c, x, y, r); c.fill(); c.save(); circleOn(c, x, y, r); c.clip();
      c.fillStyle = this.a(this.dark(col, 0.25), 0.4); circleOn(c, x + r * 0.42, y + r * 0.3, r * 1.02); c.fill(); c.fillStyle = this.lite(col, 0.62); circleOn(c, x - r * 0.12, y - r * 0.1, r * 0.93); c.fill();
      for (const [dx, dy, k] of [[-0.35, -0.2, 0.2], [0.2, 0.15, 0.26], [-0.1, 0.5, 0.14], [0.35, -0.42, 0.13], [-0.55, 0.25, 0.1]]) { c.fillStyle = this.a(this.dark(col, 0.2), 0.3); circleOn(c, x + dx * r, y + dy * r, k * r); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; circleOn(c, x + dx * r + k * r * 0.2, y + dy * r + k * r * 0.24, k * r * 0.82); c.fill(); }
      c.restore();
    }
    if (o.streaks !== 0) for (let i = 0; i < (o.streaks || 9); i++) { const x = R(0, w), y = R(h * 0.04, h * 0.5), l = R(90, 260); const s = c.createLinearGradient(x - l, 0, x + l, 0), a = R(0.05, 0.17); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); s.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x + R(-40, 40), y + k * R(3, 7), l * R(0.5, 1), R(1.2, 3.4), R(-0.03, 0.03), 0, Math.PI * 2); c.fill(); } }
  },
  cloud(c, x, y, w, pal, seed = 1) {
    const R = this.rng(seed), P = Object.assign({ lite: '#ffffff', mid: '#e8eef8', dark: '#b9c7e0' }, pal), h = w * R(0.3, 0.4), blobs = [], n = Math.round(9 + w / 22);
    for (let i = 0; i < n; i++) { const u = i / (n - 1), hump = Math.pow(Math.sin(Math.PI * clamp(u * 0.94 + 0.03, 0, 1)), 0.75) * (0.62 + 0.38 * Math.sin(u * 7 + seed)); blobs.push([x - w / 2 + u * w + R(-6, 6), y - h * hump * R(0.35, 0.95), w * (0.07 + 0.085 * hump) * R(0.8, 1.2)]); }
    // its foot is a row of smaller puffs, so it isn't cut off with a ruler
    const foot = []; for (let i = 0; i <= 12; i++) { const u = i / 12, e = Math.sin(3.1416 * clamp(u, 0.06, 0.94)); foot.push([x - w * 0.47 + u * w * 0.94, y - w * 0.035 - w * 0.03 * e, w * (0.034 + 0.03 * e) * R(0.8, 1.25)]); }
    const body = (dx, dy, k) => { c.beginPath(); for (const [bx, by, r] of [...blobs, ...foot]) { c.moveTo(bx + dx + r * k, by + dy); c.arc(bx + dx, by + dy, r * k, 0, Math.PI * 2); } c.rect(x - w * 0.42 + dx, y - h * 0.3 + dy, w * 0.84, h * 0.22); };
    c.save();
    c.beginPath(); for (const [bx, by, r] of blobs) { c.moveTo(bx + r, by); c.arc(bx, Math.min(by, y - r * 0.9), r, 0, Math.PI * 2); }
    for (const q of blobs) q[1] = Math.min(q[1], y - q[2] * 0.9);
    const G0 = c.createLinearGradient(0, y - h, 0, y); G0.addColorStop(0, P.mid); G0.addColorStop(0.7, P.dark); G0.addColorStop(1, tMix(P.dark, P.mid, 0.35));
    c.fillStyle = G0; body(0, 0, 1); c.fill();
    c.fillStyle = this.a(P.mid, 0.8); body(w * 0.012, -h * 0.09, 0.92); c.fill();
    for (const [bx, by, r] of blobs) { const g = c.createRadialGradient(bx + r * 0.3, by - r * 0.42, 0, bx + r * 0.2, by - r * 0.3, r * 1.02); g.addColorStop(0, this.a(P.lite, 1)); g.addColorStop(0.55, this.a(P.lite, 0.72)); g.addColorStop(1, this.a(P.lite, 0)); c.fillStyle = g; circleOn(c, bx + r * 0.1, by - r * 0.14, r * 0.94); c.fill(); }
    for (let i = 0; i < n * 1.4; i++) { const [bx, by, r] = R.pick(blobs), q = r * R(0.22, 0.42), a = R(-2.6, -0.3); c.fillStyle = this.a(P.lite, R(0.5, 0.95)); circleOn(c, bx + Math.cos(a) * r * 0.72, by + Math.sin(a) * r * 0.72, q); c.fill(); }
    c.restore();
  },
  range(c, w, h, o) {
    const R = this.rng(o.seed || 5), n = o.n || 7, pk = [];
    for (let i = 0; i < n; i++) pk.push([(i + R(0.15, 0.85)) * w / n, o.base - o.amp * R(0.45, 1), w / n * R(0.72, 1.15)]);
    pk.sort((a, b) => a[1] - b[1]);
    const lite = o.lite || this.lite(o.col, 0.22), dark = o.dark || this.dark(o.col, 0.2);
    for (const [px, py, hw] of pk) this.wrap(w, px, hw * 1.6, X => {
      const H2 = o.base - py, S = this.rng(Math.round(px * 7 + py)), L = [], Rr = [], C2 = [];
      const m = 9; for (let i = 0; i <= m; i++) { const u = i / m; L.push([X - hw * u * (1 + 0.1 * Math.sin(i * 2)) + S(-1, 1) * hw * 0.05 * (i ? 1 : 0), py + H2 * 1.15 * Math.pow(u, 0.92) + S(-3, 3)]); Rr.push([X + hw * 1.06 * u + S(-1, 1) * hw * 0.05 * (i ? 1 : 0), py + H2 * 1.15 * Math.pow(u, 0.95) + S(-3, 3)]); C2.push([X - hw * 0.16 * u + (i % 2 ? 1 : -1) * hw * 0.055 * (i ? 1 : 0) * S(0.6, 1.4), py + H2 * 1.15 * u]); }
      const poly = (A, B) => { c.beginPath(); A.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = B.length - 1; i >= 0; i--) c.lineTo(B[i][0], B[i][1]); c.closePath(); };
      const fillG = (a, b) => { const g = c.createLinearGradient(0, py, 0, py + H2 * 1.1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
      poly(L, Rr); c.fillStyle = fillG(o.col, this.mix(o.col, o.haze || o.col, 0.6)); c.fill();
      poly(L, C2); c.fillStyle = fillG(dark, this.mix(dark, o.haze || dark, 0.65)); c.fill();
      // gullies
      for (let k = 0; k < 7; k++) { const u = S(0.15, 0.8), s = S.sign(), bx = X + s * hw * u * S(0.2, 0.85), by = py + H2 * u; c.fillStyle = this.a(s > 0 ? lite : this.dark(dark, 0.14), 0.5); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + s * hw * 0.1, by + H2 * 0.24); c.lineTo(bx + s * hw * 0.02, by + H2 * 0.3); c.lineTo(bx - s * hw * 0.03, by + H2 * 0.12); c.closePath(); c.fill(); }
      if (o.snow) {
        const q = o.snowTo || 0.42, cut = (A, d) => { const out = []; for (const p of A) { if (p[1] > py + H2 * q) break; out.push(p); } return out.length > 1 ? out : A.slice(0, 2); };
        const a = cut(L), b = cut(Rr), z = [], x0 = a[a.length - 1][0], x1 = b[b.length - 1][0], yy = Math.max(a[a.length - 1][1], b[b.length - 1][1]); for (let i = 0; i <= 8; i++) z.push([x1 + (x0 - x1) * i / 8, yy + (i % 2 ? -1 : 1) * H2 * 0.07 * S(0.5, 1.4)]);
        c.beginPath(); a.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (const p of z.slice().reverse()) c.lineTo(p[0], p[1]); for (let i = b.length - 1; i >= 0; i--) c.lineTo(b[i][0], b[i][1]); c.closePath(); c.fillStyle = o.snow; c.fill(); c.save(); c.clip(); poly(L, C2); c.fillStyle = this.a(this.mix(o.snow, o.col, 0.5), 0.75); c.fill(); c.restore();
      }
      c.strokeStyle = this.a(lite, 0.55); c.lineWidth = 1.6; c.beginPath(); Rr.slice(0, 7).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
    });
    if (o.fill !== false) { c.fillStyle = o.haze || o.col; c.fillRect(0, o.base + o.amp * 0.12, w, h); }
  },
  hill(c, w, h, f, o) {
    const path = d => { c.beginPath(); c.moveTo(-4, h + 4); for (let x = -4; x <= w + 8; x += 6) c.lineTo(x, f(x) + d); c.lineTo(w + 8, h + 4); c.closePath(); };
    let top = Infinity; for (let x = 0; x < w; x += 24) top = Math.min(top, f(x));
    const g = c.createLinearGradient(0, top, 0, h); g.addColorStop(0, o.top); g.addColorStop(1, o.bot || this.dark(o.top, 0.25));
    c.save(); path(0); c.fillStyle = g; c.fill(); c.clip();
    const R = this.rng(o.seed || 9);
    // rolling light and shade
    for (let i = 0; i < w / 60; i++) { const x = R(0, w), y = f(x) + R(8, (h - top) * 0.8), rx = R(60, 170), ry = R(8, 26), col = R() < 0.5 ? this.a(this.lite(o.top, 0.3), 0.1) : this.a(this.dark(o.top, 0.3), 0.09); this.wrap(w, x, rx, X => { c.fillStyle = col; c.beginPath(); c.ellipse(X, y, rx, ry, R(-0.12, 0.12), 0, Math.PI * 2); c.fill(); }); }
    if (o.tex === 'field') for (let k = 0; k < 7; k++) { const y0 = 14 + k * 17 + R(-3, 3); c.strokeStyle = this.a(k & 1 ? this.lite(o.top, 0.4) : this.dark(o.top, 0.25), 0.22); c.lineWidth = 3 + k * 0.8; c.beginPath(); for (let x = -4; x <= w + 8; x += 12) c.lineTo(x, f(x) + y0 + Math.sin(x / w * 6.283 * 3 + k) * 5); c.stroke(); }
    if (o.tex === 'grass') for (let i = 0; i < w / 5; i++) { const x = R(0, w), y = f(x) + 5 + Math.pow(R(), 1.6) * (h - top) * 0.75, L = R(3, 7); c.strokeStyle = this.a(R() < 0.55 ? this.lite(o.top, 0.34) : this.dark(o.top, 0.3), 0.42); c.lineWidth = 1.2; c.beginPath(); for (let q = -1; q <= 1; q++) { c.moveTo(x + q * 2, y); c.quadraticCurveTo(x + q * 2.4, y - L * 0.6, x + q * 4, y - L); } c.stroke(); }
    if (o.tex === 'sand' || o.tex === 'snow') for (let k = 0; k < 9; k++) { const y0 = 10 + k * 16; c.strokeStyle = this.a(k & 1 ? this.lite(o.top, 0.5) : this.dark(o.top, 0.2), 0.2); c.lineWidth = 2; c.beginPath(); for (let x = -4; x <= w + 8; x += 10) c.lineTo(x, f(x) * 0.6 + top * 0.4 + y0 + Math.sin(x / w * 6.283 * 5 + k * 2) * 6); c.stroke(); }
    // a lit edge that fades down
    for (const [d, a, lw] of [[1.5, 0.75, 3], [5, 0.32, 6], [11, 0.16, 10]]) { c.strokeStyle = this.a(o.rim || this.lite(o.top, 0.5), a); c.lineWidth = lw; c.beginPath(); for (let x = -4; x <= w + 8; x += 6) c.lineTo(x, f(x) + d); c.stroke(); }
    c.restore();
  },
  // a leafy blob: a circle whose edge is made of small bumps
  clump(c, x, y, r, n, R) { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, a0 = a - 3.1416 / n, q = r * (0.9 + 0.12 * Math.sin(i * 2.7 + x)); if (!i) c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.quadraticCurveTo(x + Math.cos(a0) * r * 1.2, y + Math.sin(a0) * r * 1.2, x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); },
  trunk(c, x, y, h, w, col, R, bend = 0) {
    const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, this.dark(col, 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, this.lite(col, 0.22));
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 1.5, y + 1); c.quadraticCurveTo(x - w * 0.55, y - h * 0.12, x - w * 0.55 + bend * 0.4, y - h * 0.5); c.lineTo(x - w * 0.34 + bend, y - h); c.lineTo(x + w * 0.34 + bend, y - h); c.lineTo(x + w * 0.55 + bend * 0.4, y - h * 0.5); c.quadraticCurveTo(x + w * 0.55, y - h * 0.12, x + w * 1.6, y + 1); c.closePath(); c.fill();
    c.strokeStyle = this.a(this.dark(col, 0.5), 0.4); c.lineWidth = Math.max(0.6, w * 0.12); for (let i = 0; i < 4; i++) { const dx = R(-0.35, 0.35) * w; c.beginPath(); c.moveTo(x + dx, y - h * R(0.05, 0.3)); c.lineTo(x + dx * 0.8 + bend * 0.4, y - h * R(0.4, 0.75)); c.stroke(); }
  },
  tree(c, x, y, s, pal, seed = 1, kind = 'oak') {
    const R = this.rng(seed + 11), P = this.pal(pal); c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = this.a(P.deep, 0.28); c.beginPath(); c.ellipse(x - s * 0.04, y + 1, s * 0.2, s * 0.028, 0, 0, Math.PI * 2); c.fill();
    if (kind === 'pine') {
      this.trunk(c, x, y, s * 0.3, s * 0.035, P.trunk, R);
      const n = 6; for (let i = 0; i < n; i++) { const u = i / n, yy = y - s * (0.12 + u * 0.72), hw = s * 0.25 * (1 - u * 0.86), hh = s * 0.27 * (1 - u * 0.35);
        for (const [col, k, dx] of [[P.deep, 1, 0], [P.dark, 0.93, s * 0.006], [P.mid, 0.72, s * 0.022], [P.lite, 0.36, s * 0.04]]) { const w = hw * k, m = 7; c.fillStyle = col; c.beginPath(); c.moveTo(x + dx * 0.4, yy - hh * (0.96 + (k < 1 ? 0 : 0.04))); for (let j = 0; j <= m; j++) { const v = j / m, px = x + dx + w * (1 - 2 * v), py = yy - Math.abs(Math.sin(v * 3.1416)) * hh * -0.06 - (k < 1 ? hh * 0.1 * (1 - k) * 3 : 0); c.lineTo(px + R(-1, 1) * w * 0.05, py + (j % 2 ? -hh * 0.1 : hh * 0.03) * R(0.6, 1.3)); } c.closePath(); c.fill(); }
        if (P.snow) { c.fillStyle = P.snow; c.beginPath(); c.moveTo(x, yy - hh); c.quadraticCurveTo(x + hw * 0.5, yy - hh * 0.4, x + hw * 0.92, yy - hh * 0.04); c.quadraticCurveTo(x + hw * 0.5, yy - hh * 0.22, x + hw * 0.2, yy - hh * 0.34); c.quadraticCurveTo(x - hw * 0.2, yy - hh * 0.3, x - hw * 0.62, yy - hh * 0.12); c.quadraticCurveTo(x - hw * 0.3, yy - hh * 0.55, x, yy - hh); c.fill(); }
      }
    } else if (kind === 'palm') {
      const bend = s * R(0.08, 0.2) * R.sign(), top = [x + bend, y - s * 0.78];
      c.lineWidth = s * 0.05; c.strokeStyle = this.dark(P.trunk, 0.3); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + bend * 0.1, y - s * 0.45, top[0], top[1]); c.stroke(); c.lineWidth = s * 0.032; c.strokeStyle = P.trunk; c.beginPath(); c.moveTo(x + s * 0.007, y); c.quadraticCurveTo(x + bend * 0.1 + s * 0.007, y - s * 0.45, top[0] + s * 0.005, top[1]); c.stroke();
      c.strokeStyle = this.a(this.dark(P.trunk, 0.4), 0.5); c.lineWidth = s * 0.008; for (let i = 1; i < 12; i++) { const u = i / 12, px = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * (x + bend * 0.1) + u * u * top[0], py = y - 0.9 * s * u * (1 - u) - 0.78 * s * u * u; c.beginPath(); c.moveTo(px - s * 0.022, py - s * 0.006); c.quadraticCurveTo(px, py + s * 0.01, px + s * 0.022, py - s * 0.006); c.stroke(); }
      for (const [col, k, off] of [[P.dark, 1, 0.2], [P.mid, 0.95, 0], [P.lite, 0.7, -0.12]]) for (let i = 0; i < 9; i++) { const a = -3.5 + i * 0.49 + off * 0.5 + R(-0.1, 0.1); this.frond(c, top[0], top[1], s * 0.36 * k * R(0.85, 1.1), a, col); }
      c.fillStyle = this.dark(P.trunk, 0.2); for (let i = 0; i < 3; i++) { circleOn(c, top[0] + (i - 1) * s * 0.032, top[1] + s * 0.02, s * 0.022); c.fill(); }
    } else if (kind === 'dead') {
      const br = (bx, by, l, a, w, d) => { const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l; c.strokeStyle = d > 2 ? P.trunk : this.dark(P.trunk, 0.18); c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + ex) / 2 + R(-0.1, 0.1) * l, (by + ey) / 2, ex, ey); c.stroke(); if (d > 0) for (let i = 0; i < 2 + (d > 3 ? 1 : 0); i++) br(ex, ey, l * R(0.55, 0.78), a + R(0.25, 0.75) * (i % 2 ? 1 : -1), w * 0.62, d - 1); };
      br(x, y, s * 0.36, -1.57 + R(-0.12, 0.12), s * 0.075, 4);
    } else {
      const tall = kind === 'poplar', bl = kind === 'blossom', wil = kind === 'willow', bir = kind === 'birch';
      const th = s * (tall ? 0.24 : 0.46), tw = s * (bir ? 0.028 : tall ? 0.03 : 0.05), bend = s * R(-0.05, 0.05), tc = bir ? '#e9e2d6' : P.trunk;
      this.trunk(c, x, y, th, tw, tc, R, bend);
      if (bir) { c.fillStyle = '#4a4148'; for (let i = 0; i < 6; i++) c.fillRect(x + R(-0.5, 0.2) * tw, y - th * R(0.1, 0.95), tw * R(0.3, 0.7), s * 0.008); }
      c.strokeStyle = this.dark(tc, 0.25); for (const [a, l] of [[-2.35, 0.2], [-0.8, 0.22], [-1.9, 0.26], [-1.2, 0.24]]) if (!tall) { c.lineWidth = tw * 0.5; c.beginPath(); c.moveTo(x + bend, y - th * 0.86); c.lineTo(x + bend + Math.cos(a) * s * l, y - th * 0.86 + Math.sin(a) * s * l); c.stroke(); }
      const cx = x + bend, cy = y - s * (tall ? 0.56 : 0.66), rx = s * (tall ? 0.115 : 0.32), ry = s * (tall ? 0.44 : 0.28), B = [], n = tall ? 15 : 19;
      for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.6) / n); B.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q * (Math.sin(a) > 0 ? 0.72 : 1), s * (tall ? 0.085 : 0.115) * R(0.8, 1.2)]); }
      for (const [bx, by, r] of B) { c.fillStyle = P.deep; this.clump(c, bx - s * 0.008, by + s * 0.018, r * 1.08, 9); c.fill(); }
      B.sort((a, b) => a[1] - b[1]); B.reverse();
      for (const [bx, by, r] of B) {
        const up = clamp((cy + ry - by) / (2 * ry), 0, 1), side = clamp((bx - cx) / rx * 0.5 + 0.5, 0, 1), l = up * 0.65 + side * 0.35;
        c.fillStyle = tMix(P.dark, P.mid, clamp(l * 1.35, 0, 1)); this.clump(c, bx, by, r, 9); c.fill();
        c.fillStyle = tMix(P.mid, P.lite, clamp(l * 0.75, 0, 1)); this.clump(c, bx + r * 0.2, by - r * 0.24, r * 0.66, 8); c.fill();
        if (l > 0.42) { c.fillStyle = tMix(P.mid, P.lite, clamp(l * 1.2, 0, 1)); this.clump(c, bx + r * 0.32, by - r * 0.4, r * 0.36, 7); c.fill(); }
      }
      // single leaves: catching the light on top, dark between the clumps, a few gone astray
      for (let i = 0; i < (tall ? 60 : 110); i++) { const [bx, by, r] = R.pick(B), a = R(0, 6.28), q = r * R(0.5, 1.12), lx = bx + Math.cos(a) * q, ly = by + Math.sin(a) * q, lit = Math.sin(a) < 0.1; c.fillStyle = lit ? this.a(R() < 0.4 ? this.lite(P.lite, 0.35) : P.lite, 0.8) : this.a(P.deep, 0.5); c.beginPath(); c.ellipse(lx, ly, s * 0.0085, s * 0.005, R(0, 3), 0, Math.PI * 2); c.fill(); }
      if (bl) for (let i = 0; i < 26; i++) { const [bx, by, r] = R.pick(B); c.fillStyle = 'rgba(255,255,255,0.75)'; circleOn(c, bx + R(-1, 1) * r * 0.8, by + R(-1, 0.6) * r * 0.8, s * 0.008); c.fill(); }
      if (P.fruit) for (let i = 0; i < 9; i++) { const [bx, by, r] = R.pick(B), fx = bx + R(-0.6, 0.6) * r, fy = by + R(-0.2, 0.8) * r; c.fillStyle = this.dark(P.fruit, 0.25); circleOn(c, fx, fy, s * 0.02); c.fill(); c.fillStyle = P.fruit; circleOn(c, fx + s * 0.002, fy - s * 0.002, s * 0.017); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; circleOn(c, fx + s * 0.006, fy - s * 0.007, s * 0.005); c.fill(); }
      if (wil) for (let i = 0; i < 26; i++) { const u = R(-1, 1), wx = cx + u * rx * 1.12, wy = cy + ry * 0.1 + R(0, 0.3) * ry, l = s * R(0.22, 0.48); c.strokeStyle = R.pick([P.dark, P.mid, P.lite]); c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + u * s * 0.05, wy + l * 0.6, wx + u * s * 0.03, wy + l); c.stroke(); }
    }
    c.restore();
  },
  frond(c, x, y, len, ang, col, seed) {
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len + len * 0.42, mx = x + Math.cos(ang) * len * 0.55, my = y + Math.sin(ang) * len * 0.75 - len * 0.12;
    c.fillStyle = col; c.beginPath(); const n = 11, up = [], dn = [];
    for (let i = 0; i <= n; i++) { const u = i / n, px = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * ex, py = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * ey, tx = 2 * (1 - u) * (mx - x) + 2 * u * (ex - mx), ty = 2 * (1 - u) * (my - y) + 2 * u * (ey - my), l = Math.hypot(tx, ty) || 1, w = len * 0.13 * Math.sin(3.1416 * Math.pow(u, 0.6)) * (i % 2 ? 1 : 0.45); up.push([px + ty / l * w, py - tx / l * w]); dn.push([px - ty / l * w, py + tx / l * w + len * 0.02]); }
    up.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); dn.reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
  },
  leaf(c, x, y, len, ang, col, vein) {
    c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.25, -len * 0.36, len * 0.75, -len * 0.3, len, 0); c.bezierCurveTo(len * 0.75, len * 0.26, len * 0.25, len * 0.34, 0, 0); c.fill();
    c.strokeStyle = vein || this.a(this.lite(col, 0.4), 0.4); c.lineWidth = Math.max(0.6, len * 0.02); c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.94, 0); for (let i = 1; i < 6; i++) { const u = i / 6.5 * len; c.moveTo(u, 0); c.lineTo(u + len * 0.13, -len * 0.16 * (1 - Math.abs(i / 6 - 0.4))); c.moveTo(u, 0); c.lineTo(u + len * 0.13, len * 0.15 * (1 - Math.abs(i / 6 - 0.4))); } c.stroke(); c.restore();
  },
  bush(c, x, y, s, pal, seed = 1) {
    const R = this.rng(seed + 5), P = this.pal(pal), B = [], n = 9; c.fillStyle = this.a(P.deep, 0.25); c.beginPath(); c.ellipse(x, y + 1, s * 0.62, s * 0.07, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < n; i++) { const u = i / (n - 1); B.push([x + (u - 0.5) * s * 0.95, y - s * (0.14 + 0.26 * Math.sin(u * 3.1416) * R(0.7, 1.15)), s * 0.17 * R(0.8, 1.2)]); }
    c.save(); c.beginPath(); c.rect(x - s, y - s, s * 2, s + 1); c.clip();
    for (const [bx, by, r] of B) { c.fillStyle = P.deep; this.clump(c, bx, by + r * 0.3, r * 1.15, 8); c.fill(); }
    for (const [bx, by, r] of B) { c.fillStyle = P.dark; this.clump(c, bx, by, r, 8); c.fill(); c.fillStyle = P.mid; this.clump(c, bx + r * 0.16, by - r * 0.2, r * 0.74, 8); c.fill(); c.fillStyle = P.lite; this.clump(c, bx + r * 0.3, by - r * 0.38, r * 0.4, 7); c.fill(); }
    for (let i = 0; i < 34; i++) { const [bx, by, r] = R.pick(B); c.fillStyle = R() < 0.6 ? this.a(this.lite(P.lite, 0.3), 0.7) : this.a(P.deep, 0.4); c.beginPath(); c.ellipse(bx + R(-1, 1) * r, by + R(-1, 0.8) * r, s * 0.013, s * 0.008, R(0, 3), 0, Math.PI * 2); c.fill(); }
    if (P.berry) for (let i = 0; i < 12; i++) { const [bx, by, r] = R.pick(B); c.fillStyle = P.berry; circleOn(c, bx + R(-0.8, 0.8) * r, by + R(-0.8, 0.8) * r, s * 0.018); c.fill(); }
    c.restore();
  },
  fern(c, x, y, s, pal, seed = 1) { const R = this.rng(seed + 3), P = this.pal(pal); for (const [col, k] of [[P.dark, 1], [P.mid, 0.88], [P.lite, 0.6]]) for (let i = 0; i < 7; i++) this.frond(c, x, y, s * k * R(0.8, 1.1), -2.75 + i * 0.4 + R(-0.08, 0.08), col); },
  reeds(c, x, y, s, pal, seed = 1) { const R = this.rng(seed + 2), P = this.pal(pal); for (let i = 0; i < 11; i++) { const dx = (i - 5) * s * 0.05 + R(-2, 2), l = s * R(0.6, 1), b = R(-0.14, 0.14) * s; c.strokeStyle = R.pick([P.dark, P.mid, P.lite]); c.lineWidth = s * 0.022; c.beginPath(); c.moveTo(x + dx, y); c.quadraticCurveTo(x + dx, y - l * 0.6, x + dx + b, y - l); c.stroke(); if (i % 3 === 0) { c.strokeStyle = '#7a4a2e'; c.lineWidth = s * 0.055; c.beginPath(); c.moveTo(x + dx + b * 0.8, y - l * 0.88); c.lineTo(x + dx + b, y - l * 1.02); c.stroke(); } } },
  rock(c, x, y, s, pal, seed = 1) {
    const R = this.rng(seed + 8), m = pal.mid || pal.col || '#8d8aa0', P = [], n = 8; for (let i = 0; i <= n; i++) { const a = -3.1416 + 3.1416 * i / n; P.push([x + Math.cos(a) * s * 0.55 * R(0.86, 1.1), y + Math.sin(a) * s * 0.52 * R(0.8, 1.12)]); }
    c.fillStyle = this.a(this.dark(m, 0.7), 0.25); c.beginPath(); c.ellipse(x, y + 1, s * 0.66, s * 0.08, 0, 0, Math.PI * 2); c.fill();
    const g = c.createLinearGradient(x - s * 0.5, y, x + s * 0.4, y - s * 0.6); g.addColorStop(0, this.dark(m, 0.42)); g.addColorStop(0.6, m); g.addColorStop(1, this.lite(m, 0.3)); c.fillStyle = g; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = this.a(this.lite(m, 0.42), 0.55); c.beginPath(); c.moveTo(P[4][0], P[4][1]); c.lineTo(P[6][0], P[6][1]); c.lineTo(P[6][0] - s * 0.13, P[6][1] + s * 0.16); c.lineTo(P[4][0] + s * 0.02, P[4][1] + s * 0.2); c.closePath(); c.fill();
    c.strokeStyle = this.a(this.dark(m, 0.55), 0.5); c.lineWidth = Math.max(0.8, s * 0.018); c.beginPath(); c.moveTo(P[3][0], P[3][1]); c.lineTo(x - s * 0.08, y - s * 0.26); c.lineTo(x - s * 0.16, y); c.moveTo(x - s * 0.08, y - s * 0.26); c.lineTo(x + s * 0.2, y - s * 0.14); c.stroke();
    if (pal.moss) { c.fillStyle = pal.moss; for (let i = 0; i < 9; i++) { this.clump(c, x + R(-0.4, 0.3) * s, y - s * 0.5 + R(-0.05, 0.08) * s, s * R(0.05, 0.1), 7); c.fill(); } }
    if (pal.snow) { c.fillStyle = pal.snow; c.beginPath(); c.moveTo(P[1][0], P[1][1]); for (let i = 2; i < 8; i++) c.lineTo(P[i][0], P[i][1] - 2); c.quadraticCurveTo(x + s * 0.2, y - s * 0.2, x, y - s * 0.32); c.quadraticCurveTo(x - s * 0.3, y - s * 0.16, P[1][0], P[1][1]); c.fill(); }
    c.restore();
  },
  stump(c, x, y, s, pal, seed = 1) { const R = this.rng(seed), t = pal.trunk || '#7b5638'; this.trunk(c, x, y, s * 0.55, s * 0.34, t, R); c.fillStyle = this.lite(t, 0.42); c.beginPath(); c.ellipse(x, y - s * 0.55, s * 0.17, s * 0.06, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = this.a(this.dark(t, 0.2), 0.6); c.lineWidth = 0.9; for (const k of [0.35, 0.68]) { c.beginPath(); c.ellipse(x, y - s * 0.55, s * 0.17 * k, s * 0.06 * k, 0, 0, Math.PI * 2); c.stroke(); } },
  mushroom(c, x, y, s, pal, seed = 1) { const col = pal.cap || '#d9503f'; const g = c.createLinearGradient(x - s * 0.15, 0, x + s * 0.15, 0); g.addColorStop(0, '#cdbba0'); g.addColorStop(1, '#fff6e4'); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.13, y); c.quadraticCurveTo(x - s * 0.06, y - s * 0.3, x - s * 0.1, y - s * 0.55); c.lineTo(x + s * 0.1, y - s * 0.55); c.quadraticCurveTo(x + s * 0.07, y - s * 0.3, x + s * 0.14, y); c.closePath(); c.fill(); c.fillStyle = this.dark(col, 0.35); c.beginPath(); c.ellipse(x, y - s * 0.52, s * 0.42, s * 0.12, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y - s * 0.55, s * 0.44, s * 0.44, 0, Math.PI, 0); c.quadraticCurveTo(x, y - s * 0.44, x - s * 0.44, y - s * 0.55); c.fill(); c.fillStyle = this.a(this.lite(col, 0.5), 0.5); c.beginPath(); c.ellipse(x + s * 0.14, y - s * 0.78, s * 0.17, s * 0.1, -0.5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff3e0'; for (const [dx, dy, r] of [[-0.22, 0.7, 0.06], [0.03, 0.86, 0.07], [0.26, 0.66, 0.05], [-0.06, 0.64, 0.04]]) { circleOn(c, x + dx * s, y - dy * s, r * s); c.fill(); } },
  grass(c, x0, x1, f, len, cols, seed = 1) { const R = this.rng(seed + 21); for (let row = 0; row < 3; row++) for (let x = x0; x < x1; x += R(1.6, 3.4) * Math.max(1, len / 16)) { const y = f(x) + 1, L = len * R(0.55, 1.05) * (1 - row * 0.17), b = Math.sin(x * 0.02 + row) * len * 0.28 + R(-0.16, 0.16) * len, w = Math.max(0.8, len * 0.055); c.fillStyle = R.pick(cols[Math.min(row, cols.length - 1)].split ? [cols[Math.min(row, cols.length - 1)]] : cols[row]); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.4 + b * 0.3, y - L * 0.6, x + b, y - L); c.quadraticCurveTo(x + w * 0.8 + b * 0.3, y - L * 0.5, x + w, y); c.closePath(); c.fill(); } },
  flowers(c, x0, x1, f, cols, seed = 1, every = 26, s = 1) { const R = this.rng(seed + 31); for (let x = x0; x < x1; x += R(0.4, 1.7) * every) { const y = f(x), L = R(6, 13) * s, col = R.pick(cols); c.strokeStyle = '#3f7d3d'; c.lineWidth = s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s, y - L * 0.5, x, y - L); c.stroke(); c.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + x; circleOn(c, x + Math.cos(a) * 2 * s, y - L + Math.sin(a) * 2 * s, 1.55 * s); c.fill(); } c.fillStyle = '#ffc53d'; circleOn(c, x, y - L, 1.3 * s); c.fill(); } },
  fence(c, x0, x1, f, s, col, seed = 1) { const R = this.rng(seed + 4); for (const k of [0.38, 0.72]) for (let x = x0; x < x1; x += s * 0.9) { const xe = Math.min(x1, x + s * 0.9); c.strokeStyle = this.dark(col, 0.35); c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(x, f(x) - s * k + 1); c.lineTo(xe, f(xe) - s * k + 1); c.stroke(); c.strokeStyle = this.lite(col, 0.12); c.lineWidth = s * 0.075; c.beginPath(); c.moveTo(x, f(x) - s * k); c.lineTo(xe, f(xe) - s * k); c.stroke(); } for (let x = x0; x <= x1 + 1; x += s * 0.9) { const y = f(x), h = s * R(0.95, 1.08); c.fillStyle = this.dark(col, 0.35); rrOn(c, x - s * 0.085, y - h, s * 0.17, h + 2, s * 0.05); c.fill(); c.fillStyle = col; rrOn(c, x - s * 0.045, y - h, s * 0.125, h + 1, s * 0.05); c.fill(); c.fillStyle = this.a('#ffffff', 0.25); c.fillRect(x + s * 0.03, y - h + 2, s * 0.03, h - 3); } },
  house(c, x, y, s, pal = {}, seed = 1) {
    const R = this.rng(seed + 6), wall = pal.wall || '#f3e2c4', roof = pal.roof || '#c4573f', w = s * 0.9, h = s * 0.55, ink = this.dark(wall, 0.55);
    c.fillStyle = this.a(ink, 0.2); c.beginPath(); c.ellipse(x, y + 1, w * 0.62, s * 0.05, 0, 0, Math.PI * 2); c.fill();
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, this.dark(wall, 0.24)); g.addColorStop(1, this.lite(wall, 0.15)); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h);
    c.strokeStyle = this.a(ink, 0.5); c.lineWidth = s * 0.03; for (const k of [-0.5, -0.17, 0.17, 0.5]) { c.beginPath(); c.moveTo(x + k * w, y); c.lineTo(x + k * w, y - h); c.stroke(); } c.beginPath(); c.moveTo(x - w / 2, y - h * 0.5); c.lineTo(x + w / 2, y - h * 0.5); c.stroke();
    if (pal.chimney !== 0) { c.fillStyle = this.dark(roof, 0.4); c.fillRect(x + w * 0.2, y - h - s * 0.42, s * 0.12, s * 0.3); }
    const ry = y - h - s * 0.4; c.fillStyle = this.dark(roof, 0.35); c.beginPath(); c.moveTo(x - w * 0.62, y - h + s * 0.04); c.lineTo(x - w * 0.34, ry); c.lineTo(x + w * 0.34, ry); c.lineTo(x + w * 0.62, y - h + s * 0.04); c.closePath(); c.fill(); c.save(); c.clip();
    for (let j = 0; j < 6; j++) for (let i = -8; i < 9; i++) { const tx = x + (i + (j & 1) / 2) * s * 0.1, ty = ry + j * s * 0.085; c.fillStyle = tMix(roof, j & 1 ? '#ffffff' : '#2a1838', R(0.02, 0.2)); rrOn(c, tx - s * 0.048, ty, s * 0.096, s * 0.1, s * 0.03); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.13)'; c.fillRect(x, ry, w, s * 0.5); c.restore();
    c.fillStyle = this.dark(pal.door || '#7a4a2e', 0.1); rrOn(c, x - s * 0.08, y - s * 0.3, s * 0.16, s * 0.3, s * 0.05); c.fill(); c.fillStyle = '#ffc53d'; circleOn(c, x + s * 0.045, y - s * 0.14, s * 0.014); c.fill();
    for (const k of [-0.32, 0.32]) { c.fillStyle = ink; c.fillRect(x + k * w - s * 0.085, y - h * 0.82, s * 0.17, s * 0.19); c.fillStyle = pal.glass || '#ffe08a'; c.fillRect(x + k * w - s * 0.068, y - h * 0.82 + s * 0.016, s * 0.136, s * 0.157); c.fillStyle = ink; c.fillRect(x + k * w - s * 0.007, y - h * 0.82, s * 0.014, s * 0.19); c.fillRect(x + k * w - s * 0.08, y - h * 0.82 + s * 0.085, s * 0.16, s * 0.014); c.fillStyle = '#5a9a4a'; c.fillRect(x + k * w - s * 0.1, y - h * 0.82 + s * 0.185, s * 0.2, s * 0.035); for (let i = 0; i < 5; i++) { c.fillStyle = R.pick(['#ff8fb0', '#ffd447', '#ffffff']); circleOn(c, x + k * w - s * 0.08 + i * s * 0.04, y - h * 0.82 + s * 0.18, s * 0.018); c.fill(); } }
  },
  windmill(c, x, y, s, pal = {}, ang = 0.4) {
    const wall = pal.wall || '#f1e4cc', roof = pal.roof || '#b5523f'; const g = c.createLinearGradient(x - s * 0.2, 0, x + s * 0.2, 0); g.addColorStop(0, this.dark(wall, 0.32)); g.addColorStop(0.7, wall); g.addColorStop(1, this.lite(wall, 0.3)); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.2, y); c.lineTo(x - s * 0.12, y - s * 0.62); c.lineTo(x + s * 0.12, y - s * 0.62); c.lineTo(x + s * 0.2, y); c.closePath(); c.fill();
    c.fillStyle = this.a(this.dark(wall, 0.4), 0.3); for (let i = 0; i < 9; i++) c.fillRect(x - s * 0.15 + (i % 3) * s * 0.1, y - s * 0.1 - Math.floor(i / 3) * s * 0.17, s * 0.06, s * 0.02);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - s * 0.16, y - s * 0.6); c.quadraticCurveTo(x, y - s * 0.94, x + s * 0.16, y - s * 0.6); c.closePath(); c.fill(); c.fillStyle = this.dark('#7a4a2e', 0.2); rrOn(c, x - s * 0.05, y - s * 0.16, s * 0.1, s * 0.16, s * 0.04); c.fill(); c.fillStyle = '#ffe08a'; circleOn(c, x, y - s * 0.4, s * 0.035); c.fill();
    if (ang !== null) this.sails(c, x, y - s * 0.62, s * 0.46, pal.sail || '#fff7e6', ang);
  },
  sails(c, x, y, r, col, ang) { c.save(); c.translate(x, y); c.rotate(ang); for (let i = 0; i < 4; i++) { c.rotate(1.5708); c.strokeStyle = '#6b4630'; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(0, 0); c.lineTo(r, 0); c.stroke(); c.fillStyle = this.a(col, 0.92); c.fillRect(r * 0.2, 0, r * 0.78, r * 0.22); c.strokeStyle = 'rgba(107,70,48,0.6)'; c.lineWidth = r * 0.02; c.beginPath(); for (let k = 0; k < 5; k++) { c.moveTo(r * (0.2 + k * 0.195), 0); c.lineTo(r * (0.2 + k * 0.195), r * 0.22); } c.moveTo(r * 0.2, r * 0.11); c.lineTo(r * 0.98, r * 0.11); c.stroke(); } c.fillStyle = '#6b4630'; circleOn(c, 0, 0, r * 0.07); c.fill(); c.restore(); },
  // masonry in the box x, y, w, h: courses of worn blocks, lit from the upper right. o: { row, moss, round (shade it like a round tower) }
  stones(c, x, y, w, h, col = '#a59d9a', seed = 1, o = {}) {
    const R = this.rng(seed + 90), rh = o.row || 15; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = this.dark(col, 0.52); c.fillRect(x, y, w, h);
    for (let j = 0, yy = y; yy < y + h; j++) {
      const H2 = rh * R(0.86, 1.14); let xx = x - R(0, 20);
      while (xx < x + w) {
        const bw = rh * R(1.2, 2.3), k = R(), b = k < 0.1 ? this.dark(col, 0.2) : k > 0.88 ? this.lite(col, 0.2) : this.mix(col, k < 0.5 ? '#8f8578' : '#a9b0c4', R(0, 0.2)); const X = xx + 0.9, Y = yy + 0.9, A = bw - 1.8, B = H2 - 1.8;
        c.fillStyle = b; rrOn(c, X, Y, A, B, 2.6); c.fill(); c.fillStyle = this.a(this.lite(b, 0.5), 0.55); rrOn(c, X + 1.4, Y + 0.5, A - 3, 1.7, 0.8); c.fill(); c.fillRect(X + A - 1.8, Y + 2, 1, B - 5); c.fillStyle = this.a(this.dark(b, 0.4), 0.5); rrOn(c, X + 1, Y + B - 2.4, A - 2, 2, 1); c.fill();
        for (let i = 0; i < 3; i++) { c.fillStyle = this.a(R() < 0.5 ? '#ffffff' : '#2a1838', R(0.05, 0.15)); circleOn(c, X + R(2, A - 2), Y + R(2, B - 2), R(0.5, 1.5)); c.fill(); }
        if (R() < 0.07) { c.strokeStyle = this.a('#2a1838', 0.4); c.lineWidth = 0.8; c.beginPath(); c.moveTo(X + A * 0.4, Y); c.lineTo(X + A * 0.52, Y + B * 0.4); c.lineTo(X + A * 0.44, Y + B * 0.8); c.stroke(); }
        xx += bw;
      }
      yy += H2;
    }
    if (o.moss !== 0) for (let i = 0; i < w * h / 5200 * (o.moss || 1); i++) { const mx = x + R(0, w), my = y + h - R(0, h) * R(0.2, 1); for (let q = 0; q < 9; q++) { c.fillStyle = this.a(R.pick(['#6d9a4c', '#4e7d45', '#86b35a']), 0.4); circleOn(c, mx + R(-13, 13), my + R(-5, 5), R(1.4, 4)); c.fill(); } }
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(34,22,60,' + (o.round ? 0.52 : 0.26) + ')'); g.addColorStop(o.round ? 0.62 : 0.8, 'rgba(34,22,60,0)'); g.addColorStop(o.round ? 0.78 : 0.95, 'rgba(255,236,190,0.13)'); g.addColorStop(1, 'rgba(34,22,60,' + (o.round ? 0.24 : 0.05) + ')'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
  },
  // boards in the box x, y, w, h. o: { up: true (they stand upright), row: their width, nails }
  boards(c, x, y, w, h, col = '#a8703f', seed = 1, o = {}) {
    const R = this.rng(seed + 40), rh = o.row || 12, L = o.up ? w : h, M = o.up ? h : w, n = Math.max(1, Math.round(L / rh)), b = L / n; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); if (o.up) c.transform(0, 1, 1, 0, 0, 0);
    c.fillStyle = this.dark(col, 0.6); c.fillRect(0, 0, M, L);
    for (let i = 0; i < n; i++) {
      const q = this.mix(col, R() < 0.5 ? '#5e3a26' : '#d9a566', R(0, 0.24)), y0 = i * b + 0.5, hh = b - 1.1; c.fillStyle = q; c.fillRect(0, y0, M, hh); c.fillStyle = this.a(this.lite(q, 0.5), 0.5); c.fillRect(0, o.up ? y0 + hh - 1.3 : y0, M, 1.3); c.fillStyle = this.a(this.dark(q, 0.45), 0.5); c.fillRect(0, o.up ? y0 : y0 + hh - 1.6, M, 1.6);
      c.strokeStyle = this.a(this.dark(q, 0.4), 0.42); c.lineWidth = 0.7; for (let k = 0; k < 3; k++) { const yy = y0 + hh * R(0.2, 0.85), f = R(0, 6); c.beginPath(); for (let m = 0; m <= M; m += 8) c.lineTo(m, yy + Math.sin(m * 0.045 + f) * 0.9); c.stroke(); }
      if (R() < 0.4) { const kx = R(6, Math.max(7, M - 6)); c.strokeStyle = this.a(this.dark(q, 0.5), 0.6); c.beginPath(); c.ellipse(kx, y0 + hh / 2, 3.4, 1.7, 0, 0, 6.3); c.stroke(); c.beginPath(); c.ellipse(kx, y0 + hh / 2, 1.5, 0.8, 0, 0, 6.3); c.stroke(); }
      if (o.nails !== 0) for (const nx of [4, M - 4]) { c.fillStyle = '#3a2a2a'; circleOn(c, nx, y0 + hh / 2, 1.1); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; circleOn(c, nx + 0.3, y0 + hh / 2 - 0.4, 0.4); c.fill(); }
    }
    c.restore();
  },
  // a beam from (x0, y0) to (x1, y1), t thick
  beam(c, x0, y0, x1, y1, t = 8, col = '#8a5a35', seed = 1) { const l = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); this.boards(c, 0, -t / 2, l, t, col, seed, { row: t, nails: 0 }); c.strokeStyle = this.a(this.dark(col, 0.65), 0.8); c.lineWidth = 1; c.strokeRect(0, -t / 2, l, t); c.restore(); },
  tower(c, x, y, s, pal = {}, seed = 1) {
    const w = s * 0.24, wall = pal.wall || '#a8a2b4', roof = pal.roof || '#5a6fb5', R = this.rng(seed + 9); const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, this.dark(wall, 0.38)); g.addColorStop(0.65, wall); g.addColorStop(1, this.lite(wall, 0.25)); c.fillStyle = g; c.fillRect(x - w / 2, y - s * 0.66, w, s * 0.66); c.fillRect(x - w * 0.62, y - s * 0.74, w * 1.24, s * 0.1);
    c.fillStyle = this.a(this.dark(wall, 0.4), 0.28); for (let i = 0; i < 16; i++) c.fillRect(x + R(-0.45, 0.3) * w, y - s * R(0.02, 0.62), w * 0.17, s * 0.016); for (let i = 0; i < 4; i++) { c.fillStyle = g; c.fillRect(x - w * 0.62 + i * w * 0.345, y - s * 0.785, w * 0.2, s * 0.05); }
    if (pal.roof !== 0) { c.fillStyle = this.dark(roof, 0.25); c.beginPath(); c.moveTo(x - w * 0.66, y - s * 0.75); c.lineTo(x, y - s * 1.06); c.lineTo(x + w * 0.66, y - s * 0.75); c.closePath(); c.fill(); c.fillStyle = this.lite(roof, 0.1); c.beginPath(); c.moveTo(x - w * 0.05, y - s * 0.75); c.lineTo(x, y - s * 1.06); c.lineTo(x + w * 0.66, y - s * 0.75); c.closePath(); c.fill(); }
    c.fillStyle = pal.glass || '#ffd98a'; rrOn(c, x - w * 0.12, y - s * 0.56, w * 0.24, s * 0.1, w * 0.11); c.fill(); rrOn(c, x - w * 0.1, y - s * 0.3, w * 0.2, s * 0.08, w * 0.1); c.fill();
  },
  tent(c, x, y, s, pal = {}) { const a = pal.a || '#e2574c', b = pal.b || '#fff3dc', n = 8; for (const [yy, y2, w, w2] of [[y, y - s * 0.38, 0.5, 0.52]]) for (let i = 0; i < n; i++) { const u = i / n - 0.5, v = (i + 1) / n - 0.5; c.fillStyle = tMix(i & 1 ? a : b, '#2a1838', 0.3 * (1 - (i + 1) / n)); c.beginPath(); c.moveTo(x + u * s * w * 2, yy); c.lineTo(x + v * s * w * 2, yy); c.lineTo(x + v * s * w2 * 2, y2); c.lineTo(x + u * s * w2 * 2, y2); c.closePath(); c.fill(); } for (let i = 0; i < n; i++) { const u = i / n - 0.5, v = (i + 1) / n - 0.5; c.fillStyle = tMix(i & 1 ? a : b, '#2a1838', 0.24 * (1 - (i + 1) / n)); c.beginPath(); c.moveTo(x + u * s * 1.12, y - s * 0.37); c.quadraticCurveTo(x + (u + v) / 2 * s * 1.12, y - s * 0.31, x + v * s * 1.12, y - s * 0.37); c.lineTo(x, y - s * 0.86); c.closePath(); c.fill(); } c.strokeStyle = '#6b4630'; c.lineWidth = s * 0.014; c.beginPath(); c.moveTo(x, y - s * 0.85); c.lineTo(x, y - s * 1.02); c.stroke(); c.fillStyle = a; c.beginPath(); c.moveTo(x, y - s * 1.02); c.lineTo(x + s * 0.16, y - s * 0.97); c.lineTo(x, y - s * 0.92); c.fill(); c.fillStyle = '#2b1c33'; c.beginPath(); c.moveTo(x - s * 0.08, y); c.quadraticCurveTo(x, y - s * 0.3, x + s * 0.08, y); c.fill(); },
  lamp(c, x, y, s, pal = {}) { const m = pal.col || '#3a3550'; c.fillStyle = m; c.fillRect(x - s * 0.02, y - s * 0.82, s * 0.04, s * 0.82); rrOn(c, x - s * 0.07, y - s * 0.05, s * 0.14, s * 0.05, 2); c.fill(); c.fillStyle = pal.glow || '#ffe08a'; c.beginPath(); c.moveTo(x - s * 0.05, y - s * 0.82); c.lineTo(x - s * 0.075, y - s * 0.97); c.lineTo(x + s * 0.075, y - s * 0.97); c.lineTo(x + s * 0.05, y - s * 0.82); c.closePath(); c.fill(); c.fillStyle = m; c.beginPath(); c.moveTo(x - s * 0.095, y - s * 0.965); c.lineTo(x, y - s * 1.04); c.lineTo(x + s * 0.095, y - s * 0.965); c.closePath(); c.fill(); },
  // a wooden board on posts, for words that belong in the world: returns nothing; draw the words on it live with text()
  sign(c, x, y, w, h, pal = {}, seed = 1) { const col = pal.wood || '#b5793f', R = this.rng(seed + 12), top = y - h - (pal.leg === undefined ? 22 : pal.leg); for (const s of [-1, 1]) { c.fillStyle = this.dark(col, 0.42); rrOn(c, x + s * w * 0.34 - 4, top + 3, 8, y - top - 1, 2); c.fill(); c.fillStyle = this.dark(col, 0.18); rrOn(c, x + s * w * 0.34 - 1.5, top + 3, 5, y - top - 1, 2); c.fill(); } c.fillStyle = this.dark(col, 0.5); rrOn(c, x - w / 2, top + 2.5, w, h, 6); c.fill(); c.fillStyle = col; rrOn(c, x - w / 2, top, w, h - 1, 6); c.fill(); c.save(); c.clip(); for (let j = 0; j < h / 14; j++) { c.fillStyle = this.a(j & 1 ? '#ffffff' : '#2a1838', 0.05); c.fillRect(x - w / 2, top + j * 14, w, 14); c.strokeStyle = this.a(this.dark(col, 0.45), 0.4); c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - w / 2, top + j * 14); c.lineTo(x + w / 2, top + j * 14 + R(-1, 1)); for (let i = 0; i < 2; i++) { const yy = top + j * 14 + R(3, 11), xx = x + R(-0.5, 0.1) * w; c.moveTo(xx, yy); c.quadraticCurveTo(xx + w * 0.15, yy + R(-2, 2), xx + w * R(0.2, 0.4), yy); } c.stroke(); } c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x - w / 2, top, w, 1.8); c.restore(); c.fillStyle = '#d8d3c8'; for (const [sx, sy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { circleOn(c, x + sx * (w / 2 - 6), top + 6 + sy * (h - 13), 1.9); c.fill(); } },
  barrel(c, x, y, s, pal = {}) { const col = pal.wood || '#9a5f35', g = c.createLinearGradient(x - s * 0.4, 0, x + s * 0.4, 0); g.addColorStop(0, this.dark(col, 0.45)); g.addColorStop(0.62, col); g.addColorStop(1, this.lite(col, 0.18)); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.32, y); c.quadraticCurveTo(x - s * 0.46, y - s * 0.5, x - s * 0.32, y - s); c.lineTo(x + s * 0.32, y - s); c.quadraticCurveTo(x + s * 0.46, y - s * 0.5, x + s * 0.32, y); c.closePath(); c.fill(); c.strokeStyle = this.a(this.dark(col, 0.6), 0.5); c.lineWidth = s * 0.02; for (const k of [-0.2, 0, 0.2]) { c.beginPath(); c.moveTo(x + k * s, y); c.quadraticCurveTo(x + k * s * 1.4, y - s * 0.5, x + k * s, y - s); c.stroke(); } c.fillStyle = '#565a6b'; for (const k of [0.16, 0.76]) { rrOn(c, x - s * 0.4, y - s * (k + 0.09), s * 0.8, s * 0.09, 2); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.3)'; for (const k of [0.16, 0.76]) c.fillRect(x + s * 0.02, y - s * (k + 0.08), s * 0.3, s * 0.02); c.fillStyle = this.dark(col, 0.3); c.beginPath(); c.ellipse(x, y - s, s * 0.32, s * 0.07, 0, 0, Math.PI * 2); c.fill(); },
  crate(c, x, y, s, pal = {}) { const col = pal.wood || '#b9844c', X = x - s / 2, Y = y - s; c.fillStyle = this.dark(col, 0.4); rrOn(c, X, Y, s, s, s * 0.06); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = tMix(col, i & 1 ? '#ffffff' : '#2a1838', 0.08); c.fillRect(X + s * 0.05, Y + s * (0.05 + i * 0.23), s * 0.9, s * 0.21); } c.strokeStyle = this.dark(col, 0.2); c.lineWidth = s * 0.13; c.beginPath(); c.moveTo(X + s * 0.12, Y + s * 0.88); c.lineTo(X + s * 0.88, Y + s * 0.12); c.stroke(); c.strokeStyle = this.lite(col, 0.18); c.lineWidth = s * 0.12; c.strokeRect(X + s * 0.07, Y + s * 0.07, s * 0.86, s * 0.86); c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(X + s * 0.03, Y + s * 0.03); c.lineTo(X + s * 0.97, Y + s * 0.03); c.stroke(); c.fillStyle = '#5b4a45'; for (const [i, j] of [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92]]) { circleOn(c, X + i * s, Y + j * s, s * 0.025); c.fill(); } },

  blur(cv, r) {
    if (r <= 0.5) return cv;
    // shrink, then grow in steps: a smooth wide blur for the price of a few copies
    const k = Math.max(1, r / 1.6), w = cv.width, h = cv.height; let a = cv;
    const step = (src, W1, H1) => { const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(W1)); o.height = Math.max(1, Math.round(H1)); const c = o.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, o.width, o.height); return o; };
    let s = 1; while (s * 2 <= k) { s *= 2; a = step(a, w / s, h / s); } a = step(a, w / k, h / k);
    const o = document.createElement('canvas'); o.width = a.width; o.height = a.height; const c = o.getContext('2d'); c.globalAlpha = 1; c.drawImage(a, 0, 0); for (const [dx, dy, al] of [[1, 0, 0.5], [-1, 0, 0.33], [0, 1, 0.25], [0, -1, 0.2]]) { c.globalAlpha = al; c.drawImage(a, dx, dy); }
    return step(o, w, h);
  },
};
