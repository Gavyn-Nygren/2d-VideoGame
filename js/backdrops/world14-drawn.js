/* Pip & Bo - The backdrops of World 14 as a pen and a brush draw them (Dec 2026): twelve places in a valley nobody had a name
   for yet, composed like the plates of an old book about vanished animals. A scene called 'name*' takes the place of 'name' in
   a level with  drawn: true  (js/quill.js). The land and its plants come from js/levels/world14/dino-land.js (DPEN), the kit
   for whole scenes from js/backdrops/world1-drawn.js (DrawnKit).
     dinovalley   a clear early morning (14-1, 14-2, 14-4)     dinocave    under the mountain (14-2)
     dinocanyon   red rock at noon (14-1, 14-4)                dinostorm   needles of rock under a slate sky (14-2)
     dinoplain    sundown over tall grass (14-1, 14-2)         dinocrater  down the throat of the volcano (14-2)
     dinonight    the nesting hills at the blue hour (14-1)    dinodusk    above the clouds (14-2)
     tarjungle    the swamp forest (14-3)                      dinowood    a hall of giant trees (14-4)
     dinofrost    an age of ice (14-4)                         dinoember   the volcano at night (14-4) */
'use strict';

WORLDS[13].kits = ['backdrops/world1-drawn.js']; // (the painters in the background need DrawnKit too)

const DVAL = {
  // strew things over the slope under f. pick(X, y, i, R) paints number i; rows: how far down the slope they may stand
  strew(R, p, w, f, n, half, rows, pick, seed = 0) { const L = []; for (let i = 0; i < n; i++) L.push([(i + R(0.05, 0.95)) / n * w, R(rows[0], rows[1]), i]); L.sort((a, b) => a[1] - b[1]); for (const [x, d, i] of L) p(x, half, X => pick(X, f(x) + d, i + seed, Brush.rng(i * 7 + seed + 1))); },
  // a plume of smoke that boils up out of something and drifts off with the wind. pal as for clouds
  smoke(t, x, y, s, pal, key, n = 7, lean = 1) { for (let i = 0; i < n; i++) { const u = (t * 0.035 + i / n) % 1, w = (34 + 150 * u) * s, a = Math.min(1, u * 9) * Math.min(1, (1 - u) * 2.4); if (a <= 0.02) continue; ctx.globalAlpha = a * 0.94; const sp = DrawnKit.cloudPic('dv' + key + i % 4, 150, pal, i % 4 * 5 + 3), k = w / 150; ctx.save(); ctx.translate(x + (u * u * 130 * lean + Math.sin(u * 7 + i) * 7) * s, y - u * 170 * s + 6); ctx.scale(k, k * 0.92); blitSprite(sp, 0, 0); ctx.restore(); } ctx.globalAlpha = 1; },
  // steam: thin rags that rise and go
  steam(t, x, y, s, col = '#f3ecd9', seed = 1) { for (let i = 0; i < 7; i++) { const u = (t * 0.13 + i / 7 + seed * 0.13) % 1, w = (16 + 44 * u) * s; ctx.globalAlpha = 0.34 * Math.min(1, u * 5) * (1 - u); ctx.save(); ctx.translate(x + Math.sin(u * 6 + i * 2 + seed) * 8 * s + u * 12 * s, y - u * 78 * s); ctx.rotate(-0.5 + Math.sin(i) * 0.6); ctx.drawImage(Quill.stamp(col, 1 + i % 4), -w / 2, -w * 0.2, w, w * 0.4); ctx.restore(); } ctx.globalAlpha = 1; },
  birds(t, n, y, sp, col, size) { BackLife.birds(t, n, y, sp, col, size); },
  // light falling in slanting shafts between leaves (or through a hole)
  shaft(x, y0, w, len, lean, col, a) { const g = ctx.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(0.6, rgbaOf(col, a * 0.5)); g.addColorStop(1, rgbaOf(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * 1.8 + lean * len, y0 + len); ctx.lineTo(x - w * 0.5 + lean * len, y0 + len); ctx.fill(); },
  // embers on the wind
  embers(t, n, col = [255, 170, 80], par = 0) { for (let i = 0; i < n; i++) { const u = (t * (0.09 + (i % 7) * 0.017) + i * 0.29) % 1, x = ((i * 131 + Math.sin(t * 0.9 + i) * 28 - (G.camX || 0) * par) % W + W) % W, y = H + 14 - u * (H + 40), r = 0.9 + (i % 3) * 0.6; ctx.globalAlpha = Math.sin(u * 3.1416) * 0.9; ctx.strokeStyle = `rgb(${col[0]},${col[1] + i % 40},${col[2]})`; ctx.lineWidth = r * 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(t + i) * 2.4, y + 3 + r * 2); ctx.stroke(); } ctx.globalAlpha = 1; },
  // big soft fronds very close to the lens
  near(cols, n = 5, l = [74, 118]) { return [{ par: 1.5, w: 2.9, blur: 2.2, paint: DrawnKit.pure((c, w, h, R, p) => { for (let i = 0; i < n; i++) { const x = (i + R(0.2, 0.8)) / n * w; p(x, 130, X => { for (let k = 0; k < 7; k++) QB.frond(c, X + (k - 3) * 6, h + 18, R(l[0], l[1]), -1.57 + (k - 3) * 0.3, cols[(i + k) % cols.length], i * 7 + k); }); } }) }]; },
  haze(c, w, y0, y1, col, a = 0.6) { DrawnKit.mist(c, w, y0, y1, col, a); },
};

// a great cloud for dark skies: it hangs in heavy bags instead of standing on a flat foot, and its edge is soft (big clouds are
// painted coarsely, and a dark one shows every step of that against the sky)
DPEN.cumulus = (c, x, y, w, pal, seed) => {
  const r = Math.max(0.5, Math.hypot(c.getTransform().a, c.getTransform().b)), pw = w * 1.44, ph = w * 0.76, cv = document.createElement('canvas'); cv.width = Math.ceil(pw * r); cv.height = Math.ceil(ph * r);
  const g = cv.getContext('2d'); g.scale(r, r); QB.cloud(g, pw / 2, ph * 0.8, w, pal, seed, { foot: false }); const soft = Brush.blur(cv, 2.2 * r); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(soft, 0, 0, cv.width, cv.height); c.drawImage(cv, x - pw / 2, y - ph * 0.8, pw, ph);
};
// such clouds drifting by, for a scene's liveSky. The same settings as a scene's `clouds`
DPEN.drift = (key, q) => {
  const wide = W + q.w[1], L = Array.from({ length: q.n }, (_, i) => { const R = Brush.rng(i * 17 + 21), w = R(q.w[0], q.w[1]), u = w / q.w[1]; return { w, x: (i + R(0.1, 0.9)) / q.n * wide, y: R(q.y[0], q.y[1]), v: q.speed * R(0.6, 1.4) * u, par: q.par * (0.5 + u) }; });
  return t => L.forEach((o, i) => {
    const x = ((o.x + t * o.v - (G.camX || 0) * o.par) % wide + wide) % wide - q.w[1] / 2, w = o.w;
    blitSprite(DPEN.pic(key + i, [-w * 0.72, -w * 0.61, w * 0.72, w * 0.16], c => DPEN.cumulus(c, 0, 0, w, q.pal, i * 7 + 3), Math.min(2, Pictures.scale(1))), x, o.y + Backdrop.spot(o.par, 1e6).oy);
  });
};

