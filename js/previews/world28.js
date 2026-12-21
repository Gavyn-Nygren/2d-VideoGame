/* Pip & Bo - Level previews for World 28 Pyramid Sands (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw28. The whole file is skipped when the preview engine isn't loaded yet.
   Each level's preview sits between its own BEGIN/END lines (helpers pw28b = boulder run, pw28t = tomb torch,
   pw28s = sliding stones). */
'use strict';

if (typeof definePreview === 'function') {
  // a row of sandstone blocks (x, y, w, h), light or dark
  const pw28Blocks = (v, x, y, w, h, dark) => {
    const c = v.ctx;
    c.fillStyle = dark ? '#7a5434' : '#c99a5e'; c.fillRect(x, y, w, h);
    c.strokeStyle = dark ? 'rgba(40,22,10,0.45)' : 'rgba(110,70,30,0.35)'; c.lineWidth = 1;
    for (let r = 0; r * 14 < h; r++) {
      c.beginPath(); c.moveTo(x, y + r * 14); c.lineTo(x + w, y + r * 14); c.stroke();
      for (let k = (r % 2) * 14; k < w; k += 28) { c.beginPath(); c.moveTo(x + k, y + r * 14); c.lineTo(x + k, y + Math.min(h, r * 14 + 14)); c.stroke(); }
    }
    // a lit top and a shaded foot on each course, and the odd paler block
    c.fillStyle = 'rgba(255,240,200,0.12)'; for (let r = 0; r * 14 < h; r++) c.fillRect(x, y + r * 14 + 1, w, 1.5);
    c.fillStyle = 'rgba(60,30,10,0.12)'; for (let r = 0; r * 14 < h; r++) c.fillRect(x, y + r * 14 + 11, w, 2.5);
    for (let r = 0; r * 14 < h; r++) for (let k = (r % 2) * 14 - 28; k < w; k += 28) if ((r * 7 + k) % 5 === 0) { c.fillStyle = dark ? 'rgba(255,220,170,0.07)' : 'rgba(255,245,215,0.18)'; c.fillRect(x + Math.max(0, k) + 1, y + r * 14 + 1, 26, 12); }
  };

  // ----- BEGIN 28-1 Rolling Boulder Run preview -----
  // A tomb corridor. The giant boulder rumbles in from the left (dust, shaking screen). Bo yanks a lever and the stone
  // door ahead slides up; Pip smashes a rubble pile; both dash through and the boulder thunders behind. "RUN!"
  definePreview('Rolling Boulder Run', {
    blurb: 'A giant boulder is coming! Pull the levers, smash the rubble, and RUN!',
    loop: 5, still: 2.6,
    draw(v, t) {
      const c = v.ctx, e = v.ease, shake = t > 0.6 ? Math.sin(t * 47) * 1.4 : 0;
      c.save(); c.translate(shake, Math.cos(t * 39) * shake * 0.6);
      // walls, floor, ceiling and a glyph band
      pw28Blocks(v, -4, 0, 330, 150, true);
      c.fillStyle = 'rgba(255,214,140,0.16)'; c.fillRect(-4, 44, 330, 18);
      for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(255,220,150,0.35)'; c.lineWidth = 1.3; c.beginPath(); c.arc(16 + i * 38, 53, 4, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(24 + i * 38, 47); c.lineTo(30 + i * 38, 59); c.stroke(); }
      pw28Blocks(v, -4, 0, 330, 20, false);
      pw28Blocks(v, -4, 150, 330, 34, false);
      // torches
      for (const tx of [70, 250]) { c.fillStyle = '#5a3a1e'; c.fillRect(tx - 2, 82, 4, 14); const f = 1 + Math.sin(t * 20 + tx) * 0.15; c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(tx, 76, 4 * f, 8 * f, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff2a8'; c.beginPath(); c.ellipse(tx, 78, 2, 4, 0, 0, Math.PI * 2); c.fill(); }
      // the door Bo opens (slides up after the lever) and the rubble Pip smashes
      const pull = e.back(v.seg(t, 0.7, 1.0)), up = e.inOut(v.seg(t, 0.9, 1.6)) * 64;
      c.fillStyle = '#9a7048'; c.fillRect(214, 86 - up, 22, 64); c.strokeStyle = '#5a3a1e'; c.lineWidth = 1.5; c.strokeRect(214, 86 - up, 22, 64);
      c.fillStyle = '#5a3a1e'; c.fillRect(196, 120, 10, 30);
      const la = v.lerp(-0.6, 0.6, pull); v.line(201, 122, 201 + Math.sin(la) * 16, 122 - Math.cos(la) * 16, '#3a2a1a', 3); v.fillCircle(201 + Math.sin(la) * 16, 122 - Math.cos(la) * 16, 3.5, pull > 0.5 ? v.c.gold : '#ff5f6d');
      const smash = v.seg(t, 1.0, 1.25);
      if (smash < 1) for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#8a6a4a' : '#a58060'; c.beginPath(); c.arc(140 + (i % 3) * 9 + smash * (i - 2) * 30, 146 - Math.floor(i / 3) * 8 - smash * 30 * (1 + i % 2), 6, 0, Math.PI * 2); c.fill(); }
      else v.puff(146, 140, v.seg(t, 1.25, 1.8));
      // the heroes: Bo at the lever, Pip at the rubble, then both run right
      const run = e.in(v.seg(t, 1.6, 3.6));
      const bx = 188 + run * 160, px = 128 + run * 210, step = run > 0 ? Math.abs(Math.sin(t * 16)) * 3 : 0;
      v.hero(1, bx, 150 - step, { s: 0.8, mood: t < 1.6 ? 'grit' : 'wow', face: t < 1.0 ? 1 : 1 });
      v.hero(0, px, 150 - step, { s: 0.8, mood: t < 1.3 ? 'grit' : 'wow', sq: t > 1.0 && t < 1.2 ? 0.15 : 0 });
      if (t > 0.7 && t < 1.4) v.bubble('Pull!', 200, 74);
      if (t > 1.0 && t < 1.6) v.label('Smash!', 140, 110, 12, v.c.gold);
      // the boulder: rolls in from the left, faster and faster
      const bxr = -70 + e.in(v.seg(t, 0.2, 4.6)) * 380, rot = bxr / 36;
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(bxr, 152, 40, 5, 0, 0, Math.PI * 2); c.fill();
      c.save(); c.translate(bxr, 112); c.rotate(rot);
      c.fillStyle = '#9c7a58'; c.beginPath(); c.arc(0, 0, 40, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#5e4630'; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(70,50,30,0.6)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 14 + i * 6, i, i + 1.3); c.stroke(); }
      c.restore();
      for (let i = 0; i < 4; i++) v.line(bxr - 50 - i * 8, 90 + i * 14, bxr - 66 - i * 8, 90 + i * 14, 'rgba(255,230,190,0.5)', 2);
      v.puff(bxr - 30, 146, v.phase(t, 0.5));
      // falling grit from the ceiling
      for (let i = 0; i < 6; i++) { const k = v.phase(t + i * 0.37, 0.9); c.fillStyle = 'rgba(220,190,140,0.8)'; c.fillRect(30 + i * 52 + v.rand(i) * 20, 20 + k * 130, 2, 3); }
      c.restore();
      if (t > 0.3 && t < 1.2) v.label('RUN!', 160, 34, 22, '#ff5f6d');
    },
  });
  // ----- END 28-1 Rolling Boulder Run preview -----

  // ----- BEGIN 28-2 Tomb Torch Explorers preview -----
  // A pitch-dark tomb. Pip carries the torch; in its light a switch glows on the wall and spikes peek out of the
  // floor. Bo hops the trap, presses the switch, and the gate ahead grinds up with a sparkle.
  definePreview('Tomb Torch Explorers', {
    blurb: 'One carries the torch, the other finds the hidden switches. Watch for traps!',
    loop: 5.2, still: 3.4,
    draw(v, t) {
      const c = v.ctx, e = v.ease;
      pw28Blocks(v, 0, 0, 320, 180, true);
      pw28Blocks(v, 0, 150, 320, 30, false);
      // the switch, the spike trap, the gate
      const press = t > 2.6, open = e.inOut(v.seg(t, 2.8, 3.6));
      c.fillStyle = press ? v.c.gold : '#d9b46a'; v.rr(206, 104, 14, 14, 3); c.fill(); c.strokeStyle = '#5a3a1e'; c.lineWidth = 1.5; c.stroke();
      v.text('☥', 213, 111.5, 10, '#5a3a1e');
      c.fillStyle = '#d8d8e0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(134 + i * 8, 150); c.lineTo(138 + i * 8, 141); c.lineTo(142 + i * 8, 150); c.fill(); }
      c.fillStyle = '#6a4a2a'; c.fillRect(276, 86 - open * 62, 20, 64);
      c.strokeStyle = '#3a2412'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(276, 96 + k * 14 - open * 62); c.lineTo(296, 96 + k * 14 - open * 62); c.stroke(); }
      // Pip with the torch walks in; Bo follows, hops the spikes, presses the switch
      const px = v.lerp(40, 172, e.inOut(v.seg(t, 0, 1.8))), walk = t < 1.8 ? Math.abs(Math.sin(t * 12)) * 2 : 0;
      const bxk = v.seg(t, 0.4, 2.5), bx = v.lerp(14, 212, e.inOut(bxk)), hop = bx > 120 && bx < 160 ? -Math.sin((bx - 120) / 40 * Math.PI) * 22 : 0;
      v.hero(1, bx, 150 + hop - (bxk > 0 && bxk < 1 && !hop ? Math.abs(Math.sin(t * 13)) * 2 : 0), { s: 0.8, mood: press ? 'joy' : 'happy' });
      v.hero(0, px, 150 - walk, { s: 0.8, mood: 'happy' });
      const fx = px + 12, fy = 112, fl = 1 + Math.sin(t * 22) * 0.12;
      c.fillStyle = '#6a4424'; c.fillRect(fx - 1.5, fy, 3, 16);
      c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(fx, fy - 4, 4.5 * fl, 8 * fl, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff2a8'; c.beginPath(); c.ellipse(fx, fy - 2, 2, 4, 0, 0, Math.PI * 2); c.fill();
      // darkness with a warm hole around the torch
      const r = 78 + Math.sin(t * 9) * 3;
      c.save(); c.beginPath(); c.rect(0, 0, 320, 180); c.arc(fx, fy, r, 0, Math.PI * 2, true); c.fillStyle = 'rgba(8,4,2,0.93)'; c.fill(); c.restore();
      const g = c.createRadialGradient(fx, fy, r * 0.45, fx, fy, r);
      g.addColorStop(0, 'rgba(8,4,2,0)'); g.addColorStop(1, 'rgba(8,4,2,0.93)');
      c.fillStyle = g; c.beginPath(); c.arc(fx, fy, r + 0.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,170,60,0.08)'; c.beginPath(); c.arc(fx, fy, r * 0.8, 0, Math.PI * 2); c.fill();
      if (t > 1.2 && t < 2.2) v.bubble('A switch!', 210, 84);
      if (t > 2.6 && t < 3.4) v.label('Click!', 213, 92, 12, v.c.gold);
      if (open > 0.3) v.sparkle(286, 70, v.seg(t, 3.0, 4.0));
      if (t > 3.6) v.label('The gate opened!', 160, 30, 15, v.c.gold);
    },
  });
  // ----- END 28-2 Tomb Torch Explorers preview -----

  // ----- BEGIN 28-3 Sliding Stone Puzzle preview -----
  // The giant pharaoh's chamber: the pair pushes the big sun stone over its place in the floor, it sinks, and the stone
  // face opens its eyes, looks at them and smiles.
  definePreview('Sliding Stone Puzzle', {
    blurb: 'Push the carved stones home, bend the sunlight, outclimb the sand and wake the pharaoh.',
    loop: 6, still: 4.3,
    draw(v, t) {
      const c = v.ctx, e = v.ease, gy = 146, K = 0.42, S = 90 * K, sx = v.lerp(64, 116, e.inOut(v.seg(t, 0.5, 2.5))), sink = e.in(v.seg(t, 2.6, 3.1)), eye = e.out(v.seg(t, 3.3, 3.9)), smile = e.inOut(v.seg(t, 3.9, 4.5));
      v.pic('wall', [0, 0, 800, 460], q => { Brush.stones(q, 0, 0, 800, 460, '#6f4630', 5, { moss: 0, row: 34 }); const g = q.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, 'rgba(24,8,24,0.75)'); g.addColorStop(1, 'rgba(24,8,24,0.1)'); q.fillStyle = g; q.fillRect(0, 0, 800, 460); }, 0, -40, K);
      v.pic('colA', [-60, -360, 60, 8], q => P28.column(q, 0, 0, 340, 50, 3), 34, gy, K); v.pic('colB', [-60, -360, 60, 8], q => P28.column(q, 0, 0, 340, 50, 6), 300, gy, K);
      const fx = 218, fk = 0.36, fy = gy; v.pic('face', [-200, -490, 200, 8], SSPart.face, fx, fy, fk);
      for (const s of [-1, 1]) { const X = fx + s * 50 * fk, Y = fy - 240 * fk; c.fillStyle = '#4a2a20'; c.beginPath(); c.ellipse(X, Y, 11.5, 6.8, 0, 0, 6.3); c.fill(); if (eye > 0) { c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(X, Y, 11.5, 6.8 * eye, 0, 0, 6.3); c.fill(); c.save(); c.clip(); c.fillStyle = s < 0 ? '#f0912c' : '#3f8fd8'; v.circle(X - 4, Y + 2, 5); c.fill(); c.fillStyle = '#1a1020'; v.circle(X - 4, Y + 2, 2.5); c.fill(); c.restore(); v.glow(X, Y, 34, '#ffc45a', 0.4 * eye); } }
      c.strokeStyle = '#4a2418'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx - 13, fy - 44 - smile * 2); c.quadraticCurveTo(fx, fy - 45 + smile * 10, fx + 13, fy - 44 - smile * 2); c.stroke();
      // the floor with the stone's place
      v.pic('floor', [0, 0, 800, 90], q => { Brush.stones(q, 0, 0, 800, 90, '#c08a58', 9, { moss: 0, row: 30 }); q.fillStyle = '#ffe9b8'; q.fillRect(0, 0, 800, 5); }, 0, gy, K);
      const hx = 116; if (!sink) v.pic('slot', [-8, -6, 100, 104], q => SSPart.slot(q, 3, 'sun'), hx, gy, K);
      c.save(); if (sink > 0) { c.beginPath(); c.rect(0, 0, 320, gy + S); c.clip(); }
      v.pic(sink > 0.9 ? 'stL' : 'st', [-2, -2, 94, 94], q => SSPart.stone(q, 3, 'sun', sink > 0.9), sx, gy - S + sink * S, K); c.restore(); if (sink > 0.9) v.glow(hx + S / 2, gy + S / 2, 40, '#ffb040', 0.35 + 0.1 * Math.sin(t * 6));
      for (const x of [62, 138]) { c.fillStyle = '#5a3418'; c.fillRect(x - 1.5, 74, 3, 12); c.fillStyle = '#ff9a3a'; c.beginPath(); c.ellipse(x, 68, 4 + Math.sin(t * 13 + x) * 0.6, 8 + Math.sin(t * 17 + x), 0, 0, 6.3); c.fill(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.ellipse(x, 70, 2, 4.6, 0, 0, 6.3); c.fill(); v.glow(x, 70, 62, '#ff9a3a', 0.42 + 0.05 * Math.sin(t * 11 + x)); }
      const go = t > 0.5 && t < 2.5, cheer = t > 3.9, back = e.inOut(v.seg(t, 2.6, 3)) * -6, up = i => (cheer ? v.hop(v.phase(t, 0.7, i * 0.2), 10) : 0);
      const bx = (q, d) => v.lerp(q - 40, q, e.out(v.seg(t, 0, 0.45))) + d;
      v.hero(1, bx(sx - 9, back), gy + up(1), { s: 0.85, face: 1, mood: cheer ? 'joy' : go ? 'grit' : t > 3.1 ? 'wow' : 'happy' }); v.hero(0, bx(sx - 28, back), gy + up(0), { s: 0.85, face: 1, mood: cheer ? 'joy' : go ? 'grit' : t > 3.1 ? 'wow' : 'happy' });
      if (go) for (let i = 0; i < 3; i++) { const u = v.phase(t, 0.5, i * 0.17); c.fillStyle = `rgba(240,206,150,${0.5 * (1 - u)})`; v.circle(sx - u * 12, gy - 2 - u * 5, 2 + u * 3); c.fill(); }
      if (t > 1 && t < 2.3) v.bubble('Together!', sx - 8, gy - 34);
      if (sink > 0.9) v.sparkle(hx + S / 2, gy - 6, v.seg(t, 3.1, 4.2));
    },
  });
  // ----- END 28-3 Sliding Stone Puzzle preview -----

  // ----- BEGIN 28-4 Camel Race preview -----
  // Two camels over the dunes at dusk: Pip dives down one side and flies off the next, spits a date at Bo's camel, and
  // rides past while it can't see a thing.
  definePreview('Camel Race', {
    blurb: 'Dive down the dunes, fly off the tops and spit dates. First camel to the finish gate!',
    loop: 6, still: 3.1,
    draw(v, t) {
      const c = v.ctx, e = v.ease, K = 0.47, P = 240, S = t * 120, gy = X => 140 + 17 * Math.cos(X / P * 6.2832), m = X => -17 * 6.2832 / P * Math.sin(X / P * 6.2832), wrap = (x, w) => ((x % w) + w) % w;
      const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#4a3f8a'); g.addColorStop(0.42, '#b0609a'); g.addColorStop(0.7, '#f28a72'); g.addColorStop(1, '#ffc67e'); c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      v.fillCircle(236, 86, 19, '#ffe2a0'); v.glow(236, 86, 66, '#ffc070', 0.4);
      for (const [x, y, k] of [[30, 28, 1], [150, 18, 0.8], [272, 36, 1.1]]) { const X = wrap(x - t * 80 / 6 * 4, 320 + 0) - 0; for (const q of [X, X - 320]) { c.fillStyle = 'rgba(255,206,170,0.75)'; c.beginPath(); c.ellipse(q, y, 24 * k, 6 * k, 0, 0, 6.3); c.ellipse(q - 8 * k, y - 5 * k, 11 * k, 8 * k, 0, 0, 6.3); c.ellipse(q + 7 * k, y - 4 * k, 9 * k, 6 * k, 0, 0, 6.3); c.fill(); } }
      // far: pyramids and a palm grove going by slowly
      for (let i = -1; i < 3; i++) { const x = i * P - wrap(S / 3, P); for (const [dx, w, h] of [[60, 64, 78], [142, 40, 48]]) { c.fillStyle = '#e8a06c'; c.beginPath(); c.moveTo(x + dx - w, 140); c.lineTo(x + dx, 140 - h); c.lineTo(x + dx + w, 140); c.fill(); c.fillStyle = '#b8685c'; c.beginPath(); c.moveTo(x + dx - w, 140); c.lineTo(x + dx, 140 - h); c.lineTo(x + dx - w * 0.2, 140); c.fill(); c.fillStyle = '#ffe9b0'; c.beginPath(); c.moveTo(x + dx - w * 0.14, 140 - h * 0.86); c.lineTo(x + dx, 140 - h); c.lineTo(x + dx + w * 0.14, 140 - h * 0.86); c.fill(); } }
      for (let i = -1; i < 3; i++) { const x = i * P - wrap(S, P) + 30, y = gy(30) + 3; v.pic('cmPalms', [-150, -270, 150, 20], q => { for (const [dx, s, n] of [[-70, 170, 1], [10, 236, 2], [76, 140, 3]]) Brush.tree(q, dx, 12, s, { leaf: '#7f8a52', trunk: '#9a6b45' }, n, 'palm'); }, x, y, 0.3); if (i & 1) v.pic('cmStat', [-110, -220, 110, 20], q => P28.guardian(q, 0, 16, 200, { col: '#dcae72' }, 3), x + 160, gy(190) + 3, 0.3); }
      // the dunes
      const sand = c.createLinearGradient(0, 118, 0, 180); sand.addColorStop(0, '#ffcf8c'); sand.addColorStop(0.35, '#e89a5c'); sand.addColorStop(1, '#8a4048'); c.fillStyle = sand; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 320; x += 4) c.lineTo(x, gy(S + x)); c.lineTo(320, 180); c.fill();
      for (let x = 0; x < 320; x += 4) { const q = m(S + x); if (q < 0) { c.fillStyle = `rgba(122,52,66,${-q * 0.75})`; c.fillRect(x, gy(S + x + 2), 4.3, 60); } } c.strokeStyle = '#fff0c4'; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= 320; x += 4) c.lineTo(x, gy(S + x) + 0.6); c.stroke();
      for (const d of [14, 26, 40]) { c.strokeStyle = 'rgba(120,50,50,0.2)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= 320; x += 8) c.lineTo(x, 140 + (gy(S + x) - 140) * 0.7 + d); c.stroke(); }
      // the riders: over every second dune through the air
      const ride = (X, fly) => { const n = Math.floor((X - P / 2) / P), u = (X - P / 2) / P - n, top = gy(P / 2), L = 0.78; if (fly(n) && u < L) { const a = u / L, Y1 = gy(P / 2 + L * P); return { y: v.lerp(top, Y1, a) - Math.sin(a * 3.1416) * 44, r: v.lerp(-0.45, 0.5, a), air: 1, u, n }; } return { y: gy(X), r: Math.atan(m(X)), air: 0, u, n }; };
      const gain = e.inOut(v.seg(t, 3.0, 4.2)) * (1 - e.inOut(v.seg(t, 4.9, 6))), goo = t > 2.95 && t < 4.7, pX = 96 + gain * 112, bX = 198 - gain * 96, R = [ride(S + pX, n => ((n % 3) + 3) % 3 !== 2), ride(S + bX, n => ((n % 3) + 3) % 3 === 0)];
      for (const k of [1, 0]) { const q = R[k], x = k ? bX : pX, y = q.y + (k ? -1 : 6), dive = !q.air && m(S + x) > 0.12; c.fillStyle = 'rgba(80,30,50,0.28)'; c.beginPath(); c.ellipse(x - 4, gy(S + x) + (k ? 0 : 6), q.air ? 15 : 22, 3.4, Math.atan(m(S + x)), 0, 6.3); c.fill();
        c.save(); c.translate(x, y); c.rotate(q.r * 0.85); c.save(); c.scale(K, K); CMA.camel(c, k, { run: 1.05, air: q.air, dive, swim: false, neck: Math.sin(t * 7 + k) * 0.08, stun: false, goo: k && goo ? 1.4 : 0, spit: !k && t > 2.45 && t < 2.8, kick: false, eat: 0, squash: 0, leg: t * 6.2832 * 2 + k }); c.restore(); v.hero(k, -2, -36 + (dive ? 6 : 0), { s: 0.62, mood: k && goo ? 'wow' : !k && (q.air || gain > 0.2) ? 'joy' : 'happy' }); c.restore();
        if (!q.air && q.u > 0.78 && q.u < 0.98) for (let i = 0; i < 4; i++) { const a = (q.u - 0.78) * 5; c.fillStyle = `rgba(255,226,170,${0.6 * (1 - a)})`; v.circle(x - 10 - i * 8 * a, y - 2 - i * 3 * a, 2 + a * 4); c.fill(); } }
      if (t > 2.6 && t < 2.95) { const u = v.seg(t, 2.6, 2.95), x0 = pX + 32, y0 = R[0].y - 38, x = v.lerp(x0, bX + 26, u), y = v.lerp(y0, R[1].y - 36, u) - Math.sin(u * 3.14) * 12; c.fillStyle = '#5a7022'; v.circle(x, y, 5); c.fill(); c.fillStyle = '#c8e070'; v.circle(x + 1, y - 1, 3.4); c.fill(); }
      if (t > 2.95 && t < 3.9) v.label('Ptui!', bX + 26, R[1].y - 62, 15, '#d8f0a0');
      const land = R[0].u - 0.78; if (!R[0].air && land > 0 && land < 0.2 && t > 0.3) v.label('Perfect!', pX - 34, R[0].y - 52, 14, v.c.gold);
    },
  });
  // ----- END 28-4 Camel Race preview -----
}
