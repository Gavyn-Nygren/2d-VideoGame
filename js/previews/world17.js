/* Pip & Bo - Level previews for World 17 Jungle Jamboree (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw17. The whole file is skipped when the preview engine isn't loaded yet.
   17-2, 17-3 and 17-4 show the levels themselves: a state made by hand, moved by the clock, drawn by the level's own painters. */
'use strict';

if (typeof definePreview === 'function') {
  // The level in the preview's window: x, y is the corner of what is seen, w its width, in the level's own pixels. While fn draws, the
  // game's camera, heroes and level are the preview's, and its lamps stay off.
  const pw17Two = [null, null], pw17Off = () => {};
  function pw17Stage(v, x, y, w, fn) {
    const cam = Object.assign({}, Cam), g = { level: G.level, players: G.players, match: G.match }, lamp = Lumen.lamp, light = JK.light, i = LEVELS.indexOf(v.level), of = OUTFITS[outfitNameFor(v.level)] || null;
    v.ctx.save(); v.ctx.scale(v.W / w, v.W / w); v.ctx.translate(-x, -y);
    try {
      G.level = { cols: 400, rows: 400, def: LEVELS[i], grid: [] }; G.match = { phase: 'over' }; Lumen.lamp = pw17Off; JK.light = pw17Off;
      G.players = [0, 1].map(k => (pw17Two[k] = pw17Two[k] || Object.assign(makePlayer(k), { anim: heroState() }))); for (const p of G.players) { p.outfit = of; p.blink = (v.t + p.id * 1.3) % 3.1 < 0.11 ? 1 : 0; }
      Object.assign(Cam, { on: true, x, y, z: W / w, roll: 0, shot: null }); return v.game(fn);
    } finally { Object.assign(Cam, cam); Object.assign(G, g); Lumen.lamp = lamp; JK.light = light; v.ctx.restore(); }
  }
  // On the menus the level's pictures are painted a few at a time (Quill.later): until all of this moment's are there, its scenery stands in
  function pw17Whole(v, scene, fn) { const was = PV.busy; PV.busy = false; const out = fn(); if (PV.busy) { v.scene(scene, 40); return null; } PV.busy = was; return out; }
  // a short bright blink between two scenes, at the times in cuts and where the loop starts again
  function pw17Blink(v, t, cuts, loop, col = '240,244,226') { const f = Math.max(...cuts.map(q => 1 - Math.abs(t - q) / 0.14), 1 - t / 0.14, 1 - (loop - t) / 0.14); if (f > 0) { v.ctx.fillStyle = `rgba(${col},${Math.min(1, f).toFixed(3)})`; v.ctx.fillRect(0, 0, v.W, v.H); } }

  // ----- BEGIN 17-1 Temple Doors preview -----
  // Bo holds the stone and Pip runs in through the jaws; then the serpent comes over the roof, and both of them run for it.
  const pw17tGate = (v, t) => {
    const ctx = v.ctx, gy = 150, k = 0.3, X = 214, on = t > 0.85, open = v.ease.out(v.seg(t, 0.85, 1.25)), P = (key, box, paint, x, y, o) => v.pic(key, box, paint, x, y, k, o);
    v.scene('w17jungle', 60 + t * 2, { y: 4 });
    P('giant', [-250, -470, 250, 14], c => JK.giant(c, 0, 0, 330, 44, { leaf: '#5f7d40' }, 1), 22, gy + 2); P('jaguar', [-290, -540, 290, 10], c => TDart.jaguar(c), X, gy);
    // the eyes open with the door
    const o = 0.3 + 0.7 * open; for (const s of [-1, 1]) { ctx.save(); ctx.translate(X + s * 65 * k, gy - 239 * k); ctx.rotate(s * 0.06); ctx.scale(k, k * o); v.game(() => { const E = Quill.path(g => g.ellipse(0, 0, 25, 13, 0, 0, 6.3)); Quill.fill(ctx, E, '#efbf5c'); Quill.ink(ctx, E, 2.4, '#241d19', { wob: 0 }); }); ctx.fillStyle = '#1a1714'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 11, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.beginPath(); ctx.rect(X - 9, gy - 124 * k, 18, 124 * k + 1); ctx.clip(); P('slab', [-22, -130, 22, 6], c => TDart.slab(c), X, gy - open * 118 * k); ctx.restore();
    v.ground(gy); P('fern', [-60, -60, 60, 10], c => QB.fern(Quill.raw(c), 0, 0, 44, { leaf: '#6a8848' }, 2), 66, gy + 1); P('fern2', [-60, -60, 60, 10], c => QB.fern(Quill.raw(c), 0, 0, 38, { leaf: '#7b9446' }, 5), 306, gy + 1);
    v.button(96, gy, '#d9ae55', on ? 1 : 0); const go = v.seg(t, 1.35, 2.75);
    v.hero(1, v.lerp(34, 96, v.ease.inOut(v.seg(t, 0, 0.85))), gy - (on ? 1 : 0), { s: 1.05, face: 1, mood: on ? 'grit' : 'happy', gaze: [1, -0.2] }); v.hero(0, v.lerp(140, 282, go), gy, { s: 1.05, face: go >= 1 ? -1 : 1, mood: go >= 1 ? 'joy' : 'happy' });
    if (t > 1.05 && t < 2.2) v.bubble('Go!', 98, gy - 36, { size: 12 });
  };
  const pw17tRun = (v, u) => {
    const ctx = v.ctx, gy = 146, k = 0.42, off = u * 96, hx = v.lerp(-30, 98, v.ease.out(v.seg(u, 0, 1.1))) + Math.sin(u * 4) * 5, hy = 92 + Math.sin(u * 5) * 6, J = 0.35 + 0.35 * Math.sin(u * 7), a = 0.06 + Math.sin(u * 5) * 0.05;
    v.scene('w17roof', 90 + off * 0.4, { y: 2 }); for (let i = 0; i < 6; i++) { const x = ((i * 118 - off * 1) % 708 + 708) % 708 - 120, h = [150, 96, 210][i % 3]; if (x < 360) v.pic('col' + i % 3, [-46, -h - 14, 46, 12], c => JK.column(c, 0, -h, 0, 40, '#a8977a', 3 + i % 3 * 2, { vine: 0.5, glow: '#5f9480', band: 1 }), x, gy + 1, k); }
    v.block(0, gy, v.W, 60, true); for (let i = 0; i < 5; i++) { const x = ((i * 96 - off) % 480 + 480) % 480 - 60; v.pic('fern' + i % 2, [-60, -60, 60, 10], c => QB.fern(Quill.raw(c), 0, 0, 34 + i % 2 * 10, { leaf: '#8a9a45' }, 3 + i % 2), x, gy + 1, k); }
    // the serpent, drum after drum, with its jaw open
    for (let i = 9; i > 0; i--) { const q = Math.min(1, i / 5), X = hx - 6 - i * 14.5, Y = hy + 4 + (gy - 13 - hy - 4) * q * q * (3 - 2 * q) - Math.max(0, Math.sin(u * 5 - i * 0.8)) * 9 * q; v.pic('drum' + i % 3, [-45, -62, 45, 42], c => TDart.drum(c, 0, i % 3), X, Y, k, { rot: Math.cos(u * 5 - i * 0.8) * 0.12 + (q < 1 ? -0.5 * (1 - q) : 0) }); }
    v.pic('jaw', [-18, -32, 98, 38], c => TDart.jaw(c, 0), hx + 4, hy + 6, k, { rot: a + 0.1 + J * 0.5 }); const e = a - J * 0.16; v.pic('head', [-118, -112, 132, 48], c => TDart.head(c, 0), hx, hy, k, { rot: e });
    const ex = hx + (Math.cos(e) * 36 + Math.sin(e) * 22) * k, ey = hy + (Math.sin(e) * 36 - Math.cos(e) * 22) * k; v.pic('eye', [-17, -12, 17, 12], c => { const E = Quill.path(q => { q.moveTo(-14, 0); q.quadraticCurveTo(-2, -11, 13, 0); q.quadraticCurveTo(-1, 9, -14, 0); q.closePath(); }); Quill.fill(c, E, '#d6f0a4'); c = Quill.raw(c); c.fillStyle = '#1c2a1c'; c.beginPath(); c.ellipse(1.6, -1, 2.6, 5.6, 0, 0, 6.3); c.fill(); Quill.ink(c, E, 1, '#1f1b1a', {}); }, ex, ey, k * 1.1, { rot: e }); v.glow(ex, ey, 16, '#c8f0a8', 0.4);
    const run = { s: 1.05, face: 1, mood: 'scared', vx: 300, air: false }; v.hero(1, 208 + Math.sin(u * 2) * 6, gy, run); v.hero(0, 258 + Math.sin(u * 2 + 1) * 6, gy, run); for (let i = 0; i < 3; i++) v.puff(200 - i * 5, gy - 2, v.phase(u, 0.5, i * 0.17)); if (u > 0.5 && u < 2.6) v.bubble('RUN!', 256, gy - 38, { size: 13 });
  };
  definePreview('Temple Doors', {
    blurb: 'Hold the stones for each other, freeze when the idols look, and outrun a giant stone serpent.',
    loop: 7.4, still: 5.3,
    draw(v, t) { if (t < 3.3) pw17tGate(v, t); else pw17tRun(v, t - 3.3); pw17Blink(v, t, [3.3], 7.4); },
  });
  // ----- END 17-1 Temple Doors preview -----
  //
  // ----- BEGIN 17-2 River Rapids Canoe preview -----
  // The real river, sailed by hand: paddling down the red canyon, bopping King Croc on the nose, and over the big waterfall.
  let pw17r = null;
  function pw17rRiver(v, t) {
    const st = pw17r || (pw17r = Object.assign(canoeFresh(), { demo: true, fruit: 90 })), C0 = st.C, c = st.c, A = v.t, part = t < 2.6 ? 0 : t < 5.6 ? 1 : 2, u = t - [0, 2.6, 5.6][part], king = C0.k0 + 40;
    c.z = [C0.Z[2].z + 60 + u * 13, king + u * 10, C0.lip - 13 + Math.min(u, 0.9) * 13.5 + Math.max(0, u - 0.9) * 20][part]; c.v = 13; c.x = part ? 0 : canoeA(C0.cur, c.z) * 30 + Math.sin(A * 1.5) * 0.7; c.vx = part ? 0 : Math.cos(A * 1.5); c.y = canoeSurf(st, c.z, A) - 0.1; c.pitch = part === 2 && u > 0.9 ? -0.6 : 0; c.sq = 0; c.air = 0;
    st.t = A; st.zn = canoeZone(C0, c.z); st.fi = C0.F.findIndex(f => f.z > c.z + 1); st.oi = C0.O.findIndex(o => o.z > c.z - 8); st.lipT = part === 2 && u < 0.95 ? 0.3 + u * 0.9 : 0; st.cam = null;
    for (const q of st.q) { q.ph = A * 1.5 + q.k * 0.4; q.w = 1; q.sw = 0; }
    st.king = null; st.loot.length = 0;
    if (part === 1) { const hit = u > 1.55, k = st.king = { s: u < 1.2 ? 'aim' : hit ? 'reel' : 'lunge', t: u, x: v.lerp(0, 1.6, v.ease.out(v.seg(u, 0, 0.8))) * (hit ? 1 - v.seg(u, 1.6, 2.2) * 0.7 : 1), d: u < 1.2 ? 13 - v.seg(u, 0, 1) * 1.5 : hit ? v.lerp(6.4, 15, v.ease.out(v.seg(u, 1.6, 2.3))) : v.lerp(11.5, 6.4, v.ease.inOut(v.seg(u, 1.2, 1.55))), side: 1, open: hit ? 0.2 : v.ease.out(v.seg(u, 0.1, 0.9)) * 1.1, bump: hit ? 1 - v.seg(u, 1.8, 3) : 0, hurt: hit ? 1 : 0, hits: 0, n: 0 }; void k; if (u > 1.42 && u < 1.85) st.q[1].sw = (u - 1.42); }
    canoeWorld(st); canoeCrew(st);
    return [part, u];
  }
  definePreview('River Rapids Canoe', {
    blurb: 'Paddle one canoe down a wild jungle river, bop King Croc on the nose, and hold tight over the waterfall.',
    loop: 7.6, still: 4.05,
    draw(v, t) {
      const ctx = v.ctx; ctx.save(); ctx.scale(v.W / 960, v.W / 960); const at = pw17Whole(v, 'w17jungle', () => { const q = v.game(() => pw17rRiver(v, t)); ctx.restore(); return q; }); if (!at) return; const [part, u] = at;
      if (part === 1 && u > 1.5 && u < 2.3) { const k = v.seg(u, 1.5, 1.7); v.star(214, 92, 9 * k, '#ffd447'); v.label('Bop!', 226, 74, 15 * k, '#fff2c0'); }
      const w = Math.max(1 - (7.6 - t) / 0.16, 1 - Math.abs(t - 2.6) / 0.14, 1 - Math.abs(t - 5.6) / 0.14, 0); if (w > 0) { ctx.fillStyle = `rgba(232,250,252,${Math.min(1, w)})`; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 17-2 River Rapids Canoe preview -----
  //
  // ----- BEGIN 17-3 Waterfall Climb preview -----
  // Pip swings across the falls on the rope that Bo holds; then Old Croak comes up the flooding chimney; then his spout
  // blows both of them out over the clouds.
  const pw17wCut = [3.7, 6.2];
  let pw17wSt = null;
  const pw17wFresh = () => { const st = {}, C0 = vfallCourse(); Object.assign(st, { C: C0, t: 0, z: 0, q: [0, 1].map(k => ({ k, x: 0, y: 0, vx: 0, vy: 0, s: 'grip', p: null, l: null, face: 1, at: 1, edge: 0, stun: 0, safe: 0, sq: 0, taut: 0, brace: false, rot: 0 })), camp: C0.ledges[0], surge: { s: 'idle', t: 2 }, toad: { s: 'gone', x: 520, y: 0, t: 0, open: 0 }, water: 0, bits: [], blast: 0, land: [0, 0], gong: { hit: [0, 0], sw: 0 }, won: 0, tree: null }); return st; };
  const pw17wAt = (q, x, h, s, o) => Object.assign(q, { x, y: vfallY(h), vx: 0, vy: 0, s, brace: false, rot: 0, face: 1, at: 1 }, o);
  // the three moments: each puts the two where they are at u, and says what the picture shows (its middle, its width)
  const pw17wShots = [(v, st, u) => {   // over the falls
    const [P, B] = st.q, k = v.seg, E = v.ease.inOut, bx = 462, bh = 2536; pw17wAt(B, bx, bh - 90 * (1 - E(k(u, 0, 0.6))), 'grip', { vy: u < 0.6 ? -1 : 0 }); st.toad.s = 'gone'; st.water = 0; st.blast = 0;
    const L = 238, a = u < 1.1 ? v.lerp(-0.16, -0.3, E(k(u, 0.75, 1.1))) : -0.3 + 1.52 * E(k(u, 1.1, 2.2)), wx = bx + Math.sin(a) * L, wh = bh - Math.cos(a) * L;
    if (u < 0.75) pw17wAt(P, 424, v.lerp(2338, 2352, E(k(u, 0, 0.7))), 'grip', { vy: u < 0.6 ? -1 : 0 }); else if (u < 2.25) { const m = E(k(u, 0.75, 1)); pw17wAt(P, v.lerp(424, wx, m), v.lerp(2352, wh, m), 'hang', { at: u - 0.75 }); B.brace = true; } else { const m = E(k(u, 2.25, 2.5)); pw17wAt(P, v.lerp(wx, 752, m), v.lerp(wh, 2470, m) + E(k(u, 2.7, 3.6)) * 60, m < 1 ? 'fly' : 'grip', { f: { how: 'none' }, vy: u > 2.7 ? -1 : 0 }); }
    for (const n of st.C.N) n.got = P.s !== 'grip' && Math.abs(n.x - 600) < 60 && n.x < P.x + 14 || u >= 2.25 && Math.abs(n.x - 600) < 60 && n.y > vfallY(2560) && n.y < vfallY(2300); return [v.lerp(566, 596, E(k(u, 0.6, 2.4))), 2450, 640];
  }, (v, st, u) => {   // up the chimney, the water and Old Croak right behind
    const [P, B] = st.q, T1 = st.toad, climb = u * 26; pw17wAt(P, 446, 5214 + climb, 'grip', { vy: -1 }); const lick = u > 0.95, held = u > 1.08 && u < 1.7; pw17wAt(B, 402, 5112 + Math.min(u, 0.75) * 26, 'grip', { vy: u < 0.7 || u > 1.8 ? -1 : 0, brace: u > 0.7 && u < 1.8 }); st.blast = 0; st.water = 4930 + u * 24;
    Object.assign(T1, { x: 528, h: st.water + 8, y: vfallY(st.water + 8 + Math.sin(u * 2) * 6), g: B, ax: B.x, ay: B.y, t: held ? u - 1.08 : lick ? u - 0.95 : u + 0.17, s: u > 1.75 ? 'ouch' : held ? 'held' : lick ? 'lick' : 'aim', open: u > 1.75 ? 0.3 : lick ? 1 : Math.min(1, u * 1.1) }); return [500, 5152 + u * 18, 620];
  }, (v, st, u) => {   // out of the spout, and down on two big leaves
    const k = v.seg, rise = v.ease.out(k(u, 0, 0.6)), fall = k(u, 0.75, 2); st.toad.s = 'gone'; st.water = 7120; st.blast = u < 0.8 ? 1 : 2.4 + (u - 0.8) * 2.4;
    for (const q of st.q) { const s = q.k ? 1 : -1; pw17wAt(q, 575 + s * (30 + fall * 170), v.lerp(7290, 7640, rise) - fall * 120 + Math.sin(u * 3 + q.k) * 4, u < 0.7 ? 'fly' : 'glide', { f: { how: 'none' }, rot: u < 0.7 ? s * u * 9 : 0, vx: u < 0.7 ? 0 : s * 160, face: s }); } return [575, 7560, 660];
  }];
  definePreview('Waterfall Climb', {
    blurb: 'Two climbers, one rope, and the biggest waterfall in the jungle. Swing each other across, and whatever you do, do not wake the toad.',
    loop: 8.2, still: 2,
    draw(v, t) {
      const st = pw17wSt || (pw17wSt = pw17wFresh()), i = t < pw17wCut[0] ? 0 : t < pw17wCut[1] ? 1 : 2, u = t - (i ? pw17wCut[i - 1] : 0), c = v.ctx, [cx, h, w] = pw17wShots[i](v, st, u), x = cx - w / 2, y = vfallY(h) - w * 9 / 32; st.t = t;
      if (!pw17Whole(v, i === 2 ? 'w17summit' : 'w17gorge', () => {
        if (i === 1) { c.fillStyle = '#1d3036'; c.fillRect(0, 0, v.W, v.H); } else v.scene(i ? 'w17summit' : 'w17gorge', 40, { y: i ? 6 : 0 });
        pw17Stage(v, x, y, w, () => Quill.bare(() => vfallDraw(st))); return true;
      })) return;
      const at = (q, dy) => [(q.x - x) * v.W / w, (q.y - y) * v.W / w + dy]; if (i === 0 && u > 0.95 && u < 2.3) v.bubble('Got you!', ...at(st.q[1], -22), { size: 11 }); if (i === 1 && u < 0.9) v.bubble('Climb!', ...at(st.q[0], -22), { size: 11 }); if (i === 2 && u < 1.1) v.label('WHOOOSH!', 160, 26, 20, '#fff6e2');
      pw17Blink(v, t, pw17wCut, 8.2);
    },
  });
  // ----- END 17-3 Waterfall Climb preview -----
  //
  // ----- BEGIN 17-4 Vine Swing preview -----
  // A race from vine to vine: Bo is a vine ahead, catches the big gold one and flies over the gorge to the drum.
  const pw17vX = 3000, pw17vLoop = 7.6;
  let pw17vSt = null;
  const pw17vFresh = () => {
    const A = VINE_TREES.a, G1 = VINE_TREES.gold, trees = [{ id: 'a', x: pw17vX, y: 330, v: 1 }, { id: 'gold', x: pw17vX + 640, y: 307, v: 2 }], V = [[pw17vX + A.l[0], 330 + A.l[1], 262], [pw17vX + A.r[0], 330 + A.r[1], 268], [pw17vX + 640 + G1.r[0], 235, 400, 1]].map(([x, y, len, gold], i) => ({ i, x, y, len, a: 0, w: 0, cut: 0, grow: 1, gold: !!gold, sd: i * 3 + 1 }));
    const gx = V[2].x + 690, N = []; for (let i = 0; i < 4; i++) N.push({ x: V[1].x + 190 + i * 44, y: 540 - Math.sin((i + 0.5) / 4 * 3.14) * 40, off: 0 }); return { look: VINE_LOOKS.day, tw: VINE_TWISTS.plain, order: [], n: 1, t: 0, sp: [], wind: 0, won: 0, drumT: 0, C: { trees, all: V, V, B: [], N, M: [], gold: V[2], goal: { x: gx, y: 800, drum: gx + 210 } }, q: [0, 1].map(k => ({ k, z: k, trail: [], idx: 0 })) };
  };
  // where a racer is at t: [vine, from, to] swings, and between two of them a flight
  const pw17vWay = [[[0, -9, 1.5], [1, 2.35, 3.75], [2, 4.65, 6.1]], [[0, -9, -1], [1, -0.4, 1.0], [2, 1.95, 3.5]]];
  function pw17vPut(v, st, q, t) {
    const W1 = pw17vWay[q.k], V = st.C.all, G1 = st.C.goal, am = 1.05, hold = (n, a) => { const r = V[n].len * 0.84; return [V[n].x + Math.sin(a) * r, V[n].y + Math.cos(a) * r]; }, i = W1.findIndex((s, j) => t < s[2] || j === 2), s = W1[i];
    Object.assign(q, { v: null, gold: false, nope: 0, shine: 0, sq: 0, spin: 0, gl: false, load: 0, drum: 0, a: 0, w: 0 });
    if (t >= s[1] && t < s[2]) { const d = i || q.k ? s[2] - s[1] : 1.5, k = clamp(1 - (s[2] - t) / d, 0, 1), a = -am * Math.cos(k * Math.PI), at = hold(s[0], a); return Object.assign(q, { mode: 'swing', v: V[s[0]], r: V[s[0]].len * 0.84, a, w: am * Math.sin(k * Math.PI) * Math.PI / d, amp: am, x: at[0], y: at[1] }); }
    const last = i === 2 && t >= s[2], A = last ? hold(2, am) : hold(i - 1, am), B0 = last ? [G1.x + 40, G1.y - 34] : hold(i, -am), t0 = last ? s[2] : W1[i - 1][2], T1 = last ? 1.25 : s[1] - t0, u = (t - t0) / T1, vx = (B0[0] - A[0]) / T1, vy = (B0[1] - A[1] - 0.5 * VINE.G * 0.9 * T1 * T1) / T1;
    if (u >= 1) { const x = Math.min(G1.drum - 40 - q.k * 0, B0[0] + (t - t0 - T1) * 330); return Object.assign(q, { mode: 'land', x, y: G1.y - 34, vx: 300, vy: 0, drum: x >= G1.drum - 41 ? 1 : 0, trail: [] }); }
    const at = z => [A[0] + vx * z, A[1] + vy * z + 0.45 * VINE.G * z * z], [x, y] = at(t - t0); q.trail = last ? Array.from({ length: 13 }, (_, j) => at(Math.max(0, t - t0 - (12 - j) * 0.016))).map(e => [e[0], e[1] + 16]) : []; return Object.assign(q, { mode: 'fly', x, y, vx, vy: vy + 0.9 * VINE.G * (t - t0), spin: last ? u * 6.283 : 0 });
  }
  definePreview('Vine Swing', {
    blurb: 'Race through the treetops from vine to vine. Let go on the way up, then fly over the gorge to the drum!',
    loop: pw17vLoop, still: 2.75,
    draw(v, t) {
      const st = pw17vSt || (pw17vSt = pw17vFresh()), [P, B] = st.q.map(q => pw17vPut(v, st, q, t)), hit = 5.35, G1 = st.C.goal, go = v.ease.inOut(v.seg(t, 0.6, 1.9)), pan = v.ease.inOut(v.seg(t, 3.35, 4.6)), w = v.lerp(v.lerp(740, 980, go), 720, pan), low = v.ease.inOut(v.seg(t, 3.9, 4.8)); st.t = t; st.won = t > hit ? 1 : 0; st.drumT = clamp(1 - (t - hit), 0, 1) % 1;
      const x = v.lerp(v.lerp(pw17vX - 320, pw17vX + 130, go), G1.x - 330, pan), y = v.lerp(v.lerp(252, 178, go), 560, low);
      for (const n of st.C.N) n.off = Math.max(P.x, B.x) > n.x && t > 1 ? 1 : 0; st.C.V = st.C.all; for (const n of st.C.all) { n.a = 0.05 * Math.sin(t * 2 + n.sd); n.w = 0; }
      if (!pw17Whole(v, 'w17canopy', () => { v.scene('w17canopy', (x - pw17vX) * 0.12, { y: -low * 14 }); pw17Stage(v, x, y, w, () => Quill.bare(() => vineDraw(st))); return true; })) return;
      if (t > hit) { v.confetti(200, 84, v.seg(t, hit, 7.3)); v.label('Bo wins!', 160, 26, 20, v.c.bo); } else if (t < 1.5) v.label('Let go on the way up!', 160, 166, 13, '#fff6e2'); pw17Blink(v, t, [], pw17vLoop);
    },
  });
  // ----- END 17-4 Vine Swing preview -----
}