/* ---------- 14-1 and the first of the others: a clear early morning. Table mountains with the forest on top, a lake with its herd ---------- */
Backdrop.scene('dinovalley*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#5b8ea6'], [0.32, '#8fb8bd'], [0.58, '#c8d8c4'], [0.8, '#f1e2b8'], [1, '#efc98e']], { sun: [180, 120, 32, '#f8d68c'], seed: 14 }))(); },
  clouds: { n: 7, y: [80, 236], w: [140, 370], pal: { lite: '#fffaec', mid: '#e3e2d6', dark: '#a9b5b6' }, speed: 5, par: 0.04 },
  layers: [
    { par: 0.05, w: 1.6, tall: 120, paint(c, w, h, R, p) {
      DrawnKit.at(0.56, () => { QB.range(c, w, h, { base: 384, amp: 128, n: 9, col: '#a3b5ba', lite: '#cfd5cb', dark: '#889ca6', haze: '#d6dccb', snow: '#fbf6e8', seed: 22 }); })();
      DrawnKit.at(0.4, () => { for (const [u, tw, th, s, fl] of [[0.7, 250, 170, 8, []], [0.34, 180, 150, 6, []], [0.16, 176, 250, 3, [0.25]], [0.55, 236, 292, 5, [-0.35, 0.2]], [0.86, 150, 214, 9, [0.1]]]) p(w * u, 230, X => DPEN.bluff(c, X, 446, tw, th, '#a5a08f', s, { green: '#93a27c', falls: fl, haze: ['#d3dbc6', 330, 446, 0.75], treeS: 0.9 })); })(); DVAL.haze(c, w, 370, 452, '#d5dcc4', 0.95);
    } },
    { par: 0.12, w: 1.7, tall: 40, paint: DrawnKit.at(0.3, (c, w, h, R, p) => {
      const f = Brush.ridge(24, w, 402, 16, 3); QB.hill(c, w, h, f, { top: '#a9b588', bot: '#b9bf90', rim: '#e0e0b4', tex: 'grass', seed: 3 });
      DVAL.strew(R, p, w, f, 46, 70, [0, 16], (X, y, i, Q) => (i % 5 === 0 ? DPEN.araucaria(c, X, y, Q(70, 120), { leaf: '#82987a', trunk: '#8f8676' }, i) : QB.tree(c, X, y, Q(38, 74), { leaf: Q.pick(['#8ca27c', '#97a97c', '#7f9878']), trunk: '#857f70' }, i, Q.pick(['palm', 'oak', 'oak']))));
      // the lake: the river from the falls ends in it, a herd wades there
      p(w * 0.42, 330, X => { DPEN.lake(c, X, 464, 296, 27, { top: '#e6e9d2', mid: '#a5c0b8', low: '#7e9f9b' }, 3); for (let i = 0; i < 9; i++) { const x = X + (i & 1 ? 1 : -1) * R(180, 286), y = 464 + R(-4, 22); QB.reeds(c, x, y + 6, R(16, 26), { leaf: '#8a9a62' }, i); } });
      for (const [u, s, fl, dn, y] of [[0.3, 62, 0, 0, 468], [0.41, 84, 1, 1, 480], [0.52, 54, 0, 0, 464], [0.84, 72, 1, 0, 436]]) p(w * u, 190, X => { DPEN.farBronto(c, X, y, s, '#8c9c8e', fl, dn); if (u < 0.6) Quill.lines(c, [[X - s * 0.7, y - 2, X, y + 1, X + s * 0.8, y - 2], [X - s * 0.4, y + 3, X + s * 0.5, y + 3]], 1.4, 'rgba(250,248,228,0.8)', { wob: 0.3 }); });
      DVAL.strew(R, p, w, f, 40, 40, [52, 110], (X, y, i, Q) => { if (y > 450 && y < 494 && Math.abs(X / w - 0.42) < 0.2) return; QB.bush(c, X, y, Q(16, 30), { leaf: Q.pick(['#94a677', '#8a9f74']) }, i); }); DVAL.haze(c, w, 420, 530, '#dfe0c0', 0.42);
    }) },
    { par: 0.27, w: 1.9, tall: 120, paint: DrawnKit.at(0.14, (c, w, h, R, p) => {
      const f = Brush.ridge(34, w, 452, 20, 3); QB.hill(c, w, h, f, { top: '#95a45c', bot: '#74884c', rim: '#dcda96', tex: 'grass', seed: 5 });
      DVAL.strew(R, p, w, f, 11, 150, [2, 16], (X, y, i, Q) => (i % 3 === 1 ? DPEN.horsetail(c, X, y, Q(110, 170), { stem: '#77895a', leaf: '#8a9a58' }, i) : i % 3 ? DPEN.araucaria(c, X, y, Q(190, 280), { leaf: '#6c8052', trunk: '#7d6b58' }, i) : QB.tree(c, X, y, Q(150, 210), { leaf: Q.pick(['#768a4e', '#829350']), trunk: '#7b6450' }, i, 'palm')));
      DVAL.strew(R, p, w, f, 40, 60, [6, 70], (X, y, i, Q) => (i % 5 ? QB.fern(c, X, y, Q(30, 58), { leaf: Q.pick(['#7a8e50', '#8c9a56', '#6b824c']) }, i) : QB.rock(c, X, y, Q(20, 42), { mid: '#a89f8c', moss: '#8c9a58' }, i)), 40); QB.grass(c, 0, w, x => f(x) + 4, 11, ['#6f8449', '#8c9a55', '#c0be74'], 4);
    }) },
    { par: 0.48, w: 2.1, tall: 160, paint: DrawnKit.at(0.04, (c, w, h, R, p) => {
      const f = Brush.ridge(57, w, 496, 14, 3); QB.hill(c, w, h, f, { top: '#7a8e44', bot: '#4a6238', rim: '#cfd07c', tex: 'grass', seed: 8 });
      DVAL.strew(R, p, w, f, 9, 190, [2, 14], (X, y, i, Q) => (i % 3 === 0 ? DPEN.cycad(c, X, y, Q(120, 160), { leaf: '#647c3e' }, i + 2) : i % 3 === 1 ? DPEN.araucaria(c, X, y, Q(300, 390), { leaf: '#546c40', trunk: '#6b5644' }, i) : DPEN.horsetail(c, X, y, Q(150, 210), { stem: '#66794a', leaf: '#76893f' }, i + 5)));
      DVAL.strew(R, p, w, f, 34, 70, [4, 44], (X, y, i, Q) => (i % 5 ? QB.fern(c, X, y, Q(38, 72), { leaf: Q.pick(['#5d763c', '#73883f', '#4f6a3a']) }, i) : QB.rock(c, X, y, Q(28, 54), { mid: '#968e7e', moss: '#74883f' }, i)), 70); QB.grass(c, 0, w, x => f(x) + 6, 14, ['#4f6a38', '#6f8540', '#b2b260'], 6); QB.flowers(c, 0, w, x => f(x) + 16 + (x * 7 % 23), ['#f3ead0', '#d9a848', '#c2705a'], 6, 46);
    }) },
  ],
  live(t, k, at) {
    if (k === 0) { DVAL.birds(t, 5, 150, 22, 'rgba(58,62,62,0.6)', 1.6); for (const [u, s] of [[0.193, 1], [0.503, 1.1], [0.582, 1.1], [0.866, 0.8]]) { const q = at(Math.round(W * 1.6) * u, 434); if (q.on) DVAL.steam(t, q.x, q.y, 0.9 * s * q.s, '#fdf8e8', u * 20); } }
    if (k === 1) for (const [u, s, d, y] of [[0.66, 78, 0, 448], [0.09, 58, 2, 440]]) { const q = at(Math.round(W * 1.7) * u, y); if (!q.on) continue; const n = Math.sin(t * 0.5 + d) * 12; ctx.save(); ctx.translate(q.x, q.y); DINO.bronto(ctx, s * q.s, { col: '#93a18c', belly: '#d5d3b2', spot: '#7e8f80', crest: '#7e8f80', t: t + d, neck: [[46, -86, 22], [84, -122 + n * 0.3, 15], [104 + n * 0.4, -168 + n * 0.7, 11], [124 + n, -204 + n, 9.5]] }); ctx.restore(); }
    if (k === 2) for (let i = 0; i < 3; i++) { const u = (t * 0.02 + i * 0.37) % 1, x = -120 + u * (W + 240), y = 110 + i * 46 + Math.sin(t * 0.6 + i * 2) * 14; ctx.save(); ctx.translate(x, y); const s = 0.42 + i * 0.1; ctx.scale(s, s); DINO.ptero(ctx, { flap: Math.sin(t * (2.2 + i * 0.3) + i), col: ['#7b9494', '#a68668', '#8a949c'][i], z: s }); ctx.restore(); }
  },
  front: DVAL.near(['#3f5a34', '#4c6838', '#354d30']),
});

/* ---------- 14-1, 14-4: red rock in the heat of the day. Mesas, an arch, steam, an old giant's bones ---------- */
Backdrop.scene('dinocanyon*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#5f8c9e'], [0.3, '#9cb9b4'], [0.55, '#e6d5ab'], [0.8, '#eebd85'], [1, '#dd9a68']], { sun: [640, 150, 34, '#fbdc9c'], seed: 31 }))(); },
  clouds: { n: 5, y: [70, 190], w: [140, 330], pal: { lite: '#fff3dc', mid: '#ead2b0', dark: '#bd9f8a' }, speed: 5, par: 0.03 },
  layers: [
    { par: 0.06, w: 1.6, tall: 160, paint: DrawnKit.at(0.46, (c, w, h, R, p) => {
      for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w, tw = R(120, 240), top = R(150, 270); p(x, 220, X => DPEN.bluff(c, X, 440, tw, 440 - top, i % 2 ? '#c99b7a' : '#d0a584', i + 3, { haze: ['#ebc79a', 330, 440, 0.8], foot: 0.34 })); } QB.hill(c, w, h, Brush.ridge(4, w, 420, 14, 3), { top: '#dbb08a', bot: '#dfb48a', rim: '#f6dcae', tex: 'sand', seed: 3 }); DVAL.haze(c, w, 400, 520, '#efcf9f', 0.6);
    }) },
    { par: 0.14, w: 1.8, tall: 220, paint: DrawnKit.at(0.26, (c, w, h, R, p) => {
      for (const [u, tw, th, s] of [[0.12, 230, 330, 12], [0.4, 170, 260, 8], [0.86, 260, 380, 5]]) p(w * u, 240, X => DPEN.bluff(c, X, 480, tw, th, '#b6765a', s, { haze: ['#e2b083', 380, 480, 0.6], tints: ['#a8624a', '#c99672', '#a98070'] }));
      p(w * 0.62, 280, X => DPEN.arch(c, X, 482, 400, 296, '#b87a5b', 6, { haze: ['#e2b083', 380, 482, 0.55], tints: ['#a8624a', '#cb9a76', '#a98070'] }));
      const f = Brush.ridge(9, w, 462, 14, 3); QB.hill(c, w, h, f, { top: '#cf9a70', bot: '#bd805e', rim: '#f2cb98', tex: 'sand', seed: 6 }); DVAL.strew(R, p, w, f, 30, 40, [4, 40], (X, y, i, Q) => (i % 3 ? QB.rock(c, X, y, Q(12, 30), { mid: '#b98a6c' }, i) : QB.bush(c, X, y, Q(14, 26), { leaf: '#a09a66' }, i))); DVAL.haze(c, w, 440, 530, '#e6b98a', 0.35);
    }) },
    { par: 0.3, w: 1.9, tall: 260, paint: DrawnKit.at(0.12, (c, w, h, R, p) => {
      for (const [u, tw, th, s] of [[0.06, 190, 520, 4], [0.7, 210, 560, 7]]) p(w * u, 250, X => DPEN.bluff(c, X, 520, tw, th, '#9d5a43', s, { tints: ['#8a4a3a', '#b8805e', '#8d6458'], foot: 0.16 }));
      const f = Brush.ridge(35, w, 496, 14, 3); QB.hill(c, w, h, f, { top: '#b0714e', bot: '#84503f', rim: '#ecb884', tex: 'sand', seed: 5 });
      // the wind has laid an old giant bare
      p(w * 0.35, 190, X => { DPEN.bones(c, X, f(w * 0.35) + 13, 108); const G = []; for (let i = 0; i < 26; i++) { const x = X + R(-150, 160), y = f(w * 0.35) + R(10, 18); G.push([x, y, x + 9, y - 2, x + 20, y]); } Quill.lines(c, G, 2.2, '#c08058', { smooth: true, wob: 0.3 }); });
      DVAL.strew(R, p, w, f, 20, 60, [4, 34], (X, y, i, Q) => { if (Math.abs(X / w - 0.35) < 0.1) return; if (i % 4 === 0) DPEN.cycad(c, X, y, Q(56, 84), { leaf: '#8a8a4e' }, i); else if (i % 4 === 1) QB.bush(c, X, y, Q(22, 38), { leaf: '#8f8a4c' }, i); else QB.rock(c, X, y, Q(24, 60), { mid: '#a4684f' }, i); });
    }) },
    { par: 0.5, w: 2.1, tall: 120, paint: DrawnKit.at(0.03, (c, w, h, R, p) => {
      const f = Brush.ridge(52, w, 520, 12, 3); QB.hill(c, w, h, f, { top: '#955a3e', bot: '#5f3a30', rim: '#dfa06c', tex: 'sand', seed: 8 });
      DVAL.strew(R, p, w, f, 22, 90, [2, 20], (X, y, i, Q) => (i % 4 === 0 ? DPEN.cycad(c, X, y, Q(84, 124), { leaf: '#77803f' }, i + 3) : i % 4 === 1 ? QB.fern(c, X, y, Q(36, 58), { leaf: '#8c8440' }, i) : QB.rock(c, X, y, Q(34, 84), { mid: '#8a5644', moss: i % 3 ? null : '#8a8a4a' }, i + 40))); QB.grass(c, 0, w, x => f(x) + 4, 10, ['#8a6238', '#a87a42', '#cfa35c'], 6);
    }) },
  ],
  live(t, k, at) { if (k === 0) DVAL.birds(t, 4, 130, 18, 'rgba(80,54,46,0.6)', 1.5); if (k === 1) for (const u of [0.25, 0.52, 0.96]) { const q = at(Math.round(W * 1.8) * u, 470); if (q.on) DVAL.steam(t, q.x, q.y, 1.5 * q.s, '#fbeed6', u * 9); } if (k === 2) for (const u of [0.2, 0.52]) { const q = at(Math.round(W * 1.9) * u, 502); if (q.on) DVAL.steam(t, q.x, q.y, 1.9 * q.s, '#f8e6cc', u * 5); } },
  front: [{ par: 1.5, w: 2.9, blur: 2.2, paint: DrawnKit.pure((c, w, h, R, p) => { for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w; p(x, 150, X => { QB.rock(c, X, h + 26, 90, { mid: '#5c3a32' }, i + 2); for (let k = 0; k < 4; k++) QB.frond(c, X + 50 + k * 6, h + 14, R(50, 80), -1.57 + (k - 1.5) * 0.4, '#5a5a34', i * 7 + k); }); } }) }],
});

