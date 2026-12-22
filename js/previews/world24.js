/* Pip & Bo - Level previews for World 24 Toy Box Town (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw24. The whole file is skipped when the preview engine isn't loaded yet.
   Each level's preview sits between its own BEGIN/END lines (helpers pw24w = train, pw24j = jack-in-the-box,
   pw24p = pillow fort). */
'use strict';

if (typeof definePreview === 'function') {
  // a painting from the levels' own art files, kept as a picture
  const pw24pics = new Map();
  const pw24pic = (c, key, w, h, ox, oy, x, y, s, paint, rot) => { let cv = pw24pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(ox, oy); paint(q); pw24pics.set(key, cv); } if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(cv, -ox * s, -oy * s, w * s, h * s); c.restore(); } else c.drawImage(cv, x - ox * s, y - oy * s, w * s, h * s); };
  // ----- BEGIN 24-1 Wind-Up Train Ride preview -----
  // Bo's track layer runs ahead over the rug hills, planks fly out and the rails grow behind it, Pip rides on the roof of
  // the train; round the loop everybody goes. Then it is night and a very big puppy wants to play. The way repeats after
  // pw24wP px, so the loop has no seam.
  const pw24wP = 1500, pw24wK = 0.4, pw24wR = 74;
  const pw24wY = x => -58 - 42 * Math.sin(x / pw24wP * 6.2832) - 24 * Math.sin(x / pw24wP * 12.566 + 0.8), pw24wG = x => 34 - 26 * Math.sin(x / pw24wP * 6.2832 + 0.25) - 12 * Math.sin(x / pw24wP * 18.85);
  let pw24wT = null; // the way, a point every 6 px: [x, y, angle]
  const pw24wWay = () => {
    if (pw24wT) return pw24wT; const T = [], L = 640, y0 = pw24wY(L), a0 = Math.atan2(pw24wY(L + 2) - y0, 2); let x = 0, looped = false;
    while (x < pw24wP) { if (!looped && x >= L) { looped = true; const n = Math.round(6.2832 * pw24wR / 6); for (let i = 0; i < n; i++) { const a = a0 - i / n * 6.2832; T.push([L + pw24wR * (Math.sin(a0) - Math.sin(a)) + i / n * 10, y0 - pw24wR * (Math.cos(a0) - Math.cos(a)), a]); } x = L + 10; } const y = pw24wY(x), a = Math.atan2(pw24wY(x + 2) - y, 2); T.push([x, y, a]); x += 6 * Math.cos(a); } return pw24wT = T;
  };
  const pw24wAt = s => { const T = pw24wWay(), n = T.length, q = s / 6, i = Math.floor(q), u = q - i, g = k => { const m = ((k % n) + n) % n; return [T[m][0] + Math.floor(k / n) * pw24wP, T[m][1], T[m][2]]; }, a = g(i), b = g(i + 1); let d = b[2] - a[2]; d -= Math.round(d / 6.2832) * 6.2832; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + d * u]; };
  definePreview('Wind-Up Train Ride', {
    blurb: 'Bo builds the railway right in front of the train while Pip winds the key: over the rug, round the loops and away from a very big puppy.',
    loop: 6, still: 1.75,
    draw(v, t) {
      const c = v.ctx, D = RAILdraw, N = pw24wWay().length * 6, night = v.ease.inOut(v.seg(t, 3.2, 3.8)) * (1 - v.ease.inOut(v.seg(t, 5.4, 6))), s = 700 + t / 6 * N, bs = s + 215, dog = v.ease.out(v.seg(t, 3.7, 4.3)) * (1 - v.ease.inOut(v.seg(t, 5.1, 5.7)));
      // the camera keeps the train in the middle, also when it goes round a loop
      let mx = 0; for (let i = -6; i <= 6; i++) mx += pw24wAt(s + i * 60)[0] / 13; const cx = mx - 330;
      v.scene('rail-rug', 200 + (t < 3.5 ? t : t - 6) * 60, { y: -14 }); if (night > 0) { c.save(); c.globalAlpha = night; v.scene('rail-night', 60 + t * 60, { y: -14 }); c.restore(); }
      v.game(() => {
        c.save(); c.translate(0, 122); c.scale(pw24wK, pw24wK); c.translate(-cx, 0); const x0 = cx - 20, x1 = cx + 820;
        // the puppy, behind the hills
        if (dog > 0) { c.save(); c.translate(cx - 60 + dog * 150, -150 - Math.abs(Math.sin(t * 8)) * 16); D.face(t, { s: 1.2, open: 0.5 + 0.3 * Math.sin(t * 9), ear: 0.35 + 0.25 * Math.sin(t * 16), look: [0.9, 0.3] }); c.restore(); }
        // toys that hold the track up
        for (let i = Math.floor(x0 / 125); i <= x1 / 125; i++) { const x = i * 125 + 40, q = ((x % pw24wP) + pw24wP) % pw24wP, y = pw24wY(q) + 6, g = pw24wG(q) + 6, bx = pw24wAt(bs - 30)[0], u = v.seg(bx, x, x + 60), n = Math.max(1, Math.round((g - y) / 48)), kind = ((i % 4) + 4) % 4; if (u <= 0 || g - y < 16) continue; c.save(); c.translate(x, g); c.scale(1, v.ease.out(u)); for (let j = 0; j < n; j++) { c.save(); c.translate(0, -j * (g - y) / n); c.scale(1, (g - y) / n / 48); D.pic('pl' + kind + (kind * 3 + j) % 8, 64, 56, 32, 52, 0, 0, z => D.post(z, kind, (kind * 3 + j) % 8)); c.restore(); } c.restore(); }
        // the rug, striped, with flowers in it
        const hill = o => { c.beginPath(); c.moveTo(x0, 400); for (let x = x0; x <= x1; x += 14) c.lineTo(x, pw24wG(x) + o); c.lineTo(x1, 400); c.closePath(); }; c.fillStyle = '#1f4a30'; hill(0); c.fill(); ['#5fbf5a', '#3f9a4c', '#55b254', '#38904a', '#4ca850', '#2f8244'].forEach((m, i) => { c.fillStyle = m; hill(4 + i * 24); c.fill(); }); c.strokeStyle = '#a8e08a'; c.lineWidth = 3; c.beginPath(); for (let x = Math.floor(x0 / 12) * 12; x < x1; x += 12) { const y = pw24wG(x); c.moveTo(x, y + 4); c.lineTo(x - 3, y - 6); } c.stroke(); for (let i = Math.floor(x0 / 90); i < x1 / 90; i++) v.fillCircle(i * 90 + 30, pw24wG(i * 90 + 30) + 40 + (i & 1) * 24, 5, i % 3 ? '#fff6d8' : '#ffd23f'); if (night > 0) { c.fillStyle = `rgba(26,24,90,${0.42 * night})`; hill(-8); c.fill(); }
        // the rails, up to the layer
        const seg = (w, m, o, on) => { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); for (let k = Math.ceil((s - 620) / 6); k * 6 < bs + 14; k++) { const [x, y, a] = pw24wAt(k * 6), X = x - Math.sin(a) * o, Y = y + Math.cos(a) * o; if (on(k)) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); };
        c.lineCap = 'round'; c.lineJoin = 'round'; for (let k = Math.ceil((s - 620) / 24); k * 24 < bs; k++) { const [x, y, a] = pw24wAt(k * 24); c.strokeStyle = '#3a2238'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - Math.sin(a) * 6, y + Math.cos(a) * 6); c.lineTo(x - Math.sin(a) * 13, y + Math.cos(a) * 13); c.stroke(); } seg(12.6, '#3a2238', 5, () => 1); seg(8, '#e8b878', 5, () => 1); c.lineCap = 'butt'; seg(8, '#c88a50', 5, k => ((Math.floor(k / 8) % 2) + 2) % 2); seg(1.8, '#fffaf0', 2.4, () => 1);
        // the wagons, the engine, Pip on the roof with the key
        const lift = (a, x, y, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); }, rot = s * 0.12; ['dino', 'duck', 'ball'].forEach((k, j) => { const i = 3 - j, [x, y, a] = pw24wAt(s - 32 - i * 70); lift(a, x, y, () => { c.strokeStyle = '#2a1a30'; c.lineWidth = 4; c.beginPath(); c.moveTo(28, -9); c.lineTo(44, -9); c.stroke(); D.rider({ k }, i, t, null, Math.sin(t * 9 + i)); D.wagon(k, i); for (const X of [-18, 18]) D.wheel(X, -7, 7.4, rot, ['#ffd23f', '#e8584a', '#4fa8f0', '#5fc86a'][i % 4]); }); });
        const [x, y, a] = pw24wAt(s - 32), key = Math.sin(t * 9); lift(a, x, y, () => { D.engine({ tr: { v: 0 }, pip: {}, keyR: t * 7 }, t); for (const [X, R] of [[-19, 10.5], [4, 7.6], [22, 7.6]]) D.wheel(X, -R, R, rot * 9 / R, '#ffd23f'); });
        const top = Math.abs(((a % 6.2832) + 9.4248) % 6.2832 - 3.1416) > 1.4, [px, py, pa] = pw24wAt(s - 82); lift(pa, px, py, () => v.hero(0, 0, -32, { s: 1.06, face: 1, shadow: false, mood: top ? 'wow' : dog > 0.3 ? 'scared' : 'happy', hands: top || dog > 0.3 ? [[-13, -30], [13, -30]] : [[13 + key * 4, -20], [13 - key * 4, -16]] }));
        // Bo and the planks
        const [bx, by, ba] = pw24wAt(bs); lift(ba, bx, by, () => { D.pic('lay', 110, 90, 58, 74, 0, 0, z => D.layArt(z)); for (const X of [-34, -10, 16]) D.wheel(X, -6, 7, bs * 0.1, '#ffd23f'); v.hero(1, -2, -16, { s: 1.06, face: 1, shadow: false, mood: dog > 0.3 ? 'wow' : 'happy', hands: [[13, -17], [15, -13]] }); }); for (let i = 0; i < 3; i++) { const u = (t * 2.5 + i / 3) % 1; D.pic('plank', 40, 14, 20, 7, bx + 28 - u * 8 + i * 3, by - 48 + u * 44 - Math.sin(u * 3.14) * 24, z => D.plank(z), { rot: ba + (1 - u) * 5, s: 0.85 }); }
        c.restore();
      });
      if (night > 0) v.glow(...(() => { const [x, y] = pw24wAt(s + 40); return [(x - cx) * pw24wK, 122 + (y - 24) * pw24wK]; })(), 46, '#ffe6a8', 0.5 * night);
      if (dog > 0.3 && t < 4.9) v.label('WOOF!', 118, 30, 18, '#ffffff'); if (t > 1.2 && t < 2.1) v.label('WHEEE!', 196, 42 - v.seg(t, 1.2, 2.1) * 8, 18, '#ffd23f');
    },
  });
  // ----- END 24-1 Wind-Up Train Ride preview -----

  // ----- BEGIN 24-2 Jack-in-the-Box Launch preview -----
  // the box winds up and pops Pip over the dominoes: a glove knocks the first one down, and a cat opens its eyes
  definePreview('Jack-in-the-Box Launch', {
    blurb: 'Bo pops the spring, Pip flies and punches: over the toy shelves, past the cat, up to the lost teddy.',
    loop: 6, still: 2.32,
    draw(v, t) {
      const c = v.ctx, pic = pw24pic, night = v.ease.inOut(v.seg(t, 3.7, 4.1)) * (1 - v.seg(t, 5.7, 6)); let g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#a8d8f0'); g.addColorStop(1, '#fdf0d8'); c.fillStyle = g; c.fillRect(0, 0, 320, 180); for (let i = 0; i < 10; i += 2) { c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(i * 32, 0, 32, 180); }
      pic(c, 'win', 380, 320, 190, 60, 250, 24, 0.36, q => TOYroom.win(q, 0, 0, 220, 200, 'day')); pic(c, 'tedb', 130, 130, 65, 125, 36, 140, 0.8, q => TOY.teddy(q, 110, 3)); pic(c, 'glb', 130, 130, 65, 125, 302, 140, 0.62, q => TOY.globe(q, 110)); c.fillStyle = 'rgba(246,234,216,0.35)'; c.fillRect(0, 40, 320, 100);
      if (night > 0) { c.fillStyle = `rgba(20,24,84,${0.72 * night})`; c.fillRect(0, 0, 320, 180); }
      // the cat comes up behind the shelf
      if (night > 0) { const y = 176 - 66 * v.ease.out(v.seg(t, 3.9, 4.5)); c.save(); c.translate(76, y); const k = 0.52; c.scale(k, k); const E = '#4a2c30', M = '#a8714c'; for (const f of [-1, 1]) { c.fillStyle = E; c.beginPath(); c.moveTo(f * 26, -70); c.lineTo(f * 88, -146); c.lineTo(f * 104, -40); c.fill(); c.fillStyle = M; c.beginPath(); c.moveTo(f * 36, -72); c.lineTo(f * 84, -130); c.lineTo(f * 97, -44); c.fill(); } c.fillStyle = E; c.beginPath(); c.ellipse(0, 0, 112, 90, 0, 0, 6.3); c.fill(); c.fillStyle = M; c.beginPath(); c.ellipse(0, 0, 106, 84, 0, 0, 6.3); c.fill(); c.fillStyle = '#e8dccc'; c.beginPath(); c.ellipse(0, 50, 50, 30, 0, 0, 6.3); c.fill(); for (const f of [-1, 1]) { const op = v.seg(t, 4.2, 4.5); c.fillStyle = E; c.beginPath(); c.ellipse(f * 46, -8, 30, 28 * op + 3, 0, 0, 6.3); c.fill(); c.fillStyle = '#c8ff5a'; c.beginPath(); c.ellipse(f * 46, -8, 26, 25 * op, 0, 0, 6.3); c.fill(); c.fillStyle = '#1a1030'; c.beginPath(); c.ellipse(f * 46 + 8, -6, 11, 17 * op, 0, 0, 6.3); c.fill(); } c.fillStyle = '#ff9aa8'; c.beginPath(); c.moveTo(-11, 28); c.lineTo(11, 28); c.lineTo(0, 40); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; for (const f of [-1, 1]) for (const d of [-10, 2, 14]) { c.beginPath(); c.moveTo(f * 56, 44 + d * 0.5); c.lineTo(f * 140, 40 + d * 1.8); c.stroke(); } c.restore(); }
      // the shelf, the dominoes
      pic(c, 'shelf', 660, 90, 4, 4, 0, 140, 0.5, q => { TOY.shelf(q, -4, 650, 28, 3); q.fillStyle = '#4a2438'; q.fillRect(0, 28, 650, 60); });
      const hit = 2.3, dm = i => clamp((t - hit - 0.05 - i * 0.2) / 0.34, 0, 1); for (let i = 4; i >= 0; i--) { const a = dm(i), k = t > 5.6 ? 0 : a * a; pic(c, 'dom' + i, 50, 150, 38, 142, 196 + i * 28 + 6, 141, 0.56, q => { q.translate(-14, 0); TOY.domino(q, 28, 134, 1 + i * 2 % 6, 6 - i); }, k * 1.32); }
      // the box, the spring, Pip in the air
      const wind = v.seg(t, 0.5, 1.4) * (t < 1.45 ? 1 : 0), fl = v.seg(t, 1.45, 3.1), bx = 92 + v.ease.inOut(v.seg(t, 1.5, 3)) * 20 + (night > 0 ? v.seg(t, 4.4, 5.7) * 120 : 0), air = fl > 0 && fl < 1, by = 140 - (t > 4.6 && t < 5.2 ? Math.sin(v.seg(t, 4.6, 5.2) * 3.14) * 22 : 0);
      const pl = by - 45 + wind * 5 - (air ? 22 * Math.exp(-fl * 5) * Math.abs(Math.cos(fl * 20)) : 0), px = air ? v.lerp(92, 158, v.ease.out(Math.min(1, fl * 1.9))) - (fl > 0.55 ? (fl - 0.55) * 102 : 0) : bx, py = air ? pl - 25 * Math.sin(Math.min(1, fl) * 3.1416) : pl; for (const [w, m] of [[5, '#2a2440'], [2.8, '#a8b8d4']]) { c.strokeStyle = m; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(bx + (i & 1 ? 9 : -9), by - 36 + (pl + 36 - by) * i / 8); c.stroke(); } c.fillStyle = '#3a1430'; c.fillRect(bx - 13, pl - 1, 26, 5); c.fillStyle = '#ffd23f'; c.fillRect(bx - 12, pl, 24, 3);
      v.hero(1, bx - 28, by - 13, { s: 0.6, face: 1, mood: wind ? 'fierce' : 'happy', shadow: false }); c.fillStyle = '#2a1430'; c.fillRect(bx - 21, by - 38, 44, 32); g = c.createLinearGradient(0, by - 38, 0, by - 6); g.addColorStop(0, '#4fc0e8'); g.addColorStop(1, '#1f62a8'); c.fillStyle = g; c.fillRect(bx - 19.5, by - 36.5, 41, 29); c.fillStyle = '#ffd23f'; c.fillRect(bx - 19.5, by - 36.5, 41, 3.4); c.fillRect(bx - 19.5, by - 11, 41, 3.4); v.fillCircle(bx + 1, by - 21.5, 9, '#fff6e2'); v.star(bx + 1, by - 21.5, 6, '#ff6a54', 0); for (const x of [-13, 15]) { v.fillCircle(bx + x, by - 6, 7.4, '#2a1430'); v.fillCircle(bx + x, by - 6, 5.8, '#e8483a'); v.fillCircle(bx + x, by - 6, 2.2, '#ffd23f'); } const a = t < 1.45 ? wind * 14 : 0; c.strokeStyle = '#ffd23f'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx - 20, by - 21); c.lineTo(bx - 20 + Math.cos(a) * 5, by - 21 + Math.sin(a) * 5); c.stroke();
      const pu = Math.sin(v.seg(t, hit - 0.12, hit + 0.24) * 3.1416); v.hero(0, px, py, { s: 0.62, face: 1, mood: pu > 0 ? 'fierce' : air ? 'wow' : 'happy', shadow: false, vy: air ? -200 : 0 }); const gx = px + 9 + pu * 24, gy = py - 8; if (pu > 0) { c.strokeStyle = '#c8d4e8'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(px + 5 + (gx - px - 8) * i / 6, gy + (i & 1 ? 2.6 : -2.6)); c.stroke(); } v.fillCircle(gx, gy, 5.6 + pu * 2.5, '#3a0a1a'); v.fillCircle(gx, gy, 4.4 + pu * 2.5, '#e8303a'); v.fillCircle(gx + 1.6, gy - 2, 1.3, '#ffc0b8');
      if (t > 1.45 && t < 2) v.label('POP!', bx, 76 - v.seg(t, 1.45, 2) * 10, 17, '#ffd23f'); if (t > hit && t < hit + 0.5) { c.strokeStyle = '#fff6c8'; c.lineWidth = 2; v.circle(gx + 4, gy, 8 + v.seg(t, hit, hit + 0.5) * 16); c.globalAlpha = 1 - v.seg(t, hit, hit + 0.5); c.stroke(); c.globalAlpha = 1; }
      for (const [x, y, s] of [[128, 62, 1.7], [152, 46, 2]]) if (t < s || t > 5.8) v.star(x, y + Math.sin(t * 3 + x) * 2, 6.5, '#ffd23f', Math.sin(t * 2) * 0.2);
    },
  });
  // ----- END 24-2 Jack-in-the-Box Launch preview -----

  // ----- BEGIN 24-3 Slinky Stairs preview -----
  // Pip and Bo, the two ends of one slinky, flip over each other down endless stairs; halfway a vacuum cleaner joins in
  definePreview('Slinky Stairs', {
    blurb: 'You are the two ends of one slinky! Flip over each other down the whole house, from the attic to the pool.',
    loop: 6, still: 1.18,
    draw(v, t) {
      const c = v.ctx, pic = pw24pic, SX = 62, SY = 25, n = t / 0.75, i = Math.floor(n), u = v.clamp((n - i) / 0.82, 0, 1), sc = i + v.ease.inOut(n - i), cx = sc * SX, cy = sc * SY; let g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#cfeedd'); g.addColorStop(1, '#f4fae8'); c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      const bx = cx * 0.645; c.fillStyle = 'rgba(255,255,255,0.4)'; for (let a = 0; a < 9; a++) c.fillRect(((a * 40 - bx) % 320 + 320) % 320 - 16 + 0, 0, 18, 180);
      for (const [k, x, y] of [[0, 230, 20], [1, 60, 26], [2, 420, 40]]) { const X = ((x - bx) % 480 + 480) % 480 - 90; if (X > 330) continue; if (k === 0) pic(c, 'win', 380, 320, 190, 60, X, y, 0.36, q => TOYroom.win(q, 0, 0, 220, 200, 'day')); else pic(c, 'por' + k, 140, 160, 70, 80, X, y + 34, 0.5, q => TOYroom.pic(q, -44, -50, 88, 100, k + 1, 0)); }
      // the stairs: step k stands at (84 + k * SX - cx, 104 + k * SY - cy)
      for (let k = i + 6; k >= i - 3; k--) { const x = 84 + k * SX - cx, y = 100 + k * SY - cy; if (x < -SX - 8 || x > 330) continue; pic(c, 'stp' + (k & 1), 140, 330, 8, 10, x - SX / 2, y, 0.55, q => SLKDraw.col(q, { kind: 'carpet', n: k & 1 ? 2 : 1 }, SX / 0.55)); }
      // the vacuum cleaner bounces down behind them
      const vk = v.ease.inOut(v.seg(t, 2.6, 3.4)) * (1 - v.ease.inOut(v.seg(t, 5.1, 5.9))); if (vk > 0) { const x = -70 + vk * 92, y = 46 + (x + 60) * 0.36 - Math.abs(Math.sin(t * 9)) * 6; pic(c, 'vbag', 170, 170, 85, 150, x - 15, y - 26, 0.42, q => SLKDraw.vacBag(q)); pic(c, 'vac', 260, 150, 110, 130, x, y, 0.42, q => SLKDraw.vacBody(q)); for (const d of [-52, 34]) { v.fillCircle(x + d * 0.42, y - 6, 7.6, '#1a1024'); v.fillCircle(x + d * 0.42, y - 6, 5, '#5a5070'); } for (const d of [2, 17]) { v.fillCircle(x + d, y - 28, 6.4, '#3a0a20'); v.fillCircle(x + d, y - 28, 5.2, '#fffbe0'); v.fillCircle(x + d + 2, y - 27.4, 2.3, '#2a1030'); } }
      // the two ends: the one behind flips over the one in front
      const at = k => [84 + k * SX - cx, 100 + k * SY - cy], A = at(i), B = at(i + 1), D = at(i + 2), F = [v.lerp(A[0], D[0], u), v.lerp(A[1], D[1], u) - Math.sin(u * 3.1416) * 62 - 6 * Math.sin(u * 3.1416)], rot = u * 6.2832, fly = i & 1, E = []; E[fly] = [F[0], F[1] - 9, u < 1 ? rot : 0]; E[1 - fly] = [B[0], B[1] - 9, 0];
      const P = E.map(e => { const s = Math.sin(e[2]), q = -Math.cos(e[2]); return [e[0] + s * 11, e[1] + q * 11, s, q]; }); for (const k of [1 - fly, fly]) { const e = E[k]; c.save(); c.translate(e[0], e[1]); c.rotate(e[2]); v.hero(k, 0, 9, { s: 0.7, face: 1, mood: k === fly && u < 1 ? 'wow' : 'happy', shadow: false }); c.restore(); }
      const f0 = c.lineCap; c.lineCap = 'round'; const at2 = q => { const a = P[0], b = P[1], K = 26 + Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.42, w = 1 - q, X = [a[0], a[0] + a[2] * K, b[0] + b[2] * K, b[0]], Y = [a[1], a[1] + a[3] * K, b[1] + b[3] * K, b[1]], h = Z => w * w * w * Z[0] + 3 * w * w * q * Z[1] + 3 * w * q * q * Z[2] + q * q * q * Z[3], d = Z => w * w * (Z[1] - Z[0]) + 2 * w * q * (Z[2] - Z[1]) + q * q * (Z[3] - Z[2]); return [h(X), h(Y), Math.atan2(d(Y), d(X)) + 1.5708]; };
      for (const f of [0, 1]) for (let k = 0; k < 26; k++) { const z = k / 25, q = at2(z - Math.sin(z * 6.283) * 0.07); for (const [w, m] of f ? [[3, 'rgba(40,16,50,0.85)'], [1.9, SLKDraw.hue[Math.round(z * 37)]]] : [[1.8, '#5a2a68']]) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.ellipse(q[0], q[1], 9, 3.3, q[2], f ? -0.1 : 3.04, f ? 3.24 : 6.38); c.stroke(); } } c.lineCap = f0;
      for (let k = i - 1; k < i + 6; k++) if (k % 2 === 0 && k > n - 0.6) { const [x, y] = at(k + 0.5); if (x < 330) v.star(x, y - 74 + Math.sin(t * 3 + k) * 2, 6.5, '#ffd23f', Math.sin(t * 2 + k) * 0.2); } if (u >= 1 || (i > 0 && u < 0.25)) v.label('Perfect!', (u >= 1 ? D : B)[0], (u >= 1 ? D : B)[1] - 40, 11, '#ffffff');
    },
  });
  // ----- END 24-3 Slinky Stairs preview -----

  // ----- BEGIN 24-4 Pillow Fort Battle preview -----
  // A bedroom with two pillow forts, a teddy flag on each. Pip aims (dotted arc) and lobs a bunny plushie that knocks
  // the top pillow off Bo's front wall; Bo tosses one back that plops short. Pip aims again, right at Bo's teddy:
  // it wobbles and topples off the fort. "Pip wins!" with confetti while Bo is dizzy.
  const pw24pFY = 150, pw24pB = 12, pw24pH = [2, 3, 3, 5, 3];
  const pw24pX = (side, i) => (side ? 298 - i * 13 : 22 + i * 13);
  const pw24pCol = [['#ffb08f', '#ffd6c4'], ['#8fb6ff', '#cfe0ff']];
  const pw24pArc = (a, b, h, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 4 * h * u * (1 - u) });
  const pw24pBlock = (v, x, y, side, k, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    c.fillStyle = pw24pCol[side][k % 2]; c.strokeStyle = v.c.ink; c.lineWidth = 1.3;
    v.rr(-6, -6, 12, 12, 3.5); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-1.5, -2.5, 3.5, 1.6, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  // the teddy with its flag, feet at (x, y), tipped by rot about its feet
  const pw24pTeddy = (v, x, y, side, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.strokeStyle = v.c.ink; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(6, -6); c.lineTo(6, -30); c.stroke();
    c.fillStyle = side ? v.c.bo : v.c.pip; c.beginPath(); c.moveTo(6, -30); c.lineTo(17, -26.5); c.lineTo(6, -23); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b07a4a';
    c.beginPath(); c.ellipse(0, -6, 6, 6.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    for (const ex of [-4.5, 4.5]) { c.beginPath(); c.arc(ex, -18.5, 2.6, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, -14.5, 5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#e9c9a0'; c.beginPath(); c.ellipse(0, -13, 2.4, 1.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = v.c.ink; c.fillRect(-2.4, -16.4, 1.4, 1.4); c.fillRect(1, -16.4, 1.4, 1.4);
    c.restore();
  };
  const pw24pBunny = (v, x, y, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.fillStyle = '#ff9fcf'; c.strokeStyle = v.c.ink; c.lineWidth = 1.2;
    for (const ex of [-2.5, 2.5]) { c.beginPath(); c.ellipse(ex, -7, 1.8, 4, ex * 0.08, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = v.c.ink; c.fillRect(-2.2, -1.5, 1.2, 1.2); c.fillRect(1, -1.5, 1.2, 1.2);
    c.restore();
  };
  const pw24pDots = (v, a, b, h, k, col) => {
    const c = v.ctx, n = 12;
    c.fillStyle = col;
    for (let i = 1; i <= Math.round(n * k); i++) { const p = pw24pArc(a, b, h, i / n); c.globalAlpha = 0.85; c.beginPath(); c.arc(p.x, p.y, 1.7, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    if (k >= 1) { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, 7, 0, Math.PI * 2); c.stroke(); }
  };
  definePreview('Pillow Fort Battle', {
    blurb: 'Build your pillow fort and toss plushies to topple the other teddy!',
    loop: 6.4, still: 3.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease, FY = pw24pFY, B = pw24pB;
      // the bedroom: striped wallpaper, a window with the moon, the rug
      c.fillStyle = '#f6e2c6'; c.fillRect(0, 0, 320, 180);
      c.fillStyle = 'rgba(255,170,140,0.18)'; for (let x = 0; x < 320; x += 24) c.fillRect(x, 0, 10, FY);
      c.fillStyle = '#2b3566'; c.strokeStyle = '#a8794a'; c.lineWidth = 4; v.rr(132, 18, 56, 44, 4); c.fill(); c.stroke();
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(170, 34, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2b3566'; c.beginPath(); c.arc(173, 32, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a8794a'; c.fillRect(158, 18, 4, 44);
      c.fillStyle = '#c99567'; c.fillRect(0, FY, 320, 30);
      c.fillStyle = '#ffc9b0'; v.rr(8, FY + 4, 146, 16, 6); c.fill();
      c.fillStyle = '#bcd3ff'; v.rr(166, FY + 4, 146, 16, 6); c.fill();
      c.strokeStyle = '#fffaf0'; c.setLineDash([3, 3]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(160, FY + 2); c.lineTo(160, FY + 22); c.stroke(); c.setLineDash([]);
      // the timeline: aim 0.2-1.0, toss 1.0-1.6 knocks Bo's shield pillow, Bo tosses back 1.8-2.4,
      // aim 2.4-3.0, toss 3.0-3.6 hits the teddy, wobble 3.6-3.95, topple 3.95-4.5, win 4.5+
      const hit1 = t >= 1.6, topT = v.seg(t, 3.95, 4.5);
      // the forts
      for (let side = 0; side < 2; side++) for (let i = 0; i < 5; i++) {
        const h = pw24pH[i] - (side && i === 3 && hit1 ? 1 : 0);
        for (let k = 0; k < h; k++) pw24pBlock(v, pw24pX(side, i), FY - k * B - 6, side, k + i, 0);
      }
      // Pip's teddy stays put; Bo's wobbles then topples off the back
      pw24pTeddy(v, pw24pX(0, 2), FY - 3 * B, 0, Math.sin(t * 2) * 0.04);
      const wob = t >= 3.6 && t < 3.95 ? Math.sin((t - 3.6) * 40) * 0.25 * (1 - v.seg(t, 3.6, 3.95) * 0.3) : 0;
      if (t < 3.95) pw24pTeddy(v, pw24pX(1, 2), FY - 3 * B, 1, wob);
      else {
        const tx = pw24pX(1, 2) + e.out(topT) * 6, ty = FY - 3 * B + e.in(topT) * B;
        pw24pTeddy(v, tx, ty, 1, e.out(topT) * 1.45);
        if (t > 4.5 && t < 4.9) v.puff(tx + 12, FY - 2 * B, v.seg(t, 4.5, 4.9));
      }
      // the knocked-off pillow bounces away behind Bo's fort
      if (hit1) {
        const u = v.seg(t, 1.6, 2.3), bx = pw24pX(1, 3) + 26 * u, by = FY - 4 * B - 6 - Math.sin(u * Math.PI) * 18 + u * (4 * B);
        pw24pBlock(v, bx, Math.min(by, FY - 6), 1, 4, u * 3);
        if (u < 1) v.puff(pw24pX(1, 3), FY - 4.5 * B, v.seg(t, 1.6, 2.0));
        if (t < 2.3) v.label('Bonk!', pw24pX(1, 3) - 4, FY - 6 * B - 6 - u * 8, 13, v.c.gold);
      }
      // Pip and Bo
      const win = t >= 4.5;
      const pa = { x: 120, y: 120 }, t1 = { x: pw24pX(1, 3), y: FY - 4.5 * B }, t2 = { x: pw24pX(1, 2) + 1, y: FY - 3 * B - 12 };
      const aiming = (t > 0.2 && t < 1.0) || (t > 2.4 && t < 3.0);
      const pipY = win ? FY + v.hop(v.phase(t, 0.5), 10) : FY;
      v.hero(0, 110, pipY, { s: 0.85, face: 1, mood: win ? 'joy' : aiming ? 'grit' : 'happy', sq: aiming ? 0.12 : 0 });
      const boHit = t > 1.6 && t < 2.0, boDizzy = t > 4.2;
      v.hero(1, 212, FY - (t > 1.8 && t < 2.1 ? 4 : 0), { s: 0.85, face: -1, mood: boDizzy ? 'dizzy' : boHit ? 'wow' : 'happy' });
      // Pip's plushies: aim arc, then the toss
      if (t > 0.2 && t < 1.0) { pw24pDots(v, pa, t1, 46, e.out(v.seg(t, 0.2, 0.8)), v.c.pip); pw24pBunny(v, pa.x - 2, pa.y + 2, 0); }
      if (t >= 1.0 && t < 1.6) { const p = pw24pArc(pa, t1, 46, v.seg(t, 1.0, 1.6)); pw24pBunny(v, p.x, p.y, t * 9); }
      if (t >= 1.6 && t < 2.5) { const u = v.seg(t, 1.6, 2.2); pw24pBunny(v, t1.x - 18 * u, Math.min(t1.y + 60 * u * u - 16 * u, FY - 6), 0); }
      if (t > 2.4 && t < 3.0) { pw24pDots(v, pa, t2, 40, e.out(v.seg(t, 2.4, 2.85)), v.c.pip); pw24pBunny(v, pa.x - 2, pa.y + 2, 0); if (t > 2.75) v.label('Teddy!', t2.x, t2.y - 22, 11, v.c.pip); }
      if (t >= 3.0 && t < 3.6) { const p = pw24pArc(pa, t2, 40, v.seg(t, 3.0, 3.6)); pw24pBunny(v, p.x, p.y, t * 9); }
      if (t >= 3.6 && t < 4.4) { const u = v.seg(t, 3.6, 4.2); pw24pBunny(v, t2.x - 20 * u, Math.min(t2.y + 70 * u * u - 14 * u, FY - 6), 0); }
      if (t >= 3.6 && t < 3.9) v.sparkle(t2.x, t2.y, v.seg(t, 3.6, 3.9));
      // Bo's toss back, short: it plops on the rug
      const ba = { x: 202, y: 120 }, bb = { x: 96, y: FY - 6 };
      if (t >= 1.9 && t < 2.5) { const p = pw24pArc(ba, bb, 34, v.seg(t, 1.9, 2.5)); pw24pBunny(v, p.x, p.y, -t * 9); }
      if (t >= 2.5 && !win) { pw24pBunny(v, bb.x, bb.y, 0); if (t < 2.9) v.label('Plop', bb.x, bb.y - 16, 10, v.c.bo); }
      if (t >= 3.95 && t < 4.6) v.label('Topple!', 262, 70 - topT * 6, 15, v.c.gold);
      if (win) { v.confetti(110, 110, v.seg(t, 4.5, 6.2)); v.label('Pip wins!', 160, 92, 20, v.c.gold); }
    },
  });
  // ----- END 24-4 Pillow Fort Battle preview -----
}
