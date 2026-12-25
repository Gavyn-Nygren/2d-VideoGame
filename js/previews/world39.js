/* Pip & Bo - Level previews for World 39 Crystal Caverns (made new Dec 2026 with the levels' own painters). Helpers are
   prefixed pw39. Each level's preview sits between its own BEGIN/END lines. v.hero draws Pip and Bo in each level's outfit. */
'use strict';

// one shot: fn draws in the game's 960 x 540 with the lens at x, y, zoomed z times; pictures are kept small, lamps are left out
const pw39Pics = wipeable(new Map()); let pw39Res = 1;
const pw39Get = (key, box, paint) => {
  const k = key + '|' + pw39Res.toFixed(2); let q = pw39Pics.get(k); if (q) { pw39Pics.delete(k); pw39Pics.set(k, q); return q; }
  if (PV.paced && performance.now() > PV.until) { PV.busy = true; return { cv: Pictures.blank, n: 0 }; } // (on the menus a few paintings a frame)
  const r = pw39Res, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil((box[2] - box[0]) * r)); cv.height = Math.max(1, Math.ceil((box[3] - box[1]) * r));
  const c = cv.getContext('2d'); c.scale(r, r); c.translate(-box[0], -box[1]); c.lineJoin = 'round'; paint(c); q = { cv, n: 0 }; pw39Pics.set(k, q); if (pw39Pics.size > 160) pw39Pics.delete(pw39Pics.keys().next().value); return q;
};
const pw39Shot = (v, z, x, y, fn) => v.game(() => {
  const L = Lens, keep = {}, get = L._get, lamp = Lumen.lamp; for (const k of ['z', 'x', 'y', '_p', 'kx', 'ky', '_was', '_v', '_did']) keep[k] = L[k];
  Object.assign(L, { z, x, y, _p: 0, kx: 0, ky: 0, _v: null, _get: pw39Get, _did: G.clock }); Lumen.lamp = () => {};
  const m = ctx.getTransform(); pw39Res = clamp(Math.round(Math.hypot(m.a, m.b) * v.W / W * z * 5) / 4, 0.25, 3);
  ctx.save(); ctx.scale(v.W / W, v.W / W); Lens.apply(); try { fn(CAVE.art, CAVE); } finally { ctx.restore(); Object.assign(L, keep); L._get = get; Lumen.lamp = lamp; }
});
const pw39Pen = paint => c => { const u = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = u; } }; // (plain pen: the paintings bring their own ink)
// a hero inside a shot, feet at x, y in the level's own coordinates
const pw39Hero = (v, z, cx, cy, id, x, y, o = {}) => v.hero(id, v.W / 2 + (x - cx) * z / 3, v.H / 2 + (y - cy) * z / 3, Object.assign({ s: (o.k || 1.46) * z / 3 / PW39S, shadow: false }, o));
const PW39S = 0.9; // (v.hero draws at 0.9)
const pw39Motes = (v, n = 16) => { for (let i = 0; i < n; i++) v.glow((v.rand(i) * 340 + v.t * (4 + i % 5) - 10) % 330, (v.rand(i + 50) * 180 - v.t * (6 + i % 4) * 2 + 1800) % 180, 2.4 + i % 3, i % 3 ? '#8ff5e8' : '#ffe08a', 0.45 + 0.25 * Math.sin(v.t * 3 + i)); };
// the light the game would put there: a soft dark edge and a wash of colour
const pw39Mood = (v, col, a = 0.55) => { const c = v.ctx, g = c.createRadialGradient(v.W / 2, v.H * 0.48, 50, v.W / 2, v.H * 0.5, 205); g.addColorStop(0, 'rgba(4,10,18,0)'); g.addColorStop(1, `rgba(4,10,18,${a})`); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); if (col) v.glow(v.W / 2, v.H * 0.5, 170, col, 0.16); };