/* ---------- 14-1, 14-2: the sun goes down over tall grass, the mountain is awake. DINO.erupt 0..1 lets it burst ---------- */
Backdrop.scene('dinoplain*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#454662'], [0.26, '#805f6c'], [0.5, '#c9805c'], [0.72, '#eab069'], [1, '#f3d795']], { sun: [300, 372, 52, '#fbdf9c'], seed: 41 }))(); },
  liveSky: DPEN.drift('plain', { n: 7, y: [80, 240], w: [180, 450], pal: { lite: '#f6cf98', mid: '#c48d7e', dark: '#6d5a70' }, speed: 7, par: 0.03 }),
  layers: [
    { par: 0.05, w: 1.6, tall: 60, paint(c, w, h, R, p) {
      DrawnKit.at(0.42, () => QB.range(c, w, h, { base: 420, amp: 84, n: 10, col: '#a87468', lite: '#d69a76', dark: '#84606a', haze: '#e6ac76', seed: 42 }))();
      DrawnKit.at(0.24, () => { p(w * 0.6, 360, X => DPEN.volcano(c, X, 456, 660, 300, '#80565a', 5, { rim: 58, lava: [[-0.42, 0.72, 0.9], [0.08, 0.9, 1], [0.5, 0.66, 0.8]], haze: '#e0a270', warm: '#ffd79c' })); })(); DVAL.haze(c, w, 400, 470, '#eab678', 0.8);
    } },
    { par: 0.13, w: 1.8, paint: DrawnKit.at(0.22, (c, w, h, R, p) => {
      const f = Brush.ridge(44, w, 436, 12, 3); QB.hill(c, w, h, f, { top: '#c08a58', bot: '#cc985f', rim: '#f6d592', tex: 'field', seed: 3 }); DVAL.strew(R, p, w, f, 26, 70, [0, 10], (X, y, i, Q) => (i % 3 ? DPEN.umbrella(c, X, y, Q(50, 90), { leaf: Q.pick(['#8d6f4a', '#9a7a4c', '#7d6448']), trunk: '#6b5048' }, i) : QB.tree(c, X, y, Q(46, 80), { leaf: '#8a6a4a', trunk: '#6b5048' }, i, 'palm')));
      for (const [u, s, fl] of [[0.2, 58, 0], [0.31, 76, 0], [0.45, 48, 0], [0.72, 66, 0]]) p(w * u, 170, X => DPEN.farBronto(c, X, f(w * u) + 16, s, '#7a5c58', fl, 0)); QB.grass(c, 0, w, x => f(x) + 14, 9, ['#a87848', '#d2a262', '#e6be78'], 9); DVAL.haze(c, w, 440, 530, '#e8b878', 0.4);
    }) },
    { par: 0.3, w: 1.9, tall: 60, paint: DrawnKit.at(0.1, (c, w, h, R, p) => {
      const f = Brush.ridge(45, w, 474, 14, 3); QB.hill(c, w, h, f, { top: '#b98048', bot: '#875640', rim: '#f0cb84', tex: 'grass', seed: 5 }); DVAL.strew(R, p, w, f, 8, 140, [2, 14], (X, y, i, Q) => DPEN.umbrella(c, X, y, Q(120, 200), { leaf: i % 2 ? '#7f6a38' : '#8d7440', trunk: '#584038' }, i)); DVAL.strew(R, p, w, f, 12, 40, [8, 44], (X, y, i, Q) => QB.rock(c, X, y, Q(16, 34), { mid: '#8f6a58' }, i));
      for (const d of [4, 20, 40]) QB.grass(c, 0, w, x => f(x) + d, 18, ['#8f6438', '#b98848', '#dcb468'], 4 + d);
    }) },
    { par: 0.52, w: 2.1, tall: 60, paint: DrawnKit.at(0.02, (c, w, h, R, p) => {
      const f = Brush.ridge(47, w, 508, 10, 3); QB.hill(c, w, h, f, { top: '#9a653a', bot: '#573630', rim: '#ecba6c', tex: 'grass', seed: 8 }); DVAL.strew(R, p, w, f, 5, 200, [2, 12], (X, y, i, Q) => (i % 2 ? DPEN.umbrella(c, X, y, Q(230, 300), { leaf: '#665a30', trunk: '#46322c' }, i + 9) : DPEN.cycad(c, X, y, Q(100, 140), { leaf: '#7f7438' }, i))); for (const d of [6, 24]) QB.grass(c, 0, w, x => f(x) + d, 30, ['#7a5230', '#a87838', '#d6a650'], 6 + d);
    }) },
  ],
  live(t, k, at) {
    const e = DINO.erupt || 0, w1 = Math.round(W * 1.6);
    if (k === 0) { const q = at(w1 * 0.6, 166); if (q.on) { DVAL.smoke(t, q.x, q.y, 1 + e * 0.5, e > 0.3 ? { lite: '#e8a070', mid: '#8a5c5c', dark: '#443844' } : { lite: '#dba688', mid: '#94706e', dark: '#5c4c5a' }, 'pl' + (e > 0.3 ? 1 : 0), 7, 1); if (e > 0) DPEN.burst(t, q.x, q.y + 4, e, q.s); } DVAL.birds(t, 6, 170, 60, 'rgba(56,36,44,0.75)', 1.7); }
    if (k === 1) { const w = Math.round(W * 1.8), f = Brush.ridge(44, w, 436, 12, 3); for (let i = 0; i < 6; i++) { const x = (i * 74 + (i % 3) * 16 + t * 44) % w, q = at(x, f(x) + 30 + (i % 2) * 8); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(0.3 * q.s, 0.3 * q.s); DINO.trike(ctx, { run: t * 11 + i * 2, col: '#8a6456', frill: '#7a4a46', z: 0.3 }); ctx.restore(); } }
  },
  front: [{ par: 1.55, w: 2.9, blur: 2.2, paint: DrawnKit.pure((c, w, h, R, p) => { for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w; p(x, 130, X => { for (const cl of ['#4c3228', '#6b4830', '#5a3b2a']) { c.fillStyle = cl; c.beginPath(); for (let k = 0; k < 8; k++) QB.leafTo(c, X + R(-60, 60), h + 12, R(50, 100), -1.57 + R(-0.5, 0.5), 0.05); c.fill(); } }); } }) }],
});
// a mountain that bursts: glowing stones thrown out in arcs, a fountain of fire at the rim
DPEN.burst = (t, x, y, e, s = 1) => {
  ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (t * 1.1 + i / 9) % 1, a = -1.57 + ((i * 0.37) % 1 - 0.5) * 0.9, l = (40 + (i * 31) % 50) * e * s; ctx.globalAlpha = (1 - u) * e; Quill.line(ctx, [x + Math.cos(a) * l * u, y + Math.sin(a) * l * u, x + Math.cos(a) * l * (u + 0.35), y + Math.sin(a) * l * (u + 0.35) * 1.3], (9 - u * 5) * s, i % 3 ? '#e8682a' : '#ffd07a', { a: 0.1, b: 0.6, wob: 0 }); }
  for (let i = 0; i < 22; i++) { const u = (t * 0.6 + i * 0.618) % 1, a = -1.57 + ((i * 0.37) % 1 - 0.5) * 1.5, v = (150 + (i * 53) % 130) * s, P = w => [x + Math.cos(a) * v * w, y + Math.sin(a) * v * w + 210 * w * w * s], q = P(u), b = P(Math.max(0, u - 0.05)); ctx.globalAlpha = Math.min(1, (1 - u) * 2) * e; ctx.strokeStyle = 'rgba(228,104,42,0.55)'; ctx.lineWidth = (2.6 + i % 3) * s; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.fillStyle = '#3b2020'; circle(q[0], q[1], (2.4 + (i % 3) * 1.4) * s); ctx.fill(); ctx.fillStyle = '#f7a24a'; circle(q[0] + 0.6 * s, q[1] - 0.6 * s, (1.4 + (i % 3) * 0.9) * s); ctx.fill(); }
  ctx.globalAlpha = 0.5 * e; const g = ctx.createRadialGradient(x, y, 4, x, y, 170 * s); g.addColorStop(0, 'rgba(255,166,84,0.8)'); g.addColorStop(1, 'rgba(240,96,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 170 * s, y - 170 * s, 340 * s, 340 * s); ctx.restore();
};

/* ---------- 14-1's last stretch: the nesting hills at the blue hour ---------- */
Backdrop.scene('dinonight*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#1a2740'], [0.34, '#33506a'], [0.62, '#6d8c94'], [0.84, '#c4a48e'], [1, '#dfb083']], { stars: 170, moon: [730, 130, 46, '#f7ecca'], seed: 51 }))(); },
  clouds: { n: 5, y: [150, 280], w: [160, 380], pal: { lite: '#a7b2b8', mid: '#687d8c', dark: '#3a4c62' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.6, tall: 60, paint(c, w, h, R, p) { DrawnKit.at(0.4, () => QB.range(c, w, h, { base: 410, amp: 120, n: 8, col: '#5d7486', lite: '#8a9ba2', dark: '#45596e', haze: '#a39a98', seed: 52 }))(); DrawnKit.at(0.3, () => { for (const [u, tw, th, s] of [[0.24, 200, 210, 3], [0.7, 240, 250, 5]]) p(w * u, 230, X => DPEN.bluff(c, X, 440, tw, th, '#5f7380', s, { green: '#55707a', haze: ['#99979a', 340, 440, 0.8], warm: '#c9d3cc', cool: '#1f2c40' })); })(); DVAL.haze(c, w, 380, 460, '#a09a98', 0.9); } },
    { par: 0.14, w: 1.8, paint: DrawnKit.at(0.2, (c, w, h, R, p) => {
      const f = Brush.ridge(54, w, 430, 24, 3); QB.hill(c, w, h, f, { top: '#4f6c70', bot: '#56706c', rim: '#93aa9c', tex: 'grass', seed: 3 }); DVAL.strew(R, p, w, f, 34, 80, [0, 14], (X, y, i, Q) => (i % 4 === 0 ? DPEN.araucaria(c, X, y, Q(90, 150), { leaf: '#3f5a62', trunk: '#4a5058' }, i) : QB.tree(c, X, y, Q(44, 100), { leaf: Q.pick(['#3f5c66', '#48666a', '#39545f']), trunk: '#454c56' }, i, i % 3 ? 'oak' : 'palm')));
      for (const [u, s, fl] of [[0.3, 96, 0], [0.62, 72, 1]]) p(w * u, 210, X => DPEN.farBronto(c, X, f(w * u) + 18, s, '#4f666c', fl, 0)); DVAL.haze(c, w, 440, 540, '#7d9490', 0.4);
    }) },
    { par: 0.3, w: 1.9, tall: 80, paint: DrawnKit.at(0.08, (c, w, h, R, p) => {
      const f = Brush.ridge(55, w, 474, 16, 3); QB.hill(c, w, h, f, { top: '#456358', bot: '#2b4446', rim: '#8fb39c', tex: 'grass', seed: 5 }); DVAL.strew(R, p, w, f, 9, 150, [2, 14], (X, y, i, Q) => (i % 3 === 1 ? QB.tree(c, X, y, Q(150, 220), { leaf: '#3c5c54', trunk: '#3d3f44' }, i, 'palm') : i % 3 ? DPEN.araucaria(c, X, y, Q(210, 290), { leaf: '#345149', trunk: '#3d3f44' }, i) : DPEN.cycad(c, X, y, Q(84, 124), { leaf: '#456a56', trunk: '#51483f' }, i)));
      DVAL.strew(R, p, w, f, 30, 60, [6, 60], (X, y, i, Q) => QB.fern(c, X, y, Q(30, 56), { leaf: Q.pick(['#3b5c4e', '#476a56']) }, i), 30);
    }) },
    { par: 0.5, w: 2.1, paint: DrawnKit.at(0.02, (c, w, h, R, p) => {
      const f = Brush.ridge(57, w, 512, 10, 3); QB.hill(c, w, h, f, { top: '#36524a', bot: '#1c2e32', rim: '#7ba68c', tex: 'grass', seed: 8 }); DVAL.strew(R, p, w, f, 26, 70, [2, 22], (X, y, i, Q) => (i % 5 === 0 ? QB.mushroom(c, X, y, Q(20, 34), { cap: '#6fa79a' }, i) : i % 5 === 1 ? QB.rock(c, X, y, Q(24, 44), { mid: '#56636a', moss: '#486a58' }, i) : QB.fern(c, X, y, Q(38, 72), { leaf: Q.pick(['#2f4d42', '#3b5c4a']) }, i + 3)));
    }) },
  ],
  live(t, k, at) { if (k === 3 || k === 2) for (let i = 0; i < 16; i++) { const q = at(i * 127 + k * 40, 380 + (i * 53) % 110 + Math.sin(t * 0.8 + i) * 16), a = Math.max(0, Math.sin(t * 1.5 + i * 2.4)); if (!q.on || !a) continue; ctx.fillStyle = `rgba(226,240,160,${0.2 * a})`; circle(q.x, q.y, 5); ctx.fill(); ctx.fillStyle = `rgba(246,248,204,${0.9 * a})`; circle(q.x, q.y, 1.5); ctx.fill(); } },
  front: DVAL.near(['#1f3534', '#28423c', '#1a2e30'], 5, [70, 110]),
});

