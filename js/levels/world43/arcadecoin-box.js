/* Pip & Bo - 43-1 Coin Drop: THE COIN BOX (stretch 4) and the START finish. Loaded on demand with the 3D kit.
   Display only.

   The biggest space in the level: the machine's coin box, a steel bin as big as a cathedral, heaped with thousands of
   coins. The heroes land on the slope (an avalanche of coins tumbles down beside them) and surf down a ridge of the
   pile to the START button at the bottom.
   THREE LAYERS in every shot:
     NEAR   the pile under the chute (mounds of coins that hug the slope, so the chute never floats), loose and
            standing coins, the creatures who live on the pile, their lamps
     MIDDLE the stories on the mounds, giant coins stuck in the pile on their edges, coin rolls in paper, stacks
            like towers, things lost in the machine (a button, a hair clip, a pencil, a paper clip)
     FAR    THE COIN MOUNTAIN (the stretch's landmark, seen from the landing and passed close round its flank) under
            THE SCREEN, the back of the game's picture glowing above like an aurora; the bin's steel walls with their
            stencils, the coin counter that clicks up as the heroes collect, the coin spout pouring from the ceiling,
            shafts of light through the vents
   THE STORIES:
     1  the miners: a mine in the side of a mound, a cart of coins on rails, head lamps, a pick swinging
     2  the sledders: creatures sledding down a coin slope on little coins, a rope tow taking them back up
     3  the coin snowman: three stacked balls of coins, a bottle-cap hat, two builders adding the last coins
     4  the coin pool and its lifeguard: creatures diving and swimming in a pit of coins, a lifeguard on a tall chair
     5  lost and found: a desk under a sign, odd things the machine swallowed, a clerk stamping tickets
     6  the metal detector: a creature sweeping it over the pile, beeping, its friend digging where it beeps
     7  the counting house: a little office of coin stacks, creatures counting and stacking towers
     8  the campfire: creatures round a warm LED "fire", a ticket tent, one telling a story with big arm waves
     9  the welcome crowd at START: grandstands either side of the button, banners, confetti cannons for the finish
     and NIB on a coin stack by the button, finally cheering
   THE FINISH: the button sinks with a clunk; rings of lights race out from it across the pile and up the walls; the
   screen above warms up from a line to the full picture of the next game (COMET CARNIVAL, a made-up pinball table);
   the camera lifts to it (ARCADECOIN_BOX.finishShot).

   ARCADECOIN_BOX.build(K, sc) -> BX;  ARCADECOIN_BOX.update(K, BX, st, dt);  ARCADECOIN_BOX.finishShot(BX, st). */
'use strict';

