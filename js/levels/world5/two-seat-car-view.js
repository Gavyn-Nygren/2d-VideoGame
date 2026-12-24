/* Pip & Bo - 5-1 Two-Seat Car: laying the world out (tripScenery), the light of the day (tripLight), the set pieces that
   move (ferry, whale, drawbridge, tunnel) and the whole picture, back to front (tripDraw, tripTop, tripHud). */
'use strict';

/* ---------- where everything stands ---------- */
function tripScenery(st) {
  if (TA.props) { tripReset(); return; }
  const cell = 20, cw = Math.ceil(9120 / cell), chh = Math.ceil(4140 / cell), road = new Uint8Array(cw * chh), near = new Uint8Array(cw * chh), mark = (m, x, y, r, v = 1) => { for (let j = Math.max(0, Math.floor((y - r) / cell)); j <= Math.min(chh - 1, Math.floor((y + r) / cell)); j++) for (let i = Math.max(0, Math.floor((x - r) / cell)); i <= Math.min(cw - 1, Math.floor((x + r) / cell)); i++) if (Math.hypot((i + 0.5) * cell - x, (j + 0.5) * cell - y) < r + 8) m[j * cw + i] |= v; };
  for (let x = 0; x < 300; x += 20) mark(road, x, 1000, 100);
  for (let i = 0; i < TP.N; i += 2) { mark(road, TP.X[i], TP.Y[i], TP.HW[i] + TP.VG[i] + 2); mark(near, TP.X[i], TP.Y[i], 430); if (TP.Y[i] < 1960 && TP.X[i] > 6990) for (const s of [-1, 1]) if (Math.cos(TP.A[i]) * s > 0.3) for (const d of [40, 90]) { const l = s * (TP.HW[i] + TP.VG[i]); mark(road, TP.X[i] - Math.sin(TP.A[i]) * l, TP.Y[i] + Math.cos(TP.A[i]) * l + d, 16, 2); } }
  const P = TA.props = [], D = TA.decals = []; TA.rows = null;
  const block = (x0, y0, x1, y1, v = 4) => { for (let j = Math.max(0, Math.floor(y0 / cell)); j <= Math.min(chh - 1, Math.floor(y1 / cell)); j++) for (let i = Math.max(0, Math.floor(x0 / cell)); i <= Math.min(cw - 1, Math.floor(x1 / cell)); i++) road[j * cw + i] |= v; };
  const free = (x0, y0, x1, y1, m = 255) => { if (x0 < 0 || y1 > 4140 || x1 > 9120) return false; for (let j = Math.max(0, Math.floor(y0 / cell)); j <= Math.min(chh - 1, Math.floor(y1 / cell)); j++) for (let i = Math.floor(x0 / cell); i <= Math.min(cw - 1, Math.floor(x1 / cell)); i++) if (road[j * cw + i] & m) return false; return true; };
  // its foot must be clear of everything, its whole picture clear of the road
  const fits = (key, x, y, k = 1) => { const A = TP_ART[key], b = A.b; return free(x - b[0] * 0.8 * k, y - b[1] * 0.92 * k, x + b[2] * 0.8 * k, y, 1) && free(x - b[0] * 0.7 * k, y - Math.max(4, A.solid), x + b[2] * 0.7 * k, y + 3); };
  const R = Brush.rng(77), put = (key, x, y, v = R.int(0, 99), o) => { const A = TP_ART[key], q = Object.assign({ key, x, y, v: v % A.n, k: 1 }, o); P.push(q); if (A.solid) block(x - A.b[0] * 0.7, y - A.solid, x + A.b[2] * 0.7, y + 2); return q; };
  const tryPut = (key, x, y, v, o) => (fits(key, x, y, o && o.k) ? put(key, x, y, v, o) : null);
  // a row along the road between two places: side -1 the far side, 1 the near side; it moves out until it fits
  const row = (s0, s1, step, side, key, o = {}) => { let i = 0; for (let s = s0; s <= s1; s += step * (o.even ? 1 : R(0.85, 1.2)), i++) { const e = tripAt(s), k = Array.isArray(key) ? key[i % key.length] : key; for (let g = o.gap || 6; g < (o.gap || 6) + (o.far || 190); g += 12) { const p = tripPos(s, side * (e.hw + e.vg + g)), b = TP_ART[k].b, y = p.y + (Math.cos(e.a) * side > 0.3 ? b[1] * 0.93 : 0); if (fits(k, p.x, y)) { put(k, p.x, y, o.v === undefined ? i + (o.v0 || 0) : o.v); break; } } } };
  const dec = (x0, y0, x1, y1, paint, under) => D.push({ x0, y0, x1, y1, paint, under }), S = tripS, B = Brush;
  // on the edge of the road, on the verge itself (posts, lamps)
  const post = (key, s, l, v = 0, o) => { const p = tripPos(s, l); P.push(Object.assign({ key, x: p.x, y: p.y, v, k: 1 }, o)); };

  /* Maple Street */
  TA.parked = [{ x: 258, y: 1000, a: 1.5708, kind: 'truck', col: 0 }];   // moving day: the van stands across the road behind them
  row(150, S('zebra', -150), 172, -1, 'house', { gap: 26, far: 120 }); row(S('zebra', 200), S('farm', -420), 190, -1, 'house', { gap: 24, v0: 3, far: 140 }); row(120, S('zebra', -200), 190, 1, 'house', { gap: 12, v0: 2, far: 60 }); row(S('zebra', 260), S('farm', -560), 200, 1, 'house', { gap: 14, v0: 5, far: 80 });
  for (const q of P.filter(p => p.key === 'house')) { const dx = q.v & 1 ? 26 : -26, n = tripNear(q.x + dx, q.y), far = n.l < 0, ey = tripPos(n.s, (far ? -1 : 1) * (n.hw + 22)); if (far) dec(q.x - 40, q.y - 10, q.x + 60, ey.y + 10, (c, V) => TF.path(c, V, q.x + dx, q.y - 1, ey.y - 1, (q.x | 0) & 127), true); if (far) P.push({ key: 'mail', x: q.x + dx + 20, y: ey.y - 24, v: q.v, k: 1 }); }
  // garden fences and hedges: piece beside piece from one front path to the next, each leaning with the slope of the road
  { const L = 62, F = P.filter(p => p.key === 'house' && tripNear(p.x, p.y).l < 0).sort((a, b) => a.x - b.x).map(q => ({ v: q.v, y: q.y, x: q.x + (q.v & 1 ? 26 : -26) }));
    const kerb = (X, y) => { let s = tripNear(X, y + 14).s; for (let i = 0; i < 4; i++) { const e = tripAt(s), p = tripPos(s, -(e.hw + e.vg + 5)); s += (X - p.x) * Math.cos(e.a); } const e = tripAt(s); return tripPos(s, -(e.hw + e.vg + 5)).y; };
    const run = (q, x0, n) => { for (let i = 0; i < n; i++) { const X = x0 + (i + 0.5) * L, y0 = kerb(X - L / 2, q.y), y1 = kerb(X + L / 2, q.y); P.push({ key: q.v % 2 ? 'picket' : 'hedge', x: X, y: (y0 + y1) / 2, v: i, k: 1, lean: (y1 - y0) / L }); block(X - 30, Math.min(y0, y1) - 8, X + 30, Math.max(y0, y1)); } };
    F.forEach((q, i) => { const b = F[i + 1], x0 = q.x + 32, w = b ? b.x - 24 - x0 : 1e3, n = Math.floor(w / L); if (!i) run(q, q.x - 24 - L, 1); if (n > 5) { run(q, x0, 2); if (b) run(b, b.x - 24 - 2 * L, 2); } else if (n > 0) { const h = Math.ceil(n / 2), d = x0 + (w - n * L) / 2; run(q, d, h); run(b, d + h * L, n - h); } }); }
  for (let s = 90, i = 0; s < S('farm', -300); s += 210, i++) { if (Math.abs(s - S('zebra')) < 60) continue; const e = tripAt(s); post('lamp', s, (i & 1 ? 1 : -1) * (e.hw + 30), 1); }
  row(200, S('farm', -350), 330, -1, ['swing', 'washing', 'table'], { gap: 180, far: 60 }); for (const [s, l] of [[S('zebra', 60), -70], [S('zebra', 90), 72]]) post('bench', s, l);

  /* Woolly Lane */
  put('barn', 2560, 700, 0); put('silo', 2672, 690, 0); put('mill', 3380, 880, 0); put('cow', 2830, 850, 1); put('cow', 2930, 906, 0); put('cow', 2780, 900, 2); put('scare', 3080, 905, 0); put('mill', 3980, 1060, 0); put('barn', 2700, 1430, 0); put('cow', 3450, 1330, 2); put('cow', 3560, 1380, 0); put('scare', 3150, 1440, 0);
  const field = (x0, y0, x1, y1, kind, sk = 0) => { dec(x0 - 60, y0 - 26, x1 + 60, y1 + 12, (c, V) => TF.field(c, V, x0, y0, x1, y1, kind, sk), true); block(x0 - 20, y0, x1 + 20, y1, 5); };
  field(2960, 700, 3260, 850, 'wheat', 30); field(3480, 760, 3680, 860, 'cabbage', -20); field(3600, 1200, 3860, 1330, 'lavender', -30); field(3960, 860, 4180, 990, 'cabbage', 0); field(2280, 960, 2480, 1100, 'wheat', 30);
row(S('farm', 150), S('tractor', 260), 150, -1, ['bale', 'sunfl', 'hive', 'bale'], { gap: 26 }); row(S('farm', 180), S('tractor', 300), 170, 1, ['sunfl', 'bale', 'sunfl'], { gap: 20 });
  // a pond
  dec(3620, 630, 3870, 780, (c, V) => TF.pond(c, V, 3745, 700, 78, 36), true); block(3655, 655, 3840, 750, 5);

  /* Burger Barn */
  const bx = tripPos(S('burger', 420), 0); put('burger', bx.x - 70, bx.y - 90, 0); put('menu', bx.x - 236, bx.y - 92, 0); post('speaker', S('burger', 236), -64); put('pole', bx.x - 330, bx.y - 96, 0); for (const [i, x] of [bx.x + 100, bx.x + 180, bx.x + 260].entries()) put('table', x, bx.y - 104 - (i & 1) * 34, i);
  dec(4260, 730, 5000, 900, (c, V) => TF.park(c, V, 4300, 784, 632, 90, 4574, 742)); block(4280, 770, 4950, 885, 5); TA.parked.push(...[[4334, 0], [4428, 2], [4475, 5], [4616, 7], [4710, 3], [4804, 1], [4898, 6]].map(([x, col], i) => ({ x, y: 826, a: i % 3 ? -1.5708 : 1.5708, kind: ['sedan', 'hatch', 'van'][i % 3], col })));
  for (const b of st.stops) dec(tripAt(b.s).x - 70, 620, tripAt(b.s).x + 70, 770, c => tripOnRoad(c, b.s, b.l, q => TF.stop(q, b.len)));

  /* Eagle Pass */
  put('warn', 5330, 560, 1); post('warn', S('tunnelEnd', 130), -78, 0); post('warn', S('snap', 60), -80, 2); post('scope', S('tunnelEnd', 210), -76); post('bench', S('tunnelEnd', 260), -74);
  for (const [i, a] of [[0, 'snap']]) { for (let s = S('snap', 120); s < S('harbor', -150); s += 46) { const q = tripAt(s), side = q.k > 0 ? -1 : 1; if (Math.abs(q.k) > 0.0034) post('chev', s, side * (q.hw + q.vg - 1), q.k > 0 ? 1 : 0); } }
  TA.rails = []; for (const side of [-1, 1]) for (let s = S('farm', side > 0 ? 90 : 30); s < S('burger', -130); s += 36) if (![S('sheep1', -190), S('sheep1', 480), S('tractor', 40)].some(q => Math.abs(q - s) < 70)) TA.rails.push({ s, side, wood: 1 }); for (const q of TA.rails) q.last = !TA.rails.some(o => o.side === q.side && o.s === q.s + 36); for (let s = S('tunnelEnd', 20); s < S('harbor', -210); s += 40) for (const side of [-1, 1]) { const q = tripAt(s); if (Math.cos(q.a) * side > 0.25 || Math.abs(q.k) > 0.003) TA.rails.push({ s, side }); }
  dec(6090, 200, 7070, 700, (c, V) => TF.tunnel(c, V)); block(6170, 200, 7010, 330, 4); block(6170, 520, 7010, 700, 4); for (let x = 6300; x < 6960; x += 165) P.push({ key: 'walllamp', x, y: 430 - 50 - 14 - 8, v: 0, k: 1 });

  /* the harbour */
  const rx = tripPos(S('harbor', 95), 0); dec(rx.x - 170, 1800, rx.x + 170, 2060, c => TF.gravel(c, Math.round(S('harbor', -40) / 10), Math.round(S('harbor', 230) / 10)));
  put('shed', tripPos(S('harbor', 270), 0).x, tripPos(S('harbor', 270), -100).y, 0); row(S('harbor', -120), S('harbor', 90), 104, -1, 'boxes', { gap: 14, far: 40, even: 1 }); put('crane', 8690, 2150, 0); put('boxes', 7600, 2142, 2); put('boxes', 7860, 2146, 1); put('boxes', 7990, 2140, 3); put('light', 8930, 2150, 0); row(S('harbor', 420), S('pier', -40), 90, -1, ['barrels', 'boxes', 'barrels'], { gap: 12, far: 60 }); put('shed', 8700, 1960, 0); for (let x = 7620; x < 9080; x += 88) if (Math.abs(x - 8430) > 110) P.push({ key: 'bollard', x, y: 2162, v: 0, k: 1 });
  for (const [k, x, y, v] of [['boat', 8180, 2250, 0], ['boat', 8640, 2262, 1], ['boat', 8060, 2380, 2], ['boat', 8740, 2520, 3], ['boat', 8130, 2840, 3], ['boat', 8780, 2960, 2], ['boat', 8160, 3220, 1], ['boat', 8690, 3250, 0], ['buoy', 8240, 2620, 0], ['buoy', 8620, 2700, 1], ['buoy', 8250, 3040, 1], ['buoy', 8610, 3110, 0]]) P.push({ key: k, x, y, v, k: 1 });

  /* City Lights */
  const cy = 3560, cross = st.lights.map(L => tripAt(L.s).x), kerb = 132; let v = 0; for (let x = 8060; x > 5640;) { const vv = v++ % 12, w = [180, 150, 196, 160, 204, 150, 186, 170, 200, 156, 190, 176][vv]; const X = x - w / 2, hitC = cross.find(q => Math.abs(q - X) < w / 2 + 84); if (hitC) { x = hitC - 84; v--; continue; } P.push({ key: 'block', x: X, y: cy - kerb - 6, v: vv, k: 1 }); x -= w + (vv % 5 === 4 ? 26 : 6); } for (const [x, vv] of [[8196, 2], [8640, 4], [8840, 10]]) P.push({ key: 'block', x, y: 3412 + (x > 8500 ? 40 : 0), v: vv, k: 1 }); block(5600, 3100, 8330, 3430, 4); block(8540, 3340, 9120, 3460, 4);
  // the crossing streets
  for (const X of cross) dec(X - 110, 3000, X + 110, 4140, (c, V) => TF.cross(c, V, X, cy));
  // near side: roofs seen from above
  { let x = 8020, i = 0; while (x > 5640) { const w = 130 + tripHash(i, 5) * 110, X = x - w, hc = cross.find(q => q + 88 > X && q - 88 < x); if (hc) { x = hc - 88; continue; } const id = i; dec(X - 8, 3694, x + 4, 4140, (c, V) => TF.roof(c, V, X, w - 6, 3700, id)); if (i % 3 !== 1) P.push({ key: 'tank', x: X + w * 0.6, y: 3830, v: 0, k: 1 }); x = X - 4; i++; } }
  for (let s = S('city', -60), i = 0; s < S('avenue', 260); s += 150, i++) for (const side of [-1, 1]) { const q = tripPos(s + (side > 0 ? 75 : 0), side * 124); if (cross.every(X => Math.abs(X - q.x) > 84)) P.push({ key: side > 0 && i % 2 ? 'ctree' : 'lamp', x: q.x, y: q.y, v: i, k: 1 }); }
  for (let s = S('city', 20), i = 0; s < S('avenue', 200); s += 96, i++) { const q = tripPos(s, -120); if (cross.every(X => Math.abs(X - q.x) > 100)) P.push({ key: ['hydrant', 'bench', 'newsbox', 'ctree'][i % 4], x: q.x, y: q.y - 4, v: i, k: 1 }); } for (const X of cross) { P.push({ key: 'signal', x: X + 68, y: 3444, v: 0, k: 1 }); P.push({ key: 'signal', x: X - 88, y: 3680, v: 0, k: 1 }); }
  // the river's stone banks
  for (const [x, s] of [[5082, -1], [5540, 1]]) dec(x - 40, 3150, x + 40, 4140, (c, V) => TF.bank(c, V, x, s));

  /* Sandy Bay */
  row(S('bridgeEnd', 160), S('camp', -200), 86, -1, ['palm', 'hut', 'hut', 'palm', 'hut', 'grock'], { gap: 12, far: 40 }); row(S('bridgeEnd', 420), S('camp', -160), 130, 1, ['sun', 'board', 'palm', 'sun', 'torch', 'guard', 'sun'], { gap: 8, far: 60 });
  for (let s = S('beach', -200), i = 0; s < S('camp', -60); s += 170, i++) { const e = tripAt(s); post('torch', s, (i & 1 ? 1 : -1) * (e.hw + e.vg - 4)); }
  const cp = tripPos(S('camp', 60), 0); TA.camp = cp; put('tent', cp.x - 30, cp.y - 112, 0); put('tent', cp.x + 116, cp.y - 108, 1); put('fire', cp.x - 118, cp.y + 4, 0); put('logseat', cp.x - 150, cp.y - 48, 0); put('logseat', cp.x - 112, cp.y + 58, 0); for (const [dx, dy] of [[-210, -90], [-220, 70], [70, 116], [-40, 124]]) put('torch', cp.x + dx, cp.y + dy, 0); put('palm', cp.x - 250, cp.y - 40, 1); put('palm', cp.x - 280, cp.y + 90, 2); put('palm', cp.x + 190, cp.y - 150, 3);
  dec(cp.x - 260, cp.y - 90, cp.x + 220, cp.y + 110, (c, V) => TF.camp(c, V, cp.x, cp.y));

  /* painted crossings */
  dec(tripAt(S('zebra')).x - 60, 860, tripAt(S('zebra')).x + 60, 1060, c => tripOnRoad(c, S('zebra'), 0, (q, e) => TF.zebra(q, e.hw)));
  dec(8330, 2200, 8560, 2264, c => TF.hazard(c, 8342, 2254, 176, 8)); dec(8330, 3318, 8540, 3334, c => TF.hazard(c, 8342, 3318, 176, 8));

  /* then woods, bushes and rocks wherever there is room and the road is near */
  const LOW = ['bush', 'grock', 'rock'], high = P.filter(q => TP_ART[q.key].solid >= 44 || q.key === 'burger'); // a stone behind a house would look out over its roof
  for (let gy = 0; gy < 4140; gy += 54) for (let gx = 0; gx < 9120; gx += 58) {
    const x = gx + R(4, 54), y = gy + R(4, 50), ci = Math.floor(y / cell) * cw + Math.floor(x / cell), h = R(), v0 = R.int(0, 99); if (!near[ci] || tripSea(x, y) > -26) continue; const L = tripLand(x, y).k, g = tripNoise(x / 210 + 5, y / 210); let key = null;
    if (L === 'lawn') key = h < 0.2 + g * 0.45 ? 'tree' : h < 0.75 ? 'bush' : h > 0.96 ? 'grock' : null; else if (L === 'meadow') key = h < g * 0.42 ? 'tree' : h > 0.9 ? 'bush' : null; else if (L === 'hill') key = h < 0.16 + g * 0.5 ? 'pine' : h > 0.82 ? 'grock' : h > 0.7 ? 'bush' : null; else if (L === 'rock') key = h < g * 0.4 ? 'pine' : h > 0.7 ? 'rock' : h > 0.66 ? 'dead' : null; else if (L === 'dune') key = h < 0.2 ? 'palm' : h < 0.7 ? 'bush' : h > 0.94 ? 'grock' : null; else if (L === 'sand') key = h < 0.05 ? 'palm' : h > 0.965 ? 'grock' : null;
    if (key) { const k = R(0.82, 1.14), flip = R() < 0.5; if (!LOW.includes(key) || !high.some(q => { const b = TP_ART[q.key].b; return x > q.x - b[0] - 24 && x < q.x + b[2] + 24 && y < q.y && y > q.y - b[1] - 4; })) tryPut(key, x, y, v0, { k, flip }); }
  }
  // looked up by where they stand: rows of 160 px
  TA.rows = Array.from({ length: Math.ceil(4140 / 160) + 3 }, () => []); P.forEach((q, i) => { q.i = i; TA.rows[clamp(Math.floor(q.y / 160), 0, TA.rows.length - 1)].push(q); });
  tripReset();
}
function tripReset() { TA.flock = Array.from({ length: 3 }, (_, i) => ({ x: i * 260 % 1300, y: i * 173 % 700, v: 60 + i * 9, d: i & 1 ? 1 : -1 })); TA.now = { dark: 0, sunny: 1, glit: ['#ffffff', 0.6] }; }