// On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still
// and shows its last whole picture (first of all a turning winch wheel in the dark mine), never a cave without its walls.
// (The same as pw37Whole of World 37.)
const pw39Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now();
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw39 && v.pw39.name === name ? v.pw39 : (v.pw39 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
    if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
    // (every waiting card has its turn in each frame, a longer one each time: where drawing alone takes these 5 ms, nothing would ever
    // be painted. But when one large picture has used up the frame, the other waiting cards leave theirs for the next)
    const waits = h.at >= 0 || !h.last && !h.done, u = mod(t - h.lag), full = waits && now > PV.until + 60;
    if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
    const was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; } // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas');
      if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else {
      const g = c.createRadialGradient(v.W / 2, v.H / 2, 10, v.W / 2, v.H / 2, 190); g.addColorStop(0, '#5a4837'); g.addColorStop(1, '#1f1a18'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      PV.paced = false; v.pic('pw39wheel', [-34, -34, 34, 34], pw39Wheel, v.W / 2, v.H / 2, 0.9, { rot: now / 900 }); PV.paced = true;
    }
    c.restore();
  } }));
};
// the wheel of the old winch: an iron rim, six wooden spokes, a brass hub
const pw39Wheel = q => {
  q.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; for (const [w, col] of [[8, '#2a1c14'], [5, '#a87b4d']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); q.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); q.stroke(); } }
  for (const [w, col] of [[9, '#201a18'], [5.5, '#6d6a66']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.arc(0, 0, 26, 0, 7); q.stroke(); }
  q.fillStyle = '#d9a441'; q.strokeStyle = '#2a1c14'; q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 7.5, 0, 7); q.fill(); q.stroke();
};

// ----- BEGIN 39-1 Mine Lift Plunge -----
// Down the old shaft on two ropes: it tips to slip past a shelf of rock, a bat gets shooed, and down it goes.
pw39Whole('Mine Lift Plunge', {
  blurb: 'Down a hundred-year-old mine shaft on two ropes. Each of you lowers one side: tip it, brake it, and hold on when it falls!',
  loop: 6, still: 1.75,
  draw(v, t) {
    v.t = t; const z = 1.25, Y = t * 330, tip = Math.sin(v.seg(t, 0.9, 2.7) * Math.PI) * 0.27 - Math.sin(v.seg(t, 3.2, 4.8) * Math.PI) * 0.24, SH = [[-1, 560], [1, 1290], [-1, 1980]], a = tip + Math.sin(t * 7) * 0.012;
    pw39Shot(v, z, 0, 0, (A, K) => {
      K.liftArt.wellAt(Y);
      for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const y = ((-Y) % 700 - 700) % 700 + n * 700 - 300; if (y > 230 || y < -930) continue; ctx.save(); ctx.translate(s * 330, y); ctx.scale(s, 1); Lens.pic('pw39wall', 0, 0, [-60, -10, 200, 712], pw39Pen(c => { const R = Brush.rng(4); for (let i = 0; i < 9; i++) A.stone(c, [[-10 + R(-14, 14), i * 78 - 4], [180, i * 78 - 8], [190, i * 78 + 84], [-6 + R(-16, 16), i * 78 + 82]], 30 + i, { round: 0.24, pal: A.ROCK.mine, moss: 0 }); for (const y of [180, 520]) { c.save(); c.translate(4, y); c.rotate(-1.35); A.bunch(c, 0, 0, 54, y > 300 ? A.GEM.gold : A.GEM.teal, y, { n: 5, stone: A.ROCK.mine.mid }); c.restore(); } })); ctx.restore(); }
      for (const [s, y0] of SH) { const y = y0 - Y; if (Math.abs(y) < 420) { ctx.save(); ctx.translate(s * 345, y); ctx.scale(-s, 1); Lens.pic('pw39shelf', 0, 0, [-40, -120, 240, 110], pw39Pen(c => { QB.beam(c, -24, 84, 170, 14, 14, '#74553b', 3); for (let i = 0; i < 2; i++) QB.beam(c, -30, 6 + i * 12, 208 - i * 14, 6 + i * 12, 14, i ? '#74553b' : '#8a6442', i + 5); QB.boards(c, -30, -8, 242, 13, '#a5794c', 8, { row: 13, nails: 1 }); QB.barrel(c, 50, -8, 58, {}); QB.crate(c, 112, -8, 48, {}); A.lantern(c, 190, 20, 30); })); ctx.restore(); A.gem(s * 170, y + 90, 12, t, A.GEM.teal); } }
      for (const s of [-1, 1]) { const x = Math.cos(a) * s * 156 + Math.sin(a) * 128, y = 60 + Math.sin(a) * s * 156 - Math.cos(a) * 128; K.liftArt.rope(x, y, s * 150, -400, Y * 0.6); }
      ctx.save(); ctx.translate(0, 60); ctx.rotate(a); K.liftArt.body(); for (const s of [-1, 1]) K.liftArt.winch({}, s, t * 9 * s, false); ctx.save(); ctx.translate(0, -84); ctx.rotate(-a * 1.5); Lens.pic('pw39lamp', 0, 0, [-60, -30, 60, 90], pw39Pen(c => A.lantern(c, 0, 0, 27))); ctx.restore(); ctx.restore();
      for (let i = 0; i < 3; i++) K.liftArt.bat(-420 + v.seg(t, 3.9, 5.6) * 1000 - i * 60, -120 + Math.sin(t * 5 + i) * 30 + i * 30, 34, t + i, { v: 26 });
    });
    v.glow(160, 72, 80, '#ffd08a', 0.16); for (const id of [0, 1]) { const s = id ? 1 : -1, x = Math.cos(a) * s * 94, y = 60 + Math.sin(a) * s * 94; pw39Hero(v, z, 0, 0, id, x, y, { face: s, rot: a, air: false, mood: Math.abs(a) > 0.15 ? 'grit' : t > 5 ? 'wow' : 'happy', hands: [[s * 11, -22 + Math.sin(t * 9) * 5], [s * 14, -20 + Math.sin(t * 9) * 5]] }); }
    pw39Mood(v, '#ffb060', 0.62); pw39Motes(v, 8);
  },
});
// ----- END 39-1 Mine Lift Plunge -----

