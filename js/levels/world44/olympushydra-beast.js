/* Pip & Bo - 44-4 Hydra Marsh: the hydra (3D) and the little effects pool. Loaded on demand with the 3D kit. Display
   only: it reads the rules' state (G.mst: heads, stumps, sweeps, globs) and never changes it.

   The beast: dark bottle-green and bronze scales, a pale throat, a crest of ragged fins like a helmet plume, small clever
   amber eyes. A vast body mostly under the water, its ridged back like a row of sunken boats. Frightening, never gory:
   a cut neck shows a clean dark stump that steams when seared; a lopped head sinks with a hiss and bubbles.
     necks     one tube per head, rebuilt each drawn frame along a curve from its root on the body to the head (or to
               its stump after a chop), scales painted along it, barnacles and weed low down, fins along the top
     heads     skull, hinged jaw, teeth, forked tongue, slit-pupil eyes that brighten while looking and turn orange when
               Pip has called the head, a fin crest; each head a little different (st head .look: a chipped fin, a
               milky eye, a pale one, an old spear tip lodged behind the jaw, a scarred one)
     kinds     Biter; Sweeper (wider jaw, a fin down the neck); Spitter (a pouched throat glowing green when full); Shell
               (bronze plates on the neck); Golden
     on the ground   the warning shadow (dark, bright rim, follows the hero, flashes when it locks), the Sweeper's lane,
               the glob's landing shadow, the pale band on a stuck neck (where the blade goes) with a pale reach ring,
               the stump's ring (orange, emptying as its seconds run) and the gold help ring
   OLYHYDRA_PFX(K)  a pool of small particles (drops, mud, sparks, steam, bubbles, ash, fluff, smoke): p.emit(kind, ...)
   OLYHYDRA_BEAST.build(K, st, pfx) -> B ; OLYHYDRA_BEAST.update(B, st, dt, t) */
'use strict';

function OLYHYDRA_PFX(K) {
  const T = K3D.T, N = 260;
  // steam and smoke are soft camera-facing puffs that fade in and out (each puff has its own alpha)
  const softTex = K3D.paint('ohp-soft', 64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const softMat = (col, op) => {
    const m = new T.MeshBasicMaterial({ color: col, map: softTex, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
    m.customProgramCacheKey = () => 'ohp-softA';
    m.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute float aAlpha;\nvarying float vAlpha;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlpha = aAlpha;');
      sh.fragmentShader = 'varying float vAlpha;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vAlpha;');
    };
    return m;
  };
  const kinds = {
    drop: { mat: K3D.toon('#dfeef0'), geo: new T.SphereGeometry(0.05, 6, 4), g: -14 },
    mud: { mat: K3D.toon('#5a4430'), geo: new T.IcosahedronGeometry(0.07, 0), g: -14 },
    spark: { mat: K3D.flat(K3D.hot('#ffb040', 1.1)), geo: new T.SphereGeometry(0.03, 5, 4), g: -2 },
    ember: { mat: K3D.flat(K3D.hot('#ff7a20', 1.05)), geo: new T.SphereGeometry(0.025, 5, 4), g: 0.6 },
    steam: { mat: softMat('#f6f4f0', 0.5), geo: new T.PlaneGeometry(0.5, 0.5), g: 1.2, grow: 2.4, soft: true },
    smoke: { mat: softMat('#9a958e', 0.5), geo: new T.PlaneGeometry(0.6, 0.6), g: 0.9, grow: 2.0, soft: true },
    bubble: { mat: K3D.flat('#eaf4f2', { transparent: true, opacity: 0.7, depthWrite: false }), geo: new T.SphereGeometry(0.06, 8, 6), g: 0.0 },
    ash: { mat: K3D.toon('#2a2622', { side: T.DoubleSide }), geo: new T.PlaneGeometry(0.08, 0.05), g: -0.6, spin: true },
    fluff: { mat: K3D.flat('#fbf8ee', { transparent: true, opacity: 0.85, depthWrite: false }), geo: new T.SphereGeometry(0.035, 5, 4), g: -0.05 },
    slime: { mat: K3D.toon('#7fc24a'), geo: new T.SphereGeometry(0.07, 7, 5), g: -12 },
    leaf: { mat: K3D.toon('#6a9a3e', { side: T.DoubleSide }), geo: new T.PlaneGeometry(0.1, 0.05), g: -1.2, spin: true },
  };
  const P = { list: [] };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
  for (const [k, d] of Object.entries(kinds)) {
    if (d.soft) { d.alpha = new T.InstancedBufferAttribute(new Float32Array(N), 1); d.geo.setAttribute('aAlpha', d.alpha); }
    d.im = new T.InstancedMesh(d.geo, d.mat, N); d.im.count = 0; d.im.frustumCulled = false; d.im.castShadow = false; d.im.userData.live = true;
    d.im.renderOrder = d.mat.transparent ? 13 : 0;
    K.add(d.im); d.parts = [];
  }
  P.emit = function (kind, x, y, z, vx, vy, vz, life, size, o = {}) {
    const d = kinds[kind]; if (!d || d.parts.length >= N) return;
    d.parts.push({ x, y, z, vx, vy, vz, life, t: 0, size, drag: o.drag != null ? o.drag : 0.6, rx: Math.random() * 6, ry: Math.random() * 6, floor: o.floor != null ? o.floor : -0.75 });
  };
  // a burst: n particles round (x, y, z) with speed sp and spread up
  P.burst = function (kind, x, y, z, n, sp, up, life, size, o = {}) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = Math.random(); P.emit(kind, x + (o.r || 0) * Math.sin(a) * r, y, z + (o.r || 0) * Math.cos(a) * r, Math.sin(a) * sp * (0.4 + r * 0.6), up * (0.6 + Math.random() * 0.6), Math.cos(a) * sp * (0.4 + r * 0.6), life * (0.6 + Math.random() * 0.6), size * (0.6 + Math.random() * 0.8), o); }
  };
  P.update = function (dt) {
    for (const d of Object.values(kinds)) {
      let n = 0;
      for (const p of d.parts) {
        p.t += dt; if (p.t >= p.life) continue;
        p.vy += d.g * dt; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; if (d.g > 0) p.vy *= k;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < p.floor && d.g < -1) { p.y = p.floor; p.vy = 0; p.vx *= 0.3; p.vz *= 0.3; if (p.life - p.t > 0.4) p.t = p.life - 0.4; }
        const u = p.t / p.life, sc = p.size * (d.grow ? 1 + u * d.grow : (u > 0.7 ? (1 - u) / 0.3 : 1));
        if (d.spin) { p.rx += dt * 5; p.ry += dt * 4; e.set(p.rx, p.ry, 0); q.setFromEuler(e); } else if (d.soft) q.copy(K.camera.quaternion); else q.identity();
        if (d.soft) d.alpha.array[n] = Math.min(1, u / 0.12) * (1 - u) * (1 - u * 0.3);
        m4.compose(v.set(p.x, p.y, p.z), q, s.set(sc, sc, sc));
        d.im.setMatrixAt(n++, m4);
        d.parts[n - 1] = p;
      }
      d.parts.length = n; d.im.count = n; d.im.instanceMatrix.needsUpdate = true; if (d.alpha) d.alpha.needsUpdate = true;
    }
  };
  return P;
}

