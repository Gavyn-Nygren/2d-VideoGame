/* Pip & Bo - World 44 Mount Olympus: the shared Olympus kit (OLYMPUS). Loaded on demand with the 3D kit (K3D.files,
   pushed by the World 44 levels; listed once however many levels push it), so it may use three.js (K3D.T) at load time.

   The look every World 44 level shares: white and honey marble, bronze, terracotta, painted trims in Greek key and
   wave patterns, olive, cypress and fig, banks of real cloud, and the mountain itself, always somewhere in the picture,
   with small bright temples on its shoulders. All original.
     OLYMPUS.seed(n)               starts the scenery's dice again (call first thing in a scene build, so the world stands
                                   the same on every open, restart and replay). OLYMPUS.rnd() the dice (scenery only).
     OLYMPUS.C                     the world's colours
     OLYMPUS.sky(K, o)             the sky dome (o.top, o.horizon, o.glow, o.sun: a direction), the far haze, the sun's
                                   soft disc, banks of cumulus on the horizon and high wisps (drifting). Returns
                                   { dome, clouds, set(o) } (set changes the colours, e.g. a storm coming in)
     OLYMPUS.mountain(K, o)        Olympus: far away (o.x, o.z, o.h, o.r), snow on top, rock and forest below, small
                                   white temples on its shoulders with gold roofs, waterfalls, belts of cloud round
                                   its shoulders. Returns { g, temples, cloudBelt }
     OLYMPUS.column(o)             a fluted marble column (o = { h, r, broken: 0..1, capital: 'doric'|'ionic', moss,
                                   cracks, paint, tint }) standing on y = 0. OLYMPUS.drum(o) one drum of one.
     OLYMPUS.pediment(o)           a gable with a carved scene (o.scene: 'hydra' an old hero fighting the beast)
     OLYMPUS.slab(o)               a cracked marble slab (o = { w, d, h, mosaic })
     OLYMPUS.olive(o) / cypress(o) / fig(o)   trees (o.h, o.drowned: bare and grey, standing in water)
     OLYMPUS.amphora(o)            a painted pot (o.h, o.kind: 'amphora'|'hydria'|'krater', o.broken)
     OLYMPUS.statue(o)             a robed marble figure (o.pose: 'stand'|'lying', o.h), reeds or moss on it
     OLYMPUS.owl()                 the world's guide: a small grey owl with a laurel collar.
                                   owl.pose(name, t, dt): 'perch' (looks about, blinks), 'point' (one wing out),
                                   'takeoff', 'fly' (flapping), 'glide', 'drop' (feet open: lets go of what it holds)
     OLYMPUS.sway(mat, u, o)       wind for instanced plants: bends instances by height in the vertex shader, and parts
                                   them round pushers (u.uPush: up to 8 [x, z, r, k] that move things aside: heroes,
                                   necks). u = OLYMPUS.windU() shared uniforms (u.uT the clock).
     OLYMPUS.keyBand(a, b) / waveBand(a, b)   painted trims (repeat along u)
     OLYMPUS.marbleTex(tint)       veined, weathered marble (repeats)
   Every animated piece adds its own ticker (K.tick), driven by the drawn frame's clock: scenery only, never rules. */
'use strict';

