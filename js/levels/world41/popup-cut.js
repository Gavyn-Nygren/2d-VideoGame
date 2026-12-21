/* Pip & Bo - World 41 Pop-Up Storybook: die-cut paper scenery and the pages' light (Dec 2026). Loaded on demand with the
   3D kit, after popup-kit.js; adds to POPUP. The pictures are painted with the game's own scenery painters (js/brush.js),
   then given an ink line and a white cut edge, so a tree from the meadow stands on the page as a printed pop-up card.

     POPUP.cut(key, W, H, draw, o)    a pop-up card W x H units, standing on y = 0 and facing the reader (+Z).
         draw(c, w, h, u)   paints it on a w x h canvas (u = pixels per unit; the foot is the canvas's bottom edge)
         o.fold             how far its middle stands forward of its sides (a V-fold), in units (default W * 0.14)
         o.px               pixels per unit (default 64)          o.edge   width of the white cut edge in px (default 5)
         o.mat              more K3D.toon options (emissive...)    o.glow   colour a page's evening windows glow in
       The same key gives the same picture again (a wood is one or two pictures, turned, sized and mirrored).
     POPUP.put(mesh, x, z, { rot, s, y, flip })       places it (and returns it)
     POPUP.mood(K, name)              the light of a page: 'morning' | 'noon' | 'dusk' | 'night' (sun, shade, haze, bloom);
                                      returns the numbers
     POPUP.hang(K, mesh, x, y, z, o)  a card on two threads from the rafters, swinging a little (clouds, birds, a balloon);
                                      o: { drift: units it wanders, swing, top }
     POPUP.pool(col, r)               a soft pool of light on the page (under a lamp)
     POPUP.flock(K, n, box, col)      small folded paper birds circling in box { x, y, z, r }
     POPUP.glow(m, k, col)            the lit windows in a material's picture shine (anything painted lamp yellow, #ffe08a)
     POPUP.smoke(K, x, y, z, o)       soft puffs rising from a chimney or a waterfall's foot: { n, r, col, up, wide, a, v }
     POPUP.flutter(K, n, box, cols, o)   paper leaves (or petals) coming down in box { x0, x1, z0, z1, y }
     POPUP.house3(o)                  a half-timbered house with a tiled roof: { w, h, d, wall, roof, seed, lit, shut, door }
     POPUP.tiles(col)                 a repeating picture of roof tiles                                                  */
'use strict';