// ----- BEGIN 39-2 Sleeping Golem -----
// It sleeps like a mountain; they stand on its shoulder; its eyes open and it stands up; then its heart, with the thorn on top.
pw39Whole('Sleeping Golem', {
  blurb: 'Climb a sleeping giant, pull out the thorns that hurt it, and hold on tight when it wakes up and walks.',
  loop: 8, still: 3.5,
  draw(v, t) {
    v.t = t; const M = MODES.cavegolem, up = v.ease.inOut(v.seg(t, 3.1, 4.7)), wake = v.seg(t, 2.1, 2.6), roar = v.seg(t, 2.6, 2.9) - v.seg(t, 3.5, 3.9), inside = t > 5.4, u = t - 5.4;
    const st = { clock: t, phase: inside ? 'heart' : t < 2.1 ? 'climb' : 'wake', rise: up, walk: 0, stepU: 0, stepN: 0, br: Math.sin(t * 1.9), awake: wake, calm: 1 - wake, tilt: 0, dip: 0, hx: 0, ha: 0, open: roar + 0.05, look: [0.6, 0.7], blink: 1 - wake, chest: 0, shield: 0, wr: [-1, 1].map(s => ({ x: s * v.lerp(170, 620, up), y: v.lerp(-330, -1180, up) })), fk: up > 0.3 ? [1, 1] : [-1, -1], hk: [-1, -1], th: [{ out: true, on: 'sh1' }, { on: 'ha0', lx: -66, n: 4, got: 0, sh: 0 }, { on: 'htop', lx: 0, n: 4, got: inside ? Math.min(3, Math.floor(u / 0.62)) : 0, sh: inside && u % 0.62 < 0.25 ? 1 : 0 }, { on: 'head', lx: 0, n: 5, got: 0, sh: 0 }], h: [], pound: inside ? Math.max(0, 1 - u % 0.62 * 3) : 0, beatT: (t % 1.9), gold: false, t };
    if (!inside) {
      const z = v.lerp(v.lerp(0.36, 0.95, v.ease.inOut(v.seg(t, 0.4, 2))), 0.34, v.ease.inOut(v.seg(t, 3, 4.2))); let cx = 0, cy = 0; const f = v.ease.inOut(v.seg(t, 0.4, 2)); M.pose(st); cx = v.lerp(v.lerp(0, 170, f), 0, up); cy = v.lerp(v.lerp(-640, st.T.head.y + 90, f), v.lerp(st.T.head.y + 90, st.T.head.y + 560, up), v.seg(t, 2.8, 3.8));
      v.scene('c39hall', 60 + cx * 0.05, { y: v.lerp(0, 40, up) }); pw39Shot(v, z, cx, cy, (A, K) => { ctx.save(); Lens.pic('pw39floor', 0, 0, [-1500, -40, 1500, 500], c => { A.floor(c, 10, 10, () => 5, A.ROCK.hall, 1); const g = c.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, '#53666e'); g.addColorStop(0.3, '#26343e'); g.addColorStop(1, '#101a22'); c.fillStyle = g; c.fillRect(-1500, 0, 3000, 500); c.fillStyle = '#58b58a'; c.fillRect(-1500, -8, 3000, 14); }); ctx.restore(); K.golemArt.body(st); K.golemArt.thornAt(st, 1); K.golemArt.thornAt(st, 3); });
      for (const id of [0, 1]) { const [x, y] = M.spot(st, 'sh1', id ? 60 : -30), hold = wake > 0.5; pw39Hero(v, z, cx, cy, id, x, y, { k: z < 0.6 ? 1.46 / Math.max(0.55, z) * 0.62 : 1.46, face: -1, air: false, sq: hold ? 0.2 : 0, mood: hold ? 'scared' : t < 1.4 ? 'happy' : 'wow' }); }
      if (t < 2) for (let i = 0; i < 3; i++) { const k = v.phase(t, 1.6, i / 3); v.ctx.globalAlpha = Math.sin(k * Math.PI); v.label('Z', 200 + i * 6 + k * 24, 50 - k * 34, 9 + k * 8, '#c9fff4'); v.ctx.globalAlpha = 1; } pw39Mood(v, wake > 0.5 ? '#ff6a50' : '#46f0dc'); pw39Motes(v);
    } else {
      M.pose(st); const X = st.T.room.x, z = 0.92, cy = -640; pw39Shot(v, z, X, cy, (A, K) => { K.golemArt.inner(st); K.golemArt.thornAt(st, 2); });
      const pull = u % 0.62 < 0.3; for (const id of [0, 1]) { const s = id ? 1 : -1, [x, y] = M.spot(st, 'htop', s * 64); pw39Hero(v, z, X, cy, id, x, y, { face: -s, rot: pull ? s * 0.3 : 0, air: false, mood: 'grit', hands: [[-s * 15, -20], [-s * 17, -13]] }); } if (pull) v.label(['Heave!', 'Ho!', 'And heave!', 'Nearly!'][Math.min(3, Math.floor(u / 0.62))], 160, 24, 15, '#ffe08a'); pw39Mood(v, '#ff6a50', 0.5);
      const fl = Math.max(0, 1 - u * 3); if (fl > 0) { v.ctx.fillStyle = `rgba(214,255,248,${fl})`; v.ctx.fillRect(0, 0, v.W, v.H); }
    }
  },
});
// ----- END 39-2 Sleeping Golem -----

