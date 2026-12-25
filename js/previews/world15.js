/* Pip & Bo - Level previews for World 15 Orbit Outpost (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw15. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 15-1 Tethered Spacewalk preview -----
  // Bo holds a live socket and swings Pip over to a dead one: ZAP, a sleeping satellite wakes and unfolds, the sun comes
  // up over the planet; then the light goes out again and it all starts over. Paintings from the level (SPACE).
  const pw15Pics = wipeable({});
  function pw15Pic(key, w, h, ox, oy, fn, k = 2) { let cv = pw15Pics[key]; if (!cv) { cv = pw15Pics[key] = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k); c.translate(ox, oy); fn(c); } return cv; }
  definePreview('Tethered Spacewalk', {
    blurb: 'Your tether is a power cable. Wake two stations, dodge meteors and ride a comet home!',
    loop: 7, still: 3.6,
    draw(v, t) {
      const ctx = v.ctx, put = (key, w, h, ox, oy, x, y, a, fn) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.drawImage(pw15Pic(key, w, h, ox, oy, fn), -ox, -oy, w, h); ctx.restore(); };
      ctx.drawImage(pw15Pic('sky', 320, 180, 0, 0, c => { c.save(); c.scale(1 / 3, 1 / 3); SPACE.sky(c, 960, 540, Brush.rng(11)); c.restore(); }, 3), 0, 0, 320, 180);
      const on = t > 2.9 && t < 6.6, k = v.clamp(t < 2.9 ? 0 : t < 6.3 ? (t - 2.9) / 1.4 : 1 - (t - 6.3) / 0.6, 0, 1);
      if (k > 0) { const g = ctx.createRadialGradient(262, 122 - k * 16, 2, 262, 122 - k * 16, 150); g.addColorStop(0, 'rgba(255,240,200,' + 0.95 * k + ')'); g.addColorStop(0.14, 'rgba(255,190,110,' + 0.5 * k + ')'); g.addColorStop(1, 'rgba(255,130,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 180); }
      const globe = (key, sun, air) => pw15Pic(key, 320, 84, 0, 0, c => c.drawImage(SPACE.globe({ w: 320, h: 84, cx: 134, cy: 430, r: 412, kind: 'earth', seed: 5, rot: 0.9, tilt: 0.35, airR: 0.013, zoom: 3.4, res: 2, sun, air, amb: 0.06 }), 0, 0, 320, 84));
      ctx.drawImage(globe('night', [0.8, -0.12, -0.62], '#3f8fe0'), 0, 96, 320, 84); if (k > 0) { ctx.globalAlpha = k; ctx.drawImage(globe('day', [0.6, -0.62, 0.42], '#8fd8ff'), 0, 96, 320, 84); ctx.globalAlpha = 1; }
      // masts and sockets
      const A = [74, 62], B = [176, 84]; for (const [i, q] of [A, B].entries()) { put('post', 20, 130, 10, 4, q[0], q[1], 0, c => { c.scale(0.62, 0.62); SPACE.truss(c, 0, 0, 0, 200, 15); }); const live = i === 0 || on; put('sock' + live, 26, 26, 13, 13, q[0], q[1], 0, c => { c.scale(0.64, 0.64); SPACE.socket(c, live); }); }
      ctx.strokeStyle = '#141a2c'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(B[0] + 8, B[1] + 6); ctx.quadraticCurveTo(212, 120, 246, 78); ctx.stroke(); ctx.strokeStyle = on ? '#5fe6d8' : '#5a4a48'; ctx.lineWidth = 1.6; ctx.stroke();
      const a = 0.12 + Math.sin(t / 7 * Math.PI * 2) * 0.1; put('sat' + on, 150, 90, 75, 50, 252, 62, a, c => { c.scale(0.6, 0.6); SPACE.sat(c, 0, on); });
      // Bo holds on; Pip swings under him and catches the other one at 2.3 s, lets go at 5.9 s
      const u = t < 0.5 ? 0 : t < 2.2 ? v.ease.inOut((t - 0.5) / 1.7) : t < 5.9 ? 1 : 1 - v.ease.inOut(v.seg(t, 5.9, 7)), th = v.lerp(2.5, 0.21, u), L = v.lerp(56, 104, Math.min(1, u * 1.2)), px = u >= 1 ? B[0] : A[0] + Math.cos(th) * L, py = u >= 1 ? B[1] + 13 : A[1] + 8 + Math.sin(th) * L * 0.86;
      const bx = A[0], by = A[1] + 13, sag = Math.sqrt(Math.max(0, 108 * 108 - (px - bx) ** 2 - (py - by) ** 2)) * 0.35, mx = (px + bx) / 2, my = (py + by) / 2 + sag; ctx.lineCap = 'round'; for (const [w, col] of [[4.4, '#0e1426'], [2.6, '#e8edf6']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, px, py); ctx.stroke(); }
      if (t > 2.3 && t < 3.2) { for (const [w, col] of [[4, 'rgba(63,208,255,0.5)'], [1.8, '#e8fcff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 9; i++) { const q = i / 9, j = i && i < 9 ? Math.sin(i * 12.9 + Math.floor(t * 24) * 7.7) * 6 : 0; ctx.lineTo((1 - q) * (1 - q) * bx + 2 * q * (1 - q) * mx + q * q * px, (1 - q) * (1 - q) * by + 2 * q * (1 - q) * my + q * q * py + j); } ctx.stroke(); } v.sparkle(B[0], B[1], v.phase(t, 0.3)); }
      const suit = (id, x, y, o) => { v.hero(id, x, y + 10, o); ctx.strokeStyle = 'rgba(214,236,255,0.9)'; ctx.lineWidth = 1.6; v.circle(x, y - 1, 13.4); ctx.stroke(); ctx.fillStyle = 'rgba(190,226,255,0.14)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x, y - 1, 10.6, -1.3, -0.5); ctx.stroke(); };
      suit(1, bx, by + 2, { s: 0.72, face: 1, mood: t > 2.9 && t < 5.9 ? 'joy' : t > 2.3 ? 'grit' : 'happy' }); suit(0, px, py + 2, { s: 0.72, face: u < 1 && t > 5.9 ? -1 : 1, rot: u > 0 && u < 1 ? Math.sin(t * 3) * 0.3 : 0, mood: t > 2.9 && t < 5.9 ? 'joy' : u > 0 && u < 1 ? 'wow' : 'happy' });
      if (t > 2.9 && t < 4.3) { const q = v.seg(t, 2.9, 4.3); ctx.globalAlpha = 1 - q * q; v.label('POWER!', B[0], 44 - q * 12, 16, '#8ff7e6'); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(143,247,230,' + (1 - q) + ')'; ctx.lineWidth = 2; v.circle(B[0], B[1], 10 + q * 44); ctx.stroke(); }
    },
  });
  // ----- END 15-1 Tethered Spacewalk preview -----
  //
  // ----- BEGIN 15-2 Gravity Flip Station preview -----
  // The two run through the docking bay; each flips the other up over the crates on the floor and down again under the ones on
  // the ceiling. The strip of station is 960 px of the level long and comes round once a loop. Paintings from the level (GRAVart).
  definePreview('Gravity Flip Station', {
    blurb: 'You flip your friend’s gravity, they flip yours. Get out before the station blows!',
    loop: 6, still: 1.55,
    draw(v, t) {
      const ctx = v.ctx, Z = 0.6, L = 960, cam = t / 6 * L, y0 = 12, pic = pw15Pic, Y = y => y0 + y * Z;
      ctx.drawImage(pic('giant', 320, 180, 0, 0, c => { c.save(); c.scale(1 / 3, 1 / 3); SCENES.giant.sky(c, 960, 540, Brush.rng(11)); c.restore(); }, 3), 0, 0, 320, 180);
      const strip = pic('bay', L * Z + 40, 180, 20, 0, c => {
        c.save(); c.scale(Z, Z); c.translate(0, y0 / Z); const A = GRAVart, look = A.look.dock; for (const [i, k] of [[-1, 0], [0, 0], [1, 2], [2, 0]]) { const X = i * 480 + (k ? 0 : 0); c.save(); c.beginPath(); c.rect(X, 0, 480, 260); c.clip(); const R = Brush.rng(k + 7); A.wall(c, X, 0, 480, 260, look, R, 0, 260); A.rooms.dock(c, X, 0, 480, 260, R, i & 1 ? 2 : 4, { n: 0 }); c.restore(); }
        for (let i = -1; i < 3; i++) for (const s of [-1, 1]) A.wash(c, i * 480 + (s < 0 ? 120 : 360), s < 0 ? 0 : 260, s, 215, look[3], 0.32);
        const p = { x0: 0, x1: L, n: 1, gap: 0 }; for (const s of [-1, 1]) { A.shell(c, -40, s < 0 ? -64 : 260, L + 80, 64, s, { x0: -200, x1: L + 200, n: 1 }); A.floor(c, -40, s < 0 ? 0 : 260, L + 80, s, look, { x0: -480, x1: L + 480, n: 1 }); }
        for (const o of [-L, 0, L]) { A.block(c, { x: 262 + o, y: 110, w: 72, h: 150, k: 'crate', s: 1, n: 1 }); A.block(c, { x: 742 + o, y: 0, w: 72, h: 150, k: 'crate', s: -1, n: 2 }); } c.restore();
      }, 2.4);
      for (const o of [0, 1]) ctx.drawImage(strip, 0, 0, strip.width, strip.height, -cam * Z + o * L * Z - 20, 0, L * Z + 40, 180);
      // each one's way: on the floor, up before the first crates, down before the second
      const hero = off => { const X = cam + off, x = ((X % L) + L) % L, u = v.clamp((x - 118) / 104, 0, 1), d = v.clamp((x - 596) / 104, 0, 1), up = x < 400 ? u * u * (1.7 - 0.7 * u) : 1 - d * d * (1.7 - 0.7 * d); return { sx: off * Z, y: 246 - 232 * up, up, r: Math.PI * v.ease.inOut(x < 400 ? u : 1 - d), move: x < 400 ? u > 0 && u < 1 : d > 0 && d < 1, k: x < 400 ? u : d }; };
      const H = [hero(168), hero(258)];
      for (const s of [0, 1]) for (let i = 0; i < 5; i++) { const w = (i + 0.5) / 5, bx = (s ? 620 : 142) + w * 92, by = s ? 26 + 208 * w * w : 234 - 208 * w * w; for (const o of [0, L]) { const X = (bx + o - cam) * Z; if (X > 168 * Z + 4 && X < 330) { ctx.save(); ctx.translate(X, Y(by)); ctx.scale(0.62, 0.62); PICKUP_ART.starbit(ctx, t + i); ctx.restore(); } } }
      for (const i of [0, 1]) { const h = H[i], o = H[1 - i]; if (h.move && h.k < 0.45) { const a = 1 - h.k / 0.45, dx = h.sx - o.sx, dy = Y(h.y) - Y(o.y), l = Math.hypot(dx, dy) || 1; for (const [w, col] of [[5, i ? 'rgba(255,171,122,' + 0.5 * a + ')' : 'rgba(127,180,255,' + 0.5 * a + ')'], [2, 'rgba(255,255,255,' + a + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const q = k / 14, s = Math.sin(q * 14 - t * 40) * 4 * Math.sin(q * 3.14); ctx.lineTo(o.sx + dx * q - dy / l * s, Y(o.y) + dy * q + dx / l * s); } ctx.stroke(); } ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 1.6; v.circle(h.sx, Y(h.y), 8 + (1 - a) * 18); ctx.stroke(); } }
      for (const i of [0, 1]) { const h = H[i]; v.hero(i, h.sx, Y(h.y) + 9.4, { s: 0.72, face: Math.cos(h.r) >= 0 ? 1 : -1, rot: h.r, vx: Math.cos(h.r) >= 0 ? 190 : -190, air: h.move, shadow: false, mood: h.move ? 'wow' : 'happy' }); }
    },
  });
  // ----- END 15-2 Gravity Flip Station preview -----
  //
  // ----- BEGIN 15-3 Moon Buggy Crew preview -----
  // Over the sand sea at sunset. The old worm snaps at the buggy; Bo's claw swings a moon cheese over and lets go: YUM! It
  // dives, comes up under them, and off they ride on its back. Paintings from the level (MBUGpen).
  const pw15Sand = x => { const T = 0.0130899; return Math.sin(x * T * 2) * 7 + Math.sin(x * T * 5) * 3.4 + Math.sin(x * T * 11) * 1.1; }; // (the crest of MBUGpen.swell(c, 0))
  definePreview('Moon Buggy Crew', {
    blurb: 'Pip drives, Bo works the claw. Cross the moon, feed the giant worm and catch the rocket home!',
    loop: 7.2, still: 4.9,
    draw(v, t) {
      const ctx = v.ctx, P = MBUGpen, K = 0.42, Z = 0.5, cam = 40 + t * 95, e = v.ease; v.scene('moondune', 60 + cam * 0.7, { y: 6 });
      const ride = t > 3.7, fed = t > 2.35, up = v.clamp((t - 3.35) / 0.55, 0, 1), away = v.clamp((t - 6.5) / 0.7, 0, 1), gy = x => 134 + pw15Sand((x + cam) / Z) * Z, back = x => 114 - 6 * Math.sin((x + cam) * 0.028) - 8 * v.clamp((t - 3.6) / 0.5, 0, 1);
      const pic = (n, w, h, ox, oy, x, y, k, o, a) => v.pic(n + (a || []).join('_'), [-ox, -oy, w - ox, h - oy], c => P[n](c, ...(a || [])), x, y, k, o);
      const sand = (k, y, sp) => { const off = (cam * sp) % (480 * Z); for (let x = -off; x < 320; x += 480 * Z) pic('swell', 484, 142, 2, 12, x, y, Z, {}, [k, 0]); }, dunes = front => { if (front) { sand(0, 134, 1); sand(1, 153, 1.18); sand(2, 170, 1.4); } };
      const seg = (x, y, r, s) => pic('seg', 84, 200, 42, 108, x, y, s, { rot: r });
      const head = (x, y, r, open, s) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); for (const [k, col] of [[4, P.ink || '#1c1a20'], [0, '#7c2c34'], [-14, '#4a1822'], [-30, '#240e16']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(12 + (k < 0 ? k * 0.7 : 0), 12, 70 + k, Math.max(4, 15 + open * 44 + k * 0.8), 0, 0, 6.3); ctx.fill(); }
        const half = (n, a) => { ctx.save(); ctx.translate(-34, 10); ctx.rotate(a); ctx.translate(34, -10); pic(n, 290, 260, 150, 150, 0, 0, 1); if (n === 'skull') for (const [X, Y, q] of [[58, -56, 0.78], [16, -46, 1.16]]) pic('eye', 40, 40, 20, 20, X, Y, q, {}, [fed ? 1 : 0]); ctx.restore(); }; half('jaw', open * 0.62); half('skull', -open * 0.34); ctx.restore();
      };
      let bx = 206 + Math.sin(t * 1.3) * 8, by, ba;
      if (!ride) {
        const lunge = Math.max(0, Math.sin(v.seg(t, 0.7, 1.5) * 3.14)), dive = v.seg(t, 2.9, 3.6), hx = 62 + lunge * 34 + dive * 60, hy = 100 - Math.sin(dive * 3.14) * 26 + dive * dive * 120, open = fed ? 0.12 + 0.1 * Math.abs(Math.sin(t * 16)) : 0.45 + 0.5 * Math.max(lunge, v.seg(t, 1.7, 2.2));
        for (let i = 7; i > 0; i--) seg(hx - 14 - i * 17, hy + 14 + Math.sin(t * 5 - i * 0.7) * 5 + i * i * 0.9, dive * 0.9 - 0.1, 0.42); head(hx, hy, dive * 1.1 - 0.08, open, 0.44); by = gy(bx) - 14; ba = Math.atan((gy(bx + 14) - gy(bx - 14)) / 28); dunes(1);
      } else {
        const s0 = (1 - up) * 90; for (let x = -10; x <= 244; x += 17) seg(x, back(x) + 32 + s0, 0, 0.42); head(270, back(262) + 14 + s0, -0.06, 0.2 + 0.1 * Math.sin(t * 5), 0.44); bx = 150 + (1 - up) * 50 + Math.sin(t * 1.3) * 6; const jump = Math.sin(up * 3.14) * 34; by = Math.min(gy(bx) - 14, back(bx) - 14 + s0) - jump; ba = up < 1 ? -0.2 * Math.sin(up * 3.14) : Math.atan((back(bx + 14) - back(bx - 14)) / 28); dunes(1);
      }
      // the buggy, its crew, the arm
      const spin = cam * 0.12, scared = !fed, at = (x, y) => [bx + (x * Math.cos(ba) - y * Math.sin(ba)) * K, by + (x * Math.sin(ba) + y * Math.cos(ba)) * K]; ctx.save(); ctx.translate(bx, by); ctx.rotate(ba); pic('back', 128, 84, 64, 64, 0, 0, K); ctx.restore();
      { const [x, y] = at(-17, -13); v.hero(1, x, y, { s: 0.46, face: ride ? 1 : -1, pose: 'sit', shadow: false, mood: fed ? 'joy' : 'grit', vx: 0, air: false }); } { const [x, y] = at(17, -7); v.hero(0, x, y, { s: 0.46, face: 1, pose: 'sit', shadow: false, mood: scared ? 'scared' : 'joy', vx: 0, air: false }); }
      ctx.save(); ctx.translate(bx, by); ctx.rotate(ba); pic('front', 156, 60, 78, 34, 0, 0, K); for (const s of [-1, 1]) pic('wheel', 42, 42, 21, 21, s * 37 * K, 15 * K, K, { rot: spin }); ctx.restore();
      // the claw holds a cheese, swings it back, lets go
      const [ax, ay] = at(-44, -30), sw = e.inOut(v.seg(t, 0.9, 1.9)), rest = v.seg(t, 2.5, 3.1), th = v.lerp(v.lerp(-0.5, -2.45, sw), -0.75, e.inOut(rest)), r = 60, hx = ax + Math.cos(th) * r, hy = ay + Math.sin(th) * r * 0.92, el = th < -1.5 ? -1 : 1, a1 = th - 0.62 * el, ex = ax + Math.cos(a1) * 112 * K * 0.8, ey = ay + Math.sin(a1) * 112 * K * 0.8, a2 = Math.atan2(hy - ey, hx - ex), l2 = Math.hypot(hx - ex, hy - ey);
      pic('bone', 150, 34, 14, 15, ax, ay, K * 0.8, { rot: a1 }, [112, 15]); pic('bone', 140, 30, 14, 13, ex, ey, l2 / 106, { rot: a2 }, [106, 12.4]); for (const s of [1, -1]) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(a2 + s * (t < 1.9 ? 0.2 : -0.25)); ctx.scale(1, s); pic('finger', 40, 30, 6, 18, 0, 0, K); ctx.restore(); } pic('wrist', 26, 26, 13, 13, hx, hy, K * 0.8);
      const chx = q => { const X0 = ax + Math.cos(-2.45) * r, Y0 = ay + Math.sin(-2.45) * r * 0.92; return [v.lerp(X0, 88, q), v.lerp(Y0, 106, q) - Math.sin(q * 3.14) * 34]; }, cheese = (x, y, rot) => pic('cheese', 48, 46, 24, 23, x, y, K, { rot }); if (t < 1.9) cheese(hx + Math.cos(a2) * 9, hy + Math.sin(a2) * 9, 0); else if (t < 2.35) { const [x, y] = chx(v.seg(t, 1.9, 2.35)); cheese(x, y, t * 12); }
      if (t > 2.35 && t < 3.3) { const q = v.seg(t, 2.35, 3.3); ctx.globalAlpha = 1 - q * q; v.label('YUM!', 84, 52 - q * 12, 18, '#f6dc92'); ctx.globalAlpha = 1; } if (ride && up < 1) for (let i = 0; i < 7; i++) v.puff(70 + i * 30, gy(70 + i * 30) - 4, v.clamp(up + i * 0.03, 0, 1));
      if (ride) for (let i = 0; i < 4; i++) { const X = 210 + i * 36 - ((t - 3.7) * 60) % 36; if (X > bx + 22) { ctx.save(); ctx.translate(X, 58 + Math.sin(i + t * 2) * 3 - i * 2); ctx.scale(0.62, 0.62); v.game(() => PICKUP_ART.mooncrystal(ctx, t + i)); ctx.restore(); } }
      if (away > 0 || t < 0.35) { ctx.fillStyle = 'rgba(28,20,26,' + (t < 0.35 ? 1 - t / 0.35 : away) + ')'; ctx.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 15-3 Moon Buggy Crew preview -----
  //
  // ----- BEGIN 15-4 Planet Hop Race preview -----
  // Out of the forest, over a clock and a ball of ice: Bo dives into the black hole and is slung ahead, Pip catches the comet,
  // rides it past and steps off into the rocket. Paintings from the level (PHOPpen), at 0.42 of their size.
  // each world: x, y, radius, kind, system, what is on it (as in the level's courses)
  const pw15Hop = { K: 0.42, W: [[62, 138, 96, 'start', 1, 0], [184, 126, 72, 'gear', 5, 2], [306, 146, 78, 'rock', 3, 2], [430, 128, 74, 'rock', 4, 3], [556, 146, 104, 'finish', 1, 6]], path: null };
  definePreview('Planet Hop Race', {
    blurb: 'Tiny worlds, each with its own pull. Run round, jump across, ride the comet. First to the rocket wins!',
    loop: 7, still: 3.55,
    draw(v, t) {
      const ctx = v.ctx, Q = pw15Hop, P = PHOPpen, K = Q.K, e = v.ease, L = v.lerp, cam = L(0, 400, e.inOut(v.seg(t, 1.3, 5))), on = (i, a, d = 0) => { const [x, y, r] = Q.W[i]; return [x + Math.cos(a) * (r * K + d), y + Math.sin(a) * (r * K + d), a + 1.5708]; }; v.scene('phdash', cam);
      const B = PHOPart.BOX, pic = (n, x, y, k, o, a, b = B[n]) => v.pic(n + (a || []).join('_'), [-b[2], -b[3], b[0] - b[2], b[1] - b[3]], c => P[n](c, ...(a || [])), x, y, k, o), S = (a, b) => v.seg(t, a, b);
      ctx.save(); ctx.translate(-cam, 0);
      // the black hole: its disc half behind it, half in front
      const hx = 222, hy = 34; if (cam < 330) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.28); const half = (y0, h) => { ctx.save(); ctx.scale(1, 0.36); ctx.beginPath(); ctx.rect(-70, y0, 140, h); ctx.clip(); pic('whirl', 0, 0, K, { rot: t * 1.1 }); ctx.restore(); }; half(-70, 70); pic('hole', 0, 0, K * 1.32); half(0, 70); ctx.restore(); }
      Q.W.forEach(([x, y, r, kind, sys, ci], i) => { if (x - cam < -90 || x - cam > 410) return; const q = { r, kind, ci, i, seed: 5 + i * 3, pads: [], goo: [], vents: [], spin: kind === 'gear' ? 1 : 0 }, m = r + 84; v.pic('w' + i, [-m, -m, m, m], c => P.world(Quill.raw(c), q, sys), x, y, K, { rot: q.spin ? t * 0.6 : 0 }); });
      pic('start', Q.W[0][0], Q.W[0][1] - Q.W[0][2] * K, K, {}, [92]);
      // the comet flies an even curve; the rocket stands on the last world
      const cp = u => [-60 + u * 760, L(-30, 92, e.out(v.clamp(u * 2.6, 0, 1))) + Math.sin(u * 14) * 5 - v.clamp((u * 760 - 490) / 90, 0, 1) * 34], cu = (t - 0.6) / 5.6, [cx, cy] = cp(cu), [dx, dy] = cp(cu + 0.01), fly = Math.max(0, t - 5.35), rx = Q.W[4][0], ry = Q.W[4][1] - Q.W[4][2] * K;
      if (cu > 0 && cu < 1.1) { const a = Math.atan2(dy - cy, dx - cx); for (const i of [0, 1]) pic('tail', cx, cy, K * (1.1 + i * 0.12), { rot: a + Math.sin(t * 2.6 + i * 2) * 0.035, a: 0.95 - i * 0.25 }, [i], [330, 120, 316, 60]); for (let i = 0; i < 9; i++) { const u = (t * 1.1 + i * 0.137) % 1, d = u * 120, o = Math.sin(i * 7.3) * (10 + u * 6); v.fillCircle(cx - Math.cos(a) * d - Math.sin(a) * o, cy - Math.sin(a) * d + Math.cos(a) * o, 0.9, 'rgba(250,250,232,' + 0.9 * (1 - u) + ')'); } pic('head', cx, cy, K, { rot: t * 0.7 }, [PHOP.comet.r]); }
      const lift = fly * fly * 90; if (fly > 0) { for (const [w, l, col] of [[6, 40, '#b93a1d'], [4.4, 31, '#ee9a3e'], [2.6, 20, '#fff0bd']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(rx - w, ry - lift - 3); ctx.quadraticCurveTo(rx, ry - lift + l + Math.sin(t * 60) * 4, rx + w, ry - lift - 3); ctx.fill(); } for (let i = 0; i < 5; i++) v.puff(rx + (i - 2) * 11, ry + 2, v.clamp(fly * 1.1 - i * 0.05, 0, 1)); } pic('pad', rx, ry, K, {}, [104]); pic('rocket', rx, ry - lift - 4, K, {}, null, [84, 146, 42, 136]);
      // where the two are: runs round a world, hops, the hole, the comet
      const run = (i, a0, a1, u) => on(i, L(a0, a1, u)), hop = (A, C, u, h) => [L(A[0], C[0], u), L(A[1], C[1], u) - Math.sin(u * 3.14) * h, L(A[2], C[2], u)], top = [cx, cy - 13, 0.15], bo = t < 0.75 ? run(0, -2.3, -0.75, S(0, 0.75)) : t < 1.3 ? hop(on(0, -0.75), on(1, -2.4), S(0.75, 1.3), 24) : t < 1.8 ? run(1, -2.4, -1.35, S(1.3, 1.8)) : t < 2.2 ? hop(on(1, -1.35), [222, 40, 0.4], S(1.8, 2.2), 12) : t < 3.05 ? [222 + Math.cos(t * 13) * 17, 34 + Math.sin(t * 13) * 11 + 6, t * 15] : t < 3.7 ? hop([222, 34, 1.4], on(3, -1.7), S(3.05, 3.7), 20) : t < 4.3 ? run(3, -1.7, -0.7, S(3.7, 4.3)) : t < 5 ? hop(on(3, -0.7), on(4, -2.75), S(4.3, 5), 26) : run(4, -2.75, -2.1, S(5, 5.6));
      const pip = t < 1 ? run(0, -2.75, -0.75, S(0, 1)) : t < 1.6 ? hop(on(0, -0.75), on(1, -2.4), S(1, 1.6), 26) : t < 2.25 ? run(1, -2.4, -0.95, S(1.6, 2.25)) : t < 2.85 ? hop(on(1, -0.95), top, e.out(S(2.25, 2.85)), 14) : t < 4.72 ? top : hop([top[0], top[1], 0.15], [rx - 4, ry - 10, 0.1], S(4.72, 5.3), 16);
      if (t > 3.05 && t < 3.75) { const u = S(3.05, 3.7), T = []; for (let j = -2; j <= 2; j++) { const q = []; for (let i = 0; i <= 6; i++) { const p = hop([222, 34, 0], on(3, -1.7), Math.max(0, u - i * 0.05 - Math.abs(j) * 0.02), 20); q.push(p[0], p[1] - 9 + j * 2.6); } T.push(q); } ctx.save(); ctx.globalAlpha = 1 - u * 0.5; Quill.lines(ctx, T, 2, '#bfe0dc', { smooth: true, a: 0.1, b: 0.9, wob: 0 }); ctx.restore(); }
      for (const id of [1, 0]) { if (!id && t > 5.3) continue; const [x, y, r] = id ? bo : pip, hole = id && t > 2.2 && t < 3.05, air = id ? t > 0.75 && t < 1.3 || t > 1.8 && t < 3.7 || t > 4.3 && t < 5 : t > 1 && t < 1.6 || t > 2.25 && t < 2.85 || t > 4.72; ctx.save(); ctx.translate(x, y); ctx.rotate(r); v.hero(id, 0, 0, { s: hole ? 0.46 : 0.56, face: 1, shadow: false, air, vx: air || !id && t > 2.85 ? 0 : 150, pose: !id && t > 2.85 && t < 4.72 ? 'cheer' : id && t > 5.6 ? 'cheer' : '', mood: hole ? 'dizzy' : air || !id && t > 2.8 ? 'wow' : 'grit' }); ctx.restore(); }
      if (t > 2.8 && t < 3.6) { ctx.globalAlpha = 1 - S(3.2, 3.6); v.label('RIDE IT!', cx - 6, cy - 48, 15, '#d8f0ea'); ctx.globalAlpha = 1; } if (fly > 0) { v.confetti(rx, ry - 40, v.clamp(fly / 1.4, 0, 1)); } ctx.restore();
      if (fly > 0.35) v.label('Pip is home first!', v.W / 2, 28, 18, v.c.pip); const k = t < 0.3 ? 1 - t / 0.3 : S(6.7, 7); if (k > 0) { ctx.fillStyle = 'rgba(12,18,26,' + k + ')'; ctx.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 15-4 Planet Hop Race preview -----
}
