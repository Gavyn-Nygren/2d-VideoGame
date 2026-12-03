/* Pip & Bo - 44-4 Hydra Marsh: the 3D marsh. Loaded on demand with the 3D kit. Display only: it reads the rules' state
   (G.mst) and never changes it.

   The Marsh of Lerna at the foot of Olympus, in gold late-afternoon light (part 1), the low sun through the temple's
   columns (part 2). Three busy layers in every shot:
     near    the plank road on its stilts (each plank its own, worn and mossy), reeds of four kinds that sway and part
             round the heroes and the necks, lily pads with flowers, duckweed that shows wakes, mud that remembers
             (footprints, strike craters filling slowly with water, skid marks, scorched rings where stumps were sealed)
     middle  the stilt village (huts on poles with reed roofs, ladders, washing, fish racks, nets, pots, boats, the
             schoolroom with a chalk hydra and a tally of heads, the owl shrine, warning signs painted with teeth, a meal
             left on a table, a dropped doll), the broken milestone where the road from Olympus ends, braziers, the
             clearing, the rising stones, the drowned temple (fluted columns, the porch and its carved gable, offerings
             on the steps, the fallen goddess with reeds growing from her hand, mosaic showing through the mud)
     far     reed beds and drowned trees in banks of mist, cypress islands, and Olympus with its temples above the cloud
   The camera: one shared camera, raised three-quarter view looking along the way, the gaze lifted so the far layer and
   the mountain are in the top of the picture; it pulls back to hold both heroes, every live head and every shadow.
   OLYHYDRA_SCENE.build(K, st)       once per scene
   OLYHYDRA_SCENE.update(K, st, dt)  every drawn frame
   OLYHYDRA_SCENE.camOverride = { eye, at, fov }   the look-shot tools hold the camera still with this */
'use strict';

