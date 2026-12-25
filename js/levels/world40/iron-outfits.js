/* Pip & Bo - World 40 Colossus March: Pip and Bo's three outfits, painted by hand like the heroes themselves (Dec 2026).
   The system is js/outfits.js. Every piece is a kept picture, six px of the painting to one of the hero's own (the body is 132 wide
   and 156 high, feet at y = 0, eyes at about y = -96), so it can have stitches, dents and scratches.

     ironchase (Part 1)       Pip: brass dust goggles pushed up on the forehead, a long cream scarf that streams behind.
                              Bo: a pale leather flying cap lined with sheepskin, a green neckerchief.
     ironrig (Parts 2, 3)     Pip: a dented yellow hard hat (the sprout grows through its top), a green tool belt with a wrench.
                              Bo: a teal welder's mask tipped up between the ears, a leather apron with a silver chain.
     ironcrew (Parts 4 to 8)  Pip: a head torch on a white band, a cream boiler-suit bib.
                              Bo: brass ear-defenders, a grey bib, a yellow oil rag in the back pocket.
   Pip wears no blue, Bo no orange or red; sprout and ears always show and nothing covers the eyes.
   IRON_OUTFIT.soot (0..1) dirties the bibs as the inside parts go on; crooked (seconds, [pip, bo]) tips the hats after a Clang;
   dusty (seconds) powders them with sand; bolt counts the gold bolts won in the Thumb War; snap pulls the scarf straight. */
'use strict';

const IRON_OUTFIT = { soot: 0, crooked: [0, 0], dusty: [0, 0], bolt: [0, 0], snap: false };

