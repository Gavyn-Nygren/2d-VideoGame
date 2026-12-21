/* Pip & Bo - 41-1 Carry It Together, page 2: an autumn gorge (Dec 2026). Loaded on demand with the 3D kit, after
   popup-dress.js. Drawing only. POPUP.gorge holds the pieces popup-scenes.js builds the banks from (cliff sides, bank tops);
   POPUP.dress[1](K, flat, pops, live, o) adds the rest: the far cliffs with their waterfalls, stacks of rock standing in the
   river, foam round everything the water meets, autumn woods, cottages, a rainbow, clouds, leaves and leaping salmon.
     o.banks         the bank solids       o.route   the page's route
     o.free(x, z, r, on)  room for something r wide? (on: a bank to stand on, or null for the river)          */
'use strict';

(function () {
  const T = K3D.T, P = POPUP, PC = POPCARRY, PW = PC.PW, PD = PC.PD, U = PC.U, B = Brush, INK = P.INK, TAU = Math.PI * 2;
  const GOR = P.gorge = {};

  /* ---------- rock ---------- */
  // a rock face w x h px, u px a unit: worn columns, each lit on its right side, ledges, cracks, a wet foot
  GOR.face = function (c, w, h, u, seed, o = {}) {
    const R = B.rng(seed), base = o.col || '#d08d55', shade = '#6d3f48', lit = '#ffd9a0';
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, B.lite(base, 0.1)); g.addColorStop(0.7, base); g.addColorStop(1, B.mix(base, shade, 0.55)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // blocks of stone, stacked like worn steps: each has a dark left side, a lit right edge and a bright top
    const cw = (o.cw || 0.62) * u; let x = -cw * 0.6;
    while (x < w) {
      const a = cw * R(0.7, 1.9); let y = -u * R(0, 0.5);
      while (y < h) {
        const bh = u * R(0.5, 1.5) * (o.cw || 0.62) * 1.7, k = R(-0.16, 0.2), col = B.mix(base, k > 0 ? lit : shade, Math.abs(k) * 1.5), j = () => R(-0.1, 0.1) * a, X0 = x + j(), X1 = x + a + j(), Y1 = y + bh;
        const p = [[X0 + a * 0.12, y], [X1 - a * 0.08, y + R(-3, 5)], [X1 + a * 0.04, y + bh * 0.4], [X1 - a * 0.03, Y1], [X0 + a * 0.05, Y1 + R(-4, 4)], [X0 - a * 0.05, y + bh * 0.5]];
        const poly = (q, f) => { c.fillStyle = f; c.beginPath(); q.forEach((e, i) => i ? c.lineTo(e[0], e[1]) : c.moveTo(e[0], e[1])); c.closePath(); c.fill(); };
        poly(p, col); poly([p[0], [p[0][0] + a * 0.16, y + bh * 0.2], [p[4][0] + a * R(0.16, 0.3), Y1], p[4], p[5]], B.a(shade, 0.42)); poly([p[1], p[2], p[3], [p[3][0] - a * 0.12, Y1], [p[2][0] - a * R(0.12, 0.24), y + bh * 0.45]], B.a(lit, 0.34));
        poly([p[0], p[1], [p[1][0] - a * 0.06, y + bh * 0.09], [p[0][0] + a * 0.08, y + bh * 0.12]], B.a(lit, 0.6)); poly([p[4], p[3], [p[3][0], Y1 + u * 0.05], [p[4][0], Y1 + u * 0.06]], B.a(shade, 0.62));
        y = Y1;
      }
      x += a * 0.92;
    }
    // ledges: broken shelves right across, a bright lip over a dark underside
    for (let y = h * 0.3; y < h * 0.9; y += u * R(0.9, 1.8)) for (let q = -10; q < w;) { const l = u * R(0.3, 1.3), dy = R(-0.05, 0.05) * u; c.fillStyle = B.a(shade, 0.55); c.beginPath(); c.moveTo(q, y + dy); c.lineTo(q + l, y + dy + 2); c.lineTo(q + l * 0.8, y + dy + u * 0.1); c.lineTo(q + l * 0.2, y + dy + u * 0.07); c.fill(); c.fillStyle = B.a(lit, 0.6); c.fillRect(q, y + dy - 2, l, 2.6); q += l + u * R(0.1, 0.8); }
    for (let i = 0; i < w * h / (u * u) * 1.6; i++) { const q = R(0, w), y = R(0, h); c.strokeStyle = B.a('#3b2338', 0.36); c.lineWidth = 1.4; c.beginPath(); c.moveTo(q, y); c.lineTo(q + R(-6, 6), y + R(6, 16)); c.lineTo(q + R(-10, 10), y + R(18, 34)); c.stroke(); }
    if (o.wet !== false) { const q = c.createLinearGradient(0, h - u * 0.6, 0, h); q.addColorStop(0, 'rgba(26,60,92,0)'); q.addColorStop(1, 'rgba(26,60,92,0.62)'); c.fillStyle = q; c.fillRect(0, h - u * 0.6, w, u * 0.6); }
    if (o.grass !== false) {
      const G1 = o.grass || ['#5f8a34', '#8bb044', '#c3cc58'];
      for (let i = 0; i < w / 5; i++) { const q = R(0, w), l = u * R(0.12, 0.42); c.fillStyle = G1[0]; c.beginPath(); c.moveTo(q - 7, 0); c.quadraticCurveTo(q, l * 1.3, q + 1, l * 1.5); c.quadraticCurveTo(q + 6, l, q + 8, 0); c.fill(); }
      c.fillStyle = G1[1]; c.beginPath(); c.moveTo(0, 0); for (let q = 0; q <= w; q += 9) c.lineTo(q, u * (0.12 + 0.05 * Math.sin(q * 0.07 + seed) + (q % 18 ? 0.05 : 0))); c.lineTo(w, 0); c.fill();
      c.fillStyle = G1[2]; for (let q = 0; q < w; q += 7) { c.beginPath(); c.arc(q, 2, u * R(0.03, 0.08), 0, TAU); c.fill(); }
    }
  };
  // a bank: cliff sides painted at their own length, and a top painted for it alone (the path the route takes, worn into
  // the grass; darker, wilder grass at the edges; fallen leaves)
  GOR.bank = function (s, route, seed) {
    const h = s.y1 - s.y0, u = 74, side = (w, k) => K3D.toon('#ffffff', { map: K3D.paint('gface' + seed + k, Math.round(w * u), Math.round(h * u), (c, a, b) => GOR.face(c, a, b, u, seed * 9 + k)) });
    const v = 58, ox = s.x - s.w / 2, oz = s.z - s.d / 2;
    const top = K3D.toon('#ffffff', { map: K3D.paint('gtop' + seed, Math.round(s.w * v), Math.round(s.d * v), (c, a, b) => {
      const R = B.rng(seed * 5 + 2), X = x => (x - ox) * v, Z = z => (z - oz) * v;
      c.fillStyle = '#8fae48'; c.fillRect(0, 0, a, b);
      for (let i = 0; i < a * b / 2600; i++) { c.fillStyle = B.a(R.pick(['#6f9a3e', '#a9bb4c', '#c8bf55', '#5f8f42']), 0.24); c.beginPath(); c.ellipse(R(0, a), R(0, b), v * R(0.2, 0.9), v * R(0.14, 0.5), R(0, 3), 0, TAU); c.fill(); }
      // the path
      const line = wd => { c.lineWidth = wd * v; c.beginPath(); route.forEach(([x, z], i) => i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z))); c.stroke(); };
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(84,92,38,0.5)'; line(2.5); c.strokeStyle = '#b98750'; line(2.2); c.strokeStyle = '#dcb074'; line(1.8); c.strokeStyle = 'rgba(255,230,176,0.5)'; line(0.8);
      for (let i = 0; i < a * b / 260; i++) { const q = R(0, a), z = R(0, b), d = U.lineDist(q / v + ox, z / v + oz, route); if (d > 1.15) continue; c.fillStyle = R() < 0.5 ? 'rgba(122,82,44,0.4)' : 'rgba(255,240,206,0.55)'; c.beginPath(); c.ellipse(q, z, R(1.4, 5), R(1, 3.2), R(0, 3), 0, TAU); c.fill(); }
      // grass: thousands of short blades, a fringe over the path's edge, longer at the cliff's edge
      for (let i = 0; i < a * b / 110; i++) {
        const q = R(0, a), z = R(0, b), d = U.lineDist(q / v + ox, z / v + oz, route); if (d < 1.0 + R(0, 0.12)) continue;
        const e = Math.min(q, a - q, z, b - z) / v, l = R(6, 11) * (e < 0.7 ? 1.7 : 1); c.strokeStyle = e < 0.6 ? R.pick(['#5d8436', '#74983c', '#c9c25c']) : R.pick(['#789c3e', '#a6bb4e', '#5f8f3e', '#d0c862']); c.lineWidth = 1.7; c.beginPath(); c.moveTo(q, z); c.quadraticCurveTo(q + 1, z - l * 0.6, q + R(-4, 4), z - l); c.stroke();
      }
      for (let i = 0; i < a * b / 5200; i++) { const q = R(0, a), z = R(0, b); c.save(); c.translate(q, z); c.rotate(R(0, 6)); c.fillStyle = R.pick(['#e5682c', '#f0a832', '#cf3f2c', '#f6cf4a']); c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(0, -5, 7, 0); c.quadraticCurveTo(0, 5, -7, 0); c.fill(); c.restore(); }
      for (let i = 0; i < a * b / 15000; i++) { const q = R(0, a), z = R(0, b); if (U.lineDist(q / v + ox, z / v + oz, route) < 1.3) continue; const col = R.pick(['#ffffff', '#f7d24a', '#c99af0', '#ff8f6a']); for (let k = 0; k < 4; k++) { const x = q + R(-11, 11), y = z + R(-8, 8); c.fillStyle = col; for (let m = 0; m < 5; m++) { c.beginPath(); c.arc(x + Math.cos(m * 1.26) * 3, y + Math.sin(m * 1.26) * 3, 2.5, 0, TAU); c.fill(); } c.fillStyle = '#e59a2c'; c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); } }
    }) });
    const geo = new T.BoxGeometry(s.w, h, s.d), X = side(s.d, 1), Z = side(s.w, 2);
    const m = K3D.mesh(geo, [X, X, top, X, Z, Z], { ink: INK, inkW: 1.1 }); m.position.set(s.x, s.y0 + h / 2, s.z);
    return m;
  };
  // white water where the river meets something: two wobbling paper rings (w x d is the thing's own size)
  GOR.foam = function (K, w, d, round) {
    const g = new T.Group(); g.userData.live = true; const W = w + 1.7, D = d + 1.7, u = 40, key = 'foam|' + w.toFixed(1) + d.toFixed(1) + (round ? 'r' : '');
    const m = K3D.mat(key, () => K3D.flat('#f4fdff', { transparent: true, opacity: 0.85, depthWrite: false, map: K3D.paint(key, Math.round(W * u), Math.round(D * u), (c, a, b) => {
      const R = B.rng(Math.round(w * 13 + d * 7)), ring = (k, lw, al) => { const n = Math.round((a + b) / 13); c.fillStyle = 'rgba(255,255,255,' + al + ')'; for (let i = 0; i < n; i++) { const q = i / n * TAU, e = 1 / Math.max(round ? 1 : Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))), 0.01), x = a / 2 + Math.cos(q) * e * (a / 2 - k * u), y = b / 2 + Math.sin(q) * e * (b / 2 - k * u); c.beginPath(); c.ellipse(x, y, lw * u * R(0.7, 1.5), lw * u * R(0.6, 1.1), R(0, 3), 0, TAU); c.fill(); } };
      ring(0.62, 0.17, 0.95); ring(0.78, 0.2, 0.95); ring(0.3, 0.08, 0.55); ring(0.16, 0.05, 0.3);
    }) }));
    const p = new T.Mesh(K3D.geo('foamG', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), m); p.scale.set(W, 1, D); p.renderOrder = 3; g.add(p);
    const ph = w * 3.1 + d; K.tick(() => { const f = Math.sin(G.clock * 1.4 + ph) * 0.05; p.scale.set(W + f * 2, 1, D + f * 2); });
    return g;
  };
  // a waterfall W x H: folded blue tissue running down over the lip, mist and foam at its foot
  let fallTex = null;
  GOR.fall = function (K, W, H, n = 7) {
    const g = new T.Group(); g.userData.live = true;
    const tex = K3D.paint('fallTex', 256, 512, (c, w, h) => {
      const R = B.rng(66); c.fillStyle = '#7fcfe2'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const x = R(0, w), a = R(3, 16), y = R(0, h), l = R(80, 300), col = R.pick(['#ffffff', '#d9f5fb', '#4fa9c8', '#a9e2ef', '#ffffff']); for (const dy of [0, -h]) { const q = c.createLinearGradient(0, y + dy, 0, y + dy + l); q.addColorStop(0, B.a(col, 0)); q.addColorStop(0.3, B.a(col, 0.75)); q.addColorStop(1, B.a(col, 0)); c.fillStyle = q; c.fillRect(x, y + dy, a, l); } }
    }, { repeat: true });
    if (fallTex !== tex) { fallTex = tex; K.tick(dt => { tex.offset.y = (tex.offset.y + dt * 0.55) % 1; }); }
    const geo = new T.PlaneGeometry(W, H, 10, 14).translate(0, H / 2, 0), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) / H, x = p.getX(i) / W, e = Math.pow(Math.max(0, 1 - v), 1.6); p.setX(i, p.getX(i) * (1 + 0.22 * e) + Math.sin(v * 9) * 0.04 * (Math.abs(x) > 0.45 ? 1 : 0)); p.setZ(i, v > 0.93 ? -(v - 0.93) * 9 : e * 0.9 + (Math.round(x * 10) % 2 ? 0.1 : 0)); uv.setXY(i, x * W / 2.6, v * H / 5); }
    geo.computeVertexNormals(); const m = new T.Mesh(geo, K3D.mat('fallM', () => K3D.toon('#ffffff', { map: tex, side: T.DoubleSide, emissive: '#9fdcec', emissiveIntensity: 0.22 }))); m.receiveShadow = true; g.add(m);
    for (const s of [-1, 1]) { const rk = GOR.stack(H * 0.16 + 0.6, 0.62 + H * 0.05, s * 7 + 20 + Math.round(W * 3), false); rk.position.set(s * (W * 0.6 + 0.35), 0, 0.9); g.add(rk); }
    const f = GOR.foam(K, W * 1.05, 1.0, true); f.position.set(0, 0.09, 1.2); g.add(f);
    const mist = P.smoke(K, 0, 0.3, 1.5, { n, r: W * 0.62, up: 1.7, wide: W * 0.42, a: 0.34, v: 0.2 }); g.add(mist);
    return g;
  };
  // a stack of rock standing in the river: h tall, r wide at the foot; a grassy cap with a tree if tall enough
  GOR.stack = function (h, r, seed, cap = true) {
    const R = B.rng(seed + 11), g = new T.Group(), k = seed % 4;
    const m = K3D.mat('stackM' + k, () => K3D.toon('#ffffff', { map: K3D.paint('stackT' + k, 512, 200, (c, a, b) => GOR.face(c, a, b, 78, 30 + k * 3, { grass: false }), { repeat: true }) }));
    const geo = new T.CylinderGeometry(r * 0.66, r, h, 9, 3).translate(0, h / 2, 0), p = geo.attributes.position, off = []; for (let i = 0; i < 40; i++) off.push(R(0.86, 1.14));
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), j = (Math.round((a + Math.PI) / TAU * 9) % 9) + Math.round(p.getY(i) / h * 3) * 9; p.setX(i, p.getX(i) * off[j % 40]); p.setZ(i, p.getZ(i) * off[j % 40]); }
    geo.computeVertexNormals(); const top = K3D.mat(cap ? 'stackCap' : 'stackBare', () => K3D.toon(cap ? '#9cb54a' : '#c99364'));
    g.add(K3D.mesh(geo, [m, top, top], { ink: INK, inkW: 1 }));
    if (cap) { const c2 = K3D.mesh(new T.CylinderGeometry(r * 0.72, r * 0.6, 0.18, 9).translate(0, h, 0), top, { ink: INK, inkW: 0.9 }); g.add(c2); }
    return g;
  };

  /* ---------- the far side of the gorge ---------- */
  const FALLS = [[-19.5, 3.1, 6.6], [6.8, 3.7, 7.4], [25.5, 2.6, 5.9]];
  function farCliff() {
    return P.cut('gorgeWall', 72, 11, (c, w, h, u) => {
      const R = B.rng(909), f = x => h * (0.34 + 0.07 * Math.sin(x / w * 21) + 0.05 * Math.sin(x / w * 47 + 2) + 0.02 * Math.sin(x / w * 113));
      const notch = x => { let y = f(x); for (const [fx, fw, fh] of FALLS) { const d = Math.abs(x / u - 36 - fx); if (d < fw * 0.62) y = Math.max(y, h - fh * u - 4); } return y; };
      // woods on the rim, far ones first
      for (let j = 0; j < 2; j++) for (let i = 0; i < 74; i++) { const x = (i + 0.5 + R(-0.3, 0.3)) / 74 * w; let ok = true; for (const [fx, fw] of FALLS) if (Math.abs(x / u - 36 - fx) < fw * 0.5) ok = false; if (!ok) continue; const s = u * (j ? R(1.5, 2.5) : R(2, 3.1)); B.tree(c, x, notch(x) + 8, s, { leaf: B.mix(R.pick(['#e2762c', '#f0b13a', '#c8452e', '#3f7a4e', '#d9952f', '#4f8a50']), j ? '#e2762c' : '#a08ac0', j ? 0 : 0.22) }, i + j * 90, R() < 0.3 ? 'pine' : 'oak'); }
      c.save(); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, notch(x)); c.lineTo(w, h); c.clip();
      c.translate(0, h * 0.2); GOR.face(c, w, h * 0.8, u, 77, { cw: 1.15, col: '#cf8a58', grass: false }); c.translate(0, -h * 0.2);
      const q = c.createLinearGradient(0, h * 0.3, 0, h); q.addColorStop(0, 'rgba(120,80,130,0)'); q.addColorStop(1, 'rgba(70,60,120,0.32)'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      // caves behind the falls, bushes on the ledges
      for (const [fx, fw, fh] of FALLS) { c.fillStyle = 'rgba(40,24,58,0.8)'; c.beginPath(); c.ellipse((36 + fx) * u, h, fw * u * 0.8, fh * u * 0.75, 0, 0, TAU); c.fill(); }
      c.restore();
      for (let x = 0; x < w; x += u * 0.16) { let y = notch(x); c.fillStyle = R.pick(['#8bb044', '#6f9a3e', '#c3cc58']); c.beginPath(); c.ellipse(x, y + 3, u * R(0.12, 0.24), u * R(0.08, 0.2), 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 60; i++) { const x = R(0, w), y = R(h * 0.55, h * 0.98); if (FALLS.some(([fx, fw]) => Math.abs(x / u - 36 - fx) < fw)) continue; B.bush(c, x, y, u * R(0.5, 1), { leaf: R.pick(['#d9782c', '#7a9a3e', '#e8b23a', '#55803e']) }, i); }
    }, { px: 40, fold: 0, edge: 5 });
  }
  function rainbow() {
    return P.cut('rainbow', 26, 13.4, (c, w, h, u) => {
      const cols = ['#ef5a4a', '#f98f3a', '#fbd04a', '#79c25a', '#4aa8dc', '#8a6fd0'], x = w / 2, y = h, t = u * 0.62;
      cols.forEach((col, i) => { const r = u * 12.4 - i * t; c.strokeStyle = col; c.lineWidth = t + 1; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + t * 0.34, Math.PI, 0); c.stroke(); });
    }, { px: 40, fold: 0, cast: false });
  }

  /* ---------- who lives here ---------- */
  const CARDS = {
    heron: [1.5, 2.3, (c, w, h) => { c.strokeStyle = '#d98a3a'; c.lineWidth = w * 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.46, h * 0.62); c.lineTo(w * 0.44, h); c.moveTo(w * 0.56, h * 0.62); c.lineTo(w * 0.62, h * 0.8); c.lineTo(w * 0.56, h); c.stroke();
      c.fillStyle = '#8ea6c4'; c.beginPath(); c.moveTo(w * 0.06, h * 0.64); c.quadraticCurveTo(w * 0.3, h * 0.36, w * 0.62, h * 0.44); c.quadraticCurveTo(w * 0.78, h * 0.56, w * 0.56, h * 0.66); c.quadraticCurveTo(w * 0.3, h * 0.72, w * 0.06, h * 0.64); c.fill(); c.fillStyle = '#5f7a9e'; c.beginPath(); c.moveTo(w * 0.06, h * 0.64); c.quadraticCurveTo(w * 0.32, h * 0.46, w * 0.52, h * 0.52); c.quadraticCurveTo(w * 0.36, h * 0.68, w * 0.06, h * 0.64); c.fill();
      c.strokeStyle = '#f4f6fa'; c.lineWidth = w * 0.1; c.beginPath(); c.moveTo(w * 0.62, h * 0.5); c.bezierCurveTo(w * 0.9, h * 0.4, w * 0.46, h * 0.28, w * 0.62, h * 0.14); c.stroke(); c.fillStyle = '#f4f6fa'; c.beginPath(); c.ellipse(w * 0.64, h * 0.12, w * 0.1, h * 0.045, 0, 0, TAU); c.fill(); c.fillStyle = '#f0a038'; c.beginPath(); c.moveTo(w * 0.7, h * 0.1); c.lineTo(w * 0.99, h * 0.15); c.lineTo(w * 0.7, h * 0.145); c.fill(); c.strokeStyle = '#2f3a56'; c.lineWidth = w * 0.03; c.beginPath(); c.moveTo(w * 0.62, h * 0.09); c.quadraticCurveTo(w * 0.45, h * 0.06, w * 0.36, h * 0.12); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(w * 0.67, h * 0.11, w * 0.018, 0, TAU); c.fill(); }],
    deer: [2.1, 2.4, (c, w, h) => { const col = '#c97f45', dk = '#9a5a32'; c.fillStyle = dk; for (const x of [0.28, 0.6]) { c.fillRect(w * x, h * 0.62, w * 0.06, h * 0.38); } c.fillStyle = col; for (const x of [0.2, 0.68]) { c.fillRect(w * x, h * 0.6, w * 0.065, h * 0.4); } c.fillStyle = '#4a3024'; for (const x of [0.2, 0.28, 0.6, 0.68]) c.fillRect(w * x, h * 0.96, w * 0.065, h * 0.04);
      c.fillStyle = col; c.beginPath(); c.ellipse(w * 0.46, h * 0.56, w * 0.3, h * 0.13, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(w * 0.6, h * 0.58); c.lineTo(w * 0.72, h * 0.28); c.lineTo(w * 0.84, h * 0.32); c.lineTo(w * 0.76, h * 0.6); c.fill(); c.beginPath(); c.ellipse(w * 0.84, h * 0.3, w * 0.11, h * 0.05, 0.25, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w * 0.68, h * 0.25, w * 0.07, h * 0.022, -0.5, 0, TAU); c.fill();
      c.fillStyle = '#fbe9cc'; c.beginPath(); c.ellipse(w * 0.5, h * 0.62, w * 0.2, h * 0.05, 0, 0, TAU); c.fill(); for (const [x, y] of [[0.3, 0.52], [0.38, 0.49], [0.46, 0.52], [0.54, 0.49], [0.36, 0.55]]) { c.beginPath(); c.arc(w * x, h * y, w * 0.014, 0, TAU); c.fill(); } c.beginPath(); c.arc(w * 0.17, h * 0.52, w * 0.045, 0, TAU); c.fill();
      c.strokeStyle = '#7a5234'; c.lineWidth = w * 0.022; c.lineCap = 'round'; for (const s of [0, 0.07]) { c.beginPath(); c.moveTo(w * (0.76 + s), h * 0.26); c.bezierCurveTo(w * (0.7 + s), h * 0.14, w * (0.86 + s), h * 0.12, w * (0.8 + s), h * 0.03); c.moveTo(w * (0.77 + s), h * 0.16); c.lineTo(w * (0.7 + s), h * 0.08); c.moveTo(w * (0.81 + s), h * 0.12); c.lineTo(w * (0.89 + s), h * 0.07); c.stroke(); }
      c.fillStyle = INK; c.beginPath(); c.arc(w * 0.83, h * 0.285, w * 0.014, 0, TAU); c.arc(w * 0.945, h * 0.315, w * 0.016, 0, TAU); c.fill(); }],
    fox: [1.5, 1.2, (c, w, h) => { const o = '#e8762e'; c.fillStyle = o; c.beginPath(); c.moveTo(w * 0.05, h * 0.98); c.bezierCurveTo(-w * 0.06, h * 0.5, w * 0.22, h * 0.42, w * 0.3, h * 0.7); c.bezierCurveTo(w * 0.34, h * 0.86, w * 0.2, h, w * 0.05, h * 0.98); c.fill(); c.fillStyle = '#fff1dc'; c.beginPath(); c.ellipse(w * 0.06, h * 0.72, w * 0.06, h * 0.12, 0.2, 0, TAU); c.fill(); c.fillStyle = o; c.beginPath(); c.ellipse(w * 0.44, h * 0.78, w * 0.24, h * 0.2, 0, 0, TAU); c.fill(); c.fillRect(w * 0.52, h * 0.7, w * 0.12, h * 0.3);
      c.beginPath(); c.moveTo(w * 0.5, h * 0.12); c.lineTo(w * 0.6, h * 0.28); c.lineTo(w * 0.76, h * 0.28); c.lineTo(w * 0.88, h * 0.12); c.lineTo(w * 0.9, h * 0.44); c.lineTo(w * 0.7, h * 0.68); c.lineTo(w * 0.49, h * 0.44); c.fill(); c.fillStyle = '#fff1dc'; c.beginPath(); c.moveTo(w * 0.49, h * 0.44); c.lineTo(w * 0.66, h * 0.48); c.lineTo(w * 0.7, h * 0.68); c.fill(); c.beginPath(); c.moveTo(w * 0.9, h * 0.44); c.lineTo(w * 0.74, h * 0.48); c.lineTo(w * 0.7, h * 0.68); c.fill(); c.fillStyle = INK; for (const [x, y, r] of [[0.61, 0.42, 0.02], [0.79, 0.42, 0.02], [0.7, 0.66, 0.03]]) { c.beginPath(); c.arc(w * x, h * y, w * r, 0, TAU); c.fill(); } }],
  };
  P.creature = function (kind) { const [W, H, draw] = CARDS[kind]; return P.cut('beast|' + kind, W, H, draw, { px: 110, fold: 0.18 }); };
  function salmon(K, live, spots) {
    const fish = P.cut('salmon', 1.5, 0.8, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d8483a'); g.addColorStop(0.5, '#f58a5a'); g.addColorStop(1, '#ffe0c0'); c.fillStyle = g; c.beginPath(); c.moveTo(w * 0.97, h * 0.5); c.quadraticCurveTo(w * 0.7, h * 0.04, w * 0.24, h * 0.44); c.lineTo(w * 0.03, h * 0.14); c.lineTo(w * 0.1, h * 0.52); c.lineTo(w * 0.03, h * 0.9); c.lineTo(w * 0.24, h * 0.58); c.quadraticCurveTo(w * 0.7, h * 0.96, w * 0.97, h * 0.5); c.fill(); c.fillStyle = '#a92f34'; c.beginPath(); c.moveTo(w * 0.48, h * 0.24); c.lineTo(w * 0.6, h * 0.02); c.lineTo(w * 0.68, h * 0.22); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(w * 0.85, h * 0.42, w * 0.02, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,30,40,0.5)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(w * (0.4 + i * 0.09), h * 0.5, h * 0.14, -1.2, 1.2); c.stroke(); } }, { px: 90, fold: 0.1 });
    fish.geometry = fish.geometry.clone().translate(0, -0.4, 0);
    const l = spots.map(([x, z, d], i) => { const f = i ? fish.clone() : fish, s = GOR.foam(K, 0.6, 0.4, true); f.userData.live = true; live.add(f); live.add(s); return { f, s, x, z, d, ph: i * 1.7 }; });
    K.tick(() => { for (const q of l) { const t = (G.clock * 0.42 + q.ph) % 2.6, a = clamp(t / 0.8, 0, 1), up = t < 0.8; q.f.visible = up; q.f.position.set(q.x + q.d * (a - 0.5) * 2.6, 0.1 + Math.sin(a * Math.PI) * 2.0, q.z); q.f.rotation.z = q.d * (0.9 - a * 1.9); q.f.scale.x = q.d; const k = t < 0.8 ? 0 : Math.min(1, (t - 0.8) / 0.7); q.s.visible = k > 0 && k < 1; q.s.position.set(q.x + q.d * 1.3, 0.1, q.z); q.s.scale.setScalar(0.3 + k); } });
  }

  /* ======================= PAGE 2 ======================= */
  P.dress[1] = function (K, flat, pops, live, o) {
    const far = -PD / 2 + 0.55, r = P.rng(523), Y = PC.pages[1].art.B;
    // behind the gorge: a paper sky's worth of mountains, a rainbow, the sun's own clouds
    pops.add(P.put(P.cut('gorgeRange', 84, 13.5, (c, w, h, u) => { B.range(c, w, h, { base: h * 0.86, amp: h * 0.72, n: 11, col: '#a99ac8', lite: '#f6e2d8', dark: '#7a6ca8', snow: '#fff8ee', seed: 21 }); const f = B.ridge(8, w, h * 0.72, h * 0.2, 6); B.hill(c, w, h, f, { top: '#d9a24a', bot: '#b0703a', rim: '#ffe09a', tex: 'field', seed: 5 }); for (let i = 0; i < 70; i++) { const x = (i + 0.5) / 70 * w; B.tree(c, x, f(x) + 8, u * (1.2 + (i * 7 % 5) * 0.2), { leaf: ['#d8863a', '#c25f34', '#e2b048'][i % 3] }, i, i % 3 ? 'oak' : 'pine'); } }, { px: 34, fold: 0 }), 0, far - 1.7));
    const rb = rainbow(); rb.position.set(-6.5, 0, far - 0.8); pops.add(rb);
    const wall = farCliff(); wall.position.set(0, 0, far); pops.add(wall);
    for (const [x, W, H] of FALLS) { const f = GOR.fall(K, W, H); f.position.set(x, 0, far + 0.18); live.add(f); }
    for (const [i, x, y, z, s] of [[0, -26, 9.4, -17.6, 0.9], [1, -8, 11.2, -19, 1], [2, 17, 10.8, -18.6, 1], [1, 31, 8.8, -14, 0.8]]) { const m = P.cloudCard(i, '#fff4e2'); m.scale.setScalar(s); live.add(P.hang(K, m, x, y, z, { drift: 1.8, w: 1.4 * s, h: 1.6 })); }
    live.add(P.flock(K, 8, { x: -2, y: 8.2, z: -13, r: 9 }));
    // the banks' own woods, cottages with smoking chimneys, beds of flowers, deer and foxes
    const spots = (s, n, rad, tall, make) => { for (let k = 0, t = 0; k < n && t < 500; t++) { const x = s.x + (r() - 0.5) * (s.w - rad * 1.3), z = s.z + (r() - 0.5) * (s.d - rad * 1.2); if (!o.clear(x, z, tall) || !o.free(x, z, rad, s)) continue; const m = make(x, z, k); if (m) { m.position.y += Y; pops.add(m); } k++; } };
    const inn = [['#f6e0bb', '#c2503e', '#3f7f78'], ['#f0d0b4', '#7d6bb0', '#c9923a'], ['#e9e4c4', '#4f86a8', '#c2503e']]; let n3 = 0;
    for (const s of o.banks) {
      const A = s.w * s.d;
      if (A > 100) spots(s, A > 200 ? 2 : 1, 1.75, 3.4, (x, z) => { const [wall3, roof, shut] = inn[n3 % 3], h = P.house3({ w: 2.7, h: 1.7, d: 2, wall: wall3, roof, shut, seed: 3 + n3, lit: 0.4, ivy: ['#c8452e', '#e2762c', '#8a9a3e'] }); n3++; h.position.set(x, 0, z); h.rotation.y = (r() - 0.5) * 0.5; const [a, b, c] = h.userData.smoke, cs = Math.cos(h.rotation.y), sn = Math.sin(h.rotation.y); live.add(P.smoke(K, x + a * cs + c * sn, Y + b, z - a * sn + c * cs, { r: 0.8, up: 2.6, lean: 1.2, a: 0.32 })); return h; });
      spots(s, Math.round(A / 15), 0.95, 3.6, (x, z, k) => P.put(P.wood(['maple', 'gold', 'pine', 'autumn', 'birch'][(k + Math.round(s.x)) % 5 < 0 ? 0 : (k + Math.abs(Math.round(s.x))) % 5], k), x, z, { s: 0.72 + r() * 0.3, rot: (r() - 0.5) * 0.6, flip: r() < 0.5 }));
      if (A > 60) spots(s, 1, 0.9, 2.2, (x, z) => P.put(P.creature(s.x > 15 ? 'deer' : 'fox'), x, z, { flip: r() < 0.5, rot: (r() - 0.5) * 0.4, s: 0.95 }));
      spots(s, Math.round(A / 13), 0.62, 0.9, (x, z, k) => P.put(P.bed(['poppy', 'daisy', 'lavender', 'tulip'][(k + Math.round(A)) % 4]), x, z, { s: 0.8 + r() * 0.3, rot: (r() - 0.5) * 0.5, flip: r() < 0.5 }));
      spots(s, Math.round(A / 26), 0.5, 0.6, (x, z) => P.mushrooms(x, z, Math.round(x * 9 - z)));
      const fm = GOR.foam(K, s.w, s.d); fm.position.set(s.x, 0.08, s.z); live.add(fm);
    }
    // pennants on posts where each bridge meets a bank
    const pen = (x, z, col) => { const p = P.cut('pennant|' + col, 1.3, 2.3, (c, w, h) => { B.boards(c, w * 0.1, 6, w * 0.09, h, '#a9713f', 3, { up: 1, row: 14, nails: 0 }); c.fillStyle = '#f7d271'; c.beginPath(); c.arc(w * 0.145, 10, 8, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(w * 0.19, h * 0.08); c.quadraticCurveTo(w * 0.6, h * 0.02, w * 0.96, h * 0.2); c.quadraticCurveTo(w * 0.6, h * 0.24, w * 0.19, h * 0.42); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(w * 0.4, h * 0.21, w * 0.08, 0, TAU); c.fill(); }, { px: 90, fold: 0.06 }); P.put(p, x, z, { y: Y }); pops.add(p); };
    for (const [x, z, col] of [[-22.6, -1.5, '#e2553f'], [-12.4, -1.5, '#f0a832'], [-11.3, -12.6, '#4f9ac0'], [3.4, -16.9, '#e2553f'], [10.6, -16.9, '#f0a832'], [13.6, -6.6, '#4f9ac0'], [16.4, 4.6, '#e2553f']]) pen(x, z, col);
    // stacks of rock standing out in the river, pines and maples on the tall ones, a heron on one
    let k = 0; for (let t = 0; k < 24 && t < 1500; t++) {
      const h = 0.7 + r() * 2.6, rad = 0.7 + r() * 0.9, x = (r() * 2 - 1) * (PW - 2), z = (r() - 0.5) * (PD - 3); if (z < -PD / 2 + 3.4 || !o.clear(x, z, h + (h > 1.7 ? 2.4 : 0), Y) || !o.free(x, z, rad + 0.35, null)) continue;
      const s = GOR.stack(h, rad, k * 3 + 1); s.position.set(x, 0, z); s.rotation.y = r() * 6; pops.add(s); const f = GOR.foam(K, rad * 1.9, rad * 1.7, true); f.position.set(x, 0.08, z); live.add(f);
      if (h > 1.7) pops.add(P.put(P.wood(k % 2 ? 'pine' : 'maple', k), x, z, { y: h, s: 0.5 + r() * 0.2, flip: r() < 0.5 })); else if (k % 3 === 0) pops.add(P.put(P.creature('heron'), x, z, { y: h, s: 0.8, flip: r() < 0.5 }));
      k++;
    }
    salmon(K, live, [[-17.5, 3.4, 1], [-3.6, -8.6, -1], [6.5, -9.4, 1], [4.5, 9.5, -1], [-20, 14, 1], [-15.5, -7, -1]]);
    live.add(P.flutter(K, 70, { x0: -32, x1: 32, z0: -18, z1: 19, y: 9 }, ['#e5682c', '#f0a832', '#cf3f2c', '#f6cf4a'], { s: 0.3 }));
  };
})();
