/* Pip & Bo - Winter outfits: what Pip and Bo wear in World 12, painted by hand like the heroes themselves (Dec 2026).
   The system is js/outfits.js; js/outfits-worlds.js says which level wears which. Every piece is a kept picture, six px of the
   painting to one of the hero's own (the body is 132 wide and 156 high, feet at y = 0), so it can have wool, seams and folds.

     curlers      12-1  tam o' shanters with a tartan band (Pip's sprout is the toorie) and argyle jumpers
     sledders     12-2  leather racing helmets, goggles, numbered suits: the same as from behind (js/levels/world12/bobsled-art.js)
     skijumpers   12-3  Pip an old-time jumper: knitted cap with ear flaps and braids, goggles, start number;
                        Bo drives the snow cat: fur hat and a long scarf that streams behind
     hockey       12-4  helmets with a wire cage, jerseys laced at the neck
   Bo's ears always stand up behind the hat, and all goggles and cages leave the eyes free. */
'use strict';

const WOUT = {
  ink: '#2a1d20', cream: '#ebe0c6',
  F(c, pts, col, o) { return WINTER.form(c, pts, col, Object.assign({ ink: this.ink, w: 6.4, cross: false, size: [22, 56] }, o)); },
  L(c, q, w, col, o) { Quill.lines(c, q, w, col, Object.assign({ a: 0, b: 0, wob: 0.3 }, o)); },
  inside(c, P, fn) { c.save(); P.on(c); c.clip(); fn(); c.restore(); },
  // the picture `name` of hero id, painted by this[name](c, id, f), laid over the hero that is being drawn. f: -1, 0 or 1, the way they look
  put(k, name, box, f = 0, at) {
    const [x, y, w, h] = box, sp = QHero.pic('W12' + name + k.id + (f || ''), w / 6, h / 6, -x / 6, -y / 6, c => { c.scale(1 / 6, 1 / 6); this[name](c, k.id, f); }), was = ctx;
    ctx = Quill.raw(k.g); ctx.save(); if (at) at(); blitSprite(sp, 0, 0); ctx.restore(); ctx = was;
  },
  // Bo's ears stand up behind the hat (y: where the hat's top is above them, in the hero's own px)
  ears(k, x, y) { if (!k.id) return; const K = heroArt(), was = ctx, sw = reduceMotion ? 0 : clamp(-k.vx * 0.0011, -0.24, 0.24) + Math.sin(k.t * 2.1) * 0.03; ctx = Quill.raw(k.g); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * x, y); ctx.rotate(s * 0.2 + sw); K.ear(K.skin[1], s); ctx.restore(); } ctx = was; },
  // woollen ribs across a band between two curves
  ribs(c, x0, x1, top, low, gap, col, w = 3) { const q = []; for (let x = x0 + gap / 2; x < x1; x += gap) q.push([x, top(x), x + (x > 0 ? 1.6 : -1.6), low(x)]); this.L(c, q, w, col); },

  // ---------- 12-1: tam o' shanter and argyle
  tam(c, id) {
    const col = id ? '#34496b' : '#8f3b2e', dark = id ? '#1d2a43' : '#571f1b', lite = id ? '#7f98bd' : '#d08a63';
    const C = WINTER.path([[-68, -146], [-112, -160, -96, -186], [-66, -210, 6, -208], [78, -210, 100, -186], [112, -160, 68, -146], [0, -126, -68, -146]]);
    this.F(c, C, col, { seed: 4 + id, w: 7 });
    this.inside(c, C, () => {
      // the wool runs in gathers from the middle of the top to the band
      const q = [], l = []; for (let i = -8; i <= 8; i++) { const a = i / 8, x = a * 100, y = -152 - (1 - a * a) * -8; q.push([a * 16, -202, a * 62, -192, x, y - 14]); l.push([a * 16 + 5, -200, a * 62 + 7, -189, x + 6, y - 14]); }
      this.L(c, l, 2.4, rgbaOf(lite, 0.55), { smooth: true, a: 0.3, b: 0.4 }); this.L(c, q, 3, rgbaOf(dark, 0.75), { smooth: true, a: 0.35, b: 0.2 });
      const D = WINTER.path([[-112, -150], [0, -168, 112, -150], [112, -120], [-112, -120]]); Quill.fill(c, D, rgbaOf(dark, 0.42)); Quill.hatch(c, [-104, -200, 90, 70], { ang: 0.8, gap: 9, len: 22, w: 2.6, col: dark, a: 0.6, dens: 0.7, seed: 3 });
      this.L(c, [[34, -199, 66, -196, 86, -182]], 5, rgbaOf(lite, 0.8), { smooth: true, a: 0.3, b: 0.5 });
    }); Quill.ink(c, C, 7, this.ink, { seed: 4 + id });
    // the band: a real tartan, woven over and under
    const top = x => -150 + 13 * (1 - (x / 68) * (x / 68)), B = WINTER.path([[-69, -152], [0, -126, 69, -152], [68, -131], [0, -120, -68, -131]]); Quill.fill(c, B, id ? '#4c6a5c' : '#c9b184');
    this.inside(c, B, () => { const a = id ? '#22344f' : '#7c2f27', b = id ? '#e6dcc0' : '#4d5a3c'; for (let x = -66; x < 70; x += 22) { c.fillStyle = rgbaOf(a, 0.72); c.fillRect(x, -156, 10, 40); c.fillStyle = rgbaOf(b, 0.85); c.fillRect(x + 14.5, -156, 2.8, 40); } this.L(c, [[-70, -140, 0, -122, 70, -140]], 8, rgbaOf(a, 0.72), { smooth: true }); this.L(c, [[-70, -146, 0, -131, 70, -146]], 2.4, rgbaOf(b, 0.85), { smooth: true }); Quill.hatch(c, [-70, -154, 60, 36], { ang: 0.8, gap: 7, len: 14, w: 2.2, col: this.ink, a: 0.5, dens: 0.6, seed: 6 }); });
    Quill.ink(c, B, 5.4, this.ink, { seed: 8 });
    if (id) { const T = Quill.shaggy(WINTER.oval(0, -214, 16, 14), 7, 6, 3, 0.4); this.F(c, T, this.cream, { w: 4.6, seed: 5, shade: 0.35 }); this.L(c, [[-9, -218, -4, -208], [2, -224, 3, -212], [11, -216, 7, -207]], 2, '#a99a7c'); }
    else { const T = WINTER.oval(0, -205, 13, 6); Quill.fill(c, T, dark); Quill.ink(c, T, 3.6, this.ink, { seed: 2 }); }
  },
  // the two ends of the band's ribbon hang down at the back of the head
  ribbon(c, id, f) { const s = -(f || 1), col = id ? '#4c6a5c' : '#c9b184'; for (const [x, y, w] of [[62, -112, 9], [72, -120, 9]]) this.F(c, [[s * 58, -142], [s * (x + w + 6), y - 14], [s * (x + w), y + 16], [s * x, y + 8], [s * (x - w), y + 18], [s * 56, y - 10, s * 50, -136]], col, { w: 4.4, seed: x, shade: 0.4, size: [10, 24] }); },
  // what is worn on the body: a shape that sits a little proud of it. y0: how high at the sides, dip: how deep the neck
  cloth(c, id, col, y0, dip, o, mark) {
    const w = id ? 71 : 68, P = WINTER.path([[-w, y0], [0, y0 + dip * 2, w, y0], [w + 4, -26, w - 4, -12], [w - 12, 6, w - 30, 7], [0, 10, -w + 30, 7], [-w + 12, 6, -w + 4, -12], [-w - 4, -26, -w, y0]]);
    this.F(c, P, col, Object.assign({ seed: 6 + id, w: 6.4 }, o)); this.inside(c, P, () => { mark(P, w); Quill.hatch(c, [-w - 4, y0, w * 0.8, -y0 + 10], { ang: 0.8, gap: 8, len: 20, w: 2.6, col: this.ink, a: 0.5, dens: (x, y) => clamp(0.75 - (x + w) / w * 0.9 + (y + 20) * 0.006, 0, 0.8), seed: 9 }); });
    Quill.ink(c, P, 6.4, this.ink, { seed: 6 + id }); return P;
  },
  neck(c, w, y0, dip, th, col, line, lace) { const q = [-w, y0, -w * 0.5, y0 + dip * 0.76, 0, y0 + dip, w * 0.5, y0 + dip * 0.76, w, y0], d = q.map((v, i) => v + (i & 1 ? th * 0.45 : 0)); this.L(c, [d], th + 5, this.ink, { smooth: true }); this.L(c, [d], th, col, { smooth: true }); if (line) { const r = []; for (let x = -w + 6; x < w; x += 8) { const y = y0 + dip * (1 - (x / w) * (x / w)) + th * 0.45; r.push([x, y - th * 0.42, x, y + th * 0.42]); } this.L(c, r, 2, line); } },
  argyle(c, id) {
    const col = id ? '#34496b' : '#96402f', b = id ? '#8fb0c4' : '#d9a35c'; this.cloth(c, id, col, -54, 24, {}, (P, w) => {
      for (let i = -2; i <= 2; i++) { const x = i * 34, D = WINTER.path([[x, -44], [x + 17, -17], [x, 10], [x - 17, -17]]); Quill.fill(c, D, i & 1 ? b : this.cream); this.L(c, [[x - 5, -44, x + 14, -14], [x + 8, -44, x - 13, -10]], 1, rgbaOf(this.ink, 0)); }
      const q = []; for (let i = -5; i <= 5; i++) q.push([i * 17 - 16, -48, i * 17 + 18, 6], [i * 17 + 16, -48, i * 17 - 18, 6]); this.L(c, q, 2, rgbaOf(id ? '#e8dfc6' : '#3a1a16', 0.75)); const v = []; for (let y = -40; y < 8; y += 7) for (let x = -66; x < 68; x += 9) v.push([x, y, x + 2.6, y + 3.4, x + 5.2, y]); this.L(c, v, 1.2, rgbaOf(this.ink, 0.24));
    }); this.neck(c, id ? 70 : 67, -54, 24, 11, col, rgbaOf(this.ink, 0.55)); this.ribs(c, -46, 48, () => -3, () => 6, 8, rgbaOf(this.ink, 0.5), 2.2);
  },

  // ---------- 12-2: the helmets and suits one sees from behind on the run
  helm(c, id) {
    const col = id ? '#3a4a63' : '#8c3a2c', H = WINTER.path([[-74, -108], [-90, -168, -52, -192], [0, -212, 52, -192], [90, -168, 74, -108], [64, -104, 58, -122], [0, -150, -58, -122], [-64, -104, -74, -108]]);
    this.F(c, H, col, { seed: 6, w: 7 }); this.inside(c, H, () => {
      const S = WINTER.path([[-15, -214], [15, -214], [19, -120], [-19, -120]]); Quill.fill(c, S, '#ecdcb6'); this.L(c, [[-15, -208, -18, -126], [15, -208, 18, -126]], 3, this.ink); this.L(c, [[-46, -190, -60, -160, -62, -122], [46, -190, 60, -160, 62, -122]], 2.6, rgbaOf(this.ink, 0.7), { smooth: true }); const st = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) st.push([s * (43 + i * 2.6), -184 + i * 11, s * (43 + i * 2.6) + 1, -179 + i * 11]); this.L(c, st, 2.2, '#d8c49a');
      Quill.hatch(c, [-90, -200, 74, 90], { ang: 0.8, gap: 9, len: 24, w: 2.6, col: this.ink, a: 0.55, dens: 0.75, seed: 7 }); this.L(c, [[36, -193, 58, -182, 70, -160]], 8, 'rgba(255,238,208,0.62)', { smooth: true, a: 0.35, b: 0.4 }); this.L(c, [[-60, -120, 0, -148, 60, -120]], 9, id ? '#26324a' : '#5e241d', { smooth: true });
    }); Quill.ink(c, H, 7, this.ink, { seed: 6 }); for (const s of [-1, 1]) { this.F(c, WINTER.oval(s * 68, -120, 6.4, 6.4), '#c79a45', { w: 3.4, shade: 0.2 }); }
  },
  goggles(c, id, f) {
    const X = f * 15, lens = id ? '#9fc7d6' : '#e2a84e', gz = '#26242c', G1 = WINTER.path([[X - 56, -106], [X - 58, -124, X - 40, -127], [X, -133, X + 40, -127], [X + 58, -124, X + 56, -106], [X + 57, -78, X + 32, -74], [X + 14, -72, X, -80], [X - 14, -72, X - 32, -74], [X - 57, -78, X - 56, -106]]);
    // the strap runs round the head on both sides, never across the glass
    for (const s of [-1, 1]) { const x0 = s * 71, x1 = X + s * 52; if ((x0 - x1) * s > 0) { this.L(c, [[x0, -112, x1, -106]], 19, this.ink); this.L(c, [[x0, -112, x1, -106]], 13, gz); this.L(c, [[x0, -115, x1, -109]], 2, 'rgba(220,214,200,0.6)'); } }
    this.inside(c, G1, () => { c.fillStyle = rgbaOf(lens, 0.26); c.fillRect(X - 62, -136, 124, 66); const g = c.createLinearGradient(0, -130, 0, -72); g.addColorStop(0, rgbaOf(lens, 0.55)); g.addColorStop(0.32, rgbaOf(lens, 0)); c.fillStyle = g; c.fillRect(X - 62, -136, 124, 66); for (const [x, w, a] of [[24, 9, 0.42], [38, 4, 0.36], [-34, 5, 0.26]]) this.L(c, [[X + x + 10, -128, X + x - 8, -78]], w, `rgba(255,250,232,${a})`, { a: 0.1, b: 0.2 }); });
    Quill.ink(c, G1, 15, this.ink, { seed: 3, even: true, wob: 0.2 }); Quill.ink(c, G1, 9, id ? '#6b7f8e' : '#7d5238', { seed: 3, even: true, wob: 0.2 }); this.L(c, [[X - 38, -128, X, -133.4, X + 40, -128, X + 54, -114]], 2.4, 'rgba(255,240,214,0.75)', { smooth: true, a: 0.2, b: 0.3 }); for (const s of [-1, 1]) this.F(c, WINTER.oval(X + s * 55, -106, 5, 6), '#c79a45', { w: 2.6, shade: 0 });
  },
  digits(c, n, x, y, k, col, w) { const D = { 1: [[-3, -8, 2, -12, 2, 12]], 2: [[-7, -7, 0, -13, 7, -6, -2, 4, -8, 12, 8, 12]], 4: [[4, -13, -8, 4, 9, 4], [4, -3, 3, 13]], 9: [[7, -7, 0, -12, -6, -6, 0, 0, 7, -7, 5, 12]] }, s = String(n); [...s].forEach((d, i) => this.L(c, D[d].map(q => q.map((v, j) => (j & 1 ? y : x + (i - (s.length - 1) / 2) * 17 * k) + v * k)), w, col, { smooth: d === '9' })); },
  suit(c, id) {
    const tr = BSD.team[id]; this.cloth(c, id, tr, -52, 22, {}, (P, w) => { this.L(c, [[-w - 6, -38, 0, -16, w + 6, -38]], 13, id ? '#e8e2d0' : '#efe6d2', { smooth: true }); this.L(c, [[-w - 6, -45, 0, -23, w + 6, -45], [-w - 6, -31, 0, -9, w + 6, -31]], 2.8, this.ink, { smooth: true }); this.L(c, [[-54, -4, -30, -8], [54, -4, 30, -8]], 2.6, rgbaOf(this.ink, 0.6), { a: 0.1, b: 0.5 }); });
    this.neck(c, id ? 70 : 67, -52, 22, 9, id ? '#2b4a68' : '#8c3a2c'); const N = WINTER.oval(0, -12, 19, 17); this.F(c, N, '#f3ecd8', { w: 3.6, shade: 0.2 }); this.digits(c, id ? 4 : 9, 0, -12, 0.82, tr, 5.4);
  },

  // ---------- 12-3: Pip the old-time ski jumper, Bo the driver of the snow cat
  cap(c) {
    const red = '#93382c', dark = '#54201b';
    for (const s of [-1, 1]) { const E = WINTER.path([[s * 40, -132], [s * 75, -140], [s * 80, -104, s * 66, -84], [s * 58, -76, s * 53, -88], [s * 48, -112, s * 40, -132]]); this.F(c, E, red, { w: 6, seed: 5 + s }); this.L(c, [[s * 68, -128, s * 71, -106, s * 62, -88]], 5, this.cream, { smooth: true }); }
    const C = WINTER.path([[-74, -134], [-84, -178, -44, -198], [0, -216, 44, -198], [84, -178, 74, -134], [0, -122, -74, -134]]); this.F(c, C, red, { w: 7, seed: 3 });
    this.inside(c, C, () => {
      const row = (y, bow) => x => y + bow * (1 - (x / 78) * (x / 78)), a = row(-172, -10), z = []; for (let x = -84; x < 84; x += 12) z.push([x, a(x) + 5, x + 6, a(x + 6) - 4, x + 12, a(x + 12) + 5]); this.L(c, z, 3.6, this.cream); this.L(c, [[-84, a(-84) - 7, -40, a(-40) - 8, 0, a(0) - 8, 40, a(40) - 8, 84, a(84) - 7]], 2.6, this.cream, { smooth: true });
      for (const x of [-52, -18, 18, 52]) { const y = -156 - 3 * (1 - (x / 78) * (x / 78)), q = []; for (let i = 0; i < 4; i++) { const g = i * 0.785; q.push([x - Math.cos(g) * 8, y - Math.sin(g) * 8, x + Math.cos(g) * 8, y + Math.sin(g) * 8]); } this.L(c, q, 2.5, this.cream); }
      const v = []; for (let y = -206; y < -124; y += 7) for (let x = -82; x < 82; x += 8) v.push([x, y, x + 2.4, y + 3.6, x + 4.8, y]); this.L(c, v, 1.3, rgbaOf(dark, 0.55)); Quill.hatch(c, [-86, -204, 74, 80], { ang: 0.8, gap: 9, len: 22, w: 2.6, col: dark, a: 0.65, dens: 0.75, seed: 4 }); this.L(c, [[40, -196, 62, -184, 72, -164]], 5, 'rgba(255,214,176,0.5)', { smooth: true, a: 0.3, b: 0.5 });
    }); Quill.ink(c, C, 7, this.ink, { seed: 3 });
    const T = x => -146 + 10 * (1 - (x / 76) * (x / 76)), B = WINTER.path([[-77, -147], [0, -127, 77, -147], [76, -130], [0, -117, -76, -130]]); this.F(c, B, this.cream, { w: 5.4, seed: 9, shade: 0.35 }); this.inside(c, B, () => this.ribs(c, -74, 76, x => T(x) - 4, x => T(x) + 18, 8.6, 'rgba(120,98,72,0.75)', 2.6)); const O = WINTER.oval(0, -205, 11, 5); Quill.fill(c, O, dark); Quill.ink(c, O, 3.2, this.ink, { seed: 2 });
  },
  bib(c, id) {
    this.L(c, [[-68, -44, -44, -40], [-68, -14, -44, -12], [68, -44, 44, -40], [68, -14, 44, -12]], 8, this.ink); this.L(c, [[-68, -44, -44, -40], [-68, -14, -44, -12], [68, -44, 44, -40], [68, -14, 44, -12]], 4, '#5d6b48');
    const B = WINTER.path([[-48, -46], [-28, -30, 0, -29], [28, -30, 48, -46], [52, -18, 47, 4], [0, 9, -47, 4], [-52, -18, -48, -46]]); this.F(c, B, '#efe5cd', { w: 5.6, seed: 4, shade: 0.3 }); this.inside(c, B, () => { this.L(c, [[-50, -1, 0, 4, 50, -1]], 6, '#5d6b48', { smooth: true }); this.L(c, [[-46, -36, -40, -14, -42, 2], [30, 8, 36, -8]], 2, 'rgba(90,70,52,0.5)', { smooth: true, a: 0.3, b: 0.5 }); }); this.digits(c, 12, 1, -14, 0.88, '#93382c', 6); Quill.ink(c, B, 5.6, this.ink, { seed: 4 });
  },
  fur(c, P, seed, cols = ['#8a6a4c', '#5d4432', '#c9ab80']) { this.inside(c, P, () => Quill.fur(c, P.box(), [cols[1], cols[2]], Math.round(P.box()[2] * P.box()[3] / 110), (x, y) => 1.57 + x * 0.006, { l0: 9, l1: 20, w: 2.6, a: 0.7, seed })); },
  trapper(c) {
    const lea = '#4d5c50'; for (const s of [-1, 1]) { const E = Quill.shaggy(WINTER.path([[s * 50, -140], [s * 82, -146], [s * 92, -104, s * 80, -76], [s * 66, -64, s * 57, -80], [s * 56, -112, s * 50, -140]]), 11, 8, 4 + s, 0.4); this.F(c, E, '#8a6a4c', { w: 5.6, seed: 5 + s, shade: 0 }); this.fur(c, E, 3 + s); Quill.ink(c, E, 5, this.ink, { seed: 5 + s }); }
    const C = WINTER.path([[-72, -146], [-80, -190, -42, -204], [0, -216, 42, -204], [80, -190, 72, -146], [0, -138, -72, -146]]); this.F(c, C, lea, { w: 7, seed: 3 }); this.inside(c, C, () => { this.L(c, [[-34, -208, -44, -176, -42, -140], [0, -214, 0, -140], [34, -208, 44, -176, 42, -140]], 3, rgbaOf(this.ink, 0.8), { smooth: true }); const q = []; for (const x of [-36, 5, 47]) for (let y = -196; y < -150; y += 9) q.push([x, y, x + 0.5, y + 4.6]); this.L(c, q, 2, '#c2b58c'); Quill.hatch(c, [-80, -208, 72, 66], { ang: 0.8, gap: 9, len: 22, w: 2.6, col: this.ink, a: 0.5, dens: 0.75, seed: 6 }); this.L(c, [[46, -199, 62, -186, 67, -168]], 5, 'rgba(230,236,206,0.55)', { smooth: true, a: 0.3, b: 0.5 }); }); Quill.ink(c, C, 7, this.ink, { seed: 3 });
    const B = Quill.shaggy(WINTER.path([[-80, -152], [-40, -172, 0, -172], [40, -172, 80, -152], [84, -136, 72, -132], [0, -128, -72, -132], [-84, -136, -80, -152]]), 11, 7, 8, 0.4); this.F(c, B, '#957453', { w: 5.6, seed: 8, shade: 0 }); this.fur(c, B, 12); Quill.ink(c, B, 5, this.ink, { seed: 8 });
    this.F(c, WINTER.oval(0, -151, 11, 11), '#c79a45', { w: 3.6, shade: 0.2 }); const q = []; for (let i = 0; i < 3; i++) { const a = i * 1.047; q.push([-Math.cos(a) * 6, -151 - Math.sin(a) * 6, Math.cos(a) * 6, -151 + Math.sin(a) * 6]); } this.L(c, q, 2.4, '#5b3d1c');
  },
  plaid(c, P, x0, x1) { this.inside(c, P, () => { for (let x = x0; x < x1; x += 26) { c.fillStyle = 'rgba(236,226,198,0.85)'; c.fillRect(x, -80, 8, 120); c.fillStyle = 'rgba(38,52,40,0.55)'; c.fillRect(x + 13, -80, 6, 120); } Quill.hatch(c, P.box(), { ang: 0.9, gap: 7, len: 14, w: 2, col: this.ink, a: 0.4, dens: 0.55, seed: 5 }); }); },
  scarf(c, id) { const S = WINTER.path([[-74, -58], [-40, -36, 0, -35], [40, -36, 74, -58], [80, -42, 72, -30], [36, -8, 0, -8], [-36, -8, -72, -30], [-80, -42, -74, -58]]); this.F(c, S, '#6f8a5a', { w: 6, seed: 4 }); this.plaid(c, S, -82, 84); this.inside(c, S, () => this.L(c, [[-76, -44, -36, -21, 2, -21, 38, -22, 76, -45], [-60, -34, -30, -26, -8, -28]], 3, rgbaOf(this.ink, 0.65), { smooth: true, a: 0.1, b: 0.3 })); Quill.ink(c, S, 6, this.ink, { seed: 4 }); },
  // one loose end, from the knot at (0, 0) out along +x
  tail(c) { const q = []; for (let i = 0; i < 6; i++) q.push([86, -11 + i * 4.6, 101 + (i % 2) * 3, -14 + i * 5.6]); this.L(c, q, 5.4, this.ink); this.L(c, q, 2.6, '#c8d0a4'); const S = WINTER.path([[-4, -9], [40, -20, 88, -14], [90, 14], [42, 10, -4, 9]]); this.F(c, S, '#6f8a5a', { w: 5.6, seed: 6 }); this.inside(c, S, () => { for (let x = 8; x < 90; x += 26) { c.fillStyle = 'rgba(236,226,198,0.85)'; c.fillRect(x, -30, 8, 60); c.fillStyle = 'rgba(38,52,40,0.55)'; c.fillRect(x + 13, -30, 6, 60); } Quill.hatch(c, [0, -22, 90, 40], { ang: 0.6, gap: 8, len: 16, w: 2, col: this.ink, a: 0.4, dens: (x, y) => clamp(0.4 + y * 0.03, 0, 0.8), seed: 7 }); }); Quill.ink(c, S, 5.6, this.ink, { seed: 6 }); },

  // ---------- 12-4: helmet, wire cage and jersey
  hockey(c, id) {
    const col = id ? '#3b4250' : '#e6dcc4', st = HKD.team[id], dark = id ? '#1c2029' : '#8d7f66', H = WINTER.path([[-74, -96], [-88, -152, -66, -184], [-44, -202, 0, -204], [44, -202, 66, -184], [88, -152, 74, -96], [62, -94, 59, -122], [0, -146, -59, -122], [-62, -94, -74, -96]]);
    this.F(c, H, col, { seed: 5, w: 7 }); this.inside(c, H, () => {
      Quill.fill(c, WINTER.path([[-20, -210], [20, -210], [15, -166], [22, -126], [-22, -126], [-15, -166]]), st); this.L(c, [[-20, -206, -15, -166, -22, -126], [20, -206, 15, -166, 22, -126]], 3.2, this.ink);
      for (const s of [-1, 1]) { this.L(c, [[s * 20, -170, s * 50, -164, s * 84, -146]], 3.4, this.ink, { smooth: true }); for (const [x, y] of [[34, -186], [48, -180]]) { this.L(c, [[s * x, y - 5, s * (x + 3), y + 9]], 8, this.ink); this.L(c, [[s * x + 1, y - 2, s * (x + 3) + 1, y + 7]], 3, dark); } }
      Quill.hatch(c, [-90, -206, 78, 110], { ang: 0.8, gap: 9, len: 24, w: 2.6, col: dark, a: 0.65, dens: 0.75, seed: 7 }); this.L(c, [[42, -196, 62, -182, 72, -160]], 7, `rgba(255,248,226,${id ? 0.45 : 0.9})`, { smooth: true, a: 0.35, b: 0.4 });
    }); Quill.ink(c, H, 7, this.ink, { seed: 5 }); for (const s of [-1, 1]) { this.F(c, WINTER.oval(s * 68, -122, 10, 12), id ? '#2a2f3a' : '#cfc3a6', { w: 4.2, shade: 0.3 }); this.L(c, [[s * 68 - 4, -125, s * 68 - 3.6, -119], [s * 68 + 3, -125, s * 68 + 3.4, -119]], 3, this.ink); }
  },
  cage(c, id, f) {
    // every wire is welded to the rim, and the rim is screwed to the helmet: the eyes look out between two bars
    const X = f * 15, rim = [-64, -126, -66 + X * 0.2, -88, -53 + X * 0.4, -60, -28 + X * 0.6, -41, X * 0.7, -36, 28 + X * 0.6, -41, 53 + X * 0.4, -60, 66 + X * 0.2, -88, 64, -126], bars = [[-64, -124, -30 + X * 0.5, -132, X, -134, 30 + X * 0.5, -132, 64, -124], [-60 + X * 0.3, -68, -28 + X * 0.8, -62, X, -60, 28 + X * 0.8, -62, 60 + X * 0.3, -68], [X, -134, X * 1.12, -96, X * 0.7, -36], [X - 50 + Math.max(0, -X - 0) * 0.2, -127, X * 0.8 - 53, -96, X * 0.6 - 41, -50], [X + 50 - Math.max(0, X) * 0.2, -127, X * 0.8 + 53, -96, X * 0.6 + 41, -50]];
    const all = [...bars, rim]; this.L(c, all, 8, this.ink, { smooth: true, wob: 0 }); this.L(c, all, 4.2, '#b9bfc4', { smooth: true, wob: 0 }); this.L(c, all.map(q => q.map((v, i) => v + (i & 1 ? -0.9 : 0.9))), 1.5, 'rgba(255,253,240,0.9)', { smooth: true, wob: 0 });
    const K = WINTER.path([[X * 0.7 - 14, -42], [X * 0.7, -36, X * 0.7 + 14, -42], [X * 0.7 + 11, -32], [X * 0.7, -28, X * 0.7 - 11, -32]]); this.F(c, K, '#3a3432', { w: 3.6, shade: 0.2 }); for (const s of [-1, 1]) this.F(c, WINTER.oval(s * 64, -126, 5, 5), '#c9ced0', { w: 3, shade: 0 });
  },
  jersey(c, id) {
    const st = HKD.team[id]; this.cloth(c, id, st, -56, 26, {}, (P, w) => { this.L(c, [[-w - 6, 0, 0, 5, w + 6, 0]], 7, this.cream, { smooth: true }); this.L(c, [[-w - 6, -5, 0, 0, w + 6, -5]], 2.4, this.ink, { smooth: true }); this.L(c, [[-60, -40, -46, -26], [58, -42, 44, -30], [-62, -26, -50, -18]], 2.8, rgbaOf(this.ink, 0.6), { a: 0.1, b: 0.6 }); });
    this.neck(c, id ? 70 : 67, -56, 26, 10, this.cream); this.digits(c, id ? 4 : 9, 0, -13, 0.8, this.ink, 9.4); this.digits(c, id ? 4 : 9, 0, -13, 0.8, '#f3ecd8', 5.2);
  },
};
Quill.pens(WOUT, ['tam', 'ribbon', 'argyle', 'helm', 'goggles', 'suit', 'cap', 'bib', 'trapper', 'scarf', 'tail', 'hockey', 'cage', 'jersey']);