/* ---------- 14-3: deep in the swamp forest on a hazy golden evening; the mountain smokes behind the trees.
   DINO.shade 0..1: under the thick leaves, where only shafts of light come down. DINO.erupt 0..1: it bursts ---------- */
Backdrop.scene('tarjungle*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#4e7476'], [0.3, '#83a093'], [0.58, '#c9bd87'], [0.78, '#ecd091'], [1, '#e3b573']], { sun: [770, 210, 34, '#f8dc98'], seed: 9 }))(); },
  clouds: { n: 5, y: [70, 190], w: [120, 300], pal: { lite: '#fbefcd', mid: '#dccba2', dark: '#9aa08a' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.6, paint(c, w, h, R, p) { DrawnKit.at(0.46, () => QB.range(c, w, h, { base: 392, amp: 96, n: 9, col: '#98a792', lite: '#c0c4a2', dark: '#7f9288', haze: '#d6c890', seed: 12 }))(); DrawnKit.at(0.3, () => p(w * 0.36, 280, X => DPEN.volcano(c, X, 432, 500, 274, '#85776c', 3, { rim: 44, lava: [[-0.3, 0.42, 0.8], [0.18, 0.62, 0.9], [0.6, 0.3, 0.7]], haze: '#cfc08c', warm: '#f8dca0' })))(); DVAL.haze(c, w, 350, 440, '#d8c98e', 0.9); } },
    { par: 0.12, w: 1.7, paint: DrawnKit.at(0.3, (c, w, h, R, p) => {
      const f = Brush.ridge(14, w, 372, 20, 4); QB.hill(c, w, h, f, { top: '#9cab7c', bot: '#aab27c', rim: '#dcd798', tex: 'grass', seed: 3 }); DVAL.strew(R, p, w, f, 52, 80, [0, 26], (X, y, i, Q) => (i % 4 === 0 ? DPEN.araucaria(c, X, y, Q(90, 150), { leaf: '#839672', trunk: '#7f7c68' }, i) : QB.tree(c, X, y, Q(54, 108), { leaf: Q.pick(['#8a9c74', '#97a676', '#7e9470']), trunk: '#7b7a66' }, i, Q.pick(['palm', 'oak', 'willow'])))); DVAL.haze(c, w, 380, 480, '#d9d09a', 0.55);
      // black pools between the trees, with the light on them
      for (const [u, rx] of [[0.12, 150], [0.45, 210], [0.78, 170]]) p(w * u, 230, X => DPEN.lake(c, X, 470, rx, 16, { top: '#d8cb94', mid: '#8a8a68', low: '#5b5a4c' }, Math.round(u * 10) + 1));
    }) },
    { par: 0.25, w: 1.9, tall: 200, paint: DrawnKit.at(0.18, (c, w, h, R, p) => {
      const f = Brush.ridge(34, w, 420, 18, 3); QB.hill(c, w, h, f, { top: '#8a9a5e', bot: '#6c7f50', rim: '#d5d38e', tex: 'grass', seed: 5 }); DVAL.strew(R, p, w, f, 7, 130, [8, 20], (X, y, i, Q) => { const tw = Q(34, 54); DPEN.giant(c, X, y, tw, 680, { col: Q.pick(['#7c7560', '#857a62', '#746f5c']), seed: i + 3, moss: '#84955c' }); for (const [d, v] of [[1, 0.46], [-1, 0.6]]) if (Q() < 0.8) DPEN.bough(c, X + d * tw * 0.3, y - 680 * v, X + d * Q(110, 170), y - 680 * v - Q(20, 60), tw * 0.34, '#7c7560', { leaf: '#84965e', seed: i * 3 + d, vines: 2, l: 6 }); });
      DVAL.strew(R, p, w, f, 36, 90, [10, 90], (X, y, i, Q) => (i % 4 ? QB.fern(c, X, y, Q(34, 70), { leaf: Q.pick(['#7d9058', '#8c9a5c', '#6d8452']) }, i) : QB.tree(c, X, y, Q(110, 180), { leaf: Q.pick(['#7a8e58', '#6e8553']), trunk: '#6d6652' }, i, 'palm')), 40); DVAL.haze(c, w, 440, 540, '#cfc68a', 0.3);
    }) },
    { par: 0.46, w: 2.1, tall: 260, paint: DrawnKit.at(0.05, (c, w, h, R, p) => {
      const f = Brush.ridge(54, w, 470, 18, 3); QB.hill(c, w, h, f, { top: '#6f8444', bot: '#435636', rim: '#c4c974', tex: 'grass', seed: 8 }); DVAL.strew(R, p, w, f, 5, 220, [10, 22], (X, y, i, Q) => { const tw = Q(64, 98), d = i & 1 ? 1 : -1; DPEN.giant(c, X, y, tw, 820, { col: Q.pick(['#5f4a3a', '#6a5240', '#54453a']), seed: i + 11, vine: i % 2, fungus: i % 2 === 0, moss: '#6c8240' }); DPEN.bough(c, X + d * tw * 0.3, y - 400, X + d * Q(170, 240), y - Q(430, 470), tw * 0.34, '#5f4a3a', { leaf: '#62793e', seed: i + 5, vines: 3, l: 9 }); });
      DVAL.strew(R, p, w, f, 11, 120, [8, 30], (X, y, i, Q) => (i % 3 === 0 ? DPEN.cycad(c, X, y, Q(76, 116), { leaf: '#66803e' }, i + 2) : i % 3 === 1 ? DPEN.horsetail(c, X, y, Q(90, 140), { stem: '#65794a', leaf: '#75893f' }, i) : QB.tree(c, X, y, Q(170, 230), { leaf: '#5f7a3c', trunk: '#5f4a38' }, i, 'palm')), 9);
      DVAL.strew(R, p, w, f, 32, 60, [8, 60], (X, y, i, Q) => (i % 5 ? QB.fern(c, X, y, Q(34, 64), { leaf: Q.pick(['#56703a', '#6c823e', '#4b6436']) }, i) : QB.mushroom(c, X, y, Q(16, 28), { cap: '#b8743f' }, i)), 60);
    }) },
  ],
  liveSky() { ctx.globalAlpha = 0.9; },
  live(t, k, at) {
    const w1 = W * 1.6, dim = DINO.shade || 0;
    if (dim > 0) {
      ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, H * 0.86), A = [0.97, 0.5, 0.46, 0.42][k] || 0; if (k) ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = A * dim; for (const [u, a, b] of [[0, '#22393a', '#5d8580'], [0.55, '#456a66', '#8aaa9a'], [1, '#a9bd9a', '#ccd8ba']]) g.addColorStop(u, k ? b : a); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (k === 1 || k === 3) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const q = at(k === 1 ? 180 + i * 390 : 90 + i * 520, 0); ctx.globalAlpha = dim * (0.62 + Math.sin(t * 0.6 + i * 2) * 0.24) * (k === 1 ? 1 : 0.55); DVAL.shaft(q.x, -10, 46 + i % 2 * 34, H * 0.84, -0.5, '#efe9b4', 0.28); } } ctx.restore();
    }
    if (k === 0) { const q = at(Math.round(w1) * 0.36, 162); if (q.on) { const e = DINO.erupt || 0; DVAL.smoke(t, q.x, q.y, 0.9 + e * 0.5, e > 0.3 ? { lite: '#d9a07a', mid: '#7c6460', dark: '#463e44' } : { lite: '#e4cda0', mid: '#a4977e', dark: '#736d66' }, 'tj' + (e > 0.3 ? 1 : 0), 7, -0.8); if (e > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = e * 0.85; const sg = ctx.createLinearGradient(0, 0, 0, H * 0.8); sg.addColorStop(0, '#7c5058'); sg.addColorStop(0.5, '#d08668'); sg.addColorStop(1, '#eab488'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore(); DPEN.burst(t, q.x, q.y + 4, e, q.s); Lumen.lamp(q.x, q.y - 20, 260, '#ff8a3c', 0.8 * e); } } DVAL.birds(t, 5, 120, 11, 'rgba(58,60,54,0.5)', 1.2); }
    if (k === 1) for (const [u, s, d] of [[0.2, 0.8, 0], [0.62, 1, 2], [0.7, 0.62, 4]]) { const q = at(Math.round(W * 1.7) * u, 398); if (!q.on) continue; const n = Math.sin(t * 0.4 + d) * 7; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); DINO.bronto(ctx, 58 * s, { col: '#93997c', belly: '#c4c096', spot: '#828a70', crest: '#828a70', t: t + d, neck: [[46, -86, 22], [84, -118, 15], [106 + n * 0.5, -166, 11], [128 + n, -206 + n * 0.6, 9.5]] }); ctx.restore(); }
  },
  front: DVAL.near(['#25382a', '#2f4730', '#1f3026'], 5, [62, 108]),
});

