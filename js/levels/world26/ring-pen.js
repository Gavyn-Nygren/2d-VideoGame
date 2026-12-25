/* Pip & Bo - World 26, Circus Big Top, as a pen and a brush draw it (js/quill.js; Dec 2026): what its four levels, all their
   backdrops and the kit P26 (scenes.js and the files after it) share. A travelling circus of about 1900: madder red and cream canvas
   that has seen rain, old gold, bottle green, midnight blue, sawdust. The audience and the company are animals in the
   clothes of the time (LUCKD.guest, js/levels/world8/lucky-guests.js, dresses them).

     RING.sp(key, w, h, ox, oy, fn, k)     a picture painted once with the pen (plain context, colours as they are), for blitSprite
     RING.lay(c, sp, x, y)                 lays such a picture on any context, its origin at (x, y)
     RING.ell / poly / loop / box / inside shapes and "paint inside this shape"
     RING.tube(c, q, w0, w1, col, o)       a limb or a trunk along points; RING.rope(c, q, w, col) a twisted rope
     RING.live(c, q, w0, w1, col, o)       the same limb, cheap enough for every frame
     RING.lines(c, list, w, col(i), o)     Quill.lines with a colour for every line (Quill.lines itself takes one colour)
     RING.bust(c, x, y, s, kind, o)        somebody in the audience from the belt up, the head s big round (x, y)
     RING.at(air, fn)                      a backdrop's painter with this much air in front of it
     RING.mist, RING.cloth, RING.tassels, RING.lettered, RING.wheel   see there
   All painters take a plain 2D context and colours as they are. Light from the upper right. */
'use strict';

WORLDS[25].kits = ['backdrops/world1-drawn.js', 'world8/lucky-kit.js', 'world8/lucky-drawn.js', 'world8/lucky-guests.js'];   // (for the painters in the background: js/painters.js)