const OLYHYDRA_BEAST = (function () {
  const T = K3D.T, HM = HYDRA_MARSH;
  const INK = '#14201a';
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mk = (geo, mat, o) => K3D.mesh(geo, mat, o || { ink: INK, inkW: 0.8 });
  const M = (k, f) => K3D.mat('hy|' + k, f);
  const hot = (c, k) => K3D.hot(c, k);
  const COL = {
    biter: { skin: '#3f6e4a', dark: '#26452f', belly: '#d8d2a8', fin: '#aa7a3e', finD: '#6a4420' },
    sweeper: { skin: '#3a6650', dark: '#22402e', belly: '#d4d0a8', fin: '#b89a44', finD: '#5e4e22' },
    spitter: { skin: '#4a6a3a', dark: '#2c4224', belly: '#c8d49a', fin: '#a8a83c', finD: '#56561e' },
    shell: { skin: '#3f6a4a', dark: '#26452f', belly: '#d8d2a8', fin: '#9a7a3a', finD: '#5a4420' },
    golden: { skin: '#c99a3a', dark: '#8a6420', belly: '#f2e2b0', fin: '#f0c860', finD: '#a8822a' },
  };
  const PALE = { skin: '#7a9a7e', dark: '#4e6a52', belly: '#e8e2c2', fin: '#9a9070', finD: '#5e5640' };

  /* ---------- painted scales ---------- */
  // x runs along a neck (it repeats 5 times from root to head), y runs round it: y near 0 and h is the belly, h/2 the
  // spine. The same layout paints the colour and a matching relief (bump) map, so the scales stand up from the skin.
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mix = (a, b, k) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B2 = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B2[i] - v) * k)).join(',') + ')'; };
  function paintScales(c, w, h, C, kind, bump, head) {
    const gold = kind === 'golden';
    c.fillStyle = bump ? '#202020' : C.dark; c.fillRect(0, 0, w, h);
    const sw = head ? 30 : 44, sh = head ? 23 : 34;
    for (let row = -1; row < h / sh + 1; row++) for (let col = -1; col < w / sw + 1; col++) {
      const id = row * 131 + col * 17, x = col * sw + (row % 2) * sw / 2 + (rnd(id) - 0.5) * 3, y = row * sh;
      const vy = y / h, spine = 1 - Math.abs(vy - 0.5) * 2; // 1 on the spine, 0 at the belly
      const k = 0.78 + rnd(id + 1) * 0.3; // a little size wobble
      if (bump) {
        // each scale a dome with a keel ridge down its middle, low at its rim where the next one overlaps
        const g = c.createRadialGradient(x, y - sh * 0.1, 2, x, y, sw * 0.55 * k); g.addColorStop(0, '#f0f0f0'); g.addColorStop(0.7, '#9a9a9a'); g.addColorStop(1, '#303030');
        c.fillStyle = g; c.beginPath(); c.ellipse(x, y, sw * 0.58 * k, sh * 0.8 * k, 0, 0, Math.PI); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y + sh * 0.62 * k); c.stroke();
        continue;
      }
      // the colour: darker along the spine, bronze speckled scales here and there, an old pale scale now and then
      const sheen = rnd(id + 2) < 0.1, pale = rnd(id + 3) < 0.03;
      const base = sheen ? (gold ? '#ffe08a' : mix(C.skin, C.fin, 0.55)) : pale ? mix(C.skin, C.belly, 0.45) : mix(C.skin, C.dark, spine * 0.35 + rnd(id + 4) * 0.15);
      c.fillStyle = mix(C.dark, '#000000', 0.25); c.beginPath(); c.ellipse(x, y + 1, sw * 0.6 * k, sh * 0.84 * k, 0, 0, Math.PI); c.fill();
      c.fillStyle = base; c.beginPath(); c.ellipse(x, y - 1, sw * 0.52 * k, sh * 0.7 * k, 0, 0, Math.PI); c.fill();
      // light on the top of the dome, a keel line, a darker lip at the free edge
      c.fillStyle = 'rgba(255,252,220,0.14)'; c.beginPath(); c.ellipse(x - sw * 0.08, y + sh * 0.16, sw * 0.22 * k, sh * 0.22 * k, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(10,20,10,0.28)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x, y + sh * 0.58 * k); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 1, sw * 0.52 * k, sh * 0.7 * k, 0, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    }
    if (bump && head) return;
    if (bump) {
      // belly plates: wide transverse ridges
      for (const [y0, y1] of [[0, h * 0.17], [h * 0.83, h]]) { c.fillStyle = '#707070'; c.fillRect(0, y0, w, y1 - y0); for (let x = 0; x < w; x += 26) { const g = c.createLinearGradient(x, 0, x + 26, 0); g.addColorStop(0, '#303030'); g.addColorStop(0.3, '#d0d0d0'); g.addColorStop(1, '#505050'); c.fillStyle = g; c.fillRect(x, y0, 26, y1 - y0); } }
      return;
    }
    // mottling: dark saddle blotches over the spine and broken bands down the flanks (a pattern, not a flat green)
    for (let i = 0; i < 14; i++) {
      const x = (i + 0.5) * w / 14 + (rnd(i + 40) - 0.5) * 30, r = 26 + rnd(i + 41) * 22;
      c.fillStyle = gold ? 'rgba(120,80,20,0.3)' : 'rgba(12,30,18,0.42)';
      c.beginPath(); for (let a = 0; a <= 12; a++) { const t = a / 12 * Math.PI * 2, rr = r * (0.75 + rnd(i * 13 + a) * 0.45); c.lineTo(x + Math.cos(t) * rr * 0.8, h / 2 + Math.sin(t) * rr * 1.5); } c.fill();
      if (i % 2) { c.fillStyle = gold ? 'rgba(120,80,20,0.18)' : 'rgba(12,30,18,0.22)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + 10, h / 2 + s * h * 0.24, 14, 30, s * 0.4, 0, Math.PI * 2); c.fill(); } }
    }
    // bronze flecks along the flanks
    for (let i = 0; i < 90; i++) { c.fillStyle = gold ? 'rgba(255,240,170,0.6)' : 'rgba(200,160,80,0.45)'; c.beginPath(); c.arc(rnd(i + 200) * w, h * (0.25 + rnd(i + 300) * 0.5), 1.5 + rnd(i + 400) * 2.5, 0, Math.PI * 2); c.fill(); }
    // the pale throat: plates with a shadow line between each, fading into the scales (not on a head: its jaw is pale)
    if (!head) for (const [y0, y1, up] of [[0, h * 0.19, 1], [h * 0.81, h, 0]]) {
      const g = c.createLinearGradient(0, up ? y0 : y1, 0, up ? y1 : y0); g.addColorStop(0, C.belly); g.addColorStop(0.75, C.belly); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, y0, w, y1 - y0);
      for (let x = 0; x < w; x += 26) {
        c.strokeStyle = 'rgba(90,80,50,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 3, y1); c.stroke();
        c.strokeStyle = 'rgba(255,255,240,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 5, y0); c.lineTo(x + 8, y1); c.stroke();
      }
    }
    // algae and old mud in the creases, scars and scratches (pale, healed)
    for (let i = 0; i < 26; i++) { c.fillStyle = rnd(i + 500) < 0.5 ? 'rgba(120,150,60,0.22)' : 'rgba(70,52,30,0.25)'; c.beginPath(); c.ellipse(rnd(i + 510) * w, h * (0.15 + rnd(i + 520) * 0.7), 6 + rnd(i + 530) * 16, 3 + rnd(i + 540) * 6, rnd(i) * 3, 0, Math.PI * 2); c.fill(); }
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = rnd(i + 600) * w, y = h * (0.2 + rnd(i + 610) * 0.6), len = 30 + rnd(i + 620) * 50, a = (rnd(i + 630) - 0.5) * 1.2;
      c.strokeStyle = 'rgba(60,40,30,0.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
      c.strokeStyle = 'rgba(232,222,186,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    }
  }
  const scaleTex = (kind, pale) => K3D.paint('hy-scales2|' + kind + (pale ? 'p' : ''), 1024, 512, (c, w, h) => paintScales(c, w, h, pale ? PALE : COL[kind] || COL.biter, kind, false), { repeat: true });
  const scaleBump = () => { const t = K3D.paint('hy-scalesB', 1024, 512, (c, w, h) => paintScales(c, w, h, COL.biter, 'biter', true), { repeat: true }); t.colorSpace = T.NoColorSpace; return t; };
  // scaled skin: colour, relief, and (on necks and the body) a per-vertex wet darkening near the water
  const skinMat = (key, kind, pale, wet, fine, big) => M(key, () => {
    let map = scaleTex(kind, pale), bump = scaleBump();
    if (big) {
      // the body's hide: the head's scale picture (no belly strip) repeated, so its scales stay hand-sized
      map = K3D.paint('hy-scalesBody', 1024, 512, (c, w, h) => paintScales(c, w, h, COL.biter, 'biter', false, true), { repeat: true }); map.repeat.set(3, 3);
      bump = K3D.paint('hy-scalesBBody', 1024, 512, (c, w, h) => paintScales(c, w, h, COL.biter, 'biter', true, true), { repeat: true }); bump.colorSpace = T.NoColorSpace; bump.repeat.set(3, 3);
    }
    if (fine) {
      // a head: smaller scales and no pale belly strip (the jaw and throat carry that)
      map = K3D.paint('hy-scalesH|' + kind + (pale ? 'p' : ''), 1024, 512, (c, w, h) => paintScales(c, w, h, pale ? PALE : COL[kind] || COL.biter, kind, false, true), { repeat: true });
      bump = K3D.paint('hy-scalesBH', 1024, 512, (c, w, h) => paintScales(c, w, h, COL.biter, 'biter', true, true), { repeat: true }); bump.colorSpace = T.NoColorSpace;
    }
    const m = K3D.toon('#ffffff', { map });
    m.bumpMap = bump; m.bumpScale = 1.6; if (wet) m.vertexColors = true;
    return m;
  });

  /* ---------- the neck: a tube rebuilt along a curve ---------- */
  const NR = 44, NS = 20;
  // the skin's wet colour along a neck: dark and weedy at the waterline, muddy spatters low down, clean up top
  function wetCol(u, a, seed) {
    const top = -Math.cos(a), wet = Math.max(0, 1 - u / 0.2), line = Math.exp(-Math.pow((u - 0.17) / 0.025, 2));
    let r = 1 - wet * 0.38, g = 1 - wet * 0.3, b = 1 - wet * 0.42;
    r -= line * 0.12; b -= line * 0.2; // a green-brown tide line
    const sp = rnd(Math.floor(u * 60) * 7 + Math.floor(a * 3) + seed); if (u < 0.45 && sp < 0.18 * (1 - u * 2)) { r *= 0.8; g *= 0.74; b *= 0.62; } // mud flecks
    const k = 1 + top * 0.06; // the spine catches a touch more light
    return [r * k, g * k, b * k];
  }
  function neckMesh(kind, pale) {
    const n = (NR + 1) * (NS + 1);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), idx = [];
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) {
      const q = i * (NS + 1) + j; uv[q * 2] = i / NR * 5; uv[q * 2 + 1] = j / NS;
      const c = wetCol(i / NR, j / NS * Math.PI * 2, kind.length * 31); col[q * 3] = c[0]; col[q * 3 + 1] = c[1]; col[q * 3 + 2] = c[2];
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, b, c, b, d, c); } // (wound to face out)
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setAttribute('inkNormal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
    const mat = skinMat('neck|' + kind + (pale ? 'p' : ''), kind, pale, true);
    const m = K3D.mesh(geo, mat, { ink: INK, inkW: 1.0 });
    m.frustumCulled = false; m.children[0].frustumCulled = false;
    return m;
  }
  // a cubic curve through p0..p3, its points and frames (the belly side faces `ref`)
  const P = [V(), V(), V(), V()], pts = Array.from({ length: NR + 1 }, () => V()), tans = Array.from({ length: NR + 1 }, () => V());
  const bez = (u, out) => { const a = 1 - u; return out.set(0, 0, 0).addScaledVector(P[0], a * a * a).addScaledVector(P[1], 3 * a * a * u).addScaledVector(P[2], 3 * a * u * u).addScaledVector(P[3], u * u * u); };
  const bezT = (u, out) => { const a = 1 - u; return out.set(0, 0, 0).addScaledVector(P[0], -3 * a * a).addScaledVector(P[1], 3 * a * a - 6 * a * u).addScaledVector(P[2], 6 * a * u - 3 * u * u).addScaledVector(P[3], 3 * u * u).normalize(); };
  const tN = V(), tB = V(), tR = V(), tmp = V();
  function shapeNeck(m, r0, r1, ref, wob, t) {
    const pos = m.geometry.attributes.position.array, nor = m.geometry.attributes.normal.array;
    for (let i = 0; i <= NR; i++) { bez(i / NR, pts[i]); bezT(i / NR, tans[i]); }
    for (let i = 0; i <= NR; i++) {
      const u = i / NR, c = pts[i], tg = tans[i];
      tN.copy(ref).addScaledVector(tg, -ref.dot(tg)); if (tN.lengthSq() < 1e-4) tN.set(0, -1, 0).addScaledVector(tg, tg.y); tN.normalize();
      tB.crossVectors(tg, tN);
      let r = r0 + (r1 - r0) * Math.pow(u, 0.8);
      r *= 1 + 0.05 * Math.sin(u * 30 + t * 2 + wob) * (1 - u); // breathing ripple
      if (u > 0.92) r *= 1 + (u - 0.92) * 2.2; // flares into the skull
      r *= 1 + 0.03 * Math.sin(u * 70); // muscle bands under the scales
      for (let j = 0; j <= NS; j++) {
        const a = j / NS * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        tR.copy(tN).multiplyScalar(ca).addScaledVector(tB, sa);
        const k = (i * (NS + 1) + j) * 3;
        // a raised keel along the spine (a = PI, away from the belly), and a slightly flattened belly
        const rr = r * (1 + 0.16 * Math.pow(Math.max(0, -ca), 6) - 0.07 * Math.pow(Math.max(0, ca), 2));
        pos[k] = c.x + tR.x * rr; pos[k + 1] = c.y + tR.y * rr; pos[k + 2] = c.z + tR.z * rr;
        nor[k] = tR.x; nor[k + 1] = tR.y; nor[k + 2] = tR.z;
      }
    }
    const g = m.geometry; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.inkNormal.needsUpdate = true;
    g.computeBoundingSphere();
  }
  // a point and direction along the last shaped curve
  const curveAt = (u, out) => bez(u, out);
  const curveTan = (u, out) => bezT(u, out);

  /* ---------- head parts ---------- */
  // a tapered horn that curls back as it rises, with growth rings (tip at y = 1 bent toward -z)
  const hornGeo = () => K3D.geo('hy-horn', () => {
    const g = new T.CylinderGeometry(0, 1, 1, 10, 14, false).translate(0, 0.5, 0), a = g.attributes.position, R = 0.46;
    for (let i = 0; i < a.count; i++) {
      const y = a.getY(i), ring = 1 + 0.1 * Math.pow(Math.max(0, Math.sin(y * 38)), 2) * (1 - y);
      const x = a.getX(i) * 0.075 * ring, z = a.getZ(i) * 0.075 * ring, th = y * 1.25;
      a.setXYZ(i, x, R * Math.sin(th) + z * Math.sin(th), -R * (1 - Math.cos(th)) + z * Math.cos(th));
    }
    g.computeVertexNormals(); return g;
  });
  // a barbel: long, thin and curling (the same bend, finer)
  const barbelGeo = () => K3D.geo('hy-barbel', () => {
    const g = new T.CylinderGeometry(0.15, 1, 1, 6, 12, false).translate(0, 0.5, 0), a = g.attributes.position, R = 0.3;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i), x = a.getX(i) * 0.02, z = a.getZ(i) * 0.02, th = y * 1.6; a.setXYZ(i, x, (R * Math.sin(th) + z * Math.sin(th)) * 1.0, -R * (1 - Math.cos(th)) + z * Math.cos(th)); }
    g.computeVertexNormals(); return g;
  });
  const hornTex = kind => K3D.paint('hy-horn|' + kind, 64, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, h, 0, 0); // v = 0 at the base of the cylinder (bottom of the canvas)
    if (kind === 'golden') { g.addColorStop(0, '#f6e2a0'); g.addColorStop(1, '#a8822a'); } else { g.addColorStop(0, '#d8ccaa'); g.addColorStop(0.6, '#9a8a62'); g.addColorStop(1, '#2a2418'); }
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let y = h; y > 10; y -= 6 + (h - y) * 0.05) { c.fillStyle = 'rgba(40,30,15,0.35)'; c.fillRect(0, y, w, 2); }
    for (let i = 0; i < 10; i++) { c.strokeStyle = 'rgba(60,45,20,0.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(i * 7, h); c.lineTo(i * 7 + 2, 0); c.stroke(); }
  });
  // the iris: streaks from the pupil out, a dark rim; transparent beyond it so the glowing eye shows round it
  const irisTex = () => K3D.paint('hy-iris', 128, 128, (c, w, h) => {
    c.translate(64, 64);
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 + rnd(i) * 0.05; c.strokeStyle = i % 3 ? 'rgba(170,80,0,0.3)' : 'rgba(255,245,190,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a) * (40 + rnd(i + 9) * 12), Math.sin(a) * (40 + rnd(i + 9) * 12)); c.stroke(); }
    const g = c.createRadialGradient(0, 0, 50, 0, 0, 63); g.addColorStop(0, 'rgba(60,24,0,0)'); g.addColorStop(0.6, 'rgba(60,24,0,0.6)'); g.addColorStop(1, 'rgba(20,10,0,0.9)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 63, 0, Math.PI * 2); c.fill();
  });
  // a fin's membrane: bony rays from the base to each point, lighter skin between, a dark ragged edge, old nicks
  // (shape coordinates: x from -0.2 to 0.3, y from 0 to 0.5; the texture is mapped onto that box)
  const finTex = (C, key, which) => {
    const t = K3D.paint('hy-finT|' + key + '|' + which, 128, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, mix(C.fin, C.finD, 0.5)); g.addColorStop(0.5, C.fin); g.addColorStop(1, mix(C.fin, '#ffffff', 0.18));
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const x0 = w * (0.15 + i * 0.09), x1 = w * (0.02 + i * 0.12); c.strokeStyle = C.finD; c.lineWidth = 3.2 - i * 0.12; c.beginPath(); c.moveTo(x0, h); c.quadraticCurveTo(x0, h * 0.4, x1, 0); c.stroke(); c.strokeStyle = 'rgba(255,240,200,0.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + 2, h); c.quadraticCurveTo(x0 + 2, h * 0.4, x1 + 2, 0); c.stroke(); }
      for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(40,25,10,0.3)'; c.beginPath(); c.arc(rnd(i + 70) * w, rnd(i + 80) * h * 0.7, 1.5 + rnd(i + 90) * 3, 0, Math.PI * 2); c.fill(); }
      const e = c.createLinearGradient(0, 0, 0, h * 0.35); e.addColorStop(0, 'rgba(30,18,6,0.65)'); e.addColorStop(1, 'rgba(30,18,6,0)'); c.fillStyle = e; c.fillRect(0, 0, w, h * 0.35);
    });
    if (which === 'crest') { t.repeat.set(2.5, 2); t.offset.set(0.25, 0); } else { t.repeat.set(2.5, 3.3); t.offset.set(0.5, 0); }
    return t;
  };

  /* ---------- a head ---------- */
  function headMesh(kind, look) {
    const C = look === 3 ? PALE : COL[kind] || COL.biter;
    const g = new T.Group(); g.rotation.order = 'YXZ';
    const sk = skinMat('skull|' + kind + (look === 3 ? 'p' : ''), kind, look === 3, false, true);
    const dark = M('dark|' + kind + (look === 3 ? 'p' : ''), () => K3D.toon(C.dark));
    const belly = M('belly|' + kind + (look === 3 ? 'p' : ''), () => K3D.toon(C.belly));
    const fin = M('finT|' + kind + (look === 3 ? 'p' : ''), () => K3D.toon('#ffffff', { side: T.DoubleSide, map: finTex(C, kind + (look === 3 ? 'p' : ''), 'crest') }));
    const wide = kind === 'sweeper' ? 1.25 : 1;
    // the skull: long, tapering to the snout
    const skull = mk(K3D.geo('hy-skull|' + wide, () => {
      // poles at the snout tip and the back of the skull (where the neck hides it), so the scales never pinch on top
      const s = new T.SphereGeometry(1, 28, 18).rotateX(Math.PI / 2), a = s.attributes.position;
      for (let i = 0; i < a.count; i++) {
        let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
        const f = Math.max(0, z);
        x *= 0.4 * wide * (1 - 0.42 * f); y *= 0.3 * (1 - 0.38 * f); z *= 0.78;
        if (y < 0) y *= 0.55; // a flat underside (the upper jaw)
        y += 0.04 * Math.max(0, 1 - Math.abs(z + 0.1) * 2.5); // brow
        a.setXYZ(i, x, y, z + 0.5);
      }
      s.computeVertexNormals(); return s;
    }), sk);
    g.add(skull);
    // brow ridges over the eyes and a ridge down the snout
    for (const sx of [-1, 1]) {
      const br = mk(K3D.geo('hy-brow', () => { const s = new T.SphereGeometry(0.16, 12, 8); s.scale(0.7, 0.45, 1.3); return s; }), dark); br.position.set(sx * 0.27 * wide, 0.2, 0.38); br.rotation.set(0.15, sx * 0.25, sx * -0.3); g.add(br);
    }
    // the eyes: amber, a slit pupil; the brightness is set by state (eyeM). Each sits in a socket under a heavy lid,
    // with a streaked iris, a dark rim and a wet glint
    const eyeM = K3D.toon('#ffc23a', { emissive: '#ffb020', emissiveIntensity: 0.25 });
    const milky = M('milky', () => K3D.toon('#d8dcd6'));
    const irisM = M('iris', () => K3D.toon('#ffffff', { map: irisTex(), transparent: true, depthWrite: false }));
    const lidM = M('lid|' + kind + (look === 3 ? 'p' : ''), () => K3D.toon(mix(C.dark, '#000000', 0.15)));
    const glintM = M('glint', () => K3D.flat('#fffbe8'));
    const eyes = [];
    for (const sx of [-1, 1]) {
      const e = mk(K3D.geo('hy-eye', () => new T.SphereGeometry(0.095, 16, 12)), (look === 2 && sx > 0) ? milky : eyeM, { ink: '#1a1208', inkW: 0.6 });
      e.position.set(sx * 0.33 * wide, 0.12, 0.4); g.add(e);
      // the visible face of the eye looks out to the side and a little forward
      const face = new T.Group(); face.lookAt(sx * 0.82, 0.12, 0.56); e.add(face);
      if (!(look === 2 && sx > 0)) { const ir = new T.Mesh(K3D.geo('hy-iris', () => new T.CircleGeometry(0.078, 24)), irisM); ir.position.z = 0.0905; ir.renderOrder = 2; face.add(ir); }
      const pu = new T.Mesh(K3D.geo('hy-pupil', () => { const s = new T.SphereGeometry(0.04, 8, 6); s.scale(0.35, 1.5, 0.5); return s; }), M('pupil', () => K3D.flat('#120c06')));
      pu.position.z = 0.083; face.add(pu); if (look === 2 && sx > 0) pu.visible = false;
      const gl = new T.Mesh(K3D.geo('hy-glint', () => new T.SphereGeometry(0.014, 6, 4)), glintM); gl.position.set(-0.03 * sx, 0.035, 0.088); face.add(gl);
      // the upper lid: a hooded cap tilted down over the top of the eye (a narrowed, clever look)
      const lid = mk(K3D.geo('hy-lid', () => new T.SphereGeometry(0.103, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.36)), lidM, { ink: INK, inkW: 0.6 });
      lid.position.copy(e.position); lid.rotation.set(0.2, 0, sx * -0.32); g.add(lid);
      const low = mk(K3D.geo('hy-lidL', () => new T.SphereGeometry(0.1, 14, 6, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22)), lidM, { ink: INK, inkW: 0.5 });
      low.position.copy(e.position); low.rotation.set(-0.1, 0, sx * 0.3); g.add(low);
      eyes.push(e);
    }
    // nostrils: raised, flared rims with a dark hole; bony plates down the middle of the skull to the snout
    const nostRim = M('nostRim|' + kind, () => K3D.toon(mix(C.dark, C.skin, 0.4)));
    for (const sx of [-1, 1]) {
      const rim = mk(K3D.geo('hy-nostRim', () => new T.TorusGeometry(0.036, 0.016, 6, 12)), nostRim, { ink: INK, inkW: 0.45 }); rim.position.set(sx * 0.075, 0.075, 1.18); rim.rotation.set(-1.0, sx * 0.4, 0); g.add(rim);
      const n = new T.Mesh(K3D.geo('hy-nost', () => { const s = new T.SphereGeometry(0.03, 6, 4); s.scale(1, 0.6, 1); return s; }), M('nost', () => K3D.flat('#101a12'))); n.position.set(sx * 0.075, 0.072, 1.185); g.add(n);
    }
    const boneM = M('bone|' + kind, () => K3D.toon(kind === 'golden' ? '#e8c860' : '#6a6446'));
    for (let i = 0; i < 7; i++) {
      const pl = mk(K3D.geo('hy-scute', () => { const s = new T.SphereGeometry(1, 10, 6); s.scale(0.075, 0.035, 0.1); return s; }), i % 2 ? dark : boneM, { ink: INK, inkW: 0.5 });
      const z = 0.3 + i * 0.12; pl.position.set(0, 0.235 - Math.max(0, z - 0.35) * 0.13 - (z > 0.9 ? (z - 0.9) * 0.2 : 0), z); pl.rotation.x = -0.18; pl.scale.setScalar(1.15 - i * 0.08); g.add(pl);
    }
    // swept-back horns behind the brows (growth rings, bone pale at the base, dark at the tip)
    const hornM = M('horn|' + kind, () => K3D.toon('#ffffff', { map: hornTex(kind) }));
    for (const sx of [-1, 1]) { const hn = mk(hornGeo(), hornM, { ink: INK, inkW: 0.7 }); hn.position.set(sx * 0.19 * wide, 0.2, 0.2); hn.rotation.set(-0.35, sx * 0.25, sx * -0.42); hn.scale.setScalar(look === 1 && sx > 0 ? 0.55 : 0.95); g.add(hn); }
    // cheek spikes fanning back from the jaw hinge
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const sp = mk(hornGeo(), hornM, { ink: INK, inkW: 0.5 }); sp.position.set(sx * (0.33 - i * 0.02) * wide, -0.02 - i * 0.06, 0.12 - i * 0.07);
      sp.rotation.set(-1.25 - i * 0.12, sx * 0.4, sx * -1.0); sp.scale.setScalar(0.42 - i * 0.08); g.add(sp);
    }
    // the upper teeth (down), along the jaw line
    const toothM = M('tooth', () => K3D.toon('#efe8d0'));
    const toothG = K3D.geo('hy-tooth', () => new T.ConeGeometry(0.03, 0.12, 5).rotateX(Math.PI));
    const gumM = M('gum', () => K3D.toon('#6a2226'));
    const gumG = K3D.geo('hy-gum', () => new T.CylinderGeometry(0.012, 0.018, 0.66, 6).rotateX(Math.PI / 2));
    for (const sx of [-1, 1]) { const gm = new T.Mesh(gumG, gumM); gm.position.set(sx * 0.155 * wide, -0.068, 0.74); gm.rotation.y = sx * 0.17 * wide; g.add(gm); }
    for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) {
      const z = 0.42 + i * 0.085, tt = new T.Mesh(toothG, toothM); tt.position.set(sx * (0.21 - i * 0.0145) * wide, -0.085, z);
      tt.scale.setScalar(i === 2 ? 1.7 : (0.75 + rnd(i * 3 + (sx > 0 ? 1 : 0) + look * 7) * 0.4) * (1 - i * 0.03)); tt.rotation.z = sx * 0.12; g.add(tt);
    }
    // two front fangs
    for (const sx of [-1, 1]) { const f = new T.Mesh(toothG, toothM); f.position.set(sx * 0.09, -0.09, 1.08); f.scale.set(1.2, 1.9, 1.2); f.rotation.x = 0.15; g.add(f); }
    // the mouth inside and the hinged lower jaw (pale throat under it)
    const mouth = new T.Mesh(K3D.geo('hy-mouth|' + wide, () => { const s = new T.SphereGeometry(1, 16, 10); s.scale(0.3 * wide, 0.08, 0.62); return s; }), M('mouth', () => K3D.toon('#5a1e22')));
    mouth.position.set(0, -0.1, 0.56); g.add(mouth);
    const jaw = new T.Group(); jaw.position.set(0, -0.08, 0.08); g.add(jaw);
    const jm = mk(K3D.geo('hy-jaw|' + wide, () => {
      const s = new T.SphereGeometry(1, 22, 12).rotateX(Math.PI / 2), a = s.attributes.position;
      for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const f = Math.max(0, z); x *= 0.34 * wide * (1 - 0.45 * f); y *= 0.12; if (y > 0) y *= 0.4; z *= 0.66; a.setXYZ(i, x, y - 0.04, z + 0.46); }
      s.computeVertexNormals(); return s;
    }), sk);
    jaw.add(jm);
    const throat = mk(K3D.geo('hy-throat|' + wide, () => { const s = new T.SphereGeometry(1, 16, 10); s.scale(0.26 * wide, 0.08, 0.5); return s; }), belly, { ink: false }); throat.position.set(0, -0.1, 0.38); jaw.add(throat);
    for (const sx of [-1, 1]) for (let i = 0; i < 8; i++) { const tt = new T.Mesh(toothG, toothM); tt.position.set(sx * (0.19 - i * 0.017) * wide, 0.03, 0.42 + i * 0.085); const k = i === 6 ? 1.5 : 0.7 + rnd(i * 5 + (sx > 0 ? 2 : 0) + look) * 0.35; tt.scale.set(0.9 * k, -0.9 * k, 0.9 * k); tt.rotation.z = -sx * 0.1; jaw.add(tt); }
    // barbels: two fleshy feelers hanging from the chin, and strands of weed caught on the jaw
    const barbels = [];
    for (const sx of [-1, 1]) { const bb = mk(barbelGeo(), M('barbel|' + kind, () => K3D.toon(mix(C.belly, C.dark, 0.45))), { ink: INK, inkW: 0.45 }); bb.position.set(sx * 0.14 * wide, -0.09, 0.86); bb.rotation.set(0.25, 0, Math.PI + sx * 0.3); jaw.add(bb); barbels.push(bb); }
    const weedJ = M('weed', () => K3D.toon('#4f7a3a', { side: T.DoubleSide }));
    for (let i = 0; i < (look === 3 ? 1 : 3); i++) { const w = new T.Mesh(K3D.geo('hy-weedJ', () => new T.PlaneGeometry(0.06, 0.42, 1, 4).translate(0, -0.21, 0)), weedJ); w.position.set((i - 1) * 0.12 * wide, -0.1, 0.3 + i * 0.14); w.rotation.set(0.2, i * 1.3, (i - 1) * 0.3); jaw.add(w); barbels.push(w); }
    // the forked tongue
    const tongue = new T.Group(); tongue.position.set(0, -0.02, 0.5); jaw.add(tongue);
    const tm = M('tongue', () => K3D.toon('#b0434a'));
    for (const sx of [-1, 1]) { const f = new T.Mesh(K3D.geo('hy-fork', () => new T.CylinderGeometry(0.012, 0.02, 0.45, 5).rotateX(Math.PI / 2).translate(0, 0, 0.22)), tm); f.rotation.y = sx * 0.12; tongue.add(f); }
    // the Spitter's pouched throat (glows green when full)
    let pouch = null;
    if (kind === 'spitter') { pouch = mk(K3D.geo('hy-pouch', () => { const s = new T.SphereGeometry(0.28, 16, 10); s.scale(1, 0.8, 1.2); return s; }), K3D.toon('#a6d066', { emissive: '#6aff3a', emissiveIntensity: 0.0 })); pouch.position.set(0, -0.2, 0.25); jaw.add(pouch); }
    // the fin crest: ragged fins sweeping back from the brow (a chipped one on look 1)
    const finShape = K3D.geo('hy-fin', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-0.1, 0.42); s.lineTo(0.02, 0.3); s.lineTo(0.08, 0.5); s.lineTo(0.14, 0.28); s.lineTo(0.24, 0.36); s.lineTo(0.3, 0); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).translate(-0.15, 0, -0.01).rotateY(Math.PI / 2); });
    const finChip = K3D.geo('hy-finChip', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-0.1, 0.42); s.lineTo(0.02, 0.3); s.lineTo(0.06, 0.2); s.lineTo(0.14, 0.24); s.lineTo(0.3, 0); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).translate(-0.15, 0, -0.01).rotateY(Math.PI / 2); });
    const fins = [];
    for (let i = 0; i < 5; i++) {
      const f = mk(look === 1 && i === 2 ? finChip : finShape, fin, { ink: '#2a2210', inkW: 0.6 });
      const sx = i % 2 ? 1 : -1;
      f.position.set(sx * 0.08 * (i ? 1 : 0), 0.2 - i * 0.02, 0.25 - i * 0.16); f.rotation.set(-0.5 - i * 0.12, 0, sx * 0.25 * (i ? 1 : 0)); f.scale.setScalar(1.25 - i * 0.12);
      g.add(f); fins.push(f);
    }
    for (const sx of [-1, 1]) { const ef = mk(finShape, fin, { ink: '#2a2210', inkW: 0.6 }); ef.position.set(sx * 0.3 * wide, 0.05, 0.12); ef.rotation.set(-1.0, sx * 0.9, sx * 0.6); ef.scale.setScalar(0.75); g.add(ef); }
    // the old spear tip behind the jaw (look 4)
    if (look === 4) { const sp = new T.Group(); sp.position.set(0.3, -0.05, 0.2); sp.rotation.set(0.4, 0.6, -0.9); g.add(sp); sp.add(mk(new T.CylinderGeometry(0.018, 0.018, 0.5, 5), M('shaft', () => K3D.toon('#6a5030')))); const tip = mk(new T.ConeGeometry(0.04, 0.16, 4), M('spearTip', () => K3D.toon('#7a8a6a'))); tip.position.y = 0.32; sp.add(tip); }
    // a healed scar across the snout (look 1 and the scarred look 4), a ring of moss on top of a pale old head
    if (look === 1 || look === 4) { const sc = mk(K3D.geo('hy-scar', () => new T.CapsuleGeometry(0.012, 0.34, 3, 6).rotateZ(Math.PI / 2)), M('scar', () => K3D.toon('#d8cfae')), { ink: '#3a3020', inkW: 0.4 }); sc.position.set(0.12, 0.2, 0.72); sc.rotation.set(0.1, 0.5, -0.3); g.add(sc); }
    if (look === 3) for (let i = 0; i < 4; i++) { const ms = mk(K3D.geo('hy-moss', () => { const s = new T.IcosahedronGeometry(1, 1); s.scale(0.09, 0.03, 0.08); return s; }), M('moss', () => K3D.toon('#7a9a3a')), { ink: '#2a3a14', inkW: 0.4 }); ms.position.set((i % 2 ? 1 : -1) * 0.1, 0.22, 0.25 + i * 0.12); g.add(ms); }
    g.userData = { eyes, eyeM, jaw, tongue, pouch, fins, kind, look, barbels };
    g.traverse(o => { if (o.isMesh && !o.userData.ink) o.castShadow = true; });
    return g;
  }

  /* ---------- the body ---------- */
  function bodyMesh(r, top, kind) {
    const g = new T.Group();
    const sk = skinMat('body|biter', 'biter', false, true, false, true);
    const hump = mk(K3D.geo('hy-hump2|' + r + '|' + top, () => {
      const s = new T.SphereGeometry(1, 64, 28, 0, Math.PI * 2, 0, Math.PI * 0.55), a = s.attributes.position, col = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), y = a.getY(i), z = a.getZ(i), ang = Math.atan2(x, z);
        // lumpy flanks, folds of hide round the base, a raised ridge down the middle of the back
        const n = 1 + 0.06 * Math.sin(ang * 5) + 0.04 * Math.sin(ang * 11) + 0.025 * Math.sin(ang * 23 + y * 6) * (1 - y);
        const ridge = 1 + 0.12 * Math.exp(-Math.pow(x / 0.12, 2)) * y;
        a.setXYZ(i, x * r * n, y * top * ridge, z * r * 1.15 * n);
        const c = wetCol(Math.min(1, y * 0.55), ang, 7); col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      }
      s.setAttribute('color', new T.BufferAttribute(col, 3));
      s.computeVertexNormals(); return s;
    }), sk, { ink: INK, inkW: 1.2 });
    g.add(hump);
    // a point on the hump: angle round it, how far out (0 top, 1 the rim), lifted off the skin by `off`
    const onHump = (ang, q, off = 0) => { const y = top * Math.sqrt(Math.max(0, 1 - q * q)), x = Math.sin(ang) * q * r, z = Math.cos(ang) * q * r * 1.15; const nx = x / (r * r), ny = y / (top * top), nz = z / (r * r * 1.3225), nl = Math.hypot(nx, ny, nz) || 1; return { x: x + nx / nl * off, y: y + ny / nl * off, z: z + nz / nl * off, n: V(nx / nl, ny / nl, nz / nl) }; };
    // the ridged back: a row of curved plates like sunken boats
    const plateG = K3D.geo('hy-plate', () => { const s = new T.Shape(); s.moveTo(-0.6, 0); s.quadraticCurveTo(-0.5, 0.5, 0, 0.62); s.quadraticCurveTo(0.5, 0.5, 0.6, 0); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }).translate(0, 0, -0.07).rotateY(Math.PI / 2); });
    const pm = M('plate', () => K3D.toon('#4a5a3a')), pmD = M('plateD', () => K3D.toon('#6a5a32'));
    for (let i = -3; i <= 3; i++) {
      const z = i * r * 0.28, y = top * 1.1 * Math.sqrt(Math.max(0, 1 - Math.pow(z / (r * 1.15), 2))) * 0.98;
      const p = mk(plateG, i % 2 ? pm : pmD, { ink: INK, inkW: 0.8 }); p.position.set(0, y - 0.1, z); p.rotation.x = -z / (r * 1.15) * 0.9; p.scale.setScalar(1.1 - Math.abs(i) * 0.08); g.add(p);
      // smaller plates flanking the big ones, two rows each side
      for (const sx of [-1, 1]) for (const row of [1, 2]) {
        const q = 0.24 * row, h2 = onHump(sx * (0.5 + row * 0.18) + (z / (r * 1.15)) * 0.3, q + Math.abs(i) * 0.07, -0.05);
        if (i === 3 || i === -3) continue;
        const sp = mk(plateG, (i + row) % 2 ? pmD : pm, { ink: INK, inkW: 0.6 }); sp.position.set(h2.x, h2.y, h2.z); sp.quaternion.setFromUnitVectors(V(0, 1, 0), h2.n); sp.rotateY(sx * 0.3); sp.scale.setScalar((0.55 - row * 0.12) * (1 - Math.abs(i) * 0.06)); g.add(sp);
      }
    }
    // moss and mud caked on the back, lily pads and a tuft of reeds riding on it, a heron's lost feather
    const mossM = M('moss', () => K3D.toon('#7a9a3a')), mudM = M('bodyMud', () => K3D.toon('#5a4228')), padM = M('bodyPad', () => K3D.toon('#3f7a34', { side: T.DoubleSide }));
    const mossG = K3D.geo('hy-mossB', () => { const s = new T.IcosahedronGeometry(1, 1), a = s.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) * 0.25); s.computeVertexNormals(); return s; });
    for (let i = 0; i < 16; i++) { const h2 = onHump(i * 2.39 + 0.3, 0.25 + (i % 5) * 0.13, -0.04); const ms = mk(mossG, i % 4 === 0 ? mudM : mossM, { ink: '#2a3a14', inkW: 0.5 }); ms.position.set(h2.x, h2.y, h2.z); ms.quaternion.setFromUnitVectors(V(0, 1, 0), h2.n); ms.scale.setScalar(0.22 + (i % 3) * 0.12); g.add(ms); }
    for (let i = 0; i < 5; i++) { const h2 = onHump(i * 1.9 + 1.1, 0.55 + (i % 2) * 0.2, 0.02); const pd = new T.Mesh(K3D.geo('hy-padB', () => new T.CircleGeometry(0.19, 12, 0.3, Math.PI * 2 - 0.5)), padM); pd.position.set(h2.x, h2.y, h2.z); pd.quaternion.setFromUnitVectors(V(0, 0, 1), h2.n); pd.rotateZ(i); g.add(pd); }
    const reedM = M('bodyReed', () => K3D.toon('#6a8a3a', { side: T.DoubleSide }));
    for (let k = 0; k < 2; k++) { const h2 = onHump(k ? 2.4 : -1.9, 0.5, 0); for (let i = 0; i < 7; i++) { const rd = new T.Mesh(K3D.geo('hy-reedB', () => new T.PlaneGeometry(0.05, 0.9).translate(0, 0.45, 0)), reedM); rd.position.set(h2.x + (rnd(i + k * 9) - 0.5) * 0.3, h2.y - 0.05, h2.z + (rnd(i + k * 9 + 4) - 0.5) * 0.3); rd.rotation.set((rnd(i + 20) - 0.5) * 0.5, rnd(i) * 3, (rnd(i + 30) - 0.5) * 0.6); rd.scale.y = 0.7 + rnd(i + 40) * 0.6; g.add(rd); } }
    // the old fights: spears, arrows and a broken sword stuck in its back, a dented shield caught on a plate
    const shaftM = M('shaft', () => K3D.toon('#6a5030')), bronzeM = M('bronzeOld', () => K3D.toon('#7a8a5a')), ribbonM = M('ribbon', () => K3D.toon('#a83a2a', { side: T.DoubleSide }));
    const stuckIn = [[0.9, 0.45, 1.6, 0.5], [-0.7, 0.35, 1.2, -0.4], [2.6, 0.6, 0.9, 0.8], [-2.3, 0.55, 0.7, -0.6], [0.2, 0.62, 0.6, 0.2], [-1.4, 0.3, 1.4, 0.1]];
    stuckIn.forEach(([ang, q, len, lean], i) => {
      const h2 = onHump(ang, q, 0), sp = new T.Group(); sp.position.set(h2.x, h2.y, h2.z);
      sp.quaternion.setFromUnitVectors(V(0, 1, 0), V(h2.n.x + lean * 0.6, h2.n.y, h2.n.z + 0.3).normalize()); g.add(sp);
      const shaft = mk(K3D.geo('hy-shaft', () => new T.CylinderGeometry(0.022, 0.026, 1, 5).translate(0, 0.5, 0)), shaftM, { ink: INK, inkW: 0.5 }); shaft.scale.y = len; sp.add(shaft);
      if (i % 3 === 2) { const fl = mk(K3D.geo('hy-fletch', () => new T.PlaneGeometry(0.12, 0.18)), M('fletch', () => K3D.toon('#d8d0b8', { side: T.DoubleSide })), { ink: INK, inkW: 0.4 }); fl.position.y = len - 0.1; sp.add(fl); const f2 = fl.clone(); f2.rotation.y = Math.PI / 2; sp.add(f2); }
      else if (i % 3 === 0) { const rb = new T.Mesh(K3D.geo('hy-ribbon', () => new T.PlaneGeometry(0.06, 0.32).translate(0, -0.16, 0)), ribbonM); rb.position.y = len - 0.05; rb.rotation.z = 0.5; sp.add(rb); }
    });
    const shield = mk(K3D.geo('hy-shieldB', () => new T.CylinderGeometry(0.42, 0.42, 0.06, 18).rotateX(Math.PI / 2)), bronzeM, { ink: INK, inkW: 0.7 });
    { const h2 = onHump(-0.4, 0.78, 0.04); shield.position.set(h2.x, h2.y, h2.z); shield.lookAt(h2.x + h2.n.x, h2.y + h2.n.y, h2.z + h2.n.z); shield.rotateZ(0.6); g.add(shield); const boss = mk(K3D.geo('hy-shieldBoss', () => new T.SphereGeometry(0.11, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)), bronzeM, { ink: INK, inkW: 0.5 }); boss.position.z = 0.03; shield.add(boss); }
    // barnacles and weed on the lower body
    const barn = M('barn', () => K3D.toon('#d8d0b8')), weed = M('weed', () => K3D.toon('#4f7a3a', { side: T.DoubleSide }));
    for (let i = 0; i < 30; i++) {
      const a = i * 2.39;
      for (let k = 0; k < 5; k++) {
        const h2 = onHump(a + (k ? (rnd(i * 5 + k) - 0.5) * 0.16 : 0), 0.9 + (i % 3) * 0.025 + (k ? (rnd(i * 7 + k) - 0.5) * 0.06 : 0), 0);
        const b = mk(K3D.geo('hy-barn', () => new T.ConeGeometry(0.08, 0.1, 7, 1, true)), barn, { ink: '#5a5444', inkW: 0.5 }); b.position.set(h2.x, h2.y, h2.z); b.quaternion.setFromUnitVectors(V(0, 1, 0), h2.n); b.scale.setScalar(k ? 0.5 + rnd(i + k * 3) * 0.5 : 1.4); g.add(b);
      }
      if (i % 2 === 0) { const w = new T.Mesh(K3D.geo('hy-weed', () => new T.PlaneGeometry(0.12, 0.7).translate(0, -0.35, 0)), weed); w.position.set(Math.sin(a) * r * 0.96, 0.5 + (i % 5) * 0.12, Math.cos(a) * r * 1.1); w.rotation.y = a; w.scale.y = 0.8 + rnd(i + 3) * 1.1; w.userData.weed = true; g.add(w); }
    }
    return g;
  }

  /* ---------- build ---------- */
  function build(K, st, pfx) {
    const B = { K, pfx, root: new T.Group(), heads: new Map(), stumpVis: new Map(), bodies: {}, lastFx: 0, t: 0 };
    B.root.userData.live = true; K.add(B.root);
    for (const id of Object.keys(HM.arenas)) {
      const A = HM.arenas[id], b = A.body;
      const big = id === 'temple';
      const body = bodyMesh(big ? 3.0 : 2.6, big ? 1.35 : 1.3);
      body.position.set(b.x, b.y - 2.6, b.z); body.rotation.y = Math.atan2(A.floor.x - b.x, A.floor.z - b.z);
      B.root.add(body); B.bodies[id] = { g: body, rise: 0, A };
    }
    // on the ground: shadows (one per attacking head), lanes, glob shadows, bands, rings
    const ringTex = K3D.paint('hy-shadow', 256, 256, (c, w, h) => {
      const g = c.createRadialGradient(128, 128, 10, 128, 128, 120); g.addColorStop(0, 'rgba(20,16,26,0.78)'); g.addColorStop(0.82, 'rgba(20,16,26,0.62)'); g.addColorStop(0.9, 'rgba(255,248,220,1)'); g.addColorStop(0.97, 'rgba(255,248,220,1)'); g.addColorStop(1, 'rgba(255,248,220,0)');
      c.fillStyle = g; c.beginPath(); c.arc(128, 128, 124, 0, Math.PI * 2); c.fill();
    });
    const disc = K3D.geo('hy-disc', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    const decalMat = (map, col) => { const m = K3D.flat(col || '#ffffff', { map, transparent: true, depthWrite: false }); m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4; return m; };
    B.shadows = []; for (let i = 0; i < 4; i++) { const s = new T.Mesh(disc, decalMat(ringTex)); s.renderOrder = 3; s.visible = false; B.root.add(s); B.shadows.push(s); }
    B.globShadows = []; for (let i = 0; i < 4; i++) { const s = new T.Mesh(disc, decalMat(ringTex, '#d8ffb0')); s.renderOrder = 3; s.visible = false; B.root.add(s); B.globShadows.push(s); }
    // the sweeper's lane: an arc of ground from r0 to r1 between two angles
    const laneTex = K3D.paint('hy-lane', 256, 64, (c, w, h) => { c.fillStyle = 'rgba(20,16,26,0.55)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,248,220,1)'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); for (let x = 0; x < w; x += 28) { c.fillStyle = 'rgba(255,248,220,0.5)'; c.beginPath(); c.moveTo(x, 14); c.lineTo(x + 12, h / 2); c.lineTo(x, h - 14); c.lineTo(x + 6, h / 2); c.fill(); } });
    B.lanes = []; for (let i = 0; i < 2; i++) { const l = new T.Mesh(new T.RingGeometry(1, 2, 40, 1), decalMat(laneTex)); l.rotation.x = -Math.PI / 2; l.renderOrder = 3; l.visible = false; B.root.add(l); B.lanes.push(l); }
    // the band on a stuck neck (pale = Bo's), the plates' band (orange = Pip's), the reach ring on the ground
    B.bandM = K3D.flat(hot('#f4f8ff', 1.0), { transparent: true, opacity: 0.95 });
    B.bandOM = K3D.flat(hot('#ffa040', 1.0), { transparent: true, opacity: 0.95 });
    B.bands = []; for (let i = 0; i < 4; i++) { const b = new T.Mesh(K3D.geo('hy-band', () => new T.TorusGeometry(1, 0.1, 6, 24)), B.bandM); b.visible = false; b.renderOrder = 12; B.root.add(b); B.bands.push(b); }
    const reachTex = K3D.paint('hy-reach', 128, 128, (c, w, h) => { c.strokeStyle = 'rgba(235,245,255,0.95)'; c.lineWidth = 6; c.setLineDash([14, 10]); c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2); c.stroke(); });
    B.reach = []; for (let i = 0; i < 4; i++) { const r = new T.Mesh(disc, decalMat(reachTex)); r.renderOrder = 3; r.visible = false; B.root.add(r); B.reach.push(r); }
    // the stump's ring: orange, emptying as the seconds run (a ring geometry with thetaLength rebuilt)
    B.stumpRings = []; for (let i = 0; i < 3; i++) {
      const g = new T.Group(); g.visible = false; B.root.add(g);
      const back = new T.Mesh(new T.RingGeometry(0.95, 1.15, 40), decalMat(null, '#3a2210')); back.rotation.x = -Math.PI / 2; back.material.opacity = 0.5; g.add(back);
      const fill = new T.Mesh(new T.RingGeometry(0.95, 1.15, 40, 1, 0, Math.PI * 2), decalMat(null, '#ffa040')); fill.rotation.x = -Math.PI / 2; fill.renderOrder = 4; g.add(fill);
      g.userData = { back, fill, last: -1 };
      B.stumpRings.push(g);
    }
    const helpTex = K3D.paint('hy-help', 128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 30, 64, 64, 62); g.addColorStop(0, 'rgba(255,210,90,0)'); g.addColorStop(0.75, 'rgba(255,210,90,0.5)'); g.addColorStop(0.92, 'rgba(255,226,140,1)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    B.helpRing = new T.Mesh(disc, decalMat(helpTex)); B.helpRing.renderOrder = 3; B.helpRing.visible = false; B.root.add(B.helpRing);
    // slime globs in the air
    B.globs = []; for (let i = 0; i < 4; i++) { const g = mk(K3D.geo('hy-glob', () => { const s = new T.IcosahedronGeometry(0.28, 2), a = s.attributes.position; for (let k = 0; k < a.count; k++) { const n = 1 + 0.12 * Math.sin(a.getX(k) * 20 + a.getY(k) * 13); a.setXYZ(k, a.getX(k) * n, a.getY(k) * n, a.getZ(k) * n); } s.computeVertexNormals(); return s; }), M('glob', () => K3D.toon('#8ad04a', { emissive: '#5aff2a', emissiveIntensity: 0.25 })), { ink: '#2a4a14', inkW: 0.8 }); g.visible = false; B.root.add(g); B.globs.push(g); }
    // stump caps (a clean dark end; an orange outline while Pip has time to sear it)
    B.capM = M('cap', () => K3D.toon('#3a1e1c')); B.capSealed = M('capS', () => K3D.toon('#1a1614')); B.ringM = K3D.flat(hot('#ff9a38', 1.0), {});
    // falling cut heads keep their own mesh; done in update
    return B;
  }

  /* ---------- update ---------- */
  const fwd = V(), up = V(0, 1, 0), ref = V(), qv = V(), tA = V(), tB2 = V();
  function vis(B, hd) {
    let v = B.heads.get(hd.id);
    if (!v) {
      const head = headMesh(hd.kind, hd.look);
      const small = hd.small ? 0.9 : hd.arena === 'clear' ? 1.25 : 1.35;
      head.scale.setScalar(small);
      const neck = neckMesh(hd.kind, hd.look === 3);
      B.root.add(head); B.root.add(neck);
      // barnacles and weed low on the neck, fins along the top (placed on the curve each frame)
      const extras = [];
      const barn = M('barn', () => K3D.toon('#d8d0b8')), weed = M('weed', () => K3D.toon('#4f7a3a', { side: T.DoubleSide }));
      // barnacles in clusters near the waterline (a big one with small ones round it)
      const barnG = K3D.geo('hy-barn', () => new T.ConeGeometry(0.08, 0.1, 7, 1, true));
      for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const b = mk(barnG, barn, { ink: '#5a5444', inkW: 0.5 }); B.root.add(b); extras.push({ m: b, u: 0.05 + i * 0.03 + k * 0.008, a: i * 2.2 + 0.4 + (k - 1.5) * 0.22, out: 1.0, kind: 'barn', size: k ? 0.55 + k * 0.1 : 1.15 }); }
      // weed hanging off the lower neck, longer strands and short tufts
      const weedG = K3D.geo('hy-weedN', () => new T.PlaneGeometry(0.1, 0.55, 1, 4).translate(0, -0.27, 0));
      for (let i = 0; i < 6; i++) { const w = new T.Mesh(weedG, weed); B.root.add(w); extras.push({ m: w, u: 0.08 + i * 0.045, a: i * 2.6 + 1.2, out: 1.0, kind: 'weed', size: 0.7 + rnd(i + hd.n * 3) * 0.9 }); }
      // the spine: a row of bony scutes from the body up to the crest, biggest in the middle of the neck
      const scuteG = K3D.geo('hy-spine', () => { const g2 = new T.ConeGeometry(0.5, 1, 4, 1).scale(1, 1, 0.45); g2.rotateY(Math.PI / 4); return g2; });
      const spineM = M('spine|' + hd.kind, () => K3D.toon(mix((COL[hd.kind] || COL.biter).dark, '#6a5a3a', 0.4)));
      for (let i = 0; i < 16; i++) { const sc = mk(scuteG, spineM, { ink: INK, inkW: 0.5 }); B.root.add(sc); extras.push({ m: sc, u: 0.12 + i * 0.045, a: Math.PI, out: 1.08, kind: 'spine', size: 0.55 + Math.sin(i / 15 * Math.PI) * 0.6 }); }
      const CC = hd.look === 3 ? PALE : COL[hd.kind] || COL.biter;
      const finM = M('finN|' + hd.kind + (hd.look === 3 ? 'p' : ''), () => K3D.toon('#ffffff', { side: T.DoubleSide, map: finTex(CC, hd.kind + (hd.look === 3 ? 'p' : ''), 'neck') }));
      const nf = hd.kind === 'sweeper' ? 10 : 4;
      for (let i = 0; i < nf; i++) { const f = mk(K3D.geo('hy-nfin', () => { const s = new T.Shape(); s.moveTo(-0.2, 0); s.lineTo(-0.05, 0.3); s.lineTo(0.05, 0.18); s.lineTo(0.2, 0); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).rotateY(Math.PI / 2); }), finM, { ink: '#2a2210', inkW: 0.5 }); B.root.add(f); extras.push({ m: f, u: hd.kind === 'sweeper' ? 0.3 + i * 0.065 : 0.72 + i * 0.05, a: Math.PI, out: 0.85, kind: 'fin' }); }
      // the Shell head's bronze plates
      if (hd.kind === 'shell') for (let i = 0; i < 9; i++) { const p = mk(K3D.geo('hy-shellP', () => new T.CylinderGeometry(1, 1, 0.22, 16, 1, true, 0, Math.PI * 1.4)), M('shellP', () => K3D.toon('#b8823a', { side: T.DoubleSide })), { ink: '#4a3010', inkW: 0.6 }); B.root.add(p); extras.push({ m: p, u: 0.55 + i * 0.045, a: 0, out: 1.08, kind: 'plate' }); }
      v = { head, neck, extras, small, fall: null, cap: null, ring: null, mudT: 0, breathT: Math.random() * 3 };
      B.heads.set(hd.id, v);
    }
    return v;
  }
  function hideVis(v) { v.head.visible = false; v.neck.visible = false; for (const e of v.extras) e.m.visible = false; if (v.cap) v.cap.visible = false; if (v.ring) v.ring.visible = false; }

  function update(B, st, dt, t) {
    B.t = t;
    const pfx = B.pfx;
    const seen = new Set();
    // the bodies: rise with their arena's first head, and sink at the end
    for (const [id, bd] of Object.entries(B.bodies)) {
      const anyUp = st.heads.some(h => h.arena === id && h.state !== 'under') || st.stumps.some(s => s.arena === id);
      const wake = id === 'temple' ? (st.fired && st.fired.templeRise) : (st.fired && st.fired.scout);
      const want = anyUp || (wake && st.arena === id) ? 1 : id === 'temple' && !(st.ev && st.ev.templeDone) ? 0.32 : 0;
      bd.rise += (want - bd.rise) * Math.min(1, dt * 0.8);
      const b = bd.A.body;
      bd.g.position.y = b.y - 2.6 + bd.rise * 2.6 + Math.sin(t * 0.5) * 0.06 * bd.rise;
      bd.g.visible = bd.rise > 0.02;
      if (bd.rise > 0.1 && bd.rise < 0.95 && want > bd.rise && Math.random() < dt * 30) pfx.burst('drop', b.x + (Math.random() - 0.5) * b.r * 2, 0, b.z + (Math.random() - 0.5) * b.r * 2, 2, 2.5, 5, 0.9, 1.4);
    }
    // necks and heads
    let bandI = 0, reachI = 0;
    for (const hd of st.heads) {
      seen.add(hd.id);
      const v = vis(B, hd), A = HM.arenas[hd.arena];
      const root = OLYHYDRA.headRoot(st, hd);
      if (hd.state === 'under') { hideVis(v); continue; }
      if (hd.state === 'dead') {
        // the lopped head falls, lies in the mud and sinks with bubbles; the neck becomes its stump (below)
        const ct = st.t - hd.deadT, c = hd.cutAt || { x: hd.hx, y: hd.hy, z: hd.hz, face: hd.face };
        v.head.visible = ct < 3.8;
        const fy = Math.max(-0.5, c.y - Math.min(1, ct / 0.45) * c.y - Math.max(0, ct - 0.8) * 0.22);
        v.head.position.set(c.x + Math.min(1, ct / 0.45) * 0.4 * Math.sin(c.face), Math.max(-0.6, fy + 0.15), c.z + Math.min(1, ct / 0.45) * 0.4 * Math.cos(c.face));
        v.head.rotation.set(Math.min(1, ct / 0.45) * 0.3, c.face + ct * 0.15, Math.min(1, ct / 0.45) * 1.1);
        v.head.userData.jaw.rotation.x = 0.5;
        if (ct > 0.8 && ct < 3.6 && Math.random() < dt * 12) pfx.emit('bubble', v.head.position.x + (Math.random() - 0.5) * 0.8, 0.02, v.head.position.z + (Math.random() - 0.5) * 0.8, 0, 0.4, 0, 0.5, 1);
        const sp = st.stumps.find(s => s.head === hd.id);
        if (sp) drawStump(B, st, v, hd, sp, root, t, dt);
        else { v.neck.visible = false; for (const e of v.extras) e.m.visible = false; if (v.cap) v.cap.visible = false; }
        continue;
      }
      v.head.visible = true; v.neck.visible = true;
      // the head: where the rules put it, turned toward its target; pitched by what it is doing
      const s = v.small * (hd.state === 'grow' ? hd.grow : 1);
      v.head.scale.setScalar(s);
      let pitch = 0.35;
      if (hd.state === 'warn' || hd.state === 'lock') pitch = Math.atan2(hd.hy - 0.2, Math.max(0.5, Math.hypot(hd.sx - hd.hx, hd.sz - hd.hz))) * 0.85;
      else if (hd.state === 'strike') pitch = 1.0;
      else if (hd.state === 'stuck') pitch = 0.75 + Math.sin(t * 23 + hd.ph) * 0.03;
      else if (hd.state === 'lay' || hd.state === 'sweep') pitch = 0.15;
      else if (hd.state === 'look' || hd.state === 'spitAim') pitch = 0.5;
      else if (hd.state === 'pull') pitch = 0.6 - Math.min(1, hd.t / 0.7) * 0.3;
      const face = hd.face + (hd.state === 'idle' ? Math.sin(t * 0.7 + hd.ph) * 0.2 : 0);
      // a stuck head is drawn with its snout in the mud and its skull up out of it, so it reads as stuck, not sunk
      const hyD = hd.state === 'stuck' || hd.state === 'pull' ? Math.max(hd.hy, 0.9 * s) : hd.hy;
      v.head.position.set(hd.hx, hyD, hd.hz);
      v.head.rotation.set(pitch, face, hd.state === 'sweep' ? 0.5 * Math.sign(hd.sweep ? hd.sweep.a1 - hd.sweep.a0 : 1) : Math.sin(t * 1.1 + hd.ph) * 0.06);
      const u = v.head.userData;
      u.jaw.rotation.x = hd.jaw * 0.75 + (hd.state === 'idle' ? Math.sin(t * 1.3 + hd.ph) * 0.03 : 0);
      u.tongue.visible = hd.jaw > 0.3 || (hd.state === 'idle' && Math.sin(t * 2 + hd.ph) > 0.85);
      // barbels and weed sway; they stream back in a strike
      if (u.barbels) u.barbels.forEach((b, i) => { if (b.userData.rx0 == null) b.userData.rx0 = b.rotation.x; b.rotation.x = b.userData.rx0 + Math.sin(t * 1.7 + i * 1.3 + hd.ph) * 0.16 + (hd.state === 'strike' ? -0.5 : 0); });
      u.tongue.position.z = 0.5 + (u.tongue.visible ? 0.12 + Math.sin(t * 20) * 0.05 : 0);
      // the eyes: dim while resting, bright when looking or warning, orange when Pip called it
      const hotEye = hd.state === 'look' || hd.state === 'warn' || hd.state === 'lock' || hd.state === 'spitAim' || hd.state === 'strike';
      u.eyeM.color.set(hd.lured ? '#ff8a2a' : '#ffc23a'); u.eyeM.emissive.set(hd.lured ? '#ff6a10' : '#ffb020');
      u.eyeM.emissiveIntensity += ((hotEye ? 0.75 : 0.22) - u.eyeM.emissiveIntensity) * Math.min(1, dt * 8);
      if (u.pouch) u.pouch.material.emissiveIntensity = hd.globsLeft > 0 ? 0.25 + (hd.state === 'spitAim' ? 0.5 : 0) + Math.sin(t * 5) * 0.08 : 0.05;
      // breath that fogs, mud streaming off a head pulling free, water off a rising one
      v.breathT -= dt;
      if (v.breathT < 0 && hd.state !== 'stuck') { v.breathT = 1.6 + Math.random() * 1.8; tA.set(0, 0.08, 1.25 * s).applyEuler(v.head.rotation).add(v.head.position); pfx.emit('steam', tA.x, tA.y, tA.z, Math.sin(face) * 0.4, 0.2, Math.cos(face) * 0.4, 1.1, 0.28); }
      if ((hd.state === 'pull' || hd.state === 'bounce') && hd.t < 0.5 && Math.random() < dt * 40) pfx.emit('mud', hd.hx + (Math.random() - 0.5) * 0.6, hd.hy - 0.1, hd.hz + (Math.random() - 0.5) * 0.6, 0, -1, 0, 1.2, 1.0);
      if (hd.state === 'rise' && hd.t < 1.6 && Math.random() < dt * 30) pfx.emit('drop', hd.hx + (Math.random() - 0.5) * 0.5, hd.hy - 0.2, hd.hz + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5), -0.5, (Math.random() - 0.5), 1.0, 1.2);
      // the neck: from its root up and over to the back of the skull
      fwd.set(0, 0, 1).applyEuler(v.head.rotation);
      P[0].set(root.x, root.y - 0.6, root.z);
      const dx = hd.hx - root.x, dz = hd.hz - root.z, L = Math.hypot(dx, dz, hyD - root.y);
      const lowHead = hyD < 2;
      P[1].set(root.x + dx * 0.15, root.y + Math.max(2.2, L * 0.55) * (lowHead ? 1.1 : 0.9), root.z + dz * 0.15);
      P[3].set(hd.hx, hyD, hd.hz).addScaledVector(fwd, 0.05 * s);
      P[2].copy(P[3]).addScaledVector(fwd, -Math.min(2.4, L * 0.35) * s).add(tA.set(0, lowHead ? 1.6 : 0.4, 0));
      ref.set(dx, 0, dz).normalize().multiplyScalar(0.8).add(tB2.set(0, -0.6, 0));
      const r0 = (hd.arena === 'clear' ? 0.36 : 0.4) * (hd.small ? 0.8 : 1), r1 = 0.21 * s;
      shapeNeck(v.neck, r0, r1, ref, hd.ph, t);
      placeExtras(v, hd, r0, r1);
      // a stuck neck: the pale band (Bo) or the orange plates band (Pip), and the reach ring on the ground
      if (hd.state === 'stuck' && bandI < B.bands.length) {
        const [cx, cz] = OLYHYDRA.bandAt(hd);
        const b = B.bands[bandI++];
        b.visible = true; b.material = hd.plates ? B.bandOM : B.bandM;
        // the band sits on the neck where it passes over (cx, cz): find the closest curve point
        let bu = 0.9, bd = 1e9; for (let i = Math.round(NR * 0.6); i <= NR; i++) { const p = pts[i], d = Math.hypot(p.x - cx, p.z - cz) + Math.abs(p.y - 1.0) * 0.5; if (d < bd) { bd = d; bu = i / NR; } }
        curveAt(bu, tA); curveTan(bu, qv);
        b.position.copy(tA); b.quaternion.setFromUnitVectors(V(0, 0, 1), qv);
        const rr0 = r0 + (r1 - r0) * Math.pow(bu, 0.8);
        b.scale.setScalar(rr0 * (1.12 + Math.sin(t * 8) * 0.05));
        b.material.opacity = 0.75 + Math.sin(t * 8) * 0.2;
        if (reachI < B.reach.length) { const rg = B.reach[reachI++]; rg.visible = true; const R2 = (hd.plates ? HM.REACH.burn : HM.REACH.chop) * 2; rg.position.set(cx, 0.03, cz); rg.scale.set(R2, 1, R2); rg.rotation.y = t * 0.6; rg.material.color.set(hd.plates ? '#ffcf90' : '#ffffff'); }
        // mud slops round the buried snout
        v.mudT -= dt; if (v.mudT < 0) { v.mudT = 0.25; pfx.emit('mud', hd.sx + (Math.random() - 0.5) * 0.9, 0.1, hd.sz + (Math.random() - 0.5) * 0.9, (Math.random() - 0.5), 1.6, (Math.random() - 0.5), 0.8, 0.7, { floor: 0 }); }
      }
    }
    for (; bandI < B.bands.length; bandI++) B.bands[bandI].visible = false;
    for (; reachI < B.reach.length; reachI++) B.reach[reachI].visible = false;
    // heads no longer in the rules' list: hidden (kept for reuse)
    for (const [id, v] of B.heads) if (!seen.has(id)) hideVis(v);
    // stump rings (the one whose seconds are running is full colour; others wait, dim)
    let ri = 0;
    for (const sp of st.stumps) {
      if (sp.state !== 'fresh' || ri >= B.stumpRings.length) continue;
      const g = B.stumpRings[ri++], u = g.userData;
      g.visible = true; g.position.set(sp.x, 0.04, sp.z);
      const lim = OLYHYDRA.stumpLimit(st), left = sp.active ? Math.max(0, 1 - sp.timer / lim) : 1;
      const q = Math.round(left * 60);
      if (q !== u.last) { u.last = q; u.fill.geometry.dispose(); u.fill.geometry = new T.RingGeometry(0.95, 1.15, 40, 1, Math.PI / 2, Math.max(0.001, left * Math.PI * 2)); }
      u.fill.material.color.set(sp.active ? (left < 0.35 && Math.sin(t * 16) > 0 ? '#ffe070' : '#ffa040') : '#8a6a4a');
      g.scale.setScalar(1.2);
    }
    for (; ri < B.stumpRings.length; ri++) B.stumpRings[ri].visible = false;
    // the gold help ring: where Pip should stand (by the running stump)
    const run = st.help && st.stumps.find(s => s.state === 'fresh' && s.active);
    B.helpRing.visible = !!run;
    if (run) { B.helpRing.position.set(run.x, 0.035, run.z); const k = HM.REACH.sear * 2 * (1 + Math.sin(t * 4) * 0.04); B.helpRing.scale.set(k, 1, k); }
    // shadows of attacking heads, lanes of sweeps
    let si = 0, li = 0;
    for (const hd of st.heads) {
      if ((hd.state === 'warn' || hd.state === 'lock' || hd.state === 'strike') && si < B.shadows.length) {
        const sh = B.shadows[si++]; sh.visible = true;
        const lockK = hd.state === 'lock' ? 1 : 0, grow = hd.state === 'warn' ? Math.min(1, hd.t / 0.25) : 1;
        const R = OLYHYDRA.S.HIT_R * 2 * (0.6 + 0.4 * grow) * (1 + lockK * 0.08);
        sh.position.set(hd.sx, 0.05, hd.sz); sh.scale.set(R, 1, R);
        sh.material.color.set(lockK ? '#ffd0c0' : hd.lured ? '#ffd9a0' : '#ffffff');
        sh.material.opacity = hd.state === 'strike' ? 1 : 0.85 + Math.sin(t * (lockK ? 40 : 10)) * 0.15;
      }
      if (hd.state === 'lay' && hd.sweep && li < B.lanes.length) {
        const l = B.lanes[li++], sw = hd.sweep; l.visible = true;
        const a0 = Math.min(sw.a0, sw.a1), a1 = Math.max(sw.a0, sw.a1);
        if (l.userData.key !== hd.id) { l.userData.key = hd.id; l.geometry.dispose(); l.geometry = new T.RingGeometry(sw.r0, sw.r1, 48, 1, Math.PI / 2 - a1, a1 - a0); }
        l.position.set(sw.cx, 0.06, sw.cz); l.material.opacity = 0.7 + Math.sin(t * 10) * 0.25;
      }
    }
    for (; si < B.shadows.length; si++) B.shadows[si].visible = false;
    for (; li < B.lanes.length; li++) B.lanes[li].visible = false;
    // globs and their landing shadows
    let gi = 0;
    for (const gl of st.globs) {
      if (gi >= B.globs.length) break;
      const m = B.globs[gi], sh = B.globShadows[gi]; gi++;
      m.visible = !gl.done; sh.visible = !gl.done;
      if (gl.done) continue;
      m.position.set(gl.x, gl.y, gl.z); m.rotation.set(t * 3, t * 2, 0); m.scale.setScalar(1 + Math.sin(t * 12) * 0.06);
      const u = Math.min(1, gl.t / OLYHYDRA.S.GLOB_T), R = OLYHYDRA.S.GLOB_R * 2 * (0.5 + 0.5 * u);
      sh.position.set(gl.tx, 0.05, gl.tz); sh.scale.set(R, 1, R);
      if (Math.random() < dt * 20) pfx.emit('slime', gl.x, gl.y - 0.2, gl.z, 0, -1, 0, 0.6, 0.6);
    }
    for (; gi < B.globs.length; gi++) { B.globs[gi].visible = false; B.globShadows[gi].visible = false; }
  }
  // barnacles, weed, fins and plates on the curve last shaped
  function placeExtras(v, hd, r0, r1) {
    for (const e of v.extras) {
      if (e.kind === 'plate' && !hd.plates) { e.m.visible = false; continue; }
      e.m.visible = true;
      const u = e.u; curveAt(u, tA); curveTan(u, qv);
      const rr0 = r0 + (r1 - r0) * Math.pow(u, 0.8);
      tN.copy(ref).addScaledVector(qv, -ref.dot(qv)).normalize(); tB.crossVectors(qv, tN);
      tR.copy(tN).multiplyScalar(Math.cos(e.a)).addScaledVector(tB, Math.sin(e.a));
      if (e.kind === 'plate') { e.m.position.copy(tA); e.m.quaternion.setFromUnitVectors(V(0, 1, 0), qv); e.m.rotateY(Math.PI * 0.8); e.m.scale.set(rr0 * e.out, 1, rr0 * e.out); continue; }
      e.m.position.copy(tA).addScaledVector(tR, rr0 * e.out);
      if (e.kind === 'fin') { e.m.quaternion.setFromUnitVectors(V(0, 1, 0), tR); e.m.scale.setScalar(rr0 * 2.4); }
      else if (e.kind === 'spine') {
        // stands up off the keel, leaning back toward the body
        e.m.quaternion.setFromUnitVectors(V(0, 1, 0), tA.copy(tR).addScaledVector(qv, -0.55).normalize());
        e.m.position.addScaledVector(tR, rr0 * 0.06); e.m.scale.setScalar(rr0 * 0.55 * e.size);
      }
      else if (e.kind === 'barn') { e.m.quaternion.setFromUnitVectors(V(0, 1, 0), tR); e.m.scale.setScalar(rr0 * 1.6 * (e.size || 1)); }
      else { e.m.position.y += 0.05; e.m.lookAt(e.m.position.x + tR.x, e.m.position.y, e.m.position.z + tR.z); e.m.scale.set(1, e.size || 1, 1); }
    }
  }
  // a chopped neck: the tube ends at the stump, which thrashes near the ground; a dark cap with an orange outline
  // while the seconds run; black and steaming once seared, then it sinks; splits with a wet crack
  function drawStump(B, st, v, hd, sp, root, t, dt) {
    const pfx = B.pfx;
    if (!v.cap) {
      v.cap = new T.Group(); B.root.add(v.cap);
      const c = mk(K3D.geo('hy-capDisc', () => new T.CylinderGeometry(1, 0.9, 0.3, 18)), B.capM, { ink: INK, inkW: 0.9 }); v.cap.add(c); v.cap.userData.disc = c;
      const ring = new T.Mesh(K3D.geo('hy-capRing', () => new T.TorusGeometry(1.02, 0.12, 6, 24).rotateX(Math.PI / 2)), B.ringM); ring.position.y = 0.16; v.cap.add(ring); v.cap.userData.ring = ring;
    }
    const age = sp.t;
    if (sp.state === 'split' && age > 0.25) { v.neck.visible = false; v.cap.visible = false; for (const e of v.extras) e.m.visible = false; return; }
    v.neck.visible = true; v.cap.visible = true;
    const sealed = sp.state === 'sealed';
    const sink = sealed ? Math.min(1, age / OLYHYDRA.S.SEAL_SINK) : 0;
    const thrash = sealed ? 0 : 1;
    const ex = sp.x + Math.sin(t * 7 + hd.ph) * 0.25 * thrash, ez = sp.z + Math.cos(t * 5.3 + hd.ph) * 0.25 * thrash;
    const ey = sp.y + Math.sin(t * 9 + hd.ph) * 0.18 * thrash - sink * 3.2;
    P[0].set(root.x, root.y - 0.6, root.z);
    P[1].set(root.x + (ex - root.x) * 0.1, root.y + 2.6 - sink * 2.2, root.z + (ez - root.z) * 0.1);
    P[2].set(ex + (root.x - ex) * 0.25, ey + 1.6 - sink, ez + (root.z - ez) * 0.25);
    P[3].set(ex, ey, ez);
    ref.set(ex - root.x, 0, ez - root.z).normalize().multiplyScalar(0.8).add(tB2.set(0, -0.6, 0));
    const r0 = (hd.arena === 'clear' ? 0.36 : 0.4) * (hd.small ? 0.8 : 1), r1 = 0.23 * v.small;
    shapeNeck(v.neck, r0, r1, ref, hd.ph, t);
    for (const e of v.extras) e.m.visible = false;
    curveTan(1, qv);
    v.cap.position.set(ex, ey, ez); v.cap.quaternion.setFromUnitVectors(V(0, 1, 0), qv); v.cap.scale.setScalar(r1 * 1.05);
    const d = v.cap.userData;
    d.disc.material = sealed ? B.capSealed : B.capM;
    d.ring.visible = sp.state === 'fresh';
    if (d.ring.visible) { const run = sp.active; d.ring.scale.setScalar(1 + (run ? Math.sin(t * 14) * 0.06 : 0)); d.ring.material = run ? B.ringM : K3D.mat('hy|ringWait', () => K3D.flat('#8a5a3a')); }
    // a fresh stump drips; a sealed one steams and sinks; a split bursts
    if (sp.state === 'fresh' && Math.random() < dt * 6) pfx.emit('mud', ex, ey - 0.1, ez, 0, -1, 0, 0.7, 0.5);
    if (sealed && age < 2.6 && Math.random() < dt * 22) pfx.emit('steam', ex + (Math.random() - 0.5) * 0.3, ey + 0.2, ez + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.4, 1.4, (Math.random() - 0.5) * 0.4, 1.6, 0.4);
    if (sealed && age < 0.6 && Math.random() < dt * 30) pfx.emit('ember', ex, ey + 0.1, ez, (Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2, 0.8, 0.8);
    if (sp.state === 'split' && age < 0.25 && !v.splitDone) { v.splitDone = true; pfx.burst('mud', ex, ey, ez, 18, 3.5, 4, 1.0, 1.2); pfx.burst('drop', ex, ey, ez, 12, 3, 4, 0.9, 1.0); }
  }

  return { build, update, headMesh, neckMesh, shapeNeck, P };
})();
