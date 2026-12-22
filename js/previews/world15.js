/* Pip & Bo - Level previews for World 15 Orbit Outpost (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw15. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 15-1 Tethered Spacewalk preview -----
  // Bo holds a live socket and swings Pip over to a dead one: ZAP, a sleeping satellite wakes and unfolds, the sun comes
  // up over the planet; then the light goes out again and it all starts over. Paintings from the level (SPACE).
  const pw15Pics = {};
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
        c.save(); c.scale(Z, Z); c.translate(0, y0 / Z); const A = GRAVart, look = A.look.dock; for (const [i, k] of [[-1, 0], [0, 0], [1, 2], [2, 0]]) { const X = i * 480 + (k ? 0 : 0); c.save(); c.beginPath(); c.rect(X, 0, 480, 260); c.clip(); const R = Brush.rng(k + 7); A.wall(c, X, 0, 480, 260, look, R); A.rooms.dock(c, X, 0, 480, 260, R, i & 1 ? 2 : 4, { n: 0 }); c.restore(); }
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
  // The hungry worm snaps at the buggy; Bo's claw swings a moon cheese over and lets go: YUM! It dives, comes up under them
  // and off they ride on its back over the dunes. Paintings from the level (MBUGlive).
  definePreview('Moon Buggy Crew', {
    blurb: 'Pip drives, Bo works the claw. Cross the moon, feed the giant worm and catch the rocket home!',
    loop: 7.2, still: 4.9,
    draw(v, t) {
      const ctx = v.ctx, L = MBUGlive, K = 0.42, cam = t * 95, e = v.ease, wob = x => Math.sin(x * 0.021) * 9 + Math.sin(x * 0.047 + 1) * 4, B = L.crystal && L; v.scene('moondune', cam);
      const ride = t > 3.7, fed = t > 2.35, gy = x => 138 + wob(x + cam), back = x => 116 - 7 * Math.sin((x + cam) * 0.028) - 10 * v.clamp((t - 3.6) / 0.5, 0, 1);
      const pic = (k, box, fn, x, y, s, o) => v.pic(k, box, fn, x, y, s, o), up = v.clamp((t - 3.35) / 0.55, 0, 1), away = v.clamp((t - 6.5) / 0.7, 0, 1);
      // the worm: chasing, down it goes, up again with the buggy on its back
      const seg = (x, y, r, s) => pic('seg', [-40, -84, 40, 84], c => L.seg(c), x, y, s, { rot: r }), head = (x, y, r, open, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); ctx.fillStyle = L.ink; ctx.beginPath(); ctx.ellipse(12, 12, 74, 18 + open * 46, 0, 0, 6.3); ctx.fill(); const g = ctx.createRadialGradient(-20, 14, 6, 10, 12, 80); g.addColorStop(0, '#3a0c24'); g.addColorStop(0.55, '#a02c52'); g.addColorStop(1, '#e0587a'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(12, 12, 70, 15 + open * 44, 0, 0, 6.3); ctx.fill(); const half = (k, fn, a) => { ctx.save(); ctx.translate(-34, 10); ctx.rotate(a); ctx.translate(34, -10); pic(k, [-150, -150, 140, 110], fn, 0, 0, 1); if (k === 'skull') for (const [X, Y, q] of [[58, -56, 15], [16, -46, 23]]) { ctx.fillStyle = L.ink; v.circle(X, Y, q + 3); ctx.fill(); ctx.fillStyle = '#fffbe8'; v.circle(X, Y, q); ctx.fill(); ctx.fillStyle = '#f0a02e'; v.circle(X + 5, Y, q * 0.7); ctx.fill(); ctx.fillStyle = L.ink; v.circle(X + 6, Y, q * 0.42); ctx.fill(); ctx.fillStyle = '#ffffff'; v.circle(X + 10, Y - 5, q * 0.2); ctx.fill(); } ctx.restore(); }; half('jaw', c => L.jaw(c), open * 0.62); half('skull', c => L.skull(c), -open * 0.34); ctx.restore(); };
      const sand = () => { ctx.fillStyle = '#d99a5e'; ctx.beginPath(); ctx.moveTo(0, 180); for (let x = 0; x <= 320; x += 8) ctx.lineTo(x, gy(x)); ctx.lineTo(320, 180); ctx.fill(); ctx.strokeStyle = '#ffe2ac'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let x = 0; x <= 320; x += 8) ctx.lineTo(x, gy(x) + 1); ctx.stroke(); const g = ctx.createLinearGradient(0, 140, 0, 180); g.addColorStop(0, 'rgba(120,52,48,0)'); g.addColorStop(1, 'rgba(96,38,44,0.85)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 180); for (let x = 0; x <= 320; x += 8) ctx.lineTo(x, gy(x) + 4); ctx.lineTo(320, 180); ctx.fill(); for (let i = 0; i < 12; i++) { const x = ((i * 61 - cam) % 366 + 366) % 366 - 20; ctx.fillStyle = 'rgba(122,60,48,0.55)'; ctx.beginPath(); ctx.ellipse(x, 158 + (i * 7) % 16, 5 + i % 4, 3.4, 0, 0, 6.3); ctx.fill(); } };
      let bx = 206 + Math.sin(t * 1.3) * 8, by, ba;
      if (!ride) {
        const lunge = Math.max(0, Math.sin(v.seg(t, 0.7, 1.5) * 3.14)), dive = v.seg(t, 2.9, 3.6), hx = 62 + lunge * 34 + dive * 60, hy = 104 - Math.sin(dive * 3.14) * 26 + dive * dive * 120, open = fed ? 0.12 + 0.1 * Math.abs(Math.sin(t * 16)) : 0.45 + 0.5 * Math.max(lunge, v.seg(t, 1.7, 2.2));
        for (let i = 7; i > 0; i--) seg(hx - 14 - i * 17, hy + 14 + Math.sin(t * 5 - i * 0.7) * 5 + i * i * 0.9, dive * 0.9 - 0.1, 0.42); head(hx, hy, dive * 1.1 - 0.08, open, 0.44); sand(); by = gy(bx) - 14; ba = Math.atan((gy(bx + 14) - gy(bx - 14)) / 28);
      } else {
        const s0 = (1 - up) * 90; for (let x = -10; x <= 244; x += 17) seg(x, back(x) + 32 + s0, 0, 0.42); head(270, back(262) + 14 + s0, -0.06, 0.2 + 0.1 * Math.sin(t * 5), 0.44); bx = 150 + (1 - up) * 50 + Math.sin(t * 1.3) * 6; const jump = Math.sin(up * 3.14) * 34; by = Math.min(gy(bx) - 14, back(bx) - 14 + s0) - jump; ba = up < 1 ? -0.2 * Math.sin(up * 3.14) : Math.atan((back(bx + 14) - back(bx - 14)) / 28); sand();
      }
      // the buggy, its crew, the arm
      const spin = cam * 0.12; ctx.save(); ctx.translate(bx, by); ctx.rotate(ba); pic('bback', [-64, -64, 64, 20], c => L.back(c), 0, 0, K); ctx.restore();
      const at = (x, y) => [bx + (x * Math.cos(ba) - y * Math.sin(ba)) * K, by + (x * Math.sin(ba) + y * Math.cos(ba)) * K], scared = !fed; { const [x, y] = at(-17, -11); v.hero(1, x, y, { s: 0.46, face: ride ? 1 : -1, pose: 'sit', shadow: false, mood: fed ? 'joy' : 'grit', vx: 0, air: false }); } { const [x, y] = at(17, -5); v.hero(0, x, y, { s: 0.46, face: 1, pose: 'sit', shadow: false, mood: scared ? 'scared' : 'joy', vx: 0, air: false }); }
      ctx.save(); ctx.translate(bx, by); ctx.rotate(ba); pic('bfront', [-78, -32, 78, 20], c => L.front(c), 0, 0, K); for (const s of [-1, 1]) pic('bwheel', [-22, -22, 22, 22], c => L.wheel(c), s * 37 * K, 15 * K, K, { rot: spin }); ctx.restore();
      // the claw holds a cheese, swings it back, lets go
      const [ax, ay] = at(-44, -30), sw = e.inOut(v.seg(t, 0.9, 1.9)), rest = v.seg(t, 2.5, 3.1), th = v.lerp(v.lerp(-0.5, -2.45, sw), -0.75, e.inOut(rest)), r = 60, hx = ax + Math.cos(th) * r, hy = ay + Math.sin(th) * r * 0.92, el = th < -1.5 ? -1 : 1, a1 = th - 0.62 * el, ex = ax + Math.cos(a1) * 112 * K * 0.8, ey = ay + Math.sin(a1) * 112 * K * 0.8, a2 = Math.atan2(hy - ey, hx - ex), l2 = Math.hypot(hx - ex, hy - ey);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(a1); pic('bone1', [-14, -12, 136, 12], c => L.bone(c, 112, 15), 0, 0, K * 0.8); ctx.restore(); ctx.save(); ctx.translate(ex, ey); ctx.rotate(a2); pic('bone2', [-14, -11, 126, 11], c => L.bone(c, 106, 12.4), 0, 0, l2 / 106); ctx.restore(); for (const s of [1, -1]) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(a2 + s * (t < 1.9 ? 0.2 : -0.25)); ctx.scale(1, s); pic('finger', [-6, -18, 34, 12], c => L.finger(c), 0, 0, K); ctx.restore(); }
      const chx = q => { const X0 = ax + Math.cos(-2.45) * r, Y0 = ay + Math.sin(-2.45) * r * 0.92; return [v.lerp(X0, 88, q), v.lerp(Y0, 110, q) - Math.sin(q * 3.14) * 34]; }; if (t < 1.9) pic('cheese', [-24, -24, 24, 24], c => L.cheeseSp(c), hx + Math.cos(a2) * 9, hy + Math.sin(a2) * 9, K); else if (t < 2.35) { const [x, y] = chx(v.seg(t, 1.9, 2.35)); pic('cheese', [-24, -24, 24, 24], c => L.cheeseSp(c), x, y, K, { rot: t * 12 }); }
      if (t > 2.35 && t < 3.3) { const q = v.seg(t, 2.35, 3.3); ctx.globalAlpha = 1 - q * q; v.label('YUM!', 84, 56 - q * 12, 18, '#ffe58a'); ctx.globalAlpha = 1; } if (ride && up < 1) for (let i = 0; i < 7; i++) v.puff(70 + i * 30, gy(70 + i * 30) - 4, v.clamp(up + i * 0.03, 0, 1));
      if (ride) for (let i = 0; i < 4; i++) { const X = 210 + i * 36 - ((t - 3.7) * 60) % 36; if (X > bx + 22) { ctx.save(); ctx.translate(X, 60 + Math.sin(i + t * 2) * 3 - i * 2); ctx.scale(0.62, 0.62); v.game(() => PICKUP_ART.mooncrystal(ctx, t + i)); ctx.restore(); } }
      if (away > 0 || t < 0.35) { ctx.fillStyle = 'rgba(24,14,30,' + (t < 0.35 ? 1 - t / 0.35 : away) + ')'; ctx.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 15-3 Moon Buggy Crew preview -----
  //
  // ----- BEGIN 15-4 Planet Hop Race preview -----
  // Pip and Bo race across three little planets: run round, hop over, Pip's jet puff wins it, the rocket takes off
  const pw15HopPlanets = [{ x: 58, y: 132, r: 30, col: '#7fd0ff', dk: '#4a8fc4' }, { x: 160, y: 98, r: 24, col: '#ff9ccf', dk: '#c9659c' },
    { x: 266, y: 128, r: 30, col: '#ffd36b', dk: '#c99a32' }];
  function pw15HopSky(v, t) {
    const ctx = v.ctx, g = ctx.createLinearGradient(0, 0, 0, v.H);
    g.addColorStop(0, '#1b1640'); g.addColorStop(1, '#3b2a6e'); ctx.fillStyle = g; ctx.fillRect(0, 0, v.W, v.H);
    for (let k = 0; k < 40; k++) {
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.7);
      ctx.globalAlpha = 0.35 + 0.5 * tw; v.fillCircle(v.rand(k) * v.W, v.rand(k + 50) * v.H, 0.6 + v.rand(k + 99) * 1.1, '#fff');
    }
    ctx.globalAlpha = 1;
  }
  function pw15HopPlanet(v, q) {
    const ctx = v.ctx;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]); v.circle(q.x, q.y, q.r + 22); ctx.stroke(); ctx.setLineDash([]);
    const g = ctx.createRadialGradient(q.x - q.r * 0.35, q.y - q.r * 0.4, 2, q.x, q.y, q.r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, q.col); g.addColorStop(1, q.dk);
    ctx.fillStyle = g; v.circle(q.x, q.y, q.r); ctx.fill();
    ctx.fillStyle = 'rgba(40,30,80,0.2)'; v.circle(q.x + q.r * 0.3, q.y + q.r * 0.25, q.r * 0.16); ctx.fill(); v.circle(q.x - q.r * 0.4, q.y + q.r * 0.35, q.r * 0.1); ctx.fill();
    // a sleepy smile
    ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(q.x + s * q.r * 0.25, q.y - q.r * 0.05, 2, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(q.x, q.y + q.r * 0.12, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // a hero with feet at (x, y), tipped by rot (feet toward the planet)
  function pw15HopHero(v, id, x, y, rot, o) {
    const ctx = v.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); v.hero(id, 0, 0, Object.assign({ s: 0.62, shadow: false }, o)); ctx.restore();
  }
  // where a runner is at time k (seconds into the loop): legs of running round a planet and jumping to the next
  function pw15HopWhere(id, t) {
    const P = pw15HopPlanets, d = id ? 0.16 : 0; // Bo a little behind
    const legs = [
      { run: 0, a0: -2.4, a1: -0.7, t0: 0, t1: 0.75 + d },
      { hop: 0, from: -0.7, to: 1, la: -2.3, t0: 0.75 + d, t1: 1.45 + d },
      { run: 1, a0: -2.3, a1: -0.6, t0: 1.45 + d, t1: 2.1 + d },
      { hop: 1, from: -0.6, to: 2, la: -2.4, t0: 2.1 + d, t1: id ? 3.15 : 2.75, puff: !id },
      { run: 2, a0: -2.4, a1: id ? -2.0 : -1.62, t0: id ? 3.15 : 2.75, t1: id ? 3.6 : 3.1 },
    ];
    for (const L of legs) {
      if (t > L.t1 && L !== legs[legs.length - 1]) continue;
      const k = Math.max(0, Math.min(1, (t - L.t0) / (L.t1 - L.t0)));
      if (L.run != null) {
        const q = P[L.run], a = L.a0 + (L.a1 - L.a0) * k;
        return { x: q.x + Math.cos(a) * q.r, y: q.y + Math.sin(a) * q.r, rot: a + Math.PI / 2, air: false, k };
      }
      const q = P[L.hop], n = P[L.to], sx = q.x + Math.cos(L.from) * q.r, sy = q.y + Math.sin(L.from) * q.r;
      const ex = n.x + Math.cos(L.la) * n.r, ey = n.y + Math.sin(L.la) * n.r, cx = (sx + ex) / 2, cy = Math.min(sy, ey) - 42;
      const u = 1 - k, x = u * u * sx + 2 * u * k * cx + k * k * ex, y = u * u * sy + 2 * u * k * cy + k * k * ey;
      return { x, y, rot: (L.from + Math.PI / 2) * u + (L.la + Math.PI / 2) * k, air: true, k, puff: L.puff && k > 0.35 && k < 0.7, vx: ex - sx };
    }
  }
  function pw15HopRocket(v, x, y, lift, who) {
    const ctx = v.ctx; ctx.save(); ctx.translate(x, y - lift);
    if (lift > 0) { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, 14 + Math.sin(v.t * 40) * 3, 5, 0); ctx.fill(); }
    ctx.fillStyle = '#f7f4ff'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-9, -20, 0, -36); ctx.quadraticCurveTo(9, -20, 7, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5f6d'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-12, 4); ctx.lineTo(-8, -10); ctx.fill(); ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(12, 4); ctx.lineTo(8, -10); ctx.fill();
    v.fillCircle(0, -19, 5, '#8fdcff'); if (who != null) v.fillCircle(0, -18.5, 3.4, who ? v.c.bo : v.c.pip);
    ctx.restore();
  }
  definePreview('Planet Hop Race', {
    blurb: 'Run round tiny planets and hop to the next. First to the rocket wins!',
    loop: 5, still: 2.45,
    draw(v, t) {
      const ctx = v.ctx, P = pw15HopPlanets, rk = { x: P[2].x, y: P[2].y - P[2].r };
      pw15HopSky(v, t);
      P.forEach(q => pw15HopPlanet(v, q));
      const lift = t > 3.75 ? Math.pow(t - 3.75, 2) * 70 : 0, inside = t > 3.6;
      pw15HopRocket(v, rk.x, rk.y, lift, inside ? 0 : null);
      for (const id of [1, 0]) {
        if (id === 0 && inside) continue;
        const w = pw15HopWhere(id, t);
        if (w.puff) { const ang = w.rot + Math.PI / 2 + 0.6; for (let k = 0; k < 3; k++) v.fillCircle(w.x + Math.cos(ang) * (8 + k * 6), w.y + Math.sin(ang) * (8 + k * 6), 4 - k, k ? 'rgba(255,255,255,0.7)' : '#ffb347'); }
        const mood = t > 3.7 ? (id ? 'wow' : 'joy') : w.air ? 'wow' : 'grit';
        pw15HopHero(v, id, w.x, w.y, w.rot, { face: 1, mood, sq: w.air ? -0.15 : Math.sin(t * 22 + id) * 0.08 });
        if (w.puff && id === 0) v.pill('boost!', w.x, w.y - 30, { size: 9, col: v.c.gold });
      }
      if (t > 3.6) { v.confetti(rk.x, rk.y - 20, v.seg(t, 3.6, 4.9)); v.sparkle(rk.x - 20, rk.y - 40, v.seg(t, 3.7, 4.3), v.c.gold); }
      if (t > 3.8) v.label('Pip wins!', v.W / 2, 26, 18, v.c.pip);
    },
  });
  // ----- END 15-4 Planet Hop Race preview -----
}
