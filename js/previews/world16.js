/* Pip & Bo - Level previews for World 16 Sugar Rush Factory (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw16. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // painted pictures for the cards, made once: any paint, or a whole backdrop from the levels' own scenes
  const pw16Pics = wipeable(new Map());
  function pw16Pic(key, w, h, paint) { let cv = pw16Pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * 3; cv.height = h * 3; const c = cv.getContext('2d'); c.scale(3, 3); CQ._pure(() => paint(c)); pw16Pics.set(key, cv); } return cv; }
  // the drawn backdrop behind part of a moving picture that is 960 px wide (x0..x1 in the level's own px)
  const pw16Back = v => (name, fl, x0 = -1e5, y0, x1 = 1e5) => { const a = Math.max(0, (x0 - Cam.x) * Cam.z), z = Math.min(960, (x1 - Cam.x) * Cam.z), up = clamp((fl + 120 - Cam.y - 540 / Cam.z) * 0.08, 0, 60); if (z <= a) return; ctx.save(); ctx.beginPath(); ctx.rect(a, 0, z - a, 540); ctx.clip(); ctx.scale(960 / v.W, 960 / v.W); v.scene(name, Cam.x * 0.06, { y: (up - 60) * v.W / 960 }); ctx.restore(); };
  // ----- BEGIN 16-1 Conveyor Belt Chaos preview -----
  // The real level, moved by hand: sweets fly at the ball and it rolls into the chocolate; out through the window with the
  // candyfloss behind; the last leap onto the stick at the fair.
  let pw16c = null;
  function pw16cRoll(v, t) {
    if (!pw16c) { pw16c = [cbeltFresh(2300), cbeltFresh(12400), cbeltFresh(24000)]; for (const s of pw16c) { s.pw = 1; s.t = 0; s.skin = s.b.skin; } ['stall', 'lamp', 'vane', 'bear', 'cone', 'sign', 'lamp'].forEach((k, i) => pw16c[2].skin.push({ k, c: 3, a: 0.8 + i * 0.86, z: (i * 0.37) % 1, l: 3, big: 1 })); }
    const part = t < 3 ? 0 : t < 5.9 ? 1 : 2, u = t - [0, 3, 5.9][part], st = pw16c[part], b = st.b, Q = st.q, C0 = st.C, A = v.t + 20, E = v.ease.inOut; let cam;
    const scene = pw16Back(v);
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
      if (part === 2 && u > 1.5) for (let i = 0; i < 6; i++) { const w = (u - 1.5 - i * 0.22) / 0.7; if (w > 0 && w < 1) v.sparkle([60, 262, 110, 236, 34, 292][i], [40, 34, 22, 66, 78, 88][i], w, ['#ff6a9a', '#ffd447', '#7fa8c0'][i % 3]); }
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
      v.scene('w16run', 60 + u * 0.35);       for (const [gx, gy, r, n, col, sp] of [[70, 30, 40, 14, '#b08a44', 0.5], [250, 62, 28, 10, '#7f8fa8', -0.72], [430, 20, 34, 12, '#a8606a', 0.6]]) { const x = ((gx - u * 0.7) % 520 + 520) % 520 - 90; pw16gPic('gear' + r, r * 4 + 12, r * 4 + 12, r * 2 + 6, r * 2 + 6, GMART.gear(r * 2, n, col))(ctx, x, gy, 0.5, t * sp); }
      // the rail and its truss
      ctx.lineJoin = 'round'; line(19, 'rgba(30,24,50,0.85)', 3.4); ctx.beginPath(); for (let i = 0; i < 40; i++) { const x = i * 9 - (u % 18) - 6; ctx.lineTo(x, pw16gY(x, u) + (i & 1 ? 19 : 5)); } ctx.strokeStyle = 'rgba(30,24,50,0.8)'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 1.2; ctx.stroke(); line(19, '#b08a4c', 1.6); line(3.6, '#4a2434', 8); line(3.6, '#a83c48', 6); line(3.6, '#f0e2c6', 6, [7, 7]); line(1.4, 'rgba(255,255,255,0.65)', 1.1);
      // the gumdrop they bounce off at 2.4 s, the arrows at 5.2 s
      const at = (tt, x) => x + (tt - t) * 150, dx = at(2.4, 200), ax = at(5.2, 214), hit = v.seg(t, 2.35, 2.75), sq = hit > 0 && hit < 1 ? Math.sin(hit * 9) * (1 - hit) : 0;
      if (dx > -30 && dx < 350) { ctx.save(); ctx.translate(dx, pw16gY(dx, u) + 1); ctx.scale(1 + sq * 0.3, 1 - sq * 0.4); pw16gPic('drop', 80, 60, 40, 46, GMART.gumdrop('#8fa05a'))(ctx, 0, 0, 0.52); ctx.restore(); }
      for (let i = 0; i < 4; i++) { const x = ax + i * 13; if (x < -20 || x > 340) continue; const y = pw16gY(x, u), a = Math.atan((pw16gY(x + 4, u) - y) / 4); ctx.save(); ctx.translate(x, y + 2); ctx.rotate(a); ctx.fillStyle = Math.floor(t * 9 - i) % 4 ? '#ffd23a' : '#ffffff'; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(1, -3); ctx.lineTo(6, 0); ctx.lineTo(1, 3); ctx.lineTo(-5, 3); ctx.lineTo(0, 0); ctx.fill(); ctx.restore(); }
      // where the two are: a bounce, then a dash off the screen and in again
      const hop = (t0, len, h) => { const k = v.seg(t, t0, t0 + len); return k > 0 && k < 1 ? 4 * h * k * (1 - k) : 0; }, dash = v.ease.in(v.seg(t, 5.25, 6.3)) * 190, come = (1 - v.ease.out(v.seg(t, 0, 0.8))) * 150, px = 158 + dash - come, bx = 200 + dash - come, jump = [hop(2.62, 1.15, 62), hop(2.38, 1.15, 62)];
      const gold = pw16gPic('gold', 40, 40, 20, 20, c => { CQ.ball(c, 0, 0, 13, '#d9ad3f'); gmachIcon(c, 'star', 0, 1, 6.5, '#fff6c8'); });
      for (let i = 0; i < 7; i++) { const k = (i + 0.5) / 7, tt = 2.38 + 1.15 * k, x = at(tt, 200), y = pw16gY(200, tt * 150) - 13 - 248 * k * (1 - k); if (t < tt - 0.03) gold(ctx, x, y + Math.sin(t * 4 + i), 0.46, Math.sin(t * 2 + i) * 0.3); else v.sparkle(x, y, v.seg(t, tt, tt + 0.4), '#ffe88a'); }
      for (let i = 0; i < 5; i++) { const tt = 0.9 + i * 0.16, x = at(tt, 200); if (t < tt) gold(ctx, x, pw16gY(200, tt * 150) - 12, 0.46, 0); }
      // the jawbreaker
      const near = v.lerp(-70, 78, v.ease.inOut(v.seg(t, 0.9, 2.2))) - 26 * v.seg(t, 2.6, 3.2) + 38 * v.ease.inOut(v.seg(t, 3.6, 5)) - 190 * v.ease.in(v.seg(t, 5.3, 6.6)), jy = pw16gY(near, u) - 45 - Math.abs(Math.sin(t * 7)) * 2 - hop(3.18, 0.55, 18); ctx.fillStyle = 'rgba(20,10,40,0.3)'; ctx.beginPath(); ctx.ellipse(near, pw16gY(near, u) + 1, 34, 3.4, 0, 0, 6.3); ctx.fill(); pw16gPic('jaw', 240, 240, 120, 120, GMART.jaw)(ctx, near, jy, 0.41, t * 3.2); pw16gPic('jawg', 240, 240, 120, 120, GMART.jawGloss)(ctx, near, jy, 0.41, 0);
      // Pip and Bo in their shells
      for (const [k, x] of [[0, px], [1, bx]]) { if (x > 350 || x < -30) continue; const y = pw16gY(x, u) - 13.5 - jump[k], air = jump[k] > 1, scared = t > 1.3 && t < 5.2; if (dash > 2) for (const d of [-7, 0, 7]) v.line(x - 16, y + d, x - 44 + Math.abs(d), y + d, k ? 'rgba(90,150,255,0.6)' : 'rgba(255,140,80,0.6)', 2); pw16gPic('sh' + k, 60, 60, 30, 30, GMART.shell(['#d9772e', '#4a80bd'][k], 0))(ctx, x, y, 0.58); ctx.save(); ctx.translate(x, y); ctx.rotate(air ? Math.sin(t * 8 + k) * 0.4 : 0.12); v.hero(k, 0, 9, { s: 0.62, face: 1, vx: air ? 0 : 200, walk: t * 4 + k * 0.5, shadow: false, mood: air || t > 5.2 ? 'joy' : scared ? 'scared' : null, pose: air ? 'cheer' : null }); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 11 + k); ctx.strokeStyle = PCOL[k]; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 12.5, i * 2.094 - 0.26, i * 2.094 + 0.26); ctx.stroke(); } ctx.restore(); pw16gPic('shf' + k, 60, 60, 30, 30, GMART.shell(['#d9772e', '#4a80bd'][k], 1))(ctx, x, y, 0.58); }
      if (t > 1.5 && t < 2.4) v.label('Roll!', 176, 62, 17, '#ffffff'); else if (t > 2.9 && t < 3.8) v.label('Boing!', 214, 30, 16, '#ffd22e'); else if (t > 5.3 && t < 6.2) v.label('Whoosh!', 170, 52, 17, '#ffd22e');
      const fade = Math.max(v.seg(t, 6.6, 7), 1 - v.seg(t, 0, 0.35)); if (fade > 0) { ctx.fillStyle = 'rgba(38,48,66,' + fade.toFixed(3) + ')'; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 16-2 Gumball Machine Puzzle preview -----
  //
  // ----- BEGIN 16-3 Chocolate River Raft preview -----
  // The real level, moved by hand: Bo hooks a treat bag in the grove, the shark bites while both run to the front, and the
  // raft sails off the Great Fudge Falls.
  let pw16r = null;
  function pw16rRide(v, t) {
    if (!pw16r) pw16r = [0, 1, 2].map(() => Object.assign(raftFresh(), { off: 1, burst: 1, sweets: 30 }));
    const part = t < 2.9 ? 0 : t < 5.9 ? 1 : 2, u = t - [0, 2.9, 5.9][part], st = pw16r[part], C0 = st.C, b = st.b, [p, o] = st.q, hk = st.hook, A = v.t + 12, E = v.ease.inOut; let cam; st.t = A;
    const float = (x, vx) => { b.x = x; b.v = vx; b.y = raftSurf(st, x, A) - 14; b.a = Math.atan2(raftSurf(st, x + 120, A) - raftSurf(st, x - 120, A), 240) * 0.9; }; for (const q of st.q) Object.assign(q, { stun: 0, safe: 0, sq: 0, on: true, h: 0, vx: 0, vh: 0, face: 1 });
    if (part === 0) { // the treat bag
      const bag = C0.O.find(q => q.k === 'bag'), hit = 1.5; float(bag.x - 330 + u * 150, 170); st.oar = Math.max(0, 1 - ((u * 1.4) % 1) * 2.2); p.lx = -52; o.lx = 44; bag.done = u > hit ? 1 : 0; if (!bag.done) bag.gone = undefined; st.sweets = u > hit + 0.7 ? 46 : 30; st.jar = u > hit + 0.7 ? Math.max(0, 1 - (u - hit - 0.7) * 3) : 0;
      const [hx, hy] = raftAt(b, 52, 30), k = u < hit ? v.seg(u, hit - 0.28, hit) : 1 - v.seg(u, hit, hit + 0.3), by = raftBase(C0, bag.x) - bag.h; hk.s = k > 0 ? 'out' : 'idle'; hk.x = v.lerp(hx, bag.x, k); hk.y = v.lerp(hy, by, k); st.bits = []; if (u > hit) for (let i = 0; i < 9; i++) { const w = v.seg(u, hit + i * 0.05, hit + 0.75 + i * 0.03); if (w < 1) { const [jx, jy] = raftAt(b, 6, 60); st.bits.push({ x: v.lerp(bag.x + (i - 4) * 16 * Math.sin(w * 3.14), jx, w * w), y: v.lerp(by, jy, w * w) - Math.sin(w * 3.14) * (50 + i % 3 * 26), c: i }); } }
      cam = { x: b.x + 90, y: b.y - 88, z: 1.24 }; }
    else if (part === 1) { // the bite
      const bite = 1.35, run = E(v.seg(u, 0.4, 1.1)); float(C0.lake + 900 + u * 24, 24); p.lx = v.lerp(-110, 66, run); o.lx = v.lerp(-40, 116, run); const go = run > 0.02 && run < 0.98; p.vx = o.vx = go ? 240 : 0; st.oar = 0; hk.s = 'idle'; const s = st.shark = st.shark || { n: 0, a: 0, open: 0, x: 0, y: 0 }; if (u < bite) { s.s = 'warn'; s.t = u; s.x = b.x - 250 - 200 * (1 - v.ease.out(v.seg(u, 0, 0.6))); s.y = raftSurf(st, s.x, A); } else { s.s = 'bite'; s.t = u - bite; }
      if (u > bite && u < bite + 1) b.a += Math.sin((u - bite) * 3.14) * -0.13; cam = { x: b.x - 30, y: b.y - 84, z: 1.16 }; }
    else { // over the falls
      const k = u / 2.6, x = C0.edge + 40 + k * 1080, y0 = raftBase(C0, C0.edge) - 40, y1 = raftBase(C0, C0.edge + 1120) - 20; b.fall = 1; b.v = 500; b.x = x; b.y = y0 + (y1 - y0) * k * k * 0.98 - 150 * 4 * k * (1 - k) * 0.6; b.a = v.lerp(-0.22, 0.2, k); st.oar = 0; for (const q of st.q) { q.on = false; q.h = 26 + 10 * Math.sin(u * 3 + q.k * 2); q.vh = 60; } p.lx = -46; o.lx = 52; st.shark = null; cam = { x: b.x + 90, y: b.y + 60, z: 0.86 }; }
    raftShow(st, cam, A, pw16Back(v)); return [part, u];
  }
  definePreview('Chocolate River Raft', {
    blurb: 'Ride a wafer raft down the wild chocolate river. Pip paddles, Bo hooks the treats, and something with teeth wants a bite!',
    loop: 8.4, still: 4.55,
    draw(v, t) {
      const c = v.ctx; c.save(); c.scale(v.W / 960, v.W / 960); const [part, u] = v.game(() => pw16rRide(v, t)); c.restore();
      if (part === 0 && u > 1.5 && u < 2.4) v.label('+5 sweets', 214, 30, 14 * v.ease.out(v.seg(u, 1.5, 1.7)), '#f3d27a'); if (part === 1 && u > 1.4 && u < 2.5) v.label('Chomp!', 78, 34, 20 * v.ease.out(v.seg(u, 1.4, 1.55)), '#f3d27a'); if (part === 2 && u > 0.4 && u < 2) v.label('Wheeeee!', 160, 30, 20 * v.ease.out(v.seg(u, 0.4, 0.6)), '#fbf0d8');
      const w = Math.max(1 - (8.4 - t) / 0.16, 1 - Math.abs(t - 2.9) / 0.14, 1 - Math.abs(t - 5.9) / 0.14, 0); if (w > 0) { c.fillStyle = `rgba(246,232,206,${Math.min(1, w)})`; c.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 16-3 Chocolate River Raft preview -----
  //
  // ----- BEGIN 16-4 Sprinkle Catch preview -----
  // The shop's hopper drops sweets into the baskets; both jump for the piñata, it bursts, and the big jars tip over. The
  // level's own paintings, half as large as in the game.
  definePreview('Sprinkle Catch', {
    blurb: 'Catch falling candy in your basket, burst the piñata and grab all you can when the giant jars tip over!',
    loop: 7, still: 4.35,
    draw(v, t) {
      const ctx = v.ctx, gy = 157, late = t > 5, K = SPRINKLE_LOOKS.plain, raw = f => c => CQ._pure(() => f(Quill.raw(c))), pic = (n, box, f, x, y, k, o) => v.pic(n, box, raw(f), x, y, k, o); v.scene('w16shop', 90 + 6 * Math.sin(t * 0.5)); ctx.fillStyle = K.veil; ctx.fillRect(0, 0, v.W, v.H);
      const sweet = (kind, x, y, k = 1, rot = 0) => { const [n, f] = typeof kind === 'number' ? ['ball' + kind, SPART.ball(kind)] : [kind, SPART[kind]]; pic(n, [-28, -32, 28, 18], f, x, y, 0.56 * k, { rot }); };
      // the columns with their jars, the girder between them
      const f = t - 5, tip = v.ease.out(v.seg(f, 0.05, 0.4)) * (1 - v.ease.inOut(v.seg(f, 1.6, 2))); for (const s of [1, -1]) { ctx.save(); ctx.translate(s > 0 ? 0 : v.W, 0); ctx.scale(s, 1); pic('col', [-20, -20, 65, 420], SPART.column(K, 1), 1, 6, 0.5); pic('cradle', [-6, -16, 74, 64], SPART.cradle(K), 1, 48, 0.5); pic('jar', [-52, -70, 52, 72], SPART.jar, 27, 48, 0.5, { rot: tip * 1.86 + (late ? Math.sin(t * 50) * 0.03 : 0) }); ctx.restore(); }
      const hit = [2.6, 3.25, 3.9], pop = t > hit[2], sw = t > 1.6 ? Math.sin((t - 1.6) * 5) * 0.25 : 0, u0 = v.ease.out(v.seg(t, 1.1, 1.7)), py0 = v.lerp(-30, 82, u0), px0 = 160 + sw * 34; if (t > 1.1 && !pop) { v.line(160, 14, px0, py0 - 14, '#2b1a18', 2.4); v.line(160, 14, px0, py0 - 14, '#c9a878', 1.4); }
      pic('girder', [0, -8, 700, 26], c => CQ.girder(c, -20, 12, 720, 12, 18, K.iron, 4), -15, 8, 0.5); const sx = v.lerp(84, 236, 0.5 + 0.5 * Math.sin(t * 1.7)); for (const d of [-6.5, 6.5]) pic('wheel', [-11, -11, 11, 11], SPART.wheel, sx + d, 5, 0.5, { rot: sx * 0.2 }); pic('trolley', [-24, -24, 24, 8], SPART.trolley(K), sx, 12, 0.5); pic('hopper', [-40, -10, 40, 66], SPART.hopper(0), sx, 13, 0.5, { rot: Math.sin(t * 24) * 0.06 });
      for (const x of [34, 226]) pic('table', [-14, -22, 134, 122], SPART.table(K, 120, 96), x, gy - 48, 0.5); pic('floor', [0, -14, 960, 66], SPART.tiles(K), -80, gy, 0.5);
      // the pig: down on its rope, two hits, then it bursts
      if (t > 1.1 && !pop) { const h = hit.some(q => t > q && t < q + 0.14) ? 1 : 0, hp = 4 - hit.filter(q => t > q).length; pic('pig' + hp, [-58, -48, 66, 48], SPART.pig(hp), px0, py0, 0.5 * (1 + h * 0.08), { rot: -sw + h * 0.2 }); }
      if (pop) { const u = t - hit[2]; for (let i = 0; i < 13; i++) { const a = -1.57 + (i - 6) * 0.21, x = 160 + Math.cos(a) * 120 * u + (i - 6) * 7 * u, y = 82 + Math.sin(a) * 110 * u + 190 * u * u; if (y < gy - 5) sweet(i === 6 ? 'gold' : i % 4 === 0 ? 'mint' : i % 7, x, y, 1, u * 5 + i); } if (u < 0.3) { ctx.fillStyle = `rgba(255,240,200,${0.7 - u * 2.3})`; ctx.beginPath(); ctx.arc(160, 82, 20 + u * 160, 0, 6.3); ctx.fill(); } }
      if (late) for (let i = 0; i < 34; i++) { const b = f - 0.4 - i * 0.045; if (b < 0) continue; const s = i & 1 ? 1 : -1, x = (s > 0 ? 58 : v.W - 58) + s * b * (30 + (i * 37) % 130), y = 58 + 26 * b + 78 * b * b; if (y < gy - 5) sweet(i % 7, x, y); }
      const jump = (a, k) => (t > a && t < a + 0.6 ? v.hop((t - a) / 0.6, k) : 0), px = t < 2.3 ? v.lerp(70, 146, v.ease.inOut(v.seg(t, 0.3, 2.1))) : v.lerp(146, 112, v.ease.inOut(v.seg(t, 4.2, 5.2))) + (late ? Math.sin(t * 5) * 16 : 0), bx = t < 3 ? v.lerp(252, 178, v.ease.inOut(v.seg(t, 0.6, 2.4))) : v.lerp(178, 214, v.ease.inOut(v.seg(t, 4.2, 5.2))) + (late ? Math.sin(t * 5 + 2) * 16 : 0), py = gy + jump(2.3, 32) + jump(3.6, 36), by = gy + jump(2.95, 34);
      const basket = (id, x, y, n) => { ctx.save(); ctx.translate(x, y - 24); ctx.rotate(Math.sin(t * 7 + id) * 0.05); for (let i = 0; i < Math.min(9, n); i++) { const r = i < 5 ? 0 : 1; sweet([0, 'mint', 3, 4, 'cupcake', 1, 2, 'gold', 5][i], (i - (r ? 6.5 : 2)) * 5.2, -10 - r * 5, 0.72, i); } pic('basket' + id, [-34, -24, 34, 8], SPART.basket(id, 44, 0), 0, 0, 0.66); ctx.restore(); };
      v.shadow(px, gy, 10); v.shadow(bx, gy, 10); v.hero(0, px, py, { s: 1, face: 1, mood: pop ? 'joy' : 'happy' }); v.hero(1, bx, by, { s: 1, face: -1, mood: pop ? 'joy' : 'happy' }); basket(0, px, py, t < 1 ? 2 : pop ? Math.floor(4 + (t - 3.9) * 3) : 4); basket(1, bx, by, t < 1.4 ? 1 : pop ? Math.floor(3 + (t - 3.9) * 3) : 3);
      if (t < 2) for (const [k, x, a] of [['mint', 92, 0], [3, 224, 0.4], ['cupcake', 180, 0.9]]) { const u = (t - a) / 1.1; if (u > 0 && u < 1) sweet(k, x, v.lerp(42, gy - 38, u), 1, k === 'cupcake' ? 0 : u * 3); }
      if (pop && t < 4.9) v.label('Candy everywhere!', 160, 56, 15, '#f3d27a'); if (t > 5.2) v.label('Gumball flood!', 160, 46, 17, '#f3d27a');
    },
  });
  // ----- END 16-4 Sprinkle Catch preview -----
  //
}
