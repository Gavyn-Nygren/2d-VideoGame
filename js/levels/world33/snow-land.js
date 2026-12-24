/* Pip & Bo - 33-3 Blizzard Whiteout: its land, drawn by hand (Dec 2026). The things that stand on it are in snow-things.js, the sky
   and the storm in blizzard-art.js, who lives here in snow-beasts.js.
     BLIZ.rock()            the looks of the tile ground: 'peak' (granite under deep snow) and the yeti's cave behind it (wall 'y')
     BLIZ.run(st)           the sled run: { land, far (its far lip), back and roof of the tunnel }, kept pieces (js/slope.js)
     BLIZ.slabs(...)        old ice in great broken slabs, for walls and roofs
     BLIZ.lake(...)         the ice of a lake from the side, and the water under it
   Snow and ice come from World 12's winter kit (WINTER), the rock from storm-rock.js. */
'use strict';

const BLIZ = {
  K: { deep: '#1f4358', mid: '#4d8299', lite: '#a9ccd2', foam: '#f4f7ee', line: '#17303f' },   // the water of the lakes
  STONE: { col: '#929dab', col2: '#728091', deep: '#1f2a40', stone: '#b9c2cb' },
  CUT: { B: 62, W: 88, big: 270, fold: 0.5, seed: 14, contrast: 1.12, tints: ['#7c8a9b', '#a6b0ba', '#6e7a90'], bands: [['#c6cfd4', 7, 260, 0.34], ['#50607a', 9, 190, 0.4], ['#9a94a4', 10, 330, 0.26]] },
  // the ice of the cave and the tunnel: deep blue-green, lit through
  ICE: { cols: ['#3f7189', '#35637c', '#2c566f', '#254b63', '#4c8198'], dark: '#122536' },

  rock() {
    BLIZ.rock = () => {}; const S = this.STONE;
    TERRAINS.peak = Object.assign({ body: 'rock', cut: 'gorge', rim: 'gorge', pure: true, rough: true, top: 'snow', grass: '#f8f5ea', grass2: '#a8bccb', flowers: [], under: 'icicles', cutting: this.CUT }, S);
    TERRAINS.icecave = { body: 'glacier', pure: true, col: '#2f5b74', col2: '#234a62', deep: '#0f1f30', stone: '#5f93a8', top: 'none', grass: '#6f9fb0', grass2: '#4a7a90', flowers: [], under: '' }; TERRAIN_BACKS.y = 'icecave';
    TERRAIN_BODIES.glacier = (c, t, each, [x0, y0, x1, y1]) => BLIZ.slabs(Quill.raw(c), x0, y0, x1, y1, this.ICE);
  },

  // ---------- old ice, broken into slabs: pressed snow in beds between them, light that comes from inside
  slabs(c, x0, y0, x1, y1, o = this.ICE) {
    WINTER.iceBody(c, x0, y0, x1, y1, x => y0, { cols: o.cols }); const n1 = Quill.n1.bind(Quill), L = [], L2 = [];
    // beds of old winters, bent by its own weight
    for (let k = Math.floor(y0 / 74) - 1; k * 74 < y1 + 60; k++) { const h = hash(k, 7), at = X => k * 74 + n1(k * 3, X * 0.004) * 26 + n1(k + 9, X * 0.021) * 6, th = 5 + h % 9; c.fillStyle = h & 1 ? 'rgba(214,234,236,0.16)' : 'rgba(12,30,48,0.2)'; c.beginPath(); for (let X = x0 - 8; X <= x1 + 8; X += 8) c.lineTo(X, at(X)); for (let X = x1 + 8; X >= x0 - 8; X -= 8) c.lineTo(X, at(X) + th + n1(k + 30, X * 0.02) * 4); c.closePath(); c.fill(); const q = [], r = []; for (let X = Math.floor(x0 / 12) * 12 - 12; X <= x1 + 12; X += 12) { q.push(X, at(X)); r.push(X, at(X) + th + 1 + n1(k + 30, X * 0.02) * 4); } L.push(q); if (h % 3) L2.push(r); }
    Quill.lines(c, L, 1, 'rgba(14,34,52,0.4)', { wob: 0.5, seed: 31, a: 0, b: 0 }); Quill.lines(c, L2, 0.9, 'rgba(206,232,236,0.34)', { wob: 0.5, seed: 32, a: 0, b: 0 });
  },

  // ---------- the sled run
  // the glacier the tunnel goes through: where its roof hangs, and how its two mouths are cut (x of the edge at height y)
  roof: d => BZ.at(d) - 262 + Math.sin(d * 0.011) * 18 + Math.sin(d * 0.031) * 8 - 60 * (clamp((BZ.tunnel[0] + 210 - d) / 210, 0, 1) ** 2 + clamp((d - BZ.tunnel[1] + 210) / 210, 0, 1) ** 2),
  run(st) {
    if (st.run) return st.run; const X0 = BZ.x0, f = x => BZ.at(clamp(x - X0, -400, BZ.len)), big = BZ.gaps.find(g => g[2] === 2), [ta, tb] = BZ.tunnel, base = { cut: 'gorge', cutting: this.CUT, depth: 470, ice: [[X0 + ta - 90, X0 + tb + 120]] }, gaps = BZ.gaps.filter(g => g !== big).map(g => ({ x: X0 + (g[0] + g[1]) / 2, w: (g[1] - g[0]) / 2 }));
    const S1 = X0 + BZ.len, land = WINTER.land('bzrun', Object.assign({ f, gaps, x0: X0 - 200, x1: X0 + big[0] }, base)), far = WINTER.land('bzfar', Object.assign({ f, x0: X0 + big[1], x1: S1 }, base));
    // where it meets the tile ground (the yeti's door, the station) it fades into that: no seam in the rock
    const melt = (q, x0, x1) => { const paint = q.paint; q.paint = (c, a, b, lo, hi) => { paint(c, a, b, lo, hi); const l = Math.min(x0 - 60, x1), r = Math.max(x0 + 60, x1); if (b < l || a > r) return; const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(Math.max(a, l), lo - 9, Math.min(b, r) - Math.max(a, l), hi - lo + 18); c.restore(); }; const all = q.draw; q.draw = () => { const V = Cam.view(), a = Math.max(V.x, Math.min(x0, x1)), b = Math.min(V.x + V.w, Math.max(x0, x1)); if (b > a) Slope.draw(q); else all(); }; };
    for (const q of [land, far]) q.t = Object.assign({}, q.t, this.STONE); melt(land, X0 - 190, X0 - 20); melt(far, S1 - 2, S1 - 84);
    const top = x => this.roof(x - X0), mk = (id, o, paint) => { const q = Slope.make(Object.assign({ look: 'snow', id, x0: X0 + ta - 260, x1: X0 + tb + 260 }, o)); q.paint = (c, a, b, lo, hi) => { a = Math.max(a, q.x0); b = Math.min(b, q.x1); if (b > a) paint(Quill.raw(c), a, b, lo, hi, top, f); }; return q; };
    return (st.run = { land, far, back: mk('bztb', { f: x => top(x) - 50, depth: 400 }, this.tunnelBack.bind(this)), roof: mk('bztr', { f: x => top(x) - 400, depth: 520 }, this.tunnelRoof.bind(this)) });
  },
  // the mouths: leaning walls of broken ice. s = -1 the way in (left), 1 the way out
  mouth(s, y, base) { const d = base - y, n = Quill.n1(s + 7, y * 0.021) * 26 + Quill.n1(s + 3, y * 0.07) * 9; return BZ.x0 + (s < 0 ? BZ.tunnel[0] : BZ.tunnel[1]) + s * (-d * 0.16 + 30) + n; },
  _part(c, a, b, lo, hi, base) { // the glacier between its two mouths, as a path
    const X0 = BZ.x0, [ta, tb] = BZ.tunnel, l = a < X0 + ta + 190 ? y => clamp(this.mouth(-1, y, base(X0 + ta)), a, b) : () => a, r = b > X0 + tb - 190 ? y => clamp(this.mouth(1, y, base(X0 + tb)), a, b) : () => b;
    return Quill.path(g => { g.moveTo(l(lo), lo); for (let y = lo; y <= hi + 8; y += 9) g._add(r(y), y, 0); for (let y = hi + 8; y >= lo; y -= 9) g._add(l(y), y, 0); g.closePath(); });
  },
  tunnelBack(c, a, b, lo, hi, top, f) {
    const P = this._part(c, a, b, lo, hi, f), n1 = Quill.n1.bind(Quill); c.save(); P.on(c); c.clip(); this.slabs(c, a, lo, b, hi, { cols: ['#2f6078', '#285369', '#20465c', '#1a3a4f', '#3a7086'] });
    // side caves: arch behind arch, each a little darker and bluer, icicles over the first, crystals and snow on their floor
    for (let k = Math.floor(a / 610) - 1; k * 610 < b + 400; k++) {
      const h = hash(k, 3), x = k * 610 + 200 + h % 180, w = 74 + (h >>> 8) % 46, H2 = 156 + (h >>> 14) % 46, lean = h & 32 ? 1 : -1; if (x + w * 1.4 < a || x - w * 1.4 > b || x < BZ.x0 + BZ.tunnel[0] + 260 || x > BZ.x0 + BZ.tunnel[1] - 260) continue;
      const qq = (i, j) => 1 + 0.16 * n1(k + i * 5, j * 0.27) + 0.05 * n1(k + i, j * 0.8), arch = (s, i) => Quill.path(g => { for (let j = 0; j <= 26; j++) { const u = j / 26 * Math.PI, q = qq(i, j), X = x + i * lean * w * 0.12 - Math.cos(u) * w * s * q, Y = f(X) + 9 - Math.pow(Math.sin(u), 0.62) * H2 * s * q; j ? g._add(X, Y, 0) : g.moveTo(X, Y); } g.closePath(); });
      ['#1f4459', '#183749', '#122b3b', '#0c1f2d'].forEach((col, i) => { const S = arch(1 - i * 0.2, i), B = S.box(), g = c.createLinearGradient(0, B[1], 0, B[1] + B[3]); g.addColorStop(0, qMix(col, '#0a1826', 0.35)); g.addColorStop(1, qMix(col, '#5f93a8', 0.2)); Quill.fill(c, S, g); Quill.shade(c, S, '#0a1826', { gap: 3.4, a: 0.5 }); const q = []; for (let j = 2; j < 25; j++) { const u = j / 26 * Math.PI, v = (1 - i * 0.2) * qq(i, j), X = x + i * lean * w * 0.12 - Math.cos(u) * (w * v + 3); q.push(X, f(X) + 9 - Math.pow(Math.sin(u), 0.62) * (H2 * v + 4)); } Quill.line(c, q, i ? 1.4 : 2.6, rgbaOf('#b4d8de', 0.6 - i * 0.12), { a: 0.2, b: 0.4, seed: k + 3 + i }); Quill.ink(c, S, i ? 1.2 : 2, '#0e1f2e', { seed: k + i }); });
      WINTER.icicles(c, x - w * 0.5, x + w * 0.42, X => { const u = Math.acos(clamp((x - X) / w, -1, 1)); return f(X) + 7 - Math.pow(Math.sin(u), 0.62) * H2 * qq(0, u / Math.PI * 26); }, 26, h % 41, 1.5); WINTER.crystal(c, x + lean * w * 0.62, f(x + lean * w * 0.62) + 9, 34 + h % 22, h & 4 ? '#7fb2c6' : '#8fa6cc', h % 7); WINTER.drift(c, x - lean * w * 0.3, f(x) + 12, w * 1.1, 12, h % 9);
    }
    for (let k = Math.floor(a / 470) - 1; k * 470 < b + 400; k++) { const h = hash(k, 9); if (h % 3 === 0) continue; const x = k * 470 + h % 200, y = top(x), g = c.createLinearGradient(x, y - 40, x - 60, y + 300); g.addColorStop(0, 'rgba(196,234,238,0.22)'); g.addColorStop(1, 'rgba(196,234,238,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 16, y - 60); c.lineTo(x + 22, y - 60); c.lineTo(x + 6, y + 330); c.lineTo(x - 110, y + 330); c.closePath(); c.fill(); }
    // darker towards the roof and the floor; frost low on the wall
    { const g = c.createLinearGradient(0, lo, 0, hi); void g; c.fillStyle = 'rgba(10,22,36,0.5)'; for (const [d0, d1, al] of [[-90, 20, 0.5], [-90, 52, 0.3]]) { c.globalAlpha = al; c.beginPath(); for (let x = a - 4; x <= b + 4; x += 8) c.lineTo(x, top(x) + d0); for (let x = b + 4; x >= a - 4; x -= 8) c.lineTo(x, top(x) + d1 + n1(5, x * 0.02) * 14); c.closePath(); c.fill(); } for (const [d1, al] of [[26, 0.5], [66, 0.28]]) { c.globalAlpha = al; c.beginPath(); for (let x = a - 4; x <= b + 4; x += 8) c.lineTo(x, f(x) - d1 + n1(8, x * 0.018) * 16); c.lineTo(b + 4, hi + 9); c.lineTo(a - 4, hi + 9); c.closePath(); c.fill(); } c.globalAlpha = 1; }
    c.restore();
  },
  tunnelRoof(c, a, b, lo, hi, top, f) {
    const n1 = Quill.n1.bind(Quill), hem = x => top(x) + n1(12, x * 0.031) * 7 + n1(4, x * 0.11) * 2.4, P = this._part(c, a, b, lo, hi, f); c.save(); P.on(c); c.clip(); c.beginPath(); c.moveTo(a - 9, lo - 9); for (let x = a - 9; x <= b + 9; x += 5) c.lineTo(x, hem(x)); c.lineTo(b + 9, lo - 9); c.closePath(); c.clip();
    this.slabs(c, a, lo, b, hi, { cols: ['#86aebd', '#749fb2', '#6490a6', '#567f98', '#a3c4cd'] });
    // dark above, lit along the hem from the snow below
    for (const [d, al] of [[60, 0.16], [110, 0.2], [170, 0.24], [240, 0.3]]) { c.fillStyle = `rgba(16,34,52,${al})`; c.beginPath(); c.moveTo(a - 9, lo - 9); for (let x = a - 9; x <= b + 9; x += 9) c.lineTo(x, hem(x) - d + n1(d, x * 0.012) * 16); c.lineTo(b + 9, lo - 9); c.closePath(); c.fill(); }
    c.restore(); const q = [], q2 = []; for (let x = Math.floor(a / 6) * 6; x <= b; x += 6) { const m0 = this.mouth(-1, hem(x), f(BZ.x0 + BZ.tunnel[0])), m1 = this.mouth(1, hem(x), f(BZ.x0 + BZ.tunnel[1])); if (x < m0 || x > m1) continue; q.push(x, hem(x)); q2.push(x, hem(x) - 3.4); }
    if (q.length > 4) { Quill.line(c, q2, 2.6, 'rgba(226,242,242,0.7)', { a: 0, b: 0, wob: 0.3, seed: 6 }); Quill.line(c, q, 2, '#1d3a4e', { a: 0, b: 0, wob: 0.4, seed: 7 }); for (let k = Math.floor(a / 74) - 1; k * 74 < b; k++) { const h = hash(k, 61), x = k * 74 + h % 60, w = 16 + (h >>> 6) % 40; if (x < a - 40 || x + w > b + 40 || x < q[0] + 6 || x + w > q[q.length - 2] - 6) continue; WINTER.icicles(c, x, x + w, X => hem(X) - 1, 22 + (h >>> 12) % 44, h % 97, 1.7); } }
    // the cut faces of the two mouths, with snow on their steps
    for (const s of [-1, 1]) { const B = f(BZ.x0 + (s < 0 ? BZ.tunnel[0] : BZ.tunnel[1])), xm = this.mouth(s, lo + 200, B); if (xm < a - 160 || xm > b + 160) continue; const E = [], y1 = Math.min(hi, (() => { let y = lo; while (y < hi && y < hem(this.mouth(s, y, B))) y += 6; return y; })()); for (let y = lo; y <= y1; y += 9) E.push(this.mouth(s, y, B), y); Quill.line(c, E, 2.2, '#1d3a4e', { a: 0, b: 0, wob: 0.6, seed: 9 }); Quill.line(c, E.map((v, i) => v - (i & 1 ? 0 : s * 4)), 3, 'rgba(236,246,244,0.6)', { a: 0, b: 0, wob: 0.8, seed: 10 }); }
  },

  // ---------- the lakes, from the side
  // ice between x0 and x1 with its top along y(x): a clear thick sheet, snow blown over it. Kept in pieces 240 px wide
  sheet(i) {
    return GALE.sp('bzsheet' + (i & 3), [0, 12, 240, 44], c => {
      const R = Brush.rng(31 + (i & 3)), n1 = Quill.n1.bind(Quill), per = x => Math.sin(x / 240 * 6.2832 * 2) * 1.6 + Math.sin(x / 240 * 6.2832 * 5 + 1) * 1, und = x => 25 + per(x) * 1.7 + 3 * Math.sin(x / 240 * 6.2832 * 9 + 2), S = Quill.path(g => { g.moveTo(-2, 0); g.lineTo(242, 0); for (let x = 242; x >= -2; x -= 4) g._add(x, und(x), 0); g.closePath(); }); void n1;
      const g = c.createLinearGradient(0, 0, 0, 30); g.addColorStop(0, '#eef5f1'); g.addColorStop(0.3, '#b4d3da'); g.addColorStop(0.75, 'rgba(112,162,180,0.94)'); g.addColorStop(1, 'rgba(78,128,150,0.86)'); Quill.fill(c, S, g); c.save(); S.on(c); c.clip(); c.beginPath(); c.rect(-1, -20, 242, 80); c.clip();
      for (let k = 0; k < 40; k++) { const x = R(-20, 250), y = R(5, 24), l = R(16, 60); c.save(); c.translate(x, y); c.rotate(R(-0.12, 0.12)); c.globalAlpha = 0.3; Quill.press(c, k % 3 ? '#dff0ef' : '#4d7f96', 1 + k % 4, -l / 2, -l * 0.08, l, l * 0.16); c.restore(); }
      const C1 = [], C2 = []; for (let k = 0; k < 7; k++) { let x = R(14, 226), y = 1; const q = [x, y], d = R(-6, 6); for (let j = 0; j < 4; j++) { x += d + R(-7, 7); y += R(4, 8); q.push(clamp(x, 4, 236), Math.min(25, y)); } C1.push(q); if (k & 1) C1.push([q[2], q[3], q[2] + R(6, 16), q[3] + R(3, 9)]); } for (const q of C1) C2.push(q.map((v, j) => v + (j & 1 ? 0 : 1.4))); Quill.lines(c, C2, 1.3, 'rgba(250,254,252,0.8)', { wob: 0.3, seed: 3 }); Quill.lines(c, C1, 1, 'rgba(38,78,100,0.72)', { wob: 0.3, seed: 4 }); for (let k = 0; k < 16; k++) { c.fillStyle = 'rgba(244,251,250,0.75)'; c.beginPath(); c.arc(R(4, 236), R(9, 24), R(0.7, 2), 0, 6.3); c.fill(); }
      c.restore(); const q = []; for (let x = 0; x <= 240; x += 5) q.push(x, und(x)); Quill.line(c, q, 1.5, 'rgba(26,60,80,0.8)', { a: 0, b: 0, wob: 0.2, seed: 5 }); Quill.line(c, [0, 1.6, 120, 1.4, 240, 1.6], 2.6, '#fbfbf2', { a: 0, b: 0, wob: 0.2 }); Quill.line(c, [0, 0, 120, 0, 240, 0], 1.3, rgbaOf(WINTER.line, 0.85), { a: 0, b: 0, wob: 0.2 });
      for (let k = 0; k < 2; k++) WINTER.drift(c, 44 + k * 128 + R(-16, 16), 3, R(56, 94), R(5, 9), i * 5 + k);
    }, 1.42);
  },
  // the broken edge of the ice: s = 1 at its right end
  lip(s, i = 0) { return GALE.sp('bzlip' + (s > 0 ? 'r' : 'l') + (i & 1), [22, 10, 22, 44], c => { c.scale(s, 1); const R = Brush.rng(5 + i), S = GALE.poly([-12, -1, 2, -3, 9 + R(-3, 3), 4, 4, 11, 8 + R(-3, 3), 17, -1, 26, -12, 27]), g = c.createLinearGradient(0, -3, 0, 27); g.addColorStop(0, '#f3f8f4'); g.addColorStop(0.4, '#b9d7dd'); g.addColorStop(1, '#6b9db2'); Quill.fill(c, S, g); Quill.lines(c, [[2, -2, -1, 8, 2, 16, -5, 26], [-1, 8, -10, 10]], 1, 'rgba(38,78,100,0.7)', { wob: 0.3 }); Quill.ink(c, S, 1.5, '#1d3f54', { seed: i + 2 }); }, 1.42); },
  // cakes of ice that drift where it broke
  floe(i) { return GALE.sp('bzfloe' + (i & 3), [22, 12, 22, 14], c => { const R = Brush.rng(50 + i), w = R(9, 16), S = GALE.poly([-w, -2, -w * 0.4, -6 - R(0, 3), w * 0.7, -5, w, 0, w * 0.6, 6, -w * 0.7, 6]); Quill.fill(c, S, '#cfe3e4'); Quill.fill(c, GALE.poly([-w, -2, -w * 0.4, -6 - R(0, 3), w * 0.7, -5, w, 0, 0, 1]), '#f8f9f2'); Quill.ink(c, S, 1.3, '#1d3f54', { seed: i }); }, 1.42); },
  // open or frozen-over water below y0(x), down to the bed: the light gets lost in it, weeds and stones at the bottom
  deep(x0, x1, y0, y1, t, K = this.K) {
    const V = Cam.view(), a = Math.max(x0, V.x - 10), b = Math.min(x1, V.x + V.w + 10); if (b <= a || y0 > V.y + V.h) return; ctx.save(); ctx.beginPath(); ctx.rect(a, y0, b - a, y1 - y0); ctx.clip(); const c = Quill.raw(ctx), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#6fa5b4'); g.addColorStop(0.25, K.mid); g.addColorStop(0.7, K.deep); g.addColorStop(1, '#112a3a'); c.fillStyle = g; c.fillRect(a, y0, b - a, y1 - y0);
    // shafts of light through the ice, slow lines of current
    for (let k = Math.floor((a - 160) / 130); k * 130 < b + 60; k++) { const h = hash(k, 71), x = k * 130 + h % 90 + Math.sin(t * 0.3 + k) * 10, w = 18 + (h >>> 7) % 30; const s = c.createLinearGradient(0, y0, 0, y0 + 190); s.addColorStop(0, 'rgba(214,240,238,0.3)'); s.addColorStop(1, 'rgba(214,240,238,0)'); c.fillStyle = s; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + w, y0); c.lineTo(x + w - 60, y0 + 190); c.lineTo(x - 84, y0 + 190); c.closePath(); c.fill(); }
    const L = []; for (let k = 0; k < 26; k++) { const h = hash(k, 77), u = (h % 1000 / 1000 + t * (0.008 + (h >>> 12) % 9 / 900)) % 1, x = a + u * (b - a + 120) - 60, y = y0 + 34 + (h >>> 5) % Math.max(40, y1 - y0 - 60), l = 24 + (h >>> 9) % 60; L.push([x, y, x + l * 0.5, y - 3 + Math.sin(t + k) * 2, x + l, y]); } FLOOD.lines(L, 1.2, 'rgba(206,232,232,0.3)', { smooth: true, a: 0.4, b: 0.5 }); ctx.restore();
  },
};
