/* Pip & Bo - 11-2 Tandem Velodrome: what is drawn when (Dec 2026). The rules are in tandem-velodrome.js, the paintings in
   tandem-velodrome-art.js (TMpen), the crowds, cities and clouds in games-drawn.js. Drawn with the pen of js/quill.js.
   The day goes on while they ride: the lamps of the hall, the low sun in the town, dusk over the old town, the moon on the
   harbour, the lanterns of the park, the hall again.
   Everything along the road follows its hills and bends: along() copies a long painting in slices, spot() puts a thing down. */
'use strict';

const TM_LOOKS = [
  { day: 0.96, dayCol: '#f6e4c8', sun: [480, -40], sunCol: '#f0d09a', rays: 0.12, mist: 0, shadowTint: '#3a2834' },
  { day: 1, dayCol: '#fff0dc', sun: [790, 190], sunCol: '#f2b070', rays: 0.24, mist: 0, shadowTint: '#4a3044' },
  { day: 0.94, dayCol: '#ecd8dc', sun: [170, 260], sunCol: '#e2a088', rays: 0.14, mist: 0, shadowTint: '#33243c' },
  { day: 0.9, dayCol: '#d2dae8', sun: [610, 92], sunCol: '#e6e4da', rays: 0.06, mist: 0, shadowTint: '#1c2438' },
  { day: 0.9, dayCol: '#d8e0da', sun: [250, 84], sunCol: '#e8e4d0', rays: 0.06, mist: 0, shadowTint: '#1a2a2c' },
  { day: 1, dayCol: '#fbead0', sun: [480, -40], sunCol: '#f4d8a4', rays: 0.16, mist: 0, shadowTint: '#3a2834' },
];
const TM_CLOUD = { a: { id: 'tma', lite: '#f6dcb6', mid: '#dba88c', dark: '#96707c' }, d: { id: 'tmd', lite: '#eab49c', mid: '#a87c8c', dark: '#5e4e6c' }, n: { id: 'tmn', lite: '#8c98ac', mid: '#5c6880', dark: '#364258' } };
const TM_LEG = ['#86a055', '#b09c82', '#c08a3a', '#34303a', '#4a2c24'];                 // the legs of the five teams
const TM_FIZZ = { deep: '#a8813c', mid: '#dcbc6c', lite: '#f0e0a4', foam: '#fffaea', line: '#6a4a26' };
const TM_LEAF = 440;                                                                // how long a leaf of the bridge is

