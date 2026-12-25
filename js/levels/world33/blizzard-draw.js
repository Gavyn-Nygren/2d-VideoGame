/* Pip & Bo - 33-3 Blizzard Whiteout: how it is drawn (Dec 2026). The rules are in blizzard-whiteout.js. The pictures it puts
   together: snow-land.js (rock, ice, slope, water), snow-things.js and snow-places.js (what stands there), snow-beasts.js (the
   yeti, the narwhal, the avalanche), blizzard-art.js (skies, fog, snow, wind). */
'use strict';

Object.assign(MODES.whiteout, {
  // where everything stands
  dress(st, S, G0) {
    BLIZ.run(st); const P = (l, key, x, y, o) => { const q = BLIZ.P[key]; Props.add(l, x * T, y * T, q.box, 'bz' + key, FLOOD.bare(q.paint), o); }, back = L => L.forEach(q => P('back', ...q)), mid = L => L.forEach(q => P('mid', ...q)), front = L => L.forEach(q => P('front', ...q));
    // 1 base camp: a tent with its string of lights, the snow cat, another tent behind the wall of ice, the gate of the trail
    back([['pine2303', 1.2, 52.1], ['pine2604', 9.4, 60.1], ['pine1906', 20.4, 60.1], ['pine2407', 24, 60.1], ['pine1709', 35.2, 60.1], ['tentred', 5.9, 60], ['cat', 16.7, 60], ['tentgreen', 26.4, 60], ['gate', 31, 60], ['bush36', 34.4, 60]]);
    back([['pole', 10.5, 60], ['bulbs', 6.2, 55.8], ['skis', 10.1, 60], ['meter', 28.9, 60]]); mid([['crate', 10.9, 60], ['barrel', 13.9, 60], ['flag', 20.2, 60], ['snowman', 34.8, 60], ['flag', 36, 60]]);
    front([['drift90', 3, 60], ['drift150', 18, 60], ['drift70', 24.6, 60], ['drift60', 33.2, 60]]);
    // 2 the cliff: its icefalls, firs on the ledges, one that has come down across the third step
    BZ.faces.forEach(([x, foot], i) => P('mid', 'icefall' + i, x, foot)); back([['pine17011', 42.6, 54.1], ['bush44', 44.2, 54], ['pine21012', 51.6, 48.1], ['pine23015', 61.5, 42.1], ['rock308', 38.8, 54.1], ['rock405', 48.4, 48.1], ['fallen', 55, 42]]); mid([['flag', 57.2, 42]]); front([['drift60', 44.6, 54], ['drift70', 49.6, 48], ['drift90', 60.6, 42]]);
    // 3 the lake: a landing stage, a steamer that the ice has caught, flags along the way over
    back([['jetty', 65.8, 42], ['steamer', 87.6, 42], ['flag', 73.4, 42], ['flag', 103.4, 42], ['rock604', 113.8, 42.1], ['pine22016', 115.8, 42.1], ['pine17042', 120.6, 41.1], ['rock444', 118.6, 41.1]].map(q => (BLIZ.P[q[0]] ? q : ['rock603', q[1], q[2]]))); front([['drift120', 114.4, 42], ['drift70', 119.8, 41]]);
    // 4 the cave: what the yeti has carried home, a wall of its soot drawings, crystals, ice that hangs from the roof
    back([['soot', 130.2, 40.6], ['crystal62', 126.2, 42.1], ['crystal84', 138.2, 42.1], ['crystal54', 147.4, 42.1], ['hoard', 153.8, 42], ['hang120', 128.6, 28], ['hang150', 138.6, 28], ['hang110', 148.8, 28], ['hang70', 154.6, 28], ['hang48', 123, 35], ['jambL', 122, 42], ['jambR', 160, 42]]); mid([['bones3', 136.2, 42], ['bones4', 145.4, 42]]);
    back([['pine20021', 161.6, 42.1], ['sledsign', 163.2, 42], ['pine15044', 167.6, 42.1]]); front([['drift120', 160.6, 42], ['drift60', 167.4, 42]]);
    // 6 the station
    back([['pine22031', S - 1.8, G0 + 0.1], ['rock547', S + 5.2, G0 + 0.1], ['pine17033', S + 6.8, G0 + 0.1], ['rock6409', S + 17, G0 + 0.1], ['rock649', S + 17, G0 + 0.1], ['pine24035', S + 25.4, G0 + 0.1], ['mast', S + 39.4, G0 - 12]].filter(q => BLIZ.P[q[0]])); mid([['hutA', S + 28, G0], ['hutB', S + 28, G0], ['crate', S + 41.8, G0 - 12], ['vent', S + 36.6, G0 - 12], ['meter', S + 58.6, G0 - 12], ['flag', S + 3, G0], ['flag', S + 23.6, G0]]);
    front([['drift150', S + 3, G0], ['drift60', S + 15.5, G0], ['drift90', S + 24.6, G0], ['drift70', S + 50.6, G0 - 12]]);
    // and all along the sled's way: firs, stones, the flags of its stops, signs before every hole
    const L = st.way = [], X0 = BZ.x0, free = (d, m = 46) => d > 60 && d < BZ.len - 130 && !BZ.gaps.some(g => d > g[0] - m && d < g[1] + m) && !(d > BZ.tunnel[0] - 230 && d < BZ.tunnel[1] + 260) && !(d > BZ.pond[0] - 60 && d < BZ.pond[1] + 60) && !(d > 16640 && d < 17900) && !BZ.curts.some(x => Math.abs(d - x) < 110) && !BZ.stops.some(x => Math.abs(d - x) < 50);
    for (let k = 0; k * 112 < BZ.len; k++) { const h = hash(k, 11), d = k * 112 + h % 80, v = (h >>> 9) % 10; if (!free(d)) continue; L.push([d, v < 7 ? ['pine11041', 'pine17042', 'pine23043', 'pine15044', 'pine20045', 'pine12046', 'pine17042'][v] : v < 9 ? ['rock405', 'rock547'][v & 1] : 'bush44', 4]); if (v < 4 && free(d + 46)) L.push([d + 38 + h % 20, ['pine12046', 'pine15044', 'bush36', 'pine11041'][v], 5]); }
    for (const g of BZ.gaps) { if (g[2] !== 2) L.push([g[0] - 300, 'hop' + (g[2] || 0), 3]); } L.push([16520, 'hop1', 3], [16760, 'hop1', 3]); for (const d of BZ.stops) if (d) L.push([d, 'flag', 2]); L.sort((a, b) => a[0] - b[0]);
  },

  // ---------- behind them
  backdrop() {
    const st = G.mst, V = Cam.view(), y = V.y + V.h * 0.7, up = V.x < BZ.x0 - 200 ? 200 + clamp((60 * T - y) / (18 * T), -0.3, 1.6) * 460 : 660 * (1 - clamp((y - 42 * T) / (BZ.drop * T), 0, 1)), was = Cam.y;
    Cam.y = Cam.mapH() - H / Cam.z - up; Backdrop.draw('w33peaks'); if (st.clear > 0) { ctx.globalAlpha = st.clear; Backdrop.draw('w33night'); ctx.globalAlpha = 1; } Cam.y = was;
    const k = 1 - st.clear; BLIZ.flakes(0, k, st.sled.on ? 1.6 : 1, st.sled.on ? st.sled.v : 0);
    // the storm hangs between the mountains and the trail
    if (k > 0 && !(st.sled.on && st.sled.d > BZ.tunnel[0] && st.sled.d < BZ.tunnel[1])) { ctx.fillStyle = `rgba(148,164,178,${(0.03 + st.fog * 0.26) * k})`; ctx.fillRect(0, 0, W, H); }
    return true;
  },
  back() {
    const st = G.mst, V = Cam.view(), t = reduceMotion ? 0 : G.clock; if (V.x + V.w > BZ.x0 + BZ.tunnel[0] - 300 && V.x < BZ.x0 + BZ.tunnel[1] + 300) st.run.back.draw();
    // somebody big watches from the top of the cave while they cross the lake
    if (st.part === 3 && Cam.see(127 * T, 16 * T, 260)) { const k = clamp((104 * T - G.players[1].x) / 200, 0, 1); if (k > 0) BLIZ.yeti(126.2 * T, 18 * T + 6 + (1 - k) * 230, { s: 0.62, arm: [0.3, -0.3], look: -1 }); }
    Props.draw('back');
    if (st.lit > 1.4) { const u = clamp((st.lit - 1.4) / 1.1, 0, 1), e = 1 - (1 - u) ** 3; BLIZ.yeti((BZ.gx + 57.2) * T, (BZ.gy - 12) * T + 330 - e * 190, { hand: Object.assign([[-104, -168 + Math.sin(t * 3) * 5], [-40, -160 + Math.cos(t * 3) * 5]], { over: true }), look: -1, eyes: 'happy', hat: true, head: Math.sin(t * 1.8) * 4 }); }
    // lamps in tents and windows count as light
    for (const [x, y, r] of [[6.2, 59, 120], [26.6, 59, 110], [17.6, 55.4, 80]]) if (!st.sled.on) Lumen.lamp(x * T, y * T, r, '#ffbf6a', 0.55);
    if (st.part === 6) for (const x of [32.5, 38.5, 42.5, 48, 51.5, 56.2, 60.2]) Lumen.lamp((BZ.gx + x) * T, (BZ.gy - 7) * T, x < 34 ? 110 : 84, '#ffbf6a', 0.5);
  },

  // ---------- the place itself
  draw() {
    const st = G.mst, L = G.level, S = BZ.gx, G0 = BZ.gy, t = reduceMotion ? 0 : G.clock, see = (x, y, m) => Cam.see(x, y, m), put = BLIZ.put;
    if (see(88 * T, 44 * T, 900)) this.drawLake(st, L, t);
    this.drawSlope(st, t);
    // the lift's ropes go up in its shaft, behind the car
    Props.draw('mid');
    // ice in the way
    for (const q of st.ice) {
      if (q.hp <= 0 || !see((q.x + 1) * T, (q.y + 2) * T, 260)) continue; const w = q.w * T, h = q.h * T, x = (q.x + q.w / 2) * T + (q.hit > 0 ? Math.sin(q.hit * 90) * 3 : 0);
      if (q.kind === 'melt') { put(`cur${w}x${h + 6}`, x, q.y * T); if (!Quill.scouting && Math.random() < 0.02) FX.glint(x + (Math.random() - 0.5) * w, (q.y + Math.random() * q.h) * T, '#ffffff', 7); }
      else put(BLIZ.serac(w, h, 3 + q.x % 5, q.kind === 'pick' ? Math.min(3, Math.round((1 - q.hp / q.max) * 4)) : 0), x, (q.y + q.h) * T);
    }
    this.drawCave(st, see, t); if (st.part === 6 || see((S + 30) * T, G0 * T, 500)) this.drawStation(st, S, G0, t);
    // lamps and fires
    for (const l of st.lamps) {
      if (!see(l.x, l.foot - 40, 180)) continue; const pole = l.kind === 'pole', X = l.x + (pole ? 23 : 0), k = Math.min(1, l.t * 4); put(pole ? 'lamp' + (l.on ? 1 : 0) : 'fire', l.x, l.foot + 1);
      if (l.on) { BLIZ.flame(X, l.y + (pole ? 6 : 4), (pole ? 0.5 : 1.5) * k, t); Lumen.lamp(X, l.y - 4, pole ? 230 : 250, '#ffb057', (0.85 + Math.sin(t * 13 + X) * 0.06) * k); if (!pole && !Quill.scouting && Math.random() < 0.12) FX.sparks(X, l.y - 16, 1, '#ffb057', -1.57, 0.4, 90); }
    }
    for (const b of st.lumps) put('lump', b.x, b.y, { rot: b.a });
    Pickups.draw(); this.drawSled(st, t); this.drawRope(st);
    if (st.sled.on || see(BZ.x0 + BZ.tunnel[0], BZ.at(BZ.tunnel[0]), 900)) { const V = Cam.view(); if (V.x + V.w > BZ.x0 + BZ.tunnel[0] - 300 && V.x < BZ.x0 + BZ.tunnel[1] + 300) st.run.roof.draw(); }
    // flares
    for (const f of st.flares) { const low = f.stuck && f.t < 1.4 ? 0.55 + 0.45 * Math.sin(f.t * 26) : 1, a = f.stuck ? 0.9 : f.a, x = f.x + Math.sin(a) * 11, y = f.y - Math.cos(a) * 11; put('flare', f.x, f.y, { rot: a }); BLIZ.flame(f.stuck ? x : f.x, f.stuck ? y + 3 : f.y, f.stuck ? 0.8 * low : 0.6, t); Lumen.lamp(f.x, f.y - 6, f.stuck ? 260 : 190, '#ff9a4a', 0.95 * low); }
  },

  // the beacon's beam, to the right from the lamp: brightest along the middle, nothing at its edges and its far end
  beam() {
    return artSprite('bzbeam', 860, 300, 4, 150, c0 => {
      const c = Quill.raw(c0), w = 0.17, g = c.createConicGradient(-w, 0, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12 * w / 3.1416, `rgba(255,226,160,${(0.6 * Math.sin(i / 12 * 3.1416) ** 2).toFixed(3)})`); g.addColorStop(w / 3.1416 + 0.001, 'rgba(255,226,160,0)');
      c.fillStyle = g; c.fillRect(0, -150, 856, 300); const f = c.createRadialGradient(0, 0, 0, 0, 0, 850); [[0, 1], [0.12, 0.9], [0.4, 0.48], [0.7, 0.16], [1, 0]].forEach(([q, v]) => f.addColorStop(q, `rgba(0,0,0,${v})`)); c.globalCompositeOperation = 'destination-in'; c.fillStyle = f; c.fillRect(-4, -150, 860, 300);
    });
  },

  drawStation(st, S, G0, t) {
    const put = BLIZ.put, m = st.plat, mx = m.x + m.w / 2, wy = (G0 - 13.6) * T, gx = (S + 32.5) * T, gy = (G0 - 5) * T;
    // a frame over the shaft with a wheel; the car hangs on two ropes from it
    FLOOD.lines([[mx - 60, m.y + 3, mx - 7, wy + 6], [mx + 60, m.y + 3, mx + 7, wy + 6], [gx, gy, mx, wy]], 3.6, '#2a1f1a'); FLOOD.lines([[mx - 60, m.y + 3, mx - 7, wy + 6], [mx + 60, m.y + 3, mx + 7, wy + 6], [gx, gy, mx, wy]], 1.8, '#c9b48c');
    put('hoist', mx, (G0 - 12) * T); put('gear', mx, wy, { rot: st.gear ? m.y / 14 : 0.3, s: 0.52 }); put('plat', mx, m.y); put('gearbox', gx + 4, gy + 4); put('gear', gx, gy, { rot: st.gear ? m.y / 20 : 0.3 }); if (!st.gear) put('gearice', gx, gy);
    // the beacon in its lamp house, the ice round it, and its beam
    const bx = (S + 46) * T, by = (G0 - 12) * T; put('beacon' + (st.lit ? 1 : 0), bx, by); if (st.bIce > 0) put('bice' + st.bIce, bx, by); put('cups', (S + 58.6) * T, by - 88, { sx: st.gust > 0.1 || !st.lit ? Math.cos(t * (5 + st.gust * 9)) : Math.cos(t) });
    if (st.lit) {
      const k = clamp(st.lit * 2, 0, 1), y = by - 76, a = Math.sin(t * 0.55) * 0.5;
      const B = this.beam(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; for (const s of [0, Math.PI]) GALE.put(B, bx, y, 1, a + s); ctx.restore(); Lumen.lamp(bx, y, 330, '#ffd08a', 0.62);
      // the crew comes out on the roof
      if (st.lit > 1.1) [[S + 36.4, 0], [S + 38.2, 1], [S + 54.4, 0]].forEach(([x, i], n) => { const v = clamp((st.lit - 1.1 - n * 0.25) * 2.4, 0, 1), j = Math.max(0, Math.sin(t * 6 + n * 2)) * 9; if (v > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x * T - 40, by - 120, 80, 121); ctx.clip(); put('crew' + i + (Math.sin(t * 3 + n * 2) > -0.3 ? 1 : 0), x * T, by + (1 - v) * 80 - j * v); ctx.restore(); } });
    }
  },

  drawLake(st, L, t) {
    const y = 42 * T, w = st.whale, x0 = BZ.lake[0] * T, x1 = (BZ.lake[1] + 1) * T; BLIZ.deep(x0, x1, y + 4, 50 * T + 6, t); BLIZ.put('shoreL', x0, y + 3); BLIZ.put('shoreR', x1, y + 3);
    // the narwhal: swimming, turning upright, or bursting through
    const up = w.mode === 'tell' ? clamp(w.t / 0.7, 0, 1) : w.mode === 'strike' ? 1 : clamp(1 - (w.t + 0.5) * 2, 0, 1) * (w.t < 0 ? 1 : 0), e = up * up * (3 - 2 * up), dep = 84 + Math.sin(t * 1.3) * 8 + (w.mode === 'strike' ? 156 - Math.sin(clamp(w.t / 0.78, 0, 1) * Math.PI) * 176 : e * 156);
    BLIZ.whale(w.x, y + dep, { dir: w.dir, rot: w.dir * (-1.571 * e + Math.sin(t * 2.4) * 0.04 * (1 - e)) || 0.0001, t });
    for (let i = 0; i < 5; i++) { const h = hash(i, 91), u = (h % 997 / 997 + t * (0.012 + i * 0.003)) % 1, x = x0 + 60 + u * (x1 - x0 - 120); if (Cam.see(x, y + 100, 60)) BLIZ.put('trout', x, y + 70 + (h >>> 7) % 90 + Math.sin(t * 1.4 + i) * 5, { sx: 1, s: 0.8 + i % 3 * 0.12 }); }
    // the sheet of ice, broken where it has come up
    const V = Cam.view(), runs = []; let run = null; for (let c = BZ.lake[0]; c <= BZ.lake[1] + 1; c++) { const on = c <= BZ.lake[1] && L.grid[42][c] === '%'; if (on && run === null) run = c; else if (!on && run !== null) { runs.push([run, c]); run = null; } }
    for (const [a, b] of runs) { this.iceSheet(a * T, b * T, () => y, V); if (a > BZ.lake[0]) GALE.put(BLIZ.lip(-1, a), a * T, y); if (b <= BZ.lake[1]) GALE.put(BLIZ.lip(1, b), b * T, y); }
    // the warning: cracks that shoot out from where it will come up
    if (w.mode === 'tell') { const k = clamp(w.t / 1.05, 0, 1), R = Brush.rng(Math.round(w.hx)), A = []; for (let i = 0; i < 11; i++) { let X = w.hx + R(-5, 5), Y = y + 2, a = R(0, 3.14); const q = [X, Y]; for (let j = 0; j < 4; j++) { a += R(-0.5, 0.5); X += Math.cos(a) * 26 * k; Y = clamp(Y + Math.sin(a) * 9 * k, y + 1, y + 26); q.push(X, Y); } A.push(q); } FLOOD.lines(A.map(q => q.map((v, i) => v + (i & 1 ? 1 : 1.6))), 3, 'rgba(250,254,252,0.95)'); FLOOD.lines(A, 1.7, k > 0.6 && Math.sin(w.t * 40) > 0 ? '#ffffff' : '#17364e'); BLIZ.put('drift90', w.hx, y + 1, { sy: 0.4 + k * 0.9 }); }
    for (const h of st.holes) for (let i = 0; i < 2; i++) { const q = hash(h.c, i + 3); GALE.put(BLIZ.floe(q & 3), h.c * T + 6 + q % 18, y + 15 + Math.sin(t * 2 + q) * 2, 0.7, Math.sin(t + q) * 0.24); }
  },
  // ice between two places along f(x): kept pieces, 240 px each
  iceSheet(a, b, f, V) {
    const p = Math.max(a, V.x - 20), q = Math.min(b, V.x + V.w + 20); if (q <= p) return; ctx.save(); ctx.beginPath(); ctx.rect(p === a ? a - 1 : p, f(a) - 60, q - p + (q === b ? 2 : 1), 240); ctx.clip(); for (let k = Math.floor(p / 240); k * 240 < q; k++) { const x = k * 240, y0 = f(x), y1 = f(x + 240); ctx.save(); ctx.transform(1, (y1 - y0) / 240, 0, 1, x, y0); blitSprite(BLIZ.sheet(k), 0, 0); ctx.restore(); } ctx.restore();
  },

  drawCave(st, see, t) {
    const gy = 42 * T, y = st.yeti, put = BLIZ.put; if (!see(141 * T, 36 * T, 900)) return;
    st.pill.forEach(q => { const x = q.x + (q.hit > 0 ? Math.sin(q.hit * 90) * 4 : 0); if (q.hp > 0) { put(`pillar${q.i}n${Math.min(3, 5 - q.hp)}`, x, gy); Lumen.lamp(q.x + 10, gy - 160, 130, '#9fd4e4', 0.3); } else { put('stump' + q.i, q.x, gy); put('stub' + q.i, q.x, 28 * T - 2); } });
    if (y.mode !== 'gone') {
      const jit = Math.sin(t * 34) * 3, cover = y.mode === 'dazzle' ? Object.assign([[-48 + jit, -250], [18 - jit, -252]], { over: true }) : null, sw = y.swat > 0 ? [[-72 - Math.sin(y.swat / 0.5 * Math.PI) * 130, -110 - Math.sin(y.swat / 0.5 * 1.57) * 60], null] : null, sh = y.mode === 'shield' ? Object.assign([[-92, -262], [120, -60]], { over: true }) : null;
      if (y.buried) { const u = clamp((y.t - 1.5) / 0.25, 0, 1); ctx.save(); ctx.beginPath(); ctx.rect(y.x - 300, gy - 420, 600, 421); ctx.clip(); BLIZ.yeti(y.x, gy + 80 * u, { arm: [2.9, -2.9], jaw: y.woke ? 1 : 0.2, look: -1, eyes: y.woke ? 'open' : 'shut' }); ctx.restore(); }
      else BLIZ.yeti(y.x, gy, { arm: y.arm, hand: cover || sw || sh, look: y.look, head: y.head, jaw: y.jaw, lift: y.lift, eyes: y.mode === 'sleep' || y.mode === 'dazzle' ? 'shut' : 'open' });
      if (y.mode === 'sleep') for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); text('Z', y.x - 70 - u * 40, gy - 290 - u * 60, 14 + u * 14, '#e8f1f2', 'center'); ctx.globalAlpha = 1; }
      if (y.mode === 'throw' && y.t > 0.3 && !y.shot) { const a = y.arm[0], k = clamp((y.t - 0.3) * 4, 0.01, 1); put('ball', y.x - 72 - Math.sin(a) * 158, gy - 190 + Math.cos(a) * 158, { s: k }); }
      if (y.mode !== 'sleep' && !y.buried) Lumen.lamp(y.x - 60, gy - 240, 200, '#d6e6ea', 0.3);
    }
    if (y.buried) put('heap', y.x, gy);
    for (const b of y.balls) put('ball', b.x, b.y, { rot: b.a }); for (const s of y.ices) { GALE.foot(ctx, s.x, gy - 1, 16 + Math.sin(t * 14) * 2, 0.34); put('dagger', s.x + (s.t < 0.75 ? Math.sin(s.t * 60) * 2 : 0), s.y); }
  },

  // ---------- the sled run
  drawSlope(st, t) {
    const V = Cam.view(), X0 = BZ.x0, a = V.x - X0, b = a + V.w, put = BLIZ.put; if (b < -40 || a > BZ.len + 40 || V.y + V.h < BZ.y0 - 60) return; const big = BZ.gaps.find(g => g[2] === 2), at = d => BZ.at(d), seeD = (d, m) => d > a - m && d < b + m;
    // the great cleft: the foot-bridge that is no more
    if (seeD((big[0] + big[1]) / 2, 700)) { put('cliffL', X0 + big[0], at(big[0])); put('cliffR', X0 + big[1], at(big[1])); put('bridgeL', X0 + big[0], at(big[0])); put('bridgeR', X0 + big[1], at(big[1])); }
    for (const [d, key, dy] of st.way) if (seeD(d, 130)) put(key, X0 + d, at(d) + dy);
    st.run.land.draw(); st.run.far.draw();
    if (b > BZ.pond[0] && a < BZ.pond[1]) this.drawPond(st, t, V, a, b);
    for (const w of st.pod || []) if (w.t >= 0 && w.t < 1.35) { const u = w.t / 1.35; BLIZ.whale(X0 + w.d - 90 + 280 * u, at(w.d) + 60 - Math.sin(u * Math.PI) * 300, { rot: Math.cos(u * Math.PI) * -0.95, s: 0.9, t: t * 2 }); }
    // what is in the way
    for (const d of BZ.bars) if (st.broke[d] === undefined && seeD(d, 120)) put('bar', X0 + d, at(d) + 4, { rot: Math.atan((at(d + 20) - at(d - 20)) / 40) * 0.7 }); for (const d of BZ.curts) if (seeD(d, 120)) { put('arch', X0 + d, at(d) + 4); if (!st.broke[d]) put('cur78x172', X0 + d, at(d) - 172); }
  },
  // the lower lake: open water between sheets of ice
  drawPond(st, t, V, a, b) {
    const X0 = BZ.x0, [p, q] = BZ.pond, at = BZ.at, bed = d => 12 + 168 * Math.pow(Math.sin(clamp((d - p) / (q - p), 0.0005, 0.9995) * Math.PI), 0.42) + Quill.n1(5, d * 0.02) * 8, m = Math.max(a - 10, p), n = Math.min(b + 10, q), c = Quill.raw(ctx), y0 = Math.min(at(p), at(q)) - 2; if (n <= m) return;
    c.save(); c.beginPath(); for (let d = m; d < n; d += 10) c.lineTo(X0 + d, at(d) + 5); c.lineTo(X0 + n, at(n) + 5); for (let d = n; d > m; d -= 10) c.lineTo(X0 + d, at(d) + bed(d)); c.lineTo(X0 + m, at(m) + bed(m)); c.closePath(); c.clip(); BLIZ.deep(X0 + p, X0 + q, y0, at(q) + 210, t);
    for (let i = 0; i < 9; i++) { const d = p + 90 + i * 128 + Math.sin(t * 0.7 + i * 2) * 40; if (d > m && d < n) BLIZ.put('trout', X0 + d, at(d) + 60 + (i * 37) % 60, { sx: Math.cos(t * 0.7 + i * 2) > 0 ? 1 : -1, s: 0.9 }); } c.restore();
    { const L = []; for (let d = Math.floor(m / 10) * 10; d <= n + 10; d += 10) { const D = clamp(d, p, q); L.push(X0 + D, at(D) + bed(D)); } FLOOD.lines([L], 2, 'rgba(18,32,48,0.85)', { smooth: true }); }
    const cut = BZ.gaps.filter(g => g[0] > p && g[1] < q); let f0 = p; for (const g of [...cut, [q, q]]) { this.iceSheet(X0 + f0, X0 + g[0], x => at(x - X0), V); f0 = g[1]; } for (const g of cut) { GALE.put(BLIZ.lip(1, 2), X0 + g[0], at(g[0])); GALE.put(BLIZ.lip(-1, 3), X0 + g[1], at(g[1])); for (let i = 0; i < 3; i++) GALE.put(BLIZ.floe(i), X0 + g[0] + 26 + i * 28, at(g[0]) + 13 + Math.sin(t * 2 + i) * 2, 0.8, Math.sin(t + i) * 0.2); }
  },
  drawSled(st, t) {
    const q = st.sled, X0 = BZ.x0; if (q.done && !Cam.see(X0 + q.d, q.y, 300)) return; if (!q.on && !q.done && !Cam.see(BZ.sledX, BZ.y0, 300)) return;
    const x = q.on || q.done ? X0 + q.d : BZ.sledX, y = q.on || q.done ? q.y : BZ.y0, a = (q.on ? q.a : q.done ? 0.1 : 0) + (q.spin > 0 ? Math.sin(q.spin * 30) * 0.16 : 0); BLIZ.put('sled', x, y + 1, { rot: a || 0.0001, sx: 1 + (q.sq || 0) * 0.05, sy: 1 - (q.sq || 0) * 0.16 });
    const lx = x + 62 * Math.cos(a) + 42 * Math.sin(a), ly = y + 62 * Math.sin(a) - 42 * Math.cos(a) + 12 + Math.sin(t * 9); BLIZ.put('sledlamp', lx, ly, { rot: a * 0.4 + Math.sin(t * 5) * 0.08 || 0.0001 }); Lumen.lamp(lx, ly + 2, 220, '#ffc070', 0.8);
  },
  // the rope between them
  drawRope(st) {
    const [a, b] = G.players; if (!a.alive || !b.alive || st.sled.on) return; const ax = a.x + a.w / 2, ay = a.y + a.h * 0.72, bx = b.x + b.w / 2, by = b.y + b.h * 0.72, d = Math.hypot(ax - bx, ay - by), climb = st.up[0] === 'rope' || st.up[1] === 'rope', sag = climb ? 0 : clamp((330 - d) * 0.32, 4, 34), foot = Math.max(a.y + a.h, b.y + b.h) - 1;
    const my = Math.min(foot + 3, (ay + by) / 2 + sag), mx = (ax + bx) / 2, q = [], tw = []; for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u; q.push(v * v * ax + 2 * u * v * mx + u * u * bx, v * v * ay + 2 * u * v * my + u * u * by); } for (let i = 1; i < d / 6; i++) { const u = i / (d / 6), v = 1 - u, x = v * v * ax + 2 * u * v * mx + u * u * bx, y = v * v * ay + 2 * u * v * my + u * u * by; tw.push([x - 1.3, y - 1.4, x + 1.3, y + 1.4]); }
    FLOOD.lines([q], 4.4, '#3a2a20'); FLOOD.lines([q], 2.6, '#d9b45c'); FLOOD.lines(tw, 0.9, 'rgba(90,50,30,0.8)');
  },

  // ---------- in front of them
  drawTop() {
    const st = G.mst, ps = G.players, [pip, bo] = ps, t = reduceMotion ? 0 : G.clock, q = st.sled, put = BLIZ.put;
    // the flare in Pip's hand, the pick in Bo's
    if (pip.alive) { const f = pip.face || 1, up = st.up[0], x = pip.x + pip.w / 2 + f * (up ? 9 : 15), y = pip.y + pip.h - (up ? 30 : 13) - (st.kickT > 0 ? 8 : 0), a = f * (st.kickT > 0 ? 0.9 : 0.25); if (st.shotT < 0.2 || st.kickT > 0) { put('flare', x, y, { rot: a }); BLIZ.flame(x + Math.sin(a) * 11, y - Math.cos(a) * 11 + 2, 0.56, t); if (!Quill.scouting && Math.random() < 0.3) FX.sparks(x + f * 2, y - 14, 1, '#ffc06a', -1.57, 0.8, 80); } Lumen.lamp(x, y - 10, 185, '#ffa85c', 0.5 + Math.sin(t * 15) * 0.04); }
    if (bo.alive) { const f = bo.face || 1, s = st.swing, up = st.up[1], u = s > 0 ? 1 - s / 0.3 : 1, a = s > 0 ? -1.5 + Math.sin(Math.min(1, u * 1.6) * 1.57) * 3.1 : up === 'ice' ? 0.7 + Math.sin(G.time * 13) * 0.5 : -0.55, x = bo.x + bo.w / 2 + f * (up ? 6 : 12), y = bo.y + bo.h - (up ? 32 : 12); put('pick', x, y, { rot: f * a, sx: f, s: 1.06 }); if (s > 0.08) { const L = []; for (let i = 0; i <= 8; i++) { const b = -2.6 + u + i / 8 * (2.9 - u * 0.4); L.push(x + f * Math.cos(b) * 28, y - 4 + Math.sin(b) * 28); } FLOOD.lines([L], 6, `rgba(244,250,250,${Math.min(0.85, s * 3)})`, { smooth: true, a: 0.6, b: 0.1 }); } Lumen.lamp(bo.x + 11, bo.y + 10, 110, '#d6e6ea', 0.14); }
    Props.draw('front');
    // firs close to the eye tear past
    if (q.on && (q.d < BZ.tunnel[0] - 500 || (q.d > BZ.tunnel[1] + 500 && q.d < 16400))) { const V = Cam.view(), P = 1.75, w = 1500; for (let k = 0; k < 2; k++) { const u = (((k * 760 + 300 - V.x * (P - 1)) % w) + w) % w - 260; put('nearfir' + k, V.x + u, V.y + V.h + 290); } }
    // snow and whiteout over everything; every light melts a hole in it
    const k = 1 - st.clear, tun = q.on && q.d > BZ.tunnel[0] + 100 && q.d < BZ.tunnel[1] - 100, far = Math.max(pip.x, bo.x), cave = st.part === 4 && !st.sled.on && far > 123 * T && far < 158 * T; if (!tun) BLIZ.flakes(1, k * (cave ? 0 : 1), 1 + st.gust * 1.6, q.on ? q.v : 0);
    const li = []; if (pip.alive) li.push([pip.x + 11, pip.y + 4, st.part === 6 ? 190 : 250, 1]); if (bo.alive) li.push([bo.x + 11, bo.y + 8, st.part === 6 ? 130 : 190, 0.94]); for (const f of st.flares) li.push([f.x, f.y, f.stuck ? 220 : 170, 1]); for (const l of st.lamps) if (l.on) li.push([l.x + (l.kind === 'pole' ? 23 : 0), l.y + 20, 205, 1]); if (st.lit) li.push([(BZ.gx + 46) * T, (BZ.gy - 14) * T, 300 + st.lit * 900, 1]);
    BLIZ.fog(st.fog, li, 1 + st.gust); if (!tun && !cave) BLIZ.flakes(2, k * (0.7 + st.gust), 1 + st.gust * 1.4, q.on ? q.v : 0);
    this.drawAvalanche(st, t); if (!tun && !cave) BLIZ.wind(Math.max(st.gust, (st.fog - 0.42) * 1.1 * k), q.on ? q.v : 0);
    if (st.white > 0) { ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.fillStyle = `rgba(244,247,244,${st.white})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
  // the avalanche, and who is riding it
  drawAvalanche(st, t) {
    const q = st.sled; if (!st.av.on || (q.done && q.lead > 1500)) return; const run = q.on || q.done, X = run ? Math.min(BZ.x0 + q.d - 34 - q.lead * 0.32, BZ.x0 + 17160) : st.av.x, foot = x => (x < BZ.x0 ? BZ.y0 : BZ.at(x - BZ.x0)), h = run ? 162 : 300;
    BLIZ.avalanche(X, foot, h, t, !run ? null : () => { // surfing on a slab of ice
      const V = Cam.view(), x = Math.max(X - 104, Math.min(V.x + 100, X - 20)) + Math.sin(t * 1.3) * 10, y = Math.max(foot(x) - h * 1.26, V.y + 188) + Math.sin(t * 4.2) * 9, r = 0.16 + Math.sin(t * 2.6) * 0.09; BLIZ.yeti(x, y, { s: 0.52, hand: [[-168, -196 + Math.sin(t * 5) * 22], [170, -208 + Math.cos(t * 5) * 22]], look: 1, jaw: 0.5 + 0.4 * Math.sin(t * 6), rot: r, head: Math.sin(t * 3) * 5 }); BLIZ.put('icesurf', x, y + 4, { rot: r }); });
  },
  softOf(q, u) { GALE.soft(q, u); },

  // ---------- pictures that only come up later: the painters get them while the first screen is still up
  pictures() {
    GALE.softs(['rgba(209,215,221,0.75)', 'rgba(255,190,170,0.5)', 'rgba(70,62,78,0.7)', 'rgba(110,100,112,0.65)']); this.beam(); BLIZ.ready(); BLIZ.noise(); for (const q of G.mst.ice) if (q.kind !== 'melt') for (let n = 0; n < (q.kind === 'pick' ? 4 : 1); n++) BLIZ.sprite(BLIZ.serac(q.w * T, q.h * T, 3 + q.x % 5, n)); for (let i = 0; i < 4; i++) { BLIZ.sheet(i); BLIZ.floe(i); } for (const s of [1, -1]) for (const i of [0, 1]) BLIZ.lip(s, i);
    GALE.scout(this, ['w33peaks', 'w33night'], see => { const X0 = BZ.x0, S = BZ.gx, G0 = BZ.gy; for (const [x, y] of [[24, 56], [46, 48], [70, 38], [90, 38], [112, 38], [140, 34], [164, 38]]) see({}, x * T, y * T); for (let d = 0; d < BZ.len; d += 900) see(st => ({ sled: Object.assign({}, st.sled, { on: true, d }) }), X0 + d, BZ.at(d) - 60, 0.98); for (const x of [6, 22, 40, 54]) see({ part: 6 }, (S + x) * T, (G0 - 8) * T); });
  },
});
