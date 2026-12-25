/* Pip & Bo - Level previews for World 22 Coral Deep (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw22. The whole file is skipped when the preview engine isn't loaded yet.
   All four show the levels themselves: a state made by hand, moved by the clock, drawn by the level's own painters. */
'use strict';

if (typeof definePreview === 'function') {
  // The level in the preview's window: (cx, cy) is the middle of what is seen, w its width, in the level's own pixels. While it draws,
  // the game's camera, heroes and state are the preview's, its lamps stay off, and the far view comes from the kept scenes of the menus.
  const pw22Two = [null, null], pw22Off = () => {};
  function pw22Stage(v, mode, st, cx, cy, w) {
    const cam = Object.assign({}, Cam), g = { level: G.level, players: G.players, match: G.match, mst: G.mst, lmode: G.lmode }, was = [Lumen.lamp, Lumen.look, Backdrop.draw, FX.bubbles], i = LEVELS.indexOf(v.level), of = OUTFITS[outfitNameFor(v.level)] || null, c = v.ctx, M = MODES[mode], z = W / w;
    c.save(); c.scale(v.W / W, v.W / W); SEA._flat = Quill.raw(c).getTransform();
    try {
      Lumen.lamp = Lumen.look = FX.bubbles = pw22Off; Backdrop.draw = name => { if (PV.busy && performance.now() > PV.until) return; v.ctx.save(); v.ctx.scale(W / v.W, W / v.W); v.scene(name, cx * 0.1, {}); v.ctx.restore(); };
      G.level = { cols: 600, rows: 300, def: LEVELS[i], grid: [] }; G.match = null; G.mst = st; G.lmode = M; G.players = [0, 1].map(k => (pw22Two[k] = pw22Two[k] || Object.assign(makePlayer(k), { anim: heroState() }))); for (const p of G.players) { p.outfit = of; p.blink = (v.t + p.id * 1.3) % 3.1 < 0.11 ? 1 : 0; }
      Object.assign(Cam, { on: true, x: cx - w / 2, y: cy - w * 9 / 32, cx, cy, z, roll: 0, shot: null });
      v.game(() => { const b = M.backdrop || M.back; b.call(M); c.scale(z, z); c.translate(-Cam.x, -Cam.y); if (M.backdrop && M.back) M.back(); M.draw(); M.drawTop(); });
    } finally { Object.assign(Cam, cam); Object.assign(G, g); [Lumen.lamp, Lumen.look, Backdrop.draw, FX.bubbles] = was; SEA.veil(false); SEA._flat = null; c.restore(); }
  }
  // On the menus a card's pictures are painted a few in each frame, and one large one is enough for a frame of the whole page. Until all of
  // this moment's are there the card stands still and shows its last whole picture, first of all a turning ship's wheel in the deep.
  // (The way of pw37Whole and pw39Whole, Worlds 37 and 39.)
  const pw22Whole = fn => { fn(); return !PV.busy; };
  function pw22Card(name, spec) {
    const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
    definePreview(name, Object.assign(spec, { draw(v, t) {
      const c = v.ctx, cv = c.canvas, now = performance.now(); if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
      const h = v.pw22 && v.pw22.name === name ? v.pw22 : (v.pw22 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 }); if (h.at >= 0) h.lag = mod(t - h.at); // (its clock stood still at h.at)
      // (a waiting card gets more time with each try: where drawing alone takes the few ms of a frame, nothing would ever be painted)
      const waits = h.at >= 0 || !h.last && !h.done, u = mod(t - h.lag), full = waits && now > PV.until + 40; if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
      const was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
      if (!missing) {
        h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; } // (once round without a gap: no copies any more)
        if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
        const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
      }
      h.at = u; h.from = now; if (!full) h.tries++; c.save(); c.globalAlpha = 1;
      if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
      else { const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#3f8b9c'); g.addColorStop(1, '#10324a'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); PV.paced = false; v.pic('pw22wheel', [-38, -38, 38, 38], pw22Wheel, v.W / 2, v.H / 2, 0.9, { rot: now / 1100 }); PV.paced = true; }
      c.restore();
    } }));
  }
  // a ship's wheel: eight spokes with grips, a wooden rim, a brass hub
  const pw22Wheel = q => {
    q.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a), y = Math.sin(a); for (const [w, col, r] of [[7, '#1c1a1c', 34], [4, '#a87b4d', 34]]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(x * 5, y * 5); q.lineTo(x * r, y * r); q.stroke(); } }
    for (const [w, col] of [[10, '#1c1a1c'], [6.6, '#8a5f38'], [1.4, '#c99a64']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.arc(0, 0, 23, 0, 7); q.stroke(); }
    q.fillStyle = '#d9a441'; q.strokeStyle = '#1c1a1c'; q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 7, 0, 7); q.fill(); q.stroke();
  };
  // a short bright blink between two moments, and where the loop starts again
  function pw22Blink(v, t, cuts, loop) { const f = Math.max(...cuts.map(q => 1 - Math.abs(t - q) / 0.14), 1 - t / 0.14, 1 - (loop - t) / 0.14); if (f > 0) { v.ctx.fillStyle = `rgba(222,242,240,${Math.min(1, f).toFixed(3)})`; v.ctx.fillRect(0, 0, v.W, v.H); } }

  // ----- BEGIN 22-1 Submarine Duo preview -----
  // Over the reef with a barrel in the claw; then the giant squid is right behind them, and the barrel flies into its arms: BOOM.
  let pw22s = null;
  pw22Card('Submarine Duo', {
    blurb: 'Pip steers, Bo works the claw: down to the dark, away from the giant squid.',
    loop: 7.4, still: 3.9,
    draw(v, t) {
      const st = pw22s || (pw22s = Object.assign(SUBD.fresh(), { part: 1, phase: 'dive' })), s = st.sub, c = st.claw, q = st.sq, cut = 2.9, u = t < cut ? t : t - cut, keg = st.things[0], wob = Math.sin(v.t * 2.2); let cx, cy, w, ok; st.t = v.t;
      s.air = false; s.face = s.turn = 1; s.prop = v.t * 14; s.tilt = 0.03 * wob; keg.live = false; keg.thrown = 0; c.shut = 1; c.hold = null;
      if (t < cut) { s.x = 1500 + u * 84; s.y = 560 + Math.sin(u * 1.7) * 22; c.ox = 96 + Math.sin(u * 1.3) * 18; c.oy = 96 + Math.cos(u * 1.3) * 12; c.shut = 0.2 + 0.2 * Math.sin(u * 5); q.mode = 'sleep'; [cx, cy, w] = [s.x + 60, 650, 900]; ok = pw22Whole(() => { c.x = s.x + c.ox; c.y = s.y + c.oy; pw22Stage(v, 'subduo', st, cx, cy, w); }); }
      else {
        const hit = u > 1.75, th = v.seg(u, 1.35, 1.75), x = 8620 + u * 150, m = SUBD.cave(x), back = v.ease.inOut(v.seg(u, 0.7, 1.2)); s.x = x; s.y = m.c - 16 + wob * 8; s.boost = 0.2; c.ox = v.lerp(70, -88, back) - (u > 1.35 ? 26 * (1 - v.seg(u, 1.4, 2)) : 0); c.oy = v.lerp(70, 40, back); c.x = s.x + c.ox; c.y = s.y + c.oy;
        Object.assign(q, { mode: 'chase', x: x - 372 + 40 * v.seg(u, 0, 1.6) - (hit ? 90 * v.ease.out(v.seg(u, 1.75, 2.2)) : 0), y: SUBD.cave(x - 360).c + Math.sin(u * 2.1) * 12, t: u, vx: 150, eye: 1, stun: hit ? 2.3 - (u - 1.75) : 0, s: 1 }); q.arm.st = 'idle';
        if (!hit) { keg.live = true; keg.x = v.lerp(c.x, q.x + 60, th); keg.y = v.lerp(c.y + 14, q.y - 8, th) - Math.sin(th * 3.1) * 50; keg.a = th * 7; if (u < 1.35) c.hold = keg; } c.shut = u < 1.35 ? 1 : 0;
        [cx, cy, w] = [x - 150, m.c, 1000]; ok = pw22Whole(() => pw22Stage(v, 'subduo', st, cx, cy, w));
        if (ok && hit && u < 2.9) { const k = v.ease.out(v.seg(u, 1.75, 2.05)), X = (q.x + 100 - cx) * v.W / w + 160, Y = (q.y - cy) * v.W / w + 90; if (u < 2.3) { v.glow(X, Y, 52 * k, '#ffcf7a', 1 - v.seg(u, 1.8, 2.3)); v.glow(X, Y, 26 * k, '#fff4d0', 1 - v.seg(u, 1.75, 2.1)); } v.label('BOOM!', X + 26, Y - 34, 22 * k, '#ffe0a0'); }
      }
      pw22Blink(v, t, [cut], 7.4);
    },
  });
  // ----- END 22-1 Submarine Duo preview -----
  //
  //
  //
  // ----- BEGIN 22-2 Treasure Diver Rope preview -----
  // Down through the drowned city on the end of a rope; then Old Noodle shoots out of the wall, Bo yanks, and the chest meets his nose: BONK.
  let pw22d = null;
  pw22Card('Treasure Diver Rope', {
    blurb: 'Pip dives on the rope, Bo steers the bell. Mind the longest eel in the sea.',
    loop: 7.6, still: 5.15,
    draw(v, t) {
      const D = ROPD, st = pw22d || (pw22d = Object.assign(ROPD.fresh(), { phase: 'dive', wet: true, boatX: 742 })), b = st.bell, p = st.pip, e = st.eel, cut = 3, u = t < cut ? t : t - cut, wob = Math.sin(v.t * 1.9); let cx, cy, w, ok, hit = false; st.t = v.t; p.air = 1; b.rot = wob * 0.03; p.face = 1; p.yo = 0; p.hold = null; const J = st.jelly; if (t >= cut) st.jelly = []; // (nothing in front of his face)
      const rope = sag => { const x0 = b.x, y0 = b.y + 60, x1 = p.x - 4, y1 = p.y - 16; st.rope.forEach((q, i) => { const k = i / (st.rope.length - 1); q.x = q.px = v.lerp(x1, x0, k) + Math.sin(k * 3.14) * sag; q.y = q.py = v.lerp(y1, y0, k) + Math.sin(k * 3.14) * Math.abs(sag) * 0.4; }); };
      if (t < cut) { const y = 1300 + u * 62; st.phase = 'dive'; e.mode = 'sleep'; b.x = D.cl(y) + wob * 16; b.y = y; b.vx = wob * 20; p.x = b.x + 120 + Math.sin(u * 1.4) * 66; p.y = y + 190 + Math.cos(u * 1.4) * 26; p.vx = 90 * Math.cos(u * 1.4); p.vy = 40; p.rot = 0.5 + 0.2 * wob; rope(40); [cx, cy, w] = [D.cl(y) + 10, y + 70, 900]; ok = pw22Whole(() => pw22Stage(v, 'diverope', st, cx, cy, w)); }
      else {
        const y = 1960 - u * 34, by = y - 150, ly = y + 40, go = v.ease.out(v.seg(u, 0.95, 1.6)), bx = D.cl(y) + 60; hit = u > 1.62; const yo = v.ease.out(v.seg(u, 1.35, 1.65)) * (1 - v.ease.inOut(v.seg(u, 2.6, 3.4))), x1 = bx - 236, back = v.ease.inOut(v.seg(u, 2.9, 4.4));
        st.phase = 'chase'; st.pt = 5; p.hold = st.chest; st.chest.free = true; b.x = bx + 40 + wob * 8; b.y = by; p.x = bx + 30 - yo * 96; p.y = v.lerp(ly + 96, ly + 4, yo); p.rot = -0.3 * yo; p.face = -1; p.yo = u > 1.35 && u < 1.8 ? 0.3 : 0; st.chest.x = p.x - 6; st.chest.y = p.y + 46; st.chest.a = 0.1 * wob - 0.5 * yo; rope(26 * (1 - yo));
        const hx = v.lerp(v.lerp(D.wallL(ly) - 210, x1, go), D.wallL(ly) - 260, back), hy = ly + (hit ? 26 * v.ease.out(v.seg(u, 1.62, 2.2)) + Math.sin(u * 9) * 4 : 0), P = []; for (let i = 0; i <= 90; i++) P.push([hx - 1350 + i * 15, hy + Math.sin(i * 0.12 - v.t * 3) * 16 * (1 - i / 90), 1]);
        Object.assign(e, { mode: u < 0.95 ? 'warn' : hit ? 'dizzy' : 'lunge', side: -1, wx: D.wallL(ly), ly, t: u < 0.95 ? u : hit ? u - 1.62 : u - 0.95, x: hx, y: hy, a: hit ? 0.12 * Math.sin(u * 8) : 0, v: 0, jaw: hit ? 0.5 : u > 0.9 ? 1 : 0.3, mood: hit ? 'dizzy' : 'mad', f: 1, trail: P });
        [cx, cy, w] = [D.cl(y), y + 10, 940]; ok = pw22Whole(() => pw22Stage(v, 'diverope', st, cx, cy, w));
        if (ok) { const at = (x, y2) => [(x - cx) * v.W / w + 160, (y2 - cy) * v.W / w + 90]; if (u > 1.3 && !hit) v.label('Yoink!', ...at(b.x + 130, b.y + 60), 15 * v.ease.out(v.seg(u, 1.3, 1.5)), '#c8e4f0'); if (hit && u < 2.8) { const [X, Y] = at(hx + 150, ly - 40); if (u < 1.9) v.star(X, Y, 16 * v.seg(u, 1.62, 1.75), '#ffe9b0'); v.label('BONK!', X, Y - 24, 22 * v.ease.out(v.seg(u, 1.62, 1.85)), '#ffe0a0'); } }
      }
      st.jelly = J; pw22Blink(v, t, [cut], 7.6);
    },
  });
  // ----- END 22-2 Treasure Diver Rope preview -----
  //
  //
  //
  // ----- BEGIN 22-3 Shipwreck Lights preview -----
  // Through the dark hold with a cloud of glow fish; then two enormous eyes open over the ballroom, and Pip's fish flashes: EEK!
  let pw22w = null;
  pw22Card('Shipwreck Lights', {
    blurb: 'Pip carries the light, Bo works the claw. Somebody in this wreck steals lamps.',
    loop: 7.6, still: 5.3,
    draw(v, t) {
      const S = WRECK, st = pw22w || (pw22w = WRECK.fresh()), [a, b] = st.h, l = st.light, cut = 3, u = t < cut ? t : t - cut, wob = Math.sin(v.t * 1.7); let cx, cy, w, ok; st.t = v.t; st.stT = u; st.roll = wob * 0.012; st.flash = 0; st.bubble = null;
      const school = n => st.fish.forEach((f, i) => { if (i >= n) { f.st = 'jar'; return; } const q = i * 0.9 + v.t * 1.1, r = 62 + (i % 4) * 13; f.st = 'follow'; f.x = l.x + Math.cos(q) * r; f.y = l.y + Math.sin(q) * r * 0.72; f.vx = -Math.sin(q) * 60; f.vy = Math.cos(q) * 40; f.face = Math.sin(q) > 0 ? -1 : 1; });
      if (t < cut) { st.stage = 'hold'; st.sn.st = 'hide'; st.sn.eye = 0; for (const m of st.lamps) { m.on = m.room === 'hold' && m.x < 1240 + u * 150; m.k = m.on ? 1 : 0; } a.x = 1230 + u * 78; a.y = 2230 + wob * 16; b.x = a.x - 120; b.y = 2316 + Math.sin(v.t * 1.4) * 12; a.vx = b.vx = 78; a.face = b.face = 1; a.a = b.a = 0.1; l.x = a.x + 66; l.y = a.y - 8; l.r = 176; school(9); st.claw.x = b.x + 90; st.claw.y = b.y + 26 + wob * 10; [cx, cy, w] = [a.x + 40, 2264, 760]; ok = pw22Whole(() => pw22Stage(v, 'shipwreck', st, cx, cy, w)); }
      else {
        const fl = v.ease.out(v.seg(u, 1.7, 1.86)) * (1 - v.ease.inOut(v.seg(u, 3, 4.3))), eek = u > 1.75; st.stage = 'theft'; for (const m of st.lamps) { m.on = false; m.k = 0; } Object.assign(st.sn, { st: 'loom', x: 1280 + (eek ? Math.sin(v.t * 44) * 3 : 0), y: 1420, a: 0, eye: v.seg(u, 0.5, 0.9), t: u, mood: eek ? 'scared' : 'mad' });
        a.x = 1130; a.y = 1660 + wob * 12; b.x = 1450; b.y = 1690 - wob * 12; a.vx = b.vx = 0; a.face = 1; b.face = -1; a.a = b.a = 0; l.x = a.x + 64; l.y = a.y - 26; l.r = 150 + fl * 300; st.flash = fl; school(9); st.claw.x = b.x - 80; st.claw.y = b.y + 10; [cx, cy, w] = [1285, 1510, 900]; ok = pw22Whole(() => pw22Stage(v, 'shipwreck', st, cx, cy, w)); if (ok && eek && u < 3.2) v.label('EEK!', 232, 40 - v.seg(u, 1.75, 3.2) * 7, 22 * v.ease.out(v.seg(u, 1.75, 1.95)), '#e4d4f4');
      }
      pw22Blink(v, t, [cut], 7.6);
    },
  });
  // ----- END 22-3 Shipwreck Lights preview -----
  //
  //
  //
  // ----- BEGIN 22-4 Dolphin Race preview -----
  // Up out of the lagoon and over in a flip, through the gull's ring; a whale comes up right under them; and by night the jellies throw you.
  let pw22r = null;
  const pw22race = i => { const C = DOLF.course(i), one = k => ({ k, x: 0, y: 0, vx: 400, vy: 0, a: 0, sp: 420, air: false, airT: 0, spin: 0, star: 1.6 + k * 0.7, zoomT: 0, hot: 0, stun: 0, dizzy: 0, zapT: 0, beat: k, bend: 0, happy: 0, gulp: 0, inS: 0, trail: [] }); return { i, C, amp: C.Q.amp, wt: 3, rt: 9, live: true, swell: [], big: null, got: C.rings.map(() => [0, 0]), ate: new Uint8Array(C.snacks.length), dk: C.Q.dark || 0, flashT: 0, pod: [], pl: [one(0), one(1)] }; };
  pw22Card('Dolphin Race', {
    blurb: 'Dive, burst out of the water, flip and land nose first. Five wild seas.',
    loop: 8.4, still: 1.75,
    draw(v, t) {
      const F = DOLF, all = pw22r || (pw22r = [pw22race(0), pw22race(0), pw22race(3)]), cuts = [2.9, 5.6], part = t < cuts[0] ? 0 : t < cuts[1] ? 1 : 2, u = t - (part ? cuts[part - 1] : 0), st = all[part], [P, B] = st.pl; let cx, cy, w; st.wt = v.t + 3;
      // along a flight that begins at x0: how high, which way the nose points
      const at = (D, T) => { const q = D.path(T); D.x = q[0]; D.y = q[1]; D.air = D.y < F.SEA - 4; D.a = q[2]; D.beat = v.t * 11 + D.k * 2; }, ride = (D, f) => { D.path = f; at(D, u); D.trail = []; for (let i = 13; i > 0; i--) { const q = f(u - i * 0.035); D.trail.push([q[0] - 40, q[1]]); } D.vx = 420; const a = f(u - 0.02), b = f(u + 0.02); D.vy = (b[1] - a[1]) / 0.04; D.airT = D.air ? 0.4 : 0; D.happy = D.air ? 1 : 0; D.bend = D.air ? 0 : clamp(D.vy / 500, -0.6, 0.6); };
      const hop = (x0, v0, t0, T, h, deep, flip) => q => { const x = x0 + q * v0, k = (q - t0) / T; if (k < 0) { const e = Math.max(0, 1 + k * T / 1.1), y = F.SEA + 70 + Math.sin(e * 3.14) * deep - e * e * 74; return [x, y, e > 0 ? Math.atan2(Math.cos(e * 3.14) * deep * 2.8 - e * 134, v0) : 0]; } if (k > 1) return [x, F.SEA + Math.min(150, (k - 1) * T * 420) , Math.max(0.1, 0.9 - (k - 1) * 1.6)]; return [x, F.SEA - h * 4 * k * (1 - k), Math.atan((h * 4 * (2 * k - 1) / T) / v0) + (flip ? -6.283 * v.ease.inOut(v.seg(k, 0.12, 0.9)) : 0)]; };
      if (part === 0) { const r = st.C.rings.find(q => q.y < F.SEA - 100 && q.x > 3000), T = 1.35, v0 = 330, h = F.SEA - r.y, x0 = r.x - v0 * (0.95 + T / 2); ride(P, hop(x0, v0, 0.95, T, h, 120, true)); ride(B, hop(x0 - 210, v0, 1.15, 1.2, h * 0.72, 90, false)); st.got[r.id][0] = u > 0.95 + T / 2 ? u - 0.95 - T / 2 : 0; [cx, cy, w] = [P.x + 40, F.SEA - 84, 860]; }
      else if (part === 1) { const x0 = 5960; st.big = { kind: 'breach', x0, x: x0 + 40 + u * 170, y: F.SEA + 330 - Math.sin(v.seg(u, 0, 2.7) * 3.14) * 520, a: v.lerp(-1.05, 0.5, v.ease.inOut(v.seg(u, 0.2, 2.6))), u: v.lerp(-0.1, 1, v.seg(u, 0.1, 2.7)), t: u }; ride(P, hop(x0 + 170, 200, 0.5, 1.9, 300, 60, true)); ride(B, hop(x0 - 240, 210, 0.75, 1.5, 180, 60, false)); [cx, cy, w] = [x0 + 220 + u * 60, F.SEA - 110, 1040]; }
      else { const pad = st.C.things.find(q => q.k === 'pad'), v0 = 300, x0 = pad.x - v0 * 0.7, f = hop(pad.x, v0, 0, 1.75, 250, 0, false); ride(P, q => (q < 0.7 ? [x0 + q * v0, F.SEA - 150 * 4 * (q + 0.2) / 0.9 * (1 - (q + 0.2) / 0.9), Math.atan2(4 * 150 * (2 * (q + 0.2) / 0.9 - 1) / 0.9, v0)] : f(q - 0.7))); ride(B, q => [x0 - 40 + q * 270, F.SEA + 120 + Math.sin(q * 2) * 22, Math.cos(q * 2) * 0.16]); pad.bump = u > 0.7 ? Math.max(0, 1 - (u - 0.7) * 1.4) : 0; [cx, cy, w] = [P.x + 60, Math.min(F.SEA - 60, P.y + 130), 880]; }
      if (!pw22Whole(() => pw22Stage(v, 'dolphinrace', st, cx, cy, w))) return; const lab = (s, D, dy, a, b, size, col) => { if (u > a && u < b) v.label(s, clamp((D.x - cx) * v.W / w + 160, 60, 260), Math.max(20, (D.y - cy) * v.W / w + 90 + dy), size * v.ease.out(v.seg(u, a, a + 0.2)), col); };
      if (part === 0) lab('FLIP!', P, -34, 1.6, 2.5, 19, '#ffe0a0'); if (part === 1) lab('Whoa!', B, -30, 1, 2.1, 16, '#f4f4e2'); if (part === 2) lab('BOING!', P, -34, 0.75, 1.6, 18, '#f0c8dc');
      pw22Blink(v, t, cuts, 8.4);
    },
  });
  // ----- END 22-4 Dolphin Race preview -----
}