const OLYHYDRA_SCENE = (function () {
  const T = K3D.T, O = OLYMPUS, HM = HYDRA_MARSH;
  const SC = { camOverride: null };
  const INK = '#2b2418';
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const rnd = () => O.rnd(), rr = (a, b) => a + rnd() * (b - a);
  const M = (k, f) => K3D.mat('ohs|' + k, f);
  const toon = (c, o) => M('t|' + c + (o ? JSON.stringify(o) : ''), () => K3D.toon(c, o));
  const mk = (geo, mat, o) => K3D.mesh(geo, mat, o || { ink: INK, inkW: 0.6 });
  const WY = -0.08; // the water's surface (mud tops are 0, planks 0.14)
  const TP = HM.TEMPLE, CL = HM.CLEAR;

  /* ======================= painted textures ======================= */
  const woodTex = () => K3D.paint('ohs-wood', 256, 64, (c, w, h) => {
    c.fillStyle = '#a07a4e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(${60 + rnd() * 30},${40 + rnd() * 20},20,${0.25 + rnd() * 0.3})`; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const y = rnd() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + rr(-6, 6), w * 0.6, y + rr(-6, 6), w, y + rr(-4, 4)); c.stroke(); }
    for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(60,40,20,0.5)'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 5, 3, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgba(30,20,10,0.4)'; c.fillRect(0, 0, w, 2); c.fillRect(0, h - 2, w, 2);
  }, { repeat: true });
  const thatchTex = () => K3D.paint('ohs-thatch', 256, 256, (c, w, h) => {
    c.fillStyle = '#b39a5c'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) {
      const y0 = row * 32;
      for (let i = 0; i < 90; i++) { const x = rnd() * w; c.strokeStyle = rnd() < 0.5 ? 'rgba(220,196,130,0.8)' : 'rgba(120,96,50,0.7)'; c.lineWidth = 1 + rnd() * 1.5; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + rr(-3, 3), y0 + 36); c.stroke(); }
      c.fillStyle = 'rgba(70,52,26,0.45)'; c.fillRect(0, y0 + 30, w, 4);
    }
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(90,120,50,0.35)'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 6 + rnd() * 14, 0, Math.PI * 2); c.fill(); }
  }, { repeat: true });
  // reed ends hanging from an eave: dense straws, ragged at the bottom (cut out with alphaTest)
  const fringeTex = () => K3D.paint('ohs-fringe', 512, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const x = rnd() * w, len = h * (0.55 + rnd() * 0.42), lw = 1.5 + rnd() * 2.5, k = rnd();
      c.strokeStyle = k < 0.35 ? `rgb(${150 + rnd() * 30},${118 + rnd() * 20},${66 + rnd() * 20})` : k < 0.75 ? `rgb(${178 + rnd() * 30},${146 + rnd() * 24},${86 + rnd() * 20})` : `rgb(${120 + rnd() * 20},${96 + rnd() * 16},${56 + rnd() * 14})`;
      c.lineWidth = lw; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (rnd() - 0.5) * 8, len); c.stroke();
    }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(40,28,12,0.55)'); g.addColorStop(0.3, 'rgba(40,28,12,0)'); c.fillStyle = g; c.globalCompositeOperation = 'source-atop'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }, { repeat: true });
  const weaveTex = () => K3D.paint('ohs-weave', 256, 256, (c, w, h) => {
    c.fillStyle = '#9a7c4a'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { const a = ((x + y) / 16) % 2; c.fillStyle = a ? '#c4a468' : '#ad8d55'; c.fillRect(x + 1, y + 1, a ? 14 : 6, a ? 6 : 14); c.fillStyle = 'rgba(60,40,20,0.3)'; c.fillRect(x, y + (a ? 7 : 0), 16, 1); }
    // water stain line at the bottom, a patch
    const g = c.createLinearGradient(0, h * 0.78, 0, h); g.addColorStop(0, 'rgba(60,70,40,0)'); g.addColorStop(1, 'rgba(60,70,40,0.55)'); c.fillStyle = g; c.fillRect(0, h * 0.78, w, h * 0.22);
  }, { repeat: true });
  const mudTex = () => K3D.paint('ohs-mud', 1024, 1024, (c, w0, h0) => {
    c.scale(w0 / 512, h0 / 512); const w = 512, h = 512;
    c.fillStyle = '#6e5738'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 40; c.fillStyle = rnd() < 0.5 ? `rgba(70,52,32,${0.2 + rnd() * 0.3})` : `rgba(150,124,84,${0.12 + rnd() * 0.2})`; c.beginPath(); c.ellipse(x, y, r, r * rr(0.4, 1), rnd() * 3, 0, Math.PI * 2); c.fill(); }
    // wet puddles (sky in them), reed bits, pebbles, cracked dry patches
    for (let i = 0; i < 4; i++) { const x = rnd() * w, y = rnd() * h, r = 16 + rnd() * 30; c.fillStyle = 'rgba(78,68,52,0.6)'; c.beginPath(); c.ellipse(x, y, r, r * 0.6, rnd() * 3, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(190,200,200,0.3)'; c.beginPath(); c.ellipse(x - r * 0.2, y - r * 0.15, r * 0.5, r * 0.16, 0.2, 0, Math.PI * 2); c.fill(); }
    // drying cracks, a few green weed patches, old reed litter in drifts
    // weed patches as clumps of little leaves thinning out at the edge, not flat discs (same rnd draws as before; the clumps use their own stream)
    { let sd = 4413; const lr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 10; i++) {
        const gr = 80 + rnd() * 30, gg = 110 + rnd() * 30, x = rnd() * w, y = rnd() * h, rx = 12 + rnd() * 30, ry = 6 + rnd() * 14, ro = rnd() * 3, cs = Math.cos(ro), sn = Math.sin(ro);
        c.fillStyle = `rgba(${gr | 0},${gg | 0},50,0.1)`; c.beginPath(); c.ellipse(x, y, rx * 0.7, ry * 0.7, ro, 0, Math.PI * 2); c.fill();
        for (let j = 0, n = Math.round(rx * ry * 0.9); j < n; j++) {
          const a = lr() * 6.28, d = Math.sqrt(lr()) * 1.15, u = Math.cos(a) * d * rx, v = Math.sin(a) * d * ry;
          if (lr() > 1.25 - d) continue;
          const t = lr(), r = Math.round(gr * (0.75 + t * 0.4)), gn = Math.round(gg * (0.8 + t * 0.35));
          c.fillStyle = `rgba(${r},${gn},${Math.round(44 + t * 20)},${(0.45 + lr() * 0.35).toFixed(2)})`;
          c.beginPath(); c.ellipse(x + u * cs - v * sn, y + u * sn + v * cs, 0.8 + lr() * 1.6, 0.6 + lr() * 1.0, lr() * 3, 0, Math.PI * 2); c.fill();
        }
      } }
    for (let i = 0; i < 120; i++) { c.strokeStyle = `rgba(200,180,120,${0.3 + rnd() * 0.4})`; c.lineWidth = 1; c.beginPath(); const x = rnd() * w, y = rnd() * h, a = rnd() * 6; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); }
    for (let i = 0; i < 80; i++) { c.fillStyle = rnd() < 0.5 ? '#8a8070' : '#5a5040'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 0, Math.PI * 2); c.fill(); }
    for (let k = 0; k < 4; k++) { const cx = rnd() * w, cy = rnd() * h; c.strokeStyle = 'rgba(60,44,26,0.5)'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(cx, cy); let x = cx, y = cy; for (let j = 0; j < 4; j++) { x += rr(-14, 14); y += rr(-14, 14); c.lineTo(x, y); } c.stroke(); } }
  }, { repeat: true });
  const decalTex = (kind) => K3D.paint('ohs-decal|' + kind, 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    if (kind === 'crater') {
      const g = c.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(40,30,20,0.95)'); g.addColorStop(0.55, 'rgba(56,42,26,0.85)'); g.addColorStop(0.75, 'rgba(120,96,64,0.75)'); g.addColorStop(1, 'rgba(120,96,64,0)');
      c.fillStyle = g; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, r = 40 + rnd() * 20; c.fillStyle = 'rgba(80,60,36,0.8)'; c.beginPath(); c.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 3 + rnd() * 5, 0, Math.PI * 2); c.fill(); }
    } else if (kind === 'water') {
      const g = c.createRadialGradient(60, 60, 4, 64, 64, 40); g.addColorStop(0, 'rgba(150,170,170,0.9)'); g.addColorStop(0.8, 'rgba(80,96,96,0.8)'); g.addColorStop(1, 'rgba(80,96,96,0)'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 40, 0, Math.PI * 2); c.fill();
    } else if (kind === 'scorch') {
      const g = c.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, 'rgba(20,16,14,0.9)'); g.addColorStop(0.6, 'rgba(30,24,20,0.75)'); g.addColorStop(1, 'rgba(40,30,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(255,140,60,0.5)'; c.fillRect(30 + rnd() * 68, 30 + rnd() * 68, 2, 2); }
    } else if (kind === 'skid') {
      c.fillStyle = 'rgba(50,38,24,0.75)'; for (const x of [44, 84]) { c.beginPath(); c.ellipse(x, 64, 12, 60, 0, 0, Math.PI * 2); c.fill(); }
    } else if (kind === 'foot') {
      c.fillStyle = 'rgba(46,34,20,0.7)'; c.beginPath(); c.ellipse(64, 70, 30, 46, 0, 0, Math.PI * 2); c.fill(); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(40 + i * 24, 22, 10, 0, Math.PI * 2); c.fill(); }
    } else if (kind === 'scuff') {
      c.strokeStyle = 'rgba(255,255,240,0.7)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); const a = rnd() * 6.28; c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); c.stroke(); }
    } else if (kind === 'ash') {
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${30 + rnd() * 40},${26 + rnd() * 30},${24},${0.5 + rnd() * 0.4})`; c.beginPath(); c.arc(64 + rr(-50, 50), 64 + rr(-30, 30), 2 + rnd() * 6, 0, Math.PI * 2); c.fill(); }
    } else if (kind === 'lily') {
      c.fillStyle = '#4f8a3a'; c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 60, 0.25, Math.PI * 2 - 0.05); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(30,70,30,0.6)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.66; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); }
      c.fillStyle = 'rgba(180,220,120,0.3)'; c.beginPath(); c.ellipse(52, 50, 24, 12, -0.6, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#2a5a24'; c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 59, 0.25, Math.PI * 2 - 0.05); c.stroke();
    }
  });

  /* ======================= the bridge logs' bark and cut ends ======================= */
  function logBarkM(i) {
    return M('logBark|' + (i % 2), () => K3D.toon(i % 2 ? '#e0d0b8' : '#c8b498', { map: K3D.paint('ohs-logBark', 64, 256, (c, w, h) => {
      let sd = 4407; const lr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#7a6046'; c.fillRect(0, 0, w, h);
      // long plates of bark between dark fissures that run the length of the log
      for (let i = 0; i < 26; i++) { const x = lr() * w, y0 = lr() * h, L = 40 + lr() * 140; c.strokeStyle = `rgba(42,30,20,${0.45 + lr() * 0.4})`; c.lineWidth = 1 + lr() * 2.2; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + (lr() - 0.5) * 6, y0 + L * 0.33, x + (lr() - 0.5) * 6, y0 + L * 0.66, x + (lr() - 0.5) * 5, y0 + L); c.stroke(); for (const k of [-w, w]) { c.beginPath(); c.moveTo(x + k, y0); c.lineTo(x + k, y0 + L); c.stroke(); } }
      for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(190,160,120,${0.12 + lr() * 0.15})`; c.lineWidth = 1; const x = lr() * w, y = lr() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (lr() - 0.5) * 2, y + 8 + lr() * 24); c.stroke(); }
      // knots, and moss and wet along one side
      for (let i = 0; i < 4; i++) { const x = lr() * w, y = lr() * h; c.fillStyle = 'rgba(40,28,18,0.7)'; c.beginPath(); c.ellipse(x, y, 3 + lr() * 2, 5 + lr() * 4, 0, 0, 6.28); c.fill(); c.strokeStyle = 'rgba(150,120,80,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 6, 9, 0, 0, 6.28); c.stroke(); }
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(70,96,40,0.45)'); g.addColorStop(0.25, 'rgba(70,96,40,0)'); g.addColorStop(0.8, 'rgba(70,96,40,0)'); g.addColorStop(1, 'rgba(70,96,40,0.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, { repeat: true }) }));
  }
  function logEndM() {
    return M('logEnd', () => K3D.toon('#ffffff', { map: K3D.paint('ohs-logEnd', 128, 128, (c, w, h) => {
      let sd = 4409; const lr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#4a3624'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c8a474'; c.beginPath(); c.arc(64, 64, 56, 0, 6.28); c.fill();
      for (let r = 6; r < 56; r += 3 + lr() * 3) { c.strokeStyle = `rgba(120,86,52,${0.35 + lr() * 0.35})`; c.lineWidth = 1 + lr(); c.beginPath(); c.ellipse(64 + (lr() - 0.5) * 2, 64 + (lr() - 0.5) * 2, r, r * 0.97, 0, 0, 6.28); c.stroke(); }
      c.strokeStyle = 'rgba(70,48,30,0.7)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = lr() * 6.28; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); c.stroke(); }
      const g = c.createRadialGradient(64, 64, 30, 64, 64, 58); g.addColorStop(0, 'rgba(60,44,28,0)'); g.addColorStop(1, 'rgba(60,44,28,0.55)'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 57, 0, 6.28); c.fill();
    }) }));
  }

  /* ======================= a plant builder (merged clumps with vertex colours) ======================= */
  function PB() {
    const b = { pos: [], nor: [], col: [], idx: [] };
    b.v = (x, y, z, nx, ny, nz, c) => { b.pos.push(x, y, z); b.nor.push(nx, ny, nz); b.col.push(c.r, c.g, c.b); return b.pos.length / 3 - 1; };
    // a tapered, bending blade from (x, 0, z), leaning (lx, lz), height h, width w
    b.blade = (x, z, h, w, lx, lz, c0, c1, seg = 5, y0 = 0) => {
      const ax = -lz, az = lx, al = Math.hypot(ax, az) || 1, sx = ax / al, sz = az / al, first = b.pos.length / 3;
      for (let i = 0; i <= seg; i++) {
        const u = i / seg, bend = u * u, px = x + lx * bend * Math.abs(h), pz = z + lz * bend * Math.abs(h), py = y0 + h * (u - bend * 0.12 * Math.hypot(lx, lz)), ww = w * (1 - u * 0.92);
        const c = c0.clone().lerp(c1, u);
        b.v(px - sx * ww, py, pz - sz * ww, lx * 0.4, 0.9, lz * 0.4, c); b.v(px + sx * ww, py, pz + sz * ww, lx * 0.4, 0.9, lz * 0.4, c);
      }
      for (let i = 0; i < seg; i++) { const a = first + i * 2; b.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    };
    // a round thing (a cattail's head, a bud, a plume): a little cylinder
    b.cyl = (x, y, z, r, h, c, n = 6, r2) => {
      const first = b.pos.length / 3;
      for (let i = 0; i <= 1; i++) for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, rad = i ? (r2 != null ? r2 : r) : r; b.v(x + Math.sin(a) * rad, y + h * i, z + Math.cos(a) * rad, Math.sin(a), 0.3, Math.cos(a), c); }
      for (let j = 0; j < n; j++) { const a = first + j, bb = first + (j + 1) % n, c2 = a + n, d = bb + n; b.idx.push(a, bb, c2, bb, d, c2); }
      const top = b.v(x, y + h + r * 0.6, z, 0, 1, 0, c); for (let j = 0; j < n; j++) b.idx.push(first + n + j, first + n + (j + 1) % n, top);
    };
    b.geo = () => {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b.col, 3)); g.setIndex(b.idx);
      g.computeBoundingSphere(); return g;
    };
    return b;
  }
  const C3 = h => new T.Color(h);
  const plantGeos = {};
  function plantGeo(kind) {
    if (plantGeos[kind]) return plantGeos[kind];
    const b = PB();
    const gB = C3('#3f6a2e'), gT = C3('#a7c06a'), dry = C3('#a38f5a'), dryT = C3('#d8c890');
    if (kind === 'reed') {
      // phragmites: tall thin leaves up a stem and a feathery plume
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.2, l = 0.12 + i * 0.03; b.blade(Math.sin(a) * 0.06, Math.cos(a) * 0.06, 2.4 + (i % 3) * 0.35, 0.035, Math.sin(a) * l, Math.cos(a) * l, gB, gT); }
      b.cyl(0.02, 0, 0.0, 0.016, 2.8, C3('#6f8a4a'), 4, 0.01);
      // the plume: a nodding spray of fine soft threads off a short stalk, brown-mauve darkening to the tips' sheen
      b.cyl(0.05, 2.5, 0.02, 0.009, 0.46, C3('#8a7a58'), 3, 0.004);
      for (let j = 0; j < 8; j++) { const aa = j * 2.4, l = 0.3 + (j % 3) * 0.12; b.blade(0.05 + Math.sin(aa) * 0.012, 0.02 + Math.cos(aa) * 0.012, 0.36 - (j % 3) * 0.06, 0.03, Math.sin(aa) * l * 0.6 + 0.55, Math.cos(aa) * l * 0.6, C3('#6e5a52'), C3('#c6b09c'), 2, 2.6 + j * 0.04); }
      b.cyl(-0.08, 2.2, 0.05, 0.012, 2.3 - 2.2, C3('#6f8a4a'), 4, 0.01);
    } else if (kind === 'cattail') {
      for (let i = 0; i < 6; i++) { const a = i * 1.05, l = 0.08 + (i % 2) * 0.1; b.blade(Math.sin(a) * 0.05, Math.cos(a) * 0.05, 1.5 + (i % 3) * 0.25, 0.04, Math.sin(a) * l, Math.cos(a) * l, gB, C3('#8ab05a')); }
      for (let k = 0; k < 2; k++) { const x = k ? 0.08 : -0.04, z = k ? -0.03 : 0.05, hh = k ? 1.55 : 1.8; b.cyl(x, 0, z, 0.012, hh, C3('#6a8a46'), 4); b.cyl(x, hh - 0.05, z, 0.045, 0.3, C3('#6a4426'), 7); b.cyl(x, hh + 0.25, z, 0.008, 0.18, C3('#8a7a50'), 3); }
    } else if (kind === 'sedge') {
      for (let i = 0; i < 9; i++) { const a = i * 0.7, l = 0.3 + (i % 3) * 0.15; b.blade(0, 0, 0.6 + (i % 4) * 0.12, 0.03, Math.sin(a) * l, Math.cos(a) * l, i % 4 ? gB : dry, i % 4 ? C3('#b8cf72') : dryT, 4); }
    } else if (kind === 'iris') {
      for (let i = 0; i < 5; i++) { const a = i * 1.25, l = 0.08; b.blade(0, 0, 0.8 + (i % 2) * 0.2, 0.05, Math.sin(a) * l, Math.cos(a) * l, C3('#3d6e3a'), C3('#7aa86a'), 4); }
      b.cyl(0.03, 0, 0, 0.01, 0.95, C3('#4a7a40'), 3); b.cyl(0.03, 0.92, 0, 0.07, 0.08, C3('#f2c83a'), 6, 0.11); b.cyl(0.03, 0.98, 0, 0.03, 0.06, C3('#e8a020'), 5);
    } else if (kind === 'dry') {
      // broken old stems, pale and bent (the winter's reeds still standing)
      for (let i = 0; i < 6; i++) { const a = i * 1.1, l = 0.25 + (i % 3) * 0.2; b.blade(Math.sin(a) * 0.06, Math.cos(a) * 0.06, 1.2 + (i % 3) * 0.3, 0.022, Math.sin(a) * l, Math.cos(a) * l, dry, dryT, 3); }
    } else if (kind === 'loose') {
      // purple loosestrife: narrow leaves and three tall spikes of magenta flowers
      for (let i = 0; i < 7; i++) { const a = i * 0.9, l = 0.18; b.blade(Math.sin(a) * 0.04, Math.cos(a) * 0.04, 0.55 + (i % 3) * 0.12, 0.03, Math.sin(a) * l, Math.cos(a) * l, gB, C3('#8fb05a'), 3); }
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1, x = Math.sin(a) * 0.07, z = Math.cos(a) * 0.07, hh = 0.85 + k * 0.14;
        b.cyl(x, 0, z, 0.01, hh, C3('#5f7f3e'), 4);
        // the spike: a slim core crowded with little flowers in whorls, buds at the tip
        b.cyl(x, hh - 0.05, z, 0.022, 0.46, C3('#8a3a62'), 5, 0.005);
        for (let j = 0; j < 13; j++) {
          const u = j / 13, yy = hh - 0.04 + u * 0.42, rad = 0.02 * (1 - u * 0.6), aa = a + j * 2.4;
          for (let q = 0; q < 3; q++) { const a3 = aa + q * 2.09, c0 = C3(u > 0.75 ? '#b84a84' : (j + q) % 2 ? '#c4458a' : '#d466a0'); b.blade(x + Math.sin(a3) * rad, z + Math.cos(a3) * rad, 0.05 * (1 - u * 0.45), 0.03 * (1 - u * 0.5), Math.sin(a3) * 1.3, Math.cos(a3) * 1.3, c0, C3(u > 0.75 ? '#d47aa8' : '#f0a4cc'), 1, yy); }
        }
        for (let j = 0; j < 3; j++) { const aa = a + j * 2; b.blade(x, z, 0.12, 0.018, Math.sin(aa) * 0.8, Math.cos(aa) * 0.8, gB, gT, 2, hh * (0.45 + j * 0.15)); }
      }
    } else if (kind === 'papyrus') {
      // papyrus: tall three-sided stems, each crowned with a starburst of fine threads
      for (let k = 0; k < 5; k++) {
        const a = k * 1.26 + 0.3, x = Math.sin(a) * 0.09 * (k % 2 + 0.4), z = Math.cos(a) * 0.09 * (k % 2 + 0.4), hh = 1.7 + (k % 3) * 0.3, lx = Math.sin(a) * 0.06, lz = Math.cos(a) * 0.06;
        b.cyl(x, 0, z, 0.022, hh, C3('#5c8a3a'), 3, 0.012);
        const tx = x + lx * hh * 0.5, tz = z + lz * hh * 0.5;
        for (let j = 0; j < 12; j++) { const aa = j / 12 * 6.28 + k, up = j % 2; b.blade(tx, tz, up ? 0.34 : -0.3, 0.014, Math.sin(aa) * (up ? 1.6 : 1.2), Math.cos(aa) * (up ? 1.6 : 1.2), C3('#7aa64a'), C3(up ? '#c8d47a' : '#a8b860'), 2, hh); }
        b.cyl(tx, hh - 0.04, tz, 0.035, 0.06, C3('#8a7a44'), 5);
      }
      for (let i = 0; i < 4; i++) { const a = i * 1.6; b.blade(0, 0, 0.35, 0.03, Math.sin(a) * 0.4, Math.cos(a) * 0.4, C3('#7a6a3a'), C3('#a89858'), 3); }
    } else if (kind === 'grass') {
      // a tussock's fine grass: arching blades, green and straw
      for (let i = 0; i < 16; i++) { const a = i * 0.39 + (i % 3) * 0.2, l = 0.45 + (i % 4) * 0.18; b.blade(Math.sin(a) * 0.05, Math.cos(a) * 0.05, 0.5 + (i % 5) * 0.08, 0.016, Math.sin(a) * l, Math.cos(a) * l, i % 3 ? C3('#5f8a3a') : dry, i % 3 ? C3('#b4c870') : dryT, 4); }
    } else if (kind === 'horse') {
      // horsetail: jointed stems with dark rings and whorls of needles
      for (let k = 0; k < 5; k++) {
        const a = k * 1.3, x = Math.sin(a) * 0.12 * (k % 3) / 2, z = Math.cos(a) * 0.12 * (k % 3) / 2, hh = 0.45 + (k % 3) * 0.1;
        for (let s = 0; s < 3; s++) { b.cyl(x, s * hh / 3, z, 0.014, hh / 3 - 0.018, C3('#6f9a4a'), 3); b.cyl(x, (s + 1) * hh / 3 - 0.018, z, 0.017, 0.018, C3('#2e3a22'), 3); }
        for (let s = 1; s < 3; s++) for (let j = 0; j < 4; j++) { const aa = j * 1.57 + s; b.blade(x, z, 0.09, 0.009, Math.sin(aa) * 2.2, Math.cos(aa) * 2.2, C3('#6f9a4a'), C3('#9ab86a'), 2, s * hh / 3); }
      }
    } else if (kind === 'marigold') {
      // marsh marigold: low round leaves and gold cups
      for (let i = 0; i < 8; i++) { const a = i * 0.8, l = 0.9; b.blade(Math.sin(a) * 0.03, Math.cos(a) * 0.03, 0.2, 0.075, Math.sin(a) * l, Math.cos(a) * l, C3('#3f6a2e'), C3('#5f8a3e'), 3); }
      for (let k = 0; k < 4; k++) { const a = k * 1.7, x = Math.sin(a) * 0.1, z = Math.cos(a) * 0.1; b.cyl(x, 0, z, 0.008, 0.24, C3('#5f7f3e'), 3); b.cyl(x, 0.24, z, 0.018, 0.045, C3('#f2c22a'), 6, 0.055); b.cyl(x, 0.25, z, 0.012, 0.03, C3('#e08a1a'), 5); }
    }
    return (plantGeos[kind] = b.geo());
  }
  // one material per plant kind: toon, vertex colours, the wind, normals that never flip (lit evenly both sides)
  function plantMat(kind, h) {
    return M('plant|' + kind, () => {
      const m = K3D.toon('#ffffff', { side: T.DoubleSide });
      m.vertexColors = true;
      O.sway(m, SC.wind, { h, amp: kind === 'reed' || kind === 'papyrus' ? 0.22 : kind === 'sedge' || kind === 'grass' ? 0.06 : kind === 'marigold' || kind === 'horse' ? 0.04 : 0.12, part: kind === 'sedge' || kind === 'grass' ? 0.4 : 0.9 });
      const pre = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        pre(sh, r);
        sh.uniforms.uCut = SC.cutU.uCut; sh.uniforms.uCutR = SC.cutU.uCutR;
        sh.vertexShader = sh.vertexShader.replace('uniform vec4 uPush[8];', 'uniform vec4 uPush[8]; uniform vec4 uCut; uniform float uCutR;')
          .replace('float k = clamp(', `{
              vec2 a = uCut.xy, bb = uCut.zw, ab = bb - a; float tt = clamp(dot(wp.xz - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
              float dl = length(wp.xz - (a + ab * tt));
              float cut = smoothstep(uCutR * 0.45, uCutR, dl) * 0.85 + 0.15; if (tt > 0.97) cut = 1.0;
              transformed.y *= cut;
            }
            float k = clamp(`);
        sh.fragmentShader = sh.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;');
      };
      m.customProgramCacheKey = () => 'ohplant' + kind;
      return m;
    });
  }

  /* ======================= the water ======================= */
  function water(K) {
    const u = SC.waterU = { uT: { value: 0 }, uDeep: { value: C3('#3d5644') }, uShallow: { value: C3('#617552') }, uSky: { value: C3('#b0c0ba') }, uWeed: { value: C3('#74903a') },
      uSunDir: { value: V(-0.55, 0.62, 0.55).normalize() }, uSunCol: { value: C3('#fff0c8') }, uRings: { value: Array.from({ length: 12 }, () => new T.Vector4(0, 0, -99, 0)) }, uRain: { value: 0 },
      // the marsh floor under the water: where the reeds stand (r), duckweed rafts (g), mud banks breaking the surface (b); painted by the detail pass
      uBed: { value: (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })() }, uBedBox: { value: new T.Vector4(0, 0, 1, 1) },
      uPeat: { value: C3('#4e4a2e') }, uMud: { value: C3('#5c4a30') }, uDuck: { value: C3('#86a83a') }, uScum: { value: C3('#b0b088') } };
    const m = K3D.toon('#ffffff');
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWW; uniform float uT, uRain; uniform vec3 uDeep, uShallow, uSky, uWeed, uSunDir, uSunCol, uPeat, uMud, uDuck, uScum; uniform vec4 uRings[12], uBedBox; uniform sampler2D uBed;
        float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += nz(p) * a; p = p * 2.03 + 1.7; a *= 0.5; } return s; }
        // little round leaves, one per cell at a random spot (fading to their average where they get too small to see)
        float leaves(vec2 p, float k) { vec2 q = p * k, c = floor(q), f = fract(q); vec2 o = vec2(hh(c), hh(c + 7.1)) * 0.56 + 0.22; float r = 0.2 + 0.14 * hh(c + 3.3);
          float d = smoothstep(r + 0.06, r - 0.04, length(f - o)); return mix(d, 0.32, clamp(fwidth(q.x) * 1.6, 0.0, 1.0)); }`)
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
          vec2 wp2 = vWW.xz;
          vec3 Vd = normalize(cameraPosition - vWW);
          float weed = smoothstep(0.56, 0.64, fbm(wp2 * 0.09 + 3.1)) * (1.0 - smoothstep(0.0, 1.0, uRain));
          vec2 gr = vec2(sin(wp2.x * 1.7 + uT * 1.1 + sin(wp2.y * 0.9)), sin(wp2.y * 1.9 - uT * 0.9 + sin(wp2.x * 1.1))) * 0.04
                  + (vec2(fbm(wp2 * 0.6 + uT * 0.05), fbm(wp2 * 0.6 - uT * 0.06 + 7.0)) - 0.5) * 0.22;
          float ring = 0.0;
          for (int i = 0; i < 12; i++) {
            vec4 r = uRings[i]; float age = uT - r.z; if (age < 0.0 || age > 4.0) continue;
            float d = length(wp2 - r.xy), rad = age * 2.0 + 0.2, w = exp(-pow((d - rad) * 3.2, 2.0)) * exp(-age * 1.1) * r.w;
            ring += w; gr += normalize(wp2 - r.xy + 1e-4) * w * 0.5;
          }
          vec3 Nw = normalize(vec3(gr.x, 1.0, gr.y));
          float fres = pow(1.0 - max(dot(Nw, Vd), 0.0), 2.5);
          vec3 wc = mix(uDeep, uShallow, fbm(wp2 * 0.05) * 0.8);
          // where the reed beds stand thick the water lies in their shade (the same field the reeds grow by)
          float bed = 0.5 + 0.3 * sin(wp2.x * 0.21 + wp2.y * 0.13) * cos(wp2.y * 0.17 - wp2.x * 0.07) + 0.2 * sin(wp2.x * 0.53 + 1.3) * sin(wp2.y * 0.41);
          float shade = smoothstep(0.38, 0.62, bed) * (0.6 + 0.4 * fbm(wp2 * 0.7));
          wc = mix(wc, uSky, clamp(0.1 + fres * 0.6, 0.0, 0.5) * (1.0 - shade * 0.55));
          wc *= 1.0 - shade * 0.28;
          wc = mix(wc, uWeed * (0.74 + 0.4 * leaves(wp2, 9.0)) * (0.82 + 0.3 * fbm(wp2 * 1.3)), weed * 0.9);
          // the reed beds stand in peaty shallows: brown-olive water, mud showing through where they're thickest,
          // a pale scum line at their edge; duckweed rafts along the boardwalk and round the posts; mud banks
          vec2 buv = (wp2 - uBedBox.xy) / uBedBox.zw;
          vec4 bm = (buv.x > 0.0 && buv.x < 1.0 && buv.y > 0.0 && buv.y < 1.0) ? texture2D(uBed, buv) : vec4(0.0);
          float bn1 = fbm(wp2 * 0.8 + 11.0), bn2 = fbm(wp2 * 3.3 + 5.0), bed2 = bm.r + (bn1 - 0.5) * 0.55;
          float peat = smoothstep(0.14, 0.5, bed2), mudUp = smoothstep(0.56, 0.84, max(bm.r * 0.85 + (bn2 - 0.5) * 0.45, bm.b + (bn2 - 0.5) * 0.5));
          wc = mix(wc, mix(uPeat, uPeat * 1.3, bn2) * (1.0 - shade * 0.12), peat * 0.86);
          wc = mix(wc, uMud * (0.78 + 0.42 * bn2), mudUp * 0.92);
          float scum = exp(-pow((bed2 - 0.17) * 13.0, 2.0)) * (0.5 + 0.5 * bn2);
          wc = mix(wc, uScum, scum * 0.32);
          float dk = leaves(wp2 + 3.0, 13.0), duck = smoothstep(0.28, 0.62, bm.g + (bn2 - 0.5) * 0.5);
          wc = mix(wc, uDuck * (0.66 + 0.5 * dk), duck * (0.72 + 0.26 * dk));
          float dull = max(max(mudUp, duck), peat * 0.6);
          wc += ring * 0.12;
          vec4 diffuseColor = vec4(wc, opacity);`)
        .replace('#include <opaque_fragment>', `
          outgoingLight += uSunCol * pow(max(dot(reflect(-Vd, Nw), uSunDir), 0.0), 160.0) * 0.32 * (1.0 - weed) * (1.0 - dull);
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'ohwater';
    const w = new T.Mesh(new T.PlaneGeometry(1800, 1800, 1, 1).rotateX(-Math.PI / 2), m);
    w.position.set(0, WY, -200); w.receiveShadow = true; w.userData.live = true;
    K.add(w);
    SC.ringI = 0;
    SC.ring = (x, z, amp = 1) => { const r = u.uRings.value[SC.ringI++ % 12]; r.set(x, z, SC.t, amp); };
    return w;
  }

  /* ======================= the walkable things ======================= */
  const solidsAll = HM.solids();
  const walkable = (x, z, m = 0) => {
    for (const s of solidsAll) {
      if (s.kind === 'water') continue;
      const c = Math.cos(s.rot || 0), sn = Math.sin(s.rot || 0), dx = x - s.x, dz = z - s.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
      if (Math.abs(lx) < s.w / 2 + m && Math.abs(lz) < s.d / 2 + m) return true;
    }
    return false;
  };
  const inArena = (x, z, m = 0) => Math.hypot(x - CL.x, z - CL.z) < CL.r + m || Math.hypot(x - TP.x, z - TP.z) < TP.r + 1.2 + m;

  function road(K, g) {
    // planks across the way, each its own (instanced): worn, some mossy, a few nails
    const wood = M('plank', () => K3D.toon('#ffffff', { map: woodTex() }));
    const geo = new T.BoxGeometry(HM.ROAD_W, 0.08, 0.27);
    const list = [];
    const breaks = [0, ...HM.cuts.flatMap(c => [c.s0, c.s1]), HM.roadLen];
    for (let i = 0; i < breaks.length; i += 2) for (let s = breaks[i] + 0.15; s < breaks[i + 1] - 0.1; s += 0.31) list.push({ s, r: HM.roadAt(s) });
    // the squares at the bends get planks too
    for (let i = 1; i < HM.road.length - 1; i++) { const [x, z] = HM.road[i]; for (let k = -4; k <= 4; k++) list.push({ s: -1, r: { x, z, dx: 0, dz: -1 }, off: k * 0.31, sq: true }); }
    const im = new T.InstancedMesh(geo, wood, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
    list.forEach((p, i) => {
      const rot = Math.atan2(p.r.dx, p.r.dz) + rr(-0.03, 0.03);
      e.set(rr(-0.02, 0.02), rot, rr(-0.025, 0.025)); q.setFromEuler(e);
      const x = p.sq ? p.r.x : p.r.x, z = p.sq ? p.r.z + p.off : p.r.z;
      m4.compose(V(x + rr(-0.04, 0.04), HM.PLANK - 0.04 + rr(-0.012, 0.008), z), q, V(rr(0.96, 1.04), 1, rr(0.9, 1.06)));
      im.setMatrixAt(i, m4);
      const k = rnd();
      col.set(k < 0.12 ? '#8a9a6a' : k < 0.3 ? '#b89a72' : k < 0.5 ? '#9a7e5a' : '#a88a62'); im.setColorAt(i, col);
    });
    im.castShadow = true; im.receiveShadow = true; K3D.ink(im, '#3a2a18', 0.5); g.add(im);
    // stringers under the planks, posts down into the water along both edges, a rope rail in places
    const postM = toon('#6a5238'), postG = K3D.geo('ohs-post', () => new T.CylinderGeometry(0.07, 0.085, 1, 7));
    const posts = [];
    for (let s = 0.4; s < HM.roadLen; s += 1.55) {
      if (HM.cuts.some(c => s > c.s0 - 0.2 && s < c.s1 + 0.2)) continue;
      for (const o of [-1, 1]) { const [x, z] = HM.beside(s, o * (HM.ROAD_W / 2 + 0.06)), tall = rnd() < 0.35; posts.push({ x, z, top: tall ? 0.75 : 0.12, s, o }); }
    }
    const pim = new T.InstancedMesh(postG, postM, posts.length);
    posts.forEach((p, i) => { m4.compose(V(p.x, (p.top + -1.2) / 2, p.z), q.identity(), V(1, p.top + 1.2, 1)); pim.setMatrixAt(i, m4); });
    pim.castShadow = true; K3D.ink(pim, '#2a1e12', 0.5); g.add(pim);
    for (const c of HM.cuts) {
      // broken plank ends hanging into each gap
      for (const s of [c.s0, c.s1]) for (let k = 0; k < 2; k++) {
        const r = HM.roadAt(s), dir = s === c.s0 ? 1 : -1;
        const pl = mk(K3D.geo('ohs-brokenPlank', () => new T.BoxGeometry(0.27, 0.06, 0.7)), wood, { ink: '#3a2a18', inkW: 0.5 });
        const [x, z] = HM.beside(s + dir * 0.25, (k ? 0.6 : -0.7));
        pl.position.set(x, -0.1, z); pl.rotation.set(dir * 0.5, Math.atan2(r.dx, r.dz) + rr(-0.3, 0.3), rr(-0.2, 0.2)); g.add(pl);
      }
    }
    // the rope rail on the tall posts (sagging rope between neighbours)
    const ropeM = toon('#c8a868');
    for (let i = 0; i < posts.length - 2; i++) {
      const a = posts[i], b = posts[i + 2];
      if (a.top < 0.5 || b.top < 0.5 || a.o !== b.o || Math.abs(a.s - b.s) > 1.7) continue;
      const curve = new T.QuadraticBezierCurve3(V(a.x, a.top - 0.05, a.z), V((a.x + b.x) / 2, Math.min(a.top, b.top) - 0.25, (a.z + b.z) / 2), V(b.x, b.top - 0.05, b.z));
      g.add(mk(new T.TubeGeometry(curve, 8, 0.018, 4, false), ropeM, { ink: false }));
    }
    SC.posts = posts;
  }

  /* ======================= the stilt village ======================= */
  function hut(g, x, z, o = {}) {
    const h = new T.Group(); h.position.set(x, 0, z); h.rotation.y = o.rot || 0; g.add(h);
    const W = o.w || 3.0, D = o.d || 2.6, fy = o.fy != null ? o.fy : 0.55, wallH = o.wallH || 1.55;
    const plank = M('plank', () => K3D.toon('#ffffff', { map: woodTex() }));
    // stilts
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) { const p = mk(K3D.geo('ohs-stilt', () => new T.CylinderGeometry(0.08, 0.1, 1, 6)), toon('#5a4430')); p.scale.y = fy + 1.4; p.position.set(sx * W * 0.45, (fy - 1.4) / 2, sz * D * 0.45); h.add(p); }
    const floor = mk(new T.BoxGeometry(W + 0.5, 0.12, D + 0.5), plank); floor.position.y = fy; h.add(floor);
    // walls (woven reed) with a door gap at the front and a window
    const wm = M('weave', () => K3D.toon('#ffffff', { map: weaveTex() }));
    const wall = (w2, x2, z2, ry) => { const m = mk(new T.BoxGeometry(w2, wallH, 0.1), wm); m.position.set(x2, fy + wallH / 2, z2); m.rotation.y = ry; h.add(m); return m; };
    if (o.open) { wall(W, 0, -D / 2, 0); } else {
      wall(W, 0, -D / 2, 0); wall(D, -W / 2, 0, Math.PI / 2); wall(D, W / 2, 0, Math.PI / 2);
      wall(W * 0.32, -W * 0.34, D / 2, 0); wall(W * 0.32, W * 0.34, D / 2, 0);
      const lint = mk(new T.BoxGeometry(W * 0.4, 0.35, 0.1), wm); lint.position.set(0, fy + wallH - 0.17, D / 2); h.add(lint);
      const dark = new T.Mesh(new T.PlaneGeometry(W * 0.36, wallH - 0.35), toon('#2a2018')); dark.position.set(0, fy + (wallH - 0.35) / 2, D / 2 - 0.08); h.add(dark);
      // a curtain in the doorway (some huts)
      if (o.curtain) { const ct = mk(new T.PlaneGeometry(W * 0.36, (wallH - 0.4) * 0.8), toon(o.curtain, { side: T.DoubleSide }), { ink: false }); ct.position.set(0, fy + wallH - 0.35 - (wallH - 0.4) * 0.4, D / 2 + 0.02); h.add(ct); }
    }
    // corner posts
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = mk(K3D.geo('ohs-cpost', () => new T.CylinderGeometry(0.06, 0.07, 1, 6)), toon('#5a4430')); p.scale.y = wallH + 0.4; p.position.set(sx * W / 2, fy + (wallH + 0.4) / 2, sz * D / 2); h.add(p); }
    // the reed roof: a hipped thatch, overhanging, with a ridge bundle
    const roof = mk(K3D.geo('ohs-roof|' + W + '|' + D, () => {
      const r = new T.ConeGeometry(1, 1, 4, 3, false); r.rotateY(Math.PI / 4); r.scale((W + 1.0) * 0.72, 1.35, (D + 1.0) * 0.72);
      const a = r.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + Math.sin(a.getX(i) * 3 + a.getZ(i) * 2) * 0.04);
      r.computeVertexNormals(); return r;
    }), M('thatch', () => K3D.toon('#ffffff', { map: thatchTex() })), { ink: '#4a3a1e', inkW: 0.8 });
    roof.position.y = fy + wallH + 0.62; h.add(roof);
    eaves(h, (W + 1.0) * 0.72 * Math.SQRT1_2, (D + 1.0) * 0.72 * Math.SQRT1_2, fy + wallH + 0.62 - 0.675);
    const tie = mk(K3D.geo('ohs-tie', () => new T.CylinderGeometry(0.08, 0.12, 0.3, 6)), toon('#8a7040')); tie.position.y = fy + wallH + 1.3; h.add(tie);
    // the crown: a bound bundle with its ends splayed, two bands of withy round it
    { const cy = fy + wallH + 1.42;
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, e = mk(K3D.geo('ohs-crownEnd', () => new T.ConeGeometry(0.06, 0.42, 4).translate(0, 0.21, 0)), M('eaveBind', () => K3D.toon('#b09058', { map: thatchTex() })), { ink: '#4a3a1e', inkW: 0.4 }); e.position.set(Math.sin(a) * 0.05, cy, Math.cos(a) * 0.05); e.rotation.set(Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55); h.add(e); }
      for (const y of [fy + wallH + 1.2, fy + wallH + 1.36]) { const band = mk(K3D.geo('ohs-withy', () => new T.TorusGeometry(0.115, 0.022, 4, 12).rotateX(Math.PI / 2)), toon('#5a4428'), { ink: false }); band.position.y = y; h.add(band); } }
    // a ladder down to the water or the deck
    if (o.ladder !== false) {
      const lad = new T.Group(); lad.position.set(o.ladderX || W * 0.2, 0, D / 2 + 0.55); lad.rotation.x = -0.35; h.add(lad);
      for (const sx of [-1, 1]) { const r = mk(K3D.geo('ohs-ladR', () => new T.CylinderGeometry(0.03, 0.03, 1.5, 5)), toon('#6a5238')); r.position.set(sx * 0.2, 0.2, 0); lad.add(r); }
      for (let i = 0; i < 4; i++) { const r = mk(K3D.geo('ohs-ladS', () => new T.CylinderGeometry(0.022, 0.022, 0.42, 4).rotateZ(Math.PI / 2)), toon('#7a6248')); r.position.set(0, -0.35 + i * 0.32, 0); lad.add(r); }
    }
    h.userData.fy = fy; h.userData.W = W; h.userData.D = D;
    return h;
  }
  // a shaggy eave under a square reed roof (half sizes hx, hz, at height ey): a hanging fringe of reed ends all round,
  // a thick bound edge above it, the dark underside
  function eaves(h, hx, hz, ey) {
    {
      const fm = M('thatchFringe', () => K3D.toon('#ffffff', { map: fringeTex(), alphaTest: 0.45, side: T.DoubleSide }));
      const under = new T.Mesh(K3D.geo('ohs-roofUnder|' + hx.toFixed(2) + '|' + hz.toFixed(2), () => new T.PlaneGeometry(hx * 2, hz * 2).rotateX(Math.PI / 2)), toon('#4a3a22')); under.position.y = ey + 0.02; h.add(under);
      for (const [len, px, pz, ry] of [[hx * 2, 0, hz, 0], [hx * 2, 0, -hz, Math.PI], [hz * 2, hx, 0, Math.PI / 2], [hz * 2, -hx, 0, -Math.PI / 2]]) {
        const f = new T.Mesh(K3D.geo('ohs-fringe|' + len.toFixed(2), () => { const pg = new T.PlaneGeometry(len + 0.24, 0.42, 8, 1).translate(0, -0.17, 0); const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len + 0.24) / 1.6); return pg; }), fm);
        f.position.set(px, ey, pz); f.rotation.set(0, ry, 0); f.rotateX(-0.42); f.castShadow = true; h.add(f);
        const edge = mk(K3D.geo('ohs-eave|' + len.toFixed(2), () => new T.CylinderGeometry(0.07, 0.07, len + 0.2, 6).rotateZ(Math.PI / 2)), M('eaveBind', () => K3D.toon('#b09058', { map: thatchTex() })), { ink: '#4a3a1e', inkW: 0.5 });
        edge.position.set(px * 0.985, ey + 0.03, pz * 0.985); edge.rotation.y = ry; h.add(edge);
      } }
  }
  function boat(g, x, z, rot, o = {}) {
    const b = new T.Group(); b.position.set(x, WY + 0.02, z); b.rotation.y = rot; g.add(b);
    const hull = mk(K3D.geo('ohs-boat', () => { const s = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); s.scale(0.45, 0.32, 1.5); return s; }), M('boatM', () => K3D.toon('#b09a62', { side: T.DoubleSide, map: thatchTex() })), { ink: '#4a3a1e', inkW: 0.7 });
    hull.position.y = 0.22; b.add(hull);
    for (const zz of [-1.1, 0, 1.1]) { const band = mk(K3D.geo('ohs-boatBand', () => new T.TorusGeometry(0.4, 0.03, 4, 12, Math.PI).rotateZ(Math.PI)), toon('#6a5232'), { ink: false }); const k = Math.sqrt(1 - (zz / 1.5) * (zz / 1.5)); band.position.set(0, 0.22, zz); band.scale.set(k * 1.14, k * 0.82, 1); b.add(band); } // ties hugging the hull
    if (o.pole) { const p = mk(new T.CylinderGeometry(0.025, 0.025, 2.4, 5), toon('#7a6248')); p.position.set(0.2, 0.6, 0.2); p.rotation.set(0.9, 0, 0.3); b.add(p); }
    if (o.net) { const n = mk(K3D.geo('ohs-netpile', () => { const s = new T.SphereGeometry(0.3, 8, 5); s.scale(1, 0.4, 1.2); return s; }), toon('#8a8a70'), { ink: false }); n.position.set(0, 0.2, -0.6); b.add(n); }
    b.userData.live = true; b.userData.bob = rnd() * 6;
    SC.bobs.push(b);
    return b;
  }
  const signTex = (kind) => K3D.paint('ohs-sign|' + kind, 256, 128, (c, w, h) => {
    c.fillStyle = '#5a4430'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(30,20,10,0.4)'; c.fillRect(0, i * 22, w, 2); }
    if (kind === 'teeth') {
      // a row of teeth (more added in fresher paint), a red line under
      c.fillStyle = '#efe6d0';
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(16 + i * 25, 30); c.lineTo(28 + i * 25, 30); c.lineTo(22 + i * 25, 78); c.fill(); }
      c.fillStyle = '#fffaf0'; for (let i = 9; i < 11; i++) { c.beginPath(); c.moveTo(16 + i * 21, 30); c.lineTo(26 + i * 21, 30); c.lineTo(21 + i * 21, 74); c.fill(); }
      c.fillStyle = '#c84a3a'; c.fillRect(14, 90, w - 28, 8);
      c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(0, 0, w, 4);
    } else if (kind === 'eyes') {
      c.fillStyle = '#efe6d0'; for (const x of [80, 176]) { c.beginPath(); c.ellipse(x, 64, 34, 22, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#1a1410'; for (const x of [80, 176]) { c.beginPath(); c.ellipse(x, 64, 7, 20, 0, 0, Math.PI * 2); c.fill(); }
    }
  });
  const boardTex = () => K3D.paint('ohs-chalk', 512, 256, (c, w, h) => {
    c.fillStyle = '#2e3a34'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(240,240,230,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
    // a chalk hydra: a round body, seven wobbly necks with little toothy heads
    c.beginPath(); c.ellipse(150, 200, 90, 30, 0, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 7; i++) { const x0 = 90 + i * 20, x1 = 40 + i * 40; c.beginPath(); c.moveTo(x0, 175); c.quadraticCurveTo(x0 + (i - 3) * 6, 110, x1, 60 + (i % 3) * 14); c.stroke(); c.beginPath(); c.ellipse(x1 + 8, 56 + (i % 3) * 14, 14, 8, 0.2, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(x1 + 12, 62 + (i % 3) * 14); c.lineTo(x1 + 15, 68 + (i % 3) * 14); c.lineTo(x1 + 18, 62 + (i % 3) * 14); c.stroke(); }
    // the tally of heads (crossed in fives) and a crude torch and sword
    let x = 330; for (let k = 0; k < 3; k++) { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 10, 50); c.lineTo(x + i * 10, 90); c.stroke(); } c.beginPath(); c.moveTo(x - 6, 80); c.lineTo(x + 38, 58); c.stroke(); x += 54; }
    c.beginPath(); c.moveTo(340, 200); c.lineTo(360, 130); c.stroke(); c.beginPath(); c.moveTo(352, 130); c.quadraticCurveTo(360, 105, 368, 130); c.stroke();
    c.beginPath(); c.moveTo(420, 200); c.lineTo(450, 130); c.stroke(); c.beginPath(); c.moveTo(428, 172); c.lineTo(446, 180); c.stroke();
    c.fillStyle = 'rgba(240,240,230,0.15)'; for (let i = 0; i < 30; i++) c.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 40, 3);
  });
  function village(K, g) {
    const plank = M('plank', () => K3D.toon('#ffffff', { map: woodTex() }));
    // the decks (their boards)
    for (const d of solidsAll.filter(s => s.id === 'deck' || s.id === 'deckW' || s.id === 'deckE')) {
      const n = Math.floor(d.d / 0.3);
      for (let i = 0; i < n; i++) {
        const lz = -d.d / 2 + 0.15 + i * 0.3, c = Math.cos(d.rot), s = Math.sin(d.rot);
        const tint = ['#ffffff', '#ece0cc', '#d8c8ac', '#c9c6a2', '#f4e4cc'][Math.floor(rnd() * 5)];
        const b = mk(K3D.geo('ohs-deckBoard|' + d.w.toFixed(1), () => new T.BoxGeometry(d.w, 0.08, 0.28)), tint === '#ffffff' ? plank : M('plank|' + tint, () => K3D.toon(tint, { map: woodTex() })), { ink: '#3a2a18', inkW: 0.5 });
        b.position.set(d.x + lz * s, HM.PLANK - 0.04 + rr(-0.01, 0.005), d.z + lz * c); b.rotation.set(rr(-0.01, 0.01), d.rot + rr(-0.015, 0.015), 0); g.add(b);
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = mk(K3D.geo('ohs-stilt', () => new T.CylinderGeometry(0.08, 0.1, 1, 6)), toon('#5a4430')); p.scale.y = 1.4; p.position.set(d.x + sx * d.w * 0.45, -0.6, d.z + sz * d.d * 0.45); g.add(p); }
    }
    // the rail along the back of the deck
    for (let x = -4.6; x <= 4.6; x += 1.15) { const p = mk(K3D.geo('ohs-rpost', () => new T.CylinderGeometry(0.06, 0.07, 1.1, 6)), toon('#6a5238')); p.position.set(x, HM.PLANK + 0.55, 6.35); g.add(p); }
    const rail = mk(new T.BoxGeometry(9.4, 0.08, 0.1), plank); rail.position.set(0, 1.12, 6.35); g.add(rail);
    // the huts round the decks and along the start of the road (set back from it)
    const huts = [
      [-9.5, 3.5, 0.3, { curtain: '#c86a4a' }], [-12.5, -2.5, 0.8, {}], [9.5, -0.5, -0.4, { curtain: '#3f8a4a' }], [-8.5, -9.5, 0.4, { w: 2.6, d: 2.2 }],
      [8.5, -9.0, -0.3, { open: true, school: true, w: 3.4, d: 2.6 }], [-14.5, 6.5, 0.1, { w: 2.4, d: 2.2 }], [14.5, 4.5, -0.6, {}], [11, -17, -0.2, { w: 2.4, d: 2.2, curtain: '#e0c060' }],
      [-10.5, -18, 0.6, { w: 2.6, d: 2.4 }], [-17, -9, 1.2, {}], [17, -6, -1.0, { w: 2.6, d: 2.4 }],
    ];
    SC.huts = [];
    for (const [x, z, r, o] of huts) {
      const h = hut(g, x, z, Object.assign({ rot: r }, o));
      SC.huts.push(h);
      if (o.school) {
        // the schoolroom: a slate board with a chalk hydra and a tally of heads, little benches, a basket of slates
        const bd = mk(new T.BoxGeometry(2.2, 1.1, 0.06), toon('#ffffff', { map: boardTex() }), { ink: '#2a2018', inkW: 0.6 }); bd.material = M('chalk', () => K3D.toon('#ffffff', { map: boardTex() })); bd.position.set(0, h.userData.fy + 0.95, -1.18); h.add(bd);
        for (const bz of [0.0, 0.55]) { const bench = mk(new T.BoxGeometry(1.8, 0.07, 0.25), plank); bench.position.set(0, h.userData.fy + 0.3, bz); h.add(bench); for (const bx of [-0.8, 0.8]) { const lg = mk(new T.BoxGeometry(0.06, 0.25, 0.2), toon('#5a4430')); lg.position.set(bx, h.userData.fy + 0.15, bz); h.add(lg); } }
        const sl = mk(new T.BoxGeometry(0.3, 0.02, 0.22), toon('#3a4440')); sl.position.set(0.5, h.userData.fy + 0.35, 0.02); sl.rotation.y = 0.3; h.add(sl);
      }
    }
    // pots on the decks and hut floors, a meal left on a table, a knocked-over stool, a dropped doll
    const pots = [[-3.8, 5.6, 'amphora', 0.7], [-3.2, 5.8, 'hydria', 0.55], [3.9, 5.5, 'krater', 0.5], [4.3, 1.6, 'amphora', 0.6], [-6.8, 1.3, 'hydria', 0.5]];
    for (const [x, z, kind, h] of pots) { const p = O.amphora({ h, kind, k: Math.round(x * 3) & 3 }); p.position.set(x, HM.PLANK, z); p.rotation.y = rr(0, 6); g.add(p); }
    { // the table on the west deck: bowls, bread, an overturned cup, the stool on its side
      const tb = new T.Group(); tb.position.set(-6.4, HM.PLANK, 2.6); tb.rotation.y = 0.2; g.add(tb);
      const top = mk(new T.BoxGeometry(1.3, 0.07, 0.8), plank); top.position.y = 0.55; tb.add(top);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mk(new T.BoxGeometry(0.07, 0.55, 0.07), toon('#5a4430')); l.position.set(sx * 0.55, 0.27, sz * 0.32); tb.add(l); }
      for (const [x, z] of [[-0.35, 0.1], [0.2, -0.15]]) { const bw = mk(K3D.geo('ohs-bowl', () => new T.SphereGeometry(0.13, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), toon('#c76a3c', { side: T.DoubleSide })); bw.position.set(x, 0.72, z); tb.add(bw); const soup = new T.Mesh(K3D.geo('ohs-soup', () => new T.CircleGeometry(0.11, 12).rotateX(-Math.PI / 2)), toon('#a8803a')); soup.position.set(x, 0.66, z); tb.add(soup); }
      const bread = mk(K3D.geo('ohs-bread', () => { const s = new T.SphereGeometry(0.14, 10, 8); s.scale(1, 0.55, 0.8); return s; }), toon('#d8a058')); bread.position.set(0.4, 0.64, 0.15); tb.add(bread);
      const cup = mk(K3D.geo('ohs-cup', () => new T.CylinderGeometry(0.05, 0.04, 0.1, 10, 1, true)), toon('#2a2220', { side: T.DoubleSide })); cup.position.set(0.0, 0.64, 0.25); cup.rotation.z = Math.PI / 2; tb.add(cup);
      const spill = new T.Mesh(K3D.geo('ohs-spill', () => new T.CircleGeometry(0.14, 10).rotateX(-Math.PI / 2)), toon('#7a2a3a')); spill.position.set(0.12, 0.595, 0.25); spill.scale.set(1.4, 1, 0.8); tb.add(spill);
      const stool = new T.Group(); stool.position.set(0.9, 0.18, 0.2); stool.rotation.z = Math.PI / 2 - 0.1; tb.add(stool);
      const st2 = mk(new T.CylinderGeometry(0.2, 0.2, 0.06, 10), plank); stool.add(st2); for (let i = 0; i < 3; i++) { const lg = mk(new T.CylinderGeometry(0.025, 0.025, 0.4, 4), toon('#5a4430')); const a = i * 2.1; lg.position.set(Math.sin(a) * 0.13, -0.2, Math.cos(a) * 0.13); stool.add(lg); }
    }
    { // the doll dropped on the deck by the road: a rag doll in a reed hat
      const d = new T.Group(); d.position.set(1.9, HM.PLANK + 0.06, 1.0); d.rotation.set(0, 0.8, Math.PI / 2 - 0.2); g.add(d);
      const b = mk(K3D.geo('ohs-dollB', () => new T.CapsuleGeometry(0.06, 0.12, 4, 8)), toon('#d86a7a')); d.add(b);
      const hd = mk(K3D.geo('ohs-dollH', () => new T.SphereGeometry(0.065, 10, 8)), toon('#e8d8b8')); hd.position.y = 0.14; d.add(hd);
      const hat = mk(K3D.geo('ohs-dollHat', () => new T.ConeGeometry(0.09, 0.06, 10)), toon('#c8a868')); hat.position.y = 0.2; d.add(hat);
    }
    // fish drying on racks, nets on poles, washing on a line between two huts
    const rack = (x, z, r) => {
      const rk = new T.Group(); rk.position.set(x, 0, z); rk.rotation.y = r; g.add(rk);
      for (const sx of [-1, 1]) { const p = mk(new T.CylinderGeometry(0.04, 0.05, 2.2, 5), toon('#6a5238')); p.position.set(sx * 0.8, 0.4, 0); rk.add(p); }
      const bar = mk(new T.CylinderGeometry(0.03, 0.03, 1.7, 5).rotateZ(Math.PI / 2), toon('#6a5238')); bar.position.y = 1.45; rk.add(bar);
      for (let i = 0; i < 6; i++) { const f = mk(K3D.geo('ohs-fish', () => { const s = new T.SphereGeometry(0.1, 8, 6); s.scale(0.35, 1.4, 0.8); return s; }), toon(i % 2 ? '#b8b8a0' : '#9aa09a')); f.position.set(-0.65 + i * 0.26, 1.25, 0); f.rotation.z = rr(-0.1, 0.1); rk.add(f); const tl = mk(K3D.geo('ohs-ftail', () => new T.ConeGeometry(0.06, 0.1, 4)), toon('#8a8a7a'), { ink: false }); tl.position.set(-0.65 + i * 0.26, 1.07, 0); tl.rotation.x = Math.PI; rk.add(tl); }
    };
    rack(-5.6, -3.2, 0.3); rack(6.2, -4.2, -0.2); rack(-13, 0.6, 1.1);
    const net = (x, z, r) => { const n = new T.Group(); n.position.set(x, 0, z); n.rotation.y = r; g.add(n); for (const sx of [-1, 1]) { const p = mk(new T.CylinderGeometry(0.04, 0.05, 2.4, 5), toon('#6a5238')); p.position.set(sx * 1.0, 0.5, 0); n.add(p); } const nm = new T.Mesh(new T.PlaneGeometry(2.0, 1.2, 8, 4), M('net', () => K3D.toon('#ffffff', { map: K3D.paint('ohs-netTex', 64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#8a8268'; c.lineWidth = 2; for (let i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 8, h); c.stroke(); c.beginPath(); c.moveTo(i + 8, 0); c.lineTo(i, h); c.stroke(); } }, { repeat: true }), transparent: true, alphaTest: 0.4, side: T.DoubleSide }))); nm.material.map.repeat.set(4, 3); const a = nm.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) + 1) / 2 * Math.PI) * 0.18); nm.position.y = 0.95; n.add(nm); };
    net(13, -1.2, -0.7); net(-11.5, -13, 0.5);
    const line = (a, b, cols) => { const y = 1.95; const curve = new T.QuadraticBezierCurve3(V(a[0], y, a[1]), V((a[0] + b[0]) / 2, y - 0.4, (a[1] + b[1]) / 2), V(b[0], y, b[1])); g.add(mk(new T.TubeGeometry(curve, 10, 0.012, 3, false), toon('#d8c8a0'), { ink: false })); cols.forEach((c, i) => { const u = (i + 1) / (cols.length + 1), p = curve.getPoint(u); const cl = new T.Mesh(K3D.geo('ohs-cloth', () => new T.PlaneGeometry(0.42, 0.55, 2, 3).translate(0, -0.27, 0)), toon(c, { side: T.DoubleSide })); cl.position.copy(p); cl.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2; cl.userData.live = true; cl.userData.flutter = rnd() * 6; SC.cloths.push(cl); g.add(cl); }); };
    line([-9.5 + 1.2, 3.5 + 1.0], [-12.5 + 1.2, -2.5 + 1.2], ['#e8e0c8', '#c86a4a', '#3f8a4a', '#e8d070']);
    line([9.5 - 1.2, -0.5 + 1.2], [14.5 - 1.2, 4.5 - 1.0], ['#f0ece0', '#5a9ac8', '#e8e0c8']);
    // the owl shrine: a stone pillar with an owl figure, offerings at its foot
    { const sh = new T.Group(); sh.position.set(-4.2, HM.PLANK, 4.4); g.add(sh);
      const pil = mk(new T.BoxGeometry(0.45, 1.1, 0.45), M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() }))); pil.position.y = 0.55; sh.add(pil);
      const top = mk(new T.BoxGeometry(0.6, 0.1, 0.6), M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() }))); top.position.y = 1.15; sh.add(top);
      const ow = O.owl(); ow.position.y = 1.2; ow.scale.setScalar(0.9); ow.rotation.y = 0.3; ow.pose('perch', 0, 0); ow.traverse(o2 => { if (o2.isMesh && !o2.userData.ink) o2.material = M('owlStone', () => K3D.toon('#d8d0bc')); }); sh.add(ow);
      for (let i = 0; i < 3; i++) { const fl = mk(K3D.geo('ohs-flower', () => new T.SphereGeometry(0.05, 6, 4)), toon(['#f2c83a', '#e8e0f0', '#d86a7a'][i])); fl.position.set(-0.25 + i * 0.22, 0.06, 0.32); sh.add(fl); }
      const bowl = mk(K3D.geo('ohs-bowl', () => new T.SphereGeometry(0.13, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), toon('#c76a3c', { side: T.DoubleSide })); bowl.position.set(0.3, 0.12, 0.3); sh.add(bowl);
    }
    // warning signs painted with a row of teeth (one being repainted with more), and with eyes
    const sign = (x, z, r, kind, h = 1.5) => { const s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = r; g.add(s); const p = mk(new T.CylinderGeometry(0.05, 0.06, h + 1, 5), toon('#6a5238')); p.position.y = (h - 1) / 2; s.add(p); const b = mk(new T.BoxGeometry(1.0, 0.5, 0.05), M('sign|' + kind, () => K3D.toon('#ffffff', { map: signTex(kind) }))); b.position.set(0, h - 0.1, 0.05); b.rotation.z = rr(-0.08, 0.08); s.add(b); return s; };
    sign(2.6, -1.8, -0.2, 'teeth'); sign(-2.4, -26, 0.25, 'teeth', 1.3); sign(4.4, -44, -0.3, 'eyes', 1.4); sign(-3.6, -66, 0.4, 'teeth', 1.2);
    { // a paint pot and brush left by the first sign (someone was adding more teeth)
      const pp = mk(K3D.geo('ohs-ppot', () => new T.CylinderGeometry(0.09, 0.08, 0.14, 10)), toon('#efe6d0')); pp.position.set(2.95, HM.PLANK + 0.07, -1.5); g.add(pp);
      const br = mk(new T.CylinderGeometry(0.012, 0.012, 0.3, 4), toon('#7a6248')); br.position.set(3.0, HM.PLANK + 0.2, -1.5); br.rotation.z = 0.5; g.add(br);
    }
    // the road down from Olympus: a dyke of packed earth with cobbles arriving from the right, the broken milestone
    // (a bank with sloping, wavering sides that run down under the water, and ends that slope away too)
    const dyke = mk(K3D.geo('ohs-dyke2', () => {
      const sm = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
      const s = new T.PlaneGeometry(32, 3.8, 64, 10).rotateX(-Math.PI / 2), a = s.attributes.position, uv = s.attributes.uv;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), z = a.getZ(i), edge = 1.1 + Math.sin(x * 1.3) * 0.12 + Math.sin(x * 0.47 + 1) * 0.1 + Math.sin(x * 3.1) * 0.04;
        const across = 1 - sm(edge, 1.9, Math.abs(z)), along = sm(-16, -14.2, x) * sm(16, 14.2, x);
        const top = 0.3 + Math.sin(x * 0.7) * 0.04 + Math.sin(x * 2.3 + z * 3) * 0.015;
        a.setY(i, -0.38 + (top + 0.38) * across * along); uv.setX(i, uv.getX(i) * 4);
      }
      s.computeVertexNormals(); return s;
    }), M('dykeM', () => K3D.toon('#ffffff', { map: mudTex() })));
    dyke.position.set(22, -0.15, 6.8); dyke.rotation.y = -0.12; g.add(dyke);
    for (let i = 0; i < 40; i++) { const c = mk(K3D.geo('ohs-cobble', () => { const s = new T.SphereGeometry(0.16, 6, 4); s.scale(1, 0.4, 1); return s; }), toon(i % 3 ? '#b8ad96' : '#9a907a'), { ink: false }); c.position.set(8 + i * 0.7 + rr(-0.2, 0.2), 0.16, 6.6 + rr(-0.8, 0.8) - i * 0.08); g.add(c); }
    SC.milestone = V(7.4, 0, 5.0);
    { const ms = new T.Group(); ms.position.copy(SC.milestone); ms.rotation.y = -0.3; g.add(ms);
      const st = mk(K3D.geo('ohs-mile', () => { const s = new T.CylinderGeometry(0.3, 0.34, 1.1, 10, 2); const a = s.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0.3) a.setY(i, 0.45 + Math.sin(a.getX(i) * 10) * 0.12); s.computeVertexNormals(); return s; }), M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() }))); st.position.y = 0.5; ms.add(st);
      const top = mk(K3D.geo('ohs-mileTop', () => new T.CylinderGeometry(0.3, 0.3, 0.5, 10)), M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() }))); top.position.set(0.5, 0.18, 0.3); top.rotation.set(1.4, 0.4, 0.2); ms.add(top);
      // the name cut into the stone (a dark cut with a pale lip), on the curve of its face
      const plate = new T.Mesh(K3D.geo('ohs-mileArc', () => new T.CylinderGeometry(0.326, 0.326, 0.3, 14, 1, true, -0.64, 1.28)), M('mileCut', () => { const m = K3D.toon('#ffffff', { alphaTest: 0.3, map: K3D.paint('ohs-mileCut', 128, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 30px serif'; c.textAlign = 'center'; for (const [dx, col] of [[1.6, 'rgba(236,228,208,0.85)'], [0, 'rgba(64,54,42,0.95)']]) { c.fillStyle = col; c.fillText('ΛΕΡΝΑ', w / 2 + dx, 40 + dx); c.fillText('↓ Ι', w / 2 + dx, 78 + dx); } }) }); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; }));
      plate.position.set(0, 0.55, 0); ms.add(plate);
      SC.milestoneTop = V(SC.milestone.x, 1.0, SC.milestone.z);
    }
    // the village's covered brazier (the hut's last brazier): a little roof on four posts
    const bz = HM.feat.braziers.find(b => b.id === 'braz0');
    canopy(g, bz.x, bz.z, 0.2);
  }
  function canopy(g, x, z, r) {
    const c = new T.Group(); c.position.set(x, HM.PLANK, z); c.rotation.y = r; g.add(c);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = mk(K3D.geo('ohs-canP', () => new T.CylinderGeometry(0.05, 0.06, 2.0, 5)), toon('#5a4430')); p.position.set(sx * 0.7, 1.0, sz * 0.7); c.add(p); }
    const roof = mk(K3D.geo('ohs-canR', () => new T.ConeGeometry(1.3, 0.7, 4).rotateY(Math.PI / 4)), M('thatch', () => K3D.toon('#ffffff', { map: thatchTex() })), { ink: '#4a3a1e', inkW: 0.8 }); roof.position.y = 2.3; c.add(roof);
    eaves(c, 1.3 * Math.SQRT1_2, 1.3 * Math.SQRT1_2, 2.3 - 0.35);
    return c;
  }

  /* ======================= things on the way ======================= */
  function features(K, g, live) {
    SC.feat = {};
    // roots: a mossy log across the road, roots reaching into the water
    for (const f of HM.feat.roots) {
      const r = new T.Group(); r.position.set(f.x, HM.PLANK, f.z); r.rotation.y = f.rot; g.add(r);
      const log = mk(K3D.geo('ohs-log', () => new T.CylinderGeometry(0.22, 0.26, HM.ROAD_W + 0.6, 10).rotateZ(Math.PI / 2)), toon('#6a5238')); log.position.y = 0.16; r.add(log);
      const moss = mk(K3D.geo('ohs-logMoss', () => { const s = new T.CylinderGeometry(0.235, 0.27, HM.ROAD_W + 0.4, 10, 1, true, -1.2, 2.4).rotateZ(Math.PI / 2); return s; }), toon('#6a8a3a', { side: T.DoubleSide }), { ink: false }); moss.position.y = 0.17; r.add(moss);
      for (let i = 0; i < 6; i++) { const sx = i < 3 ? -1 : 1, rt = mk(O.crooked([[sx * 1.4, 0.15, 0], [sx * 1.9, 0.05, rr(-0.4, 0.4)], [sx * 2.4, -0.3, rr(-0.6, 0.6)]], 0.09, 0.03, 5), toon('#5a4430')); r.add(rt); }
      for (let i = 0; i < 4; i++) { const mu = mk(K3D.geo('ohs-shroom', () => new T.SphereGeometry(0.07, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2)), toon('#e8c890')); mu.position.set(rr(-1, 1), 0.36, rr(0.1, 0.22)); mu.rotation.x = 0.6; r.add(mu); }
    }
    // brambles: black thorn walls with an orange band (Pip burns them)
    const thornM = toon('#2a2420'), stemM = toon('#3a2e26');
    const bandM = M('orangeBand', () => K3D.flat(K3D.hot('#ff9a3a', 1.0), {}));
    for (const f of HM.feat.brambles) {
      const b = new T.Group(); b.position.set(f.x, HM.PLANK, f.z); b.rotation.y = f.rot; live.add(b); b.userData.live = true;
      const w = HM.ROAD_W + 0.8;
      for (let i = 0; i < 26; i++) {
        const x0 = rr(-w / 2, w / 2), pts = [[x0, -0.1, rr(-0.3, 0.3)]];
        for (let k = 1; k < 5; k++) pts.push([x0 + rr(-0.5, 0.5), k * rr(0.3, 0.48), rr(-0.4, 0.4)]);
        const stem = mk(O.crooked(pts, 0.06, 0.02, 5), stemM, { ink: '#0e0a08', inkW: 0.6 }); b.add(stem);
      }
      const tg = K3D.geo('ohs-thorn', () => new T.ConeGeometry(0.03, 0.13, 4));
      const thorns = new T.InstancedMesh(tg, thornM, 140), m4 = new T.Matrix4(), q = new T.Quaternion();
      for (let i = 0; i < 140; i++) { q.setFromEuler(new T.Euler(rr(0, 6), rr(0, 6), rr(0, 6))); m4.compose(V(rr(-w / 2, w / 2), rr(0, 1.8), rr(-0.45, 0.45)), q, V(1, 1, 1)); thorns.setMatrixAt(i, m4); }
      b.add(thorns);
      // a few blood-red berries and the band
      for (let i = 0; i < 10; i++) { const be = new T.Mesh(K3D.geo('ohs-berry', () => new T.SphereGeometry(0.035, 6, 4)), toon('#5a1830')); be.position.set(rr(-w / 2, w / 2), rr(0.3, 1.6), rr(-0.4, 0.4)); b.add(be); }
      // the band: a bright ribbon tied round the thorns
      const band = new T.Mesh(K3D.geo('ohs-bband', () => new T.TorusGeometry(1, 0.06, 6, 56).rotateX(Math.PI / 2)), bandM); band.scale.set(w / 2 + 0.12, 1.5, 0.56); band.position.y = 1.0; band.rotation.z = 0.05; band.userData.noSee = true; b.add(band);
      for (const sx of [-1, 1]) { const tail = new T.Mesh(K3D.geo('ohs-bbandTail', () => new T.BoxGeometry(0.07, 0.42, 0.02).translate(0, -0.2, 0)), bandM); tail.position.set(sx * 0.16, 1.0, 0.56); tail.rotation.z = sx * 0.35; b.add(tail); }
      SC.feat[f.id] = { g: b, band, kind: 'bramble', f };
    }
    // ropes and their log bridges: the bridge stands hauled up at the far side of its channel; cutting drops it
    for (const f of HM.feat.ropes) {
      const c = HM.cuts.find(q => q.id === f.cut), r0 = HM.roadAt(c.s1), len = c.s1 - c.s0 + 0.9;
      const hinge = new T.Group(); hinge.position.set(r0.x, 0.0, r0.z); hinge.rotation.y = Math.atan2(-r0.dx, -r0.dz); live.add(hinge); hinge.userData.live = true;
      const raft = new T.Group(); hinge.add(raft);
      // five barked logs, their cut ends showing the rings, lashed together with rope wrapped round each one
      for (let i = 0; i < 5; i++) {
        const lg = mk(K3D.geo('ohs-blog|' + len.toFixed(1), () => { const c = new T.CylinderGeometry(0.19, 0.21, len, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, len / 2); const uv = c.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setY(j, uv.getY(j) * len / 1.6); return c; }), logBarkM(i)); lg.position.set(-0.84 + i * 0.42, 0.0, 0); lg.rotation.z = i * 1.7; raft.add(lg);
        for (const [z, r, fz] of [[len + 0.004, 0.19, 0], [-0.004, 0.21, Math.PI]]) { const e = new T.Mesh(K3D.geo('ohs-logEnd', () => new T.CircleGeometry(1, 14)), logEndM()); e.scale.setScalar(r); e.position.set(-0.84 + i * 0.42, 0, z); e.rotation.y = fz; e.rotation.z = i * 0.9; raft.add(e); }
        for (const z of [0.5, len - 0.6]) for (const dz of [-0.05, 0.05]) { const w = mk(K3D.geo('ohs-lashW', () => new T.TorusGeometry(0.212, 0.022, 5, 18)), toon('#b89a5e'), { ink: '#5a4a2a', inkW: 0.3 }); w.position.set(-0.84 + i * 0.42, 0, z + dz); raft.add(w); }
      }
      for (const z of [0.5, len - 0.6]) { const bind = mk(K3D.geo('ohs-lashRope', () => new T.CylinderGeometry(0.026, 0.026, 2.0, 6).rotateZ(Math.PI / 2)), toon('#c8a868'), { ink: '#5a4a2a', inkW: 0.35 }); bind.position.set(0, 0.2, z); raft.add(bind); }
      // the post with the rope: wound round the top, the pale band (Bo cuts here)
      const post = new T.Group(); post.position.set(f.x, 0, f.z); g.add(post);
      const pm = mk(new T.CylinderGeometry(0.13, 0.16, 2.6, 8), toon('#5a4430')); pm.position.y = 0.5; post.add(pm);
      const coil = mk(new T.TorusGeometry(0.17, 0.04, 6, 14).rotateX(Math.PI / 2), toon('#c8a868')); coil.position.y = 1.4; post.add(coil);
      const rope = mk(new T.CylinderGeometry(0.03, 0.03, 1, 5), toon('#c8a868'), { ink: '#5a4a2a', inkW: 0.5 }); live.add(rope); rope.userData.live = true;
      const pale = new T.Mesh(K3D.geo('ohs-paleBand', () => new T.CylinderGeometry(0.075, 0.075, 0.28, 10)), M('paleBand', () => K3D.flat(K3D.hot('#f2f8ff', 1.0), {}))); live.add(pale);
      SC.feat[f.id] = { hinge, raft, rope, pale, len, f, kind: 'rope', cutT: null, top: V(f.x, 1.42, f.z) };
    }
    // vine curtains: hanging vines from a bar between two dead trunks, with a pale band (Bo cuts them)
    for (const f of HM.feat.vines) {
      const v = new T.Group(); v.position.set(f.x, HM.PLANK, f.z); v.rotation.y = f.rot; live.add(v); v.userData.live = true;
      const w = HM.ROAD_W + 0.8;
      for (const sx of [-1, 1]) { const tr = mk(O.crooked([[sx * w / 2, -0.8, 0], [sx * (w / 2 + 0.1), 1.6, 0.1], [sx * (w / 2 - 0.2), 3.1, -0.1]], 0.2, 0.1, 7), toon('#8a8272')); g.add(tr); tr.position.copy(v.position); tr.rotation.copy(v.rotation); }
      const bar = mk(new T.CylinderGeometry(0.08, 0.1, w + 0.4, 6).rotateZ(Math.PI / 2), toon('#7a7060')); bar.position.y = 2.75; v.add(bar);
      const strands = [];
      const leafM = toon('#4f8a3a', { side: T.DoubleSide }), vm = toon('#3f6a2a');
      for (let i = 0; i < 16; i++) {
        const sg = new T.Group(); sg.position.set(-w / 2 + 0.15 + i * (w - 0.3) / 15, 2.72, rr(-0.12, 0.12)); v.add(sg);
        const L = rr(2.2, 2.75); const st = mk(K3D.geo('ohs-vine|' + L.toFixed(2), () => new T.CylinderGeometry(0.022, 0.03, L, 4).translate(0, -L / 2, 0)), vm, { ink: false }); sg.add(st);
        for (let k = 0; k < 6; k++) { const lf = new T.Mesh(K3D.geo('ohs-vleaf', () => new T.CircleGeometry(0.08, 6)), leafM); lf.position.set(rr(-0.05, 0.05), -0.2 - k * L / 6, 0.03); lf.rotation.set(rr(-0.5, 0.5), rr(0, 3), 0); sg.add(lf); }
        strands.push(sg);
      }
      const band = new T.Mesh(K3D.geo('ohs-vband|' + w.toFixed(1), () => new T.BoxGeometry(w - 0.2, 0.14, 0.32)), M('paleBand', () => K3D.flat(K3D.hot('#f2f8ff', 1.0), {}))); band.position.y = 1.05; band.userData.noSee = true; v.add(band);
      SC.feat[f.id] = { g: v, strands, band, kind: 'vine', f };
    }
    // braziers: bronze tripods on stone footings; a real flame when lit
    SC.braz = {};
    for (const f of HM.feat.braziers) {
      const b = O.brazier(); const gy = f.temple ? (f.cover ? HM.STONE : 0) : f.id === 'braz1' ? 0 : f.village ? HM.PLANK : f.id === 'brazC' ? 0 : 0;
      b.position.set(f.x, gy, f.z); live.add(b); b.userData.live = true;
      const foot = mk(K3D.geo('ohs-bfoot', () => new T.CylinderGeometry(0.5, 0.58, 0.18, 10)), M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() }))); foot.position.set(f.x, gy - 0.05, f.z); g.add(foot);
      const fl = O.flame(1.25); fl.position.set(0, 1.08, 0); b.add(fl);
      SC.braz[f.id] = { g: b, fl, f, flare: 0 };
    }
    // the brazier's mud bank by the road
    { const s = solidsAll.find(q => q.id === 'bank1'); const bank = mudPatch(s.x, s.z, 2.4, s.rot); g.add(bank); }
  }
  // a mud island (irregular disc) at (x, z) with radius r
  function mudPatch(x, z, r, rot = 0, o = {}) {
    const geo = new T.CircleGeometry(r, 40, 0, Math.PI * 2);
    const a = geo.attributes.position;
    // (o.round: an arena floor, only ever a little bigger than the round walkable ground under it, never smaller)
    for (let i = 1; i < a.count; i++) { const px = a.getX(i), py = a.getY(i), ang = Math.atan2(py, px), k = o.round ? 1 + 0.025 * (1 + Math.sin(ang * 5 + x)) + 0.012 * (1 + Math.sin(ang * 11 + z)) : 1 + 0.1 * Math.sin(ang * 5 + x) + 0.06 * Math.sin(ang * 11 + z); a.setXY(i, px * k * (o.sx || 1), py * k * (o.sz || 1)); }
    geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, a.getX(i) * 0.075, a.getZ(i) * 0.075);
    const m = new T.Mesh(geo, M('mudM', () => K3D.toon('#ffffff', { map: mudTex() })));
    m.position.set(x, o.y || 0.0, z); m.rotation.y = rot; m.receiveShadow = true;
    // a wet sloping edge into the water
    const edge = new T.Mesh(K3D.geo('ohs-mudEdge', () => new T.CylinderGeometry(1, 1.12, 0.2, 40, 1, true)), M('mudEdge', () => K3D.toon('#4f3e28')));
    edge.scale.set(r * (o.sx || 1) * 1.02, 1, r * (o.sz || 1) * 1.02); edge.position.y = -0.1; m.add(edge);
    return m;
  }

  /* ======================= the arena floors ======================= */
  // what the old fights left: wet and dry ground painted over the mud (puddles with sky in them, cracked dry crusts,
  // the beast's chin-drag grooves, old strike dents), then pebbles, pot shards, sedge tufts round the rim and the
  // stones, an old hero's shield, spear and helmet (a flower growing in it), mushrooms on the broken columns
  function arenaDress(g, A) {
    const { x: cx, z: cz, r, key } = A;
    const stones = solidsAll.filter(q => (q.kind === 'stone' || q.kind === 'column') && Math.hypot(q.x - cx, q.z - cz) < r + 1);
    const onStone = (x, z, m = 0.2) => stones.some(q => Math.abs(x - q.x) < q.w / 2 + m + 0.3 && Math.abs(z - q.z) < q.d / 2 + m + 0.3);
    const inBody = (x, z) => A.br && Math.hypot(x - A.bx, z - A.bz) < A.br + 0.4;
    const tex = K3D.paint('ohs-floor|' + key, 2048, 2048, (c, w0) => {
      c.scale(w0 / 1024, w0 / 1024); const w = 1024;
      const R = w / 2, k = R / r;
      c.clearRect(0, 0, w, w); c.save(); c.translate(R, R);
      c.beginPath(); c.arc(0, 0, R - 2, 0, Math.PI * 2); c.clip();
      // a wet dark band at the rim, drying toward the middle
      const g1 = c.createRadialGradient(0, 0, R * 0.55, 0, 0, R); g1.addColorStop(0, 'rgba(46,34,22,0)'); g1.addColorStop(0.8, 'rgba(46,34,22,0.3)'); g1.addColorStop(1, 'rgba(40,30,20,0.55)'); c.fillStyle = g1; c.fillRect(-R, -R, w, w);
      // pale dry crusts, cracked into plates
      for (let i = 0; i < 7; i++) {
        const a = rnd() * 6.28, d = rnd() * R * 0.62, x = Math.cos(a) * d, y = Math.sin(a) * d, sz = R * rr(0.09, 0.17);
        const gg = c.createRadialGradient(x, y, 0, x, y, sz); gg.addColorStop(0, 'rgba(176,152,108,0.5)'); gg.addColorStop(0.7, 'rgba(176,152,108,0.3)'); gg.addColorStop(1, 'rgba(176,152,108,0)'); c.fillStyle = gg; c.beginPath(); c.arc(x, y, sz, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(74,54,32,0.6)'; c.lineWidth = 1.6;
        for (let j = 0; j < 16; j++) { let px = x + rr(-0.6, 0.6) * sz, py = y + rr(-0.6, 0.6) * sz; c.beginPath(); c.moveTo(px, py); for (let q = 0; q < 3; q++) { px += rr(-0.22, 0.22) * sz; py += rr(-0.22, 0.22) * sz; c.lineTo(px, py); } c.stroke(); }
      }
      // the beast's chin-drag grooves: three side by side, curving in from where it lies
      const grooves = A.br ? [0.4, 2.5, 4.4].map(a => ({ a, d0: A.br + 0.3, d1: A.br + rr(3.5, 5.5), ox: A.bx - cx, oz: A.bz - cz })) : [{ a: Math.atan2(A.bx - cx, A.bz - cz), d0: r * 0.98, d1: r * 0.25, ox: 0, oz: 0 }];
      for (const gr of grooves) {
        for (const off of [-0.32, 0, 0.32]) {
          c.beginPath();
          for (let u = 0; u <= 1.0001; u += 0.05) {
            const d = gr.d0 + (gr.d1 - gr.d0) * u, bend = Math.sin(u * 3) * 0.25, a = gr.a + bend * (A.br ? 0.3 : 0.12);
            const px = (gr.ox + Math.sin(a) * d) * k + Math.cos(a) * off * k, py = (gr.oz + Math.cos(a) * d) * k - Math.sin(a) * off * k;
            if (u === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.strokeStyle = 'rgba(40,28,16,0.55)'; c.lineWidth = 0.16 * k; c.stroke();
          c.strokeStyle = 'rgba(168,140,98,0.35)'; c.lineWidth = 0.05 * k; c.stroke();
        }
      }
      // old strike dents with a raised lip, half full of water
      for (let i = 0; i < 5; i++) {
        const a = rnd() * 6.28, d = rr(0.3, 0.8) * r, x = Math.sin(a) * d * k, y = Math.cos(a) * d * k, sz = rr(0.5, 0.8) * k;
        c.fillStyle = 'rgba(150,124,86,0.45)'; c.beginPath(); c.ellipse(x, y, sz * 1.25, sz * 1.15, a, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(52,40,26,0.75)'; c.beginPath(); c.ellipse(x, y, sz, sz * 0.9, a, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(132,152,154,0.8)'; c.beginPath(); c.ellipse(x + sz * 0.1, y + sz * 0.1, sz * 0.62, sz * 0.5, a, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(226,236,238,0.55)'; c.beginPath(); c.ellipse(x - sz * 0.1, y - sz * 0.05, sz * 0.32, sz * 0.08, 0.4, 0, Math.PI * 2); c.fill();
      }
      // puddles with the sky in them
      for (let i = 0; i < 7; i++) {
        const a = rnd() * 6.28, d = rr(0.2, 0.92) * r, x = Math.sin(a) * d * k, y = Math.cos(a) * d * k, sz = rr(0.3, 0.75) * k, rot = rnd() * 3;
        // an irregular puddle: a few overlapping lobes, a dark wet edge, sky in the middle, a glint
        const lobes = Array.from({ length: 3 + (i % 3) }, () => [x + rr(-0.6, 0.6) * sz, y + rr(-0.4, 0.4) * sz, sz * rr(0.45, 0.8), sz * rr(0.3, 0.55), rot + rr(-0.5, 0.5)]);
        c.fillStyle = 'rgba(52,40,26,0.55)'; for (const l of lobes) { c.beginPath(); c.ellipse(l[0], l[1], l[2] * 1.18, l[3] * 1.25, l[4], 0, Math.PI * 2); c.fill(); }
        for (const l of lobes) { const gg = c.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2]); gg.addColorStop(0, 'rgba(178,196,198,0.9)'); gg.addColorStop(1, 'rgba(110,126,124,0.9)'); c.fillStyle = gg; c.beginPath(); c.ellipse(l[0], l[1], l[2], l[3], l[4], 0, Math.PI * 2); c.fill(); }
        c.strokeStyle = 'rgba(236,244,244,0.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(lobes[0][0] - sz * 0.1, lobes[0][1] - sz * 0.08, lobes[0][2] * 0.5, lobes[0][3] * 0.25, rot, 3.6, 5.4); c.stroke();
        for (let j = 0; j < 3; j++) { c.strokeStyle = 'rgba(90,120,60,0.6)'; c.lineWidth = 2; const l = lobes[j % lobes.length], aa = rnd() * 6.28; c.beginPath(); c.moveTo(l[0] + Math.cos(aa) * l[2] * 0.9, l[1] + Math.sin(aa) * l[3] * 0.9); c.lineTo(l[0] + Math.cos(aa) * l[2] * 0.9 + rr(-6, 6), l[1] + Math.sin(aa) * l[3] * 0.9 - 10); c.stroke(); }
      }
      // reed-folk and bird footprints near the rim, green slime at the waterline
      for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, d = rr(0.82, 0.98) * R; c.fillStyle = `rgba(${90 + rnd() * 40},${120 + rnd() * 30},60,0.35)`; c.beginPath(); c.ellipse(Math.sin(a) * d, Math.cos(a) * d, rr(10, 30), rr(5, 12), a, 0, Math.PI * 2); c.fill(); }
      for (let t = 0; t < 3; t++) { const a0 = rnd() * 6.28; for (let i = 0; i < 9; i++) { const a = a0 + i * 0.05, d = R * (0.9 - i * 0.03); const x = Math.sin(a) * d, y = Math.cos(a) * d; c.strokeStyle = 'rgba(50,38,24,0.6)'; c.lineWidth = 2; for (const da of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a + Math.PI + da) * 12, y + Math.cos(a + Math.PI + da) * 12); c.stroke(); } } }
      c.restore();
    });
    const fm = K3D.toon('#ffffff', { map: tex, transparent: true, depthWrite: false }); fm.polygonOffset = true; fm.polygonOffsetFactor = -1; fm.polygonOffsetUnits = -1;
    const floor = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), fm); floor.position.set(cx, 0.003, cz); floor.renderOrder = 1; floor.receiveShadow = true; g.add(floor);
    const spot = (dMin, dMax, m) => { for (let n = 0; n < 30; n++) { const a = rnd() * 6.28, d = rr(dMin, dMax) * r, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (!onStone(x, z, m) && !inBody(x, z)) return [x, z, a]; } return null; };
    // pebbles (flattened, in greys and browns), in little drifts
    const pebG = K3D.geo('ohs-pebble', () => new T.IcosahedronGeometry(0.1, 0).scale(1, 0.55, 0.8));
    for (let i = 0; i < 14; i++) {
      const p = spot(0.25, 0.97, 0); if (!p) continue;
      for (let j = 0; j < 5; j++) { const pb = mk(pebG, toon(['#8a8272', '#6a6254', '#a49a86', '#7a6a54'][(i + j) % 4]), { ink: INK, inkW: 0.4 }); pb.position.set(p[0] + rr(-0.5, 0.5), 0.02, p[1] + rr(-0.5, 0.5)); pb.scale.setScalar(rr(0.5, 1.6)); pb.rotation.y = rnd() * 6; g.add(pb); }
    }
    // pot shards: curved bits of painted terracotta
    for (let i = 0; i < 12; i++) {
      const p = spot(0.3, 0.95, 0); if (!p) continue;
      // a curved piece lying hump-up: an arc of a pot's wall, its axis flat on the ground
      const len = 0.7 + (i % 3) * 0.25, sh = mk(K3D.geo('ohs-shard|' + (i % 3), () => new T.CylinderGeometry(0.2, 0.18, 0.18, 8, 1, true, -len / 2, len).rotateX(-Math.PI / 2)), toon(i % 2 ? '#a8603a' : '#8a4a2e', { side: T.DoubleSide }), { ink: INK, inkW: 0.4 });
      sh.position.set(p[0], -0.15, p[1]); sh.rotation.set(rr(-0.15, 0.15), rnd() * 6, rr(-0.2, 0.2)); g.add(sh);
    }
    // sedge tufts round the rim and at the feet of the stones
    const bladeG = K3D.geo('ohs-blade', () => new T.ConeGeometry(0.03, 0.5, 3).translate(0, 0.25, 0));
    const tuft = (x, z, sc) => { for (let b = 0; b < 7; b++) { const bl = new T.Mesh(bladeG, toon(['#6f9a44', '#86a64a', '#a8a85a', '#5a8a3c'][b % 4])); const a = b / 7 * 6.28 + rnd(); bl.position.set(x + Math.sin(a) * 0.06, 0, z + Math.cos(a) * 0.06); bl.rotation.set(Math.cos(a) * rr(0.2, 0.6), 0, -Math.sin(a) * rr(0.2, 0.6)); bl.scale.set(1, sc * rr(0.6, 1.3), 1); g.add(bl); } };
    for (let i = 0; i < 46; i++) { const p = spot(0.86, 1.0, 0); if (p) tuft(p[0], p[1], rr(0.7, 1.2)); }
    for (const q of stones) for (let j = 0; j < 3; j++) { const a = rnd() * 6.28, x = q.x + Math.sin(a) * (q.w / 2 + 0.15), z = q.z + Math.cos(a) * (q.d / 2 + 0.15); if (Math.hypot(x - cx, z - cz) < r - 0.3) tuft(x, z, rr(0.5, 0.9)); }
    // an old hero's things: a bronze shield half sunk at the rim, a broken spear standing in the mud, a helmet upside
    // down with a flower growing in it
    const bronze = toon('#a8823e'), patina = toon('#5f9a86');
    { const p = spot(0.72, 0.85, 0.3); if (p) { const sg = new T.Group(); sg.position.set(p[0], -0.12, p[1]); sg.rotation.set(1.15, p[2] + 0.4, 0.2); g.add(sg);
      sg.add(mk(K3D.geo('ohs-shield', () => new T.CylinderGeometry(0.5, 0.5, 0.06, 22)), bronze, { ink: INK, inkW: 0.6 }));
      const rim = mk(K3D.geo('ohs-shieldRim', () => new T.TorusGeometry(0.5, 0.04, 6, 24).rotateX(Math.PI / 2)), patina, { ink: false }); sg.add(rim);
      const boss = mk(K3D.geo('ohs-shieldBoss', () => new T.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), patina); boss.position.y = 0.03; sg.add(boss); } }
    { const p = spot(0.55, 0.8, 0.4); if (p) { const sp = new T.Group(); sp.position.set(p[0], 0, p[1]); sp.rotation.set(0.35, p[2], 0.25); g.add(sp);
      const shaft = mk(K3D.geo('ohs-spear', () => new T.CylinderGeometry(0.03, 0.03, 1.4, 6).translate(0, 0.5, 0)), toon('#6a5030')); sp.add(shaft);
      const tip = mk(K3D.geo('ohs-spearTip', () => new T.ConeGeometry(0.06, 0.24, 4).translate(0, 0.12, 0)), patina); tip.position.y = 1.2; tip.rotation.z = 0.2; sp.add(tip);
      const rib = new T.Mesh(K3D.geo('ohs-ribbon', () => new T.PlaneGeometry(0.06, 0.4).translate(0, -0.2, 0)), toon('#c44a3a', { side: T.DoubleSide })); rib.position.y = 1.1; rib.rotation.set(0, 0.4, 0.3); sp.add(rib); } }
    { const p = spot(0.6, 0.9, 0.3); if (p) { const hg = new T.Group(); hg.position.set(p[0], 0.18, p[1]); hg.rotation.set(Math.PI - 0.25, p[2], 0.1); g.add(hg);
      const helm = mk(K3D.geo('ohs-helm', () => new T.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(1, 1.15, 1.1)), toon('#a8823e', { side: T.DoubleSide }), { ink: INK, inkW: 0.5 }); hg.add(helm);
      const crest = mk(K3D.geo('ohs-helmCrest', () => new T.BoxGeometry(0.05, 0.12, 0.42).translate(0, 0.27, 0)), toon('#b8463a')); hg.add(crest);
      // the flower in it (upright, in world space)
      const st = new T.Mesh(K3D.geo('ohs-flStem', () => new T.CylinderGeometry(0.01, 0.012, 0.34, 4).translate(0, 0.17, 0)), toon('#4f8a3a')); st.position.set(p[0], 0.18, p[1]); g.add(st);
      const fl = mk(K3D.geo('ohs-flHead', () => new T.SphereGeometry(0.06, 8, 6).scale(1, 0.5, 1)), toon('#f0c84a'), { ink: INK, inkW: 0.4 }); fl.position.set(p[0], 0.52, p[1]); g.add(fl);
      for (let i = 0; i < 6; i++) { const pe = new T.Mesh(K3D.geo('ohs-flPetal', () => new T.CircleGeometry(0.05, 6).rotateX(-Math.PI / 2).translate(0.07, 0, 0)), toon('#f6f2e6', { side: T.DoubleSide })); pe.position.set(p[0], 0.515, p[1]); pe.rotation.y = i * 1.047; g.add(pe); } } }
    // mushrooms on the old stone
    for (const q of stones.filter(q => q.kind === 'column')) for (let j = 0; j < 3; j++) {
      const a = rnd() * 6.28, m = mk(K3D.geo('ohs-mush', () => new T.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1)), toon(j % 2 ? '#e0c89a' : '#c49a5a'), { ink: INK, inkW: 0.4 });
      m.position.set(q.x + Math.sin(a) * 0.5, 0.06 + j * 0.05, q.z + Math.cos(a) * 0.5); g.add(m);
    }
  }

  /* ======================= the clearing, the rising stones, the temple ======================= */
  function clearing(K, g) {
    g.add(mudPatch(CL.x, CL.z, CL.r * HM.FLOOR_OUT + 0.12, 0, { round: true }));
    // the landing where the road comes in, the spit toward the rising stones
    for (const id of ['landing', 'spit']) { const s = solidsAll.find(q => q.id === id); g.add(mudPatch(s.x, s.z, 1.75, s.rot)); }
    for (const s of solidsAll.filter(q => q.kind === 'stone' && Math.hypot(q.x - CL.x, q.z - CL.z) < CL.r)) { const sl = O.slab({ w: s.w, d: s.d, h: 0.32 }); sl.position.set(s.x, HM.STONE, s.z); sl.rotation.y = s.rot; g.add(sl); }
    // the sheltered brazier: under a leaning marble slab propped on a broken column
    const bz = HM.feat.braziers.find(b => b.id === 'brazC');
    const col = O.column({ h: 2.6, r: 0.36, broken: 0.9, moss: 1 }); col.position.set(bz.x - 1.2, 0, bz.z - 0.4); g.add(col);
    const lean = O.slab({ w: 2.8, d: 1.6, h: 0.25 }); lean.position.set(bz.x - 0.3, 2.35, bz.z - 0.1); lean.rotation.set(0.05, 0.3, -0.38); g.add(lean);
    // old broken columns and a toppled capital round the edge, a reed-folk shelter of reeds
    for (const [x, z, h, b] of [[7.5, -79.5, 3.2, 0.55], [-8.8, -88.5, 2.4, 0.7], [6.4, -91.2, 2.0, 0.4], [-2.5, -74.4, 1.8, 0.35]]) { const c = O.column({ h, r: 0.42, broken: b, moss: 1.2, paint: true }); c.position.set(x, -0.05, z); c.rotation.y = rr(0, 6); g.add(c); }
    const cap = O.column({ h: 0.3, r: 0.42 }); cap.position.set(3.4, 0.28, -77.4); cap.rotation.set(1.45, 2.0, 0.15); g.add(cap);
    arenaDress(g, { key: 'clear', x: CL.x, z: CL.z, r: CL.r, bx: HM.arenas.clear.body.x, bz: HM.arenas.clear.body.z });
  }
  function risingStones(K, live) {
    SC.rise = [];
    HM.rise.forEach(([x, z], i) => {
      const s = O.slab({ w: 2.3, d: 2.3, h: 0.9, cracks: i % 2 === 0 }); s.position.set(x, -1.4, z); s.rotation.y = 0.3 + i * 0.4; s.userData.live = true; live.add(s);
      // weed hanging off the edge once it is up
      for (let k = 0; k < 3; k++) { const w = new T.Mesh(K3D.geo('ohs-rweed', () => new T.PlaneGeometry(0.3, 0.6).translate(0, -0.3, 0)), toon('#4f7a3a', { side: T.DoubleSide })); const a = k * 2.1; w.position.set(Math.sin(a) * 1.15, 0, Math.cos(a) * 1.15); w.rotation.y = a; s.add(w); }
      SC.rise.push({ g: s, i, x, z, up: 0, splashed: false });
    });
  }
  function temple(K, g, live) {
    // the mud floor, mosaic showing through in places, the marble islands
    g.add(mudPatch(TP.x, TP.z, TP.r * HM.FLOOR_OUT + 0.12, 0, { round: true }));
    arenaDress(g, { key: 'temple', x: TP.x, z: TP.z, r: TP.r, bx: TP.x, bz: TP.z, br: HM.arenas.temple.body.r });
    for (const [dx, dz, r] of [[-2.5, 6.5, 1.4], [4.8, -1.2, 1.1], [-7.2, -1.8, 1.0], [2.0, -8.6, 1.2]]) {
      const mo = new T.Mesh(K3D.geo('ohs-mosaicPatch|' + r, () => { const c = new T.CircleGeometry(r, 18); const a = c.attributes.position; for (let i = 1; i < a.count; i++) { const k = 0.7 + rnd() * 0.4; a.setXY(i, a.getX(i) * k, a.getY(i) * k); } return c.rotateX(-Math.PI / 2); }), M('mosaicM', () => K3D.toon('#ffffff', { map: O.mosaicTex() })));
      mo.position.set(TP.x + dx, 0.012, TP.z + dz); mo.rotation.y = rr(0, 6); mo.receiveShadow = true; g.add(mo);
    }
    for (const s of HM.templeSlabs) { const sl = O.slab({ w: s[2], d: s[3], h: 0.32 }); sl.position.set(TP.x + s[0], HM.STONE, TP.z + s[1]); sl.rotation.y = s[4]; g.add(sl); }
    // the porch: a stepped marble platform, two columns and the carved gable over the cover brazier
    const porch = solidsAll.find(s => s.id === 'porch');
    const ps = O.slab({ w: porch.w, d: porch.d, h: 0.4, cracks: true }); ps.position.set(porch.x, HM.STONE, porch.z); g.add(ps);
    for (let i = 0; i < 2; i++) { const st = O.slab({ w: porch.w - 0.8 - i * 0.6, d: 0.5, h: 0.3, cracks: false }); st.position.set(porch.x, -0.06 - i * 0.12, porch.z + porch.d / 2 + 0.25 + i * 0.5); g.add(st); }
    // its roof came down long ago: one column still stands, one is broken; the carved gable lies face-up in the mud
    { const c = O.column({ h: 4.6, r: 0.38, capital: 'ionic', moss: 0.6, paint: true }); c.position.set(porch.x - 3.0, HM.STONE, porch.z - 0.9); g.add(c); }
    { const c = O.column({ h: 4.6, r: 0.38, broken: 0.5, moss: 0.8, paint: true }); c.position.set(porch.x + 3.0, HM.STONE, porch.z - 0.9); g.add(c); }
    { const ped = O.pediment({ w: 7.2, h: 1.6, d: 1.0 }); ped.position.set(porch.x + 6.4, -0.25, porch.z + 1.2); ped.rotation.set(-Math.PI / 2 + 0.22, 0.35, 0); g.add(ped); }
    // the back of the old temple still stands beyond the ring: two tall columns, the lintel and the carved gable,
    // facing the way the heroes come (a backdrop, outside the fight)
    { const bx = TP.x - 0.5, bz = TP.z - TP.r - 4.2, mm = M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() }));
      const base = O.slab({ w: 10.5, d: 2.6, h: 0.6, cracks: true }); base.position.set(bx, -0.2, bz); g.add(base);
      for (const sx of [-1, -0.33, 0.33, 1]) { const c = O.column({ h: 7.6, r: 0.5, capital: 'ionic', moss: 1.1, paint: sx > 0 }); c.position.set(bx + sx * 4.3, 0.1, bz); g.add(c); }
      const arch = mk(new T.BoxGeometry(10.2, 0.6, 1.2), mm); arch.position.set(bx, 8.75, bz); g.add(arch);
      const frieze = mk(new T.BoxGeometry(10.0, 0.5, 1.1), M('keyM', () => { const tx = O.keyBand('#2a2220', '#b9694a'); tx.repeat.set(9, 1); return K3D.toon('#ffffff', { map: tx }); })); frieze.position.set(bx, 9.3, bz); g.add(frieze);
      const ped = O.pediment({ w: 10.6, h: 2.2, d: 1.2 }); ped.position.set(bx, 9.55, bz); ped.rotation.z = -0.03; g.add(ped);
      // ivy down one side, a bird's nest on the lintel
      for (let i = 0; i < 14; i++) { const l = mk(K3D.geo('ohs-ivyL', () => { const s2 = new T.SphereGeometry(0.16, 6, 4); s2.scale(1, 0.8, 0.3); return s2; }), toon(i % 2 ? '#4f7a3a' : '#6a9a48'), { ink: false }); l.position.set(bx + 4.3 + rr(-0.5, 0.5), 8.6 - i * 0.55 + rr(-0.2, 0.2), bz + 0.55); g.add(l); }
      const nest = mk(K3D.geo('ohs-nest', () => new T.TorusGeometry(0.35, 0.14, 6, 12).rotateX(Math.PI / 2)), toon('#8a6a44')); nest.position.set(bx - 3.2, 9.15, bz + 0.2); g.add(nest);
    }
    // offerings on the porch steps: pots, wreaths, a toy boat
    for (const [x, z, k] of [[-2.2, 1.2, 0], [2.6, 1.3, 1], [-2.9, 0.4, 2]]) { const p = O.amphora({ h: 0.5, kind: ['amphora', 'krater', 'hydria'][k], k }); p.position.set(porch.x + x, HM.STONE + 0.0, porch.z + z); g.add(p); }
    for (const [x, z] of [[-1.2, 1.4], [1.4, 1.45]]) { const wr = mk(K3D.geo('ohs-offWreath', () => new T.TorusGeometry(0.2, 0.05, 5, 14).rotateX(Math.PI / 2)), toon('#5f9a4a')); wr.position.set(porch.x + x, HM.STONE + 0.03, porch.z + z); g.add(wr); }
    { const tb = new T.Group(); tb.position.set(porch.x + 0.4, HM.STONE + 0.06, porch.z + 1.5); tb.rotation.y = 0.5; g.add(tb); const hull = mk(K3D.geo('ohs-toyHull', () => { const s = new T.SphereGeometry(0.18, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); s.scale(0.6, 0.6, 1.4); return s; }), toon('#c76a3c', { side: T.DoubleSide })); tb.add(hull); const mast = mk(new T.CylinderGeometry(0.01, 0.01, 0.3, 4), toon('#5a4430')); mast.position.y = 0.15; tb.add(mast); const sail = new T.Mesh(new T.PlaneGeometry(0.16, 0.18), toon('#f2ead6', { side: T.DoubleSide })); sail.position.set(0, 0.17, 0); tb.add(sail); }
    // the ring of columns: fluted, leaning, some broken, two fallen across the mud; lintels on a few neighbours
    for (const c of HM.columns) {
      if (c.gone) continue;
      if (c.fallen) {
        const col = O.column({ h: c.flen, r: 0.46, moss: 1.4 }); col.position.set(c.fx, 0.4, c.fz); col.rotation.set(Math.PI / 2, 0, 0); const holder = new T.Group(); holder.add(col); col.position.set(0, 0.4, -c.flen / 2); holder.position.set(c.fx, 0, c.fz); holder.rotation.y = c.frot + Math.PI; g.add(holder);
        continue;
      }
      // the south half (between the camera and the fight) is snapped off low so it never hides a hero; the north half stands tall
      const h = c.breach ? 6.8 : [7.2, 2.2, 1.4, 3.0, 4.4, 7.0, 0, 0, 7.0, 7.2, 6.9, 0, 7.3, 3.4, 1.8, 2.6][c.i] || 7.0;
      const broken = h < 6 ? 1 : 0;
      const col = O.column({ h: broken ? 7 : h, r: 0.5, broken: broken ? h / 7 : 0, moss: 1.0 + (c.i % 3) * 0.3, paint: c.i % 4 === 1 });
      col.position.set(c.x, -0.1, c.z); col.rotation.set(c.lean * (c.breach ? 3 : 1), c.a, c.lean * 0.7); g.add(col);
      c.vis = { h: broken ? h : h + 0.84, broken };
    }
    for (let i = 1; i < 16; i++) {
      const a = HM.columns[i], b = HM.columns[(i + 1) % 16];
      if (!a.vis || !b.vis || a.vis.broken || b.vis.broken || a.breach || b.breach || a.z > TP.z - 1 || b.z > TP.z - 1) continue;
      const lin = mk(new T.BoxGeometry(0.7, 0.5, Math.hypot(b.x - a.x, b.z - a.z) + 0.6), M('marbleM', () => K3D.toon('#ffffff', { map: O.marbleTex() })));
      lin.position.set((a.x + b.x) / 2, Math.min(a.vis.h, b.vis.h) + 0.15, (a.z + b.z) / 2); lin.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); lin.rotation.z = rr(-0.03, 0.03); g.add(lin);
    }
    // the fallen goddess, half under water outside the ring, reeds growing from her raised hand
    const gd = O.statue({ h: 5.2, pose: 'lying' }); gd.position.set(TP.x - 19, -0.75, TP.z + 3); gd.rotation.y = 1.9; g.add(gd);
    SC.goddessHand = gd;
    // ivy and moss draped on the columns
    // (sprigs of ivy: a creeping stem with three-lobed leaves either side, flat to the stone)
    const ivyLeaf = K3D.geo('ohs-ivyLeaf', () => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.09, 0.0, 0.11, 0.06); sh.lineTo(0.06, 0.07); sh.quadraticCurveTo(0.06, 0.14, 0, 0.19); sh.quadraticCurveTo(-0.06, 0.14, -0.06, 0.07); sh.lineTo(-0.11, 0.06); sh.quadraticCurveTo(-0.09, 0.0, 0, 0); return new T.ShapeGeometry(sh, 3); });
    for (let i = 0; i < 40; i++) { const c = HM.columns[(i * 7) % 16]; if (c.gone || c.fallen) continue; const a = rr(0, 6.28), y0 = rr(0.2, 3.2);
      const sp = new T.Group(); sp.position.set(c.x + Math.sin(a) * 0.515, y0, c.z + Math.cos(a) * 0.515); sp.rotation.y = a; g.add(sp);
      const stem = new T.Mesh(K3D.geo('ohs-ivyStem', () => new T.CylinderGeometry(0.008, 0.01, 0.75, 4).translate(0, 0.3, 0)), toon('#5a4a30')); stem.rotation.z = (i % 3 - 1) * 0.25; sp.add(stem);
      for (let k = 0; k < 5; k++) { const lf = new T.Mesh(ivyLeaf, toon((i + k) % 3 ? '#3f7a34' : '#5a8e3e', { side: T.DoubleSide })); const sx = k % 2 ? 1 : -1; lf.position.set(sx * 0.03 + stem.rotation.z * -k * 0.15, k * 0.15 - 0.04, 0.012 + (k % 2) * 0.008); lf.rotation.z = sx * -0.6 + (k * 0.37 % 0.3); lf.scale.setScalar(0.75 + ((i + k * 3) % 4) * 0.12); sp.add(lf); }
    }
  }

  /* ======================= plants, lilies, mist, the far layer ======================= */
  // inside a hut's floor or under its eaves (the reed roofs overhang about 0.5)
  function inHut(x, z, m = 0.7) {
    for (const h of SC.huts || []) {
      const dx = x - h.position.x, dz = z - h.position.z, c = Math.cos(h.rotation.y), s = Math.sin(h.rotation.y);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < h.userData.W / 2 + m && Math.abs(lz) < h.userData.D / 2 + m) return true;
    }
    return false;
  }
  function plants(K) {
    const kinds = { reed: { h: 2.8, n: 0 }, cattail: { h: 1.9, n: 0 }, sedge: { h: 0.8, n: 0 }, iris: { h: 0.9, n: 0 }, dry: { h: 1.4, n: 0 } };
    const spots = { reed: [], cattail: [], sedge: [], iris: [], dry: [] };
    // density: a noise-like field; thick beds along the way, open water lanes, a ring round each arena
    const dens = (x, z) => 0.5 + 0.3 * Math.sin(x * 0.21 + z * 0.13) * Math.cos(z * 0.17 - x * 0.07) + 0.2 * Math.sin(x * 0.53 + 1.3) * Math.sin(z * 0.41);
    const place = (x, z) => {
      if (walkable(x, z, 0.55) || inArena(x, z, 0.4)) return;
      const d = dens(x, z), rd = HM.roadNear(x, z).d;
      const nearRoad = rd < 6, k = rnd();
      if (d < 0.35 && rd > 3) return; // open water
      if (inHut(x, z)) return; // never up through a hut's floor
      const kind = rd < 1.9 ? (k < 0.55 ? 'sedge' : k < 0.8 ? 'iris' : 'cattail') : nearRoad ? (k < 0.4 ? 'cattail' : k < 0.75 ? 'reed' : k < 0.88 ? 'sedge' : k < 0.95 ? 'iris' : 'dry') : (k < 0.6 ? 'reed' : k < 0.85 ? 'cattail' : 'dry');
      spots[kind].push([x, z]);
    };
    for (let z = 14; z > -150; z -= 0.55) for (let x = -48; x < 48; x += 0.55) {
      const rd = HM.roadNear(x, z).d, far = Math.max(0, rd - 12);
      const p = rd < 12 ? 0.55 : 0.55 * Math.exp(-far / 22);
      if (rnd() < p * 0.9) place(x + rr(-0.3, 0.3), z + rr(-0.3, 0.3));
    }
    // round the temple's rim and the clearing's edge
    for (let i = 0; i < 900; i++) { const a = rnd() * 6.28, r = TP.r + rr(1.5, 9); place(TP.x + Math.sin(a) * r, TP.z + Math.cos(a) * r); }
    for (let i = 0; i < 500; i++) { const a = rnd() * 6.28, r = CL.r + rr(0.8, 6); place(CL.x + Math.sin(a) * r, CL.z + Math.cos(a) * r); }
    // instanced by kind and by a band of z (so bands off screen are skipped)
    const m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color();
    let total = 0;
    for (const [kind, list] of Object.entries(spots)) {
      const bands = new Map();
      for (const p of list) { const b = Math.floor(p[1] / 24); if (!bands.has(b)) bands.set(b, []); bands.get(b).push(p); }
      for (const ls of bands.values()) {
        const im = new T.InstancedMesh(plantGeo(kind), plantMat(kind, kinds[kind].h), ls.length);
        ls.forEach(([x, z], i) => {
          const s = rr(0.75, 1.25) * (kind === 'reed' ? 1 : 1);
          q.setFromAxisAngle(V(0, 1, 0), rr(0, 6.28));
          m4.compose(V(x, kind === 'sedge' || kind === 'iris' ? WY : WY - 0.1, z), q, V(s, s * rr(0.85, 1.2), s)); im.setMatrixAt(i, m4);
          const k = rnd(); col.setRGB(0.85 + k * 0.25, 0.88 + rnd() * 0.2, 0.8 + rnd() * 0.15); im.setColorAt(i, col);
        });
        im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.live = true; im.userData.plant = kind;
        (SC.plantIMs || (SC.plantIMs = [])).push(im);
        K.add(im); total += ls.length;
      }
    }
    SC.plantCount = total; SC.plantSpots = spots;
  }
  function lilies(K) {
    const pads = [], flowers = [];
    for (let i = 0; i < 2600; i++) {
      const x = rr(-40, 40), z = rr(12, -150);
      if (walkable(x, z, 0.6) || inArena(x, z, 0.5)) continue;
      const d = Math.sin(x * 0.3 + 2) * Math.cos(z * 0.21) + Math.sin(x * 0.11 - z * 0.09);
      if (d < 0.35) continue;
      for (let k = 0; k < 3; k++) { const px = x + rr(-0.6, 0.6), pz = z + rr(-0.6, 0.6); pads.push([px, pz, rr(0.18, 0.42)]); if (rnd() < 0.14) flowers.push([px + 0.05, pz, rnd() < 0.6]); }
    }
    const pm = M('lilyPad', () => K3D.toon('#ffffff', { map: decalTex('lily'), alphaTest: 0.5 }));
    const im = new T.InstancedMesh(K3D.geo('ohs-lilyQ', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), pm, pads.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color();
    pads.forEach(([x, z, s], i) => { q.setFromAxisAngle(V(0, 1, 0), rr(0, 6.28)); m4.compose(V(x, WY + 0.012, z), q, V(s * 2, 1, s * 2)); im.setMatrixAt(i, m4); col.setRGB(0.85 + rnd() * 0.25, 0.9 + rnd() * 0.2, 0.8 + rnd() * 0.2); im.setColorAt(i, col); });
    im.receiveShadow = true; im.userData.live = true; im.computeBoundingSphere(); K.add(im);
    // the flowers: a cup of pointed petals, white or pink, a gold middle
    const fb = PB();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; fb.blade(Math.sin(a) * 0.02, Math.cos(a) * 0.02, 0.11, 0.035, Math.sin(a) * 0.9, Math.cos(a) * 0.9, C3('#fff8f0'), C3('#ffffff'), 2); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; fb.blade(Math.sin(a) * 0.01, Math.cos(a) * 0.01, 0.12, 0.03, Math.sin(a) * 0.45, Math.cos(a) * 0.45, C3('#fff0f4'), C3('#ffffff'), 2); }
    fb.cyl(0, 0.01, 0, 0.025, 0.04, C3('#f2c83a'), 6);
    const fm = M('lilyFlower', () => { const m = K3D.toon('#ffffff', { side: T.DoubleSide }); m.vertexColors = true; return m; });
    const fim = new T.InstancedMesh(fb.geo(), fm, flowers.length);
    flowers.forEach(([x, z, white], i) => { q.setFromAxisAngle(V(0, 1, 0), rr(0, 6.28)); m4.compose(V(x, WY + 0.02, z), q, V(1.3, 1.3, 1.3)); fim.setMatrixAt(i, m4); col.set(white ? '#ffffff' : '#ffb0c8'); fim.setColorAt(i, col); });
    fim.userData.live = true; fim.computeBoundingSphere(); K.add(fim);
  }
  function mist(K) {
    SC.mists = [];
    const mm = M('mistM', () => K3D.flat('#f4f2e8', { map: O.mistTex(), transparent: true, depthWrite: false, opacity: 0.5 }));
    for (let i = 0; i < 46; i++) {
      const x = rr(-60, 60), z = rr(-10, -190), s = rr(10, 24);
      if (HM.roadNear(x, z).d < 14 || Math.hypot(x - CL.x, z - CL.z) < CL.r + 10 || Math.hypot(x - TP.x, z - TP.z) < TP.r + 10 || z > -20) continue;
      const m = new T.Mesh(K3D.geo('ohs-mistQ', () => new T.PlaneGeometry(1, 0.5)), mm);
      m.scale.set(s, s * 0.6, 1); m.position.set(x, rr(0.2, 1.4), z); m.renderOrder = 8; m.userData.live = true;
      K.add(m); SC.mists.push({ m, x, z, v: rr(0.08, 0.25), ph: rnd() * 6 });
    }
  }
  function farLayer(K, g) {
    // drowned trees standing in the water, cypress islands, low far shores, rows of reeds thinning into haze
    for (let i = 0; i < 46; i++) {
      const a = rnd(), x = (rnd() < 0.5 ? -1 : 1) * rr(16, 70), z = rr(-20, -220);
      if (inArena(x, z, 4) || walkable(x, z, 3)) continue;
      const t = a < 0.55 ? O.olive({ h: rr(3, 6), drowned: true }) : a < 0.8 ? O.olive({ h: rr(3, 5) }) : O.fig({ h: rr(2.6, 3.6) });
      t.position.set(x, WY - 0.3, z); t.rotation.y = rr(0, 6); g.add(t);
    }
    for (const [x, z, n] of [[-46, -60, 7], [42, -40, 5], [-34, -150, 9], [52, -130, 6], [-70, -105, 8], [30, -190, 8], [-12, -205, 10]]) {
      const isl = mudPatch(x, z, n * 0.9, rr(0, 6), { y: 0.0 }); g.add(isl);
      for (let k = 0; k < n; k++) { const c = O.cypress({ h: rr(5, 9) }); c.position.set(x + rr(-n * 0.6, n * 0.6), 0, z + rr(-n * 0.4, n * 0.4)); g.add(c); }
      for (let k = 0; k < 2; k++) { const o = O.olive({ h: rr(3, 4.5) }); o.position.set(x + rr(-n * 0.7, n * 0.7), 0, z + rr(-n * 0.5, n * 0.5)); g.add(o); }
    }
    // (the far shores, layered hills with their fields, groves and villages, are in olympushydra-detail.js)
  }

  /* ======================= the heroes ======================= */
  function heroes(K) {
    SC.hero = [];
    for (const id of [0, 1]) {
      const h = K3D.hero(id); h.userData.live = true; K.add(h);
      K3D.dress(h, 'olympushydra');
      const gear = id === 0 ? OLYHYDRA_GEAR.torch() : OLYHYDRA_GEAR.sword();
      h.add(gear);
      if (id === 1) h.add(gear.userData.trail);
      let mud = null, flap = null; h.traverse(o => { if (o.userData.mud) mud = o.userData.mud; if (o.userData.flap) flap = o.userData.flap; });
      K3D.seeThrough(h, PCOL[id]);
      const blob = K3D.blob(PCOL[id]); K.add(blob);
      SC.hero.push({ h, gear, blob, mud, flap, lastFoot: null, footSide: 0, swingWas: 0 });
    }
    // the torch's warm pool of light (small), and a pool shared by the nearest lit braziers
    SC.torchLight = new T.PointLight('#ffb060', 0, 5.5, 1.6); SC.torchLight.castShadow = false; K.add(SC.torchLight);
    SC.brazLights = [0, 1, 2].map(() => { const l = new T.PointLight('#ffa050', 0, 6.5, 1.6); K.add(l); return l; });
  }
  const tmp = V(), tmp2 = V();
  function poseHeroes(st, dt, t) {
    const ps = G.players, open = st.phase === 'open', u = st.phaseT;
    for (const k of [0, 1]) {
      const hh = SC.hero[k], h = hh.h, p = ps[k], b = p.b3, hs = st.hero[k];
      const sp = Math.hypot(b.vx, b.vz) / (PHYS.maxRun / K3D.U);
      let y = b.y, mood = b.teeter > 0 ? 'whoa' : null, heading = b.heading;
      if (hs.water > 0) { y = HM.WATER_Y + 0.35 + Math.sin(t * 9) * 0.05; mood = 'whoa'; }
      if (hs.daze > 0 && !hs.fling) mood = 'sit';
      // face what Pip is burning
      if (k === 0 && hs.holdTgt) { const o = hs.holdTgt.o, [tx, tz] = hs.holdTgt.k === 'plates' ? OLYHYDRA.bandAt(o) : [o.x, o.z]; heading = Math.atan2(tx - b.x, tz - b.z); }
      // and Bo turns to the band Bo is chopping
      if (k === 1 && hs.swing > 0) { let best = 2.5; for (const hd of st.heads) if (hd.state === 'stuck') { const [cx, cz] = OLYHYDRA.bandAt(hd), d = Math.hypot(cx - b.x, cz - b.z); if (d < best) { best = d; heading = Math.atan2(cx - b.x, cz - b.z); } } }
      if (open) heading = u > 8.5 ? Math.PI + (k ? -0.4 : 0.4) * Math.min(1, (u - 8.5)) * (u < 11 ? 1 : 0) : Math.PI;
      K3D.heroPose(h, { x: b.x, y, z: b.z, heading, speed: hs.daze > 0 ? 0 : Math.min(1, sp), vy: b.vy, land: b.land, hands: null, mood, stun: hs.daze > 0 }, dt);
      if (hs.fling) { h.rotation.x = Math.sin(t * 14) * 0.6; h.rotation.z = t * 12 % 6.28; } else { h.rotation.x = 0; h.rotation.z = 0; }
      // the gear
      const g = hh.gear;
      let hand = null;
      if (k === 0) {
        const lit = open ? u > 10.4 : st.torch;
        if (hs.wave > 0 && !open) { const w = hs.wave / OLYHYDRA.S.WAVE; g.position.set(0.18, 0.55, 0.05); g.rotation.set(0, 0, Math.sin((1 - w) * Math.PI * 3) * 0.5); }
        else if (hs.holdTgt && hs.hold > 0) { g.position.set(0.3, 0.32, 0.18); g.rotation.set(hs.holdTgt.k === 'stump' ? 0.55 : hs.holdTgt.k === 'plates' ? 0.8 : 1.1, 0, -0.2); } // up at a stump, level at a hedge
        else { g.position.set(0.42, 0.02 + Math.abs(Math.sin(h.userData.anim.phase)) * 0.03, 0.12); g.rotation.set(0.12 + Math.min(0.3, sp * 0.25), 0, -0.12); }
        g.set(lit, t, hs.holdTgt && hs.hold > 0 ? 1.35 : 1);
        g.updateMatrixWorld(true); hand = g.localToWorld(tmp.set(0, 0.45, 0)).clone();
        K3D.heroPose(h, { x: b.x, y, z: b.z, heading, speed: 0, vy: 0, hands: [null, hand], mood }, 0);
        // the cloak flaps as Pip runs
        if (hh.flap) hh.flap.rotation.x = 0.1 + Math.min(0.8, sp * 0.7) + Math.sin(t * 9) * 0.06 * Math.min(1, sp + 0.2);
        // its light: a small warm pool
        g.userData.tip.getWorldPosition(tmp2);
        SC.torchLight.position.copy(tmp2).add(tmp.set(0, 0.25, 0));
        SC.torchLight.intensity = lit ? 2.2 + Math.sin(t * 13) * 0.25 + Math.sin(t * 29) * 0.15 : 0;
        if (lit && Math.random() < dt * 6) SC.pfx.emit('spark', tmp2.x, tmp2.y + 0.3, tmp2.z, (Math.random() - 0.5) * 0.4, 1.2, (Math.random() - 0.5) * 0.4, 0.7, 0.8);
        if (hs.holdTgt && hs.hold > 0 && Math.random() < dt * 30) SC.pfx.emit('spark', tmp2.x, tmp2.y + 0.2, tmp2.z, (Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2, 0.6, 1.0);
      } else {
        const drawn = !open || u > 9.2;
        const sw = hs.swing > 0 ? 1 - hs.swing / OLYHYDRA.S.SWING : -1;
        const trail = g.userData.trail;
        if (!drawn) { g.position.set(0.1, 0.45, -0.38); g.rotation.set(Math.PI, 0, 0.3); trail.visible = false; }
        else if (sw >= 0) {
          // the swing: raised behind, slashing down across the front
          const a = sw < 0.25 ? sw / 0.25 : 1, b2 = sw < 0.25 ? 0 : (sw - 0.25) / 0.75;
          g.position.set(-0.36 + b2 * 0.5, 0.5 - b2 * 0.15, 0.1 + b2 * 0.25);
          g.rotation.set(-0.9 * a + b2 * 2.6, 0.2, 1.0 * a - b2 * 2.2);
          trail.visible = sw > 0.2 && sw < 0.85; trail.position.set(0.05, 0.45, 0.25); trail.rotation.set(-0.2, 0, -0.4 + b2 * 0.5);
          trail.material.opacity = 0.55 * (1 - Math.abs(sw - 0.5) * 2);
        } else { g.position.set(-0.4, 0.36 + Math.abs(Math.sin(h.userData.anim.phase)) * 0.03, 0.14); g.rotation.set(0.35 + Math.min(0.4, sp * 0.3), 0, 0.25); trail.visible = false; }
        g.updateMatrixWorld(true); hand = g.localToWorld(tmp.set(0, 0, 0)).clone();
        K3D.heroPose(h, { x: b.x, y, z: b.z, heading, speed: 0, vy: 0, hands: [hand, null], mood }, 0);
      }
      // mud builds up
      if (hh.mud) hh.mud.opacity = Math.min(0.9, hs.mud * 1.2);
      // the blob (a round shadow) and the name tag spot
      const gy = MOVER3.floorAt(st.w, b.x, b.z, b.y + 0.3, 0);
      K3D.placeBlob(hh.blob, b.x, gy > -5 ? gy : 0, b.z, Math.max(0, b.y - (gy > -5 ? gy : 0)));
      const sc = K3D.toScreen(b.x, b.y + K3D.HERO.h + 0.3, b.z); p.x = sc.x - p.w / 2; p.y = sc.y;
      // footprints in the mud
      if (b.ground && b.on && b.on.kind === 'mud' && hs.water <= 0) {
        if (!hh.lastFoot || Math.hypot(b.x - hh.lastFoot[0], b.z - hh.lastFoot[1]) > 0.42) {
          hh.lastFoot = [b.x, b.z]; hh.footSide ^= 1;
          const side = hh.footSide ? 0.12 : -0.12, hd = b.heading;
          addFoot(b.x + Math.cos(hd) * side, b.z - Math.sin(hd) * side, hd);
        }
      }
      if (b.land && b.on && b.on.kind === 'mud') SC.pfx.burst('mud', b.x, 0.05, b.z, 5, 1.2, 1.6, 0.6, 0.6);
    }
  }
  // footprints: one instanced family, recycled
  function footprints(K) {
    const N = 360;
    const im = new T.InstancedMesh(K3D.geo('ohs-footQ', () => new T.PlaneGeometry(0.2, 0.26).rotateX(-Math.PI / 2)), (() => { const m = K3D.flat('#ffffff', { map: decalTex('foot'), transparent: true, depthWrite: false }); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; })(), N);
    im.count = 0; im.frustumCulled = false; im.userData.live = true; im.renderOrder = 1; K.add(im);
    SC.feet = { im, n: 0, N };
  }
  const fm4 = new T.Matrix4(), fq = new T.Quaternion();
  function addFoot(x, z, hd) {
    const F = SC.feet, i = F.n % F.N; F.n++;
    fq.setFromAxisAngle(V(0, 1, 0), hd); fm4.compose(V(x, 0.012, z), fq, V(1, 1, 1)); F.im.setMatrixAt(i, fm4);
    F.im.count = Math.min(F.N, F.n); F.im.instanceMatrix.needsUpdate = true;
  }
  // decals that remember the fight: craters (fill with water), skids, scorched rings, scuffs on stone, ash
  function decals(K) {
    SC.decals = [];
    const mats = {};
    for (const k of ['crater', 'water', 'scorch', 'skid', 'scuff', 'ash']) { const m = K3D.flat('#ffffff', { map: decalTex(k), transparent: true, depthWrite: false }); m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -3; mats[k] = m; }
    SC.decalMats = mats;
  }
  function addDecal(kind, x, z, s, rot = 0, y = 0.015) {
    let d = SC.decals.length >= 70 ? SC.decals.shift() : null;
    if (!d) { d = { m: new T.Mesh(K3D.geo('ohs-decalQ', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), SC.decalMats[kind]), fill: null }; d.m.renderOrder = 2; d.m.userData.live = true; SC.K.add(d.m); }
    d.m.material = SC.decalMats[kind]; d.m.position.set(x, y, z); d.m.scale.set(s, 1, s * (kind === 'skid' ? 2.2 : 1)); d.m.rotation.y = rot; d.m.visible = true;
    if (d.fill) { d.fill.visible = false; }
    if (kind === 'crater') { if (!d.fill) { d.fill = new T.Mesh(K3D.geo('ohs-decalQ', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), SC.decalMats.water); d.fill.renderOrder = 2; d.fill.userData.live = true; SC.K.add(d.fill); } d.fill.position.set(x, y + 0.003, z); d.fill.scale.set(0.01, 1, 0.01); d.fill.visible = true; d.born = SC.t; d.s = s; }
    SC.decals.push(d);
    return d;
  }

  /* ======================= build ======================= */
  SC.build = function (K, st) {
    O.seed(4404);
    SC.K = K; SC.t = 0; SC.lastFx = st.fxSeq || 0; SC.bobs = []; SC.cloths = []; SC.camInit = false;
    SC.wind = O.windU(); SC.cutU = { uCut: { value: new T.Vector4(0, 0, 0, 0) }, uCutR: { value: 3.2 } };
    // the light: gold late afternoon, the sun low over the left shoulder (long shadows toward the far right)
    K.sun.color.set('#ffe6bc'); K.amb.color.set('#dfe6f6');
    K.sunDir.set(-0.62, 0.55, 0.56).normalize();
    K.sun.shadow.mapSize.set(4096, 4096);
    K.scene.fog = new T.Fog('#e2e0cc', 60, 400);
    K.scene.background = new T.Color('#e8e4cc');
    K.bloom = { strength: 0.32, threshold: 1.25, radius: 0.8 };
    K.maxBlur = 1.2; K.focusRange = 30;
    // contact shadows where things stand in the mud and the water, and one grade over the whole picture (a touch more
    // contrast and colour, cool in the shade, warm in the light)
    K.ao = { strength: 1.0, radius: 1.15 };
    K.grade = { sat: 1.06, contrast: 0.2, lift: [0.012, 0.014, 0.02], gain: [1.0, 0.99, 0.965], shadow: [-0.012, 0.0, 0.018], high: [0.02, 0.012, -0.012] };
    SC.sky = O.sky(K, { top: '#6aa8de', horizon: '#f6ead0', glow: '#ffe2a8', low: '#e2e0cc', sun: [-0.62, 0.3, -0.72], banks: 30, gap: [Math.atan2(-110, -1750), 0.42] });
    SC.olympus = O.mountain(K, { x: -110, z: -1750, h: 340, r: 900, shape: 0.9, beltY: [0.14, 0.26], belt: 10, templeK: 0.015, haze: '#d6dce6', hazeK: 0.38 });
    water(K);
    const stat = new T.Group(); K.add(stat);
    const live = new T.Group(); live.userData.live = true; K.add(live);
    road(K, stat);
    village(K, stat);
    features(K, stat, live);
    clearing(K, stat);
    risingStones(K, live);
    temple(K, stat, live);
    farLayer(K, stat);
    plants(K);
    lilies(K);
    mist(K);
    // the turtle in its gap (a stepping stone that blinks)
    { const s = solidsAll.find(q => q.id === 'turtle'); const tu = turtle(); tu.position.set(s.x, -0.06, s.z); tu.rotation.y = s.rot; live.add(tu); SC.turtle = tu; }
    SC.pfx = OLYHYDRA_PFX(K);
    heroes(K);
    footprints(K);
    decals(K);
    SC.beast = OLYHYDRA_BEAST.build(K, st, SC.pfx);
    if (typeof OLYHYDRA_LIFE !== 'undefined') SC.life = OLYHYDRA_LIFE.build(K, st, SC);
    // the finer detail: stumps, logs, tussocks, sunken ruins, weirs and nests in the water, the arenas' edges, the far hills
    SC.H = { stat, live, walkable, inArena, mudPatch, woodTex, mudTex, thatchTex, weaveTex, plantGeo, plantMat, C3, solidsAll };
    if (typeof OLYHYDRA_DETAIL !== 'undefined') SC.detail = OLYHYDRA_DETAIL.build(K, st, SC);
    // the far neck seen in the opening (rises out in the mist, turns, sinks)
    { const n = OLYHYDRA_BEAST.neckMesh('biter'), hd = OLYHYDRA_BEAST.headMesh('biter', 0); n.userData.live = true; hd.userData.live = true; K.add(n); K.add(hd); hd.scale.setScalar(1.6); SC.farNeck = { n, hd }; }
    SC.bake = K3D.bake(stat);
    SC.cam = { pos: V(), at: V(), fov: 40 };
    K.camera.fov = 40; K.camera.near = 0.25; K.camera.far = 2600; K.camera.updateProjectionMatrix();
  };
  function turtle() {
    const g = new T.Group();
    const shell = mk(K3D.geo('ohs-shell', () => { const s = new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); s.scale(0.85, 0.32, 0.95); return s; }), M('turtleShell', () => K3D.toon('#ffffff', { map: K3D.paint('ohs-scutes', 128, 128, (c, w, h) => { c.fillStyle = '#5a6a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2e3a1c'; c.lineWidth = 4; for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 18; x < w; x += 36) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } c.closePath(); c.stroke(); c.fillStyle = 'rgba(160,170,100,0.25)'; c.fill(); } }) })), { ink: '#1e2614', inkW: 0.9 });
    g.add(shell);
    const head = mk(K3D.geo('ohs-tHead', () => { const s = new T.SphereGeometry(0.2, 12, 8); s.scale(0.9, 0.8, 1.2); return s; }), toon('#7a8a5a')); head.position.set(0, 0.05, 1.0); g.add(head);
    for (const sx of [-1, 1]) { const e = new T.Mesh(K3D.geo('ohs-tEye', () => new T.SphereGeometry(0.03, 6, 4)), toon('#1a1a10')); e.position.set(sx * 0.12, 0.1, 1.12); g.add(e); }
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const f = mk(K3D.geo('ohs-tFlip', () => { const s = new T.SphereGeometry(0.2, 8, 6); s.scale(1.3, 0.25, 0.7); return s; }), toon('#7a8a5a')); f.position.set(sx * 0.8, -0.05, sz * 0.55); f.rotation.y = sx * sz * 0.5; g.add(f); f.userData.flip = [sx, sz]; }
    g.userData.head = head;
    return g;
  }

  /* ======================= the camera ======================= */
  const proj = new T.PerspectiveCamera();
  function wantCam(K, st) {
    const ps = G.players, b0 = ps[0].b3, b1 = ps[1].b3;
    const pts = [V(b0.x, b0.y + 0.5, b0.z), V(b1.x, b1.y + 0.5, b1.z)];
    const c = V((b0.x + b1.x) / 2, 0.5, (b0.z + b1.z) / 2);
    const z = HM.camAt(c.x, c.z, st);
    // in an arena: every live head and every shadow must stay in the picture too
    if (st.arena) for (const hd of st.heads) if (hd.state !== 'dead' && hd.state !== 'under' && hd.arena === st.arena) { pts.push(V(hd.hx, hd.hy + 0.6, hd.hz)); if (hd.state === 'warn' || hd.state === 'lock') pts.push(V(hd.sx, 0, hd.sz)); }
    for (const sp of st.stumps) if (sp.state === 'fresh') pts.push(V(sp.x, 1.5, sp.z));
    for (const gl of st.globs) if (!gl.done) pts.push(V(gl.tx, 0, gl.tz));
    const aim = c.clone().add(V(...z.ahead));
    // in an arena the aim leans a little toward its middle (never far: the heroes must stay up off the bottom edge)
    if (st.arena) { const A = HM.arenas[st.arena].floor, dx = A.x - c.x, dz = A.z - c.z, dl = Math.hypot(dx, dz), k = Math.min(2.5, dl * 0.3) / (dl || 1); aim.x += dx * k; aim.z += dz * k; }
    // the camera sits back at `elev` degrees above the aim, its gaze lifted to `look` degrees down
    const el = z.elev * Math.PI / 180, lk = z.look * Math.PI / 180;
    proj.fov = z.fov; proj.aspect = K.camera.aspect; proj.near = 0.25; proj.far = 2600; proj.updateProjectionMatrix();
    const fits = d => {
      proj.position.set(aim.x, aim.y + Math.sin(el) * d, aim.z + Math.cos(el) * d);
      proj.lookAt(proj.position.x, proj.position.y - Math.sin(lk) * 10, proj.position.z - Math.cos(lk) * 10);
      proj.updateMatrixWorld(true);
      for (let i = 0; i < pts.length; i++) { tmp.copy(pts[i]).project(proj); if (Math.abs(tmp.x) > 0.86 || tmp.y > 0.84 || tmp.y < (i < 2 ? -0.6 : -0.8) || tmp.z > 1) return false; }
      return true;
    };
    let lo = z.min, hi = z.max;
    if (!fits(hi)) { pts.length = 2; if (!fits(hi)) lo = hi; } // (cannot hold everything: the heroes come first)
    if (lo < hi) for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; }
    const d = Math.max(lo, hi);
    const pos = V(aim.x, aim.y + Math.sin(el) * d, aim.z + Math.cos(el) * d);
    const at = pos.clone().add(V(0, -Math.sin(lk) * d, -Math.cos(lk) * d));
    return { pos, at, fov: z.fov, focus: c };
  }
  // the opening: the village and the road from Olympus, the owl on the milestone, a neck far out in the mist,
  // then the two heroes getting ready
  function openCam(st) {
    const u = st.phaseT, sh = [
      { t: 0, pos: [12, 8.5, 18], at: [-4, 3.5, -40], fov: 42 },
      { t: 3.0, pos: [10.5, 3.2, 10.5], at: [6.4, 1.0, 4.2], fov: 38 },
      { t: 5.6, pos: [3.5, 3.2, 9.0], at: [-8, 4.5, -58], fov: 34 },
      { t: 8.6, pos: [0.4, 2.3, 9.4], at: [0, 0.9, 2.8], fov: 36 },
      { t: 12, pos: [0.2, 6.0, 15.2], at: [0, 0.6, -2.0], fov: 40 },
    ];
    let i = 0; while (i < sh.length - 2 && u > sh[i + 1].t) i++;
    const a = sh[i], b = sh[i + 1], k = Math.min(1, Math.max(0, (u - a.t) / (b.t - a.t))), e = k * k * (3 - 2 * k);
    const hold = 0.55; // hold each shot, then move to the next
    const kk = Math.max(0, (e - hold) / (1 - hold)), m = kk * kk * (3 - 2 * kk);
    const lerp = (p, q) => V(p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m, p[2] + (q[2] - p[2]) * m);
    const drift = V(Math.sin(u * 0.3) * 0.3, 0, -u * 0.08);
    return { pos: lerp(a.pos, b.pos).add(drift), at: lerp(a.at, b.at), fov: a.fov + (b.fov - a.fov) * m, focus: lerp(a.at, b.at) };
  }
  function camera(K, st, dt) {
    let w = st.phase === 'open' ? openCam(st) : wantCam(K, st);
    if (SC.camOverride) { const o = SC.camOverride; w = { pos: V(...o.eye), at: V(...o.at), fov: o.fov || 40, focus: V(...o.at) }; }
    const c = SC.cam, k = 1 - Math.exp(-(st.phase === 'open' || SC.camOverride ? 30 : 2.6) * dt);
    if (!SC.camInit || SC.camOverride) { c.pos.copy(w.pos); c.at.copy(w.at); c.fov = w.fov; SC.camInit = true; }
    else { c.pos.lerp(w.pos, k); c.at.lerp(w.at, k); c.fov += (w.fov - c.fov) * k; }
    const cam = K.camera;
    cam.position.copy(c.pos); cam.lookAt(c.at);
    if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
    K.focus.copy(w.focus || c.at);
    K.focusRange = Math.max(16, c.pos.distanceTo(K.focus) * 0.9);
    K.sunAt(V(K.focus.x, 0, K.focus.z - 4), st.arena === 'temple' ? 28 : 22);
    // reeds between the camera and the heroes duck out of the way
    SC.cutU.uCut.value.set(c.pos.x, c.pos.z, (G.players[0].b3.x + G.players[1].b3.x) / 2, (G.players[0].b3.z + G.players[1].b3.z) / 2 + 0.5);
  }

  /* ======================= update ======================= */
  SC.update = function (K, st, dt) {
    SC.t += dt; const t = SC.t;
    SC.wind.uT.value = t; SC.waterU.uT.value = t;
    // pushers: the heroes and the stuck or low necks part the reeds
    const push = SC.wind.uPush.value; let pi = 0;
    for (const p of G.players) push[pi++].set(p.b3.x, p.b3.z, 1.1, 0.9);
    for (const hd of st.heads) if (pi < 8 && hd.state !== 'dead' && hd.state !== 'under' && hd.hy < 2.5) push[pi++].set(hd.hx, hd.hz, 2.2, 1.2);
    for (; pi < 8; pi++) push[pi].set(0, 0, 0, 0);
    events(K, st, t);
    poseHeroes(st, dt, t);
    camera(K, st, dt);
    OLYHYDRA_BEAST.update(SC.beast, st, dt, t);
    SC.pfx.update(dt);
    // features
    for (const f of HM.feat.brambles) {
      const v = SC.feat[f.id], bt = st.burned[f.id];
      if (bt == null) { v.g.visible = true; v.g.scale.set(1, 1, 1); v.band.material.color.set('#ff9a3a').multiplyScalar(0.9 + Math.sin(t * 4) * 0.1); continue; }
      const age = st.t - bt; v.band.visible = false;
      v.g.scale.set(1, Math.max(0.02, 1 - age / 1.2), 1); v.g.visible = age < 1.3;
      if (age < 1.1 && Math.random() < dt * 60) SC.pfx.emit(Math.random() < 0.6 ? 'spark' : 'ember', f.x + (Math.random() - 0.5) * 3, 0.3 + Math.random() * 1.5 * (1 - age), f.z + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5), 2, (Math.random() - 0.5), 0.9, 1.2);
      if (age < 1.6 && Math.random() < dt * 25) SC.pfx.emit('smoke', f.x + (Math.random() - 0.5) * 2.4, 0.6, f.z, 0, 1, 0, 2, 0.9);
    }
    for (const f of HM.feat.ropes) {
      const v = SC.feat[f.id], ct = st.cut[f.id];
      // the bridge: up (about 78 degrees) until cut, then it falls across with a splash
      const up = 1.36;
      let ang = up;
      if (ct != null) { const age = st.t - ct, k = Math.min(1, age / 0.65); ang = up * (1 - k * k); if (k >= 1 && !v.landed) { v.landed = true; const mid = HM.roadAt((HM.cuts.find(q => q.id === f.cut).s0 + HM.cuts.find(q => q.id === f.cut).s1) / 2); SC.pfx.burst('drop', mid.x, 0.0, mid.z, 30, 4, 4.5, 1.2, 1.5, { r: 1.6 }); SC.ring(mid.x, mid.z, 1.5); } }
      else v.landed = false;
      v.raft.rotation.x = -ang; v.raft.position.y = 0.0;
      // the rope from the top of the raised raft to the post; cut: two loose ends
      v.raft.updateMatrixWorld(true);
      const top = v.raft.localToWorld(tmp.set(0, 0.2, v.len - 0.2)).clone();
      const post = v.top;
      if (ct == null) {
        v.rope.visible = true; const mid = top.clone().add(post).multiplyScalar(0.5); v.rope.position.copy(mid); v.rope.scale.set(1, top.distanceTo(post), 1); v.rope.quaternion.setFromUnitVectors(V(0, 1, 0), tmp2.copy(top).sub(post).normalize());
        v.pale.visible = true; const pp = post.clone().lerp(top, 0.14); v.pale.position.copy(pp); v.pale.quaternion.copy(v.rope.quaternion); v.pale.material.color.set('#f2f8ff').multiplyScalar(0.9 + Math.sin(t * 4) * 0.1);
      } else { v.rope.visible = true; v.rope.position.set(post.x, post.y - 0.4, post.z); v.rope.scale.set(1, 0.8, 1); v.rope.quaternion.identity(); v.rope.rotation.z = Math.sin(t * 3) * 0.2; v.pale.visible = false; }
    }
    for (const f of HM.feat.vines) {
      const v = SC.feat[f.id], ct = st.cut[f.id];
      if (ct == null) { v.band.visible = true; v.band.material.color.set('#f2f8ff').multiplyScalar(0.9 + Math.sin(t * 4) * 0.1); v.strands.forEach((s, i) => { s.rotation.x = Math.sin(t * 1.3 + i) * 0.04; s.position.y = 2.72; s.visible = true; }); }
      else { const age = st.t - ct; v.band.visible = false; v.strands.forEach((s, i) => { s.position.y = 2.72 - Math.min(2.6, age * age * 6 + (i % 3) * 0.1 * age); s.rotation.x = Math.min(1.4, age * (1 + (i % 4) * 0.4)) * (i % 2 ? 1 : -1); s.visible = age < 3; }); }
    }
    // braziers: lit ones burn; the nearest three lend their light
    const lit = [];
    for (const f of HM.feat.braziers) {
      const v = SC.braz[f.id], on = st.braz[f.id] && st.braz[f.id].lit && !(st.phase === 'open' && f.id === 'braz0' && st.phaseT < 10.2 && false);
      v.flare = Math.max(0, v.flare - dt);
      v.fl.set(on, t + f.x, on ? 1 + v.flare * 0.8 : 0);
      v.g.userData.coals.material = on ? K3D.mat('ohs|coalHot', () => K3D.toon('#5a2a10', { emissive: '#ff5a10', emissiveIntensity: 0.7 })) : K3D.mat('ohs|coal', () => K3D.toon('#2a201a'));
      if (on) { lit.push(v); if (Math.random() < dt * 3) SC.pfx.emit('smoke', f.x, 2.2, f.z, 0.1, 0.6, 0, 3, 0.7); }
    }
    const cx = SC.cam.at.x, cz = SC.cam.at.z;
    lit.sort((a, b) => Math.hypot(a.f.x - cx, a.f.z - cz) - Math.hypot(b.f.x - cx, b.f.z - cz));
    SC.brazLights.forEach((l, i) => { const v = lit[i]; if (!v) { l.intensity = 0; return; } const low = v.f.id === 'brazC' ? 0.55 : 1; l.position.set(v.f.x, v.g.position.y + (low < 1 ? 1.2 : 1.7), v.f.z); l.intensity = (2.6 + Math.sin(t * 11 + i) * 0.3 + v.flare * 3) * low; }); // (the one under the leaning slab sits lower and softer, or the slab's underside glows like a lamp)
    // rising stones
    for (const r of SC.rise) {
      const want = (st.stoneRise || 0) * HM.rise.length - r.i;
      const k = Math.max(0, Math.min(1, want));
      r.up += (k - r.up) * Math.min(1, dt * 3);
      r.g.position.y = -1.4 + r.up * (1.4 + HM.STONE - 0.45 + 0.45) + Math.sin(t * 2 + r.i) * 0.01 * r.up;
      if (k > 0.05 && !r.splashed) { r.splashed = true; SC.pfx.burst('drop', r.x, 0, r.z, 16, 2.2, 3.5, 1.0, 1.2, { r: 1 }); SC.ring(r.x, r.z, 1.2); }
      if (r.up > 0.2 && r.up < 0.95 && Math.random() < dt * 20) SC.pfx.emit('drop', r.x + (Math.random() - 0.5) * 2, 0.1, r.z + (Math.random() - 0.5) * 2, 0, 0.5, 0, 0.6, 1);
    }
    // the turtle blinks and paddles; boats bob; washing flutters; mist drifts
    if (SC.turtle) { const tu = SC.turtle; tu.position.y = -0.06 + Math.sin(t * 1.3) * 0.015; tu.userData.head.scale.y = 1; tu.children.forEach(c => { if (c.userData.flip) c.rotation.z = Math.sin(t * 2.5 + c.userData.flip[0]) * 0.25; }); }
    for (const b of SC.bobs) { b.position.y = WY + 0.02 + Math.sin(t * 1.1 + b.userData.bob) * 0.03; b.rotation.z = Math.sin(t * 0.9 + b.userData.bob) * 0.04; }
    for (const c of SC.cloths) c.rotation.x = Math.sin(t * 2.4 + c.userData.flutter) * 0.25 + 0.1;
    for (const m of SC.mists) { m.m.position.x = m.x + Math.sin(t * 0.03 + m.ph) * 8 + t * m.v * 0.3 % 30; m.m.rotation.y = Math.atan2(K.camera.position.x - m.m.position.x, K.camera.position.z - m.m.position.z); }
    // craters fill with water over 20 s
    for (const d of SC.decals) if (d.fill && d.fill.visible) { const k = Math.min(1, (SC.t - d.born) / 20); d.fill.scale.set(d.s * 0.65 * k + 0.01, 1, d.s * 0.65 * k + 0.01); }
    // the far neck in the opening
    farNeck(st, t);
    if (SC.life) OLYHYDRA_LIFE.update(SC.life, st, dt, t);
    if (SC.detail) OLYHYDRA_DETAIL.update(SC.detail, st, dt, t, K);
  };
  function farNeck(st, t) {
    const F = SC.farNeck, u = st.phase === 'open' ? st.phaseT : 99;
    const on = u > 5.4 && u < 9.4;
    F.n.visible = on; F.hd.visible = on;
    if (!on) return;
    const k = u < 6.6 ? (u - 5.4) / 1.2 : u > 8.2 ? Math.max(0, 1 - (u - 8.2) / 1.2) : 1, e = k * k * (3 - 2 * k);
    const rx = -16, rz = -66, top = -2 + e * 13, turn = (u - 6.5) * 0.7;
    const P = OLYHYDRA_BEAST.P;
    P[0].set(rx, -3, rz); P[1].set(rx, top * 0.5, rz); P[2].set(rx + Math.sin(turn) * 1.5, top - 1.6, rz + 0.5); P[3].set(rx + Math.sin(turn) * 2.2, top, rz + 1);
    OLYHYDRA_BEAST.shapeNeck(F.n, 0.9, 0.5, V(0, -0.6, 0.8), 0, t);
    F.hd.position.set(rx + Math.sin(turn) * 2.2, top, rz + 1); F.hd.rotation.set(0.3, Math.sin(turn) * 1.2 + 0.4, 0);
  }

  /* ======================= events (each rules' effect played once) ======================= */
  function events(K, st, t) {
    for (const e of st.fx) {
      if (e.n == null || e.n <= SC.lastFx) continue;
      SC.lastFx = e.n;
      const P = SC.pfx;
      switch (e.k) {
        case 'strike':
          if (e.ground === 'mud') { addDecal('crater', e.x, e.z, 1.9, Math.random() * 6); P.burst('mud', e.x, 0.1, e.z, 22, 3.2, 4.2, 1.0, 1.3, { r: 0.5, floor: 0 }); }
          else if (e.ground === 'stone' || e.ground === 'column') { addDecal('scuff', e.x, e.z, 1.2, Math.random() * 6, HM.STONE + 0.01); P.burst('spark', e.x, 0.2, e.z, 10, 3, 2.5, 0.5, 1); }
          else { P.burst('drop', e.x, 0.1, e.z, 14, 2.5, 3, 0.8, 1.1); }
          SC.shake = 0.25; break;
        case 'bounce': P.burst('mud', e.x, 0.3, e.z, 6, 2, 3, 0.7, 0.8); break;
        case 'bite': P.burst('mud', e.x, 0.3, e.z, 10, 2, 3, 0.8, 0.9); break;
        case 'skid': addDecal('skid', e.x, e.z, 0.7, Math.atan2(G.players[e.who].b3.vx, G.players[e.who].b3.vz)); P.burst('mud', e.x, 0.1, e.z, 8, 1.8, 2, 0.6, 0.7); break;
        case 'splash': P.burst('drop', e.x, 0, e.z, 24, 2.8, 4.5, 1.0, 1.3, { r: 0.4 }); SC.ring(e.x, e.z, 1.4); break;
        case 'outOfWater': { const b = G.players[e.who].b3; P.burst('drop', b.x, b.y + 0.4, b.z, 10, 1.2, 1.5, 0.6, 0.8); break; }
        case 'chop': P.burst('drop', e.x, 1.0, e.z, 12, 2.5, 2.5, 0.7, 0.9); P.burst('leaf', e.x, 1.2, e.z, 4, 2, 2, 1.0, 1.0); SC.shake = 0.18; break;
        case 'seal': addDecal('scorch', e.x, e.z, 2.2, Math.random() * 6); break;
        case 'split': P.burst('mud', e.x, 1.0, e.z, 16, 3.5, 4, 1.0, 1.2); SC.shake = 0.2; break;
        case 'burn': break;
        case 'cut': { const f = SC.feat[e.id]; if (f && f.kind === 'rope') P.burst('fluff', f.top.x, f.top.y, f.top.z, 10, 1, 1, 1.2, 1); if (f && f.kind === 'vine') P.burst('leaf', f.f.x, 1.4, f.f.z, 24, 2, 1.5, 1.6, 1.2, { r: 1.5 }); break; }
        case 'brazier': { const v = SC.braz[e.id]; if (v) { v.flare = 1; P.burst('spark', v.f.x, 1.3, v.f.z, 20, 2, 3, 1.0, 1.1); } break; }
        case 'relight': case 'torchOut': { const tip = SC.hero[0].gear.userData.tip.getWorldPosition(V()); P.burst(e.k === 'relight' ? 'spark' : 'smoke', tip.x, tip.y + 0.2, tip.z, 10, 1, 2, 0.9, 1); break; }
        case 'globLand': addDecal('crater', e.x, e.z, 1.2, 0); P.burst('slime', e.x, 0.1, e.z, 16, 2.5, 3, 0.8, 1.0); break;
        case 'globCut': P.burst('slime', e.x, e.y, e.z, 14, 3, 2, 0.8, 1.0); break;
        case 'rise': { const A = HM.arenas.clear.body; P.burst('drop', A.x, 0, A.z, 40, 3.5, 6, 1.6, 1.6, { r: 2 }); SC.ring(A.x, A.z, 2); break; }
        case 'templeRise': { P.burst('drop', TP.x, 0.5, TP.z, 60, 5, 7, 1.8, 1.8, { r: 3 }); P.burst('mud', TP.x, 0.5, TP.z, 30, 4, 6, 1.5, 1.6, { r: 3 }); SC.shake = 0.5; break; }
        case 'groan': case 'roar': SC.shake = 0.35; for (let i = 0; i < 6; i++) SC.ring((Math.random() - 0.5) * 60, -40 - Math.random() * 80, 0.8); break;
        default: break;
      }
      if (SC.life) OLYHYDRA_LIFE.event(SC.life, st, e);
    }
  }

  return SC;
})();