/* ---------- 14-2: under the mountain. Stalactites, crystals that hold a light, one shaft of day through a hole in the roof ---------- */
Backdrop.scene('dinocave*', {
  sky(c, w, h, R) { let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#151f2c'); g.addColorStop(0.5, '#24404c'); g.addColorStop(1, '#17242f'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, col] of [[660, 230, 380, '#4f8a88'], [210, 330, 260, '#4a627c'], [880, 420, 240, '#5d5670']]) { g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaOf(col, 0.6)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h); } for (let i = 0; i < 170; i++) { const l = R(60, 260); c.save(); c.translate(R(0, w), R(0, h)); c.rotate(R(-0.5, 0.5)); c.globalAlpha = R(0.08, 0.24); c.drawImage(Quill.stamp(R.pick(['#35525c', '#1c2c38', '#4b6f74', '#2b3f4e']), 1 + i % 4), -l / 2, -l * 0.1, l, l * 0.2); c.restore(); } c.globalAlpha = 1; },
  layers: [
    { par: 0.08, w: 1.6, tall: 200, paint: DrawnKit.at(0.3, (c, w, h, R, p) => {
      for (let i = 0; i < 9; i++) { const x = (i + R()) / 9 * w; p(x, 130, X => DPEN.drip(c, X, h + 20, R(260, 400), R(100, 180), '#4a6a74', i + 3, { cool: '#172430', warm: '#a9d0c4' })); p(x + 90, 130, X => DPEN.drip(c, X, -210, R(60, 210), R(100, 190), '#456370', i + 30, { cool: '#172430', warm: '#a9d0c4' })); }
      for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 100, X => { const y = h - 44, g = c.createRadialGradient(X, y - 20, 0, X, y - 20, 100); g.addColorStop(0, 'rgba(150,214,204,0.34)'); g.addColorStop(1, 'rgba(150,214,204,0)'); c.fillStyle = g; c.fillRect(X - 100, y - 120, 200, 200); DPEN.crystal(c, X, y, 46, '#7fb9b4', i + 2, { stone: '#4a6a74' }); }); } const f = Brush.ridge(8, w, 498, 10, 3); QB.hill(c, w, h, f, { top: '#3f5a64', bot: '#26394a', rim: '#7da09c', seed: 4 });
    }) },
    { par: 0.2, w: 1.8, tall: 220, paint: DrawnKit.at(0.14, (c, w, h, R, p) => {
      // the hole in the roof: a ragged edge of rock with roots hanging in, day behind it
      p(w * 0.42, 280, X => { for (let k = 0; k < 26; k++) { const u = k / 25 * 2 - 1, g = c.createLinearGradient(X, -200, X - 60, 520), a = 0.042 * (1 - u * u * 0.8); g.addColorStop(0, `rgba(236,240,208,${a * 1.5})`); g.addColorStop(0.7, `rgba(206,230,206,${a * 0.6})`); g.addColorStop(1, 'rgba(190,226,206,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X + u * 30 - 26, -190); c.lineTo(X + u * 30 + 34, -190); c.lineTo(X - 30 + u * 130 + 60, 540); c.lineTo(X - 30 + u * 130 - 70, 540); c.fill(); } });
      for (let i = 0; i < 6; i++) { const x = (i + 0.2 + R(0, 0.5)) / 6 * w, W2 = R(80, 140), y = R(210, 330); p(x, 150, X => { DPEN.drip(c, X, h + 30, y - 6, W2 * 1.6, '#39545f', i * 3 + 1, { cool: '#101a26', warm: '#9cc9bf' }); for (const [d, l, q] of [[-0.75, 0.42, 0.5], [0.7, 0.55, 0.6], [1.15, 0.3, 0.4]]) DPEN.drip(c, X + d * W2, -220, -220 + (y + 226) * l, W2 * q, '#324c57', i * 5 + d * 9 | 0, { cool: '#101a26', warm: '#9cc9bf' }); DPEN.drip(c, X, -220, y + 6, W2 * 1.5, '#39545f', i * 3 + 2, { cool: '#101a26', warm: '#9cc9bf' }); }); }
      const col = ['#6fbcb2', '#c07f96', '#8a9cc4'], f = Brush.ridge(10, w, 506, 12, 3); for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w, s = R(44, 72); p(x, 120, X => { const y = f(x) + 8, g = c.createRadialGradient(X, y - 24, 0, X, y - 24, 110); g.addColorStop(0, rgbaOf(col[i % 3], 0.3)); g.addColorStop(1, rgbaOf(col[i % 3], 0)); c.fillStyle = g; c.fillRect(X - 110, y - 134, 220, 220); DPEN.crystal(c, X, y, s, col[i % 3], i + 9, { stone: '#39545f' }); }); } QB.hill(c, w, h, f, { top: '#30474f', bot: '#1c2c38', rim: '#6f9994', seed: 6 });
    }) },
    { par: 0.42, w: 2, tall: 240, paint: DrawnKit.at(0.03, (c, w, h, R, p) => {
      for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w; p(x, 140, X => { if (i % 3) DPEN.drip(c, X, h + 40, R(370, 470), R(120, 200), '#2a3f4a', i + 60, { cool: '#0c141e', warm: '#8abab0' }); DPEN.drip(c, X + 60, -240, R(-40, 110), R(110, 210), '#263a45', i + 80, { cool: '#0c141e', warm: '#8abab0' }); }); } const f = Brush.ridge(12, w, 512, 14, 3); QB.hill(c, w, h, f, { top: '#2b414b', bot: '#121d28', rim: '#7fb0a8', seed: 4 });
      DVAL.strew(R, p, w, f, 9, 80, [4, 14], (X, y, i, Q) => { const s = Q(30, 54), cap = ['#86c4b0', '#c48a5c', '#a896c4'][i % 3]; for (const [d, k] of [[s * 0.7, 0.62], [-s * 0.6, 0.5], [0, 1]]) QB.mushroom(c, X + d, y + Math.abs(d) * 0.08, s * k, { cap }, i); }); DVAL.strew(R, p, w, f, 14, 40, [6, 20], (X, y, i, Q) => QB.rock(c, X, y, Q(18, 40), { mid: '#3c535c' }, i), 20);
    }) },
  ],
  live(t, k, at) { if (k === 1) { for (let i = 0; i < 12; i++) { const a = t * 0.3 + i * 2.1, x = (i * 173 + Math.sin(a) * 40) % W, y = 130 + (i * 71) % 330 + Math.cos(a * 1.3) * 26, u = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); ctx.fillStyle = `rgba(222,240,190,${0.12 * u})`; circle(x, y, 7); ctx.fill(); ctx.fillStyle = `rgba(240,248,212,${0.85 * u})`; circle(x, y, 1.6); ctx.fill(); } } },
});