(function () {
  const T = K3D.T, P = POPUP, INK = P.INK;
  const blank = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  // the drawing's silhouette in one colour (only what is properly there: soft shadows on the ground are left out)
  function silhouette(src, col) {
    const cv = blank(src.width, src.height), c = cv.getContext('2d');
    c.drawImage(src, 0, 0); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }
  P.cutPaint = function (c, w, h, edge, draw) {
    const a = blank(w, h), ac = a.getContext('2d');
    draw(ac, w, h);
    const ring = (cv, r, n) => { for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2; c.drawImage(cv, Math.cos(q) * r, Math.sin(q) * r); } };
    ring(silhouette(a, '#fbf7ec'), edge, 20); ring(silhouette(a, '#fbf7ec'), edge * 0.5, 10);
    ring(silhouette(a, INK), 1.6, 10);
    c.drawImage(a, 0, 0);
  };
  function foldGeo(W, H, fold) {
    return K3D.geo('cut|' + W.toFixed(2) + '|' + H.toFixed(2) + '|' + fold.toFixed(2), () => {
      const g = new T.PlaneGeometry(W, H, 2, 1).translate(0, H / 2, 0), p = g.attributes.position;
      const ng = g.toNonIndexed(), q = ng.attributes.position;
      for (let i = 0; i < q.count; i++) q.setZ(i, Math.abs(q.getX(i)) < 0.001 ? fold : 0);
      ng.computeVertexNormals(); void p;
      return ng;
    });
  }
  P.cut = function (key, W, H, draw, o = {}) {
    const px = o.px || 64, w = Math.min(4096, Math.round(W * px)), h = Math.min(2048, Math.round(H * px)), edge = o.edge || 5;
    const m = K3D.mat('cutM|' + key, () => {
      const tex = K3D.paint('cut|' + key, w, h, (c) => P.cutPaint(c, w, h, edge, (ac) => draw(ac, w, h, w / W)));
      return K3D.toon('#ffffff', Object.assign({ map: tex, alphaTest: 0.5, side: T.DoubleSide }, o.mat || {}));
    });
    const mesh = new T.Mesh(foldGeo(W, H, o.fold != null ? o.fold : W * 0.14), m);
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false;
    return mesh;
  };
  P.put = function (m, x, z, o = {}) {
    m.position.set(x, o.y || 0, z); m.rotation.y = o.rot || 0;
    const s = o.s || 1; m.scale.set(s * (o.flip ? -1 : 1), s, s);
    return m;
  };

  /* ---------- the light of a page ---------- */
  // amb: the shade's colour and strength; sun: the lit side's; dir: where the light comes from; far: the haze's colour
  const MOODS = {
    morning: { amb: '#c3cdf6', ambI: 0.42, sun: '#ffe6b4', sunI: 0.82, dir: [0.85, 0.92, 0.5], far: '#b99a78', fogA: 46, fogB: 190, bloom: 0.28 },
    noon: { amb: '#bcd6f4', ambI: 0.42, sun: '#fff0cc', sunI: 0.74, dir: [0.5, 1.1, 0.45], far: '#a9a59a', fogA: 50, fogB: 220, bloom: 0.25 },
    dusk: { amb: '#948ed4', ambI: 0.56, sun: '#ff9f5e', sunI: 0.62, dir: [-1.0, 0.75, 0.5], far: '#5b4462', fogA: 34, fogB: 150, bloom: 0.45 },
    night: { amb: '#8f98d8', ambI: 0.46, sun: '#ffdca2', sunI: 0.66, dir: [0.7, 1.0, 0.55], far: '#1c1a30', fogA: 30, fogB: 120, bloom: 0.4 },
  };
  P.mood = function (K, name) {
    const m = MOODS[name], PI = Math.PI;
    K.amb.color.set(m.amb); K.amb.intensity = m.ambI * PI; K.sun.color.set(m.sun); K.sun.intensity = m.sunI * PI;
    K.sunDir.set(...m.dir).normalize();
    K.scene.fog = new T.Fog(m.far, m.fogA, m.fogB); K.scene.background.set(mixHex(m.far, '#140f18', 0.55));
    K.bloom = { strength: m.bloom, threshold: 1.02, radius: 0.9 };
    return m;
  };

  /* ---------- things that hang and fly ---------- */
  P.hang = function (K, m, x, y, z, o = {}) {
    const g = new T.Group(); g.position.set(x, y, z); g.userData.live = true; g.add(m);
    const top = o.top || 26, len = top - y, h = o.h || 1, W2 = o.w || 1.2;
    const lm = K3D.mat('thread', () => K3D.flat('#e9dfc6', { transparent: true, opacity: 0.55 }));
    for (const s of [-1, 1]) { const l = new T.Mesh(K3D.geo('threadGeo', () => new T.CylinderGeometry(0.018, 0.018, 1, 5).translate(0, 0.5, 0)), lm); l.position.set(s * W2, h * 0.7, 0); l.scale.y = len; g.add(l); }
    const ph = x * 0.7 + z * 0.3, dr = o.drift || 0, sw = o.swing != null ? o.swing : 0.04;
    K.tick(() => { const t = G.clock; g.position.x = x + Math.sin(t * 0.11 + ph) * dr; g.position.y = y + Math.sin(t * 0.5 + ph) * 0.12; m.rotation.z = Math.sin(t * 0.7 + ph) * sw; m.rotation.y = (o.rot || 0) + Math.sin(t * 0.33 + ph) * 0.12; });
    return g;
  };
  P.pool = function (col, r) {
    const tex = K3D.paint('pool', 256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.35, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
    const m = new T.Mesh(K3D.geo('poolGeo', () => new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), K3D.mat('pool|' + col, () => K3D.flat(col, { map: tex, transparent: true, opacity: 0.5, depthWrite: false, add: true })));
    m.scale.setScalar(r); m.renderOrder = 4; m.userData.live = true;
    return m;
  };
  P.flock = function (K, n, box, col = '#fbf7ec') {
    const g = new T.Group(); g.userData.live = true; const birds = [], mat = K3D.mat('bird|' + col, () => K3D.toon(col, { side: T.DoubleSide }));
    const wing = s => K3D.geo('birdWing' + s, () => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.22, s * 0.62, 0, 0.12], 3)); b.computeVertexNormals(); return b; });
    const body = () => K3D.geo('birdBody', () => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([0, 0.02, -0.42, 0, -0.1, 0.1, 0, 0.06, 0.38], 3)); b.computeVertexNormals(); return b; });
    for (let i = 0; i < n; i++) {
      const b = new T.Group(), L = new T.Mesh(wing(-1), mat), Rr = new T.Mesh(wing(1), mat); b.add(L, Rr, new T.Mesh(body(), mat));
      for (const q of b.children) q.castShadow = true;
      g.add(b); birds.push({ b, L, Rr, a: i / n * 6.28 + (i % 3) * 0.4, r: box.r * (0.6 + 0.4 * ((i * 7) % 5) / 5), y: ((i * 3) % 4) * 0.5, v: 0.28 + (i % 3) * 0.05 });
    }
    K.tick(() => { const t = G.clock; for (const q of birds) { const a = q.a + t * q.v; q.b.position.set(box.x + Math.cos(a) * q.r, box.y + q.y + Math.sin(t * 0.9 + q.a) * 0.3, box.z + Math.sin(a) * q.r * 0.55); q.b.rotation.y = -a - Math.PI / 2 + Math.PI; const f = Math.sin(t * 9 + q.a * 5) * 0.6; q.L.rotation.z = -f; q.Rr.rotation.z = f; } });
    return g;
  };

  /* ---------- light in the windows, smoke, falling leaves ---------- */
  P.glow = function (m, k = 0.9, col = '#ffb347') {
    if (!m.map || m.userData.glow) return m;
    const src = m.map.image, w = Math.max(1, src.width >> 1), h = Math.max(1, src.height >> 1), cv = blank(w, h), c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(src, 0, 0, w, h); const d = c.getImageData(0, 0, w, h), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const on = a[i] > 222 && a[i + 1] > 176 && a[i + 2] > 70 && a[i + 2] < 178 && a[i] - a[i + 2] > 78; a[i] = a[i + 1] = a[i + 2] = on ? 255 : 0; a[i + 3] = 255; }
    c.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(cv); t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.repeat.copy(m.map.repeat);
    m.emissive = new T.Color(col); m.emissiveMap = t; m.emissiveIntensity = k; m.userData.glow = true; m.needsUpdate = true;
    return m;
  };
  const softTex = () => K3D.paint('softPuff', 128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.45, 'rgba(255,255,255,0.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  P.smoke = function (K, x, y, z, o = {}) {
    const g = new T.Group(); g.position.set(x, y, z); g.userData.live = true;
    const n = o.n || 5, up = o.up != null ? o.up : 2.4, wide = o.wide || 0.3, a0 = o.a || 0.4, v = o.v || 0.16, r = o.r || 0.9, ph = x * 0.37 + z * 0.61, l = [];
    for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: softTex(), color: new T.Color(o.col || '#ffffff'), transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 5; g.add(s); l.push(s); }
    K.tick(() => { for (let i = 0; i < n; i++) { const u = (((G.clock * v + i / n + ph) % 1) + 1) % 1, s = l[i], q = Math.sin(i * 12.9 + ph) * wide; s.position.set(q + Math.sin(u * 5 + i) * wide * 0.5 + u * (o.lean || 0), u * up, Math.cos(i * 7.3) * wide * 0.4); s.scale.setScalar(r * (0.5 + u * 1.1)); s.material.opacity = a0 * Math.sin(Math.PI * Math.min(1, u * 1.15)); } });
    return g;
  };
  P.flutter = function (K, n, b, cols, o = {}) {
    const geo = new T.PlaneGeometry(o.s || 0.24, (o.s || 0.24) * 0.62); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.5); geo.computeVertexNormals(); }
    const m = new T.InstancedMesh(geo, K3D.toon('#ffffff', { side: T.DoubleSide }), n), r = P.rng(n * 7 + 3), l = [], q = new T.Object3D(); m.userData.live = true; m.frustumCulled = false; m.castShadow = true;
    for (let i = 0; i < n; i++) { l.push([b.x0 + r() * (b.x1 - b.x0), b.z0 + r() * (b.z1 - b.z0), r(), 0.05 + r() * 0.05, r() * 6]); m.setColorAt(i, new T.Color(cols[i % cols.length])); }
    K.tick(() => { const t = G.clock; for (let i = 0; i < n; i++) { const [x, z, u0, v, f] = l[i], u = (t * v + u0) % 1; q.position.set(x + Math.sin(t * 0.8 + f) * 0.9 + u * (o.wind || 1.5), b.y * (1 - u) + 0.05, z + Math.cos(t * 0.6 + f) * 0.6); q.rotation.set(Math.sin(t * 1.7 + f) * 1.1, t * 0.9 + f, Math.cos(t * 1.3 + f)); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.instanceMatrix.needsUpdate = true; });
    return m;
  };

  /* ---------- houses ---------- */
  P.tiles = col => K3D.paint('tiles|' + col, 256, 256, (c, w, h) => {
    c.fillStyle = Brush.dark(col, 0.45); c.fillRect(0, 0, w, h);
    const r = P.rng(col.charCodeAt(1) * 7 + col.charCodeAt(4)), tw = 32, th = 32;
    for (let row = 0; row * th < h; row++) for (let i = -1; i * tw < w; i++) {
      const x = i * tw + (row % 2) * tw / 2, y = row * th, q = r(), k = q < 0.12 ? Brush.dark(col, 0.24) : q > 0.88 ? Brush.lite(col, 0.24) : Brush.mix(col, r() < 0.5 ? '#ffffff' : '#2a1838', r() * 0.12);
      c.fillStyle = k; c.beginPath(); c.moveTo(x + 1, y); c.lineTo(x + tw - 1, y); c.lineTo(x + tw - 1, y + th - 10); c.quadraticCurveTo(x + tw / 2, y + th + 6, x + 1, y + th - 10); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x + tw * 0.55, y + 5, tw * 0.34, 3); c.fillStyle = 'rgba(30,14,46,0.32)'; c.fillRect(x + 1, y, tw - 2, 4);
    }
  }, { repeat: true });
  // a wall w x h units: plaster over a stone footing, oak beams, windows with panes and boxes, a door
  function wallPaint(c, w, h, u, wall, seed, o) {
    const B = Brush, R = B.rng(seed + 5), beam = o.beam || '#7a4f32', foot = 0.28 * u;
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, B.dark(wall, 0.2)); g.addColorStop(0.25, wall); g.addColorStop(1, B.dark(wall, 0.08)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 700; i++) { c.fillStyle = B.a(R() < 0.5 ? B.lite(wall, 0.4) : B.dark(wall, 0.3), 0.12); c.beginPath(); c.ellipse(R(0, w), R(0, h), R(3, 0.16 * u), R(2, 0.06 * u), R(-0.4, 0.4), 0, TAU); c.fill(); }
    B.stones(c, 0, h - foot, w, foot, '#a49a94', seed, { row: 0.13 * u, moss: 1.4 });
    const bw = 0.1 * u, bar = (x0, y0, x1, y1) => B.beam(c, x0, y0, x1, y1, bw, beam, seed);
    bar(0, bw * 0.5, w, bw * 0.5); bar(0, h - foot - bw * 0.4, w, h - foot - bw * 0.4);
    const n = Math.max(1, Math.round(w / u / 0.95)), door = o.door ? Math.floor(n / 2) : -1, step = w / n;
    for (let i = 0; i <= n; i++) bar(clamp(i * step, bw * 0.5, w - bw * 0.5), 0, clamp(i * step, bw * 0.5, w - bw * 0.5), h - foot);
    const rows = h / u > 1.9 ? 2 : 1, rh = (h - foot) / rows; if (rows === 2) bar(0, rh, w, rh);
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * step, top = j * rh, ww = Math.min(step * 0.52, 0.5 * u), hh = Math.min(rh * 0.5, 0.56 * u);
      if (j === rows - 1 && i === door) {
        const dw = Math.min(step * 0.66, 0.56 * u), dh = Math.min(0.98 * u, rh * 0.94), x = cx - dw / 2, y = h - dh;
        c.fillStyle = '#4a2f24'; c.beginPath(); c.moveTo(x - 4, h); c.lineTo(x - 4, y + dw * 0.4); c.arc(cx, y + dw * 0.5, dw / 2 + 4, Math.PI, 0); c.lineTo(x + dw + 4, h); c.fill();
        c.save(); c.beginPath(); c.moveTo(x, h); c.lineTo(x, y + dw * 0.5); c.arc(cx, y + dw * 0.5, dw / 2, Math.PI, 0); c.lineTo(x + dw, h); c.clip(); B.boards(c, x, y, dw, dh, o.doorCol || '#3f7f78', seed, { up: 1, row: 0.13 * u }); c.restore();
        c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(cx, y + dw * 0.48, dw * 0.17, 0, TAU); c.fill(); c.strokeStyle = '#4a2f24'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(x + dw * 0.8, h - dh * 0.42, 4, 0, TAU); c.fill();
        continue;
      }
      const x = cx - ww / 2, y = top + rh * (rows === 2 ? 0.26 : 0.2), on = o.lit === true || (o.lit && R() < o.lit);
      c.fillStyle = '#4a3128'; c.fillRect(x - 5, y - 5, ww + 10, hh + 10);
      if (on) { c.fillStyle = '#ffe08a'; c.fillRect(x, y, ww, hh); c.fillStyle = 'rgba(255,170,70,0.0)'; } else { const q = c.createLinearGradient(x, y, x + ww, y + hh); q.addColorStop(0, '#d7eef6'); q.addColorStop(0.5, '#7fb2cc'); q.addColorStop(1, '#4f7fa4'); c.fillStyle = q; c.fillRect(x, y, ww, hh); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(x + ww * 0.1, y + hh); c.lineTo(x + ww * 0.5, y); c.lineTo(x + ww * 0.7, y); c.lineTo(x + ww * 0.3, y + hh); c.fill(); }
      c.fillStyle = '#4a3128'; c.fillRect(cx - 2, y, 4, hh); c.fillRect(x, y + hh * 0.48, ww, 4);
      const sh = o.shut || '#c9564a'; for (const s of [-1, 1]) { const sx = s < 0 ? x - ww * 0.36 - 5 : x + ww + 5; c.fillStyle = B.dark(sh, 0.35); c.fillRect(sx, y - 3, ww * 0.36, hh + 6); for (let k = 0; k < 6; k++) { c.fillStyle = B.mix(sh, '#ffffff', 0.08 + (k % 2) * 0.1); c.fillRect(sx + 2, y + k * hh / 6, ww * 0.36 - 4, hh / 6 - 2.5); } }
      B.boards(c, x - 6, y + hh + 6, ww + 12, 0.1 * u, '#8a5a35', seed, { row: 0.1 * u, nails: 0 });
      const fc = [['#ef5a74', '#ffd0d8'], ['#f7b733', '#fff0b0'], ['#ffffff', '#d8e8ff'], ['#9a7be0', '#d8c8ff']][(seed + i) % 4];
      for (let k = 0; k < ww / 5; k++) { const fx = x - 4 + R(0, ww + 8), fy = y + hh + 6 - R(0, 0.08 * u); c.fillStyle = R() < 0.55 ? '#4d8f45' : '#74b355'; c.beginPath(); c.ellipse(fx, fy + 3, 5, 3, R(0, 3), 0, TAU); c.fill(); c.fillStyle = R.pick(fc); c.beginPath(); c.arc(fx, fy, R(2.6, 4.4), 0, TAU); c.fill(); }
    }
    if (R() < 0.75) { const s = R.sign(), x0 = s < 0 ? 0 : w; for (let k = 0; k < 150; k++) { const v = R(), x = x0 - s * R(0, 0.5) * u * (1 - v * 0.6), y = h - v * h * 0.92; c.fillStyle = R.pick(o.ivy || ['#3f7f3f', '#5a9a4a', '#7cb75a']); c.save(); c.translate(x, y); c.rotate(R(0, 6)); c.beginPath(); c.ellipse(0, 0, 6, 3.6, 0, 0, TAU); c.fill(); c.restore(); } }
  }
  const TAU = Math.PI * 2;
  P.house3 = function (o = {}) {
    const B = Brush, w = o.w || 2.4, h = o.h || 1.6, d = o.d || 1.8, wall = o.wall || '#f4dfbd', roof = o.roof || '#b8544a', seed = o.seed || 1, u = 110, key = [w, h, d, wall, roof, seed, o.lit || 0, o.shut || ''].join('|');
    const wm = (nm, W, H, door) => K3D.mat('h3|' + nm + key, () => { const m = K3D.toon('#ffffff', { map: K3D.paint('h3|' + nm + key, Math.round(W * u), Math.round(H * u), (c, cw, ch) => wallPaint(c, cw, ch, u, wall, seed + nm.length, { door, lit: o.lit, shut: o.shut, ivy: o.ivy, doorCol: o.doorCol })) }); if (o.lit) P.glow(m, o.glow || 0.85); return m; });
    const front = wm('f', w, h, o.door !== false), side = wm('ss', d, h, false), plain = K3D.mat('h3top|' + wall, () => K3D.toon(wall)), g = new T.Group();
    const body = K3D.mesh(new T.BoxGeometry(w, h, d), [side, side, plain, plain, front, front], { ink: INK, inkW: 0.9 }); body.position.y = h / 2; g.add(body);
    // the roof: two slopes with a good overhang, bargeboards and gables with a small round window
    const rise = o.rise || d * 0.52, run = d / 2 + 0.22, sl = Math.hypot(run, rise), ang = Math.atan2(rise, run), th = 0.09, L = w + 0.34;
    const tm = K3D.mat('tilesM|' + roof, () => K3D.toon('#ffffff', { map: P.tiles(roof) })), em = K3D.mat('eave|' + roof, () => K3D.toon(B.dark(roof, 0.4)));
    for (const s of [1, -1]) {
      const geo = new T.BoxGeometry(L, th, sl + 0.08), uv = geo.attributes.uv; for (let i = 8; i < 12; i++) uv.setXY(i, uv.getX(i) * L / 1.1, uv.getY(i) * sl / 1.1);
      const m = K3D.mesh(geo, [em, em, tm, em, em, em], { ink: INK, inkW: 0.8 }); m.position.set(0, h + rise / 2 - 0.02, s * run / 2); m.rotation.x = s * ang; g.add(m);
    }
    const tri = new T.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise * d / 2 / run + 0.16); tri.closePath();
    for (const s of [-1, 1]) { const gb = K3D.mesh(K3D.geo('gab|' + key, () => new T.ExtrudeGeometry(tri, { depth: 0.04, bevelEnabled: false })), plain, { ink: INK, inkW: 0.7 }); gb.position.set(s * (w / 2 - 0.02) - 0.02, h - 0.02, 0); gb.rotation.y = Math.PI / 2; g.add(gb); }
    const rg = K3D.mesh(new T.BoxGeometry(L + 0.06, 0.12, 0.16), em, { ink: INK, inkW: 0.7 }); rg.position.y = h + rise + 0.02; g.add(rg);
    // a dormer window on the reader's side of the bigger roofs, and a stone chimney
    if (w > 2.1 && o.dormer !== false) {
      const dm = K3D.mat('dorm|' + wall + (o.lit ? 1 : 0), () => { const m = K3D.toon('#ffffff', { map: K3D.paint('dorm|' + wall + (o.lit ? 1 : 0), 96, 96, (c, a, b) => { c.fillStyle = B.dark(wall, 0.08); c.fillRect(0, 0, a, b); c.fillStyle = '#4a3128'; c.fillRect(18, 16, 60, 66); c.fillStyle = o.lit ? '#ffe08a' : '#8fc0d8'; c.fillRect(24, 22, 48, 54); c.fillStyle = '#4a3128'; c.fillRect(46, 22, 4, 54); c.fillRect(24, 46, 48, 4); }) }); if (o.lit) P.glow(m, o.glow || 0.85); return m; });
      const db = K3D.mesh(new T.BoxGeometry(0.62, 0.6, 0.7), [plain, plain, plain, plain, dm, plain], { ink: INK, inkW: 0.7 }); db.position.set(-w * 0.18, h + rise * 0.42, run * 0.52); g.add(db);
      for (const s of [-1, 1]) { const q = K3D.mesh(new T.BoxGeometry(0.5, 0.07, 0.86), em, { ink: INK, inkW: 0.7 }); q.position.set(-w * 0.18 + s * 0.2, h + rise * 0.42 + 0.43, run * 0.52); q.rotation.z = -s * 0.7; g.add(q); }
    }
    const st = K3D.mat('chimSt', () => K3D.toon('#ffffff', { map: K3D.paint('chimSt', 64, 128, (c, a, b) => B.stones(c, 0, 0, a, b, '#b07a62', 4, { row: 15, moss: 0 })) }));
    const ch = K3D.mesh(new T.BoxGeometry(0.32, 0.95, 0.32), st, { ink: INK, inkW: 0.8 }); ch.position.set(w * 0.28, h + rise * 0.85, -run * 0.25); g.add(ch);
    const cp = K3D.mesh(new T.BoxGeometry(0.42, 0.1, 0.42), em, { ink: INK, inkW: 0.7 }); cp.position.set(w * 0.28, h + rise * 0.85 + 0.5, -run * 0.25); g.add(cp);
    g.userData.smoke = [w * 0.28, h + rise * 0.85 + 0.6, -run * 0.25];
    return g;
  };
})();
