/* Pip & Bo - Level 38-3 Air Vent Crawl: the picture (World 38 Operation Midnight, drawn by hand Dec 2026). The rules are in air-vents.js,
   the painters in duct-art.js (SPY.duct), rooms and people in spy-rooms.js and spy-people.js.
     SPY.ventsView(g)   g = what the rules know of the level (numbers, tables, helpers). Gives { backdrop, draw, pictures }
   Zero Tower cut open: lit rooms with the guards in them, and the ducts between. It is dark inside the ducts only: darkness() lays a
   shade over their cells with holes where there is light, torch() the beam. Then the laundry chute, falling, and the boathouse. */
'use strict';

SPY.ventsView = g => {
  const { S, HALF, ROWS, FILMS, DIRS, build, solid, chAt, cellOf, cx, cy, zeroX, steamPhase, inCone, strobeOn } = g;
  const K = SPY, A = K.art, D = K.duct, N = NOIR, Z = S.Z, TAU = Math.PI * 2, FH = 170, AMBER = '#ffd45e', RED = '#ff6a4a', INK = '#10121b';
  const bare = fn => (...a) => Quill.bare(() => fn(...a)), at = (x, y, a, fn, s = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); };

  /* ---------- the kept pictures ---------- */
  // the land of a stretch, in strips: [key, height, length, painter, options]
  const ROOMS = L => ['38v' + L.k, L.rows * Z + 80, L.cols * Z, 480, (c, a, b) => D.rooms(c, L, a, b), { top: -80, k: 1.7 }], DUCTS = L => ['38d' + L.k, L.rows * Z + 20, L.cols * Z, 480, (c, a, b) => D.ducts(c, L, a, b), { top: -20, k: 1.8 }];
  const strip = ([key, h, len, w, paint, o], st) => A.strip(key, -st.camX, -st.camY, h, len, w, paint, o);
  // the rooms beside the chute, [kind], and the chute itself, a floor (FH) at a time
  const SIDE = ['laundry', 'office', 'kitchen', 'gallery', 'archive', 'lounge', 'server', 'boiler', 'hats', 'gears', 'target', 'cellar'], SW = W / 2 - HALF - 14 + 60;
  const side = (i, s, x, y) => A.pic('38side' + i + s, x, y, [0, 0, SW, FH + 0.6], c => D.sideRoom(c, SIDE[i], SW, i + 3), 1.35), chute = (i, x, y) => A.pic('38chute' + i, x, y, [0, 0, HALF * 2, FH + 0.6], c => D.chute(c, HALF * 2, i), 1.35);
  const harbour = () => A.pic('38boathouse', 0, 0, [-60, -60, W + 60, H + 60], c => A.boathouse(c), 1.35), marks = { ask: ['?', AMBER], bang: ['!', RED] }, mark = (k, x, y, s) => at(x, y, 0, () => A.pic('38' + k, 0, 0, [-20, -26, 20, 26], c => { N.words(c, marks[k][0], 1.6, 2, 42, INK); N.words(c, marks[k][0], 0, 0, 42, marks[k][1]); }, 1.6), s);
  const pictures = bare(() => {
    const was = G.room; try {
      for (let k = 0; k < 4; k++) { G.room = k; const L = build(k); A.strips(...ROOMS(L)); A.strips(...DUCTS(L)); if (!k) { A.people(); A.things(['#dcf6f2']); D.pieces(); mark('ask', 0, 0, 1); mark('bang', 0, 0, 1); } }
      for (let i = 0; i < 3; i++) chute(i, 0, 0); for (let i = 0; i < 12; i++) for (const s of [0, 1]) side(i, s, 0, 0); ROWS.forEach(q => { if (q.kind === 'plank' || q.kind === 'gap' || q.kind === 'pipe') bars(q, 0, (kind, x, w, left) => D.bar(kind, x, 0, w, left)); }); harbour();
    } finally { G.room = was; }
  });

  /* ---------- the rooms and who is in them ---------- */
  const backdrop = bare(st => {
    if (st.state === 'plunge' || st.state === 'splash') alarmLight(0); ctx.save(); Lens.apply(); if (st.state === 'plunge') chuteBack(st); else if (st.state === 'splash') { const V = Lens.view(); ctx.fillStyle = '#0d1a26'; ctx.fillRect(V.x, V.y, V.w, V.h); harbour(); } else rooms(st);
    ctx.restore(); return true;
  });
  function rooms(st) {
    const L = st.L, V = Lens.view(), t = st.clock, hot = st.fire && st.fire.on, u = t % 7.3, storm = st.k === 1 && u < 0.32 && !reduceMotion ? (u < 0.1 || u > 0.18 ? 0.34 : 0.12) : 0; let lamps = 0; strip(ROOMS(L), st);
    for (const r of D.plan(L)) {
      const x = r.x - st.camX, y = r.y - st.camY; if (x > V.x + V.w || x + r.w < V.x || y > V.y + V.h || y + r.h < V.y) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(x + 6, y, r.w - 12, r.h); ctx.clip();
      if (storm && r.kind === 'office') { const q = ctx.createLinearGradient(0, y, 0, y + r.h); q.addColorStop(0, `rgba(196,226,255,${storm})`); q.addColorStop(1, `rgba(196,226,255,${storm * 0.4})`); ctx.fillStyle = q; ctx.fillRect(x, y, r.w, r.h); } // (lightning, through the office windows)
      if (r.g) { // a guard with a torch or a broom, up and down under the grates
        const rm = r.g, zx = zeroX(rm, st.T), look = st.looking && st.looking.includes(rm), moving = Math.abs(zeroX(rm, st.T + 0.1) - zx) > 0.5, gx = zx - st.camX, listen = !look && st.noise > 45;
        A.goon(gx, y + r.h - 6, { s: 1.12, t: t + rm.ph, pose: hot ? 'startle' : look ? 'look' : moving ? 'walk' : 'stand', up: look ? 1 : listen ? 0.7 : 0, face: Math.sign(zeroX(rm, st.T + 0.1) - zeroX(rm, st.T - 0.1)) || 1, torch: rm.prop === 'torch' && !look, broom: rm.prop !== 'torch' && !look });
        if (look || listen) mark(look ? 'bang' : 'ask', gx + 22, y + 30, look ? 0.62 + Math.sin(t * 16) * 0.03 : 0.46);
      } else if (r.man) { // the alarm has them running up and down
        const span = r.w - 60, per = span / (r.man > 0.65 ? 110 : 55), v = (t + r.seed * 1.7) % (per * 2 + 2), m = v < per ? v / per : v < per + 1 ? 1 : v < per * 2 + 1 ? 1 - (v - per - 1) / per : 0, go = v % (per + 1) < per;
        A.goon(x + 30 + span * m, y + r.h - 6, { s: 1.12, t: t + r.seed, pose: hot ? 'startle' : go ? (r.man > 0.65 ? 'run' : 'walk') : 'stand', face: v < per + 1 ? 1 : -1 });
      }
      if (r.red) A.beacon(x + r.w / 2, y + 7, t + r.seed, 0.9); ctx.restore();
      if (r.lit) for (const [lx, ly, rad, col, k] of A.lamps(r.kind, x + 5, y, r.w - 10, r.h)) if (lamps < 13) { lamps++; Lumen.lamp(lx, ly + 34, rad, col, k * 0.7); }
    }
    if (storm && u < 0.02) Lumen.flash('#bcd8ff', 0.2);
  }

  /* ---------- the ducts ---------- */
  // the light of the torch: a fan of rays that stop at the steel
  function rays(st, lt) {
    const an = Math.atan2(lt.td[1], lt.td[0]), out = [];
    for (let i = 0; i <= 26; i++) { const q = an + (i / 13 - 1) * S.coneA, c = Math.cos(q), s = Math.sin(q); let d = 8; while (d < S.cone && chAt(st, Math.floor((lt.x + c * d) / Z), Math.floor((lt.y + s * d) / Z)) !== '#') d += 5; out.push([lt.x + c * d - st.camX, lt.y + s * d - st.camY]); }
    return out;
  }
  const cellsPath = (st, V, e = 0) => { const L = st.L; ctx.beginPath(); for (let r = Math.max(0, Math.floor((V.y + st.camY) / Z)); r <= Math.min(L.rows - 1, Math.floor((V.y + V.h + st.camY) / Z)); r++) for (let c = Math.max(0, Math.floor((V.x + st.camX) / Z)); c <= Math.min(L.cols - 1, Math.floor((V.x + V.w + st.camX) / Z)); c++) if (L.g[r][c] !== '#') ctx.rect(c * Z - st.camX - e, r * Z - st.camY - e, Z + e * 2 + 0.3, Z + e * 2 + 0.3); };
  const near = (st, V, m = 60) => (x, y, n = m) => x > V.x - n && x < V.x + V.w + n && y > V.y - n && y < V.y + V.h + n;

  // the alarm light comes round: it takes the blue out of the dark and leaves the red (with the light pass it is the light itself
  // that turns, because the picture has no ground of its own there)
  let red = 0; const DAY = [0.9, '#e6eefa'];
  function alarmLight(a, V) {
    if (Lumen.on()) { if (a !== red || a) Lumen.look({ day: DAY[0] + 0.45 * a, dayCol: qMix(DAY[1], '#ff6a50', 0.85 * a) }); red = a; return; }
    if (a > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,96,78,${0.62 * a})`; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore(); }
  }

  const inDucts = bare(st => { // what hangs, lies and turns in there, behind the two
    const t = G.clock, L = st.L, ox = st.camX, oy = st.camY, see = near(st, Lens.view()); strip(DUCTS(L), st);
    { const x = cx(L.exit[0]) - ox, y = cy(L.exit[1]) - oy; if (see(x, y) && st.k < 3) { D.exit(x, y); Lumen.lamp(x + 10, y, 120, '#ffe6a8', 0.8); } }
    for (const s of L.steams) { const x = cx(s.c) - ox, y = cy(s.r) - oy, ph = see(x, y) ? steamPhase(s, st.T) : 'off'; if (ph === 'off') continue; const on = ph === 'on'; for (let i = 0; i < (on ? 9 : 3); i++) { const u = (t * (on ? 3.4 : 1.4) + i * 0.37) % 1; A.steam(x + Math.sin(i * 7 + t * 9) * 5 * u, y + 13 - u * (on ? 32 : 14), u, on, i); } }
    for (const d of L.doors) { const x = cx(d.c) - ox, y = cy(d.r) - oy; if (!see(x, y)) continue; D.door(x, y, d.broken ? 1 : d.open ? clamp((st.clock - (d.openT || -9)) * 5, 0, 1) : 0, { hatch: d.hatch, broken: d.broken, cut: d.cut > 0 ? d.cut / S.cutT : 0 }); if (d.cut > 0 && !d.broken) Lumen.lamp(x, y, 60, '#ffb050', 1); }
    for (const f of L.fans) { const x = cx(f.c) - ox, y = cy(f.r) - oy; if (see(x, y)) fan(st, f, x, y, t); }
    for (const p of L.panels) { if (p.kind === 'close' && !L.doors[p.target].open) continue; const x = p.px - ox - DIRS[p.ld][0] * 5, y = p.py - oy - DIRS[p.ld][1] * 5; if (!see(x, y)) continue; D.panel(x, y, p.kind, { t, done: p.done, open: st.hack && st.hack.p === p.id }); if (!p.done) Lumen.lamp(x, y + 4, 34, '#ffb23c', 0.5); }
    L.reels.forEach((e, i) => { const x = cx(e.c) - ox, y = cy(e.r) - oy; if (!st.got[i] && see(x, y)) K.intel('reel', x, y + 2, 1.05, t); });
    if (st.caseAt) K.briefcase(st.caseAt.x - ox, st.caseAt.y - oy + 18, 0.9);
    if (L.slam) { const x = cx(L.slam) - ox, y = cy(L.exit[1]) - oy; if (see(x, y)) D.slam(x, y, st.fire.shut ? clamp(st.endT * 9, 0, 1) : 0); }
    for (const s of st.snif) if (!s.gone && (s.on || s.armT != null && st.T - s.armT > s.at - 3) && see(s.x - ox, s.y - oy)) A.sniffer(s.x - ox, s.y - oy + 19, { s: 0.92, face: s.face || 1, t: st.clock, mad: st.ag.some(a => Math.hypot(a.x - s.x, a.y - s.y) < 170) ? 1 : 0, cut: !!s.cutting, rot: 0 });
  });
  function fan(st, f, x, y, t) {
    const on = f.stopT <= 0; D.fan(x, y, f.ang, on);
    if (on) { ctx.strokeStyle = 'rgba(220,235,240,0.4)'; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i * 0.25) % 1; ctx.globalAlpha = 1 - u; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 24 - u * 34, y - 12 + i * 8); ctx.quadraticCurveTo(x - 32 - u * 37, y - 14 + i * 8, x - 38 - u * 42, y - 12 + i * 8); ctx.stroke(); } ctx.globalAlpha = 1; } // (the draught)
    if (f.failing) { const l = on ? '#ff5a3a' : '#5dff9a'; ctx.fillStyle = INK; circle(x - 15, y - 15, 3.8); ctx.fill(); ctx.fillStyle = l; circle(x - 15, y - 15, 2.5); ctx.fill(); A.shine(x - 15, y - 15, 12, 0.9, l); Lumen.lamp(x - 15, y - 15, 40, l, 0.8); if (Math.random() < 0.05) A.fx(st, x + st.camX, y + st.camY - 20, (X, Y) => FX.sparks(X, Y, 2, '#ffe08a')); }
    if (f.stopT > 0) HUD.meter(x, y - 31, 38, f.stopT / (f.failing ? S.failStop : S.fanStop), '#8fe3b0');
  }

  function agent(st, a, t) {
    // (both in one spot: drawn side by side, so that neither hides the other)
    const oa = st.ag[1 - a.id], gap = 23 - Math.hypot(a.x - oa.x, a.y - oa.y), sd = (Math.abs(a.x - oa.x) + Math.abs(a.y - oa.y) > 3 ? Math.sign(a.x - oa.x || a.y - oa.y) : a.id ? -1 : 1) * Math.max(0, gap) / 2, up = !!a.dir[1] && !!oa.dir[1];
    const x = a.x - st.camX + (up ? 0 : sd), y = a.y - st.camY + 19 + (up ? sd : 0), light = a.id === st.lightId, hot = st.fire && st.fire.on, cell = cellOf(a.x, a.y), sh = !!a.dir[1] && chAt(st, cell.c, cell.r + a.dir[1]) !== '#', f = a.td[0] || a.dir[0] || (a.id ? -1 : 1), q = a.go / 9, m = Math.sin(q), fall = a.fallV > 150;
    const danger = hot || st.snif.some(s => s.on && Math.hypot(s.x - a.x, s.y - a.y) < 170), hack = st.hack && st.hack.who === a.id, has = st.caseOn === a.id, o = { s: 0.95, face: f, mood: fall || danger ? 'scared' : hack ? 'fierce' : '', gaze: hack ? [f * 0.7, -0.2] : [a.td[0], a.td[1] || 0.1] };
    if (sh) { o.pose = fall ? 'hang' : 'climb'; o.air = true; } else { o.pose = 'crouch'; o.sy = 0.84; o.sx = 1.12; o.rot = f * 0.13; o.hands = hack ? [[f * 13, -13 + Math.sin(t * 22)], [f * 9, -9]] : [[f * (13 + m * 5), -1.5 - Math.max(0, m) * 3], [f * (7 - m * 5), -1.5 - Math.max(0, -m) * 3]]; o.vx = 0; }
    if (hot && !sh) { o.sy = 0.92; o.rot = f * 0.22; }
    if (has && !sh) K.briefcase(x - f * 9, y - 18 - Math.abs(m), 0.62, { rot: -f * 0.25 });
    ctx.save(); if (sh) { cellsPath(st, Lens.view(), 5); ctx.clip(); } Lens.hero(a.id, x, y - (sh ? 6 : 0), o); ctx.restore(); // (hands that reach up go behind the steel)
    if (has && sh) K.briefcase(x - f * 9, y - 12, 0.6, { rot: 0.2 });
    if (light) D.torch(x + a.td[0] * 13, y - 17 + a.td[1] * 13, Math.atan2(a.td[1], a.td[0]), { gold: st.gold, cover: a.cover });
    if (a.web > 0.1) D.web(x, y - 14, a.web); if (a.sooty) D.soot(x, y); if (a.net) D.net(x, y);
    if (hot) Quill.bare(() => { ctx.fillStyle = 'rgba(190,225,255,0.9)'; for (let i = 0; i < 2; i++) { const u = (t * 2.4 + i * 0.5) % 1; circle(x - f * (6 + u * 14), y - 26 - Math.sin(u * 3.1) * 9, 1.7 * (1 - u * 0.5)); ctx.fill(); } });
  }

  // it is dark in there: a shade over the cells of the ducts, with a hole wherever there is light
  const shade = {}; LOST.push(() => { shade.g = null; }); // (a new canvas after the graphics chip has started again)
  function darkness(st) {
    const k = 0.5, d = shade.g || (shade.g = Object.assign(document.createElement('canvas'), { width: W * k, height: H * k }).getContext('2d')), ox = st.camX, oy = st.camY, lt = st.ag[st.lightId], hk = st.ag[st.hackId];
    d.setTransform(k, 0, 0, k, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = st.k === 2 ? 'rgba(12,9,16,0.7)' : 'rgba(5,10,24,0.7)'; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { const q = d.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,' + a + ')'); q.addColorStop(0.5, 'rgba(0,0,0,' + a * 0.6 + ')'); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const q of st.grates) hole(q.x - ox, q.y - oy + 12, 62, 0.8);
    const lx = lt.x - ox, ly = lt.y - oy;
    if (!lt.cover) { const q = d.createRadialGradient(lx, ly, 4, lx, ly, S.cone * 1.06); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.7, 'rgba(0,0,0,0.92)'); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.beginPath(); d.moveTo(lx - lt.td[0] * 6, ly - lt.td[1] * 6); for (const [x, y] of st.rays = rays(st, lt)) d.lineTo(x, y); d.closePath(); d.fill(); hole(lx, ly, 58, 0.85); } else { st.rays = null; hole(lx, ly, 44, 0.6); }
    hole(hk.x - ox, hk.y - oy, st.hack ? 66 : 50, st.hack ? 0.85 : 0.7); if (st.caseAt) hole(st.caseAt.x - ox, st.caseAt.y - oy, 40, 0.8);
    for (const s of st.snif) if (s.on) hole(s.x - ox, s.y - oy, 44, 0.75); for (const p of st.L.panels) if (!p.done) hole(p.px - ox, p.py - oy, 30, 0.6);
    if (st.k < 3) hole(cx(st.L.exit[0]) - ox, cy(st.L.exit[1]) - oy, 90, 0.9);
    if (strobeOn(st)) { d.fillStyle = 'rgba(0,0,0,0.4)'; d.fillRect(0, 0, W, H); } if (st.fire && st.fire.on) { d.fillStyle = 'rgba(0,0,0,0.45)'; d.fillRect(0, 0, W, H); }
    ctx.drawImage(d.canvas, 0, 0, W, H);
  }
  function torch(st, t) {
    const lt = st.ag[st.lightId], lx = lt.x - st.camX, ly = lt.y - st.camY, w = st.gold ? '255,206,80' : '255,234,170';
    if (st.rays) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(lx, ly, 6, lx, ly, S.cone); q.addColorStop(0, 'rgba(' + w + ',0.24)'); q.addColorStop(0.5, 'rgba(' + w + ',0.15)'); q.addColorStop(1, 'rgba(' + w + ',0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(lx, ly); for (const [x, y] of st.rays) ctx.lineTo(x, y); ctx.closePath(); ctx.fill(); ctx.clip();
      for (let i = 0; i < 16; i++) { const d = 26 + (i * 37 % 160), a = Math.atan2(lt.td[1], lt.td[0]) + Math.sin(i * 5 + t * 0.4) * 0.3; ctx.fillStyle = 'rgba(255,246,214,' + 0.5 * (1 - d / 200) + ')'; circle(lx + Math.cos(a) * d + Math.sin(t + i) * 4, ly + Math.sin(a) * d + Math.sin(t * 0.7 + i * 2) * 6, 0.9); ctx.fill(); } ctx.restore();
      Lumen.lamp(lx + lt.td[0] * 74, ly + lt.td[1] * 74, 116, st.gold ? '#ffcf5a' : '#ffe2a8', 0.55);
    }
    if (st.hack) { const hk = st.ag[st.hackId]; Lumen.lamp(hk.x - st.camX, hk.y - st.camY, 60, '#5dff9a', 0.7); }
  }
  // the fire: every duct cell it has reached is full of tongues that lick along the duct, smoke behind, and its front rolls
  function fire(st, V, t) {
    const f = st.fire, L = st.L, n = L.cols, ox = st.camX, oy = st.camY, c0 = Math.max(0, Math.floor((V.x + ox) / Z) - 1), c1 = Math.min(n, Math.ceil((V.x + V.w + ox) / Z) + 1); let lamps = 0;
    ctx.save(); cellsPath(st, V, 2); ctx.clip();
    for (let r = 0; r < L.rows; r++) for (let c = c0; c < c1; c++) {
      const d = f.D[c + r * n]; if (d < 0 || d > f.d + 0.9) continue; const x = cx(c) - ox, y = cy(r) - oy, deep = clamp((f.d - d - 1) / 7, 0, 1);
      if (d > f.d - 9 && Math.round(d) % 2 === 0 && lamps < 6) { lamps++; Lumen.lamp(x, y, 210, '#ff7a2a', 1.1 - deep * 0.5); }
      if (d > f.d - 0.3) continue; ctx.fillStyle = Brush.mix('#b8381a', '#3a1014', deep); ctx.fillRect(x - 20.5, y - 20.5, 41, 41);
    }
    for (let r = 0; r < L.rows; r++) for (let c = c0; c < c1; c++) {
      const d = f.D[c + r * n]; if (d < 0 || d > f.d + 0.6) continue; const deep = clamp((f.d - d - 1) / 7, 0, 1); let fx = 0, fy = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = c + dx >= 0 && r + dy >= 0 && c + dx < n && r + dy < L.rows ? f.D[c + dx + (r + dy) * n] : -1; if (q > d) { fx = dx; fy = dy; } }
      const rot = Math.atan2(fy, fx || (fy ? 0 : 1)), m = deep > 0.6 ? 2 : 4;
      if (deep > 0.3) { const u = (t * 0.7 + c * 0.3 + r * 0.21) % 1; A.smoke(c + r, cx(c) - ox + fx * (u - 0.5) * 50, cy(r) - oy - 6 + Math.sin(t * 2 + c) * 6, 0.8 + u * 0.4, deep * 0.8 * Math.sin(u * Math.PI)); }
      for (let i = 0; i < m; i++) { const u = (t * (1.9 + i * 0.35) + c * 0.37 + r * 0.61 + i * 0.27) % 1, off = Math.sin(c * 5 + r * 3 + i * 2.4 + t * 3) * 11, al = (u - 0.5) * 46; ctx.globalAlpha = Math.sin(u * Math.PI) * (1 - deep * 0.55); D.flame(c + i, cx(c) - ox + fx * al - fy * off, cy(r) - oy + fy * al + fx * off, rot + Math.sin(t * 9 + i * 2 + c) * 0.24, 0.6 + 0.18 * Math.sin(i * 3 + c)); } ctx.globalAlpha = 1;
    }
    // embers that fly ahead
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffc060'; for (const a of st.ag) { const x = a.x - ox - a.dir[0] * 70, y = a.y - oy - a.dir[1] * 70; for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i * 0.17) % 1; ctx.globalAlpha = 1 - u; circle(x + a.dir[0] * u * 150 + Math.sin(i * 9 + t * 5) * 14, y + a.dir[1] * u * 150 + Math.cos(i * 7 + t * 4) * 14, 1.5); ctx.fill(); } }
    ctx.restore(); if (f.near == null) return; const a = clamp(1 - f.near / 9, 0, 1) * 0.3, q = ctx.createRadialGradient(Lens.x, Lens.y, V.h * 0.3, Lens.x, Lens.y, V.w * 0.6); q.addColorStop(0, 'rgba(255,90,20,0)'); q.addColorStop(1, 'rgba(255,90,20,' + a * (0.8 + 0.2 * Math.sin(t * 20)) + ')'); ctx.fillStyle = q; ctx.fillRect(V.x, V.y, V.w, V.h);
  }
  const overDucts = bare(st => { // the dark, the beam, the fire, the light through the grates, and what only the torch shows
    const t = G.clock, L = st.L, ox = st.camX, oy = st.camY, V = Lens.view(), see = near(st, V), lt = st.ag[st.lightId]; ctx.save(); cellsPath(st, V); ctx.clip(); darkness(st); torch(st, t); ctx.restore(); if (st.fire && st.fire.on) fire(st, V, t);
    for (const e of st.grates) {
      const x = e.x - ox, y = e.y - oy; if (!see(x, y, 100)) continue; const beam = (y0, y1, w0, w1, lean, col, a) => { const q = ctx.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0); ctx.lineTo(x + w1 + lean, y1); ctx.lineTo(x - w1 + lean, y1); ctx.closePath(); ctx.fill(); };
      beam(y + 20, y - 20, 16, 24, 0, '255,228,160', 0.55); Lumen.lamp(x, y + 10, 60, '#ffe0a0', 0.55); if (inCone(st, e.x, e.y)) beam(y + 26, y + 140, 16, 34, lt.td[0] * 22, st.looking && st.looking.length ? '255,120,90' : '255,240,190', 0.5);
    }
    for (const ar of L.arrows) if (inCone(st, cx(ar.c), cy(ar.r))) { const [dx, dy] = DIRS[ar.d], b = Math.sin(t * 7) * 3, x = cx(ar.c) - ox + dx * b, y = cy(ar.r) - oy + dy * b; D.arrow(x, y, Math.atan2(dy, dx)); Lumen.lamp(x, y, 46, '#5dff9a', 0.7); }
    for (const s of st.snif) if (s.on && !s.gone) { const f = s.face || 1, x = s.x - ox + 8 * f, y = s.y - oy + 1, pu = 0.75 + 0.25 * Math.sin(t * 8); if (see(x, y)) { A.shine(x, y, 27, 0.8 * pu, '#ff4432'); Lumen.lamp(x + 14 * f, y, 92, '#ff3a2a', 1.1 * pu); } }
    alarmLight(strobeOn(st) ? Math.sin((st.T % S.strobeEvery) / S.strobeT * Math.PI) ** 0.7 : 0, V);
  });

  /* ---------- the laundry chute ---------- */
  const EYE = S.pl.eye, MID = W / 2, floorY = (P, n) => n * FH - P.y + EYE;
  function chuteBack(st) {
    const P = st.pl, V = Lens.view(), n0 = Math.floor((P.y - 260) / FH); ctx.fillStyle = '#0c0f18'; ctx.fillRect(V.x, V.y, V.w, V.h);
    for (let n = n0; n < n0 + 5; n++) {
      const y = floorY(P, n); if (y > V.y + V.h || y + FH < V.y) continue;
      for (const s of [0, 1]) {
        const i = ((n * 5 + s * 7) % 12 + 12) % 12, x = s ? MID + HALF + 14 : -60; side(i, s, x, y);
        if ((n + s) % 2 === 0 || i % 5 === 0) { const close = Math.abs(y + 60 - EYE) < 230; A.goon(x + SW * (0.3 + 0.4 * K.hash(n * 3 + s)), y + 132, { s: 1.2, t: st.clock + n, pose: close ? 'startle' : 'stand', face: s ? -1 : 1, sock: close && n % 3 === 0 }); }
        Lumen.lamp(x + SW / 2, y + 60, 170, '#ffdca0', 0.4);
      }
      chute(((n % 3) + 3) % 3, MID - HALF, y); Lumen.lamp(MID, y + 62, 90, '#ffd79a', 0.35);
    }
  }
  // the bars of a row, each as kind, x, width, on the left wall?
  function bars(q, t, fn) { for (const [xa, xb] of solid(q, t)) fn(q.kind, xa, xb - xa, xa <= -HALF + 1); }
  function row(q, y, t, hit) {
    if (q.kind === 'sheet') return D.line(MID - HALF, MID + HALF, y - 12, 5, hit ? [] : Array.from({ length: Math.floor((q.b - q.a - 20) / 48) + 1 }, (_, i) => MID + q.a + i * 48), t);
    if (q.kind === 'fan' || q.kind === 'fans') { D.rail(MID - HALF, MID + HALF, y); for (const [xa, xb] of solid(q, t)) D.vent(MID + (xa + xb) / 2, y, (xb - xa) / 2, t * 17); return; }
    bars(q, t, (kind, xa, w, left) => {
      const xb = xa + w, cut = kind !== 'pipe' && hit && hit.x > xa - 20 && hit.x < xb + 20 ? hit.x : null; if (cut === null) return D.bar(kind, MID + xa, y, w, left);
      for (const s of [-1, 1]) { const e0 = s < 0 ? xa : cut + 22, e1 = s < 0 ? cut - 22 : xb; if (e1 - e0 < 6) continue; ctx.save(); ctx.translate(MID + (s < 0 ? e0 : e1), y); ctx.rotate(-s * 0.35 * Math.min(1, (t - Math.max(hit[0], hit[1])) * 6)); ctx.beginPath(); ctx.rect(s < 0 ? -14 : e0 - e1, -20, e1 - e0 + 14, 40); ctx.clip(); D.bar(kind, s < 0 ? xa - e0 : xa - e1, 0, w, left); ctx.restore(); } // (broken in two where somebody went through)
    });
  }
  const chuteFront = bare(st => {
    const P = st.pl, t = P.t, V = Lens.view(), on = y => y > V.y - 90 && y < V.y + V.h + 90; for (const s of [-1, 1]) D.wall(MID + s * (HALF + 7), V.y, V.y + V.h, -P.y);
    for (let i = 0; i < 12; i++) { const y = ((i * 97 - P.y * (0.25 + (i % 4) * 0.12)) % 640 + 640) % 640 - 50; D.cloth(i, MID + Math.sin(i * 2.4 + t * 0.9) * (HALF - 30), y, t * (1 + i % 3) + i); } // (washing that falls with them)
    ROWS.forEach((q, i) => { const y = q.d - P.y + EYE; if (on(y)) row(q, y, t, P.hit[i]); });
    FILMS.forEach(([x, d], i) => { const y = d - P.y + EYE; if (!st.films[i] && on(y)) { K.intel('reel', MID + x, y, 1.35, G.clock); Lumen.lamp(MID + x, y, 50, '#fff1c0', 0.6); } });
    ctx.strokeStyle = 'rgba(232,240,240,0.24)'; ctx.lineCap = 'round'; for (let i = 0; i < 18; i++) { const x = MID - HALF + 14 + (i * 83 % (HALF * 2 - 28)), y = ((i * 151 - P.y * 2.4) % 760 + 760) % 760 - 110; ctx.lineWidth = 1 + (i % 3) * 0.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60 + i * 3 % 50); ctx.stroke(); }
    for (const h of P.h) {
      if (h.st === 'off' || h.st === 'wreck') continue; const x = MID + h.x, y = EYE + h.y;
      if (h.st === 'aim') { const lock = h.t > S.pl.warn * 0.68, k = lock ? 0.75 : 0.35 + 0.15 * Math.sin(t * 20), w = lock ? 16 : 24, q = ctx.createLinearGradient(0, y, 0, y + 420); q.addColorStop(0, 'rgba(255,60,45,' + k + ')'); q.addColorStop(1, 'rgba(255,60,45,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x + w, y + 420); ctx.lineTo(x - w, y + 420); ctx.closePath(); ctx.fill(); }
      A.sniffer(x, y + 14, { s: 1.15, face: h.who ? -1 : 1, t: st.clock, mad: 1, dive: true, rot: h.st === 'dive' ? 0.2 : 0 }); Lumen.lamp(x, y, 120, '#ff4030', 1);
    }
  });
  function plunge(st) {
    const P = st.pl, t = P.t; chuteFront(st);
    P.a.forEach((a, id) => {
      const o = P.a[1 - id], x = MID + a.x, y = EYE + a.up + 18, wob = Math.sin(t * 11 + id * 2), spin = a.hurt > 0 ? (0.55 - a.hurt) * 11 * (a.vx < 0 ? -1 : 1) : a.vx / 700 + wob * 0.06, aimed = P.h.some(h => h.st === 'aim' && h.who === id);
      if (id === st.hackId) K.briefcase(x - 19, y - 14 + wob * 2, 0.85, { rot: 0.4 + wob * 0.2 });
      Lens.hero(id, x, y, { s: 1.42, air: true, vy: 500, vx: a.vx * 0.3, face: a.vx < -30 ? -1 : a.vx > 30 ? 1 : id ? -1 : 1, rot: spin, mood: a.hurt > 0 ? 'sad' : aimed || t < 1.4 ? 'scared' : 'wow', gaze: aimed ? [0, -1] : [0, 0.8], hands: a.held && a.hurt <= 0 ? [[-13, -22 + wob * 2], [13, -22 - wob * 2]].map((q, k) => ((k ? o.x > a.x : o.x < a.x) ? [clamp((o.x - a.x) / 2.8, -24, 24), -14] : q)) : [[-15 - wob, -24 + wob * 3], [15 - wob, -24 - wob * 3]] });
      if (a.sock > 0) at(x, y - 32, wob * 0.1, () => D.sock(0, 0, 0), 1.2); if (P.caught === id + 1) D.net(x, y, 1.5); Lumen.lamp(x, y - 14, 84, id ? '#a6cbff' : '#ffcf9a', 0.4);
    });
    if (P.y > S.pl.len - 700) Quill.bare(() => { const y = S.pl.len + 130 - P.y + EYE, q = ctx.createLinearGradient(0, y - 420, 0, y); q.addColorStop(0, 'rgba(120,220,230,0)'); q.addColorStop(1, 'rgba(160,236,240,0.9)'); ctx.fillStyle = q; ctx.fillRect(MID - HALF, y - 420, HALF * 2, 560); }); // (the light of the harbour, coming up)
  }

  /* ---------- the boathouse ---------- */
  function splash(st) {
    const t = st.endT, sea = 424; Lumen.lamp(690, 150, 240, '#ffd08a', 0.9); Lumen.lamp(250, 150, 200, '#ffd08a', 0.7); Lumen.warp(-20, sea, W + 40, H - sea, 2.4, 'water');
    [0, 1].forEach(id => {
      const x = 392 + id * 84, t0 = 0.42 + id * 0.12, u = t - t0, key = 'sp' + id;
      if (u < 0) { Lens.hero(id, x, -60 + (sea + 60) * Math.pow(Math.max(0, t / t0), 1.5), { s: 1.5, air: true, vy: 600, rot: Math.sin(t * 9 + id) * 0.4, mood: 'wow', hands: [[-14, -30], [14, -30]] }); return; }
      if (!st[key]) { st[key] = true; Sfx.play('spyventsBoatThump'); Lens.kick(0, 16); Lens.fx(x, sea, (X, Y) => FX.ring(X, Y, 90, 'rgba(220,255,255,0.8)', 4, 0.6)); if (id) Sfx.play('spyCheer'); }
      const up = clamp((u - 0.35) * 2.6, 0, 1), y = sea + 64 - 38 * (1 - Math.pow(1 - up, 3)) + Math.sin(t * 3.4 + id) * 3; if (u < 0.8) A.splash(x, sea + 6, u / 0.8, 1.5, id); if (u < 0.35) return; // (up to the waist in the water)
      ctx.save(); ctx.beginPath(); ctx.rect(x - 60, 0, 120, sea + 5 + Math.sin(t * 3 + id) * 2); ctx.clip(); Lens.hero(id, x, y, { s: 1.5, air: true, pose: u > 1 ? 'cheer' : 'swim', mood: u > 0.8 ? 'happy' : 'wow', face: id ? -1 : 1 }); if (id && u > 0.9) K.briefcase(x - 4, y - 64 + Math.sin(t * 7) * 3, 1, { gold: 2 }); if (!id) D.cloth(4, x + 2, y - 52, -0.25); ctx.restore(); // (Pip has come up with a sock on his cap)
      for (const q of [0, 0.5]) { const v = (t * 0.8 + q + id * 0.2) % 1; A.ring(x, sea + 6, 26 + v * 60, 4 + v * 8, '#dcf6f2', { a: (1 - v) * 0.6 }); }
    }); D.mouth(434, 26);
  }

  return {
    backdrop, pictures,
    draw(st) {
      Lens.flow(st.camX, st.camY); ctx.save(); Lens.apply(); if (st.state === 'plunge') plunge(st); else if (st.state === 'splash') splash(st);
      else { inDucts(st); for (const a of st.ag) agent(st, a, G.clock); overDucts(st); } ctx.restore();
    },
  };
};
