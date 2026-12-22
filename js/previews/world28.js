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
  // Three pictures, drawn by the level itself (its halls, its egg and its boulder): Bo pulls the lever and Pip throws the
  // egg over a floor that falls away, the boulder grows legs, and the coffin ride with the beetle right behind.
  let pw28bC = null;
  const pw28bRun = (v, st, x, y, K, fn) => { const lamp = Lumen.lamp; Lumen.lamp = () => {}; try { v.game(() => { ctx.save(); ctx.scale(K, K); ctx.translate(-x, -y); fn(MODES.boulderrun, { x, y, w: v.W / K, h: v.H / K }); ctx.restore(); }); } finally { Lumen.lamp = lamp; } };
  const pw28bStones = (M, x, y, u, n, dir) => { for (let i = 0; i < n; i++) { const a = -0.4 - (i * 0.618 % 1) * 2, s = 170 + (i * 67) % 260, X = x + (Math.cos(a) * s + dir * 190) * u, Y = Math.min(y - 7, y - 90 + Math.sin(a) * s * 1.5 * u + 620 * u * u), r = 8 + i % 4 * 4; ctx.save(); ctx.translate(X, Y); ctx.rotate(i + u * 8 * dir); ctx.fillStyle = '#5a2a20'; ctx.fillRect(-r, -r * 0.8, r * 2, r * 1.6); ctx.fillStyle = i % 2 ? '#e8bc80' : '#c0834e'; ctx.fillRect(-r + 2, -r * 0.8 + 2, r * 2 - 4, r * 1.6 - 4); ctx.restore(); } };
  definePreview('Rolling Boulder Run', {
    blurb: 'Grab the golden egg and RUN! A giant boulder wants it back.',
    loop: 10.2, still: 2.42,
    draw(v, t) {
      const e = v.ease, S = (a, b) => v.seg(t, a, b), c = pw28bC || (pw28bC = brBuild()), K = 0.5, hs = 1.45, up5 = [[-9, -33], [9, -33]]; v.t = t;
      if (t < 3.9) {
        // the long hall: the door goes up, the egg flies over the falling floor, the boulder comes through the wall
        const F = 1000, hit = 2.15, run = Math.max(0, t - 1.25) * 262, px = Math.min(3040, 2790 + t * 330) + run, bx = t < 1.15 ? 2925 : 2925 + (t - 1.15) * 268, camX = v.lerp(2640, 3150, e.inOut(S(0.9, 3.7))), sh = S(1.2, 2.1) * 3 + Math.max(0, 1 - Math.abs(t - hit) * 4) * 9, camY = F - 298 + Math.sin(t * 61) * sh * 0.5, X = t < hit ? 2300 + t * 318 : 2984 + (t - hit) * 262, thr = S(1.95, 2.6);
        const door = c.T.find(q => q.kind === 'door' && q.part === 2), L = door.lever, J = S(2.36, 3.0) * (1 - S(2.999, 3)), jy = Math.sin(J * 3.1416) * 96, J2 = S(2.62, 3.24) * (1 - S(3.239, 3.24)), jy2 = Math.sin(J2 * 3.1416) * 90; L.k = e.out(S(0.35, 0.75)); door.up = e.inOut(S(0.6, 1.25)); door.gone = t > hit; const st = { pv: true, part: 2, c, H: [{ x: px }, { x: bx }] };
        v.scene('brhall', (camX - 2640) * K * 0.9 + 60, { y: -6 });
        pw28bRun(v, st, camX + Math.sin(t * 47) * sh, camY, K, (M, V) => {
          M.gateArt(st, door, t); for (const s of c.S) if (s.part === 2 && s.y0 === F && s.x1 > V.x && s.x0 < V.x + V.w && s.kind !== 'ledge') { if (s.kind !== 'crumb') { M.floorArt(s, V); continue; } const w = Math.max(0, t - 2.5 - (s.x0 - 3303) / 92 * 0.2), y = s.y0; s.sk = w > 0 && w < 0.3 ? w : 0; ctx.save(); ctx.translate(0, w > 0.3 ? 900 * (w - 0.3) ** 2 : 0); M.crumbArt(s, t); ctx.restore(); } M.leverArt(st, L, t);
          const B = { x: X, y: F - BRR.r - Math.sin(S(2.95, 3.9) * 3.1416) * 60, a: X / BRR.r, d: 1, eyes: 1, mood: 'mad', m: 'roll' }; M.ballArt(st, B, t); if (t > hit) pw28bStones(M, 3123, F, t - hit, 16, 1);
          v.hero(1, bx, F - jy2, { s: hs, face: 1, vx: t < 1.15 ? 0 : 290, air: jy2 > 2, mood: t < 1.15 ? 'fierce' : 'scared', hands: t < 0.95 ? [[clamp((L.x + Math.sin(-0.62 + L.k * 1.3) * 40 - bx) / 1.3, -16, 16), -20], [clamp((L.x + Math.sin(-0.62 + L.k * 1.3) * 40 - bx) / 1.3 + 4, -16, 16), -22]] : thr >= 1 ? up5 : null, shadow: false });
          v.hero(0, px, F - jy, { s: hs, face: 1, vx: t > 0.76 && t < 1.25 ? 0 : 290, air: jy > 2, mood: t < 1.25 ? 'happy' : 'scared', hands: thr <= 0 ? up5 : null, shadow: false });
          const ex = v.lerp(px, bx, thr), ey = F - 57 - (thr < 1 ? jy * (1 - thr) : 0) - jy2 * thr - Math.sin(thr * 3.1416) * 90; M.eggArt(ex, ey, thr > 0 && thr < 1 ? thr * 6.28 : 0, 1, t); });
        if (t > 1.2 && t < 2.1) v.label('RUN!', 160, 46 + Math.sin(t * 30) * 1.5, 30, '#ffb84a'); if (t > hit && t < hit + 0.6) { v.label('CRASH!', Math.max(64, (3123 - camX) * K), 40, 24, '#ffe0a0'); v.puff((3123 - camX) * K, 134, v.seg(t, hit, hit + 0.6)); } if (t > 0.45 && t < 1.1) v.label('Pull!', (L.x - camX) * K, 84, 12, '#a8d4ff');
      } else if (t < 6.7) {
        // the old tombs: the boulder has legs, and the mummy runs too
        const u = t - 3.9, F = c.tomb.y, wake = 1.15, k = Math.max(0, u - wake), cx = 8092 - Math.min(u, wake) * 10 - k * k * 40 - k * 175, camX = cx - 452, camY = F - 298 + (k > 0 ? Math.sin(t * 50) * 1.6 : 0), hx = cx - 262 - S(4.9, 6.6) * 46 + Math.min(u, wake) * 10, st = { pv: true, part: 4, c: Object.assign({}, c, { foot: { y: F } }), H: [{ x: hx }, { x: hx }] }, turn = u < 0.9;
        const B = { x: cx, y: F - BRR.r, a: -1.2, d: -1, eyes: 1, jaw: k > 0 ? 0.35 : 0, mood: 'mad', legs: Math.min(6, Math.floor(u / 0.14)), open: v.seg(u, 0.9, wake), m: u < wake ? 'wake' : 'crawl', walk: (8092 - cx) * 1.25 }; v.scene('brtombs', 700 + (cx - 8092) * K * 0.5, { y: -4 });
        const mx = 7990 - Math.max(0, u - 0.75) * 330;
        pw28bRun(v, st, camX, camY, K, (M, V) => {
          for (const q of c.T) if (q.kind === 'coffin' && q.part === 4 && q.x > V.x - 80 && q.x < V.x + V.w + 80) M.coffinArt(st, Object.assign({}, q, { st: 0, mum: false }), t); for (const s of c.S) if (s.part === 4 && s.kind === 'floor' && s.x1 > V.x && s.x0 < V.x + V.w) M.floorArt(s, V);
          if (u < wake) B.y -= Math.max(0, Math.sin(v.seg(u, 0.15, 0.9) * 3.1416)) * 12; else B.y = F - 96; M.beast({ B, c: st.c }, t);
          if (u > 0.75) M.mummyArt({ x: mx, y: F, d: -1, s: 0.95, vy: 0, t: 1, id: 3 }, t);
          const wx = u < 0.95 ? 0 : 240; for (const [id, dx] of [[0, 0], [1, -58]]) v.hero(id, hx + dx, F, { s: hs, face: turn ? 1 : -1, vx: wx, air: false, mood: u > 0.4 ? 'scared' : 'happy', hands: id ? up5 : null, shadow: false }); M.eggArt(hx - 58, F - 57, 0, 1, t); });
        if (u > 0.35 && u < 1.3) v.label('It has LEGS?!', 116, 50, 20, '#d8ffb0'); if (u > 1.4 && u < 2.1) v.label('Eeek!', (mx - camX) * K, 100, 13, '#fff4d0');
      } else {
        // the coffin ride: both hop together over the gap, then duck, with the beetle right behind
        const u = t - 6.7, x = 8600 + u * 372, T = X => c.track(X), arc = (X, a, b, h) => (X > a && X < b ? Math.sin((X - a) / (b - a) * 3.1416) * h : 0), hy = arc(x, 8750, 9235, 150), y = T(x) - hy, slope = Math.atan((T(x + 20) - T(x - 20)) / 40), air = hy > 1, rot = slope + (air ? (x < 8992 ? -0.24 : 0.2) * Math.min(1, hy / 70) : 0), low = x > 9560 && x < 9790, S1 = { x, y, rot, m: 'ride', t: 0 }, camX = x - 330, camY = T(x + 70) - 214 - hy * 0.72;
        const st = { pv: true, part: 6, c, sl: S1, H: [] }, bX = x - 292 + Math.sin(u * 3) * 12, bJ = arc(bX, 8740, 9260, 170), B = { x: bX, y: T(bX) - 96 - bJ, rot: Math.atan((T(bX + 60) - T(bX - 60)) / 120), d: 1, eyes: 1, jaw: 0.3 + 0.4 * Math.max(0, Math.sin(u * 5)), mood: 'mad', m: 'crawl', walk: bX * 1.2 }, C1 = Math.cos(rot), S0 = Math.sin(rot); v.scene('brcaves', 300 + u * 90, { y: -2 });
        pw28bRun(v, st, camX, camY, K, (M, V) => { M.railway(st, V, t); M.beast({ B, c }, t); M.sledArt(S1, t, 0); for (const [id, f] of [[1, 4], [0, -46]]) { ctx.save(); ctx.translate(x + f * C1 + 21 * S0, y + f * S0 - 21 * C1 + (low ? 5 : 0)); ctx.rotate(rot); if (low) ctx.scale(1, 0.62); v.hero(id, 0, 0, { s: hs, face: 1, pose: 'sit', vx: 0, air: false, mood: low ? 'fierce' : air ? 'wow' : 'happy', hands: air ? [[-13, -29], [13, -29]] : null, shadow: false }); ctx.restore(); } M.eggArt(x + S0 * 36 + 46 * C1, y - 38 + 46 * S0, rot, 1, t); M.sledArt(S1, t, 1); });
        if (air && x < 9150) v.label('BIG HOP!', 196, 158, 26, '#ffd86a'); if (low) v.label('Duck!', (x - camX) * K, 62, 15, '#a8d4ff');
      }
    },
  });
  // ----- END 28-1 Rolling Boulder Run preview -----

  // ----- BEGIN 28-2 Tomb Torch Explorers preview -----
  // The royal bedroom: Pip's torch finds a sleeping king in the dark, a flame lights the big bowl, the king stands up and roars, and Bo drops the stone on him.
  // Painted by the level's own painters (TOMB in js/levels/world28/tomb-art.js).
  definePreview('Tomb Torch Explorers', {
    blurb: 'Pip carries the fire, Bo finds the traps. And shhh: a king sleeps down here!',
    loop: 6, still: 3.25,
    draw(v, t) {
      const T = TOMB, A = SPOOK.patch, TAU = Math.PI * 2, u = v.phase(t, 6) * 6, L = q => Math.min(1, Math.max(0, q)), E = q => q * q * (3 - 2 * q), mix = (a, b, q) => a + (b - a) * q, X0 = 4960, FY = 1700;
      v.game(() => {
        ctx.save(); ctx.scale(v.W / 1100, v.W / 1100); ctx.beginPath(); ctx.rect(0, 0, 1100, 620); ctx.clip(); const put = (k, x, y, b, fn, q) => A.put('pvt' + k, x, y, b, fn, q || 0.62), sx = x => (x - X0) * W / 1100, sy = y => (y - FY + 540) * W / 1100;
        const lit = L((u - 1.62) / 0.25), up = E(L((u - 2.1) / 0.7)), roar = u > 2.75 && u < 3.9, drop = L((u - 4.02) / 0.16), flat = u > 4.18, shake = flat ? L(1 - (u - 4.18) / 0.4) * 9 : roar ? 2.4 : 0, night = 1 - L((u - 5.7) / 0.3), bx = 5430;
        ctx.save(); ctx.translate(-X0 + Math.sin(t * 70) * shake, 540 - FY + Math.cos(t * 83) * shake);
        put('wall', 0, 0, [X0 - 20, FY - 560, X0 + 1130, FY + 3], c => T.wall(c, X0 - 20, X0 + 1130, T.ZONES[3])); put('col', 5000, FY, [-90, -630, 90, 6], c => T.column(c, 620, 80, 0, 'room')); put('col2', 5700, FY, [-90, -630, 90, 6], c => T.column(c, 620, 80, 2, 'room')); put('gi', 5890, FY, [-190, -500, 190, 8], c => T.colossus(c, 430, 'bird', 'room'));
        put('bed', bx, FY, [-264, -224, 250, 8], c => T.bed(c)); put('g1', 5170, FY, [-90, -110, 90, 8], c => T.gold(c, 150, 70, 2)); put('g2', 5670, FY, [-160, -150, 160, 8], c => T.gold(c, 270, 100, 3)); put('bowl', 5810, FY, [-42, -140, 42, 6], c => T.bowl(c)); put('fl', 0, 0, [X0 - 20, FY - 14, X0 + 1130, FY + 90], c => T.floor(c, X0 - 40, X0 + 1140, FY, 'room', 200));
        // the king: asleep, up, roaring, flat
        const ky = mix(FY - 172, FY, up) - Math.sin(up * Math.PI) * 60, sq = flat ? (u < 5.2 ? 1 : Math.max(0, 1 - (u - 5.2) * 6)) : 0; A.at(mix(bx + 165, bx + 30, up), ky, () => T.pharaoh(0, 0, t, { mood: up <= 0 ? 'sleep' : flat ? 'hurt' : roar ? 'roar' : 'look', arm: roar ? 0.9 : 0.04, arm2: roar ? 0.9 : 0.05, look: 1, squash: sq }), mix(-Math.PI / 2, 0, up));
        if (up <= 0) for (let i = 0; i < 2; i++) { const q = (t / 1.5 + i / 2) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(q * Math.PI); T.glyph(ctx, 9, bx - 150 + q * 50, FY - 320 - q * 90, 1.4 + q, '#ffe9b0', 3.4); ctx.restore(); }
        if (u > 3.4) { const y = mix(FY - 470, FY - 176, drop * drop) - E(L((u - 5.3) / 0.6)) * 330; for (const w of [[12, T.INK], [6, '#a8703c']]) A.line(ctx, [[bx + 30, FY - 700], [bx + 30, y - 200]], w[1], w[0]); A.at(bx + 30, y, () => put('cr', 0, 0, [-66, -196, 66, 18], c => T.crusher(c)), 0, 1.4, 1); }
        // Pip with the torch, Bo with the pick at the beetle
        const px = mix(X0 - 90, 5230, E(L(u / 1.3))) , back = roar ? 1 : 0, run = u < 1.3, hop = roar ? Math.abs(Math.sin((u - 2.75) * 9)) * 26 * L((3.5 - u) * 3) : 0, joy = u > 4.4, act = L((u - 1.36) / 0.24), sw = act > 0 && act < 1, tx = px + 40, ty = FY - 86 - hop; const bo = mix(X0 - 200, 5130, E(L((u - 0.15) / 1.35))), hit = u > 3.86 && u < 4.2;
        const seal = 5098; put('seal', seal, FY - 74, [-34, -34, 34, 34], c => T.seal(c, true), 1); A.at(bo + 34, FY - 84 - hop * 0.8 - (joy ? 0 : 0), () => { put('pk', 0, 0, [-32, -52, 32, 20], c => T.pick(c), 1.4); }, hit ? -1.6 + L((u - 3.86) / 0.2) * 0.8 : 0.4, 1.7);
        v.hero(1, bo, FY - hop * 0.8 - (joy ? Math.abs(Math.sin(u * 8)) * 20 : 0), { s: 2.6, face: hit || u > 3.6 && !joy ? -1 : 1, vx: run ? 240 : 0, air: hop > 3 || joy, mood: joy ? 'happy' : roar ? 'scared' : hit ? 'fierce' : '', shadow: false }); v.hero(0, px, FY - hop - (joy ? Math.abs(Math.sin(u * 8 + 1)) * 20 : 0), { s: 2.6, face: 1, vx: run ? 240 : 0, air: hop > 3 || joy, mood: joy ? 'happy' : roar ? 'scared' : sw ? 'fierce' : '', hands: [[15, sw ? -44 : -34], [-9, -17]], shadow: false }); put('tor', tx - 8, ty + 6, [-8, -30, 8, 34], c => { A.rod(c, [[0, 30], [0, -14]], '#8a5a34', 7, 2.4); A.box(c, -8, -28, 16, 16, 3, '#c9a070', 2.4); }, 1); const f = u > 1.4 && u < 1.68 ? (u - 1.4) / 0.28 : -1, fx = mix(tx, 5810, f), fy = mix(ty, FY - 130, f) - Math.sin(f * Math.PI) * 130;
        // the dark over all of it, and what shines
        const fl = 1 + Math.sin(t * TAU * 2) * 0.03, lamps = [[sx(tx), sy(ty), 330 * fl, '#f0a860', 1], [sx(tx), sy(ty), 180, '#ffe2b4', 0.8], [sx(bo), sy(FY - 50), 120, '#8496e0', 0.7]]; if (lit > 0) lamps.push([sx(5810), sy(FY - 150), 440 * fl, '#f0a058', lit], [sx(5810), sy(FY - 150), 190, '#ffe0a8', 0.7 * lit]); if (f >= 0) lamps.push([sx(fx), sy(fy), 180, '#ffb868', 1]); if (up > 0) lamps.push([sx(bx + 30), sy(FY - 230), 300, '#b8a0d8', 0.5 * up]); T.light('#241c44', lamps); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(T.map(), 0, 0, 1100, 1100 * 9 / 16); ctx.restore();
        ctx.save(); ctx.translate(-X0, 540 - FY); A.shine(tx, ty - 20, 110, '255,180,90', 0.45); T.flame(tx - 8, ty - 14, 20, t); if (lit > 0) { A.shine(5810, FY - 150, 170, '255,170,80', 0.5 * lit); T.flame(5810, FY - 124, 32 * lit, t, 3); } if (f >= 0) T.flame(fx, fy, 20, t); if (flat) for (let i = 0; i < 5; i++) { const a = t * TAU / 2 + i * TAU / 5; A.el(ctx, bx + 30 + Math.cos(a) * 120, FY - 205 + Math.sin(a) * 20, 9, 9, 0, '#ffe07a', 2.6); } if (u > 4.18 && u < 4.7) for (let i = 0; i < 12; i++) { const q = (u - 4.18) / 0.52, a = i * TAU / 12; ctx.fillStyle = 'rgba(255,226,170,' + (0.6 * (1 - q)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(bx + 30 + Math.cos(a) * 180 * (0.5 + q), FY - 10 - Math.abs(Math.sin(a)) * 60 * q, 22 * (0.4 + q), 0, TAU); ctx.fill(); }
        ctx.restore(); if (night < 1 || u < 0.25) { ctx.fillStyle = 'rgba(14,8,20,' + Math.max(1 - night, 1 - u / 0.25).toFixed(3) + ')'; ctx.fillRect(0, 0, 1100, 620); } ctx.restore();
      });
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
