/* Pip & Bo - World 37: the night siege, drawn by hand for 37-3 Siege Tower Push (Dec 2026). Loads after joust-things.js.

   TOURNEY.siege (short: V). One night, four places along one road: 0 the camp at nightfall, 1 the burning hill, 2 the oak wood by
   moonlight, 3 under the baron's wall shortly before dawn. The painters take the canvas `c` first and are painted once (Lens.pic / Lens.strip).
     V.sky(c, k)                  the whole sky, 960 x 540 and a margin
     V.far, V.mid, V.near         the land behind the road in pieces xa..xb of their own layer (LAYERS: 0.1, 0.34, 0.68)
     V.front(c, k, i)             grass, ferns and stones close to the glass, at the foot of the picture
     V.lights = { mid, near }     [x, y, size] of their fires: the flames themselves are drawn live
     V.road(c, xa, xb, f, at)     the road and its soil along y = f(x); at(x) = [place, next place, 0..1]
     V.mud, V.bank, V.pool        the ditch's floor, the quay on both sides of the water, the water itself
     V.wall, V.merlons, V.corner  the baron's curtain wall behind the road and its corner tower
     V.gate, V.parapet            his gatehouse with the walk on top; two breaches in it that masons are mending
   The siege tower and everything that stands, rolls and flies on the way: js/levels/world37/siege-things.js. */
'use strict';

