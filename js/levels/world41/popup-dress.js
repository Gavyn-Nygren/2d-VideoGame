/* Pip & Bo - 41-1 Carry It Together: what stands, hangs and lives on the four pages besides the course itself (Dec 2026).
   Loaded on demand with the 3D kit, after popup-cut.js. Drawing only. POPUP.dress[k](K, flat, pops, live, o) dresses page k;
   js/levels/world41/popup-scenes.js calls it from that page's own builder.
     o.free(x, z, r)   is there room for something r wide here (off the course, off the other pop-ups)? It is then taken.
     o.clear(x, z, h)  would something h tall here hide the course from the reader's side?
   POPUP.wood(kind, seed)  a die-cut tree (oak apple birch poplar pine blossom willow autumn), POPUP.bed(kind) a flower bed card */
'use strict';

(function () {
  const T = K3D.T, P = POPUP, PC = POPCARRY, PW = PC.PW, PD = PC.PD, B2 = Brush, INK = P.INK;
  const TAU = Math.PI * 2;

  /* ---------- plants ---------- */
  const TREES = {
    oak: [3.6, 3.9, { leaf: '#5da548' }, 'oak'], apple: [3.6, 3.9, { leaf: '#6fae4a', fruit: '#e5443c' }, 'oak'], birch: [3.4, 3.9, { leaf: '#8cc152' }, 'birch'],
    poplar: [1.8, 4.6, { leaf: '#4f9a55' }, 'poplar'], pine: [2.6, 4.2, { leaf: '#3f8a5a' }, 'pine'], blossom: [3.6, 3.7, { leaf: '#f49ac0' }, 'blossom'],
    willow: [3.8, 3.9, { leaf: '#7fb35a' }, 'willow'], autumn: [3.5, 3.8, { leaf: '#e58a34' }, 'oak'], maple: [3.5, 3.9, { leaf: '#d1452c' }, 'oak'], gold: [3.3, 3.9, { leaf: '#f0b43a' }, 'birch'],
  };
  P.wood = function (kind, seed = 0) {
    const [W, H, pal, k] = TREES[kind], sd = seed % 3;
    return P.cut('tree|' + kind + sd, W, H, (c, w, h) => { B2.tree(c, w * 0.5, h - 3, h * 0.93, pal, 3 + sd * 7, k); }, { px: 72, fold: 0.3 });
  };
  // a flower bed: stems, leaves and blossoms three rows deep
  const BEDS = {
    rose: ['#e8476a', '#f58aa6', '#fff0ea'], tulip: ['#f2b52e', '#ef5a4a', '#f7e27a'], lavender: ['#8f74d8', '#b49bea', '#6d55bd'],
    daisy: ['#ffffff', '#fff6d8', '#ffffff'], poppy: ['#ef4f36', '#f5793c', '#d93a3a'], blue: ['#4f8fe6', '#8fc0f4', '#ffffff'],
  };
  P.bed = function (kind, W = 1.7, H = 0.95) {
    return P.cut('bed|' + kind + W, W, H, (c, w, h, u) => {
      const R = B2.rng(kind.length * 31 + kind.charCodeAt(0)), cols = BEDS[kind];
      for (let row = 0; row < 3; row++) {
        const top = h * (0.3 + row * 0.17), n = Math.round(W * (row === 1 ? 7 : 6));
        const leaf = ['#2f6b3c', '#3f8747', '#57a552'][row];
        for (let i = 0; i < n * 3; i++) { const x = R(0.05, 0.95) * w; c.strokeStyle = B2.mix(leaf, '#234f33', R(0, 0.4)); c.lineWidth = u * 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, h + 4); c.quadraticCurveTo(x + R(-5, 5), h * 0.8, x + R(-12, 12), top + R(0.05, 0.4) * h); c.stroke(); }
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5 + R(-0.25, 0.25)) / n * w * 0.92 + w * 0.04, y = top + R(-0.05, 0.12) * h + Math.abs(x / w - 0.5) * h * 0.3, r = u * R(0.1, 0.14), col = cols[R.int(0, 2)];
          c.strokeStyle = leaf; c.lineWidth = u * 0.03; c.beginPath(); c.moveTo(x, h); c.lineTo(x, y); c.stroke();
          if (kind === 'lavender') { for (let k = 0; k < 6; k++) { c.fillStyle = B2.mix(col, '#ffffff', k * 0.05); c.beginPath(); c.arc(x + (k % 2 ? 1 : -1) * r * 0.3, y + k * r * 0.55, r * 0.5, 0, TAU); c.fill(); } continue; }
          if (kind === 'tulip') { c.fillStyle = B2.dark(col, 0.2); c.beginPath(); c.ellipse(x, y, r * 0.8, r * 1.25, 0, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x - r * 0.8, y - r * 0.9); c.quadraticCurveTo(x - r, y + r, x, y + r * 1.2); c.quadraticCurveTo(x + r, y + r, x + r * 0.8, y - r * 0.9); c.lineTo(x + r * 0.3, y - r * 0.2); c.lineTo(x, y - r * 1.1); c.lineTo(x - r * 0.3, y - r * 0.2); c.closePath(); c.fill(); continue; }
          const n5 = kind === 'daisy' ? 9 : 5; c.fillStyle = B2.dark(col, 0.16);
          for (let k = 0; k < n5; k++) { const a = k / n5 * TAU + i; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.62 + 1.5, r * (n5 > 5 ? 0.36 : 0.58), 0, TAU); c.fill(); }
          c.fillStyle = col; for (let k = 0; k < n5; k++) { const a = k / n5 * TAU + i; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.55, r * (n5 > 5 ? 0.33 : 0.52), 0, TAU); c.fill(); }
          c.fillStyle = kind === 'daisy' || kind === 'blue' ? '#f6b93b' : B2.dark(col, 0.32); c.beginPath(); c.arc(x, y, r * 0.32, 0, TAU); c.fill();
        }
      }
    }, { px: 84, fold: 0.16, edge: 4 });
  };
  // clipped bushes: a leafy silhouette filled with small leaves, lit from the upper right
  function topiary(kind) {
    const S = {
      swan: c => { c.moveTo(20, 96); c.bezierCurveTo(-4, 70, 14, 52, 40, 58); c.bezierCurveTo(56, 62, 60, 54, 56, 42); c.bezierCurveTo(50, 22, 66, 6, 80, 14); c.bezierCurveTo(90, 18, 90, 26, 98, 30); c.bezierCurveTo(88, 34, 80, 32, 76, 28); c.bezierCurveTo(66, 28, 72, 40, 76, 54); c.bezierCurveTo(84, 80, 70, 96, 60, 96); c.closePath(); },
      spiral: c => { c.moveTo(30, 98); for (let i = 0; i < 6; i++) { const y = 90 - i * 15, w = 30 - i * 4.6; c.bezierCurveTo(50 - w - 10, y - 2, 50 - w - 6, y - 12, 50 - w * 0.6, y - 13); } c.lineTo(50, 2); for (let i = 5; i >= 0; i--) { const y = 90 - i * 15, w = 30 - i * 4.6; c.bezierCurveTo(50 + w + 6, y - 14, 50 + w + 10, y - 4, 50 + w * 0.7, y - 1); } c.lineTo(70, 98); c.closePath(); },
      bear: c => { for (const [x, y, r] of [[50, 68, 27], [50, 32, 19], [35, 16, 8], [65, 16, 8], [28, 60, 10], [72, 60, 10], [36, 92, 11], [64, 92, 11]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } },
      crown: c => { c.moveTo(16, 98); c.lineTo(12, 40); c.lineTo(30, 60); c.lineTo(38, 24); c.lineTo(50, 54); c.lineTo(62, 24); c.lineTo(70, 60); c.lineTo(88, 40); c.lineTo(84, 98); c.closePath(); },
    }[kind];
    return P.cut('topiary|' + kind, 2.5, 2.7, (c, w, h) => {
      c.save(); c.scale(w / 100, h / 104); c.translate(0, 5); c.beginPath(); S(c); c.fillStyle = '#2f6d3c'; c.fill(); c.clip();
      const R = B2.rng(kind.length + 40);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 260; i++) {
        const x = R(0, 100), y = R(0, 100), l = clamp((x - y + 70) / 120, 0, 1);
        if (row === 2 && R() > l) continue;
        c.fillStyle = row === 0 ? B2.mix('#2a6338', '#3b7f43', R()) : row === 1 ? B2.mix('#3f8d47', '#5aa850', R() * l + 0.1) : B2.mix('#79c25c', '#a6dc72', R() * l);
        c.save(); c.translate(x, y); c.rotate(R(0, 6)); c.beginPath(); c.ellipse(0, 0, 3.1 - row * 0.5, 1.6, 0, 0, TAU); c.fill(); c.restore();
      }
      c.restore();
    }, { px: 76, fold: 0.3 });
  }

  /* ---------- the back of the page: stage flats, one behind another ---------- */
  function flatRow(key, W, H, z, draw, o = {}) { const m = P.cut(key, W, H, draw, Object.assign({ px: 44, fold: 0, edge: 5 }, o)); m.position.set(o.x || 0, o.y || 0, z); return m; }
  // a sunrise or a moon on a card of its own, with paper rays
  function sunCard(key, r, core, ray, face) {
    return P.cut(key, r * 2, r * 2, (c, w, h) => {
      const x = w / 2, y = h / 2, R0 = w / 2 - 8;
      if (ray) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, l = R0 * (i % 2 ? 0.98 : 0.84); c.fillStyle = i % 2 ? ray : B2.lite(ray, 0.35); c.beginPath(); c.moveTo(x + Math.cos(a - 0.12) * R0 * 0.55, y + Math.sin(a - 0.12) * R0 * 0.55); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a + 0.12) * R0 * 0.55, y + Math.sin(a + 0.12) * R0 * 0.55); c.fill(); }
      const rr = ray ? R0 * 0.62 : R0 * 0.94, g = c.createRadialGradient(x - rr * 0.3, y - rr * 0.3, 0, x, y, rr); g.addColorStop(0, B2.lite(core, 0.6)); g.addColorStop(0.7, core); g.addColorStop(1, B2.dark(core, 0.12)); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill();
      if (face) { c.strokeStyle = B2.dark(core, 0.45); c.lineWidth = rr * 0.04; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * rr * 0.32, y - rr * 0.08, rr * 0.13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.fillStyle = 'rgba(240,120,80,0.35)'; c.beginPath(); c.arc(x + s * rr * 0.52, y + rr * 0.16, rr * 0.12, 0, TAU); c.fill(); } c.beginPath(); c.arc(x, y + rr * 0.1, rr * 0.3, 0.25, Math.PI - 0.25); c.stroke(); }
    }, { px: 40, fold: 0 });
  }
  P.cloudCard = function (i, tint) {
    const W = [6.4, 4.8, 8][i % 3], H = W * 0.46;
    return P.cut('cloud|' + (i % 3) + (tint || ''), W, H, (c, w, h) => B2.cloud(c, w / 2, h * 0.9, w * 0.9, tint ? { lite: tint, mid: B2.dark(tint, 0.12), dark: B2.dark(tint, 0.32) } : {}, 5 + i % 3), { px: 60, fold: 0.5, cast: false });
  };
  // the palace at the end of the garden
  function palace() {
    return P.cut('palace', 21, 12.5, (c, w, h, u) => {
      const wall = '#f3dcc6', roof = '#4f78c4', G0 = h, R = B2.rng(77);
      const block = (x, wd, ht) => { const x0 = x * u, y0 = G0 - ht * u; const g = c.createLinearGradient(x0, 0, x0 + wd * u, 0); g.addColorStop(0, B2.dark(wall, 0.26)); g.addColorStop(0.65, wall); g.addColorStop(1, B2.lite(wall, 0.3)); c.fillStyle = g; c.fillRect(x0, y0, wd * u, ht * u);
        c.fillStyle = B2.a(B2.dark(wall, 0.45), 0.22); for (let k = 0; k < wd * ht * 1.6; k++) c.fillRect(x0 + R(0, wd) * u, y0 + R(0, ht) * u, u * 0.4, u * 0.1);
        c.fillStyle = B2.lite(wall, 0.4); c.fillRect(x0 - u * 0.1, y0, wd * u + u * 0.2, u * 0.22); c.fillStyle = B2.dark(wall, 0.35); c.fillRect(x0, y0 + u * 0.22, wd * u, u * 0.08); };
      const win = (x, y, s) => { c.fillStyle = '#7a5a4c'; c.beginPath(); c.moveTo((x - s * 0.6) * u, G0 - y * u); c.lineTo((x - s * 0.6) * u, G0 - (y + s * 1.5) * u); c.arc(x * u, G0 - (y + s * 1.5) * u, s * 0.6 * u, Math.PI, 0); c.lineTo((x + s * 0.6) * u, G0 - y * u); c.fill(); c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo((x - s * 0.44) * u, G0 - (y + s * 0.12) * u); c.lineTo((x - s * 0.44) * u, G0 - (y + s * 1.5) * u); c.arc(x * u, G0 - (y + s * 1.5) * u, s * 0.44 * u, Math.PI, 0); c.lineTo((x + s * 0.44) * u, G0 - (y + s * 0.12) * u); c.fill(); c.strokeStyle = '#7a5a4c'; c.lineWidth = u * 0.06; c.beginPath(); c.moveTo(x * u, G0 - y * u); c.lineTo(x * u, G0 - (y + s * 2) * u); c.moveTo((x - s * 0.5) * u, G0 - (y + s) * u); c.lineTo((x + s * 0.5) * u, G0 - (y + s) * u); c.stroke(); };
      const cone = (x, y, wd, ht, col) => { const g = c.createLinearGradient((x - wd) * u, 0, (x + wd) * u, 0); g.addColorStop(0, B2.dark(col, 0.35)); g.addColorStop(0.7, col); g.addColorStop(1, B2.lite(col, 0.3)); c.fillStyle = g; c.beginPath(); c.moveTo((x - wd) * u, G0 - y * u); c.quadraticCurveTo((x - wd * 0.3) * u, G0 - (y + ht * 0.45) * u, x * u, G0 - (y + ht) * u); c.quadraticCurveTo((x + wd * 0.3) * u, G0 - (y + ht * 0.45) * u, (x + wd) * u, G0 - y * u); c.fill(); c.strokeStyle = B2.a('#1a1636', 0.18); c.lineWidth = u * 0.05; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo((x - wd * (1 - k / 5)) * u, G0 - (y + ht * k * 0.16) * u); c.lineTo((x + wd * (1 - k / 5)) * u, G0 - (y + ht * k * 0.16) * u); c.stroke(); } };
      const flag = (x, y, col) => { c.strokeStyle = '#6a4a3a'; c.lineWidth = u * 0.07; c.beginPath(); c.moveTo(x * u, G0 - y * u); c.lineTo(x * u, G0 - (y + 1.1) * u); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x * u, G0 - (y + 1.1) * u); c.lineTo((x + 0.95) * u, G0 - (y + 0.85) * u); c.lineTo(x * u, G0 - (y + 0.58) * u); c.fill(); };
      block(1, 19, 4.4); for (let i = 0; i < 9; i++) if (i !== 4) win(2.1 + i * 2.1, 1.3, 0.62);
      c.fillStyle = roof; c.beginPath(); c.moveTo(0.7 * u, G0 - 4.4 * u); c.lineTo(2 * u, G0 - 6 * u); c.lineTo(19 * u, G0 - 6 * u); c.lineTo(20.3 * u, G0 - 4.4 * u); c.fill(); c.fillStyle = B2.lite(roof, 0.18); for (let i = 0; i < 40; i++) c.fillRect((1.4 + i * 0.46) * u, G0 - (4.6 + (i % 3) * 0.42) * u, u * 0.3, u * 0.12);
      block(7.7, 5.6, 6.6); win(9, 4.2, 0.5); win(10.5, 4.2, 0.6); win(12, 4.2, 0.5); cone(10.5, 6.6, 3.1, 3.6, '#c9564a'); flag(10.5, 10.1, '#f2c14e');
      for (const [x, wd, ht, r, f] of [[2.3, 1.7, 7, 2.6, '#ef6a4a'], [18.7, 1.7, 7, 2.6, '#4f8fe6'], [6.3, 1.5, 8.2, 2.7, '#f2c14e'], [14.7, 1.5, 8.2, 2.7, '#f2c14e']]) { block(x - wd / 2, wd, ht); win(x, ht - 1.9, 0.42); win(x, 2.6, 0.42); cone(x, ht, wd * 0.78, r, roof); flag(x, ht + r - 0.15, f); }
      // the great door and its steps
      c.fillStyle = '#6a3f2a'; c.beginPath(); c.moveTo(9.5 * u, G0); c.lineTo(9.5 * u, G0 - 1.9 * u); c.arc(10.5 * u, G0 - 1.9 * u, u, Math.PI, 0); c.lineTo(11.5 * u, G0); c.fill(); c.strokeStyle = '#f2c14e'; c.lineWidth = u * 0.14; c.beginPath(); c.arc(10.5 * u, G0 - 1.9 * u, u * 1.12, Math.PI, 0); c.stroke();
      B2.flowers(c, 0, w, () => G0, ['#f06a8a', '#ffd76a', '#ffffff'], 4, 9, 1.6);
      for (let i = 0; i < 16; i++) { const x = (0.5 + i * 1.35) * u; if (Math.abs(x / u - 10.5) < 1.6) continue; B2.bush(c, x, G0, u * 1.25, { leaf: '#4f9a50' }, i); }
    }, { px: 56, fold: 0 });
  }

  /* ======================= PAGE 1: a palace garden in the morning ======================= */
  function garden(K, flat, pops, live, o) {
    const z0 = -PD / 2, far = z0 + 0.35, back = K.add(new T.Group());
    // the sun rising on a card behind the hills, clouds on threads, then hills, woods, the palace and a cypress walk
    const sun = sunCard('sunrise', 7.5, '#ffd257', '#ff9f4a', true); sun.position.set(-11, 0.2, far - 0.5); live.add(sun); sun.userData.live = true; o.sun = sun;
    pops.add(flatRow('hills1', 70, 7.4, far - 0.3, (c, w, h, u) => {
      B2.range(c, w, h, { base: h * 0.7, amp: h * 0.62, n: 13, col: '#9db7d8', lite: '#e4eefc', dark: '#6d86b4', snow: '#ffffff', seed: 9 });
      const f = B2.ridge(4, w, h * 0.62, h * 0.2, 5); B2.hill(c, w, h, f, { top: '#8fc06a', bot: '#5f9a55', rim: '#cfe88f', tex: 'field', seed: 3 });
      for (const [x, s] of [[0.1, 1.9], [0.32, 1.4], [0.55, 1.6], [0.93, 2]]) B2.house(c, x * w, f(x * w) + 6, s * u, { wall: '#fbeedd', roof: '#cf6a4c' }, Math.round(x * 50));
      B2.windmill(c, w * 0.42, f(w * 0.42) + 8, u * 3.2, {}, 0.5);
      for (let i = 0; i < 46; i++) { const x = (i + 0.5) / 46 * w; B2.tree(c, x, f(x) + 8, u * (1.1 + (i * 7 % 5) * 0.16), { leaf: ['#5f9f58', '#77b05a', '#4f8f60'][i % 3] }, i, i % 4 ? 'oak' : 'pine'); }
    }));
    const pal = palace(); pal.position.set(14, 0, far + 0.9); pops.add(pal);
    for (let i = 0; i < 26; i++) {
      const x = -33 + i * 1.9 + (i > 14 ? 21 : 0); if (x > 33.4) break;
      const t = P.wood(i % 3 ? 'poplar' : 'blossom', i); P.put(t, x, far + 0.9 + (i % 2) * 0.55, { s: 0.92 + (i * 5 % 4) * 0.07, rot: (i % 3 - 1) * 0.16, flip: i % 2 }); pops.add(t);
    }
    // clouds and a balloon on threads, and a wheel of paper doves
    for (const [i, x, y, z, s] of [[0, -24, 8.2, -17, 1], [1, -2, 9.6, -19, 1], [2, 20, 10.4, -18.6, 1.05], [1, 31, 7.6, -13, 0.8], [0, 4, 7.4, -20, 0.8]]) { const m = P.cloudCard(i); m.scale.setScalar(s); live.add(P.hang(K, m, x, y, z, { drift: 1.8, w: 1.4 * s, h: 1.6 })); }
    const bal = P.cut('balloon1', 3.6, 5.2, (c, w, h, u) => {
      const x = w / 2, y = u * 1.9, r = u * 1.6, cols = ['#ef5b4a', '#fff1d6', '#f7b63a', '#fff1d6', '#4f9ae0', '#fff1d6', '#ef5b4a'];
      cols.forEach((col, i) => { const a = -1 + i * 2 / 7, b = a + 2 / 7; c.fillStyle = col; c.beginPath(); c.moveTo(x + a * r * 0.3, y + r * 1.32); c.bezierCurveTo(x + a * r * 1.5, y + r * 0.3, x + a * r * 1.25, y - r * 1.02, x, y - r); c.bezierCurveTo(x + b * r * 1.25, y - r * 1.02, x + b * r * 1.5, y + r * 0.3, x + b * r * 0.3, y + r * 1.32); c.fill(); });
      const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, 'rgba(40,20,70,0.35)'); g.addColorStop(0.6, 'rgba(40,20,70,0)'); g.addColorStop(1, 'rgba(255,255,255,0.25)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = '#7a5234'; c.lineWidth = u * 0.05; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.32, y + r * 1.3); c.lineTo(x + s * r * 0.24, y + r * 1.72); c.stroke(); }
      B2.boards(c, x - r * 0.3, y + r * 1.7, r * 0.6, r * 0.4, '#b9824a', 3, { row: 9 });
    }, { px: 74, fold: 0.7 });
    live.add(P.hang(K, bal, -19, 6.2, -12.4, { drift: 2.6, w: 0.2, h: 5 }));
    live.add(P.flock(K, 7, { x: 8, y: 8.4, z: -11, r: 7 }));
    // clipped swans, bears and crowns on the lawns, orchard and blossom trees round the edges, flower beds along the hedges
    const r = P.rng(415);
    const place = (n, rad, tall, make, zone) => { for (let k = 0, t = 0; k < n && t < 1600; t++) { const x = (r() * 2 - 1) * (PW - 1.2), z = (r() - 0.5) * (PD - 2.4) ; if (zone && !zone(x, z)) continue; if (!o.clear(x, z, tall) || !o.free(x, z, rad)) continue; pops.add(make(x, z, k)); k++; } };
    place(8, 1.1, 2.6, (x, z, k) => P.put(topiary(['swan', 'spiral', 'bear', 'crown'][k % 4]), x, z, { rot: (r() - 0.5) * 0.5, flip: r() < 0.5, s: 0.95 + r() * 0.2 }));
    place(16, 1.2, 3.8, (x, z, k) => P.put(P.wood(['apple', 'blossom', 'birch', 'oak'][k % 4], k), x, z, { rot: (r() - 0.5) * 0.6, flip: r() < 0.5, s: 0.8 + r() * 0.25 }));
    place(64, 0.55, 0.8, (x, z, k) => P.put(P.bed(['rose', 'lavender', 'tulip', 'daisy', 'poppy', 'blue'][(Math.floor((x + 40) / 7) + Math.floor((z + 30) / 7)) % 6]), x, z, { rot: (r() - 0.5) * 0.5, flip: r() < 0.5, s: 0.85 + r() * 0.3 }), (x, z) => o.dist(x, z) < 4.2);
    return back;
  }

  // (pages 2 to 4: popup-gorge.js, popup-town.js, popup-last.js)
  P.dress = [garden, () => {}, () => {}, () => {}];
})();