(() => {
  const side = c => Math.sign(Math.round(c.face)), part = (name, layer, pic, box, o = {}) => defineOutfitPart(name, Object.assign({ layer, draw(c) { if (o.ears) WOUT.ears(c, ...o.ears); WOUT.put(c, pic, box, o.turns ? side(c) : 0); } }, o));
  part('w12tam', 'head', 'tam', [-120, -240, 240, 130], { lift: 7, ears: [8.6, -34.6], also: { back(c) { WOUT.put(c, 'ribbon', [-100, -160, 200, 80], side(c) || 1); } } });
  part('w12argyle', 'body', 'argyle', [-90, -80, 180, 100]); part('w12suit', 'body', 'suit', [-90, -80, 180, 100]); part('w12bib', 'body', 'bib', [-90, -80, 180, 100]); part('w12jersey', 'body', 'jersey', [-90, -80, 180, 100]);
  part('w12helm', 'head', 'helm', [-100, -224, 200, 130], { lift: 6, ears: [9, -31.6] }); part('w12hockey', 'head', 'hockey', [-100, -224, 200, 140], { lift: 6, ears: [9, -31] });
  part('w12goggles', 'head', 'goggles', [-100, -150, 200, 90], { turns: true }); part('w12cage', 'head', 'cage', [-100, -150, 200, 145], { turns: true }); part('w12trapper', 'head', 'trapper', [-110, -232, 220, 180], { lift: 6, ears: [9.4, -31.8] });
  // the cap's braids swing from the ends of its ear flaps
  defineOutfitPart('w12cap', { layer: 'head', lift: 7, draw(c) {
    WOUT.put(c, 'cap', [-100, -228, 200, 160]); const g = Quill.raw(c.g), w = reduceMotion ? 0 : clamp(-c.vx * 0.012, -4.4, 4.4);
    for (const s of [-1, 1]) { const x = s * 10.1, sw = w + (reduceMotion ? 0 : Math.sin(c.t * (4 + Math.abs(w)) + s) * (0.5 + Math.abs(w) * 0.25)), X = x + sw, Y = -3.2 - Math.abs(w) * 1.1; for (const [col, lw] of [[WOUT.ink, 2.3], ['#d9c9a4', 1.2]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, -13); g.quadraticCurveTo(x + sw * 0.2, -8, X, Y); g.stroke(); }
      g.fillStyle = WOUT.ink; g.beginPath(); g.arc(X, Y + 0.6, 1.9, 0, 6.3); g.fill(); g.fillStyle = '#a5432f'; g.beginPath(); g.arc(X + 0.1, Y + 0.5, 1.25, 0, 6.3); g.fill(); }
  } });
  defineOutfitPart('w12scarf', { layer: 'body', draw(c) { WOUT.put(c, 'scarf', [-96, -72, 192, 76]); }, also: { back(c) {
    const f = side(c) || 1, v = Math.min(1, Math.abs(c.vx) / 160), t = reduceMotion ? 0 : c.t; for (const i of [1, 0]) WOUT.put(c, 'tail', [-14, -30, 130, 60], 0, () => { ctx.translate(-f * 10.5, -6.6 + i * 0.8); ctx.scale(-f, 1); ctx.rotate(1.25 - v * 1.2 + i * 0.3 + Math.sin(t * (2 + v * 7) + i) * (0.05 + v * 0.1)); ctx.scale(1 - i * 0.18, 1); });
  } } });
  defineOutfit('curlers', { pip: [['w12tam'], ['w12argyle']], bo: [['w12tam'], ['w12argyle']] });
  defineOutfit('sledders', { pip: [['w12suit'], ['w12helm'], ['w12goggles']], bo: [['w12suit'], ['w12helm'], ['w12goggles']] });
  defineOutfit('skijumpers', { pip: [['w12bib'], ['w12goggles'], ['w12cap']], bo: [['w12scarf'], ['w12trapper']] });
  defineOutfit('hockey', { pip: [['w12jersey'], ['w12hockey'], ['w12cage']], bo: [['w12jersey'], ['w12hockey'], ['w12cage']] });
})();