TOURNEY.siege = (() => {
  const A = TOURNEY.art, M = TOURNEY.realm, J = TOURNEY.joust, P = TPen, B = Brush, TAU = Math.PI * 2, GY = 436, V = { GY }, { INK, soft, poly, box, disc, lg } = P, { land, cells, at, haze } = M, every = P.every;
  const form = (c, S, col, o) => Quill.form(c, S, col, o), ln = (c, q, w, col, o) => Quill.line(c, q, w, col, o), mod = (i, n) => ((i % n) + n) % n;
  const TC = J.TC, FL = GY + 430; V.FL = FL; // the foot of the wall: the road there is 430 px below the camp's

  /* ---------- the sky ---------- */
  const clouds = (c, seed, n, y0, y1, w0, w1, pal, k) => { const R = B.rng(seed); for (let i = 0; i < n; i++) at(c, -30 + (i + R(0.1, 0.9)) * 1200 / n, y0 + (y1 - y0) * R(), () => { c.scale(1, k); QB.cloud(c, 0, 0, R(w0, w1), pal, i + seed, { whole: true }); }); };
  const SKY = [
    { st: [[0, '#2b3f5c'], [0.36, '#53647f'], [0.6, '#a08c90'], [0.75, '#dca67c'], [1, '#b87c5a']], o: { stars: 70, seed: 4 }, fn: c => { P.glow(c, 470, 520, 460, '#ffd096', 0.5); clouds(c, 5, 9, 110, 380, 170, 360, { lite: '#edbd98', mid: '#a08088', dark: '#59566e' }, 0.5); } },
    { st: [[0, '#2a2a38'], [0.34, '#553f42'], [0.6, '#9c5c48'], [0.78, '#dc9254'], [1, '#b87044']], o: { stars: 20, seed: 6 }, fn: c => { P.glow(c, 640, 540, 520, '#ffb25c', 0.55); clouds(c, 21, 7, 90, 330, 220, 420, { lite: '#d28c64', mid: '#7f5452', dark: '#40353e' }, 0.55);
      c.save(); c.globalAlpha = 0.46; for (const [x, s, i] of [[190, 0.9, 3], [560, 1.15, 5], [900, 0.8, 8]]) QB.billow(c, [[x, 560, 24 * s], [x + 12, 512, 30 * s], [x + 30, 456, 38 * s], [x + 62, 392, 46 * s], [x + 104, 318, 55 * s], [x + 158, 236, 66 * s], [x + 226, 150, 78 * s]], { lite: '#94695a', mid: '#5c484c', dark: '#38303b', ink: '#231e28' }, i); c.restore(); } },
    { st: [[0, '#131c36'], [0.45, '#2a4160'], [0.72, '#50707f'], [1, '#7d9896']], o: { stars: 170, seed: 11 }, fn: c => { P.glow(c, 780, 218, 260, '#e4ecf0', 0.42); QB.orb(c, 780, 218, 52, '#eceadb'); P.inside(c, disc(780, 218, 51), () => { for (const [x, y, r] of [[764, 202, 12], [800, 230, 16], [770, 244, 7], [798, 194, 7], [752, 226, 6]]) { Quill.fill(c, disc(x, y, r, r * 0.92), 'rgba(150,158,160,0.34)'); Quill.ink(c, disc(x, y, r, r * 0.92), 0.8, 'rgba(110,120,130,0.4)', { seed: x }); } }); clouds(c, 61, 7, 180, 420, 200, 380, { lite: '#a3b4bd', mid: '#5f7488', dark: '#33475e' }, 0.5); } },
    { st: [[0, '#202a46'], [0.45, '#435170'], [0.7, '#84747f'], [0.86, '#c0947a'], [1, '#a87a60']], o: { stars: 110, seed: 8 }, fn: c => { P.glow(c, 860, 540, 420, '#f6c494', 0.36); clouds(c, 33, 8, 130, 390, 190, 380, { lite: '#c4a19a', mid: '#71697f', dark: '#3d445c' }, 0.5); } },
  ];
  V.sky = (c, k) => { const S = SKY[k]; c.save(); c.translate(-90, -90); QB.sky(c, 1140, 720, S.st, S.o); S.fn(c); c.restore(); };

  /* ---------- the land far away: blue mountains, a plain with a hundred little camp fires (layer 0.1, 2400 px) ---------- */
  V.far = (c, xa, xb) => {
    QB.range(c, 2400, 640, { base: 408, amp: 176, n: 9, col: '#465672', lite: '#7c8aa2', dark: '#2c3852', haze: '#646a80', seed: 12, snow: '#bcc6d2', snowTo: 0.24 });
    const f = B.ridge(8, 2400, 392, 30, 5), g = B.ridge(15, 2400, 418, 20, 7); land(c, xa, xb, f, { top: '#4d5a70', bot: '#3e485c', rim: '#8f8d98', y0: 370, y1: 520, n: 20, seed: 4, ink: '#2c3548' });
    cells(xa, xb, 30, 80, 30, 9, (X, j, R) => { const x = X + R(0, 26); QB.tree(c, x, f(x) + R(4, 16), R(14, 28), { leaf: '#3a4a5c', dark: '#2b384a', trunk: '#2c3040' }, j, 'pine'); }); haze(c, xa, xb, 330, 470, '#8a7f8c', 0.05, 0.34);
    land(c, xa, xb, g, { top: '#3f4a58', bot: '#2b3444', rim: '#84807f', y0: 400, y1: 520, n: 20, seed: 5, ink: '#232b3a' });
    cells(xa, xb, 100, 24, 40, 12, (X, j, R) => { const x = X + R(0, 70); if (j % 2) at(c, x, g(x) + 14, () => A.tent(c, 0, 0, 30, 30, ...TC[j % 5], { night: 0.45, lit: 1, flagCol: TC[j % 5][0] })); else QB.tree(c, x, g(x) + 12, R(24, 40), { leaf: '#34434c', dark: '#26323e', trunk: '#2a2c38' }, j, 'pine'); });
    cells(xa, xb, 26, 92, 20, 19, (X, j, R) => { const x = X + R(0, 26), y = g(x) + R(4, 60); P.glow(c, x, y, R(5, 11), '#ff9c48', 0.55); Quill.fill(c, disc(x, y, R(0.8, 1.6)), '#ffe0ac'); }); haze(c, xa, xb, 400, 560, '#7c7078', 0.02, 0.26);
  };

  /* ---------- the hill the castle stands on, for the end, when the picture has climbed above everything in front of it ---------- */
  V.mound = c => {
    const R = B.rng(14), f = x => { const a = Math.max(0, Math.abs(x) - 188); return 2 + a * 0.62 + Math.sin(x * 0.041) * Math.min(9, a * 0.1); };
    land(c, -470, 470, f, { top: '#56606f', bot: '#2f3947', rim: '#9a918c', y0: -10, y1: 230, n: 22, seed: 6, ink: '#232b3a' });
    for (const [x, d, w, i] of [[-172, 34, 74, 1], [-96, 40, 92, 2], [-8, 36, 84, 3], [78, 42, 96, 4], [160, 34, 78, 5], [-236, 74, 82, 6], [232, 76, 88, 7], [-300, 112, 66, 8], [306, 114, 72, 9], [-52, 92, 70, 10], [118, 98, 76, 11]]) QB.rock(c, x, d + 6, w, { mid: '#6b6a70' }, i + 20);
    for (const [q, w] of [[[-120, 236, -60, 176, 40, 152, 96, 118, 62, 84, 20, 60, 6, 20], 17], [[-120, 236, -60, 176, 40, 152, 96, 118, 62, 84, 20, 60, 6, 20], 13]]) ln(c, q, w, w > 15 ? '#2c3340' : '#7d766e', { smooth: true, a: 0.5, b: 0 }); // the road up to the gate
    for (let i = 0; i < 26; i++) { const x = -400 + i * 32 + R(-10, 10), y = f(x) + R(16, 90); if (Math.abs(x) < 190 && y < 100) continue; QB.tree(c, x, y, R(26, 46), { leaf: '#34434c', dark: '#26323e', trunk: '#2a2c38' }, i, 'pine'); }
    for (const [x, y] of [[96, 112], [40, 146], [-58, 170]]) { P.glow(c, x + 12, y - 12, 13, '#ffb060', 0.6); Quill.fill(c, disc(x + 12, y - 12, 1.8), '#ffe2ac'); ln(c, [x + 12, y - 10, x + 12, y + 2], 1.4, '#2a2430'); }
    haze(c, -470, 470, 60, 260, '#7c7078', 0.04, 0.42);
  };
  // what grows at the foot of its rock, in front of the join
  V.skirt = c => {
    const R = B.rng(31); for (let i = 0; i < 17; i++) { const x = -226 + i * 28 + R(-9, 9), y = 26 + R(0, 16) + Math.max(0, Math.abs(x) - 188) * 0.7; if (i % 3 === 1) QB.bush(c, x, y, R(30, 46), { leaf: '#3f4f50' }, i); else QB.tree(c, x, y, R(30, 50), { leaf: i % 2 ? '#34434c' : '#3b4c50', dark: '#26323e', trunk: '#2a2c38' }, i + 40, 'pine'); }
  };

  /* ---------- layer 0.34. The camp 0..1300, burning fields ..2560, the moonlit valley ..4000, the marsh before the wall ---------- */
  const mid = B.ridge(21, 5200, 398, 62, 9); V.midLine = mid;
  // each place's hill lies in front of the last one's: its line comes up from below at x0
  const from = (f, x0, w) => x => { const u = (x0 - x) / w; return f(x) + (u > 0 ? u * u * 150 : 0); };
  V.lights = {
    mid: [[150, 22, 0.5], [395, 30, 0.42], [640, 18, 0.55], [905, 26, 0.45], [1130, 20, 0.5], [1420, 16, 1.3], [1575, 34, 0.8], [1735, 12, 1.5], [1905, 40, 0.7], [2060, 18, 1.2], [2230, 30, 0.8], [2420, 20, 0.6], [4180, 26, 0.5], [4430, 20, 0.6], [4700, 30, 0.5]],
    near: [[120, 1], [560, 1], [980, 1], [1390, 1], [2080, 1.7], [2560, 1.4], [2990, 1.9], [6240, 1], [6660, 1]],
  };
  const banner = (c, x, y, h, col, torn) => { P.wood(c, x - 2, y - h, 4, h + 4, '#5f4b3c', Math.round(x) % 90, true); P.cloth(c, torn ? Quill.path(g => { g.moveTo(x + 2, y - h + 2); g.quadraticCurveTo(x + 18, y - h, x + 34, y - h + 8); g.lineTo(x + 26, y - h + 14); g.lineTo(x + 35, y - h + 25); g.lineTo(x + 20, y - h + 28); g.lineTo(x + 24, y - h + 38); g.quadraticCurveTo(x + 12, y - h + 32, x + 2, y - h + 36); g.closePath(); }) : soft(x + 2, y - h + 2, x + 18, y - h, x + 34, y - h + 6, x + 27, y - h + 17, x + 34, y - h + 30, x + 18, y - h + 26, x + 2, y - h + 28), [col], { n: 3, w: 1 }); };
  // a place's haze lies on its own land only, not on the land before it: that one ends where the piece ends, and a joint would show
  const veil = (c, xa, xb, f, x0, ...o) => { c.save(); c.beginPath(); c.moveTo(xa - 40, 2000); for (let x = xa - 40; x <= xb + 40; x += 4) c.lineTo(x, x < x0 ? f(x) : -900); c.lineTo(xb + 40, 2000); c.closePath(); c.clip(); haze(c, xa, xb, ...o); c.restore(); };
  V.mid = (c, xa, xb) => {
    const M0 = 170, near = x => x > xa - M0 && x < xb + M0;
    if (xa < 1400) { // the host's camp
      land(c, xa, xb, mid, { top: '#5a6052', bot: '#343d42', rim: '#b99a78', y0: 380, y1: 560, seed: 7 });
      [40, 235, 330, 505, 560, 720, 800, 985, 1050, 1215].forEach((x, i) => { if (near(x)) at(c, x, mid(x) + 12 + (i % 3) * 14, () => A.tent(c, 0, 0, 92 + (i * 37) % 44, 88 + (i * 23) % 36, ...TC[i % 5], { lit: i % 3 !== 1 ? 1 : 0, night: 0.36, flagCol: TC[(i + 1) % 5][0] })); });
      [185, 455, 870, 1160].forEach((x, i) => { if (near(x)) banner(c, x, mid(x) + 20, 92, TC[i][0]); }); if (near(600)) J.engine(c, 585, mid(585) + 26, 0.9, '#5f5148'); if (near(1290)) J.engine(c, 1290, mid(1290) + 20, 1, '#5a4c44'); haze(c, xa, xb, 380, 640, '#8a6a62', 0.02, 0.3);
    }
    if (xb > 850 && xa < 2700) { // fields on fire: black stubble, a farm with a hole in its roof, the old mill, dead trees
      const f = from(mid, 1310, 90); land(c, xa, xb, f, { top: '#5b4638', bot: '#2e262a', rim: '#d08a54', y0: 380, y1: 560, seed: 8, tex: 'field', ink: '#2a1e20' });
      if (near(1500)) { at(c, 1500, f(1500) + 20, () => { QB.house(c, 0, 0, 92, { wall: '#7d6a58', roof: '#5a4038', glass: '#ffb95e' }, 3); P.glow(c, 12, -66, 46, '#ff8a3c', 0.5); }); } if (near(1980)) QB.house(c, 1980, f(1980) + 16, 78, { wall: '#6f6054', roof: '#4c3a38', glass: '#ffb95e' }, 6); if (near(2330)) J.tower(c, 2330, f(2330) + 10, 1.12);
      cells(xa, xb, 90, 1e6, 120, 24, (X, j, R) => { const x = X + R(0, 60); if (x < 1390 || x > 2520 || Math.abs(x - 1500) < 90 || Math.abs(x - 1980) < 80 || Math.abs(x - 2330) < 70) return; if (R() < 0.6) QB.tree(c, x, f(x) + 24, R(74, 110), { trunk: '#3a2c2c', leaf: '#3a2c2c' }, mod(j, 40), 'dead'); else J.sheaf(c, x, f(x) + 26, 0.6, '#8a6236'); }); veil(c, xa, xb, f, 1310, 380, 640, '#a0583c', 0.03, 0.3);
    }
    if (xb > 2100 && xa < 4200) { // the valley: pines, a ruined chapel, a lake with the moon in it
      const f = from(mid, 2600, 90); land(c, xa, xb, f, { top: '#48606a', bot: '#2a3c4c', rim: '#9dbac0', y0: 380, y1: 560, seed: 9, ink: '#22303e' });
      if (near(3270)) at(c, 3270, f(3270) + 52, () => { const O = disc(0, 0, 134, 27); Quill.fill(c, O, lg(c, 0, -26, 0, 26, ['#a6c2ca', '#5a7c8e', '#38566a'])); P.inside(c, O, () => { const L = [], R = B.rng(4); for (let i = 0; i < 26; i++) { const y = -24 + i * 1.9, w = R(10, 34) * (1 - Math.abs(i - 12) / 20); L.push([18 - w, y, 18 + w, y]); } Quill.lines(c, L, 1.4, 'rgba(238,244,238,0.7)', {}); Quill.lines(c, [[-110, -4, -60, -5], [-84, 6, -40, 6], [70, 8, 104, 7], [60, -12, 96, -13]], 1.1, 'rgba(30,50,66,0.6)', {}); }); Quill.ink(c, O, 1.4, '#22303e', { wob: 0.5 }); });
      if (near(3160)) at(c, 3160, f(3160) + 24, () => { const S = poly(-34, 2, -36, -60, -34, -92, -22, -106, -10, -88, 2, -62, 22, -68, 38, -36, 46, 2); P.wall(c, -40, -110, 90, 114, '#6f828c', 5, { row: 11, P: S, round: 1, w: 1.3, weeds: 0.16, moss: '#5a7466' }); for (const [q, w] of [[-20, 9], [8, 11]]) { const O = Quill.path(g => { g.moveTo(q - w / 2, -22); g.lineTo(q - w / 2, -48); g.quadraticCurveTo(q, -62, q + w / 2, -48); g.lineTo(q + w / 2, -22); g.closePath(); }); Quill.fill(c, O, '#33475a'); Quill.ink(c, O, 1.2, '#22303e'); } });
      cells(xa, xb, 21, 1e6, 90, 33, (X, j, R) => { const x = X + R(0, 16), d = R(0, 1); if (x < 2590 || x > 4120 || x > 3110 && x < 3420 && d < 0.8) return; QB.tree(c, x, f(x) + 4 + d * 56, R(70, 150), { leaf: ['#3d5a58', '#35505a', '#46645a'][mod(j, 3)], dark: '#24384a', trunk: '#3a3c48' }, mod(j, 60), 'pine'); }); veil(c, xa, xb, f, 2600, 380, 620, '#8fb0ba', 0.02, 0.34);
    }
    if (xb > 3600) { // the marsh
      const f = from(mid, 4100, 90); land(c, xa, xb, f, { top: '#565f66', bot: '#323c4a', rim: '#a09a9c', y0: 380, y1: 560, seed: 10, ink: '#28303e' });
      cells(xa, xb, 44, 1e6, 80, 41, (X, j, R) => { const x = X + R(0, 30), y = f(x) + 20 + R(0, 40); if (x < 4090) return; if (j % 3) { const L = []; for (let q = 0; q < 8; q++) L.push([x + q * 3, y, x + q * 3 + R(-2, 3), y - 20, x + q * 3 + R(-6, 9), y - R(30, 52)]); Quill.lines(c, L, 1.8, '#4f5c58', { smooth: true, a: 0, b: 0.7 }); Quill.lines(c, L.slice(0, 4), 0.9, '#9aa094', { smooth: true, a: 0, b: 0.7 }); } else QB.tree(c, x, y, R(60, 110), { leaf: '#3f5358', dark: '#2a3a46', trunk: '#3a3c46' }, mod(j, 50), 'pine'); }); veil(c, xa, xb, f, 4100, 380, 620, '#8c8590', 0.02, 0.32);
    }
  };

  /* ---------- layer 0.68, just behind the road: it climbs and falls with it ---------- */
  V.nearLine = B.ridge(5, 9600, 424, 26, 22);
  // land under a line that may be steep: it grows dark along that line, not by its height, so its pieces always fit
  const slopeLand = (c, xa, xb, f, o) => {
    const run = (g, d) => { g.beginPath(); for (let x = Math.floor((xa - 14) / 7) * 7; x <= xb + 14; x += 7) g.lineTo(x, f(x) + d); g.lineTo(xb + 14, 9999); g.lineTo(xa - 21, 9999); g.closePath(); }, S = Quill.path(g => { g.moveTo(xa - 14, 4000); for (let x = Math.floor((xa - 14) / 7) * 7; x <= xb + 14; x += 7) g.lineTo(x, f(x)); g.lineTo(xb + 14, 4000); g.closePath(); }), g = Quill.cut(c, S), sl = x => Math.atan2(f(x + 10) - f(x - 10), 20), sd = o.seed || 1, ink = o.ink || P.ink(o.top); g.fillStyle = o.top; run(g, -20); g.fill();
    for (let k = 0; k < 12; k++) { g.fillStyle = P.a(o.bot, 0.17); run(g, 12 + k * 13); g.fill(); }
    every(xa, xb, 100, 90, (X, i) => { const y = f(X + 50); Quill.dabs(g, [X, y - 12, 110, 46], [o.rim, P.lite(o.top, 0.2), o.top], 12, { size: [26, 90], ang: sl(X + 50), turn: 0.1, a: 0.42, seed: mod(i, 400) + sd }); Quill.dabs(g, [X, y + 26, 110, 150], [o.top, o.bot, P.dark(o.bot, 0.2)], 14, { size: [40, 120], ang: sl(X + 50), turn: 0.12, a: 0.34, seed: mod(i, 400) + sd + 500 }); });
    every(xa, xb, 60, 40, (X, i, R) => { const L = [[], []]; for (let q = 0; q < 16; q++) { const x = X + R(0, 60), d = 6 + Math.pow(R(), 1.5) * 100, l = R(3, 7); L[q & 1].push([x, f(x) + d, x + R(-1, 3), f(x) + d - l]); } Quill.lines(g, L[0], 0.9, P.a(ink, 0.36), { b: 0.8 }); Quill.lines(g, L[1], 1, P.a(o.rim, 0.6), { b: 0.8 }); });
    Quill.glue(g); ln(c, P.along(xa - 8, xb + 8, f, 0), 1.7, ink, { a: 0, b: 0, wob: 0.4 });
  };
  const hearth = (c, x, y, s = 1) => at(c, x, y, () => { for (const [q, w, i] of [[-24, 17, 1], [25, 18, 2], [-11, 14, 5], [12, 15, 6]]) QB.rock(c, q, 7 + (i > 4 ? 3 : 0), w, { mid: '#77726e' }, i); P.beam(c, -20, 3, 14, -6, 7, '#4a3630', 3); P.beam(c, 20, 3, -13, -7, 7, '#54403a', 4); }, s);
  const racks = (c, x, y) => at(c, x, y, () => { for (const z of [-30, 34]) { P.beam(c, z, -58, z - 8, 3, 6, '#5f4838', z + 50); P.beam(c, z, -58, z + 8, 3, 6, '#6b5240', z + 51); } P.beam(c, -40, -46, 44, -46, 7, '#6f5644', 5); for (let z = 0; z < 6; z++) { const a = -29 + z * 11.6; P.beam(c, a, 2, a + 8, -86 - (z % 2) * 9, 4, ['#7c5b40', '#6b4e3c'][z & 1], z + 3); P.iron(c, poly(a + 4.6, -84 - (z % 2) * 9, a + 9, -104 - (z % 2) * 9, a + 12, -84 - (z % 2) * 9), '#98a0a8', { w: 0.9, v: 1 }); } });
  const reeds = (c, x, y, s, R) => { const L = [], T = []; for (let q = 0; q < 12; q++) { const X = x + q * 3.4, h = s * R(0.6, 1), l = R(-10, 12); L.push([X, y, X + l * 0.3, y - h * 0.5, X + l, y - h]); if (q % 4 === 1) T.push([X + l, y - h]); } Quill.lines(c, L, 2.4, '#40504e', { smooth: true, a: 0, b: 0.7 }); Quill.lines(c, L.slice(0, 7), 1.1, '#94a090', { smooth: true, a: 0, b: 0.7 }); for (const [X, Y] of T) form(c, soft(X - 2.6, Y + 2, X - 2, Y - 13, X + 1, Y - 15, X + 3, Y + 2), '#6a4c38', { w: 1 }); };
  V.near = (c, xa, xb, f) => {
    const on = (x, m = 130) => x > xa - m && x < xb + m, dark = c2 => ({ trunk: c2, leaf: c2 });
    if (xa < 1560) { // the camp: spears, stores, tents, shields drying by the fire
      for (let x = 30; x < 1500; x += 168) if (on(x)) { const k = (x / 168 | 0) % 4, y = f(x) + 6; if (k === 0) racks(c, x + 24, y); else if (k === 1) { QB.barrel(c, x, y, 34, { wood: '#80583c' }); QB.barrel(c, x + 28, y + 2, 30, { wood: '#6f4c36' }); QB.crate(c, x + 62, y, 32, { wood: '#80623f' }); QB.crate(c, x + 60, y - 31, 24, { wood: '#8d6c46' }); } else if (k === 2) at(c, x + 30, y + 4, () => A.tent(c, 0, 0, 120, 122, '#8f3e38', '#cdbf9c', { lit: 1, night: 0.3 })); else { P.beam(c, x - 20, y - 34, x + 82, y - 34, 6, '#6a5140', 4); for (const z of [-14, 76]) P.wood(c, x + z - 3, y - 40, 6, 44, '#5f4838', z + 40, true); for (let i = 0; i < 3; i++) A.crestShield(c, x + 6 + i * 28, y - 20, 13, ['#8f3438', '#3f5a74', '#b98544'][i], '#e2d2a8', ['star', 'moon', 'cross'][i], (i - 1) * 0.1); } }
      slopeLand(c, xa, xb, f, { top: '#5c5a48', bot: '#23262c', rim: '#c09a72', seed: 13 }); P.turf(c, xa, xb, x => f(x) + 2, 11, [['#30382a', '#3a4030'], ['#59603c', '#676a42'], ['#a89a68', '#8f8a58']], 9); for (const [x, s] of V.lights.near.slice(0, 4)) if (on(x)) hearth(c, x, f(x) + 6, 0.9 * s);
    }
    const f1 = from(f, 1560, 110); if (xb > 1050 && xa < 3240) { // the hill the baron's men set on fire
      for (let x = 1600; x < 3180; x += 96) if (on(x)) { const k = (x / 96 | 0) % 5, y = f1(x) + 6; if (k < 2) QB.tree(c, x, y + 4, 128 + x % 44, dark('#40302e'), x % 40, 'dead'); else if (k === 2) { for (let i = 0; i < 4; i++) P.wood(c, x + i * 24, y - 38 + (i % 2) * 9, 7, 44, '#4c3830', i + 5, true); P.beam(c, x - 8, y - 20, x + 84, y - 26, 6, '#54403a', 7); } else if (k === 3) at(c, x, y, () => { c.save(); c.rotate(-0.2); QB.boards(c, -44, -24, 88, 15, '#54403a', 5, { row: 8 }); Quill.ink(c, box(-44, -24, 88, 15), 1.5, INK); c.restore(); J.wheel(c, -24, -14, 20, '#5c4434'); }); else QB.stump(c, x, y + 4, 40, { trunk: '#4a3832' }, 4); }
      slopeLand(c, xa, xb, f1, { top: '#4f3c34', bot: '#1f1b22', rim: '#c8784a', seed: 14, ink: '#231a1e' }); P.turf(c, xa, xb, x => f1(x) + 2, 8, [['#2c2122', '#362827'], ['#5c4034', '#684a38'], ['#a8683e', '#8a5838']], 10); for (const [x, s] of V.lights.near.slice(4, 7)) if (on(x)) for (let i = -1; i < 2; i++) P.beam(c, x + i * 16 - 16, f1(x) + 8, x + i * 16 + 14, f1(x) - 4 - (i & 1) * 8, 7, '#3a2a28', i + 7);
      every(xa, xb, 40, 20, (X, i, R) => { const x = X + R(0, 40), y = f1(x) + R(6, 60); if (x > 1620 && x < 3200) { P.glow(c, x, y, 8, '#ff7a2c', 0.5); Quill.fill(c, disc(x, y, 1.3), '#ffc27a'); } });
    }
    const f2 = from(f, 3240, 110); if (xb > 2700 && xa < 6120) { // the wood
      for (let x = 3270; x < 6100; x += 58) if (on(x, 170)) { const k = (x / 58 | 0) % 7, y = f2(x) + 8; if (k < 4) QB.tree(c, x, y + 6, 140 + (x * 7) % 100, { leaf: ['#3f5c56', '#37525a', '#476456'][k % 3], dark: '#23384a', trunk: '#3c3c48' }, x % 60, 'pine'); else if (k === 4) QB.rock(c, x, y + 6, 54, { mid: '#5a6a74' }, x % 30); else QB.fern(c, x, y + 4, 46, { leaf: '#3f645e' }, x % 40); }
      slopeLand(c, xa, xb, f2, { top: '#3c5256', bot: '#18222e', rim: '#92b0ac', seed: 15, ink: '#1a2632' }); P.turf(c, xa, xb, x => f2(x) + 2, 15, [['#192a30', '#20353a'], ['#33504f', '#3e5c58'], ['#7d9c94', '#5f8280']], 11);
    }
    const f3 = from(f, 6120, 110); if (xb > 5600) { // wet ground before the wall
      for (let x = 6150; x < 9600; x += 118) if (on(x) && Math.abs(f3(x + 60) - f3(x - 30)) < 44) { // (nothing over the broken edge)
        const k = (x / 118 | 0) % 3, y = f3(x) + 6; if (k === 0) reeds(c, x, y + 6, 70, B.rng(x)); else if (k === 1) J.stakes(c, x + 20, y + 4, 0.8, '#5c4c44'); else QB.rock(c, x, y + 6, 48, { mid: '#646872' }, x % 30); }
      slopeLand(c, xa, xb, f3, { top: '#4b525c', bot: '#1d222e', rim: '#a49c9c', seed: 16, ink: '#20262f' }); P.turf(c, xa, xb, x => f3(x) + 2, 11, [['#2a333a', '#333c42'], ['#535c58', '#5e665e'], ['#98988c', '#7e8480']], 12); for (const [x, s] of V.lights.near.slice(7)) if (on(x)) hearth(c, x, f3(x) + 6, 0.9 * s);
    }
  };
  // close to the glass: 0, 0 = the foot of the picture
  V.front = (c, k, i) => {
    const R = B.rng(i * 7 + k * 5 + 3), blades = (x0, n, h, cols) => { const L = [[], []]; for (let q = 0; q < n; q++) { const x = x0 + q * 7 + R(-3, 3), l = R(-26, 30), H = h * R(0.6, 1); L[q & 1].push([x, 40, x + l * 0.2, 40 - H * 0.55, x + l, 40 - H]); } Quill.lines(c, L[0], 7, cols[0], { smooth: true, a: 0, b: 0.9 }); Quill.lines(c, L[1], 5, cols[1], { smooth: true, a: 0, b: 0.9 }); };
    if (k === 0) { blades(20, 40, 118, ['#1d2322', '#2c332c']); if (i) { QB.rock(c, 210, 50, 120, { mid: '#33353a' }, 5); blades(170, 14, 70, ['#1d2322', '#2c332c']); } }
    else if (k === 1) { QB.rock(c, 120 + i * 60, 50, 130, { mid: '#33292b' }, 7 + i); blades(40, 34, 84, ['#1f1719', '#35252a']); }
    else if (k === 2) for (let q = 0; q < 3; q++) QB.fern(c, 60 + q * 90, 40, 150 + R(0, 60), { leaf: q % 2 ? '#1b2f38' : '#22393f' }, q + i * 9);
    else { QB.rock(c, 90 + i * 90, 50, 140, { mid: '#363c48' }, 9 + i); blades(160 - i * 120, 22, 110, ['#1c232c', '#2a333a']); }
  };

  /* ---------- the road ---------- */
  const RP = [
    { soil: 'field', col: '#8f7252', turf: [['#30382a', '#3a4030'], ['#606640', '#6e7046'], ['#aea06c', '#948e5c']], len: 12 }, { soil: 'mud', col: '#6e5344', turf: [['#2c2122', '#362827'], ['#604436', '#6c4c3a'], ['#aa6c42', '#8c5a3a']], len: 8 },
    { soil: 'night', col: '#5b646c', turf: [['#192a30', '#20353a'], ['#33504f', '#3e5c58'], ['#7d9c94', '#5f8280']], len: 14 }, { soil: 'vault', cob: ['#868a92', '#777c86', '#959aa0', '#6b707a', '#8a8482'], turf: 0 }];
  const one = (c, xa, xb, f, k) => {
    const Z = RP[k], sl = x => Math.atan2(f(x + 10) - f(x - 10), 20), col = Z.col || '#7c808a', S = Quill.path(g => { const a = Math.floor((xa - 8) / 6) * 6; g.moveTo(a, f(a) - 10); for (let x = a; x <= xb + 8; x += 6) g.lineTo(x, f(x) - 10); for (let x = Math.ceil((xb + 8) / 6) * 6; x >= a; x -= 6) g.lineTo(x, f(x) + 28); g.closePath(); });
    P.ground(c, xa, xb, f, Z.soil, 22); const g = Quill.cut(c, S); g.fillStyle = col; g.fillRect(xa - 20, -9999, xb - xa + 40, 19999); every(xa, xb, 80, 60, (X, i) => Quill.dabs(g, [X, f(X + 40) - 12, 90, 42], [P.lite(col, 0.4), P.dark(col, 0.24), col, P.lite(col, 0.2)], 15, { size: [16, 60], ang: sl(X + 40), turn: 0.08, a: 0.4, seed: mod(i, 500) }));
    if (Z.cob) M.cobbles(g, xa, xb, f, Z.cob); else {
      for (const d of [1, 14]) { ln(g, P.along(xa, xb, f, x => d + Math.sin(x * 0.02 + d) * 1.4), 5, P.a(P.dark(col, 0.5), 0.55), { a: 0, b: 0, wob: 0.7 }); ln(g, P.along(xa, xb, f, x => d + 3 + Math.sin(x * 0.02 + d) * 1.4), 1.4, P.a(P.lite(col, 0.6), 0.6), { a: 0, b: 0, wob: 0.5 }); }
      every(xa, xb, 40, 30, (X, i, R) => { const L = [], x = X + R(0, 30), y = f(x) + R(4, 12); for (const s of [-1, 1]) L.push([x + s * 1, y - 2.4, x + s * 3, y, x + s * 2.2, y + 2.4]); Quill.lines(g, L, 1.2, P.a(P.dark(col, 0.6), 0.6), { smooth: true }); for (let q = 0; q < 3; q++) { const X2 = X + R(0, 40); QB.ball(g, X2, f(X2) + R(-7, 25), R(1, 3), P.lite(col, 0.2), q); } if (k < 2) { const H = []; for (let q = 0; q < 5; q++) { const X2 = X + R(0, 40), Y = f(X2) + R(-7, 25); H.push([X2, Y, X2 + R(-8, 8), Y + R(-2, 2)]); } Quill.lines(g, H, 1.2, k ? '#2c2020' : '#cfae6c', {}); } else for (let q = 0; q < 2; q++) QB.leaf(g, X + R(0, 40), f(X) + R(-6, 24), R(5, 8), R(-1, 1), R.pick(['#7d6a48', '#5f7a64', '#8a7a50'])); });
    }
    if (k !== 1) every(xa, xb, 150, 60, (X, i, R) => { const x = X + R(0, 90), w = R(18, 38), Y = f(x) + R(3, 16); if (R() < 0.45 || Math.abs(f(x - 20) - f(x + 20)) > 7) return; const O = disc(x, Y, w, 3.8, sl(x)); Quill.fill(g, O, ['#8a7f84', '', '#7f9aa6', '#7d8a9c'][k]); ln(g, [x - w * 0.5, Y - 1.2, x + w * 0.4, Y - 1.2], 1.4, 'rgba(236,232,224,0.7)', {}); Quill.ink(g, O, 1.1, 'rgba(28,22,26,0.7)', { wob: 0.3 }); });
    g.fillStyle = 'rgba(30,18,22,0.2)'; every(xa, xb, 8, 8, X => g.fillRect(X, f(X + 4) + 18, 8.6, 14)); Quill.glue(g); ln(c, P.along(xa, xb, f, 27), 2, INK, { a: 0, b: 0, wob: 0.5 });
    if (Z.turf) P.turf(c, xa, xb, x => f(x) + 31 + Math.sin(x * 0.11) * 2, Z.len, Z.turf, 9 + k); else M.kerb(c, xa, xb, f, ['#969aa2', '#868a94', '#a2a4a8']);
  };
  V.road = (c, xa, xb, f, zone) => {
    const [a, b, m0] = zone(xa), [a1, , m1] = zone(xb); if (a === a1 && m0 === m1) { one(c, xa, xb, f, m0 < 0.5 ? a : b); return; }
    one(c, xa, xb, f, a === a1 ? a : a1); const lo = Math.min(f(xa), f(xb)) - 80, S = box(xa - 12, lo, xb - xa + 24, 1200), g = Quill.cut(c, S), k2 = a === a1 ? b : a1 + 1; one(g, xa, xb, f, k2); g.globalCompositeOperation = 'destination-in'; const G = g.createLinearGradient(xa, 0, xb, 0); for (let i = 0; i <= 8; i++) { const [p, , m] = zone(xa + (xb - xa) * i / 8); G.addColorStop(i / 8, `rgba(0,0,0,${p + 1 === k2 ? L01(m * 1.2 - 0.1).toFixed(3) : 0})`); } g.fillStyle = G; g.fillRect(xa - 40, lo - 200, xb - xa + 80, 1700); g.globalCompositeOperation = 'source-over'; Quill.glue(g);
  };
  const L01 = u => Math.max(0, Math.min(1, u));
  V.mud = (c, xa, xb, f, x0, x1) => { // the ditch's floor: deep mud, churned up, the fire in its puddles
    const a = Math.max(xa, x0), b = Math.min(xb, x1); if (b <= a) return; const e = x => { const u = L01(Math.min((x - x0) / 120, (x1 - x) / 160)); return u * u * (3 - 2 * u); }, top = x => f(x) - 9 + Math.sin(x * 0.05) * 2.4 + Math.sin(x * 0.13) * 1.2 + (1 - e(x)) * 26, low = x => f(x) + 6 + e(x) * (46 + Math.sin(x * 0.027) * 12 + Math.sin(x * 0.071 + 1) * 7 + Math.sin(x * 0.19) * 2.5);
    const S = Quill.path(g => { g.moveTo(a, top(a)); for (let x = a; x <= b; x += 5) g.lineTo(x, top(x)); for (let x = b; x >= a; x -= 5) g.lineTo(x, low(x)); g.closePath(); }), g = Quill.cut(c, S); g.fillStyle = '#6b5344'; g.fillRect(a - 20, -9999, b - a + 40, 19999);
    every(a, b, 60, 60, (X, i) => Quill.dabs(g, [X, f(X) - 14, 70, 66], ['#8a6e58', '#4a3a34', '#5d483c', '#a2866a'], 16, { size: [18, 60], ang: 0, turn: 0.2, a: 0.5, seed: mod(i, 300) })); every(a, b, 54, 60, (X, i, R) => { const x = X + R(0, 40), y = f(x) + R(2, 34), w = R(12, 32), O = disc(x, y, w, 4); Quill.fill(g, O, i % 2 ? '#7d8c96' : '#b98a66'); ln(g, [x - w * 0.5, y - 1.2, x + w * 0.4, y - 1.2], 1.3, 'rgba(255,232,200,0.7)', {}); Quill.ink(g, O, 1.1, 'rgba(36,24,24,0.7)', { wob: 0.3 }); const L = []; for (let q = 0; q < 5; q++) { const X2 = X + R(0, 54), Y = f(X2) + R(-4, 38); L.push([X2, Y, X2 + R(4, 9), Y - R(3, 6), X2 + R(12, 20), Y + 1]); } Quill.lines(g, L, 1.3, 'rgba(40,26,24,0.7)', { smooth: true }); });
    Quill.glue(g); const Q = []; for (let x = a; x <= b; x += 5) Q.push(x, top(x)); ln(c, Q, 1.8, INK, { a: 0, b: 0, wob: 0.5 }); const D = []; for (let x = a; x <= b; x += 5) D.push(x, low(x)); ln(c, D, 1.4, 'rgba(34,22,24,0.55)', { a: 0, b: 0, wob: 0.8 });
  };

  /* ---------- the water ---------- */
  V.bank = (c, side) => { // where the road breaks off: an old quay wall, its top stones gone. 0, 0 = the road's end; side -1 = the land is on the left
    c.save(); c.scale(side, 1); P.wall(c, -24, 6, 84, 330, '#6b7078', side + 4, { row: 21, moss: '#5f7466', weeds: 0.2, w: 2, P: poly(-8, 16, 8, 8, 10, 30, 30, 26, 32, 52, 47, 50, 50, 92, 56, 334, -17, 334, -17, 300, -6, 298, -6, 256, -21, 254, -21, 214, -7, 212, -7, 172, -18, 170, -18, 130, -6, 128, -6, 88, -20, 86, -20, 50, -8, 48) }); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lg(c, 0, 0, 0, 330, ['rgba(20,24,38,0.04)', 'rgba(20,24,38,0.5)', 'rgba(16,20,34,0.86)']); c.fillRect(-24, 0, 86, 340); c.fillStyle = lg(c, -8, 0, 18, 0, ['rgba(16,18,30,0.6)', 'rgba(16,18,30,0)']); c.fillRect(-24, 0, 54, 340); c.restore();
  };
  // a piece of the water, w wide, its surface at 0: painted strokes, the moon and the fire in it
  V.pool = (c, w) => {
    c.fillStyle = lg(c, 0, 0, 0, 260, ['#6d8f9c', '#3f6072', '#22384a', '#121e2c']); c.fillRect(0, 0, w, 420); const R = B.rng(9), L = [[], [], []]; Quill.dabs(c, [0, 2, w, 130], ['#89a9b2', '#2f4c5e', '#557686'], 70, { size: [40, 130], ang: 0, turn: 0.03, a: 0.4, seed: 5 }); for (let i = 0; i < 90; i++) { const x = R(0, w), y = 4 + Math.pow(R(), 1.5) * 150, l = R(8, 34); L[i % 3].push([x, y, x + l * 0.5, y - R(0.6, 1.8), x + l, y]); } Quill.lines(c, L[0], 1.3, 'rgba(226,236,232,0.55)', { smooth: true }); Quill.lines(c, L[1], 1.2, 'rgba(22,38,52,0.6)', { smooth: true }); Quill.lines(c, L[2], 1.2, 'rgba(236,190,130,0.45)', { smooth: true });
  };

  /* ---------- the baron's wall ---------- */
  const STONE = '#767b88', slit = (c, x, y, h) => { // an arrow loop: a cross cut in a frame of dressed stone, a lamp far inside
    P.wall(c, x - 15, y - 8, 30, h + 16, '#8a8e98', 5, { row: 13, plain: true, P: box(x - 15, y - 8, 30, h + 16), w: 1.3 }); const S = poly(x - 3, y, x + 3, y, x + 3, y + h * 0.34, x + 9, y + h * 0.34, x + 9, y + h * 0.34 + 6, x + 3, y + h * 0.34 + 6, x + 4.6, y + h, x - 4.6, y + h, x - 3, y + h * 0.34 + 6, x - 9, y + h * 0.34 + 6, x - 9, y + h * 0.34, x - 3, y + h * 0.34); Quill.fill(c, S, lg(c, 0, y, 0, y + h, ['#5c3a28', '#c98a4a', '#6d432a'])); Quill.shade(c, S, INK, { a: 0.5, k: 0.5 }); Quill.ink(c, S, 1.4, INK); };
  const ivy = (c, x, h, seed) => { const R = B.rng(seed + 3), L = [], T = []; for (let k = 0; k < 3; k++) { const q = [x + R(-8, 8), FL - 2]; for (let i = 1; i < 5; i++) q.push(x + Math.sin(i + seed + k * 2) * (8 + i * 6), FL - 2 - h * i / 4 * R(0.8, 1)); L.push(q); T.push([q[4], q[5] - 4, 15 + h * 0.05, 0.1], [q[8], q[9], 12, 0.2], [q[2], q[3], 19, 0]); } Quill.lines(c, L, 2.2, '#463a34', { smooth: true, a: 0, b: 0.8 }); QB.leaves(c, T, QB.pal({ leaf: ['#4f6a50', '#46624e', '#5c7050'][seed % 3] }), { l: 8, seed: seed + 5, hang: 0.7 }); };
  const merlon = (c, x, y, i) => { P.wall(c, x, y - 33, 30, 35, '#7f848f', mod(i, 40) + 60, { row: 17, w: 1.6 }); P.wall(c, x - 2, y - 37, 34, 7, '#989ca4', mod(i, 40) + 3, { row: 7, plain: true, w: 1.3 }); };
  V.wall = (c, xa, xb, x0) => { // from its corner tower at x0, its walk on a level with the siege tower's top deck
    const T = FL - 262; if (xb < x0 - 80) return; const a = Math.max(xa, x0); c.save(); c.beginPath(); c.rect(x0, T - 60, xb - x0 + 10, 700); c.clip(); P.wall(c, a - 2, T, xb - a + 6, 268, STONE, 3, { row: 27, moss: '#66775c', weeds: 0.05, ink: 0, P: box(a - 2, T, xb - a + 6, 268) }); c.fillStyle = lg(c, 0, T, 0, FL, ['rgba(26,28,46,0.3)', 'rgba(26,28,46,0.12)', 'rgba(20,20,34,0.5)']); c.fillRect(a - 2, T, xb - a + 6, 268);
    every(xa, xb, 420, 90, (q, i) => { const X = x0 + 190 + q; if (X < x0) return; c.fillStyle = 'rgba(18,18,30,0.4)'; c.fillRect(X + 48, T + 34, 15, 236); P.wall(c, X, T + 36, 48, 234, '#8a8e98', mod(i, 9) + 40, { row: 27, round: 1, moss: '#66775c', P: poly(X, T + 36, X + 48, T + 36, X + 53, T + 272, X - 5, T + 272) }); P.wall(c, X - 4, T + 20, 56, 20, '#9da1a8', 7, { row: 20, plain: true, P: poly(X - 4, T + 40, X + 24, T + 18, X + 52, T + 40) }); c.fillStyle = lg(c, 0, T + 40, 0, FL, ['rgba(20,20,34,0)', 'rgba(20,20,34,0.4)']); c.fillRect(X - 5, T + 40, 58, 232); });
    every(xa, xb, 210, 80, (q, i) => { const X = x0 + 96 + q; if (X < x0 + 20) return; P.glow(c, X, T + 104, 40, '#ffb060', 0.2); slit(c, X, T + 80, 46); if (mod(i, 3) === 1) { P.beam(c, X + 30, T + 44, X + 86, T + 44, 5, '#4d4446', 4); P.cloth(c, poly(X + 34, T + 46, X + 82, T + 46, X + 82, T + 138, X + 58, T + 122, X + 34, T + 138), ['#3a3742'], { n: 4, hem: '#b98f44', seed: mod(i, 9) }); A.charge(c, X + 58, T + 84, 16, 'boar', '#c9a04c'); } });
    every(xa, xb, 118, 60, (q, i) => { const X = x0 + 50 + q; if (X > x0 + 20 && mod(i * 7, 5) < 3) ivy(c, X, 60 + mod(i * 37, 90), mod(i, 50)); });
    c.fillStyle = 'rgba(18,18,30,0.5)'; c.fillRect(a - 2, T + 16, xb - a + 6, 15); every(xa, xb, 34, 34, (q, i) => P.wall(c, q, T + 9, 17, 23, '#8d919a', mod(i, 9), { row: 23, plain: true, w: 1.4, P: poly(q, T + 9, q + 17, T + 9, q + 14, T + 32, q + 3, T + 32) })); P.wall(c, a - 2, T - 5, xb - a + 6, 16, '#969aa2', 9, { row: 16, plain: true, ink: 0, P: box(a - 2, T - 5, xb - a + 6, 16) }); for (const y of [T - 5, T + 11]) ln(c, [a - 2, y, xb + 6, y], 1.6, INK, { a: 0, b: 0, wob: 0.3 }); c.restore();
  };
  V.merlons = (c, xa, xb, x0, x1) => { c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, 2000); c.clip(); every(Math.max(xa, x0), Math.min(xb, x1), 46, 46, (q, i) => merlon(c, q, FL - 264, i)); c.restore(); };
  V.corner = c => { P.wall(c, -52, -330, 104, 372, '#7f848f', 8, { row: 25, round: 1, moss: '#66775c', w: 2.2 }); c.fillStyle = lg(c, -52, 0, 52, 0, ['rgba(16,18,34,0.55)', 'rgba(16,18,34,0)', 'rgba(255,226,190,0.12)', 'rgba(16,18,34,0.36)']); c.fillRect(-52, -330, 104, 372); slit(c, -6, -230, 48); P.wall(c, -60, -343, 120, 17, '#989ca4', 4, { row: 17, plain: true }); for (let i = 0; i < 4; i++) P.wall(c, -60 + i * 32, -370, 24, 29, '#858a94', i + 3, { row: 14, w: 1.6 }); };
  // the gatehouse: its front at x0, the walk 250 above the road. The walk is breached in two places
  const torn = (g, a, b, T) => { g.lineTo(a, T); g.lineTo(a + 7, T + 14); g.lineTo(a + 5, T + 27); g.lineTo(a + 20, T + 30); g.lineTo(a + 24, T + 47); g.lineTo(b - 34, T + 53); g.lineTo(b - 28, T + 36); g.lineTo(b - 12, T + 32); g.lineTo(b - 9, T + 15); g.lineTo(b, T); };
  V.gate = (c, xa, xb, x0, x1, holes) => {
    const T = FL - 250; if (xb < x0 - 60) return; const a = Math.max(xa, x0), S = Quill.path(g => { g.moveTo(x0, T); for (const [p, q] of holes) torn(g, p, q, T); g.lineTo(x1, T); g.lineTo(x1, FL + 460); g.lineTo(x0, FL + 460); g.closePath(); });
    for (const [p, q] of holes) if (q > xa - 20 && p < xb + 20) { P.wall(c, p - 14, T + 2, q - p + 28, 70, '#4f535f', 6, { row: 13, weeds: 0.1, ink: 0, P: box(p - 14, T + 2, q - p + 28, 70) }); c.fillStyle = lg(c, 0, T, 0, T + 60, ['rgba(18,18,30,0.3)', 'rgba(18,18,30,0.8)']); c.fillRect(p - 14, T + 2, q - p + 28, 70); P.beam(c, p - 6, T + 24, q + 6, T + 40, 9, '#6a5140', 4); P.beam(c, p + 10, T + 58, p + 34, T + 12, 8, '#5d4738', 5); }
    const g = Quill.cut(c, S); P.wall(g, a - 2, T, xb - a + 8, 720, '#80858f', 17, { row: 30, moss: '#66775c', weeds: 0.05, ink: 0, P: box(a - 2, T, xb - a + 8, 720) }); g.fillStyle = lg(g, 0, T, 0, T + 330, ['rgba(20,20,36,0.05)', 'rgba(20,20,36,0.4)', 'rgba(16,16,30,0.86)']); g.fillRect(xa - 2, T, xb - xa + 6, 720); g.fillStyle = lg(g, x0, 0, x0 + 70, 0, ['rgba(255,206,150,0.24)', 'rgba(255,206,150,0)']); g.fillRect(x0, T, 70, 700); for (let y = 0; y < 24; y++) for (const [X, s] of [[x0, 1], [x1, -1]]) { const w = y % 2 ? 26 : 40; if (X + s * 40 > xa - 60 && X < xb + 60) P.wall(g, s > 0 ? X : X - w, T + 14 + y * 30, w, 30, '#9a9ea6', y + 3, { row: 30, plain: true, w: 1.5 }); } Quill.glue(g); Quill.ink(c, S, 2, INK, { seed: 3, wob: 0.4 });
    let p = x0; for (const [h0, h1] of [...holes, [x1, x1]]) { const l = Math.max(p - (p === x0 ? 8 : 0), xa - 20), r = Math.min(h0 + 2, xb + 20); if (r > l) P.wall(c, l, T - 4, r - l, 14, '#a3a6ac', 5, { row: 14, plain: true, w: 1.6, P: box(l, T - 4, r - l, 14) }); p = h1 - 2; }
    every(xa, xb, 170, 40, (q, i) => { const X = q + 80; if (X < x0 + 40 || X > x1 - 20 || holes.some(z => X > z[0] - 40 && X < z[1] + 40)) return; P.glow(c, X, T + 96, 36, '#ffb060', 0.2); slit(c, X, T + 74, 44); });
  };
  V.parapet = (c, xa, xb, x0, x1, holes) => { const T = FL - 250; c.save(); c.beginPath(); c.rect(x0, T - 60, x1 - x0, 80); c.clip(); every(xa, xb, 46, 46, (q, i) => { const z = holes.find(h => q + 32 > h[0] - 4 && q < h[1] + 4); if (!z) merlon(c, q, T, i); else if (q + 20 < z[0] || q > z[1] - 8) P.wall(c, q, T - 16, 30, 18, '#7f848f', mod(i, 9), { row: 9, w: 1.5, P: poly(q, T + 2, q + 2, T - 12, q + 11, T - 17, q + 17, T - 7, q + 30, T - 5, q + 30, T + 2) }); }); let p = x0; for (const [a, b] of [...holes, [x1, x1]]) { P.wall(c, p, T - 13, a - p, 16, '#6d717c', 3, { row: 16, plain: true, w: 1.4, P: box(p, T - 13, a - p, 16) }); p = b; } c.restore(); };
  Quill.pens(V, ['mound', 'skirt', 'sky', 'far', 'mid', 'near', 'front', 'road', 'mud', 'bank', 'pool', 'wall', 'merlons', 'corner', 'gate', 'parapet']);
  return V;
})();