/* ---------- the light of the day ---------- */
const TRIP_DAY = [ // at: [road tag, px on], day, its colour, colour of the sun, dark (lamps on), sunny (cloud shadows), glitter on water
  ['start', 0, 1, '#fff1dc', '#ffe0a0', 0, 1], ['farm', 0, 1.02, '#fffaf0', '#fff0c4', 0, 1], ['hill', 200, 1.02, '#fffaf0', '#fff0c4', 0, 1], ['tunnel', -30, 1, '#fff6e6', '#fff0c4', 0, 0.6], ['tunnel', 120, 0.44, '#c2b49c', '#ffe2ac', 1, 0], ['tunnelEnd', -90, 0.44, '#c2b49c', '#ffe2ac', 1, 0], ['tunnelEnd', 60, 1.06, '#ffeccb', '#ffd890', 0, 0.8],
  ['snap', 0, 1.02, '#ffe9c6', '#ffd080', 0, 0.8], ['harbor', 0, 1, '#ffdcb0', '#ffb868', 0.05, 0.4], ['ferryIn', 0, 0.97, '#ffcfa6', '#ff9f5c', 0.2, 0], ['ferryOut', 0, 0.76, '#d6bcc8', '#ffa88a', 0.7, 0], ['city', 0, 0.62, '#a3b4dc', '#c4d2f4', 1, 0], ['beach', 0, 0.64, '#a3b6dc', '#c8d8f4', 1, 0], ['camp', 0, 0.6, '#a3b4d8', '#c8d8f4', 1, 0],
];
function tripLight(st) {
  let s = st.car.s; if (st.ferry.state === 'sail') s = tripS('ferryIn') + (tripS('ferryOut') - tripS('ferryIn')) * Math.min(1, st.ferry.t / TRIP.sail); let a = TRIP_DAY[0], b = a; for (const q of TRIP_DAY) { if (tripS(q[0], q[1]) <= s) { a = q; b = q; } else { b = q; break; } } const s0 = tripS(a[0], a[1]), s1 = tripS(b[0], b[1]), u = s1 > s0 ? clamp((s - s0) / (s1 - s0), 0, 1) : 0, n = i => a[i] + (b[i] - a[i]) * u, c = i => tMix(a[i], b[i], Math.round(u * 40) / 40);
  TA.now = { dark: n(5), sunny: n(6), glit: s > tripS('harbor') && s < tripS('ferryOut') ? ['#ffe2a0', 0.95] : n(5) > 0.5 ? ['#cfe0ff', 0.6] : ['#ffffff', 0.7] };
  Lumen.look({ day: n(2), dayCol: c(3), sunCol: c(4), sun: [860, 40], rays: 0, soft: 0, haze: 0, mist: 0, shadow: 0.4, rim: 0.34 + 0.2 * n(5), bevel: 0.34, deep: 0.1, bloom: 0.24, bloomAt: 0.88, sat: 1.06, contrast: 1.05, vignette: 0.24 + 0.12 * n(5), shadowTint: n(5) > 0.5 ? '#1a2350' : '#3a2350', lightTint: '#fff2dc' });
}
function tripBackdrop() { ctx.fillStyle = '#8b9c50'; ctx.fillRect(0, 0, W, H); tripLight(G.mst); return true; }