/* ---------- 14-2: the storm. Needles of wet rock, a slate sky with the light inside it, waterspouts ---------- */
Backdrop.scene('dinostorm*', {
  sky(c, w, h) { DrawnKit.pure(() => { QB.sky(c, w, h, [[0, '#2b3542'], [0.35, '#4f5d6a'], [0.62, '#87908f'], [0.8, '#c8b88e'], [1, '#928b7c']], { seed: 5 }); const pal = { lite: '#98a0a4', mid: '#667079', dark: '#37424e' }; for (const [x, y, s, q] of [[120, 60, 520, 3], [560, 20, 640, 8], [900, 110, 480, 5], [340, 150, 420, 11]]) DPEN.cumulus(c, x, y, s, pal, q); })(); },
  liveSky: DPEN.drift('storm', { n: 7, y: [60, 236], w: [260, 520], pal: { lite: '#a3a9ab', mid: '#6b757d', dark: '#38434f' }, speed: 26, par: 0.05 }),
  layers: [
    { par: 0.07, w: 1.6, tall: 120, paint: DrawnKit.at(0.44, (c, w, h, R, p) => { for (let i = 0; i < 9; i++) p((i + R()) / 9 * w, 110, X => DPEN.pillar(c, X, h + 20, R(170, 350), R(44, 84), '#8a8f8d', i + 2, { green: '#87917c', haze: ['#a3a498', 320, 470, 0.85] })); QB.hill(c, w, h, Brush.ridge(4, w, 440, 20, 3), { top: '#8f9490', bot: '#9a9b92', rim: '#c4c1aa', seed: 3 }); }) },
    { par: 0.17, w: 1.8, tall: 200, paint: DrawnKit.at(0.22, (c, w, h, R, p) => {
      for (let i = 0; i < 6; i++) p((i + R(0.1, 0.8)) / 6 * w, 170, X => { DPEN.pillar(c, X + 58, h + 20, R(260, 360), R(40, 60), '#737a79', i + 50, { green: '#6f7c64', haze: ['#8b9190', 380, 500, 0.7] }); DPEN.pillar(c, X, h + 20, R(90, 280), R(66, 110), '#6d7473', i + 20, { green: '#6b7860', treeS: 1.4, haze: ['#8b9190', 380, 500, 0.7] }); }); const f = Brush.ridge(9, w, 470, 18, 3); QB.hill(c, w, h, f, { top: '#64726c', bot: '#6c7672', rim: '#a3a894', tex: 'grass', seed: 6 });
      DVAL.strew(R, p, w, f, 26, 60, [0, 14], (X, y, i, Q) => QB.tree(c, X, y, Q(36, 72), { leaf: '#53665e', trunk: '#4a4d4c' }, i, i % 3 ? 'palm' : 'oak'));
    }) },
    { par: 0.36, w: 2, tall: 160, paint: DrawnKit.at(0.07, (c, w, h, R, p) => {
      for (let i = 0; i < 5; i++) p((i + R(0.1, 0.8)) / 5 * w, 190, X => { DPEN.pillar(c, X - 80, h + 20, R(330, 430), R(60, 90), '#545c5b', i + 70, { green: '#526048' }); DPEN.pillar(c, X, h + 20, R(150, 330), R(90, 140), '#50585a', i + 40, { green: '#526048', treeS: 1.8 }); }); const f = Brush.ridge(29, w, 508, 14, 3); QB.hill(c, w, h, f, { top: '#435348', bot: '#28332f', rim: '#8a977e', tex: 'grass', seed: 8 });
      DVAL.strew(R, p, w, f, 20, 80, [2, 16], (X, y, i, Q) => (i % 4 === 0 ? DPEN.cycad(c, X, y, Q(54, 84), { leaf: '#4c6148' }, i) : i % 4 === 1 ? DPEN.araucaria(c, X, y, Q(110, 170), { leaf: '#3c5042', trunk: '#454440' }, i) : QB.tree(c, X, y, Q(64, 110), { leaf: '#41564a', trunk: '#3f403e' }, i, i % 2 ? 'palm' : 'oak')));
    }) },
  ],
  live(t, k, at) {
    if (k === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const n = Math.floor(t / 1.9 + i * 0.27), u = (t / 1.9 + i * 0.27) % 1, a = Math.max(0, Math.sin(u * 9.4)) * (u < 0.67 ? 1 - u : 0); if (a < 0.02) continue; const x = hash(n * 13 + i * 5) % W, y = 60 + hash(n * 3 + i) % 130, g = ctx.createRadialGradient(x, y, 0, x, y, 170); g.addColorStop(0, `rgba(214,220,226,${0.4 * a})`); g.addColorStop(1, 'rgba(170,184,206,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 0.6); ctx.translate(-x, -y); ctx.fillRect(x - 170, y - 170, 340, 340); ctx.restore(); } ctx.restore(); const n = Math.floor(t / 2.7), u = (t / 2.7) % 1, x = (hash(n * 7 + 3) % 860) + 50; if (u < 0.09) { ctx.globalAlpha = 1 - u / 0.09; DINO.bolt(ctx, x, 60, x + (n % 5 - 2) * 26, 420, n + 1, 2.2); ctx.globalAlpha = 1; } }
    // (behind the needles of rock, from the plain up into the clouds)
    if (k === 0) for (const [u, sz, ph] of [[0.24, 1.2, 0], [0.71, 1.05, 3]]) { const q = at(Math.round(W * 1.6) * u + Math.sin(t * 0.13 + ph) * 60, 482); if (q.x > -200 && q.x < W + 200) DPEN.spout(t + ph, q.x, q.y, sz * q.s); }
    if (k === 2) { ctx.strokeStyle = 'rgba(216,220,214,0.34)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 90; i++) { const v = 0.8 + (i % 5) * 0.12, u = (t * v * 1.5 + i * 0.137) % 1, x = ((i * 97 + 700 - u * 260) % 1100 + 1100) % 1100 - 40, y = u * 620 - 50, l = 0.7 + (i % 4) * 0.25; ctx.moveTo(x, y); ctx.lineTo(x - 9 * l, y + 25 * l); } ctx.stroke(); }
  },
});
// a waterspout: a funnel painted once with the turn of the water in it, bent by the wind slice by slice, spray at its foot
DPEN.spout = (t, x, y, s) => {
  const hh = 380, sp = [0, 1, 2].map(v => DPEN.pic('spout' + v, [-100, -hh, 100, 8], c => { const half = u => 7 + 60 * u * u * u + 15 * u, P = Quill.path(g => { for (let i = 0; i <= 20; i++) g.lineTo(-half(i / 20), -hh * i / 20); for (let i = 20; i >= 0; i--) g.lineTo(half(i / 20), -hh * i / 20); g.closePath(); }), c2 = Quill.cut(c, P), g = c2.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#3e4a54'); g.addColorStop(0.55, '#6d7a80'); g.addColorStop(0.8, '#9aa3a2'); g.addColorStop(1, '#5c686e'); c2.fillStyle = g; c2.fillRect(-100, -hh, 200, hh + 8); const A = [], B = []; for (let i = 0; i < 74; i++) { const u = (i + v / 3) / 74, w = half(u), a = i * 2.4 + v * 2.1, q = []; for (let j = 0; j <= 6; j++) { const b = a + j * 0.32; q.push(Math.sin(b) * w, -hh * u - Math.cos(b) * w * 0.16 - j * 1.6); } (i % 3 ? A : B).push(q); } Quill.lines(c2, A, 1.5, 'rgba(34,42,50,0.6)', { smooth: true, a: 0.3, b: 0.4 }); Quill.lines(c2, B, 2.4, 'rgba(222,226,220,0.6)', { smooth: true, a: 0.3, b: 0.4 }); Quill.glue(c2); for (const d of [-1, 1]) { const q = []; for (let i = 0; i <= 20; i++) q.push(d * half(i / 20), -hh * i / 20); Quill.line(c, q, 1.6, 'rgba(30,38,48,0.75)', { wob: 1.6, seed: v * 3 + d, a: 0.2, b: 0.2 }); } c.globalCompositeOperation = 'source-atop'; const d = c.createLinearGradient(0, -hh * 0.8, 0, -hh * 0.5); d.addColorStop(0, 'rgba(50,61,73,1)'); d.addColorStop(0.35, 'rgba(50,61,73,0.8)'); d.addColorStop(1, 'rgba(50,61,73,0)'); c.fillStyle = d; c.fillRect(-100, -hh, 200, hh * 0.5); /* (the shade of its cloud) */ c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, -hh, 0, -hh * 0.74); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = f; c.fillRect(-100, -hh, 200, hh * 0.26); c.globalCompositeOperation = 'source-over'; }, 1.4))[Math.floor(t * 9) % 3], cap = DPEN.pic('spoutcap', [-172, -146, 172, 40], c => DPEN.cumulus(c, 0, 0, 236, { lite: '#8b9399', mid: '#59646d', dark: '#323d49' }, 24), 1.6); if (sp.width < 9) return; // (both asked for before that, so that the background painters hear of both)
  const m = 96, sh = hh / m, k = sp.height / (hh + 8), sx = sp.width / 200; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < m; i++) { const v = i / m, dx = Math.sin(v * 3.4 + t * 0.9) * 34 * v + Math.sin(v * 9 - t * 3) * 4; ctx.drawImage(sp, 0, (hh - sh * (i + 1)) * k, sp.width, sh * k + 1, -100 + dx, -sh * (i + 1), 200, sh + 0.8); }
  // it grows out of a cloud of its own, which hides its upper end
  { const v = 0.84, dx = Math.sin(v * 3.4 + t * 0.9) * 34 * v + Math.sin(v * 9 - t * 3) * 4; blitSprite(cap, dx, -hh * v + 14); }
  for (let i = 0; i < 14; i++) { const a = t * (2.6 + (i % 4) * 0.5) + i * 1.7, w = 30 + (i * 13) % 46, l = 22 + i % 3 * 12; ctx.globalAlpha = 0.6; ctx.save(); ctx.translate(Math.cos(a) * w, -8 - ((i * 23) % 40) + Math.sin(a) * 8); ctx.rotate(Math.sin(a) * 0.4); ctx.drawImage(Quill.stamp(i % 3 ? '#c9cfc9' : '#7f8a8e', 1 + i % 4), -l / 2, -l * 0.2, l, l * 0.4); ctx.restore(); } ctx.globalAlpha = 1; ctx.restore();
};

/* ---------- 14-2: down the throat of the volcano. Walls that glow in their cracks, falls of lava out of clefts ---------- */
Backdrop.scene('dinocrater*', {
  sky(c, w, h, R) { let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2d1a22'); g.addColorStop(0.45, '#5a2e2c'); g.addColorStop(0.8, '#a8492c'); g.addColorStop(1, '#e09048'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { const l = R(60, 240), y = R(0, h); c.save(); c.translate(R(0, w), y); c.rotate(R(-0.4, 0.4)); c.globalAlpha = R(0.08, 0.26); c.drawImage(Quill.stamp(y > h * 0.6 ? R.pick(['#e39a4e', '#c0582e', '#8a3a28']) : R.pick(['#3d2228', '#6b3630', '#221419']), 1 + i % 4), -l / 2, -l * 0.1, l, l * 0.2); c.restore(); } c.globalAlpha = 1; },
  layers: [
    { par: 0.1, w: 1.5, tall: 500, paint: DrawnKit.at(0.2, (c, w, h, R, p) => {
      for (let i = 0; i < 10; i++) { const x = (i + R()) / 10 * w; p(x, 150, X => DPEN.spire(c, X, h + 30, R(-120, 260), R(150, 260), '#6d3f3a', i + 1, { warm: '#f0a45c', cool: '#22131c', haze: ['#c05a30', 330, 560, 0.7] })); }
      // each fall comes out of a cleft with a lip of rock and drops into the glow
      for (let i = 0; i < 4; i++) { const x = (i + 0.5 + R(-0.2, 0.2)) / 4 * w, W2 = R(16, 30), y0 = R(-300, 60); p(x, 90, X => { const L = DPEN.shape([[X - W2 * 2.6, y0 - 34], [X - W2 * 1.2, y0 - 62], [X + W2 * 1.4, y0 - 58], [X + W2 * 2.7, y0 - 30], [X + W2 * 2.1, y0 + 26], [X + W2 * 0.9, y0 + 10], [X - W2 * 0.8, y0 + 12], [X - W2 * 2.2, y0 + 30]]); DPEN.rock(c, L, '#5f3532', { warm: '#f0a45c', cool: '#22131c', seed: i + 3, round: 1 }); const M = Quill.path(g => g.ellipse(X, y0 - 8, W2 * 1.05, W2 * 0.8, 0, 0, 6.3)); Quill.fill(c, M, '#2a1418'); DPEN.lavaFall(c, X, y0 - 8, h + 10, W2, i); }); }
    }) },
    { par: 0.26, w: 1.8, tall: 500, paint: DrawnKit.at(0.05, (c, w, h, R, p) => {
      for (let i = 0; i < 8; i++) { const x = (i + R(0.1, 0.9)) / 8 * w; p(x, 180, X => { if (i % 2) DPEN.spire(c, X + 70, -510, R(-200, 60), R(130, 240), '#3f2529', i + 31, { warm: '#e08a4c', cool: '#160c14' }); DPEN.spire(c, X, h + 30, R(180, 380), R(140, 260), '#46282a', i + 11, { warm: '#f0934c', cool: '#170d14', over: g => { const S = []; for (let j = 0; j < 3; j++) { let x2 = X + R(-40, 40), y2 = R(300, 420); const q = [x2, y2]; for (let z = 0; z < 5; z++) q.push(x2 += R(-20, 20), y2 += R(16, 38)); S.push(q); } for (const q of S) DPEN.lavaLine(g, q, 4.4, '#1c0e12'); } }); }); }
      const g = c.createLinearGradient(0, 430, 0, h); g.addColorStop(0, 'rgba(230,130,60,0)'); g.addColorStop(1, 'rgba(240,164,84,0.72)'); c.fillStyle = g; c.fillRect(0, 430, w, h - 430);
    }) },
  ],
  live(t, k) { if (k === 1) DVAL.embers(t, 40, [255, 160, 76]); },
});
// a fall of lava painted into a wall from (x, y0) down to y1: a crusted skin torn into plates, brighter in the middle
DPEN.lavaFall = (c, x, y0, y1, w, seed = 1) => {
  const R = Brush.rng(seed + 3), h = y1 - y0, half = v => w * (0.72 + 0.34 * v), P = Quill.path(g => { const n = Math.max(6, Math.round(h / 40)); for (let i = 0; i <= n; i++) g.lineTo(x - half(i / n) + R(-1.6, 1.6), y0 + h * i / n); for (let i = n; i >= 0; i--) g.lineTo(x + half(i / n) + R(-1.6, 1.6), y0 + h * i / n); g.closePath(); }), gl = c.createLinearGradient(x - w * 3, 0, x + w * 3, 0); gl.addColorStop(0, 'rgba(240,120,50,0)'); gl.addColorStop(0.5, 'rgba(240,130,60,0.4)'); gl.addColorStop(1, 'rgba(240,120,50,0)'); c.fillStyle = gl; c.fillRect(x - w * 3, y0 + 8, w * 6, h);
  const c2 = Quill.cut(c, P), g = c2.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#a83a1e'); g.addColorStop(0.3, '#e4722c'); g.addColorStop(0.55, '#ffcb70'); g.addColorStop(0.8, '#ec8232'); g.addColorStop(1, '#b0401f'); c2.fillStyle = g; c2.fillRect(x - w * 2, y0 - 4, w * 4, h + 8); const A = [], B = []; for (let i = 0; i < h / 9; i++) { const k = R(-0.95, 0.95), y = y0 + R(0, 1) * h, l = R(14, 60); (i % 3 ? A : B).push([x + k * half((y - y0) / h), y, x + k * half((y - y0) / h) + R(-2, 2), y + l * 0.5, x + k * half((y - y0) / h), y + l]); } Quill.lines(c2, A, 1.8, 'rgba(110,34,20,0.6)', { wob: 0.4, seed, a: 0.2, b: 0.5 }); Quill.lines(c2, B, 2.4, 'rgba(255,236,170,0.75)', { wob: 0.4, seed: seed + 2, a: 0.2, b: 0.5 }); Quill.glue(c2); Quill.ink(c, P, 1.6, '#3a1614', { seed, wob: 0.4 });
};

/* ---------- 14-2's end: above the clouds at dusk, the last peaks like islands ---------- */
Backdrop.scene('dinodusk*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#46567c'], [0.28, '#7d7a94'], [0.52, '#c9948c'], [0.72, '#ecb884'], [0.86, '#f6dba0'], [1, '#efc48e']], { sun: [660, 372, 38, '#fbe6ae'], stars: 60, seed: 4 }))(); },
  liveSky: DPEN.drift('dusk', { n: 6, y: [70, 250], w: [160, 380], pal: { lite: '#fadfc0', mid: '#d3a59c', dark: '#8f7c92' }, speed: 9, par: 0.03 }),
  layers: [
    { par: 0.06, w: 1.6, tall: 60, paint: DrawnKit.at(0.34, (c, w, h, R, p) => {
      for (const [u, s, q] of [[0.18, 300, 4], [0.52, 190, 7], [0.82, 250, 2]]) p(w * u, 240, X => (q === 4 ? DPEN.volcano(c, X, h + 10, s * 1.5, s + 10, '#85727c', 3, { rim: 24, lava: [[0.1, 0.3, 0.6]], warm: '#f8cf9c' }) : DrawnKit.alp(c, X, h + 10, s * 1.7, s + 10, q, { col: '#94818c', dark: '#6d6278', lite: '#d3aa98', snow: '#f8e6cc', haze: '#d9a99c', spurs: 9, crags: 18, snowTo: 0.4 })));
      const pal = { lite: '#fbe3c6', mid: '#dcaea2', dark: '#a28a9c' }; for (let i = 0; i < 16; i++) { const x = (i + R()) / 16 * w; p(x, 230, X => QB.cloud(c, X, 452 + R(-12, 18), R(180, 300), pal, i + 1)); } c.fillStyle = '#cf9f98'; c.fillRect(0, 478, w, 80); Quill.dabs(c, [0, 470, w, 70], ['#dcaea2', '#c0929a', '#efc8a8'], 60, { size: [80, 240], a: 0.4, turn: 0.04, seed: 4 });
    }) },
    { par: 0.18, w: 1.8, tall: 120, paint: DrawnKit.at(0.16, (c, w, h, R, p) => {
      for (const [u, top, q, tw] of [[0.3, 270, 5, 190], [0.78, 330, 9, 150]]) p(w * u, 230, X => DPEN.bluff(c, X, h + 40, tw, h + 40 - top, '#75697a', q, { green: '#6c7466', falls: q === 5 ? [0.3] : [], warm: '#f6c890', cool: '#2f2c44', treeS: 1.7, water: { lite: '#f8e6d0', mid: '#c0aeb4' } }));
      const pal = { lite: '#fcead0', mid: '#e6b8a4', dark: '#ae92a2' }; for (let i = 0; i < 18; i++) { const x = (i + R()) / 18 * w; p(x, 280, X => QB.cloud(c, X, 486 + R(-12, 18), R(220, 360), pal, i + 21)); } c.fillStyle = '#dcaea0'; c.fillRect(0, 510, w, 50); Quill.dabs(c, [0, 502, w, 40], ['#e6b8a4', '#cda0a0', '#f3d0b0'], 40, { size: [80, 240], a: 0.4, turn: 0.04, seed: 6 });
    }) },
    { par: 0.4, w: 2.1, paint: DrawnKit.at(0.05, (c, w, h, R, p) => { const pal = { lite: '#fdf0d8', mid: '#efc6aa', dark: '#ba9aa4' }; for (let i = 0; i < 17; i++) { const x = (i + R()) / 17 * w; p(x, 330, X => QB.cloud(c, X, 534 + R(-8, 20), R(260, 420), pal, i + 41)); } }) },
  ],
  live(t, k) { if (k === 0) DVAL.birds(t, 6, 150, 22, 'rgba(66,54,70,0.6)', 1.7); },
});

