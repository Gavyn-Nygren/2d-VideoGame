/* Pip & Bo - 44-4 Hydra Marsh: the marsh's finer detail. Loaded on demand with the 3D kit, after the scenery and the
   life. Display only: built once from the scenery's build; it never reads or changes the rules.

   Fills the water between the reed beds and the far land so no stretch of the picture is empty:
     near and middle  drowned stumps with bracket fungus and cypress knees, dead snags hung with moss beards (a heron's
                      nest on top), half-sunk logs with moss, stubs and torn-up root plates, grass tussocks (some with
                      nests and eggs), the old city under the water (a fallen column lying in its drums, broken columns,
                      capitals, two great marble heads, a hand reaching up, carved stelae, wall stubs, spilt amphoras),
                      the reed folk's fishing (wattle fish weirs and their traps, eel traps, float lines, a sunken boat,
                      marker poles with rags, an ox skull on a pole as a warning), duckweed and fallen leaves on the
                      water, marsh gas bubbling up, and more flowers (purple loosestrife, papyrus, marsh marigold,
                      horsetail, tussock grass)
     the arenas       the clearing: kerb stones half sunk round its rim, a grass fringe at the waterline, an old dead
                      tree whose roots creep in over the mud, the heap of shields and spears the old heroes left, a
                      votive tree hung with ribbons, clay figures and bells, a little shrine; the temple: a drowned stair
                      down from each side, a statue's feet on their plinth, an altar with garlands, a sacred olive on its
                      islet hung with ribbons, the outer colonnade's stumps, lamps and flowers at the columns' feet;
                      moss, leaves and marble chips on both floors (flat, never in the way)
     far              reed islands thinning into the haze, fishing boats under sail, three layers of hills (fields,
                      olive groves, cypress windbreaks, scrub, bare rock, white villages with smoke, little temples on
                      the tops, a waterfall), shore trees along their feet, birds of prey circling
   Everything is seeded (OLYMPUS.seed), so the marsh stands the same on every open.
   OLYHYDRA_DETAIL.build(K, st, SC) -> D    once, from the scenery's build (before it bakes); SC.H holds the scenery's
                                            helpers (walkable, inArena, mudPatch, plantGeo, plantMat, the groups...)
   OLYHYDRA_DETAIL.update(D, st, dt, t, K)  every drawn frame (smoke, the waterfall, birds, boats, marsh gas)
   Parts 3 and 4 (the causeway and the heart) keep their way clear through KEEP below. */
'use strict';

