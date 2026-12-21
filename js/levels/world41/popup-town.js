/* Pip & Bo - 41-1 Carry It Together, page 3: Clockwork Town at dusk (Dec 2026). Loaded on demand with the 3D kit, after
   popup-dress.js. Drawing only. POPUP.dress[2](K, flat, pops, live, o) adds everything round the street the pencil is carried
   along: the town behind it with its lit windows, the old wall, a church and the moon, clockwork gears turning in the squares
   and against the tower, lamp light on the cobbles, strings of bulbs, market stalls and the townsfolk out for the evening.
     POPUP.ground(c, S, r, w, h, X, Z)   the printed cobbles, lawns and lanes under it all (the page's own painter calls it)
     POPUP.gear(r, teeth, col, o)        a brass gear, face to +Z: { depth, spokes }       POPUP.folk(kind) a townsperson card
     o.street the street's line, o.tower, o.train, o.free(x, z, r), o.clear(x, z, h)                                       */
'use strict';

(function () {
  const T = K3D.T, P = POPUP, PC = POPCARRY, PW = PC.PW, PD = PC.PD, U = PC.U, B = Brush, INK = P.INK, TAU = Math.PI * 2;

  /* ---------- the ground ---------- */
  const LAWNS = [[-24, -16.8, 13, 4.4], [-1, -15.6, 7, 7], [14, -13.4, 13, 8], [28.5, -9, 7, 9], [-20, 3.4, 15, 6.2], [-24, 13.6, 13, 9], [-8.4, 15.4, 9, 6], [8, 14.6, 13, 7], [27, 15.4, 9, 7], [5.6, -3.4, 7, 5.6]];
  P.LAWNS = LAWNS;
  P.ground = function (c, S, r, w, h, X, Z) {
    // cobbles everywhere: a tile of rounded setts laid in fans, warm where the lamps are, blue where the evening is
    const n = Math.round(S * 1.6), t = document.createElement('canvas'); t.width = t.height = n * 2; const q = t.getContext('2d'), R = B.rng(88);
    q.fillStyle = '#6d5f68'; q.fillRect(0, 0, n * 2, n * 2); const s = n / 7;
    for (let j = 0; j < 14; j++) for (let i = -1; i < 14; i++) { const x = (i + (j % 2) / 2) * s, y = j * s, col = R.pick(['#c3ad98', '#b39c8c', '#cdb8a0', '#a8948c', '#bfa593']); q.fillStyle = col; rrOn(q, x + 1.4, y + 1.4, s - 2.8, s - 2.8, s * 0.3); q.fill(); q.fillStyle = 'rgba(255,240,214,0.3)'; rrOn(q, x + s * 0.4, y + 2.4, s * 0.44, s * 0.22, 2); q.fill(); q.fillStyle = 'rgba(50,30,66,0.22)'; q.fillRect(x + 3, y + s - 4.6, s - 6, 2.4); }
    c.fillStyle = c.createPattern(t, 'repeat'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) P.wash(c, r() * w, r() * h, S * (0.5 + r() * 1.7), r() < 0.5 ? '#e8c89a' : '#7d6d8c', 0.16, r, { noEdge: true });
    // lawns with kerbs, clipped edges and paths across
    for (const [x, z, a, b] of LAWNS) {
      const x0 = X(x - a / 2), y0 = Z(z - b / 2), ww = a * S, hh = b * S, rr = S * 0.9;
      c.fillStyle = 'rgba(40,24,52,0.35)'; rrOn(c, x0 - S * 0.1, y0 + S * 0.02, ww + S * 0.26, hh + S * 0.3, rr); c.fill(); c.fillStyle = '#e7d9c4'; rrOn(c, x0 - S * 0.16, y0 - S * 0.16, ww + S * 0.32, hh + S * 0.32, rr); c.fill(); c.strokeStyle = 'rgba(60,40,60,0.45)'; c.lineWidth = 2; c.stroke();
      c.save(); rrOn(c, x0, y0, ww, hh, rr); c.clip(); c.fillStyle = '#6f9f52'; c.fillRect(x0, y0, ww, hh);
      for (let k = 0; k < a * 2; k += 2) { c.fillStyle = 'rgba(180,214,110,0.3)'; c.fillRect(x0 + k * S / 2, y0, S / 2, hh); }
      for (let k = 0; k < a * b * 16; k++) { const px = x0 + r() * ww, py = y0 + r() * hh; c.strokeStyle = r() < 0.5 ? 'rgba(44,86,56,0.55)' : 'rgba(196,224,120,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, py); c.lineTo(px + r() * 4 - 2, py - 7 - r() * 5); c.stroke(); }
      const g = c.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, 'rgba(40,40,90,0.3)'); g.addColorStop(0.3, 'rgba(40,40,90,0)'); c.fillStyle = g; c.fillRect(x0, y0, ww, hh); c.restore();
    }
    // puddles holding a little of the evening sky
    for (const [x, z, a] of [[-28.6, -6.6, 0.9], [-13.2, -6.4, 1.1], [-9.4, 9.2, 0.8], [3.6, 9.6, 1.2], [13, -5, 1], [27, 9.4, 1.1], [-17, 8.2, 0.8]]) { const g = c.createLinearGradient(0, Z(z - a * 0.5), 0, Z(z + a * 0.5)); g.addColorStop(0, '#5d5a96'); g.addColorStop(0.6, '#e79a86'); g.addColorStop(1, '#ffd08a'); c.fillStyle = g; c.beginPath(); c.ellipse(X(x), Z(z), a * S, a * S * 0.44, 0.1, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,240,220,0.6)'; c.lineWidth = 2.4; c.stroke(); }
  };

  /* ---------- clockwork ---------- */
  P.gear = function (r, teeth, col, o = {}) {
    const key = 'gear|' + [r, teeth, o.depth || 0.16, o.spokes || 5].join('|');
    const geo = K3D.geo(key, () => {
      const s = new T.Shape(), th = r * 0.16, n = teeth; for (let i = 0; i < n; i++) for (const [f, q] of [[0, r - th], [0.24, r], [0.52, r], [0.76, r - th]]) { const a = (i + f) / n * TAU, x = Math.cos(a) * q, y = Math.sin(a) * q; i === 0 && f === 0 ? s.moveTo(x, y) : s.lineTo(x, y); } s.closePath();
      const k = o.spokes || 5, a0 = r * 0.28, a1 = r * 0.7; for (let i = 0; i < k; i++) { const p = new T.Path(), b0 = (i + 0.16) / k * TAU, b1 = (i + 0.84) / k * TAU; p.absarc(0, 0, a1, b0, b1, false); p.absarc(0, 0, a0, b1 - 0.1, b0 + 0.1, true); p.closePath(); s.holes.push(p); }
      return new T.ExtrudeGeometry(s, { depth: o.depth || 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 10 });
    });
    const g = new T.Group(); g.add(K3D.mesh(geo, K3D.mat('gearM|' + col, () => K3D.toon(col)), { ink: '#4a2c1c', inkW: 0.9 }));
    const hub = K3D.mesh(K3D.geo('gearHub', () => new T.CylinderGeometry(1, 1.1, 1, 14).rotateX(Math.PI / 2)), K3D.mat('gearHubM', () => K3D.toon('#7a4a34')), { ink: '#2f1c1c', inkW: 0.7 }); hub.scale.set(r * 0.15, r * 0.15, (o.depth || 0.16) + 0.16); hub.position.z = (o.depth || 0.16) / 2; g.add(hub);
    g.userData.live = true;
    return g;
  };

  /* ---------- townsfolk: paper animals in their evening coats ---------- */
  const FOLK = {
    mouse: { fur: '#b9a8b0', coat: '#c4506a', ear: 'round', hat: 'bonnet', prop: 'basket', belly: '#f3d9d4' }, fox: { fur: '#e07a34', coat: '#3f5f8a', ear: 'point', hat: 'top', prop: 'cane', belly: '#fff0dc' },
    cat: { fur: '#6d6a86', coat: '#e0a63a', ear: 'point', hat: 'none', prop: 'umbrella', belly: '#e9e4f0' }, rabbit: { fur: '#efe0cc', coat: '#4f8a6a', ear: 'long', hat: 'none', prop: 'lantern', belly: '#ffffff' },
    bear: { fur: '#8a5a3c', coat: '#f0e6d6', ear: 'round', hat: 'baker', prop: 'loaf', belly: '#d9b088' }, hedgehog: { fur: '#c9a07a', coat: '#7a5aa8', ear: 'round', hat: 'cap', prop: 'book', belly: '#f6e2c8', quills: 1 },
  };
  P.folk = function (kind) {
    const f = FOLK[kind];
    return P.cut('folk|' + kind, 1.5, 2.3, (c, w, h) => {
      const x = w * 0.46, el = (X, Y, a, b, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, a, b, rot, 0, TAU); c.fill(); }, dk = B.dark(f.coat, 0.3), hy = h * 0.36, hr = w * 0.215;
      if (f.quills) { c.fillStyle = '#5d4238'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = -2.9 + i / 26 * 2.6, q = i % 2 ? hr * 1.75 : hr * 1.3; c.lineTo(x + Math.cos(a) * q, hy + Math.sin(a) * q); } for (let i = 0; i <= 16; i++) c.lineTo(x - w * (0.36 + (i % 2) * 0.05), hy + i / 16 * h * 0.38); c.lineTo(x, h * 0.8); c.fill(); }
      // feet, coat, belly
      for (const s of [-1, 1]) el(x + s * w * 0.12, h * 0.955, w * 0.12, h * 0.036, '#4a3038');
      if (kind === 'fox' || kind === 'cat' || kind === 'mouse') { c.strokeStyle = f.fur; c.lineCap = 'round'; c.lineWidth = w * (kind === 'fox' ? 0.13 : 0.05); c.beginPath(); c.moveTo(x - w * 0.16, h * 0.84); c.bezierCurveTo(x - w * 0.46, h * 0.9, x - w * 0.44, h * 0.68, x - w * 0.36, h * 0.62); c.stroke(); if (kind === 'fox') el(x - w * 0.36, h * 0.61, w * 0.065, h * 0.03, '#fff0dc'); }
      const g = c.createLinearGradient(x - w * 0.3, 0, x + w * 0.3, 0); g.addColorStop(0, dk); g.addColorStop(0.6, f.coat); g.addColorStop(1, B.lite(f.coat, 0.22)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.17, h * 0.46); c.bezierCurveTo(x - w * 0.34, h * 0.66, x - w * 0.31, h * 0.86, x - w * 0.27, h * 0.94); c.lineTo(x + w * 0.27, h * 0.94); c.bezierCurveTo(x + w * 0.31, h * 0.86, x + w * 0.34, h * 0.66, x + w * 0.17, h * 0.46); c.fill();
      c.strokeStyle = B.a(dk, 0.8); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, h * 0.5); c.lineTo(x, h * 0.94); c.stroke(); for (let i = 0; i < 3; i++) el(x + w * 0.05, h * (0.6 + i * 0.09), w * 0.019, w * 0.019, '#ffe9b0');
      c.fillStyle = B.lite(f.coat, 0.5); c.beginPath(); c.moveTo(x - w * 0.18, h * 0.48); c.quadraticCurveTo(x, h * 0.58, x + w * 0.18, h * 0.48); c.lineTo(x + w * 0.12, h * 0.53); c.quadraticCurveTo(x, h * 0.62, x - w * 0.12, h * 0.53); c.fill();
      // ears, head, face
      for (const s of [-1, 1]) { if (f.ear === 'long') { el(x + s * hr * 0.5, hy - hr * 1.5, hr * 0.24, hr * 0.95, f.fur, s * 0.16); el(x + s * hr * 0.5, hy - hr * 1.5, hr * 0.11, hr * 0.7, '#f3b6b6', s * 0.16); } else if (f.ear === 'round') { el(x + s * hr * 0.82, hy - hr * 0.72, hr * 0.44, hr * 0.44, f.fur); el(x + s * hr * 0.82, hy - hr * 0.72, hr * 0.25, hr * 0.25, B.lite(f.fur, 0.35)); } else { c.fillStyle = f.fur; c.beginPath(); c.moveTo(x + s * hr * 0.22, hy - hr * 0.8); c.lineTo(x + s * hr * 0.86, hy - hr * 1.55); c.lineTo(x + s * hr * 1.0, hy - hr * 0.3); c.fill(); c.fillStyle = '#f0b0a8'; c.beginPath(); c.moveTo(x + s * hr * 0.46, hy - hr * 0.82); c.lineTo(x + s * hr * 0.8, hy - hr * 1.26); c.lineTo(x + s * hr * 0.86, hy - hr * 0.5); c.fill(); } }
      el(x, hy, hr * 1.08, hr, f.fur); el(x, hy + hr * 0.38, hr * 0.62, hr * 0.46, f.belly); for (const s of [-1, 1]) { el(x + s * hr * 0.42, hy - hr * 0.06, hr * 0.13, hr * 0.17, '#2b1b2a'); el(x + s * hr * 0.46, hy - hr * 0.12, hr * 0.045, hr * 0.05, '#fff'); el(x + s * hr * 0.7, hy + hr * 0.3, hr * 0.17, hr * 0.11, 'rgba(240,110,110,0.42)'); } el(x, hy + hr * 0.2, hr * 0.13, hr * 0.095, '#4a2c34'); c.strokeStyle = '#4a2c34'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, hy + hr * 0.36, hr * 0.2, 0.3, Math.PI - 0.3); c.stroke();
      // hats
      if (f.hat === 'top') { c.fillStyle = '#2f2a40'; c.fillRect(x - hr * 0.62, hy - hr * 2.0, hr * 1.24, hr * 1.2); rrOn(c, x - hr * 1.05, hy - hr * 0.92, hr * 2.1, hr * 0.22, 3); c.fill(); c.fillStyle = '#c4506a'; c.fillRect(x - hr * 0.62, hy - hr * 1.16, hr * 1.24, hr * 0.24); }
      if (f.hat === 'baker') { c.fillStyle = '#fffaf0'; for (const [a, b, q] of [[-0.45, -1.35, 0.45], [0.45, -1.35, 0.45], [0, -1.55, 0.52]]) { c.beginPath(); c.arc(x + a * hr, hy + b * hr, q * hr, 0, TAU); c.fill(); } c.fillRect(x - hr * 0.62, hy - hr * 1.3, hr * 1.24, hr * 0.5); c.fillStyle = 'rgba(120,110,150,0.25)'; c.fillRect(x - hr * 0.62, hy - hr * 0.95, hr * 1.24, hr * 0.12); }
      if (f.hat === 'cap') { c.fillStyle = '#c9503a'; c.beginPath(); c.arc(x, hy - hr * 0.62, hr * 0.7, Math.PI, 0); c.fill(); rrOn(c, x - hr * 0.2, hy - hr * 0.7, hr * 1.2, hr * 0.17, 3); c.fill(); }
      if (f.hat === 'bonnet') { c.fillStyle = '#fff2e0'; c.beginPath(); c.arc(x, hy - hr * 0.2, hr * 1.16, Math.PI * 1.08, Math.PI * 1.92); c.arc(x, hy - hr * 0.05, hr * 0.92, Math.PI * 1.9, Math.PI * 1.1, true); c.fill(); }
      // arms and what they carry
      const hx = x + w * 0.36, hyy = h * 0.69; c.lineCap = 'round'; c.strokeStyle = dk; c.lineWidth = w * 0.105; c.beginPath(); c.moveTo(x + w * 0.17, h * 0.53); c.quadraticCurveTo(x + w * 0.38, h * 0.58, hx, hyy); c.stroke(); c.beginPath(); c.moveTo(x - w * 0.17, h * 0.53); c.quadraticCurveTo(x - w * 0.34, h * 0.64, x - w * 0.24, h * 0.73); c.stroke(); el(x - w * 0.23, h * 0.735, w * 0.05, w * 0.05, f.fur);
      if (f.prop === 'basket') { c.strokeStyle = '#8a5a30'; c.lineWidth = 4; c.beginPath(); c.arc(hx, h * 0.77, w * 0.12, Math.PI, 0); c.stroke(); B.boards(c, hx - w * 0.14, h * 0.77, w * 0.28, h * 0.09, '#c78f4e', 3, { row: 9, nails: 0 }); for (const [a, col] of [[-0.08, '#e84a3a'], [0, '#8ec04a'], [0.08, '#f2b53a']]) el(hx + a * w, h * 0.765, w * 0.05, w * 0.05, col); }
      if (f.prop === 'cane') { c.strokeStyle = '#6b4028'; c.lineWidth = 6; c.beginPath(); c.moveTo(hx + 2, h * 0.95); c.lineTo(hx + 2, h * 0.66); c.stroke(); el(hx + 2, h * 0.655, w * 0.04, w * 0.04, '#f2c14e'); }
      if (f.prop === 'umbrella') { c.strokeStyle = '#4a3440'; c.lineWidth = 5; c.beginPath(); c.moveTo(hx, h * 0.72); c.lineTo(hx, h * 0.14); c.stroke(); c.fillStyle = '#c4506a'; c.beginPath(); c.moveTo(x - w * 0.42, h * 0.2); c.quadraticCurveTo(x + w * 0.02, -h * 0.06, hx + w * 0.17, h * 0.2); for (let i = 0; i < 4; i++) c.quadraticCurveTo(hx + w * (0.17 - i * 0.24 - 0.12), h * 0.15, hx + w * (0.17 - (i + 1) * 0.24), h * 0.2); c.fill(); }
      if (f.prop === 'lantern') { c.strokeStyle = '#3a3040'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx, hyy); c.lineTo(hx, h * 0.74); c.stroke(); c.fillStyle = '#3a3040'; rrOn(c, hx - w * 0.085, h * 0.73, w * 0.17, h * 0.12, 4); c.fill(); c.fillStyle = '#ffe08a'; rrOn(c, hx - w * 0.055, h * 0.75, w * 0.11, h * 0.08, 3); c.fill(); }
      if (f.prop === 'loaf') { c.save(); c.translate(hx, h * 0.66); c.rotate(-0.7); el(0, 0, w * 0.2, w * 0.065, '#c98a45'); c.strokeStyle = '#f6dcae'; c.lineWidth = 4; for (const a of [-0.1, 0, 0.1]) { c.beginPath(); c.moveTo(a * w - 4, -w * 0.04); c.lineTo(a * w + 4, w * 0.04); c.stroke(); } c.restore(); }
      if (f.prop === 'book') { c.save(); c.translate(hx, h * 0.68); c.rotate(-0.2); c.fillStyle = '#3f7f78'; c.fillRect(-w * 0.12, -h * 0.05, w * 0.24, h * 0.1); c.fillStyle = '#fff6e0'; c.fillRect(-w * 0.1, -h * 0.042, w * 0.2, h * 0.014); c.restore(); }
      el(hx, hyy, w * 0.05, w * 0.05, f.fur);
    }, { px: 116, fold: 0.16, edge: 4 });
  };

  /* ---------- the town behind ---------- */
  function skyline(key, W, H, col, seed, big) {
    const m = P.cut(key, W, H, (c, w, h, u) => {
      const R = B.rng(seed); let x = -u;
      const spire = big ? [[0.2, 'church'], [0.46, 'dome'], [0.8, 'mill']] : [];
      while (x < w) {
        const hw = u * R(1.5, 3), hh = h * R(0.26, 0.5), wall = B.mix(col, R.pick(['#e8b08a', '#b08ab0', '#8a8ac0', '#d8a0a0']), 0.4), roof = B.mix(B.dark(col, 0.2), R.pick(['#b84a48', '#5a5aa0', '#7a4a7a', '#4a7a8a']), 0.5), y = h - hh;
        c.fillStyle = wall; c.fillRect(x, y, hw, hh + 4); c.fillStyle = 'rgba(40,24,70,0.28)'; c.fillRect(x, y, hw * 0.24, hh); c.fillStyle = roof; const rh = u * R(0.7, 1.9); c.beginPath(); c.moveTo(x - u * 0.14, y + 2); c.lineTo(x + hw * R(0.4, 0.6), y - rh); c.lineTo(x + hw + u * 0.14, y + 2); c.fill();
        c.fillStyle = B.dark(roof, 0.35); c.fillRect(x + hw * 0.72, y - rh * 0.8, u * 0.22, rh * 0.7);
        for (let j = 0; j < hh / u / 0.85; j++) for (let i = 0; i < hw / u / 0.72; i++) { const on = R() < 0.36; c.fillStyle = on ? '#ffe08a' : 'rgba(40,30,80,0.55)'; c.fillRect(x + u * (0.24 + i * 0.72), y + u * (0.24 + j * 0.85), u * 0.3, u * 0.42); if (on) { c.fillStyle = 'rgba(90,50,40,0.9)'; c.fillRect(x + u * (0.24 + i * 0.72 + 0.135), y + u * (0.24 + j * 0.85), u * 0.035, u * 0.42); } }
        x += hw * R(0.84, 1);
      }
      for (const [q, k] of spire) {
        const X = q * w, wall = B.mix(col, '#e8c0a0', 0.5);
        if (k === 'church') { c.fillStyle = wall; c.fillRect(X - u * 0.9, h * 0.34, u * 1.8, h); c.fillStyle = 'rgba(40,24,70,0.3)'; c.fillRect(X - u * 0.9, h * 0.34, u * 0.5, h); c.fillStyle = '#4f4a8a'; c.beginPath(); c.moveTo(X - u * 1.1, h * 0.35); c.lineTo(X, h * 0.02); c.lineTo(X + u * 1.1, h * 0.35); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(X, h * 0.44, u * 0.42, 0, TAU); c.fill(); c.strokeStyle = '#5a3a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(X, h * 0.44); c.lineTo(X, h * 0.4); c.moveTo(X, h * 0.44); c.lineTo(X + u * 0.2, h * 0.45); c.stroke(); for (const a of [-0.36, 0.36]) { c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(X + a * u, h * 0.6, u * 0.16, Math.PI, 0); c.lineTo(X + a * u + u * 0.16, h * 0.7); c.lineTo(X + a * u - u * 0.16, h * 0.7); c.fill(); } }
        if (k === 'dome') { c.fillStyle = wall; c.fillRect(X - u * 1.9, h * 0.46, u * 3.8, h); c.fillStyle = '#3f8a86'; c.beginPath(); c.arc(X, h * 0.47, u * 1.8, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,220,180,0.3)'; c.beginPath(); c.arc(X + u * 0.5, h * 0.45, u * 1.1, Math.PI * 1.2, 0); c.fill(); c.fillStyle = '#f2c14e'; c.fillRect(X - u * 0.07, h * 0.47 - u * 2.6, u * 0.14, u); for (let i = -3; i < 4; i++) { c.fillStyle = '#ffe08a'; c.fillRect(X + i * u * 0.5 - u * 0.1, h * 0.53, u * 0.2, u * 0.7); } }
        if (k === 'mill') B.windmill(c, X, h * 0.86, u * 5.4, { wall, roof: '#8a4a5a', sail: '#ffe9c4' }, 0.6);
      }
    }, { px: 42, fold: 0, edge: 5 });
    P.glow(m.material, 0.75);
    return m;
  }
  function moonCard() {
    const m = P.cut('moonface', 7, 7, (c, w, h) => { const x = w / 2, r = w / 2 - 8, g = c.createRadialGradient(x + r * 0.3, x - r * 0.35, 0, x, x, r); g.addColorStop(0, '#fff9dc'); g.addColorStop(0.75, '#ffe6a6'); g.addColorStop(1, '#e8bd78'); c.fillStyle = g; c.beginPath(); c.arc(x, x, r, 0, TAU); c.fill(); for (const [a, b, q] of [[-0.5, -0.4, 0.16], [0.42, 0.42, 0.2], [-0.32, 0.52, 0.11], [0.54, -0.34, 0.1]]) { c.fillStyle = 'rgba(206,150,90,0.32)'; c.beginPath(); c.arc(x + a * r, x + b * r, q * r, 0, TAU); c.fill(); } c.strokeStyle = '#8a5a40'; c.lineCap = 'round'; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.3, x - r * 0.08, r * 0.13, 0.2, Math.PI - 0.2); c.stroke(); } c.beginPath(); c.arc(x, x + r * 0.16, r * 0.26, 0.3, Math.PI - 0.3); c.stroke(); }, { px: 50, fold: 0, cast: false });
    m.material.emissive = new T.Color('#ffcf80'); m.material.emissiveIntensity = 0.5; m.material.emissiveMap = m.material.map; return m;
  }
  // a market stall under a striped awning
  function stall(k) {
    const g = new T.Group(), cols = [['#e2553f', '#fff1dc'], ['#3f8f8a', '#fff1dc'], ['#e8a52e', '#fff8e4']][k % 3];
    const front = K3D.mat('stallF' + k % 3, () => P.glow(K3D.toon('#ffffff', { map: K3D.paint('stallF' + k % 3, 280, 110, (c, w, h) => { B.boards(c, 0, 0, w, h, '#a8703f', k + 2, { row: 18 }); const l = [['#e84a3a', '#f0a030', '#8ec04a'], ['#d8a05a', '#e8c080', '#b9783a'], ['#f08ab0', '#8a6fd0', '#ffe9a0']][k % 3]; for (let i = 0; i < 3; i++) { c.fillStyle = '#5f3d28'; c.fillRect(12 + i * 90, 10, 78, 34); for (let j = 0; j < 16; j++) { c.fillStyle = B.mix(l[i], j % 3 ? '#ffffff' : '#40203a', 0.14); c.beginPath(); c.arc(20 + i * 90 + (j % 8) * 9, 20 + Math.floor(j / 8) * 13, 7, 0, TAU); c.fill(); } } }) })));
    const wd = K3D.mat('stallW', () => K3D.toon('#8a5a35')), top = K3D.mat('stallT' + k % 3, () => K3D.toon('#ffffff', { side: T.DoubleSide, map: K3D.paint('stallT' + k % 3, 256, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 2]; c.fillRect(i * 32, 0, 32, h); } const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(60,20,60,0.25)'); q.addColorStop(0.4, 'rgba(60,20,60,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) }));
    const tb = K3D.mesh(new T.BoxGeometry(2.4, 0.9, 1), [wd, wd, wd, wd, front, front], { ink: INK }); tb.position.y = 0.45; g.add(tb);
    for (const [x, z, h] of [[-1.1, -0.4, 2.3], [1.1, -0.4, 2.3], [-1.1, 0.6, 1.9], [1.1, 0.6, 1.9]]) { const p = K3D.mesh(new T.BoxGeometry(0.1, h, 0.1), wd, { ink: INK, inkW: 0.7 }); p.position.set(x, h / 2, z); g.add(p); }
    const a = K3D.mesh(new T.PlaneGeometry(2.8, 1.5), top, { ink: INK, inkW: 0.7 }); a.position.set(0, 2.12, 0.12); a.rotation.x = -Math.PI / 2 + 0.38; g.add(a);
    for (let i = 0; i < 8; i++) { const v = K3D.mesh(K3D.geo('valance', () => new T.CircleGeometry(0.175, 10, Math.PI, Math.PI)), K3D.mat('val' + k % 3 + i % 2, () => K3D.toon(cols[i % 2], { side: T.DoubleSide })), { ink: false }); v.position.set(-1.4 + 0.175 + i * 0.35, 1.85, 0.82); g.add(v); }
    return g;
  }
  // bulbs on a wire from a to b, sagging
  function bulbs(K, live, a, b, n, sag = 0.5) {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new T.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t)); }
    const cv = new T.CatmullRomCurve3(pts), wire = new T.Mesh(new T.TubeGeometry(cv, 20, 0.025, 4), K3D.mat('wire', () => K3D.toon('#2f2438'))); wire.userData.live = true; live.add(wire);
    const cols = ['#ffd98a', '#ff9a7a', '#ffe9b8', '#9fe0d0'], im = new T.InstancedMesh(K3D.geo('bulbG', () => new T.SphereGeometry(0.1, 8, 6)), K3D.mat('bulbM', () => K3D.flat('#ffffff')), n), q = new T.Object3D(); im.userData.live = true;
    for (let i = 0; i < n; i++) { const p = cv.getPoint((i + 0.5) / n); q.position.set(p.x, p.y - 0.12, p.z); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, new T.Color(cols[i % 4]).multiplyScalar(1.35)); }
    live.add(im);
  }

  /* ======================= PAGE 3 ======================= */
  P.dress[2] = function (K, flat, pops, live, o) {
    const far = -PD / 2 + 0.5, r = P.rng(733), TW = o.tower;
    pops.add(P.put(skyline('town2', 82, 13, '#6a5a92', 61, true), 0, far - 1.6)); pops.add(P.put(skyline('town1', 74, 7.6, '#a0708a', 62, false), 0, far));
    const mn = moonCard(); live.add(P.hang(K, mn, 6, 8.2, far - 1, { w: 1.4, h: 6.8, swing: 0.02 }));
    for (const [i, x, y, z, s] of [[0, -22, 10.5, far - 0.6, 0.9], [1, -6, 9, -17.6, 0.8], [2, 24, 11, far - 0.4, 0.9]]) { const m = P.cloudCard(i, '#f7b9a4'); m.scale.setScalar(s); live.add(P.hang(K, m, x, y, z, { drift: 1.5, w: 1.4 * s, h: 1.6 })); }
    live.add(P.flock(K, 6, { x: 16, y: 9.4, z: -10, r: 8 }, '#4a3f66'));
    // houses round every lawn: half-timbered, lit, smoking chimneys
    const W2 = [['#f4dcb4', '#b8483a', '#3f7f78'], ['#ecc6b0', '#5f6fae', '#e0a23a'], ['#e6dcc0', '#7a5a9a', '#c2503e'], ['#d9d2e0', '#a8553a', '#4f7f9a'], ['#f2d0a0', '#4f8a7a', '#b8483a']];
    let n = 0;
    for (let t = 0; n < 24 && t < 1400; t++) {
      const w = 2 + r() * 1.1, h = 1.5 + r() * 1.1, d = 1.7 + r() * 0.4, x = (r() * 2 - 1) * (PW - 2.4), z = (r() - 0.5) * (PD - 4.6); if (!o.clear(x, z, h + 1.9) || !o.free(x, z, 1.75)) continue;
      const k = n % 8, [wall, roof, shut] = W2[k % 5], H = P.house3({ w: +(2 + (k % 4) * 0.35).toFixed(2), h: +(1.5 + (k % 3) * 0.5).toFixed(2), d: 1.8, wall, roof, shut, seed: 11 + k, lit: 0.62, glow: 0.95 }); H.position.set(x, 0, z); H.rotation.y = (r() - 0.5) * 0.4; pops.add(H);
      if (n % 2 === 0) { const [a, b, c] = H.userData.smoke, cs = Math.cos(H.rotation.y), sn = Math.sin(H.rotation.y); live.add(P.smoke(K, x + a * cs + c * sn, b, z - a * sn + c * cs, { r: 0.8, up: 2.8, lean: 1.3, a: 0.26, col: '#e8d4e8' })); } n++; void w; void h; void d;
    }
    // stalls in the squares, folk strolling, evening trees, tubs of flowers
    const put = (cnt, rad, tall, make, zone) => { for (let k = 0, t = 0; k < cnt && t < 900; t++) { const x = (r() * 2 - 1) * (PW - 1.6), z = (r() - 0.5) * (PD - 3); if (zone && !zone(x, z)) continue; if (!o.clear(x, z, tall) || !o.free(x, z, rad)) continue; const m = make(x, z, k); if (m) pops.add(m); k++; } };
    const near = (x, z) => U.lineDist(x, z, o.street) < 6.5, kinds = Object.keys(FOLK);
    put(6, 1.6, 2.4, (x, z, k) => { const s = stall(k); s.position.set(x, 0, z); s.rotation.y = (r() - 0.5) * 0.4; const pl = P.pool('#ffb45e', 2.6); pl.position.set(x, 0.05, z + 0.9); live.add(pl); return s; }, near);
    const walk = []; put(20, 0.55, 1.6, (x, z, k) => { const f = P.folk(kinds[k % 6]); f.userData.live = true; const s = 0.62 + r() * 0.1, fl = r() < 0.5; P.put(f, x, z, { s, flip: fl }); live.add(f); walk.push({ f, x, ph: r() * 6, s, fl }); return null; }, near);
    K.tick(() => { const t = G.clock; for (const q of walk) { q.f.position.y = Math.abs(Math.sin(t * 2.2 + q.ph)) * 0.05; q.f.rotation.z = Math.sin(t * 2.2 + q.ph) * 0.045; } });
    put(18, 1.0, 3.2, (x, z, k) => P.put(P.wood(['poplar', 'oak', 'birch', 'blossom'][k % 4], k), x, z, { s: 0.66 + r() * 0.22, rot: (r() - 0.5) * 0.5, flip: r() < 0.5 }));
    put(34, 0.55, 0.8, (x, z, k) => P.put(P.bed(['rose', 'blue', 'tulip', 'lavender', 'daisy'][k % 5]), x, z, { s: 0.8 + r() * 0.25, flip: r() < 0.5 }));
    // clockwork: three trains of gears, meshed, half sunk in the page, and one climbing the tower's wall
    const spin = [], brass = ['#e0a63e', '#c9813a', '#d9b45a', '#b86a4a'];
    const add = (g, v) => { live.add(g); spin.push([g, v]); return g; };
    for (const [x, z, s] of [[-12.4, 14.6, 1], [31, -1.4, 0.85], [-32, 5.6, 0.9], [8.4, -17.2, 1.05]]) { let v = 0.35; for (const [dx, dy, rad, tn, c] of [[0, 1.0, 1.5, 16, 0], [2.25, 1.35, 0.95, 10, 1], [-1.95, 0.55, 0.7, 8, 2]]) { const g = add(P.gear(+(rad * s).toFixed(2), tn, brass[c], { depth: 0.22 }), v * 16 / tn * (dx ? -1 : 1)); g.position.set(x + dx * s, dy * s, z + (c - 1) * 0.02); } }
    { const a = TW.rIn * Math.cos(Math.PI / 8) + 0.02; for (const [dx, y, rad, tn, c] of [[-0.5, 6.35, 0.62, 12, 0], [0.55, 6.75, 0.46, 9, 1], [1.0, 6.05, 0.36, 7, 2]]) { const g = add(P.gear(rad, tn, brass[c], { depth: 0.1 }), 0.8 * 12 / tn * (c % 2 ? -1 : 1)); g.position.set(TW.x + dx, y, TW.z + a); } }
    K.tick(() => { for (const [g, v] of spin) g.children[0].rotation.z = G.clock * v; });
    // strings of bulbs along the shop fronts and out over the square
    for (const [a, b, c, s] of [[[-30.8, 2.75, -11.25], [-24.4, 2.75, -11.25], 9, 0.35], [[-24.4, 2.75, -11.25], [-17.4, 2.75, -11.25], 10, 0.35], [[-17.4, 2.75, -11.25], [-10.6, 2.75, -11.25], 10, 0.35], [[-10.6, 2.75, -11.25], [-4.6, 2.75, -11.25], 9, 0.35], [[-4.2, 2.75, 5.4], [3, 2.75, 5.4], 10, 0.35], [[3, 2.75, 5.4], [10, 2.75, 5.4], 10, 0.35], [[10, 2.75, 5.4], [17.4, 5.2, 1.2], 11, 0.6]]) bulbs(K, live, a, b, c, s);
    for (const [x, z] of o.lamps) { const p = P.pool('#ffb861', 3); p.position.set(x, 0.055, z); live.add(p); }
    live.add(P.flutter(K, 26, { x0: -30, x1: 30, z0: -15, z1: 16, y: 7 }, ['#ffd6a0', '#f6a8b8', '#fff0d0'], { s: 0.2, wind: 2.4 }));
  };
})();