const ARCADECOIN_BOX = (function () {
  const T = K3D.T, PR = ARCADECOIN_ROUTE, R = PR.R, L = PR.lists, A = PR.at, LIFE = ARCADECOIN_LIFE;
  const INK = '#120d14';
  const hot = (c, k) => new T.Color(c).multiplyScalar(k);
  const vv = a => new T.Vector3(a[0], a[1], a[2]);
  const W = PR.w;
  let rnd = ARCADE.rnd;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const toon = (col, o) => ARCADE.toonM(col, o);
  const mk = (geo, mat, inkW = 0.6) => K3D.mesh(geo, mat, { ink: INK, inkW });
  const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  // the bin: steel walls, a floor of coins far below, the ceiling (the underside of the picture tube's shelf)
  const X0 = -112, X1 = 182, Z0 = 40, Z1 = 470, FLOOR = -392, CEIL = -150;
  const KS = 0.9; // the pile's slope (rise over run)
  // THE SCREEN: the inside of the game's picture, high over the coin mountain, tilted down toward the button
  const SCR = { c: new T.Vector3(66, -190, 300), w: 150, h: 108 }; // (low enough that its tilted top clears the ceiling)
  const MOUNT = new T.Vector3(112, FLOOR, 282);

  /* ---------- textures ---------- */
  const pileTex = () => K3D.paint('bx-pile', 512, 512, (c, w, h) => {
    c.fillStyle = '#6a4a18'; c.fillRect(0, 0, w, h);
    let s = 9; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, rr = 7 + r() * 13, k = r(), col = k < 0.66 ? ['#e8b84a', '#d8a83a', '#f0c860', '#c8982e'][Math.floor(r() * 4)] : k < 0.88 ? ['#c8ccd4', '#b0b4bc', '#dcdfe6'][Math.floor(r() * 3)] : ['#c87a48', '#b0683a'][Math.floor(r() * 2)];
      const sq = 0.45 + r() * 0.55, a = r() * 3.14;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        c.save(); c.translate(x + ox, y + oy); c.rotate(a); c.scale(1, sq);
        c.fillStyle = 'rgba(30,18,4,0.55)'; c.beginPath(); c.arc(1.5, 2.5, rr, 0, 7); c.fill();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, rr, 0, 7); c.fill();
        c.strokeStyle = 'rgba(80,50,10,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, rr * 0.78, 0, 7); c.stroke();
        c.fillStyle = 'rgba(255,250,220,0.35)'; c.beginPath(); c.arc(-rr * 0.3, -rr * 0.3, rr * 0.35, 0, 7); c.fill();
        c.restore();
      }
    }
  }, { repeat: true });
  const steelTex = () => K3D.paint('bx-steel', 256, 256, (c, w, h) => {
    c.fillStyle = '#5a5e68'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3a3e48'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#8a8e98'; for (let k = 0; k < 16; k++) { c.beginPath(); c.arc(10 + k * 15.6, 10, 2.6, 0, 7); c.fill(); c.beginPath(); c.arc(10 + k * 15.6, h - 10, 2.6, 0, 7); c.fill(); }
    for (let k = 0; k < 30; k++) { c.fillStyle = 'rgba(30,20,10,' + (0.05 + Math.random() * 0.12) + ')'; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 10 + Math.random() * 60); }
  }, { repeat: true });
  const stencil = (key, lines, wpx = 1024, hpx = 256) => K3D.paint('bx-sten|' + key, wpx, hpx, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(232,200,80,0.85)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach(([t, px], i) => { c.font = 'bold ' + px + 'px monospace'; c.fillText(t, w / 2, h * (lines.length === 1 ? 0.5 : 0.3 + i * 0.42)); });
  });
  // the next game's picture: COMET CARNIVAL, a made-up pinball table seen from above (all drawn here)
  const tableTex = () => K3D.paint('bx-comet2', 1024, 740, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a3a'); g.addColorStop(1, '#2a0a4a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const [x, y, r, col] of [[180, 260, 220, 'rgba(255,90,214,0.10)'], [860, 420, 260, 'rgba(74,232,255,0.09)'], [520, 640, 200, 'rgba(255,226,74,0.06)']]) { const ng = c.createRadialGradient(x, y, 0, x, y, r); ng.addColorStop(0, col); ng.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ng; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 220; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + Math.random() * 0.7) + ')'; const z = Math.random() < 0.1 ? 3 : 2; c.fillRect(Math.random() * w, Math.random() * h, z, z); }
    // the score strip and the title
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 30px monospace'; c.fillStyle = '#ff8a3a'; c.fillText('1UP  00', 140, 34); c.fillStyle = '#4ae8ff'; c.fillText('2UP  00', w - 140, 34); c.fillStyle = '#ffffff'; c.fillText('HI-SCORE  43000', w / 2, 34);
    c.font = 'bold 78px monospace'; c.fillStyle = '#5a2a0a'; c.fillText('COMET CARNIVAL', w / 2 + 5, 104 + 5); c.fillStyle = '#ffe24a'; c.fillText('COMET CARNIVAL', w / 2, 104);
    // the table: a rounded playfield with lanes, bumpers, a ramp, slingshots, flippers and the plunger lane
    c.save(); c.translate(w / 2, h / 2 + 62); c.scale(0.86, 0.86);
    const field = () => { c.beginPath(); c.moveTo(-230, 300); c.lineTo(-260, -150); c.quadraticCurveTo(-260, -300, 0, -310); c.quadraticCurveTo(260, -300, 260, -150); c.lineTo(230, 300); c.closePath(); };
    const fg = c.createLinearGradient(0, -310, 0, 300); fg.addColorStop(0, '#2a4aa8'); fg.addColorStop(1, '#122a6a'); c.fillStyle = fg; field(); c.fill();
    c.strokeStyle = '#ffe24a'; c.lineWidth = 8; field(); c.stroke();
    for (let k = 0; k < 26; k++) { const a = k / 25, x = -250 + a * 500, y = -150 - Math.sin(a * Math.PI) * 140; c.fillStyle = k % 2 ? '#ffe24a' : '#ff5ad6'; c.beginPath(); c.arc(x * 0.93, y + 22, 5, 0, 7); c.fill(); }
    // the ramp (a ribbon on the left) and the plunger lane on the right
    c.strokeStyle = 'rgba(200,230,255,0.8)'; c.lineWidth = 16; c.beginPath(); c.moveTo(-200, 120); c.bezierCurveTo(-260, -60, -150, -220, -40, -200); c.stroke();
    c.strokeStyle = 'rgba(40,60,120,0.9)'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = '#ffe24a'; c.lineWidth = 5; c.beginPath(); c.moveTo(215, 300); c.lineTo(235, -120); c.stroke();
    c.fillStyle = '#e8ecf4'; c.beginPath(); c.arc(240, 250, 12, 0, 7); c.fill(); c.fillStyle = '#ff5a4a'; c.fillRect(232, 266, 16, 34);
    // the comet streaking across the top, its tail of sparks
    const cg = c.createLinearGradient(-200, -200, 120, -250); cg.addColorStop(0, 'rgba(255,140,60,0)'); cg.addColorStop(1, 'rgba(255,230,120,0.95)'); c.strokeStyle = cg; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(-200, -190); c.quadraticCurveTo(-40, -270, 140, -250); c.stroke();
    for (let k = 0; k < 14; k++) { c.fillStyle = 'rgba(255,220,120,' + (0.2 + k / 20) + ')'; c.beginPath(); c.arc(-180 + k * 22, -200 - Math.sin(k * 0.4) * 40 + (k % 3) * 8, 3 + (k % 2), 0, 7); c.fill(); }
    c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(140, -250, 24, 0, 7); c.fill();
    // bumpers with their rings and caps
    for (const [x, y, col] of [[-90, -80, '#ff5ad6'], [90, -80, '#4ae8ff'], [0, 0, '#5aff8a']]) {
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(x + 6, y + 8, 46, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(x, y, 42, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.stroke();
      c.fillStyle = '#e8ecf4'; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x - 4, y - 4, 6, 0, 7); c.fill();
    }
    // lanes, star roll-overs and the target bank
    c.strokeStyle = '#ffe24a'; c.lineWidth = 6; for (const x of [-160, -110, 110, 160]) { c.beginPath(); c.moveTo(x, -220); c.lineTo(x, -150); c.stroke(); }
    for (const x of [-135, 135]) { c.fillStyle = '#ffffff'; c.font = 'bold 26px monospace'; c.fillText('★', x, -186); }
    for (let k = 0; k < 5; k++) { c.fillStyle = ['#ff5a4a', '#ffe24a', '#5aff8a', '#4ae8ff', '#ff5ad6'][k]; c.fillRect(-120 + k * 50, 90, 30, 14); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-120 + k * 50, 90, 30, 4); }
    // slingshots, in- and out-lanes, the flippers and the ball
    for (const sd of [-1, 1]) { c.fillStyle = sd < 0 ? '#ff8a3a' : '#4ae8ff'; c.beginPath(); c.moveTo(sd * 170, 120); c.lineTo(sd * 170, 200); c.lineTo(sd * 110, 215); c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = '#ffe24a'; c.lineWidth = 5; c.beginPath(); c.moveTo(sd * 200, 110); c.lineTo(sd * 200, 230); c.lineTo(sd * 100, 250); c.stroke(); }
    c.fillStyle = '#ffffff'; c.save(); c.translate(-90, 240); c.rotate(0.45); c.fillRect(0, -10, 90, 20); c.restore(); c.save(); c.translate(90, 240); c.rotate(Math.PI - 0.45); c.fillRect(0, -10, 90, 20); c.restore();
    c.fillStyle = '#e8ecf4'; c.beginPath(); c.arc(30, 150, 13, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(26, 146, 4, 0, 7); c.fill();
    c.restore();
    c.fillStyle = '#ffffff'; c.font = 'bold 34px monospace'; c.fillText('PLAYER 1  ·  PLAYER 2  ·  READY!', w / 2, h - 26);
  });
  // the idle screen: a deep blue glow with soft bands of colour drifting in it (the aurora's source)
  const idleTex = () => K3D.paint('bx-idle', 256, 192, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#2a3a8a'); g.addColorStop(1, '#0a0a2a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(160,200,255,0.06)'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    c.fillStyle = 'rgba(220,230,255,0.5)'; c.font = 'bold 20px monospace'; c.textAlign = 'center'; c.fillText('INSERT COIN', w / 2, h / 2 + 7);
  });

  /* ---------- the pile under and round the chute ---------- */
  let RS = [];
  const routeSamples = () => { RS = []; for (let s = A.land3 - 6; s < PR.len; s += 3) { const f = R.at(s); RS.push({ s, x: f.p[0], y: f.p[1], z: f.p[2], w: W(s) }); } };
  // the highest a mound centred at (x, z) may peak so its slope stays under the chute everywhere (and under its banks)
  const peakAt = (x, z) => { let m = CEIL; for (const q of RS) { const d = Math.hypot(q.x - x, q.z - z); m = Math.min(m, q.y - 2.2 + KS * Math.max(0, d - q.w - 5)); } return m; };
  let MOUNDS = [];
  // the stories' terraces: a flat shelf of coins a little below the chute for each story, so none is ever buried; the
  // other mounds are kept below a terrace's top across it (the chute's own ridge and the mountain are kept as they are)
  let PADS = [], CLAMPS = [];
  const onPad = (x, z, m = 0) => PADS.some(q => Math.hypot(q.x - x, q.z - z) < q.r + m);
  const SPOTS = () => ({ miners: [A.box + 34, -1, 12], sledders: [A.ridge1 + 6, 1, 16, 3.5], snowman: [A.ck8 + 8, -1, 13], pool: [A.rows4 + 26, 1, 13], lostfound: [A.roll2 - 8, -1, 12],
    detector: [A.ck9 + 6, 1, 11], counting: [A.ridge2 + 20, -1, 13], campfire: [A.rows5 + 10, 1, 12] });
  // (each terrace sits just below the chute, and the pile between it and the chute is kept lower still, so the riders
  // see every story as they pass)
  const makePads = () => {
    PADS = []; CLAMPS = []; const sp = SPOTS();
    for (const k in sp) {
      const [s0, side, d, low = 0] = sp[k], f = R.at(s0), D = W(s0) + d, q = { k, x: f.p[0] + f.br[0] * side * D, z: f.p[2] + f.br[2] * side * D, y: f.p[1] - 1.5 - low, r: 9 };
      PADS.push(q); CLAMPS.push(q);
      for (const t of [0.3, 0.5, 0.7]) if ((1 - t) * D > W(s0) + 3) CLAMPS.push({ x: q.x + (f.p[0] - q.x) * t, z: q.z + (f.p[2] - q.z) * t, y: q.y + 0.4 + t, r: 5 });
    }
  };
  // the pile's height at (x, z): the highest mound there, or the floor
  const pileY = (x, z) => { let y = FLOOR; for (const m of MOUNDS) { const d = Math.hypot(m.x - x, m.z - z); if (d < m.r) y = Math.max(y, m.top - (m.top - FLOOR) * Math.pow(d / m.r, m.p)); } return y; };
  function mound(BX, root, x, z, top, o = {}) {
    // (kept below every terrace it reaches)
    if (!o.keep) for (const q of CLAMPS) {
      const dmin = Math.max(0, Math.hypot(q.x - x, q.z - z) - q.r);
      for (let it = 0; it < 200; it++) { const h2 = top - FLOOR, r2 = o.r || h2 / KS; if (h2 < 2 || top - h2 * Math.pow(Math.min(1, dmin / r2), o.p || 1.0) <= q.y + 0.2) break; top -= 1; }
    }
    const hgt = top - FLOOR; if (hgt < 2) return null;
    const r = o.r || hgt / KS, p = o.p || 1.0, seg = 40, rings = 14, pts = [];
    for (let i = 0; i <= rings; i++) { const u = i / rings; pts.push(new T.Vector2(Math.max(0.01, r * u), hgt * (1 - Math.pow(u, p)))); }
    pts.reverse();
    const geo = new T.LatheGeometry(pts, seg);
    // lumpy: push the surface in and out a little, more on the lower slopes
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i), rr = Math.hypot(px, pz), n = (Math.sin(px * 0.21 + pz * 0.17) * 0.5 + Math.sin(px * 0.07 - pz * 0.11 + x) * 1.2) * (o.flatTop ? Math.min(1, Math.max(0, (rr - 9) / 6)) : 1); const k = rr > 0.5 ? 1 + n * 0.012 : 1; pos.setXYZ(i, px * k, py + n * 0.6 * Math.min(1, rr / 6), pz * k); uv.setXY(i, (px + x) / 14, (pz + z) / 14); }
    geo.computeVertexNormals();
    const m = mk(geo, BX.pileM, 0); m.position.set(x, FLOOR, z); root.add(m);
    const md = { x, z, top, r, p }; MOUNDS.push(md); return md;
  }

  /* ---------- the bin, the screen, the far things ---------- */
  function bin(BX, root, sc) {
    const st = steelTex().clone(); st.needsUpdate = true; st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(12, 6);
    const wallM = toon('#ffffff', { map: st, emissive: '#1a1c24', emissiveIntensity: 0.6 });
    const wall = (w, h, p, yaw) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), wallM); m.position.copy(p); m.rotation.y = yaw; root.add(m); return m; };
    const H = CEIL - FLOOR, MY = (CEIL + FLOOR) / 2;
    wall(Z1 - Z0, H, new T.Vector3(X0, MY, (Z0 + Z1) / 2), Math.PI / 2);
    wall(Z1 - Z0, H, new T.Vector3(X1, MY, (Z0 + Z1) / 2), -Math.PI / 2);
    wall(X1 - X0, H, new T.Vector3((X0 + X1) / 2, MY, Z1), Math.PI);
    wall(X1 - X0, CEIL - (-228) > 0 ? -228 - FLOOR : H, new T.Vector3((X0 + X1) / 2, (FLOOR + -228) / 2, Z0), 0);
    // the ceiling: the shelf the picture tube stands on, with vents
    const ceil = new T.Mesh(new T.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(Math.PI / 2), wallM); ceil.position.set((X0 + X1) / 2, CEIL, (Z0 + Z1) / 2); root.add(ceil);
    // the corner posts and the girders round the top, the seams
    for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) { const p = mk(new T.BoxGeometry(6, H, 6), toon('#4a4e58', { map: ARCADE.grimeTex() }), 1); p.position.set(x, MY, z); root.add(p); }
    for (let y = FLOOR + 40; y < CEIL; y += 60) for (const [a, b, c2, d] of [[X0 + 1, Z0, X0 + 1, Z1], [X1 - 1, Z0, X1 - 1, Z1], [X0, Z1 - 1, X1, Z1 - 1]]) { const len = Math.hypot(c2 - a, d - b), g = mk(K3D.geo('bx-seam', () => new T.BoxGeometry(1, 1, 1)), toon('#4a4e58'), 0.4); g.scale.set(1.6, 1.2, len); g.position.set((a + c2) / 2, y, (b + d) / 2); g.lookAt(c2, y, d); root.add(g); }
    // stencils on the walls
    const sten = (key, lines, w, h, p, yaw) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), toon('#ffffff', { map: stencil(key, lines), transparent: true, depthWrite: false })); m.position.copy(p); m.rotation.y = yaw; root.add(m); };
    sten('box', [['COIN BOX', 150], ['CAPACITY 999,999', 70]], 120, 30, new T.Vector3(X0 + 0.6, -250, 250), Math.PI / 2);
    sten('empty', [['EMPTY WEEKLY', 120], ['DO NOT STAND ON COINS', 56]], 110, 28, new T.Vector3(X1 - 0.6, -300, 200), -Math.PI / 2);
    sten('front', [['NO. 43', 160], ['ARCADEMADE WORKS', 60]], 90, 26, new T.Vector3(10, -280, Z1 - 0.6), Math.PI);
    // THE COIN COUNTER on the left wall: a big mechanical counter that clicks up as the heroes collect
    {
      const g = new T.Group(); g.position.set(X0 + 2, -262, 150); g.rotation.y = Math.PI / 2; root.add(g);
      const box = mk(new T.BoxGeometry(44, 14, 4), toon('#2a2a32', { map: ARCADE.grimeTex() }), 1); g.add(box);
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const face = new T.Mesh(new T.PlaneGeometry(38, 9.5), K3D.flat(hot('#ffffff', 0.85), { map: tex })); face.position.z = 2.05; g.add(face);
      const lab = new T.Mesh(new T.PlaneGeometry(30, 3.6), toon('#ffffff', { map: stencil('ctr', [['COINS COUNTED', 120]], 1024, 128), transparent: true })); lab.position.set(0, 9.2, 0.6); g.add(lab);
      BX.counter = { cv, tex, n: -1 };
      sc.lamps.add(g.localToWorld(new T.Vector3(0, 0, 12)), '#ffe8c8', 2.0, 40);
    }
    // THE COIN SPOUT: the end of the coin mech's chute in the ceiling, pouring a stream of coins onto a mound
    {
      const p = new T.Vector3(-40, CEIL, 220);
      const fun = mk(new T.CylinderGeometry(9, 4, 12, 24, 1, true), toon('#8a8e98', { map: ARCADE.brassTex('#8a8e98'), side: T.DoubleSide }), 0.8); fun.position.copy(p).add(new T.Vector3(0, -6, 0)); root.add(fun);
      const lip = mk(new T.TorusGeometry(4, 0.5, 8, 24).rotateX(Math.PI / 2), toon('#c8ccd4'), 0.4); lip.position.copy(p).add(new T.Vector3(0, -12, 0)); root.add(lip);
      BX.spout = { p: p.clone().add(new T.Vector3(0, -12, 0)), n: 50 };
      BX.spoutM = new T.InstancedMesh(K3D.geo('bx-coin', () => new T.CylinderGeometry(1, 1, 0.14, 18)), BX.coinM, BX.spout.n); BX.spoutM.userData.live = true; BX.spoutM.frustumCulled = false; root.add(BX.spoutM);
      BX.spout.seeds = Array.from({ length: BX.spout.n }, () => [rnd(), (rnd() - 0.5) * 3, (rnd() - 0.5) * 3, 0.6 + rnd() * 0.8]);
      const c = new T.Color(); for (let i = 0; i < BX.spout.n; i++) BX.spoutM.setColorAt(i, c.set(pick(['#f0c860', '#e8b84a', '#d8dce4', '#c87a48'])));
    }
    // shafts of light through the vents onto the pile (faint)
    for (const [x, z] of [[-60, 120], [20, 180], [130, 120], [-20, 360], [150, 400]]) { sc.B.add(x, CEIL - 0.5, z, '#fff4dc', { size: 0.5, speed: 0 }); ARCADE.shaft(BX.K, [x, CEIL, z], [x + 10, FLOOR + 60, z + 14], 7, '#ffe8c0', 0.05); }
    // lamps in cages up the walls, the bin's few working lights
    for (let k = 0; k < 22; k++) { const side = k % 3, u = rnd(); const p = side === 0 ? new T.Vector3(X0 + 1.4, -330 + rnd() * 140, Z0 + 20 + u * (Z1 - Z0 - 40)) : side === 1 ? new T.Vector3(X1 - 1.4, -330 + rnd() * 140, Z0 + 20 + u * (Z1 - Z0 - 40)) : new T.Vector3(X0 + 20 + u * (X1 - X0 - 40), -330 + rnd() * 140, Z1 - 1.4); sc.B.add(p.x, p.y, p.z, '#ffd8a0', { size: 0.4, speed: 0 }); sc.G.add(p.x, p.y, p.z, 5, '#ffc880', 0.08, 0); }
    // THE SCREEN: the back of the game's picture, glowing over the mountain; idle (a soft blue with INSERT COIN), then
    // the next game's picture when START is pressed
    {
      const g = new T.Group(); g.position.copy(SCR.c); root.add(g); BX.scrG = g;
      g.lookAt(new T.Vector3(48, -360, 440)); // (its face looks down toward the button)
      const frame = mk(new T.BoxGeometry(SCR.w + 10, SCR.h + 10, 4), toon('#1a1a22', { map: ARCADE.grimeTex() }), 1); frame.position.z = -2.4; g.add(frame);
      const idle = new T.Mesh(new T.PlaneGeometry(SCR.w, SCR.h), K3D.flat(hot('#ffffff', 0.55), { map: idleTex() })); idle.userData.live = true; g.add(idle); BX.idle = idle;
      const pic = new T.Mesh(new T.PlaneGeometry(SCR.w, SCR.h), K3D.flat(hot('#ffffff', 1.0), { map: tableTex(), transparent: true })); pic.position.z = 0.1; pic.scale.y = 0.004; pic.visible = false; pic.userData.live = true; g.add(pic); BX.pic = pic;
      const line = new T.Mesh(new T.PlaneGeometry(SCR.w, 1.2), K3D.flat(hot('#ffffff', 1.6), { transparent: true })); line.position.z = 0.2; line.visible = false; line.userData.live = true; g.add(line); BX.scanLine = line;
      // the tube's bell behind it (dark glass), wires, the yoke
      const bell = mk(new T.SphereGeometry(58, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), toon('#1a1c28', { emissive: '#1a2448', emissiveIntensity: 0.4 }), 0.8); bell.rotation.x = -Math.PI / 2; bell.position.z = -4; bell.scale.z = 0.55; g.add(bell);
      g.updateMatrixWorld(true);
      // the aurora: soft curtains of colour hanging under the screen, swaying (kept faint: a glow, never a haze)
      BX.aurora = [];
      const aM = (col, ph) => new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: hot(col, 0.15) }, uPh: { value: ph }, uK: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: 'uniform float uT, uPh; varying vec2 vU; void main() { vU = uv; vec3 p = position; p.z += sin(uv.x * 9.0 + uT * 0.5 + uPh) * 6.0 + sin(uv.x * 23.0 - uT * 0.8) * 1.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
        fragmentShader: 'uniform vec3 uC; uniform float uT, uPh, uK; varying vec2 vU; void main() { float band = 0.5 + 0.5 * sin(vU.x * 31.0 + uT * 0.9 + uPh * 3.0); float a = smoothstep(0.0, 0.25, vU.y) * smoothstep(1.0, 0.45, vU.y) * (0.35 + 0.65 * band); gl_FragColor = vec4(uC * a * uK, 1.0); }' });
      [['#5affc0', 0, -10], ['#7a8aff', 1.7, 0], ['#c87aff', 3.1, 10]].forEach(([col, ph, dz]) => {
        const m = new T.Mesh(new T.PlaneGeometry(SCR.w * 1.1, 34, 96, 1), aM(col, ph)); m.position.copy(SCR.c).add(new T.Vector3(0, -SCR.h * 0.42 - 20, dz)); m.rotation.y = 0.3 * ph; m.userData.live = true; m.frustumCulled = false; m.renderOrder = 5; root.add(m); BX.aurora.push(m);
      });
    }
  }

  /* ---------- the pile ---------- */
  function pile(BX, root, sc) {
    // under the chute: a mound every 9 m, as tall as it may be (so the slope rides along a ridge of coins)
    for (let s = A.land3 - 4; s < PR.len - 6; s += 9) {
      for (const lat of [0, -16, 16]) {
        const f = R.at(s), x = f.p[0] + f.br[0] * lat * (1 + rnd() * 0.4), z = f.p[2] + f.br[2] * lat * (1 + rnd() * 0.4);
        if (lat && rnd() < 0.35) continue;
        const top = peakAt(x, z); mound(BX, root, x, z, top - (lat ? rnd() * 3 : 0.4), { p: 0.9 + rnd() * 0.3, keep: !lat });
      }
    }
    // THE COIN MOUNTAIN under the screen (the landmark), and its foothills
    mound(BX, root, MOUNT.x, MOUNT.z, Math.min(peakAt(MOUNT.x, MOUNT.z), -232), { p: 1.7, r: 104, keep: true });
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + 0.4, d = 60 + rnd() * 30, x = MOUNT.x + Math.cos(a) * d, z = MOUNT.z + Math.sin(a) * d; if (x < X0 + 20 || x > X1 - 20 || z < Z0 + 20 || z > Z1 - 20) continue; mound(BX, root, x, z, Math.min(peakAt(x, z), FLOOR + 30 + rnd() * 40), { p: 1.0 }); }
    // the rest of the floor: mounds of every size out to the walls
    for (let k = 0, n = 0; k < 400 && n < 46; k++) {
      const x = X0 + 20 + rnd() * (X1 - X0 - 40), z = Z0 + 20 + rnd() * (Z1 - Z0 - 40), top = Math.min(peakAt(x, z), FLOOR + 14 + rnd() * rnd() * 110);
      if (pileY(x, z) > top - 6) continue;
      mound(BX, root, x, z, top, { p: 0.8 + rnd() * 0.5 }); n++;
    }
    // the stories' terraces (flat on top across a story, then down in a long slope)
    for (const q of PADS) mound(BX, root, q.x, q.z, q.y, { r: 45, p: 3, keep: true, flatTop: true });
    // the floor of coins between
    const ft = pileTex().clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set((X1 - X0) / 14, (Z1 - Z0) / 14);
    const fl = new T.Mesh(new T.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-Math.PI / 2), toon('#ffffff', { map: ft, emissive: '#3a2a08', emissiveIntensity: 0.35 })); fl.position.set((X0 + X1) / 2, FLOOR, (Z0 + Z1) / 2); root.add(fl);
    // coins lying on the mounds and the floor, some on their edges (instanced: gold, silver, copper)
    const nC = 2600, im = new T.InstancedMesh(K3D.geo('bx-coin', () => new T.CylinderGeometry(1, 1, 0.14, 18)), BX.coinM, nC), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color();
    let n = 0;
    for (let k = 0; k < nC * 2 && n < nC; k++) {
      const md = MOUNDS[Math.floor(rnd() * MOUNDS.length)], a = rnd() * 6.28, d = Math.sqrt(rnd()) * md.r * 0.95, x = md.x + Math.cos(a) * d, z = md.z + Math.sin(a) * d;
      if (x < X0 + 2 || x > X1 - 2 || z < Z0 + 2 || z > Z1 - 2) continue;
      if (RS.some(qq => Math.hypot(qq.x - x, qq.z - z) < qq.w + 4.5) || onPad(x, z, -1.5)) continue; // (not on the chute, nor in a story)
      const dR = Math.min(...RS.map(qq => Math.hypot(qq.x - x, qq.z - z) - qq.w)), y = pileY(x, z), r = 0.5 + rnd() * rnd() * (dR < 14 ? 0.6 : 1.6), edge = dR > 10 && rnd() < 0.18;
      e.set(edge ? Math.PI / 2 + (rnd() - 0.5) * 0.5 : (rnd() - 0.5) * 0.7, rnd() * 6.28, (rnd() - 0.5) * 0.6); q.setFromEuler(e);
      m4.compose(new T.Vector3(x, y + (edge ? r * 0.85 : 0.1), z), q, new T.Vector3(r, 1 + r * 0.3, r)); im.setMatrixAt(n, m4);
      im.setColorAt(n, c.set(pick(['#f0c860', '#e8b84a', '#d8a83a', '#f0c860', '#d8dce4', '#b8bcc4', '#c87a48'])));
      n++;
    }
    im.count = n; root.add(im);
    // giant coins stuck in the pile on their edges, coin rolls in paper wrappers, stacks like little towers
    const giant = (x, z, r, yaw, tilt) => {
      const g = new T.Group(); g.position.set(x, pileY(x, z) + r * 0.6, z); g.rotation.set(Math.PI / 2 + tilt, 0, yaw, 'YXZ'); g.rotation.y = yaw; root.add(g);
      const body = mk(new T.CylinderGeometry(r, r, r * 0.14, 40).rotateX(Math.PI / 2), BX.giantM, 0.8); g.add(body);
      const rim = mk(new T.TorusGeometry(r * 0.86, r * 0.035, 6, 40), BX.giantM, 0.3); rim.position.z = r * 0.075; g.add(rim);
      const face = new T.Mesh(new T.CircleGeometry(r * 0.8, 40), toon('#ffffff', { map: BX.faceTex })); face.position.z = r * 0.072; g.add(face);
      return g;
    };
    for (let k = 0, n2 = 0; k < 200 && n2 < 14; k++) {
      const x = X0 + 30 + rnd() * (X1 - X0 - 60), z = Z0 + 30 + rnd() * (Z1 - Z0 - 60);
      if (RS.some(qq => Math.hypot(qq.x - x, qq.z - z) < qq.w + 12) || onPad(x, z, 12)) continue;
      giant(x, z, 4 + rnd() * 6, rnd() * 6.28, (rnd() - 0.5) * 0.5); n2++;
    }
    const rollM = toon('#ffffff', { map: K3D.paint('bx-wrap', 128, 64, (c2, w, h) => { c2.fillStyle = '#d8c8a0'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#c83a2a'; c2.fillRect(0, 10, w, 8); c2.fillRect(0, h - 18, w, 8); c2.fillStyle = '#3a2a1a'; c2.font = 'bold 18px monospace'; c2.fillText('50 COINS', 18, 40); }) });
    for (let k = 0, n3 = 0; k < 300 && n3 < 18; k++) {
      const md = MOUNDS[Math.floor(rnd() * MOUNDS.length)], a = rnd() * 6.28, d = rnd() * md.r * 0.8, x = md.x + Math.cos(a) * d, z = md.z + Math.sin(a) * d;
      if (RS.some(qq => Math.hypot(qq.x - x, qq.z - z) < qq.w + 7) || onPad(x, z, 4)) continue;
      const rl = mk(K3D.geo('bx-roll', () => new T.CylinderGeometry(1.1, 1.1, 7, 18).rotateZ(Math.PI / 2)), rollM, 0.5); rl.position.set(x, pileY(x, z) + 1.0, z); rl.rotation.y = rnd() * 6.28; rl.rotation.x = (rnd() - 0.5) * 0.3; root.add(rl); n3++;
    }
    for (let k = 0, n4 = 0; k < 300 && n4 < 26; k++) {
      const x = X0 + 20 + rnd() * (X1 - X0 - 40), z = Z0 + 20 + rnd() * (Z1 - Z0 - 40);
      if (RS.some(qq => Math.hypot(qq.x - x, qq.z - z) < qq.w + 9) || onPad(x, z, 3)) continue;
      const y = pileY(x, z), hgt = 3 + Math.floor(rnd() * 12), r = 1.2 + rnd() * 0.9, col = pick(['#f0c860', '#d8dce4', '#c87a48']);
      const st2 = mk(new T.CylinderGeometry(r, r, hgt * 0.36, 20), toon(col, { map: K3D.paint('bx-stackedge', 32, 64, (c2, w, h) => { c2.fillStyle = '#ffffff'; c2.fillRect(0, 0, w, h); c2.fillStyle = 'rgba(0,0,0,0.3)'; for (let yy = 0; yy < h; yy += 4) c2.fillRect(0, yy, w, 1); }) }), 0.5); st2.position.set(x, y + hgt * 0.18, z); st2.rotation.z = (rnd() - 0.5) * 0.08; root.add(st2); n4++;
    }
    // things the machine swallowed, at hero size: a button, a hair clip, a pencil, a paper clip, a foreign coin
    for (const [kind, s0, side, d] of [['button', A.box + 20, 1, 15], ['hairclip', A.rows4 + 10, -1, 14], ['pencil', A.ridge2 + 6, 1, 16], ['clip', A.roll3 - 6, -1, 15], ['coin', A.ck9 + 14, 1, 13], ['moth', A.rows6, -1, 12]]) {
      const f = R.at(s0), x = f.p[0] + f.br[0] * side * (W(s0) + d), z = f.p[2] + f.br[2] * side * (W(s0) + d);
      const g = ARCADE.lost(BX.K, kind, { s: kind === 'pencil' ? 9 : kind === 'clip' ? 5 : 2.6 }); g.position.set(x, pileY(x, z) + 0.4, z); g.rotation.set((rnd() - 0.5) * 0.6, rnd() * 6.28, (rnd() - 0.5) * 0.6); root.add(g);
    }
  }

  /* ---------- the stories ---------- */
  // a place on the pile beside the chute at s: side, metres out from its edge; y is the pile's height there
  const besideAt = (s, side, d) => { const f = R.at(s), x = f.p[0] + f.br[0] * side * (W(s) + d), z = f.p[2] + f.br[2] * side * (W(s) + d); return new T.Vector3(x, pileY(x, z), z); };
  const faceRoute = (p, s) => { const f = R.at(s); return Math.atan2(f.p[0] - p.x, f.p[2] - p.z); };
  function stories(BX, root, sc) {
    const U = BX.ups; BX.spots = {};
    const grp = (p, yaw) => { const g = new T.Group(); g.position.copy(p); g.rotation.y = yaw; root.add(g); return g; };
    const act = (o, g, x, y, z, yaw = 0) => { const a = LIFE.actor(o); a.position.set(x, y, z); a.rotation.y = yaw; g.add(a); return a; };
    // 1 THE MINERS: a timbered mine mouth in a mound, rails out of it, a cart of coins pushed along, head lamps
    {
      const s0 = A.box + 34, p = besideAt(s0, -1, 12), g = grp(p, faceRoute(p, s0)); BX.spots.miners = g; // (for the look shots)
      const tm = toon('#7a5a3a', { map: ARCADE.grimeTex() });
      for (const sx of [-2.2, 2.2]) { const post = mk(new T.BoxGeometry(0.6, 4.4, 0.6), tm, 0.4); post.position.set(sx, 2.2, -1); g.add(post); }
      const beam = mk(new T.BoxGeometry(5.4, 0.6, 0.7), tm, 0.4); beam.position.set(0, 4.5, -1); g.add(beam);
      const mouth = new T.Mesh(new T.PlaneGeometry(3.8, 4.0), toon('#0a0806')); mouth.position.set(0, 2.1, -1.3); g.add(mouth);
      const sign = ARCADE.decal(BX.K, 'tag', 3, 0.8, { text: 'LUCKY SEAM', seed: 2 }); sign.position.set(0, 5.2, -0.9); g.add(sign);
      for (const sx of [-0.55, 0.55]) { const rail = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 9), toon('#8a8e98')); rail.position.set(sx, 0.1, 3.4); g.add(rail); }
      for (let z = -1; z < 8; z += 0.8) { const tie = new T.Mesh(K3D.geo('bx-tie', () => new T.BoxGeometry(1.6, 0.1, 0.25)), tm); tie.position.set(0, 0.04, z); g.add(tie); }
      const cart = new T.Group(); g.add(cart);
      const cb = mk(new T.BoxGeometry(1.5, 0.9, 2.0), toon('#5a5e68', { map: ARCADE.brassTex('#5a5e68', { dark: true }) }), 0.5); cb.position.y = 0.75; cart.add(cb);
      const load = mk(new T.SphereGeometry(0.9, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ffffff', { map: pileTex() }), 0.3); load.scale.set(0.8, 0.5, 1.05); load.position.y = 1.2; cart.add(load);
      const pusher = act({ kind: 'worker', col: '#ffb050', col2: '#ffffff', hat: 'hard', s: 1.3 }, cart, 0, 0, -1.6);
      const miner = act({ kind: 'worker', col: '#5aff8a', col2: '#ffffff', hat: 'hard', s: 1.3 }, g, 2.8, 0, 1.2, -0.8);
      const pickG = new T.Group(); pickG.position.set(0.4, 0.9, 0.3); miner.add(pickG);
      const handle = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.1, 5).translate(0, 0.55, 0), toon('#8a5a2a')); pickG.add(handle);
      const head = mk(new T.BoxGeometry(0.9, 0.12, 0.12), toon('#8a8e98'), 0.2); head.position.y = 1.1; pickG.add(head);
      g.updateMatrixWorld(true);
      for (const a of [pusher, miner]) { const lp = new T.Vector3(); a.getWorldPosition(lp); }
      sc.B.add(...g.localToWorld(new T.Vector3(0, 4.0, -0.6)).toArray(), '#ffd8a0', { size: 0.2, speed: 0 });
      sc.lamps.add(g.localToWorld(new T.Vector3(0, 3, 2)), '#ffd8a0', 1.8, 14);
      U.push(t => { const u = (t * 0.12) % 1, z = -1 + Math.sin(u * Math.PI) * 7; cart.position.z = z; LIFE.pose(pusher, 'push', t); LIFE.pose(miner, 'work', t); pickG.rotation.x = -0.4 - Math.abs(Math.sin(t * 3)) * 1.2; });
    }
    // 2 THE SLEDDERS: creatures sledding down a mound's slope on little coins, a rope tow taking them back up
    {
      const s0 = A.ridge1 + 6, p = besideAt(s0, 1, 16), g = grp(p, faceRoute(p, s0) + Math.PI / 2); BX.spots.sledders = g; // (for the look shots)
      const run = 16, drop = 7, sleds = [];
      // (the terrace is the foot of the run: the slope itself is a wedge of coins rising from it)
      g.position.y += drop / 2;
      // (a rounded hill of coins, not a block: it falls away smoothly at the sides and behind the top of the run)
      { const x0 = -run / 2 - 8, x1 = run / 2 + 4, wg = new T.PlaneGeometry(x1 - x0, 18, 44, 24).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, 0), ps = wg.attributes.position, uv = wg.attributes.uv;
        const sm = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); }, top = -run / 2 - 2, Ht = drop + 2 * drop / run - 0.05;
        for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), z = ps.getZ(i), H = x >= top ? Math.max(0, drop - (x + run / 2) * drop / run - 0.05) : Ht * sm(x0, top, x), pr = 1 - sm(3.2, 9, Math.abs(z));
          ps.setY(i, -drop / 2 - 0.3 + (H + 0.25) * pr + Math.sin(x * 1.3 + z * 0.4) * Math.cos(z * 1.1) * 0.15 * pr * (1 - pr)); uv.setXY(i, x * 0.08, z * 0.08); }
        wg.computeVertexNormals(); const wt = pileTex().clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = T.RepeatWrapping;
        const wedge = mk(wg, toon('#ffffff', { map: wt, emissive: '#3a2a08', emissiveIntensity: 0.35 }), 0.5); g.add(wedge); }
      for (let k = 0; k < 4; k++) { const sled = new T.Group(); g.add(sled); const coin = mk(K3D.geo('bx-sled', () => new T.CylinderGeometry(0.7, 0.7, 0.14, 18)), toon('#f0c860', { map: ARCADE.brassTex('#f0c860') }), 0.4); sled.add(coin); const rider = act({ kind: pick(['blip', 'stack', 'crab']), col: pick(ARCADE.NEON), col2: '#ffffff', hat: pick(['cap', null, 'bow']), s: 1.1 }, sled, 0, 0.08, 0); sleds.push({ sled, rider, ph: k / 4 }); }
      const pole = (x, y) => { const pl = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 4, 6).translate(0, 2, 0), toon('#c8ccd4')); pl.position.set(x, y, 2.2); g.add(pl); };
      pole(-run / 2, drop / 2); pole(run / 2, -drop / 2);
      const rope = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, Math.hypot(run, drop), 4).rotateZ(Math.PI / 2), toon('#d8d0b8')); rope.position.set(0, 3.9, 2.2); rope.rotation.z = Math.atan2(drop, run) * -1; g.add(rope);
      const flag = ARCADE.decal(BX.K, 'tag', 2.2, 0.6, { text: 'SLOPE OPEN', seed: 6 }); flag.position.set(-run / 2, drop / 2 + 4.2, 2.2); g.add(flag);
      U.push(t => sleds.forEach(({ sled, rider, ph }, k) => { const u = (t * 0.1 + ph) % 1; if (u < 0.55) { const v = u / 0.55; sled.position.set(-run / 2 + v * run, drop / 2 - v * drop + 0.2, Math.sin(v * 9 + k) * 1.2); sled.rotation.set(0, Math.PI / 2, -Math.atan2(drop, run)); LIFE.pose(rider, v > 0.85 ? 'cheer' : 'slide', t); } else { const v = (u - 0.55) / 0.45; sled.position.set(run / 2 - v * run, -drop / 2 + v * drop + 2.2, 2.2); sled.rotation.set(0, -Math.PI / 2, -Math.atan2(drop, run)); LIFE.pose(rider, 'hang', t); } }));
    }
    // 3 THE COIN SNOWMAN: three balls of coins stacked, a bottle-cap hat, a pencil-stub nose, two builders
    {
      const s0 = A.ck8 + 8, p = besideAt(s0, -1, 13), g = grp(p, faceRoute(p, s0)); BX.spots.snowman = g; // (for the look shots)
      const ballM = toon('#ffffff', { map: pileTex() });
      [[1.6, 1.4], [1.15, 3.7], [0.8, 5.4]].forEach(([r, y]) => { const b = mk(new T.IcosahedronGeometry(r, 2), ballM, 0.5); b.position.y = y; g.add(b); });
      const cap = mk(new T.CylinderGeometry(0.75, 0.8, 0.35, 20), toon('#c83a2a'), 0.4); cap.position.y = 6.25; g.add(cap);
      for (let k = 0; k < 12; k++) { const r = new T.Mesh(K3D.geo('bx-crimp', () => new T.BoxGeometry(0.12, 0.38, 0.1)), toon('#e85a4a')); const a = k / 12 * 6.28; r.position.set(Math.cos(a) * 0.8, 6.25, Math.sin(a) * 0.8); r.rotation.y = -a; g.add(r); }
      const nose = new T.Mesh(new T.ConeGeometry(0.12, 0.7, 6).rotateX(Math.PI / 2), toon('#ffd23a')); nose.position.set(0, 5.4, 0.95); g.add(nose);
      for (const sx of [-0.28, 0.28]) { const eye = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.05, 10).rotateX(Math.PI / 2), toon('#d8dce4')); eye.position.set(sx, 5.65, 0.74); g.add(eye); }
      for (const sx of [-1, 1]) { const arm = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.8, 5), toon('#8a6a3a')); arm.position.set(sx * 1.6, 4.0, 0); arm.rotation.z = sx * -1.0; g.add(arm); }
      const b1 = act({ kind: 'blip', col: '#4ae8ff', col2: '#ffffff', hat: 'cap', s: 1.2 }, g, -2.0, 0, 0.6, 1.2), b2 = act({ kind: 'stack', col: '#ff5ad6', col2: '#ffffff', s: 1.2 }, g, 2.0, 0, 0.8, -1.3);
      const held = mk(K3D.geo('bx-sled', () => new T.CylinderGeometry(0.7, 0.7, 0.14, 18)), toon('#f0c860'), 0.3); held.scale.setScalar(0.5); held.position.set(0, 1.0, 0.5); b2.add(held);
      U.push(t => { LIFE.pose(b1, 'work', t); LIFE.pose(b2, Math.sin(t * 0.6) > 0.6 ? 'cheer' : 'work', t + 1); });
    }
    // 4 THE COIN POOL: a round pit of loose coins with a ladder, creatures diving in and bobbing, a lifeguard's chair
    {
      const s0 = A.rows4 + 26, p = besideAt(s0, 1, 13), g = grp(p, faceRoute(p, s0)); BX.spots.pool = g; // (for the look shots)
      const rim = mk(new T.TorusGeometry(5, 0.4, 8, 40).rotateX(Math.PI / 2), toon('#e8e4d8'), 0.5); rim.position.y = 0.4; g.add(rim);
      const pool = new T.Mesh(new T.CircleGeometry(5, 40).rotateX(-Math.PI / 2), toon('#ffffff', { map: pileTex(), emissive: '#5a3a08', emissiveIntensity: 0.3 })); pool.position.y = 0.2; g.add(pool);
      const lad = new T.Group(); lad.position.set(4.6, 0, 1.6); lad.rotation.y = -1.2; g.add(lad); for (const sx of [-0.35, 0.35]) { const r = new T.Mesh(new T.TorusGeometry(0.8, 0.05, 5, 12, Math.PI), toon('#c8ccd4')); r.position.set(sx, 0.6, 0); r.rotation.y = Math.PI / 2; lad.add(r); }
      const chair = new T.Group(); chair.position.set(-6.6, 0, -1.8); g.add(chair);
      for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const l = new T.Mesh(new T.BoxGeometry(0.14, 4, 0.14), toon('#e8e4d8')); l.position.set(x, 2, z); chair.add(l); }
      const seat = mk(new T.BoxGeometry(1.5, 0.2, 1.5), toon('#c83a2a'), 0.3); seat.position.y = 4; chair.add(seat);
      const guard = act({ kind: 'stack', col: '#ffe24a', col2: '#c83a2a', hat: 'cap', s: 1.3 }, chair, 0, 4.1, 0, 0.6);
      const umb = mk(new T.ConeGeometry(1.8, 0.8, 12, 1, true), toon('#ff5a4a', { side: T.DoubleSide }), 0.4); umb.position.y = 6.4; chair.add(umb);
      const upole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.2, 5), toon('#e8e4d8')); upole.position.y = 5.2; chair.add(upole);
      const swim = []; for (let k = 0; k < 5; k++) { const a = act({ kind: pick(['blip', 'floaty', 'crab']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 1.0 }, g, Math.cos(k * 1.3) * 2.8, -0.2, Math.sin(k * 1.3) * 2.8, k); swim.push(a); }
      const diver = act({ kind: 'blip', col: '#ff8ab8', col2: '#ffffff', hat: 'bow', s: 1.0 }, g, 0, 0, 0);
      const board = mk(new T.BoxGeometry(0.7, 0.12, 2.6), toon('#4a8ad8'), 0.3); board.position.set(-1.5, 2.2, -5.4); g.add(board);
      const bpost = new T.Mesh(new T.BoxGeometry(0.3, 2.2, 0.3), toon('#e8e4d8')); bpost.position.set(-1.5, 1.1, -6.4); g.add(bpost);
      g.updateMatrixWorld(true); sc.lamps.add(g.localToWorld(new T.Vector3(0, 6, 0)), '#ffe8c8', 1.8, 16);
      U.push(t => {
        swim.forEach((a, k) => { a.position.y = -0.35 + Math.sin(t * 2 + k) * 0.15; LIFE.pose(a, k % 2 ? 'wave' : 'idle', t + k); });
        LIFE.pose(guard, Math.sin(t * 0.5) > 0.7 ? 'wave' : 'sit', t);
        const u = (t * 0.25) % 1; // the diver: walks the board, springs, arcs in, bobs up and swims to the ladder
        if (u < 0.3) { diver.position.set(-1.5, 2.3, -6.4 + u / 0.3 * 2.2); diver.rotation.set(0, 0, 0); LIFE.pose(diver, 'walk', t); }
        else if (u < 0.5) { const v = (u - 0.3) / 0.2; diver.position.set(-1.5 + v * 1.5, 2.3 + Math.sin(v * Math.PI) * 2.2 - v * 2.6, -4.2 + v * 3.4); diver.rotation.x = v * Math.PI; LIFE.pose(diver, 'cheer', t); }
        else { const v = (u - 0.5) / 0.5; diver.rotation.x = 0; diver.position.set(v * 4.2, -0.3, -0.8 + v * 2.2); LIFE.pose(diver, 'idle', t); }
      });
    }
    // 5 LOST AND FOUND: a desk under a sign, shelves of odd things the machine swallowed, a clerk stamping, a visitor
    {
      const s0 = A.roll2 - 8, p = besideAt(s0, -1, 12), g = grp(p, faceRoute(p, s0)); BX.spots.lostfound = g; // (for the look shots)
      const desk = mk(new T.BoxGeometry(4, 1.3, 1.4), toon('#8a6a3a', { map: ARCADE.grimeTex() }), 0.5); desk.position.y = 0.65; g.add(desk);
      const sign = new T.Mesh(new T.PlaneGeometry(4.4, 1.0), toon('#ffffff', { map: K3D.paint('bx-lf', 256, 60, (c, w, h) => { c.fillStyle = '#2a3a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = 'bold 34px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOST & FOUND', w / 2, h / 2); }) })); sign.position.set(0, 3.6, -1.6); g.add(sign);
      for (const sx of [-2.2, 2.2]) { const pl = new T.Mesh(new T.BoxGeometry(0.12, 3.6, 0.12), toon('#8a8e98')); pl.position.set(sx, 1.8, -1.6); g.add(pl); }
      const shelf = mk(new T.BoxGeometry(5, 3, 0.8), toon('#6a5a44'), 0.5); shelf.position.set(0, 1.5, -2.4); g.add(shelf);
      const things = [['button', -1.6, 2.4, 0.5], ['hairclip', 0, 2.4, 0.9], ['coin', 1.6, 2.5, 0.6], ['moth', -1.0, 1.1, 0.8], ['clip', 1.2, 1.0, 0.9]];
      for (const [kind, x, y, s] of things) { const it = ARCADE.lost(BX.K, kind, { s }); it.position.set(x, y, -1.9); g.add(it); }
      const clerk = act({ kind: 'stack', col: '#9a8aff', col2: '#ffffff', hat: 'cap', s: 1.2 }, g, 0.4, 0, -0.9, 0);
      const visitor = act({ kind: 'crab', col: '#ffb050', col2: '#ffffff', s: 1.2 }, g, -0.6, 0, 1.6, Math.PI);
      const stamp = new T.Group(); stamp.position.set(0.8, 1.4, -0.2); g.add(stamp); const sh2 = mk(new T.CylinderGeometry(0.12, 0.2, 0.4, 10), toon('#c83a2a'), 0.3); stamp.add(sh2);
      const paper = new T.Mesh(new T.PlaneGeometry(0.8, 0.5).rotateX(-Math.PI / 2), toon('#f0e8d0')); paper.position.set(0.8, 1.32, 0); g.add(paper);
      g.updateMatrixWorld(true); sc.B.add(...g.localToWorld(new T.Vector3(0, 4.4, -1.4)).toArray(), '#ffe8c8', { size: 0.16, speed: 0 }); sc.lamps.add(g.localToWorld(new T.Vector3(0, 4, 1)), '#ffe8c8', 1.6, 12);
      U.push(t => { const k = Math.abs(Math.sin(t * 2.4)); stamp.position.y = 1.4 + k * 0.4; LIFE.pose(clerk, 'work', t); LIFE.pose(visitor, Math.sin(t * 0.7) > 0 ? 'wave' : 'idle', t); });
    }
    // 6 THE METAL DETECTOR: a creature sweeping it over the coins (it beeps, of course, everywhere), a friend digging
    {
      const s0 = A.ck9 + 6, p = besideAt(s0, 1, 11), g = grp(p, faceRoute(p, s0) + 0.6); BX.spots.detector = g; // (for the look shots)
      const det = act({ kind: 'blip', col: '#5aff8a', col2: '#ffffff', hat: 'antenna', s: 1.3 }, g, 0, 0, 0);
      const arm = new T.Group(); arm.position.set(0.3, 0.8, 0.3); det.add(arm);
      const rod = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.6, 5).translate(0, -0.8, 0), toon('#c8ccd4')); arm.add(rod);
      const coil = mk(new T.TorusGeometry(0.3, 0.05, 6, 16).rotateX(Math.PI / 2), toon('#2a2a32'), 0.2); coil.position.y = -1.6; arm.add(coil);
      const digger = act({ kind: 'worker', col: '#ffb050', col2: '#ffffff', hat: 'hard', s: 1.2 }, g, 2.4, 0, 1.2, -1.0);
      const spade = new T.Mesh(new T.BoxGeometry(0.35, 0.05, 0.45), toon('#8a8e98')); spade.position.set(0.4, 0.4, 0.4); digger.add(spade);
      const holeG = new T.Mesh(new T.CircleGeometry(0.9, 16).rotateX(-Math.PI / 2), toon('#3a2810')); holeG.position.set(2.9, 0.05, 2.0); g.add(holeG);
      g.updateMatrixWorld(true); const bp = g.localToWorld(new T.Vector3(0.3, 1.6, 0.3)); BX.beep = sc.G.add(bp.x, bp.y, bp.z, 0.8, '#5aff8a', 0.5, 0); BX.beepAt = bp;
      U.push(t => { arm.rotation.z = Math.sin(t * 1.6) * 0.7; arm.rotation.x = 0.5; LIFE.pose(det, 'walk', t * 0.4); LIFE.pose(digger, 'work', t); const on = Math.sin(t * 9) > 0.2 && Math.sin(t * 0.8) > 0; BX.sc.G.set(BX.beep, BX.beepAt.x, BX.beepAt.y, BX.beepAt.z, on ? 0.8 : 0.001); });
    }
    // 7 THE COUNTING HOUSE: a little office walled with coin stacks, a counting machine with a crank, the clerks
    {
      const s0 = A.ridge2 + 20, p = besideAt(s0, -1, 13), g = grp(p, faceRoute(p, s0)); BX.spots.counting = g; // (for the look shots)
      const stackM = toon('#f0c860', { map: K3D.paint('bx-stackedge', 32, 64, () => {}) });
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; if (a > 1.2 && a < 1.9) continue; const r = 3.2, hgt = 1.4 + (k % 3) * 0.5; const st2 = mk(K3D.geo('bx-cstack|' + hgt, () => new T.CylinderGeometry(0.55, 0.55, hgt, 14)), stackM, 0.3); st2.position.set(Math.cos(a) * r, hgt / 2, Math.sin(a) * r); g.add(st2); }
      const machine = mk(new T.BoxGeometry(1.4, 1.2, 1.0), toon('#3a6a4a', { map: ARCADE.grimeTex() }), 0.4); machine.position.set(0, 0.6, -0.6); g.add(machine);
      const crank = new T.Group(); crank.position.set(0.8, 0.9, -0.6); g.add(crank); const ch = new T.Mesh(new T.BoxGeometry(0.06, 0.5, 0.06).translate(0, 0.25, 0), toon('#c8ccd4')); crank.add(ch);
      const disp = new T.Mesh(new T.PlaneGeometry(1.0, 0.3), K3D.flat(hot('#ffd27a', 0.9))); disp.position.set(0, 1.0, -0.09); g.add(disp);
      const c1 = act({ kind: 'stack', col: '#4ae8ff', col2: '#ffffff', hat: 'cap', s: 1.2 }, g, 0.9, 0, -0.1, -0.4), c2 = act({ kind: 'crab', col: '#ffe24a', col2: '#ffffff', s: 1.1 }, g, -1.4, 0, 0.8, 0.8);
      const tower = []; for (let k = 0; k < 10; k++) { const cn = new T.Mesh(K3D.geo('bx-tcoin', () => new T.CylinderGeometry(0.5, 0.5, 0.12, 14)), toon('#f0c860')); cn.position.set(-1.4, 0.06 + k * 0.13, -0.8); g.add(cn); tower.push(cn); }
      g.updateMatrixWorld(true); sc.lamps.add(g.localToWorld(new T.Vector3(0, 4, 0)), '#ffe8c8', 1.6, 12); sc.B.add(...g.localToWorld(new T.Vector3(0, 3.2, 0)).toArray(), '#ffe8c8', { size: 0.16, speed: 0 });
      U.push(t => { crank.rotation.x = t * 4; LIFE.pose(c1, 'work', t); LIFE.pose(c2, 'work', t + 0.5); const n = Math.floor((t * 1.2) % 11); tower.forEach((cn, k) => { cn.visible = k < n; }); });
    }
    // 8 THE CAMPFIRE: a warm LED "fire" in a ring of coins, a ticket tent, creatures round it, a storyteller
    {
      const s0 = A.rows5 + 10, p = besideAt(s0, 1, 12), g = grp(p, faceRoute(p, s0)); BX.spots.campfire = g; // (for the look shots)
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, cn = new T.Mesh(K3D.geo('bx-tcoin', () => new T.CylinderGeometry(0.5, 0.5, 0.12, 14)), toon('#d8dce4')); cn.position.set(Math.cos(a) * 1.1, 0.25, Math.sin(a) * 1.1); cn.rotation.set(Math.PI / 2, 0, a); g.add(cn); }
      const led = mk(new T.CylinderGeometry(0.4, 0.4, 0.8, 12), toon('#ff8a3a', { emissive: '#ff6a20', emissiveIntensity: 0.9 }), 0.3); led.position.y = 0.6; g.add(led);
      const dome = new T.Mesh(new T.SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), K3D.flat(hot('#ffb060', 1.2))); dome.position.y = 1.0; g.add(dome);
      for (const sx of [-0.15, 0.15]) { const leg = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.6, 4), toon('#c8ccd4')); leg.position.set(sx, 0.1, 0); g.add(leg); }
      const tent = mk(new T.ConeGeometry(1.8, 2.4, 4, 1, true), toon('#ffffff', { map: K3D.paint('gw-tickets', 128, 128, () => {}), side: T.DoubleSide }), 0.5); tent.position.set(-3.6, 1.2, -2.2); tent.rotation.y = 0.8; g.add(tent);
      const sitters = []; for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + 0.4, s = act({ kind: pick(['blip', 'stack', 'floaty', 'crab']), col: pick(ARCADE.NEON), col2: '#ffffff', hat: pick([null, 'cap', 'bow']), s: 1.1 }, g, Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3, -a - Math.PI / 2); sitters.push(s); }
      g.updateMatrixWorld(true); const fp = g.localToWorld(new T.Vector3(0, 1.0, 0)); BX.fire = sc.G.add(fp.x, fp.y, fp.z, 2.4, '#ff9a40', 0.35, 0); BX.fireAt = fp;
      sc.lamps.add(fp.clone().add(new T.Vector3(0, 1, 0)), '#ffa060', 1.8, 12, { flick: 0.4 });
      U.push(t => { sitters.forEach((s, k) => LIFE.pose(s, k === 0 ? 'wave' : 'sit', t + k)); const f = 2.2 + Math.sin(t * 11) * 0.2 + Math.sin(t * 7.3) * 0.15; BX.sc.G.set(BX.fire, BX.fireAt.x, BX.fireAt.y, BX.fireAt.z, f); });
    }
    // 9 THE WELCOME CROWD at START: grandstands either side of the button, banners, confetti cannons for the finish
    {
      const f = R.at(A.start + 6), c = vv(R.bankLocal(A.start + 6, 0, 0)), yaw = Math.atan2(f.t[0], f.t[2]);
      BX.stands = [];
      for (const side of [-1, 1]) {
        const g = new T.Group(); g.position.copy(c).add(vv(f.br).multiplyScalar(side * 15)); g.rotation.y = yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2); root.add(g);
        g.position.y = Math.max(g.position.y - 1, pileY(g.position.x, g.position.z));
        for (let row = 0; row < 4; row++) { const step = mk(new T.BoxGeometry(16, 0.9, 1.6), toon(row % 2 ? '#c83a2a' : '#e8e4d8'), 0.4); step.position.set(0, 0.45 + row * 0.9, 1.6 + row * 1.6); g.add(step); }
        // (the crowd itself is the instanced creatures: 72 of them, cheering)
        const crowd = []; g.updateMatrixWorld(true); for (let row = 0; row < 4; row++) for (let k = 0; k < 9; k++) { const p = g.localToWorld(new T.Vector3(-7 + k * 1.75 + (row % 2) * 0.4, 0.9 + row * 0.9, 1.6 + row * 1.6)); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['cheer', 'wave', 'cheer', 'dance']), yaw: g.rotation.y + Math.PI, s: 1.1 }); }
        // a few in front, their own models, the ones who go wildest at the finish
        for (let k = 0; k < 4; k++) { const a = act({ kind: pick(['blip', 'stack', 'floaty', 'crab']), col: pick(ARCADE.NEON), col2: pick(ARCADE.NEON), hat: pick([null, 'cap', 'bow', 'antenna']), s: 1.2 }, g, -5 + k * 3.3, 0, -0.2, Math.PI); crowd.push(a); }
        const ban = new T.Mesh(new T.PlaneGeometry(14, 1.8), toon('#ffffff', { map: K3D.paint('bx-banner|' + side, 512, 66, (cv, w, h) => { cv.fillStyle = side > 0 ? '#ffe24a' : '#4ae8ff'; cv.fillRect(0, 0, w, h); cv.fillStyle = '#1a1a22'; cv.font = 'bold 44px monospace'; cv.textAlign = 'center'; cv.textBaseline = 'middle'; cv.fillText(side > 0 ? 'PRESS START!' : 'GO PIP! GO BO!', w / 2, h / 2 + 2); }), side: T.DoubleSide })); ban.position.set(0, 5.6, 8.0); g.add(ban);
        for (const sx of [-7.4, 7.4]) { const pl = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 6.6, 6).translate(0, 3.3, 0), toon('#c8ccd4')); pl.position.set(sx, 0, 8.0); g.add(pl); }
        // a confetti cannon at each end
        const cannons = []; for (const sx of [-8.6, 8.6]) { const cn = mk(new T.CylinderGeometry(0.5, 0.7, 2.4, 14).rotateX(-Math.PI / 2 + 0.7), toon('#ff5ad6'), 0.5); cn.position.set(sx, 1.2, -0.6); g.add(cn); g.updateMatrixWorld(true); cannons.push(g.localToWorld(new T.Vector3(sx, 2.0, -1.4))); }
        BX.stands.push({ g, crowd, cannons, side });
      }
      // NIB on a coin stack by the button, finally cheering
      const n = LIFE.nib(); n.scale.setScalar(1.4); const np = c.clone().add(vv(f.br).multiplyScalar(-10.5)).add(vv(f.t).multiplyScalar(-4)); np.y = Math.max(np.y, pileY(np.x, np.z)) + 1.2; n.position.copy(np); n.rotation.y = yaw + Math.PI * 0.75; n.userData.live = true; root.add(n);
      const ns = mk(new T.CylinderGeometry(1.0, 1.0, 1.2, 18), toon('#f0c860', { map: ARCADE.brassTex('#f0c860') }), 0.4); ns.position.copy(np).add(new T.Vector3(0, -0.6, 0)); root.add(ns);
      U.push((t, st) => LIFE.nibPose(n, st.phase === 'start' || st.phase === 'done' ? 'relief' : st.s > A.start - 60 ? 'peek' : 'hide', t, 0));
      BX.startC = c;
    }
  }

  /* ---------- the avalanche and the finish ---------- */
  function avalanche(BX, root) {
    const n = 160; BX.av = new T.InstancedMesh(K3D.geo('bx-coin', () => new T.CylinderGeometry(1, 1, 0.14, 18)), BX.coinM, n); BX.av.userData.live = true; BX.av.frustumCulled = false; BX.av.count = 0; root.add(BX.av);
    BX.avSeeds = Array.from({ length: n }, () => ({ s: A.land3 + 2 + rnd() * 50, x: (rnd() < 0.5 ? -1 : 1) * (0.8 + rnd() * 9), d: rnd() * 1.6, v: 8 + rnd() * 7, r: 0.5 + rnd() * 0.9, ph: rnd() * 6.28, life: 3.5 + rnd() * 2 }));
    const c = new T.Color(); for (let i = 0; i < n; i++) BX.av.setColorAt(i, c.set(pick(['#f0c860', '#e8b84a', '#d8dce4', '#c87a48', '#f0c860'])));
  }
  function cascade(BX, root) {
    // rings of lamps round the button and strings up the walls, dark until START: they race out from the button
    const pts = [], c = BX.startC;
    for (let ring = 0; ring < 9; ring++) { const r = 12 + ring * 11, n = Math.round(r * 2.2); for (let k = 0; k < n; k++) { const a = k / n * 6.283, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (x < X0 + 2 || x > X1 - 2 || z < Z0 + 2 || z > Z1 - 2) continue; pts.push({ p: new T.Vector3(x, pileY(x, z) + 0.5, z), d: 0.15 + r / 70 }); } }
    for (let k = 0; k < 160; k++) { const side = k % 3, u = (k % 40) / 40, col = Math.floor(k / 3) % 4; const y = FLOOR + 10 + u * (CEIL - FLOOR - 20); const p = side === 0 ? new T.Vector3(X0 + 1.2, y, Z0 + 60 + col * 100) : side === 1 ? new T.Vector3(X1 - 1.2, y, Z0 + 60 + col * 100) : new T.Vector3(X0 + 40 + col * 70, y, Z1 - 1.2); pts.push({ p, d: 1.6 + u * 1.4 + c.distanceTo(p) / 300 }); }
    const im = new T.InstancedMesh(K3D.geo('bx-bulb', () => new T.SphereGeometry(0.32, 8, 6)), K3D.flat(hot('#ffffff', 1.0)), pts.length), col = new T.Color();
    pts.forEach((q, i) => { im.setColorAt(i, col.set(['#ffe24a', '#ff8ab8', '#8ae8ff', '#b8ff8a'][i % 4]).multiplyScalar(1.1)); });
    im.userData.live = true; im.frustumCulled = false; im.count = 0; root.add(im);
    BX.casc = { im, pts };
    // the confetti for the cannons
    const nC = 220; BX.conf = new T.InstancedMesh(K3D.geo('bx-conf', () => new T.PlaneGeometry(0.4, 0.26)), K3D.flat(hot('#ffffff', 1), { side: T.DoubleSide }), nC); BX.conf.userData.live = true; BX.conf.frustumCulled = false; BX.conf.count = 0; root.add(BX.conf);
    for (let i = 0; i < nC; i++) BX.conf.setColorAt(i, col.set(pick(['#ff8ab8', '#ffe24a', '#8ae8ff', '#ffffff', '#b8ff8a', '#ffb050'])));
    BX.confSeeds = Array.from({ length: nC }, () => [rnd(), rnd() * 2 - 1, rnd() * 2 - 1, 12 + rnd() * 8, rnd() * 6]);
  }

  /* ---------- build ---------- */
  function build(K, sc) {
    rnd = ARCADE.rnd;
    routeSamples(); MOUNDS = []; makePads();
    const BX = { K, sc, t: 0, ups: [], startT: null, landT: null };
    const root = new T.Group(); K.add(root); BX.root = root;
    const pt = pileTex().clone(); pt.needsUpdate = true; pt.wrapS = pt.wrapT = T.RepeatWrapping;
    BX.pileM = toon('#ffffff', { map: pt, emissive: '#3a2a08', emissiveIntensity: 0.35 });
    BX.coinM = K3D.toon('#ffffff', { map: ARCADE.brassTex('#f0f0f0'), emissive: '#2a2010', emissiveIntensity: 0.3 });
    BX.giantM = toon('#e8b84a', { map: ARCADE.brassTex('#e8b84a'), emissive: '#3a2a08', emissiveIntensity: 0.3 });
    BX.faceTex = K3D.paint('bx-face', 256, 256, (c, w, h) => { c.fillStyle = '#e8b84a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a07820'; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.stroke(); c.fillStyle = '#a07820'; c.font = 'bold 120px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('43', 128, 132); c.font = 'bold 22px monospace'; c.fillText('ARCADE TOKEN', 128, 46); c.fillText('NO CASH VALUE', 128, 216); });
    bin(BX, root, sc);
    pile(BX, root, sc);
    stories(BX, root, sc);
    avalanche(BX, root);
    cascade(BX, root);
    // creatures dotted over the pile near the chute, waving the heroes down
    for (let s = A.box; s < A.start - 10; s += 7) for (const side of [-1, 1]) { if (rnd() < 0.45) continue; const p = besideAt(s, side, 2.5 + rnd() * 7); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['wave', 'cheer', 'idle', 'sit', 'cheer']), yaw: faceRoute(p, s), s: 1.0 }); }
    // little warm lamps on poles stuck in the pile along the slope
    for (let s = A.box + 8; s < A.start - 8; s += 19) { const side = Math.floor(s / 19) % 2 ? 1 : -1, p = besideAt(s, side, 3.2); const pl = mk(K3D.geo('bx-lpole', () => new T.CylinderGeometry(0.08, 0.08, 4, 6).translate(0, 2, 0)), toon('#8a8e98'), 0.3); pl.position.copy(p); root.add(pl); sc.B.add(p.x, p.y + 4.1, p.z, '#ffd8a0', { size: 0.18, speed: 0 }); sc.G.add(p.x, p.y + 4.1, p.z, 1.6, '#ffc880', 0.25, 0); }
    K3D.bake(root); root.userData.live = true;
    return BX;
  }

  /* ---------- every frame ---------- */
  function update(K, BX, st, dt) {
    BX.t += dt; const t = BX.t;
    const near = st.phase !== 'intro' && st.s > A.city + 300;
    BX.root.visible = near || !!ARCADECOIN_SCENE.camOverride;
    for (const m of BX.aurora) m.visible = BX.root.visible;
    if (!BX.root.visible) return;
    for (const m of BX.aurora) m.material.uniforms.uT.value = t;
    // the coin counter: clicks up with every coin the heroes pick up
    if (BX.counter && BX.counter.n !== st.coins) {
      const C = BX.counter, c = C.cv.getContext('2d'), w = C.cv.width, h = C.cv.height; C.n = st.coins;
      c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, w, h); const txt = String(43000 + st.coins).padStart(7, '0');
      for (let i = 0; i < 7; i++) { const x = 8 + i * 71; c.fillStyle = '#e8e4d8'; c.fillRect(x, 10, 62, h - 20); c.fillStyle = '#1a1a1e'; c.font = 'bold 84px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt[i], x + 31, h / 2 + 4); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, 10, 62, 16); c.fillRect(x, h - 26, 62, 16); }
      C.tex.needsUpdate = true;
    }
    // the coin spout pouring
    if (BX.spout) { const S = BX.spout, m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), y1 = pileY(S.p.x, S.p.z); S.seeds.forEach(([ph, ox, oz, k], i) => { const u = (t * 0.35 * k + ph) % 1, y = S.p.y - u * (S.p.y - y1); e.set(t * 4 * k + ph * 9, t * 3, ph * 5); q.setFromEuler(e); m4.compose(new T.Vector3(S.p.x + ox * (0.4 + u), y, S.p.z + oz * (0.4 + u)), q, new T.Vector3(0.9, 1, 0.9)); BX.spoutM.setMatrixAt(i, m4); }); BX.spoutM.instanceMatrix.needsUpdate = true; }
    // the avalanche: set off by the landing; coins tumble down the banks alongside the heroes for a few seconds
    if (st.phase === 'ride' && st.s > A.land3 - 2 && st.s < A.land3 + 70) { if (BX.landT == null || (BX.prevS != null && BX.prevS < A.land3 - 2)) BX.landT = t; } else if (st.s < A.land3 - 10) BX.landT = null;
    BX.prevS = st.s;
    if (BX.landT != null && t - BX.landT < 7) {
      const T0 = t - BX.landT, m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); let n = 0;
      for (const c of BX.avSeeds) {
        const u = T0 - c.d; if (u < 0 || u > c.life) continue;
        const s = Math.min(PR.len - 2, c.s + c.v * u), w = W(s), ax = Math.max(w + 0.6, Math.abs(c.x) + u * 0.6), x = Math.sign(c.x) * ax;
        const hop = Math.abs(Math.sin(u * 4 + c.ph)) * 0.8 * Math.max(0, 1 - u / c.life), base = ax - w < 1.6 ? 0.45 + (ax - w - 0.5) * 0.6 : 1.2;
        const p = vv(R.bankLocal(s, x, base + hop + c.r * 0.9 + 3 * Math.max(0, 0.6 - u)));
        e.set(u * 7 + c.ph, R.at(s).yaw || 0, Math.PI / 2); q.setFromEuler(e);
        m4.compose(p, q, new T.Vector3(c.r, 1, c.r)); BX.av.setMatrixAt(n++, m4);
      }
      BX.av.count = n; BX.av.instanceMatrix.needsUpdate = true;
    } else BX.av.count = 0;
    // the finish
    const fin = st.phase === 'start' || st.phase === 'done';
    // (the finish runs on the rules' own clock for it, so it plays the same however the frames fall)
    BX.F = fin ? st.phaseT : -1; const F = BX.F;
    {
      const C = BX.casc, m4 = new T.Matrix4(), q = new T.Quaternion(); let n = 0;
      if (F >= 0) for (const p of C.pts) { const a = F - p.d; if (a < 0) continue; const s = Math.min(1, a * 5) * (1 + Math.max(0, 0.4 - a) * 1.5); m4.compose(p.p, q, new T.Vector3(s, s, s)); C.im.setMatrixAt(n++, m4); }
      C.im.count = n; if (n) C.im.instanceMatrix.needsUpdate = true;
    }
    // the screen: idle, then a bright line that opens into the next game's picture
    {
      const on = F >= 0 ? sm(0.9, 1.6, F) : 0;
      BX.scanLine.visible = F > 0.5 && F < 1.7; if (BX.scanLine.visible) BX.scanLine.scale.y = 1 + sm(0.5, 0.9, F) * 3;
      BX.pic.visible = on > 0; BX.pic.scale.y = Math.max(0.004, on);
      BX.idle.material.color.copy(hot('#ffffff', 0.55 * (1 - on) + 0.08 + Math.sin(t * 0.7) * 0.03));
      // (the curtains hang under the screen, so as the camera rises to face it they fade, leaving the new game clear)
      const lift = F >= 0 ? sm(2.0, 4.0, F) : 0;
      for (const m of BX.aurora) { m.material.uniforms.uK.value = (1 + on * 0.8) * (1 - lift * 0.9); m.visible = BX.root.visible && lift < 0.98; }
    }
    // the confetti cannons
    if (F > 0.3 && F < 7) {
      const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), u0 = F - 0.3, cn = BX.stands.flatMap(s => s.cannons); let n = 0;
      BX.confSeeds.forEach(([r0, ox, oz, v, ph], i) => { const c = cn[i % cn.length], u = u0 - r0 * 0.6; if (u < 0) return; const x = c.x + ox * u * 3, z = c.z + oz * u * 3, y = c.y + v * u - 4.9 * u * u * 0.6; if (y < c.y - 6) return; e.set(t * 5 + ph, t * 3 + ph, 0); q.setFromEuler(e); m4.compose(new T.Vector3(x + Math.sin(t * 3 + ph) * 0.3, y, z), q, new T.Vector3(1, 1, 1)); BX.conf.setMatrixAt(n++, m4); });
      BX.conf.count = n; BX.conf.instanceMatrix.needsUpdate = true;
    } else BX.conf.count = 0;
    // the crowds: cheer as the heroes come down, go wild at the finish
    for (const sd of BX.stands) sd.crowd.forEach((a, k) => LIFE.pose(a, fin ? (k % 3 ? 'cheer' : 'wave') : st.s > A.start - 120 ? (k % 4 ? 'wave' : 'cheer') : 'idle', t + k * 0.37));
    for (const fn of BX.ups) fn(t, st, dt);
  }

  // the finish camera: round the button, then up to the screen as the next game switches on
  function finishShot(BX, st, base) {
    if (!BX || BX.F == null || BX.F < 0) return base;
    const F = st.phaseT, u = sm(2.0, 4.6, F);
    if (u <= 0) return base;
    const eye = vv(base.eye), at = vv(base.at);
    const n = new T.Vector3(0, 0, 1).applyQuaternion(BX.scrG.quaternion), eyeT = SCR.c.clone().addScaledVector(n, 178), atT = SCR.c.clone();
    return { eye: eye.lerp(eyeT, u).toArray(), at: at.lerp(atT, u).toArray(), up: [0, 1, 0], fov: base.fov + u * 6 };
  }

  return { build, update, finishShot, pileY: (x, z) => pileY(x, z) };
})();