// ----- BEGIN 39-3 Cave Worm Chase -----
// They run for it through the Crystal Cavern, over a gap, with the worm's jaws right behind; a glow gem makes it bite the wrong way.
pw39Whole('Cave Worm Chase', {
  blurb: 'Run! A giant crystal-eating worm is right behind you. Jump, slide, break through walls, and never look back.',
  loop: 5, still: 2.1,
  draw(v, t) {
    v.t = t; const z = 0.92, X = t * 420, bite = Math.max(0, Math.sin(v.seg(t, 1.6, 2.5) * Math.PI)), wx = X - 330 + Math.sin(t * 2.1) * 26 + bite * 70, wy = 20 + Math.sin(t * 3) * 14, r = 150, cy = -10, hop = (id, a) => Math.max(0, Math.sin(v.seg(t, a + id * 0.13, a + 0.62 + id * 0.13) * Math.PI)) * 120, G0 = 150;
    v.scene('c39crystal', X * 0.333); pw39Shot(v, z, X, cy, (A, K) => {
      const back = d => { const x = wx - d * 0.96; return [x, wy + Math.sin(x * 0.006) * 46 * Math.min(1, d / 260) + d * 0.1]; }; ctx.save(); A.wormBody(A.wormAlong(d => back(Math.max(0, 1000 - d)), 1000 - 40, 9, r), r, t, {}); A.wormHead(wx, wy, r, t, { ang: 0.04 + Math.sin(t * 3) * 0.06, open: 0.55 + 0.35 * Math.sin(t * 5) - bite * 0.7, look: [1, 0.2], mood: 'hungry', spin: 1, feel: 0.6 }); ctx.restore();
      for (let n = Math.floor((X - 600) / 720); n <= Math.floor((X + 600) / 720); n++) { ctx.save(); ctx.translate(n * 720, G0); Lens.pic('pw39ground', 0, 0, [-4, -120, 634, 300], c => { const R = Brush.rng(8), P = A.ROCK.crystal; for (let i = 0; i < 6; i++) A.bunch(c, R(40, 590), 14, R(30, 90), R.pick([A.GEM.teal, A.GEM.rose, A.GEM.gold, A.GEM.ice]), i + 5, { n: 5, halo: 0.6 }); for (let i = 0; i < 6; i++) A.stone(c, [[i * 105, -2 + (i & 1) * 4], [i * 105 + 104, 2 - (i & 1) * 3], [i * 105 + 100, 290], [i * 105 + 4, 290]], 50 + i, { round: 0.12, pal: P }); c.strokeStyle = '#9ff5ea'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 0); c.lineTo(624, 0); c.stroke(); }); ctx.restore(); for (let i = 0; i < 3; i++) { const gx = n * 720 + 150 + i * 130; if (gx > X + 70) A.gem(gx, G0 - 62 - (i === 1 ? 24 : 0), 13, t + i, A.GEMS[(n * 3 + i + 21) % 7]); } }
    });
    // the gaps come every 720: jump when one is near
    for (const id of [1, 0]) { const x = X + (id ? 60 : 160), g = ((x - 632 + 160) % 720 + 720) % 720, k = v.clamp(g / 330, 0, 1), y = G0 - Math.sin(k * Math.PI) * 118; pw39Hero(v, z, X, cy, id, x, y, { face: 1, vx: 300, air: y < G0 - 4, mood: bite > 0.3 && id ? 'scared' : id ? 'wow' : 'grit', rot: y < G0 - 4 ? 0.12 : 0.06 }); }
    if (bite > 0.75) v.label('SNAP!', 132, 44, 17, '#ffd76a'); pw39Mood(v, '#6ff0de', 0.5); pw39Motes(v, 10);
  },
});
// ----- END 39-3 Cave Worm Chase -----

