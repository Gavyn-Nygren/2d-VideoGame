/* Pip & Bo - World 22: the five skies over its sea as the pen draws them (Dec 2026), for the race of the dolphins (22-4) and
   for everything that comes up out of the water in the other levels. They take the place of dolphin-skies.js in a drawn level.
   DOLart.sky() shows them with y 470 at the waterline of the level: so each has its own strip of far sea from about 430 down,
   with the islands standing in it, and the level's water begins in front of that. */
'use strict';

(() => {
  const S = SeaPen, at = S.at.bind(S), P = S.P, each = (list, w, p, f) => list.forEach((q, i) => p(q[0] * w, q[1], X => f(X, q, i)));
  const ax = (f, x) => { const q = f(x, 0); return typeof q === 'number' ? q : q.x; };   // (where a point of a layer stands on the screen: DOLart.sky() gives a number, js/backdrop.js a place)
  // an old sailing canoe with an outrigger, a small sail like a claw; x, y at the water
  const proa = (c, x, y, s, sail, sea) => { const H1 = S.blob([x - s * 0.5, y - s * 0.13, x - s * 0.2, y - s * 0.02, x + s * 0.24, y - s * 0.02, x + s * 0.52, y - s * 0.15, x + s * 0.3, y + s * 0.05, x - s * 0.3, y + s * 0.05]); Quill.lines(c, [[x + s * 0.02, y - s * 0.04, x + s * 0.06, y - s * 0.74]], 1.6, '#6b4c34', { a: 0 }); const F = Quill.path(g => { g.moveTo(x + s * 0.06, y - s * 0.86); g.quadraticCurveTo(x - s * 0.32, y - s * 0.5, x - s * 0.36, y - s * 0.1); g.quadraticCurveTo(x - s * 0.04, y - s * 0.2, x + s * 0.24, y - s * 0.12); g.quadraticCurveTo(x + s * 0.24, y - s * 0.52, x + s * 0.06, y - s * 0.86); g.closePath(); }); Quill.form(c, F, sail, { w: 1, seed: 3, shade: 0.4 }); Quill.form(c, H1, '#7a4f36', { w: 1.1, seed: 5 }); Quill.lines(c, [[x - s * 0.5, y + s * 0.07, x + s * 0.5, y + s * 0.07]], 1.2, rgbaOf(sea || '#e6f0e2', 0.7), {}); };
  // a hut on stilts with a thatched roof
  const hut = (c, x, y, s, sd, lit) => { for (const d of [-0.34, -0.1, 0.14, 0.36]) Quill.line(c, [x + d * s, y - s * 0.3, x + d * s * 1.06, y + 2], Math.max(1.4, s * 0.045), '#5d4636', { a: 0, b: 0 }); QB.boards(c, x - s * 0.36, y - s * 0.64, s * 0.72, s * 0.34, '#a27a52', sd, { up: true, row: s * 0.09, nails: 0 }); QB.beam(c, x - s * 0.48, y - s * 0.3, x + s * 0.48, y - s * 0.3, Math.max(2, s * 0.05), '#8a6442', sd); QB.pane(c, x - s * 0.12, y - s * 0.47, s * 0.15, s * 0.17, lit || '#3f3a3c', '#6b4c34', sd); const T1 = Quill.path(g => { g.moveTo(x - s * 0.52, y - s * 0.56); g.quadraticCurveTo(x - s * 0.2, y - s * 0.78, x - s * 0.1, y - s * 1.06); g.lineTo(x + s * 0.12, y - s * 1.06); g.quadraticCurveTo(x + s * 0.22, y - s * 0.78, x + s * 0.52, y - s * 0.56); g.closePath(); }); Quill.form(c, T1, lit ? '#6b563c' : '#b08d56', { w: 1.1, seed: sd, shade: 0.5 }); const L = []; for (let i = -5; i <= 5; i++) L.push([x + i * s * 0.02, y - s * 1.04, x + i * s * 0.05, y - s * 0.78, x + i * s * 0.095, y - s * 0.57]); Quill.lines(c, L, 0.8, '#5d4630', { smooth: true, wob: 0.4 }); };

  // round one, and the first and last metres of the submarine: a lagoon under a high summer sky
  Backdrop.scene('sky-lagoon*', {
    sky: S.sky([[0, '#4f93b8'], [0.36, '#86bccb'], [0.62, '#c6dfd6'], [0.8, '#eee9cc'], [1, '#f0e6c2']], { sun: [742, 128, 32, '#fdeab0'], seed: 4 }),
    clouds: { n: 7, y: [110, 330], w: [160, 360], speed: 6, par: 0.03, pal: { lite: '#fffaea', mid: '#dfe7de', dark: '#a3bcc2' } },
    layers: [
      { par: 0.03, w: 1.7, paint: at(0.5, (c, w, h, R, p) => {
        for (let i = 0; i < 6; i++) p((i + R(0.1, 0.9)) / 6 * w, 210, X => QB.cloud(c, X, 436 - (i % 2) * 12, R(200, 330), { lite: '#fffaea', mid: '#dbe4da', dark: '#a9c0c2' }, i * 5 + 2)); S.far(c, w, h, 430, P.day, 5, [w * 0.45, '#fff6d6', 50]); S.coast(c, w, 431, [[0.2, 300, 66, '#a9bfb2'], [0.62, 220, 44, '#b3c6b6'], [0.9, 260, 78, '#a4bbb0']], p, 4);
        // the old volcano, green to the rim, a cloud caught on it
        p(w * 0.42, 330, X => { const V1 = Quill.path(g => { g.moveTo(X - 300, 438); g.bezierCurveTo(X - 180, 424, X - 90, 340, X - 40, 282); g.lineTo(X - 22, 290); g.lineTo(X + 8, 284); g.lineTo(X + 34, 292); g.bezierCurveTo(X + 90, 350, X + 170, 420, X + 310, 438); g.closePath(); }), q = Quill.cut(c, V1); q.fillStyle = '#8aa587'; q.fillRect(X - 320, 270, 640, 180); const L = [], D = []; for (let i = 0; i < 34; i++) { const u = R(-1, 1), x0 = X + u * 32; L.push([x0, 288 + R(0, 10), x0 + u * 60 + R(-8, 8), 350 + R(-10, 10), x0 + u * 190 + R(-14, 14), 436]); } Quill.lines(q, L, i => 1.4 + (i % 3), 'rgba(74,104,88,0.55)', { smooth: true, a: 0.2, b: 0.4 }); Quill.dabs(q, [X - 300, 284, 600, 156], ['#b9c894', '#6f8f74', '#9bb285'], 150, { size: [8, 34], a: 0.4, turn: 0.4, seed: 5 }); void D; const g = q.createLinearGradient(X - 200, 0, X + 200, 0); g.addColorStop(0, 'rgba(66,92,104,0.4)'); g.addColorStop(0.6, 'rgba(66,92,104,0)'); g.addColorStop(1, 'rgba(255,240,196,0.3)'); q.fillStyle = g; q.fillRect(X - 320, 270, 640, 180); Quill.glue(q); Quill.ink(c, V1, 1.4, '#5f7a72', { seed: 5, wob: 0.8 }); QB.cloud(c, X + 26, 318, 150, { lite: '#fffaea', mid: '#e3e9de', dark: '#b4c6c4' }, 9); });
      }) },
      { par: 0.07, w: 1.9, paint: at(0.24, (c, w, h, R, p) => {
        const K = P.day; each([[0.08, 280, 330, 54, 9], [0.36, 190, 190, 34, 5], [0.62, 300, 360, 60, 10], [0.88, 200, 220, 40, 6]], w, p, (X, [, , s, hh, n]) => S.isle(c, X, 458, s, { h: hh, palms: n, col: '#b39a78', leaf: '#86a05a', sand: '#efdcae', seed: n + 3, sea: K, tall: 0.9 }));
        each([[0.21, 120, 7], [0.755, 130, 9]], w, p, (X, [, , n]) => { for (let i = 0; i < 4; i++) hut(c, X + (i - 1.5) * 46, 462 + (i % 2) * 4, 40 + (i * n) % 9, i + n); Quill.lines(c, [[X - 84, 452, X + 84, 452]], 2.6, '#8a6442', { a: 0, b: 0 }); });
        each([[0.29, 60, 58], [0.47, 60, 48], [0.985, 60, 66]], w, p, (X, [, , s], i) => proa(c, X, 466, s, ['#e2c58a', '#c9694a', '#efe2c0'][i], '#eaf3e4'));
      }) },
    ],
    live(t, k) { if (k === 0) S.flock(t, 7, 220, 20); },
  });
  // round two: white cliffs in the morning, full of birds
  Backdrop.scene('sky-cliffs*', {
    sky: S.sky([[0, '#6d9cb4'], [0.34, '#a9c6c6'], [0.6, '#e4ddc2'], [0.8, '#f3dfb4'], [1, '#f0d6a4']], { sun: [196, 176, 34, '#fbe2a4'], seed: 8 }),
    clouds: { n: 8, y: [100, 330], w: [170, 380], speed: 9, par: 0.03, pal: { lite: '#fff5de', mid: '#e8dcc4', dark: '#a9aeb0' } },
    layers: [
      { par: 0.03, w: 1.7, paint: at(0.48, (c, w, h, R, p) => { S.far(c, w, h, 430, P.gold, 6, [w * 0.13, '#fff2c8', 50]); S.coast(c, w, 431, [[0.5, 340, 62, '#b8bba8'], [0.9, 250, 48, '#c0c0aa']], p, 6); for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) / 9 * w, s = R(60, 150), hh = R(70, 210); p(x, s, X => S.stack(c, X, 440, s, hh, { col: '#d8cdb0', leaf: '#a9b385', seed: i + 4, haze: '#ecdcb4', sea: P.gold })); } each([[0.2, 60, 40, 'sloop'], [0.7, 70, 52, 'brig']], w, p, (X, [, , s, k]) => S.ship(c, X, 446, s, { kind: k, seed: 7, wood: '#7d6a5c', sail: '#efe2c4', sea: P.gold })); }) },
      { par: 0.07, w: 1.9, paint: at(0.18, (c, w, h, R, p) => {
        const K = P.gold, o = (sd, x) => Object.assign({ col: '#e0d2b0', leaf: '#93a562', seed: sd, haze: '#eeddb4', flat: 1, sea: K }, x);
        each([[0.1, 300, 420, 250], [0.355, 150, 170, 120], [0.6, 330, 470, 290], [0.86, 170, 200, 170]], w, p, (X, [, , s, hh], i) => { const y = 462; for (let j = 0; j < Math.round(s / 62); j++) QB.tree(c, X + (j + 0.5 - Math.round(s / 62) / 2) * 50, y - hh + 5, R(24, 44), { leaf: ['#879a56', '#74894e'][j & 1], trunk: '#75593f' }, i * 5 + j, j % 3 ? 'oak' : 'pine'); S.stack(c, X, y, s, hh, o(i + 31)); if (i % 2 === 0) S.falls(c, X + s * (i ? -0.14 : 0.2), y - hh + 4, 22, hh - 6, K, i + 3);
          const B = []; for (let j = 0; j < s / 6; j++) B.push([X + R(-0.4, 0.4) * s, y - hh * R(0.3, 0.92)]); for (const [x, yy] of B) { c.fillStyle = '#fffdf2'; c.beginPath(); c.ellipse(x, yy, 2.6, 1.8, 0, 0, 6.3); c.fill(); c.fillStyle = '#4b5058'; c.fillRect(x - 2.6, yy - 0.8, 2.4, 1.2); } });
        p(w * 0.235, 150, X => S.gate(c, X, 464, 230, 170, o(12))); p(w * 0.475, 80, X => { S.stack(c, X, 464, 110, 70, o(15)); S.lighthouse(c, X, 396, 128, {}); }); each([[0.735, 60, 46], [0.98, 60, 40]], w, p, (X, [, , s]) => S.dinghy(c, X, 466, s, '#7c5a44', K));
      }) },
    ],
    live(t, k) { if (k === 0) S.flock(t, 6, 200, 18, 20); if (k === 1) S.flock(t + 40, 7, 290, 26, 30); },
  });
  // round three: a gale
  Backdrop.scene('sky-storm*', {
    sky: S.sky([[0, '#232c3a'], [0.3, '#3c4956'], [0.58, '#66726f'], [0.8, '#a3a386'], [1, '#c2b98e']], { seed: 9 }),
    clouds: { n: 10, y: [60, 300], w: [260, 520], speed: 34, par: 0.04, pal: { lite: '#8b9592', mid: '#56636a', dark: '#2b3540' } },
    layers: [
      { par: 0.03, w: 1.7, paint: at(0.4, (c, w, h, R, p) => { for (let i = 0; i < 6; i++) p((i + R(0.2, 0.8)) / 6 * w, 200, X => S.squall(c, X, 170, 432, 240, '#2c3b47', i)); S.far(c, w, h, 430, P.gale, 7, [w * 0.46, '#e6ecdf', 44]); each([[0.22, 110, 150, 170], [0.29, 60, 70, 100], [0.8, 130, 170, 140]], w, p, (X, [, , s, hh], i) => S.stack(c, X, 438, s, hh, { col: '#5a6468', leaf: null, seed: i + 5, haze: '#8b907e', sea: P.gale })); }) },
      { par: 0.07, w: 1.9, paint: at(0.14, (c, w, h, R, p) => {
        const K = P.gale, o = sd => ({ col: '#565c60', leaf: '#4c5a48', seed: sd, flat: 1, sea: K }); p(w * 0.12, 150, X => { S.stack(c, X, 464, 200, 96, o(3)); S.lighthouse(c, X, 370, 168, { wall: '#a39c8c' }); }); each([[0.36, 160, 220, 'galleon', -0.12], [0.86, 150, 180, 'brig', 0.14]], w, p, (X, [, , s, k, a], i) => S.ship(c, X, 462, s, { kind: k, seed: i + 14, torn: 0.6, sail: '#b0a78e', wood: '#574a42', sea: K, tilt: a })); p(w * 0.62, 170, X => S.gate(c, X, 466, 260, 190, o(8))); each([[0.5, 70, 66, 120], [0.735, 60, 50, 80], [0.985, 80, 90, 150]], w, p, (X, [, , s, hh], i) => S.stack(c, X, 466, s, hh, Object.assign(o(i + 20), { flat: 0, leaf: null })));
      }) },
    ],
    live(t, k, at1) { if (k === 0) { const b = (t * 0.21) % 1; if (b < 0.03 && !reduceMotion) { const g = ctx.globalAlpha; ctx.globalAlpha = g * 0.3 * (1 - b / 0.03); ctx.fillStyle = '#dfe9ee'; ctx.fillRect(0, 0, W, 470); ctx.globalAlpha = g; } S.flock(t, 4, 230, 18, 50); } if (k === 1) { const q = ax(at1, W * 1.9 * 0.12); if (q > -200 && q < W + 200) { const y = 370 - 168 * 0.86, a = Math.sin(t * 0.7), l = 380 * a, g = ctx.globalAlpha; ctx.save(); ctx.globalAlpha = g * 0.3; if (Math.abs(a) > 0.08) { const L = ctx.createLinearGradient(q, 0, q + l, 0); L.addColorStop(0, 'rgba(255,236,180,0.8)'); L.addColorStop(1, 'rgba(255,236,180,0)'); ctx.fillStyle = L; ctx.beginPath(); ctx.moveTo(q, y - 4); ctx.lineTo(q + l, y - 44); ctx.lineTo(q + l, y + 40); ctx.lineTo(q, y + 4); ctx.fill(); } ctx.drawImage(softPuff('#ffe6ac'), q - 46, y - 46, 92, 92); ctx.restore(); } } },
  });
  // round four: a warm night, the harbour lit, lanterns on the water
  Backdrop.scene('sky-night*', {
    sky: S.sky([[0, '#151c34'], [0.36, '#263456'], [0.66, '#44567a'], [0.84, '#77809a'], [1, '#a39a9c']], { moon: [214, 128, 34, '#f0e8cc'], stars: 190, seed: 11 }),
    clouds: { n: 6, y: [140, 330], w: [180, 380], speed: 5, par: 0.03, pal: { lite: '#8f97b0', mid: '#535f80', dark: '#28314e' } },
    layers: [
      { par: 0.03, w: 1.7, paint: at(0.4, (c, w, h, R, p) => { S.far(c, w, h, 430, P.night, 5, [w * 0.13, '#e6dcb8', 60]); S.coast(c, w, 431, [[0.3, 320, 86, '#3f4a66'], [0.66, 260, 56, '#48536e'], [0.93, 260, 96, '#3c4762']], p, 9); for (const u of [0.3, 0.93]) p(u * w, 270, X => { for (let i = 0; i < 30; i++) { const d = R(-1, 1), x = X + d * 220, y = 428 - R(2, 20 + 50 * (1 - d * d)); c.fillStyle = R.pick(['#ffdf94', '#f6bc66', '#ffeec4']); c.globalAlpha = R(0.5, 1); c.fillRect(x, y, R(1.6, 3), R(1.8, 3.6)); } c.globalAlpha = 1; }); }) },
      { par: 0.07, w: 1.9, paint: at(0.1, (c, w, h, R, p) => {
        const K = P.night, o = sd => ({ col: '#4a4a5c', leaf: '#3a4a48', seed: sd, flat: 1, sea: K }); p(w * 0.1, 210, X => { S.isle(c, X, 460, 380, { h: 54, palms: 9, seed: 5, leaf: '#3a4f4a', col: '#55505c', sand: '#8d8488', sea: K, tall: 0.9 }); for (let i = 0; i < 5; i++) hut(c, X - 104 + i * 52, 456 - (i % 2) * 7, 40 + (i % 3) * 6, i + 2, '#ffcf7a'); }); p(w * 0.36, 100, X => { S.stack(c, X, 462, 130, 74, o(6)); S.lighthouse(c, X, 392, 142, { wall: '#8f8a90' }); }); p(w * 0.58, 160, X => S.ship(c, X, 462, 240, { kind: 'galleon', seed: 9, wood: '#4a3a3a', sail: '#9a93a0', lit: true, sea: K })); p(w * 0.82, 200, X => { S.isle(c, X, 460, 330, { h: 46, palms: 7, seed: 9, leaf: '#3a4f4a', col: '#55505c', sand: '#8d8488', sea: K, tall: 0.8 }); for (let i = 0; i < 3; i++) hut(c, X - 60 + i * 58, 455, 44 + (i % 2) * 7, i + 8, '#ffcf7a'); });
      }) },
    ],
    live(t, k, at1) { if (k !== 1) return; const g = ctx.globalAlpha; for (const [u, y, r] of [[0.36, 392 - 142 * 0.86, 60], [0.1, 436, 70], [0.82, 436, 60]]) { const q = ax(at1, W * 1.9 * u); if (q > -120 && q < W + 120) { ctx.globalAlpha = g * (0.34 + 0.08 * Math.sin(t * 1.7 + u * 20)); ctx.drawImage(softPuff('#ffd08a'), q - r, y - r, r * 2, r * 2); } } ctx.globalAlpha = g; },
  });
  // the last round: the whole harbour has come to watch as the sun goes down
  Backdrop.scene('sky-sunset*', {
    sky: S.sky([[0, '#4c5a84'], [0.28, '#8d7a96'], [0.5, '#d09a8c'], [0.7, '#f0b878'], [0.88, '#f8d28c'], [1, '#f8dc9c']], { sun: [540, 372, 46, '#fff0bc'], seed: 14 }),
    clouds: { n: 8, y: [110, 330], w: [180, 420], speed: 5, par: 0.03, pal: { lite: '#ffdca4', mid: '#d99a86', dark: '#7a6484' } },
    layers: [
      { par: 0.03, w: 1.7, paint: at(0.42, (c, w, h, R, p) => { S.far(c, w, h, 430, P.dusk, 12, [w * 0.33, '#ffe6ac', 90]); S.coast(c, w, 431, [[0.1, 280, 66, '#a5808a'], [0.62, 320, 84, '#98747f'], [0.93, 220, 50, '#a98690']], p, 13); for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w, s = R(34, 74), hh = R(40, 130); if (Math.abs(x / w - 0.33) < 0.07) continue; p(x, s, X => S.stack(c, X, 440, s, hh, { col: '#94727a', leaf: null, seed: i + 41, haze: '#dca284', sea: P.dusk })); } }) },
      { par: 0.07, w: 1.9, paint: at(0.12, (c, w, h, R, p) => {
        const K = P.dusk, walls = ['#d9b48c', '#c99c7c', '#d8c09a', '#b88a78'], roofs = ['#8a4238', '#74403a', '#9c5440']; // a harbour town on its hill, twice, with windows lit
        each([[0.13, 330, 300], [0.64, 340, 320]], w, p, (X, [, , s], j) => { S.isle(c, X, 462, s * 1.9, { h: 96, palms: 5, col: '#7d625a', leaf: '#6f7448', sand: '#d9a87c', seed: j + 7, sea: K, tall: 0.6 }); const n = 13; for (let r = 0; r < 3; r++) for (let i = 0; i < n - r * 3; i++) { const v = (i + 0.5) / (n - r * 3) * 2 - 1, x = X + v * s * (0.74 - r * 0.17), y = 456 - (2 - r) * 0 - r * 27 - (1 - v * v) * 8; if ((i + r) % 5 === 4) QB.tree(c, x, y + 3, 44, { leaf: '#5f6a44', trunk: '#4f3a34' }, i + r, 'poplar'); else QB.house(c, x, y, R(34, 46), { wall: walls[(i + r) % 4], roof: roofs[(i * 2 + r) % 3], lit: 1 }, i * 5 + r + j); } if (j) S.lighthouse(c, X + s * 0.05, 372, 96, {}); });
        each([[0.36, 90, 120, 'brig'], [0.42, 60, 76, 'sloop'], [0.88, 130, 190, 'galleon'], [0.97, 60, 70, 'sloop']], w, p, (X, [, , s, k], i) => S.ship(c, X, 464, s, { kind: k, seed: i + 21, wood: '#6a4a40', sail: '#f0c896', sea: K })); each([[0.3, 60, 44], [0.5, 60, 50], [0.8, 60, 40]], w, p, (X, [, , s]) => proa(c, X, 467, s, '#d98a5c', '#ffdca4'));
      }) },
    ],
    live(t, k) { if (k === 0) S.flock(t, 7, 200, 20); },
  });
})();