/* ---------- the tunnel ---------- */
// the stone arch at x: the road runs under it
function tripPortal(x, d) {
  blitSprite(artSprite('tripPortal' + d, 110, 274, 55, 200, c => { const B = Brush; B.stones(c, -24, -186, 48, 60, '#a8989a', 3, { row: 12, moss: 1.4 }); c.fillStyle = 'rgba(20,10,40,0.45)'; c.fillRect(-24, -128, 48, 5); B.stones(c, -20, -126, 40, 126, '#8a7a88', 8, { row: 12, moss: 0 }); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fillRect(-60, -126, 120, 126); c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(-26, 0, 26, 0); g.addColorStop(d > 0 ? 0 : 1, 'rgba(20,10,40,0)'); g.addColorStop(d > 0 ? 1 : 0, 'rgba(20,10,40,0.45)'); c.fillStyle = g; c.fillRect(-26, -126, 52, 126); B.stones(c, -24, -4, 48, 58, '#a8989a', 5, { row: 12, moss: 1 }); c.fillStyle = B.lite('#c9b8b0', 0.2); c.fillRect(-27, -190, 54, 7); c.fillRect(-27, -8, 54, 6); c.fillStyle = 'rgba(255,236,200,0.35)'; c.fillRect(-27, -190, 54, 2); for (const y of [-190, -8]) for (let i = 0; i < 9; i++) { B.clump(c, -22 + i * 5.6, y + 1, 4.6, 7); c.fillStyle = i & 1 ? '#7fa04c' : '#5f8a45'; c.fill(); } }, 1.4), x, 430 + 64 + 4);
}

