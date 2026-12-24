/* Pip & Bo - Level previews for World 16 Sugar Rush Factory (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw16. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // painted pictures for the cards, made once: any paint, or a whole backdrop from the levels' own scenes
  const pw16Pics = wipeable(new Map());
  function pw16Pic(key, w, h, paint) { let cv = pw16Pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * 3; cv.height = h * 3; const c = cv.getContext('2d'); c.scale(3, 3); paint(c); pw16Pics.set(key, cv); } return cv; }
  function pw16Scene(name, wide = 1) { return pw16Pic('scene' + name + wide, 320 * wide, 180, c => { const S = SCENES[name]; c.scale(1 / 3, 1 / 3); for (let i = 0; i < wide; i++) { c.save(); c.translate(i * 960, 0); S.sky(c, 960, 540, Brush.rng(11)); c.restore(); } S.layers.forEach((L, i) => { const w = Math.round(960 * (L.w || 1.5)); L.paint(c, w, 540, Brush.rng(101 + i * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)); }); }); }
  // ----- BEGIN 16-1 Conveyor Belt Chaos preview -----
  // The real level, moved by hand: sweets fly at the ball and it rolls into the chocolate; out through the window with the
  // candyfloss behind; the last leap onto the stick at the fair.
  let pw16c = null;
  function pw16cRoll(v, t) {
    if (!pw16c) { pw16c = [cbeltFresh(2300), cbeltFresh(12400), cbeltFresh(24000)]; for (const s of pw16c) { s.pw = 1; s.t = 0; s.skin = s.b.skin; } ['stall', 'lamp', 'vane', 'bear', 'cone', 'sign', 'lamp'].forEach((k, i) => pw16c[2].skin.push({ k, c: 3, a: 0.8 + i * 0.86, z: (i * 0.37) % 1, l: 3, big: 1 })); }
    const part = t < 3 ? 0 : t < 5.9 ? 1 : 2, u = t - [0, 3, 5.9][part], st = pw16c[part], b = st.b, Q = st.q, C0 = st.C, A = v.t + 20, E = v.ease.inOut; let cam;
    const scene = (name, fl, x0, y0, x1) => { const a = Math.max(0, (x0 - Cam.x) * Cam.z), z = Math.min(960, (x1 - Cam.x) * Cam.z), up = clamp((fl + 120 - Cam.y - 540 / Cam.z) * 0.08, 0, 60); if (z <= a) return; ctx.save(); ctx.beginPath(); ctx.rect(a, 0, z - a, 540); ctx.clip(); ctx.drawImage(pw16Scene(name), 0, up - 60, 960, 660); ctx.restore(); };
    for (const q of Q) Object.assign(q, { joy: 0, sq: 0, stun: 0, safe: 0, sour: 0, fluff: 0, choc: 0, thr: 0, t: 9, face: 1, duck: false, h: 0, lvr: null }); b.sq = 0; b.air = false; st.fly = []; st.gi = 0;
    if (part === 0) { // feed it, and into the chocolate
      const x = 2342 + Math.min(u, 1.05) * 40 + Math.max(0, u - 1.05) * 178, on = x > CBELT.gate[0] + CBELT_COAT[0], n = Math.min(12, Math.floor(u * 7) + 1), k = on ? 1 : 0; if (b.layer !== k || b.shown !== n) { b.layer = b.coat = k; b.shown = n; b.dirty = 1; b.skin = on ? [] : st.skin.concat(Array.from({ length: n }, (_, i) => ({ k: CBELT_KIND[0][i & 1], c: i & 1, a: -1.1 - i * 0.42, z: (i * 0.61) % 1, l: 0 }))); } b.R = on ? 60 : 46 + n * 0.4; b.s = 'roll'; b.on = 0; b.x = x; b.y = 1340 - b.R; b.a = (x - 2342) / 50; st.full = u > 1.05; const p = (x - CBELT.gate[0] - 20) / 178; b.pour = !on && p > 0 ? A - p : 0; b.sq = on ? Math.sin((x - 2565) * 0.13) * 0.24 * Math.exp((2565 - x) * 0.02) : 0;
      Q.forEach((q, i) => { const at = [2215, 2262][i], left = [0, 1, 2, 3].filter(j => u < 0.2 + j * 0.3 + i * 0.15).length; Object.assign(q, { s: 'run', on: 4, x: at + Math.max(0, u - 1.4) * 120, y: 1340, vx: u > 1.4 ? 150 : 0, vy: 0, stack: Array(left).fill(CBELT_KIND[0][i]), joy: on ? 1 : 0 }); for (let j = 0; j < 4; j++) { const t0 = 0.2 + j * 0.3 + i * 0.15, w = (u - t0) / 0.28; if (w < 0 || w > 1) continue; if (w < 0.6) q.thr = 0.1; const X = q.x + (b.x - 40 - q.x) * w, Y = q.y - 60 + (b.y - q.y + 40) * w - 110 * w * (1 - w); st.fly.push({ k: CBELT_KIND[0][i], c: i, x0: q.x, y0: q.y - 60, x: X, y: Y, t: w, T: 1, a: w * 7 }); } });
      cam = { x: v.lerp(2370, 2500, E(v.seg(u, 0.8, 2.6))), y: 1218, z: 1.02 }; }
    else if (part === 1) { // through the window
      const s = C0.S.find(s => s.x0 === 12320 && s.x1 === 12980), x = 12520 + u * 400, fly = v.seg(u, 1.1, 2.3); b.s = fly > 0 ? 'fly' : 'roll'; b.R = 114; b.layer = 3; st.tv = 1; b.vx = 400; b.a = u * 3.6; b.on = fly > 0 ? null : s.id; const y0 = cbeltY(st, s, 12960) - b.R; b.x = fly > 0 ? v.lerp(12960, 13640, fly) : x; b.y = fly > 0 ? v.lerp(y0, 1006 - b.R, fly) - 90 * 4 * fly * (1 - fly) : cbeltY(st, s, x) - b.R; if (u > 2.3) { b.x = 13640 + (u - 2.3) * 390; b.y = 1006 - b.R; b.on = C0.S.find(s => s.k === 'roof').id; b.s = 'ride'; b.sq = Math.sin((u - 2.3) * 22) * 0.2 * Math.exp((2.3 - u) * 6); } st.ev = { turbo: 1, snap: 1, out: fly > 0 ? 1 : 0 }; st.floss = { x: Math.min(b.x, 13000) - 330 + Math.sin(u * 3) * 20, t: 9 };
      Q.forEach((q, i) => Object.assign(q, { s: 'ball', u: i ? 0.24 : -0.24, h: fly > 0 && fly < 1 ? Math.sin(fly * Math.PI) * 30 : 0, joy: fly > 0 ? 1 : 0, stack: [] })); for (const q of Q) { q.x = b.x + Math.sin(q.u) * (b.R + q.h); q.y = b.y - Math.cos(q.u) * (b.R + q.h); q.vy = -20; } cam = { x: b.x + v.lerp(110, 190, v.seg(u, 0.8, 1.8)), y: b.y + 20, z: 0.82 }; }
    else { // the biggest sweet in the world
      const S = C0.stick, k = v.seg(u, 0.1, 1.5), hit = u - 1.5; b.R = 148; b.layer = 3; b.on = null; b.s = hit > 0 ? 'done' : 'leap'; b.vx = 500; b.x = v.lerp(C0.end - 60, S.x, k); b.y = v.lerp(C0.endY - 190, S.y - b.R * 0.4, k) - 250 * 4 * k * (1 - k); b.a = 3.2 * k; b.sq = hit > 0 ? Math.sin(hit * 20) * 0.3 * Math.exp(-hit * 5) : 0; st.done = hit > 0 ? hit : 0; st.ev = { turbo: 1, out: 1 };
      Q.forEach((q, i) => { Object.assign(q, { s: 'ball', u: i ? 0.2 : -0.2, h: hit > 0 ? 0 : 12 + 10 * Math.sin(u * 6 + i), joy: 3, stack: [] }); q.x = b.x + Math.sin(q.u) * (b.R + q.h); q.y = b.y - Math.cos(q.u) * (b.R + q.h); }); cam = { x: v.lerp(b.x + 150, S.x, E(v.seg(u, 0.5, 1.7))), y: v.lerp(b.y + 40, S.y + 6, E(v.seg(u, 0.7, 1.7))), z: 0.7 }; }
    cbeltShow(st, cam, A, scene); return [part, u];
  }
  definePreview('Conveyor Belt Chaos', {
    blurb: 'Feed a rolling ball of toffee until it is the biggest sweet in the world, then ride it out of the window and over the roofs.',
    loop: 9.1, still: 1.5,
    draw(v, t) {
      const c = v.ctx; c.save(); c.scale(v.W / 960, v.W / 960); const [part, u] = v.game(() => pw16cRoll(v, t)); c.restore();
      if (part === 0 && u > 1.6 && u < 2.7) v.label('Chocolate!', 196, 46, 18 * v.ease.out(v.seg(u, 1.6, 1.8)), '#fff2f8');
      if (part === 1 && u > 1.05 && u < 2) { const k = v.ease.out(v.seg(u, 1.05, 1.25)); v.star(196, 58, 44 * k * (1 - v.seg(u, 1.5, 1.8)), '#ffd447'); v.label('Smash!', 196, 64, 24 * k, '#fff2f8'); }
      if (part === 2 && u > 1.5) for (let i = 0; i < 6; i++) { const w = (u - 1.5 - i * 0.22) / 0.7; if (w > 0 && w < 1) v.sparkle([60, 262, 110, 236, 34, 292][i], [40, 34, 22, 66, 78, 88][i], w, ['#ff6a9a', '#ffd447', '#7fd0ff'][i % 3]); }
      const w = Math.max(1 - (9.1 - t) / 0.16, 1 - Math.abs(t - 3) / 0.14, 1 - Math.abs(t - 5.9) / 0.14, 0); if (w > 0) { c.fillStyle = `rgba(255,242,232,${Math.min(1, w)})`; c.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 16-1 Conveyor Belt Chaos preview -----
  //
  // ----- BEGIN 16-2 Gumball Machine Puzzle preview -----
  // The marble run inside the machine: Pip and Bo roll in their candy shells with the jawbreaker behind them, bounce off a
  // gumdrop through the golden gumballs, and shoot away over the arrows. u is the way along the rail (hills every 320 px).
  const pw16gY = (x, u) => 116 + Math.sin((x + u) / 320 * 6.2832) * 13 + Math.sin((x + u) / 160 * 6.2832 + 0.8) * 3;
  const pw16gPic = (key, w, h, ox, oy, paint) => (ctx, x, y, k, rot = 0) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(pw16Pic('gm' + key, w, h, c => { c.translate(ox, oy); paint(c); }), -ox * k, -oy * k, w * k, h * k); ctx.restore(); };
  definePreview('Gumball Machine Puzzle', {
    blurb: 'Shrunk and shut in candy shells! Roll, hop and slam your way down through a giant gumball machine.',
    loop: 7, still: 3.05,
    draw(v, t) {
      const ctx = v.ctx, u = t * 150, line = (dy, col, w, dash) => { ctx.beginPath(); for (let x = -6; x <= 326; x += 4) ctx.lineTo(x, pw16gY(x, u) + dy); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = u - 6; } ctx.stroke(); ctx.setLineDash([]); };
      v.scene('w16run', 60 + u * 0.35); ctx.fillStyle = 'rgba(34,56,112,0.3)'; ctx.fillRect(0, 0, v.W, v.H);
      for (const [gx, gy, r, n, col, sp] of [[70, 30, 40, 14, '#e0a24a', 0.5], [250, 62, 28, 10, '#6f9fd8', -0.72], [430, 20, 34, 12, '#e8788a', 0.6]]) { const x = ((gx - u * 0.7) % 520 + 520) % 520 - 90; pw16gPic('gear' + r, r * 4 + 12, r * 4 + 12, r * 2 + 6, r * 2 + 6, GMART.gear(r * 2, n, col))(ctx, x, gy, 0.5, t * sp); }
      // the rail and its truss
      ctx.lineJoin = 'round'; line(19, 'rgba(30,24,50,0.85)', 3.4); ctx.beginPath(); for (let i = 0; i < 40; i++) { const x = i * 9 - (u % 18) - 6; ctx.lineTo(x, pw16gY(x, u) + (i & 1 ? 19 : 5)); } ctx.strokeStyle = 'rgba(30,24,50,0.8)'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#b8843c'; ctx.lineWidth = 1.2; ctx.stroke(); line(19, '#e0b060', 1.6); line(3.6, '#4a2434', 8); line(3.6, '#ff5f86', 6); line(3.6, '#fff4ea', 6, [7, 7]); line(1.4, 'rgba(255,255,255,0.65)', 1.1);
      // the gumdrop they bounce off at 2.4 s, the arrows at 5.2 s
      const at = (tt, x) => x + (tt - t) * 150, dx = at(2.4, 200), ax = at(5.2, 214), hit = v.seg(t, 2.35, 2.75), sq = hit > 0 && hit < 1 ? Math.sin(hit * 9) * (1 - hit) : 0;
      if (dx > -30 && dx < 350) { ctx.save(); ctx.translate(dx, pw16gY(dx, u) + 1); ctx.scale(1 + sq * 0.3, 1 - sq * 0.4); pw16gPic('drop', 80, 60, 40, 46, GMART.gumdrop('#4fce6a'))(ctx, 0, 0, 0.52); ctx.restore(); }
      for (let i = 0; i < 4; i++) { const x = ax + i * 13; if (x < -20 || x > 340) continue; const y = pw16gY(x, u), a = Math.atan((pw16gY(x + 4, u) - y) / 4); ctx.save(); ctx.translate(x, y + 2); ctx.rotate(a); ctx.fillStyle = Math.floor(t * 9 - i) % 4 ? '#ffd23a' : '#ffffff'; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(1, -3); ctx.lineTo(6, 0); ctx.lineTo(1, 3); ctx.lineTo(-5, 3); ctx.lineTo(0, 0); ctx.fill(); ctx.restore(); }
      // where the two are: a bounce, then a dash off the screen and in again
      const hop = (t0, len, h) => { const k = v.seg(t, t0, t0 + len); return k > 0 && k < 1 ? 4 * h * k * (1 - k) : 0; }, dash = v.ease.in(v.seg(t, 5.25, 6.3)) * 190, come = (1 - v.ease.out(v.seg(t, 0, 0.8))) * 150, px = 158 + dash - come, bx = 200 + dash - come, jump = [hop(2.62, 1.15, 62), hop(2.38, 1.15, 62)];
      const gold = pw16gPic('gold', 40, 40, 20, 20, c => { SW.ball(c, 0, 0, 13, '#ffcf3a'); gmachIcon(c, 'star', 0, 1, 6.5, '#fff6c8'); });
      for (let i = 0; i < 7; i++) { const k = (i + 0.5) / 7, tt = 2.38 + 1.15 * k, x = at(tt, 200), y = pw16gY(200, tt * 150) - 13 - 248 * k * (1 - k); if (t < tt - 0.03) gold(ctx, x, y + Math.sin(t * 4 + i), 0.46, Math.sin(t * 2 + i) * 0.3); else v.sparkle(x, y, v.seg(t, tt, tt + 0.4), '#ffe88a'); }
      for (let i = 0; i < 5; i++) { const tt = 0.9 + i * 0.16, x = at(tt, 200); if (t < tt) gold(ctx, x, pw16gY(200, tt * 150) - 12, 0.46, 0); }
      // the jawbreaker
      const near = v.lerp(-70, 78, v.ease.inOut(v.seg(t, 0.9, 2.2))) - 26 * v.seg(t, 2.6, 3.2) + 38 * v.ease.inOut(v.seg(t, 3.6, 5)) - 190 * v.ease.in(v.seg(t, 5.3, 6.6)), jy = pw16gY(near, u) - 45 - Math.abs(Math.sin(t * 7)) * 2 - hop(3.18, 0.55, 18); ctx.fillStyle = 'rgba(20,10,40,0.3)'; ctx.beginPath(); ctx.ellipse(near, pw16gY(near, u) + 1, 34, 3.4, 0, 0, 6.3); ctx.fill(); pw16gPic('jaw', 240, 240, 120, 120, GMART.jaw)(ctx, near, jy, 0.41, t * 3.2);
      // Pip and Bo in their shells
      for (const [k, x] of [[0, px], [1, bx]]) { if (x > 350 || x < -30) continue; const y = pw16gY(x, u) - 13.5 - jump[k], air = jump[k] > 1, scared = t > 1.3 && t < 5.2; if (dash > 2) for (const d of [-7, 0, 7]) v.line(x - 16, y + d, x - 44 + Math.abs(d), y + d, k ? 'rgba(90,150,255,0.6)' : 'rgba(255,140,80,0.6)', 2); pw16gPic('sh' + k, 60, 60, 30, 30, GMART.shell(PCOL[k], 0))(ctx, x, y, 0.58); ctx.save(); ctx.translate(x, y); ctx.rotate(air ? Math.sin(t * 8 + k) * 0.4 : 0.12); v.hero(k, 0, 9, { s: 0.62, face: 1, vx: air ? 0 : 200, walk: t * 4 + k * 0.5, shadow: false, mood: air || t > 5.2 ? 'joy' : scared ? 'scared' : null, pose: air ? 'cheer' : null }); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 11 + k); ctx.strokeStyle = PCOL[k]; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 12.5, i * 2.094 - 0.26, i * 2.094 + 0.26); ctx.stroke(); } ctx.restore(); pw16gPic('shf' + k, 60, 60, 30, 30, GMART.shell(PCOL[k], 1))(ctx, x, y, 0.58); }
      if (t > 1.5 && t < 2.4) v.label('Roll!', 176, 62, 17, '#ffffff'); else if (t > 2.9 && t < 3.8) v.label('Boing!', 214, 30, 16, '#ffd22e'); else if (t > 5.3 && t < 6.2) v.label('Whoosh!', 170, 52, 17, '#ffd22e');
      const fade = Math.max(v.seg(t, 6.6, 7), 1 - v.seg(t, 0, 0.35)); if (fade > 0) { ctx.fillStyle = 'rgba(40,60,120,' + fade.toFixed(3) + ')'; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 16-2 Gumball Machine Puzzle preview -----
  //
  // ----- BEGIN 16-3 Chocolate River Raft preview -----
  // The wafer raft on the chocolate rapids: Bo hooks a treat bag down, then the gummy shark bites the back of the deck
  // while both run to the front. u is the ride along the river, one screen of waves is 160 px.
  const pw16rY = (x, u) => 128 + Math.sin((x + u) / 160 * 6.2832) * 5 + Math.sin((x + u) / 80 * 6.2832 + 1) * 2;
  const pw16rSpr = (n, w, h, ox, oy, paint) => (ctx, x, y, s) => ctx.drawImage(pw16Pic('raft' + n, w, h, c => { c.translate(ox, oy); paint(c); }), x - ox * s, y - oy * s, w * s, h * s);
  const pw16rShark = open => pw16rSpr('shark' + open, 320, 230, 165, 130, c => raftSharkArt(c, open, 0.4));
  definePreview('Chocolate River Raft', {
    blurb: 'Ride a wafer raft down the wild chocolate river. Pip paddles, Bo hooks the treats, and something with teeth wants a bite!',
    loop: 8, still: 5.55,
    draw(v, t) {
      const ctx = v.ctx, u = t * 80, S = 0.44, bite = v.seg(t, 4.9, 6.5), up = bite <= 0 || bite >= 1 ? 0 : bite < 0.14 ? Math.sqrt(bite / 0.14) : bite < 0.62 ? 1 : 1 - (bite - 0.62) / 0.38;
      ctx.drawImage(pw16Scene('w16storm'), 0, 0, 320, 180);
      // the far bank slides by, then the river
      ctx.fillStyle = '#8a5a86'; ctx.beginPath(); ctx.moveTo(0, 180); for (let x = 0; x <= 320; x += 8) ctx.lineTo(x, 112 + Math.sin((x + u * 0.5) / 160 * 6.2832) * 3); ctx.lineTo(320, 180); ctx.fill();
      for (let i = 0; i < 5; i++) { const x = ((i * 90 - u * 0.5) % 450 + 450) % 450 - 60, k = i % 3; (k === 0 ? pw16rSpr('floss', 180, 200, 90, 190, RART.floss(0)) : k === 1 ? pw16rSpr('canes', 90, 160, 45, 150, RART.canes(0)) : pw16rSpr('lolly', 130, 230, 65, 220, RART.lollytree(1)))(ctx, x, 114, 0.4); }
      const river = (dy, col, lip) => { ctx.beginPath(); for (let x = 0; x <= 320; x += 5) ctx.lineTo(x, pw16rY(x, u) + dy); if (lip) { ctx.strokeStyle = lip; ctx.lineWidth = 1.8; ctx.stroke(); } ctx.lineTo(320, 180); ctx.lineTo(0, 180); ctx.fillStyle = col; ctx.fill(); };
      river(-2, '#7a4429', '#f2d3a4');
      const bx = 150, by = pw16rY(bx, u) - 4, a = Math.atan2(pw16rY(bx + 40, u) - pw16rY(bx - 40, u), 80) * 0.8 + up * 0.33;
      // the treat bag on its string, hooked at 2.6 s
      const bagX = 420 - u + 60, got = t > 2.6; if (!got && bagX < 340) { ctx.strokeStyle = '#7a3a52'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bagX, 0); ctx.lineTo(bagX, 40); ctx.stroke(); pw16rSpr('bag', 80, 80, 40, 40, RART.bag)(ctx, bagX, 48, 0.42); }
      // the shark: a fin behind the raft, then the bite
      if (t > 3.4 && up <= 0 && t < 5) { const fx = v.lerp(-20, 52, v.ease.inOut(v.seg(t, 3.4, 4.7))); ctx.fillStyle = '#7a1030'; ctx.beginPath(); ctx.moveTo(fx - 10, 130); ctx.quadraticCurveTo(fx - 4, 112, fx - 6, 106); ctx.quadraticCurveTo(fx + 8, 112, fx + 11, 130); ctx.fill(); ctx.fillStyle = '#f23a55'; ctx.beginPath(); ctx.moveTo(fx - 8, 130); ctx.quadraticCurveTo(fx - 2, 114, fx - 4, 109); ctx.quadraticCurveTo(fx + 6, 114, fx + 9, 130); ctx.fill(); }
      if (up > 0) { ctx.save(); ctx.translate(bx - 118 + up * 14, by + 58 - up * 78); ctx.rotate(-0.9 + up * 0.72); pw16rShark(bite < 0.12 ? 1 : 0)(ctx, 0, 0, S); ctx.restore(); }
      // the raft and its riders: they run to the front as the deck glows
      const run = v.ease.inOut(v.seg(t, 4.2, 4.85)) * (1 - v.ease.inOut(v.seg(t, 6.7, 7.5))), warn = t > 3.9 && t < 4.95, px = -26 + run * 52, box = 22 + run * 26, stroke = (t * 1.5) % 1;
      ctx.save(); ctx.translate(bx, by - up * 6); ctx.rotate(a); pw16rSpr('mast', 40, 160, 20, 150, RART.mast)(ctx, -44, 0, S); ctx.fillStyle = '#ff5f86'; ctx.beginPath(); ctx.moveTo(-43, -54); ctx.quadraticCurveTo(-51, -54 + Math.sin(t * 8) * 2, -60, -49 + Math.sin(t * 8 - 1) * 2); ctx.quadraticCurveTo(-51, -45 + Math.sin(t * 8) * 2, -43, -43); ctx.fill();
      pw16rSpr('jar', 70, 80, 35, 70, RART.jar)(ctx, 2, 0, S); for (let i = 0; i < 14 + (t > 3.1 ? 12 : 0); i++) { ctx.fillStyle = SW.GUM[(i * 3) % 7]; v.circle(-5 + (i % 5) * 3.4 + ((i / 5 | 0) & 1), -2.6 - (i / 5 | 0) * 3.2, 1.8); ctx.fill(); }
      if (warn) { const g = ctx.createLinearGradient(0, -30, 0, 2); g.addColorStop(0, 'rgba(255,60,80,0)'); g.addColorStop(1, 'rgba(255,60,80,' + (0.45 + 0.3 * Math.sin(t * 14)).toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(-66, -30, 60, 32); }
      pw16rSpr('deck', 330, 60, 165, 14, RART.raft)(ctx, 0, 0, S);
      const scared = t > 3.9 && t < 5.2, away = run > 0.02 && run < 0.98; v.hero(0, px, 0, { s: 0.78, face: 1, mood: scared ? 'scared' : t > 5.6 && t < 7 ? 'joy' : null, walk: away ? t * 3 : 0 }); v.hero(1, box, 0, { s: 0.78, face: 1, mood: scared ? 'scared' : t > 2.6 && t < 3.6 || t > 5.6 && t < 7 ? 'joy' : null, walk: away ? t * 3 : 0 });
      ctx.save(); ctx.translate(px + 8, -9); ctx.rotate(up > 0 ? 0.3 : -0.8 + stroke * 1.4); pw16rSpr('oar', 40, 130, 20, 60, RART.paddle)(ctx, 0, 0, 0.36); ctx.restore();
      const out = v.seg(t, 2.1, 2.6) * (1 - v.seg(t, 2.7, 3.1)); if (out <= 0) { ctx.save(); ctx.translate(box + 9, -9); ctx.rotate(0.25); pw16rSpr('cane', 50, 60, 16, 32, RART.cane)(ctx, 0, 0, 0.36); ctx.restore(); } ctx.restore();
      if (out > 0) { const hx = v.lerp(bx + box + 8, got ? bx + 60 : bagX, out), hy = v.lerp(by - 12, 46, out); ctx.strokeStyle = '#2a1424'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(bx + box + 8, by - 12); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = '#ff8fb4'; ctx.lineWidth = 0.9; ctx.stroke(); pw16rSpr('cane', 50, 60, 16, 32, RART.cane)(ctx, hx, hy, 0.36); }
      const pop = v.seg(t, 2.6, 3.3); if (pop > 0 && pop < 1) for (let i = 0; i < 10; i++) { const k = i / 10, x0 = 262 + (k - 0.5) * 30 - 62 * pop, q = (1 - pop) * 1; ctx.fillStyle = SW.GUM[i % 7]; v.circle(v.lerp(x0, bx + 4, pop * pop), v.lerp(48, by - 14, pop) - Math.sin(pop * 3.14) * (18 + (i % 3) * 9), 2.6); ctx.fill(); }
      river(8, '#5c2f1d', '#a5683c'); ctx.fillStyle = 'rgba(255,226,180,0.5)'; for (let i = 0; i < 7; i++) { const x = ((i * 53 - u) % 371 + 371) % 371 - 25; v.rr(x, pw16rY(x, u) + 14 + (i % 3) * 9, 16 + (i % 2) * 8, 1.8, 0.9); ctx.fill(); }
      if (up > 0 && bite < 0.35) for (let i = 0; i < 9; i++) { ctx.fillStyle = i & 1 ? '#8a5230' : '#e6b06a'; v.circle(74 + Math.cos(i * 1.9) * bite * 120, 112 - Math.abs(Math.sin(i * 1.9)) * 90 * bite + bite * bite * 260, 2.2); ctx.fill(); }
      if (t > 5.0 && t < 6.4) v.label('Chomp!', 78, 40, 17, '#ffd22e'); else if (t > 2.6 && t < 3.5) v.label('+5 sweets', 212, 34, 13, '#ffd22e');
      const fade = Math.max(v.seg(t, 7.7, 8), 0.7 * (1 - v.seg(t, 0, 0.2))); if (fade > 0) { ctx.fillStyle = 'rgba(242,170,170,' + fade.toFixed(3) + ')'; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 16-3 Chocolate River Raft preview -----
  //
  // ----- BEGIN 16-4 Sprinkle Catch preview -----
  // The shop's shaker drops sweets into the baskets; both jump for the piñata pig, it bursts, and the big jars tip over.
  definePreview('Sprinkle Catch', {
    blurb: 'Catch falling candy in your basket, burst the piñata and grab all you can when the giant jars tip over!',
    loop: 7, still: 4.35,
    draw(v, t) {
      const ctx = v.ctx, gy = 156, S = 1.1, late = t > 5;
      const back = pw16Scene(t < 3.6 ? 'w16shop' : 'w16shop'); ctx.drawImage(back, -6 - 4 * Math.sin(t * 0.5), 0, 336, 189);
      ctx.drawImage(pw16Pic('floor', 320, 30, c => { c.save(); c.scale(1 / 3, 1 / 3); c.translate(0, 12); const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#e8b877'); g.addColorStop(1, '#a86a34'); c.fillStyle = g; c.fillRect(0, 0, 960, 90); c.fillStyle = '#fff1dc'; c.fillRect(0, 42, 960, 9); SW.drip(c, -6, 966, -3, 32, '#ff8fbf', 5); const R = Brush.rng(3); for (let i = 0; i < 90; i++) SW.sprinkle(c, R(0, 960), R(2, 10), 11, R(-1, 1), R.pick(SW.SPR)); c.restore(); }), 0, gy - 4, 320, 30);
      ctx.drawImage(pw16Pic('rail', 320, 6, c => { c.fillStyle = '#5a1a30'; c.fillRect(0, 0, 320, 5); c.fillStyle = '#c0436a'; for (let x = 0; x < 320; x += 6) c.fillRect(x, 1, 3, 2.4); }), 0, 12, 320, 6);
      const candy = (kind, x, y, k = 1, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * 0.62, k * 0.62); ctx.drawImage(pw16Pic('c' + kind, 40, 40, c => { c.translate(20, 20); if (kind === 'mint') SW.lolly(c, 0, 0, 11, '#f0304a', '#ffffff', 0); else if (kind === 'cup') SW.cupcake(c, 0, 13, 26, '#ff9ccf', 3); else if (kind === 'gold') { c.fillStyle = '#ffdf6a'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 6, 0); c.lineTo(q * 19, -8); c.lineTo(q * 19, 8); c.fill(); } SW.ball(c, 0, 0, 11, '#ffbe1f'); } else SW.ball(c, 0, 0, 10, SW.GUM[kind]); }), -20, -20, 40, 40); ctx.restore(); };
      const basket = (id, x, y, n, tilt = 0) => { ctx.save(); ctx.translate(x, y - 27 * S); ctx.rotate(tilt); for (let i = 0; i < Math.min(9, n); i++) { const r = i < 5 ? 0 : 1; candy([0, 'mint', 3, 4, 'cup', 1, 2, 'gold', 5][i], (i - (r ? 6.5 : 2)) * 5.4, -9 - r * 5, 0.8); } ctx.fillStyle = '#a8703a'; ctx.beginPath(); ctx.moveTo(-15, -9); ctx.lineTo(15, -9); ctx.lineTo(11, 1); ctx.lineTo(-11, 1); ctx.fill(); ctx.fillStyle = '#d9a05b'; for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) ctx.fillRect(-12 + q * 4.2 + (r & 1) * 1.5, -8 + r * 3, 3, 2); ctx.fillStyle = PCOL[id]; v.rr(-16.5, -11.5, 33, 3.6, 1.8); ctx.fill(); ctx.restore(); };
      const sx = v.lerp(70, 250, 0.5 + 0.5 * Math.sin(t * 1.7)); ctx.save(); ctx.translate(sx, 15); ctx.rotate(Math.sin(t * 24) * 0.08); ctx.fillStyle = 'rgba(210,236,245,0.6)'; v.rr(-11, 0, 22, 17, 5); ctx.fill(); for (let i = 0; i < 16; i++) { ctx.fillStyle = SW.SPR[i % 7]; ctx.fillRect(-9 + (i * 5) % 17, 4 + (i * 3) % 11, 3.6, 1.6); } ctx.fillStyle = '#e4527f'; v.rr(-12, 16, 24, 6, 3); ctx.fill(); ctx.restore();
      // the pig: down on its rope, two hits, then it bursts
      const hit = [2.6, 3.25, 3.9], pop = t > hit[2], sw = t > 1.6 ? Math.sin((t - 1.6) * 5) * 0.25 : 0;
      if (t > 1.1 && !pop) { const u = v.ease.out(v.seg(t, 1.1, 1.7)), py = v.lerp(-20, 84, u), px = 160 + sw * 34; v.line(160, 14, px, py - 12, '#ffd873', 1.6); ctx.save(); ctx.translate(px, py); const h = hit.some(q => t > q && t < q + 0.14) ? 1 : 0; ctx.rotate(-sw + h * 0.2); ctx.scale(1 + h * 0.12, 1 - h * 0.12); ctx.drawImage(pw16Pic('pig', 72, 56, c => { c.translate(34, 28); c.fillStyle = '#a82a62'; for (const x of [-11, -3, 6, 13]) c.fillRect(x, 12, 5, 9); c.save(); c.beginPath(); c.ellipse(0, 0, 23, 17, 0, 0, 6.3); c.clip(); ['#ff5f9e', '#ffd23f', '#3fc8c0', '#ff8a4a', '#ff5f9e', '#ffd23f'].forEach((q, i) => { c.fillStyle = q; c.fillRect(-24, -18 + i * 6, 48, 7); c.fillStyle = 'rgba(80,10,50,0.25)'; for (let x = -24; x < 24; x += 4) c.fillRect(x, -15 + i * 6, 1, 4); }); c.restore(); c.fillStyle = '#c23a72'; c.beginPath(); c.moveTo(8, -13); c.lineTo(11, -24); c.lineTo(17, -13); c.fill(); c.fillStyle = '#ff9cc4'; c.beginPath(); c.ellipse(23, 0, 7.5, 6.5, 0, 0, 6.3); c.fill(); c.fillStyle = '#8f2456'; circleOn(c, 21.4, 0, 1.3); c.fill(); circleOn(c, 25.4, 0, 1.3); c.fill(); c.fillStyle = '#fff'; circleOn(c, 14, -5, 3.2); c.fill(); c.fillStyle = '#2c2038'; circleOn(c, 15, -5, 1.6); c.fill(); }), -36, -30, 72, 56); ctx.restore(); }
      if (pop) { const u = t - hit[2]; for (let i = 0; i < 13; i++) { const a = -1.57 + (i - 6) * 0.21, x = 160 + Math.cos(a) * 120 * u + (i - 6) * 7 * u, y = 84 + Math.sin(a) * 110 * u + 190 * u * u; if (y < gy - 5) candy(i === 6 ? 'gold' : i % 4 === 0 ? 'mint' : i % 7, x, y, 1, u * 5 + i); } if (u < 0.3) { ctx.fillStyle = `rgba(255,244,200,${0.7 - u * 2.3})`; ctx.beginPath(); ctx.arc(160, 84, 20 + u * 160, 0, 6.3); ctx.fill(); } if (u < 1) v.confetti(160, 80, u, 26); }
      // the flood of the last seconds
      if (late) { const u = t - 5, tip = v.ease.out(v.seg(u, 0.1, 0.5)); for (const s of [1, -1]) { ctx.save(); ctx.translate(s > 0 ? 0 : v.W, 0); ctx.scale(s, 1); ctx.translate(v.lerp(-40, 16, v.seg(u, 0, 0.3)), 52); ctx.rotate(tip * 1.9); ctx.drawImage(pw16Pic('jar', 46, 62, c => SW.jar(c, 23, 60, 40, 54, 'gum', 9, { lid: 0, fill: 0.9, label: 0 })), -23, -42, 46, 62); ctx.restore(); } for (let i = 0; i < 34; i++) { const b = u - 0.45 - i * 0.045; if (b < 0) continue; const s = i & 1 ? 1 : -1, x = (s > 0 ? 40 : v.W - 40) + s * b * (30 + (i * 37) % 130), y = 62 + 26 * b + 78 * b * b; if (y < gy - 5) candy(i % 7, x, y); } }
      const jump = (a, k) => (t > a && t < a + 0.6 ? v.hop((t - a) / 0.6, k) : 0), px = t < 2.3 ? v.lerp(70, 146, v.ease.inOut(v.seg(t, 0.3, 2.1))) : v.lerp(146, 112, v.ease.inOut(v.seg(t, 4.2, 5.2))) + (late ? Math.sin(t * 5) * 16 : 0), bx = t < 3 ? v.lerp(252, 178, v.ease.inOut(v.seg(t, 0.6, 2.4))) : v.lerp(178, 214, v.ease.inOut(v.seg(t, 4.2, 5.2))) + (late ? Math.sin(t * 5 + 2) * 16 : 0);
      const py = gy + jump(2.3, 30) + jump(3.6, 34), by = gy + jump(2.95, 32);
      v.shadow(px, gy, 11); v.shadow(bx, gy, 11); v.hero(0, px, py, { s: S, face: 1, mood: pop ? 'joy' : 'happy' }); v.hero(1, bx, by, { s: S, face: -1, mood: pop ? 'joy' : 'happy' });
      basket(0, px, py, t < 1 ? 2 : pop ? Math.floor(4 + (t - 3.9) * 3) : 4, Math.sin(t * 7) * 0.05); basket(1, bx, by, t < 1.4 ? 1 : pop ? Math.floor(3 + (t - 3.9) * 3) : 3, Math.sin(t * 7 + 1) * 0.05);
      if (t < 2) for (const [k, x, a] of [['mint', 92, 0], [3, 224, 0.4], ['cup', 180, 0.9]]) { const u = (t - a) / 1.1; if (u > 0 && u < 1) candy(k, x, v.lerp(38, gy - 40, u), 1, u * 3); }
      if (pop && t < 4.9) v.label('Candy everywhere!', 160, 60, 15, v.c.gold); if (t > 5.2) v.label('Gumball flood!', 160, 44, 17, v.c.gold);
    },
  });
  // ----- END 16-4 Sprinkle Catch preview -----
  //
}