const IOUT = {
  ink: '#2a1d20', cream: '#efe4ca', brass: '#c9993f', steel: '#b9bdbb',
  P: q => Quill.path(g => { g.moveTo(q[0][0], q[0][1]); for (const s of q.slice(1)) { if (s.length === 2) g.lineTo(s[0], s[1]); else for (let i = 0; i < s.length; i += 4) g.quadraticCurveTo(s[i], s[i + 1], s[i + 2], s[i + 3]); } g.closePath(); }),
  O: (x, y, rx, ry = rx, rot = 0) => Quill.path(g => g.ellipse(x, y, rx, ry, rot, 0, 6.2832)),
  F(c, P, col, o) { P = P.s ? P : this.P(P); Quill.form(c, P, col, Object.assign({ ink: this.ink, w: 6, cross: false, size: [22, 56] }, o)); return P; },
  L(c, q, w, col = this.ink, o) { Quill.lines(c, q, w, col, Object.assign({ a: 0, b: 0, wob: 0.3 }, o)); },
  inside(c, P, fn) { c.save(); P.on(c); c.clip(); fn(); c.restore(); },
  bolt(c, x, y, r = 5) { this.F(c, this.O(x, y, r, r), this.brass, { w: 2.8, shade: 0 }); this.L(c, [[x - r * 0.3, y - r * 0.5, x + r * 0.4, y - r * 0.3]], 1.8, 'rgba(255,246,214,0.9)'); },
  // the picture `name` over the hero that is being drawn. o.v: what else it depends on; o.at: moves it; o.tip: it is a hat and tips after a Clang
  put(k, name, box, o = {}) {
    const [x, y, w, h] = box, v = o.v || 0, f = o.f || 0, sp = QHero.pic('W40' + name + k.id + v + f, w / 6, h / 6, -x / 6, -y / 6, c => { c.scale(1 / 6, 1 / 6); this[name](c, k.id, v, f); }), was = ctx;
    ctx = Quill.raw(k.g); ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; if (o.tip) this.tip(k); if (o.at) o.at(); blitSprite(sp, 0, 0); ctx.restore(); ctx = was;
  },
  tip(k) { const s = IRON_OUTFIT.crooked[k.id]; if (s > 0) { ctx.translate(0, -24); ctx.rotate((reduceMotion ? 0 : Math.sin(k.t * 9) * 0.16 * Math.min(1, s)) - 0.12 * Math.min(1, s * 2)); ctx.translate(0, 24); } },
  // Bo's ears stand up behind the cap
  ears(k, x, y) { const K = heroArt(), was = ctx, sw = reduceMotion ? 0 : clamp(-k.vx * 0.0011, -0.24, 0.24) + Math.sin(k.t * 2.1) * 0.03; ctx = Quill.raw(k.g); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * x, y); ctx.rotate(s * 0.2 + sw); K.ear(K.skin[1], s); ctx.restore(); } ctx = was; },
  side: c => Math.sign(Math.round(c.face * 1.4)) || 1,
  stitches(c, q, gap = 9, w = 2.2, col = '#d8c49a') { const r = Quill.dense(Quill.curve(q), gap), S = []; for (let i = 0; i + 3 < r.length; i += 4) S.push([r[i], r[i + 1], r[i] + (r[i + 2] - r[i]) * 0.7, r[i + 1] + (r[i + 3] - r[i + 1]) * 0.7]); this.L(c, S, w, col, { wob: 0.1 }); },

  // ---------- Part 1
  goggles(c, id, v, f) {
    const X = f * 9; // a leather strap round the head, and two brass cups on the forehead
    const S = this.F(c, [[-58, -143], [-32, -134, 0, -134], [32, -134, 58, -143], [66, -127], [36, -117, 0, -117], [-36, -117, -66, -127]], '#6b4630', { w: 5, seed: 3 }); this.stitches(c, [-58, -136, -34, -129, 0, -128, 34, -129, 58, -136]); this.inside(c, S, () => this.L(c, [[-66, -128, 0, -119, 66, -128]], 4, 'rgba(30,16,12,0.45)', { smooth: true }));
    this.F(c, [[X - 12, -154], [X, -162, X + 12, -154], [X + 10, -142], [X, -148, X - 10, -142]], '#8a5a34', { w: 4, seed: 6 });
    for (const s of [-1, 1]) {
      const x = X + s * 31, y = -148; this.F(c, this.O(x, y, 28, 25), this.brass, { w: 6, seed: 5 + s, shade: 0.6 }); const G1 = this.O(x + 1, y - 1, 19, 16.5); Quill.fill(c, G1, '#3d6f68');
      this.inside(c, G1, () => { c.fillStyle = '#6fae9d'; c.beginPath(); c.ellipse(x + 5, y - 7, 17, 13, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(247,214,150,0.6)'; c.beginPath(); c.ellipse(x - 2, y + 13, 18, 8, 0, 0, 6.3); c.fill(); for (const [a, w, al] of [[-4, 6, 0.75], [6, 3, 0.6]]) this.L(c, [[x + a + 8, y - 18, x + a - 7, y + 16]], w, `rgba(255,252,238,${al})`, { a: 0.1, b: 0.2 }); });
      Quill.ink(c, G1, 4, this.ink, { seed: 8 + s }); this.L(c, [[x - 6, y - 21.5, x + 10, y - 21, x + 21, y - 11]], 2.6, 'rgba(255,240,200,0.9)', { smooth: true, a: 0.2, b: 0.4 }); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5; this.L(c, [[x + Math.cos(a) * 23.4 - 1.4, y + Math.sin(a) * 20.6, x + Math.cos(a) * 23.4 + 1.4, y + Math.sin(a) * 20.6 + 0.8]], 3, '#6a4520'); }
    }
  },
  // cream wool with two olive stripes: the turn round the neck, and the end that streams from (0, 0) out along +x
  scarf(c) {
    const S = this.P([[-73, -58], [-40, -38, 0, -37], [40, -38, 73, -58], [80, -40, 72, -28], [36, -7, 0, -7], [-36, -7, -72, -28], [-80, -40, -73, -58]]); this.F(c, S, this.cream, { seed: 4 });
    this.inside(c, S, () => { for (const x of [-46, 40]) { this.L(c, [[x, -64, x + 4, 0]], 9, '#7d8a4c'); this.L(c, [[x + 13, -64, x + 17, 0]], 4, '#7d8a4c'); } this.L(c, [[-76, -45, -36, -23, 2, -22, 38, -24, 76, -46], [-58, -33, -30, -24, -8, -26], [20, -14, 48, -20, 66, -32]], 3, 'rgba(42,29,32,0.6)', { smooth: true, a: 0.1, b: 0.3 }); this.wool(c, [-78, -62, 156, 58]); });
    Quill.ink(c, S, 6, this.ink, { seed: 4 });
  },
  wool(c, b) { const v = []; for (let y = b[1]; y < b[1] + b[3]; y += 7) for (let x = b[0]; x < b[0] + b[2]; x += 8) v.push([x, y, x + 2.4, y + 3.4, x + 4.8, y]); this.L(c, v, 1.2, 'rgba(122,98,66,0.55)'); },
  tail(c) {
    const q = []; for (let i = 0; i < 6; i++) q.push([128, -13 + i * 5, 146 + (i % 2) * 4, -17 + i * 6.6]); this.L(c, q, 6, this.ink); this.L(c, q, 3, this.cream);
    const S = this.P([[-4, -10], [44, -22, 84, -16], [112, -12, 130, -17], [133, 15], [104, 20, 80, 12], [40, 4, -4, 10]]); this.F(c, S, this.cream, { seed: 6 });
    this.inside(c, S, () => { for (const [x, w] of [[92, 9], [106, 4], [20, 9], [33, 4]]) this.L(c, [[x, -30, x + 3, 30]], w, '#7d8a4c'); this.L(c, [[4, 2, 46, -10, 86, -2, 126, 0]], 3, 'rgba(42,29,32,0.55)', { smooth: true, a: 0.2, b: 0.4 }); this.wool(c, [0, -24, 134, 46]); });
    Quill.ink(c, S, 6, this.ink, { seed: 6 });
  },
  aviator(c) {
    const lea = '#e4d6b8', dk = '#8b7350'; // pale goatskin; the sheepskin lining shows along the edge
    for (const s of [-1, 1]) {
      const E = this.P([[s * 46, -134], [s * 74, -142], [s * 82, -112, s * 74, -80], [s * 66, -66, s * 57, -76], [s * 53, -108, s * 46, -134]]); this.F(c, E, lea, { seed: 5 + s }); this.stitches(c, [s * 70, -134, s * 75, -110, s * 67, -80], 8, 2, dk);
      this.L(c, [[s * 64, -72, s * 62, -52, s * 56, -46]], 7, this.ink, { smooth: true }); this.L(c, [[s * 64, -72, s * 62, -52, s * 56, -46]], 3.4, '#8a5f3a', { smooth: true }); this.F(c, this.O(s * 63, -66, 5.4, 4.6), this.steel, { w: 2.6, shade: 0 });
    }
    const C = this.P([[-73, -134], [-84, -180, -44, -196], [0, -212, 44, -196], [84, -180, 73, -134], [0, -122, -73, -134]]); this.F(c, C, lea, { w: 6.6, seed: 3 });
    this.inside(c, C, () => {
      this.L(c, [[-26, -204, -34, -170, -30, -130], [26, -204, 34, -170, 30, -130]], 3.4, 'rgba(70,50,34,0.85)', { smooth: true }); for (const s of [-1, 1]) { this.stitches(c, [s * 32, -200, s * 40, -168, s * 36, -130], 9, 2, dk); this.stitches(c, [s * 20, -200, s * 28, -168, s * 24, -130], 9, 2, dk); }
      this.L(c, [[-70, -164, -52, -158, -40, -162], [66, -150, 50, -156, 44, -150], [-12, -188, 0, -182, 14, -188]], 2.6, 'rgba(90,66,44,0.6)', { smooth: true, a: 0.2, b: 0.5 }); this.L(c, [[46, -190, 62, -178, 70, -160]], 6, 'rgba(255,252,238,0.85)', { smooth: true, a: 0.3, b: 0.5 });
    });
    const B = Quill.shaggy(this.P([[-76, -146], [-38, -160, 0, -160], [38, -160, 76, -146], [78, -128, 68, -126], [0, -120, -68, -126], [-78, -128, -76, -146]]), 10, 6, 8, 0.4); this.F(c, B, '#f3ecd8', { w: 4.8, seed: 8, shade: 0.3 }); this.inside(c, B, () => { const q = [], R = Brush.rng(4); for (let i = 0; i < 40; i++) { const x = R(-74, 74), y = R(-154, -128), a = R(0, 6); q.push([x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 3, x + Math.cos(a + 1.6) * 4, y + Math.sin(a + 1.6) * 4]); } this.L(c, q, 1.7, 'rgba(136,112,78,0.7)', { smooth: true }); }); Quill.ink(c, B, 4.6, this.ink, { seed: 8 });
  },
  kerchief(c, id, v, f) {
    const g1 = '#6f8f4a', B = this.P([[-72, -60], [0, -34, 72, -60], [70, -44], [38, -22, f * 8 + 6, 0], [f * 8, 4, f * 8 - 6, 0], [-38, -22, -70, -44]]); this.F(c, B, g1, { seed: 4 });
    this.inside(c, B, () => { const R = Brush.rng(3); c.fillStyle = '#efe6c4'; c.beginPath(); for (let j = 0; j < 5; j++) for (let i = -5; i <= 5; i++) { const x = i * 15 + (j & 1) * 7.5 + R(-1, 1), y = -52 + j * 12; c.moveTo(x + 2.8, y); c.arc(x, y, 2.8, 0, 6.3); } c.fill(); this.L(c, [[-64, -50, -24, -30, f * 8, -8], [64, -50, 26, -30, f * 8 + 2, -10], [-40, -44, 0, -32, 40, -44]], 3, 'rgba(34,42,24,0.6)', { smooth: true, a: 0.1, b: 0.3 }); }); Quill.ink(c, B, 6, this.ink, { seed: 4 });
  },
  // the knot at the nape with its two ends
  knot(c) { for (const [r, l] of [[0.5, 40], [-0.15, 34]]) { c.save(); c.rotate(r); this.F(c, [[0, -7], [l * 0.6, -13, l, -8], [l - 4, 10], [l * 0.5, 6, 0, 7]], '#6f8f4a', { w: 5, seed: 5 }); c.restore(); } this.F(c, this.O(0, 0, 11, 10), '#587339', { w: 5, seed: 2 }); },

  // ---------- Parts 2 and 3
  hardhat(c) {
    const y1 = '#eebb35', D = this.P([[-60, -142], [-64, -186, -32, -204], [-14, -214, 4, -206], [14, -201, 26, -208], [62, -194, 60, -142]]); this.F(c, D, y1, { w: 6.6, seed: 4 });
    this.inside(c, D, () => {
      // the ridges pressed into the shell, the dent and what the rust and the years left on it
      this.L(c, [[-17, -210, -21, -176, -20, -142], [17, -206, 22, -176, 21, -142]], 4, 'rgba(122,74,20,0.9)', { smooth: true }); this.L(c, [[-12, -208, -16, -176, -15, -142], [22, -205, 27, -176, 26, -142]], 3, 'rgba(255,240,180,0.85)', { smooth: true }); this.L(c, [[2, -206, 10, -194, 27, -196], [8, -192, 14, -186]], 3.6, this.ink, { smooth: true, a: 0.1, b: 0.4 });
      this.L(c, [[-48, -170, -40, -160], [-44, -174, -34, -163], [40, -164, 50, -158], [-6, -160, 6, -156]], 2, 'rgba(90,56,24,0.75)'); c.fillStyle = 'rgba(150,84,40,0.4)'; c.beginPath(); c.ellipse(-46, -146, 16, 8, 0, 0, 6.3); c.ellipse(44, -148, 9, 5, 0, 0, 6.3); c.fill(); this.L(c, [[40, -194, 50, -182, 53, -166]], 7, 'rgba(255,250,220,0.85)', { smooth: true, a: 0.3, b: 0.4 });
    }); Quill.ink(c, D, 6.6, this.ink, { seed: 4 });
    const B = this.P([[-82, -146], [-40, -160, 0, -160], [40, -160, 82, -146], [88, -136, 78, -132], [36, -143, 0, -143], [-36, -143, -78, -132], [-88, -136, -82, -146]]); this.F(c, B, '#dca326', { w: 6, seed: 7 }); this.L(c, [[14, -156, 46, -153, 74, -144]], 3, 'rgba(255,244,196,0.85)', { smooth: true, a: 0.2, b: 0.4 });
    this.F(c, [[-13, -178], [13, -178], [15, -160], [0, -150, -15, -160]], '#f3ead2', { w: 3.6, seed: 3, shade: 0.25 }); this.L(c, [[-4, -170, 1, -174, 1, -159]], 4, '#7a3a22'); const O = this.O(0, -205, 12, 5); Quill.fill(c, O, '#5a3c14'); Quill.ink(c, O, 3.2, this.ink, { seed: 2 });
  },
  belt(c, id, v, f) {
    f = f || 1; const B = this.P([[-73, -46], [0, -32, 73, -46], [75, -27], [0, -13, -75, -27]]); this.F(c, B, '#6c7d3f', { w: 5.4, seed: 4 }); this.stitches(c, [-70, -41, 0, -27, 70, -41], 9, 2, '#d9cf9a'); this.stitches(c, [-70, -31, 0, -17, 70, -31], 9, 2, '#d9cf9a');
    // a canvas pouch with a pencil and a folding rule in it, on the side they turn away from
    const x = -f * 45; this.L(c, [[x - 7, -36, x - 11, -56], [x + 6, -36, x + 9, -58]], 10, this.ink); this.L(c, [[x - 7, -36, x - 11, -55]], 5, '#d8b24a'); this.L(c, [[x + 6, -36, x + 9, -57]], 6, '#e9dcc0'); this.L(c, [[x + 6, -44, x + 10, -44], [x + 7, -50, x + 11, -50]], 1.6, this.ink);
    this.F(c, [[x - 20, -40], [x + 20, -38], [x + 18, 1], [x, 6, x - 18, 0]], '#55662f', { w: 5, seed: 5 }); this.F(c, [[x - 21, -41], [x + 21, -39], [x + 19, -24], [x, -14, x - 19, -25]], '#7b8c4a', { w: 4.2, seed: 6 }); this.bolt(c, x, -22, 4.4);
    const K = this.P([[-15, -39], [15, -39], [15, -14], [-15, -14]]); this.F(c, K, this.brass, { w: 4.6, seed: 2 }); const H = this.P([[-7, -32], [7, -32], [7, -21], [-7, -21]]); Quill.fill(c, H, '#4b5a2a'); Quill.ink(c, H, 3, this.ink, { seed: 3 }); this.L(c, [[0, -34, 0, -20]], 3, '#8a5d24');
    this.L(c, [[f * 38, -31, f * 44, -20, f * 50, -31]], 4, this.ink, { smooth: true });
  },
  wrench(c) { this.F(c, [[-5, 0], [5, 0], [6, 36], [-6, 36]], this.steel, { w: 4, seed: 3 }); this.F(c, [[-6, 34], [-15, 40, -13, 54], [-5, 58], [-4, 47], [4, 47], [5, 58], [13, 54], [15, 40, 6, 34]], this.steel, { w: 4.4, seed: 4 }); this.L(c, [[2, 5, 2.6, 32]], 2, 'rgba(255,255,250,0.9)'); const O = this.O(0, 4, 3.4, 3.4); Quill.fill(c, O, this.ink); },
  mask(c, id, v, f) {
    const X = f * 4, T = '#3f8f86'; this.L(c, [[-68, -134, -36, -146, 0, -150, 36, -146, 68, -134]], 14, this.ink, { smooth: true }); this.L(c, [[-68, -134, -36, -146, 0, -150, 36, -146, 68, -134]], 8, '#56615f', { smooth: true }); this.L(c, [[-60, -139, -34, -149, 0, -153]], 2, 'rgba(230,240,232,0.7)', { smooth: true });
    // the shield, tipped back: its rim, the window with its spare glass, the hinges, the burns
    const S = this.P([[-34, -152], [-44, -196, -34, -230], [-20, -246, 0, -246], [20, -246, 34, -230], [44, -196, 34, -152], [0, -136, -34, -152]]); this.F(c, S, T, { w: 6.6, seed: 5, size: [18, 48] });
    this.inside(c, S, () => { this.L(c, [[-24, -154, -32, -196, -24, -228], [24, -154, 32, -196, 24, -228]], 3, 'rgba(18,48,48,0.7)', { smooth: true }); this.L(c, [[-24, -176, -14, -168], [10, -172, 22, -164], [-6, -160, 4, -158]], 2.4, 'rgba(20,40,40,0.75)'); c.fillStyle = 'rgba(40,30,26,0.35)'; for (const [x, y, r] of [[-16, -166, 9], [18, -178, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); } this.L(c, [[27, -224, 34, -204, 34, -182]], 6, 'rgba(220,250,236,0.8)', { smooth: true, a: 0.3, b: 0.4 }); });
    Quill.ink(c, S, 6.6, this.ink, { seed: 5 }); const W1 = this.P([[X - 24, -222], [X + 24, -222], [X + 24, -196], [X - 24, -196]]); this.F(c, W1, '#2c5f5a', { w: 4.6, seed: 2 }); const G1 = this.P([[X - 17, -217], [X + 17, -217], [X + 17, -201], [X - 17, -201]]); Quill.fill(c, G1, '#17201f'); this.inside(c, G1, () => { this.L(c, [[X + 4, -220, X - 8, -198]], 5, 'rgba(150,214,190,0.8)'); this.L(c, [[X + 13, -220, X + 2, -198]], 2.6, 'rgba(150,214,190,0.55)'); }); Quill.ink(c, G1, 3, this.ink, { seed: 3 }); for (const [x, y] of [[-20, -218], [20, -218], [-20, -200], [20, -200]]) this.L(c, [[X + x, y, X + x + 0.6, y]], 3, '#d8d2b8');
    for (const s of [-1, 1]) this.F(c, this.O(s * 36, -150, 9, 9), this.brass, { w: 4, seed: 6 + s }), this.L(c, [[s * 36 - 5, -152, s * 36 + 5, -148]], 2.6);
  },
  // a leather apron, scorched, with a silver chain looped from the pocket
  apron(c, id, v, f) {
    f = f || 1; const lea = '#8c7f6c'; this.L(c, [[-70, -48, -44, -44], [70, -48, 44, -44]], 8, this.ink); this.L(c, [[-70, -48, -44, -44], [70, -48, 44, -44]], 4, '#5c5346');
    const B = this.P([[-45, -52], [0, -40, 45, -52], [54, -20, 50, 2], [0, 10, -50, 2], [-54, -20, -45, -52]]); this.F(c, B, lea, { w: 5.6, seed: 4 }); this.inside(c, B, () => { this.stitches(c, [-40, -44, 0, -33, 40, -44], 8, 2, '#e0d3b4'); c.fillStyle = 'rgba(40,28,24,0.4)'; for (const [x, y, r] of [[-28, -8, 6], [20, -32, 4], [30, -28, 2.6], [-10, -24, 3]]) { c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0.4, 0, 6.3); c.fill(); } this.L(c, [[-44, -30, -36, -14, -40, 2], [42, -22, 38, -8]], 2.4, 'rgba(40,28,24,0.55)', { smooth: true, a: 0.2, b: 0.5 }); }); Quill.ink(c, B, 5.6, this.ink, { seed: 4 });
    this.F(c, [[-17, -24], [17, -24], [15, -2], [-15, -2]], '#9d907a', { w: 3.6, seed: 5, shade: 0.3 });
    const q = [], N = 7; for (let i = 0; i < N; i++) { const t = i / (N - 1), x = -f * (14 + t * 48), y = -20 - t * 18 + Math.sin(t * 3.14) * 22; q.push([x, y, i % 2]); } for (const [x, y, k] of q) { this.L(c, [[x - (k ? 1 : 5), y - (k ? 4 : 1), x + (k ? 1 : 5), y + (k ? 4 : 1)]], 9.4, this.ink); this.L(c, [[x - (k ? 1 : 5), y - (k ? 4 : 1), x + (k ? 1 : 5), y + (k ? 4 : 1)]], 5, '#d5d8d6'); if (!k) this.L(c, [[x - 2, y, x + 2, y]], 1.8, this.ink); }
  },

  // ---------- Parts 4 to 8
  torch(c, id, v, f) {
    const B = this.P([[-58, -143], [-32, -132, 0, -131], [32, -132, 58, -143], [66, -125], [36, -114, 0, -113], [-36, -114, -66, -125]]); this.F(c, B, '#f1ebdb', { w: 5.2, seed: 3, shade: 0.35 }); this.L(c, [[-61, -133, -34, -123, 0, -122, 34, -123, 61, -133]], 2.4, 'rgba(120,96,70,0.7)', { smooth: true });
    const X = f * 30; this.F(c, [[X - 24, -152], [X + 24, -152], [X + 22, -122], [X - 22, -122]], '#7a6b56', { w: 5, seed: 5 }); this.F(c, this.O(X, -139, 22, 21), this.brass, { w: 5.4, seed: 6 });
    const G1 = this.O(X, -139, 14, 13.4); Quill.fill(c, G1, '#ffe9a6'); this.inside(c, G1, () => { c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(X + 2, -141, 7, 0, 6.3); c.fill(); this.L(c, [[X - 7, -132, X - 3, -138, X, -133, X + 3, -138, X + 7, -132]], 1.8, '#a8641e'); }); Quill.ink(c, G1, 3.4, this.ink, { seed: 2 }); this.L(c, [[X + 4, -157.5, X + 16, -151, X + 19, -141]], 2.4, 'rgba(255,246,210,0.9)', { smooth: true, a: 0.2, b: 0.4 });
  },
  bib(c, id, soot) {
    const col = id ? '#8f9290' : '#eadfc4', st = id ? '#5b5f60' : '#8a7454'; this.L(c, [[-71, -62, -56, -56, -40, -46], [71, -62, 56, -56, 40, -46]], 13, this.ink, { smooth: true }); this.L(c, [[-71, -62, -56, -56, -40, -46], [71, -62, 56, -56, 40, -46]], 7.6, st, { smooth: true });
    const B = this.P([[-42, -50], [0, -44, 42, -50], [48, -26], [66, -20], [66, -4, 56, 5], [0, 11, -56, 5], [-66, -4, -66, -20], [-48, -26]]); this.F(c, B, col, { w: 5.6, seed: 4 });
    this.inside(c, B, () => { this.stitches(c, [-36, -43, 0, -37, 36, -43], 8, 2, st); this.L(c, [[-50, -20, -30, -12, -34, 6], [52, -18, 40, -8]], 2.4, 'rgba(60,44,36,0.6)', { smooth: true, a: 0.2, b: 0.5 });
      // the soot of the inside parts: smears of fingers, then whole clouds of it
      const R = Brush.rng(9 + id); for (let i = 0; i < soot * 5; i++) { const x = R(-46, 46), y = R(-34, 0), q = c.createRadialGradient(x, y, 0, x, y, R(10, 20)); q.addColorStop(0, `rgba(34,26,26,${0.2 + soot * 0.06})`); q.addColorStop(1, 'rgba(34,26,26,0)'); c.fillStyle = q; c.fillRect(x - 22, y - 22, 44, 44); } const S = []; for (let i = 0; i < soot * 3; i++) { const x = R(-44, 36), y = R(-36, -2); for (let k = 0; k < 3; k++) S.push([x + k * 4.6, y + k, x + k * 4.6 + 3, y + 10 + k]); } this.L(c, S, 3, 'rgba(34,26,26,0.42)', { a: 0.2, b: 0.6 }); });
    Quill.ink(c, B, 5.6, this.ink, { seed: 4 }); this.F(c, [[-20, -32], [20, -32], [19, -9], [0, -4, -19, -9]], qMix(col, '#ffffff', 0.12), { w: 3.8, seed: 5, shade: 0.35 }); this.stitches(c, [-17, -28, 17, -28], 7, 1.8, st); for (const s of [-1, 1]) this.bolt(c, s * 38, -46, 5.6);
    if (id) { this.L(c, [[-9, -34, -9, -14]], 6, this.ink); this.L(c, [[-9, -38, -9, -16]], 3, '#d8b24a'); } else { this.L(c, [[8, -36, 10, -46]], 9, this.ink); this.L(c, [[8, -34, 10, -45]], 4.4, '#8aa05a'); }
  },
  muffs(c) {
    this.L(c, [[-69, -102, -64, -142, -34, -160, 0, -164, 34, -160, 64, -142, 69, -102]], 17, this.ink, { smooth: true }); this.L(c, [[-69, -102, -64, -142, -34, -160, 0, -164, 34, -160, 64, -142, 69, -102]], 10, '#6d625a', { smooth: true }); this.L(c, [[-30, -164, 0, -168, 34, -163, 58, -149]], 2.6, 'rgba(244,236,218,0.8)', { smooth: true, a: 0.1, b: 0.3 });
    for (const s of [-1, 1]) { this.F(c, this.O(s * 66, -92, 13, 27), '#4b413c', { w: 5, seed: 4 + s }); this.F(c, this.O(s * 75, -93, 14, 24), this.brass, { w: 5.4, seed: 5 + s, shade: 0.6 }); this.L(c, [[s * 72 + 3, -110, s * 72 + 7, -98]], 3.4, 'rgba(255,246,210,0.9)', { a: 0.2, b: 0.4 }); this.F(c, this.O(s * 76, -92, 5, 6.4), '#8a5d24', { w: 2.6, shade: 0 }); }
  },
  rag(c) { const S = this.P([[-9, 0], [9, -2], [14, 20, 8, 44], [2, 34], [-6, 47], [-10, 32], [-17, 38], [-14, 16, -9, 0]]); this.F(c, S, '#e2bb3a', { w: 4.6, seed: 4 }); this.inside(c, S, () => { this.L(c, [[-4, 4, -6, 24, -10, 36], [5, 4, 6, 26]], 2.4, 'rgba(110,70,16,0.75)', { smooth: true, a: 0.1, b: 0.4 }); c.fillStyle = 'rgba(40,28,22,0.45)'; c.beginPath(); c.ellipse(-4, 30, 7, 5, 0.5, 0, 6.3); c.ellipse(6, 18, 4, 3, 0, 0, 6.3); c.fill(); }); },

  // ---------- what happens to them
  dust(c) { const R = Brush.rng(8), g = [['#d9b57a', 60, 0.8], ['#f0d9a8', 40, 0.9], ['#a97c48', 30, 0.6]]; for (const [col, n, a] of g) { c.fillStyle = rgbaOf(col, a); c.beginPath(); for (let i = 0; i < n; i++) { const x = R(-68, 68), y = -156 * Math.pow(R(), 0.8), r = R(1.2, 4.6); c.moveTo(x + r, y); c.ellipse(x, y, r * 1.4, r, R(0, 3), 0, 6.3); } c.fill(); } },
  medal(c, id, n) {
    const rb = id ? '#7d9a4e' : '#efe4ca'; this.L(c, [[-46, -66, -20, -52, 0, -42, 20, -52, 46, -66]], 10, this.ink); this.L(c, [[-46, -66, -20, -52, 0, -42, 20, -52, 46, -66]], 5.6, rb);
    for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 34, q = []; for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52; q.push([x + Math.cos(a) * 17, -32 + Math.sin(a) * 17]); } this.F(c, q, '#efb733', { w: 5, seed: 3 + k, shade: 0.4 }); const O = this.O(x, -32, 7, 7); Quill.fill(c, O, '#7a5417'); Quill.ink(c, O, 2.8, this.ink, { seed: 2 }); this.L(c, [[x - 6, -44, x + 8, -43]], 3, 'rgba(255,250,220,0.95)', { a: 0.2, b: 0.4 }); }
  },
};