Object.assign(MODES.tandem, {
  // ---------- the pictures of the whole race, asked for while it opens
  pictures() {
    const st = G.mst, b = st.b, was = Object.assign({}, b), old = [st.look, st.yaw, st.whale], cam = [Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy];
    try { for (let x = 380; x < TDM.fin + 900; x += 820) { b.x = x; b.y = tdmY(x, b.d); Cam.z = 0.9; Cam.cx = x + 200; Cam.cy = tdmHill(x + 200) - 10; Cam.x = Cam.cx - W / 1.8; Cam.y = Cam.cy - H / 1.8; if (Math.abs(x - TDM.gap[0]) < 420) st.whale = { x, u: 1 }; this.backdrop(); this.draw(); this.drawTop(); } this.dial(0, 0); for (let i = 0; i < 6; i++) QWater.foam(0, 0, 9, i, TM_FIZZ); for (let v = 0; v < 32; v++) this.fan(v >> 1, v & 1); }
    finally { Object.assign(b, was); [st.look, st.yaw, st.whale] = old; [Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy] = cam; }
  },
  dial(x, y) { this.put('dial', x, y, 180, 38, 88, 17, [], { k: 2, own: 1 }); },
  fan: (v, up) => GAMES.art('tm_fan' + v + up, 80, 100, c => { c = Quill.raw(c); GPen.fan(c, 40, 78, 2.5, Brush.rng(v * 37 + 5), up, 0); }, 1.4),   // one of sixteen people at the road, sitting (0) or with the arms up (1)
  // a small painting of TMpen with its own spot (ox, oy) on (x, y). own: the painter counts from the corner of the picture
  put(name, x, y, w, h, ox, oy, args = [], o = {}) { const cv = GAMES.art('tm_' + name + args.join('_'), w, h, c => { c = Quill.raw(c); if (!o.own) c.translate(ox, oy); TMpen[name](c, ...args); }, o.k || 1.5), s = o.s || 1; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (s !== 1 || o.flip || o.sx) ctx.scale((o.flip ? -1 : 1) * s * (o.sx || 1), s); if (o.skew) ctx.transform(1, o.skew, 0, 1, 0, 0); ctx.drawImage(cv, -ox, -oy, w, h); ctx.restore(); },
  shade(x, y, w, a = 0.3) { ctx.fillStyle = `rgba(30,20,28,${a})`; ctx.beginPath(); ctx.ellipse(x - w * 0.1, y + 1, w, w * 0.19, 0, 0, 6.3); ctx.fill(); },
  // a long painting that lies along the road between a and b, its top oy px from the line d. It repeats from the spot `from` on
  along(cv, a, b, d, oy, o = {}) {
    if (cv.wait) return; const S = o.S || 40, w = o.w || cv.W, h = o.h || cv.H, sc = cv.width / w, from = o.from || 0, y = o.y || (x => tdmY(x, d) + oy); a = Math.max(a, Cam.x - S * 2); b = Math.min(b, Cam.x + W / Cam.z + S);
    for (let x = from + Math.floor((a - from) / S) * S; x < b; x += S) { const p = Math.max(a, x), q = Math.min(b, x + S); if (q <= p) continue; const y0 = y(p), y1 = y(q); const ww = q - p; let u = (((p - from) % w) + w) % w; if (o.flip) u = w - u - ww; ctx.save(); ctx.transform(1, (y1 - y0) / ww, 0, 1, p, y0); if (o.flip) { ctx.translate(ww, 0); ctx.scale(-1, 1); } // (each piece reaches 1 px under the next, also where the painting starts again: no line between them)
      const s0 = clamp(o.flip ? u - 1 : u, 0, w), s1 = clamp(o.flip ? u + ww : u + ww + 1, 0, w); ctx.drawImage(cv, s0 * sc, 0, (s1 - s0) * sc, cv.height, o.flip ? -1 : 0, 0, ww + 1, h); ctx.restore(); }
  },

  // ---------- behind everything
  backdrop() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock; if (G.mode !== 'play' && !st.T && !Quill.scouting) this.cam(st, Infinity); const x = Cam.cx + 260, k = tdmPart(x);
    if (st.look !== k) { st.look = k; if (!Quill.scouting) Lumen.look(TM_LOOKS[k]); } if (!Quill.scouting && !st.end) st.yaw = (st.yaw || 0) + st.curl * st.b.v * (G.mode === 'play' ? 0.005 : 0);
    // the sky of the next part begins behind the far tower of its gate
    const a = tdmPart(Cam.x - 130), b = tdmPart(Cam.x + W / Cam.z - 130), q = b > a ? (TDM.parts[b].x + 130 - Cam.x) * Cam.z : W; ctx.save(); for (const [i, x0, x1] of b > a ? [[a, 0, q], [b, q, W]] : [[b, 0, W]]) { ctx.save(); if (b > a) { ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip(); } this.scene(i, t); ctx.restore(); } ctx.restore(); return true;
  },
  scene(k, t) {
    const st = G.mst, own = ctx.globalAlpha, cy = tdmHill(Cam.cx) - 4, yaw = st.yaw || 0, S = (key, o, paint) => GAMES.strip('tm' + key, Object.assign({ cy, w: 1500, h: 460, seed: 5 + k }, o, { x: (o.x || 0) - yaw * (0.4 + o.par) }), paint);
    if (k === 0 || k === 5) { // the hall: its tall windows, the bows of the roof, a lamp under each
      ctx.fillStyle = '#4a372e'; ctx.fillRect(0, 0, W, H); S('Hall' + k, { par: 0.12, y: -96, vy: 0.2, w: 1200, h: 430 }, c => TMpen.hall(c, 1200, 430, k));
      const q = S('Roof', { par: 0.28, y: -66, vy: 0.2, h: 170, w: 1200 }, c => { c = Quill.raw(c); for (let i = 0; i < 4; i++) { c.save(); c.translate(i * 300, 0); TMpen.truss(c, 300); c.restore(); } });
      if (q) for (let i = 0; i < 4; i++) { const [X, Y] = q.at(i * 300 + 150, 156); GAMES.beam(X, Y - 6, Math.PI, 330, 230, '#ffe2a8', 0.13 * own); const g = softPuff('#ffe6b0'); ctx.globalAlpha = 0.5 * own; ctx.drawImage(g, X - 34, Y - 34, 68, 68); ctx.globalAlpha = own; }
    } else if (k === 1) { // the town in the evening sun
      GAMES.sky('tm1', [[0, '#54688a'], [0.3, '#94889a'], [0.56, '#d8a084'], [0.8, '#efc48c'], [1, '#f4dcae']], { sun: [790, 214, 36, '#ffd290'], seed: 4 }); GAMES.clouds(TM_CLOUD.a, 6, 50, 190, 0.05, 420, 0.95 * own, t, { cy, seed: 8 }); ctx.globalAlpha = own;
      S('CityA', { par: 0.05, y: 0, vy: 0.08 }, (c, w, h, R, p) => GAMES.city(c, w, 400, R, p, { col: '#b08a7c', n: 28, min: 90, max: 230, k: 0.24, haze: '#ecbc90', air: 0.56 })); S('CityB', { par: 0.14, y: 40, vy: 0.14, x: 300, below: '#7a5f5c' }, (c, w, h, R, p) => GAMES.city(c, w, 430, R, p, { col: '#876660', n: 23, min: 90, max: 250, k: 0.28, haze: '#c49078', air: 0.3 }));
    } else if (k === 2) { // the old town on its hill, at dusk
      GAMES.sky('tm2', [[0, '#3c4464'], [0.32, '#74607e'], [0.6, '#bc7c84'], [0.84, '#e6aa8a'], [1, '#f0caa0']], { sun: [170, 292, 30, '#f8c090'], stars: 40, seed: 9 }); GAMES.clouds(TM_CLOUD.d, 6, 40, 170, 0.05, 420, 0.9 * own, t, { cy, seed: 5 }); ctx.globalAlpha = own;
      S('Hill', { par: 0.08, y: 40, vy: 0.1 }, (c, w, h, R, p) => { const a = Quill.air, f = Brush.ridge(5, w, 300, 70, 3); Quill.air = 0.45; Brush.hill(c, w, h, f, { top: '#7a6a70', bot: '#5a4a5e', rim: '#d0948c', tex: 'grass', seed: 4 }); const L = []; for (let i = 0; i < 80; i++) L.push([R(0, w), R(4, 92), R(30, 48), i]); L.sort((q, r) => q[1] - r[1]); for (const [x, y, s, i] of L) p(x, 44, X => Brush.house(c, X, f(x) + y, s, { wall: R.pick(['#a8887c', '#98787a', '#b89a84']), roof: R.pick(['#7a4a46', '#6a4c52', '#5f5058']), glass: i % 4 ? '#4a4450' : '#f0c070' }, i)); p(700, 170, X => { for (const [dx, s] of [[-74, 180], [66, 160], [0, 250]]) Brush.tower(c, X + dx, f(700) + 26, s, { wall: '#94787a', roof: '#6a4a52', glass: '#f0c070' }, dx + 80); }); Quill.air = a; });
      S('Roofs', { par: 0.24, y: 110, vy: 0.24, below: '#4a3644' }, (c, w, h, R, p) => { const a = Quill.air; for (let r = 0; r < 2; r++) { Quill.air = r ? 0.12 : 0.28; for (let i = 0; i < 12; i++) { const x = (i + (r ? 0.5 : 0)) * w / 12, s = R(140, 190), y = 262 + r * 66 + R(-18, 18), q = i + r * 13, wa = R.pick(['#8a6a62', '#7a5a5a', '#94786a']); p(x, s, X => { c.fillStyle = Quill.tone(wa); c.fillRect(X - s * 0.45, y - 10, s * 0.9, 300); Brush.house(c, X, y, s, { wall: wa, roof: ['#74443e', '#5f4650', '#6e5048'][q % 3], glass: q % 3 ? '#4a4450' : '#f0c070' }, q); }); } } Quill.air = a; });
    } else if (k === 3) { // the harbour under the moon
      const hz = 268 + (cy - Cam.cy) * 0.12; GAMES.sky('tm3', [[0, '#15213a'], [0.36, '#2e4560'], [0.52, '#5f7284'], [0.6, '#8e9490'], [1, '#8e9490']], { moon: [610, 92, 34, '#efe8d2'], stars: 190, seed: 6 }); GAMES.clouds(TM_CLOUD.n, 5, 40, 150, 0.05, 420, 0.8 * own, t, { cy, seed: 12 }); ctx.globalAlpha = own;
      S('CityH', { par: 0.04, y: -102, vy: 0.12, h: 380 }, (c, w, h, R, p) => GAMES.city(c, w, 372, R, p, { col: '#44526c', n: 32, min: 36, max: 130, k: 0.3, haze: '#77858e', air: 0.45 }));
      const bay = GAMES.pic('tmBay', W, 330, 1, c => { const R = Brush.rng(6), L = []; for (let i = 0; i < 26; i++) L.push([R(0, W), R.pick(['#e8bc74', '#dc9c5c', '#c8d0c8'])]); DVpen.bay(c, W, 330, ['#8f9c9a', '#48667c', '#1e3a4c'], { at: 610, lamps: L, seed: 8 }); }); if (!bay.wait) ctx.drawImage(bay, 0, hz, W, Math.max(330, H - hz)); if (own > 0.9) MODES.dive.glints(t, hz + 4, 110, 34, 610, 1); ctx.globalAlpha = own;
      const X = ((820 - (Cam.cx - 38600) * 0.05 - yaw * 0.4) % 1500 + 1500) % 1500 - 200, B = GAMES.pic('tmBeacon', 160, 200, 1.4, c => { c = Quill.raw(c); c.translate(80, 180); TMpen.beacon(c); }); GAMES.beam(X, hz - 128, 1.57 + Math.sin(t * 0.6) * 0.5, 560, 60, '#ffeec0', 0.2 * own); GAMES.beam(X, hz - 128, -1.57 + Math.sin(t * 0.6) * 0.5, 420, 50, '#ffeec0', 0.16 * own); if (!B.wait) ctx.drawImage(B, X - 80, hz - 166, 160, 200);
      S('Ships', { par: 0.13, w: 2400, h: 260, y: 86, vy: 0.14, seed: 8 }, (c, w, h, R, p) => { c = Quill.raw(c); for (const [x, i, s] of [[260, 0, 0.95], [900, 1, 0.9], [1500, 0, 0.8], [2080, 1, 1]]) p(x, 200, x2 => { c.save(); c.translate(x2, 226); c.scale(s, s); TMpen.ship(c, i); c.restore(); }); for (const [x, y, s] of [[560, 236, 0.6], [1220, 240, 0.7], [1800, 238, 0.6]]) p(x, 90, x2 => { c.save(); c.translate(x2, y); c.scale(s, s); DVpen.boat(c, x % 3, x); c.restore(); }); });
    } else { // the park, its trees, its big wheel
      GAMES.sky('tm4', [[0, '#14233a'], [0.4, '#2b4658'], [0.72, '#5c746e'], [1, '#93987e']], { moon: [250, 84, 30, '#efe8d2'], stars: 190, seed: 11 }); ctx.globalAlpha = own;
      const [wx, wy] = [((620 - (Cam.cx - 52000) * 0.045 - yaw * 0.4) % 1700 + 1700) % 1700 - 300, 214 + (cy - Cam.cy) * 0.1], F = GAMES.pic('tmFoot', 160, 210, 1.2, c => { c = Quill.raw(c); c.translate(80, 10); TMpen.wheelfoot(c); }), V = GAMES.pic('tmWheel', 300, 300, 1.2, c => { c = Quill.raw(c); c.translate(150, 150); TMpen.bigwheel(c); }); if (wx < W + 170) { if (!V.wait) { ctx.save(); ctx.translate(wx, wy); ctx.rotate(t * 0.12); ctx.drawImage(V, -150, -150, 300, 300); ctx.restore(); } for (let i = 0; i < 12; i++) { const a = t * 0.12 + i * 0.5236; this.put('gondola', wx + Math.cos(a) * 138, wy + Math.sin(a) * 138, 34, 38, 17, 4, [i & 3], { s: 1 }); } if (!F.wait) ctx.drawImage(F, wx - 80, wy - 10, 160, 210); }
      for (const [key, par, y, n, s0, s1, leaf, air] of [['ParkA', 0.12, 70, 34, 120, 180, ['#5a7466', '#66806a', '#6f7a68'], 0.42], ['ParkB', 0.3, 110, 17, 190, 270, ['#48684c', '#5c7848', '#6d7440'], 0.18]]) S(key, { par, y, vy: par, below: '#33493c' }, (c, w, h, R, p) => { const a = Quill.air, f = Brush.ridge(par * 40, w, 300, 24, 3); Quill.air = air; for (let i = 0; i < n; i++) { const x = (i + R(0.1, 0.9)) * w / n, s = R(s0, s1), l = R.pick(leaf), q = i; p(x, s * 0.7, X => Brush.tree(c, X, f(((x % w) + w) % w) + 16, s, { leaf: l }, q + 3, q % 5 === 1 ? 'willow' : q % 5 === 3 ? 'poplar' : 'oak')); } if (par > 0.2) p(620, 100, X => { const r = Quill.raw(c); r.save(); r.translate(X, f(620) + 12); TMpen.kiosk(r); r.restore(); }); Brush.hill(c, w, h, x => f(x) + 8, { top: '#54704c', bot: '#33493c', rim: '#93a068', tex: 'grass', seed: 4 }); Quill.air = a; });
    }
  },

  // ---------- the road, and what is beside it
  road(st, x0, x1) {
    const [ga, gb] = TDM.gap, lay = (k, a, b) => {
      if (b < x0 || a > x1) return; const cv = GAMES.pic('tmRoad' + k, 1200, k === 3 ? 268 : 540, 1.15, (c, w) => TMpen.road(c, w, 540, k));
      if (k !== 3) { this.along(cv, a, b, 0, -62); return; }
      const wall = GAMES.pic('tmWall', 1200, 260, 1.1, (c, w, h) => TMpen.quaywall(c, w, h)), sea = GAMES.pic('tmSea', 1200, 330, 1.1, (c, w, h) => TMpen.sea(c, w, h)), sy = x => TDM_SEA + tdmCurl(x);
      for (const [p, q] of [[a, Math.min(b, ga - TM_LEAF)], [Math.max(a, gb + TM_LEAF), b]]) if (q > p) { this.along(wall, p, q, 0, 203); this.along(cv, p, q, 0, -62); }
      this.along(sea, a, b, 0, 0, { y: x => sy(x), from: Math.sin((reduceMotion ? 0 : G.clock) * 0.5) * 9 });
    };
    // under a gate the old ground ends and the new one begins along the foot of its wall, which crosses the road at a slant
    for (let k = 0; k < 6; k++) lay(k, k ? TDM.parts[k].x + 215 : -900, k < 5 ? TDM.parts[k + 1].x - 470 : TDM.end + 900); this.bridge(st, x0, x1);
    for (let k = 1; k < 6; k++) { const X = TDM.parts[k].x, y = tdmY(X, 0); if (X + 215 < x0 || X - 470 > x1) continue; lay(k - 1, X - 470, X + 215); ctx.save(); ctx.beginPath(); ctx.moveTo(X + 230, y - 93); ctx.lineTo(X - 470, y + 511); ctx.lineTo(X + 230, y + 900); ctx.clip(); lay(k, X - 470, X + 216); ctx.restore(); this.put('sill', X + 122, y, 650, 520, 640, 10, [k], { k: 1.2 }); }
    for (const [p, q] of TDM.stairs) if (q > x0 && p < x1) for (let x = Math.max(p, p + Math.floor((x0 - p) / 42) * 42); x < Math.min(q, x1); x += 42) { const a = tdmY(x, 0) - 3, b = a + TDM.RH + 7; ctx.fillStyle = 'rgba(34,20,30,0.5)'; ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x + 13, a + 5); ctx.lineTo(x + 13, b + 5); ctx.lineTo(x, b); ctx.fill(); ctx.fillStyle = 'rgba(244,222,184,0.7)'; ctx.fillRect(x - 3, a, 3.6, b - a); ctx.fillStyle = 'rgba(40,24,28,0.8)'; ctx.fillRect(x + 0.6, a, 1.4, b - a); }
    // a chequered line across the road where the race begins and where it ends
    for (const X of [420, TDM.fin]) if (X > x0 - 60 && X < x1 + 60) for (let j = 0; j < 10; j++) for (let i = 0; i < 3; i++) { ctx.fillStyle = (i + j) & 1 ? 'rgba(240,230,204,0.92)' : 'rgba(40,30,32,0.88)'; ctx.fillRect(X + i * 14, tdmY(X, j / 10), 14.4, 19.4); }
  },
  bridge(st, x0, x1) { // the two leaves of the drawbridge, tilted up; each has its hinge on a tower of stone
    const [a, b] = TDM.gap; if (b + TM_LEAF + 200 < x0 || a - TM_LEAF - 200 > x1) return; const cv = GAMES.pic('tmLeaf', TM_LEAF, 330, 1.2, c => TMpen.leaf(c, TM_LEAF)), P = GAMES.pic('tmPier', 110, 200, 1.2, c => TMpen.pier(c, 200));
    for (const [x, f] of [[a - TM_LEAF, 0], [b + TM_LEAF, 1]]) { const y = tdmY(x, 0) + 196; if (P.wait || y > TDM_SEA) continue; const X = f ? x : x - 110, l = Math.min(200, TDM_SEA + tdmCurl(x) - y + 4); ctx.drawImage(P, 0, 0, P.width, P.height * l / 200, X, y, 110, l); }
    this.along(cv, a - TM_LEAF, a, 0, -62, { from: a - TM_LEAF }); this.along(cv, b, b + TM_LEAF, 0, -62, { from: b, flip: 1 });
    for (const [x, f] of [[a - TM_LEAF - 30, 0], [b + TM_LEAF + 30, 1]]) this.put('signal', x, tdmY(x, -0.1), 120, 236, f ? 90 : 30, 226, [], { flip: f });
  },
  stands(st, x0, x1, t, k) { // the tiers of the hall, bent along with the road; a wave of arms runs through them
    const L = 944, cw = 59; for (let i = Math.floor(x0 / L); i * L < x1; i++) {
      const X = i * L, v = i & 1, pic = up => GAMES.pic('tmStand' + v + (k ? 1 : 0) + (up ? 'b' : 'a'), L + 1, 280, 1.05, c => { c = Quill.raw(c); c.translate(0, 74); TMpen.stand(c, L, 206, up, v, k ? 0.02 : 0.1); }), A = pic(0), B = pic(1);
      this.along(A, X, X + L, 0, -266, { S: cw, from: X, w: L }); if (B.wait || reduceMotion) continue; const cheer = k || st.T < 5 ? 0.8 : 0.3;
      for (let j = 0; j < 16; j++) { const x = X + j * cw; if (x > x1 || x + cw < x0) continue; const n = i * 16 + j, wave = Math.sin(t * 2.1 - n * 0.22) > 0.86, hop = Math.sin(t * 8 + n * 2.4 + (n * n) % 7) > 1 - cheer * 1.4; if (wave || hop) this.along(B, x, x + cw, 0, -266, { S: cw, from: X, w: L }); }
    }
  },
  // what stands beside the road changes behind the far tower of a gate
  sides(st, x0, x1, t) {
    const at = [-1e4, ...TDM.parts.slice(1).map(q => q.x + 130), 1e6]; for (let k = 0; k < 6; k++) { const a = Math.max(x0, at[k]), b = Math.min(x1, at[k + 1]); if (b <= a) continue; const cut = a > x0 || b < x1; if (cut) { ctx.save(); ctx.beginPath(); ctx.rect(a, Cam.y - 50, b - a, H / Cam.z + 100); ctx.clip(); } this.side(st, a, b, t, k); if (cut) ctx.restore(); }
  },
  side(st, x0, x1, t, k) {
    const at = (x, d = -0.3) => tdmY(x, d), D = 236, B = 208; if (k === 0 || k === 5) { this.stands(st, x0, x1, t, k); return; }
    for (let i = Math.floor((x0 - 340) / D); i * D < x1 + 60; i++) {
      const x = i * D, h = hash(i, 17), y = Math.max(at(x), at(x + D)) + 90, near = TDM.parts.some(q => q.x && q.x - x > -260 && q.x - x < 520); 
      if (k < 3) {
        const old = k === 2; if ((h >>> 9) % 6 === 0) { const g = i & 1, cv = GAMES.pic('tm_garden' + (old ? 2 : 0) + g, D + 140, 520, 1.25, c => { c = Quill.raw(c); c.translate(70, 80); TMpen.garden(c, D, 440, (old ? 2 : 0) + g); }); if (!cv.wait) ctx.drawImage(cv, x - 70, y - 514, D + 140, 520); continue; } const v = (i * 3 + (h >>> 4) % 2) % 10, tall = old ? 440 : 520, name = old ? 'timber' : 'town', cv = GAMES.pic('tm_' + name + v, D, tall, 1.25, c => TMpen[name](c, D, tall, v)); if (!cv.wait) ctx.drawImage(cv, x, y - tall + 6, D, tall);
        if (h % 3 !== 1) Lumen.lamp(x + 80, y - 140, 120, '#ffc88a', old ? 0.34 : 0.16);
        if (old && i % 3 === 0 && !near) { const ya = at(x) - 204, yb = at(x + D) - 220, m = (ya + yb) / 2 + 40; GPen.cord(ctx, x, ya, x + D, yb, 20, 1.8); for (let j = 1; j < 6; j++) { const u = j / 6, X = x + D * u, Y = (1 - u) * (1 - u) * ya + 2 * u * (1 - u) * m + u * u * yb; this.put('wash', X, Y + 2, 46, 50, 23, 8, [((j + i) % 5 + 5) % 5], { rot: Math.sin(t * 1.8 + X) * 0.09 }); } }
      } else if (k === 3) {
        const pier = x > TDM.gap[0] - TM_LEAF - 300 && x < TDM.gap[1] + TM_LEAF + 60, cranes = x > 43300 && x < 45700, v = pier || near && x < 39000 ? 9 : cranes ? (h % 4 ? 5 : 3) : h % 6; if (v === 9) continue;
        if (v < 2) { const q = (h >>> 5) % 4, cv = GAMES.pic('tm_store' + q, 250, 440, 1.25, c => TMpen.store(c, 250, 440, q)); if (!cv.wait) ctx.drawImage(cv, x - 7, y - 434, 250, 440); Lumen.lamp(x + 200, y - 150, 110, '#ffce8c', 0.5); }
        else if (v < 4) { const q = (h >>> 5) % 4, cv = GAMES.pic('tm_cargo' + q, 230, 400, 1.25, c => TMpen.cargo(c, 230, 400, q)); if (!cv.wait) ctx.drawImage(cv, x, y - 394, 230, 400); }
        else for (let j = 0; j < 3; j++) { const X = x + 40 + j * 74, Y = at(X, -0.2); if (j < 2) { const Y2 = at(X + 74, -0.2); GPen.cord(Quill.raw(ctx), X + 8, Y - 20, X + 66, Y2 - 20, 12, 3.4, '#a88c62'); } this.put('bollard', X, Y, 60, 52, 30, 44); }
      } else if (k === 4 && !near) {
        const v = (h >>> 6) % 4, X = x + 60 + h % 50, Y = at(X, -0.36), cv = GAMES.pic('tmTree' + v, 340, 400, 1.2, c => Brush.tree(c, 170, 388, 300 + v * 20, { leaf: ['#5f7f42', '#74843c', '#4f7048', '#8a8440'][v] }, v * 7 + 4, v === 2 ? 'willow' : 'oak')); if (!cv.wait) { ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(t * 0.9 + x) * 0.006); ctx.drawImage(cv, -170, -388, 340, 400); ctx.restore(); }
        // lanterns on a cord from this tree to the next
        const x2 = x + D, h2 = hash(i + 1, 17), X2 = x2 + 60 + h2 % 50; if (!TDM.parts.some(q => q.x && q.x - x2 > -260 && q.x - x2 < 520)) { const ya = Y - 150, yb = at(X2, -0.36) - 150; GPen.cord(Quill.raw(ctx), X, ya, X2, yb, 22, 1.8); for (let j = 1; j < 5; j++) { const u = j / 5, px = X + (X2 - X) * u, m = (ya + yb) / 2 + 44, py = (1 - u) * (1 - u) * ya + 2 * u * (1 - u) * m + u * u * yb; this.put('paper', px, py, 44, 64, 22, 4, [((i + j) % 4 + 4) % 4], { rot: Math.sin(t * 1.3 + px) * 0.07 }); if (j & 1) Lumen.lamp(px, py + 26, 150, '#ffcf8e', 0.55); } }
        if (h % 3 === 0) { const bx = x + 190, by = at(bx, -0.22); this.put('bench', bx, by, 124, 64, 62, 54); }
      }
    }
    // the cranes that swing their loads over the quay: each stands on its rails and holds a crate over a chalk mark
    for (const q of st.items) if (q.drop && q.x > x0 - 420 && q.x < x1 + 300) { const X = q.x - B, y = tdmY(X, -0.13), cv = GAMES.pic('tm_crane', 300, 470, 1.25, c => TMpen.crane(c, 300, 470)); if (!cv.wait) ctx.drawImage(cv, X - 150, y - 380, 300, 470); Lumen.lamp(X + 40, y - 224, 120, '#ffd08c', 0.5); }
  },
  kerb(st, x0, x1, t) { // people along the far kerb behind their barriers, and the lamps
    const E = 150, bridge = x => x > TDM.gap[0] - TM_LEAF - 120 && x < TDM.gap[1] + TM_LEAF + 60;
    for (let i = Math.floor((x0 - 60) / E); i * E < x1 + 60; i++) {
      const x = i * E, k = tdmPart(x + 75), h = hash(i, 71); if (k === 0 || k === 5 || bridge(x) || TDM.parts.some(q => q.x && q.x - x > -150 && q.x - x < 330) && 1) { if (k !== 0 && k !== 5 && !bridge(x) && i % 3 === 0) this.lampAt(st, x + 40, k); continue; }
      if (i % 3 !== 0 && !(h % 5 === 0)) { // two or three and more, on their toes when the bike is near
        const n = 4 + (h & 1) + (h >>> 7) % 2, load = k === 3 && st.items.some(q => q.drop && Math.abs(q.x - 208 - x - 75) < 230); if (load) continue; for (let j = 0; j < n; j++) { const X = x + 18 + j * 114 / (n - 1) + (h >>> (j + 3)) % 9 - 4, near = Math.abs(X - st.b.x) < 700, up = near && Math.sin(t * 5 + X * 0.7) > 0.1 ? 1 : 0, v = ((h >>> j) + j * 5) % 16, cv = this.fan(v, up); ctx.drawImage(cv, X - 40, tdmY(X, -0.16) - 90 - (up ? Math.abs(Math.sin(t * 7 + j)) * 5 : 0), 80, 100); }
        this.barrier(x, h);
      }
      if (i % 3 === 0) this.lampAt(st, x + 40, k);
    }
    // the wire of the tram from bracket to bracket
    const c = Quill.raw(ctx); for (let i = Math.floor((x0 - 500) / 450); i * 450 < x1; i++) { const x = i * 450 + 98, x2 = x + 450; if (x < TDM.parts[1].x + 100 || x2 > TDM.parts[2].x) continue; GPen.cord(c, x, tdmY(x - 58, -0.12) - 230, x2, tdmY(x2 - 58, -0.12) - 230, 5, 1.7, '#3a3230'); }
  },
  lampAt(st, x, k) { const y = tdmY(x, -0.12); this.put('lamp', x, y, 130, 290, 50, 280, [k]); Lumen.lamp(x + (k === 1 ? -32 : k === 2 ? 30 : 0), y - (k === 1 ? 150 : k === 2 ? 142 : 158), k === 1 ? 120 : 190, '#ffd796', k === 1 ? 0.3 : 0.7); },
  barrier(x, h) { const i = (h >>> 9) % 8, cv = GAMES.pic('tm_barrier' + i, 158, 60, 1.6, c => { c = Quill.raw(c); c.translate(4, 52); TMpen.barrier(c, i); }), a = tdmY(x, -0.07), b = tdmY(x + 150, -0.07); if (cv.wait) return; ctx.save(); ctx.transform(1, (b - a) / 150, 0, 1, x, a); ctx.drawImage(cv, -4, -52, 158, 60); ctx.restore(); },
  gate(x, k, part) { const y = tdmY(x, 0), cv = GAMES.pic('tm_gate' + k + part, 520, 940, 1.15, c => TMpen.gate(Quill.raw(c), k, part)); if (!cv.wait) ctx.drawImage(cv, x - 290, y - 640, 520, 940); if (!part) { Lumen.lamp(x - 4, y - 240, 200, '#ffd690', 0.7); } else if (k !== 1 && k !== 5) Lumen.lamp(x - 213, y + 4, 170, '#ffd690', 0.8); },

  draw() {
    const st = G.mst, b = st.b, t = reduceMotion ? 0 : G.clock, z = Cam.z, x0 = Cam.x - 40, x1 = Cam.x + W / z + 60; this.sides(st, x0, x1, t); Lumen.mark(); this.road(st, x0, x1); this.kerb(st, x0, x1, t);
    const gates = [1, 2, 3, 4, 5].filter(k => TDM.parts[k].x > x0 - 300 && TDM.parts[k].x < x1 + 340), fin = TDM.fin > x0 - 400 && TDM.fin < x1 + 400; for (const k of gates) this.gate(TDM.parts[k].x, k, 0); if (fin) this.finish(0);
    if (b.fall > 0 || st.whale) this.deep(st, t);
    // all that stands on the road, from the far kerb to the near one
    const L = []; for (const q of st.items) { if (q.x < x0 - 320) continue; if (q.x > x1 + 320) break; if (q.got || (q.gone && !q.fly)) continue; L.push([q.ramp || q.k === 'wet' || q.k === 'hole' ? -9 + q.d : q.d, 0, q]); } for (const r of st.riv) if (r.x > x0 - 140 && r.x < x1 + 140) L.push([r.d, 1, r]); if (!(b.fall > 0)) L.push([b.d, 2, b]); L.sort((p, q) => p[0] - q[0]);
    for (const [, k, q] of L) if (k === 0) this.item(q, st, t); else this.bike(q, k === 1 ? q : null, st, t);
    for (const q of st.items) if (q.drop && q.x > x0 - 300 && q.x < x1 + 300) this.crane(q, st, t);
    for (const k of gates) this.gate(TDM.parts[k].x, k, 1); if (fin) this.finish(1);
    this.dials(st);
  },
  finish(part) { const x = TDM.fin + 40, y = tdmY(x, 0), cv = GAMES.pic('tm_finish' + part, 460, 640, 1.2, c => TMpen.finish(Quill.raw(c), part)); if (!cv.wait) ctx.drawImage(cv, x - 230, y - 385, 460, 640); },
  // the arm of a crane, its rope, and the crate on the hook until it is let go
  crane(q, st, t) {
    const B = 208, X = q.x - B, base = tdmY(X, -0.13), fx = X + 73, fy = base - 200, sway = q.on ? 0 : Math.sin(t * 1.4 + q.x) * 4, tx = q.x, ty = tdmY(q.x, q.d) - 392, l = Math.hypot(tx - fx, ty - fy), c = Quill.raw(ctx);
    GPen.cord(c, X + 62, base - 284, tx, ty - 4, 0, 2.2, '#3a3230'); this.put('jib', fx, fy, 240, 60, 20, 30, [200], { rot: Math.atan2(ty - fy, tx - fx), sx: l / 200 });
    const u = q.on ? clamp((st.T - q.t0) / 0.62, 0, 1) : 0, hook = ty + (q.on ? 96 - Math.min(40, (st.T - q.t0) * 60) : 96); GPen.cord(c, tx, ty, tx + sway, hook, 0, 2.4, '#3a3230'); c.save(); c.translate(tx + sway, hook); c.strokeStyle = '#1e1818'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 7, 6, -1.6, 2.6); c.stroke(); c.strokeStyle = '#8b8074'; c.lineWidth = 2; c.stroke(); c.restore();
    if (!q.on || !q.land) { const y = tdmY(q.x, q.d), Y = 214 * (1 - u * u), top = y - Y - 74; this.shade(q.x, y, 26 + u * 22, 0.16 + u * 0.24); if (!q.on) GPen.cord(c, tx + sway, hook + 12, tx + sway, top, 0, 2, '#8a7050'); this.put('stack', q.x + sway, y - Y, 110, 100, 50, 92, [], { s: 1.05 }); }
  },
  // they missed the jump: the whale of the harbour comes up under them and blows them over to the other side
  deep(st, t) {
    const b = st.b, w = st.whale; if (w) { const sy = TDM_SEA + 95, up = w.u * 175, y = sy - up, cv = GAMES.pic('tmWhale', 680, 420, 1.1, c => { c = Quill.raw(c); c.translate(340, 12); DVpen.whale(c); }), s = 0.62, h = Math.min(400, (sy - y) / s + 14); if (w.u > 0.02 && !cv.wait) { ctx.drawImage(cv, 0, 0, cv.width, cv.height * h / 420, w.x - 340 * s, y - 12 * s, 680 * s, h * s); } if (w.jet > 0) for (let i = 0; i < 18; i++) { const u = (i / 18 + t * 2.2) % 1, X = 10 + u * u * 70, l = Math.min(1, w.jet * 3); QWater.foam(w.x + (i & 1 ? X : -X) + u * 60, y - u * 330 * l, 8 + u * 20, i, QWater.FALL, (1 - u * 0.5) * l); } QWater.splash(w.x, sy, 190 * Math.min(1, w.u * 2 + 0.2), t, QWater.FALL, { k: Math.min(1, w.u * 3) }); }
    if (b.fall > 0) { this.bike(b, null, st, t); const T = TDM.dip - b.fall; if (T > 0.96 && T < 1.8) QWater.splash(b.x, TDM_SEA + 101, 120, t, QWater.FALL, { k: Math.min(1, (T - 0.96) * 6, (1.8 - T) * 4) }); }
  },

  item(q, st, t) {
    const x = q.x, y = tdmY(x, q.d), s = 1.15, put = (name, w, h, ox, oy, args = [], o = {}) => this.put(name, x, y, w, h, ox, oy, args, Object.assign({ s }, o)), sh = (w, a = 0.32) => this.shade(x, y, w, a);
    if (q.k === 'star') { const Y = y - 36 - q.z + Math.sin(t * 2.6 + x * 0.01) * 4; if (q.z < 60) sh(11, 0.2); QThings.pickup('star', ctx, t + x * 0.003, x, Y); return; }
    if (q.k === 'fizz') { sh(26); this.put('box', x, y, 60, 56, 30, 50, [], { s: 0.86 }); this.put('bottle', x, y - 33 + Math.min(0, Math.sin(t * 5 + x) * 3), 40, 66, 20, 60, [], { s: 1.3, rot: Math.sin(t * 9) * 0.05 }); return; }
    const tilt = x => Math.atan(tdmSlope(x)); let part = tdmPart(x);
    if (q.fly) { const u = st.T - q.fly; if (u > 1) { q.fly = 0; return; } const [n, w, h, ox, oy] = q.k === 'cone' ? ['pylon', 60, 80, 24, 70] : part === 0 || part === 5 ? ['bale', 76, 60, 38, 50] : ['box', 60, 56, 30, 50]; this.put(n, x + u * 420, y - 20 - u * 420 + u * u * 700, w, h, ox, oy, [], { s, rot: u * 9 }); return; }
    if (q.k === 'crate' && q.drop) { this.put('chalk', x, y, 130, 50, 65, 25, [], { s: 1, rot: tilt(x) }); if (q.land) { sh(46); this.put('stack', x, y, 110, 100, 50, 92, [], { s: 1.05, rot: q.hit && st.T - q.hit < 0.4 ? Math.sin((st.T - q.hit) * 44) * 0.09 : 0 }); } return; }
    const rot = q.hit && st.T - q.hit < 0.4 ? Math.sin((st.T - q.hit) * 44) * 0.09 : 0, b = st.b;
    switch (q.k) {
      case 'cone': sh(17); put('pylon', 60, 80, 24, 70, [], { rot }); break;
      case 'hole': { put('hole', 130, 60, 48, 42, [], { rot: tilt(x) }); const d = x - b.x, up = d > 520 || d < -260 ? 1 : d > 300 ? (d - 300) / 220 : 0; if (up > 0.02) { ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 90, 120, 92); ctx.clip(); this.put('mole', x + 4, y + 2 + (1 - up) * 50, 80, 70, 40, 62, [], { s: 1.05 }); ctx.restore(); } break; }
      case 'wall': sh(48); put('trestle', 120, 110, 60, 100, [], { rot }); Lumen.lamp(x - 38, y - 74, 70, '#ffb070', 0.6); Lumen.lamp(x + 38, y - 74, 70, '#ffb070', 0.6); break;
      case 'bin': sh(22); put('bin', 80, 100, 40, 90, [q.art % 3], { rot }); break;
      case 'box': sh(27); if (part === 0 || part === 5) put('bale', 76, 60, 38, 50, [], { rot }); else put('box', 60, 56, 30, 50, [], { rot }); break;
      case 'crate': sh(46); put('stack', 110, 100, 50, 92, [], { rot }); break;
      case 'cart': sh(60); put('cart', 150, 140, 66, 130, [q.art & 3], { rot }); break;
      case 'melon': case 'barrel': { const m = q.k === 'melon', r = m ? 24 : 27, hop = m && q.on && q.vd ? Math.abs(Math.sin((st.T - q.t0) * 7)) * 12 : 0; if (m && (q.home || (q.home = [q.x, q.d])) && q.home[0] > Cam.x - 200) { const X = q.home[0] - 58, Y = tdmY(X, q.home[1]); if (!q.on || q.vd >= 0 || q.home[1] > 1) { this.shade(X, Y, 34); this.put('box', X, Y, 60, 56, 30, 50, [], { s: 1.25 }); for (const [dx, dy] of [[-15, -50], [14, -50], [0, -72]]) this.put('melon', X + dx, Y + dy - 10, 60, 64, 30, 34, [], { s: 0.82, rot: dx }); } } sh(23 - hop * 0.4); this.put(m ? 'melon' : 'barrel', x, y - r - hop, 64, 64, 32, 34, [], { s: s * (m ? 1.1 : 1), rot: m ? q.d * 9 : x / 27 }); break; }
      case 'hen': { const near = Math.abs(x - b.x) < 420, up = near && Math.sin(t * 22 + x) > 0 ? 1 : 0; sh(13); this.put('hen', x, y - (near ? Math.abs(Math.sin(t * 11 + x)) * 9 : 0), 70, 70, 34, 62, [up], { s: 1.3 }); if (near && !q.cl && !Quill.scouting) { q.cl = 1; Sfx.play('tdmHen'); } break; }
      case 'goose': case 'gosling': { const baby = q.k === 'gosling' ? 1 : 0, mad = !baby && (q.mad && st.T - q.mad < 1.5 || Math.abs(x - b.x) < 330) ? 1 : 0, go = q.on && q.vd ? 1 : 0, hop = go * Math.abs(Math.sin((baby ? 11 : 6) * t + q.art)) * (baby ? 4 : 2); sh(baby ? 14 : 26); this.put('goose', x, y - hop, 130, 120, 58, 108, [baby, mad], { s: 1.12, rot: go * Math.sin(t * (baby ? 11 : 6) + q.art) * 0.06 }); break; }
      case 'log': sh(20); put('log', 60, 90, 26, 70); break;
      case 'rope': put('coil', 130, 70, 46, 56, [], { rot: tilt(x) }); break;
      case 'wet': { put('puddle', 170, 50, 85, 25, [], { rot: tilt(x), s: 1 }); const c = Quill.raw(ctx), u = (t * 0.7 + x * 0.01) % 1; c.save(); c.translate(x - 12, y); c.rotate(tilt(x)); c.strokeStyle = `rgba(236,240,226,${0.7 * (1 - u)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 8 + u * 30, 2 + u * 6, 0, 0, 6.3); c.stroke(); c.restore(); break; }
      case 'taxi': { this.put('cab', x, y, 200, 150, 95, 138, [], { s, rot: tilt(x) }); for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i / 5) % 1; QWater.foam(x + 58 - u * 22 + Math.sin(i * 3 + t) * 5, y - 74 - u * 84, 7 + u * 17, i, { deep: '#7c8088', mid: '#a8aab0', lite: '#cfcfcc', foam: '#ece8de', line: '#6a6a72' }, 0.62 * Math.sin(u * 3.1)); } break; }
      case 'tram': { this.shade(x, y, 226, 0.4); this.put('tram', x, y, 500, 230, 250, 210, [], { rot: tilt(x), k: 1.3 }); const c = Quill.raw(ctx), w = tdmY(x + 60, -0.12) - 230 + 4; GPen.cord(c, x + 6, y - 190, x + 60, w, 0, 4.4, '#2c2422'); GPen.cord(c, x + 6, y - 190, x + 60, w, 0, 1.8, '#8a7a68'); GAMES.beam(x - 226, y - 50, -1.66, 260, 110, '#fff0c4', 0.26); Lumen.lamp(x - 280, y - 40, 190, '#fff0c0', 0.5); for (let i = -1; i < 2; i++) Lumen.lamp(x + i * 130, y - 118, 120, '#ffd48a', 0.4); break; }
      case 'ramp': put('ramp', 160, 100, 80, 72, [], { rot: tilt(x) }); break;
    }
  },

  // a tandem with its two riders. r: a rival, or null for Pip and Bo. Wheels on (x, y - z)
  bike(o, r, st, t) {
    const us = !r, i = us ? 5 : r.i, s = us ? 1.24 : 1.16, x = o.x, y = tdmY(x, o.d), z = o.z || 0, tb = us && o.turbo > 0, c = Quill.raw(ctx); if (z < 200 && z > -20) { ctx.save(); ctx.translate(x, y + 3); ctx.rotate(Math.atan(tdmSlope(x))); this.shade(0, 0, 80 * s, 0.36 * (1 - Math.max(0, z) / 240)); ctx.restore(); }
    if (us && o.draft > 0.4) { const L = []; for (let j = 0; j < 9; j++) { const h = hash(j, 9), u = (t * 2.2 + h % 100 / 100) % 1, X = x + 150 - u * 330, Y = y - 16 - h % 96; L.push([X, Y, X + 24, Y - 1.6, X + 58, Y]); } Quill.lines(c, L, 1.6, `rgba(250,244,224,${0.5 * o.draft})`, { smooth: true, a: 0.5, b: 0.5, wob: 0 }); }
    ctx.save(); ctx.translate(x, y - z); let a = o.a || 0; if (us) { if (o.crash > 0) a += Math.sin(o.crash * 26) * 0.13 * o.crash; if (o.slip > 0) a += Math.sin(o.slip * 30) * 0.05; if (o.jolt) ctx.translate(0, Math.sin(o.jolt * 9) * 3); a -= o.vd * 0.05; if (o.fall > 0) a += o.roll || 0; } else if (o.spin > 0) { ctx.scale(Math.cos(o.spin * 11.4), 1); a += Math.sin(o.spin * 20) * 0.1; } ctx.rotate(a); ctx.scale(s, s); if (us && o.safe > 0 && o.crash <= 0 && !(o.fall > 0) && Math.sin(st.T * 40) > 0.3) ctx.globalAlpha = 0.6;
    const cr = o.cr || 0, foot = (bb, k) => [bb + Math.cos(cr + k * 3.1416) * 9, -20 + Math.sin(cr + k * 3.1416) * 9], wheel = X => this.put('wheel', X, -22, 48, 48, 24, 24, [], { rot: o.wh || 0, k: 2, own: 1 }), ln = (w, col, fn) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); fn(); c.stroke(); };
    c.lineCap = c.lineJoin = 'round';
    const leg = (seat, bb, k, col, far) => { const [fx, fy] = foot(bb, k), hx = seat + 5, hy = -52, mx = (hx + fx) / 2 + 11, my = (hy + fy) / 2 - 5, L = d => () => { c.moveTo(hx + d, hy); c.quadraticCurveTo(mx + 4 + d, my - 5, mx + d, my); c.quadraticCurveTo(mx - 3 + d, (my + fy) / 2, fx - 1 + d, fy - 3); }; ln(8.4, '#1e1818', L(0)); ln(5.6, col, L(0)); if (!far) ln(1.5, rgbaOf(qMix(col, '#fff0d0', 0.5), 0.7), L(1.2)); c.fillStyle = far ? '#5a4a40' : '#7a5a40'; c.strokeStyle = '#1e1818'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(fx - 4, fy - 5); c.quadraticCurveTo(fx + 4, fy - 6, fx + 9.5, fy - 1); c.lineTo(fx + 9, fy + 1.8); c.lineTo(fx - 4.6, fy + 1.8); c.closePath(); c.fill(); c.stroke(); };
    const seats = [[1, -32, -20], [0, 6, 18]], cl = id => (us ? qMix(hexOf(Quill.tone(hexOf(PCOL[id]))), '#2a1c20', 0.12) : TM_LEG[i]); for (const [id, sx, bb] of seats) if (!us || !(o.up[id] > 4)) leg(sx, bb, 1, qMix(cl(id), '#1e161c', 0.4), true); wheel(-54); wheel(54); this.put('frame', 0, 0, 170, 100, 84, 88, [i], { k: 2 });
    for (const [, , bb] of seats) { const f0 = foot(bb, 0), f1 = foot(bb, 1), L = () => { c.moveTo(f0[0], f0[1]); c.lineTo(f1[0], f1[1]); }; ln(4.2, '#1e1818', L); ln(2, '#c0b8a8', L); }
    // the open bottle on the carrier, and its foam
    if (tb) { this.put('bottle', -64, -50, 40, 66, 20, 60, [], { s: 0.7, rot: -1.9 }); for (let j = 13; j >= 0; j--) { const u = (t * 3.2 + j / 14) % 1; QWater.foam(-88 - u * 130, -40 + u * u * 34 + Math.sin(j * 5 + t * 14) * (2 + u * 7), 6 + u * 16, j, TM_FIZZ, 1 - u * u); } }
    for (const [id, sx, bb] of seats) {
      const fly = us ? o.up[id] : 0; if (us) { const tr = z > 24 && o.air > 0.1, tk = o.tuck, e = st.end > 0, bob = Math.sin(cr * 2 + id) * 1.1; ctx.save(); if (fly > 0) ctx.translate(id ? -6 : 8, -fly); GAMES.hero(id, sx + 2, -52 + bob, { s: 1.16, face: 1, pose: 'sit', shade: false, vx: 0, rot: fly > 0 ? Math.sin(fly * 0.05) * 0.8 : e ? 0 : tr ? -0.08 : 0.12 + tk * 0.3 + (tb ? 0.14 : 0), mood: fly > 0 ? 'scared' : o.fall > 0 ? 'scared' : e ? 'happy' : tr ? 'wow' : tb ? 'fierce' : o.rail > 0.3 ? 'sad' : null, stun: o.crash > 0.4 && fly <= 0, hands: fly > 0 ? [[-15, -28], [15, -30]] : e ? [[-14, -31 + Math.sin(t * 9 + id) * 3], [14, -31 - Math.sin(t * 9 + id) * 3]] : tr ? (id ? [[-15, -29], [15, -31]] : [[-14, -30], [28, -10]]) : [[25, -8], [29, -10]] }); ctx.restore(); }
      else this.put('rider', sx + 1, -51 + Math.sin(cr * 2 + id), 132, 100, 58, 80, [i], { rot: o.boost > 0 ? 0.2 : 0.05, k: 2 });
      if (!us || !(fly > 4)) leg(sx, bb, 0, cl(id), false);
    }
    if (us) for (let j = 0; j < Math.min(3, st.hens); j++) this.put('hen', -66 + j * 4, -46 - j * 19 - (Math.sin(t * 9 + j) > 0.6 ? 3 : 0), 70, 70, 34, 62, [0], { s: 0.72 }); // (hens that came along for the ride)
    ctx.restore(); if (us) { Lumen.lamp(x + 20, y - z - 40, 170, '#ffe6c8', 0.3); const k = tdmPart(x); if (k === 3 || k === 4) GAMES.beam(x + 72, y - z - 56, 1.66 + (o.a || 0), 190, 80, '#ffeec0', 0.2); }
  },
  // under the bike: the beat (Bo) and the three bottles; round the pedals: the ring that closes on the beat
  dials(st) {
    const b = st.b, q = st.p, c = Quill.raw(ctx); if (st.end || b.fall > 0 || G.mode !== 'play') return; const y = b.y + 28, x = b.x - 4; this.dial(x, y);
    const u = q.ph - Math.floor(q.ph), next = q.foot === 1 ? 0 : 1, bx = x - 55; for (const s of [0, 1]) { const X = bx + (s ? 14 : -14), on = s === next || q.foot < 0, k = on ? 1.05 + (q.pop || 0) * 0.15 + (u < 0.2 ? 0.2 : 0) : 0.85, f = s ? 1 : -1; c.beginPath(); c.moveTo(X + 8 * k * f, y); c.lineTo(X - 5 * k * f, y - 8 * k); c.quadraticCurveTo(X - 3 * k * f, y, X - 5 * k * f, y + 8 * k); c.closePath(); c.fillStyle = on ? (u > 0.72 || u < 0.28 ? '#fff2d0' : '#7fa3c4') : 'rgba(240,226,190,0.24)'; c.fill(); if (on) { c.strokeStyle = '#1e1614'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); } }
    for (let i = 0; i < 3; i++) { const X = x + 2 + i * 30, f = clamp(b.fuel * 3 - i, 0, 1), full = f >= 1; if (f > 0) { c.fillStyle = full ? '#e0b44e' : '#8a6c3c'; c.beginPath(); c.roundRect(X - 10, y + 10 - 20 * f, 20, 20 * f, 4); c.fill(); } if (full) this.put('bottle', X, y + 11 - Math.max(0, Math.sin((b.pop || 0) * 3.14)) * 6, 40, 66, 20, 60, [], { s: 0.62, rot: 0.1 }); }
    const s = 1.24, cx = b.x - 20 * s, cy = b.y - b.z - 20 * s, e = 1 - u; if (b.crash <= 0 && b.z < 30 && !(b.tuck > 0.5)) { const ring = (r, w, col) => { c.strokeStyle = 'rgba(30,20,18,0.5)'; c.lineWidth = w + 1.8; c.beginPath(); c.arc(cx, cy, r, 0, 6.3); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }; c.globalAlpha = 0.25 + 0.7 * u; ring(13 + e * 30, 1.8 + u * 1.6, '#f6e8c4'); c.globalAlpha = 1; if (u < 0.16) ring(13 + u * 40, 3, '#e8b448'); }
  },
  drawTop() { // what stands right in front of the camera
    GAMES.front(); const st = G.mst, t = reduceMotion ? 0 : G.clock, P = 1500, b = st.b, draw = (k, u) => { if (u <= 0) return; const cv = GAMES.pic('tm_near' + (k === 5 ? 0 : k), P, 170, 1, (c, w) => TMpen.near(Quill.raw(c), w, k)); if (cv.wait) return; const y = H - 136 + (st.end ? 70 : 0) + (1 - u * u * (3 - 2 * u)) * 150, o = ((-(Cam.cx + (st.yaw || 0)) * 1.5) % P + P) % P; for (let x = o - P; x < W; x += P) if (x + P > 0) ctx.drawImage(cv, x, y, P + 1, 170); };
    const x = Cam.cx + 60, k = tdmPart(x), n = TDM.parts[k + 1], f = n ? clamp((n.x - x - 520) / 300, 0, 1) : 1, g = clamp((x - TDM.parts[k].x - 200) / 300, 0, 1), br = clamp(Math.max(TDM.gap[0] - 800 - x, x - TDM.gap[1] - 600) / 300, 0, 1); if (!(b.fall > 0)) draw(k, Math.min(f, k ? g : 1, br)); // (it sinks out of the picture before a gate and before the bridge)
    if (b && b.v > 520) { const a = clamp((b.v - 520) / 200, 0, 1), L = []; for (let i = 0; i < 16; i++) { const h = hash(i, 3), u = (t * (2 + h % 5 * 0.4) + h % 97 / 97) % 1, y = (h >>> 6) % H, X = W + 100 - u * (W + 300); L.push([X, y, X + 60, y - 1, X + 140, y]); } Quill.lines(Quill.raw(ctx), L, 1.6, `rgba(255,248,226,${0.34 * a})`, { a: 0.5, b: 0.5, wob: 0 }); }
    if (k === 4 && !reduceMotion) { for (let i = 0; i < 16; i++) { const h = hash(i, 15), X = (((h % 1000) * 1.1 - Cam.cx * 0.5 + Math.sin(t * 0.7 + i) * 40) % 1000 + 1000) % 1000 - 20, y = 130 + (h >>> 9) % 300 + Math.sin(t + i * 2) * 20; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.3); ctx.drawImage(softPuff('#dce098'), X - 8, y - 8, 16, 16); ctx.fillStyle = '#f6f4cc'; circle(X, y, 1.4); ctx.fill(); } ctx.globalAlpha = 1; }
  },
  hud() {
    const st = G.mst, b = st.b, q = st.p, c = Quill.raw(ctx); if (G.mode !== 'play') return; const n = st.end ? st.place : st.pos || 6; HUD.count(0, (g, x, y) => { g.fillStyle = n === 1 ? '#dcae48' : n < 4 ? '#cfc6b4' : '#a08468'; g.strokeStyle = '#1e1614'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 8, y - 9); g.lineTo(x + 8, y - 9); g.quadraticCurveTo(x + 8, y + 3, x + 2, y + 4); g.lineTo(x + 2, y + 7); g.lineTo(x + 6, y + 10); g.lineTo(x - 6, y + 10); g.lineTo(x - 2, y + 7); g.lineTo(x - 2, y + 4); g.quadraticCurveTo(x - 8, y + 3, x - 8, y - 9); g.closePath(); g.fill(); g.stroke(); }, tdmOrd(n) + ' of 6');
    // the whole race on one line
    const lx = W / 2 - 150, L = 300, at = x => lx + clamp(x / TDM.fin, 0, 1) * L, dot = (x, r, col) => { c.fillStyle = col; c.strokeStyle = '#1e1614'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, 21, r, 0, 6.3); c.fill(); c.stroke(); }; Quill.tag(lx - 14, 10, L + 28, 22); c.fillStyle = 'rgba(240,226,190,0.4)'; c.fillRect(lx, 20, L, 2); for (const p of TDM.parts) if (p.x) { c.fillStyle = 'rgba(240,226,190,0.7)'; c.fillRect(at(p.x) - 1, 16, 2, 10); } for (const r of st.riv) dot(at(r.x), 4, TM_TEAM[r.i][0]); dot(at(b.x), 6.6, '#f4e8cc'); for (const [i, a] of [[0, -1.57], [1, 1.57]]) { c.fillStyle = hexOf(PCOL[i]); c.beginPath(); c.arc(at(b.x), 21, 4.8, a, a + 3.14); c.fill(); }
    if (st.end || b.fall > 0) return; const sl = tdmSlope(b.x), next = q.foot === 1 ? 0 : 1;
    const bt = { at: [b.x - 46, b.y - b.z - 116] }, pt = { at: [b.x + 46, b.y - b.z - 116] }, gap = TDM.gap[0] - b.x;
    if (gap > 0 && gap < 1300 && b.turbo <= 0 && b.fuel > 0.33) HUD.prompt(1, 'act', gap < 480 ? 'Now!' : 'Fizz at the edge', bt); else if ((st.T < 14 || q.pw < 0.16) && b.crash <= 0 && !(sl > 0.1)) HUD.prompt(1, next ? 'right' : 'left', st.T < 5 ? 'On the beat!' : 'Pedal!', bt); else if (sl > 0.12 && b.tuck < 0.3 && b.z < 4) HUD.prompt(1, 'down', 'Tuck!', bt); else if (b.fuel > 0.99 && b.turbo <= 0 && b.x < 47000) HUD.prompt(1, 'act', 'Open a bottle!', bt);
    if (b.rail > 0.25) HUD.prompt(0, b.d < 0.5 ? 'down' : 'jump', 'Steer!', pt); else if (st.T < 7 && b.v > 120 && st.T > 2.5) HUD.prompt(0, 'jump', 'Steer!', pt); else { const o = st.hopHint > 5 ? null : st.items.find(q2 => q2.x > b.x + 90 && q2.x < b.x + 280 && q2.h < 32 && !q2.soft && !q2.slip && !q2.ramp && !q2.got && q2.w && Math.abs(q2.d - b.d) < 0.12); if (o) { HUD.prompt(0, 'act', 'Hop!', pt); if (!o.hint) { o.hint = 1; st.hopHint = (st.hopHint || 0) + 1; } } }
  },
});