const OLYHYDRA_DETAIL = (function () {
  const T = K3D.T, O = OLYMPUS, HM = HYDRA_MARSH;
  const INK = '#2b2418', WY = -0.08, CL = HM.CLEAR, TP = HM.TEMPLE;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const rnd = () => O.rnd(), rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  const M = (k, f) => K3D.mat('ohd|' + k, f);
  const toon = (c, o) => M('t|' + c + (o ? JSON.stringify(o) : ''), () => K3D.toon(c, o));
  const mk = (geo, mat, o) => K3D.mesh(geo, mat, o || { ink: INK, inkW: 0.55 });
  const C3 = h => new T.Color(h);
  const hs = v => { const s = Math.sin(v * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const angGap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  // where parts 3 and 4 go: the causeway leaves the temple by the breach in its north-east wall and runs out into the
  // open marsh. Nothing here stands in that strip.
  const KEEP = [{ x0: 21, z0: -137, dx: 0.56, dz: -0.83, len: 190, w: 11 }];
  const inKeep = (x, z, m = 0) => KEEP.some(k => { const px = x - k.x0, pz = z - k.z0, s = px * k.dx + pz * k.dz, d = Math.abs(px * k.dz - pz * k.dx); return s > -6 && s < k.len && d < k.w + m; });

  let SC = null, H = null, taken = [], PL = null, PROPS = [], OPENED = new Set();
  const note = (name, x, z) => PROPS.push([name, +x.toFixed(1), +z.toFixed(1)]);
  // tall reeds are thinned round the notable props so the camera can see them (short plants stay)
  const OPEN_R = { head: 2.8, hand: 1.9, drumRow: 3.2, ruin: 4.2, weir: 3.6, boat: 2.6, skull: 1.1, marker: 0.8, heap: 2.4, votive: 2.0, shrine: 2.0, deadTree: 3.0, stair: 2.8, feet: 2.2, altar: 2.2, olive: 3.6 };
  function openReeds(sc) {
    const open = PROPS.filter(p => OPEN_R[p[0]]).map(([n, x, z]) => [x, z, OPEN_R[n]]);
    // the village keeps the water round its huts and decks cut clear (a ring of open water, the reeds thickening
    // again beyond it), so the huts stand in the marsh rather than in a reed bed
    for (const h of sc.huts || []) open.push([h.position.x, h.position.z, Math.max(h.userData.W, h.userData.D) / 2 + 3.2]);
    const decks = H.solidsAll.filter(q => q.id === 'deck' || q.id === 'deckW' || q.id === 'deckE');
    const nearDeck = (x, z, i) => decks.some(q => { const c = Math.cos(q.rot || 0), sn = Math.sin(q.rot || 0), dx = x - q.x, dz = z - q.z, lx = Math.abs(dx * c - dz * sn) - q.w / 2, lz = Math.abs(dx * sn + dz * c) - q.d / 2, e = Math.max(lx, lz); return e < 1.6 && (e < 0.9 || hs(i * 3.71 + z) < 0.55); });
    const m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), zero = new T.Vector3(0, 0, 0);
    let n = 0;
    for (const im of sc.plantIMs || []) {
      if (im.userData.plant === 'sedge' || im.userData.plant === 'iris') continue;
      let hit = false;
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, m4); m4.decompose(p, q, s);
        let cut = nearDeck(p.x, p.z, i);
        if (!cut) for (const [x, z, r] of open) { const d = Math.hypot(p.x - x, p.z - z); if (d < r && (d < r * 0.7 || hs(i * 7.13 + x) < 0.6)) { cut = true; break; } }
        if (cut) { m4.compose(p, q, zero); im.setMatrixAt(i, m4); hit = true; n++; OPENED.add(p.x.toFixed(2) + ',' + p.z.toFixed(2)); }
      }
      if (hit) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); }
    }
    return n;
  }

  /* ======================= painted textures ======================= */
  const barkTex = (k) => K3D.paint('ohd-bark|' + k, 128, 256, (c, w, h) => {
    const b = k === 'grey' ? [112, 106, 96] : [98, 78, 58];
    c.fillStyle = `rgb(${b[0]},${b[1]},${b[2]})`; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w, y0 = rnd() * h, L = 20 + rnd() * 80;
      c.strokeStyle = `rgba(${b[0] * 0.5 | 0},${b[1] * 0.5 | 0},${b[2] * 0.5 | 0},${0.4 + rnd() * 0.4})`; c.lineWidth = 1 + rnd() * 2.5;
      c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + rr(-4, 4), y0 + L * 0.3, x + rr(-4, 4), y0 + L * 0.6, x + rr(-3, 3), y0 + L); c.stroke();
    }
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(255,250,235,${0.08 + rnd() * 0.12})`; c.lineWidth = 1; const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rr(-2, 2), y + 10 + rnd() * 30); c.stroke(); }
    for (let i = 0; i < 18; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(150,164,112,0.3)' : 'rgba(200,198,172,0.24)'; const x = rnd() * w, y = rnd() * h * 0.75, q = rnd(); c.beginPath(); c.ellipse(x, y, 1.5 + q * 3, 3 + q * 5, 0, 0, 6.28); c.fill(); }
    // the wet band low down, green slime at the bottom
    const g = c.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, 'rgba(40,46,30,0)'); g.addColorStop(0.5, 'rgba(40,46,30,0.5)'); g.addColorStop(1, 'rgba(60,90,40,0.75)'); c.fillStyle = g; c.fillRect(0, h * 0.72, w, h * 0.28);
  }, { repeat: true });
  const barkM = (k) => M('bark|' + k, () => K3D.toon('#ffffff', { map: barkTex(k) }));
  const beardTex = () => K3D.paint('ohd-beard', 64, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      let x = rr(6, w - 6); const L = h * rr(0.35, 1.0);
      c.strokeStyle = pick(['#96a478', '#768660', '#a8b088']); c.lineWidth = rr(1.2, 2.6);
      c.beginPath(); c.moveTo(x, 0); for (let y = 0; y < L; y += 12) { x += rr(-2.5, 2.5); c.lineTo(x, y); } c.stroke();
    }
  });
  const scumTex = (k) => K3D.paint('ohd-scum|' + k, 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const lobes = Array.from({ length: 5 }, () => [rr(70, 186), rr(70, 186), rr(28, 66)]);
    const cols = k === 1 ? ['#8fae3c', '#a6c24e', '#76a034', '#b8c860'] : ['#7f9a36', '#9fb84a', '#b8c860', '#6f8f30'];
    for (let i = 0; i < 3400; i++) {
      const x = rnd() * w, y = rnd() * h; let f = 0;
      for (const l of lobes) f = Math.max(f, 1 - Math.hypot(x - l[0], y - l[1]) / l[2]);
      if (f <= 0 || rnd() > f * 1.8) continue;
      c.fillStyle = pick(cols); c.beginPath(); c.arc(x, y, rr(1.2, 3.4), 0, 6.28); c.fill();
    }
    // a few tiny white flowers of water crowfoot in it
    for (let i = 0; i < 26; i++) { const l = pick(lobes), a = rnd() * 6.28, d = rnd() * l[2] * 0.8; c.fillStyle = '#f6f4ea'; c.beginPath(); c.arc(l[0] + Math.cos(a) * d, l[1] + Math.sin(a) * d, 2.2, 0, 6.28); c.fill(); c.fillStyle = '#f2c83a'; c.fillRect(l[0] + Math.cos(a) * d - 0.6, l[1] + Math.sin(a) * d - 0.6, 1.2, 1.2); }
  });
  const leafTex = () => K3D.paint('ohd-leaves', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      const L = rr(6, 13), x = rr(L + 4, w - L - 4), y = rr(L + 4, h - L - 4), a = rnd() * 6.28;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = pick(['#a8843a', '#8a6a30', '#c49a48', '#7a8a3a', '#b0a050', '#6a5228', '#9aab62']);
      c.beginPath(); c.ellipse(0, 0, L, L * 0.38, 0, 0, 6.28); c.fill();
      c.strokeStyle = 'rgba(60,40,20,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
      c.restore();
    }
  });
  const mossTex = () => K3D.paint('ohd-mossFloor', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const lobes = Array.from({ length: 4 }, () => [rr(80, 176), rr(80, 176), rr(30, 60)]);
    for (let i = 0; i < 3000; i++) {
      const x = rnd() * w, y = rnd() * h; let f = 0;
      for (const l of lobes) f = Math.max(f, 1 - Math.hypot(x - l[0], y - l[1]) / l[2]);
      if (f <= 0 || rnd() > f * 2.2) continue;
      c.fillStyle = pick(['#5f7f36', '#4f6f2e', '#7f9a42', '#6a8a3a']); c.beginPath(); c.arc(x, y, rr(1.5, 3.5), 0, 6.28); c.fill();
    }
    for (let i = 0; i < 18; i++) { const l = pick(lobes), a = rnd() * 6.28, d = rnd() * l[2] * 0.7; c.fillStyle = pick(['#f2ead2', '#e8d070']); c.beginPath(); c.arc(l[0] + Math.cos(a) * d, l[1] + Math.sin(a) * d, 1.8, 0, 6.28); c.fill(); }
  });
  // a carved stele: relief (a dark offset, a light offset, the raised face), an inscription, moss and rain streaks
  const steleTex = (k) => K3D.paint('ohd-stele|' + k, 128, 256, (c, w, h) => {
    c.fillStyle = '#e4dbc6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(150,140,124,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(rnd() * w, 0); c.bezierCurveTo(rnd() * w, h * 0.3, rnd() * w, h * 0.6, rnd() * w, h); c.stroke(); }
    const relief = (draw) => {
      c.save(); c.translate(2, 2); c.fillStyle = c.strokeStyle = 'rgba(80,68,56,0.6)'; draw(); c.restore();
      c.save(); c.translate(-1, -1); c.fillStyle = c.strokeStyle = 'rgba(255,252,244,0.8)'; draw(); c.restore();
      c.save(); c.fillStyle = c.strokeStyle = '#d6ccb4'; draw(); c.restore();
    };
    relief(() => { c.lineWidth = 3; c.strokeRect(8, 8, w - 16, h * 0.62); });
    if (k === 0) relief(() => {
      // the beast: a body and five necks
      c.beginPath(); c.ellipse(64, 140, 26, 12, 0, 0, 6.28); c.fill();
      c.lineWidth = 6; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const x1 = 30 + i * 17, y1 = 50 + Math.abs(i - 2) * 12; c.beginPath(); c.moveTo(48 + i * 8, 134); c.quadraticCurveTo(38 + i * 14, 96, x1, y1); c.stroke(); c.beginPath(); c.ellipse(x1 + 4, y1 - 2, 8, 4.5, -0.3, 0, 6.28); c.fill(); }
    });
    else if (k === 1) relief(() => {
      // a hero with a round shield and a spear
      c.beginPath(); c.arc(64, 50, 9, 0, 6.28); c.fill(); c.fillRect(56, 58, 16, 46); c.fillRect(56, 104, 6, 42); c.fillRect(66, 104, 6, 42);
      c.beginPath(); c.arc(50, 86, 18, 0, 6.28); c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(84, 30); c.lineTo(74, 150); c.stroke();
    });
    else relief(() => {
      // the owl
      c.beginPath(); c.ellipse(64, 104, 24, 34, 0, 0, 6.28); c.fill(); c.beginPath(); c.arc(64, 64, 18, 0, 6.28); c.fill();
      c.beginPath(); c.moveTo(48, 52); c.lineTo(52, 40); c.lineTo(58, 50); c.fill(); c.beginPath(); c.moveTo(80, 52); c.lineTo(76, 40); c.lineTo(70, 50); c.fill();
    });
    if (k === 2) { c.fillStyle = 'rgba(90,76,60,0.7)'; c.beginPath(); c.arc(57, 64, 4, 0, 6.28); c.arc(71, 64, 4, 0, 6.28); c.fill(); }
    // the inscription: rows of cut letters
    c.strokeStyle = 'rgba(86,74,60,0.75)'; c.lineWidth = 1.6;
    for (let row = 0; row < 6; row++) {
      let x = 14; const y = h * 0.69 + row * 12;
      while (x < w - 18) { const g = Math.floor(rnd() * 5); c.beginPath(); if (g === 0) { c.moveTo(x, y); c.lineTo(x, y + 8); } else if (g === 1) { c.moveTo(x, y + 8); c.lineTo(x + 3, y); c.lineTo(x + 6, y + 8); } else if (g === 2) { c.arc(x + 3, y + 4, 3.5, 0, 6.28); } else if (g === 3) { c.moveTo(x, y); c.lineTo(x + 6, y); c.moveTo(x + 3, y); c.lineTo(x + 3, y + 8); } else { c.moveTo(x, y); c.lineTo(x + 6, y + 8); c.moveTo(x + 6, y); c.lineTo(x, y + 8); } c.stroke(); x += 9; }
    }
    // rain streaks, lichen, moss low down
    for (let i = 0; i < 14; i++) { const x = rnd() * w; c.strokeStyle = 'rgba(110,100,86,0.18)'; c.lineWidth = rr(2, 5); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + rr(-3, 3), h * rr(0.3, 0.9)); c.stroke(); }
    for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(176,186,120,0.5)'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 2 + rnd() * 5, 0, 6.28); c.fill(); }
    for (let i = 0; i < 160; i++) { c.fillStyle = pick(['rgba(90,120,50,0.8)', 'rgba(110,140,60,0.75)', 'rgba(70,96,40,0.8)']); c.beginPath(); c.arc(rnd() * w, h - Math.pow(rnd(), 2) * h * 0.25, 2 + rnd() * 4, 0, 6.28); c.fill(); }
  });
  const altarTex = () => K3D.paint('ohd-altar', 256, 128, (c, w, h) => {
    c.fillStyle = '#e2d8c2'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(120,108,92,0.5)'; c.fillRect(0, 10, w, 3); c.fillRect(0, h - 16, w, 3);
    // garlands swung between ox skulls, fruit in them, ribbons
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 75;
      c.fillStyle = '#cfc4aa'; c.beginPath(); c.ellipse(x, 34, 9, 12, 0, 0, 6.28); c.fill(); c.fillStyle = 'rgba(70,60,50,0.7)'; c.beginPath(); c.arc(x - 4, 32, 2.4, 0, 6.28); c.arc(x + 4, 32, 2.4, 0, 6.28); c.fill();
      c.strokeStyle = '#cfc4aa'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 8, 26); c.quadraticCurveTo(x - 18, 16, x - 14, 8); c.moveTo(x + 8, 26); c.quadraticCurveTo(x + 18, 16, x + 14, 8); c.stroke();
      if (i < 3) { c.strokeStyle = '#6a8a4a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 10, 40); c.quadraticCurveTo(x + 37, 92, x + 65, 40); c.stroke(); for (let k = 0; k < 7; k++) { const u = (k + 0.5) / 7, px = (1 - u) * (1 - u) * (x + 10) + 2 * u * (1 - u) * (x + 37) + u * u * (x + 65), py = (1 - u) * (1 - u) * 40 + 2 * u * (1 - u) * 92 + u * u * 40; c.fillStyle = pick(['#c44a3a', '#e0a040', '#8a3a6a']); c.beginPath(); c.arc(px, py, 3, 0, 6.28); c.fill(); } }
    }
    for (let i = 0; i < 60; i++) { c.fillStyle = pick(['rgba(90,120,50,0.7)', 'rgba(70,96,40,0.7)']); c.beginPath(); c.arc(rnd() * w, h - rnd() * 30, 2 + rnd() * 4, 0, 6.28); c.fill(); }
  });
  const wattleTex = () => K3D.paint('ohd-wattle', 256, 64, (c, w, h) => {
    c.fillStyle = '#6a5236'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) for (let x = 0; x < w; x += 32) {
      const y = row * 8 + 4, up = ((x / 32) + row) % 2;
      c.fillStyle = up ? '#b89a62' : '#9a7c4a'; c.beginPath(); c.ellipse(x + 16, y + (up ? -0.8 : 0.8), 17, 3.4, 0, 0, 6.28); c.fill();
    }
    for (let x = 0; x < w; x += 32) { c.fillStyle = '#4a3a26'; c.fillRect(x - 2, 0, 4, h); }
    const g = c.createLinearGradient(0, h * 0.6, 0, h); g.addColorStop(0, 'rgba(40,46,30,0)'); g.addColorStop(1, 'rgba(50,70,40,0.7)'); c.fillStyle = g; c.fillRect(0, h * 0.6, w, h * 0.4);
  }, { repeat: true });
  const fallTex = () => K3D.paint('ohd-fall', 64, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, L = rr(20, 90); c.strokeStyle = `rgba(255,255,255,${rr(0.4, 0.95)})`; c.lineWidth = rr(1.5, 4); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + L); c.stroke(); if (y + L > h) { c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y + L - h); c.stroke(); } }
    c.fillStyle = 'rgba(220,236,240,0.35)'; c.fillRect(0, 0, w, h);
  }, { repeat: true });
  // a far hill's face, by height: the shore and its villages at the bottom, fields and olive groves, then scrub, then rock
  const ridgeTex = (L) => K3D.paint('ohd-ridge|' + L.key, 2048, 512, (c, w, h) => {
    const Y = v => h * (1 - v);
    const gr = c.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, '#7d9a5a'); gr.addColorStop(0.3, '#8ea466'); gr.addColorStop(0.58, '#6f8752'); gr.addColorStop(0.82, '#8e8c74'); gr.addColorStop(1, '#b6af9e');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    // fields in the low ground: a patchwork with hedges (some ploughed in furrows)
    for (let i = 0; i < 480; i++) {
      const v = Math.pow(rnd(), 1.5) * 0.52, x = rnd() * w, y = Y(v), fw = rr(16, 64), fh = rr(5, 15) * (1 - v * 0.8);
      c.save(); c.translate(x, y); c.transform(1, 0, rr(-0.5, 0.5), 1, 0, 0);
      c.fillStyle = pick(['#c8b46a', '#d8c27a', '#a9b56a', '#93a85e', '#b39a62', '#9c8a5a', '#bfc27e', '#7f9a52', '#a8a058']); c.fillRect(-fw / 2, -fh / 2, fw, fh);
      if (rnd() < 0.45) { c.strokeStyle = 'rgba(255,240,200,0.28)'; c.lineWidth = 1; for (let k = -fh / 2 + 2; k < fh / 2; k += 3) { c.beginPath(); c.moveTo(-fw / 2, k); c.lineTo(fw / 2, k); c.stroke(); } }
      c.strokeStyle = 'rgba(56,76,40,0.55)'; c.lineWidth = 1.5; c.strokeRect(-fw / 2, -fh / 2, fw, fh);
      c.restore();
    }
    // olive groves: rows of silver-green dots, each with its shadow
    for (let gI = 0; gI < 80; gI++) {
      const v0 = rr(0.08, 0.62), x0 = rnd() * w, y0 = Y(v0), cols = 6 + Math.floor(rnd() * 12), rows = 3 + Math.floor(rnd() * 5), sp = rr(4, 6), sk = rr(-0.4, 0.4);
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const x = x0 + k * sp + r * sp * sk, y = y0 + r * sp * 0.6; c.fillStyle = 'rgba(50,60,40,0.45)'; c.beginPath(); c.arc(x + 1.2, y + 1.2, 2, 0, 6.28); c.fill(); c.fillStyle = pick(['#8f9f74', '#9aab80', '#7f9068']); c.beginPath(); c.arc(x, y, 2, 0, 6.28); c.fill(); }
    }
    // cypress windbreaks: lines of dark flames
    for (let i = 0; i < 46; i++) { const v0 = rr(0.05, 0.5), x0 = rnd() * w, y0 = Y(v0), n = 5 + Math.floor(rnd() * 12), dx = rr(3, 5), sl = rr(-0.3, 0.3); for (let k = 0; k < n; k++) { c.fillStyle = pick(['#2f4a2e', '#3a5634']); c.beginPath(); c.ellipse(x0 + k * dx, y0 + k * dx * sl - 5, 1.6, 6, 0, 0, 6.28); c.fill(); } }
    // scrub and woods higher up
    for (let i = 0; i < 3000; i++) { const v = rr(0.28, 0.96), x = rnd() * w, y = Y(v), r = rr(2, 6) * (1.1 - v * 0.6); if (rnd() < v * 0.55) continue; c.fillStyle = pick(['rgba(80,108,62,0.75)', 'rgba(70,96,56,0.75)', 'rgba(100,124,72,0.7)', 'rgba(118,128,84,0.6)']); c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0, 0, 6.28); c.fill(); }
    // bare rock: grey outcrops with dark clefts, pale scree below
    for (let i = 0; i < 100; i++) {
      const v = rr(0.52, 1.0), x = rnd() * w, y = Y(v), rw = rr(10, 42), rh = rr(6, 18);
      c.fillStyle = 'rgba(214,204,184,0.35)'; c.beginPath(); c.moveTo(x - rw * 0.3, y + rh / 2); c.lineTo(x + rw * 0.3, y + rh / 2); c.lineTo(x + rw * 0.5, y + rh * 1.7); c.lineTo(x - rw * 0.5, y + rh * 1.7); c.closePath(); c.fill();
      c.fillStyle = pick(['#a8a090', '#9a9484', '#b8b2a2']); c.beginPath(); c.moveTo(x - rw / 2, y + rh / 2); c.lineTo(x - rw * 0.2, y - rh / 2); c.lineTo(x + rw * 0.25, y - rh * 0.3); c.lineTo(x + rw / 2, y + rh / 2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(70,64,56,0.6)'; c.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const xx = x + rr(-rw / 3, rw / 3); c.beginPath(); c.moveTo(xx, y - rh * 0.3); c.lineTo(xx + rr(-3, 3), y + rh / 2); c.stroke(); }
    }
    // gullies: darker wavy lines running down
    for (let i = 0; i < 34; i++) { let x = rnd() * w; const v0 = rr(0.5, 1); c.strokeStyle = 'rgba(50,66,40,0.35)'; c.lineWidth = rr(1.5, 3.5); c.beginPath(); c.moveTo(x, Y(v0)); for (let v = v0; v > 0.05; v -= 0.04) { x += rr(-4, 4); c.lineTo(x, Y(v)); } c.stroke(); }
    // white villages with red roofs and the paths between them
    for (let vI = 0; vI < 16; vI++) {
      const v0 = rr(0.05, 0.36), x0 = rnd() * w, y0 = Y(v0), n = 6 + Math.floor(rnd() * 14);
      c.strokeStyle = 'rgba(236,224,194,0.6)'; c.lineWidth = 1.2; c.beginPath(); let px = x0, py = y0; c.moveTo(px, py); for (let k = 0; k < 8; k++) { px += rr(-14, 14); py += rr(4, 9); c.lineTo(px, py); } c.stroke();
      for (let k = 0; k < n; k++) { const x = x0 + rr(-16, 16), y = y0 + rr(-6, 6), bw = rr(3, 6), bh = rr(2.5, 4); c.fillStyle = 'rgba(60,50,40,0.4)'; c.fillRect(x + 1, y + 1, bw, bh); c.fillStyle = '#f2ece0'; c.fillRect(x, y, bw, bh); c.fillStyle = pick(['#c4643e', '#b05a38', '#d07a4a']); c.fillRect(x - 0.5, y - 1.5, bw + 1, 2); }
    }
    // the shore: reeds and willows at the water's edge
    for (let i = 0; i < 1400; i++) { const x = rnd() * w, y = h - rr(0, 10); c.fillStyle = pick(['#5f7a44', '#6f8a4a', '#8a9a58', '#4f6a3c']); c.fillRect(x, y - rr(2, 7), rr(1, 2.5), 8); }
    // the air between: haze over the whole layer
    c.globalAlpha = L.hz; c.fillStyle = L.haze; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  }, { repeat: true });

  /* ======================= placing things ======================= */
  const onStone = (x, z, m = 0.2) => H.solidsAll.some(q => (q.kind === 'stone' || q.kind === 'column') && Math.abs(x - q.x) < q.w / 2 + m && Math.abs(z - q.z) < q.d / 2 + m);
  function free(x, z, r = 0.5, o = {}) {
    if (inKeep(x, z, r)) return false;
    if (H.walkable(x, z, r + 0.35)) return false;
    if (o.arena) { if (Math.hypot(x - CL.x, z - CL.z) < CL.r + 0.7 + r || Math.hypot(x - TP.x, z - TP.z) < TP.r + 1.1 + r) return false; }
    else if (H.inArena(x, z, r + 0.5)) return false;
    if (HM.roadNear(x, z).d < (o.road != null ? o.road : 3.2) + r) return false;
    if (x > -11.5 && x < 11.5 && z > -3.5 && z < 9.5) return false; // the village deck
    for (const h of SC.huts) if (Math.hypot(h.position.x - x, h.position.z - z) < 3.4 + r) return false;
    for (const [rx, rz] of HM.rise) if (Math.hypot(rx - x, rz - z) < 2.2 + r) return false;
    for (const A of Object.values(HM.arenas)) if (Math.hypot(x - A.body.x, z - A.body.z) < A.body.r + 4 + r) return false;
    for (const q of taken) if (Math.hypot(x - q[0], z - q[1]) < q[2] + r) return false;
    return true;
  }
  const claim = (x, z, r) => { taken.push([x, z, r]); };
  // a free spot: in a box, near a point, or at a distance from the road; null when none
  function spot(r, o = {}) {
    for (let i = 0; i < (o.tries || 70); i++) {
      let x, z;
      if (o.near) { const a = rnd() * 6.28, d = rr(o.d0 || 0, o.d1 || 6); x = o.near[0] + Math.sin(a) * d; z = o.near[1] + Math.cos(a) * d; }
      else if (o.rd1 != null && !o.box) { const s = rr(o.s0 || 0, o.s1 != null ? o.s1 : HM.roadLen), p = HM.roadAt(s), side = rnd() < 0.5 ? -1 : 1, d = rr(o.rd0 || 3, o.rd1); x = p.x + p.dz * d * side; z = p.z - p.dx * d * side; }
      else { x = rr(o.x0 != null ? o.x0 : -46, o.x1 != null ? o.x1 : 46); z = rr(o.z0 != null ? o.z0 : -150, o.z1 != null ? o.z1 : 10); }
      if (o.test && !o.test(x, z)) continue;
      if (free(x, z, r, o)) { if (!o.noClaim) claim(x, z, r); return [x, z]; }
    }
    return null;
  }
  const addPlant = (kind, x, y, z, s = 1) => PL[kind].push([x, y, z, s]);
  function plantsOut(K) {
    const HH = { reed: 2.8, cattail: 1.9, sedge: 0.8, iris: 0.9, dry: 1.4, loose: 1.3, papyrus: 2.4, grass: 0.7, horse: 0.6, marigold: 0.3 };
    const m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color(), up = V(0, 1, 0);
    let n = 0;
    for (const [kind, list] of Object.entries(PL)) {
      const bands = new Map();
      for (const p of list) { const b = Math.floor(p[2] / 24) * 1000 + Math.floor(p[0] / 64); if (!bands.has(b)) bands.set(b, []); bands.get(b).push(p); }
      for (const ls of bands.values()) {
        const im = new T.InstancedMesh(H.plantGeo(kind), H.plantMat(kind, HH[kind]), ls.length);
        ls.forEach(([x, y, z, s], i) => { q.setFromAxisAngle(up, rnd() * 6.28); m4.compose(V(x, y, z), q, V(s, s * rr(0.85, 1.2), s)); im.setMatrixAt(i, m4); col.setRGB(0.85 + rnd() * 0.25, 0.88 + rnd() * 0.2, 0.8 + rnd() * 0.15); im.setColorAt(i, col); });
        const far = ls[0][2] < -165 || Math.abs(ls[0][0]) > 70;
        im.castShadow = !far; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.live = true; K.add(im); n += ls.length;
      }
    }
    return n;
  }

  /* ======================= small builders ======================= */
  const marbleM = () => M('marble', () => K3D.toon('#ffffff', { map: O.marbleTex() }));
  const mossCol = () => pick(['#6f8f3a', '#5f8a34', '#7f9a42', '#86a04a']);
  function mossBlob(g, x, y, z, s, flat = 0.3) { const m = mk(O.leafBlob(Math.floor(rnd() * 4)), toon(mossCol()), { ink: '#2f3a1e', inkW: 0.35 }); m.scale.set(s, s * flat, s * rr(0.7, 1)); m.position.set(x, y, z); m.rotation.y = rnd() * 6; g.add(m); return m; }
  function bracket(g, x, y, z, a, s, col) { const f = mk(K3D.geo('ohd-bracket', () => new T.CylinderGeometry(1, 0.9, 0.24, 12, 1, false, -Math.PI / 2, Math.PI)), toon(col), { ink: INK, inkW: 0.4 }); f.scale.setScalar(s); f.position.set(x, y, z); f.rotation.y = a; g.add(f); return f; }
  function flatPatch(g, x, y, z, s, mat, rot, sz = 1) { const p = new T.Mesh(K3D.geo('ohd-flatQ', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), mat); p.scale.set(s, 1, s * sz); p.position.set(x, y, z); p.rotation.y = rot; p.receiveShadow = true; g.add(p); return p; }
  const scumM = k => M('scum|' + k, () => K3D.toon('#ffffff', { map: scumTex(k), alphaTest: 0.5, polygonOffset: -2 }));
  const leafM = () => M('leafLitter', () => K3D.toon('#ffffff', { map: leafTex(), alphaTest: 0.5, polygonOffset: -3 }));
  const mossFloorM = () => M('mossFloor', () => K3D.toon('#ffffff', { map: mossTex(), alphaTest: 0.5, polygonOffset: -3 }));
  function ribbon(g, x, y, z, col, len = 0.6) {
    const holder = new T.Group(); holder.position.set(x, y, z); holder.rotation.y = rnd() * 6.28; g.add(holder);
    const cl = new T.Mesh(K3D.geo('ohd-ribbon', () => new T.PlaneGeometry(0.09, 1, 1, 3).translate(0, -0.5, 0)), toon(col, { side: T.DoubleSide }));
    cl.scale.y = len; cl.userData.live = true; cl.userData.flutter = rnd() * 6; SC.cloths.push(cl); holder.add(cl);
    return holder;
  }

  // a drowned stump: bark, a splintered top of pale wood, roots into the water, moss at the waterline, bracket fungus,
  // cypress knees round it
  function stump(g, x, z, o = {}) {
    const r = o.r || rr(0.22, 0.55), h = o.h || rr(0.35, 1.8), grey = o.grey != null ? o.grey : rnd() < 0.3, bk = barkM(grey ? 'grey' : 'brown');
    const s = new T.Group(); s.position.set(x, WY, z); s.rotation.set(rr(-0.1, 0.1), rnd() * 6.28, rr(-0.1, 0.1)); g.add(s);
    s.add(mk(new T.CylinderGeometry(r * 0.86, r * 1.12, h + 0.6, 11, 1, true).translate(0, (h + 0.6) / 2 - 0.6, 0), bk));
    const capG = new T.CylinderGeometry(r * 0.85, r * 0.86, 0.5, 11, 2).translate(0, 0.25, 0);
    { const a = capG.attributes.position, ph = rnd() * 6; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0.4) { const ang = Math.atan2(a.getX(i), a.getZ(i)); a.setY(i, 0.3 + Math.max(0, Math.sin(ang * 3 + ph)) * r * 0.4 + hs(Math.round(a.getX(i) * 1000) * 0.37 + Math.round(a.getZ(i) * 1000) * 0.11) * 0.09); } capG.computeVertexNormals(); }
    const cap = mk(capG, toon(grey ? '#8e8470' : '#84684a')); cap.position.y = h - 0.3; s.add(cap);
    const nr = 3 + Math.floor(rnd() * 4);
    for (let i = 0; i < nr; i++) { const a = i / nr * 6.28 + rr(-0.3, 0.3), L = r * rr(1.6, 3), a2 = a + rr(-0.3, 0.3); s.add(mk(O.crooked([[Math.sin(a) * r * 0.8, 0.14, Math.cos(a) * r * 0.8], [Math.sin(a) * (r + L * 0.45), 0.06 + rr(0, 0.1), Math.cos(a) * (r + L * 0.45)], [Math.sin(a2) * (r + L), -0.35, Math.cos(a2) * (r + L)]], r * 0.34, r * 0.1, 6), bk)); }
    const moss = new T.Mesh(new T.CylinderGeometry(r * 1.13, r * 1.18, 0.22, 11, 1, true, rr(0, 6), rr(2, 4.5)), toon('#5f7f36', { side: T.DoubleSide })); moss.position.y = 0.06; s.add(moss);
    if (rnd() < 0.45) mossBlob(s, 0, h - 0.02, 0, r * 0.7, 0.25);
    if (rnd() < 0.65) { const n = 2 + Math.floor(rnd() * 4), fa = rnd() * 6.28, fc = pick(['#ead8aa', '#dca050', '#c8b48a', '#f0e6cc', '#d8b070']); for (let i = 0; i < n; i++) { const a = fa + rr(-0.5, 0.5); bracket(s, Math.sin(a) * r * 0.92, rr(0.25, Math.max(0.3, h - 0.25)), Math.cos(a) * r * 0.92, a, rr(0.08, 0.16) * (1 + r), fc); } }
    if (o.knees !== false) for (let i = 0, n = Math.floor(rnd() * 6); i < n; i++) {
      const a = rnd() * 6.28, d = r + rr(0.4, 1.4), kh = rr(0.15, 0.5);
      const kn = mk(K3D.geo('ohd-knee2', () => { const c = new T.LatheGeometry([[0.0, -0.1], [1.0, 0], [0.86, 0.3], [0.62, 0.6], [0.46, 0.8], [0.3, 0.93], [0.12, 1.0], [0, 1.01]].map(([x, y]) => new T.Vector2(x, y)), 9); const p = c.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); p.setX(j, p.getX(j) * (1 + Math.sin(Math.atan2(p.getZ(j), p.getX(j)) * 3 + y * 5) * 0.12) + Math.sin(y * 4) * 0.06); } c.computeVertexNormals(); return c; }), toon(grey ? '#9a917e' : '#8e7658'));
      kn.scale.set(kh * 0.42, kh + 0.2, kh * 0.42); kn.position.set(Math.sin(a) * d, -0.2, Math.cos(a) * d); s.add(kn);
    }
    return s;
  }
  // a nest of sticks with eggs
  function nest(g, x, y, z, s = 0.3, eggs = 3) {
    const n = new T.Group(); n.position.set(x, y, z); n.scale.setScalar(s / 0.3); g.add(n);
    n.add(mk(K3D.geo('ohd-nest', () => new T.TorusGeometry(0.24, 0.1, 6, 14).rotateX(Math.PI / 2)), toon('#8a6a44'), { ink: INK, inkW: 0.4 }));
    const twigM = toon('#6a5236');
    for (let i = 0; i < 14; i++) { const tw = new T.Mesh(K3D.geo('ohd-twig', () => new T.CylinderGeometry(0.008, 0.01, 0.42, 3)), twigM); const a = rnd() * 6.28; tw.position.set(Math.sin(a) * 0.26, rr(-0.03, 0.06), Math.cos(a) * 0.26); tw.rotation.set(rr(1.2, 1.9), a + rr(-0.6, 0.6), 0, 'YXZ'); n.add(tw); }
    const bottom = new T.Mesh(K3D.geo('ohd-nestB', () => new T.CircleGeometry(0.22, 10).rotateX(-Math.PI / 2)), toon('#5a4430')); bottom.position.y = -0.03; n.add(bottom);
    for (let i = 0; i < eggs; i++) { const e = mk(K3D.geo('ohd-egg', () => new T.SphereGeometry(0.055, 10, 8).scale(1, 0.8, 1.3)), toon(i % 2 ? '#dfe8e2' : '#c8dce2'), { ink: INK, inkW: 0.3 }); const a = i * 2.1; e.position.set(Math.sin(a) * 0.07, 0.01, Math.cos(a) * 0.07); e.rotation.y = rnd() * 3; n.add(e); }
    return n;
  }
  // a dead snag: a grey crooked trunk, a few branches hung with moss beards, sometimes a nest on top
  function snag(g, x, z, o = {}) {
    const h = o.h || rr(3.2, 6.5), s = new T.Group(); s.position.set(x, WY, z); s.rotation.y = rnd() * 6.28; g.add(s);
    const bark = barkM('grey'), lean = rr(-0.25, 0.25), top = [lean * h * 0.3, h, rr(-0.3, 0.3)];
    s.add(mk(O.crooked([[0, -0.6, 0], [rr(-0.2, 0.2), h * 0.35, rr(-0.2, 0.2)], [lean * h * 0.18, h * 0.7, rr(-0.2, 0.2)], top], 0.34 * h / 5, 0.05, 8), bark));
    const tips = [top];
    for (let i = 0, n = 2 + Math.floor(rnd() * 3); i < n; i++) {
      const y0 = h * rr(0.45, 0.85), a = rnd() * 6.28, L = h * rr(0.25, 0.45), bx = lean * y0 * 0.16;
      const p0 = [bx, y0, 0], p1 = [bx + Math.sin(a) * L * 0.5, y0 + L * 0.35, Math.cos(a) * L * 0.5], p2 = [bx + Math.sin(a) * L, y0 + L * rr(0.3, 0.8), Math.cos(a) * L];
      s.add(mk(O.crooked([p0, p1, p2], 0.11 * h / 5, 0.025, 6), bark));
      tips.push(p1, p2);
    }
    const bm = M('beard', () => K3D.toon('#ffffff', { map: beardTex(), alphaTest: 0.45, side: T.DoubleSide }));
    for (const p of tips) if (rnd() < 0.8) { const L = rr(0.6, 1.6); for (let k = 0; k < 2; k++) { const b = new T.Mesh(K3D.geo('ohd-beardQ', () => new T.PlaneGeometry(0.34, 1).translate(0, -0.5, 0)), bm); b.scale.set(rr(0.7, 1.3), L, 1); b.position.set(p[0], p[1], p[2]); b.rotation.y = k * 1.57 + rnd(); b.castShadow = true; s.add(b); } }
    for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, rad = 0.3 * h / 5; bracket(s, Math.sin(a) * rad, rr(0.3, 1.2), Math.cos(a) * rad, a, rr(0.1, 0.16), '#e4d2a2'); }
    if (o.nest) nest(s, top[0], top[1] - 0.05, top[2], 0.55, 2);
    return s;
  }
  // a half-sunk log: moss along the top, stubs of branches, bracket fungus, sometimes the root plate torn out of the mud
  function log(g, x, z, rot, o = {}) {
    const L = o.L || rr(2.4, 5.5), r = o.r || rr(0.18, 0.32), grey = rnd() < 0.4, bk = barkM(grey ? 'grey' : 'brown');
    const s = new T.Group(); s.position.set(x, WY + r * 0.12, z); s.rotation.y = rot; g.add(s);
    const pts = [[-L / 2, rr(-0.05, 0.05), 0], [-L / 6, 0, rr(-0.25, 0.25)], [L / 6, 0, rr(-0.25, 0.25)], [L / 2, rr(-0.12, 0.04), rr(-0.25, 0.25)]];
    s.add(mk(O.crooked(pts, r, r * 0.75, 10), bk));
    const curve = new T.CatmullRomCurve3(pts.map(p => V(...p)));
    const endM = toon(grey ? '#a89c84' : '#a88a60');
    for (const [p, rad, dir] of [[pts[0], r, -1], [pts[3], r * 0.75, 1]]) { const c = new T.Mesh(K3D.geo('ohd-logEnd', () => new T.CircleGeometry(1, 12)), endM); c.scale.setScalar(rad * 0.98); c.position.set(p[0], p[1], p[2]); c.rotation.y = dir * Math.PI / 2; s.add(c); }
    for (let i = 0; i < 5; i++) { const p = curve.getPointAt(rr(0.08, 0.92)); const m = mossBlob(s, p.x, p.y + r * 0.82, p.z, rr(0.25, 0.5), 0.18); m.scale.z = r * 0.9; m.rotation.y = rr(-0.3, 0.3); }
    for (let i = 0, n = 1 + Math.floor(rnd() * 3); i < n; i++) { const p = curve.getPointAt(rr(0.15, 0.85)); const st = mk(K3D.geo('ohd-stub', () => new T.ConeGeometry(0.35, 1.8, 6).translate(0, 0.9, 0)), bk); st.scale.setScalar(r); st.position.set(p.x, p.y + r * 0.5, p.z); st.rotation.set(rr(-0.9, 0.9), 0, rr(-0.9, 0.9)); s.add(st); }
    if (rnd() < 0.6) { const fc = pick(['#ead8aa', '#dca050', '#f0e6cc']), side = rnd() < 0.5 ? 1 : -1; for (let i = 0; i < 3; i++) { const p = curve.getPointAt(rr(0.2, 0.8)); bracket(s, p.x, p.y + r * rr(0, 0.4), p.z + side * r * 0.92, side > 0 ? 0 : Math.PI, rr(0.07, 0.12), fc); } }
    if (o.roots || rnd() < 0.35) {
      const pr = r * 3.2, plate = new T.Group(); plate.position.set(pts[0][0] - 0.06, pts[0][1], pts[0][2]); plate.rotation.y = -Math.PI / 2; s.add(plate);
      const pg = new T.CircleGeometry(pr, 16); { const a = pg.attributes.position; for (let i = 1; i < a.count; i++) { const k = 0.75 + hs(i * 3.1 + x) * 0.4; a.setXY(i, a.getX(i) * k, a.getY(i) * k); } }
      plate.add(mk(pg, M('rootPlate', () => K3D.toon('#ffffff', { map: H.mudTex(), side: T.DoubleSide }))));
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rr(-0.2, 0.2), L2 = pr * rr(1.0, 1.5); plate.add(mk(O.crooked([[0, 0, 0.02], [Math.cos(a) * L2 * 0.5, Math.sin(a) * L2 * 0.5, 0.08], [Math.cos(a + rr(-0.3, 0.3)) * L2, Math.sin(a) * L2 - 0.1, rr(-0.1, 0.3)]], 0.06, 0.015, 5), bk)); }
    }
    return { s, curve, r, L };
  }

  /* ---------- the old city under the water ---------- */
  const qR = () => pick([0.45, 0.5, 0.55]), qH = () => pick([0.8, 0.9, 1.0]);
  function drumLying(g, x, z, rot, o = {}) {
    const r = o.r || qR(), h = o.h || qH();
    const holder = new T.Group(); holder.position.set(x, o.y != null ? o.y : WY + r * rr(0.1, 0.5), z); holder.rotation.set(0, rot, rr(-0.12, 0.12)); g.add(holder);
    const d = O.drum({ r, h, moss: 1.3 }); d.rotation.x = Math.PI / 2; d.position.z = -h / 2; holder.add(d);
    d.add(new T.Mesh(K3D.geo('ohd-dcapB|' + r.toFixed(2), () => new T.CircleGeometry(r * 0.97, 24).rotateX(Math.PI / 2)), marbleM()));
    // the worn rims at both ends, so even side-on a drum reads round
    for (const z of [-h / 2, h / 2]) { const rim = mk(K3D.geo('ohd-drumRim|' + r.toFixed(2), () => new T.TorusGeometry(r * 0.97, r * 0.075, 6, 28)), marbleM(), { ink: INK, inkW: 0.45 }); rim.position.z = z; holder.add(rim); }
    if (rnd() < 0.6) mossBlob(holder, rr(-0.1, 0.1), r * 0.88, rr(-h / 3, h / 3), rr(0.2, 0.35), 0.25);
    return holder;
  }
  // a column that fell and broke into its drums, lying in a row, sinking toward the end, its capital rolled off
  function drumRow(g, x, z, rot, n) {
    const r = qR(), h = qH(); let u = 0;
    for (let i = 0; i < n; i++) {
      const lz = rr(-0.14, 0.14), px = x + Math.sin(rot) * u + Math.cos(rot) * lz, pz = z + Math.cos(rot) * u - Math.sin(rot) * lz;
      drumLying(g, px, pz, rot + rr(-0.14, 0.14), { r, h, y: WY + r * (0.2 - i * 0.12) });
      u += h + rr(0.04, 0.32);
    }
    if (rnd() < 0.7) {
      // the capital rolled off the end, or off the start if the end is the road (it never lies on the way)
      const c = O.column({ h: 0.3, r, capital: rnd() < 0.5 ? 'ionic' : 'doric' }), clear = (px, pz) => HM.roadNear(px, pz).d > 2.8 && !inKeep(px, pz);
      let cx = x + Math.sin(rot) * (u + 0.7), cz = z + Math.cos(rot) * (u + 0.7), cy = WY - 0.15;
      if (!clear(cx, cz)) { cx = x - Math.sin(rot) * 1.0; cz = z - Math.cos(rot) * 1.0; if (!clear(cx, cz)) cy = -3; }
      // (upside down, its square top sunk in the mud and the round cushion showing: on its side it read as a card)
      c.position.set(cx, cy < -1 ? cy : WY + 0.85, cz); c.rotation.set(Math.PI + (rr(0.9, 1.4) - 1.15) * 0.5, rnd() * 6, rr(-0.3, 0.3) * 0.4); g.add(c);
    }
    return u;
  }
  function colStanding(g, x, z, o = {}) { const c = O.column({ h: 7, r: o.r || pick([0.42, 0.45, 0.5]), broken: o.broken || rr(0.22, 0.5), moss: 1.3, paint: rnd() < 0.3 }); c.position.set(x, o.y != null ? o.y : -1.0, z); c.rotation.set(rr(-0.12, 0.12), rnd() * 6, rr(-0.12, 0.12)); g.add(c); if (rnd() < 0.5) for (let i = 0; i < 4; i++) { const a = rnd() * 6.28; bracket(c, Math.sin(a) * 0.44, rr(1.1, 2.0), Math.cos(a) * 0.44, a, 0.09, '#e8d6a8'); } return c; }
  function colFallen(g, x, z, rot) {
    const L = pick([3.2, 4.0, 4.8]), holder = new T.Group(); holder.position.set(x, WY, z); holder.rotation.y = rot; g.add(holder);
    const c = O.column({ h: L, r: 0.42, broken: rr(0.7, 0.95), moss: 1.5 }); c.rotation.set(0, 0, -Math.PI / 2 - rr(0.04, 0.12)); c.position.set(-L * 0.45, 0.12, 0); holder.add(c);
    mossBlob(holder, rr(-0.5, 0.5), 0.5, 0, 0.4, 0.25);
    return holder;
  }
  function capital(g, x, z) { const c = O.column({ h: 0.3, r: pick([0.42, 0.5]), capital: rnd() < 0.5 ? 'ionic' : 'doric' }); c.position.set(x, WY + 0.85, z); c.rotation.set(Math.PI + (rr(1.0, 1.4) - 1.2) * 0.5, rnd() * 6, rr(-0.3, 0.3) * 0.4); g.add(c); return c; }
  // a great marble head, half sunk and tipped back: straight nose, heavy brows, blank eyes, curls and a wreath, moss
  function marbleHead(g, x, z, s, o = {}) {
    const mm = M('headM', () => K3D.toon('#ffffff', { map: O.marbleTex('#e8dfcb') }));
    const hd = new T.Group(); hd.position.set(x, WY - 0.14 * s, z); hd.rotation.set(o.tilt != null ? o.tilt : rr(-0.85, -0.6), o.ry != null ? o.ry : rnd() * 6.28, o.roll != null ? o.roll : rr(-0.5, 0.5), 'YXZ'); hd.scale.setScalar(s); g.add(hd);
    const P = (geo, p, sc, rot, mat) => { const m = mk(geo, mat || mm, { ink: INK, inkW: 0.5 }); m.position.set(...p); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...rot); hd.add(m); return m; };
    P(K3D.geo('ohd-skull', () => new T.SphereGeometry(1, 28, 20)), [0, 0, 0], [0.8, 1.02, 0.92]);
    P(K3D.geo('ohd-nose', () => new T.ConeGeometry(0.17, 0.5, 4).rotateY(Math.PI / 4)), [0, 0.0, 0.86], [0.55, 1, 0.9], [-0.2, 0, 0]);
    for (const sx of [-1, 1]) {
      P(K3D.geo('ohd-brow', () => new T.SphereGeometry(0.2, 12, 8)), [sx * 0.27, 0.27, 0.74], [1.25, 0.38, 0.55], [0, 0, sx * -0.12]);
      P(K3D.geo('ohd-eyeB', () => new T.SphereGeometry(0.12, 12, 8)), [sx * 0.27, 0.12, 0.79], [1.3, 0.72, 0.5], null, M('headEye', () => K3D.toon('#b3a78f', { map: O.marbleTex('#e8dfcb') })));
      P(K3D.geo('ohd-nostril', () => new T.SphereGeometry(0.035, 6, 4)), [sx * 0.05, -0.2, 0.97], [1.2, 0.7, 0.6], null, M('crack', () => K3D.flat('#4a4036')));
      P(K3D.geo('ohd-lid', () => new T.SphereGeometry(0.13, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.42)), [sx * 0.27, 0.13, 0.78], [1.3, 0.8, 0.6], [0.5, 0, 0]);
      P(K3D.geo('ohd-ear', () => new T.SphereGeometry(0.18, 10, 8)), [sx * 0.79, 0.04, 0.02], [0.3, 1, 0.6]);
      P(K3D.geo('ohd-cheek', () => new T.SphereGeometry(0.3, 12, 8)), [sx * 0.4, -0.14, 0.6], [1, 0.8, 0.7]);
    }
    P(K3D.geo('ohd-lip', () => new T.CapsuleGeometry(0.06, 0.22, 4, 8).rotateZ(Math.PI / 2)), [0, -0.33, 0.8], [1, 1, 0.7]);
    P(K3D.geo('ohd-lip', () => new T.CapsuleGeometry(0.06, 0.22, 4, 8).rotateZ(Math.PI / 2)), [0, -0.43, 0.77], [0.85, 1.1, 0.7]);
    P(K3D.geo('ohd-mouth', () => new T.CapsuleGeometry(0.012, 0.2, 2, 6).rotateZ(Math.PI / 2)), [0, -0.385, 0.83], [1, 1, 1], null, M('crack', () => K3D.flat('#4a4036')));
    P(K3D.geo('ohd-chin', () => new T.SphereGeometry(0.28, 14, 10)), [0, -0.6, 0.6], [1, 0.85, 0.8]);
    // curls round the crown and the back (not the brow)
    for (const el of [0.3, 0.62, 0.92, 1.22]) for (let k = 0, n = Math.round(14 * Math.cos(el) + 4); k < n; k++) {
      const az = k / n * 6.28; if (angGap(az, 0) < (el < 0.8 ? 1.1 : 0.55)) continue;
      P(K3D.geo('ohd-curl', () => new T.SphereGeometry(0.16, 10, 8)), [Math.sin(az) * Math.cos(el) * 0.8, Math.sin(el) * 1.0 + 0.04, Math.cos(az) * Math.cos(el) * 0.9]);
    }
    // a bronze wreath gone green, moss on the crown, a crack across the face
    const wr = P(K3D.geo('ohd-wreath', () => new T.TorusGeometry(0.86, 0.055, 6, 28)), [0, 0.52, -0.06], [0.95, 1, 1], [Math.PI / 2 - 0.35, 0, 0], toon('#5f9a86'));
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, l = mk(K3D.geo('ohd-wleaf', () => new T.SphereGeometry(0.08, 6, 4).scale(1.8, 0.4, 0.8)), toon(i % 2 ? '#5f9a86' : '#4f8a74'), { ink: false }); l.position.set(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.04); l.rotation.z = a + 0.6; wr.add(l); }
    for (let i = 0; i < 6; i++) { const a = rr(1.8, 4.4), el = rr(0.6, 1.3); mossBlob(hd, Math.sin(a) * Math.cos(el) * 0.82, Math.sin(el) * 1.0, Math.cos(a) * Math.cos(el) * 0.9, rr(0.25, 0.42), 0.4); }
    const crack = []; let cx = rr(-0.3, 0.3), cy = 0.9; while (cy > -0.4) { crack.push(V(cx, cy, Math.sqrt(Math.max(0.05, 1 - cx * cx / 0.64 - cy * cy / 1.04)) * 0.93)); cy -= rr(0.12, 0.22); cx += rr(-0.1, 0.1); }
    if (crack.length > 2) hd.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(crack), crack.length * 3, 0.012, 3, false), M('crack', () => K3D.flat('#4a4036'))));
    return hd;
  }
  // a marble arm reaching out of the water, the hand open, a bronze band on the wrist
  function marbleHand(g, x, z, s) {
    const mm = M('headM', () => K3D.toon('#ffffff', { map: O.marbleTex('#e8dfcb') }));
    const hg = new T.Group(); hg.position.set(x, WY - 0.5 * s, z); hg.rotation.set(rr(-0.4, -0.15), rnd() * 6.28, rr(-0.25, 0.25), 'YXZ'); hg.scale.setScalar(s); g.add(hg);
    const P = (geo, p, sc, rot, mat) => { const m = mk(geo, mat || mm, { ink: INK, inkW: 0.45 }); m.position.set(...p); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...rot); hg.add(m); return m; };
    P(K3D.geo('ohd-arm', () => new T.CapsuleGeometry(0.17, 1.3, 4, 12)), [0, 0.65, 0]);
    P(K3D.geo('ohd-palm', () => new T.BoxGeometry(0.4, 0.46, 0.16, 2, 2, 1)), [0, 1.58, 0.02], [1, 1, 1], [-0.15, 0, 0]);
    for (let i = 0; i < 4; i++) P(K3D.geo('ohd-finger', () => new T.CapsuleGeometry(0.048, 0.28, 3, 6).translate(0, 0.16, 0)), [-0.15 + i * 0.1, 1.8, 0.04], [1, 0.85 + (i === 1 || i === 2 ? 0.2 : 0), 1], [-0.25 - i * 0.12, 0, (i - 1.5) * 0.08]);
    P(K3D.geo('ohd-thumb', () => new T.CapsuleGeometry(0.055, 0.2, 3, 6).translate(0, 0.12, 0)), [0.2, 1.5, 0.06], [1, 1, 1], [-0.3, 0, -0.9]);
    P(K3D.geo('ohd-band', () => new T.TorusGeometry(0.18, 0.035, 6, 16).rotateX(Math.PI / 2)), [0, 1.22, 0], null, null, toon('#5f9a86'));
    mossBlob(hg, 0.08, 0.5, 0.1, 0.24, 0.6);
    return hg;
  }
  function stele(g, x, z, k, rot) {
    const s = new T.Group(); s.position.set(x, WY - 0.62, z); s.rotation.set(rr(-0.24, 0.1), rot, rr(-0.14, 0.14), 'YXZ'); g.add(s);
    const mm = marbleM(), face = M('stele|' + k, () => K3D.toon('#aea38b', { map: steleTex(k) }));
    s.add(mk(K3D.geo('ohd-stele2', () => new T.BoxGeometry(0.9, 2.0, 0.32).translate(0, 1.0, 0)), [mm, mm, mm, mm, face, mm]));
    s.add(mk(K3D.geo('ohd-steleTop2', () => new T.CylinderGeometry(0.55, 0.55, 0.34, 3).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(0, 2.15, 0)), mm));
    // the base it was set in, tipped with it, at the water line
    { const b = mk(blockGeo(1.25, 0.62, 0.7), mm, { ink: INK, inkW: 0.45 }); b.position.set(0, 0.62, 0); s.add(b); }
    mossBlob(s, rr(-0.2, 0.2), 0.55, 0.1, 0.45, 0.5);
    return s;
  }
  function wallStub(g, x, z, rot) {
    const s = new T.Group(); s.position.set(x, WY - 0.3, z); s.rotation.y = rot; g.add(s);
    const n = 3 + Math.floor(rnd() * 3), mm = marbleM(), bg = K3D.geo('ohd-block', () => new T.BoxGeometry(1, 0.46, 0.62));
    for (let row = 0; row < 4; row++) {
      const count = Math.max(1, n - row - Math.floor(rnd() * 2)); let xx = -n * 0.5 + rr(0, 0.5) * row;
      for (let i = 0; i < count; i++) { const bw = rr(0.8, 1.1), b = mk(bg, mm); b.scale.set(bw, 1, 1); b.position.set(xx + bw / 2, row * 0.47 + 0.23, rr(-0.04, 0.04)); b.rotation.y = rr(-0.05, 0.05); s.add(b); if (row > 0 && rnd() < 0.3) mossBlob(s, xx + bw / 2, row * 0.47 + 0.46, 0, 0.3, 0.3); xx += bw + 0.03; }
    }
    for (let i = 0; i < 2; i++) { const b = mk(bg, mm); b.position.set(rr(-n * 0.5, n * 0.5), 0.15, rr(0.9, 1.6) * (rnd() < 0.5 ? 1 : -1)); b.rotation.set(rr(-0.4, 0.4), rnd() * 6, rr(-0.4, 0.4)); s.add(b); }
    return s;
  }
  // a drowned stair down from the temple's edge into the water, broken columns either side
  function stair(g, x, z, rot) {
    const s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = rot; g.add(s);
    for (let i = 0; i < 5; i++) { const sl = O.slab({ w: 3.4 - i * 0.12, d: 0.8, h: 0.34, cracks: i % 2 === 0 }); sl.position.set(rr(-0.06, 0.06), 0.03 - i * 0.24, -i * 0.72); sl.rotation.y = rr(-0.04, 0.04); s.add(sl); if (rnd() < 0.5) mossBlob(s, rr(-1.4, 1.4), 0.05 - i * 0.24, -i * 0.72 + 0.3, 0.3, 0.2); }
    for (const sx of [-1, 1]) { const c = O.column({ h: 5, r: 0.36, broken: rr(0.22, 0.45), moss: 1.2 }); c.position.set(sx * 1.95, -0.6, -0.4); s.add(c); }
    return s;
  }
  function amphoraSpill(g, x, z) {
    for (let i = 0, n = 2 + Math.floor(rnd() * 3); i < n; i++) {
      const p = O.amphora({ h: rr(0.5, 0.85), kind: pick(['amphora', 'hydria', 'krater']), k: Math.floor(rnd() * 2) });
      p.position.set(x + rr(-0.9, 0.9), WY - rr(0.1, 0.35), z + rr(-0.9, 0.9)); p.rotation.set(rr(0.6, 1.5) * (rnd() < 0.3 ? 0.2 : 1), rnd() * 6, rr(-0.3, 0.3)); g.add(p);
    }
  }
  // a giant statue's feet in sandals on their plinth, broken off at the shins, the hem of a robe
  function statueFeet(g, x, z, rot) {
    const mm = M('headM', () => K3D.toon('#ffffff', { map: O.marbleTex('#e8dfcb') }));
    const s = new T.Group(); s.position.set(x, WY, z); s.rotation.y = rot; s.scale.setScalar(1.5); g.add(s);
    const pl = mk(new T.BoxGeometry(1.7, 0.9, 1.3), marbleM()); pl.position.y = -0.2; s.add(pl);
    const band = mk(new T.BoxGeometry(1.76, 0.12, 1.36), M('keyM', () => { const tx = O.keyBand('#2a2220', '#c27450'); tx.repeat.set(3, 1); return K3D.toon('#ffffff', { map: tx }); }), { ink: false }); band.position.y = 0.16; s.add(band);
    for (const sx of [-1, 1]) {
      const f = mk(K3D.geo('ohd-foot', () => new T.CapsuleGeometry(0.15, 0.36, 4, 10).rotateX(Math.PI / 2).scale(1, 0.6, 1)), mm); f.position.set(sx * 0.3, 0.33, 0.16); s.add(f);
      for (let t = 0; t < 4; t++) { const toe = mk(K3D.geo('ohd-toe', () => new T.SphereGeometry(0.05, 8, 6)), mm, { ink: INK, inkW: 0.3 }); toe.position.set(sx * 0.3 + (t - 1.5) * 0.065 * sx, 0.3, 0.42 - Math.abs(t - 1) * 0.02); s.add(toe); }
      const strap = mk(K3D.geo('ohd-strap', () => new T.TorusGeometry(0.15, 0.022, 4, 12).rotateX(Math.PI / 2).scale(1, 1, 1.4)), toon('#8a5a32'), { ink: false }); strap.position.set(sx * 0.3, 0.36, 0.14); s.add(strap);
      const legG = new T.CylinderGeometry(0.15, 0.13, 1.0, 12, 2).translate(0, 0.5, 0);
      { const a = legG.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0.9) a.setY(i, 0.85 + Math.sin(a.getX(i) * 30 + sx) * 0.08 + Math.cos(a.getZ(i) * 21) * 0.06); legG.computeVertexNormals(); }
      const leg = mk(legG, mm); leg.position.set(sx * 0.3, 0.3, 0.02); leg.scale.y = sx > 0 ? 1 : 0.75; s.add(leg);
    }
    const hem = mk(K3D.geo('ohd-hem', () => { const l = new T.LatheGeometry([[0.62, 0], [0.58, 0.18], [0.5, 0.3]].map(p => new T.Vector2(p[0], p[1])), 24, -Math.PI * 0.8, Math.PI * 1.6); const a = l.attributes.position; for (let i = 0; i < a.count; i++) { const ang = Math.atan2(a.getX(i), a.getZ(i)), k = 1 + 0.08 * Math.sin(ang * 9); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } l.computeVertexNormals(); return l; }), M('headMD', () => K3D.toon('#ffffff', { map: O.marbleTex('#e8dfcb'), side: T.DoubleSide })));
    hem.position.set(0, 0.25, -0.18); hem.rotation.y = Math.PI; s.add(hem);
    mossBlob(s, -0.5, 0.25, -0.4, 0.4, 0.4);
    return s;
  }
  function altar(g, x, z, rot) {
    const s = new T.Group(); s.position.set(x, WY - 0.25, z); s.rotation.set(rr(-0.08, 0.08), rot, rr(0.06, 0.14)); g.add(s);
    const mm = marbleM(), face = M('altarFace', () => K3D.toon('#ffffff', { map: altarTex() }));
    s.add(mk(K3D.geo('ohd-altar', () => new T.BoxGeometry(2.0, 1.0, 1.1).translate(0, 0.5, 0)), [face, face, mm, mm, face, face]));
    const top = mk(new T.BoxGeometry(2.3, 0.18, 1.35), mm); top.position.y = 1.09; s.add(top);
    for (const sx of [-1, 1]) { const v = mk(K3D.geo('ohd-altarRoll', () => new T.CylinderGeometry(0.17, 0.17, 1.35, 12).rotateX(Math.PI / 2)), mm); v.position.set(sx * 0.98, 1.28, 0); s.add(v); }
    // ash and old offerings on top
    const ash = new T.Mesh(K3D.geo('ohd-ash', () => new T.CircleGeometry(0.45, 12).rotateX(-Math.PI / 2)), toon('#5a5250')); ash.position.y = 1.19; s.add(ash);
    for (let i = 0; i < 3; i++) { const fl = mk(K3D.geo('ohd-flower', () => new T.SphereGeometry(0.06, 6, 4)), toon(pick(['#e0603a', '#f2c83a', '#f6f2e6'])), { ink: INK, inkW: 0.3 }); fl.position.set(rr(-0.8, 0.8), 1.22, rr(-0.4, 0.4)); s.add(fl); }
    mossBlob(s, 0.6, 0.2, 0.5, 0.5, 0.4);
    return s;
  }

  /* ---------- the reed folk's fishing ---------- */
  const wattleM = () => M('wattle', () => K3D.toon('#ffffff', { map: wattleTex(), side: T.DoubleSide }));
  const wickerM = () => M('wicker', () => K3D.toon('#d8bc84', { map: H.weaveTex(), side: T.DoubleSide }));
  const stakeG = () => K3D.geo('ohd-stake', () => new T.CylinderGeometry(0.03, 0.045, 1.5, 5).translate(0, 0.5, 0));
  function trap(g, x, y, z, rot, s = 1) {
    const t = new T.Group(); t.position.set(x, y, z); t.rotation.y = rot; t.scale.setScalar(s); g.add(t);
    t.add(mk(K3D.geo('ohd-trap', () => new T.CylinderGeometry(0.1, 0.42, 1.4, 12, 3, true).rotateX(-Math.PI / 2)), wickerM(), { ink: '#4a3a1e', inkW: 0.5 }));
    for (const zz of [-0.45, 0, 0.45]) { const hp = mk(K3D.geo('ohd-hoop', () => new T.TorusGeometry(1, 0.06, 4, 14)), toon('#6a5236'), { ink: false }); const k = 0.26 + zz * 0.23; hp.scale.set(k, k, k); hp.position.z = zz; t.add(hp); }
    return t;
  }
  // a fish weir: two wattle fences in a V across the water, a wicker trap at the point
  function weir(g, x, z, rot) {
    const s = new T.Group(); s.position.set(x, WY, z); s.rotation.y = rot; g.add(s);
    const arm = rr(3.5, 5.5), ang = rr(0.45, 0.62), stM = toon('#5a4430');
    for (const sx of [-1, 1]) {
      const dx = Math.sin(ang) * sx, dz = Math.cos(ang), n = Math.round(arm / 0.55);
      for (let i = 0; i <= n; i++) { const u = i / n * arm, st = mk(stakeG(), stM, { ink: INK, inkW: 0.4 }); st.position.set(dx * u, -0.3 + rr(-0.05, 0.12), dz * u + 0.2); st.rotation.set(rr(-0.08, 0.08), 0, rr(-0.08, 0.08)); s.add(st); }
      const pan = new T.Mesh(new T.PlaneGeometry(arm, 0.5, 8, 1), wattleM());
      { const a = pan.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 2.1 + sx) * 0.05); }
      pan.material.map.repeat.set(1, 1); pan.position.set(dx * arm / 2, 0.22, dz * arm / 2 + 0.2); pan.rotation.y = Math.atan2(-dz, dx); pan.castShadow = true; pan.receiveShadow = true; s.add(pan);
    }
    trap(s, 0, 0.04, -0.5, 0);
    const rope = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0, 0.4, 0.2), V(0, 0.1, -0.2), V(0, 0.16, -0.9)), 8, 0.012, 3, false), toon('#c8a868')); s.add(rope);
    return s;
  }
  function floatLine(g, x, z, rot, len) {
    const s = new T.Group(); s.position.set(x, WY, z); s.rotation.y = rot; g.add(s);
    const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V((u - 0.5) * len, 0.02, Math.sin(u * Math.PI) * len * 0.18)); }
    const curve = new T.CatmullRomCurve3(pts);
    s.add(new T.Mesh(new T.TubeGeometry(curve, 24, 0.012, 3, false), toon('#c8b088')));
    const n = Math.round(len / 0.45);
    for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), f = mk(K3D.geo('ohd-float', () => new T.SphereGeometry(0.075, 8, 6).scale(1, 0.6, 1)), toon(i % 2 ? '#c44a3a' : '#e8dcc0'), { ink: INK, inkW: 0.3 }); f.position.copy(p); s.add(f); }
    for (const e of [0, 1]) { const p = curve.getPointAt(e), st = mk(stakeG(), toon('#5a4430'), { ink: INK, inkW: 0.4 }); st.position.set(p.x, -0.3, p.z); s.add(st); ribbon(s, p.x, 1.15, p.z, pick(['#c44a3a', '#e8c048', '#3a6ab0']), 0.4); }
    return s;
  }
  function sunkenBoat(g, x, z, rot) {
    const b = new T.Group(); b.position.set(x, WY - 0.14, z); b.rotation.set(rr(-0.25, -0.1), rot, rr(0.35, 0.6), 'YXZ'); g.add(b);
    b.add(mk(K3D.geo('ohd-hull', () => { const s = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); s.scale(0.5, 0.34, 1.6); return s; }), M('hullWet', () => K3D.toon('#8a7448', { side: T.DoubleSide, map: H.thatchTex() })), { ink: '#4a3a1e', inkW: 0.6 }));
    for (const zz of [-1.0, 0, 1.0]) { const band = mk(K3D.geo('ohd-hullBand', () => new T.TorusGeometry(0.45, 0.03, 4, 12, Math.PI).rotateZ(Math.PI)), toon('#5a4228'), { ink: false }); const k = Math.sqrt(1 - (zz / 1.6) * (zz / 1.6)); band.position.set(0, 0, zz); band.scale.set(k * 1.1, k * 0.75, 1); b.add(band); }
    const pool = new T.Mesh(K3D.geo('ohd-hullPool', () => new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2).scale(0.44, 1, 1.4)), toon('#4a5a3a')); pool.position.y = -0.08; b.add(pool);
    const oar = new T.Group(); oar.position.set(x + rr(1.2, 2.0), WY + 0.03, z + rr(-1.2, 1.2)); oar.rotation.y = rnd() * 6; g.add(oar);
    oar.add(mk(new T.CylinderGeometry(0.025, 0.025, 1.6, 5).rotateZ(Math.PI / 2), toon('#7a6248'))); const bl = mk(new T.BoxGeometry(0.5, 0.02, 0.16), toon('#7a6248')); bl.position.x = 0.95; oar.add(bl);
    return b;
  }
  // a marker pole: rags and a bundle of reeds, or an ox skull (a warning: the hydra feeds here)
  function marker(g, x, z, skull) {
    const p = new T.Group(); p.position.set(x, WY, z); p.rotation.set(rr(-0.08, 0.08), rnd() * 6.28, rr(-0.08, 0.08)); g.add(p);
    p.add(mk(K3D.geo('ohd-pole', () => new T.CylinderGeometry(0.055, 0.08, 3.3, 6).translate(0, 1.0, 0)), toon('#6a5238')));
    if (skull) {
      const bone = toon('#e8e0cc'), sk = new T.Group(); sk.position.set(0, 2.75, 0.06); sk.rotation.x = 0.25; p.add(sk);
      sk.add(mk(K3D.geo('ohd-cranium', () => new T.SphereGeometry(0.2, 12, 10).scale(1.1, 0.9, 1)), bone, { ink: INK, inkW: 0.45 }));
      const snout = mk(K3D.geo('ohd-snout', () => new T.CylinderGeometry(0.1, 0.16, 0.42, 8).rotateX(Math.PI / 2 + 0.6)), bone, { ink: INK, inkW: 0.45 }); snout.position.set(0, -0.16, 0.18); sk.add(snout);
      for (const sx of [-1, 1]) {
        const eye = new T.Mesh(K3D.geo('ohd-socket', () => new T.CircleGeometry(0.055, 8)), toon('#2a2018')); eye.position.set(sx * 0.1, -0.02, 0.19); eye.rotation.y = sx * 0.35; sk.add(eye);
        sk.add(mk(O.crooked([[sx * 0.16, 0.06, 0], [sx * 0.42, 0.1, 0.02], [sx * 0.55, 0.34, -0.04]], 0.06, 0.015, 6), toon('#d8ccb0'), { ink: INK, inkW: 0.45 }));
      }
      for (let i = 0; i < 3; i++) ribbon(p, rr(-0.05, 0.05), 2.45, rr(-0.05, 0.05), pick(['#8a2a2a', '#2a2420', '#c44a3a']), 0.5);
    } else {
      const bun = mk(K3D.geo('ohd-bundle', () => new T.CylinderGeometry(0.16, 0.06, 0.9, 7).translate(0, 0.3, 0)), toon('#c8b070'), { ink: '#5a4a2a', inkW: 0.5 }); bun.position.y = 2.6; p.add(bun);
      const tie = mk(K3D.geo('ohd-tie', () => new T.TorusGeometry(0.12, 0.03, 4, 10).rotateX(Math.PI / 2)), toon('#8a5a32'), { ink: false }); tie.position.y = 2.75; p.add(tie);
      for (let i = 0; i < 2; i++) ribbon(p, 0, 2.6, 0, pick(['#c44a3a', '#e8c048', '#3a6ab0', '#f2ead6']), 0.6);
    }
    return p;
  }
  // a pile of old heroes' gear: shields leaning, spears stuck in the mud, helmets, a cloak
  function heroHeap(g, x, z) {
    const s = new T.Group(); s.position.set(x, 0, z); g.add(s);
    s.add(H.mudPatch(0, 0, 1.6, rnd() * 6, { y: 0.02 }));
    const bronze = toon('#a8823e'), patina = toon('#5f9a86');
    const sh = K3D.geo('ohd-shield', () => new T.CylinderGeometry(0.5, 0.5, 0.06, 22));
    const emb = (k) => M('emblem|' + k, () => K3D.toon('#ffffff', { map: K3D.paint('ohd-emblem|' + k, 128, 128, (c, w) => { c.fillStyle = '#a8823e'; c.fillRect(0, 0, w, w); c.fillStyle = k === 0 ? '#2a2220' : k === 1 ? '#b8463a' : '#2f6a8a'; c.beginPath(); if (k === 0) { c.arc(64, 64, 22, 0, 6.28); c.fill(); c.fillStyle = '#a8823e'; c.beginPath(); c.arc(56, 58, 5, 0, 6.28); c.arc(72, 58, 5, 0, 6.28); c.fill(); } else if (k === 1) { for (let i = 0; i < 3; i++) { const a = i * 2.09; c.moveTo(64, 64); c.quadraticCurveTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50, 64 + Math.cos(a + 1) * 34, 64 + Math.sin(a + 1) * 34); } c.lineWidth = 9; c.strokeStyle = c.fillStyle; c.stroke(); } else { c.moveTo(64, 20); c.lineTo(100, 100); c.lineTo(28, 100); c.closePath(); c.fill(); } c.strokeStyle = '#5f9a86'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 58, 0, 6.28); c.stroke(); }) }));
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + rr(-0.3, 0.3), d = rr(0.4, 0.9), m = mk(sh, [bronze, emb(i), bronze], { ink: INK, inkW: 0.5 }); m.position.set(Math.sin(a) * d, 0.42, Math.cos(a) * d); m.rotation.set(Math.PI / 2 - rr(0.2, 0.45), 0, 0); const hold = new T.Group(); hold.rotation.y = a; hold.add(m); m.position.set(0, 0.42, d); s.add(hold); }
    for (let i = 0; i < 5; i++) { const sp = new T.Group(); sp.position.set(rr(-1, 1), 0, rr(-1, 1)); sp.rotation.set(rr(-0.4, 0.4), rnd() * 6, rr(-0.4, 0.4)); s.add(sp); const shaft = mk(K3D.geo('ohd-spear', () => new T.CylinderGeometry(0.025, 0.025, 1.5, 5).translate(0, 0.6, 0)), toon('#6a5030')); sp.add(shaft); if (rnd() < 0.7) { const tip = mk(K3D.geo('ohd-spearTip', () => new T.ConeGeometry(0.05, 0.22, 4).translate(0, 0.11, 0)), patina); tip.position.y = 1.35; sp.add(tip); } }
    for (let i = 0; i < 2; i++) { const hm = mk(K3D.geo('ohd-helm', () => new T.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(1, 1.15, 1.1)), toon('#a8823e', { side: T.DoubleSide }), { ink: INK, inkW: 0.5 }); hm.position.set(rr(-0.6, 0.6), 0.12, rr(-0.6, 0.6)); hm.rotation.set(rr(-1.2, 1.2), rnd() * 6, rr(-0.6, 0.6)); s.add(hm); const cr = mk(K3D.geo('ohd-helmCrest', () => new T.BoxGeometry(0.05, 0.1, 0.38).translate(0, 0.25, 0)), toon('#b8463a')); hm.add(cr); }
    const cloak = mk(K3D.geo('ohd-cloak', () => { const p = new T.PlaneGeometry(1.0, 0.8, 6, 5); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 7) * 0.06 + Math.cos(a.getY(i) * 9) * 0.05); p.computeVertexNormals(); return p.rotateX(-Math.PI / 2); }), toon('#8a3a32', { side: T.DoubleSide }), { ink: INK, inkW: 0.4 }); cloak.position.set(0.3, 0.05, 0.2); cloak.rotation.y = rnd() * 6; s.add(cloak);
    for (let i = 0; i < 6; i++) { const st = mk(K3D.geo('ohd-cairn', () => new T.IcosahedronGeometry(0.16, 0).scale(1, 0.7, 1)), toon(pick(['#a49a86', '#8a8272', '#bdb4a0'])), { ink: INK, inkW: 0.4 }); st.position.set(-0.7 + rr(-0.15, 0.15), 0.08 + (i > 3 ? 0.2 : 0) + (i > 5 ? 0.18 : 0), -0.5 + rr(-0.15, 0.15)); s.add(st); }
    return s;
  }
  // a votive tree: a small dead tree hung with ribbons, clay figures and little bronze bells
  function votiveTree(g, x, z) {
    const t = snag(g, x, z, { h: 3.4 });
    for (let i = 0; i < 10; i++) { const a = rnd() * 6.28, y = rr(1.6, 3.0), d = rr(0.3, 1.0); ribbon(t, Math.sin(a) * d, y, Math.cos(a) * d, pick(['#c44a3a', '#e8c048', '#3a6ab0', '#f2ead6', '#6a9a48', '#d0702a']), rr(0.4, 0.8)); }
    for (let i = 0; i < 6; i++) {
      const a = rnd() * 6.28, d = rr(0.4, 0.9), y = rr(1.8, 2.8), fig = new T.Group(); fig.position.set(Math.sin(a) * d, y, Math.cos(a) * d); t.add(fig);
      fig.add(new T.Mesh(K3D.geo('ohd-string', () => new T.CylinderGeometry(0.006, 0.006, 0.3, 3).translate(0, -0.15, 0)), toon('#d8c8a0')));
      if (i % 2) { const b = mk(K3D.geo('ohd-bell', () => new T.ConeGeometry(0.06, 0.1, 8, 1, true)), toon('#c9913e', { side: T.DoubleSide }), { ink: INK, inkW: 0.3 }); b.position.y = -0.33; fig.add(b); }
      else { const body = mk(K3D.geo('ohd-figure', () => new T.CapsuleGeometry(0.04, 0.1, 3, 6)), toon('#c76a3c'), { ink: INK, inkW: 0.3 }); body.position.y = -0.38; fig.add(body); const head = mk(K3D.geo('ohd-figHead', () => new T.SphereGeometry(0.035, 6, 5)), toon('#c76a3c'), { ink: INK, inkW: 0.3 }); head.position.y = -0.28; fig.add(head); }
    }
    return t;
  }
  function shrine(g, x, z, rot) {
    const s = stele(g, x, z, 0, rot);
    s.position.y = WY - 0.85; s.rotation.x = 0;
    const base = new T.Group(); base.position.set(x, 0, z); base.rotation.y = rot; g.add(base);
    base.add(H.mudPatch(0, 0.5, 1.1, 0, { y: 0.01 }));
    for (let i = 0; i < 3; i++) { const p = O.amphora({ h: 0.35, kind: pick(['hydria', 'krater']), k: i % 2 }); p.position.set(-0.5 + i * 0.5, 0.02, 0.75); base.add(p); }
    for (let i = 0; i < 5; i++) { const fl = mk(K3D.geo('ohd-flower', () => new T.SphereGeometry(0.06, 6, 4)), toon(pick(['#e0603a', '#f2c83a', '#f6f2e6', '#d466a0'])), { ink: INK, inkW: 0.3 }); fl.position.set(rr(-0.6, 0.6), 0.04, rr(0.4, 0.9)); base.add(fl); }
    const lamp = mk(K3D.geo('ohd-lamp', () => new T.SphereGeometry(0.1, 10, 6).scale(1, 0.45, 1.4)), toon('#b86a3c'), { ink: INK, inkW: 0.35 }); lamp.position.set(0.15, 0.05, 0.5); base.add(lamp);
    return s;
  }

  /* ---------- tussocks (instanced) ---------- */
  const tussGeo = (k) => K3D.geo('ohd-tuss|' + k, () => {
    const g = new T.SphereGeometry(1, 18, 10), a = g.attributes.position, col = [];
    const lo = C3('#5a4a30'), mid = C3('#6f7f3a'), hi = C3('#8a9a4a'), straw = C3('#b0a060');
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y0 = a.getY(i), z = a.getZ(i), n = 1 + 0.16 * Math.sin(x * 4 + k * 1.7) * Math.cos(z * 5 + k) + 0.08 * Math.sin(y0 * 9 + x * 3);
      const y = y0 < -0.05 ? -0.35 : y0 * 0.48;
      a.setXYZ(i, x * n, y * (y > 0 ? n : 1), z * n);
      const c = (y > 0.25 ? hi : y > 0.1 ? mid : lo).clone().lerp(straw, Math.max(0, Math.sin(x * 7 + z * 5 + k)) * 0.35);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  });

  /* ======================= the marsh ======================= */
  function marsh(K, g, D) {
    // the old city's bones first (they claim the most room), close to the way and out in the middle
    // two great heads and a hand, at places the camera passes
    for (const [nx, nz, s, ry] of [[-9.5, -44, 1.5, 0.9], [-17, -120, 1.8, 1.4], [26, -88, 1.6, -1.2]]) { const p = spot(2.0, { near: [nx, nz], d1: 5 }); if (p) { const rn = HM.roadNear(p[0], p[1]); marbleHead(g, p[0], p[1], s, { ry: Math.atan2(rn.x - p[0], rn.z - p[1] + 7) + rr(-0.3, 0.3) }); note('head', p[0], p[1]); } }
    { const p = spot(1.0, { near: [10.5, -52], d1: 5 }); if (p) { marbleHand(g, p[0], p[1], 1.3); note('hand', p[0], p[1]); } }
    { const p = spot(1.0, { near: [-12, -104], d1: 6 }); if (p) marbleHand(g, p[0], p[1], 1.1); }
    // fallen columns lying in their drums
    for (const [nx, nz] of [[7.5, -24], [-8, -60], [-15, -76], [12, -70]]) { const p = spot(2.6, { near: [nx, nz], d1: 6 }); if (p) { drumRow(g, p[0], p[1], rnd() * 6.28, 3 + Math.floor(rnd() * 3)); note('drumRow', p[0], p[1]); } }
    // ruined buildings: a wall stub with columns, drums, a capital, pots and a stele round it
    for (const [nx, nz] of [[-16, -30], [15, -46], [-20, -92], [22, -104], [-24, -58]]) {
      const c = spot(2.8, { near: [nx, nz], d1: 6 }); if (!c) continue; note('ruin', c[0], c[1]);
      wallStub(g, c[0], c[1], rnd() * 6.28);
      for (let k = 0; k < 2; k++) { const p = spot(0.7, { near: c, d0: 3.2, d1: 5 }); if (p) colStanding(g, p[0], p[1]); }
      for (let k = 0; k < 2; k++) { const p = spot(0.8, { near: c, d0: 3, d1: 6 }); if (p) drumLying(g, p[0], p[1], rnd() * 6.28); }
      { const p = spot(0.7, { near: c, d0: 3, d1: 6 }); if (p) capital(g, p[0], p[1]); }
      { const p = spot(1.2, { near: c, d0: 3, d1: 6 }); if (p) amphoraSpill(g, p[0], p[1]); }
      { const p = spot(0.6, { near: c, d0: 3, d1: 6 }); if (p) stele(g, p[0], p[1], Math.floor(rnd() * 3), rnd() * 6.28); }
    }
    for (let i = 0; i < 6; i++) { const p = spot(0.8, { rd0: 3.6, rd1: 16, s0: 8 }); if (p) drumLying(g, p[0], p[1], rnd() * 6.28); }
    for (let i = 0; i < 3; i++) { const p = spot(0.6, { rd0: 4, rd1: 16, s0: 10 }); if (p) { const d = O.drum({ r: qR(), h: qH(), moss: 1.2 }); d.position.set(p[0], WY - rr(0.35, 0.6), p[1]); d.rotation.set(rr(-0.15, 0.15), rnd() * 6, rr(-0.15, 0.15)); g.add(d); } }
    for (let i = 0; i < 4; i++) { const p = spot(0.8, { rd0: 6, rd1: 20, s0: 6 }); if (p) colStanding(g, p[0], p[1]); }
    for (let i = 0; i < 5; i++) { const p = spot(2.4, { rd0: 4.5, rd1: 30, s0: 14 }); if (p) colFallen(g, p[0], p[1], rnd() * 6.28); }
    for (let i = 0; i < 4; i++) { const p = spot(0.7, { rd0: 3.6, rd1: 16, s0: 6 }); if (p) capital(g, p[0], p[1]); }
    for (let i = 0; i < 4; i++) { const p = spot(0.8, { rd0: 4, rd1: 12, s0: 4 }); if (p) stele(g, p[0], p[1], i % 3, Math.atan2(HM.roadNear(p[0], p[1]).x - p[0], HM.roadNear(p[0], p[1]).z - p[1]) + rr(-0.5, 0.5)); }
        for (let i = 0; i < 4; i++) { const p = spot(1.3, { rd0: 3.8, rd1: 14, s0: 4 }); if (p) amphoraSpill(g, p[0], p[1]); }
    // the reed folk's fishing
    for (const [nx, nz] of [[-13, -14], [14, -36], [-12, -66]]) { const p = spot(3.2, { near: [nx, nz], d1: 11 }); if (p) { weir(g, p[0], p[1], rnd() * 6.28); note('weir', p[0], p[1]); } }
    for (let i = 0; i < 8; i++) { const p = spot(0.8, { rd0: 3.5, rd1: 16, s1: 60 }); if (p) { const tr = trap(g, p[0], WY + 0.02, p[1], rnd() * 6.28, rr(0.55, 0.75)); tr.rotation.z = rr(-0.4, 0.4); const st = mk(stakeG(), toon('#5a4430'), { ink: INK, inkW: 0.4 }); st.position.set(p[0] + 0.7, WY - 0.3, p[1] + 0.3); g.add(st); } }
    for (let i = 0; i < 5; i++) { const p = spot(2.0, { rd0: 4, rd1: 20, s1: 70 }); if (p) floatLine(g, p[0], p[1], rnd() * 6.28, rr(3, 5)); }
    for (const [nx, nz] of [[12, -12], [-14, -50], [10, -64]]) { const p = spot(1.8, { near: [nx, nz], d1: 6 }); if (p) { sunkenBoat(g, p[0], p[1], rnd() * 6.28); note('boat', p[0], p[1]); } }
    for (let i = 0; i < 8; i++) { const p = spot(0.4, { rd0: 3.4, rd1: 9, s0: 6 }); if (p) { marker(g, p[0], p[1], i % 3 === 1); note(i % 3 === 1 ? 'skull' : 'marker', p[0], p[1]); } }
    // dead snags hung with moss, a heron's nest on two
    for (let i = 0; i < 16; i++) { const p = spot(1.2, { rd0: 7, rd1: 40, s0: 4 }); if (p) snag(g, p[0], p[1], { nest: i % 7 === 2 }); }
    // stumps: close to the way and scattered further out
    for (let i = 0; i < 34; i++) { const p = spot(0.9, { rd0: 3.5, rd1: 12 }); if (p) stump(g, p[0], p[1]); }
    for (let i = 0; i < 30; i++) { const p = spot(0.9, { rd0: 12, rd1: 40 }); if (p) stump(g, p[0], p[1], { h: rr(0.6, 2.6) }); }
    // logs, a few with a tuft of grass growing on them
    for (let i = 0; i < 20; i++) {
      const p = spot(2.0, { rd0: i < 10 ? 3.6 : 9, rd1: i < 10 ? 11 : 36 }); if (!p) continue;
      const L = log(g, p[0], p[1], rnd() * 6.28);
      if (rnd() < 0.5) { const q = L.curve.getPointAt(rr(0.3, 0.7)).applyMatrix4(L.s.updateMatrixWorld(true) || L.s.matrixWorld); addPlant('grass', q.x, q.y + L.r * 0.7, q.z, 0.6); }
    }
    // tussocks of grass, nests on some
    const tm = M('tuss', () => { const m = K3D.toon('#ffffff'); m.vertexColors = true; return m; });
    const tus = [[], [], []];
    const addTuss = (x, z, sc, h) => {
      const k = Math.floor(rnd() * 3); tus[k].push([x, z, sc, h]);
      const top = WY + 0.44 * h;
      for (let j = 0, n = 2 + Math.floor(sc * 3); j < n; j++) addPlant(rnd() < 0.7 ? 'grass' : 'sedge', x + rr(-0.45, 0.45) * sc, top - 0.05, z + rr(-0.45, 0.45) * sc, rr(0.7, 1.15) * Math.min(1.2, sc + 0.3));
      if (rnd() < 0.18) addPlant(pick(['loose', 'iris', 'marigold']), x, top - 0.04, z, 0.9);
      return top;
    };
    for (const [x, z, sc] of D.templeTuss || []) addTuss(x, z, sc, sc * rr(0.7, 1.15));
    let nests = 0;
    for (let i = 0; i < 130; i++) {
      const near = i < 70, p = spot(0.9, { rd0: near ? 2.6 : 10, rd1: near ? 10 : 42, noClaim: false }); if (!p) continue;
      const sc = rr(0.55, 1.35), top = addTuss(p[0], p[1], sc, sc * rr(0.7, 1.15));
      if (nests < 7 && sc > 0.9 && rnd() < 0.3) { nest(g, p[0] + rr(-0.15, 0.15), top + 0.02, p[1] + rr(-0.15, 0.15), 0.3, 2 + Math.floor(rnd() * 3)); nests++; }
    }
    D.tuss = tus; D.tussM = tm;
    // duckweed and crowfoot on the quiet water, fallen leaves under the trees
    for (let i = 0; i < 80; i++) { const p = spot(0, { rd0: 2.8, rd1: 34, noClaim: true }); if (p) flatPatch(g, p[0], WY + 0.014, p[1], rr(1.6, 4.8), scumM(i % 2), rnd() * 6.28, rr(0.6, 1)); }
    for (let i = 0; i < 26; i++) { const p = spot(0, { rd0: 2.8, rd1: 24, noClaim: true }); if (p) flatPatch(g, p[0], WY + 0.016, p[1], rr(1.2, 2.6), leafM(), rnd() * 6.28); }
    // flowers along the way: loosestrife in clumps, marigolds at the planks' edge, papyrus further out, horsetail
    for (let s = 0; s < HM.roadLen; s += 0.6) {
      const p = HM.roadAt(s);
      for (const side of [-1, 1]) {
        const k = rnd(), d = k < 0.12 ? rr(1.9, 3.2) : rr(2.2, 9), x = p.x + p.dz * d * side, z = p.z - p.dx * d * side;
        if (H.walkable(x, z, 0.45) || H.inArena(x, z, 0.4) || inKeep(x, z) || (x > -11.5 && x < 11.5 && z > -3.5 && z < 9.5 && d < 3)) continue;
        if (k < 0.12) addPlant('marigold', x, WY, z, rr(0.8, 1.2));
        else if (k < 0.2) for (let j = 0; j < 3 + Math.floor(rnd() * 4); j++) addPlant('loose', x + rr(-0.7, 0.7), WY, z + rr(-0.7, 0.7), rr(0.8, 1.2));
        else if (k < 0.25 && d > 3.4) for (let j = 0; j < 2 + Math.floor(rnd() * 4); j++) addPlant('papyrus', x + rr(-0.9, 0.9), WY - 0.1, z + rr(-0.9, 0.9), rr(0.8, 1.15));
        else if (k < 0.3) addPlant('horse', x, WY, z, rr(0.8, 1.3));
      }
    }
    // papyrus stands and loosestrife banks further out
    for (let i = 0; i < 40; i++) { const p = spot(1.5, { rd0: 5, rd1: 40, noClaim: true }); if (!p) continue; const kind = rnd() < 0.5 ? 'papyrus' : 'loose'; for (let j = 0, n = 4 + Math.floor(rnd() * 8); j < n; j++) addPlant(kind, p[0] + rr(-1.6, 1.6), kind === 'papyrus' ? WY - 0.1 : WY, p[1] + rr(-1.6, 1.6), rr(0.8, 1.2)); }
  }

  /* ======================= the arenas' edges ======================= */
  function clearingDress(g) {
    const cx = CL.x, cz = CL.z, R = CL.r * HM.FLOOR_OUT + 0.3;
    const roadA = Math.atan2(1.5 - cx, -73.6 - cz), exitA = Math.atan2(6.4 - cx, -91.5 - cz);
    // the old shrine's kerb: a ring of bevelled curved stones just outside the mud, set unevenly, a few missing (a
    // broken piece lying in the gap), open where the road and the spit come in
    { const rk0 = CL.r * HM.FLOOR_OUT + 0.4, rk1 = rk0 + 0.5; let a = rr(0, 0.3); const end = a + 6.2832;
      while (a < end - 0.04) {
        const a1 = Math.min(a + rr(0.9, 1.35) / rk1, end - 0.015), mid = (a + a1) / 2, mx = cx + Math.sin(mid) * (rk0 + 0.25), mz = cz + Math.cos(mid) * (rk0 + 0.25);
        const open = angGap(mid, roadA) < 0.2 || angGap(mid, exitA) < 0.24 || H.walkable(mx, mz, 0.3);
        if (!open && rnd() > 0.09) { const top = rr(0.03, 0.13); const m = mk(arcStoneGeo(rk0 + rr(-0.04, 0.04), rk1 + rr(-0.05, 0.06), a + 0.014, a1 - 0.014, top + 0.5), marbleM(), { ink: INK, inkW: 0.45 }); m.position.set(cx, top, cz); g.add(m); if (rnd() < 0.3) mossBlob(g, mx, top + 0.02, mz, 0.22, 0.3); }
        else if (!open) { const b = mk(K3D.geo('ohd-kerbBit', () => new T.BoxGeometry(0.55, 0.22, 0.38, 2, 1, 1)), marbleM(), { ink: INK, inkW: 0.45 }); b.position.set(mx, WY + 0.04, mz); b.rotation.set(rr(-0.3, 0.3), mid + rr(-0.6, 0.6), rr(-0.25, 0.25)); g.add(b); }
        a = a1;
      } }
    // the grass fringe at the waterline (softens the edge), marigolds and loosestrife among it
    for (let i = 0; i < 300; i++) {
      const a = rnd() * 6.28; if (angGap(a, roadA) < 0.18 || angGap(a, exitA) < 0.22) continue;
      const d = R + rr(0.05, 1.4), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (H.walkable(x, z, 0.25)) continue;
      const k = rnd(); addPlant(k < 0.55 ? 'grass' : k < 0.75 ? 'sedge' : k < 0.88 ? 'marigold' : 'loose', x, WY, z, rr(0.7, 1.15));
    }
    // inside the rim: low flowers and grass where nobody fights much
    for (let i = 0; i < 70; i++) { const a = rnd() * 6.28; if (angGap(a, roadA) < 0.3 || angGap(a, exitA) < 0.35) continue; const d = CL.r * rr(0.9, 0.99), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (onStone(x, z, 0.3)) continue; addPlant(rnd() < 0.5 ? 'marigold' : 'grass', x, 0, z, rr(0.5, 0.8)); }
    // moss and leaves on the mud (flat)
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, d = rr(0.15, 0.85) * CL.r, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (onStone(x, z, 0.6)) continue; flatPatch(g, x, 0.008, z, rr(1.0, 2.2), i % 2 ? mossFloorM() : leafM(), rnd() * 6.28); }
    // an old dead tree on the west side whose roots creep in over the rim
    { const tx = cx - R - 2.4, tz = cz + 2.0, tr = new T.Group(); tr.position.set(tx, 0, tz); g.add(tr); claim(tx, tz, 2.4); note('deadTree', tx, tz);
      const bk = barkM('grey');
      tr.add(mk(O.crooked([[0, -0.8, 0], [0.3, 2.5, 0.2], [-0.2, 5, -0.3], [0.4, 7.2, 0.1]], 0.75, 0.18, 10), bk));
      const tips = [];
      for (const [a, y0, L] of [[0.6, 4.2, 3.2], [2.4, 5.0, 2.6], [4.2, 3.4, 2.8], [5.4, 6.2, 2.0]]) { const p0 = [0, y0, 0], p1 = [Math.sin(a) * L * 0.5, y0 + L * 0.4, Math.cos(a) * L * 0.5], p2 = [Math.sin(a) * L, y0 + L * 0.7, Math.cos(a) * L]; tr.add(mk(O.crooked([p0, p1, p2], 0.22, 0.04, 7), bk)); tips.push(p1, p2); }
      const bm = M('beard', () => K3D.toon('#ffffff', { map: beardTex(), alphaTest: 0.45, side: T.DoubleSide }));
      for (const p of tips) for (let k = 0; k < 2; k++) { const b = new T.Mesh(K3D.geo('ohd-beardQ', () => new T.PlaneGeometry(0.34, 1).translate(0, -0.5, 0)), bm); b.scale.set(rr(0.9, 1.4), rr(1.0, 2.0), 1); b.position.set(...p); b.rotation.y = k * 1.57 + rnd(); b.castShadow = true; tr.add(b); }
      nest(tr, 0.4, 7.1, 0.1, 0.7, 2);
      for (let i = 0; i < 4; i++) bracket(tr, Math.sin(i * 1.2) * 0.62, 1.2 + i * 0.5, Math.cos(i * 1.2) * 0.62, i * 1.2, 0.2, '#e8d6a8');
      // roots: three creep in over the mud (low, never in the way), the rest dive into the water
      for (let i = 0; i < 9; i++) {
        const into = i < 3, a = into ? Math.PI / 2 + (i - 1) * 0.35 : rnd() * 6.28, L = into ? R * rr(0.3, 0.42) + 2.4 : rr(1.5, 3);
        const ex = Math.sin(a) * L, ez = Math.cos(a) * L;
        tr.add(mk(O.crooked([[Math.sin(a) * 0.5, 0.0, Math.cos(a) * 0.5], [ex * 0.45, into ? 0.1 : -0.05, ez * 0.45 + rr(-0.4, 0.4)], [ex * 0.75, into ? 0.06 : -0.3, ez * 0.75 + rr(-0.5, 0.5)], [ex, into ? 0.03 : -0.6, ez + rr(-0.6, 0.6)]], into ? 0.16 : 0.2, 0.03, 6), bk));
      }
    }
    // what the old heroes left outside the ring, a votive tree, a little shrine to the far side
    { const p = spot(2.0, { near: [cx + R + 3.4, cz - 1.5], d1: 2.5, arena: true, road: 4 }); if (p) { heroHeap(g, p[0], p[1]); note('heap', p[0], p[1]); } }
    { const p = spot(1.6, { near: [cx - R - 3.2, cz + 6.5], d1: 2.5, arena: true, road: 3.6 }); if (p) { votiveTree(g, p[0], p[1]); note('votive', p[0], p[1]); } }
    { const p = spot(1.4, { near: [cx + 3.5, cz - R - 2.6], d1: 2, arena: true, road: 3 }); if (p) { shrine(g, p[0], p[1], Math.atan2(cx - p[0], cz - p[1])); note('shrine', p[0], p[1]); } }
    for (let i = 0; i < 4; i++) { const a = rr(-1.4, 1.4) + Math.PI, p = spot(0.8, { near: [cx + Math.sin(a) * (R + 4), cz + Math.cos(a) * (R + 4)], d1: 2, arena: true }); if (p) stump(g, p[0], p[1]); }
  }
  function templeDress(g, D) {
    const cx = TP.x, cz = TP.z, R = TP.r, RV = TP.r * HM.FLOOR_OUT + 0.4;
    const at = (a, d) => [cx + Math.sin(a) * d, cz + Math.cos(a) * d];
    // a drowned stair down from each side
    for (const a of [12.5 / 16 * 6.28, 3.5 / 16 * 6.28]) { const [x, z] = at(a, RV + 0.45); stair(g, x, z, a + Math.PI); claim(x, z, 2.4); note('stair', x, z); for (let i = 0; i < 4; i++) addPlant('papyrus', x + rr(-2.5, 2.5), WY - 0.1, z + rr(-2.5, 2.5), rr(0.8, 1.1)); }
    // the statue's feet, an altar, the outer colonnade's stumps, a fallen column in its drums
    { const [x, z] = at(4.12, R + 4.6); if (free(x, z, 1.6, { arena: true })) { statueFeet(g, x, z, Math.atan2(cx - x, cz - z)); claim(x, z, 1.8); note('feet', x, z); } }
    { const [x, z] = at(4.48, R + 7.2); if (free(x, z, 1.6, { arena: true })) { altar(g, x, z, Math.atan2(cx - x, cz - z) + 0.3); claim(x, z, 1.8); note('altar', x, z); } }
    for (let i = 0; i < 9; i++) { const a = rr(1.6, 4.9), d = R + rr(3.2, 8); const [x, z] = at(a, d); if (free(x, z, 0.8, { arena: true })) { colStanding(g, x, z, { broken: rr(0.25, 0.55) }); claim(x, z, 0.8); } }
    { const [x, z] = at(3.55, R + 3.4); if (free(x, z, 2.5, { arena: true })) { drumRow(g, x, z, 3.55 + Math.PI / 2, 5); claim(x, z, 2.6); } }
    { const [x, z] = at(5.55, R + 5.5); if (free(x, z, 2.5, { arena: true })) { drumRow(g, x, z, 5.55 - Math.PI / 2, 4); claim(x, z, 2.6); } }
    { const [x, z] = at(3.05, R + 6.5); if (free(x, z, 2.6, { arena: true })) { wallStub(g, x, z, 3.05 + Math.PI / 2); claim(x, z, 2.6); } }
    // the sacred olive on its islet, hung with ribbons, offerings at its foot
    { const [x, z] = at(1.6, R + 6.2); if (free(x, z, 2.8, { arena: true })) { claim(x, z, 3.2); note('olive', x, z);
      g.add(H.mudPatch(x, z, 2.6, rnd() * 6, { y: 0.02 }));
      const ol = O.olive({ h: 5.4 }); ol.position.set(x, 0, z); ol.rotation.y = rnd() * 6; g.add(ol);
      for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, d = rr(0.6, 1.8); ribbon(g, x + Math.sin(a) * d, rr(3.3, 4.5), z + Math.cos(a) * d, pick(['#c44a3a', '#e8c048', '#3a6ab0', '#f2ead6', '#d0702a']), rr(0.5, 0.9)); }
      for (let i = 0; i < 3; i++) { const p = O.amphora({ h: rr(0.3, 0.45), kind: pick(['hydria', 'krater', 'amphora']), k: i % 2 }); p.position.set(x + rr(-1.4, 1.4), 0.02, z + rr(0.6, 1.6)); g.add(p); }
      for (let i = 0; i < 8; i++) addPlant(rnd() < 0.6 ? 'grass' : 'marigold', x + rr(-2.2, 2.2), 0.02, z + rr(-2.2, 2.2), rr(0.6, 1)); } }
    // the floor: moss and leaves, marble chips, lamps and flowers at the columns' feet (all low)
    const inBody = (x, z) => Math.hypot(x - HM.arenas.temple.body.x, z - HM.arenas.temple.body.z) < HM.arenas.temple.body.r + 0.6;
    for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, d = rr(0.3, 0.92) * R, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (onStone(x, z, 0.5) || inBody(x, z)) continue; flatPatch(g, x, 0.008, z, rr(1.0, 2.4), i % 3 ? mossFloorM() : leafM(), rnd() * 6.28); }
    const chipG = K3D.geo('ohd-chip', () => new T.BoxGeometry(0.22, 0.08, 0.16));
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, d = rr(0.25, 0.97) * R, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (onStone(x, z, 0.2) || inBody(x, z)) continue; const c = mk(chipG, marbleM(), { ink: INK, inkW: 0.3 }); c.scale.setScalar(rr(0.6, 1.5)); c.position.set(x, 0.03, z); c.rotation.set(rr(-0.3, 0.3), rnd() * 6, rr(-0.3, 0.3)); g.add(c); }
    for (const c of HM.columns) {
      if (c.gone || c.fallen || c.breach || (c.i * 7) % 3 === 0) continue;
      const a = c.a, x = c.x - Math.sin(a) * 0.95, z = c.z - Math.cos(a) * 0.95;
      const lamp = mk(K3D.geo('ohd-lamp', () => new T.SphereGeometry(0.1, 10, 6).scale(1, 0.45, 1.4)), toon('#b86a3c'), { ink: INK, inkW: 0.35 }); lamp.position.set(x + rr(-0.2, 0.2), 0.04, z + rr(-0.2, 0.2)); lamp.rotation.y = rnd() * 6; g.add(lamp);
      for (let i = 0; i < 3; i++) { const fl = mk(K3D.geo('ohd-flower', () => new T.SphereGeometry(0.06, 6, 4)), toon(pick(['#e0603a', '#f2c83a', '#f6f2e6', '#d466a0'])), { ink: INK, inkW: 0.3 }); fl.position.set(x + rr(-0.4, 0.4), 0.04, z + rr(-0.4, 0.4)); g.add(fl); }
      addPlant('grass', c.x + Math.sin(a) * 0.4, 0, c.z + Math.cos(a) * 0.4, 0.6);
    }
    // the water round it: duckweed, stumps, snags, a few tussocks
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, [x, z] = at(a, R + rr(2.5, 16)); if (free(x, z, 0, { arena: true })) flatPatch(g, x, WY + 0.014, z, rr(1.8, 4.6), scumM(i % 2), rnd() * 6.28, rr(0.6, 1)); }
    for (let i = 0; i < 10; i++) { const a = rnd() * 6.28, [x, z] = at(a, R + rr(3, 14)); if (free(x, z, 0.9, { arena: true })) { claim(x, z, 0.9); stump(g, x, z); } }
    for (let i = 0; i < 4; i++) { const a = rr(1.8, 4.6), [x, z] = at(a, R + rr(6, 16)); if (free(x, z, 1.2, { arena: true })) { claim(x, z, 1.2); snag(g, x, z, { nest: i === 1 }); } }
    D.templeTuss = [];
    for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, [x, z] = at(a, R + rr(2.5, 12)); if (free(x, z, 0.8, { arena: true })) { claim(x, z, 0.8); D.templeTuss.push([x, z, rr(0.6, 1.3)]); } }
    // a grass and flower fringe outside the ring
    for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, d = R + rr(1.0, 2.4); const [x, z] = at(a, d); if (H.walkable(x, z, 0.25) || inKeep(x, z)) continue; addPlant(pick(['grass', 'grass', 'sedge', 'marigold', 'loose']), x, WY, z, rr(0.7, 1.1)); }
  }

  /* ======================= the far land ======================= */
  function ridge(K, D, o) {
    const NX = 220, NZ = 16, W = o.w, Dp = o.d, Hh = o.h;
    const ph = [rr(0, 6.28), rr(0, 6.28), rr(0, 6.28), rr(0, 6.28)];
    const prof = u => { const p = 0.56 + 0.22 * Math.sin(u * 6.28 * 1.3 + ph[0]) + 0.13 * Math.sin(u * 6.28 * 3.1 + ph[1]) + 0.07 * Math.sin(u * 6.28 * 7.3 + ph[2]) + 0.035 * Math.sin(u * 6.28 * 17 + ph[3]); const e = Math.min(1, u / 0.1, (1 - u) / 0.1); return Math.max(0.06, p) * (0.2 + 0.8 * Math.sqrt(Math.max(0, e))); };
    const sect = (v, u) => { const crest = 0.48 + 0.1 * Math.sin(u * 11 + ph[1]); return v < crest ? Math.pow(Math.sin(v / crest * Math.PI / 2), 1.5) : Math.cos((v - crest) / (1 - crest) * Math.PI / 2); };
    const hAt = (u, v) => Hh * prof(u) * sect(v, u) * (1 + 0.05 * Math.sin(u * 90 + v * 7) + 0.03 * Math.sin(u * 230 + v * 3));
    let top = 0; for (let i = 0; i <= 200; i++) top = Math.max(top, Hh * prof(i / 200) * 1.08);
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, v = j / NZ, y = hAt(u, v); pos.push((u - 0.5) * W, y, (0.5 - v) * Dp); uv.push(u * o.rep, Math.min(0.995, y / top)); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(K3D.geo('ohd-ridgeG|' + o.key, () => geo), M('ridge|' + o.key, () => { const mm = K3D.toon('#ffffff', { map: ridgeTex(o) }); mm.fog = false; return mm; }));
    m.position.set(o.x, WY - 0.7, o.z); m.castShadow = false; m.receiveShadow = false; m.userData.live = true; K.add(m);
    const R = { o, prof, sect, hAt, W, D: Dp, y0: WY - 0.7,
      at: (u, v) => [o.x + (u - 0.5) * W, WY - 0.7 + hAt(u, v), o.z + (0.5 - v) * Dp],
      crest: (u0, u1) => { let best = u0, bh = -1; for (let u = u0; u <= u1; u += 0.004) { const h = prof(u); if (h > bh) { bh = h; best = u; } } const c = 0.48 + 0.1 * Math.sin(best * 11 + ph[1]); return [best, c]; } };
    D.ridges.push(R);
    return R;
  }
  const hazeMix = (hex, hz, haze = '#d6dce6') => C3(hex).lerp(C3(haze), hz);
  function farLand(K, D) {
    D.ridges = [];
    const R1a = ridge(K, D, { key: 'r1a', x: -250, z: -395, w: 580, d: 110, h: 30, rep: 2.4, hz: 0.1, haze: '#dfe2d0' });
    const R1b = ridge(K, D, { key: 'r1b', x: 300, z: -415, w: 640, d: 120, h: 36, rep: 2.6, hz: 0.12, haze: '#dfe2d0' });
    const R2 = ridge(K, D, { key: 'r2', x: 30, z: -545, w: 1000, d: 150, h: 50, rep: 3.6, hz: 0.3, haze: '#d8dde0' });
    const R3a = ridge(K, D, { key: 'r3a', x: -480, z: -700, w: 760, d: 190, h: 78, rep: 2.6, hz: 0.48, haze: '#d6dce6' });
    const R3b = ridge(K, D, { key: 'r3b', x: 470, z: -720, w: 780, d: 200, h: 74, rep: 2.6, hz: 0.5, haze: '#d6dce6' });
    // trees along the near hills' feet and lower slopes (cypress, olive, poplar), instanced, hazed by distance
    const trM = M('farTree', () => { const m = K3D.toon('#ffffff'); m.fog = false; return m; });
    const lathe = (pts, n) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n);
    const G = { cyp: K3D.geo('ohd-fCyp', () => lathe([[0, 0], [0.35, 0.08], [0.5, 0.3], [0.42, 0.6], [0.2, 0.88], [0, 1]], 7)), oli: K3D.geo('ohd-fOli', () => new T.SphereGeometry(0.5, 8, 6).translate(0, 0.5, 0)), pop: K3D.geo('ohd-fPop', () => lathe([[0, 0], [0.3, 0.1], [0.42, 0.4], [0.32, 0.75], [0, 1]], 7)) };
    const lists = { cyp: [], oli: [], pop: [] };
    for (const R of [R1a, R1b, R2]) {
      const hz = R.o.hz, far = R === R2;
      for (let g = 0; g < (far ? 30 : 46); g++) {
        const u0 = rr(0.04, 0.96), v0 = rr(0.02, far ? 0.3 : 0.38), kind = rnd();
        if (kind < 0.4) { const n = 5 + Math.floor(rnd() * 9), du = 3.6 / R.W, dv = rr(-0.004, 0.004); for (let k = 0; k < n; k++) lists.cyp.push([R.at(u0 + k * du, v0 + k * dv), rr(9, 14), rr(1.6, 2.2), hazeMix(pick(['#2f4a2e', '#38563a', '#2a4430']), hz + 0.05, R.o.haze)]); }
        else if (kind < 0.8) { const cols = 4 + Math.floor(rnd() * 6), rows = 2 + Math.floor(rnd() * 3), du = 6.5 / R.W, dv = 6.5 / R.D; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) lists.oli.push([R.at(u0 + k * du + r * du * 0.5, v0 + r * dv), rr(4, 5.5), rr(4.6, 6), hazeMix(pick(['#8c9f6a', '#7f9468', '#9aab7a']), hz + 0.05, R.o.haze)]); }
        else { for (let k = 0; k < 4; k++) lists.pop.push([R.at(u0 + rr(-0.006, 0.006), rr(0.0, 0.05)), rr(12, 17), rr(2.6, 3.4), hazeMix(pick(['#8aa456', '#9cb060', '#7f9a4a']), hz + 0.05, R.o.haze)]); }
      }
    }
    const m4 = new T.Matrix4(), q = new T.Quaternion(), up = V(0, 1, 0);
    for (const [k, ls] of Object.entries(lists)) {
      const im = new T.InstancedMesh(G[k], trM, ls.length);
      ls.forEach(([p, h, w, c], i) => { q.setFromAxisAngle(up, rnd() * 6); m4.compose(V(p[0], p[1] - 0.8, p[2]), q, V(w, h, w)); im.setMatrixAt(i, m4); im.setColorAt(i, c); });
      im.castShadow = false; im.receiveShadow = false; im.computeBoundingSphere(); im.userData.live = true; K.add(im);
    }
    // white villages with red roofs on the near slopes; smoke from three of them
    const houses = [], villages = [];
    for (const [R, u0, v0, n] of [[R1a, 0.35, 0.12, 18], [R1a, 0.72, 0.2, 12], [R1b, 0.22, 0.1, 22], [R1b, 0.6, 0.16, 14], [R2, 0.42, 0.16, 16], [R2, 0.78, 0.12, 12]]) {
      for (let k = 0; k < n; k++) { const u = u0 + rr(-22, 22) / R.W, v = Math.max(0.03, v0 + rr(-14, 14) / R.D); houses.push([R.at(u, v), rr(4, 6.5), rr(3, 4.4), rr(3.6, 5.2), R.o.hz, R.o.haze]); }
      villages.push([R.at(u0, v0), R.o.hz]);
    }
    const hw = new T.InstancedMesh(K3D.geo('ohd-house', () => new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), M('farHouse', () => { const m = K3D.toon('#ffffff'); m.fog = false; return m; }), houses.length);
    const hr = new T.InstancedMesh(K3D.geo('ohd-roof', () => new T.ConeGeometry(Math.SQRT1_2 * 1.08, 0.4, 4).rotateY(Math.PI / 4).translate(0, 1.2, 0)), M('farHouse', () => null), houses.length);
    houses.forEach(([p, w, h, d, hz, haze], i) => { q.setFromAxisAngle(up, rr(-0.3, 0.3) + (i % 2) * 1.57); m4.compose(V(p[0], p[1] - 1.2, p[2]), q, V(w, h, d)); hw.setMatrixAt(i, m4); hr.setMatrixAt(i, m4); hw.setColorAt(i, hazeMix(pick(['#f4efe4', '#efe6d4', '#f8f4ec']), hz, haze)); hr.setColorAt(i, hazeMix(pick(['#c46a42', '#b05a38', '#d07a4a']), hz, haze)); });
    for (const im of [hw, hr]) { im.castShadow = false; im.receiveShadow = false; im.computeBoundingSphere(); im.userData.live = true; K.add(im); }
    // little white temples on three of the tops
    for (const [R, u0, u1] of [[R1b, 0.3, 0.55], [R2, 0.15, 0.35], [R2, 0.6, 0.8]]) {
      const [u, v] = R.crest(u0, u1), p = R.at(u, v * 0.92), tg = new T.Group(); tg.position.set(p[0], p[1] - 1.5, p[2]); tg.rotation.y = rr(-0.3, 0.3); tg.userData.live = true; K.add(tg);
      const wm = M('farMarble|' + R.o.key, () => { const m = K3D.toon(hazeMix('#f4eee0', R.o.hz, R.o.haze).getStyle()); m.fog = false; return m; }), rm = M('farRoof|' + R.o.key, () => { const m = K3D.toon(hazeMix('#c46a42', R.o.hz, R.o.haze).getStyle()); m.fog = false; return m; });
      const base = new T.Mesh(new T.BoxGeometry(20, 2.4, 12), wm); base.position.y = 1.2; tg.add(base);
      for (let i = 0; i < 6; i++) for (const sz of [-1, 1]) { const c = new T.Mesh(K3D.geo('ohd-fCol', () => new T.CylinderGeometry(0.6, 0.7, 8, 8).translate(0, 4, 0)), wm); c.position.set(-8 + i * 3.2, 2.4, sz * 4.6); tg.add(c); }
      const ent = new T.Mesh(new T.BoxGeometry(20, 1.6, 11), wm); ent.position.y = 11.2; tg.add(ent);
      const roof = new T.Mesh(K3D.geo('ohd-fRoof', () => new T.CylinderGeometry(6.4, 6.4, 20.6, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.42, 1)), rm); roof.position.y = 12.6; tg.add(roof);
    }
    // smoke rising from three villages
    D.smoke = [];
    for (const [p, hz] of villages.filter((_, i) => i % 2 === 0)) {
      const col = { x: p[0] + rr(-6, 6), y: p[1] + 2, z: p[2] + 1, sp: [] };
      for (let i = 0; i < 6; i++) { const m = new T.Mesh(K3D.geo('ohd-smokeQ', () => new T.PlaneGeometry(1, 1)), K3D.flat(hazeMix('#efeae0', hz).getStyle(), { map: O.mistTex(), transparent: true, depthWrite: false, opacity: 0.3 })); m.material.fog = false; m.userData.live = true; m.renderOrder = 7; K.add(m); col.sp.push({ m, ph: i / 6 }); }
      D.smoke.push(col);
    }
    // a waterfall down a gully of the near left hills, its mist at the foot
    {
      const R = R1a, u0 = 0.64, pos = [], uv = [], idx = [], N = 14;
      for (let k = 0; k <= N; k++) { const v = 0.42 * (1 - k / N), p = R.at(u0, v); for (const sx of [-1, 1]) { pos.push(p[0] + sx * (2.6 + k * 0.12), p[1] + 0.6, p[2] + 1.0); uv.push(sx > 0 ? 1 : 0, k / N * 3); } }
      for (let k = 0; k < N; k++) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const fm = K3D.flat(hazeMix('#f6fafa', 0.08).getStyle(), { map: fallTex(), transparent: true, depthWrite: false, opacity: 1, side: T.DoubleSide }); fm.fog = false;
      const fall = new T.Mesh(K3D.geo('ohd-fallG', () => geo), fm); fall.userData.live = true; fall.renderOrder = 6; K.add(fall); D.fall = fm;
      const foot = R.at(u0, 0.0), mist = new T.Mesh(K3D.geo('ohd-smokeQ', () => new T.PlaneGeometry(1, 1)), K3D.flat('#f4f6f2', { map: O.mistTex(), transparent: true, depthWrite: false, opacity: 0.55 })); mist.material.fog = false; mist.scale.set(16, 7, 1); mist.position.set(foot[0], foot[1] + 2.5, foot[2] + 3); mist.userData.live = true; mist.renderOrder = 7; K.add(mist); D.fallMist = mist;
    }
    // the far water under the hills, with their green in it and a few glints (no fog: the lake reads up to the shore)
    { const tex = K3D.paint('ohd-farWater', 256, 256, (c, w, h) => {
        const g1 = c.createLinearGradient(0, 0, 0, h); g1.addColorStop(0, 'rgba(118,138,108,0.95)'); g1.addColorStop(0.18, 'rgba(146,160,136,0.85)'); g1.addColorStop(0.6, 'rgba(200,204,186,0.4)'); g1.addColorStop(1, 'rgba(226,224,204,0)'); c.fillStyle = g1; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(255,252,236,${rr(0.15, 0.45)})`; c.fillRect(rnd() * w, rnd() * h * 0.75, rr(6, 30), 1); }
      }, { repeat: true });
      tex.repeat.set(12, 1);
      const m = new T.Mesh(new T.PlaneGeometry(2400, 130).rotateX(-Math.PI / 2), K3D.flat('#ffffff', { map: tex, transparent: true, depthWrite: false })); m.material.fog = false;
      m.position.set(0, WY + 0.03, -292); m.renderOrder = 1; m.userData.live = true; K.add(m); }
    // reed islands thinning into the haze beyond the marsh and out to the sides
    for (let i = 0, made = 0; i < 400 && made < 130; i++) {
      const z = rr(-250, 10), wide = z < -150, x = (rnd() < 0.5 ? -1 : 1) * rr(wide ? 6 : 50, wide ? 240 : 200);
      if (inKeep(x, z, 10) || Math.hypot(x - TP.x, z - TP.z) < TP.r + 16 || (!wide && Math.abs(x) < 50)) continue;
      if (x > -14 && x < 14 && z > -160) continue;
      const r = rr(2, 7) * (z < -220 ? 1.6 : 1), n = Math.round(r * r * rr(1.0, 2.0));
      for (let k = 0; k < n; k++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, kd = rnd(); addPlant(kd < 0.6 ? 'reed' : kd < 0.85 ? 'cattail' : 'dry', x + Math.sin(a) * d * 1.6, WY - 0.1, z + Math.cos(a) * d * 0.8, rr(0.8, 1.3)); }
      made++;
    }
    // more drowned trees out in the middle distance
    for (let i = 0; i < 26; i++) { const x = (rnd() < 0.5 ? -1 : 1) * rr(10, 150), z = rr(-160, -300); if (inKeep(x, z, 4) || Math.hypot(x - TP.x, z - TP.z) < TP.r + 10) continue; const t = rnd() < 0.7 ? O.olive({ h: rr(3, 6), drowned: true }) : O.cypress({ h: rr(5, 9) }); t.position.set(x, WY - 0.3, z); t.rotation.y = rnd() * 6; t.userData.live = true; K.add(t); }
    // fishing boats under sail out on the open water
    D.boats = [];
    for (const [x, z, rot] of [[-70, -178, 0.6], [86, -205, -1.1], [-118, -236, 1.9], [44, -262, 2.6]]) {
      if (inKeep(x, z, 6)) continue;
      const b = new T.Group(); b.position.set(x, WY, z); b.rotation.y = rot; b.userData.live = true; K.add(b);
      b.add(mk(K3D.geo('ohd-hull', () => { const s = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); s.scale(0.5, 0.34, 1.6); return s; }), M('hullDry', () => K3D.toon('#7a5a3a', { side: T.DoubleSide, map: H.woodTex() })), { ink: '#3a2a1a', inkW: 0.6 }));
      b.children[0].scale.set(1.6, 1.6, 1.6); b.children[0].position.y = 0.45;
      const mast = mk(new T.CylinderGeometry(0.06, 0.08, 4.4, 6), toon('#5a4430')); mast.position.y = 2.4; b.add(mast);
      const yard = mk(new T.CylinderGeometry(0.04, 0.04, 4.6, 5), toon('#5a4430')); yard.position.set(0, 3.9, 0.2); yard.rotation.x = 1.05; b.add(yard);
      const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 3.6); sh.lineTo(2.4, 0.2); sh.closePath();
      const sail = mk(new T.ShapeGeometry(sh), toon('#efe4c8', { side: T.DoubleSide }), { ink: '#5a4a3a', inkW: 0.5 }); sail.position.set(0.05, 1.4, 1.9); sail.rotation.y = -Math.PI / 2; sail.rotation.x = -0.25; b.add(sail);
      const stripe = new T.Mesh(new T.PlaneGeometry(0.3, 2.6), toon('#c44a3a', { side: T.DoubleSide })); stripe.position.set(0.07, 2.6, 1.2); stripe.rotation.set(-0.25, -Math.PI / 2, -0.55); b.add(stripe);
      const fisher = mk(K3D.geo('ohd-fisher', () => new T.CapsuleGeometry(0.22, 0.4, 3, 8)), toon('#6a8a4a')); fisher.position.set(0, 1.05, -1.2); b.add(fisher);
      const hat = mk(K3D.geo('ohd-fHat', () => new T.ConeGeometry(0.36, 0.22, 10)), toon('#c8b070')); hat.position.set(0, 1.62, -1.2); b.add(hat);
      D.boats.push({ g: b, x, ph: rnd() * 6 });
    }
    // birds of prey circling high over the near hills
    D.birds = [];
    const birdM = M('farBird', () => { const m = K3D.flat('#3a322c', { side: T.DoubleSide }); m.fog = false; return m; });
    const wingG = K3D.geo('ohd-wing', () => { const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.2, 0, 0, -0.2, 1.5, 0.05, -0.32, 0, 0, 0.2, 1.5, 0.05, -0.32, 1.3, 0.05, -0.02], 3)); g2.computeVertexNormals(); return g2; });
    for (const [cx, cy, cz, rad, n] of [[-66, 36, -175, 24, 2], [92, 44, -230, 30, 1], [-20, 54, -300, 34, 2]]) for (let i = 0; i < n; i++) {
      const b = new T.Group(); b.userData.live = true; b.scale.setScalar(1.7); K.add(b);
      const body = new T.Mesh(K3D.geo('ohd-birdBody', () => new T.SphereGeometry(0.16, 8, 6).scale(0.8, 0.6, 2.4)), birdM); b.add(body);
      const wl = new T.Mesh(wingG, birdM), wr = new T.Mesh(wingG, birdM); wr.scale.x = -1; b.add(wl); b.add(wr);
      D.birds.push({ g: b, wl, wr, cx, cy, cz, rad, w: rr(0.12, 0.2) * (rnd() < 0.5 ? 1 : -1), ph: rnd() * 6.28 });
    }
  }

  /* ======================= the arenas, finished ======================= */
  // a curved block of stone (a ring segment between radii r0 and r1, angles a0 to a1, round the origin), bevelled,
  // top at y 0, h deep
  function arcStoneGeo(r0, r1, a0, a1, h, bev = 0.035) {
    const sh = new T.Shape(), n = Math.max(2, Math.ceil((a1 - a0) * r1 / 0.22));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; if (i) sh.lineTo(Math.sin(a) * r1, Math.cos(a) * r1); else sh.moveTo(Math.sin(a) * r1, Math.cos(a) * r1); }
    for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.sin(a) * r0, Math.cos(a) * r0); }
    const geo = new T.ExtrudeGeometry(sh, { depth: Math.max(0.02, h - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 1 });
    geo.rotateX(Math.PI / 2); geo.translate(0, -bev, 0);
    return geo;
  }
  // a squared block with rounded, bevelled edges (plinths), top at y 0
  function blockGeo(w, d, h, rc = 0.08, bev = 0.04) {
    const sh = new T.Shape(), x = w / 2 - rc - bev, z = d / 2 - rc - bev;
    sh.moveTo(-x, -z - rc); sh.lineTo(x, -z - rc); sh.quadraticCurveTo(x + rc, -z - rc, x + rc, -z); sh.lineTo(x + rc, z); sh.quadraticCurveTo(x + rc, z + rc, x, z + rc);
    sh.lineTo(-x, z + rc); sh.quadraticCurveTo(-x - rc, z + rc, -x - rc, z); sh.lineTo(-x - rc, -z); sh.quadraticCurveTo(-x - rc, -z - rc, -x, -z - rc);
    const geo = new T.ExtrudeGeometry(sh, { depth: Math.max(0.02, h - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 3 });
    geo.rotateX(Math.PI / 2); geo.translate(0, -bev, 0);
    return geo;
  }
  // a soft lip of wet mud round a stone set in the floor (so it sits in the ground, not on it)
  const lipM = () => M('stoneLip', () => { const m = K3D.toon('#ffffff', { map: K3D.paint('ohd-lip', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const t = i / 26, inset = 6 + t * 40; c.fillStyle = `rgba(52,38,22,${0.05 + t * 0.03})`; const r = 40 - t * 26; c.beginPath(); c.roundRect(inset, inset, w - inset * 2, h - inset * 2, r); c.fill(); }
    for (let i = 0; i < 160; i++) { const a = rnd() * 6.28, d = 0.5 + rnd() * 0.42; c.fillStyle = rnd() < 0.5 ? 'rgba(46,34,20,0.5)' : 'rgba(150,130,96,0.4)'; c.beginPath(); c.arc(w / 2 + Math.cos(a) * d * w / 2, h / 2 + Math.sin(a) * d * h / 2, 1 + rnd() * 3, 0, Math.PI * 2); c.fill(); }
    // (only a ring: the middle lies under the stone, and seen from high up a filled middle could show through its top)
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.roundRect(w * 0.15, h * 0.15, w * 0.7, h * 0.7, 18); c.fill(); c.globalCompositeOperation = 'source-over';
  }), transparent: true, depthWrite: false }); m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -3; return m; });
  function seatStone(g, x, z, w, d, rot) {
    const lip = new T.Mesh(K3D.geo('ohd-lipQ', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), lipM()); lip.scale.set(w + 0.7, 1, d + 0.7); lip.position.set(x, 0.006, z); lip.rotation.y = rot; lip.renderOrder = 2; lip.receiveShadow = true; g.add(lip);
    // chips knocked off a corner or two, moss along an edge
    for (let i = 0; i < 2; i++) { const cxs = rnd() < 0.5 ? -1 : 1, czs = rnd() < 0.5 ? -1 : 1, lx = cxs * (w / 2 + rr(0.08, 0.3)), lz = czs * (d / 2 + rr(0.02, 0.25)), c = Math.cos(rot), sn = Math.sin(rot);
      const ch = mk(K3D.geo('ohd-chip', () => new T.DodecahedronGeometry(0.1, 0).scale(1.3, 0.6, 1)), marbleM(), { ink: INK, inkW: 0.35 }); ch.position.set(x + lx * c + lz * sn, 0.02, z - lx * sn + lz * c); ch.rotation.set(rnd(), rnd() * 6, rnd()); ch.scale.setScalar(rr(0.6, 1.3)); g.add(ch); }
  }
  function arenaPolish(g) {
    // the stones set in both floors, and the temple porch, sit in a lip of mud
    for (const s2 of H.solidsAll.filter(q => q.kind === 'stone' && (Math.hypot(q.x - CL.x, q.z - CL.z) < CL.r + 1 || Math.hypot(q.x - TP.x, q.z - TP.z) < TP.r + 3))) seatStone(g, s2.x, s2.z, s2.w, s2.d, s2.rot || 0);
    // the temple's stylobate: a paved ring round the floor in two staggered courses, a few slabs gone (mud in the hole)
    // or sunk, its outer face standing out of the water
    const rO = TP.r * HM.FLOOR_OUT + 0.02, rM = rO - 0.64, rI = rO - 1.3;
    for (const [r0, r1, off] of [[rM, rO, 0], [rI, rM, 0.55]]) {
      let a = off * 1.25 / r1; const end = a + 6.2832;
      while (a < end - 0.02) {
        const a1 = Math.min(a + rr(1.0, 1.45) / r1, end - 0.012), k = rnd();
        if (r1 === rO || k > 0.13) {
          const top = k < 0.25 ? rr(-0.015, 0.012) : rr(0.022, 0.04), m = mk(arcStoneGeo(r0 + 0.012, r1 - 0.012, a + 0.01, a1 - 0.01, r1 === rO ? 0.62 : 0.3, 0.025), marbleM(), { ink: INK, inkW: 0.35 });
          m.position.set(TP.x, top, TP.z); g.add(m);
          if (rnd() < 0.3) { const mid = (a + a1) / 2, cr = []; let t = rr(0.2, 0.4); while (t < 0.9) { const aa = a + (a1 - a) * t, rr2 = r0 + (r1 - r0) * rr(0.1, 0.9); cr.push(V(TP.x + Math.sin(aa) * rr2, top + 0.004, TP.z + Math.cos(aa) * rr2)); t += rr(0.15, 0.3); } if (cr.length > 1) g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cr), cr.length * 3, 0.01, 3, false), M('paveCrack', () => K3D.toon('#5e5444')))); }
        }
        a = a1;
      }
    }
    // a plinth under each column of the ring (the fallen ones' too), standing out of the water
    for (const c of HM.columns) { if (c.gone) continue; const pl = mk(blockGeo(1.22, 1.22, 0.8), marbleM(), { ink: INK, inkW: 0.45 }); pl.position.set(c.x, 0.07, c.z); pl.rotation.y = c.a; g.add(pl);
      const st2 = mk(blockGeo(1.0, 1.0, 0.16, 0.06, 0.03), marbleM(), { ink: INK, inkW: 0.4 }); st2.position.set(c.x, 0.17, c.z); st2.rotation.y = c.a; g.add(st2); }
  }

  /* ======================= the foreground: the marsh floor, weathered stone, the village deck ======================= */
  // the water reads a painted map of the marsh floor: r where the reeds stand (peaty shallows, mud showing where they
  // are thick), g where duckweed has drifted (along the boardwalk, round the posts and the stilts), b mud banks (round
  // the arenas, the tussocks, under the village)
  const BED = { x0: -78, z0: -182, w: 156, d: 212, px: 8 };
  function bedMask(D) {
    const W = Math.round(BED.w * BED.px), Hh = Math.round(BED.d * BED.px);
    const sprite = ch => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); const col = a => `rgba(${ch === 0 ? 255 : 0},${ch === 1 ? 255 : 0},${ch === 2 ? 255 : 0},${a})`; g.addColorStop(0, col(1)); g.addColorStop(0.55, col(0.55)); g.addColorStop(1, col(0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
    const tex = K3D.paint('ohd-bed', W, Hh, c => {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh); c.globalCompositeOperation = 'lighter';
      const S = [sprite(0), sprite(1), sprite(2)];
      // (canvas rows run from the far end, z0 + d, down to z0: the texture is flipped on upload)
      const put = (ch, x, z, r, a) => { const px = (x - BED.x0) * BED.px, py = (BED.z0 + BED.d - z) * BED.px, rp = r * BED.px; c.globalAlpha = Math.min(1, a); c.drawImage(S[ch], px - rp, py - rp, rp * 2, rp * 2); };
      // the reeds
      const sp = SC.plantSpots || {};
      for (const k of ['reed', 'cattail', 'dry']) for (const [x, z] of sp[k] || []) if (!OPENED.has(x.toFixed(2) + ',' + z.toFixed(2))) put(0, x, z, 1.15, 0.3);
      for (const k of ['sedge', 'iris']) for (const [x, z] of sp[k] || []) put(0, x, z, 0.75, 0.18);
      for (const k of ['reed', 'cattail', 'dry', 'papyrus', 'loose']) for (const [x, , z] of PL[k] || []) put(0, x, z, 1.0, 0.26);
      // tussocks sit in their own mud
      D.tuss.forEach(ls => ls.forEach(([x, z, sc]) => { put(2, x, z, 0.9 * sc + 0.3, 0.45); put(0, x, z, 1.4 * sc + 0.4, 0.25); }));
      // banks round the arenas: a wet shelf, mud breaking the surface near the rim, thinning out into the reeds
      for (const A of [{ x: CL.x, z: CL.z, r: CL.r * HM.FLOOR_OUT + 0.1 }, { x: TP.x, z: TP.z, r: TP.r * HM.FLOOR_OUT + 0.2 }]) {
        for (let i = 0; i < 520; i++) { const a = rnd() * 6.28, d = A.r + Math.pow(rnd(), 1.6) * 3.2, k = 1 - (d - A.r) / 3.4; put(2, A.x + Math.sin(a) * d, A.z + Math.cos(a) * d, rr(0.5, 1.2), 0.42 * k); put(0, A.x + Math.sin(a) * d, A.z + Math.cos(a) * d, rr(0.8, 1.6), 0.2 * k); }
        for (let i = 0; i < 60; i++) { const a = rnd() * 6.28, d = A.r + rr(0.6, 3.5); put(1, A.x + Math.sin(a) * d, A.z + Math.cos(a) * d, rr(0.6, 1.4), 0.35); }
      }
      // under the village: mud round the stilts, duckweed in the corners
      for (const sd of H.solidsAll.filter(q => q.id === 'deck' || q.id === 'deckW' || q.id === 'deckE' || q.id === 'landing' || q.id === 'spit')) {
        const cs = Math.cos(sd.rot || 0), sn = Math.sin(sd.rot || 0);
        for (let i = 0; i < 70; i++) { const lx = rr(-0.5, 0.5) * (sd.w + 2.4), lz = rr(-0.5, 0.5) * (sd.d + 2.4), x = sd.x + lx * cs + lz * sn, z = sd.z - lx * sn + lz * cs; put(2, x, z, rr(0.5, 1.1), 0.3); put(1, x, z, rr(0.4, 1.0), rnd() < 0.5 ? 0.4 : 0); }
      }
      for (const h of SC.huts || []) { for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, d = rr(0.8, 2.2); put(1, h.position.x + Math.sin(a) * d, h.position.z + Math.cos(a) * d, rr(0.4, 0.9), 0.4); put(2, h.position.x + Math.sin(a) * d, h.position.z + Math.cos(a) * d, rr(0.3, 0.6), 0.3); } }
      // duckweed drifted against the boardwalk (in rafts, with gaps), and round its posts
      for (let s = 0; s < HM.roadLen; s += 0.3) {
        if (hs(Math.floor(s / 2.3) * 3.1) < 0.28) continue;
        for (const o of [-1, 1]) { if (hs(Math.floor(s / 1.7) * 5.3 + o) < 0.2) continue; const [x, z] = HM.beside(s, o * (HM.ROAD_W / 2 + rr(0.1, 1.1))); put(1, x, z, rr(0.35, 0.9), 0.32); }
      }
      for (const p of SC.posts || []) { put(1, p.x, p.z, rr(0.35, 0.6), 0.5); put(0, p.x, p.z, 0.5, 0.15); }
      // a few loose rafts out in the open water near the way
      for (let i = 0; i < 160; i++) { const s = rr(0, HM.roadLen), [x, z] = HM.beside(s, (rnd() < 0.5 ? -1 : 1) * rr(3, 16)); put(1, x, z, rr(0.8, 2.2), 0.28); }
    });
    tex.colorSpace = T.NoColorSpace; tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.anisotropy = 4;
    const u = SC.waterU; u.uBed.value = tex; u.uBedBox.value.set(BED.x0, BED.z0, BED.w, BED.d);
  }

  // old marble out here is not white: a dark water line with algae above it, grime run down by rain, moss on the tops
  function weatherStone(K) {
    const done = new Set(), extra = new Set([steleTex(0), steleTex(1), steleTex(2), altarTex()]);
    K.scene.traverse(o => {
      if (!o.isMesh || o.userData.ink) return;
      for (const m of [].concat(o.material)) {
        if (!m || done.has(m) || !m.isMeshToonMaterial || !m.map || !(m.map.userData.stone || extra.has(m.map))) continue;
        done.add(m);
        const pre = m.onBeforeCompile;
        m.onBeforeCompile = (sh, r) => {
          pre.call(m, sh, r);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStW, vStN;').replace('#include <begin_vertex>', `#include <begin_vertex>
            vec4 stq = vec4(transformed, 1.0); vec3 stn = objectNormal;
            #ifdef USE_INSTANCING
              stq = instanceMatrix * stq; stn = mat3(instanceMatrix) * stn;
            #endif
            vStW = (modelMatrix * stq).xyz; vStN = normalize(mat3(modelMatrix) * stn);`);
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
            varying vec3 vStW, vStN;
            float stH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            float stN1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(stH(i), stH(i + vec2(1, 0)), f.x), mix(stH(i + vec2(0, 1)), stH(i + vec2(1, 1)), f.x), f.y); }
            float stF(vec2 p) { return stN1(p) * 0.55 + stN1(p * 2.1 + 3.7) * 0.3 + stN1(p * 4.3 + 9.1) * 0.15; }`)
            .replace('#include <map_fragment>', `#include <map_fragment>
            {
              vec3 c = diffuseColor.rgb * vec3(0.77, 0.755, 0.7);
              float n1 = stF(vStW.xz * 1.6 + vStW.y * 0.7), n2 = stF(vec2((vStW.x + vStW.z) * 5.0, vStW.y * 0.6));
              // big soft patches of older and newer stone, so no block reads as one clean colour
              c *= 0.84 + 0.24 * stF(vStW.xz * 0.32 + vec2(vStW.y * 0.25, 1.7));
              // lichen and old stains in blotches on every face
              float lb = smoothstep(0.55, 0.75, stF(vec2(vStW.x * 2.6 + vStW.y * 1.9, vStW.z * 2.6 - vStW.y * 1.3) + 2.0));
              c = mix(c, c * vec3(0.78, 0.8, 0.7), lb * 0.6);
              c = mix(c, c * vec3(0.8, 0.78, 0.7), smoothstep(0.45, 0.8, n2) * 0.8);
              float wy = vStW.y + 0.08, up = smoothstep(0.5, 0.85, vStN.y);
              // (the water line greens the sides of low stones; a top that lies flush in the floor stays stone, only
              // stained, so a slab reads as old paving and not as a dark tile)
              c = mix(c, vec3(0.36, 0.4, 0.24) * (0.8 + 0.45 * n1), smoothstep(0.6 + n1 * 0.5, 0.0, wy) * mix(0.7, 0.3, up));
              c = mix(c, c * vec3(0.48, 0.5, 0.4), smoothstep(0.05, -0.06, wy));
              // grime climbing the sides from the mud, the undersides in shade
              float side = 1.0 - smoothstep(0.5, 0.85, abs(vStN.y));
              c = mix(c, c * vec3(0.7, 0.67, 0.58), side * smoothstep(1.4 + n1 * 0.6, 0.1, wy) * 0.65);
              // everything lying low in the marsh is dirtier all over than stone still standing
              c *= mix(0.8, 1.0, smoothstep(0.3, 1.6, wy));
              c *= mix(1.0, 0.74, smoothstep(-0.2, -0.8, vStN.y));
              float lowTop = up * smoothstep(0.9, 0.25, wy) * smoothstep(0.4, 0.68, stF(vStW.xz * 1.3 + 7.0));
              c = mix(c, vec3(0.4, 0.32, 0.22) * (0.8 + 0.4 * n2), lowTop * 0.55);
              float top = smoothstep(0.5, 0.85, vStN.y) * smoothstep(0.5, 0.7, stF(vStW.xz * 2.4 + 4.0));
              c = mix(c, vec3(0.34, 0.43, 0.19) * (0.85 + 0.3 * n1), top * 0.85);
              diffuseColor.rgb = c;
            }`);
        };
        m.customProgramCacheKey = () => 'ohstone|' + (pre === T.Material.prototype.onBeforeCompile ? '' : pre.toString().length);
        m.needsUpdate = true;
      }
    });
    return done.size;
  }

  // the village deck: rope, fish baskets, a mat of drying herbs, eel traps, a net heap, a bucket, oars by the rail
  function deckDress(g) {
    const P = HM.PLANK, ropeM = toon('#c8a868'), wk = wickerM();
    const coil = (x, z, r = 0.32, n = 4) => { const c = new T.Group(); c.position.set(x, P, z); c.rotation.y = rnd() * 6; g.add(c); for (let i = 0; i < n; i++) { const t = mk(K3D.geo('ohd-coil', () => new T.TorusGeometry(1, 0.11, 6, 22).rotateX(Math.PI / 2)), ropeM, { ink: '#4a3a1e', inkW: 0.4 }); t.scale.setScalar(r * (1 - i * 0.08)); t.position.y = 0.035 + i * 0.065; c.add(t); } const tail = mk(new T.TubeGeometry(new T.CatmullRomCurve3([V(r, 0.3, 0), V(r + 0.3, 0.1, 0.2), V(r + 0.7, 0.03, 0.1), V(r + 1.0, 0.03, 0.4)]), 12, 0.035, 5, false), ropeM, { ink: false }); c.add(tail); };
    const basket = (x, z, fish = true) => { const b = new T.Group(); b.position.set(x, P, z); b.rotation.y = rnd() * 6; g.add(b); b.add(mk(K3D.geo('ohd-basket', () => new T.CylinderGeometry(0.3, 0.24, 0.34, 14, 1, true).translate(0, 0.17, 0)), wk, { ink: '#4a3a1e', inkW: 0.45 })); const bot = new T.Mesh(K3D.geo('ohd-basketB', () => new T.CircleGeometry(0.24, 12).rotateX(-Math.PI / 2)), toon('#8a6a40')); bot.position.y = 0.02; b.add(bot); const rim = mk(K3D.geo('ohd-basketR', () => new T.TorusGeometry(0.3, 0.025, 4, 16).rotateX(Math.PI / 2)), toon('#a8885a'), { ink: false }); rim.position.y = 0.34; b.add(rim);
      if (fish) for (let i = 0; i < 7; i++) { const f = mk(K3D.geo('ohd-fishB', () => new T.SphereGeometry(0.07, 8, 6).scale(0.5, 0.45, 1.9)), toon(i % 3 ? '#a8b0a8' : '#c8c8b0'), { ink: INK, inkW: 0.35 }); f.position.set(rr(-0.15, 0.15), 0.28 + rr(0, 0.06), rr(-0.15, 0.15)); f.rotation.set(rr(-0.4, 0.4), rnd() * 6, rr(-0.5, 0.5)); b.add(f); }
      else for (let i = 0; i < 9; i++) { const st = mk(K3D.geo('ohd-reedCut', () => new T.CylinderGeometry(0.012, 0.012, 1.3, 4).translate(0, 0.65, 0)), toon('#c8b070'), { ink: false }); st.position.set(rr(-0.12, 0.12), 0.05, rr(-0.12, 0.12)); st.rotation.set(rr(-0.25, 0.25), 0, rr(-0.25, 0.25)); b.add(st); } };
    const mat = (x, z, rot) => { const m = new T.Group(); m.position.set(x, P + 0.01, z); m.rotation.y = rot; g.add(m); const sheet = mk(K3D.geo('ohd-mat', () => new T.BoxGeometry(1.3, 0.025, 0.85)), M('mat', () => K3D.toon('#d8c088', { map: H.weaveTex() })), { ink: '#5a4628', inkW: 0.4 }); m.add(sheet);
      for (let i = 0; i < 12; i++) { const h = mk(K3D.geo('ohd-herb', () => new T.SphereGeometry(0.06, 6, 4).scale(1, 0.35, 2.2)), toon(pick(['#7a9a4a', '#8aa456', '#a8a05a', '#6a8a3e'])), { ink: false }); h.position.set(rr(-0.5, 0.5), 0.03, rr(-0.32, 0.32)); h.rotation.y = rnd() * 6; m.add(h); }
      for (let i = 0; i < 4; i++) { const f = mk(K3D.geo('ohd-fishB', () => new T.SphereGeometry(0.07, 8, 6).scale(0.5, 0.45, 1.9)), toon('#b8b8a0'), { ink: INK, inkW: 0.35 }); f.position.set(-0.45 + i * 0.3, 0.04, 0.25); f.rotation.set(0, 0.2, Math.PI / 2); f.scale.setScalar(1.3); m.add(f); } };
    const bucket = (x, z) => { const b = new T.Group(); b.position.set(x, P, z); g.add(b); b.add(mk(K3D.geo('ohd-bucket', () => new T.CylinderGeometry(0.17, 0.14, 0.3, 12, 1, true).translate(0, 0.15, 0)), M('bucketW', () => K3D.toon('#9a7a52', { map: H.woodTex(), side: T.DoubleSide })), { ink: '#3a2a18', inkW: 0.45 }));
      for (const y of [0.06, 0.24]) { const hp = mk(K3D.geo('ohd-bhoop', () => new T.TorusGeometry(0.16, 0.012, 4, 14).rotateX(Math.PI / 2)), toon('#4a4440'), { ink: false }); hp.position.y = y; hp.scale.setScalar(y > 0.1 ? 1.03 : 0.93); b.add(hp); }
      const w = new T.Mesh(K3D.geo('ohd-bucketWater', () => new T.CircleGeometry(0.16, 12).rotateX(-Math.PI / 2)), toon('#5e7a6a')); w.position.y = 0.24; b.add(w);
      const hd = mk(new T.TorusGeometry(0.17, 0.01, 4, 12, Math.PI), toon('#4a4440'), { ink: false }); hd.position.y = 0.3; hd.rotation.set(0, 0, 0.5); b.add(hd); };
    const oar = (x, z, rot, lean) => { const o = new T.Group(); o.position.set(x, P, z); o.rotation.set(lean, rot, 0); g.add(o); const sh = mk(K3D.geo('ohd-oarS', () => new T.CylinderGeometry(0.025, 0.03, 2.0, 6).translate(0, 1.0, 0)), toon('#8a6a44')); o.add(sh); const bl = mk(K3D.geo('ohd-oarB', () => new T.BoxGeometry(0.2, 0.55, 0.03).translate(0, 0.28, 0)), M('oarB', () => K3D.toon('#b8946a', { map: H.woodTex() }))); o.add(bl); };
    coil(3.3, 3.0); coil(-6.9, 3.4, 0.26, 3); coil(6.5, -0.2, 0.3, 4);
    basket(4.2, 4.4); basket(2.6, 5.7); basket(-2.5, 5.35, false); basket(5.3, 2.7);
    mat(-3.3, 2.0, 0.15);
    bucket(-4.4, 0.95); bucket(5.0, 0.4);
    oar(1.3, 6.18, 0.05, -0.32); oar(1.62, 6.2, -0.1, -0.3); oar(-1.9, 6.18, 0.2, -0.36);
    // eel traps stacked on the east deck
    for (const [x, z, y, r] of [[6.7, 2.8, 0.22, 0.4], [6.3, 3.1, 0.22, 0.2], [6.5, 2.95, 0.6, 0.3]]) trap(g, x, P + y - 0.1, z, r, 0.55);
    // a net heaped on the deck edge, a float or two in it
    { const n = new T.Group(); n.position.set(-5.4, P, 0.9); g.add(n);
      for (let i = 0; i < 6; i++) { const b = mk(O.leafBlob(i % 4), M('netHeap', () => K3D.toon('#8a7a5a', { map: K3D.paint('ohd-netTex', 128, 128, (c, w, h) => { c.fillStyle = '#9a8a66'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(50,40,24,0.75)'; c.lineWidth = 2; for (let k = -w; k < w * 2; k += 12) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke(); c.beginPath(); c.moveTo(k, h); c.lineTo(k + h, 0); c.stroke(); } }, { repeat: true }) })), { ink: '#4a3a24', inkW: 0.4 }); b.scale.set(rr(0.35, 0.5), rr(0.12, 0.2), rr(0.3, 0.45)); b.position.set(rr(-0.4, 0.4), 0.04, rr(-0.3, 0.3)); n.add(b); }
      for (let i = 0; i < 3; i++) { const f = mk(K3D.geo('ohd-nfloat', () => new T.SphereGeometry(0.08, 8, 6)), toon(i % 2 ? '#e0c890' : '#c86a4a'), { ink: INK, inkW: 0.4 }); f.position.set(rr(-0.4, 0.4), 0.2, rr(-0.3, 0.3)); n.add(f); } }
    // wet patches where the buckets slopped, and loose straw blown over the boards
    { const wet = M('deckWet', () => { const m = K3D.toon('#3a2a18', { transparent: true, opacity: 0.32, depthWrite: false }); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; });
      for (const [x, z, s2] of [[-4.0, 1.4, 0.7], [4.6, 0.9, 0.55], [-1.6, 5.2, 0.45], [2.2, 4.4, 0.35], [6.0, 2.0, 0.5]]) { const w = new T.Mesh(K3D.geo('ohd-wet', () => { const c = new T.CircleGeometry(1, 14); const a2 = c.attributes.position; for (let i = 1; i < a2.count; i++) { const k = 0.75 + 0.25 * Math.sin(i * 2.7) + 0.12 * Math.sin(i * 5.1); a2.setXY(i, a2.getX(i) * k, a2.getY(i) * k); } return c.rotateX(-Math.PI / 2); }), wet); w.position.set(x, P + 0.004, z); w.scale.set(s2, 1, s2 * rr(0.6, 0.9)); w.rotation.y = rnd() * 6; w.renderOrder = 2; g.add(w); }
      const straw = toon('#d8c080');
      for (let i = 0; i < 70; i++) { const x = rr(-6.5, 7.5), z = rr(-0.2, 6.0); if ((Math.abs(x) < 1.4 && z < 4.6) || !H.walkable(x, z, -0.1)) continue; const st2 = new T.Mesh(K3D.geo('ohd-straw2', () => new T.CylinderGeometry(0.008, 0.008, 0.36, 3).rotateZ(Math.PI / 2)), straw); st2.position.set(x, P + 0.012, z); st2.rotation.y = rnd() * 6; st2.scale.x = rr(0.5, 1.4); g.add(st2); } }
    // the boards themselves: wet dark ones at the water's edge, moss in the cracks along the sides
    for (const sd of H.solidsAll.filter(q => q.id === 'deck' || q.id === 'deckW' || q.id === 'deckE')) {
      const cs = Math.cos(sd.rot || 0), sn = Math.sin(sd.rot || 0);
      for (let i = 0; i < 26; i++) { const side = rnd() < 0.5 ? -1 : 1, along = rnd() < 0.5, lx = along ? rr(-0.5, 0.5) * sd.w : side * (sd.w / 2 - rr(0.05, 0.25)), lz = along ? side * (sd.d / 2 - rr(0.05, 0.25)) : rr(-0.5, 0.5) * sd.d;
        const x = sd.x + lx * cs + lz * sn, z = sd.z - lx * sn + lz * cs; if (Math.abs(x) < 1.6 && z < 1.2) continue;
        const m = mk(O.leafBlob(Math.floor(rnd() * 4)), toon(mossCol()), { ink: '#2f3a1e', inkW: 0.3 }); m.scale.set(rr(0.1, 0.22), rr(0.03, 0.06), rr(0.1, 0.22)); m.position.set(x, P + 0.005, z); g.add(m); }
    }
  }

  // dead reed stems and leaves floating by the way, a few bubbles of marsh gas
  function floaters(K) {
    const list = [];
    for (let i = 0; i < 900; i++) { const s = rr(0, HM.roadLen), [x, z] = HM.beside(s, (rnd() < 0.5 ? -1 : 1) * rr(HM.ROAD_W / 2 + 0.15, 5)); if (H.walkable(x, z, 0.2) || H.inArena(x, z, 0.2)) continue; list.push([x, z]); }
    const im = new T.InstancedMesh(K3D.geo('ohd-straw', () => new T.CylinderGeometry(0.012, 0.014, 1, 4).rotateZ(Math.PI / 2)), toon('#b8a068'), list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color();
    list.forEach(([x, z], i) => { q.setFromAxisAngle(V(0, 1, 0), rnd() * 6.28); m4.compose(V(x, WY + 0.012, z), q, V(rr(0.4, 1.3), 1, 1)); im.setMatrixAt(i, m4); col.setRGB(rr(0.75, 1.1), rr(0.75, 1.05), rr(0.7, 0.95)); im.setColorAt(i, col); });
    im.receiveShadow = true; im.userData.live = true; K.add(im);
    return list.length;
  }

  /* ======================= build and update ======================= */
  function build(K, st, sc) {
    SC = sc; H = sc.H; taken = []; PROPS = []; OPENED = new Set();
    PL = { reed: [], cattail: [], sedge: [], iris: [], dry: [], loose: [], papyrus: [], grass: [], horse: [], marigold: [] };
    O.seed(4471);
    const D = { gasT: 2 };
    const g = H.stat;
    // what is already standing out there (clearing columns, the temple's back wall, the goddess, the gable in the mud)
    for (const [x, z, r] of [[7.5, -79.5, 0.8], [-8.8, -88.5, 0.8], [6.4, -91.2, 0.8], [-2.5, -74.4, 0.8], [TP.x - 0.5, TP.z - TP.r - 4.2, 6.2], [TP.x - 19, TP.z + 3, 4.2], [22.8, -110.4, 4.2], [-1.4, -33.4, 2.6]]) claim(x, z, r);
    for (const f of HM.feat.ropes) claim(f.x, f.z, 1.2);
    clearingDress(g);
    templeDress(g, D);
    marsh(K, g, D);
    farLand(K, D);
    // the tussocks
    { const m4 = new T.Matrix4(), q = new T.Quaternion(), up = V(0, 1, 0), col = new T.Color();
      D.tuss.forEach((ls, k) => { if (!ls.length) return; const im = new T.InstancedMesh(tussGeo(k), D.tussM, ls.length); ls.forEach(([x, z, sc2, h], i) => { q.setFromAxisAngle(up, rnd() * 6.28); m4.compose(V(x, WY - 0.02, z), q, V(sc2 * rr(0.9, 1.2), h, sc2)); im.setMatrixAt(i, m4); col.setRGB(0.9 + rnd() * 0.2, 0.9 + rnd() * 0.15, 0.85 + rnd() * 0.15); im.setColorAt(i, col); }); im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.live = true; K.add(im); }); }
    D.plantCount = plantsOut(K);
    D.props = PROPS;
    D.opened = openReeds(sc);
    deckDress(g);
    arenaPolish(g);
    D.floaters = floaters(K);
    bedMask(D);
    D.weathered = weatherStone(K);
    return D;
  }
  function update(D, st, dt, t, K) {
    if (!D) return;
    const cq = K.camera.quaternion;
    for (const c of D.smoke) for (const s of c.sp) {
      const k = (t * 0.022 + s.ph) % 1, sz = 6 + k * 18;
      s.m.position.set(c.x + k * 16, c.y + k * 42, c.z); s.m.scale.set(sz, sz * 0.7, 1); s.m.quaternion.copy(cq);
      s.m.material.opacity = 0.34 * Math.sin(k * Math.PI);
    }
    if (D.fall) D.fall.map.offset.y = (D.fall.map.offset.y + dt * 0.45) % 1;
    if (D.fallMist) { D.fallMist.quaternion.copy(cq); D.fallMist.material.opacity = 0.45 + Math.sin(t * 0.7) * 0.1; }
    for (const b of D.boats) { b.g.position.x = b.x + Math.sin(t * 0.04 + b.ph) * 7; b.g.position.y = WY + Math.sin(t * 1.1 + b.ph) * 0.06; b.g.rotation.z = Math.sin(t * 0.9 + b.ph) * 0.05; }
    for (const b of D.birds) {
      const a = t * b.w + b.ph;
      b.g.position.set(b.cx + Math.cos(a) * b.rad, b.cy + Math.sin(t * 0.3 + b.ph) * 3, b.cz + Math.sin(a) * b.rad);
      b.g.rotation.set(0, -a + (b.w > 0 ? Math.PI : 0), (b.w > 0 ? 1 : -1) * 0.35, 'YXZ');
      const flap = ((t + b.ph * 3) % 9) < 1.4 ? Math.sin(t * 9) * 0.5 : 0.08;
      b.wl.rotation.z = flap; b.wr.rotation.z = -flap;
    }
    // marsh gas: now and then a ring of bubbles on open water ahead of the pair
    D.gasT -= dt;
    if (D.gasT < 0 && SC.ring) {
      D.gasT = 1.6 + Math.random() * 2.6;
      const p = G.players[0].b3;
      for (let i = 0; i < 6; i++) { const x = p.x + (Math.random() - 0.5) * 30, z = p.z - 4 - Math.random() * 22; if (!H.walkable(x, z, 0.6) && !H.inArena(x, z, 0.6)) { SC.ring(x, z, 0.35); break; } }
    }
  }

  // why a spot is not free (for the tools)
  function why(x, z, r = 0.5, o = {}) {
    const w = [];
    if (inKeep(x, z, r)) w.push('keep'); if (H.walkable(x, z, r + 0.35)) w.push('walk');
    if (o.arena) { if (Math.hypot(x - CL.x, z - CL.z) < CL.r + 0.7 + r || Math.hypot(x - TP.x, z - TP.z) < TP.r + 1.1 + r) w.push('arena'); } else if (H.inArena(x, z, r + 0.5)) w.push('inArena');
    if (HM.roadNear(x, z).d < (o.road != null ? o.road : 3.2) + r) w.push('road');
    for (const h of SC.huts) if (Math.hypot(h.position.x - x, h.position.z - z) < 3.4 + r) w.push('hut');
    for (const [rx, rz] of HM.rise) if (Math.hypot(rx - x, rz - z) < 2.2 + r) w.push('rise');
    for (const A of Object.values(HM.arenas)) if (Math.hypot(x - A.body.x, z - A.body.z) < A.body.r + 4 + r) w.push('body');
    for (const q of taken) if (Math.hypot(x - q[0], z - q[1]) < q[2] + r) w.push('taken:' + q.join(','));
    return w;
  }
  return { build, update, KEEP, why };
})();