/* ---------- the ferry ---------- */
function tripFerryDeck(st) {
  const F = st.ferry; if (!Cam.see(8430, F.y, 420 * Cam.z)) return; const w = TRIP.deck.w, h = TRIP.deck.h, t = G.clock, sail = F.state === 'sail', X = 8430, bob = Math.sin(t * 1.2) * 1.6;
  if (F.whale && F.whale < 2 || (sail && F.t > 3 && !F.whale)) { const u = F.whale ? F.whale / 2 : 0, wx = X + 420 - u * 760; ctx.save(); ctx.globalAlpha = 0.42 * Math.min(1, F.t - 3); ctx.fillStyle = '#0c2f52'; ctx.translate(wx, F.y + 70 - u * 40); ctx.beginPath(); ctx.ellipse(0, 0, 150, 46, 0.05, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(130, 0); ctx.lineTo(200, -44); ctx.lineTo(176, 2); ctx.lineTo(204, 42); ctx.fill(); ctx.restore(); }
  if (sail) { ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const u = ((t * 0.5 + i / 16) % 1), s = i & 1 ? 1 : -1; ctx.strokeStyle = 'rgba(255,255,255,' + 0.55 * (1 - u) + ')'; ctx.lineWidth = 4 * (1 - u) + 1; ctx.beginPath(); ctx.moveTo(X + s * (w + 14 + u * 70), F.y + h - 60 - u * 190); ctx.quadraticCurveTo(X + s * (w + 22 + u * 74), F.y + h - 82 - u * 190, X + s * (w + 16 + u * 86), F.y + h - 104 - u * 190); ctx.stroke(); } }
  ctx.save(); ctx.translate(X, F.y + bob); ctx.rotate(F.roll * 0.00055); ctx.scale(1, 1 + F.pitch * 0.00018);
  ctx.fillStyle = 'rgba(14,34,40,0.45)'; rr(-w - 22, -h + 8, w * 2 + 30, h * 2 + 32, 26); ctx.fill();
  blitSprite(artSprite('tripDeck', w * 2 + 120, h * 2 + 80, w + 24, h + 20, c0 => { const c = Quill.raw(c0), ink = '#241d1c', hull = Quill.path(g => g.roundRect(-w - 14, -h - 6, w * 2 + 28, h * 2 + 38, 18)), rim = Quill.path(g => g.roundRect(-w - 14, -h - 6, w * 2 + 28, h * 2 + 18, 16)); // hull, rim, planks, the lanes and a compass rose
    Quill.fill(c, hull, '#3d4f58'); Quill.dabs(c, [-w - 8, h + 14, w * 2 + 16, 14], ['#5b6f76', '#28363e'], 22, { size: [30, 60], a: 0.5, turn: 0.05 }); c.save(); hull.on(c); c.clip(); Quill.hatch(c, [-w - 10, h + 13, w * 2 + 20, 16], { ang: 1.57, gap: 4, len: 12, w: 0.9, col: ink, a: 0.5 }); c.restore(); c.fillStyle = '#a8483c'; c.fillRect(-w - 12, h + 14, w * 2 + 24, 5); Quill.ink(c, hull, 2, ink, { seed: 3 }); Quill.fill(c, rim, '#ddd2bc'); c.save(); rim.on(c); c.clip(); Quill.dabs(c, [-w - 8, -h, w * 2 + 16, h * 2], ['#efe6d0', '#b8a98e'], 60, { size: [30, 70], a: 0.4, ang: 1.57, turn: 0.1 }); c.restore(); Quill.ink(c, rim, 1.6, ink, { seed: 5 });
    QB.boards(c, -w, -h - 6, w * 2, h * 2 + 14, '#9a7f62', 5, { up: 1, row: 13, nails: 1 }); c.save(); c.beginPath(); c.rect(-w, -h - 6, w * 2, h * 2 + 14); c.clip(); Quill.hatch(c, [-w, -h, 26, h * 2], { ang: -0.9, gap: 4, len: 14, w: 0.9, col: ink, a: 0.5, seed: 4 }); c.restore();
    for (const x of [-46, 46]) for (let y = -h + 24, i = 0; y < h - 20; y += 30, i++) TF.bar(c, x - 1.8, y, 3.6, 17, '#efe6d0', 0.8, i + (x > 0 ? 40 : 3)); const ye = '#dba94a'; for (let i = 0; i < 8; i++) { const a = i * 0.7854, l = i & 1 ? 21 : 36, P = TF.poly([[0, 0], [Math.cos(a - 0.39) * 9, Math.sin(a - 0.39) * 9], [Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + 0.39) * 9, Math.sin(a + 0.39) * 9]]); Quill.fill(c, P, Brush.a(ye, 0.8)); Quill.fill(c, TF.poly([[0, 0], [Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + 0.39) * 9, Math.sin(a + 0.39) * 9]]), 'rgba(90,60,30,0.4)'); } Quill.ink(c, Quill.path(g => g.ellipse(0, 0, 41, 41, 0, 0, 6.3)), 3, Brush.a(ye, 0.8), { even: true, seed: 6 }); Quill.ink(c, Quill.path(g => g.ellipse(0, 0, 30, 30, 0, 0, 6.3)), 1.3, Brush.a(ye, 0.7), { even: true, seed: 8 });
    for (const y of [-h - 6, h - 8]) TF.hazard(c, -w + 2, y, w * 2 - 4, 13); }, 1.3), 0, 0);
  // water washes over the low end
  const p = F.pitch / 80; for (const s of [-1, 1]) if (s * p > 0.25) { const a = (s * p - 0.25) * 0.9; ctx.fillStyle = 'rgba(214,242,255,' + Math.min(0.7, a) + ')'; ctx.beginPath(); ctx.moveTo(-w, s * (h + 6)); for (let x = -w; x <= w; x += 13) ctx.lineTo(x, s * (h - 44 * a - 7 * Math.sin(x / 17 + t * 5))); ctx.lineTo(w, s * (h + 6)); ctx.fill(); }
  ctx.restore();
}
// what stands on the ferry: side walls, the bridge house, the funnel. part 0 the far things, 1 the near ones
function tripFerryHouse(st) {
  const F = st.ferry, w = TRIP.deck.w, h = TRIP.deck.h, bob = Math.sin(G.clock * 1.2) * 1.6; ctx.save(); ctx.translate(8430, F.y + bob); ctx.rotate(F.roll * 0.00055);
  blitSprite(artSprite('tripFerryTop', w * 2 + 170, h * 2 + 190, w + 50, h + 130, c => { const B = Brush; for (const s of [-1, 1]) { c.fillStyle = '#d9dfe8'; c.fillRect(s * (w + 7) - 7, -h - 12, 14, h * 2 + 12); c.fillStyle = s > 0 ? '#ffffff' : '#f2f5fa'; c.fillRect(s * (w + 7) - 7, -h - 26, 14, h * 2 + 12); c.fillStyle = 'rgba(12,32,56,0.2)'; for (let y = -h; y < h; y += 26) c.fillRect(s * (w + 7) - 7, y - 14, 14, 1.4); for (let y = -h + 40; y < h - 20; y += 84) { c.strokeStyle = '#e4574c'; c.lineWidth = 5; circleOn(c, s * (w + 7), y, 8.4); c.stroke(); c.strokeStyle = '#ffffff'; c.setLineDash([5, 8.2]); circleOn(c, s * (w + 7), y, 8.4); c.stroke(); c.setLineDash([]); } }
    // the bridge house on the right side
    c.save(); c.translate(w + 20, 40); c.fillStyle = 'rgba(12,32,56,0.3)'; c.fillRect(-26, -4, 60, 10); tripBox3(c, -24, -74, 56, 76, '#ffffff', 0.16); for (const x of [-16, 2, 18]) { c.fillStyle = '#2f4f6e'; rrOn(c, x, -34, 9, 9, 4.5); c.fill(); } c.fillStyle = '#e4574c'; c.fillRect(-24, -16, 56, 5); tripBox3(c, -30, -106, 66, 34, '#f2f5fa', 0.16); c.fillStyle = '#2f4f6e'; for (let i = 0; i < 4; i++) c.fillRect(-26 + i * 15.4, -99, 12.6, 14); c.fillStyle = 'rgba(255,230,170,0.85)'; c.fillRect(-10.6, -99, 12.6, 14); c.fillStyle = '#c9ced8'; c.fillRect(-33, -110, 72, 6); tripBox3(c, 6, -140, 20, 32, '#e4574c'); c.fillStyle = '#ffffff'; c.fillRect(6, -130, 20, 6); c.fillStyle = '#2a2a33'; c.fillRect(4, -143, 24, 5); c.fillStyle = '#6a6f80'; c.fillRect(-20, -138, 2.4, 30); c.restore(); }, 1.3), 0, 0);
  const fx = w, fy = -96; ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); const t = G.clock * 5; ctx.moveTo(fx + 2, fy); ctx.quadraticCurveTo(fx + 12, fy + Math.sin(t) * 3, fx + 22, fy + 4 + Math.sin(t + 1) * 3); ctx.lineTo(fx + 2, fy + 11); ctx.fill(); ctx.restore();
  if (F.state === 'sail' && Math.random() < 0.12) fxAdd({ kind: 'soft', x: 8430 + w + 36, y: F.y - 104, vx: 12, vy: -30, life: 1.8, col: 'rgba(235,230,240,0.6)', size: 8, grow: 9, grav: -6 }); Lumen.lamp(8430 + w + 8, F.y - 50, 90, '#ffd58a', TA.now.dark * 0.9);
}
function tripWhaleLeap(st) { const F = st.ferry, w = F.whale; if (!w || w < 1.8 || w > 3.4) return; const u = (w - 1.8) / 1.6, x = 8430 - 370 + 710 * u, z = 4 * 215 * u * (1 - u), y = F.y + 40, r = -0.75 + 1.55 * u; ctx.fillStyle = 'rgba(10,14,40,' + 0.34 * Math.sin(u * 3.14) + ')'; ctx.beginPath(); ctx.ellipse(x - 10, y + 6, 150, 30, 0, 0, 6.3); ctx.fill(); const sp = artSprite('tripWhale', 460, 260, 230, 130, c => TRIP_BEAST.whale(Quill.raw(c)), 1.3); ctx.save(); ctx.translate(x, y - z); ctx.rotate(r); ctx.scale(0.86, 0.86); blitSprite(sp, 0, 0); ctx.restore(); for (let i = 0; i < 3; i++) fxAdd({ kind: 'drop', x: x + (Math.random() - 0.5) * 220, y: y - z + 40, vx: -40, vy: 60, life: 0.7, col: '#dff4ff', size: 3, grav: 700 }); }