const OLYMPUS = (function () {
  const T = K3D.T;
  const O = {};
  let seedS = 4444;
  const rnd = () => { seedS = (seedS * 16807) % 2147483647; return seedS / 2147483647; };
  O.rnd = rnd;
  O.seed = (n = 4444) => { seedS = n; };
  const rr = (a, b) => a + rnd() * (b - a);
  O.rr = rr;
  const M = (key, make) => K3D.mat('oly|' + key, make);
  O.toonM = (col, o) => M('t|' + col + (o ? JSON.stringify(o) : ''), () => K3D.toon(col, o));
  O.flatM = (col, o) => M('f|' + col + (o ? JSON.stringify(o) : ''), () => K3D.flat(col, o));
  const toonM = O.toonM;
  O.INK = '#2b2418';
  const INK = O.INK;
  const mk = (geo, mat, o) => K3D.mesh(geo, mat, o || { ink: INK, inkW: 0.6 });
  O.mk = mk;
  O.C = {
    marble: '#efe7d6', marbleD: '#cbbd9c', honey: '#e9d3a2', bronze: '#c9913e', bronzeD: '#8a5a22', bronzeL: '#f0c878',
    terracotta: '#c76a3c', terracottaD: '#7a3a1c', black: '#2a2220', olive: '#6f7d3a', oliveL: '#9aab62', oliveLeaf: '#8c9f6a',
    cypress: '#2e4c2e', cypressL: '#45683c', fig: '#4f7a3a', teal: '#2f8f86', gold: '#e8b84a', bark: '#6b5a48', barkD: '#3f3328',
  };

  /* ---------- painted textures ---------- */
  // weathered marble: warm white with soft grey veins, rain streaks and lichen spots
  O.marbleTex = (tint = '#efe7d6') => K3D.paint('oly-marble|' + tint, 512, 512, (c, w, h) => {
    c.fillStyle = tint; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,250,235' : '150,135,110'},${0.04 + rnd() * 0.06})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 80, 10 + rnd() * 40, rnd() * 3, 0, Math.PI * 2); c.fill(); }
    // veins: long wandering lines, thin and faint
    for (let v = 0; v < 9; v++) {
      let x = rnd() * w, y = rnd() * h, a = rnd() * 6.28;
      c.strokeStyle = `rgba(120,110,100,${0.15 + rnd() * 0.2})`; c.lineWidth = 0.6 + rnd() * 1.4; c.beginPath(); c.moveTo(x, y);
      for (let i = 0; i < 40; i++) { a += (rnd() - 0.5) * 0.7; x += Math.cos(a) * 9; y += Math.sin(a) * 9; c.lineTo(x, y); }
      c.stroke();
    }
    // rain streaks down, and lichen
    for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h * 0.6, l = 40 + rnd() * 160; const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(90,80,60,0.14)'); g.addColorStop(1, 'rgba(90,80,60,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + rnd() * 5, l); }
    for (let i = 0; i < 30; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(170,180,90,0.35)' : 'rgba(210,190,120,0.3)'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 4, 0, Math.PI * 2); c.fill(); }
  }, { repeat: true });
  // a column shaft: flute shading is in the geometry; this adds stains, cracks, moss at the foot and old paint
  O.shaftTex = (o = {}) => K3D.paint('oly-shaft|' + (o.moss || 0) + '|' + (o.paint ? 1 : 0) + '|' + (o.tint || ''), 256, 512, (c, w, h) => {
    c.fillStyle = o.tint || '#efe7d6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { const x = rnd() * w, y = rnd() * h * 0.7, l = 60 + rnd() * 220; const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(100,88,66,0.16)'); g.addColorStop(1, 'rgba(100,88,66,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + rnd() * 6, l); }
    // cracks
    for (let k = 0; k < 4; k++) { let x = rnd() * w, y = rnd() * h; c.strokeStyle = 'rgba(70,60,50,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (rnd() - 0.5) * 18; y += 6 + rnd() * 14; c.lineTo(x, y); } c.stroke(); }
    // old paint: traces of a red and blue band near the top
    if (o.paint) { c.fillStyle = 'rgba(170,60,40,0.28)'; c.fillRect(0, 18, w, 10); c.fillStyle = 'rgba(50,90,140,0.22)'; c.fillRect(0, 34, w, 6); for (let i = 0; i < 40; i++) { c.fillStyle = o.tint || '#efe7d6'; c.fillRect(rnd() * w, 14 + rnd() * 30, 3 + rnd() * 9, 2 + rnd() * 5); } }
    // moss and a water line at the foot
    const m = o.moss || 0;
    if (m > 0) {
      const top = h * (1 - 0.18 * m - 0.1);
      const g = c.createLinearGradient(0, top, 0, h); g.addColorStop(0, 'rgba(90,120,50,0)'); g.addColorStop(0.4, 'rgba(90,120,50,0.55)'); g.addColorStop(1, 'rgba(60,80,40,0.9)'); c.fillStyle = g; c.fillRect(0, top, w, h - top);
      // moss in soft ragged clumps (a few overlapping smudges each), never round dots
      for (let i = 0; i < 90 * m; i++) {
        const dark = rnd() < 0.5, x = rnd() * w, y = top + rnd() * (h - top) * 0.6 - 20, r = 2 + rnd() * 7;
        c.fillStyle = dark ? 'rgba(70,100,45,0.36)' : 'rgba(110,140,60,0.36)';
        for (let j = 0; j < 4; j++) { const a = i * 2.3 + j * 1.7; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.5, r * (0.5 + ((i * 7 + j * 3) % 5) * 0.12), r * (0.32 + ((i + j * 5) % 4) * 0.1), a, 0, Math.PI * 2); c.fill(); }
      }
      c.fillStyle = 'rgba(60,50,30,0.35)'; c.fillRect(0, h - 26, w, 5);
    }
  }, { repeat: true });
  // both stone textures carry a mark, so a level can find its marble and weather it (moss, a water line)
  // Greek key (meander) and wave (running dog) trims, a strip that repeats along u
  O.keyBand = (a = '#2a2220', b = '#c76a3c') => K3D.paint('oly-key|' + a + b, 256, 32, (c, w, h) => {
    c.fillStyle = b; c.fillRect(0, 0, w, h);
    c.strokeStyle = a; c.lineWidth = 3; c.lineCap = 'square';
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x + 2, 26); c.lineTo(x + 2, 6); c.lineTo(x + 24, 6); c.lineTo(x + 24, 20); c.lineTo(x + 10, 20); c.lineTo(x + 10, 13); c.lineTo(x + 17, 13); c.moveTo(x + 2, 26); c.lineTo(x + 34, 26); c.stroke(); }
    c.fillStyle = a; c.fillRect(0, 0, w, 2); c.fillRect(0, h - 2, w, 2);
  }, { repeat: true });
  O.waveBand = (a = '#f2ead6', b = '#2f8f86') => K3D.paint('oly-wave|' + a + b, 256, 32, (c, w, h) => {
    c.fillStyle = b; c.fillRect(0, 0, w, h);
    c.fillStyle = a;
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 26); c.quadraticCurveTo(x + 4, 6, x + 16, 8); c.quadraticCurveTo(x + 26, 10, x + 22, 18); c.quadraticCurveTo(x + 18, 22, x + 15, 16); c.quadraticCurveTo(x + 20, 14, x + 18, 12); c.quadraticCurveTo(x + 8, 10, x + 10, 26); c.closePath(); c.fill(); }
    c.fillRect(0, 26, w, 4);
  }, { repeat: true });
  // soft round puff for cloud and mist billboards (shaded: bright top, cool underside)
  O.cloudTex = (k = 0, o = {}) => K3D.paint('oly-cloud|' + k + '|' + (o.storm ? 1 : 0), 512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const lit = o.storm ? [150, 152, 162] : [255, 252, 244], sh = o.storm ? [88, 92, 108] : [196, 205, 222];
    const puffs = [];
    const n = 16 + (k % 3) * 4;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), x = w * (0.12 + u * 0.76) + (rnd() - 0.5) * 30, base = h * 0.78;
      const r = (34 + rnd() * 40) * (1 - Math.abs(u - 0.5) * 0.9) + 10;
      puffs.push({ x, y: base - r * (0.4 + rnd() * 0.5) - Math.sin(u * Math.PI) * h * 0.22 * (0.6 + (k % 2) * 0.5), r });
    }
    // shadow pass then light pass (a lit top on each puff)
    for (const p of puffs) { const g = c.createRadialGradient(p.x, p.y + p.r * 0.3, p.r * 0.2, p.x, p.y, p.r); g.addColorStop(0, `rgba(${sh},0.95)`); g.addColorStop(0.85, `rgba(${sh},0.85)`); g.addColorStop(1, `rgba(${sh},0)`); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
    for (const p of puffs) { const g = c.createRadialGradient(p.x - p.r * 0.2, p.y - p.r * 0.35, p.r * 0.05, p.x, p.y - p.r * 0.1, p.r * 0.85); g.addColorStop(0, `rgba(${lit},1)`); g.addColorStop(0.7, `rgba(${lit},0.7)`); g.addColorStop(1, `rgba(${lit},0)`); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y - p.r * 0.1, p.r * 0.85, 0, Math.PI * 2); c.fill(); }
    // a flat, slightly darker base
    const g = c.createLinearGradient(0, h * 0.62, 0, h * 0.86); g.addColorStop(0, `rgba(${sh},0)`); g.addColorStop(1, `rgba(${sh},0.0)`); c.fillStyle = g; c.fillRect(0, h * 0.62, w, h * 0.3);
  });
  O.mistTex = () => K3D.paint('oly-mist', 256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) { const x = w * (0.1 + rnd() * 0.8), y = h * (0.45 + rnd() * 0.2), r = 20 + rnd() * 40; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });

  /* ---------- wind for instanced plants ---------- */
  O.windU = () => ({ uT: { value: 0 }, uPush: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0)) }, uGust: { value: 1 } });
  // o.h: the plant's height (bend grows with height squared), o.amp: how far the top moves, o.part: how far pushers
  // move things aside
  O.sway = function (mat, u, o = {}) {
    const h = (o.h || 2).toFixed(3), amp = (o.amp || 0.12).toFixed(3), part = (o.part || 0.6).toFixed(3);
    mat.onBeforeCompile = sh => {
      sh.uniforms.uT = u.uT; sh.uniforms.uPush = u.uPush; sh.uniforms.uGust = u.uGust;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform float uGust; uniform vec4 uPush[8];')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          {
            vec4 wp = vec4(0.0, 0.0, 0.0, 1.0);
            #ifdef USE_INSTANCING
              wp = instanceMatrix * wp;
            #endif
            wp = modelMatrix * wp;
            float k = clamp(position.y / ${h}, 0.0, 1.6); k *= k;
            float ph = wp.x * 0.37 + wp.z * 0.23;
            float g = 0.6 + 0.4 * sin(uT * 0.35 + wp.x * 0.05 + wp.z * 0.04);
            vec2 bend = vec2(sin(uT * 1.6 + ph) + 0.45 * sin(uT * 3.1 + ph * 2.3), cos(uT * 1.25 + ph * 1.3) * 0.6) * ${amp} * g * uGust;
            for (int i = 0; i < 8; i++) {
              vec4 p = uPush[i];
              if (p.z <= 0.0) continue;
              vec2 d = wp.xz - p.xy; float dl = length(d);
              float f = clamp(1.0 - dl / p.z, 0.0, 1.0);
              bend += (dl > 0.001 ? d / dl : vec2(0.0)) * f * f * p.w * ${part};
            }
            #ifdef USE_INSTANCING
              // the bend is in world space; the instance may be turned (undo its turn on the offset)
              mat3 im = mat3(instanceMatrix);
              vec3 off = inverse(im) * vec3(bend.x, 0.0, bend.y);
              transformed += off * k;
              transformed.y -= length(bend) * k * 0.25;
            #else
              transformed.xz += bend * k;
            #endif
          }`);
    };
    mat.customProgramCacheKey = () => 'olysway' + h + amp + part;
    return mat;
  };

  /* ---------- the sky ---------- */
  O.sky = function (K, o = {}) {
    const u = { uTop: { value: new T.Color(o.top || '#6fb2e8') }, uHor: { value: new T.Color(o.horizon || '#fff1d0') }, uGlow: { value: new T.Color(o.glow || '#ffdca0') },
      uSun: { value: new T.Vector3(...(o.sun || [-0.5, 0.25, -0.8])).normalize() }, uLow: { value: new T.Color(o.low || o.horizon || '#e9e2c6') } };
    const mat = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform vec3 uTop, uHor, uGlow, uSun, uLow; varying vec3 vD;
        void main() {
          float y = vD.y;
          vec3 col = mix(uHor, uTop, pow(clamp(y, 0.0, 1.0), 0.55));
          col = mix(col, uLow, clamp(-y * 6.0, 0.0, 1.0));
          float s = max(dot(vD, uSun), 0.0);
          col = mix(col, uGlow, pow(s, 6.0) * 0.55 + pow(s, 64.0) * 0.35);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }` });
    const dome = new T.Mesh(new T.SphereGeometry(2300, 48, 24), mat);
    dome.renderOrder = -20; dome.frustumCulled = false; dome.userData.live = true;
    K.add(dome);
    // the clouds: banks of cumulus round the horizon (billboards turned to the camera's heading), high wisps
    const clouds = new T.Group(); clouds.userData.live = true; K.add(clouds);
    const list = [];
    const banks = o.banks != null ? o.banks : 26;
    for (let i = 0; i < banks; i++) {
      const a = (i / banks) * Math.PI * 2 + rr(-0.1, 0.1), d = rr(1300, 1900), s = rr(260, 520);
      const m = K3D.flat('#ffffff', { map: O.cloudTex(i % 6, o), transparent: true, depthWrite: false });
      m.fog = false;
      const c = new T.Mesh(K3D.geo('oly-cloudQ', () => new T.PlaneGeometry(1, 0.5)), m);
      c.scale.set(s, s, 1); c.position.set(Math.sin(a) * d, rr(10, 160) + s * 0.12, Math.cos(a) * d);
      c.renderOrder = -15; c.frustumCulled = false; clouds.add(c); list.push({ m: c, a, d, v: rr(0.0006, 0.0016) * (rnd() < 0.5 ? 1 : -1) });
      if (o.gap) { const g0 = o.gap[0], hw = o.gap[1]; let da = a - g0; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; if (Math.abs(da) < hw) list[list.length - 1].a = g0 + Math.sign(da || 1) * (hw + rr(0, 0.1)); }
    }
    K.tick(dt => {
      const cam = K.camera;
      dome.position.copy(cam.position);
      clouds.position.set(cam.position.x, 0, cam.position.z);
      for (const c of list) {
        c.a += c.v * dt; c.m.position.x = Math.sin(c.a) * c.d; c.m.position.z = Math.cos(c.a) * c.d; c.m.rotation.y = Math.atan2(-c.m.position.x, -c.m.position.z);
        // (a cloud drifting into the gap in front of the mountain fades out)
        if (o.gap) { let da = c.a - o.gap[0]; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; c.m.material.opacity = Math.max(0, Math.min(1, (Math.abs(da) - o.gap[1] * 0.7) / (o.gap[1] * 0.3))); c.m.visible = c.m.material.opacity > 0.01; }
      }
    });
    return {
      dome, clouds, u,
      set(p) { for (const k of ['top', 'horizon', 'glow', 'low']) if (p[k]) u[{ top: 'uTop', horizon: 'uHor', glow: 'uGlow', low: 'uLow' }[k]].value.set(p[k]); },
    };
  };

  /* ---------- Olympus ---------- */
  O.mountain = function (K, o = {}) {
    const g = new T.Group(); g.userData.live = true;
    const X = o.x != null ? o.x : -150, Z = o.z != null ? o.z : -1500, H = o.h || 420, R = o.r || 640;
    g.position.set(X, o.y != null ? o.y : -2, Z);
    // a ridged peak on a polar grid: the summit, two shoulders, ridges running down, terraces where the temples sit
    const NR = 46, NA = 120, pos = [], col = [], idx = [];
    const haze = new T.Color(o.haze || '#cfd8e4'), snow = new T.Color('#f6f8fb'), snowSh = new T.Color('#c8d4ea'), rock = new T.Color('#9a8e8c'), rockD = new T.Color('#7c7482'), forest = new T.Color('#5d7a54'), meadow = new T.Color('#8fa35e');
    const shp = o.shape || 1.35;
    const peaks = [{ x: 0, z: 0, h: 1, r: 0.55 }, { x: -0.36, z: 0.08, h: 0.72, r: 0.36 }, { x: 0.4, z: 0.05, h: 0.62, r: 0.34 }, { x: 0.12, z: -0.3, h: 0.7, r: 0.4 }];
    const hAt = (x, z) => {
      let hh = 0;
      for (const p of peaks) { const d = Math.hypot(x - p.x, z - p.z) / p.r; if (d < 1) hh = Math.max(hh, p.h * Math.pow(1 - d, shp)); }
      const a = Math.atan2(x, z), r = Math.hypot(x, z);
      hh *= 1 + 0.1 * Math.sin(a * 7 + r * 9) + 0.05 * Math.sin(a * 17 - r * 21);
      // terraces (flat shelves) on the shoulders
      const tq = hh * 8; hh = (Math.floor(tq) + Math.pow(tq % 1, 3)) / 8 * 0.35 + hh * 0.65;
      return Math.max(0, hh);
    };
    O.mountainH = (x, z) => hAt(x, z);
    for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) {
      const r = Math.pow(i / NR, 1.15), a = j / NA * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r, h = hAt(x, z);
      pos.push(x * R, h * H, z * R * 0.8);
      const c = new T.Color();
      const sn = h > 0.62 + 0.05 * Math.sin(a * 9) ? 1 : 0;
      if (sn) c.copy((j % 7 < 3) ? snowSh : snow); else if (h > 0.38) c.copy(h > 0.5 ? rockD : rock); else if (h > 0.16) c.copy(forest).lerp(rock, (h - 0.16) * 2); else c.copy(meadow).lerp(forest, h * 4);
      c.lerp(haze, o.hazeK != null ? o.hazeK : 0.42);
      col.push(c.r, c.g, c.b);
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, c, b, b, c, d); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = K3D.toon('#ffffff'); mat.vertexColors = true; mat.fog = false;
    const m = new T.Mesh(geo, mat); m.castShadow = false; m.receiveShadow = false; g.add(m);
    // the temples on the shoulders: white with gold roofs, little points of brightness
    const temples = [];
    const tmat = K3D.flat(new T.Color('#fbf6ea'), {}), rmat = K3D.flat(new T.Color('#f2c45a'), {}), smat = K3D.flat(new T.Color('#a99f9c'), {});
    tmat.fog = rmat.fog = smat.fog = false;
    const spots = o.temples || [[0.02, 0.12, 1.6], [-0.3, 0.14, 1.1], [0.33, 0.12, 1.1], [-0.16, 0.24, 0.9], [0.2, 0.25, 0.9], [0.0, 0.33, 0.8], [-0.44, 0.2, 0.7], [0.08, 0.05, 1.3]];
    for (const [x, z, s] of spots) {
      const t = new T.Group(), sc = s * R * (o.templeK || 0.022), y = hAt(x, z) * H;
      t.position.set(x * R, y, z * R * 0.8); t.scale.setScalar(sc);
      const base = new T.Mesh(K3D.geo('oly-tBase', () => new T.BoxGeometry(2.4, 0.3, 1.4)), tmat); base.position.y = 0.15; t.add(base);
      for (let i = 0; i < 6; i++) { const cl = new T.Mesh(K3D.geo('oly-tCol', () => new T.CylinderGeometry(0.09, 0.1, 1.1, 6)), tmat); cl.position.set(-1 + i * 0.4, 0.85, 0.55); t.add(cl); const c2 = cl.clone(); c2.position.z = -0.55; t.add(c2); }
      const roof = new T.Mesh(K3D.geo('oly-tRoof', () => { const s2 = new T.Shape(); s2.moveTo(-1.3, 0); s2.lineTo(1.3, 0); s2.lineTo(0, 0.5); s2.closePath(); return new T.ExtrudeGeometry(s2, { depth: 1.5, bevelEnabled: false }).translate(0, 0, -0.75); }), rmat);
      roof.position.y = 1.45; t.add(roof);
      const steps = new T.Mesh(K3D.geo('oly-tSteps', () => new T.BoxGeometry(2.8, 0.2, 1.8)), smat); steps.position.y = 0.0; t.add(steps);
      t.rotation.y = Math.atan2(-(X + x * R), -(Z + z * R * 0.8)) * 0.3;
      g.add(t); temples.push(t);
    }
    // waterfalls: thin bright ribbons down the slopes
    const wmat = K3D.flat('#f4f8ff', { transparent: true, opacity: 0.75 }); wmat.fog = false;
    for (const [x, z] of [[-0.18, 0.3], [0.26, 0.28], [0.05, 0.38]]) {
      const y0 = hAt(x, z) * H, y1 = hAt(x * 1.25, z * 1.25) * H;
      const wf = new T.Mesh(new T.PlaneGeometry(R * 0.012, Math.max(8, y0 - y1)), wmat); wf.position.set(x * R * 1.12, (y0 + y1) / 2, z * R * 0.8 * 1.12 + 2); g.add(wf);
    }
    // belts of cloud round the shoulders (they drift)
    const belt = [], bg = new T.Group(); g.add(bg);
    for (let i = 0; i < (o.belt != null ? o.belt : 14); i++) {
      const a = (i / 14) * Math.PI * 1.2 - Math.PI * 0.6 + rr(-0.1, 0.1), r = R * rr(0.38, 0.62), s = R * rr(0.22, 0.36);
      const cm = K3D.flat('#ffffff', { map: O.cloudTex(i % 6), transparent: true, depthWrite: false, opacity: 0.92 }); cm.fog = false;
      const c = new T.Mesh(K3D.geo('oly-cloudQ', () => new T.PlaneGeometry(1, 0.5)), cm);
      c.scale.set(s, s, 1); c.position.set(Math.sin(a) * r, H * rr(o.beltY ? o.beltY[0] : 0.28, o.beltY ? o.beltY[1] : 0.5), Math.cos(a) * r * 0.8 + R * 0.25); c.renderOrder = -12;
      bg.add(c); belt.push({ c, a, r, v: rr(0.002, 0.005) });
    }
    K.tick(dt => { for (const b of belt) { b.a += b.v * dt * 0.3; b.c.position.x = Math.sin(b.a) * b.r; } });
    K.add(g);
    return { g, temples, H, R, hAt };
  };

  /* ---------- columns ---------- */
  // a fluted shaft: 20 flutes cut into a slightly tapering cylinder
  const fluteGeo = (r, h, n = 20) => K3D.geo('oly-flute|' + r.toFixed(2) + '|' + h.toFixed(2) + '|' + n, () => {
    const g = new T.CylinderGeometry(r * 0.86, r, h, n * 4, Math.max(2, Math.round(h * 2)), true);
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), z = a.getZ(i), y = a.getY(i), ang = Math.atan2(x, z), rr0 = Math.hypot(x, z);
      const f = 1 - 0.07 * Math.pow(Math.max(0, Math.cos(ang * n)), 0.6);
      const swell = 1 + 0.025 * Math.sin((y / h + 0.5) * Math.PI); // entasis
      a.setXYZ(i, Math.sin(ang) * rr0 * f * swell, y + h / 2, Math.cos(ang) * rr0 * f * swell);
    }
    g.computeVertexNormals();
    return g;
  });
  O.column = function (o = {}) {
    const h = o.h || 6, r = o.r || 0.45, g = new T.Group();
    const tint = o.tint || O.C.marble;
    const mat = M('shaft|' + (o.moss || 0) + (o.paint ? 'p' : '') + tint, () => K3D.toon('#ffffff', { map: O.shaftTex({ moss: o.moss, paint: o.paint, tint }) }));
    const plain = M('marble|' + tint, () => K3D.toon('#ffffff', { map: O.marbleTex(tint) }));
    // the base: two round steps
    const b1 = mk(K3D.geo('oly-cb1', () => new T.CylinderGeometry(r * 1.32, r * 1.4, 0.22, 24)), plain); b1.position.y = 0.11; g.add(b1);
    const b2 = mk(K3D.geo('oly-cb2', () => new T.TorusGeometry(r * 1.08, r * 0.14, 8, 24).rotateX(Math.PI / 2)), plain); b2.position.y = 0.3; g.add(b2);
    const broken = o.broken || 0, sh = broken ? h * broken : h;
    const shaft = mk(fluteGeo(r, h), mat); shaft.position.y = 0.3; g.add(shaft);
    if (broken) {
      // cut the shaft short: scale it, and cap it with a jagged break
      shaft.scale.y = (sh - 0.3) / h;
      const cap = mk(K3D.geo('oly-break|' + r.toFixed(2), () => {
        const c = new T.CylinderGeometry(r * 0.88, r * 0.9, 0.5, 18, 2);
        const a = c.attributes.position;
        for (let i = 0; i < a.count; i++) if (a.getY(i) > 0.2) a.setY(i, 0.25 + Math.sin(a.getX(i) * 9 + a.getZ(i) * 5) * 0.14 + Math.cos(a.getZ(i) * 13) * 0.08);
        c.computeVertexNormals(); return c;
      }), plain);
      cap.position.y = sh + 0.05; g.add(cap);
    } else {
      // the capital
      const top = h + 0.3;
      if (o.capital === 'ionic') {
        const ab = mk(K3D.geo('oly-cIab|' + r.toFixed(2), () => new T.BoxGeometry(r * 2.6, 0.18, r * 2.6)), plain); ab.position.y = top + 0.32; g.add(ab);
        const ech = mk(K3D.geo('oly-cIech|' + r.toFixed(2), () => new T.CylinderGeometry(r * 1.05, r * 0.9, 0.22, 20)), plain); ech.position.y = top + 0.11; g.add(ech);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const v = mk(K3D.geo('oly-vol|' + r.toFixed(2), () => new T.TorusGeometry(r * 0.26, r * 0.1, 6, 14)), plain); v.position.set(sx * r * 1.1, top + 0.14, sz * r * 0.7); g.add(v); }
      } else {
        const ech = mk(K3D.geo('oly-cDech|' + r.toFixed(2), () => new T.CylinderGeometry(r * 1.28, r * 0.9, 0.3, 24)), plain); ech.position.y = top + 0.15; g.add(ech);
        const ab = mk(K3D.geo('oly-cDab|' + r.toFixed(2), () => new T.BoxGeometry(r * 2.8, 0.24, r * 2.8)), plain); ab.position.y = top + 0.42; g.add(ab);
      }
    }
    g.userData.top = broken ? sh + 0.3 : h + 0.54;
    return g;
  };
  O.drum = function (o = {}) {
    const r = o.r || 0.5, h = o.h || 0.9, tint = o.tint || O.C.marble;
    const mat = M('shaft|' + (o.moss || 0) + tint, () => K3D.toon('#ffffff', { map: O.shaftTex({ moss: o.moss, tint }) }));
    const g = new T.Group();
    const s = mk(fluteGeo(r, h), mat); g.add(s);
    const cap = mk(K3D.geo('oly-dcap|' + r.toFixed(2), () => new T.CircleGeometry(r * 0.93, 24).rotateX(-Math.PI / 2)), M('marble|' + tint, () => K3D.toon('#ffffff', { map: O.marbleTex(tint) })), { ink: false }); cap.position.y = h; g.add(cap);
    return g;
  };

  /* ---------- a gable with a carved scene ---------- */
  O.pedimentTex = (scene = 'hydra') => K3D.paint('oly-ped|' + scene, 1024, 256, (c, w, h) => {
    c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, w, h);
    // the field: worn, with old blue paint
    c.fillStyle = 'rgba(70,110,150,0.35)'; c.beginPath(); c.moveTo(20, h - 10); c.lineTo(w / 2, 20); c.lineTo(w - 20, h - 10); c.closePath(); c.fill();
    const relief = (fn) => { c.save(); c.fillStyle = 'rgba(60,46,30,0.55)'; c.translate(3, 4); fn(); c.restore(); c.save(); c.fillStyle = '#f1e8d2'; fn(); c.restore(); };
    if (scene === 'hydra') {
      // the beast: a coiled body on the left, five necks reaching right; a little hero with a round shield and a
      // torch-bearer behind (the same pair, long ago)
      relief(() => {
        c.beginPath(); c.ellipse(330, h - 40, 120, 34, 0, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 5; i++) {
          const a = -0.9 + i * 0.35; c.beginPath(); c.lineWidth = 18; c.strokeStyle = c.fillStyle;
          c.moveTo(330 + i * 18, h - 60); c.quadraticCurveTo(360 + i * 40, 90 + i * 10 - Math.sin(a) * 30, 430 + i * 45, 70 + i * 14);
          c.stroke(); c.beginPath(); c.ellipse(440 + i * 45, 66 + i * 14, 22, 12, 0.3, 0, Math.PI * 2); c.fill();
        }
        c.beginPath(); c.ellipse(700, h - 74, 22, 42, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(700, h - 130, 16, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(678, h - 86, 26, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(716, h - 104); c.lineTo(660, h - 160); c.lineTo(668, h - 166); c.lineTo(724, h - 110); c.fill();
        c.beginPath(); c.ellipse(790, h - 70, 20, 40, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(790, h - 122, 15, 0, Math.PI * 2); c.fill();
        c.fillRect(806, h - 170, 6, 90); c.beginPath(); c.moveTo(800, h - 172); c.quadraticCurveTo(809, h - 206, 818, h - 172); c.fill();
      });
    }
    // chips and a crack
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(80,66,44,${0.1 + rnd() * 0.2})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 8, 2 + rnd() * 5); }
    c.strokeStyle = 'rgba(50,40,30,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(600, 40); c.lineTo(612, 90); c.lineTo(604, 140); c.lineTo(620, 200); c.stroke();
  });
  O.pediment = function (o = {}) {
    const w = o.w || 7, hh = o.h || 1.7, d = o.d || 0.9, g = new T.Group();
    const plain = M('marble|' + O.C.marble, () => K3D.toon('#ffffff', { map: O.marbleTex(O.C.marble) }));
    const sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, hh); sh.closePath();
    const tri = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); tri.translate(0, 0, -d / 2);
    // uv the front face across the carved picture
    const a = tri.attributes.position, uv = tri.attributes.uv;
    for (let i = 0; i < a.count; i++) uv.setXY(i, (a.getX(i) + w / 2) / w, a.getY(i) / hh);
    const front = mk(tri, [M('ped|' + (o.scene || 'hydra'), () => K3D.toon('#ffffff', { map: O.pedimentTex(o.scene || 'hydra') })), plain]);
    front.position.y = 0.36; g.add(front);
    // the cornice: a beam with the key trim below
    const beam = mk(new T.BoxGeometry(w + 0.4, 0.36, d + 0.2), plain); beam.position.y = 0.18; g.add(beam);
    const trim = mk(new T.PlaneGeometry(w + 0.4, 0.18), M('keyTrim', () => K3D.toon('#ffffff', { map: O.keyBand('#2a2220', '#b85c34') })), { ink: false });
    trim.material.map.repeat.set(6, 1); trim.position.set(0, 0.16, d / 2 + 0.105); g.add(trim);
    return g;
  };

  /* ---------- a marble slab ---------- */
  O.mosaicTex = () => K3D.paint('oly-mosaic', 512, 512, (c, w, h) => {
    c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h);
    const t = 8;
    for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) {
      const cx = x - w / 2, cy = y - h / 2, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx);
      let col = '#e8dcc0';
      if (r > 200 && r < 230) col = (Math.floor((a + 3.2) * 12) % 2) ? '#2a2220' : '#c76a3c';
      else if (r < 150 && Math.abs(Math.sin(a * 3 + r * 0.04)) * 150 > r - 30) col = '#2f8f86';
      else if (r < 60) col = '#c9913e';
      c.fillStyle = col; c.fillRect(x + 0.6, y + 0.6, t - 1.2, t - 1.2);
      c.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`; c.fillRect(x, y, t, t);
    }
  });
  // the stone textures carry a mark, so a level can find its old stone and weather it (moss, a water line)
  { const mt = O.marbleTex, st = O.shaftTex, mo = O.mosaicTex; O.marbleTex = (...a) => { const t = mt(...a); t.userData.stone = 1; return t; }; O.shaftTex = (...a) => { const t = st(...a); t.userData.stone = 1; return t; }; O.mosaicTex = (...a) => { const t = mo(...a); t.userData.stone = 1; return t; }; }
  O.slab = function (o = {}) {
    const w = o.w || 2, d = o.d || 2, h = o.h || 0.3;
    const map = o.mosaic ? O.mosaicTex() : O.marbleTex(o.tint || O.C.marble);
    const mat = M('slab|' + (o.mosaic ? 'm' : '') + (o.tint || ''), () => K3D.toon('#ffffff', { map }));
    const geo = new T.BoxGeometry(w, h, d, Math.max(1, Math.round(w * 2)), 1, Math.max(1, Math.round(d * 2)));
    // a little uneven: the corners worn down
    const a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) a.setY(i, a.getY(i) - (Math.abs(a.getX(i)) / w + Math.abs(a.getZ(i)) / d) * 0.06 - rnd() * 0.02);
    geo.computeVertexNormals();
    const m = mk(geo, mat); m.position.y = -h / 2;
    const g = new T.Group(); g.add(m);
    // a crack across the top
    if (o.cracks !== false) {
      const cm = M('crack2', () => K3D.toon('#5e5444'));
      for (let k = 0; k < 2; k++) {
        const pts = []; let x = rr(-w / 2, w / 2) * 0.6, z = -d / 2;
        while (z < d / 2) { pts.push(new T.Vector3(x, 0.005, z)); z += rr(0.15, 0.35); x += rr(-0.12, 0.12); }
        if (pts.length > 1) { const line = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 3, 0.009, 3, false), cm); g.add(line); }
      }
    }
    return g;
  };

  /* ---------- trees ---------- */
  const crooked = (pts, r0, r1, seg = 10) => {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
    const geo = new T.TubeGeometry(curve, pts.length * 6, 1, seg, false);
    // taper along the tube
    const a = geo.attributes.position, n = pts.length * 6 + 1;
    for (let i = 0; i < a.count; i++) {
      const ring = Math.floor(i / (seg + 1)), u = ring / (n - 1), p = curve.getPointAt(Math.min(1, u)), rad = r0 + (r1 - r0) * u;
      a.setXYZ(i, p.x + (a.getX(i) - p.x) * rad, p.y + (a.getY(i) - p.y) * rad, p.z + (a.getZ(i) - p.z) * rad);
    }
    geo.computeVertexNormals();
    return geo;
  };
  O.crooked = crooked;
  const blobGeo = (k) => K3D.geo('oly-leafBlob|' + k, () => {
    const g = new T.IcosahedronGeometry(1, 2), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = 1 + 0.16 * Math.sin(x * 5 + k) * Math.cos(z * 4 + y * 3 + k * 2) + 0.08 * Math.sin(y * 9 + k); a.setXYZ(i, x * n, y * n * 0.72, z * n); }
    g.computeVertexNormals(); return g;
  });
  O.leafBlob = blobGeo;
  O.olive = function (o = {}) {
    const h = o.h || 4, g = new T.Group();
    const bark = toonM(o.drowned ? '#8e8a82' : '#7b6a54');
    // a gnarled trunk that twists as it rises, splitting in two
    const lean = rr(-0.4, 0.4);
    const trunk = mk(crooked([[0, 0, 0], [0.18, h * 0.2, 0.05], [-0.1 + lean * 0.3, h * 0.42, -0.1], [lean * 0.5, h * 0.62, 0.12]], 0.36 * h / 4, 0.16 * h / 4), bark);
    g.add(trunk);
    for (const s of [-1, 1]) { const br = mk(crooked([[lean * 0.5, h * 0.6, 0.1], [lean * 0.5 + s * h * 0.18, h * 0.78, rr(-0.3, 0.3)], [lean * 0.5 + s * h * 0.3, h * 0.92, rr(-0.3, 0.3)]], 0.12 * h / 4, 0.05 * h / 4, 7), bark); g.add(br); }
    if (!o.drowned) {
      // silver-green canopy: several soft blobs, light and dark leaves
      for (let i = 0; i < 7; i++) {
        const b = mk(blobGeo(i % 4), toonM(i % 3 ? '#8c9f6a' : '#a4b484'), { ink: '#3d4a2a', inkW: 0.5 });
        const s = h * rr(0.16, 0.26); b.scale.setScalar(s);
        b.position.set(lean * 0.5 + rr(-0.42, 0.42) * h * 0.55, h * rr(0.82, 1.08), rr(-0.3, 0.3) * h * 0.45); g.add(b);
      }
      // a few olives
      const om = toonM('#3a3048');
      for (let i = 0; i < 10; i++) { const ol = new T.Mesh(K3D.geo('oly-olive', () => new T.SphereGeometry(0.05, 6, 4)), om); ol.position.set(lean * 0.5 + rr(-0.5, 0.5) * h * 0.5, h * rr(0.72, 0.85), rr(-0.4, 0.4) * h * 0.4); g.add(ol); }
    }
    return g;
  };
  O.cypress = function (o = {}) {
    const h = o.h || 7, g = new T.Group();
    const tr = mk(K3D.geo('oly-cypTrunk', () => new T.CylinderGeometry(0.08, 0.14, 1, 7).translate(0, 0.5, 0)), toonM('#5a4a3a')); tr.scale.set(h / 7, h * 0.12, h / 7); g.add(tr);
    // a tall dark flame: a lathe with a wavy outline, in two tones
    const geo = K3D.geo('oly-cypress', () => {
      const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new T.Vector2(Math.sin(Math.pow(u, 0.75) * Math.PI) * (1 - u * 0.55) * 0.55 + (i % 2) * 0.03, u * 3)); }
      const l = new T.LatheGeometry(pts, 14), a = l.attributes.position;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = 1 + 0.09 * Math.sin(y * 7 + Math.atan2(x, z) * 3); a.setXYZ(i, x * n, y, z * n); }
      l.computeVertexNormals(); return l;
    });
    const body = mk(geo, toonM(rnd() < 0.5 ? O.C.cypress : '#355a34'), { ink: '#1c2a1a', inkW: 0.5 }); body.scale.set(h / 7 * 1.1, h / 3 * 0.9, h / 7 * 1.1); body.position.y = h * 0.1; g.add(body);
    return g;
  };
  O.fig = function (o = {}) {
    const h = o.h || 3.4, g = new T.Group();
    const bark = toonM('#8a8270');
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + rr(-0.3, 0.3); g.add(mk(crooked([[0, 0, 0], [Math.sin(a) * 0.3, h * 0.35, Math.cos(a) * 0.3], [Math.sin(a) * h * 0.4, h * 0.75, Math.cos(a) * h * 0.4]], 0.12 * h / 3, 0.05 * h / 3, 7), bark)); }
    // big hand-shaped leaves in clusters
    const leaf = K3D.geo('oly-figLeaf', () => {
      const s = new T.Shape(); s.moveTo(0, 0);
      for (let i = 0; i <= 5; i++) { const a = -1.1 + i * 0.44, r = i % 2 ? 0.26 : 0.36; s.lineTo(Math.sin(a) * r, Math.cos(a) * r); }
      s.closePath(); return new T.ShapeGeometry(s).rotateX(-Math.PI / 2 + 0.5);
    });
    const lm = toonM(O.C.fig, { side: T.DoubleSide }), lm2 = toonM('#679448', { side: T.DoubleSide });
    for (let i = 0; i < 70; i++) {
      const a = rr(0, 6.28), r = rr(0.2, 1) * h * 0.45, l = new T.Mesh(leaf, i % 3 ? lm : lm2);
      l.position.set(Math.sin(a) * r, h * rr(0.62, 1.0), Math.cos(a) * r); l.rotation.set(rr(-0.4, 0.4), a, rr(-0.4, 0.4)); l.scale.setScalar(rr(0.8, 1.3) * h / 3.4);
      l.castShadow = true; g.add(l);
    }
    return g;
  };

  /* ---------- pots ---------- */
  O.potTex = (k = 0) => K3D.paint('oly-pot|' + k, 256, 256, (c, w, h) => {
    c.fillStyle = '#c76a3c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2220'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 40, w, 40);
    // key band at the shoulder, black figures in the belly (a running figure, an owl, waves)
    c.fillStyle = '#2a2220';
    for (let x = 0; x < w; x += 16) { c.fillRect(x, 32, 12, 3); c.fillRect(x + 9, 32, 3, 10); c.fillRect(x + 3, 39, 9, 3); }
    if (k % 2 === 0) for (let i = 0; i < 3; i++) { const x = 40 + i * 85; c.beginPath(); c.arc(x, 110, 11, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x, 150, 14, 28, 0.2 * (i - 1), 0, Math.PI * 2); c.fill(); c.fillRect(x - 24, 130, 48, 5); }
    else for (let i = 0; i < 3; i++) { const x = 40 + i * 85; c.beginPath(); c.ellipse(x, 140, 18, 26, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#c76a3c'; c.beginPath(); c.arc(x - 6, 128, 5, 0, Math.PI * 2); c.arc(x + 6, 128, 5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2a2220'; }
    for (let x = 0; x < w; x += 22) { c.beginPath(); c.arc(x, h - 50, 8, Math.PI, 0); c.fill(); }
    for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,230,200,${rnd() * 0.12})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 1 + rnd() * 3); }
  });
  O.amphora = function (o = {}) {
    const h = o.h || 0.8, kind = o.kind || 'amphora';
    const prof = kind === 'krater' ? [[0, 0], [0.18, 0], [0.16, 0.08], [0.1, 0.16], [0.26, 0.3], [0.36, 0.62], [0.4, 0.8], [0.42, 0.84]] :
      kind === 'hydria' ? [[0, 0], [0.16, 0], [0.13, 0.05], [0.28, 0.3], [0.32, 0.5], [0.24, 0.68], [0.1, 0.78], [0.1, 0.92], [0.15, 0.96]] :
        [[0, 0], [0.1, 0], [0.08, 0.06], [0.24, 0.32], [0.26, 0.48], [0.16, 0.7], [0.08, 0.78], [0.08, 0.94], [0.13, 0.98]];
    const geo = K3D.geo('oly-pot|' + kind, () => new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), 20));
    const g = new T.Group();
    const m = mk(geo, M('pot|' + (o.k || 0), () => K3D.toon('#ffffff', { map: O.potTex(o.k || 0), side: T.DoubleSide })));
    m.scale.setScalar(h); g.add(m);
    if (kind === 'amphora') for (const s of [-1, 1]) { const hd = mk(K3D.geo('oly-potHandle', () => new T.TorusGeometry(0.09, 0.018, 5, 10, Math.PI)), toonM('#2a2220')); hd.position.set(s * 0.13 * h, 0.74 * h, 0); hd.rotation.set(0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); hd.scale.setScalar(h); g.add(hd); }
    if (o.broken) { m.rotation.z = 1.4; m.position.y = 0.22 * h; }
    return g;
  };

  /* ---------- a marble figure ---------- */
  O.statue = function (o = {}) {
    const h = o.h || 3, g = new T.Group(), s = h / 3;
    const mat = M('statue', () => K3D.toon('#ffffff', { map: O.marbleTex('#ece3d0') }));
    const body = new T.Group(); g.add(body);
    // the robe: a lathe with deep folds
    const robe = mk(K3D.geo('oly-robe', () => {
      const pts = [[0.42, 0], [0.4, 0.4], [0.33, 1.2], [0.28, 1.7], [0.3, 1.95], [0.24, 2.2], [0.12, 2.32]].map(([x, y]) => new T.Vector2(x, y));
      const l = new T.LatheGeometry(pts, 32), a = l.attributes.position;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), ang = Math.atan2(x, z), n = 1 + 0.07 * Math.sin(ang * 9) * (1 - y / 2.4); a.setXYZ(i, x * n, y, z * n * 0.8); }
      l.computeVertexNormals(); return l;
    }), mat);
    body.add(robe);
    const head = mk(K3D.geo('oly-sHead', () => new T.SphereGeometry(0.2, 16, 12)), mat); head.position.y = 2.5; head.scale.set(1, 1.15, 1); body.add(head);
    const hair = mk(K3D.geo('oly-sHair', () => new T.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), mat); hair.position.set(0, 2.55, -0.03); body.add(hair);
    const bun = mk(K3D.geo('oly-sBun', () => new T.SphereGeometry(0.11, 10, 8)), mat); bun.position.set(0, 2.62, -0.2); body.add(bun);
    // one arm raised (holding up a little owl), one at her side
    const armG = K3D.geo('oly-sArm', () => new T.CapsuleGeometry(0.075, 0.7, 4, 8).translate(0, -0.35, 0));
    const a1 = mk(armG, mat); a1.position.set(0.3, 2.15, 0); a1.rotation.set(0, 0, 2.6); body.add(a1);
    const a2 = mk(armG, mat); a2.position.set(-0.3, 2.15, 0); a2.rotation.set(0.2, 0, -0.25); body.add(a2);
    const hand = new T.Group(); hand.position.set(0.62, 2.62, 0); body.add(hand);
    body.userData.hand = hand;
    g.userData.hand = hand;
    const plinth = mk(K3D.geo('oly-sPlinth', () => new T.BoxGeometry(1.1, 0.4, 0.9)), mat); plinth.position.y = -0.2; body.add(plinth);
    body.scale.setScalar(s);
    if (o.pose === 'lying') { body.rotation.set(-Math.PI / 2 + 0.18, 0, 0.2); body.position.y = 0.32 * s; }
    return g;
  };

  /* ---------- the owl (the world's guide) ---------- */
  O.owl = function () {
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const grey = toonM('#9a9590'), greyD = toonM('#6f6a66'), pale = toonM('#e8e2d6'), amber = K3D.flat('#ffc23a'), dark = K3D.flat('#1d1a18');
    // speckled back and barred wings (so it reads as an owl from above, in flight)
    const speck = M('owlSpeck', () => K3D.toon('#ffffff', { map: K3D.paint('owl-speck', 128, 128, (c, w, h) => { c.fillStyle = '#9a9590'; c.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { c.fillStyle = rnd() < 0.6 ? 'rgba(60,54,50,0.55)' : 'rgba(236,230,220,0.8)'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 1.5 + rnd() * 2.5, 1 + rnd() * 1.5, 0, 0, Math.PI * 2); c.fill(); } }) }));
    const wingTex = K3D.paint('owl-wingTex', 256, 128, (c, w, h) => {
      c.fillStyle = '#7c7670'; c.fillRect(0, 0, w, h);
      // coverts: rows of pale spots near the shoulder; flight feathers: long dark quills with pale bars toward the tip
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(232,226,214,0.85)'; c.beginPath(); c.ellipse(10 + i * 16 + r * 6, 20 + r * 18, 4, 2.5, 0.3, 0, Math.PI * 2); c.fill(); }
      for (let i = 0; i < 9; i++) { const x = 120 + i * 15; c.fillStyle = '#5a5450'; c.fillRect(x, 50, 11, h - 50); c.fillStyle = 'rgba(220,214,200,0.75)'; for (let y = 60; y < h; y += 16) c.fillRect(x, y, 11, 5); }
      c.fillStyle = 'rgba(40,34,30,0.5)'; c.fillRect(0, h - 6, w, 6);
    });
    wingTex.wrapS = wingTex.wrapT = T.ClampToEdgeWrapping; wingTex.repeat.set(1 / 0.44, 1 / 0.24); wingTex.offset.set(0, 0.17 / 0.24);
    const wingM = M('owlWing', () => K3D.toon('#ffffff', { map: wingTex }));
    const INKO = '#2a2622';
    const b = mk(K3D.geo('owl-body', () => { const s = new T.SphereGeometry(0.22, 18, 14); s.scale(1, 1.25, 0.95); return s; }), speck, { ink: INKO, inkW: 0.7 }); b.position.y = 0.27; body.add(b);
    const belly = mk(K3D.geo('owl-belly', () => { const s = new T.SphereGeometry(0.17, 16, 12); s.scale(1, 1.2, 0.7); return s; }), pale, { ink: false }); belly.position.set(0, 0.24, 0.08); body.add(belly);
    // belly bars
    for (let i = 0; i < 4; i++) { const bar = new T.Mesh(K3D.geo('owl-bar', () => new T.TorusGeometry(0.1, 0.008, 4, 12, Math.PI * 0.6).rotateZ(Math.PI * 1.2)), greyD); bar.position.set(0, 0.32 - i * 0.05, 0.19); body.add(bar); }
    const headP = new T.Group(); headP.position.y = 0.52; body.add(headP);
    const head = mk(K3D.geo('owl-head', () => { const s = new T.SphereGeometry(0.19, 18, 14); s.scale(1.1, 0.95, 1); return s; }), grey, { ink: INKO, inkW: 0.7 }); headP.add(head);
    // the facial disc, the eyes, the beak, small ear tufts
    const disc = new T.Mesh(K3D.geo('owl-disc', () => new T.CircleGeometry(0.085, 18)), pale);
    const eyes = [];
    for (const sx of [-1, 1]) {
      const d = disc.clone(); d.position.set(sx * 0.075, 0.0, 0.172); d.rotation.y = sx * 0.35; headP.add(d);
      const e = new T.Mesh(K3D.geo('owl-eye', () => new T.CircleGeometry(0.05, 16)), amber); e.position.set(sx * 0.078, 0.005, 0.185); e.rotation.y = sx * 0.35; headP.add(e);
      const p = new T.Mesh(K3D.geo('owl-pupil', () => new T.CircleGeometry(0.026, 12)), dark); p.position.set(sx * 0.079, 0.005, 0.19); p.rotation.y = sx * 0.35; headP.add(p);
      const lid = new T.Mesh(K3D.geo('owl-lid', () => new T.CircleGeometry(0.056, 16, 0, Math.PI)), grey); lid.position.set(sx * 0.078, 0.006, 0.193); lid.rotation.y = sx * 0.35; lid.scale.y = 0.01; headP.add(lid);
      eyes.push(lid);
      const tuft = mk(K3D.geo('owl-tuft', () => new T.ConeGeometry(0.04, 0.12, 5)), greyD, { ink: INKO, inkW: 0.5 }); tuft.position.set(sx * 0.12, 0.17, 0); tuft.rotation.z = -sx * 0.5; headP.add(tuft);
    }
    const beak = mk(K3D.geo('owl-beak', () => new T.ConeGeometry(0.025, 0.07, 5).rotateX(Math.PI)), toonM('#e0b25a'), { ink: INKO, inkW: 0.5 }); beak.position.set(0, -0.04, 0.2); beak.rotation.x = -0.4; headP.add(beak);
    // the laurel collar
    const leafG = K3D.geo('owl-leaf', () => { const s = new T.SphereGeometry(0.03, 6, 4); s.scale(0.6, 1, 0.3); return s; });
    const lm = toonM('#5fa84a');
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, l = new T.Mesh(leafG, lm); l.position.set(Math.sin(a) * 0.16, 0.4, Math.cos(a) * 0.15); l.rotation.set(0.5, a, 0.6); body.add(l); }
    // wings (pivot at the shoulder), tail, feet
    const wingGeo = K3D.geo('owl-wing', () => {
      const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.16, 0.06, 0.42, -0.02); s.lineTo(0.38, -0.08); s.lineTo(0.34, -0.06); s.lineTo(0.3, -0.13); s.lineTo(0.24, -0.1); s.lineTo(0.18, -0.16); s.quadraticCurveTo(0.06, -0.14, 0, -0.06); s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 });
    });
    const wings = [];
    for (const sx of [-1, 1]) {
      const p = new T.Group(); p.position.set(sx * 0.18, 0.42, -0.02); body.add(p);
      const w = mk(wingGeo, wingM, { ink: INKO, inkW: 0.6 }); w.scale.set(sx, 1, 1); p.add(w);
      wings.push({ p, sx });
    }
    const tail = mk(K3D.geo('owl-tail', () => new T.ConeGeometry(0.09, 0.18, 6).rotateX(-Math.PI / 2 - 0.6)), greyD); tail.position.set(0, 0.12, -0.17); body.add(tail);
    const feet = [];
    for (const sx of [-1, 1]) { const f = mk(K3D.geo('owl-foot', () => new T.ConeGeometry(0.03, 0.08, 4)), toonM('#c8a050'), { ink: INKO, inkW: 0.4 }); f.position.set(sx * 0.07, 0.03, 0.06); f.rotation.x = Math.PI; body.add(f); feet.push(f); }
    g.userData.live = true;
    const st = { blink: 1, look: 0, lookT: 0, flap: 0 };
    g.userData.owl = st;
    g.pose = function (name, t, dt, o = {}) {
      st.blink -= dt; st.lookT -= dt;
      if (st.lookT <= 0) { st.lookT = 0.8 + rnd() * 2; st.look = o.lookAt != null ? o.lookAt : (rnd() - 0.5) * 2.2; }
      const blink = st.blink < 0.12;
      if (st.blink < 0) st.blink = 2 + rnd() * 3;
      for (const l of eyes) l.scale.y = blink ? 1 : 0.01;
      headP.rotation.y += ((o.lookAt != null ? o.lookAt : st.look) - headP.rotation.y) * Math.min(1, dt * 6);
      headP.rotation.z = Math.sin(t * 0.7) * 0.08;
      let wa = 0, bodyTilt = 0, legs = 1;
      const folded = name === 'perch' || name === 'point';
      if (name === 'takeoff' || name === 'fly' || name === 'drop') { st.flap += dt * (name === 'takeoff' ? 16 : 11); wa = Math.sin(st.flap) * 1.0; bodyTilt = 0.5; legs = name === 'drop' ? 1.6 : 0.4; }
      else if (name === 'glide') { wa = 0.12 + Math.sin(t * 1.5) * 0.05; bodyTilt = 0.6; legs = 0.3; }
      for (const w of wings) {
        if (name === 'point' && w.sx > 0) w.p.rotation.set(0, -0.7, 0.15 + Math.sin(t * 2) * 0.08);
        else if (folded) w.p.rotation.set(0.05, 0, -w.sx * (Math.PI / 2 - 0.12));
        else w.p.rotation.set(0, w.sx * 0.15, w.sx * wa);
      }
      body.rotation.x = bodyTilt;
      for (const f of feet) f.scale.set(1, legs, 1);
    };
    return g;
  };

  /* ---------- a bronze brazier on a tripod ---------- */
  O.brazier = function (o = {}) {
    const g = new T.Group(), br = toonM(O.C.bronze), brD = toonM(O.C.bronzeD);
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2, leg = mk(K3D.geo('oly-bLeg', () => new T.CylinderGeometry(0.03, 0.04, 0.95, 6).translate(0, 0.47, 0)), brD);
      leg.position.set(Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2); leg.rotation.set(Math.cos(a) * -0.22, 0, Math.sin(a) * 0.22); g.add(leg);
      const foot = mk(K3D.geo('oly-bFoot', () => new T.SphereGeometry(0.05, 8, 6)), brD); foot.position.set(Math.sin(a) * 0.2, 0.03, Math.cos(a) * 0.2); g.add(foot);
    }
    const bowl = mk(K3D.geo('oly-bBowl', () => new T.LatheGeometry([[0.02, 0], [0.2, 0.02], [0.34, 0.14], [0.38, 0.24], [0.4, 0.26]].map(([x, y]) => new T.Vector2(x, y)), 20)), M('bowl', () => K3D.toon(O.C.bronze, { side: T.DoubleSide })));
    bowl.position.y = 0.86; g.add(bowl);
    const rim = mk(K3D.geo('oly-bRim', () => new T.TorusGeometry(0.39, 0.03, 6, 24).rotateX(Math.PI / 2)), br); rim.position.y = 1.12; g.add(rim);
    const band = new T.Mesh(K3D.geo('oly-bBand', () => new T.CylinderGeometry(0.375, 0.35, 0.08, 24, 1, true)), M('bBand', () => K3D.toon('#ffffff', { map: O.keyBand('#5a3a16', '#d9a24e'), side: T.DoubleSide })));
    band.material.map.repeat.set(4, 1); band.position.y = 1.06; g.add(band);
    // the coals (glowing when lit), logs
    const coals = new T.Mesh(K3D.geo('oly-bCoal', () => new T.CircleGeometry(0.34, 18).rotateX(-Math.PI / 2)), M('coal', () => K3D.toon('#2a201a')));
    coals.position.y = 1.04; g.add(coals);
    for (let i = 0; i < 4; i++) { const lg = mk(K3D.geo('oly-bLog', () => new T.CylinderGeometry(0.035, 0.04, 0.5, 6)), toonM('#4a3424')); lg.position.set(rr(-0.08, 0.08), 1.08, rr(-0.08, 0.08)); lg.rotation.set(Math.PI / 2 + rr(-0.3, 0.3), i * 0.8, 0.2); g.add(lg); }
    g.userData.coals = coals; g.userData.top = 1.08;
    return g;
  };

  /* ---------- fire: a real flame (layered flickering tongues) and sparks ----------
     O.flame(size) -> Group with .set(on, t, k) (k 0..1 how big). Small and crisp: the core is only just over 1.0, so
     bloom (when a level turns it on) gives a faint halo, never a blob. */
  O.flame = function (size = 1) {
    const g = new T.Group();
    const geo = K3D.geo('oly-flameTongue', () => {
      const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new T.Vector2(Math.sin(Math.pow(u, 0.6) * Math.PI) * (1 - u) * 0.5 + 0.001, u)); }
      return new T.LatheGeometry(pts, 10);
    });
    const outer = K3D.flat(K3D.hot('#ff8a2a', 1.0), { transparent: true, opacity: 0.88, depthWrite: false });
    const mid = K3D.flat(K3D.hot('#ffb648', 1.05), { transparent: true, opacity: 0.92, depthWrite: false });
    const core = K3D.flat(K3D.hot('#fff0b0', 1.25), {});
    const tongues = [];
    const add = (mat, s, x, z, ph) => { const m = new T.Mesh(geo, mat); m.position.set(x, 0, z); m.renderOrder = 12; g.add(m); tongues.push({ m, s, ph, x, z }); };
    add(outer, [0.36, 0.95], 0, 0, 0); add(outer, [0.22, 0.6], 0.09, 0.05, 1.7); add(outer, [0.22, 0.55], -0.08, -0.04, 3.1);
    add(mid, [0.24, 0.66], 0, 0.01, 0.8); add(mid, [0.14, 0.42], 0.06, -0.05, 2.4);
    add(core, [0.12, 0.34], 0, 0.02, 1.3);
    g.scale.setScalar(size);
    // sparks: a few small points rising
    const sparkM = K3D.flat(K3D.hot('#ffc060', 1.1), {});
    const sparks = [];
    for (let i = 0; i < 6; i++) { const s = new T.Mesh(K3D.geo('oly-spark', () => new T.SphereGeometry(0.018, 5, 4)), sparkM); g.add(s); sparks.push({ s, ph: rnd() * 10, sp: 0.6 + rnd() * 0.6 }); }
    g.set = function (on, t, k = 1) {
      g.visible = on && k > 0.01;
      if (!g.visible) return;
      for (const q of tongues) {
        const f = 1 + 0.18 * Math.sin(t * 13 + q.ph) + 0.1 * Math.sin(t * 23 + q.ph * 2);
        q.m.scale.set(q.s[0] * k * (1 + 0.08 * Math.sin(t * 17 + q.ph)), q.s[1] * k * f, q.s[0] * k);
        q.m.position.x = q.x * k + Math.sin(t * 7 + q.ph) * 0.02; q.m.rotation.z = Math.sin(t * 5 + q.ph) * 0.12;
      }
      for (const p of sparks) { const u = ((t * p.sp + p.ph) % 1.4) / 1.4; p.s.visible = k > 0.4; p.s.position.set(Math.sin(p.ph * 3 + u * 4) * 0.12, 0.3 + u * 1.1 * k, Math.cos(p.ph * 5 + u * 3) * 0.12); p.s.scale.setScalar(1 - u); }
    };
    return g;
  };

  return O;
})();