// ----- BEGIN 39-4 Gem Rush -----
// Side by side they dig down through the painted earth for the star gem, a boulder comes loose, and there can be only one winner.
pw39Whole('Gem Rush', {
  blurb: 'Versus: dig down through a chamber full of gems. Grab the most, find the star, and drop a boulder on your rival.',
  loop: 6, still: 3.1,
  draw(v, t) {
    v.t = t; const z = 1.35, WAY = [[[300, 104], [300, 330], [230, 330], [230, 560], [400, 560], [400, 700]], [[590, 104], [590, 260], [660, 260], [660, 480], [520, 480], [520, 700]]], len = w => w.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - w[i - 1][0], p[1] - w[i - 1][1]) : 0), 0);
    const on = (w, d) => { for (let i = 1; i < w.length; i++) { const l = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); if (d <= l) { const k = d / l; return [w[i - 1][0] + (w[i][0] - w[i - 1][0]) * k, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k, i, w[i][0] - w[i - 1][0]]; } d -= l; } const e = w[w.length - 1]; return [e[0], e[1], w.length, 0]; };
    const T = [v.seg(t, 0.2, 4.6), v.seg(t, 0.2, 4.25)], P = WAY.map((w, i) => on(w, T[i] * len(w))), cy = Math.max(170, (P[0][1] + P[1][1]) / 2), end = v.seg(t, 4.5, 4.7), GEM = [[300, 210], [300, 290], [230, 420], [230, 500], [330, 560], [400, 640], [590, 190], [660, 330], [660, 420], [590, 480], [520, 590], [760, 360], [140, 420], [130, 620], [780, 620], [440, 330], [460, 420]];
    v.scene('c39hall', 60, { y: (cy - 170) * 0.2 }); pw39Shot(v, z, 442, cy, (A, K) => {
      const E = K.gemEarth; if (cy < 420) { A.golemHead(442, -14, 0.9, t, { calm: 1, look: [Math.sin(t), 0.9], open: 0.1, mood: 'kind' }); for (const s of [-1, 1]) A.golemHand(442 + s * 300, 20, 0.5, t + s, { calm: 1, open: 0.62, arm: 0, flip: s < 0, ang: Math.PI - s * 0.1 }); }
      for (const y of [102, 390, 690]) if (Math.abs(y + 150 - cy) < 360) Lens.pic('pw39earth' + y, 0, 0, [E.X0, y - (y < 200 ? 16 : 0), E.X1, y + 302], pw39Pen(c => { c.save(); c.beginPath(); c.rect(E.X0, y, 1100, 304); c.clip(); E.paintEarth(c, 0, y, y + 302); c.restore(); if (y < 200) QB.grass(c, E.X0, E.X1, () => y + 3, 9, ['#8f9a56', '#6f7f48', '#b0a862'], 5); }));
      // the tunnels so far
      ctx.save(); ctx.beginPath(); ctx.rect(-64, 102, 1012, 2000); ctx.clip(); { const c = Quill.raw(ctx); c.lineCap = c.lineJoin = 'round'; for (const [lw, col, dy] of [[64, 'rgba(24,14,12,0.35)', -2], [57, '#1d1310', 0], [53, '#3b2a1d', 2], [45, '#4c3725', 5]]) WAY.forEach((w, i) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(w[0][0], 70 + dy); for (let k = 0; k < P[i][2] && k < w.length; k++) c.lineTo(w[k][0], w[k][1] - 22 + dy); c.lineTo(P[i][0], P[i][1] - 22 + dy); c.stroke(); }); } ctx.restore();
      GEM.forEach(([x, y], i) => { const got = P.some(q => Math.hypot(q[0] - x, q[1] - y) < 34) || WAY.some((w, k) => { for (let d = 0; d < T[k] * len(w); d += 16) { const q = on(w, d); if (Math.hypot(q[0] - x, q[1] - y) < 30) return true; } return false; }); if (!got) { ctx.save(); ctx.translate(x, y - 22); K.rushArt.inEarth(i % 5 === 3, A.GEMS[[0, 1, 2, 6, 1][i % 5]]); ctx.restore(); } }); if (end < 0.5) K.rushArt.star(460, 672, t, 1.1);
      const f = v.seg(t, 2.6, 3.3), by = 300 + f * f * 170; if (f < 1) { ctx.save(); ctx.translate(230 + Math.sin(t * 40) * (f > 0 ? 0 : v.seg(t, 2, 2.6) * 2), by - 90); ctx.rotate(f * 3); ctx.scale(1.5, 1.5); K.rushArt.loose(0); ctx.restore(); }
      for (const id of [0, 1]) if (T[id] > 0 && T[id] < 1) { const q = P[id], s = q[3] < 0 ? -1 : 1, down = !q[3], a = Math.sin(t * 26 + id) * 0.8; ctx.save(); ctx.translate(q[0] + s * 8, q[1] - 22); ctx.scale(s * 1.3, 1.3); ctx.rotate(down ? 1.5 + a : 0.5 + a); K.rushArt.pick(false); ctx.restore(); }
    });
    for (const id of [0, 1]) { const q = P[id], win = end > 0 && id, y = q[1] - (win ? Math.abs(Math.sin(t * 7)) * 16 : 0); pw39Hero(v, z, 442, cy, id, q[0], y, { k: 1.3, face: q[3] < 0 ? -1 : 1, air: false, vx: q[3] ? 160 : 0, mood: win ? 'joy' : end > 0 ? 'sad' : 'grit', pose: win ? 'cheer' : undefined }); if (win) v.confetti(160 + (q[0] - 442) * z / 3, 70, v.seg(t, 4.5, 6)); }
    pw39Mood(v, '#ffc878', 0.72); const n = id => Math.min(9, Math.floor(T[id] * 6)); v.pill(String(n(0)), 24, 14, { bg: PCOL[0] }); v.pill(String(n(1) + (end > 0 ? 5 : 0)), v.W - 24, 14, { bg: PCOL[1] });
  },
});
// ----- END 39-4 Gem Rush -----