/* ---------- the drawbridge ---------- */
function tripBridgeBack(st) {
  if (!Cam.see(5310, 3560, 420)) return; const x0 = 5540, x1 = 5080, y = 3560, hw = 74, wd = tripLeafW(st), t = G.clock;
  // a ship passes under
  const sx = 5310, sy = 3330 + ((st.bell ? st.bridgeT * 46 : 0) % 900); ctx.save(); ctx.translate(sx, sy); blitSprite(artSprite('tripShip', 190, 330, 95, 250, c => TRIP_BEAST.ship(Quill.raw(c)), 1.3), 0, 0); ctx.restore(); if (st.bell) Lumen.lamp(sx, sy - 130, 120, '#ffd98a', 0.7);
  for (const [hx, dir] of [[x0, -1], [x1, 1]]) { const h = tripLeafZ(st, wd) * TRIP_UP, tx = hx + dir * wd; // the half's top, its end and its near side
    ctx.fillStyle = 'rgba(6,14,40,0.2)'; for (const q of [0, 6, 12]) ctx.fillRect(Math.min(hx, tx) + q * (dir < 0 ? 1 : 0), y - hw + 20 + q, wd - q, hw * 2 - q * 2); const pts = [[hx, y - hw], [tx, y - hw - h], [tx, y + hw - h], [hx, y + hw]];
    ctx.save(); ctx.transform(dir * wd / 110, -h / 110, 0, 1, hx, y); blitSpriteFlat('tripLeaf', 110, hw * 2 + 4, c0 => { const c = Quill.raw(c0), H = hw * 2 + 4, ink = '#241f26'; QB.boards(c, 0, 0, 110, H, '#7a7078', 9, { up: 1, row: 9, nails: 1 }); for (let i = 0; i < 3; i++) TF.bar(c, 8 + i * 36, hw, 20, 4, '#d9d3c4', 0.85, i + 2); for (const y of [0, H - 10]) { const P = Quill.path(g => g.rect(0, y, 110, 10)), D = []; Quill.fill(c, P, '#9c4a3e'); for (let i = 0; i < 12; i++) D.push([4 + i * 9.4, y + 5, 5 + i * 9.4, y + 5.4]); Quill.lines(c, D, 2.4, '#4d2420', { wob: 0 }); Quill.ink(c, P, 1.5, ink, { seed: 3 }); } for (let i = 0; i < 9; i++) { c.fillStyle = i & 1 ? '#d9a944' : '#2f2a2a'; c.fillRect(100, i * 17, 10, 17); } Quill.line(c, [100, 0, 100, H], 1.4, ink, { a: 0, b: 0 }); }, 0, -hw - 2); ctx.restore();
    ctx.fillStyle = '#74382f'; ctx.beginPath(); ctx.moveTo(hx, y + hw); ctx.lineTo(tx, y + hw - h); ctx.lineTo(tx, y + hw - h + 12); ctx.lineTo(hx, y + hw + 14); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,30,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) { const u = i / 6; ctx.moveTo(hx + dir * wd * u, y + hw - h * u); ctx.lineTo(hx + dir * wd * (u + 0.12), y + hw - h * (u + 0.12) + 12); } ctx.stroke(); }
}
function blitSpriteFlat(key, w, h, paint, x, y) { const sp = artSprite(key, w, h, 0, 0, paint, 1.3); ctx.drawImage(sp, x, y, w, h); }
function tripBridgeTowers(st, near) { // four towers, their lamps blinking
  for (const x of [5572, 5048]) { const y = 3560 + (near ? 1 : -1) * 104 + (near ? 26 : 0); if (!Cam.see(x, y - 60, 200)) continue; const k = 1; blitSprite(artSprite('tripTower' + (near ? 1 : 0), 70, 190, 35, 180, c => { c.fillStyle = 'rgba(10,8,30,0.35)'; c.fillRect(-26, -3, 48, 8); const h = near ? 34 : 118; Brush.stones(c, -21, -h, 42, h, '#9a94aa', 4, { row: 11 }); c.fillStyle = '#c9c4d6'; c.fillRect(-25, -h - 6, 50, 9); if (!near) { c.fillStyle = '#ffd58a'; rrOn(c, -7, -84, 14, 22, 7); c.fill(); c.fillStyle = '#4f7f8f'; c.beginPath(); c.moveTo(-27, -h - 5); c.lineTo(0, -h - 48); c.lineTo(27, -h - 5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(4, -h - 5); c.lineTo(0, -h - 48); c.lineTo(27, -h - 5); c.fill(); } }, 1.3), x, y); const on = st.bell && Math.sin(G.clock * 9 + (x > 5300 ? 0 : 3.1)) > 0, ly = y - (near ? 46 : 42); ctx.fillStyle = '#3a2430'; circle(x, ly, 6); ctx.fill(); ctx.fillStyle = on ? '#ff5a46' : '#7a2f34'; circle(x, ly, 4.4); ctx.fill(); if (on) Lumen.lamp(x, ly, 120, '#ff4a3a', 1.1); }
}

/* ---------- back to front ---------- */
function tripPropDraw(q) {
  const A = TP_ART[q.key], b = A.r || A.b, n = q.v % A.n, sp = artSprite('TP' + q.key + n, b[0] + b[2] + 16, b[1] + b[3] + 14, b[0] + 8, b[1] + 6, c => A.paint(c, n), q.k > 1.05 ? 1.45 : 1.3); let y = q.y; if (A.bob) y += Math.sin(G.clock * 1.5 + q.i) * 2 * A.bob;
  const sway = A.sway && !reduceMotion ? Math.sin(G.clock * 1.2 + q.x * 0.01) * A.sway + Math.sin(G.clock * 2.9 + q.x * 0.03) * A.sway * 0.35 : 0;
  if (sway || q.k !== 1 || q.flip || A.bob || q.lean) { ctx.save(); ctx.translate(q.x, y); if (q.lean) ctx.transform(1, q.lean, 0, 1, 0, 0); if (sway) ctx.transform(1, 0, -sway, 1, 0, 0); if (A.bob) ctx.rotate(Math.sin(G.clock * 1.1 + q.i) * 0.02); ctx.scale(q.flip ? -q.k : q.k, q.k); blitSprite(sp, 0, 0); ctx.restore(); } else blitSprite(sp, q.x, y);
  if (A.live) A.live(q.x, y, q.v); if (A.lamp && TA.now.dark > 0.15) { const L = A.lamp; Lumen.lamp(q.x + L[0] * (q.flip ? -1 : 1), y + L[1], L[2], L[3], L[4] * TA.now.dark); }
}
function tripDraw(st) {
  const v = Cam.view(), c = st.car, L = [], add = (y, f, a) => L.push({ y, f, a }), X0 = v.x - 130, X1 = v.x + v.w + 130, Y0 = v.y - 20, Y1 = v.y + v.h + 330;
  for (let j = Math.max(0, Math.floor(Y0 / 160)); j <= Math.min(TA.rows.length - 1, Math.floor(Y1 / 160)); j++) for (const q of TA.rows[j]) { if (q.x < X0 || q.x > X1 || q.y < Y0) continue; const A = TP_ART[q.key], b = A.r || A.b; if (q.x + b[2] * q.k < v.x || q.x - b[0] * q.k > v.x + v.w || q.y - b[1] * q.k > v.y + v.h) continue; add(q.y, tripPropDraw, q); }
  for (const q of TA.parked) if (q.x > X0 && q.x < X1 && q.y > Y0 && q.y < Y1) { tripShade(q.x, q.y, q.a, 54, 30, 0.8); add(q.y + 22, a => tripVehicle(a.kind, a.x, a.y, a.a, a.col), q); }
  const see = (x, y, m = 90) => x > v.x - m && x < v.x + v.w + m && y > v.y - m && y < v.y + v.h + m;
  for (const q of st.cars) if (q.on && !q.gone && see(q.x, q.y)) { const V = TRIP_CAR[q.kind], s = Math.abs(Math.sin(q.a)); tripShade(q.x, q.y, q.a, V.L, V.W); add(q.y + V.W / 2 + (V.L - V.W) / 2 * s, tripTrafficDraw, q); }
  for (const m of st.mobs) if (!m.done && Math.abs(m.s - c.s) < 900) for (const a of m.list) if (a.x !== undefined && see(a.x, a.y)) add(a.y, () => tripMobDraw(m, a));
  for (const k of st.knock) if (see(k.x, k.y)) add(k.y, tripKnockDraw, k);
  st.snacks.forEach((q, i) => { if (q.got || Math.abs(q.s - c.s) > 1100) return; const p = q.p || (q.p = tripPos(q.s, q.l)); if (see(p.x, p.y, 40)) add(p.y, () => tripSnackDraw(st, q, i)); });
  for (const r of st.rocks) if (r.t >= 0 && !r.gone && see(r.x, r.y)) add(r.y + 6, tripRockDraw, r); for (const b of st.bales) if (!b.gone && see(b.x, b.y)) add(b.y + 6, tripBaleDraw, b);
  for (const g of st.gates) { const p = tripPos(g.s, 0); if (see(p.x, p.y)) add(p.y - 40, () => tripGateDraw(g)); }
  for (const q of TA.rails) if (Math.abs(q.s - c.s) < 1000) { const p = tripPos(q.s, q.side * (tripAt(q.s).hw + 25)); if (see(p.x, p.y, 60)) add(p.y, tripRailDraw, q); }
  if (see(6190, 430, 300)) add(430 + 68, () => tripPortal(6190, 1)); if (see(6990, 430, 300)) add(430 + 68, () => tripPortal(6990, -1)); if (see(8430, st.ferry.y, 330)) add(st.ferry.y + 42, () => tripFerryHouse(st)); if (see(5310, 3560, 500)) { add(3560 - 104, () => tripBridgeTowers(st, 0)); add(3560 + 132, () => tripBridgeTowers(st, 1)); }
  if (st.brk === 'gone' || c.s < tripS('harbor', 420)) { }
  if (c.air <= 0 && c.sink <= 0) { tripShade(c.x, c.y - c.z * TRIP_UP, c.a, 54, 31); add(c.y + 15 + 9 * Math.abs(Math.sin(c.a)), () => tripDrawCar(st)); } else if (c.sink > 0) add(c.y + 15, () => tripDrawCar(st)); else tripShade(c.x - c.z * 0.12, c.y + 6, c.a, 54, 31, 1 - c.z / 200);
  L.sort((a, b) => a.y - b.y); for (const q of L) q.f(q.a);
  // lamps of the car itself
  const N = TA.now; if (N.dark > 0.12 && !st.parked) for (const [d, r, k] of [[70, 110, 0.9], [165, 150, 0.75], [270, 150, 0.4]]) Lumen.lamp(c.x + Math.cos(c.a) * d, c.y + Math.sin(c.a) * d, r, '#ffe9b0', k * N.dark); if (N.dark > 0.3) Lumen.lamp(c.x, c.y - 14, 64, '#ffe0b0', 0.4 * N.dark);
  if (N.dark > 0.3) for (const q of st.cars) if (q.on && !q.gone && see(q.x, q.y, 40)) { const V = TRIP_CAR[q.kind]; for (const [d, k] of [[V.L / 2 + 44, 0.65]]) Lumen.lamp(q.x + Math.cos(q.a) * d, q.y + Math.sin(q.a) * d, 84, '#fff0c4', k * N.dark); }
}
function tripTrafficDraw(q) { ctx.save(); const hop = Math.sin(G.clock * 30 + q.s) * (q.v > 30 ? 0.4 : 0); tripVehicle(q.kind, q.x, q.y + hop, q.a, q.col); if (q.honk > 0) { ctx.globalAlpha = Math.min(1, q.honk * 3); ctx.fillStyle = '#ffffff'; pillBubble(q.x, q.y - 50, 'BEEP!'); } ctx.restore(); }
function pillBubble(x, y, s) { ctx.font = '13px "Lilita One", "Arial Rounded MT Bold", sans-serif'; const w = ctx.measureText(s).width + 18; ctx.fillStyle = 'rgba(20,22,28,0.35)'; rr(x - w / 2, y - 9, w, 22, 11); ctx.fill(); ctx.fillStyle = '#fffaf0'; rr(x - w / 2, y - 11, w, 22, 11); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 5, y + 10); ctx.lineTo(x + 5, y + 10); ctx.lineTo(x, y + 17); ctx.fill(); text(s, x, y + 0.5, 13, '#4a3550', 'center'); }
function tripRockDraw(r) { ctx.fillStyle = 'rgba(40,16,40,' + (0.34 - Math.min(0.2, r.z / 400)) + ')'; ctx.beginPath(); ctx.ellipse(r.x - 3, r.y + 4, r.r * 1.1, r.r * 0.45, 0, 0, 6.3); ctx.fill(); ctx.save(); ctx.translate(r.x, r.y - r.r * 0.7 - r.z); ctx.rotate(r.a); blitSprite(artSprite('tripRock' + Math.round(r.r), 64, 64, 32, 32, c => TRIP_BEAST.rock(Quill.raw(c), r.r), 1.4), 0, 0); ctx.restore(); }
function tripBaleDraw(b) { ctx.fillStyle = 'rgba(40,24,60,0.3)'; ctx.beginPath(); ctx.ellipse(b.x - 3, b.y + 3, 17, 6, 0, 0, 6.3); ctx.fill(); ctx.save(); ctx.translate(b.x, b.y - 13 - b.z); ctx.rotate(b.a); blitSprite(artSprite('tripBale', 44, 44, 22, 22, c => { c.fillStyle = '#b98a2c'; circleOn(c, 0, 0, 17); c.fill(); c.fillStyle = '#edc75c'; circleOn(c, 0, 0, 15); c.fill(); c.strokeStyle = '#c4932f'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.42, r = 1.5 + i * 0.22; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.strokeStyle = '#fbe7a4'; c.lineWidth = 1; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 4 + (i * 5) % 11; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + 0.4) * r, Math.sin(a + 0.4) * r); c.stroke(); } c.strokeStyle = '#c25a5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke(); }, 1.4), 0, 0); ctx.restore(); }
function tripGateDraw(g) { // a barrier from the far kerb across the lane
  const p = tripPos(g.s, -tripAt(g.s).hw - 6), l = tripAt(g.s).hw * 2 - 4, a = g.a * 1.25; ctx.save(); ctx.translate(p.x, p.y); ctx.fillStyle = 'rgba(30,18,50,0.22)'; if (g.a < 0.6) ctx.fillRect(-4, 0, 7, l); tripBox3(ctx, -7, -26, 14, 28, '#e4574c'); ctx.fillStyle = '#ffd447'; ctx.fillRect(-7, -26, 14, 3); const n = 8; for (let i = 0; i < n; i++) { const u0 = i / n * l, u1 = (i + 1) / n * l, Y = u => u * Math.cos(a) - u * Math.sin(a) * 0.8 - 20; ctx.fillStyle = i & 1 ? '#ffffff' : '#e4574c'; ctx.beginPath(); ctx.moveTo(-3.4 + u0 * Math.sin(a) * 0.12, Y(u0)); ctx.lineTo(3.4 + u0 * Math.sin(a) * 0.12, Y(u0)); ctx.lineTo(3.4 + u1 * Math.sin(a) * 0.12, Y(u1)); ctx.lineTo(-3.4 + u1 * Math.sin(a) * 0.12, Y(u1)); ctx.fill(); } ctx.restore();
}
function tripRailDraw(q) {
  if (q.wood) { const e = tripAt(q.s), f = tripAt(q.s + 36), w = l => tripPos(l, q.side * ((l === q.s ? e : f).hw + (l === q.s ? e : f).vg + 4)), a = w(q.s), b = w(q.s + 36), n = tripHash(q.s, q.side) * 3; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(40,24,60,0.2)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a.x - 3, a.y + 1); ctx.lineTo(b.x - 3, b.y + 1); ctx.stroke(); for (const z of [7, 14]) for (const [w2, col, d] of [[4.2, '#6e4a30', 0.8], [2.6, '#bb8a5a', 0]]) { ctx.strokeStyle = col; ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(a.x, a.y - z + d); ctx.lineTo(b.x, b.y - z + d + n * 0.4); ctx.stroke(); } for (const o of q.last ? [a, b] : [a]) { ctx.fillStyle = '#6e4a30'; rr(o.x - 3.4, o.y - 21 - n, 6.8, 23 + n, 2); ctx.fill(); ctx.fillStyle = '#c69664'; rr(o.x - 1.6, o.y - 21 - n, 4.4, 22 + n, 1.6); ctx.fill(); } return; }
  const e = tripAt(q.s), l = q.side * (e.hw + e.vg - 5), a = tripPos(q.s, l), b = tripPos(q.s + 41, q.side * (tripAt(q.s + 41).hw + tripAt(q.s + 41).vg - 5)); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(50,20,40,0.28)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a.x - 2, a.y + 2); ctx.lineTo(b.x - 2, b.y + 2); ctx.stroke(); ctx.strokeStyle = '#5a4a58'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, a.y - 13); ctx.stroke(); for (const [z, w, col] of [[10, 6.4, '#6f6a7c'], [10.6, 4.6, '#d9dbe6'], [12, 1.2, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y - z); ctx.lineTo(b.x, b.y - z); ctx.stroke(); } if (Math.round(q.s / 40) % 3 === 0) { ctx.fillStyle = '#ff6a4d'; circle(a.x, a.y - 10.6, 2.2); ctx.fill(); } }

