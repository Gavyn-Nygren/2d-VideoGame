/* Pip & Bo - World 36: the last props of 36-1 Car Chase, Take One (part of FILM, film-art.js), drawn with the pen of
   film-pen.js.
     store      bigcol (a column of marble from the floor to the ceiling, 0, 0 = its foot), pillar (one that stands in the way: red
                and white, so it is real), wall8 / wall8s (the glass front of the shop, 240 x 560, with a SALE on it or not), bed0/1
                (the frame), mattress0/1 (0, 0 = its underside, so that it can be squashed)
     studio     wall9 (the brick wall of STAGE 7, 240 x 900), chrope (900 long, it hangs down to 0, 0)
     streets    peep0..7 + 'a' (arms up) / 'b' (who looks on, whole), porter0/1 + 'a' (holding a pane) / 'b' (arms up), tub and postbox (on the near pavement), works (a hole in the road, its worker, its two barriers), hedge,
                chblock (the hook of a crane with four chains, 0, 0 = the lid of what hangs from it)
     roofs      clothpole (0, 0 = its foot, the line 230 up)          cinema   balcony (the gilded front of a box, 252 wide) */
'use strict';

(() => {
  const F = FILM, K = FPEN, TAU = Math.PI * 2, pen = F.pen, rgba = (c, a) => rgbaOf(hexOf(c), a), lite = (c, t) => K.lite(c, t), dark = (c, t) => K.dark(c, t), L0 = { a: 0, b: 0 }, { paint, bricks } = F.penKit;
  const marble = (g, b, I, n, sd) => { const R = Brush.rng(sd), L = []; for (let i = 0; i < n; i++) { let x = b[0] + R(0, b[2]), y = b[1] + R(0, b[3]); const q = [x, y]; for (let k = 0; k < 5; k++) { x += R(-9, 12); y += R(8, 26); q.push(x, y); } L.push(q); } Quill.lines(g, L, 1.1, rgba(I, 0.26), { smooth: true }); };

  /* ---------- the store ---------- */
  const column = (c, w, h, o = {}) => {
    const x = -w / 2; K.body(c, [x, -h, w, h], '#dccbb0', { w: 2.3, per: 190, ang: 1.57, mark: (g, b, I) => { marble(g, b, '#8a6a58', 26, o.seed || 4); const L = [], H = []; for (let i = 1; i < 6; i++) { const u = x + w * i / 6; L.push([u, -h, u, -4]); H.push([u + 3, -h, u + 3, -4]); } Quill.lines(g, L, 1.7, rgba(I, 0.4), L0); Quill.lines(g, H, 1.4, 'rgba(255,246,222,0.6)', L0); } });
    if (o.band) { K.stripes(c, [x - 3, -150, w + 6, 84], { s: 17, w: 2 }); for (const y of [-152, -68]) K.body(c, K.rr(x - 6, y - 4, w + 12, 8, 3), '#b98a3c', { w: 1.5 }); }
    K.body(c, K.rr(x - 7, -24, w + 14, 14, 5), '#e6d8be', { w: 1.8 }); K.body(c, K.rr(x - 12, -12, w + 24, 15, 3), '#cdb898', { w: 2 }); if (o.top) { K.body(c, `M${x - 4} ${-h + 46} Q${x - 24} ${-h + 34} ${x - 22} ${-h} L${-x + 22} ${-h} Q${-x + 24} ${-h + 34} ${-x + 4} ${-h + 46}Z`, '#d2a24c', { w: 2.2, per: 70, mark: (g, b, I) => { const L = []; for (let i = 0; i < 7; i++) { const u = x - 8 + i * (w + 16) / 6; L.push([u, -h + 46, u + (u) * 0.24, -h + 18, u + u * 0.1, -h + 6]); } Quill.lines(g, L, 2, rgba(I, 0.6), { smooth: true }); } }); }
  };
  pen('bigcol', [-66, -1210, 66, 10], c => { K.shadow(c, 0, 2, 52, 6, 0.4); column(c, 76, 1204, { seed: 3 }); }, 0.95);
  pen('pillar', [-54, -1106, 54, 12], c => { K.shadow(c, 4, 3, 48, 8, 0.45); column(c, 62, 1100, { seed: 8, band: 1 }); }, 1);
  // the glass front: brass bars, etched corners, the sky of the street in it
  for (const s of [0, 1]) pen('wall8' + (s ? 's' : ''), [-8, -566, 250, 8], c => {
    c.fillStyle = 'rgba(170,204,204,0.42)'; c.fillRect(0, -560, 240, 560); K.inside(c, [0, -560, 240, 560], () => { c.fillStyle = 'rgba(252,250,236,0.5)'; for (const [x, w] of [[30, 34], [84, 12], [150, 52]]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w + 150, -560); c.lineTo(x + 150, -560); c.fill(); } }); c.fillStyle = 'rgba(200,170,110,0.35)'; c.fillRect(0, -560, 240, 76);
    K.text(c, 'PLUM & SONS', 120, -522, 30, '#f3e4bc', { out: '#5a3a1c', lw: 6, max: 214 }); 
    for (const [x, y] of [[80, -480], [160, -480]]) for (const d of [-1, 1]) Quill.line(c, [x, y + 6, x + d * 14, y + 14, x + d * 22, y + 34, x + d * 12, y + 44], 1.6, 'rgba(255,250,232,0.85)', { smooth: true });
    K.bars(c, [[3, 0, 3, -560], [80, 0, 80, -482], [160, 0, 160, -482], [237, 0, 237, -560]], 7, '#b98a3c'); K.bars(c, [[0, -4, 240, -4], [0, -96, 240, -96], [0, -482, 240, -482], [0, -557, 240, -557]], 7, '#b98a3c'); K.body(c, [5, -92, 230, 86], '#7f5546', { w: 1.6, mark: (g, b, I) => { for (let i = 0; i < 3; i++) Quill.ink(g, K.rr(12 + i * 76, -82, 64, 66, 2), 1.4, rgba(I, 0.7), { seed: i + 2 }); } }); K.rivets(c, [[80, -96], [160, -96], [80, -482], [160, -482]], 4, '#e6c06a'); K.tag(c, 204, -120, 0.05, 1.3);
    if (s) { K.bars(c, [[18, -482, 30, -388], [222, -482, 210, -388]], 2.4, '#d8c39a'); K.body(c, 'M12 -392 Q120 -378 228 -392 L230 -238 Q120 -222 10 -238Z', '#b5402f', { w: 2.2, per: 160 }); Quill.line(c, [18, -384, 120, -371, 222, -384], 2.4, '#efd690', { smooth: true }); Quill.line(c, [17, -247, 120, -232, 223, -247], 2.4, '#efd690', { smooth: true }); K.text(c, 'SALE', 120, -318, 84, '#f4ead2', { out: '#5a1c18', lw: 8, max: 196 }); K.text(c, 'EVERYTHING MUST GO', 120, -257, 18, '#efd690', { shade: 0, max: 196 }); }
  }, 1.1);
  // beds of iron and brass: what lies on them is as deep as the lane, z -.17 to .17
  const P3 = (x, z, h) => [x + z * F.SK, z * F.DZ - h], quad = (...q) => K.poly(...q.flatMap(v => P3(...v)));
  for (const i of [0, 1]) {
    const col = ['#c98494', '#4b7472'][i], iron = ['#b98a3c', '#6d7276'][i];
    pen('bed' + i, [-150, -120, 146, 50], c => {
      K.shadow(c, 0, 14, 122, 26, 0.4); for (const z of [-0.17, 0.17]) for (const x of [-108, 108]) { const [a, b] = P3(x, z, 0), top = x < 0 ? 78 : 44; K.limb(c, [a, b, a, b - top], 7, iron); K.body(c, K.ell(a, b - top - 5, 6.4), lite(iron, 0.3), { w: 1.3 }); }
      for (const x of [-108, 108]) { const top = x < 0 ? 72 : 38, L = [[...P3(x, -0.17, top), ...P3(x, 0.17, top)], [...P3(x, -0.17, 22), ...P3(x, 0.17, 22)]]; for (let k = 1; k < 6; k++) { const z = -0.17 + k * 0.0567; L.push([...P3(x, z, 22), ...P3(x, z, top)]); } K.bars(c, L, 3.4, iron); }
      K.body(c, quad([-106, -0.17, 24], [106, -0.17, 24], [106, 0.17, 24], [-106, 0.17, 24]), dark(iron, 0.35), { w: 1.6 }); K.body(c, quad([-106, 0.17, 24], [106, 0.17, 24], [106, 0.17, 13], [-106, 0.17, 13]), iron, { w: 1.6 });
    }, 1.35);
    pen('mattress' + i, [-126, -66, 126, 34], c => {
      K.body(c, quad([-102, 0.168, 0], [102, 0.168, 0], [102, 0.168, 26], [-102, 0.168, 26]), '#e9dcc2', { w: 2, mark: (g, b, I) => { const L = []; for (let x = -92; x < 120; x += 13) L.push([x + 13, b[1], x + 13, b[1] + 28]); Quill.lines(g, L, 2.4, rgba(col, 0.75), L0); } });
      K.body(c, quad([102, -0.168, 0], [102, 0.168, 0], [102, 0.168, 26], [102, -0.168, 26]), '#cbb996', { w: 1.8 }); const top = quad([-102, -0.168, 26], [102, -0.168, 26], [102, 0.168, 26], [-102, 0.168, 26]); K.body(c, top, '#f1e7d0', { w: 2, per: 60 });
      K.body(c, quad([-46, -0.172, 27], [103, -0.172, 27], [104, 0.176, 27], [-46, 0.176, 27]), col, { w: 1.9, per: 50, mark: (g, b, I) => { const L = []; for (let x = -26; x < 100; x += 26) L.push([...P3(x, -0.17, 27), ...P3(x, 0.17, 27)]); for (const z of [-0.08, 0.02, 0.11]) L.push([...P3(-46, z, 27), ...P3(104, z, 27)]); Quill.lines(g, L, 1.6, rgba('#f6e8c8', 0.7), L0); } }); K.body(c, quad([-46, 0.176, 27], [104, 0.176, 27], [106, 0.18, 9], [-46, 0.18, 11]), dark(col, 0.12), { w: 1.7 });
      for (const z of [-0.09, 0.075]) { const [x, y] = P3(-76, z, 32); K.body(c, K.rr(x - 20, y - 11, 40, 21, 9), '#f6efde', { w: 1.6 }); }
    }, 1.35);
  }

  /* ---------- the studio ---------- */
  pen('wall9', [-6, -904, 246, 6], c => {
    K.body(c, [0, -900, 240, 900], '#a5583f', { w: 2.2, per: 900, light: 0.6, mark: (g, b, I) => bricks(g, 0, -900, 240, 900, 34, 17, I, 7) }); K.body(c, [0, -44, 240, 44], '#7c5a4c', { w: 2 }); for (const y of [-420, -424]) Quill.line(c, [0, y, 240, y], 2, 'rgba(50,22,20,0.5)', L0);
    K.body(c, K.rr(28, -286, 184, 222, 6), '#efe3c8', { w: 2.2, per: 240 }); Quill.ink(c, K.rr(38, -276, 164, 202, 4), 2.6, '#b5402f', { seed: 4 }); K.text(c, 'STAGE', 120, -238, 46, '#4a2a20', { shade: 0, max: 150 }); K.text(c, '7', 120, -146, 128, '#b5402f', { out: '#5a221a', lw: 6 });
    K.body(c, [64, -640, 112, 128], '#4a5358', { w: 2 }); for (let i = 0; i < 6; i++) K.bars(c, [[68, -628 + i * 21, 172, -628 + i * 21]], 9, '#7a8488'); K.scuffs(c, [0, -300, 240, 300], 50, 9); K.tag(c, 206, -26, 0.05, 1.3);
  }, 1);
  pen('chrope', [-7, -902, 7, 4], c => { K.limb(c, [0, 0, 0, -900], 5, '#c3a273'); const L = []; for (let y = -4; y > -898; y -= 8) L.push([-2.4, y, 2.4, y - 5]); Quill.lines(c, L, 1.1, 'rgba(74,44,24,0.65)', L0); }, 1);

  /* ---------- the streets ---------- */
  // the people of the town, whole ones, 0, 0 = their feet: b looks, a cheers
  for (let i = 0; i < 8; i++) for (const m of ['a', 'b']) { const w = K.who(i * 3 + 1), up = m === 'a'; pen('peep' + i + m, [-36, -98, 40, 8], c => K.folk(c, w.kind, { wear: w.wear, legs: ['#4f5b63', '#5a4a44', '#6a4a52', '#3f4f5e'][i % 4], hat: w.hat, hatCol: w.hatCol, cut: ['jacket', 'collar', 'stripe', 'braces', 'neck'][i % 5], mood: up || i % 3 ? 'joy' : 'wow', arms: up ? [[-20, -28 - i % 3 * 2], i & 1 ? [19, 17] : [20, -30]] : i & 1 ? [[-13, 8, 4], [13, 8, -4]] : [[-19, 17], [16, 6]], over: up ? 0 : i & 1 ? [1, 1] : [0, 1] }), 1.6); }
  [['bear', '#4b7472', 'braces', 'flat'], ['pig', '#c98f36', 'collar', 'cap']].forEach(([kind, wear, cut, h], i) => { for (const m of ['a', 'b']) pen('porter' + i + m, [-46, -96, 46, 8], c => K.folk(c, kind, { wear, cut, legs: i ? '#4f5b63' : '#5a4a44', hat: h, hatCol: i ? '#3f4f5e' : '#8a4f3a', mood: m === 'a' ? 'stern' : 'wow', arms: m === 'b' ? [[-20, -28], [20, -30]] : i ? [[-22, -16], [16, -20]] : [[-14, 10], [22, 4]], over: [0, 1] }), 1.7); });
  // a hole with somebody in it: boards round the edge, a ladder, two barriers along it
  pen('works', [-108, -92, 108, 58], c => {
    const Q = (x, z, h = 0) => P3(x, z, h), hole = K.poly(...Q(-60, -0.15), ...Q(60, -0.15), ...Q(60, 0.15), ...Q(-60, 0.15)), bar = z => { const [a, b] = Q(-72, z), [d, e] = Q(72, z); for (const x of [a, (a + d) / 2, d]) K.bars(c, [[x, b, x, b - 48], [x - 9, b + 1, x + 9, b + 1]], 5, '#7a6248'); K.stripes(c, [a - 5, b - 56, d - a + 10, 20], { s: 14, w: 1.9 }); K.bars(c, [[a, b - 20, d, e - 20]], 4, '#d8c39a'); };
    bar(-0.17); K.body(c, K.poly(...Q(-68, -0.175), ...Q(68, -0.175), ...Q(68, 0.175), ...Q(-68, 0.175)), '#8a7c70', { w: 1.8, per: 40 }); Quill.fill(c, hole, '#2a1f22'); K.inside(c, hole, () => { const [x, y] = Q(-60, -0.15); c.fillStyle = '#6a4a38'; c.fillRect(x, y, 150, 17); c.fillStyle = '#4a3430'; c.fillRect(x, y + 11, 150, 8); Quill.lines(c, [[x, y + 11, x + 150, y + 11]], 1.4, '#1c1216', L0); K.bars(c, [[34, -26, 34, 30], [48, -26, 48, 30], [34, -14, 48, -14], [34, -3, 48, -3], [34, 8, 48, 8]], 3, '#a8824e'); }); Quill.ink(c, hole, 2.2, '#241a1c', { seed: 3 });
    for (const [x, y, r] of [[78, 12, 13], [92, 17, 9], [84, 4, 8]]) K.body(c, K.ell(x, y, r * 1.2, r * 0.7), '#8a6a50', { w: 1.3 });
    c.save(); c.beginPath(); c.rect(-120, -120, 240, 134); c.clip(); paint(c, -14, -22, 1.45, () => { K.bust(c, 'mole', { wear: '#d9822f', hat: 'hard', hatCol: '#d9b13e', mood: 'wow', cut: 'braces' }); }); c.restore(); Quill.lines(c, [[...Q(-60, 0.15), ...Q(60, 0.15)]], 3, '#241a1c', L0); bar(0.17);
    const [lx, ly] = Q(-72, 0.17); K.body(c, K.rr(lx - 8, ly - 74, 16, 18, 5), '#d9822f', { w: 1.6, light: 1.3 }); K.body(c, K.rr(lx - 10, ly - 59, 20, 6, 2), '#4a4442', { w: 1.3 });
  }, 1.4);
  pen('tub', [-62, -84, 62, 10], c => { K.shadow(c, 0, 3, 52, 6, 0.4); Quill.dabs(c, [-50, -66, 100, 40], ['#64834c', '#8fae62', '#48663c'], 130, { size: [6, 15], turn: 3, a: 0.95, seed: 4 }); for (let i = 0; i < 13; i++) { const x = -46 + (i * 37) % 93, y = -68 + (i * 23) % 32, q = ['#b5402f', '#c98494', '#e0c070'][i % 3]; for (let k = 0; k < 5; k++) K.flat(c, K.ell(x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3.6), q, 0.8); K.flat(c, K.ell(x, y, 2.2), '#f0d690', 0.6); } K.body(c, 'M-54 -34 L54 -34 L44 4 L-44 4Z', '#a5673f', { w: 2, per: 60, mark: (g, b, I) => { for (let i = 0; i < 9; i++) K.flat(g, K.ell(-40 + i * 10, -14, 3), '#c98f5a', 0.8, I); } }); K.body(c, K.rr(-59, -40, 118, 11, 4), '#b87a4c', { w: 1.8 }); }, 1.3);
  pen('postbox', [-32, -96, 32, 10], c => { K.shadow(c, 0, 3, 26, 5, 0.4); K.body(c, [-15, -6, 30, 9], '#4a4442', { w: 1.6 }); K.body(c, 'M-20 -4 L-20 -72 Q-20 -90 0 -90 Q20 -90 20 -72 L20 -4Z', '#a8342c', { w: 2.2, per: 60 }); K.body(c, K.rr(-24, -76, 48, 7, 3), '#c04a3c', { w: 1.5 }); K.body(c, K.rr(-12, -64, 24, 6, 2), '#2a1c1a', { w: 1 }); K.body(c, [-11, -50, 22, 26], '#efe3c8', { w: 1.3 }); Quill.lines(c, [[-7, -43, 7, -43], [-7, -38, 7, -38], [-7, -33, 3, -33]], 1.2, '#6a5a50', L0); }, 1.4);
  pen('hedge', [-146, -78, 146, 26], c => { K.shadow(c, 0, 8, 134, 9, 0.35); const P = Quill.path(g => { g.moveTo(-134, 14); g.lineTo(-138, -40); for (let i = 0; i <= 18; i++) { const x = -132 + i * 14.6; g.quadraticCurveTo(x - 4, -66 - (i * 5 % 3) * 3, x + 7, -54 - (i % 2) * 5); } g.lineTo(138, 14); g.closePath(); }); K.body(c, P, '#64834c', { w: 2.1, per: 46, mark: g => { Quill.dabs(g, [-140, -76, 280, 92], ['#8fae62', '#48663c', '#a9bd72', '#567446'], 240, { size: [5, 13], turn: 3, a: 0.75, seed: 6 }); for (let i = 0; i < 16; i++) K.flat(g, K.ell(-120 + (i * 47) % 246, -52 + (i * 29) % 56, 3), ['#efe3c8', '#c98494'][i & 1], 0.7); } }); K.body(c, [-142, 6, 284, 14], '#b8a68c', { w: 1.8 }); }, 1.2);
  pen('chblock', [-92, -260, 92, 12], c => { for (const x of [-70, 70]) { const L = []; for (let i = 0; i < 13; i++) { const u = i / 12; L.push([x * u, -166 + 166 * u]); } Quill.lines(c, [[0, -166, x, 0]], 3, '#3a3438', L0); for (const [a, b] of L) Quill.ink(c, K.ell(a, b, 3.4, 5.4, x > 0 ? -0.4 : 0.4), 1.7, '#6d6a70', { seed: 2 }); K.body(c, K.rr(x - 8, -8, 16, 12, 3), '#8a847c', { w: 1.4 }); } K.body(c, K.rr(-20, -246, 40, 56, 8), '#d9a441', { w: 2, mark: g => K.hazard(g, [-20, -216, 40, 14], { s: 9 }) }); K.body(c, K.ell(0, -228, 10), '#8a847c', { w: 1.5 }); K.limb(c, [0, -190, 0, -178, 12, -170, 8, -156, -4, -154, -12, -164], 6, '#6d6a70', { smooth: true }); }, 1.2);

  /* ---------- the roofs, the cinema ---------- */
  pen('clothpole', [-34, -250, 34, 8], c => { K.shadow(c, 0, 2, 16, 4, 0.4); K.limb(c, [0, 0, 0, -238], 9, '#9a7450'); K.bars(c, [[-26, -228, 26, -228]], 6, '#8a6440'); K.bars(c, [[-18, -228, 0, -204], [18, -228, 0, -204]], 4, '#8a6440'); for (const x of [-22, 22]) K.body(c, K.ell(x, -231, 3.4), '#c9c1b2', { w: 1 }); K.body(c, K.rr(-13, -10, 26, 12, 3), '#6d6660', { w: 1.6 }); }, 1.3);
  pen('balcony', [-136, -18, 136, 78], c => {
    K.body(c, 'M-126 0 L126 0 Q122 44 96 62 Q0 78 -96 62 Q-122 44 -126 0Z', '#cf9c46', { w: 2.4, per: 60, mark: (g, b, I) => { for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const x = s * (30 + k * 46); Quill.line(g, [x - 18, 14, x - 8, 34, x + 8, 34, x + 18, 14], 3, rgba(I, 0.6), { smooth: true }); Quill.line(g, [x - 18, 12, x - 8, 31, x + 8, 31, x + 18, 12], 2, '#f4d690', { smooth: true }); K.body(g, K.ell(x, 46, 5), '#f4d690', { w: 1 }); } } }); K.body(c, K.ell(0, 34, 17, 21), '#f0cd80', { w: 1.8 }); K.body(c, K.ell(0, 34, 11, 14), '#8a2f3a', { w: 1.3 }); paint(c, 0, 34, 0.34, () => F.star(c, '#f4d690', null, 24)); K.body(c, K.rr(-132, -12, 264, 18, 8), '#a8283a', { w: 2 }); for (let x = -120; x < 128; x += 16) K.flat(c, K.ell(x, 8, 3.2), '#f4d690', 0.8);
  }, 1.2);
})();