/* ---------- 14-4: a hall of giant trees, early light between the trunks ---------- */
Backdrop.scene('dinowood*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#6d9088'], [0.34, '#a3b795'], [0.66, '#e3dda4'], [1, '#f3e8bc']], { sun: [690, 150, 58, '#fbf2cc'], seed: 61 }))(); },
  layers: [
    { par: 0.06, w: 1.6, tall: 160, paint: DrawnKit.at(0.58, (c, w, h, R, p) => { const f = Brush.ridge(3, w, 436, 14, 3); QB.hill(c, w, h, f, { top: '#bcc598', bot: '#ced2a2', rim: '#efeac0', seed: 3 }); DVAL.strew(R, p, w, f, 17, 90, [2, 24], (X, y, i, Q) => DPEN.giant(c, X, y, Q(24, 54), 640, { col: Q.pick(['#aca88a', '#b4ad8c', '#a3a288']), seed: i + 50, moss: '#aebb8a', knot: 0 })); DVAL.haze(c, w, 300, 470, '#dfdca8', 0.7); }) },
    { par: 0.14, w: 1.8, tall: 200, paint: DrawnKit.at(0.34, (c, w, h, R, p) => {
      const f = Brush.ridge(14, w, 450, 16, 3); QB.hill(c, w, h, f, { top: '#a3b07a', bot: '#93a56c', rim: '#e0dfa0', tex: 'grass', seed: 5 }); p(w * 0.4, 190, X => DPEN.farBronto(c, X, f(w * 0.4) + 14, 92, '#929a80', 0, 0)); DVAL.strew(R, p, w, f, 9, 150, [8, 24], (X, y, i, Q) => { const tw = Q(54, 88); DPEN.giant(c, X, y, tw, 710, { col: Q.pick(['#94826a', '#8b7d68', '#9c876c']), seed: i + 3, moss: '#98a86a' }); if (i % 2) DPEN.bough(c, X + tw * 0.3, y - 440, X + Q(110, 160), y - Q(470, 500), tw * 0.26, '#94826a', { leaf: '#9cab70', seed: i, vines: 1, l: 6 }); });
      DVAL.strew(R, p, w, f, 44, 60, [6, 70], (X, y, i, Q) => QB.fern(c, X, y, Q(26, 54), { leaf: Q.pick(['#93a566', '#a3b070', '#83985e']) }, i), 30); DVAL.haze(c, w, 400, 540, '#e0dc9c', 0.4);
    }) },
    { par: 0.3, w: 2, tall: 420, paint: DrawnKit.at(0.14, (c, w, h, R, p) => {
      const f = Brush.ridge(34, w, 476, 18, 3); QB.hill(c, w, h, f, { top: '#8a9c54', bot: '#5f7845', rim: '#d9da8a', tex: 'grass', seed: 8 }); DVAL.strew(R, p, w, f, 6, 240, [10, 22], (X, y, i, Q) => { const tw = Q(92, 138), d = i & 1 ? 1 : -1; DPEN.giant(c, X, y, tw, 990, { col: Q.pick(['#8a6550', '#7e5b48', '#936c54']), seed: i + 21, vine: i % 3 === 0, fungus: 1, moss: '#7e9148' }); for (const [e, v] of [[d, 0.5], [-d, 0.68]]) DPEN.bough(c, X + e * tw * 0.3, y - 990 * v, X + e * Q(170, 230), y - 990 * v - Q(30, 60), tw * 0.24, '#7e5b48', { leaf: '#7d9048', seed: i * 2 + e, vines: 2, l: 9 }); });
      DVAL.strew(R, p, w, f, 38, 70, [6, 60], (X, y, i, Q) => (i % 6 ? QB.fern(c, X, y, Q(36, 74), { leaf: Q.pick(['#74894a', '#879650', '#647c44']) }, i) : QB.mushroom(c, X, y, Q(24, 44), { cap: '#b8703f' }, i)), 50);
    }) },
    { par: 0.54, w: 2.2, tall: 520, paint: DrawnKit.at(0.03, (c, w, h, R, p) => {
      const f = Brush.ridge(55, w, 512, 12, 3); QB.hill(c, w, h, f, { top: '#66803c', bot: '#374e30', rim: '#bfc96c', tex: 'grass', seed: 9 }); DVAL.strew(R, p, w, f, 3, 300, [12, 20], (X, y, i, Q) => { const tw = Q(130, 170); DPEN.giant(c, X, y, tw, 1150, { col: Q.pick(['#5f4336', '#6b4c3c']), seed: i + 41, vine: 1, fungus: 1, moss: '#667c3a' }); }); DVAL.strew(R, p, w, f, 26, 90, [4, 24], (X, y, i, Q) => (i % 6 === 0 ? DPEN.cycad(c, X, y, Q(84, 114), { leaf: '#5f783a' }, i) : QB.fern(c, X, y, Q(46, 88), { leaf: Q.pick(['#526c36', '#677e3c', '#465e32']) }, i + 3)), 70);
    }) },
  ],
  live(t, k) {
    if (k === 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = ((i * 210 - (G.camX || 0) * 0.1) % (W + 400) + W + 400) % (W + 400) - 120; DVAL.shaft(x, -10, 70, 480, -0.34, '#fbf0c0', 0.1 + 0.035 * Math.sin(t * 0.5 + i * 2)); } ctx.restore(); }
    if (k === 2) for (let i = 0; i < 14; i++) { const u = (t * 0.05 + i * 0.137) % 1, x = ((i * 97 + Math.sin(t * 0.7 + i) * 26 - (G.camX || 0) * 0.3) % W + W) % W; ctx.fillStyle = ['#c9a448', '#a9ad58', '#bd7f45'][i % 3]; ctx.beginPath(); QB.leafTo(ctx, x, u * (H + 40) - 20, 9, t * 1.4 + i, 0.4); ctx.fill(); }
  },
  front: DVAL.near(['#33492c', '#3f5832', '#2a3f28'], 5, [70, 116]),
});