(() => {
  const side = IOUT.side, turn = c => Math.sign(Math.round(c.face)), T = c => (reduceMotion ? 0 : c.t), run = c => Math.min(1, Math.abs(c.vx) / 160), at = (x, y, rot, sx = 1) => () => { ctx.translate(x, y); if (sx < 0) ctx.scale(-1, 1); ctx.rotate(rot); };
  const part = (name, layer, draw, o = {}) => defineOutfitPart(name, Object.assign({ layer, draw }, o)), BODY = [-90, -90, 180, 110];
  // ---- Part 1
  part('ironGoggles', 'head', c => IOUT.put(c, 'goggles', [-100, -186, 200, 90], { f: turn(c), tip: true }), { lift: 1 });
  part('ironScarf', 'body', c => IOUT.put(c, 'scarf', [-96, -72, 192, 84]), { also: { back(c) {
    const f = side(c), snap = IRON_OUTFIT.snap, v = snap ? 1 : run(c), t = T(c); for (const i of [1, 0]) IOUT.put(c, 'tail', [-14, -34, 180, 68], { at: () => { at(-f * 9.5, -6.6 + i, 1.2 - v * (snap ? 1.28 : 1.15) + i * (snap ? 0.05 : 0.28) + (snap ? 0 : Math.sin(t * (2 + v * 8) + i) * (0.05 + v * 0.1)), -f)(); ctx.scale((snap ? 1.25 : 0.9 + v * 0.3) - i * 0.2, 1); } });
  } } });
  part('ironAviator', 'head', c => { IOUT.ears(c, 8.8, -31.4); IOUT.put(c, 'aviator', [-104, -222, 208, 190], { tip: true }); });
  part('ironNeckerchief', 'body', c => IOUT.put(c, 'kerchief', BODY, { f: turn(c) }), { also: { back(c) { const f = side(c), v = run(c); IOUT.put(c, 'knot', [-20, -30, 80, 70], { at: at(-f * 11, -8.6, 0.5 - v * 0.7 + Math.sin(T(c) * (3 + v * 7)) * (0.05 + v * 0.12), -f) }); } } });
  // ---- Parts 2 and 3
  part('ironHardHat', 'head', c => IOUT.put(c, 'hardhat', [-100, -226, 200, 106], { tip: true }), { lift: 7 });
  part('ironToolBelt', 'body', c => { const f = side(c); IOUT.put(c, 'belt', BODY, { f }); IOUT.put(c, 'wrench', [-24, -8, 48, 74], { at: at(f * 7.4, -5, Math.sin(T(c) * 7) * run(c) * 0.3 - f * run(c) * 0.15) }); });
  part('ironWeldMask', 'head', c => IOUT.put(c, 'mask', [-90, -262, 180, 150], { f: turn(c), tip: true }));
  part('ironApron', 'body', c => IOUT.put(c, 'apron', BODY, { f: side(c) }));
  // ---- Parts 4 to 8
  part('ironHeadTorch', 'head', c => {
    const f = turn(c); IOUT.put(c, 'torch', [-100, -176, 200, 80], { f, tip: true });
    if (IRON_OUTFIT.noBeam || !f) return; const g = Quill.raw(c.g), x = f * 7.6, y = -23.2, q = g.createLinearGradient(x, 0, x + f * 34, 0); q.addColorStop(0, 'rgba(255,238,184,0.42)'); q.addColorStop(1, 'rgba(255,238,184,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y - 1.8); g.lineTo(x + f * 34, y - 7); g.quadraticCurveTo(x + f * 37, y + 1, x + f * 34, y + 10); g.lineTo(x, y + 1.8); g.closePath(); g.fill();
  });
  part('ironBib', 'body', c => IOUT.put(c, 'bib', BODY, { v: Math.round(IRON_OUTFIT.soot * 4) }));
  part('ironEarMuffs', 'head', c => IOUT.put(c, 'muffs', [-110, -190, 220, 140], { tip: true }), { earsOver: true });
  part('ironRag', 'back', c => { const f = side(c); IOUT.put(c, 'rag', [-28, -10, 56, 70], { at: at(-f * 11, -7, f * (0.25 + run(c) * 0.7) + Math.sin(T(c) * (2.5 + run(c) * 6)) * 0.1) }); });
  // ---- what happens to them
  part('ironDust', 'front', c => { const a = Math.min(1, IRON_OUTFIT.dusty[c.id] || 0); if (a > 0.02) IOUT.put(c, 'dust', [-80, -170, 160, 180], { a }); });
  part('ironBolt', 'body', c => { const n = IRON_OUTFIT.bolt[c.id] || 0; if (n) IOUT.put(c, 'medal', BODY, { v: n }); });
  defineOutfit('ironchase', { pip: [['ironScarf'], ['ironGoggles'], ['ironDust']], bo: [['ironNeckerchief'], ['ironAviator'], ['ironDust']] });
  defineOutfit('ironrig', { pip: [['ironToolBelt'], ['ironHardHat']], bo: [['ironApron'], ['ironWeldMask']] });
  defineOutfit('ironcrew', { pip: [['ironBib'], ['ironBolt'], ['ironHeadTorch']], bo: [['ironRag'], ['ironBib'], ['ironBolt'], ['ironEarMuffs']] });
})();
