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
     POPUP.flock(K, n, box, col)      small folded paper birds circling in box { x, y, z, r }                             */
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
    dusk: { amb: '#8c86cc', ambI: 0.50, sun: '#ff9f5e', sunI: 0.62, dir: [-1.0, 0.75, 0.5], far: '#5b4462', fogA: 34, fogB: 150, bloom: 0.45 },
    night: { amb: '#7f8ace', ambI: 0.40, sun: '#ffdf9e', sunI: 0.74, dir: [0.5, 1.1, -0.6], far: '#1c1a30', fogA: 30, fogB: 120, bloom: 0.4 },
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
})();