/* ---------- over everything ---------- */
function tripTop(st) {
  const c = st.car, t = G.clock, N = TA.now, v = Cam.view(); if (c.air > 0) tripDrawCar(st); tripWhaleLeap(st);
  for (const g of st.gulls) if (g.t > 0) { ctx.fillStyle = 'rgba(10,20,40,0.2)'; ctx.beginPath(); ctx.ellipse(g.x - 4, g.y + 4, 11, 4, 0, 0, 6.3); ctx.fill(); tripGullDraw(g.x, g.y - g.z, t + g.a, g.off ? Math.cos(g.a) < 0 : g.x > c.x, g.loot); }
  for (const m of st.mobs) if (m.say > 0) for (const a of m.list.slice(0, 3)) if (a.x !== undefined && !(HUD.title && Cam.sy(a.y - 46) < 200)) pillBubble(a.x, a.y - 46, m.kind === 'duck' ? 'quack' : m.kind === 'crab' ? 'snip' : 'baaa');
  // birds high over the land by day, fireflies by night
  if (N.sunny > 0.3) for (const b of TA.flock) { b.x += b.v * b.d / 60; const w = v.w + 400, x = v.x - 200 + (((b.x - v.x * 1.3) % w) + w) % w, y = v.y - 30 + (((b.y - v.y * 1.3) % (v.h + 60)) + v.h + 60) % (v.h + 60); ctx.fillStyle = 'rgba(20,16,50,0.14)'; ctx.beginPath(); ctx.ellipse(x - 40, y + 74, 9, 3.4, 0, 0, 6.3); ctx.fill(); ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(x, y); ctx.scale(0.62, 0.62); tripGullDraw(0, 0, t * 0.8 + b.v, b.d < 0); ctx.restore(); }
  if (c.s > tripS('bridgeEnd')) for (let i = 0; i < 14; i++) { const x = v.x + ((tripHash(i, 1) * 1400 - v.x) % v.w + v.w) % v.w + Math.sin(t + i) * 16, y = v.y + ((tripHash(i, 2) * 900 - v.y) % v.h + v.h) % v.h + Math.cos(t * 0.8 + i * 2) * 12, a = Math.max(0, Math.sin(t * 2 + i * 1.7)); ctx.fillStyle = 'rgba(214,255,140,' + 0.9 * a + ')'; circle(x, y, 1.8); ctx.fill(); }
  // bats in the tunnel
  if (c.s > tripS('tunnel') && c.s < tripS('tunnelEnd', 40)) for (let i = 0; i < 6; i++) { const x = 6300 + ((i * 131 + t * (60 + i * 11)) % 640), y = 380 + Math.sin(t * 2 + i * 1.3) * 34 - 30, f = Math.sin(t * 17 + i); ctx.fillStyle = '#2a1f38'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 8, y - 8 * f - 4, x - 16, y - 3 * f); ctx.quadraticCurveTo(x - 8, y + 1, x, y + 5); ctx.quadraticCurveTo(x + 8, y + 1, x + 16, y - 3 * f); ctx.quadraticCurveTo(x + 8, y - 8 * f - 4, x, y); ctx.fill(); ctx.fillStyle = '#ffcf4a'; ctx.fillRect(x - 2.4, y - 0.5, 1.6, 1.6); ctx.fillRect(x + 1, y - 0.5, 1.6, 1.6); }
  if (st.honkT > 0) { const k = 1 - st.honkT / 0.42; ctx.lineCap = 'round'; for (const r of [20, 32, 44]) { ctx.strokeStyle = 'rgba(255,244,190,' + (1 - k) + ')'; ctx.lineWidth = 4 - k * 2; ctx.beginPath(); ctx.arc(c.x + Math.cos(c.a) * 16, c.y - 8 + Math.sin(c.a) * 16, r + 40 * k, c.a - 0.5, c.a + 0.5); ctx.stroke(); } }
  if (st.stops) for (const b of st.stops) if (b.t > 0 && !b.done) { const p = tripPos(b.s, 0); HUD.meter(c.x, c.y - 44, 50, b.t / 1.15, C.gold); pillBubble(p.x - 24, p.y - 118, b.key === 'order' ? 'Hello!' : 'Enjoy!'); }
}