/* ---------- 14-4: an age of ice. Glaciers, firs, mammoths on the march, the northern lights ---------- */
Backdrop.scene('dinofrost*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#263a58'], [0.32, '#54748c'], [0.6, '#98b5bc'], [0.82, '#e6cdb8'], [1, '#f1dcbc']], { stars: 90, sun: [250, 330, 32, '#fbeed0'], seed: 71 }))(); },
  layers: [
    { par: 0.05, w: 1.6, tall: 80, paint: DrawnKit.at(0.36, (c, w, h, R, p) => { const F = { col: '#8ea3b2', dark: '#6b8398', lite: '#c9d3d3', snow: '#fbf8ee', haze: '#d3d3cc', spurs: 9, crags: 22, snowTo: 0.5 }; for (const [u, ww, hh, s] of [[0.1, 430, 250, 3], [0.34, 380, 200, 5], [0.58, 480, 300, 7], [0.84, 420, 240, 9]]) p(u * w, ww, X => DrawnKit.alp(c, X, 446, ww, hh, s, F)); DVAL.haze(c, w, 370, 460, '#d9d6cc', 0.95); }) },
    { par: 0.13, w: 1.8, tall: 80, paint: DrawnKit.at(0.24, (c, w, h, R, p) => {
      for (const [u, W2, H2, s] of [[0.14, 260, 210, 4], [0.33, 170, 140, 6], [0.58, 330, 250, 8], [0.86, 230, 170, 10]]) p(w * u, 230, X => { DPEN.berg(c, X + W2 * 0.3, 472, W2 * 0.6, H2 * 0.66, '#a4bfc4', s + 1); DPEN.berg(c, X - W2 * 0.08, 472, W2 * 0.8, H2, '#a4bfc4', s); });
      const f = Brush.ridge(73, w, 446, 14, 3); QB.hill(c, w, h, f, { top: '#dfe4df', bot: '#bccdd0', rim: '#fbf8ec', tex: 'snow', seed: 3 }); DVAL.strew(R, p, w, f, 48, 40, [2, 60], (X, y, i, Q) => QB.tree(c, X, y, Q(46, 92), { leaf: Q.pick(['#64807c', '#6f8a84', '#587570']), trunk: '#5c5c5a', snow: '#f1efe4' }, i, 'pine')); DVAL.haze(c, w, 450, 540, '#dfe0d6', 0.4);
    }) },
    { par: 0.29, w: 2, tall: 80, paint: DrawnKit.at(0.1, (c, w, h, R, p) => {
      const f = Brush.ridge(75, w, 484, 18, 3); for (const u of [0.3, 0.74]) p(w * u, 170, X => { DPEN.berg(c, X + 60, f(w * u) + 14, 100, 110, '#86adb8', Math.round(u * 77)); DPEN.berg(c, X - 14, f(w * u) + 14, 140, 190, '#86adb8', Math.round(u * 70)); }); QB.hill(c, w, h, f, { top: '#ebece2', bot: '#b0c5cc', rim: '#fffcf0', tex: 'snow', seed: 5 });
      DVAL.strew(R, p, w, f, 20, 100, [4, 24], (X, y, i, Q) => { if (Math.abs(X / w - 0.3) < 0.05 || Math.abs(X / w - 0.74) < 0.05) return; QB.tree(c, X, y, Q(120, 210), { leaf: Q.pick(['#45635e', '#4e6e66', '#3c5854']), trunk: '#4d443e', snow: '#f6f4e8' }, i + 50, 'pine'); });
    }) },
    { par: 0.52, w: 2.1, tall: 80, paint: DrawnKit.at(0.02, (c, w, h, R, p) => {
      const f = Brush.ridge(77, w, 516, 12, 3); QB.hill(c, w, h, f, { top: '#e6ebe6', bot: '#8facba', rim: '#fffdf4', tex: 'snow', seed: 8 }); DVAL.strew(R, p, w, f, 8, 160, [4, 14], (X, y, i, Q) => (i % 4 === 3 ? DPEN.berg(c, X, y, 130, 130, '#7aa5b4', i) : QB.tree(c, X, y, Q(210, 310), { leaf: Q.pick(['#33504c', '#3b5a54']), trunk: '#433832', snow: '#f8f6ea' }, i + 80, 'pine')));
      DVAL.strew(R, p, w, f, 12, 60, [6, 18], (X, y, i, Q) => { const s = Q(26, 50); QB.rock(c, X, y, s, { mid: '#7f8a90' }, i); const P = DPEN.shape([[X - s * 0.4, y - s * 0.3], [X - s * 0.16, y - s * 0.6], [X + s * 0.2, y - s * 0.58], [X + s * 0.44, y - s * 0.28], [X + s * 0.2, y - s * 0.3], [X, y - s * 0.38], [X - s * 0.2, y - s * 0.26]]); Quill.fill(c, P, '#f6f4ea'); Quill.ink(c, P, 0.9, '#5d6d78', { seed: i }); }, 30);
    }) },
  ],
  live(t, k, at) {
    if (k === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let b = 0; b < 3; b++) for (let i = 0; i < W / 8; i++) { const x = i * 8, y = 70 + b * 34 + Math.sin(x * 0.007 + t * 0.35 + b * 2) * 30 + Math.sin(x * 0.02 - t * 0.5 + b) * 12, a = (0.09 + 0.08 * Math.sin(x * 0.012 + t * 0.6 + b * 3)) * (1 - b * 0.2) * (0.8 + 0.2 * Math.sin(x * 0.11 + t)), g = ctx.createLinearGradient(0, y - 74, 0, y + 24); g.addColorStop(0, 'rgba(120,150,190,0)'); g.addColorStop(0.7, (b === 1 ? 'rgba(150,150,206,' : 'rgba(130,216,176,') + Math.max(0, a) + ')'); g.addColorStop(1, 'rgba(120,210,180,0)'); ctx.fillStyle = g; ctx.fillRect(x, y - 74, 8, 98); } ctx.restore(); }
    if (k === 1) { const w = Math.round(W * 1.8), f = Brush.ridge(73, w, 446, 14, 3); for (let i = 0; i < 3; i++) { const x = (900 + i * 120 + t * 7) % w, q = at(x, f(x) + 38 + (i % 2) * 6), s = [0.44, 0.36, 0.24][i] * q.s; if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(s, s); DINO.mammoth(ctx, { run: t * 2.2 + i * 2, col: '#76706c', t: t + i, z: s }); ctx.restore(); } }
    if (k === 3) for (let i = 0; i < 60; i++) { const sp = 40 + (i * 37) % 60, x = ((i * 71 - t * sp * 0.8 - (G.camX || 0) * (0.5 + (i % 4) * 0.12)) % W + W) % W, y = (i * 53 + t * sp) % H; ctx.fillStyle = 'rgba(255,253,244,' + (0.4 + (i % 5) * 0.12) + ')'; circle(x, y, 1.1 + (i % 4) * 0.6); ctx.fill(); }
  },
  front: [{ par: 1.5, w: 2.9, blur: 2.2, paint: DrawnKit.pure((c, w, h, R, p) => { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 170, X => { const rx = R(90, 140), ry = R(34, 56), P = DPEN.shape([[X - rx, h + 20], [X - rx * 0.6, h - ry * 0.5], [X, h + 14 - ry], [X + rx * 0.6, h - ry * 0.4], [X + rx, h + 20]]); Quill.fill(c, P, '#e3e8e3'); Quill.ink(c, P, 2, '#7f949e', { seed: i }); }); } }) }],
});

/* ---------- 14-4's last race: the volcano at night. Rivers of fire, black trees, sparks ---------- */
Backdrop.scene('dinoember*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#191a2a'], [0.3, '#3a2a3a'], [0.56, '#7a4040'], [0.78, '#c46c42'], [1, '#e6a860']], { stars: 80, seed: 81 }))(); },
  liveSky: DPEN.drift('ember', { n: 8, y: [60, 200], w: [220, 480], pal: { lite: '#b06a5c', mid: '#5c3f48', dark: '#292232' }, speed: 9, par: 0.03 }),
  layers: [
    { par: 0.05, w: 1.6, tall: 80, paint(c, w, h, R, p) { DrawnKit.at(0.3, () => QB.range(c, w, h, { base: 440, amp: 110, n: 10, col: '#6b444c', lite: '#a3625a', dark: '#45303e', haze: '#c4744c', seed: 82 }))(); DrawnKit.at(0.14, () => p(w * 0.62, 440, X => DPEN.volcano(c, X, 474, 830, 366, '#4c3238', 7, { rim: 74, lava: [[-0.36, 0.95, 1.1], [0.06, 1, 1.3], [0.46, 0.96, 1], [-0.62, 0.5, 0.7]], haze: '#a8583c', warm: '#e89a5c' })))(); DVAL.haze(c, w, 410, 490, '#c06e46', 0.75); } },
    { par: 0.14, w: 1.8, paint: DrawnKit.at(0.16, (c, w, h, R, p) => {
      const f = Brush.ridge(84, w, 446, 16, 3); QB.hill(c, w, h, f, { top: '#7a4a44', bot: '#8f5140', rim: '#eaa060', tex: 'sand', seed: 3 }); p(w * 0.3, 330, X => { DPEN.lake(c, X, 500, 300, 22, { top: '#ffdc8c', mid: '#ee8a3a', low: '#b8452a' }, 4); const P = []; for (let i = 0; i < 26; i++) { const x = X + R(-250, 240), y = 500 + R(-14, 14); P.push([x, y, x + R(10, 30), y + R(-1, 1)]); } Quill.lines(c, P, 3, 'rgba(74,28,24,0.7)', { wob: 0.6 }); });
      DVAL.strew(R, p, w, f, 34, 70, [0, 16], (X, y, i, Q) => (i % 4 === 0 ? DPEN.araucaria(c, X, y, Q(80, 130), { leaf: '#4a3238', trunk: '#33242a' }, i) : QB.tree(c, X, y, Q(46, 100), { leaf: Q.pick(['#54363c', '#603c3c', '#482f38']), trunk: '#33242a' }, i, i % 3 ? 'palm' : 'oak')));
    }) },
    { par: 0.3, w: 1.9, tall: 60, paint: DrawnKit.at(0.06, (c, w, h, R, p) => {
      const f = Brush.ridge(85, w, 484, 16, 3); QB.hill(c, w, h, f, { top: '#57363a', bot: '#38242c', rim: '#e28a4c', tex: 'sand', seed: 5 }); DVAL.strew(R, p, w, f, 9, 160, [4, 18], (X, y, i, Q) => (i % 3 === 0 ? QB.tree(c, X, y, Q(160, 230), { leaf: '#3f2a32', trunk: '#291c22' }, i, 'palm') : i % 3 === 1 ? DPEN.araucaria(c, X, y, Q(190, 260), { leaf: '#3a2730', trunk: '#291c22' }, i) : DPEN.spire(c, X, y + 6, y - Q(110, 200), Q(80, 130), '#4c3034', i, { warm: '#f0934c', cool: '#1a1018' }))); DVAL.strew(R, p, w, f, 16, 50, [6, 40], (X, y, i, Q) => QB.rock(c, X, y, Q(18, 44), { mid: '#54383a' }, i), 20);
    }) },
    { par: 0.52, w: 2.1, tall: 60, paint: DrawnKit.at(0.01, (c, w, h, R, p) => {
      const f = Brush.ridge(87, w, 514, 12, 3); QB.hill(c, w, h, f, { top: '#3f272e', bot: '#1c121a', rim: '#dc7c42', tex: 'sand', seed: 8 }); DVAL.strew(R, p, w, f, 10, 150, [3, 16], (X, y, i, Q) => (i % 3 === 0 ? DPEN.cycad(c, X, y, Q(90, 130), { leaf: '#46323a', trunk: '#3a282a', cone: '#8a4a30' }, i) : i % 3 === 1 ? QB.rock(c, X, y, Q(40, 84), { mid: '#4a3034' }, i) : DPEN.spire(c, X, y + 6, y - Q(70, 140), Q(66, 100), '#38242a', i, { warm: '#e8843f', cool: '#120a10' })));
    }) },
  ],
  live(t, k, at) {
    if (k === 0) { const q = at(Math.round(W * 1.6) * 0.62, 114); if (q.on) { DVAL.smoke(t, q.x, q.y, 1.5, { lite: '#c47850', mid: '#5e4248', dark: '#2c2430' }, 'em', 8, 1); DPEN.burst(t, q.x, q.y + 6, 1, 1.25 * q.s); } }
    if (k === 3) DVAL.embers(t, 40, [255, 150, 70], 0.55);
  },
  front: [{ par: 1.5, w: 2.9, blur: 2.2, paint: DrawnKit.pure((c, w, h, R, p) => { for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w; p(x, 130, X => QB.rock(c, X, h + 26, R(70, 100), { mid: '#2c1c20' }, i)); } }) }],
});