const RING = {
  INK: '#2a1c1a', RED: '#a23a31', DRED: '#64242a', ROSE: '#c9705a', CREAM: '#ead9b4', CANVAS: '#d6c096', GOLD: '#c8963a', BRASS: '#ecca7c', TEAL: '#3f6f6a', DTEAL: '#234743', NAVY: '#2c3a58', NIGHT: '#171b2e', SAW: '#cba468', WOOD: '#8d6243', IRON: '#4d4a52',
  COATS: ['#7a3b32', '#3c6a66', '#34456a', '#8f6a34', '#6d4a3a', '#59633c', '#8b8474', '#5d3c4c', '#a2573a', '#46505c'],
  KINDS: ['bunny', 'duck', 'bear', 'cat', 'pig', 'sheep', 'frog', 'fox', 'owl', 'badger'],
  lt: (col, k) => hexOf(qMix(col, '#fff0cf', k)), dk: (col, k) => hexOf(qMix(col, '#1f1418', k)),
  ell: (x, y, rx, ry = rx, rot = 0) => Quill.path(g => g.ellipse(x, y, rx, ry, rot, 0, 6.2832)),
  box: (x, y, w, h, r = 0) => Quill.path(g => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h))),
  poly: (...q) => Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }),
  // a smooth closed shape through these points
  loop: q => Quill.path(g => { const e = Quill.curve(q, true); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }),
  inside(c, P, fn) { c.save(); P.on(c); c.clip(); try { fn(); } finally { c.restore(); } },
  sp(key, w, h, ox, oy, fn, k = 1.4) { return artSprite('ring' + key, w, h, ox, oy, c => { const u = Quill.pure; Quill.pure = true; try { fn(Quill.raw(c)); } finally { Quill.pure = u; } }, k); },
  lay(c, sp, x = 0, y = 0) { if (sp === Quill.none) return; const s = _spriteScale * sp.k; c.drawImage(sp, x - sp.px / s, y - sp.py / s, sp.width / s, sp.height / s); },
  at(air, fn) { return (c, w, h, R, p) => { const a = Quill.air, u = Quill.pure; Quill.air = air; Quill.pure = true; try { fn(c, w, h, R, p); } finally { Quill.air = a; Quill.pure = u; } }; },
  // a tone over what is painted so far, from y0 (none) to y1 (a)
  mist(c, w, y0, y1, col, a, a0 = 0, from = -600) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, a0)); g.addColorStop(1, rgbaOf(col, a)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, from, w, H - from); c.globalCompositeOperation = 'source-over'; },

  // strokes that each have a colour of their own, col(i): laid colour by colour
  lines(c, list, w, col, o) { const M = new Map(); list.forEach((q, i) => { const k = col(i); if (!M.has(k)) M.set(k, [[], []]); M.get(k)[0].push(q); M.get(k)[1].push(i); }); for (const [k, [L, I]] of M) Quill.lines(c, L, typeof w === 'function' ? i => w(I[i]) : w, k, o); },

  // ---------- limbs and ropes
  // the outline of a limb along a curve: w0 thick where it starts, w1 where it ends
  tubeOf(q, w0, w1, swell = 0) {
    const e = Quill.curve(q), n = e.length >> 1, A = [], B = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = e[b * 2] - e[a * 2], dy = e[b * 2 + 1] - e[a * 2 + 1], l = Math.hypot(dx, dy) || 1, u = i / (n - 1), r = (w0 + (w1 - w0) * u) / 2 * (1 + swell * Math.sin(u * 3.1416)), nx = -dy / l * r, ny = dx / l * r; A.push(e[i * 2] + nx, e[i * 2 + 1] + ny); B.unshift(e[i * 2] - nx, e[i * 2 + 1] - ny); if (i === n - 1) for (const s of [0.7, 0, -0.7]) { const k = Math.cos(s * 1.5); A.push(e[i * 2] + nx * s + dx / l * r * k, e[i * 2 + 1] + ny * s + dy / l * r * k); } }
    return Quill.path(g => { const p = A.concat(B); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g._add(p[i], p[i + 1], 0); g.closePath(); });
  },
  tube(c, q, w0, w1, col, o = {}) { const P = this.tubeOf(q, w0, w1, o.swell); Quill.form(c, P, col, Object.assign({ cross: false, k: 0.6 }, o)); return P; },
  live(c, q, w0, w1, col, o = {}) { const P = this.tubeOf(q, w0, w1, o.swell), ink = hexOf(Quill.inkOf(col)); P.on(c); c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = (o.w || 1.4) * 2; c.stroke(); c.fillStyle = col; c.fill(); const e = Quill.curve(q), n = e.length >> 1, D = (d, col2, w, a) => { const z = []; for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), dx = e[i1 * 2] - e[i0 * 2], dy = e[i1 * 2 + 1] - e[i0 * 2 + 1], l = Math.hypot(dx, dy) || 1, r = (w0 + (w1 - w0) * i / (n - 1)) / 2 * d, s = (-dy * Quill.LIGHT[0] + dx * Quill.LIGHT[1]) > 0 ? 1 : -1; z.push(e[i * 2] - dy / l * r * s, e[i * 2 + 1] + dx / l * r * s); } Quill.line(c, z, w, col2, { a, b: a, wob: 0 }); }; D(-0.52, this.dk(col, 0.34), Math.min(w0, w1) * 0.36, 0.06); D(0.42, this.lt(col, 0.32), Math.min(w0, w1) * 0.22, 0.15); return P; },
  rope(c, q, w, col = '#b89a68', seed = 1) {
    const P = this.tubeOf(q, w, w), e = Quill.curve(q), ink = hexOf(Quill.inkOf(col, Quill.air)), L = []; Quill.fill(c, P, col); let run = 0; for (let i = 2; i < e.length; i += 2) { const dx = e[i] - e[i - 2], dy = e[i + 1] - e[i - 1], l = Math.hypot(dx, dy) || 1; run += l; if (run < w * 0.72) continue; run = 0; const nx = -dy / l * w * 0.5, ny = dx / l * w * 0.5, tx = dx / l * w * 0.42, ty = dy / l * w * 0.42; L.push([e[i] - nx - tx, e[i + 1] - ny - ty, e[i] + nx + tx, e[i + 1] + ny + ty]); }
    if (w > 2) Quill.lines(c, L, Math.max(0.55, w * 0.16), rgbaOf(ink, 0.8), { wob: 0, seed, a: 0.1, b: 0.1 }); Quill.ink(c, P, clamp(w * 0.2, 0.6, 1.4), ink, { seed, wob: 0.15 });
  },
  // a line that sags between two points: u 0..1 -> [x, y]
  sag: (x0, y0, x1, y1, s) => u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + s * 4 * u * (1 - u)],

  // ---------- cloth and gold
  // heavy cloth that hangs in n folds: w x h, origin its top left; the hem waves
  cloth(c, w, h, col, n, seed = 1, o = {}) {
    const R = Brush.rng(seed * 7 + 5), ink = hexOf(Quill.inkOf(col, Quill.air)), X = [0]; for (let i = 0; i < n; i++) X.push(X[i] + R(0.7, 1.3)); const k = w / X[n]; for (let i = 0; i <= n; i++) X[i] *= k; const hem = o.hem === undefined ? 5 : o.hem;
    const P = Quill.path(g => { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); for (let i = n - 1; i >= 0; i--) g.quadraticCurveTo((X[i] + X[i + 1]) / 2, h + hem * R(0.7, 1.5), X[i], h - R(0, hem * 0.4)); g.closePath(); });
    Quill.fill(c, P, col); this.inside(c, P, () => {
      for (let i = 0; i < n; i++) { const x = X[i], b = X[i + 1] - x, g = c.createLinearGradient(x, 0, x + b, 0); g.addColorStop(0, this.dk(col, 0.62)); g.addColorStop(0.28, this.dk(col, 0.2)); g.addColorStop(0.62, this.lt(col, 0.2)); g.addColorStop(0.78, col); g.addColorStop(1, this.dk(col, 0.5)); c.fillStyle = g; c.fillRect(x, 0, b + 0.6, h + 12); }
      Quill.dabs(c, [0, 0, w, h], [this.lt(col, 0.3), this.dk(col, 0.45), col], Math.min(150, Math.round(w * h / 260)), { size: [Math.min(16, h * 0.2), Math.min(70, h * 0.5)], ang: 1.57, turn: 0.06, a: 0.32, seed });
      const L = []; for (let i = 0; i <= n; i++) for (let y = R(0, 20); y < h; ) { const l = R(0.16, 0.4) * h; L.push([X[i] + R(-1, 1), y, X[i] + R(-1.4, 1.4), y + l * 0.5, X[i] + R(-1, 1), y + l]); y += l * R(0.8, 1.3); } Quill.lines(c, L, clamp(w / n * 0.05, 0.7, 1.5), ink, { smooth: true, seed, a: 0.3, b: 0.4 });
      Quill.hatch(c, [0, 0, w, h], { ang: 1.2, gap: clamp(w / n * 0.16, 2.4, 5), len: 12, w: 0.8, col: ink, a: 0.5, seed, dens: x => { let i = 0; while (i < n - 1 && X[i + 1] < x) i++; const u = (x - X[i]) / (X[i + 1] - X[i]); return u < 0.3 ? 0.8 - u * 2 : u > 0.86 ? 0.5 : 0; } });
      if (o.top !== 0) { const g = c.createLinearGradient(0, 0, 0, h * 0.3); g.addColorStop(0, 'rgba(20,10,18,0.62)'); g.addColorStop(1, 'rgba(20,10,18,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h * 0.3); }
      if (o.trim) o.trim(X);
    }); Quill.ink(c, P, o.w || 1.3, ink, { seed, wob: 0.4 }); return X;
  },
  // a row of tassels under y, l long
  tassels(c, x0, x1, y, l, col = '#c8963a', every = 5, seed = 1) {
    const R = Brush.rng(seed), A = [], B = [], D = []; for (let x = x0 + every * 0.5; x < x1; x += every) { const d = R(-0.7, 0.7), h = l * R(0.85, 1.1); A.push([x, y, x + d, y + h]); B.push([x + every * 0.22, y + 1, x + d + every * 0.25, y + h * 0.8]); D.push([x - every * 0.34, y, x + d - every * 0.38, y + h]); }
    Quill.lines(c, D, every * 0.4, this.dk(col, 0.6), { a: 0, b: 0.2, wob: 0.1 }); Quill.lines(c, A, every * 0.66, col, { a: 0, b: 0.2, wob: 0.1 }); Quill.lines(c, B, every * 0.2, this.lt(col, 0.6), { a: 0, b: 0.5, wob: 0 });
  },
  // a band of gold braid, w long, h high
  braid(c, x, y, w, h, col = '#c8963a', seed = 1) {
    Quill.fill(c, this.box(x, y, w, h), col); const L = [], M = []; for (let u = 1; u < w; u += h * 0.62) { L.push([x + u, y + h * 0.12, x + u + h * 0.4, y + h * 0.88]); M.push([x + u + h * 0.24, y + h * 0.12, x + u + h * 0.5, y + h * 0.55]); }
    Quill.lines(c, L, clamp(h * 0.12, 0.5, 1.2), this.dk(col, 0.6), { a: 0, b: 0, wob: 0 }); Quill.lines(c, M, clamp(h * 0.12, 0.5, 1.4), this.lt(col, 0.65), { a: 0, b: 0, wob: 0 }); Quill.lines(c, [[x, y, x + w, y], [x, y + h, x + w, y + h]], clamp(h * 0.14, 0.7, 1.4), hexOf(Quill.inkOf(col, Quill.air)), { a: 0, b: 0, wob: 0.2, seed });
  },
  // a lathe-turned gold ball on top of something
  knob(c, x, y, r, col = '#c8963a') { Quill.form(c, this.ell(x, y, r, r), col, { w: clamp(r * 0.16, 0.8, 1.6), shade: 0.5, cross: false }); Quill.fill(c, this.ell(x + r * 0.32, y - r * 0.36, r * 0.24, r * 0.2, -0.6), '#fff6dc'); },
  // a glass bulb of the time on its brass cap, hanging (or standing, up = -1) from (x, y); lit by its own thread
  bulb(c, x, y, r, col = '#ffe3a0', up = 1) {
    const g = c.createRadialGradient(x, y + r * 1.5 * up, r * 0.3, x, y + r * 1.5 * up, r * 3.2); g.addColorStop(0, rgbaOf(col, 0.42)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(x - r * 3.4, y + r * 1.5 * up - r * 3.4, r * 6.8, r * 6.8);
    Quill.fill(c, this.box(x - r * 0.5, up > 0 ? y - r * 0.2 : y - r * 0.6, r, r * 0.8), '#6b4a2c'); const P = this.ell(x, y + r * 1.5 * up, r * 0.92, r * 1.08); Quill.fill(c, P, hexOf(qMix(col, '#fff6dc', 0.35))); Quill.ink(c, P, clamp(r * 0.22, 0.4, 1), rgbaOf('#6b4326', 0.85), { wob: 0.1 }); if (r > 2.2) Quill.lines(c, [[x - r * 0.3, y + r * 1.2 * up, x, y + r * 1.8 * up, x + r * 0.3, y + r * 1.2 * up]], r * 0.2, '#d98a3a', { wob: 0 });
  },
  // painted letters with a worn edge, their middle at (x, y)
  lettered(c, str, x, y, size, col, o = {}) { c.save(); c.translate(x, y); if (o.ang) c.rotate(o.ang); c.font = Quill.face(`${size}px "Lilita One"`); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.drop !== 0) { c.fillStyle = o.drop || this.INK; c.fillText(str, -size * 0.05, size * 0.06); } if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = size * 0.13; c.strokeText(str, 0, 0); } c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); },
  // a carved wagon wheel: r big, sun rays between its spokes
  wheel(c, x, y, r, col = '#a23a31', n = 10, o = {}) {
    const ink = hexOf(Quill.inkOf(col)); if (o.sun !== 0) { const S = Quill.path(g => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, d = 3.1416 / n; g.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); g.lineTo(x + Math.cos(a - d * 0.55) * r * 0.6, y + Math.sin(a - d * 0.55) * r * 0.6); g.lineTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); g.lineTo(x + Math.cos(a + d * 0.55) * r * 0.6, y + Math.sin(a + d * 0.55) * r * 0.6); g.closePath(); } }); Quill.fill(c, S, o.ray || '#d9a441'); Quill.shade(c, S, ink, { a: 0.4 }); Quill.ink(c, S, clamp(r * 0.03, 0.6, 1.1), ink, {}); }
    else for (let i = 0; i < n; i++) { const a = i / n * 6.2832; Quill.line(c, [x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], clamp(r * 0.13, 1.6, 7), ink, { a: 0, b: 0 }); Quill.line(c, [x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], clamp(r * 0.08, 1, 5), col, { a: 0, b: 0 }); }
    const ring = (r0, r1, k) => { const P = Quill.path(g => { g.arc(x, y, r0, 0, 6.2832); g.closePath(); g.moveTo(x + r1, y); g.arc(x, y, r1, 6.2832, 0, true); g.closePath(); }); Quill.fill(c, P, k); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x - r0, y - r0, r0 * 2, r0 * 2], [this.lt(k, 0.35), this.dk(k, 0.35)], 26, { size: [r * 0.12, r * 0.4], ang: (X, Y) => Math.atan2(Y - y, X - x) + 1.57, a: 0.4 }); c.restore(); Quill.ink(c, P, clamp(r * 0.04, 0.8, 1.8), ink, {}); };
    ring(r, r * 0.9, '#544e50'); ring(r * 0.91, r * 0.78, col); Quill.form(c, this.ell(x, y, r * 0.2), this.lt(col, 0.12), { w: clamp(r * 0.04, 0.8, 1.6) }); this.knob(c, x, y, r * 0.1);
  },

  // ---------- what only shows later
  // for a level's pictures() hook (js/painters.js): list(add, w, h) adds jobs. A job may put everything in G.mst where it likes, and
  // look(x, y, k, o) goes through the picture (w x h px) whose top left corner is (x, y), with every thing of the course in state k
  // (and with what o says, if it has such a thing at all).
  // After every job the level is as it was. A painter in the background does them all at once; when the page has to paint for
  // itself (the game opened from a file) it does one after the other, a little in every frame, so that nothing halts.
  tour(M, list) {
    const w = W / Cam.cfg.min, h = H / Cam.cfg.min; let q = this._tour; if (!q || q.level !== G.level || q.M !== M) { q = this._tour = { level: G.level, M, at: 0, jobs: [] }; list(f => q.jobs.push(f), w, h); }
    if (Painters.on) { for (const f of q.jobs) this.job(M, f, w); return; }
    if (q.at >= q.jobs.length) return; const n = Quill._wait; this.job(M, q.jobs[q.at], w); if (Quill._wait === n) q.at++; if (q.at < q.jobs.length) Quill.waits();
  },
  job(M, f, w) {
    const st = G.mst, T = st.c && st.c.T || [], keep = Object.assign({}, st), parts = ['D', 'W', 'K', 'P', 'T'].filter(k => st[k] && typeof st[k] === 'object' && !Array.isArray(st[k])).map(k => [st[k], Object.assign({}, st[k])]), items = T.map(q => [q, Object.assign({}, q)]), men = G.players.map(p => [p, Object.assign({}, p)]), was = [Cam.x, Cam.y, Cam.z, G.clock], fw = P26.fw, back = ([q, o]) => { for (const k in q) if (!(k in o)) delete q[k]; Object.assign(q, o); };
    try { f((x, y, k = 0, o) => { for (const q of T) if (q.x > x - 700 && q.x < x + w + 700) { q.st = k; q.t = 0.15 + k * 0.45; if (o) for (const n in o) if (n in q) q[n] = o[n]; } G.clock = 40 + k * 0.37 + x * 0.001; Object.assign(Cam, { x, y, z: Cam.cfg.min }); if (M.backdrop) M.backdrop(); M.back(); M.draw(); M.drawTop(); }); }
    finally { parts.forEach(back); items.forEach(back); men.forEach(back); back([st, keep]); [Cam.x, Cam.y, Cam.z, G.clock] = was; P26.fw = fw; }
  },
  // a sky with everything that flies or drifts through it
  sky(name) { const S = Backdrop.def(name), at = (x, y) => ({ x, y, s: 1, on: true }), ch = P26.cheer; P26.cheer = 1; Backdrop.draw(name); for (let j = 0; j < 40; j++) { const t = j * 0.37; if (S.liveSky) S.liveSky(t); if (S.live) S.layers.forEach((L, k) => S.live(t, k, at)); } P26.cheer = ch; },

  // ---------- the audience
  // painted once for every sheet it is needed on, then copied: there are hundreds of them
  _cast: new WeakMap(),
  bust(c, x, y, s, kind, o = {}) {
    const k = s / 19, z = (c.getTransform ? Math.hypot(c.getTransform().a, c.getTransform().b) : 1) * k, key = [kind, o.coat || 0, o.mood || 0, o.hat || 0, o.up ? 1 : 0, Math.round(z * 24)].join(); let M = this._cast.get(c.canvas); if (!M) this._cast.set(c.canvas, M = new Map()); let q = M.get(key);
    if (!q) { q = document.createElement('canvas'); q.width = Math.ceil(66 * z) + 2; q.height = Math.ceil(68 * z) + 2; const g = q.getContext('2d'); g.scale(q.width / 66, q.height / 68); g.translate(32, 66); LUCKD.guest(g, kind, { bust: true, mood: o.mood || 'happy', coat: o.coat, hat: o.hat || 'none', arms: o.up ? [[-15, -40], [18, -42]] : [[-12, -9], [14, -9]] }); M.set(key, q); }
    c.save(); c.translate(x, y + 30 * k); c.scale(o.flip ? -k : k, k); c.drawImage(q, -33.2, -66, 66, 68); c.restore();
  },
  // who sits there: the same for the same random numbers
  who(R, o = {}) { const kind = R.pick(this.KINDS), h = R(); return Object.assign({ kind, coat: R.pick(this.COATS), hat: h < 0.22 ? 'top' : h < 0.42 ? 'bowler' : h < 0.5 ? 'tiara' : 'none', mood: R() < 0.35 ? 'joy' : 'happy', flip: R() < 0.5 }, o); },
};
