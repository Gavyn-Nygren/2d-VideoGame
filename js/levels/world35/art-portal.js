/* Pip & Bo - World 35-1 Moonwick Academy, class 9 "Portal Class": its pictures (December 2026). The rules are in
   wiz-portal.js. A cut through the school's clock tower at a minute to midnight, one place on top of the other: the door
   shop by lamplight, the great gears in brass and sea green, the windy outside under the moon, behind the glass dial, and
   the open belfry over the sleeping school. Night sky all round it (scene mwMidnight). The doors, wheels, bells, the
   gargoyle and the pigeons are painted by WZK.clockwork (ink-clockwork.js); each room is one kept picture. */
'use strict';

const WZPORTAL = (() => {
  const { TAU, B, A, lin, rad, poly, disc, star, put, glow } = WZA, PL = WIZPO_PLACES, Z = WZK, N = Z.clockwork, { INK, BRASS, OAK, WALNUT, IRON, sp, pen, path, oval, box, form, inside, line, lines, lg, rg, lt, dk, ball, panel, rod, iron, T } = Z, inkOn = Z.ink, bare = fn => Quill.bare(fn), { DOOR, PAINT } = N;
  const rot = f => Math.atan2(f.ny, f.nx) + Math.PI / 2, hu = (i, k) => (hash(i, k) % 1000) / 1000, ease = u => u * u * (3 - 2 * u), GOLD = '#e6bd62';

  /* ---------- the night outside ---------- */
  const farm = pen((c, x, y, s, k) => { const wall = ['#5a5f62', '#66605a', '#545c66'][k % 3], rf = ['#4a3a3e', '#3c4a52', '#4a4438'][k % 3]; form(c, box(x - s / 2, y - s * 0.62, s, s * 0.62), wall, { w: 1, cross: false }); form(c, path([[x - s * 0.64, y - s * 0.56], [x - s * 0.4, y - s * 1.12], [x + s * 0.4, y - s * 1.12], [x + s * 0.64, y - s * 0.56]]), rf, { w: 1, size: [3, 8] }); form(c, box(x + s * 0.16, y - s * 1.3, s * 0.15, s * 0.3), wall, { w: 0.8, cross: false }); if (k % 4) Z.glow(c, x - s * 0.1, y - s * 0.3, s * 0.7, '#f0c070', 0.4); for (const q of [-0.24, 0.12]) { const G = box(x + q * s, y - s * 0.44, s * 0.16, s * 0.2); Quill.fill(c, G, k % 4 ? '#f2cc80' : '#33404a'); inkOn(c, G, 0.8); } });
  Backdrop.scene('mwMidnight', {
    sky(c, w, h) { WZMORPH.nightSky(c, w, h, ['#0a1630', '#18395c', '#3a6a80', '#8fb0a4'], 21, 260); WZMORPH.moon(c, 740, 118, 62); },
    clouds: { n: 6, y: [80, 290], w: [170, 380], pal: { lite: '#c6d6da', mid: '#5f829a', dark: '#24425e' }, speed: 7, par: 0.05 },
    layers: [
      { par: 0.05, w: 1.4, blur: 0.8, paint(c, w, h) { B.range(c, w, h, { base: 408, amp: 74, n: 4, col: '#3d6678', lite: '#6f97a0', dark: '#27475c', snow: '#cfdedd', seed: 9 }); WZMORPH.veil(c, w, 330, 470, h, '#7fa6a8', 0.4); } },
      { par: 0.09, w: 1.5, blur: 0.4, paint(c, w, h, R, p) { // the lake, the woods, the village with its lights on
        const f = B.ridge(5, w, 446, 20, 3); c.fillStyle = lin(c, 0, 420, 0, 520, '#8fb4ae', '#365f70'); c.fillRect(0, 432, w, 40); pen(g => { const L = [], M = []; for (let i = 0; i < 70; i++) { const x = R(0, w), y = R(434, 460), l = R(10, 44); (i % 2 ? L : M).push([x, y, x + l, y]); } lines(g, L, 1.1, 'rgba(236,244,226,0.6)'); lines(g, M, 1, 'rgba(26,56,72,0.6)'); })(c);
        B.hill(c, w, h, f, { top: '#32584f', bot: '#1a3836', rim: '#5a8270' }); for (let i = 0; i < 34; i++) { const x = (i + R(0.1, 0.9)) * w / 34, q = R(34, 70), z = R.int(1, 90); p(x, q * 0.6, X => B.tree(c, X, f(x) + 6, q, { leaf: '#2a5048', trunk: '#3a3230' }, z, 'pine')); }
        for (let i = 0; i < 13; i++) { const x = w * (0.2 + 0.5 * R(0, 1)), y = f(x) + R(12, 34), s = R(18, 28); p(x, s, X => farm(c, X, y, s, i)); } } },
      { par: 0.2, w: 1.5, tall: 200, paint(c, w, h, R, p) { p(w * 0.32, 400, X => { Z.castle(c, X, 566, 640, { wall: '#5f7482', roofs: ['#38586e', '#6e4348', '#3c5f58'], glass: '#f2cc80', ivy: '#3f6654' }); }); p(w * 0.86, 330, X => Z.castle(c, X, 590, 440, { wall: '#566a7a', roofs: ['#6e4348', '#3c5f58', '#38586e'], glass: '#f2cc80', fog: '#2a4c5c', fogK: 0.3 })); WZMORPH.veil(c, w, 400, 560, h, '#1c3a48', 0.6); } },
    ],
  });
  const LOOK = [
    { day: 0.98, dayCol: '#fff0dc', sun: [480, 120], sunCol: '#ffd28a', rays: 0.05, haze: 0.03, hazeCol: '#ffc88a', shadowTint: '#2a180e', lightTint: '#fff2d6', bloom: 0.16, vignette: 0.3 },
    { day: 0.96, dayCol: '#e2f2ee', sun: [300, 90], sunCol: '#e8f6d8', rays: 0.08, haze: 0.04, hazeCol: '#7ac0b4', shadowTint: '#08221e', lightTint: '#fff4da', bloom: 0.17, vignette: 0.34 },
    { day: 0.97, dayCol: '#e0ecff', sun: [740, 118], sunCol: '#fff0d0', rays: 0.09, haze: 0.04, hazeCol: '#7ab0c8', shadowTint: '#081a38', lightTint: '#f0f8ff', bloom: 0.17, vignette: 0.32, mist: 0.12, mistCol: '#bcd8e4', mistY: 420 },
    { day: 0.98, dayCol: '#f0f8f0', sun: [480, 270], sunCol: '#f4ffe4', rays: 0.07, haze: 0.04, hazeCol: '#d8f0dc', shadowTint: '#0c2a2c', lightTint: '#fbfff0', bloom: 0.16, vignette: 0.32 },
    { day: 0.97, dayCol: '#fff0e0', sun: [740, 118], sunCol: '#fff0c8', rays: 0.09, haze: 0.04, hazeCol: '#ffd8a0', shadowTint: '#141c34', lightTint: '#fff2d8', bloom: 0.18, vignette: 0.32 }];
  function backdrop(st) {
    const ph = st.ph, k = ph.go && ph.go.hit ? ph.place + 1 : ph.place; if (ph._look !== k) { ph._look = k; Lumen.look(LOOK[k]); }
    const r = WZA.back('mwMidnight', st.cam.x, clamp(-(st.cam.y + 30) * 0.32, -40, 620)); if (ph.mode === 'done') fireworks(ph.doneT, G.clock); return r;
  }

  /* ---------- small things the rooms are full of ---------- */
  const gearArt = (r, n, col, s) => sp('pogear' + [r, n, col, s].join(), r * 2 + 14, r * 2 + 14, r + 7, r + 7, c => N.gear(c, r, n, col, { spokes: s }), r > 70 ? 1.35 : 1.5), gear = (x, y, r, n, col, a, s) => put(gearArt(r, n, col, s || 5), x, y, 1, a);
  const lampArt = () => sp('polamp', 200, 210, 100, 66, c => { Z.lamp(c, 0, -2, 60, '#f0c070'); }, 1.6);
  function lamp(x, y, t, r = 230, k = 0.9) { put(lampArt(), x, y, 1, Math.sin(t * 1.3 + x) * 0.05); glow(x, y + 36, 46, '#f0c88a', 0.26); Lumen.lamp(x, y + 42, r, '#ffd49a', k); }
  function cuckoo(x, y, k, t) {
    bare(() => { ctx.strokeStyle = '#6b5a3a'; ctx.lineWidth = 1.2; for (const s of [-1, 1]) { const l = 26 + s * Math.sin(t * 0.5 + k) * 9; ctx.beginPath(); ctx.moveTo(x + s * 9, y - 2); ctx.lineTo(x + s * 9, y + l); ctx.stroke(); } const a = Math.sin(t * 3 + k * 2) * 0.4; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + Math.sin(a) * 20, y + Math.cos(a) * 20); ctx.stroke(); ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 1.2; ctx.stroke(); put(sp('podisc', 18, 18, 9, 9, c => N.disc(c), 2.2), x + Math.sin(a) * 22, y + Math.cos(a) * 22, 1, -a); });
    for (const s of [-1, 1]) put(sp('pocone', 18, 30, 9, 12, c => N.cone(c), 2.2), x + s * 9, y + 33 + s * Math.sin(t * 0.5 + k) * 9); put(sp('pocuck' + k, 84, 100, 42, 78, c => N.cuckoo(c, k), 1.9), x, y);
    const q = (t * 0.21 + k * 0.37) % 1, out = q < 0.16 ? Math.min(1, Math.sin(q / 0.16 * Math.PI) * 1.7) : 0; if (out > 0.02) { const X = x + out * 20, Y = y - 40; bare(() => { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, Y); for (let i = 1; i <= 6; i++) ctx.lineTo(x + (X - x) * i / 6, Y + (i % 2 ? -2.6 : 2.6)); ctx.stroke(); }); put(sp('pobird' + k, 42, 26, 18, 13, c => N.bird(c, k), 2.2), X, Y, 1, Math.sin(t * 22) * 0.1); }
  }

  /* ---------- the rooms, each painted once (u from the left wall, up is minus) ---------- */
  const hole = (c, P) => { c.save(); c.globalCompositeOperation = 'destination-out'; Quill.fill(c, P, '#000'); c.restore(); };
  const shadeAll = (c, w, h, ...cs) => { c.fillStyle = lin(c, 0, -h, 0, 0, ...cs); c.fillRect(0, -h, w, h); };
  const lancet = (x, y0, w, h, m = 0) => path([[x - w / 2 - m, y0 + m], [x - w / 2 - m, y0 - h * 0.62], [x - w / 2 - m, y0 - h * 0.9 - m, x, y0 - h - m * 1.3], [x + w / 2 + m, y0 - h * 0.9 - m, x + w / 2 + m, y0 - h * 0.62], [x + w / 2 + m, y0 + m]]);
  // a moulded stone surround for an opening
  const surround = (c, fn, col, k = 1) => { for (const [m, w, cl] of [[9 * k, 19 * k, INK], [9 * k, 16 * k, T(col)], [13 * k, 3 * k, lt(T(col), 0.3)], [6 * k, 1.2, rgbaOf(INK, 0.6)], [3 * k, 4 * k, dk(T(col), 0.34)]]) Quill.ink(c, fn(m), w, cl, { even: true, wob: 0.1 }); inkOn(c, fn(0), 1.6); };
  const ROOM = [
    // 0 the door shop
    c => {
      const w = 720, h = 620, wall = T('#b98a55'), R = B.rng(4); c.fillStyle = lin(c, 0, -h, 0, 0, dk(wall, 0.2), wall, lt(wall, 0.16)); c.fillRect(0, -h, w, h); Quill.dabs(c, [0, -h, w, h], [lt(wall, 0.35), dk(wall, 0.25), '#c9a070'], 260, { size: [14, 60], a: 0.2, turn: 2, seed: 5 });
      { const L = []; for (let y = 120; y < h; y += 44) for (let x = (y / 44 | 0) % 2 * 30 + 18; x < w; x += 60) Quill.fill(c, N.starP(x, -y, 6, 0.36, 4), rgbaOf(dk(wall, 0.4), 0.3)); for (let i = 0; i < 16; i++) { const x = R(20, w - 20), y = -R(110, h - 20); L.push([x, y, x + R(-10, 10), y + R(6, 16), x + R(-14, 14), y + R(18, 34)]); } lines(c, L, 0.8, rgbaOf(dk(wall, 0.6), 0.6)); }
      const n = 12; for (let i = 0; i < n; i++) panel(c, i * w / n + 2, -92, w / n - 4, 88, '#4f7468', { w: 1.2 }); QB.beam(c, -4, -98, w + 4, -98, 11, OAK, 3); QB.beam(c, -4, -4, w + 4, -4, 9, WALNUT, 5);
      // posts and beams
      for (const x of [226, 476]) QB.beam(c, x, 4, x, -h - 4, 21, WALNUT, x); for (const y of [207, 427]) QB.beam(c, -4, -y - 26, w + 4, -y - 26, 17, WALNUT, y); for (const [x, s] of [[226, 1], [476, -1], [476, 1], [226, -1]]) QB.beam(c, x + s * 8, -358, x + s * 62, -442, 11, OAK, x + s); for (const x of [226, 476]) for (const y of [233, 453]) for (const s of [-1, 1]) ball(c, x + s * 5, -y, 1.7, IRON2, { w: 0.6 });
      c.save(); c.font = '700 15px "Almendra", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [d, col] of [[1, 'rgba(255,226,168,0.5)'], [0, '#22140f']]) { c.fillStyle = col; c.fillText('HINGE & SON \u2726 DOORS FOR EVERYWHERE', 351 + d, -452.4 + d); } c.restore();
      // doors everywhere: some hang on their hooks, some lean
      for (const [u, v, W2, H2, k, s] of [[262, 392, 44, 78, 0, 0], [330, 404, 38, 62, 3, 4], [446, 396, 40, 74, 2, 2], [556, 566, 34, 60, 5, 3], [604, 570, 40, 66, 7, 1], [664, 566, 38, 64, 4, 4], [40, 556, 42, 74, 1, 2], [100, 560, 36, 62, 9, 0], [160, 556, 44, 76, 3, 5], [530, 398, 42, 74, 1, 0]]) { line(c, [u - 12, -v + 1, u, -v - 13, u + 12, -v + 1], 1.6, '#4a3826', { a: 0, b: 0 }); ball(c, u, -v - 13, 2.4, '#8d8b90', { w: 0.8 }); N.door(c2(c, u, -v + H2), W2, H2, PAINT[k], s, k + 2); c.restore(); }
      for (const [u, W2, H2, k, s, a] of [[36, 62, 116, 0, 2, -0.03], [104, 56, 104, 2, 0, 0.03], [246, 60, 122, 4, 4, -0.02], [452, 58, 112, 3, 1, 0.03], [512, 64, 120, 5, 5, -0.03], [676, 60, 118, 8, 3, 0.02]]) { Z.glow(c, u + 5, -40, 60, '#1d1216', 0.4); c2(c, u, -1); c.rotate(a); N.door(c, W2, H2, PAINT[k], s, k + 5); c.restore(); }
      N.shelf(c, 234, -258, 130, 3); N.shelf(c, 502, -192, 190, 6); N.shelf(c, 30, -308, 160, 8); c2(c, 362, -1); N.bench(c); c.restore();
      // a round window on the night
      { const E = oval(360, -524, 45); hole(c, E); Quill.fill(c, E, 'rgba(190,216,226,0.14)'); lines(c, [[318, -540, 340, -562], [328, -518, 372, -564]], 5, 'rgba(236,244,240,0.16)', { a: 0, b: 0 }); for (const L of [[314, -524, 406, -524], [360, -570, 360, -478]]) { line(c, L, 7, INK, { a: 0, b: 0 }); line(c, L, 4.4, T(OAK), { a: 0, b: 0 }); } for (const [r, q, cl] of [[51, 15, INK], [51, 12, T(OAK)], [54, 2.4, lt(T(OAK), 0.4)], [46.4, 1.2, INK]]) Quill.ink(c, oval(360, -524, r), q, cl, { even: true, wob: 0.1 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4; ball(c, 360 + Math.cos(a) * 51, -524 + Math.sin(a) * 51, 2, BRASS, { w: 0.7 }); } }
      shadeAll(c, w, h, 'rgba(36,16,10,0.55)', 'rgba(36,16,10,0.1)', 'rgba(0,0,0,0)', 'rgba(40,18,10,0.22)');
    },
    // 1 the great gears
    c => {
      const w = 720, h = 640; Z.stones(c, 0, -h, w, h, '#5f7f7a', 8, { row: 24, moss: 0.3 }); c.fillStyle = 'rgba(10,36,42,0.34)'; c.fillRect(0, -h, w, h);
      for (const x of [150, 360, 570]) { const f = m => lancet(x, -334, 88, 262, m); hole(c, f(0)); Quill.fill(c, f(0), 'rgba(190,224,216,0.16)'); lines(c, [[x - 40, -380, x + 6, -470], [x - 30, -350, x + 38, -480], [x - 38, -500, x - 8, -560]], 7, 'rgba(236,246,238,0.13)', { a: 0, b: 0 }); for (const d of [-15, 15]) iron(c, [x + d, -334, x + d, -578], 3.6, x + d); for (const y of [390, 446, 502]) iron(c, [x - 44, -y, x + 44, -y], 3.6, y); surround(c, f, '#7f968f'); Z.stones(c, x - 66, -334, 132, 13, '#8fa49c', x, { row: 13 }); }
      // the still wheels far back, in shade
      for (const [x, y, r, n2, k] of [[60, 250, 78, 14, '#56706a'], [640, 190, 92, 16, '#506a64'], [430, 270, 60, 12, '#5a746c'], [690, 420, 54, 10, '#56706a'], [30, 470, 60, 11, '#506a64']]) { const q = Quill.cut(c, oval(x, -y, r + 4)); c2(q, x, -y); CPEN.gear(q, r, n2, k, { spokes: 5 }); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(12,38,42,0.34)'; q.fillRect(-r - 4, -r - 4, r * 2 + 8, r * 2 + 8); q.restore(); Quill.glue(q); }
      // iron ribs, copper pipes, panelling
      for (const x of [14, 256, 466, 706]) { panel(c, x - 10, -h - 4, 20, h + 8, '#4c6462', { w: 1.6 }); for (let y = 24; y < h; y += 46) ball(c, x, -y, 2.7, '#8fa8a0', { w: 0.8 }); }
      for (const [y, col] of [[116, '#a5673e'], [98, '#5f847c']]) { const P = box(-4, -y - 6, w + 8, 12); form(c, P, col, { w: 1.4, ang: 0, cross: false }); line(c, [0, -y - 3, w, -y - 3], 1.8, 'rgba(255,240,210,0.45)', { a: 0, b: 0 }); for (let x = 60 + y % 40; x < w; x += 128) { panel(c, x, -y - 9, 13, 18, col, { w: 1.2 }); for (const q of [-5, 5]) ball(c, x + 6.5, -y + q, 1.5, lt(col, 0.4), { w: 0.5 }); } }
      for (let i = 0; i < 9; i++) panel(c, i * 80 + 2, -72, 76, 70, '#5a5a48', { w: 1.3 }); QB.beam(c, -4, -76, w + 4, -76, 10, '#6a6048', 4); c.fillStyle = 'rgba(8,30,32,0.34)'; c.fillRect(0, -82, w, 82); shadeAll(c, w, h, 'rgba(4,20,24,0.5)', 'rgba(4,20,24,0)', 'rgba(4,20,24,0.1)', 'rgba(4,20,24,0.36)');
    },
    null,
    // 3 behind the dial
    c => {
      const w = 720, h = 660, cx = 360, cy = -330, r = 318; Z.stones(c, 0, -h, w, h, '#7a8a84', 12, { row: 22 }); c.fillStyle = 'rgba(16,40,46,0.3)'; c.fillRect(0, -h, w, h); for (const [x, y] of [[30, -h + 36], [690, -h + 36], [30, -36], [690, -36]]) form(c, N.starP(x, y, 21, 0.44, 8), BRASS, { w: 1.4, cross: false });
      const E = oval(cx, cy, r - 4); hole(c, E); Quill.fill(c, E, rg(c, cx + 60, cy - 90, 20, r * 1.35, 'rgba(232,240,212,0.95)', 'rgba(172,206,188,0.93)', 'rgba(92,142,138,0.94)'));
      inside(c, E, () => { Quill.dabs(c, [cx - r, cy - r, r * 2, r * 2], ['#f4f6e2', '#8fb8ac', '#d8e8cc'], 240, { size: [24, 90], a: 0.13, turn: 3, seed: 7 }); const L = []; for (let i = 0; i < 12; i++) { const a = (i + 0.5) * TAU / 12; L.push([cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } lines(c, L, 5, rgbaOf(INK, 0.6), { a: 0, b: 0 }); lines(c, L, 2.6, '#6f8a86', { a: 0, b: 0 }); for (const q of [62, 196]) { Quill.ink(c, oval(cx, cy, q), 5, rgbaOf(INK, 0.6), { even: true, wob: 0.05 }); Quill.ink(c, oval(cx, cy, q), 2.6, '#6f8a86', { even: true, wob: 0.05 }); }
        for (let i = 0; i < 12; i++) for (const q of [62, 196]) { const a = (i + 0.5) * TAU / 12; ball(c, cx + Math.cos(a) * q, cy + Math.sin(a) * q, 3, '#8fa49c', { w: 0.8 }); } });
      // the hours, seen from behind: the wrong way round
      ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = -i * TAU / 12 - TAU / 4; c2(c, cx + Math.cos(a) * 243, cy + Math.sin(a) * 243); c.rotate(a + TAU / 4); c.scale(-0.9, 1.16); c.font = '700 54px "Almendra", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,244,0.7)'; c.fillText(s, -2, 2); c.fillStyle = '#2c474a'; c.fillText(s, 0, 0); c.restore(); });
      { const L = [], M = []; for (let i = 0; i < 60; i++) { const a = i * TAU / 60; (i % 5 ? L : M).push([cx + Math.cos(a) * 283, cy + Math.sin(a) * 283, cx + Math.cos(a) * 294, cy + Math.sin(a) * 294]); } lines(c, L, 2.4, '#2c474a', { a: 0, b: 0 }); lines(c, M, 6, '#2c474a', { a: 0, b: 0 }); for (const q of [280, 297]) Quill.ink(c, oval(cx, cy, q), 1.4, 'rgba(44,71,74,0.9)', { even: true, wob: 0.05 }); }
      for (const [q, k, cl] of [[r, 22, INK], [r, 18.6, T(BRASS)], [r + 5, 3, '#e6c884'], [r - 5, 2.6, dk(T(BRASS), 0.4)]]) Quill.ink(c, oval(cx, cy, q), k, cl, { even: true, wob: 0.05 }); for (let i = 0; i < 36; i++) { const a = i * TAU / 36; ball(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 3 ? 2.4 : 4, '#d8b466', { w: 0.8 }); }
      shadeAll(c, w, h, 'rgba(8,30,34,0.26)', 'rgba(8,30,34,0)', 'rgba(8,30,34,0)', 'rgba(8,30,34,0.3)');
    },
    // 4 the belfry: open arches all round
    c => {
      const w = 720, h = 560, S = '#a8967e'; Z.stones(c, 0, -h, w, h, S, 15, { row: 20, moss: 0.25 }); shadeAll(c, w, h, 'rgba(50,30,24,0.6)', 'rgba(50,30,24,0.14)', 'rgba(255,220,170,0.05)', 'rgba(50,30,30,0.26)');
      for (const [x, q] of [[124, 88], [360, 112], [596, 88]]) { const f = m => lancet(x, -62, q * 2, 400, m); hole(c, f(0)); surround(c, f, '#c0ae92'); { const L = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = -80 - i * 27, X = x + s * (q + 9); if (y > -310) L.push([X - 8, y, X + 8, y]); } lines(c, L, 1.1, rgbaOf(INK, 0.6), { a: 0, b: 0 }); } form(c, path([[x - 13, -474], [x + 13, -474], [x + 9, -448], [x - 9, -448]]), '#d0bfa2', { w: 1.5 }); Quill.fill(c, N.starP(x, -462, 7), '#8a5a24');
        // the balustrade
        for (let X = x - q + 12; X < x + q - 4; X += 24) { const P = path([[X - 6, -66], [X - 5, -70], [X - 8, -80, X - 3, -92], [X - 5, -98], [X + 5, -98], [X + 3, -92], [X + 8, -80, X + 5, -70], [X + 6, -66]]); form(c, P, '#c0ae92', { w: 1.2, size: [3, 8] }); } form(c, box(x - q - 6, -110, q * 2 + 12, 13), '#d0bfa2', { w: 1.5, ang: 0, cross: false }); form(c, box(x - q - 14, -67, q * 2 + 28, 14), '#cbb99c', { w: 1.5, ang: 0, cross: false }); line(c, [x - q - 3, -107.6, x + q + 3, -107.6], 1.4, 'rgba(255,248,224,0.6)', { a: 0, b: 0 }); }
      for (const x of [70, 240, 480, 650]) QB.beam(c, x, -h, x + (x < 360 ? 40 : -40), -h + 88, 14, OAK, x); for (const y of [h - 8, h - 66]) QB.beam(c, -4, -y, w + 4, -y, 25, WALNUT, y); for (const x of [120, 360, 600]) { panel(c, x - 7, -h + 50, 14, 32, '#5a585e', { w: 1.2 }); for (const q of [58, 74]) ball(c, x, -h + q, 2, '#9a989c', { w: 0.6 }); }
      Quill.dabs(c, [0, -60, w, 60], ['#7d8f62', '#5f7048'], 46, { size: [4, 12], a: 0.5, seed: 8 });
    },
  ];
  const IRON2 = '#8d8b90'; function c2(c, x, y) { c.save(); c.translate(x, y); return c; }
  const roomArt = k => { const P = PL[k], up = [12, 18, 0, 14, 60][k], dn = [170, 8, 0, 20, 12][k]; return sp('poroom' + k, 800, P.h + up + dn, 40, P.h + up, c => {
    if (k === 0) { Z.stones(c, -40, 0, 800, 170, '#77736e', 3, { row: 20 }); c.fillStyle = lin(c, 0, 0, 0, 170, 'rgba(20,14,20,0.4)', 'rgba(20,14,20,0.66)'); c.fillRect(-40, 0, 800, 170); } c.save(); c.beginPath(); c.rect(0, -P.h - up, 720, P.h + up + dn); c.clip(); if (up) { c.fillStyle = '#2a2220'; c.fillRect(0, -P.h - up, 720, up + 1); } ROOM[k](c); c.restore();
    // the tower's own wall, cut through
    for (const x of [-40, 720]) { Z.stones(c, x, -P.h - up, 40, P.h + up + dn, k === 4 ? '#a8967e' : '#8a8a86', x + 60 + k, { row: 19 }); c.fillStyle = lin(c, x, 0, x + 40, 0, x < 0 ? 'rgba(14,16,30,0.4)' : 'rgba(255,240,210,0.14)', x < 0 ? 'rgba(255,240,210,0.14)' : 'rgba(14,16,30,0.4)'); c.fillRect(x, -P.h - up, 40, P.h + up + dn); const X = x < 0 ? 0 : 720; line(c, [X, -P.h - up, X, dn], 3, INK, { a: 0, b: 0 }); line(c, [X + (x < 0 ? -3 : 3), -P.h - up, X + (x < 0 ? -3 : 3), dn], 1.2, 'rgba(255,244,218,0.4)', { a: 0, b: 0 }); }
  }, 1.35); };
  // the tower and the turret from outside
  const facade = side => sp('pofac' + side, 340, 1140, side ? 26 : 314, 840, c => {
    const x0 = side ? 0 : -290, y0 = side ? -790 : -836, H2 = 300 - y0, s = side ? 1 : -1, wl = side ? '#7f8c96' : '#8a9094'; Z.stones(c, x0, y0, 290, H2, wl, side + 4, { row: 21, moss: 0.35 }); c.fillStyle = side ? lin(c, 0, 0, 290, 0, 'rgba(255,246,220,0.1)', 'rgba(8,18,44,0.56)') : lin(c, -290, 0, 0, 0, 'rgba(8,18,44,0.56)', 'rgba(255,246,220,0.1)'); c.fillRect(x0, y0, 290, H2);
    for (const [x, y, w, h, l] of [[90, -60, 44, 92, 1], [168, -330, 48, 100, 1], [96, -560, 40, 80, 0], [214, -120, 38, 74, 0], [200, -640, 44, 90, 1]]) { if (l) Z.glow(c, s * x, y - h * 0.5, w * 1.7, '#f0c070', 0.3); Z.window(c, s * x, y, w, h, l ? { frame: '#a8aca8' } : { lit: 0, frame: '#a8aca8' }); Z.stones(c, s * x - w * 0.72, y, w * 1.44, 9, '#a8aca8', x, { row: 9 }); }
    for (const y of [-240, -480, -700, 60]) { form(c, box(x0 - 4, y, 298, 13), lt(T(wl), 0.16), { w: 1.6, ang: 0, cross: false }); for (let i = 0; i < 10; i++) form(c, path([[x0 + 8 + i * 29, y + 13], [x0 + 22 + i * 29, y + 13], [x0 + 21 + i * 29, y + 22], [x0 + 10 + i * 29, y + 24]]), dk(T(wl), 0.12), { w: 1.1, cross: false }); }
    { const R = B.rng(side + 3), L = []; for (let i = 0; i < 5; i++) { let X = s * R(4, 80), Y = 280; const q = [X, Y]; for (let j = 0; j < 9; j++) { X += R(-12, 12); Y -= R(40, 66); q.push(X, Y); } L.push(q); } lines(c, L, 2.6, '#4a3a2c', { smooth: true, b: 0.8 }); for (let i = 0; i < 230; i++) { const v = Math.pow(R(0, 1), 0.8), X = s * (4 + R(0, 104) * (1 - v)), Y = 270 - v * 640; QB.leaf(c, X, Y, R(9, 15), R(0, 6), R.pick(['#4f7452', '#6a8a58', '#3f6048']), '#22362a'); } }
    line(c, [0, y0, 0, 300], 3.2, INK, { a: 0, b: 0 }); if (side) { form(c, box(-14, -806, 330, 18), lt(T(wl), 0.16), { w: 1.8, ang: 0 }); }
  }, 1.2);
  const roofArt = () => sp('poroof', 400, 300, 200, 270, c => Z.roof(c, 0, 0, 350, 250, '#54697a', { seed: 5, bend: 26 }), 1.3);

  /* ---------- which rooms are in the picture, and the live things in each ---------- */
  function rooms(st) { const ph = st.ph, g = ph.go; return g ? (ph.place === 1 ? [1, 2] : [ph.place, ph.place + 1]) : [ph.place]; }
  const flagArt = i => sp('poflag' + i, 64, 100, 32, 8, c => Z.armoury.banner(c, 0, 0, 42, 82, i ? '#3f6f66' : '#8f4038', i ? 'owl' : 'moon'), 1.6);
  function drawRoom(st, k, t, leaving) {
    const ph = st.ph, P = PL[k], X = u => P.x + u, Y = v => P.y - v, V = ph.view, w1 = 0.26;
    if (k === 2) {
      ctx.save(); if (leaving) { ctx.beginPath(); ctx.rect(880, V.y - 60, 2000, V.h + 120); ctx.clip(); }
      if (!leaving) { ph._fac = Math.min(1, (ph._fac || 0) + clamp(t - (ph._ft || t), 0, 0.5) * 4); ph._ft = t; ctx.globalAlpha = ph._fac; blitSprite(facade(0), 880, P.y); ctx.globalAlpha = 1; } blitSprite(roofArt(), P.x + P.w + 146, P.y - 800); blitSprite(facade(1), P.x + P.w, P.y); const blow = wizPoGust(ph).s === 2 ? 1 : 0; ph._bl = (ph._bl || 0) + (blow - (ph._bl || 0)) * 0.12;
      // banners on the turret, strings of little flags across the gap
      [[846, 190, 0], [910, 420, 1]].forEach(([u, v, i]) => { ctx.save(); ctx.translate(X(u), Y(v)); ctx.transform(1, 0, Math.sin(t * 2 + u) * -0.05 - ph._bl * 0.3, 1 - ph._bl * 0.12, 0, 0); blitSprite(flagArt(i), 0, 0); ctx.restore(); });
      flags(X(0), Y(664), X(780), Y(676), 70, t, ph._bl); for (const [u, v] of [[-92, 134], [-168, 380], [874, 134]]) Lumen.lamp(X(u), Y(v), 150, '#ffcf80', 0.5);
      ctx.restore(); return;
    }
    ctx.save(); if (leaving && k === 1) { ctx.beginPath(); ctx.rect(-500, V.y - 60, 1380, V.h + 120); ctx.clip(); } blitSprite(roomArt(k), P.x, P.y); ctx.restore();
    if (k === 0) { for (const [u, v, q] of [[288, 334, 0], [418, 338, 1], [690, 470, 2]]) cuckoo(X(u), Y(v), q, t); for (const [u, v] of [[170, 606], [480, 606], [330, 224], [610, 236]]) lamp(X(u), Y(v), t); }
    else if (k === 1) { const a = ph.t * w1; gear(X(560), Y(470), 86, 18, '#a86a40', -a * 1.2, 6); gear(X(663), Y(396), 44, 9, '#b98a3e', a * 2.4 + 0.2); gear(X(470), Y(560), 48, 10, '#8a968a', a * 2.2); gear(X(92), Y(560), 62, 13, '#a06238', a * 1.7); gear(X(24), Y(150), 58, 12, '#8a968a', -a * 1.5); gear(X(690), Y(92), 66, 14, '#a06238', a * 1.4); for (const [u, v] of [[60, 420], [380, 636], [690, 636]]) lamp(X(u), Y(v), t, 220, 0.8); for (const u of [150, 360, 570]) Lumen.lamp(X(u), Y(450), 200, '#d8fff0', 0.36); }
    else if (k === 3) { // clouds and an owl go past outside the glass
      const C = wizPoDial(); bare(() => { for (let i = 0; i < 4; i++) { const u = ((t * 9 + i * 170) % 640) - 320, y = [-120, 40, -30, 130][i], q = Math.sqrt(Math.max(0, 1 - (y / 300) ** 2)) * 300; if (Math.abs(u) < q - 60) { const e = Math.min(1, (q - 60 - Math.abs(u)) / 50); ctx.fillStyle = 'rgba(92,130,134,' + 0.17 * e + ')'; for (const [a, b, r] of [[-34, 4, 20], [0, -6, 28], [36, 4, 19], [0, 8, 24]]) { ctx.beginPath(); ctx.ellipse(C.x + u + a, C.y + y + b, r * 1.2, r * 0.62, 0, 0, TAU); ctx.fill(); } } }
        const u = ((t * 60) % 1500) - 420; if (Math.abs(u) < 250) { const y = C.y - 150 + Math.sin(t * 1.2) * 16, f = Math.sin(t * 9) * 12; ctx.fillStyle = 'rgba(38,62,66,0.55)'; ctx.beginPath(); ctx.ellipse(C.x + u, y, 13, 9, 0, 0, TAU); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(C.x + u, y - 3); ctx.quadraticCurveTo(C.x + u + s * 18, y - 12 - f, C.x + u + s * 36, y - f); ctx.quadraticCurveTo(C.x + u + s * 18, y + 2 - f * 0.4, C.x + u, y + 5); ctx.fill(); } } });
      const h = wizPoHand(ph); gear(C.x, C.y, 46, 12, '#7f8a80', h.a, 6); gear(C.x + 62, C.y + 26, 27, 8, '#b98a3e', -h.a * 1.6 + 0.3); gear(C.x - 58, C.y + 34, 32, 9, '#a06238', -h.a * 1.35); Lumen.lamp(C.x + 40, C.y - 60, 420, '#f4ffe8', 0.3); for (const v of [22, 698]) lamp(X(v), Y(470), t, 190, 0.8); }
    else { for (const [u, v] of [[242, 470], [478, 470]]) lamp(X(u), Y(v), t, 260, 0.9); flags(X(0), Y(440), X(720), Y(440), 30, t, 0); }
  }
  // little flags on a string
  const FLAG = [0, 1, 2, 3, 4, 5, 6].map(i => T(PAINT[i]));
  function flags(x0, y0, x1, y1, sag, t, blow) { const n = 17, at1 = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]; bare(() => { ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx.lineTo(...at1(i / 24)); ctx.stroke(); for (let i = 1; i < n; i++) { const [x, y] = at1(i / n), s = Math.sin(t * 4 + i) * 2.4 - blow * 11; ctx.fillStyle = FLAG[(i * 3) % 7]; ctx.beginPath(); ctx.moveTo(x - 9, y - 0.6); ctx.lineTo(x + 9, y - 0.6); ctx.quadraticCurveTo(x + 5 + s * 0.3, y + 9, x + s, y + 19); ctx.quadraticCurveTo(x - 5 + s * 0.3, y + 9, x - 9, y - 0.6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke(); ctx.strokeStyle = 'rgba(39,29,27,0.4)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x - 4, y + 3); ctx.lineTo(x - 1 + s * 0.6, y + 13); ctx.moveTo(x - 1, y + 3); ctx.lineTo(x + s * 0.6, y + 13); ctx.stroke(); } }); }

  /* ---------- the ways out ---------- */
  const cracks = (x, y, k, a) => bare(() => { ctx.strokeStyle = 'rgba(248,226,160,' + a + ')'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); for (const q of k ? [[14, -60, 24, -30, 14, -4, 26, 30, 16, 62], [24, -30, 36, -38], [14, -4, 4, 8], [26, 30, 38, 22]] : [[-34, 0, -10, -10, 6, -3, 34, -16], [-10, -10, -16, -21], [6, -3, 14, 0]]) { ctx.moveTo(x + q[0], y + q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(x + q[i], y + q[i + 1]); } ctx.stroke(); });
  function exits(st, t) {
    const ph = st.ph;
    for (const k of rooms(st)) {
      const P = PL[k], done = ph.seen[k], on = ph.place === k && ph.exitOn, p = 0.5 + 0.5 * Math.sin(t * 7);
      if (k === 0 || k === 3) { // a hatch in the ceiling
        const x = P.x + 360, y = P.y - P.h, w = k ? 54 : 58, q = k ? 1 : 0; if (!done) { blitSprite(sp('pohatch' + q, 160, 60, 80, 36, c => N.hatch(c, w, q), 1.7), x, y); if (on) cracks(x, y, 0, 0.6 + 0.4 * p); }
        else blitSprite(sp('pohatchx' + q, 160, 60, 80, 36, c => { Quill.fill(c, box(-w, -26, w * 2, 30), q ? '#141f24' : '#22140f'); for (const s of [-1, 1]) for (const [y0, l, z] of [[-23, 24, 9], [-11, 14, 10]]) form(c, path([[s * w, y0], [s * (w - l), y0 + 2], [s * (w - l + 7), y0 + z * 0.5], [s * (w - l - 4), y0 + z], [s * w, y0 + z + 1]]), q ? '#6f8478' : '#94643e', { w: 1.4, cross: false }); panel(c, -w - 10, -27, 9, 32, q ? '#77858a' : WALNUT, { w: 1.4 }); panel(c, w + 1, -27, 9, 32, q ? '#77858a' : WALNUT, { w: 1.4 }); }, 1.7), x, y);
        if (on) beam(x, y, 0, 1, w, t);
      } else if (k === 1) { // the shutters in the right wall
        const x = P.x + P.w, y = P.y - 444; if (!done) { blitSprite(sp('poshut', 70, 190, 14, 95, c => N.shutter(c), 1.7), x, y); if (on) cracks(x, y, 1, 0.6 + 0.4 * p); }
        else blitSprite(sp('poshutx', 70, 190, 14, 95, c => { c.fillStyle = lin(c, 0, -76, 0, 76, '#244a68', '#4a7c90'); c.fillRect(0, -76, 42, 152); for (const s of [-1, 1]) for (const [X, l] of [[0, 34], [14, 18], [28, 28]]) form(c, path([[X, s * 76], [X + 14, s * 76], [X + 13, s * (76 - l + 6)], [X + 6, s * (76 - l)], [X + 1, s * (76 - l + 10)]]), '#4f7f72', { w: 1.3, cross: false }); panel(c, -7, -86, 56, 11, '#8a8d84', { w: 1.6 }); panel(c, -7, 75, 56, 11, '#8a8d84', { w: 1.6 }); }, 1.7), x, y);
        if (on) beam(x, y, -1, 0, 62, t);
      } else if (k === 2) { // the round window in the tower's side
        const x = P.x, y = P.y - 524; if (!done || !ph.go) { put(sp('popane', 60, 170, 30, 85, c => N.pane(c), 1.7), x + 4, y); Lumen.lamp(x + 16, y, 160, '#ffe0a0', on ? 1 : 0.4); }
        if (on) beam(x + 8, y, 1, 0, 58, t);
      }
    }
  }
  // light that falls out of a way that is open
  const beam = (x, y, nx, ny, w, t) => bare(() => { const l = 150, g = ctx.createLinearGradient(x, y, x + nx * l, y + ny * l); g.addColorStop(0, 'rgba(248,226,166,0.34)'); g.addColorStop(1, 'rgba(248,226,166,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - ny * w, y - nx * w); ctx.lineTo(x + ny * w, y + nx * w); ctx.lineTo(x + ny * w * 1.35 + nx * l, y + nx * w * 1.35 + ny * l); ctx.lineTo(x - ny * w * 1.35 + nx * l, y - nx * w * 1.35 + ny * l); ctx.fill(); Lumen.lamp(x + nx * 40, y + ny * 40, 190, '#ffecb4', 0.5); for (let i = 0; i < 8; i++) { const u = (t * 0.6 + i / 8) % 1, s = Math.sin(i * 5) * w * 0.8; ctx.fillStyle = 'rgba(252,240,206,' + (1 - u) + ')'; star(ctx, x + ny * s + nx * u * l, y + nx * s + ny * u * l, 4.6 * (1 - u) + 1.4, 0.35, 4, t * 2); ctx.fill(); } });

  /* ---------- floors and ledges ---------- */
  const SLAB = ['#8f6440', '#5f7a74', '#8f979c', '#7f938a', '#a8967e'];
  function slab(k, w, kind) {
    const col = SLAB[k], h = kind === 'floor' ? 24 : 16; return sp('poslab' + [k, w, kind].join(), w + 40, h + 78, 20, 10, c => {
      if (k === 0) { Z.ledge(c, w, h, { bare: kind === 'floor' }); return; }
      if (k === 1) { if (kind !== 'floor') for (const s of [-1, 1]) Z.bracket(c, s < 0 ? 10 : w - 10, h - 1, 26, 34, s < 0 ? 1 : -1, '#46504e'); form(c, box(0, 0, w, h), col, { w: 1.8, ang: 0, size: [5, 16], cross: false }); for (let x = 9; x < w - 4; x += 21) ball(c, x, h * 0.66, 2.2, '#9fb0a6', { w: 0.7 }); form(c, box(-1, -1, w + 2, 5), '#8a968a', { w: 1.2, ang: 0, cross: false }); const L = []; for (let x = 5; x < w - 6; x += 9) L.push([x, 3.4, x + 5, 0]); lines(c, L, 1, rgbaOf(INK, 0.6), { a: 0, b: 0 }); return; }
      if (kind !== 'floor') { const n = Math.max(2, Math.round(w / 62)); for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; form(c, path([[x - 15, h - 1], [x + 15, h - 1], [x + 13, h + 12], [x + 11, h + 25, x, h + 30], [x - 11, h + 25, x - 13, h + 12]]), dk(T(col), 0.12), { w: 1.5 }); line(c, [x - 10, h + 10, x, h + 15, x + 10, h + 10], 1.1, rgbaOf(INK, 0.6), { smooth: true }); } }
      Z.stones(c, 0, 0, w, h, col, w % 7 + 2, { row: h > 20 ? 12 : 16, moss: k === 2 ? 0.5 : 0 }); c.fillStyle = lin(c, 0, 0, 0, h, 'rgba(255,248,226,0.24)', 'rgba(20,16,26,0.32)'); c.fillRect(0, 0, w, h); inkOn(c, box(0, 0, w, h), 2); line(c, [2, 1.8, w - 2, 1.8], 1.6, 'rgba(255,250,230,0.55)', { a: 0, b: 0 });
      if (k === 2) { const R = B.rng(w); for (let i = 0; i < w / 14; i++) QB.leaf(c, R(4, w - 4), R(1, 8), R(7, 12), R(0.4, 2.6), R.pick(['#6a8a58', '#4f7452']), '#22362a'); }
    }, 1.6);
  }
  function floors(st, t) { const ph = st.ph; for (const k of rooms(st)) { const P = PL[k]; P.plats.forEach(([a, b, v], i) => { const fl = i === 0 && !P.open; blitSprite(slab(k, b - a, fl ? 'floor' : 'ledge'), P.x + a, P.y - v); }); if (k === 1) wheel(ph, t); } }
  // the big wheel, its two platforms always level
  const armArt = r => sp('poarm', 40, r + 20, 20, 10, c => { form(c, path([[-7, 30], [-4.6, r], [4.6, r], [7, 30]]), '#8a5a34', { w: 1.8, ang: 1.5 }); line(c, [-2, 36, -1.4, r - 4], 1.6, 'rgba(255,226,170,0.5)'); for (const y of [44, r - 14]) { panel(c, -8, y - 4, 16, 9, '#77757a', { w: 1.1 }); ball(c, 0, y, 1.8, '#b0aeb0', { w: 0.6 }); } }, 1.6);
  function wheel(ph, t) {
    const G0 = WIZPO.gear, P = PL[1], x = P.x + G0.u, y = P.y - G0.v, a = ph.t * G0.w + 2.6; if (ph.place > 1) return; void t;
    put(gearArt(G0.r - 34, 26, '#b98a3e', 7), x, y, 1, a); for (const g of [0, 1]) { const q = a + g * Math.PI, X = x + Math.cos(q) * G0.r, Y = y + Math.sin(q) * G0.r, dx = X - x, dy = Y + 10 - y; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.scale(1, Math.hypot(dx, dy) / G0.r); blitSprite(armArt(G0.r), 0, 0); ctx.restore(); blitSprite(slab(1, G0.half * 2, 'gondola'), X - G0.half, Y); put(sp('popin', 26, 26, 13, 13, c => { form(c, oval(0, 0, 9), BRASS, { w: 1.4, cross: false }); ball(c, 0, 0, 3.6, '#8d8b90', { w: 0.8 }); }, 1.8), X, Y + 18); }
    put(sp('pohub', 60, 60, 30, 30, c => { form(c, oval(0, 0, 24), '#8a5f34', { w: 2, cross: false }); form(c, oval(0, 0, 17), BRASS, { w: 1.5, cross: false }); form(c, N.starP(0, 0, 11, 0.42, 8), '#ecd08a', { w: 0.9, cross: false }); ball(c, 0, 0, 3.6, '#8d8b90', { w: 0.8 }); }, 1.8), x, y, 1, a);
  }

  /* ---------- the frames and the doors in them ---------- */
  const frameArt = h => sp('poframe' + h, h * 2 + 50, 40, h + 25, 20, c => N.frame(c, h), 1.8), leafArt = k => sp('poleaf' + k, 42, 66, 8, 56, c => N.leaf(c, k), 2);
  // one open door: o 0..1 how far, s its swirl, in the frame's own space (out is up)
  function openDoor(k, h, o, s, t) {
    const D = DOOR[k], e = o < 1 ? o * (1 + Math.sin(o * Math.PI) * 0.35) : 1; if (e <= 0) return;
    bare(() => { const l = 74 * e, g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, A(D.col, 0.4)); g.addColorStop(1, A(D.col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-h * e, 0); ctx.lineTo(h * e, 0); ctx.lineTo(h * 0.78, -l); ctx.lineTo(-h * 0.78, -l); ctx.fill(); });
    for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * (h + 1), -1); ctx.scale(q, 1); ctx.rotate(-0.5 + 0.86 * e + Math.sin(t * 3 + q) * 0.03); ctx.scale(0.92, 0.92 * Math.min(1, 0.3 + e)); blitSprite(leafArt(k), 0, 0); ctx.restore(); }
    bare(() => { ctx.fillStyle = D.dark; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, -1, h * e, 8.4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = D.col; ctx.beginPath(); ctx.ellipse(0, -1, h * 0.86 * e, 6, 0, 0, TAU); ctx.fill(); ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = t * (3 + s * 9) + i * 1.7; ctx.strokeStyle = i % 2 ? D.dark : D.lite; ctx.lineWidth = 2 - i * 0.25; ctx.beginPath(); ctx.ellipse(0, -1, h * (0.76 - i * 0.17) * e, 5.2 - i * 1.1, 0, a, a + 1.9); ctx.stroke(); }
      for (let i = 0; i < 5; i++) { const u = (t * (0.7 + s) + i / 5) % 1; ctx.fillStyle = A(D.lite, (1 - u) * e); star(ctx, Math.sin(i * 2.7 + t) * h * 0.7, -4 - u * 56, 4 * (1 - u) + 1.2, 0.35, 4, t * 2 + i); ctx.fill(); } });
  }
  function frames(st, t) {
    const ph = st.ph, P = ph.mode === 'play' && !st.cut ? wizPoPlan(st)[ph.dr] : {}, tell = P.f && (ph.woke < 2 || ph.tT > 7 || ph.gold || ph.place === 4) ? P.f : null; if (ph.mode === 'leave' || ph.mode === 'done') { shutting(ph, t); return; }
    for (const f of ph.frames) {
      const q = wizPoOpen(ph, f), h = wizPoHalf(ph, f), near = ph.pick === f, hot = near || f === tell; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(rot(f)); blitSprite(frameArt(h), 0, 0);
      if (!q) bare(() => { // a chalk outline of the door that could be here, and which way it throws
        const p = 0.5 + 0.5 * Math.sin(t * 5), y = -58 - (hot ? p * 7 : 0), door = () => { ctx.beginPath(); ctx.moveTo(-h * 0.8, -9); ctx.lineTo(-h * 0.8, -26); ctx.quadraticCurveTo(-h * 0.8, -46, 0, -46); ctx.quadraticCurveTo(h * 0.8, -46, h * 0.8, -26); ctx.lineTo(h * 0.8, -9); }, arrow = () => { ctx.beginPath(); ctx.moveTo(-8, y + 7); ctx.lineTo(0, y); ctx.lineTo(8, y + 7); if (hot) { ctx.moveTo(-8, y - 3); ctx.lineTo(0, y - 10); ctx.lineTo(8, y - 3); } };
        ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, col] of [[2.4, 'rgba(26,24,34,0.45)'], [0, near ? '#fffdf4' : f === tell ? 'rgba(248,216,130,' + (0.75 + 0.25 * p) + ')' : 'rgba(246,242,228,0.66)']]) { ctx.strokeStyle = col; ctx.lineWidth = (hot ? 3.2 : 2) + w; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * (near ? 26 : 5); door(); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = (hot ? 4.2 : 2.4) + w; arrow(); ctx.stroke(); }
      });
      ctx.restore(); if (hot && !q) { glow(f.x + f.nx * 24, f.y + f.ny * 24, 54, near ? '#fff8e4' : '#f4d488', 0.2); Lumen.lamp(f.x + f.nx * 26, f.y + f.ny * 26, 110, '#fff0c0', 0.5); }
      if (q) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(rot(f)); openDoor(q.k, h, Math.min(1, q.t / 0.2), q.swirl || 0, t); ctx.restore(); Lumen.lamp(f.x + f.nx * 24, f.y + f.ny * 24, 150, DOOR[q.k].lite, 0.36 + (q.swirl || 0) * 0.6); }
    }
    shutting(ph, t);
    // the chalk line from the door that stays to the frame where the next one goes
    const a = ph.pick && !wizPoOpen(ph, ph.pick) && ph.d.length ? wizPoKeep(ph).f : null; if (a) bare(() => { const b = ph.pick, x0 = a.x + a.nx * 44, y0 = a.y + a.ny * 44, x1 = b.x + b.nx * 44, y1 = b.y + b.ny * 44, n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 24)); for (let i = 0; i < n; i++) { const u = (i + (t * 2) % 1) / n, X = x0 + (x1 - x0) * u + (a.nx + b.nx) * 50 * Math.sin(u * Math.PI), Y = y0 + (y1 - y0) * u + (a.ny + b.ny) * 50 * Math.sin(u * Math.PI); ctx.fillStyle = 'rgba(26,24,34,' + 0.4 * Math.sin(u * Math.PI) + ')'; circle(X, Y, 3.6); ctx.fill(); ctx.fillStyle = 'rgba(252,248,234,' + 0.85 * Math.sin(u * Math.PI) + ')'; circle(X, Y, 2.6); ctx.fill(); } });
    if (ph.lost) { const L = ph.lost, o = Math.min(1, L.t / 0.25); ctx.save(); ctx.translate(L.x, L.y); openDoor(0, 26, o, 1, t); ctx.restore(); }
  }
  function shutting(ph, t) { for (const q of ph.closing) { ctx.save(); ctx.translate(q.f.x, q.f.y); ctx.rotate(rot(q.f)); openDoor(q.k, q.f.half, Math.max(0, 1 - q.t / 0.26), 0, t); ctx.restore(); } }

  /* ---------- the chimes: asleep in a nightcap with their wings folded, or awake ---------- */
  const chimeArt = cap => sp('pochime' + (cap ? 1 : 0), 64, 76, 30, 40, c => N.chime(c, cap), 2.2), wingArt = shut => sp('powing' + (shut ? 1 : 0), 60, 60, 10, 24, c => N.wing(c, shut), 2.2);
  function chime(x, y, s, t, awake, r = 0, wings) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
    if (wings) for (const q of [-1, 1]) for (const g of [0, 1]) { const f = Math.sin(t * 34) * 0.6; ctx.save(); if (g) ctx.globalAlpha *= 0.4; ctx.translate(q * 11, -7); ctx.scale(q, 1); ctx.rotate(-0.15 + f * (g ? 0.4 : 1)); blitSprite(wingArt(false), 0, 0); ctx.restore(); } else if (!awake) for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 10, -11); ctx.scale(q, 1); ctx.rotate(-0.06 - 0.05 * Math.sin(t * 2)); blitSprite(wingArt(true), 0, 0); ctx.restore(); }
    blitSprite(chimeArt(!awake), 0, 0); ctx.restore();
  }
  const zed = (s, x, y, size, a) => { ctx.save(); ctx.globalAlpha *= a; text(s, x, y, size, '#f6ecd0', 'center', 'body'); ctx.restore(); };
  function chimes(st, t) {
    const ph = st.ph; for (const c of ph.chimes) {
      if (c.got) { const u = c.gt / 1.1; if (u > 1) continue; ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 3); chime(c.x + Math.sin(u * 9) * 26 * u, c.y - u * u * 260, 1.1, t, true, Math.sin(t * 18) * 0.4 * (1 - u), true); ctx.restore(); glow(c.x, c.y - u * u * 260, 50, '#f4dc9c', 0.4 * (1 - u)); continue; }
      const y = c.y + Math.sin(t * 1.7 + c.no) * 3, r = Math.sin(t * 1.2 + c.no * 2) * 0.08; glow(c.x, y, 46, '#f0d08a', 0.26); Lumen.lamp(c.x, y, 130, '#ffe6a8', 0.55);
      bare(() => { ctx.lineCap = 'round'; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 9; for (const [w, col] of [[4, 'rgba(30,24,28,0.3)'], [1.8, 'rgba(244,222,156,' + (0.6 + 0.2 * Math.sin(t * 3)) + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w; circle(c.x, y, 38 * (ph.gold ? 1.5 : 1)); ctx.stroke(); } ctx.setLineDash([]); });
      chime(c.x, y, 1.12, t, c.awake, r, c.awake); if (!c.awake) for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i * 0.5 + c.no * 0.3) % 1; zed('z', c.x + 25 + u * 14, y - 24 - u * 24, 13 + u * 8, Math.sin(u * Math.PI)); }
    }
  }

  /* ---------- what gets in the way ---------- */
  function pendulum(ph, t) {
    const b = wizPoBob(ph), r = WIZPO.pend.r, w = Math.cos(ph.t * TAU / WIZPO.pend.period); void t;
    bare(() => { ctx.lineCap = 'round'; for (let i = 1; i < 5; i++) { const q = wizPoBob(ph, ph.t - i * 0.05); ctx.strokeStyle = 'rgba(248,232,186,' + 0.26 * Math.abs(w) / i + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.stroke(); } ctx.lineCap = 'butt'; for (const [q, cl] of [[9, INK], [5.4, '#a07a3c'], [1.4, '#ecd08a']]) { ctx.strokeStyle = cl; ctx.lineWidth = q; ctx.beginPath(); ctx.moveTo(b.px - (q < 2 ? 1 : 0), b.py); ctx.lineTo(b.x - (q < 2 ? 1 : 0), b.y); ctx.stroke(); } });
    put(sp('pobob', 96, 96, 48, 48, c => N.bob(c, r), 1.9), b.x, b.y, 1, -b.a); glow(b.x, b.y, 60, '#f0d08a', 0.14); Lumen.lamp(b.x, b.y, 130, '#ffe0a0', 0.4);
  }
  // the gargoyle leans out of the turret: he breathes in, his head goes back, and he sneezes
  function gargoyle(ph, t) {
    const P = PL[2], x = P.x + P.w, y = P.y - 332, g = wizPoGust(ph), inh = g.s === 1 ? ease(g.u) : 0, blow = g.s === 2 ? 1 - g.u : 0, K = WIZPO.gust, shut = blow > 0 || inh > 0.55, open = Math.max(inh * 0.8, blow > 0 ? 0.35 + blow * 0.9 : 0), a = Math.sin(t * 1.3) * 0.03 + inh * 0.4 - blow * 0.3, dx = inh * 7 - blow * 10, sh = inh > 0.6 ? Math.sin(t * 70) * 1.4 : 0;
    if (g.s === 2) bare(() => { const y0 = P.y - K.v1, hh = K.v1 - K.v0, e = Math.min(1, (1 - g.u) * 3, g.u * 9); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = (t * 2.2 + i * 0.37) % 1, X = x - 70 - u * 800, Y = y0 + ((i * 47) % 100) / 100 * hh + Math.sin(u * 6 + i) * 9, al = e * Math.sin(u * Math.PI); for (const [w, cl] of [[2.4, 'rgba(30,50,70,' + 0.35 * al + ')'], [0, 'rgba(232,242,244,' + 0.75 * al + ')']]) { ctx.strokeStyle = cl; ctx.lineWidth = 1.8 + i % 3 + w; ctx.beginPath(); ctx.moveTo(X, Y); ctx.bezierCurveTo(X + 34, Y - 7, X + 62, Y + 7, X + 98, Y + 2); if (i % 5 === 0) ctx.bezierCurveTo(X + 116, Y - 2, X + 116, Y - 18, X + 104, Y - 14); ctx.stroke(); } } for (let i = 0; i < 9; i++) { const u = (t * 1.4 + i / 9) % 1; ctx.fillStyle = 'rgba(206,226,226,' + 0.7 * e * (1 - u) + ')'; circle(x - 70 - u * 300, y + Math.sin(i * 7) * 50 * u, 5 * (1 - u) + 1.6); ctx.fill(); } });
    ctx.save(); ctx.translate(x + 4, y); blitSprite(sp('pocorbel', 120, 110, 40, 0, c => { c.translate(0, -8); N.corbel(c); }, 1.6), 0, 8); ctx.save(); ctx.translate(0, 40); ctx.scale(1 + inh * 0.05, 1 + inh * 0.09 - blow * 0.05); blitSprite(sp('pogarg', 150, 160, 46, 98, c => N.gargoyle(c), 1.7), 0, -40); ctx.restore();
    ctx.translate(-18 + dx + sh, -14 - inh * 3); ctx.save(); ctx.rotate(a); if (open > 0.05) { ctx.save(); ctx.translate(-6, 12); ctx.scale(1, 0.4 + open * 0.75); blitSprite(sp('pogmouth', 74, 50, 56, 14, c => N.gargMouth(c), 1.7), 0, 0); ctx.restore(); } ctx.save(); ctx.translate(-6, 12); ctx.rotate(-open * 0.72); blitSprite(sp('pogjaw', 74, 40, 56, 16, c => N.gargJaw(c), 1.7), 0, 0); ctx.restore(); blitSprite(sp('poghead' + (shut ? 1 : 0), 120, 90, 72, 54, c => N.gargHead(c, shut), 1.7), 0, 0); ctx.restore();
    ctx.translate(4 - dx * 0.3, 2 + inh * 3); ctx.rotate(Math.sin(t * 2.2) * 0.02 - blow * 0.05); blitSprite(sp('pogscarf', 70, 120, 26, 40, c => N.scarf(c), 1.7), 0, 0); ctx.restore();
    if (g.s === 1) { ctx.save(); ctx.globalAlpha = Math.min(1, g.u * 4); bigText(g.u < 0.5 ? 'Ah...' : 'Aaah...', x - 96, y - 74, 20, '#f4f0e2', 1); ctx.restore(); } else if (g.s === 2 && g.u < 0.6) bigText('CHOO!', x - 130, y - 80, 32, '#f4f0e2', 1 + (1 - g.u) * 0.2);
  }
  const handArt = L => sp('pohand', 60, L + 80, 30, L + 20, c => N.hand(c, L), 1.7);
  function clockHand(ph, t) {
    const C = wizPoDial(), h = wizPoHand(ph), L = WIZPO.hand.len; ctx.save(); ctx.translate(C.x, C.y); ctx.rotate(h.a); if (h.u < 1) for (let i = 1; i < 4; i++) { ctx.save(); ctx.rotate(i * 0.07); ctx.globalAlpha = 0.16; blitSprite(handArt(L), 0, 0); ctx.restore(); } blitSprite(handArt(L), 0, 0); ctx.restore();
    // which door it wipes next: the hour it is about to reach blinks
    const f = ph.d.find(q => wizPoHour(q.f) === (h.n + 1) % 12); if (f) bare(() => { const p = 0.5 + 0.5 * Math.sin(t * 18); for (const [w, cl] of [[7, 'rgba(60,20,16,' + p * 0.5 + ')'], [3.6, 'rgba(206,82,54,' + p + ')']]) { ctx.strokeStyle = cl; ctx.lineWidth = w; circle(f.f.x + f.f.nx * 18, f.f.y + f.f.ny * 18, 46); ctx.stroke(); } });
  }
  function pigeon(q, t) { ctx.save(); ctx.translate(q.x, q.y + Math.sin(t * 4 + q.x * 0.01) * 4); ctx.scale(Math.sign(q.vx), 1); if (q.hit) ctx.rotate(Math.sin(t * 30) * 0.4); const f = Math.sin(t * (q.hit ? 34 : 11)), w = sp('popwing', 60, 60, 40, 42, c => N.pwing(c), 2.2), one = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, (f > 0 ? 0.35 + f * 0.65 : -0.2 + f * 0.7) * k); blitSprite(w, 0, 0); ctx.restore(); }; one(4, -5, 0.86); blitSprite(sp('popig', 90, 70, 42, 42, c => N.pigeon(c), 2.2), 0, 0); one(-1, -3, 1); ctx.restore(); if (!q.hit) { const u = (t * 0.6 + q.y * 0.01) % 1; zed('z', q.x + Math.sign(q.vx) * 18 - u * 12, q.y - 30 - u * 18, 11 + u * 6, Math.sin(u * Math.PI)); } }

  /* ---------- the belfry ---------- */
  function belfry(st, t) {
    const ph = st.ph, P = PL[4], bx = P.x + WIZPO_BELL.u, by = P.y - WIZPO_BELL.v, B2 = ph.bell, F = [P.x + 200, P.y], K = WIZPO.loop, top = P.y - P.h, live = ph.place === 4; if (!live && !(ph.go && ph.place === 3)) return;
    // the shaft of the endless fall: light between the two doors, faster streaks as it goes faster
    const L = ph.loop || ph.loopWas, s0 = L ? clamp(L.v / K.cap, 0, 1) : 0; bare(() => { if (live && ph.d.length === 2 && !ph.fire) { const o = ph.d.find(q => q.f.i === 1); if (o) { ctx.fillStyle = lin(ctx, F[0] - 70, 0, F[0] + 70, 0, 'rgba(255,255,255,0)', A(DOOR[o.k].lite, 0.16 + s0 * 0.2), 'rgba(255,255,255,0)'); ctx.fillRect(F[0] - 70, top, 140, P.h); } }
      if (L) { ctx.lineCap = 'round'; for (let i = 0; i < 18; i++) { const u = (t * (0.7 + s0 * 2.4) + i * 0.173) % 1, X = F[0] + Math.sin(i * 7.3) * 66; ctx.strokeStyle = 'rgba(248,240,220,' + (0.16 + 0.44 * s0) + ')'; ctx.lineWidth = 1.4 + i % 3 * 0.7; ctx.beginPath(); ctx.moveTo(X, top + u * P.h); ctx.lineTo(X, top + u * P.h - 26 - s0 * 90); ctx.stroke(); } } });
    // the owl who lives here: asleep on the balustrade until the bell speaks
    const n = ph.strikes, jump = B2.ring > 0.4 ? Math.abs(Math.sin(t * 22)) * 7 * B2.ring : 0; { const ox = P.x + 262, oy = P.y - 109; if (n < 3) { blitSprite(sp('poowl' + Math.min(2, n), 60, 98, 30, 76, c => Z.owl(c, 0, 0, 62, { shut: n === 0, turn: [0, 0.9, 0.2][n], col: '#8a6848' }), 1.9), ox, oy - jump); if (n === 0) for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i * 0.5) % 1; zed('z', ox + 20 + u * 16, oy - 62 - u * 26, 13 + u * 8, Math.sin(u * Math.PI)); } } }
    // the bell, its beam and its posts
    ctx.save(); ctx.translate(bx, by - 150); for (const s of [-1, 1]) blitSprite(sp('popost', 30, 160, 15, 130, c => { QB.beam(c, 0, 10, 0, -126, 17, WALNUT, 9); panel(c, -11, -6, 22, 22, '#5a585e', { w: 1.3 }); }, 1.5), s * 112, 0); ctx.save(); ctx.rotate(B2.a * 1.5 + (ph._cl || 0)); blitSprite(sp('poclap', 44, 260, 22, 8, c => N.clapper(c), 1.5), 0, 0); ctx.restore(); ph._cl = (ph._cl || 0) * 0.94 - (B2.v || 0) * 0.004;
    ctx.save(); ctx.rotate(B2.a); blitSprite(sp('pobell', 230, 240, 115, 14, c => N.bell(c), 1.7), 0, 0); if (B2.ring > 0) { ctx.globalAlpha *= 0.35 * B2.ring; const j = Math.sin(t * 90) * 4 * B2.ring; blitSprite(sp('pobell', 230, 240, 115, 14, c => N.bell(c), 1.7), j, 0); } ctx.restore(); blitSprite(sp('postock', 270, 50, 135, 25, c => N.stock(c), 1.6), 0, 0); ctx.restore();
    if (B2.ring > 0) bare(() => { for (let i = 0; i < 4; i++) { const u = ((1 - B2.ring) * 1.6 + i * 0.22) % 1; for (const [w, cl] of [[3, 'rgba(70,40,24,' + 0.3 * (1 - u) * B2.ring + ')'], [0, 'rgba(248,226,160,' + (1 - u) * B2.ring + ')']]) { ctx.strokeStyle = cl; ctx.lineWidth = 6 * (1 - u) + 1 + w; circle(bx, by + 10, 110 + u * 230); ctx.stroke(); } } }); Lumen.lamp(bx, by, 330, '#ffe2a0', 0.4 + B2.ring);
    // the twelve chimes on their rail, wide awake
    blitSprite(sp('porail', 420, 100, 10, 84, c => { for (const x of [60, 340]) { rod(c, [x, 0, x, -80], 4, IRON, x); ball(c, x, 0, 4, '#8d8b90', { w: 1 }); } rod(c, [0, 0, 100, 0.6, 200, -0.4, 300, 0.6, 392, 0], 7, '#a07a3c', 3); for (const x of [0, 392]) ball(c, x, 0, 5.4, BRASS, { w: 1.2 }); }, 1.6), P.x + 316, top + 78);
    for (let i = 0; i < 12; i++) { const h = B2.ring > 0 || ph.mode === 'done' ? Math.abs(Math.sin(t * 9 + i)) * 12 : 0, q = ph.mode === 'done' ? clamp((ph.doneT - 0.5 - i * 0.04) / 0.8, 0, 1) : 0, e = ease(q), a = i * TAU / 12 + t * 1.1, X = P.x + 330 + i * 33, Y = top + 96 - h * 0.4; chime(X + (bx + Math.cos(a) * 176 - X) * e, Y + (by + Math.sin(a) * 176 - Y) * e, 0.62 + e * 0.24, t, true, Math.sin(t * (h ? 13 : 2) + i) * (h ? 0.4 : 0.1), e > 0.1); }
    // the glass that shows the speed, with the gold line to reach
    if (live && ph.mode === 'play') {
      const x = P.x + 703, y0 = P.y - 64, hh = 320, need = K.need[Math.min(2, ph.strikes)] / K.cap, hot = L && L.v >= need * K.cap; ph._sp = (ph._sp || 0) + (s0 - (ph._sp || 0)) * 0.2;
      blitSprite(sp('potube', 60, 390, 30, 356, c => { form(c, path([[-14, 2], [-14, -322], [-14, -336, 0, -336], [14, -336, 14, -322], [14, 2]]), '#3a4650', { w: 2, cross: false }); Quill.fill(c, path([[-9, 0], [-9, -318], [-9, -328, 0, -328], [9, -328, 9, -318], [9, 0]]), 'rgba(18,24,34,0.85)'); for (const y of [-336, 0]) { panel(c, -19, y - 4, 38, 13, BRASS, { w: 1.5 }); for (const s of [-13, 13]) ball(c, s, y + 2.4, 1.6, '#8d8b90', { w: 0.5 }); } ball(c, 0, -345, 5.4, BRASS, { w: 1.2 }); const T0 = []; for (let i = 1; i < 16; i++) T0.push([-13, -i * 20, i % 4 ? -9 : -5, -i * 20]); lines(c, T0, 1.2, 'rgba(240,226,186,0.75)', { a: 0, b: 0 }); }, 1.7), x, y0);
      bare(() => { if (ph._sp > 0.01) { const q = hh * ph._sp; ctx.fillStyle = lin(ctx, 0, y0, 0, y0 - hh, '#5fae94', '#e6c06a', '#cf6a3c'); rr(x - 8, y0 - q, 16, q, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,240,0.35)'; rr(x - 5.6, y0 - q + 4, 3.4, Math.max(0, q - 8), 1.7); ctx.fill(); } const Y = y0 - hh * need, p = hot ? 1 : 0.6 + 0.4 * Math.sin(t * 5); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 19, Y); ctx.lineTo(x + 19, Y); ctx.stroke(); ctx.strokeStyle = 'rgba(240,200,104,' + p + ')'; ctx.lineWidth = 3.6; ctx.stroke(); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 2; star(ctx, x + 32, Y, hot ? 13 + Math.sin(t * 14) * 2 : 10); ctx.fill(); ctx.stroke(); if (hot) Lumen.lamp(x, Y, 160, '#ffe08a', 0.9); });
    }
    for (const q of ph.pigeons || []) pigeon(q, t);
  }

  /* ---------- the heroes ---------- */
  const stick = () => sp('postick', 110, 34, 55, 17, c => N.chalk(c), 2);
  function drawer(st, t) {
    const ph = st.ph, d = G.players[ph.dr], x = d.x + d.w / 2 + st.cam.x, y = d.y + d.h + st.cam.y, f = d.face || 1, dz = ph.dizzy > 0, bob = Math.sin(t * 3.4) * 2.6, a = dz ? t * 14 : ph.lean * 0.9 + clamp(ph.dv.y / 1400, -0.25, 0.25) * f;
    const q = ph._ct || (ph._ct = []); if (!q.length || Math.hypot(q[q.length - 1][0] - x, q[q.length - 1][1] - y) > 12) q.push([x - f * 40, y - 2]); if (q.length > 22 || (q.length && Math.hypot(ph.dv.x, ph.dv.y) < 30 && q.length > 1)) q.shift(); bare(() => { for (let i = 0; i < q.length; i++) { const u = i / q.length; for (let j = 0; j < 3; j++) { ctx.fillStyle = 'rgba(248,244,232,' + (0.5 - j * 0.12) * u + ')'; circle(q[i][0] + Math.sin(i * 5 + j * 2) * 5, q[i][1] + Math.sin(i * 3 + j * 4) * 5, 0.8 + u * (2.6 - j * 0.6)); ctx.fill(); } } });
    ctx.save(); ctx.translate(x, y - 3 + bob); ctx.rotate(a); ctx.save(); ctx.scale(f, 1); blitSprite(stick(), 0, 0); ctx.restore(); const w = ph.wave > 0 ? ph.wave / 0.3 : 0; wizDrawHero(ph.dr, 0, -5, { face: f, air: true, vx: 0, mood: dz ? 'scared' : w || ph.mode === 'done' ? 'happy' : ph.loop && ph.loop.hot ? 'fierce' : '', hands: dz || ph.mode === 'done' ? null : [[f * -9, -4], [f * (13 + w * 7), -14 - w * 12]], pose: dz || ph.mode === 'done' ? 'cheer' : undefined, tilt: clamp(ph.dv.x / 900, -0.4, 0.4) }); if (w) bare(() => { ctx.fillStyle = 'rgba(252,248,234,' + w + ')'; star(ctx, f * 34, -34, 9 * w + 3, 0.35, 4, t * 6); ctx.fill(); }); ctx.restore(); Lumen.lamp(x, y - 14, 130, '#fff6e4', 0.6);
    if (dz) bare(() => { for (let i = 0; i < 3; i++) { const b = t * 7 + i * 2.1; ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 1; star(ctx, x + Math.cos(b) * 20, y - 48 + Math.sin(b) * 6, 5); ctx.fill(); ctx.stroke(); } });
  }
  function diver(st, t) {
    const ph = st.ph, j = G.players[ph.jp]; if (ph.trans) return; const x = j.x + j.w / 2 + st.cam.x, y = j.y + j.h + st.cam.y, v = Math.hypot(j.vx, j.vy), D = ph.dive && ph.dive.go, fast = (v > 620 && !j.grounded) || !!ph.loop || !!ph.fire, up = !!ph.fling && !j.grounded, s = ph.loop ? ph.loop.v : v;
    const q = ph._jt || (ph._jt = []); if (q.length && Math.hypot(q[q.length - 1][0] - x, q[q.length - 1][1] - y) > 260) q.length = 0; if (fast || up) q.push([x, y - 14]); else if (q.length) q.shift(); if (q.length > 13) q.shift();
    bare(() => { if (q.length > 2) { ctx.lineCap = 'round'; for (let i = 1; i < q.length; i++) { const u = i / q.length; ctx.strokeStyle = 'rgba(' + (ph.jp ? '176,204,226' : '236,206,172') + ',' + u * 0.5 + ')'; ctx.lineWidth = 3 + u * 16; ctx.beginPath(); ctx.moveTo(...q[i - 1]); ctx.lineTo(...q[i]); ctx.stroke(); } }
      if (!fast && !up && !ph.dive && !ph.stuck && j.grounded) { ctx.fillStyle = 'rgba(8,10,20,0.28)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 15, 3.6, 0, 0, TAU); ctx.fill(); }
      if (fast) { const a = Math.atan2(j.vy, j.vx), col = ph.loop && ph.loop.hot ? '#f0cc7a' : '#f4f0e2', k = clamp(s / 1300, 0.4, 1.3); ctx.save(); ctx.translate(x, y - 13); ctx.rotate(a); ctx.lineCap = 'round'; ctx.strokeStyle = A(col, 0.75); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-4, 0, 25, -1, 1); ctx.stroke(); for (const s1 of [-13, 0, 13]) { ctx.beginPath(); ctx.moveTo(-26 - Math.abs(s1) * 0.4, s1); ctx.lineTo(-34 - k * 40 - Math.sin(t * 40 + s1) * 8, s1 * 1.1); ctx.stroke(); } ctx.restore(); } });
    const o = { face: j.face || 1, vx: j.vx, vy: j.vy, air: !j.grounded, sx: j.sx, sy: j.sy, stun: j.stun > 0.3 }; if (ph.mode === 'done' && !ph.stuck) Object.assign(o, { pose: 'cheer', mood: 'happy', stun: false }); else if (ph.stuck) Object.assign(o, { rot: 1.57 + Math.sin(t * 60) * 0.1, pose: 'cheer', mood: 'wow', sx: 1.3, sy: 0.72 }); else if (D || ph.loop) Object.assign(o, { rot: Math.PI + (ph.loop ? Math.sin(t * 5) * 0.12 - j.vx * 0.0012 : clamp(-j.vx * 0.001, -0.6, 0.6)), hands: [[-6, -34], [6, -34]], mood: ph.loop && ph.loop.v > 1200 ? 'wow' : 'fierce' }); else if (ph.fire || (up && Math.abs(j.vx) > 380)) Object.assign(o, { rot: (j.vx > 0 ? 1 : -1) * (1.45 + clamp(j.vy / 1600, -0.3, 0.5)), hands: [[-6, -34], [6, -34]], mood: 'wow' }); else if (ph.dive) Object.assign(o, { rot: ph.dive.t * 30 * (j.face || 1), mood: 'happy' }); else if (up) Object.assign(o, { pose: 'cheer', mood: j.vy < 0 ? 'happy' : 'wow', rot: j.vy < -300 ? j.vx * 0.001 : 0 }); if (o.rot && Math.abs(o.rot) > 2) { ctx.save(); ctx.translate(0, -26); wizDrawHero(ph.jp, x, y, o); ctx.restore(); } else if (o.rot && Math.abs(o.rot) > 1) wizDrawHero(ph.jp, x - Math.sign(o.rot) * 13, y - 13, o); else wizDrawHero(ph.jp, x, y, o); Lumen.lamp(x, y - 14, 130, '#fff6e4', 0.6);
  }
  // what the DRAWER scribbles in the air: an eye, a star, a cat, a house, a moon, a fish
  const DOODLE = [() => { ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(0, -16, 17, 0); ctx.quadraticCurveTo(0, 15, -17, 0); ctx.moveTo(6, 0); ctx.arc(0, 0, 6, 0, TAU); ctx.moveTo(-11, -9); ctx.lineTo(-14, -14); ctx.moveTo(0, -12); ctx.lineTo(0, -18); ctx.moveTo(11, -9); ctx.lineTo(14, -14); }, () => star(ctx, 0, 0, 17), () => { ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(-12, -6); ctx.lineTo(-8, -15); ctx.lineTo(-3, -8); ctx.lineTo(3, -8); ctx.lineTo(8, -15); ctx.lineTo(12, -6); ctx.lineTo(12, 12); ctx.closePath(); ctx.moveTo(-6, 0); ctx.lineTo(-5, 0); ctx.moveTo(5, 0); ctx.lineTo(6, 0); ctx.moveTo(-3, 5); ctx.lineTo(0, 7); ctx.lineTo(3, 5); }, () => { ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(-14, -2); ctx.lineTo(0, -15); ctx.lineTo(14, -2); ctx.lineTo(14, 14); ctx.closePath(); ctx.moveTo(-4, 14); ctx.lineTo(-4, 4); ctx.lineTo(4, 4); ctx.lineTo(4, 14); }, () => { ctx.beginPath(); ctx.moveTo(6, -16); ctx.bezierCurveTo(-18, -14, -18, 14, 6, 16); ctx.bezierCurveTo(-6, 8, -6, -8, 6, -16); ctx.moveTo(12, -4); ctx.lineTo(12, 6); ctx.moveTo(7, 1); ctx.lineTo(17, 1); }, () => { ctx.beginPath(); ctx.ellipse(-2, 0, 13, 8, 0, 0, TAU); ctx.moveTo(11, 0); ctx.lineTo(19, -7); ctx.lineTo(19, 7); ctx.lineTo(11, 0); ctx.moveTo(-9, -2); ctx.lineTo(-8, -2); }];
  const doodles = ph => bare(() => { ctx.lineCap = ctx.lineJoin = 'round'; for (const q of ph.doodles) { const u = Math.min(1, q.t / 0.2); ctx.save(); ctx.globalAlpha = clamp((5 - q.t) / 1.4, 0, 1); ctx.translate(q.x, q.y); ctx.scale(u, u); ctx.rotate(Math.sin(q.t * 2) * 0.08); DOODLE[q.k % 6](); ctx.strokeStyle = 'rgba(20,24,40,0.45)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#f8f4e8'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); } });

  /* ---------- the hooks ---------- */
  function back(st) { const ph = st.ph, t = G.clock, R = rooms(st); if (!ph.view) return; if (ph.mode === 'done') school(ph, t); for (const k of R) drawRoom(st, k, t, !!ph.go); exits(st, t); Lumen.mark(); }
  function things(st) {
    const ph = st.ph, t = G.clock; if (!ph.view) return; ctx.lineJoin = 'round'; floors(st, t); if (ph.place === 4 || ph.go) belfry(st, t); if (ph.place === 2 || (ph.go && ph.place === 1)) gargoyle(ph, t); if (ph.place === 3) clockHand(ph, t);
    frames(st, t); if (ph.place === 1) pendulum(ph, t); if (!ph.go) chimes(st, t); doodles(ph); drawer(st, t); diver(st, t);
  }
  function top(st) { const ph = st.ph; if (ph.mode === 'done') party(ph, G.clock); }
  // midnight: fireworks in the sky behind the arches ...
  const BANG = ['#ecc468', '#7ec4a4', '#dc8a92', '#8fb8d4', '#e09a5c'];
  const fireworks = (T0, t) => bare(() => {
    ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) {
      const T1 = T0 * 0.72 - i * 0.16; if (T1 < 0) continue; const n = Math.floor(T1 / 1.15), u = (T1 % 1.15) / 1.15, x = W * (0.08 + ((n * 41 + i * 29) % 85) / 100), y = H * (0.13 + ((n * 17 + i * 23) % 42) / 100), col = BANG[(n * 2 + i) % 5], R = 92 + (i * 31 + n * 17) % 62;
      if (u < 0.2) { const q = u / 0.2; ctx.strokeStyle = A(col, 0.8); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, H - (H - y) * q + 46); ctx.lineTo(x, H - (H - y) * q); ctx.stroke(); continue; }
      const q = (u - 0.2) / 0.8, r = R * (1 - (1 - q) ** 3), fall = q * q * 46, a = 1 - q ** 2; if (q < 0.3) { glow(x, y, R * 1.3, col, 0.34 * (1 - q / 0.3)); Lumen.lamp(x, y, 280, col, 0.7 * (1 - q / 0.3)); }
      for (let k = 0; k < 34; k++) { const b = k * TAU / 34 + i, d = r * [1, 0.62, 0.84][k % 3], X = x + Math.cos(b) * d, Y = y + Math.sin(b) * d + fall; ctx.strokeStyle = A(col, a * 0.8); ctx.lineWidth = 2.2 * a + 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(b) * d * 0.6, y + Math.sin(b) * d * 0.6 + fall * 0.5); ctx.quadraticCurveTo(x + Math.cos(b) * d * 0.9, y + Math.sin(b) * d * 0.9 + fall * 0.7, X, Y); ctx.stroke(); ctx.fillStyle = A(k % 2 ? '#fbf6e4' : col, a); star(ctx, X, Y, 4.4 * a + 1 + Math.sin(t * 30 + k) * 0.8, 0.35, 4, b); ctx.fill(); }
    } });
  // ... the whole school flies up on brooms to look, behind the balustrade ...
  const KID = [[84, 0, '#3f6f66', '#5a3a24', 'long'], [126, 2, '#8f4038', '#2a1c18', 'curl'], [166, 1, '#44648a', '#b8873c', 'short'], [316, 5, '#b8873c', '#3a2620', 'bun'], [362, 3, '#6f7f42', '#a8562c', 'wild'], [412, 4, '#4f7f86', '#1c1614', 'curl'], [560, 1, '#a0603c', '#5a3a24', 'long'], [628, 0, '#3f6f66', '#cda35a', 'bun']];
  const kidArt = i => sp('pokid' + i, 124, 120, 74, 78, c => { const [, skin, col, hair, cut] = KID[i], cl = T(col); rod(c, [-46, 22, -10, 20, 24, 16], 6, '#8a5f3c', i + 2, 4.6); form(c, path([[-44, 14], [-60, 12, -66, 16], [-64, 24], [-66, 32, -44, 30], [-40, 22, -44, 14]]), '#b88f4e', { w: 1.1, mark: () => { const L = []; for (let j = 0; j < 7; j++) L.push([-43, 16 + j * 2, -64, 12 + j * 3.2]); lines(c, L, 0.8, rgbaOf(INK, 0.7)); } });
    form(c, path([[-15, 30], [-17, 10, -6, 3], [0, 6, 6, 3], [17, 10, 15, 30], [0, 34, -15, 30]]), cl, { w: 1.5, ang: 1.5, mark: () => lines(c, [[-6, 6, -8, 30], [5, 8, 7, 30], [0, 8, 0, 31]], 1, rgbaOf(INK, 0.5)) }); form(c, path([[-6, 4], [0, 10], [6, 4], [2, 18], [-2, 18]]), '#e4d6b2', { w: 0.9, cross: false }); c.save(); c.translate(0, -10); c.scale(1.34, 1.34); Z.head(c, { skin, hair, cut, hat: dk(cl, 0.1), hatk: 'cone', seed: i + 3 }); c.restore(); }, 1.9);
  function school(ph, t) { const P = PL[4]; KID.forEach((q, i) => { const u = clamp((ph.doneT - 0.35 - (i * 5 % 8) * 0.09) / 0.45, 0, 1); if (!u) return; const e = 1 - (1 - u) ** 3, x = P.x + q[0], y = P.y - 132 + (1 - e) * 130 - Math.abs(Math.sin(t * 7 + i * 1.7)) * 9; bare(() => { ctx.lineCap = 'round'; for (const s of [-1, 1]) { const a = Math.sin(t * 12 + i + s) * 5, X = x + s * 24 + a * 0.6, Y = y - 14; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x + s * 11, y + 12); ctx.quadraticCurveTo(x + s * 24, y + 8, X, Y); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = T(q[2]); ctx.stroke(); ctx.fillStyle = Z.SKIN[q[1]]; ctx.strokeStyle = INK; ctx.lineWidth = 1.3; circle(X, Y - 3, 4.2); ctx.fill(); ctx.stroke(); } }); put(kidArt(i), x, y, 1, Math.sin(t * 5 + i) * 0.06); }); }
  // ... and golden sparks and chalk stars from the bell
  const party = (ph, t) => bare(() => { const x = PL[4].x + WIZPO_BELL.u, y = PL[4].y - WIZPO_BELL.v, e = Math.min(1, ph.doneT * 1.6); for (let i = 0; i < 34; i++) { const u = (ph.doneT * 0.5 + i / 34) % 1; if (ph.doneT * 0.5 < u) continue; const a = i * 2.399, d = 90 + u * 330; ctx.fillStyle = A(i % 3 ? '#f0cc7a' : '#f8f4e8', (1 - u) * e); star(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 + u * u * 60, 8 * (1 - u) + 2, 0.4, 5, t * 2 + i); ctx.fill(); } });

  // a small clock in the corner: an hour lights up for every chime, three stars for the strikes
  const faceArt = () => sp('poface', 76, 76, 38, 38, c => { form(c, oval(0, 0, 33), BRASS, { w: 1.8, cross: false }); Quill.fill(c, oval(0, 0, 28), rg(c, 6, -8, 2, 32, '#f4e8c6', '#dcc694')); inkOn(c, oval(0, 0, 28), 1.2); Quill.ink(c, oval(0, 0, 15), 0.8, 'rgba(110,80,40,0.6)', { even: true }); }, 2);
  const hud = st => { if (st.cut) return; const ph = st.ph, z = wizBig() ? 1.35 : 1; ctx.save(); ctx.translate(52 * z, 116 * z); ctx.scale(z, z); WZA.pill(-38, -36, ph.place === 4 ? 196 : 76, 76, 20); blitSprite(faceArt(), 0, 2);
    bare(() => { for (let i = 0; i < 12; i++) { const a = (i + 1) * TAU / 12 - TAU / 4, on = i < ph.woke, nw = i === ph.woke - 1 && ph.tT < 0.5; ctx.fillStyle = on ? '#b8622c' : 'rgba(60,46,36,0.3)'; circle(Math.cos(a) * 21.5, 2 + Math.sin(a) * 21.5, on ? 4.2 + (nw ? 3 : 0) : 2.4); ctx.fill(); if (on) { ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); } }
      const m = ph.woke / 12 * TAU - TAU / 4; ph._ha = ph._ha == null ? m : ph._ha + (m - ph._ha) * 0.12; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(Math.cos(ph._ha) * 14, 2 + Math.sin(ph._ha) * 14); ctx.stroke(); ctx.fillStyle = INK; circle(0, 2, 3); ctx.fill();
      if (ph.place === 4) for (let i = 0; i < 3; i++) { const on = i < ph.strikes; ctx.fillStyle = on ? GOLD : 'rgba(255,244,214,0.18)'; star(ctx, 58 + i * 36, 3, on ? 14 : 12); ctx.fill(); if (on) { ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); } } }); ctx.restore(); };

  /* ---------- sparks and splinters (called from the rules, in the class's own space) ---------- */
  function drawn(f, k) { FX.ring(f.x + f.nx * 14, f.y + f.ny * 14, 56, DOOR[k].lite, 4, 0.3); FX.sparks(f.x, f.y, 14, DOOR[k].col, Math.atan2(f.ny, f.nx), 0.9, 300); FX.shards(f.x + f.nx * 20, f.y + f.ny * 20, 7, ['#f8f4e8', '#d8d2c2'], 160); }
  function gulp(f, k) { FX.ring(f.x, f.y, 40, DOOR[k].col, 5, 0.24); FX.sparks(f.x, f.y, 8, DOOR[k].lite, Math.atan2(f.ny, f.nx), 0.8, 200); }
  function spit(f, k, s) { const a = Math.atan2(f.ny, f.nx), q = clamp(s / 1100, 0.5, 1.4); FX.sparks(f.x, f.y, Math.round(20 * q), DOOR[k].lite, a, 0.5, 520 * q); FX.ring(f.x + f.nx * 10, f.y + f.ny * 10, 60 * q, DOOR[k].col, 5, 0.3); FX.smoke(f.x + f.nx * 14, f.y + f.ny * 14, 5, A(DOOR[k].lite, 0.6), 9); }
  function wake(c) { FX.ring(c.x, c.y, 92, '#f0d492', 5, 0.42); FX.sparks(c.x, c.y, 26, '#ecc468'); }
  function smash(k, x, y) { const C = [['#94643e', '#c39a66', '#573c2c'], ['#4f7f72', '#8ab09c', '#8a8d84'], ['#d8906a', '#ecd48a', '#8abfa4', '#86a8c4', '#f4f0e2'], ['#6f8478', '#b98a3e', '#c8dccc']][k]; FX.shards(x, y, 46, C, 620); FX.smoke(x, y, 14, 'rgba(232,220,192,0.7)', 18); FX.ring(x, y, 170, '#f4e8c8', 7, 0.45); FX.sparks(x, y, 26, '#ecc468', null, 0, 480); Lumen.flash('#fff2cc', 0.3); }
  function dong(x, y, n) { for (let i = 0; i <= n; i++) FX.ring(x, y, 170 + i * 90, '#f0d492', 8 - i * 1.5, 0.5 + i * 0.16); FX.sparks(x - 90, y, 30 + n * 12, '#ecc468', Math.PI, 1.2, 560); FX.dust(x, y + 250, 0, 12); Lumen.flash('#ffe8b0', 0.26 + n * 0.1); }
  // (for the painters in the background: pictures that show only now and then, asked for by pictures.js)
  function all() { for (const k of [0, 1]) { facade(k); leafArt(k); chimeArt(k); wingArt(k); } for (let i = 0; i < 8; i++) kidArt(i); for (const h of [34, 62]) frameArt(h); roofArt(); flagArt(0); flagArt(1); faceArt(); }
  return { all, backdrop, back, things, top, hud, drawn, gulp, spit, wake, smash, dong, DOOR, leafArt, openDoor };
})();