/* ---------- on the glass ---------- */
function tripHud(st) {
  const c = st.car, big = hudBig() ? 1.3 : 1, live = G.mode === 'play' && G.introT <= 0; if (G.mode === 'title') return;
  HUD.count(0, q => { q.save(); q.scale(0.86, 0.86); tripSnackPaint(q, 0); q.restore(); }, st.got, st.total);
  // the way so far
  if (live || G.mode !== 'play') { const w = 250 * big, x0 = W / 2 - w / 2, y = 22 * big, e = tripS('camp', 60), u = clamp(c.s / e, 0, 1); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(18,20,26,0.62)'; ctx.lineWidth = 11 * big; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3 * big; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w * u, y); ctx.stroke(); TRIP.parts.forEach(([tag], i) => { const X = x0 + w * tripS(tag) / e; ctx.fillStyle = i <= st.part ? C.gold : '#c9ccd6'; circle(X, y, 3.4 * big); ctx.fill(); }); ctx.fillStyle = '#ff9a3c'; circle(x0 + w, y, 4.6 * big); ctx.fill(); ctx.translate(x0 + w * u, y + 4 * big); ctx.scale(0.42 * big, 0.42 * big); blitSprite(tripCarSprite('trip', 0, TRIP_CAR.trip.col), 0, 0); ctx.restore(); }
  // the dashboard: speed and turbo
  if (live && !st.parked) { const w = 150 * big, h = 34 * big, x = 12 + w / 2, y = H - 12 - h; pill(x, y, w, h, 'center'); const v = clamp(Math.abs(c.v) / 390, 0, 1), cx = x - w / 2 + 24 * big, cy = y + h - 10 * big; ctx.lineCap = 'round'; ctx.lineWidth = 3.4 * big; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(cx, cy, 13 * big, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = v > 0.62 ? '#ff7a4d' : '#8fe08a'; ctx.beginPath(); ctx.arc(cx, cy, 13 * big, Math.PI, Math.PI * (1 + v)); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * big; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(Math.PI * (1 + v)) * 11 * big, cy + Math.sin(Math.PI * (1 + v)) * 11 * big); ctx.stroke();
    const n = 3, bx = x - w / 2 + 46 * big, bw = 28 * big; for (let i = 0; i < n; i++) { const f = clamp(st.fuel * 3 - i, 0, 1), X = bx + i * (bw + 4 * big), Y = y + h / 2 - 5 * big; ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(X, Y, bw, 10 * big, 4 * big); ctx.fill(); if (f > 0.02) { ctx.fillStyle = f >= 0.99 ? (st.emptyT > 0 ? '#ff5a46' : '#ff8f3c') : '#a86a4a'; rr(X, Y, Math.max(6, bw * f), 10 * big, 4 * big); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(X + 3, Y + 1.6, Math.max(0, bw * f - 6), 1.8); } }
    if (st.emptyT > 0 && Math.sin(G.clock * 20) > 0) { ctx.strokeStyle = '#ff5a46'; ctx.lineWidth = 2; rr(bx - 4, y + h / 2 - 9 * big, 3 * (bw + 4 * big) + 4, 18 * big, 8); ctx.stroke(); } }
  if (!live) return;
  // what to press, only while it matters
  const at = [c.x, c.y - 40 - c.z], on = (id, what, str) => HUD.prompt(id, what, str, { at: [at[0] + (id ? 46 : -46), at[1]] });
  if (st.t < 9 && c.s < 260) { if (!st.steered && c.s > 130) on(0, ['up', 'down'].slice(0, 0).concat(['left', 'right']), 'Steer'); if (Math.abs(c.v) < 30) on(1, ['up'], 'Gas'); }
  if (st.mobs.some(m => m.go && !m.done && m.run <= 0 && m.s > c.s - 10 && m.s - c.s < 230) || st.cars.some(q => q.on && !q.gone && q.dir > 0 && !q.cross && q.pull <= 0 && q.s > c.s && q.s - c.s < 170 && Math.abs(q.l - c.l) < 40 && c.v < q.v0 + 40) || st.gulls.some(g => g.t > 0.5 && !g.off)) on(0, 'act', 'Honk');
  const b = st.stops.find(q => !q.done); if (b && b.s - c.s < 260 && b.s - c.s > -60) { if (b.t <= 0) HUD.point(tripPos(b.s, b.l).x, tripPos(b.s, b.l).y - 26, { text: Math.abs(b.s - c.s) < 100 ? '' : b.key === 'order' ? 'Order here' : 'Pick up' }); if (Math.abs(b.s - c.s) < 90 && Math.abs(c.v) > 14) on(1, ['down'], 'Brake'); }
  if (st.brk === 'gone' && c.s < tripS('harbor')) on(1, ['down'], 'Pump!'); if (st.ferry.state === 'wait' && c.s > tripS('pier')) { HUD.point(8430, st.ferry.y - 14, { text: 'Park on the ferry' }); if (Math.abs(c.y - st.ferry.y) < 120 && c.v > 14) on(1, ['down'], 'Brake'); }
  if (st.bell && !st.landed && c.s < tripS('bridge') && c.boost <= 0) on(1, 'act', 'Turbo!'); if (c.s > tripS('beach', 500) && !st.parked) HUD.point(st.park.x, st.park.y - 20, { text: 'Park here' }); if (Math.abs(c.s - tripS('camp', 60)) < 90 && Math.abs(c.v) > 13 && !st.parked) on(1, ['down'], 'Brake');
}

// What the background painters (js/painters.js) can't see from the start of the trip: animals, snacks, gulls and all that turns
// up on the way. They ask for it here once
MODES.car.pictures = () => {
  const st = G.mst; for (const m of st.mobs) for (const view of [0, 1, 2]) for (const leg of [0, 1]) for (const kind of m.kind === 'duck' ? ['duck', 'chick'] : [m.kind]) tripAnimal(kind, view, leg);
  st.snacks.forEach((q, i) => tripSnackDraw(st, Object.assign({}, q, { p: { x: 0, y: 0 } }), i)); for (const k of st.knock) tripKnockDraw(k); for (const r of st.rocks) tripRockDraw(r); tripBaleDraw({ x: 0, y: 0, z: 0, a: 0 });
  for (let i = 0; i < 40; i++) tripGullDraw(0, 0, i * 0.05, false, true); tripWhaleLeap({ ferry: { whale: 2, y: 0 } }); tripBeam();
};
