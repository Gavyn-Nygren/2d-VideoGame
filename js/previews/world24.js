/* Pip & Bo - Level previews for World 24 Toy Box Town (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw24. The whole file is skipped when the preview engine isn't loaded yet.
   Each level's preview sits between its own BEGIN/END lines (helpers pw24w = train, pw24j = jack-in-the-box, pw24s = slinky,
   pw24f = pillow fort). All of it is the levels' own art (RAILdraw, JACKDraw, SLKDraw, FORTDraw), posed here by the clock. */
'use strict';

if (typeof definePreview === 'function') {
  // the level's painters at their own size: k card px to a game px, (x, y) of the game at (X, Y) of the card
  const pw24own = (v, k, x, y, X, Y, fn) => { const c = v.ctx; c.save(); c.translate(X, Y); c.scale(k, k); c.translate(-x, -y); try { v.game(() => Quill.bare(fn)); } finally { c.restore(); } };
  const pw24pure = paint => c => { const u = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = u; } };
  const pw24star = (v, x, y, r, a) => v.pic('star', [-20, -20, 20, 20], pw24pure(c => TOY.star(c, 14, '#d6a848')), x, y, r / 14, { rot: a });
  // While pictures of a card are still being painted (a slow computer, the first time a page is opened) the card stands
  // still, with a turning star or its last whole picture, so that nobody sees a cat of eyes and whiskers or a room without
  // beds. From World 27's cards, with World 37's cure for
  // cards that waited for good.
  const pw24Whole = (name, spec) => {
    const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
    definePreview(name, Object.assign(spec, { draw(v, t) {
      const c = v.ctx, cv = c.canvas, now = performance.now();
      if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
      const h = v.pw24 && v.pw24.name === name ? v.pw24 : (v.pw24 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
      if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
      if (h.at >= 0 || !h.last) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries)); // (every waiting card has its turn in each frame, a longer one each time: where drawing alone takes 5 ms, nothing would ever be painted)
      const u = v.t = mod(t - h.lag), was = PV.busy; PV.busy = false; draw(v, u); const missing = PV.busy; PV.busy = was || missing;
      if (!missing) {
        h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; return; } // (once round without a gap: no copies any more)
        if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
        const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
      }
      h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
      if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
      else { const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#59605d'); g.addColorStop(1, '#343836'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); PV.paced = false; pw24star(v, v.W / 2, v.H / 2, 17, now / 900); PV.paced = true; }
      c.restore();
    } }));
  };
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
  pw24Whole('Wind-Up Train Ride', {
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
        // the rug: hills of old carpet, one picture for the whole way round
        for (let i = Math.floor(x0 / pw24wP); i * pw24wP < x1; i++) v.pic('hill', [-8, -40, pw24wP + 8, 300], pw24pure(z => RAILbg.cloth(z, pw24wP, 300, pw24wG, { pat: 'rug', cols: ['#5a6e4c', '#8a9468', '#a8503c', '#d9c18a', '#44583f'], size: 60, seed: 4, rim: '#efe0a8', n: 1 })), i * pw24wP, 0, 1);
        if (night > 0) { c.fillStyle = `rgba(24,28,58,${0.5 * night})`; c.beginPath(); c.moveTo(x0, 400); for (let x = x0; x <= x1; x += 14) c.lineTo(x, pw24wG(x) - 7); c.lineTo(x1, 400); c.fill(); }
        // the rails, up to the layer
        const seg = (w, m, o, on) => { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); for (let k = Math.ceil((s - 620) / 6); k * 6 < bs + 14; k++) { const [x, y, a] = pw24wAt(k * 6), X = x - Math.sin(a) * o, Y = y + Math.cos(a) * o; if (on(k)) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); };
        c.lineCap = 'round'; c.lineJoin = 'round'; for (let k = Math.ceil((s - 620) / 24); k * 24 < bs; k++) { const [x, y, a] = pw24wAt(k * 24); c.strokeStyle = TOY.I; c.lineWidth = 8; c.beginPath(); c.moveTo(x - Math.sin(a) * 6, y + Math.cos(a) * 6); c.lineTo(x - Math.sin(a) * 13, y + Math.cos(a) * 13); c.stroke(); } seg(12.6, TOY.I, 5, () => 1); seg(8, '#c89a62', 5, () => 1); c.lineCap = 'butt'; seg(8, '#a4743f', 5, k => ((Math.floor(k / 8) % 2) + 2) % 2); seg(1.8, '#f0dfba', 2.4, () => 1);
        // the wagons, the engine, Pip on the roof with the key
        const lift = (a, x, y, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); }, rot = s * 0.12; ['dino', 'duck', 'ball'].forEach((k, j) => { const i = 3 - j, [x, y, a] = pw24wAt(s - 32 - i * 70); lift(a, x, y, () => { c.strokeStyle = TOY.I; c.lineWidth = 4; c.beginPath(); c.moveTo(28, -9); c.lineTo(44, -9); c.stroke(); D.rider({ k }, i, t, null, Math.sin(t * 9 + i)); D.wagon(k, i); for (const X of [-18, 18]) D.wheel(X, -7, 7.4, rot); }); });
        const [x, y, a] = pw24wAt(s - 32), key = Math.sin(t * 9); lift(a, x, y, () => { D.engine({ tr: { v: 0 }, pip: {}, keyR: t * 7 }, t); for (const [X, R] of [[-19, 10.5], [4, 7.6], [22, 7.6]]) D.wheel(X, -R, R, rot * 9 / R); });
        const top = Math.abs(((a % 6.2832) + 9.4248) % 6.2832 - 3.1416) > 1.4, [px, py, pa] = pw24wAt(s - 82); lift(pa, px, py, () => v.hero(0, 0, -32, { s: 1.06, face: 1, shadow: false, mood: top ? 'wow' : dog > 0.3 ? 'scared' : 'happy', hands: top || dog > 0.3 ? [[-13, -30], [13, -30]] : [[13 + key * 4, -20], [13 - key * 4, -16]] }));
        // Bo and the planks
        const [bx, by, ba] = pw24wAt(bs); lift(ba, bx, by, () => { D.pic('lay', 110, 90, 58, 74, 0, 0, z => D.layArt(z)); for (const X of [-34, -10, 16]) D.wheel(X, -6, 7, bs * 0.1); v.hero(1, -2, -16, { s: 1.06, face: 1, shadow: false, mood: dog > 0.3 ? 'wow' : 'happy', hands: [[13, -17], [15, -13]] }); }); for (let i = 0; i < 3; i++) { const u = (t * 2.5 + i / 3) % 1; D.pic('plank', 40, 14, 20, 7, bx + 28 - u * 8 + i * 3, by - 48 + u * 44 - Math.sin(u * 3.14) * 24, z => D.plank(z), { rot: ba + (1 - u) * 5, s: 0.85 }); }
        c.restore();
      });
      if (night > 0) v.glow(...(() => { const [x, y] = pw24wAt(s + 40); return [(x - cx) * pw24wK, 122 + (y - 24) * pw24wK]; })(), 46, '#ffe6a8', 0.5 * night);
      if (dog > 0.3 && t < 4.9) v.label('WOOF!', 118, 30, 18, '#f4ecd8'); if (t > 1.2 && t < 2.1) v.label('WHEEE!', 196, 42 - v.seg(t, 1.2, 2.1) * 8, 18, '#ecc766');
    },
  });
  // ----- END 24-1 Wind-Up Train Ride preview -----

  // ----- BEGIN 24-2 Jack-in-the-Box Launch preview -----
  // the box winds up and pops Pip at the dominoes: a glove knocks the first one down. Then it is night, and a cat opens its eyes
  pw24Whole('Jack-in-the-Box Launch', {
    blurb: 'Bo pops the spring, Pip flies and punches: over the toy shelves, past the cat, up to the lost teddy.',
    loop: 6, still: 2.36,
    draw(v, t) {
      const c = v.ctx, E = v.ease.inOut, S = v.seg, night = E(S(t, 3.6, 4)) * (1 - E(S(t, 5.6, 6))), D = JACKDraw, hit = 2.3; v.scene('toy-day', 60 + t * 2, { y: -8 }); if (night > 0) { c.save(); c.globalAlpha = night; v.scene('toy-night', 20 + t * 2, { y: -8 }); c.restore(); }
      pw24own(v, 0.56, 0, 0, 0, 142, () => {
        const wind = t < 1.45 ? S(t, 0.5, 1.4) * 3 : 0, fl = S(t, 1.45, 3.2), air = fl > 0 && fl < 1, hop = t > 4.5 && t < 5.1 ? Math.sin(S(t, 4.5, 5.1) * 3.14) * 46 : 0, bx = 150 + E(S(t, 1.7, 3.2)) * 26 + E(S(t, 4.3, 5.8)) * 230 - E(S(t, 5.8, 6)) * 256, since = t - 1.45;
        const b = { x: bx, y: -hop, tilt: 0, wind, spr: since > 0 ? 42 * Math.exp(-since * 2.6) * Math.cos(since * 17) : wind * 6, popT: since > 0 ? since : 9, pin: 0, crank: wind * 6.3 + t, sq: hop ? 0 : Math.max(0, wind * 0.3), out: 0, wheel: bx * 0.07, vx: 0 }, st = { box: b, kite: { st: 'none', t: 9, vsw: 0 }, phase: 'go', pip: null };
        const u = Math.min(1, fl * 1.72), top = JACK.top(b), px = air ? (fl < 0.58 ? v.lerp(150, 296, v.ease.out(u)) : v.lerp(296, bx, (fl - 0.58) / 0.42)) : bx, py = air ? (fl < 0.58 ? v.lerp(top, -196, v.ease.out(u)) : v.lerp(-196, top, Math.pow((fl - 0.58) / 0.42, 2))) : top; st.pip = { mode: air ? 'free' : 'box', x: px, y: py, vx: air ? 60 : 0, vy: air && fl < 0.5 ? -420 : 80, face: 1, punch: Math.max(0, 0.3 - Math.abs(t - hit + 0.12)) * (t > hit - 0.26 ? 1 : 0), dizzy: 0, ground: 0, has: null };
        // the cat gets up behind the shelf
        if (night > 0) { const up = v.ease.out(S(t, 3.9, 4.6)) * (1 - S(t, 5.6, 5.95)); TOY.cat(150, 90 - up * 190, 230, t, { night: true, gaze: [clamp((bx - 150) / 200, -1, 1), 0.3], open: S(t, 4.3, 4.6), mood: 'hunt', tilt: 0.04 * Math.sin(t * 3) }); }
        const falls = i => clamp((t - hit - 0.05 - i * 0.18) / 0.34, 0, 1), back = 1 - S(t, 5.75, 6); for (let i = 4; i >= 0; i--) { const a = falls(i); D.dom([1 + i * 2 % 6, 6 - i], 352 + i * 50, 0, a * a * 1.3 * back); }
        for (let i = 0; i < 2; i++) D.pic('chunk' + i, 330, 500, 14, 16, i * 298 - 4, 0, z => D.chunk(z, 'shelf', i * 2));
        D.box(st, t); D.pip(st, t); if (t > hit && t < hit + 0.45) { const q = S(t, hit, hit + 0.45); c.globalAlpha = 1 - q; Quill.lines(ctx, Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + 0.3, r0 = 26 + q * 30; return [344 + Math.cos(a) * r0, -150 + Math.sin(a) * r0, 344 + Math.cos(a) * (r0 + 22), -150 + Math.sin(a) * (r0 + 22)]; }), 5, '#f6e6b4', { a: 0.2, b: 0.5 }); c.globalAlpha = 1; }
      });
      if (t > 1.45 && t < 2) v.label('POP!', 84, 52 - S(t, 1.45, 2) * 10, 17, '#ecc766'); for (const [x, y, s] of [[122, 60, 1.72], [146, 42, 1.95]]) if (t < s || t > 5.8) pw24star(v, x, y + Math.sin(t * 3 + x) * 2, 7, Math.sin(t * 2) * 0.2);
    },
  });
  // ----- END 24-2 Jack-in-the-Box Launch preview -----

  // ----- BEGIN 24-3 Slinky Stairs preview -----
  // Pip and Bo, the two ends of one slinky, flip over each other down the stairs of the house; halfway the vacuum cleaner joins in
  const pw24sW = 116, pw24sH = 47;
  pw24Whole('Slinky Stairs', {
    blurb: 'You are the two ends of one slinky! Flip over each other down the whole house, from the attic to the pool.',
    loop: 6, still: 1.18,
    draw(v, t) {
      const SX = pw24sW, SY = pw24sH, n = t / 0.75, i = Math.floor(n), u = v.clamp((n - i) / 0.82, 0, 1), sc = i + v.ease.inOut(n - i); v.scene('house-landing', 90 + sc * 16, { y: 0 });
      pw24own(v, 0.55, sc * SX, sc * SY, 84, 104, () => {
        const at = k => [k * SX, k * SY]; for (let k = i + 5; k >= i - 3; k--) { const [x, y] = at(k), m = ((k % 4) + 4) % 4; SLKDraw.pic('pvst' + m, SX + 22, 330, 8, 14, x - SX / 2, y, z => { z.beginPath(); z.rect(-8, -14, SX + 22, 330); z.clip(); SLKDraw.col(z, { kind: 'carpet', n: m }, SX); }); }
        const vk = v.ease.inOut(v.seg(t, 2.6, 3.3)) * (1 - v.ease.inOut(v.seg(t, 5.2, 5.9))); if (vk > 0) { const x = sc * SX - 300 + vk * 175, y = Math.round((x - 10) / SX) * SY; SLKDraw.vacuum({ vac: { x, y: v.lerp(y, (x + 20) / SX * SY, 0.6) - Math.abs(Math.sin(t * 9)) * 7, spin: t * 9, nap: 0, full: 0, bonk: 0, on: 1 }, e: [{ x: sc * SX }, { x: sc * SX }] }, t); }
        // the end behind flips over the one in front
        const A = at(i), B = at(i + 1), Z = at(i + 2), fly = i & 1, h = Math.sin(u * 3.1416), e = [], base = id => ({ id, face: 1, walk: 0, ch: 0, sq: 0, vx: 0, vy: 0 }); e[fly] = Object.assign(base(fly), u < 1 ? { st: 'air', x: v.lerp(A[0], Z[0], u), y: v.lerp(A[1], Z[1], u) - 120 * h, rot: u * 6.2832 } : { st: 'on', x: Z[0], y: Z[1], rot: 0 }); e[1 - fly] = Object.assign(base(1 - fly), { st: 'on', x: B[0], y: B[1], rot: 0 });
        const st = { e, combo: 3, phase: 'show', vac: { on: vk > 0.3 }, flap: 0, last: fly }; SLKDraw.coil(st, t); for (const q of e) SLKDraw.hero(st, q, t);
        for (let k = i - 1; k < i + 5; k++) if (k % 2 === 0 && k > n - 0.6) { const [x, y] = at(k + 0.5); SLKDraw.pic('pvstar', 44, 44, 22, 22, x, y - 150 + Math.sin(t * 3 + k) * 4, z => TOY.star(z, 15, '#d6a848'), { rot: Math.sin(t * 2 + k) * 0.2 }); }
      });
      if (u >= 1 || (i > 0 && u < 0.25)) { const k = (u >= 1 ? i + 2 : i + 1) - sc; v.label('Perfect!', 84 + k * SX * 0.55, 104 + k * SY * 0.55 - 44, 12, '#f4ecd8'); }
    },
  });
  // ----- END 24-3 Slinky Stairs preview -----

  // ----- BEGIN 24-4 Pillow Fort Battle preview -----
  // A quilt goes up: the last soft thing drops off a balloon, the teddy kings sit down on top. A pillow each way, both
  // forts wobble, then Pip throws the plush whale: Bo's fort goes over and Pip gets the crown. The quilt comes down again.
  const pw24fK = 0.36, pw24fX = 298, pw24fTower = ['bed', 'cushion', 'keep', 'brick', 'roll'];
  const pw24fArc = (a, b, h, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * h * u * (1 - u)];
  const pw24fFluff = (D, x, y, n, u, seed) => { if (u <= 0 || u >= 1) return; const R = Brush.rng(seed); for (let i = 0; i < n; i++) { const a = R(-3.1, 0), q = R(0.4, 1) * 150, w = 1 - (1 - u) * (1 - u); D.feather({ x: x + Math.cos(a) * q * w + Math.sin(u * 9 + i) * 8, y: y + Math.sin(a) * q * w * 0.8 + u * u * 150, a: i + u * 6, s: R(0.9, 1.5), col: i % 5 ? 0 : 1 + i % 2 }, Math.min(1, (1 - u) * 3)); } };
  pw24Whole('Pillow Fort Battle', {
    blurb: 'Stack a soft fort for your teddy king, then throw pillows, socks and one plush whale until the other king falls off his.',
    loop: 6.4, still: 4.78,
    draw(v, t) {
      const c = v.ctx, D = FORTDraw, S = v.seg, FY = PFORT.FY, CX = PFORT.CX, st = { R: { k: 'castle' }, midJ: 0 };
      v.scene('fort-castle', 4, { y: 0 });
      v.game(() => Quill.bare(() => {
        c.save(); c.translate(160, 180); c.scale(pw24fK, pw24fK); c.translate(-CX, -(FY + 62));
        D.pic('floor0', 704, 190, 2, 32, CX - 350, FY - 58, z => TOYroom.floor(z, 700, 156, 0, '#a07048')); D.pic('floor0', 704, 190, 2, 32, CX - 1050, FY - 58, z => TOYroom.floor(z, 700, 156, 0, '#a07048')); D.pic('floor0', 704, 190, 2, 32, CX + 350, FY - 58, z => TOYroom.floor(z, 700, 156, 0, '#a07048')); for (const s of [0, 1]) D.pic('rug' + s, 690, 130, s ? 10 : 680, 44, CX, FY, z => D.rug(z, s)); D.box0(st);
        const drop = u => 1 - v.ease.out(u) + Math.sin(Math.min(1, u) * 3.14) * 0.03, fall = S(t, 4.5, 5.4), top = PFORT.top();
        for (const k of [0, 1]) {
          const s = k ? 1 : -1, bx = CX + s * pw24fX; c.save(); c.translate(bx - PFORT.bx(k), 0); D.bed(st, k); c.restore();
          const h0 = k ? 2.85 : 3.15, wob = t > h0 && t < 4.5 ? Math.sin((t - h0) * 13) * 0.1 * Math.exp(-(t - h0) * 2) * s : 0, th = k ? fall * fall * 1.5 : 0; let h = 0; // how far the fort leans
          const put = (H, i, fn) => { const a = (wob + th * (0.45 + i * 0.14)) * (i ? 1 : 0.1), y = top - Math.cos(a) * H + (i ? th * th * 40 * i : 0), x = bx + Math.sin(a) * H; c.save(); c.translate(x, y); c.rotate(a * 1.1); fn(); c.restore(); };
          pw24fTower.forEach((kind, i) => { const [hw, hh] = PFORT.KIND[kind]; h += hh; const late = i === 4 ? S(t, 0.62 + k * 0.12, 0.85 + k * 0.12) : 1; if (late > 0) put(h + (1 - late * late) * 90, i, () => D.boxPic(kind, k, i % 4, 0, 0)); else { const y = top - h - 90, sw = Math.sin(t * 5 + k) * 0.05; c.save(); c.translate(bx, y - 96); c.rotate(sw); c.strokeStyle = '#d9c08a'; c.lineWidth = 2.4; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 36); c.lineTo(q * hw * 0.7, 96 - hh); c.stroke(); } D.balPic(k); D.boxPic(kind, k, i % 4, 0, 96); c.restore(); } h += hh; });
          const sit = S(t, 1.05 + k * 0.12, 1.35 + k * 0.12), K = PFORT.KIND.king; if (sit > 0) { const scared = k ? t > 2.85 && t < 4.5 : t > 3.15 && t < 3.9, H = h + K[1] + (1 - sit * sit) * 130, face = m => D.kingPic(k, m); if (!k || fall <= 0) put(H, 5, () => { face(scared ? 1 : 0); D.crown(0, -26, 0, 0.95); }); else { const u = S(t, 4.5, 5.25), [x, y] = pw24fArc([bx, top - H], [CX + 118, FY - 4], 70, u); c.save(); c.translate(x, y); c.rotate(-u * 6.28); face(2); c.restore(); } }
        }
        // the heroes: Pip throws twice, Bo once
        const px = CX - 178, bxx = CX + 196, h1 = [px, FY - 108], h2 = [bxx, FY - 108], T1 = [CX + pw24fX - 44, top - 236], T0 = [CX - pw24fX + 44, top - 236], win = t > 5.05, aim = t < 2.2 ? S(t, 1.5, 2.15) : t > 3.3 && t < 3.9 ? S(t, 3.3, 3.85) : 0, back = t < 2.5 ? S(t, 1.85, 2.45) : 0, hop = win ? Math.abs(Math.sin((t - 5.05) * 6)) * 34 : 0;
        for (const [k, x, a, y] of [[0, px, aim, hop], [1, bxx, back, 0]]) { const d = k ? -1 : 1, wh = !k && t > 3.2 && t < 3.9; v.hero(k, x, FY - y, { s: 2.1, face: d, mood: win ? (k ? 'sad' : 'joy') : a > 0 ? 'grit' : k && t > 4.5 ? 'wow' : 'happy', hands: a > 0 || (k ? t < 2.5 : t < 2.2) || wh ? [[-10 - a * 5, -31], [4 - a * 5, -33]] : win && !k ? [[-12, -33], [12, -33]] : [[-8, -16], [10, -16]] }); if ((k ? t < 2.5 : t < 2.2) || wh) D.shot(wh ? 'whale' : 'pillow', x - d * a * 16, FY - (wh ? 128 : 112), -d * a * 0.7, k, t); }
        if (aim > 0.1) { for (let i = 1; i < 11; i++) { const [x, y] = pw24fArc(h1, T1, 130, i / 18); c.globalAlpha = aim * (1 - i / 12); v.fillCircle(x, y, 8.4 - i * 0.35, TOY.I); v.fillCircle(x, y, 6.6 - i * 0.35, '#f0d2b4'); } c.globalAlpha = 1; }
        const fly = (a, b, t0, t1, type, k) => { const u = S(t, t0, t1); if (u <= 0 || u >= 1) return; const [x, y] = pw24fArc(a, b, 130, u); D.shot(type, x, y, type === 'whale' ? (u - 0.5) * 1.3 : u * 9 * (k ? -1 : 1), k, t); }; fly(h1, T1, 2.2, 2.85, 'pillow', 0); fly(h2, T0, 2.5, 3.15, 'pillow', 1); fly(h1, T1, 3.9, 4.5, 'whale', 0);
        pw24fFluff(D, T1[0], T1[1], 14, S(t, 2.85, 4.1), 3); pw24fFluff(D, T0[0], T0[1], 14, S(t, 3.15, 4.4), 5); pw24fFluff(D, T1[0] + 40, T1[1] + 30, 46, S(t, 4.5, 6.3), 8);
        if (t > 4.5) { const u = v.ease.inOut(S(t, 4.55, 5.05)), [x, y] = pw24fArc([CX + pw24fX, top - 290], [px, FY - 106 - hop], 110, u); D.crown(x, y, u * 6.28 * (u < 1 ? 1 : 0), 1 + u * 0.4); }
        c.restore();
      }));
      if (t > 4.5 && t < 5.2) v.label('WHUMP!', 262, 28 - S(t, 4.5, 5.2) * 6, 19, '#f4ecd8');
      const q = t < 0.5 ? v.ease.inOut(S(t, 0, 0.5)) : 1 - v.ease.inOut(S(t, 5.95, 6.38)); if (q < 1) v.game(() => Quill.bare(() => { c.save(); c.scale(1 / 3, 1 / 3); c.translate(0, -q * 630); blitSprite(D.quiltPic(), 0, 0); c.restore(); }));
    },
  });
  // ----- END 24-4 Pillow Fort Battle preview -----
}
