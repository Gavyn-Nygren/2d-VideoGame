/* Pip & Bo - 43-1 Coin Drop: CIRCUIT CITY (stretch 3), the world round the glowing trace.

   The trace runs as a raised highway on brass standoffs over a vast circuit board where the game's pixel creatures
   live: chips are their buildings (lit windows, printed names on the roofs), capacitors their water towers and silos,
   resistors their long low halls, a crystal the station. The trace loops right round THE PROCESSOR, the city's
   skyscraper: a black glass tower on its package, a crown of heat-sink fins with a fan turning in it, warning lamps
   blinking, searchlights sweeping the dark. Data runs along the board's own traces like traffic.
   Three layers: near (the trace's lamps and standoffs, the creatures on the nearest roofs), middle (the blocks, the
   tram, the stories), far (the processor, the city's edge, the far boards on the cabinet walls, the screen's blue).

   The blocks are many kinds of electronic part made into homes, each with its own walls and its own light: glass
   office towers (stepped, with lobbies and roof gardens), moulded chips with printed roofs, little circuit boards
   standing in their slots, connector-block flats with gold pins on top, finned heat sinks with fans, switch rows,
   transformers, copper coil stadiums with a match on, giant LED lighthouses, potentiometer roundabouts. A grid of
   streets runs between them: lamp posts, crossings, little cars, creatures out walking, parts parked in the lots.
   Windows are lit here and there (about a quarter), each building in one warm or cool tint, so the city reads as
   solid buildings with lights in them rather than walls of light.

   Stories: the rooftop party with a DJ, the window washer on the processor, the tram with its passengers, the BYTE
   BURGER queue, the crane building a new chip, the searchlights, the school trip on a roof at the heroes' height
   (they turn to watch and cheer), the billboard painters (WELCOME TO CIRCUIT CITY, half painted), the fire crew at an
   overheating resistor, the match in the coil stadiums, the blimps, Nib hiding behind a capacitor by the trace. The
   Sweeper's rail runs through it all on pylons (arcadecoin-sweeper.js).

   ARCADECOIN_CITY.build(K, sc) -> CC;  ARCADECOIN_CITY.update(K, CC, st, dt). Display only. All names made up. */
'use strict';

const ARCADECOIN_CITY = (function () {
  const T = K3D.T, PR = ARCADECOIN_ROUTE, R = PR.R, L = PR.lists, A = PR.at, LIFE = ARCADECOIN_LIFE;
  const INK = '#120d14';
  const hot = (c, k) => new T.Color(c).multiplyScalar(k);
  const vv = a => new T.Vector3(a[0], a[1], a[2]);
  const rnd = () => ARCADE.rnd(), pick = a => ARCADE.pick(a);
  // (one material per look, shared: the static scenery then bakes into few draws)
  const toon = (c, o = {}) => K3D.mat('w43t|' + c + '|' + Object.keys(o).sort().map(k => k + ':' + (o[k] && o[k].uuid ? o[k].uuid : String(o[k]))).join(','), () => { const m = K3D.toon(c, o); if (o.emissiveMap) m.emissiveMap = o.emissiveMap; return m; });
  const mk = (geo, mat, ink = 0.6) => K3D.mesh(geo, mat, { ink: INK, inkW: ink });
  const W = PR.w;
  const BY = -226; // the board's surface
  const C0 = new T.Vector3(8, BY, -66); // the processor's centre (inside the trace's loop)
  const S0 = () => A.city - 14, S1 = () => A.box + 4;
  const BZ1 = 52; // the board's near edge (the coin box lies beyond it, lower down)

  /* ---------- painted things ---------- */
  const boardTex = () => K3D.paint('cc-board', 512, 512, (c, w, h) => {
    c.fillStyle = '#0f3a24'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    // traces: right angles and 45s, pads and vias
    c.lineCap = 'round';
    let s = 17; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 60; i++) {
      let x = Math.floor(r() * 16) * 32 + 16, y = Math.floor(r() * 16) * 32 + 16;
      c.strokeStyle = '#2f8a52'; c.lineWidth = 3 + Math.floor(r() * 3) * 2; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { const d = Math.floor(r() * 4), l = 32 + Math.floor(r() * 4) * 32; x += [l, 0, -l, 0][d]; y += [0, l, 0, -l][d]; if (r() < 0.3) { x += 16; y += 16; } c.lineTo(x, y); }
      c.stroke();
      c.fillStyle = '#c8a050'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.fillStyle = '#0a2a18'; c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill();
    }
    // silkscreen marks
    c.fillStyle = 'rgba(230,240,220,0.55)'; c.font = 'bold 14px monospace';
    for (let i = 0; i < 14; i++) c.fillText(['R', 'C', 'U', 'Q', 'TP', 'J'][i % 6] + (10 + Math.floor(r() * 90)), r() * w, r() * h);
    for (let i = 0; i < 8; i++) { c.strokeStyle = 'rgba(230,240,220,0.4)'; c.lineWidth = 2; c.strokeRect(r() * w, r() * h, 30 + r() * 40, 16 + r() * 20); }
  }, { repeat: true });
  const boardGlow = () => K3D.paint('cc-boardglow', 512, 512, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    let s = 17; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    c.lineCap = 'round';
    for (let i = 0; i < 60; i++) {
      let x = Math.floor(r() * 16) * 32 + 16, y = Math.floor(r() * 16) * 32 + 16;
      c.strokeStyle = i % 5 ? '#123e24' : '#2ac880'; c.lineWidth = 3 + Math.floor(r() * 3) * 2; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { const d = Math.floor(r() * 4), l = 32 + Math.floor(r() * 4) * 32; x += [l, 0, -l, 0][d]; y += [0, l, 0, -l][d]; if (r() < 0.3) { x += 16; y += 16; } c.lineTo(x, y); }
      c.stroke();
    }
  }, { repeat: true });
  /* ---------- the walls: painted tiles that repeat every few metres (one material fits a wall of any size) ---------- */
  // Each wall comes as a pair from the same dice: the look by day (map) and which windows are lit (emissiveMap, white,
  // tinted by the building's own light colour). About a quarter of the windows are lit, so the city reads as lit
  // windows in solid buildings, not as walls of light.
  const seeded = sd => () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const noise = (c, w, h, n, a) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
  // glass towers: 4 x 4 windows a tile (a tile is 6 m), mullions, a dark spandrel each floor; behind the glass some
  // blinds, curtains, plants, and now and then someone standing at a lit window
  const glassTex = (v, lit) => K3D.paint('cc-glass|' + v + '|' + lit, 128, 128, (c, w, h) => {
    const r = seeded(911 + v * 131);
    c.fillStyle = lit ? '#000' : ['#4a5668', '#44585a', '#62564a', '#3c3e4a', '#564a60'][v % 5]; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const X = x * 32 + 3, Y = y * 32 + 7, on = r() < 0.24, kind = r(), shade = r();
      if (lit) {
        if (!on) continue;
        c.fillStyle = `rgba(255,255,255,${0.5 + shade * 0.5})`; c.fillRect(X, Y, 26, 20);
        c.fillStyle = '#000';
        if (kind < 0.25) for (let k = 1; k < 20; k += 4) c.fillRect(X, Y + k, 26, 2);              // blinds
        else if (kind < 0.42) { c.fillRect(X + 9, Y + 9, 8, 11); c.fillRect(X + 10, Y + 4, 6, 6); } // someone at the window
        else if (kind < 0.55) c.fillRect(X, Y, 26, 10);                                             // blind half down
        else if (kind < 0.62) { c.fillRect(X + 2, Y + 12, 8, 8); }                                  // a plant on the sill
      } else {
        const g = c.createLinearGradient(X, Y, X + 26, Y + 20); g.addColorStop(0, on ? '#8a8070' : '#6a7e96'); g.addColorStop(0.55, on ? '#6a6258' : '#34445a'); g.addColorStop(1, on ? '#5a524a' : '#1c2634'); c.fillStyle = g; c.fillRect(X, Y, 26, 20);
        c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(X + 4, Y + 20); c.lineTo(X + 14, Y); c.lineTo(X + 19, Y); c.lineTo(X + 9, Y + 20); c.fill(); // a glint
        if (!on && kind > 0.82) { c.fillStyle = ['#5a3040', '#30405a', '#5a4a30', '#3a5a3a'][Math.floor(shade * 4)]; c.fillRect(X, Y, 7, 20); c.fillRect(X + 19, Y, 7, 20); } // curtains
        if (!on && kind < 0.1) { c.fillStyle = '#2e5a32'; c.fillRect(X + 2, Y + 12, 8, 8); }
      }
    }
    if (!lit) {
      c.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 6);          // spandrels
      c.fillStyle = 'rgba(210,220,235,0.35)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h);     // mullions
      c.fillStyle = 'rgba(255,255,255,0.1)'; for (let y = 0; y < h; y += 32) c.fillRect(0, y + 6, w, 1);
    }
  }, { repeat: true });
  // chips: black (or grey, or cream ceramic) moulding, two rows of slit windows to a 4 m tile, a faint printed line
  const chipTex = (v, lit) => K3D.paint('cc-chipw|' + v + '|' + lit, 128, 128, (c, w, h) => {
    const r = seeded(577 + v * 97);
    c.fillStyle = lit ? '#000' : ['#1a191e', '#2a2930', '#cfc4aa'][v % 3]; c.fillRect(0, 0, w, h);
    if (!lit) noise(c, w, h, 300, 0.05);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) {
      const X = x * 32 + 5, Y = y * 64 + 28, on = r() < 0.22;
      if (lit) { if (on) { c.fillStyle = '#fff'; c.fillRect(X, Y, 22, 8); } }
      else { c.fillStyle = on ? '#4a4650' : v % 3 === 2 ? '#3a3428' : '#0a090e'; c.fillRect(X, Y, 22, 8); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(X, Y + 8, 22, 1); }
    }
    if (!lit) { c.fillStyle = v % 3 === 2 ? 'rgba(60,50,30,0.25)' : 'rgba(230,230,220,0.08)'; c.fillRect(0, 58, w, 2); }
  }, { repeat: true });
  // connector blocks (the flats): plastic with rows of square sockets, a few of them lit homes
  const connTex = (v, lit) => K3D.paint('cc-conn|' + v + '|' + lit, 128, 128, (c, w, h) => {
    const r = seeded(313 + v * 71);
    c.fillStyle = lit ? '#000' : ['#cbbd98', '#2a2a30', '#2a4a8a', '#e8e4dc'][v % 4]; c.fillRect(0, 0, w, h);
    if (!lit) noise(c, w, h, 200, 0.04);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const X = x * 32 + 8, Y = y * 32 + 8, on = r() < 0.2, pot = r();
      if (lit) { if (on) { c.fillStyle = '#fff'; c.fillRect(X + 2, Y + 2, 12, 12); } }
      else {
        c.fillStyle = '#0a0a0c'; c.fillRect(X, Y, 16, 16); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(X, Y + 16, 16, 2);
        if (on) { c.fillStyle = '#5a5248'; c.fillRect(X + 2, Y + 2, 12, 12); }
        else if (pot < 0.12) { c.fillStyle = '#3a7a3a'; c.fillRect(X + 3, Y + 10, 10, 6); }        // a window box
      }
    }
  }, { repeat: true });
  // the lobby at a tower's foot: tall lit glass, a door, a canopy line
  const lobbyTex = lit => K3D.paint('cc-lobby|' + lit, 128, 32, (c, w, h) => {
    c.fillStyle = lit ? '#000' : '#2a2834'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { c.fillStyle = lit ? '#fff' : '#6a6458'; c.fillRect(x + 3, 6, 26, 24); if (!lit) { c.fillStyle = '#1a1820'; c.fillRect(x + 15, 6, 2, 24); } }
    if (!lit) { c.fillStyle = '#c8b070'; c.fillRect(0, 0, w, 4); }
  }, { repeat: true });
  // a roof: dark felt with a printed name (chips), a notch and the pin-1 dot
  const roofTex = (label, v = 0) => K3D.paint('cc-roof|' + label + '|' + v, 256, 256, (c, w, h) => {
    const ink = v === 2 ? '#3a3226' : '#d8d4c8';
    c.fillStyle = ['#26242e', '#302e36', '#d6ccb2'][v % 3]; c.fillRect(0, 0, w, h);
    noise(c, w, h, 400, 0.12);
    c.fillStyle = v === 2 ? '#bfb498' : '#1a1820'; c.beginPath(); c.arc(0, h / 2, 26, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = ink; c.font = 'bold 34px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2);
    c.font = '18px monospace'; c.fillText('ARCADEMADE 1987', w / 2, h / 2 + 34); c.fillText(String(8700 + (label.length * 37) % 99), w / 2, h / 2 - 36);
    c.beginPath(); c.arc(30, 30, 9, 0, 7); c.fillStyle = v === 2 ? '#a89a7a' : '#4a4852'; c.fill();
  });
  const plainRoof = () => K3D.mat('cc-roofplain', () => toon('#ffffff', { map: K3D.paint('cc-felt', 128, 128, (c, w, h) => { c.fillStyle = '#34323a'; c.fillRect(0, 0, w, h); noise(c, w, h, 500, 0.12); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); }, { repeat: true }) }));
  // little made-up billboards on the roofs
  const ADS = [['BYTE BURGER', '#ffd23a', '#c82a2a'], ['PIXEL PIZZA', '#ff8a4a', '#2a2a34'], ['SOLDER SODA', '#e8f4ff', '#2a6ac8'], ['RAM RENTALS', '#ffffff', '#3a8a4a'],
    ['CHIP & DIP', '#ffe8b0', '#8a3a8a'], ['VOLT COLA', '#ffffff', '#d83a2a'], ['BEEP TAXI', '#2a2a2a', '#ffd23a'], ['HIGH SCORE GYM', '#ffffff', '#2a2a44'], ['BIT BAKERY', '#5a2a1a', '#ffd8a8'], ['LOOP RADIO 8', '#4ae8ff', '#1a1a24']];
  const adTex = i => K3D.paint('cc-ad|' + i, 256, 96, (c, w, h) => {
    const [txt, fg, bg] = ADS[i % ADS.length];
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = fg; c.font = 'bold ' + (txt.length > 11 ? 26 : 32) + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2 + 16, h / 2);
    for (let k = 0; k < 9; k++) if ((0x1ba >> k) & 1) c.fillRect(22 + (k % 3) * 8, h / 2 - 12 + Math.floor(k / 3) * 8, 7, 7); // a pixel icon
  });

  /* ---------- the parts ---------- */
  // is a point far enough from the trace (a building's radius r)?
  let tracePts = null, lanes = [], foot = [];
  function clear(x, z, r) { for (const p of tracePts) { const dx = p.x - x, dz = p.z - z; if (dx * dx + dz * dz < (r + p.w + 4) * (r + p.w + 4)) return false; } return true; }
  // the nearest bit of trace: how far it is, and how high the trace runs above the board there
  function nearT(x, z) { let best = 1e9, h = 0; for (const p of tracePts) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; h = p.y - BY; } } return { d: Math.sqrt(best), h }; }
  // off the streets (a footprint of half-size r) and off what is already built there
  function offRoad(x, z, r) { for (const l of lanes) if (Math.abs((l.x ? x : z) - l.at) < r + ROAD / 2 + 1.5) return false; for (const f of foot) if (Math.hypot(f.x - x, f.z - z) < f.r + r) return false; return true; }
  const ROAD = 6;

  // a box whose texture repeats every `unit` metres on every face (UVs in world units)
  function boxU(w, h, d, unit) {
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / unit, uv.getY(i) * dims[f][1] / unit); }
    return g;
  }
  function cylU(r, h, unit, seg = 28) {
    const g = new T.CylinderGeometry(r, r, h, seg, 1, false), uv = g.attributes.uv, n = (seg + 1) * 2;
    for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r / unit, uv.getY(i) * h / unit);
    return g;
  }
  // a lit wall: the day look and the lit windows from the same tile, the light tinted per building, calm
  const TINTS = ['#ffd9a0', '#ffe6c4', '#ffd9a0', '#d6ecff', '#fff2dc', '#ffcf9a'];
  const litM = (name, tex, v, tint, body = '#ffffff', k = 0.55) => K3D.mat('cc-w|' + name + '|' + v + '|' + tint + '|' + body + '|' + k, () => toon(body, { map: tex(v, false), emissive: tint, emissiveMap: tex(v, true), emissiveIntensity: k }));
  const M = (key, make) => K3D.mat('cc-' + key, make);
  const metal = col => M('metal|' + col, () => toon(col, { map: ARCADE.brassTex(col) }));
  const LABELS = ['PX-7741', 'MB-4316', 'QZ80-C', 'SND-02', 'VDP-11', 'RAM 4K', 'TMR-55', 'LOG-138', 'CPU-B6', 'ROM 3', 'IO-21', 'CLK-8', 'GFX-9', 'BUS-16'];

  // what stands on a roof (one or two of these, by the dice): a spire, a water tank, a billboard, a garden, a helipad,
  // dishes and aerials, a pool; always a few air-conditioning boxes. Returns the height creatures stand at.
  function roofThings(K, sc, CC, g, w, d, y, o = {}) {
    const roll = o.roll != null ? o.roll : rnd(), live = [];
    const ac = n => { for (let k = 0; k < n; k++) { const b = mk(K3D.geo('cc-ac', () => boxU(1.4, 0.9, 1.1, 1.4)), M('acM', () => toon('#ffffff', { map: K3D.paint('cc-grille', 64, 64, (c, W2, H2) => { c.fillStyle = '#8a8a96'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#5a5a66'; for (let i = 4; i < W2; i += 6) c.fillRect(i, 6, 3, H2 - 12); }, { repeat: true }) })), 0.35); b.position.set((rnd() - 0.5) * (w - 1.6), y + 0.45, (rnd() - 0.5) * (d - 1.4)); b.rotation.y = Math.round(rnd() * 2) * Math.PI / 2; g.add(b); } };
    ac(1 + Math.floor(rnd() * 3));
    if (roll < 0.18 && w > 3) {
      // a spire with a red light at the tip
      const sh = 4 + rnd() * 7, sp = mk(new T.ConeGeometry(Math.min(w, d) * 0.22, sh, 8), metal('#9aa0ae'), 0.5); sp.position.y = y + sh / 2; g.add(sp);
      const rod = new T.Mesh(K3D.geo('cc-rod', () => new T.CylinderGeometry(0.07, 0.07, 1, 5).translate(0, 0.5, 0)), M('rodM', () => toon('#b8bcc8'))); rod.scale.y = 3; rod.position.y = y + sh; g.add(rod);
      g.updateMatrixWorld(true); const tp = g.localToWorld(new T.Vector3(0, y + sh + 3.1, 0)); sc.B.add(tp.x, tp.y, tp.z, '#ff3a2a', { size: 0.22, speed: 1.1, phase: rnd() * 6, blink: true });
    } else if (roll < 0.34) {
      // a water tank on legs: staves, hoops, a pointed lid, a ladder
      const tg = new T.Group(); tg.position.set((rnd() - 0.5) * w * 0.4, y, (rnd() - 0.5) * d * 0.4); g.add(tg);
      for (const [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { const lg = mk(K3D.geo('cc-tleg', () => new T.CylinderGeometry(0.09, 0.09, 2.2, 5).translate(0, 1.1, 0)), M('tlegM', () => toon('#3a3640')), 0.3); lg.position.set(lx, 0, lz); tg.add(lg); }
      const tank = mk(K3D.geo('cc-tank', () => cylU(1.3, 2.4, 1.2, 16)), M('tankM', () => toon('#ffffff', { map: K3D.paint('cc-stave', 64, 64, (c, W2, H2) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, W2, H2); for (let x = 0; x < W2; x += 8) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x, 0, 1, H2); } c.fillStyle = '#3a3640'; c.fillRect(0, 10, W2, 4); c.fillRect(0, 48, W2, 4); }, { repeat: true }) })), 0.6); tank.position.y = 3.4; tg.add(tank);
      const lid = mk(K3D.geo('cc-tlid', () => new T.ConeGeometry(1.45, 1.0, 16)), M('tlidM', () => toon('#5a3a24')), 0.5); lid.position.y = 5.1; tg.add(lid);
    } else if (roll < 0.5) {
      // a billboard on struts, its back to the middle of the roof
      const bw = Math.min(6, Math.max(3, w * 0.8)), ai = Math.floor(rnd() * ADS.length), bg = new T.Group(); bg.position.set(0, y, (rnd() < 0.5 ? -1 : 1) * d * 0.3); bg.rotation.y = Math.round(rnd() * 4) * Math.PI / 2; g.add(bg);
      for (const sx of [-1, 1]) { const st = mk(K3D.geo('cc-strut', () => new T.BoxGeometry(0.18, 2.6, 0.18).translate(0, 1.3, 0)), M('strutM', () => toon('#4a4852')), 0.3); st.position.x = sx * bw * 0.35; bg.add(st); }
      const pane = mk(new T.BoxGeometry(bw, bw * 0.375, 0.2), [M('bbk', () => toon('#3a3844')), M('bbk', () => toon('#3a3844')), M('bbk', () => toon('#3a3844')), M('bbk', () => toon('#3a3844')), M('ad|' + ai, () => toon('#ffffff', { map: adTex(ai), emissive: '#ffffff', emissiveMap: adTex(ai), emissiveIntensity: 0.28 })), M('bbk', () => toon('#3a3844'))], 0.6);
      pane.position.y = 2.6 + bw * 0.19; bg.add(pane);
    } else if (roll < 0.62 && w > 4 && d > 3) {
      // a roof garden: a planter, little trees, a bench, creatures sitting out
      const pl = mk(new T.BoxGeometry(w * 0.7, 0.5, d * 0.6), M('planterM', () => toon('#6a4a34')), 0.4); pl.position.y = y + 0.25; g.add(pl);
      const soil = new T.Mesh(new T.PlaneGeometry(w * 0.66, d * 0.56).rotateX(-Math.PI / 2), M('grassM', () => toon('#3a7a3a'))); soil.position.y = y + 0.51; g.add(soil);
      for (let k = 0; k < 2 + rnd() * 4; k++) { const tx = (rnd() - 0.5) * w * 0.55, tz = (rnd() - 0.5) * d * 0.45, ts = 0.5 + rnd() * 0.5; const tr = mk(K3D.geo('cc-trunk', () => new T.CylinderGeometry(0.08, 0.1, 1, 5).translate(0, 0.5, 0)), M('trunkM', () => toon('#5a3a24')), 0.3); tr.position.set(tx, y + 0.5, tz); tr.scale.setScalar(ts * 1.4); g.add(tr); const cr = mk(K3D.geo('cc-crown', () => new T.IcosahedronGeometry(0.7, 0)), M('leafM|' + (k % 3), () => toon(['#4a9a4a', '#3a8a5a', '#6aa83a'][k % 3])), 0.4); cr.position.set(tx, y + 0.5 + 1.5 * ts, tz); cr.scale.setScalar(ts * 1.2); g.add(cr); }
      g.updateMatrixWorld(true); for (let k = 0; k < 2; k++) { const p = g.localToWorld(new T.Vector3((rnd() - 0.5) * w * 0.4, y + 0.55, (rnd() - 0.5) * d * 0.3)); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['sit', 'idle', 'fish']), yaw: rnd() * 6.28, s: 2.0 }); }
    } else if (roll < 0.7 && w > 5 && d > 5) {
      // a helipad: a pale circle with an H, little lamps round its rim
      const pad = new T.Mesh(new T.CircleGeometry(Math.min(w, d) * 0.4, 24).rotateX(-Math.PI / 2), M('heliM', () => toon('#ffffff', { map: K3D.paint('cc-heli', 128, 128, (c, W2, H2) => { c.fillStyle = '#3a3a44'; c.fillRect(0, 0, W2, H2); c.strokeStyle = '#e8d06a'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke(); c.fillStyle = '#e8e4d8'; c.fillRect(42, 36, 10, 56); c.fillRect(76, 36, 10, 56); c.fillRect(42, 59, 44, 10); }) })));
      pad.position.y = y + 0.06; g.add(pad);
      g.updateMatrixWorld(true); const cp = g.localToWorld(new T.Vector3(0, y + 0.15, 0)); sc.B.ring([cp.x, cp.y, cp.z], Math.min(w, d) * 0.4, 10, '#ffe2a0', { size: 0.1 });
    } else if (roll < 0.82) {
      // dishes and aerials
      const dish = mk(K3D.geo('cc-dish', () => new T.SphereGeometry(0.9, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.32).rotateX(-0.9)), M('dishM', () => toon('#d8d8e0')), 0.4); dish.position.set(w * 0.25, y + 1.0, d * 0.2); dish.rotation.y = rnd() * 6; g.add(dish);
      const post = mk(K3D.geo('cc-dpost', () => new T.CylinderGeometry(0.08, 0.1, 1, 5).translate(0, 0.5, 0)), M('rodM', () => toon('#b8bcc8')), 0.3); post.position.set(w * 0.25, y, d * 0.2); g.add(post);
      for (let k = 0; k < 2; k++) { const a = new T.Mesh(K3D.geo('cc-aer', () => new T.CylinderGeometry(0.05, 0.05, 4, 5).translate(0, 2, 0)), M('rodM', () => toon('#b8bcc8'))); a.position.set(-w * 0.3 + k * 0.6, y, -d * 0.25); a.scale.y = 0.6 + rnd() * 0.7; g.add(a); }
    } else if (roll < 0.9 && w > 5 && d > 4) {
      // a roof pool with loungers
      const pool = new T.Mesh(new T.PlaneGeometry(w * 0.5, d * 0.4).rotateX(-Math.PI / 2), M('poolM', () => toon('#5ab8e8', { emissive: '#2a6a9a', emissiveIntensity: 0.3 }))); pool.position.y = y + 0.08; g.add(pool);
      const rim = mk(new T.BoxGeometry(w * 0.5 + 0.4, 0.12, d * 0.4 + 0.4), M('rimM', () => toon('#e8e4dc')), 0.3); rim.position.y = y + 0.03; g.add(rim);
      g.updateMatrixWorld(true); for (let k = 0; k < 3; k++) { const p = g.localToWorld(new T.Vector3((rnd() - 0.5) * w * 0.4, y + 0.1, d * 0.28)); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['sit', 'sleep', 'wave']), yaw: rnd() * 6.28, s: 2.0 }); }
    }
    return y;
  }

  // THE BUILDINGS: many kinds, each a real electronic part made into a home. kind: 'tower' (glass, stepped, a lobby),
  // 'chip' (a moulded chip on its pins, printed roof), 'board' (a little circuit board standing in its slot, parts on
  // both faces), 'conn' (a connector block of flats, gold pins on the roof), 'sink' (a finned heat sink with a fan),
  // 'switch' (a row of switch houses with levers up and down), 'coil' (a copper-wound ring with a pitch inside),
  // 'xfmr' (a transformer: laminated core, copper windings, warning tape), 'led' (a giant LED on its legs, a lighthouse),
  // 'pot' (a knob that slowly turns, creatures riding it). Returns the group.
  function building(K, sc, CC, x, z, w, d, h, o = {}) {
    // (under the gear works the city stays low, so nothing pokes up among the gears: the board is far below there)
    if (x > -135 && x < 125 && z < -88) h = Math.min(h, 14 + Math.abs(Math.round(x * 7 + z * 3)) % 9);
    const g = new T.Group(); g.position.set(x, BY, z); g.rotation.y = o.yaw || 0;
    const kind = o.kind || (o.label ? 'chip' : 'chip');
    let roofY = h + 0.6;
    if (kind === 'tower') {
      const v = Math.floor(rnd() * 5), side = litM('glass', glassTex, v, pick(TINTS), pick(['#ffffff', '#e2eaff', '#eafff2', '#fff0e2', '#f0e8ff']), 0.55), roof = plainRoof();
      const tiers = h > 20 ? (rnd() < 0.55 ? 2 : rnd() < 0.5 ? 3 : 1) : 1, fr = { 1: [1], 2: [0.66, 0.34], 3: [0.5, 0.3, 0.2] }[tiers];
      let y = 2.2, tw = w, td = d;
      const lob = mk(boxU(w + 0.6, 1.6, d + 0.6, 4), M('lobbyM', () => toon('#ffffff', { map: lobbyTex(false), emissive: '#ffd9a0', emissiveMap: lobbyTex(true), emissiveIntensity: 0.45 })), 0.5); lob.position.y = 1.4; g.add(lob);
      const can = mk(new T.BoxGeometry(w + 1.4, 0.15, 0.9), M('canopyM', () => toon('#c8b070')), 0.3); can.position.set(0, 2.3, d / 2 + 0.7); g.add(can);
      for (let t = 0; t < tiers; t++) {
        const th = Math.max(2, (h - 1.6) * fr[t]);
        const b = mk(boxU(tw, th, td, 6), [side, side, roof, roof, side, side], 0.8); b.position.y = y + th / 2; g.add(b);
        const lg = mk(new T.BoxGeometry(tw + 0.45, 0.35, td + 0.45), M('ledgeM', () => toon('#4a4854')), 0.4); lg.position.y = y + th + 0.17; g.add(lg);
        // a wing on the first tier now and then (an L of a building)
        if (t === 0 && rnd() < 0.3) { const ww = w * (0.4 + rnd() * 0.3), wh = th * (0.35 + rnd() * 0.3), wing = mk(boxU(ww, wh, d * 0.8, 6), [side, side, roof, roof, side, side], 0.7); wing.position.set((w / 2 + ww / 2) * (rnd() < 0.5 ? -1 : 1), y + wh / 2, 0); g.add(wing); }
        y += th + 0.35; if (t < tiers - 1) { tw *= 0.74; td *= 0.74; }
      }
      roofY = roofThings(K, sc, CC, g, tw, td, y);
    } else if (kind === 'chip') {
      const v = o.label ? 0 : Math.floor(rnd() * 3), label = o.label || pick(LABELS);
      const side = litM('chip', chipTex, v, pick(TINTS), '#ffffff', 0.5), top = M('top|' + label + '|' + v, () => toon('#ffffff', { map: roofTex(label, v) }));
      const body = mk(boxU(w, h, d, 4), [side, side, top, side, side, side], 0.8); body.position.y = h / 2 + 0.6; g.add(body);
      const nL = Math.max(3, Math.round(w / 1.6));
      for (let i = 0; i < nL; i++) for (const sd of [-1, 1]) CC.legs.push(new T.Matrix4().compose(g.position.clone().add(new T.Vector3(-w / 2 + (i + 0.5) * w / nL, 0.5, sd * (d / 2 + 0.35)).applyAxisAngle(new T.Vector3(0, 1, 0), g.rotation.y)), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), g.rotation.y), new T.Vector3(0.5, 1.2, 0.9)));
      const par = mk(new T.BoxGeometry(w + 0.2, 0.3, d + 0.2), M('parM', () => toon('#3a3844')), 0.4); par.position.y = h + 0.6 + 0.08; g.add(par);
      if (!o.label) roofThings(K, sc, CC, g, w, d, h + 0.6, { roll: 0.75 + rnd() * 0.25 });
    } else if (kind === 'board') {
      // a little circuit board standing in its slot: solder mask in its own colour, parts on both faces, a row of LEDs
      const pcbCol = pick(['#1f6a3c', '#1f4a8a', '#1f6a3c', '#1a1a22', '#4a2a7a', '#2a6a5a']), th = 0.6;
      const face = M('pcb|' + pcbCol, () => toon('#ffffff', { map: (() => { const t = ARCADE.pcbTex({ col: pcbCol, seed: pcbCol.length }).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; return t; })() }));
      const edgeM = M('pcbEdge', () => toon('#c8b890'));
      const slot = mk(boxU(w + 1.6, 2.2, 2.6, 2), M('slotM', () => toon('#ffffff', { map: K3D.paint('cc-slot', 64, 64, (c, W2, H2) => { c.fillStyle = '#1c1c22'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#e8c060'; for (let x = 4; x < W2; x += 8) c.fillRect(x, 20, 3, 24); }, { repeat: true }) })), 0.6); slot.position.y = 1.1; g.add(slot);
      const card = mk(boxU(w, h, th, 8), [edgeM, edgeM, edgeM, edgeM, face, face], 0.8); card.position.y = 2.2 + h / 2; g.add(card);
      // parts: chips (black blocks, one printed top for all), electrolytic caps standing out, resistors lying across
      const chipM = M('bchip', () => toon('#ffffff', { map: ARCADE.chipTex('VDP-11') })), capM = M('bcap|' + pcbCol, () => toon(pick(['#2a4ab8', '#1c1c24', '#3a2a6a'])));
      const capTop = M('bcapTop', () => toon('#c8ccd4')), resM = M('bres', () => toon('#d8c08a'));
      for (const sd of [-1, 1]) {
        const n = Math.max(3, Math.round(w * h / 26));
        for (let k = 0; k < n; k++) {
          const px = (rnd() - 0.5) * (w - 2), py = 3.4 + rnd() * (h - 3), r0 = rnd();
          if (r0 < 0.5) { const cw = 1.4 + rnd() * 2.2, ch = 1.0 + rnd() * 1.6, cb = mk(new T.BoxGeometry(cw, ch, 0.5), [chipM, chipM, chipM, chipM, chipM, chipM], 0.5); cb.position.set(px, py, sd * (th / 2 + 0.25)); g.add(cb); }
          else if (r0 < 0.8) { const cr = 0.35 + rnd() * 0.35, cl = 1.0 + rnd() * 1.2, cy = mk(new T.CylinderGeometry(cr, cr, cl, 14).rotateX(Math.PI / 2), [capM, capTop, capTop], 0.5); cy.position.set(px, py, sd * (th / 2 + cl / 2)); g.add(cy); }
          else { const rs = mk(K3D.geo('cc-bres', () => new T.CapsuleGeometry(0.16, 0.8, 4, 8).rotateZ(Math.PI / 2)), resM, 0.4); rs.position.set(px, py, sd * (th / 2 + 0.18)); g.add(rs); }
        }
      }
      g.updateMatrixWorld(true);
      const nLed = Math.max(3, Math.round(w / 1.6)); for (let k = 0; k < nLed; k++) { const p = g.localToWorld(new T.Vector3(-w / 2 + (k + 0.5) * w / nLed, 2.2 + h - 0.5, th / 2 + 0.12)); sc.B.add(p.x, p.y, p.z, k % 4 === 1 ? '#ff5a4a' : '#5aff8a', { size: 0.13, speed: k % 3 ? 0 : 2, phase: k }); }
      for (let k = 0; k < 2 + rnd() * 3; k++) { const p = g.localToWorld(new T.Vector3((rnd() - 0.5) * (w - 1), 2.2 + h, 0)); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['sit', 'wave', 'idle', 'fish']), yaw: g.rotation.y + (rnd() < 0.5 ? 0 : Math.PI), s: 2.0 }); }
      roofY = 2.2 + h;
      o.crowd = false;
    } else if (kind === 'conn') {
      const v = Math.floor(rnd() * 4), side = litM('conn', connTex, v, pick(TINTS), '#ffffff', 0.5), top = M('conntop|' + v, () => toon(['#bfb08a', '#222228', '#24427a', '#d8d4cc'][v]));
      const body = mk(boxU(w, h, d, 4), [side, side, top, top, side, side], 0.8); body.position.y = h / 2 + 0.6; g.add(body);
      // gold pins in two rows along the roof
      const nP = Math.max(3, Math.round(w / 1.3));
      for (let i = 0; i < nP; i++) for (const sd of [-0.25, 0.25]) CC.gold.push(new T.Matrix4().compose(g.position.clone().add(new T.Vector3(-w / 2 + (i + 0.5) * w / nP, h + 0.6 + 1.0, sd * d).applyAxisAngle(new T.Vector3(0, 1, 0), g.rotation.y)), new T.Quaternion(), new T.Vector3(0.32, 2.0, 0.32)));
    } else if (kind === 'sink') {
      const col = pick(['#c8ccd8', '#2c2e36', '#3a5a9a', '#c8ccd8', '#8a4a2a']), fm = metal(col), bh = Math.max(1.2, h * 0.18);
      const base = mk(new T.BoxGeometry(w, bh, d), fm, 0.6); base.position.y = 0.6 + bh / 2; g.add(base);
      const nF = Math.max(4, Math.round(w / 0.95));
      for (let i = 0; i < nF; i++) { const f = mk(new T.BoxGeometry(0.22, h - bh, d), fm, 0.35); f.position.set(-w / 2 + 0.11 + i * (w - 0.22) / (nF - 1), 0.6 + bh + (h - bh) / 2, 0); g.add(f); }
      const fan = ARCADE.gear(K, { r: Math.min(w, d) * 0.32, teeth: 7, th: 0.3, spokes: 7, col: '#2a2a34' }); fan.rotation.x = -Math.PI / 2; fan.position.set(0, h + 1.0, 0); fan.userData.live = true; g.add(fan); CC.fans.push({ fan, sp: 2 + rnd() * 3 });
      const fr = mk(new T.TorusGeometry(Math.min(w, d) * 0.36, 0.18, 6, 24).rotateX(Math.PI / 2), M('fanRing', () => toon('#3a3844')), 0.4); fr.position.y = h + 1.0; g.add(fr);
      roofY = h + 0.6;
    } else if (kind === 'switch') {
      const col = pick(['#c83a2a', '#2a5ac8', '#c83a2a', '#2a8a5a']), bm = M('swb|' + col, () => toon(col)), lm = M('swl', () => toon('#f0ece0'));
      const body = mk(boxU(w, h, d, 4), [bm, bm, bm, bm, bm, bm], 0.8); body.position.y = h / 2 + 0.6; g.add(body);
      const lab = new T.Mesh(new T.PlaneGeometry(w * 0.8, Math.min(1.2, h * 0.3)), M('swlab', () => toon('#ffffff', { map: K3D.paint('cc-swlab', 256, 48, (c, W2, H2) => { c.clearRect(0, 0, W2, H2); c.fillStyle = '#f0ece0'; c.font = 'bold 30px monospace'; c.fillText('ON', 6, 36); for (let k = 0; k < 8; k++) c.fillText(String(k + 1), 70 + k * 23, 36); }), transparent: true }))); lab.position.set(0, h * 0.7 + 0.6, d / 2 + 0.02); g.add(lab);
      const n = Math.max(3, Math.round(w / 1.5));
      for (let k = 0; k < n; k++) { const up = rnd() < 0.5, sl = mk(new T.BoxGeometry(0.7, 0.2, d * 0.6), M('swslot', () => toon('#1a1a20')), 0.3); sl.position.set(-w / 2 + (k + 0.5) * w / n, h + 0.7, 0); g.add(sl); const lv = mk(K3D.geo('cc-lever', () => new T.BoxGeometry(0.5, 0.7, 0.8)), lm, 0.4); lv.position.set(-w / 2 + (k + 0.5) * w / n, h + 0.95, (up ? -1 : 1) * d * 0.17); g.add(lv); }
    } else if (kind === 'coil') {
      // a toroid coil lying flat: copper winding all round, a little pitch inside with players and a crowd on the rim
      const R0 = Math.max(w, d) / 2, rt = R0 * 0.3;
      const cop = M('copper', () => toon('#ffffff', { map: (() => { const t = K3D.paint('cc-wind', 64, 16, (c, W2, H2) => { c.fillStyle = '#c87a3a'; c.fillRect(0, 0, W2, H2); for (let x = 0; x < W2; x += 8) { c.fillStyle = 'rgba(70,30,8,0.7)'; c.fillRect(x, 0, 2, H2); c.fillStyle = 'rgba(255,214,160,0.45)'; c.fillRect(x + 4, 0, 2, H2); } }, { repeat: true }).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(12, 1); return t; })() }));
      const tor = mk(new T.TorusGeometry(R0 - rt, rt, 14, 48).rotateX(Math.PI / 2), cop, 1.0); tor.position.y = 0.6 + rt; g.add(tor);
      const pitch = new T.Mesh(new T.CircleGeometry(R0 - rt * 2, 32).rotateX(-Math.PI / 2), M('pitchM', () => toon('#ffffff', { map: K3D.paint('cc-pitch', 128, 128, (c, W2, H2) => { c.fillStyle = '#3a8a3a'; c.fillRect(0, 0, W2, H2); for (let y = 0; y < H2; y += 16) { c.fillStyle = y % 32 ? '#3a8a3a' : '#347e34'; c.fillRect(0, y, W2, 16); } c.strokeStyle = '#e8e8e0'; c.lineWidth = 2; c.beginPath(); c.arc(64, 64, 16, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 64); c.lineTo(W2, 64); c.stroke(); }) })));
      pitch.position.y = 0.65; g.add(pitch);
      g.updateMatrixWorld(true);
      for (let k = 0; k < 14; k++) { const a = rnd() * 6.28, p = g.localToWorld(new T.Vector3(Math.cos(a) * (R0 - rt), 0.6 + rt * 2, Math.sin(a) * (R0 - rt))); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['cheer', 'cheer', 'wave', 'idle']), yaw: -a + Math.PI / 2, s: 1.8 }); }
      for (let k = 0; k < 6; k++) { const p = g.localToWorld(new T.Vector3((rnd() - 0.5) * (R0 - rt * 2), 0.7, (rnd() - 0.5) * (R0 - rt * 2))); sc.crit.add(p.x, p.y, p.z, { kind: k % 2 ? 0 : 1, act: pick(['walk', 'cheer', 'dance']), yaw: rnd() * 6.28, s: 1.8 }); }
      roofY = 0.6 + rt * 2; o.crowd = false;
    } else if (kind === 'xfmr') {
      const core = M('lam', () => toon('#ffffff', { map: K3D.paint('cc-lam', 32, 64, (c, W2, H2) => { c.fillStyle = '#6a6e78'; c.fillRect(0, 0, W2, H2); for (let y = 0; y < H2; y += 3) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, y, W2, 1); } }, { repeat: true }) }));
      const body = mk(boxU(w, h, d, 3), core, 0.8); body.position.y = h / 2 + 0.6; g.add(body);
      const wnd = mk(new T.CylinderGeometry(d * 0.42, d * 0.42, w * 0.55, 24).rotateZ(Math.PI / 2), M('copperW', () => toon('#c87a3a', { map: ARCADE.brassTex('#c87a3a') })), 0.6); wnd.position.y = h * 0.5 + 0.6; wnd.scale.set(1, 1, 1.2); g.add(wnd);
      const tape = mk(new T.BoxGeometry(w * 0.56, h * 0.16, d * 1.02), M('tapeM', () => toon('#ffffff', { map: K3D.paint('cc-tape', 64, 16, (c, W2, H2) => { c.fillStyle = '#e8c83a'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#1a1a1a'; for (let x = -16; x < W2; x += 16) { c.beginPath(); c.moveTo(x, H2); c.lineTo(x + 8, 0); c.lineTo(x + 16, 0); c.lineTo(x + 8, H2); c.fill(); } }, { repeat: true }) })), 0.4); tape.position.y = h * 0.5 + 0.6; g.add(tape);
      for (const sx of [-1, 1]) { const ins = mk(K3D.geo('cc-ins', () => new T.CylinderGeometry(0.35, 0.5, 1.6, 10).translate(0, 0.8, 0)), M('insM', () => toon('#8a5a3a')), 0.4); ins.position.set(sx * w * 0.3, h + 0.6, 0); g.add(ins); }
    } else if (kind === 'led') {
      // a giant LED on its two legs: the lighthouse of its block (a soft colour, a slow pulse; not a floodlight)
      const col = pick(['#ff5a4a', '#5aff8a', '#ffd23a', '#4ae8ff']), lm2 = M('ledM|' + col, () => toon(col, { emissive: col, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 }));
      for (const sx of [-1, 1]) { const lg = mk(K3D.geo('cc-ledleg', () => new T.CylinderGeometry(0.12, 0.12, 1, 6).translate(0, 0.5, 0)), metal('#c8ccd4'), 0.3); lg.position.x = sx * 0.6; lg.scale.y = h * 0.55 + (sx > 0 ? 1 : 0); g.add(lg); }
      const body = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, h * 0.35, 20), lm2); body.position.y = h * 0.55 + h * 0.175; g.add(body);
      const dome = new T.Mesh(new T.SphereGeometry(1.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lm2); dome.position.y = h * 0.55 + h * 0.35; g.add(dome);
      const rim = mk(new T.CylinderGeometry(1.75, 1.75, 0.3, 20), lm2, 0.4); rim.position.y = h * 0.55 + 0.15; g.add(rim);
      g.updateMatrixWorld(true); const p = g.localToWorld(new T.Vector3(0, h * 0.55 + h * 0.3, 0)); sc.G.add(p.x, p.y, p.z, 5, col, 0.12, 0.2);
      roofY = h * 0.9 + 1.5; o.crowd = false;
    } else if (kind === 'pot') {
      // a potentiometer roundabout: a square body, a big ridged knob turning slowly, creatures riding round on it
      const bm = M('potB', () => toon('#2a4a9a')), body = mk(new T.BoxGeometry(w, 2, w), bm, 0.6); body.position.y = 1.6; g.add(body);
      const knob = new T.Group(); knob.position.y = 2.6; knob.userData.live = true; g.add(knob);
      const kb = mk(new T.CylinderGeometry(w * 0.38, w * 0.4, 1.8, 18), M('potK', () => toon('#e8e4dc')), 0.6); kb.position.y = 0.9; knob.add(kb);
      const slotL = new T.Mesh(new T.BoxGeometry(w * 0.6, 0.1, 0.3), M('potS', () => toon('#3a3844'))); slotL.position.y = 1.85; knob.add(slotL);
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28, rd = LIFE.actor({ kind: pick(['blip', 'stack', 'floaty']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 1.4 }); rd.position.set(Math.cos(a) * w * 0.28, 1.85, Math.sin(a) * w * 0.28); rd.rotation.y = -a; knob.add(rd); CC.riders.push(rd); }
      CC.knobs.push(knob); roofY = 4.5; o.crowd = false;
    }
    K.add(g);
    g.updateMatrixWorld(true);
    // creatures on the roof
    if (o.crowd !== false && rnd() < 0.4) for (let k = 0; k < 2 + rnd() * 3; k++) { const p = g.localToWorld(new T.Vector3((rnd() - 0.5) * w * 0.6, roofY + 0.2, (rnd() - 0.5) * d * 0.5)); sc.crit.add(p.x, p.y, p.z, { kind: Math.floor(rnd() * 7), act: pick(['cheer', 'wave', 'idle', 'dance', 'sit', 'cheer']), yaw: rnd() * 6.28, s: 2.2 }); }
    foot.push({ x, z, r: Math.max(w, d) * 0.6 });
    if (!CC.where) CC.where = {}; (CC.where[kind] = CC.where[kind] || []).push([Math.round(x), Math.round(z), Math.round(h)]);
    return g;
  }

  function processor(K, sc, CC) {
    const g = new T.Group(); g.position.copy(C0); K.add(g);
    // the package on the board: a black square with gold pads round its edge, a lid with its (made-up) name
    const pk = mk(new T.BoxGeometry(36, 3, 36), toon('#1a1a22', { map: ARCADE.grimeTex() }), 1); pk.position.y = 1.5; g.add(pk);
    for (let i = 0; i < 24; i++) for (const [sx, sz, rot] of [[1, 0, 0], [-1, 0, 0], [0, 1, 1], [0, -1, 1]]) {
      const p = new T.Vector3(sx ? sx * 18.6 : -16.5 + i * 1.43, 0.3, sz ? sz * 18.6 : -16.5 + i * 1.43);
      CC.pads.push(new T.Matrix4().compose(g.position.clone().add(p), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rot ? Math.PI / 2 : 0), new T.Vector3(1, 1, 1)));
    }
    const lid = mk(new T.BoxGeometry(30, 1.6, 30), toon('#b8bcc8', { map: ARCADE.brassTex('#b8bcc8') }), 0.8); lid.position.y = 3.8; g.add(lid);
    const lab = new T.Mesh(new T.PlaneGeometry(14, 4).rotateX(-Math.PI / 2), toon('#ffffff', { map: K3D.paint('cc-cpulab', 512, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2a2a34'; c.font = 'bold 70px monospace'; c.textAlign = 'center'; c.fillText('PX-4300', w / 2, 70); c.font = 'bold 34px monospace'; c.fillText('43 MHz  ·  CITY CORE', w / 2, 130); }), transparent: true }));
    lab.position.set(-6, 4.62, 12); g.add(lab);
    // the tower: dark glass offices (blinds, plants, people at the lit windows), a thin seam of light up each corner
    const TH = 56, TW = 22;
    const glass = litM('glass', glassTex, 3, '#d6ecff', '#e2eaff', 0.55);
    const tw = mk(boxU(TW, TH, TW, 6), glass, 1.2); tw.position.y = 4.6 + TH / 2; g.add(tw);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const sm2 = new T.Mesh(new T.BoxGeometry(0.3, TH, 0.3), K3D.flat(hot('#4ae8ff', 0.95))); sm2.position.set(sx * (TW / 2 + 0.1), 4.6 + TH / 2, sz * (TW / 2 + 0.1)); g.add(sm2); }
    // setbacks with ledges every 14 m, and on each ledge a row of little balconies with plants
    for (let y = 14; y < TH; y += 14) {
      const lg = mk(new T.BoxGeometry(TW + 1.4, 0.6, TW + 1.4), K3D.mat('cc-ledge', () => toon('#3a3844')), 0.5); lg.position.y = 4.6 + y; g.add(lg);
      for (let k = 0; k < 4; k++) for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const u = [-8.5, -5, 5, 8.5][k], px = sx ? sx * (TW / 2 + 0.45) : u, pz = sz ? sz * (TW / 2 + 0.45) : u;
        const pot = mk(K3D.geo('cc-ppot', () => new T.BoxGeometry(1.2, 0.45, 0.5)), M('ppotM', () => toon('#6a4a34')), 0.3); pot.position.set(px, 4.6 + y + 0.52, pz); if (sx) pot.rotation.y = Math.PI / 2; g.add(pot);
        const bush = mk(K3D.geo('cc-pbush', () => new T.IcosahedronGeometry(0.45, 0)), M('leafM|' + (k % 3), () => toon(['#4a9a4a', '#3a8a5a', '#6aa83a'][k % 3])), 0.3); bush.position.set(px, 4.6 + y + 1.0, pz); g.add(bush);
      }
    }
    // the crown: a heat sink (a base plate, rows of tall fins), the fan in the middle turning, warning lamps
    const top = 4.6 + TH;
    const plate = mk(new T.BoxGeometry(TW + 2, 1.4, TW + 2), toon('#9aa0b0', { map: ARCADE.brassTex('#9aa0b0') }), 0.8); plate.position.y = top + 0.7; g.add(plate);
    const finM = toon('#c8ccd8', { map: ARCADE.brassTex('#c8ccd8'), emissive: '#4a5878', emissiveIntensity: 0.15 });
    for (let i = 0; i < 13; i++) { if (i >= 5 && i <= 7) continue; const fin = mk(K3D.geo('cc-fin', () => new T.BoxGeometry(0.5, 14, TW + 2)), finM, 0.4); fin.position.set(-TW / 2 - 0.5 + i * (TW + 1) / 12, top + 1.4 + 7, 0); g.add(fin); }
    for (const sz of [-1, 1]) for (let i = 5; i <= 7; i++) { const fin = mk(K3D.geo('cc-fin2', () => new T.BoxGeometry(0.5, 14, 6)), finM, 0.4); fin.position.set(-TW / 2 - 0.5 + i * (TW + 1) / 12, top + 1.4 + 7, sz * (TW / 2 - 2)); g.add(fin); }
    const fan = ARCADE.gear(K, { r: 4.6, teeth: 7, th: 0.5, spokes: 7, col: '#2a2a34' }); fan.rotation.x = -Math.PI / 2; fan.position.set(0, top + 4, 0); fan.userData.live = true; g.add(fan); CC.fan = fan;
    const ring = mk(new T.TorusGeometry(5.2, 0.4, 8, 40).rotateX(Math.PI / 2), toon('#3a3844'), 0.5); ring.position.set(0, top + 4, 0); g.add(ring);
    g.updateMatrixWorld(true);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = g.localToWorld(new T.Vector3(sx * (TW / 2 + 1), top + 15.6, sz * (TW / 2 + 1))); sc.B.add(p.x, p.y, p.z, '#ff3a2a', { size: 0.45, speed: 0.9, phase: 0, blink: true }); sc.G.add(p.x, p.y, p.z, 2, '#ff3a2a', 0.2, 0); }
    // a ring of lamps round the crown's top, chasing
    const cr = g.localToWorld(new T.Vector3(0, top + 15.4, 0)); sc.B.ring([cr.x, cr.y, cr.z], TW / 2 + 1.6, 44, ['#4ae8ff', '#fff6dc'], { size: 0.24, speed: 3 });
    // the searchlights: two beams sweeping the dark above the city
    CC.beams = [0, 1].map(k => { const p = g.localToWorld(new T.Vector3(k ? 6 : -6, top + 15, k ? -6 : 6)); const b = ARCADE.shaft(K, p.toArray(), [p.x, p.y + 120, p.z], 3.2, '#cfe8ff', 0.06); return { b, p, ph: k * Math.PI }; });
    // a faint glow round the tower, its light on the board
    const mid = g.localToWorld(new T.Vector3(0, 30, 0)); sc.G.add(mid.x, mid.y, mid.z, 34, '#4ae8ff', 0.02, 0);
    sc.G.add(C0.x, BY + 4, C0.z, 60, '#4ae8ff', 0.035, 0);
    sc.lamps.add(g.localToWorld(new T.Vector3(0, 12, TW)), '#9ae8ff', 2.4, 40);
    // the window washer: a cradle that goes up and down the front, a creature with a squeegee
    const cradle = new T.Group(); g.add(cradle);
    const cb = mk(new T.BoxGeometry(5, 0.4, 1.2), toon('#ffe24a'), 0.5); cradle.add(cb);
    for (const sx of [-1, 1]) { const rail = mk(new T.BoxGeometry(0.15, 1.2, 0.15), toon('#ffe24a'), 0.3); rail.position.set(sx * 2.4, 0.6, 0.5); cradle.add(rail); const rope = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, TH, 4).translate(0, TH / 2, 0), toon('#d8d4c8')); rope.position.set(sx * 2.4, 0, 0); cradle.add(rope); }
    const wsh = LIFE.actor({ kind: 'worker', col: '#5aff8a', col2: '#ffffff', hat: 'hard', s: 2.2 }); wsh.position.set(0.5, 0.2, 0); wsh.rotation.y = Math.PI; cradle.add(wsh);
    cradle.position.set(0, 20, TW / 2 + 0.7); CC.washer = { cradle, wsh, TH };
    return g;
  }


  // a blimp: a striped envelope, fins, a lit gondola with passengers, propellers, an LED sign scrolling down each side,
  // nav lights blinking; it goes round the city on a slow circle, bobbing
  function blimp(K, sc, o) {
    const g = new T.Group(); g.userData.live = true; K.add(g);
    const env = K3D.paint('cc-blimp|' + o.col, 64, 256, (c, w, h) => {
      c.fillStyle = o.col; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, y, w, 12); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, y + 28, w, 4); }
      c.fillStyle = '#f4efe4'; c.fillRect(0, h / 2 - 22, w, 44); c.fillStyle = '#2a2430'; c.fillRect(0, h / 2 - 24, w, 3); c.fillRect(0, h / 2 + 21, w, 3);
    });
    const body = mk(K3D.geo('cc-blimp', () => new T.SphereGeometry(1, 40, 20).scale(3.6, 10, 3.6).rotateZ(Math.PI / 2)), toon('#ffffff', { map: env }), 1.1); g.add(body);
    const finM = toon('#3a3442');
    for (let k = 0; k < 4; k++) { const fin = mk(K3D.geo('cc-fin', () => new T.BoxGeometry(2.8, 2.3, 0.22).translate(0, 2.25, 0)), finM, 0.6); fin.position.x = -7.9; fin.rotation.x = k * Math.PI / 2 + Math.PI / 4; g.add(fin); }
    const gon = mk(K3D.geo('cc-gon', () => new T.BoxGeometry(4.4, 1.5, 1.8)), toon('#2a2430'), 0.6); gon.position.y = -4.1; g.add(gon);
    for (const sz of [-1, 1]) { const wn = new T.Mesh(K3D.geo('cc-gonw', () => new T.PlaneGeometry(3.6, 0.6)), K3D.mat('cc-gonwM', () => K3D.flat(hot('#fff0c8', 1.15)))); wn.position.set(0, -4.0, sz * 0.91); if (sz < 0) wn.rotation.y = Math.PI; g.add(wn); }
    for (let n = 0; n < 3; n++) { const ps = LIFE.actor({ kind: pick(['blip', 'floaty', 'stack']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 0.8 }); ps.position.set(-1.2 + n * 1.2, -3.35, 0); g.add(ps); }
    const props = []; for (const sz of [-1, 1]) { const pr = new T.Group(); pr.position.set(-2.6, -4.1, sz * 1.3); const bl = mk(K3D.geo('cc-prop', () => new T.BoxGeometry(0.12, 1.8, 0.24)), toon('#d8d4c8'), 0.3); pr.add(bl); g.add(pr); props.push(pr); }
    // the sign: an LED board on each side, the message scrolling along it
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 64; const cx = cv.getContext('2d');
    cx.fillStyle = '#0a0808'; cx.fillRect(0, 0, 1024, 64); cx.font = 'bold 44px monospace'; cx.textBaseline = 'middle'; cx.fillStyle = o.sign;
    const tw = cx.measureText(o.text).width; for (let x = 0; x < 1024; x += tw) cx.fillText(o.text, x, 34);
    cx.fillStyle = 'rgba(0,0,0,0.55)'; for (let x = 0; x < 1024; x += 4) cx.fillRect(x, 0, 1, 64); for (let y = 0; y < 64; y += 4) cx.fillRect(0, y, 1024, 1);
    const tex = new T.CanvasTexture(cv); tex.wrapS = T.RepeatWrapping; tex.repeat.set(0.4, 1); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const sm = new T.MeshBasicMaterial({ map: tex, toneMapped: false, color: new T.Color(1.2, 1.2, 1.2), side: T.DoubleSide });
    for (const sz of [-1, 1]) { const sg = new T.Mesh(new T.PlaneGeometry(11, 1.6), sm); sg.position.set(0.4, 0, sz * 3.62); if (sz < 0) sg.rotation.y = Math.PI; g.add(sg); }
    const nav = [sc.G.add(0, -9999, 0, 1.0, '#ff3a2a', 0.6, 0), sc.G.add(0, -9999, 0, 1.0, '#5aff8a', 0.6, 0), sc.G.add(0, -9999, 0, 2.2, '#fff0c8', 0.2, 0)];
    const b = { g, props, tex, nav, o, a: o.ph };
    b.place = (t, dt) => {
      b.a += o.sp * dt; tex.offset.x = (tex.offset.x + dt * 0.05) % 1;
      const x = C0.x + Math.cos(b.a) * o.r, z = C0.z + Math.sin(b.a) * o.r, y = BY + o.h + Math.sin(t * 0.4 + o.ph) * 1.2;
      g.position.set(x, y, z); const sg = Math.sign(o.sp), dx = -Math.sin(b.a) * sg, dz = Math.cos(b.a) * sg; g.rotation.set(0, Math.atan2(-dz, dx), Math.sin(t * 0.3 + o.ph) * 0.04);
      for (const pr of props) pr.rotation.x += dt * 22;
      g.updateMatrixWorld(true);
      const blink = Math.floor(t * 1.4 + o.ph) % 2 === 0;
      const p1 = g.localToWorld(new T.Vector3(-9.6, 3.2, 0)), p2 = g.localToWorld(new T.Vector3(-9.6, -3.2, 0)), p3 = g.localToWorld(new T.Vector3(0, -4.9, 0));
      sc.G.set(nav[0], p1.x, p1.y, p1.z, blink ? 1.0 : 0.01); sc.G.set(nav[1], p2.x, p2.y, p2.z, blink ? 0.01 : 1.0); sc.G.set(nav[2], p3.x, p3.y, p3.z, 2.2);
    };
    b.place(0, 0);
    return b;
  }

  // ribbon cables: wide flat grey cables (one red edge, the rest grey stripes) slung across the dark over the city from
  // far wall to far wall, clips and little work lamps along them, creatures walking the top
  function ribbons(K, sc, CC) {
    const rt = K3D.paint('cc-ribbon', 64, 16, (c, w, h) => {
      c.fillStyle = '#9a98a4'; c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) { c.fillStyle = x === 0 ? '#c83a2a' : x % 8 ? '#a8a6b2' : '#8a8894'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, 0, 1, h); }
    }, { repeat: true });
    const mat = toon('#ffffff', { map: rt, side: T.DoubleSide });
    for (const [a0, off, low, wdt] of [[0.3, 140, 54, 7], [2.2, 150, 60, 6], [4.4, 132, 50, 8]]) {
      // a chord across the city, offset from the processor so it never meets the tower; anchored high at both ends
      const n = new T.Vector3(Math.cos(a0), 0, Math.sin(a0)), t = new T.Vector3(-n.z, 0, n.x), mid = C0.clone().addScaledVector(n, off);
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8 * 2 - 1; pts.push(mid.clone().addScaledVector(t, u * 230).setY(BY + low + (u * u) * 120)); }
      const cv = new T.CatmullRomCurve3(pts), N = 160, pos = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) { const p = cv.getPointAt(i / N); for (const sd of [-1, 1]) { pos.push(p.x + n.x * sd * wdt / 2, p.y, p.z + n.z * sd * wdt / 2); uv.push(sd < 0 ? 0 : wdt / 4, i / N * 460 / 6); } if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      K.add(mk(geo, mat, 0.9));
      // clips every so often, each with a little lamp under it, and creatures out on the low part of the span
      for (let k = 1; k < 14; k++) {
        const u = k / 14, p = cv.getPointAt(u);
        const clip = mk(K3D.geo('cc-clip', () => new T.BoxGeometry(1.0, 0.6, 1)), K3D.mat('cc-clipM', () => toon('#3a3844')), 0.4); clip.scale.z = wdt + 0.6; clip.position.copy(p); clip.rotation.y = Math.atan2(n.x, n.z); K.add(clip);
        sc.G.add(p.x, p.y - 0.8, p.z, 1.6, pick(['#ffd27a', '#ffd27a', '#4ae8ff']), 0.32, rnd() < 0.2 ? 0.4 : 0);
        if (u > 0.3 && u < 0.7 && rnd() < 0.6) sc.crit.add(p.x + n.x * (rnd() - 0.5) * wdt * 0.6, p.y + 0.15, p.z + n.z * (rnd() - 0.5) * wdt * 0.6, { kind: pick([0, 4, 6, 1]), act: pick(['walk', 'sit', 'wave', 'fish', 'work']), yaw: Math.atan2(t.x, t.z) + (rnd() < 0.5 ? Math.PI : 0), s: 2.0 });
      }
    }
  }

  /* ---------- the streets ---------- */
  // a street: dark tarmac with tinned (silver) kerb lines and a dashed centre line; and the crossing at each junction,
  // zebra stripes on its four arms (cut out round the corners)
  const roadTex = () => K3D.paint('cc-road', 64, 64, (c, w, h) => {
    c.fillStyle = '#1d2321'; c.fillRect(0, 0, w, h); noise(c, w, h, 260, 0.08);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(14, 0, 6, h); c.fillRect(44, 0, 6, h); // tyre tracks
    c.fillStyle = '#8c929a'; c.fillRect(0, 0, 3, h); c.fillRect(w - 3, 0, 3, h);
    c.fillStyle = '#c8a640'; c.fillRect(31, 4, 2, 26);
  }, { repeat: true });
  const crossTex = () => K3D.paint('cc-cross', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const a = 40, b = 88; // the road runs between a and b (6 m of 16)
    c.fillStyle = '#1d2321'; c.fillRect(a, 0, b - a, h); c.fillRect(0, a, w, b - a); noise(c, w, h, 160, 0.06);
    c.clearRect(0, 0, a, a); c.clearRect(b, 0, w - b, a); c.clearRect(0, b, a, h - b); c.clearRect(b, b, w - b, h - b);
    c.fillStyle = '#e4e0d4';
    for (let x = a + 3; x < b - 3; x += 8) { c.fillRect(x, 6, 4, 26); c.fillRect(x, h - 32, 4, 26); }
    for (let y = a + 3; y < b - 3; y += 8) { c.fillRect(6, y, 26, 4); c.fillRect(w - 32, y, 26, 4); }
    c.fillStyle = '#8c929a'; for (const v of [a, b - 3]) { c.fillRect(v, 0, 3, a); c.fillRect(v, b, 3, h - b); c.fillRect(0, v, a, 3); c.fillRect(b, v, w - b, 3); }
  });
  // which stretches of a street something stands on (the road stops there, cars are hidden there)
  const blockedAt = (l, p) => l.cut.some(([a, b]) => p > a && p < b);

  function build(K, sc) {
    const CC = { t: 0, legs: [], pads: [], ups: [], gold: [], fans: [], knobs: [], riders: [], cars: [] };
    lanes = []; foot = [];
    // the trace's path in plan (so nothing is built on it)
    tracePts = []; for (let s = S0(); s < S1(); s += 3) { const f = R.at(s); tracePts.push({ x: f.p[0], z: f.p[2], w: W(s), y: f.p[1] }); }
    // the board: a vast circuit board under the whole city, a few of its traces faintly lit
    const bt = boardTex().clone(), bg = boardGlow().clone(); for (const t of [bt, bg]) { t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); }
    // (it ends in a thick edge just before the coin box: gold edge-connector fingers along it, the drop beyond)
    const board = new T.Mesh(new T.PlaneGeometry(600, 410).rotateX(-Math.PI / 2), toon('#ffffff', { map: bt, emissive: '#ffffff', emissiveMap: bg, emissiveIntensity: 0.3 }));
    board.position.set(C0.x, BY, BZ1 - 205); K.add(board);
    const edge = mk(new T.BoxGeometry(600, 3, 1), toon('#0c2a1a'), 1); edge.position.set(C0.x, BY - 1.5, BZ1 + 0.5); K.add(edge);
    { const n = 240, im = new T.InstancedMesh(K3D.geo('cc-finger', () => new T.BoxGeometry(1.4, 0.12, 5)), toon('#e8c060', { emissive: '#ffb040', emissiveIntensity: 0.15 }), n), m = new T.Matrix4();
      for (let i = 0; i < n; i++) { m.makeTranslation(C0.x - 290 + i * 2.42, BY + 0.06, BZ1 - 2.5); im.setMatrixAt(i, m); } K.add(im); }
    // the trace on its standoffs: a brass post every 13 m from its underside down to the board, a nut
    for (let s = A.city - 6; s < A.land3 - 4; s += 13) {
      if (L.springs.some(sp => s > sp.s0 - 4 && s < sp.s1 + 4)) continue;
      const f = R.at(s), top = vv(R.bankLocal(s, 0, -0.5, f)), h = top.y - BY;
      if (h < 1) continue;
      const post = mk(K3D.geo('cc-post', () => new T.CylinderGeometry(0.7, 0.9, 1, 10).translate(0, 0.5, 0)), K3D.mat('cc-postM', () => toon('#c89a48', { map: ARCADE.brassTex('#c89a48') })), 0.6); post.position.set(top.x, BY, top.z); post.scale.y = h; K.add(post);
      const nut = mk(K3D.geo('cc-nut', () => new T.CylinderGeometry(1.4, 1.4, 0.6, 6)), K3D.mat('cc-nutM', () => toon('#d8b060')), 0.5); nut.position.set(top.x, BY + 0.3, top.z); K.add(nut);
      sc.G.add(top.x, BY + 0.4, top.z, 2.4, '#ffd27a', 0.04, 0);
    }
    processor(K, sc, CC);
    // the streets: a grid of them, a ring road hugging the processor's package, every 44 m out from it
    const ZMIN = BZ1 - 408, ZMAX = BZ1 - 10, XMIN = C0.x - 298, XMAX = C0.x + 298;
    for (let k = -6; k <= 6; k++) {
      if (k === 0) continue; const off = Math.sign(k) * (24 + 44 * (Math.abs(k) - 1));
      const x = C0.x + off; if (x > XMIN + 8 && x < XMAX - 8) lanes.push({ x: true, at: x, a0: ZMIN, a1: ZMAX, cut: [] });
      const z = C0.z + off; if (z > ZMIN + 8 && z < ZMAX - 4) lanes.push({ x: false, at: z, a0: XMIN, a1: XMAX, cut: [] });
    }
    // the stories go down first (their buildings stand where the story needs them; the streets stop at them)
    stories(K, sc, CC);
    storiesMore(K, sc, CC);
    for (const l of lanes) for (const f of foot) if (Math.abs((l.x ? f.x : f.z) - l.at) < f.r + ROAD / 2) { const c = l.x ? f.z : f.x; l.cut.push([c - f.r - 1, c + f.r + 1]); }
    {
      const rm = M('roadM', () => toon('#ffffff', { map: roadTex() }));
      for (const l of lanes) {
        // the open stretches between whatever stands on the street
        const cuts = l.cut.slice().sort((a, b) => a[0] - b[0]); let p0 = l.a0;
        const runs = []; for (const [a, b] of cuts) { if (a > p0 + 2) runs.push([p0, Math.min(a, l.a1)]); p0 = Math.max(p0, b); } if (p0 < l.a1 - 2) runs.push([p0, l.a1]);
        for (const [a, b] of runs) {
          const len = b - a, geo = new T.PlaneGeometry(ROAD, len).rotateX(-Math.PI / 2), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * len / 6);
          const m = new T.Mesh(geo, rm); if (l.x) m.position.set(l.at, BY + 0.05, (a + b) / 2); else { m.rotation.y = Math.PI / 2; m.position.set((a + b) / 2, BY + 0.05, l.at); } K.add(m);
        }
      }
      // the junctions
      const xs = lanes.filter(l => l.x), zs = lanes.filter(l => !l.x), jm = [];
      for (const a of xs) for (const b of zs) if (!blockedAt(a, b.at) && !blockedAt(b, a.at)) jm.push([a.at, b.at]);
      const im = new T.InstancedMesh(new T.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), M('crossM', () => toon('#ffffff', { map: crossTex(), alphaTest: 0.5 })), jm.length), m4 = new T.Matrix4();
      jm.forEach(([x, z], i) => { m4.makeTranslation(x, BY + 0.09, z); im.setMatrixAt(i, m4); }); K.add(im);
    }
    // the blocks: many kinds of part, each a home or a workplace. Beside the trace they stand about as tall as it runs
    // (so the ride weaves between lit towers and standing circuit boards); further out the skyline climbs above it.
    const cnt = {}, lim = { coil: 3, led: 4, pot: 2, xfmr: 7 };
    const NEAR = [['tower', 34], ['board', 20], ['conn', 16], ['chip', 22], ['switch', 4], ['sink', 4]];
    const FAR = [['tower', 26], ['chip', 16], ['conn', 12], ['board', 12], ['sink', 10], ['switch', 8], ['xfmr', 6], ['coil', 4], ['led', 4], ['pot', 3]];
    const kindOf = list => { const tot = list.reduce((a, b) => a + b[1], 0); for (let n = 0; n < 8; n++) { let r = rnd() * tot; for (const [k, wt] of list) { if ((r -= wt) <= 0) { if (lim[k] && (cnt[k] || 0) >= lim[k]) break; return k; } } } return 'tower'; };
    const tramClear = (x, z, rr) => Math.abs(Math.hypot((x - C0.x) / 34, (z - C0.z) / 30) - 1) * 32 > rr + 3;
    // the size of each kind: [w, d, h] (near: the trace's height there, nh)
    const sizeOf = (k, near, nh, r) => {
      const tall = () => near ? Math.max(6, nh * (0.4 + rnd() * 0.95)) : r < 60 ? 6 + rnd() * 14 : 8 + rnd() * 24 + (rnd() < 0.4 ? 12 + rnd() * 26 : 0);
      switch (k) {
        case 'tower': { const h = tall(); return h > 18 ? [5 + rnd() * 5, 4.5 + rnd() * 4, h] : [5 + rnd() * 7, 4 + rnd() * 5, h]; }
        case 'board': return [5 + rnd() * 6, 2.8, Math.max(5, tall() - 2.2)];
        case 'chip': return [4 + rnd() * 9, 3 + rnd() * 5, near ? Math.max(3, nh * (0.2 + rnd() * 0.5)) : 3 + rnd() * 10];
        case 'conn': return [6 + rnd() * 8, 3 + rnd() * 2.5, 3 + rnd() * 7];
        case 'sink': { const s = 6 + rnd() * 5; return [s, s * (0.8 + rnd() * 0.3), 5 + rnd() * 9]; }
        case 'switch': return [6 + rnd() * 6, 3.4 + rnd() * 1.6, 3 + rnd() * 3];
        case 'xfmr': return [6 + rnd() * 4, 5 + rnd() * 3, 6 + rnd() * 6];
        case 'coil': { const s = 18 + rnd() * 6; return [s, s, 4]; }
        case 'led': return [4, 4, 14 + rnd() * 8];
        case 'pot': { const s = 7 + rnd() * 2; return [s, s, 4]; }
      }
    };
    // the coil stadiums need a whole block each: put them in first, at block middles
    for (let i = 0, n = 0; i < 80 && n < 3; i++) {
      const bx = C0.x + (rnd() < 0.5 ? -1 : 1) * (46 + 44 * Math.floor(rnd() * 3)), bz = C0.z + (rnd() < 0.5 ? -1 : 1) * (46 + 44 * Math.floor(rnd() * 3)), D = 18 + rnd() * 4, rr = D * 0.6;
      if (bz > BZ1 - 10 - rr || !clear(bx, bz, rr + 2) || !offRoad(bx, bz, rr) || !tramClear(bx, bz, rr)) continue;
      building(K, sc, CC, bx, bz, D, D, 4, { kind: 'coil' }); cnt.coil = (cnt.coil || 0) + 1; n++;
    }
    let placed = 0;
    for (let i = 0; i < 4000 && placed < 260; i++) {
      const a = rnd() * 6.28, r = 26 + Math.pow(rnd(), 1.2) * 172, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r;
      const nt = nearT(x, z), near = nt.d < 48, k = kindOf(near ? NEAR : FAR), [w, d, h] = sizeOf(k, near, nt.h, r), rr = Math.max(w, d) * 0.6;
      const top = k === 'board' ? h + 2.2 : h;
      if (z > BZ1 - 10 - rr || (Math.abs(x - C0.x) < 22 + rr && Math.abs(z - C0.z) < 22 + rr)) continue;
      if (!clear(x, z, rr + (top > nt.h - 8 ? 5 : 0)) || !offRoad(x, z, rr) || !tramClear(x, z, rr)) continue;
      building(K, sc, CC, x, z, w, d, h, { kind: k, yaw: Math.round(rnd() * 4) * Math.PI / 2 });
      cnt[k] = (cnt[k] || 0) + 1; placed++;
    }
    CC.kinds = cnt;
    // capacitor towers (the city's water towers) and resistor halls, a crystal station
    for (let i = 0, n = 0; i < 300 && n < 18; i++) {
      const a = rnd() * 6.28, r = 30 + rnd() * 140, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r, rr = 1.6 + rnd() * 2.4;
      if (!clear(x, z, rr + 1) || !offRoad(x, z, rr + 1) || z > BZ1 - 6) continue;
      const c = ARCADE.cap(K, { r: rr, h: 6 + rnd() * 12 }); c.position.set(x, BY, z); K.add(c); n++; foot.push({ x, z, r: rr + 1 });
      if (n === 3) CC.nibCap = { x, z, r: rr };
    }
    nibStory(K, sc, CC);
    for (let i = 0, n = 0; i < 300 && n < 9; i++) {
      const a = rnd() * 6.28, r = 34 + rnd() * 120, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r, yaw = Math.round(rnd() * 2) * Math.PI / 2;
      if (!clear(x, z, 7) || !offRoad(x, z, 7) || z > BZ1 - 8) continue;
      const rs = ARCADE.resistor(K, { l: 12, r: 1.6 }); rs.position.set(x, BY + 1.7, z); rs.rotation.y = yaw; K.add(rs); n++; foot.push({ x, z, r: 7 });
    }
    {
      // the crystal: the city's station, a silver capsule on its side with 16.000 printed on it
      for (let i = 0; i < 200; i++) {
        const a = rnd() * 6.28, r = 50 + rnd() * 60, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r;
        if (!clear(x, z, 9) || !offRoad(x, z, 8) || z > BZ1 - 10) continue;
        const ya = Math.round(rnd() * 2) * Math.PI / 2;
        const xt = mk(new T.CapsuleGeometry(3, 10, 8, 20).rotateZ(Math.PI / 2), toon('#d8dce8', { map: ARCADE.brassTex('#d8dce8'), emissive: '#8890a8', emissiveIntensity: 0.15 }), 1); xt.position.set(x, BY + 3.1, z); xt.rotation.y = ya; K.add(xt);
        const lb = ARCADE.neon(K, '16.000', { w: 6, h: 1.4, col: '#4ae8ff', col2: '#ffffff' }); lb.position.set(x, BY + 8, z); lb.rotation.y = ya; K.add(lb);
        CC.station = new T.Vector3(x, BY, z); foot.push({ x, z, r: 8 }); break;
      }
    }
    // the skyline: the blocks beyond, taller, every kind
    const SKY = [['tower', 50], ['chip', 12], ['board', 14], ['sink', 10], ['conn', 8], ['xfmr', 6]];
    for (let k = 0, n = 0; k < 400 && n < 90; k++) {
      const a = rnd() * 6.283, r = 185 + rnd() * 55, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r, kd = kindOf(SKY);
      let [w, d, h] = sizeOf(kd, false, 0, 200); if (kd === 'tower') h = 18 + rnd() * 50; else if (kd === 'board') h = 14 + rnd() * 20; if (kd === 'tower') { w = 7 + rnd() * 8; d = 6 + rnd() * 6; }
      const rr = Math.max(w, d) * 0.6;
      if (z > BZ1 - 12 - rr || !offRoad(x, z, rr)) continue;
      building(K, sc, CC, x, z, w, d, h, { kind: kd, crowd: false, yaw: Math.round(rnd() * 4) * Math.PI / 2 }); n++;
    }
    // the pins under every chip, the gold pins on the connector roofs and the processor's pads (instanced families)
    {
      const lm = new T.InstancedMesh(K3D.geo('cc-leg', () => new T.BoxGeometry(1, 1, 1)), toon('#d8d0c0', { map: ARCADE.brassTex('#d8d0c0') }), Math.max(1, CC.legs.length));
      CC.legs.forEach((m, i) => lm.setMatrixAt(i, m)); lm.count = CC.legs.length; K.add(lm);
      const gm = new T.InstancedMesh(K3D.geo('cc-gpin', () => new T.BoxGeometry(1, 1, 1)), toon('#e8c060', { map: ARCADE.brassTex('#e8c060') }), Math.max(1, CC.gold.length));
      CC.gold.forEach((m, i) => gm.setMatrixAt(i, m)); gm.count = CC.gold.length; K.add(gm);
      const pm = new T.InstancedMesh(K3D.geo('cc-pad', () => new T.BoxGeometry(0.9, 0.6, 2.4)), toon('#e8c060', { emissive: '#ffb040', emissiveIntensity: 0.12 }), CC.pads.length);
      CC.pads.forEach((m, i) => pm.setMatrixAt(i, m)); K.add(pm);
    }
    // the street furniture: lamp posts (a small warm lamp each), creatures out walking, parked parts in the lots
    {
      const L4 = [], m4 = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), pv = new T.Vector3();
      const atJunction = (l, p) => lanes.some(o => o.x !== l.x && Math.abs(o.at - p) < ROAD / 2 + 3);
      const inFoot = (x, z, r) => foot.some(f => Math.hypot(f.x - x, f.z - z) < f.r + r);
      for (const l of lanes) {
        let side = 1;
        for (let p = l.a0 + 8 + rnd() * 10; p < l.a1 - 4; p += 20 + rnd() * 6) {
          side = -side; const off = side * (ROAD / 2 + 1.0), x = l.x ? l.at + off : p, z = l.x ? p : l.at + off;
          if (blockedAt(l, p) || atJunction(l, p) || inFoot(x, z, 0.6) || !clear(x, z, 0) || z > BZ1 - 6) continue;
          if (Math.abs(x - C0.x) < 21 && Math.abs(z - C0.z) < 21) continue;
          const yaw = l.x ? -side * Math.PI / 2 : (side > 0 ? Math.PI : 0); L4.push([x, z, yaw]);
          sc.B.add(x + Math.sin(yaw) * 1.2, BY + 4.05, z + Math.cos(yaw) * 1.2, '#ffcf8a', { size: 0.13, speed: 0, steady: true });
        }
        // creatures on the pavements: out walking, stopping to talk, waving at the traffic
        for (let n = 0; n < 16; n++) {
          const p = l.a0 + rnd() * (l.a1 - l.a0), sd = rnd() < 0.5 ? -1 : 1, off = sd * (ROAD / 2 + 1.6 + rnd() * 0.6), x = l.x ? l.at + off : p, z = l.x ? p : l.at + off;
          if (blockedAt(l, p) || inFoot(x, z, 0.5) || z > BZ1 - 6 || Math.hypot(x - C0.x, z - C0.z) > 200) continue;
          const dirYaw = l.x ? (rnd() < 0.5 ? 0 : Math.PI) : (rnd() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
          sc.crit.add(x, BY, z, { kind: Math.floor(rnd() * 7), act: pick(['walk', 'walk', 'idle', 'wave', 'walk', 'cheer']), yaw: dirYaw, s: 1.7 });
        }
      }
      const poles = new T.InstancedMesh(K3D.geo('cc-pole', () => new T.CylinderGeometry(0.08, 0.11, 4.2, 6).translate(0, 2.1, 0)), M('poleM', () => toon('#3a3c46')), Math.max(1, L4.length));
      const arms = new T.InstancedMesh(K3D.geo('cc-arm', () => new T.BoxGeometry(0.1, 0.1, 1.3).translate(0, 4.15, 0.6)), M('poleM', () => toon('#3a3c46')), Math.max(1, L4.length));
      const heads = new T.InstancedMesh(K3D.geo('cc-lhead', () => new T.BoxGeometry(0.42, 0.16, 0.36).translate(0, 4.15, 1.2)), M('lheadM', () => toon('#5a5c66')), Math.max(1, L4.length));
      L4.forEach(([x, z, yaw], i) => { m4.compose(pv.set(x, BY, z), q.setFromAxisAngle(Y, yaw), one); poles.setMatrixAt(i, m4); arms.setMatrixAt(i, m4); heads.setMatrixAt(i, m4); });
      for (const im of [poles, arms, heads]) { im.count = L4.length; K.add(im); }
      // parked parts: little surface-mount resistors and capacitors parked in rows in the lots between the blocks
      const smd = (key, body, ink) => K3D.paint('cc-smd|' + key, 64, 32, (c, w, h) => { c.fillStyle = '#b8bcc4'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(13, 0, 1, h); c.fillRect(50, 0, 1, h); c.fillStyle = body; c.fillRect(14, 0, 36, h); if (ink) { c.fillStyle = ink; c.font = 'bold 13px monospace'; c.textAlign = 'center'; c.fillText(key, 32, 21); } });
      const famR = [], famC = [];
      for (let lot = 0, tries = 0; lot < 90 && tries < 1200; tries++) {
        const a = rnd() * 6.28, r = 30 + rnd() * 165, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r, along = rnd() < 0.5, n = 3 + Math.floor(rnd() * 6), gap = 1.7;
        if (z > BZ1 - 8 || !offRoad(x, z, n * gap * 0.55) || !tramClear(x, z, n * gap * 0.55)) continue;
        const fam = rnd() < 0.55 ? famR : famC;
        for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * gap, px = x + (along ? u : 0), pz = z + (along ? 0 : u); if (rnd() < 0.15) continue; m4.compose(pv.set(px, BY + 0.4, pz), q.setFromAxisAngle(Y, (along ? Math.PI / 2 : 0) + (rnd() - 0.5) * 0.12), one); fam.push(m4.clone()); }
        foot.push({ x, z, r: n * gap * 0.55 }); lot++;
      }
      for (const [fam, tex] of [[famR, smd('103', '#1a1a1e', '#d8d4c8')], [famC, smd('', '#b88a5a', null)]]) {
        const im = new T.InstancedMesh(K3D.geo('cc-smdb', () => new T.BoxGeometry(1.1, 0.8, 2.4)), M('smd|' + tex.uuid, () => toon('#ffffff', { map: tex })), Math.max(1, fam.length));
        fam.forEach((m, i) => im.setMatrixAt(i, m)); im.count = fam.length; K.add(im);
      }
    }
    // traffic: little cars (a coloured body, a dark glass cabin, small headlamps) driving both ways down the streets
    {
      const n = lanes.length * 6, Y = new T.Vector3(0, 1, 0);
      const bodies = new T.InstancedMesh(K3D.geo('cc-car', () => K3D.roundBox(1.5, 0.75, 3.0, 0.35, 16).translate(0, 0.15, 0)), M('carM', () => toon('#ffffff')), n);
      const cabs = new T.InstancedMesh(K3D.geo('cc-cab', () => K3D.roundBox(1.25, 0.6, 1.5, 0.4, 14).translate(0, 0.8, -0.25)), M('cabM', () => toon('#2a3442', { emissive: '#ffe2b0', emissiveIntensity: 0.08 })), n);
      const cols = ['#e84a3a', '#3a7ae8', '#ffd23a', '#e8e4dc', '#3ab86a', '#ff8a4a', '#2a2a34', '#b84ae8', '#4ad8e8'], c3 = new T.Color();
      for (const im of [bodies, cabs]) { im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); K.add(im); }
      let i = 0;
      for (const l of lanes) for (let k = 0; k < 6; k++, i++) {
        const v = (5 + rnd() * 5) * (k % 2 ? 1 : -1);
        bodies.setColorAt(i, c3.set(pick(cols)));
        CC.cars.push({ l, p: l.a0 + rnd() * (l.a1 - l.a0), v, side: Math.sign(v) * 1.45 * (l.x ? -1 : 1), yaw: l.x ? (v > 0 ? 0 : Math.PI) : (v > 0 ? Math.PI / 2 : -Math.PI / 2),
          h: sc.G.add(0, -9999, 0, 0.8, '#fff2d0', 0.3, 0), r: sc.G.add(0, -9999, 0, 0.55, '#ff3a2a', 0.3, 0) });
      }
      bodies.instanceColor.needsUpdate = true;
      CC.G = sc.G;
      CC.carMesh = { bodies, cabs, m4: new T.Matrix4(), q: new T.Quaternion(), Y, s1: new T.Vector3(1, 1, 1), s0: new T.Vector3(0, 0, 0), pv: new T.Vector3() };
    }
    // the city's sky: cables hanging from the dark, signs of the walls far off
    for (let k = 0; k < 16; k++) { const x = C0.x - 150 + rnd() * 300, z = C0.z - 150 + rnd() * 300; if (!clear(x, z, 4) || z > C0.z + 30) continue; K.add(ARCADE.cable(K, [[x, -60, z], [x + 4, -140, z + 3], [x + 6, BY + 30 + rnd() * 40, z + 6]], { r: 0.5 + rnd() * 0.4, clips: 0, labels: k % 3 === 0 })); }
    // the city's light on the dark all round (blocks beyond the edge), faint and mostly warm
    for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283, r = 200 + rnd() * 40; if (C0.z + Math.sin(a) * r > BZ1) continue; sc.G.add(C0.x + Math.cos(a) * r, BY + 8 + rnd() * 20, C0.z + Math.sin(a) * r, 50 + rnd() * 40, pick(['#ffe2a0', '#ffe2a0', '#4ae8ff', '#ffc890']), 0.03, 0); }
    // the sky over the city: ribbon cables slung across the dark, blimps with signs going round
    placeCars(CC, 0);
    ribbons(K, sc, CC);
    CC.blimps = [
      blimp(K, sc, { text: '  BYTE BURGER  ★  TRY THE DOUBLE BYTE  ★  OPEN ALL NIGHT  ', col: '#ff8a4a', sign: '#ffe24a', r: 104, h: 50, ph: 0.6, sp: 0.035 }),
      blimp(K, sc, { text: '  ★ GO PIP! ★ GO BO! ★  THE BIG COIN DROP IS ON!  ', col: '#4ae8ff', sign: '#5aff8a', r: 126, h: 58, ph: 3.4, sp: -0.028 }),
    ];
    return CC;
  }

  /* ---------- stories ---------- */
  function stories(K, sc, CC) {
    const U = CC.ups;
    const near = (s0, x, z) => { let best = 1e9, bs = 0; for (let s = S0(); s < S1(); s += 4) { const f = R.at(s), d = (f.p[0] - x) ** 2 + (f.p[2] - z) ** 2; if (d < best) { best = d; bs = s; } } return bs; };
    // THE ROOFTOP PARTY: a wide low chip right by the trace's first bend in the city, string lights, a DJ, dancers
    {
      const f = R.at(A.ck5 - 6), x = f.p[0] + f.br[0] * -22, z = f.p[2] + f.br[2] * -22;
      const g = building(K, sc, CC, x, z, 14, 9, 6, { label: 'SND-02', crowd: false, yaw: f.yaw });
      const roof = 6.6 + 0.2;
      const dj = LIFE.actor({ kind: 'stack', col: '#ff5ad6', col2: '#ffe24a', hat: 'cap', s: 2.4 }); dj.position.set(0, roof, -2.6); g.add(dj);
      const desk = mk(new T.BoxGeometry(3.4, 1.2, 1.2), toon('#2a2438'), 0.5); desk.position.set(0, roof + 0.6, -1.6); g.add(desk);
      for (const sx of [-1, 1]) { const sp2 = mk(new T.BoxGeometry(1.4, 2.4, 1.2), toon('#1a1a22'), 0.5); sp2.position.set(sx * 3.4, roof + 1.2, -2.4); g.add(sp2); const cone = new T.Mesh(new T.CircleGeometry(0.5, 16), toon('#4a4a58')); cone.position.set(sx * 3.4, roof + 1.5, -1.79); g.add(cone); }
      const dancers = []; for (let k = 0; k < 9; k++) { const a2 = LIFE.actor({ kind: pick(['blip', 'blip', 'stack', 'floaty']), col: pick(ARCADE.NEON), col2: pick(ARCADE.NEON), hat: pick([null, 'bow', 'antenna', 'cap']), s: 2 }); a2.position.set(-5 + (k % 5) * 2.4, roof, 0.6 + Math.floor(k / 5) * 2.2); g.add(a2); dancers.push(a2); }
      g.updateMatrixWorld(true);
      for (let k = 0; k < 3; k++) { const a2 = g.localToWorld(new T.Vector3(-7, roof + 4, -3 + k * 3)), b2 = g.localToWorld(new T.Vector3(7, roof + 4, -3 + k * 3)); sc.B.line(a2.toArray(), b2.toArray(), 0.8, ['#ff5ad6', '#4ae8ff', '#ffe24a', '#5aff8a'], { size: 0.22, sag: 1.4, speed: 3 }); }
      const dl = g.localToWorld(new T.Vector3(0, roof + 3, 0)); sc.lamps.add(dl, '#ff5ad6', 2.2, 18, { fn: t => 0.7 + 0.3 * Math.sin(t * 8) });
      U.push(t => { const beat = Math.abs(Math.sin(t * Math.PI * 148 / 60)); LIFE.pose(dj, 'work', t * 1.5); dancers.forEach((d2, k) => { LIFE.pose(d2, k % 3 ? 'cheer' : 'wave', t + k); d2.userData.body.position.y = beat * 0.4; }); });
    }
    // BYTE BURGER: a diner on a low chip with a neon sign and a queue out of the door
    {
      const f = R.at(A.split3b + 4), x = f.p[0] + f.br[0] * 24, z = f.p[2] + f.br[2] * 24;
      const g = building(K, sc, CC, x, z, 10, 7, 5, { label: 'IO-21', crowd: false, yaw: f.yaw + Math.PI });
      const sign = ARCADE.neon(K, 'BYTE BURGER', { w: 9, h: 2, col: '#ffe24a', col2: '#ff5a4a' }); sign.position.set(0, 8.2, 0); g.add(sign);
      g.updateMatrixWorld(true);
      const q = []; for (let k = 0; k < 7; k++) { const a2 = LIFE.actor({ kind: pick(['blip', 'stack', 'blip', 'crab']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 2 }); a2.position.set(-3 + k * 1.6, 0.6, 5.2); a2.rotation.y = -Math.PI / 2; g.add(a2); q.push(a2); }
      sc.lamps.add(g.localToWorld(new T.Vector3(0, 6, 4)), '#ffb040', 2.0, 16);
      U.push(t => q.forEach((a2, k) => { LIFE.pose(a2, k === 0 ? 'work' : 'idle', t + k * 0.7); a2.position.x = -3 + k * 1.6 + Math.max(0, Math.sin(t * 0.5 - k * 0.4)) * 0.6; }));
    }
    // THE CRANE: a lattice crane lifting a new chip into place, workers waiting below
    {
      const f = R.at(A.bugs2 + 10), x = f.p[0] + f.br[0] * -30, z = f.p[2] + f.br[2] * -30;
      const g = new T.Group(); g.position.set(x, BY, z); K.add(g); foot.push({ x, z, r: 4 }, { x: x + 18, z, r: 7 });
      const mastM = toon('#ffd23a', { emissive: '#ffb020', emissiveIntensity: 0.15 });
      for (let y = 0; y < 34; y += 2) { const seg = mk(K3D.geo('cc-mast', () => new T.BoxGeometry(1.6, 2, 1.6)), mastM, 0.4); seg.position.y = y + 1; g.add(seg); }
      const jib = new T.Group(); jib.position.y = 34; g.add(jib);
      const arm = mk(new T.BoxGeometry(28, 1, 1), mastM, 0.4); arm.position.x = 9; jib.add(arm);
      const cw = mk(new T.BoxGeometry(3, 2, 2), toon('#5a5a68'), 0.4); cw.position.x = -5; jib.add(cw);
      const cab = mk(new T.BoxGeometry(2, 2, 2), toon('#e8e8f0'), 0.4); cab.position.set(0, -1.6, 1.4); jib.add(cab);
      const hook = new T.Group(); hook.position.x = 18; jib.add(hook);
      const cable = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 4).translate(0, -0.5, 0), toon('#2a2a30')); hook.add(cable);
      const load = ARCADE.chip(K, { w: 8, d: 4, h: 3, label: 'GFX-9' }); hook.add(load);
      const site = mk(new T.BoxGeometry(10, 0.6, 6), toon('#3a3844'), 0.4); site.position.set(18, 0.3, 0); g.add(site);
      const workers = []; for (let k = 0; k < 4; k++) { const a2 = LIFE.actor({ kind: 'worker', col: pick(['#ffb050', '#5aff8a', '#4ae8ff']), col2: '#ffffff', hat: 'hard', s: 2 }); a2.position.set(14 + k * 2.4, 0.6, 3.6); g.add(a2); workers.push(a2); }
      g.updateMatrixWorld(true); const tp = g.localToWorld(new T.Vector3(0, 35, 0)); sc.B.add(tp.x, tp.y, tp.z, '#ff3a2a', { size: 0.4, speed: 1, blink: true });
      U.push(t => { const u = (Math.sin(t * 0.25) + 1) / 2; jib.rotation.y = Math.sin(t * 0.12) * 0.25; const drop = 8 + u * 20; cable.scale.y = drop; load.position.y = -drop - 3.2; workers.forEach((w2, k) => LIFE.pose(w2, u > 0.85 ? 'wave' : k % 2 ? 'work' : 'idle', t + k)); });
    }
    // THE TRAM: a little data-bus train of three cars running round a loop on the board, passengers waving
    {
      const loop = []; const cx = C0.x, cz = C0.z; for (let k = 0; k <= 64; k++) { const a = k / 64 * 6.283; loop.push(new T.Vector3(cx + Math.cos(a) * 34, BY + 0.6, cz + Math.sin(a) * 30)); }
      const curve = new T.CatmullRomCurve3(loop, true);
      // the rail
      K.add(mk(new T.TubeGeometry(curve, 200, 0.25, 5, true), toon('#c8ccd8'), 0.4));
      const cars = [];
      for (let k = 0; k < 3; k++) {
        const car = new T.Group(); car.userData.live = true; K.add(car);
        const b = mk(new T.BoxGeometry(2.4, 2, 5), toon(k ? '#4ae8ff' : '#ffe24a', { emissive: k ? '#4ae8ff' : '#ffe24a', emissiveIntensity: 0.12 }), 0.6); b.position.y = 1.4; car.add(b);
        const wnd = new T.Mesh(new T.PlaneGeometry(4.2, 0.8), K3D.flat(hot('#fff6dc', 1.1))); wnd.position.set(1.22, 1.8, 0); wnd.rotation.y = Math.PI / 2; car.add(wnd);
        const wnd2 = wnd.clone(); wnd2.position.x = -1.22; wnd2.rotation.y = -Math.PI / 2; car.add(wnd2);
        for (let n = 0; n < 3; n++) { const ps = LIFE.actor({ kind: pick(['blip', 'floaty']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 1.1 }); ps.position.set(0, 2.4, -1.6 + n * 1.6); car.add(ps); cars.push({ ps }); }
        cars[k * 3].car = car; car.position.copy(curve.getPointAt((1 - k * 0.03 + 1) % 1));
      }
      U.push(t => { for (let k = 0; k < 3; k++) { const u = ((t * 0.018) - k * 0.03 + 10) % 1, p = curve.getPointAt(u), q = curve.getTangentAt(u); const car = cars[k * 3].car; car.position.copy(p); car.rotation.y = Math.atan2(q.x, q.z); } cars.forEach((c, i) => LIFE.pose(c.ps, i % 2 ? 'wave' : 'idle', t + i)); });
    }
  }

  // more stories by the trace (after the first ones, before the streets): a school trip at the heroes' height, the
  // billboard painters, the fire crew at an overheating resistor
  function storiesMore(K, sc, CC) {
    CC.spots = CC.spots || {}; // (each story's group, for the look shots)
    const U = CC.ups;
    // a clear spot beside the trace at s (side +1 right, -1 left), d metres out, footprint half-size r
    const spot = (s, side, d, r) => { for (let k = 0; k < 8; k++) for (const sd of [side, -side]) { const dd = d + k * 4, f = R.at(s), x = f.p[0] + f.br[0] * sd * dd, z = f.p[2] + f.br[2] * sd * dd; if (clear(x, z, r) && offRoad(x, z, r) && z < BZ1 - 10 - r) return { x, z, f, sd, dd }; } return null; };
    const toward = (g, s) => { const f = R.at(s); return Math.atan2(f.p[0] - g.position.x, f.p[2] - g.position.z); };
    // THE SCHOOL TRIP: a class on a viewing roof at the trace's own height, two rows holding hands, a teacher with a
    // flag; they all turn to watch the heroes go by, and cheer
    {
      const s0 = A.split4a - 12, sp = spot(s0, 1, 17, 7);
      if (sp) {
        const h = Math.max(6, sp.f.p[1] - BY - 3);
        const g = building(K, sc, CC, sp.x, sp.z, 12, 9, h, { label: 'EDU-4B', crowd: false, yaw: toward({ position: new T.Vector3(sp.x, 0, sp.z) }, s0) });
        const roof = h + 0.9, kids = []; CC.spots.school = g; g.userData.top = roof;
        for (let k = 0; k < 10; k++) { const a = LIFE.actor({ kind: pick(['blip', 'blip', 'floaty', 'crab']), col: pick(ARCADE.NEON), col2: '#ffffff', hat: pick(['cap', null, 'bow']), s: 1.3 }); a.position.set(-3.6 + (k % 5) * 1.8, roof, 1.2 + Math.floor(k / 5) * 2.0); g.add(a); kids.push(a); }
        const teacher = LIFE.actor({ kind: 'stack', col: '#ffb050', col2: '#ffffff', hat: 'bow', s: 2.0 }); teacher.position.set(4.6, roof, 1.4); g.add(teacher);
        const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 6).translate(0, 1.3, 0), toon('#c8ccd4')); pole.position.set(5.3, roof + 1.2, 1.4); g.add(pole);
        const flag = new T.Mesh(new T.PlaneGeometry(1.2, 0.8).translate(0.6, 0, 0), toon('#ffe24a', { side: T.DoubleSide })); flag.position.set(5.35, roof + 3.4, 1.4); g.add(flag);
        // a banner on the roof's edge and a rail
        const ban = new T.Mesh(new T.PlaneGeometry(8, 1.1), toon('#ffffff', { map: K3D.paint('cc-class', 512, 72, (c, w, h2) => { c.fillStyle = '#f0e8d0'; c.fillRect(0, 0, w, h2); c.fillStyle = '#3a6ad8'; c.font = 'bold 44px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLASS 4B  SCIENCE TRIP', w / 2, h2 / 2); }), side: T.DoubleSide })); ban.position.set(0, roof + 0.4, 4.6); g.add(ban);
        const rail = mk(new T.BoxGeometry(12, 0.1, 0.1), toon('#c8ccd4'), 0.2); rail.position.set(0, roof + 1.0, 4.5); g.add(rail);
        const bus = mk(K3D.roundBox(2.6, 2.4, 7, 0.5, 14), toon('#ffd23a', { emissive: '#ffb020', emissiveIntensity: 0.1 }), 0.6); bus.position.set(-9, 1.4, 0); g.add(bus);
        const bw = new T.Mesh(new T.PlaneGeometry(5.6, 0.8), K3D.flat(hot('#fff6dc', 0.9))); bw.position.set(-7.68, 2.0, 0); bw.rotation.y = Math.PI / 2; g.add(bw);
        g.updateMatrixWorld(true); sc.lamps.add(g.localToWorld(new T.Vector3(0, roof + 4, 2)), '#ffe8c8', 2.0, 18);
        U.push((t, st) => {
          const d = st.s - s0, look = d > -40 && d < 30, pt = look ? R.at(Math.max(0.5, st.s)).p : null;
          kids.forEach((a, k) => { if (pt) { const wp = a.getWorldPosition(new T.Vector3()); a.rotation.y = Math.atan2(pt[0] - wp.x, pt[2] - wp.z) - g.rotation.y; } LIFE.pose(a, look ? (k % 3 ? 'cheer' : 'wave') : 'idle', t + k * 0.4); });
          LIFE.pose(teacher, look ? 'wave' : 'idle', t); flag.rotation.y = Math.sin(t * 3) * 0.4;
        });
      }
    }
    // THE BILLBOARD PAINTERS: a big billboard beside the trace, half painted; two painters on a hanging plank, one
    // with a roller on a pole, paint tins, a drip down the board
    {
      const s0 = A.gate2 - 16, sp = spot(s0, -1, 16, 6);
      if (sp) {
        const h = Math.max(8, sp.f.p[1] - BY - 2), g = new T.Group(); g.position.set(sp.x, BY, sp.z); g.rotation.y = toward(g, s0); K.add(g); foot.push({ x: sp.x, z: sp.z, r: 6 }); CC.spots.billboard = g; g.userData.top = h;
        for (const sx of [-4, 4]) { const leg = mk(K3D.geo('cc-bbleg', () => new T.BoxGeometry(0.6, 1, 0.6).translate(0, 0.5, 0)), toon('#5a5866'), 0.4); leg.position.set(sx, 0, -0.4); leg.scale.y = h; g.add(leg); }
        const tex = K3D.paint('cc-billboard', 512, 192, (c, w, h2) => {
          c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, w, h2);
          // the painted half (left), the pencilled outline still waiting (right)
          c.save(); c.beginPath(); c.rect(0, 0, w * 0.58, h2); c.clip();
          const gr = c.createLinearGradient(0, 0, 0, h2); gr.addColorStop(0, '#3a6ad8'); gr.addColorStop(1, '#1a3a8a'); c.fillStyle = gr; c.fillRect(0, 0, w, h2);
          c.fillStyle = '#ffe24a'; c.font = 'bold 52px monospace'; c.textAlign = 'center'; c.fillText('WELCOME TO', w / 2, 70); c.font = 'bold 64px monospace'; c.fillText('CIRCUIT CITY', w / 2, 140); c.font = 'bold 22px monospace'; c.fillStyle = '#ffffff'; c.fillText('POP. 4,300  ·  HOME OF THE BYTE BURGER', w / 2, 176);
          c.restore();
          c.strokeStyle = 'rgba(80,80,90,0.5)'; c.lineWidth = 2; c.font = 'bold 52px monospace'; c.textAlign = 'center'; c.strokeText('WELCOME TO', w / 2, 70); c.font = 'bold 64px monospace'; c.strokeText('CIRCUIT CITY', w / 2, 140);
          c.fillStyle = '#3a6ad8'; c.fillRect(w * 0.58 - 2, 0, 4, h2); c.fillRect(w * 0.58 + 4, 60, 3, 50); c.fillRect(w * 0.58 + 10, 120, 2, 40);
        });
        const board = mk(new T.BoxGeometry(12, 4.6, 0.4), [toon('#5a5866'), toon('#5a5866'), toon('#5a5866'), toon('#5a5866'), toon('#ffffff', { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.18 }), toon('#5a5866')], 0.8); board.position.set(0, h + 2.3, 0); g.add(board);
        // floodlights on the top, the plank on two ropes, the painters, the tins
        for (const sx of [-4.5, 0, 4.5]) { const fl = mk(K3D.geo('cc-flood', () => new T.BoxGeometry(0.6, 0.3, 0.4)), toon('#2a2a32'), 0.3); fl.position.set(sx, h + 4.9, 0.6); g.add(fl); }
        const plank = new T.Group(); plank.position.set(2.2, h + 0.6, 0.9); g.add(plank);
        const pl = mk(new T.BoxGeometry(5, 0.2, 0.9), toon('#a07a48'), 0.3); plank.add(pl);
        for (const sx of [-2.3, 2.3]) { const rope = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 4.4, 4).translate(0, 2.2, 0), toon('#d8d0b8')); rope.position.x = sx; plank.add(rope); }
        const p1 = LIFE.actor({ kind: 'worker', col: '#ff5ad6', col2: '#ffffff', hat: 'cap', s: 1.5 }), p2 = LIFE.actor({ kind: 'worker', col: '#5aff8a', col2: '#ffffff', hat: 'hard', s: 1.5 });
        p1.position.set(-1.2, 0.1, 0); p1.rotation.y = Math.PI; p2.position.set(1.2, 0.1, 0); p2.rotation.y = Math.PI; plank.add(p1); plank.add(p2);
        const roller = new T.Group(); roller.position.set(1.5, 1.4, -0.2); plank.add(roller);
        const rp = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.6, 5).translate(0, 1.3, 0), toon('#a07a48')); roller.add(rp);
        const rh = mk(new T.CylinderGeometry(0.18, 0.18, 0.9, 10).rotateZ(Math.PI / 2), toon('#3a6ad8'), 0.3); rh.position.y = 2.6; roller.add(rh);
        for (const x of [-2, 0.2]) { const tin = mk(K3D.geo('cc-tin', () => new T.CylinderGeometry(0.22, 0.22, 0.34, 10)), toon('#3a6ad8'), 0.3); tin.position.set(x, 0.27, 0.2); plank.add(tin); }
        g.updateMatrixWorld(true); for (const sx of [-4.5, 0, 4.5]) { const p = g.localToWorld(new T.Vector3(sx, h + 4.7, 0.85)); sc.B.add(p.x, p.y, p.z, '#fff4dc', { size: 0.12, speed: 0 }); }
        sc.lamps.add(g.localToWorld(new T.Vector3(0, h + 3, 4)), '#fff0dc', 1.8, 16);
        U.push(t => { roller.rotation.x = -0.25 + Math.sin(t * 2.2) * 0.35; plank.position.y = h + 0.6 + Math.sin(t * 0.7) * 0.05; LIFE.pose(p1, 'spray', t); LIFE.pose(p2, 'work', t + 0.5); });
      }
    }
    // THE FIRE CREW: a resistor hall overheating (wisps of smoke from its bands), a little red fire engine with its
    // ladder up, two firefighters spraying an arc of water over it, a creature in pyjamas watching from a window
    {
      const s0 = A.bus2 - 12, sp = spot(s0, 1, 22, 9);
      if (sp) {
        const g = new T.Group(); g.position.set(sp.x, BY, sp.z); g.rotation.y = toward(g, s0) + Math.PI / 2; K.add(g); foot.push({ x: sp.x, z: sp.z, r: 9 }); CC.spots.fire = g;
        const rs = ARCADE.resistor(K, { l: 12, r: 1.8 }); rs.position.set(0, 1.9, -2); g.add(rs);
        const eng = new T.Group(); eng.position.set(0, 0, 4.2); g.add(eng);
        const body = mk(K3D.roundBox(6, 2.2, 2.4, 0.4, 14), toon('#d83a2a', { emissive: '#8a1a10', emissiveIntensity: 0.15 }), 0.6); body.position.y = 1.4; eng.add(body);
        const cab = mk(K3D.roundBox(2, 1.4, 2.3, 0.35, 12), toon('#d83a2a'), 0.5); cab.position.set(2.6, 2.9, 0); eng.add(cab);
        const ws = new T.Mesh(new T.PlaneGeometry(1.8, 0.9), K3D.flat(hot('#cfe8ff', 0.7))); ws.position.set(3.62, 2.95, 0); ws.rotation.y = Math.PI / 2; eng.add(ws);
        for (const sx of [-2, 2]) for (const sz of [-1.25, 1.25]) { const wh = mk(K3D.geo('cc-fwheel', () => new T.CylinderGeometry(0.55, 0.55, 0.4, 14).rotateX(Math.PI / 2)), toon('#1a1a22'), 0.3); wh.position.set(sx, 0.55, sz); eng.add(wh); }
        const lad = new T.Group(); lad.position.set(-1, 2.6, 0); lad.rotation.z = 0.7; eng.add(lad);
        for (const sz of [-0.4, 0.4]) { const r = mk(K3D.geo('cc-flad', () => new T.BoxGeometry(7, 0.12, 0.12).translate(3.5, 0, 0)), toon('#c8ccd4'), 0.2); r.position.z = sz; lad.add(r); }
        for (let x = 0.3; x < 7; x += 0.5) { const r = new T.Mesh(K3D.geo('cc-frung', () => new T.BoxGeometry(0.06, 0.06, 0.8)), toon('#c8ccd4')); r.position.x = x; lad.add(r); }
        eng.updateMatrixWorld(true);
        const beacon = eng.localToWorld(new T.Vector3(2.6, 3.75, 0)); sc.B.add(beacon.x, beacon.y, beacon.z, '#4a8aff', { size: 0.2, speed: 4, blink: true }); sc.B.add(beacon.x, beacon.y, beacon.z + 0.01, '#ff3a2a', { size: 0.2, speed: 4, blink: true, phase: 0.5 });
        const crew = []; for (let k = 0; k < 2; k++) { const a = LIFE.actor({ kind: 'worker', col: '#ffd23a', col2: '#d83a2a', hat: 'hard', s: 1.6 }); a.position.set(-1.5 + k * 2.4, 0.6, 2.0); a.rotation.y = Math.PI; g.add(a); crew.push(a); }
        const hose = ARCADE.cable(K, [[-3, 1.4, 4.4], [-2.4, 0.3, 3.0], [-1.6, 1.0, 2.2]], { r: 0.12, col: '#c8b070', clips: 0 }); g.add(hose);
        // the water: drops in an arc from the nozzle onto the hall (instanced), and smoke wisps rising from it
        const nW = 60, wm = new T.InstancedMesh(K3D.geo('cc-drop', () => new T.SphereGeometry(0.1, 6, 4)), K3D.flat(hot('#9ad8ff', 0.8), { transparent: true, opacity: 0.8 }), nW); wm.userData.live = true; wm.frustumCulled = false; g.add(wm);
        const nS = 26, smM = toon('#8a8894', { transparent: true, opacity: 0.45, depthWrite: false }), smk = new T.InstancedMesh(K3D.geo('cc-smoke', () => new T.IcosahedronGeometry(0.6, 1)), smM, nS); smk.userData.live = true; smk.frustumCulled = false; g.add(smk);
        const watcher = LIFE.actor({ kind: 'blip', col: '#9a8aff', col2: '#ffffff', hat: 'bow', s: 1.4 }); watcher.position.set(-7, 0.6, 3); watcher.rotation.y = Math.PI / 2; g.add(watcher);
        const m4 = new T.Matrix4(), q = new T.Quaternion(), v1 = new T.Vector3(1, 1, 1);
        U.push(t => {
          crew.forEach((a, k) => LIFE.pose(a, k ? 'spray' : 'work', t + k));
          LIFE.pose(watcher, 'tremble', t);
          for (let i = 0; i < nW; i++) { const u = ((t * 0.9 + i / nW) % 1); const x = -1.5 + u * 2.2, y = 2.0 + 4.2 * u * (1 - u) * 2.2, z = 1.8 - u * 3.6; m4.compose(new T.Vector3(x + Math.sin(i) * 0.1, y, z), q, v1); wm.setMatrixAt(i, m4); }
          wm.instanceMatrix.needsUpdate = true;
          for (let i = 0; i < nS; i++) { const u = ((t * 0.12 + i / nS) % 1), sc2 = 0.4 + u * 1.6; m4.compose(new T.Vector3(-4 + (i % 5) * 2 + Math.sin(t * 0.5 + i) * 0.6 * u, 3.4 + u * 9, -2 + Math.cos(i * 1.7) * 0.8 + u * 1.5), q, new T.Vector3(sc2, sc2, sc2)); smk.setMatrixAt(i, m4); }
          smk.instanceMatrix.needsUpdate = true;
        });
      }
    }
  }

  // NIB in the city (after the capacitor towers are up)
  function nibStory(K, sc, CC) {
    const U = CC.ups;
    const near = (s0, x, z) => { let best = 1e9, bs = 0; for (let s = S0(); s < S1(); s += 4) { const f = R.at(s), d = (f.p[0] - x) ** 2 + (f.p[2] - z) ** 2; if (d < best) { best = d; bs = s; } } return bs; };
    {
      const n = LIFE.nib(); n.scale.setScalar(2.2);
      const cp = CC.nibCap || { x: C0.x + 40, z: C0.z, r: 2 };
      const s = near(0, cp.x, cp.z), f = R.at(s), dir = new T.Vector3(f.p[0] - cp.x, 0, f.p[2] - cp.z).normalize();
      n.position.set(cp.x - dir.z * (cp.r + 0.8), BY, cp.z + dir.x * (cp.r + 0.8)); n.rotation.y = Math.atan2(dir.x, dir.z); n.userData.live = true; K.add(n);
      CC.nib = { n, s };
      U.push((t, st) => { const d = st.s - s; LIFE.nibPose(n, d < -30 ? 'hide' : d < -4 ? 'peek' : d < 20 ? 'wave' : 'relief', t, 0); });
    }
  }

  /* ---------- every frame ---------- */
  function placeCars(CC, dt) {
    const C = CC.carMesh, G = CC.G;
    for (let i = 0; i < CC.cars.length; i++) {
      const c = CC.cars[i], l = c.l; c.p += c.v * dt; if (c.p > l.a1) c.p = l.a0; else if (c.p < l.a0) c.p = l.a1;
      const hide = blockedAt(l, c.p), x = l.x ? l.at + c.side : c.p, z = l.x ? c.p : l.at + c.side, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
      C.m4.compose(C.pv.set(x, BY + 0.05, z), C.q.setFromAxisAngle(C.Y, c.yaw), hide ? C.s0 : C.s1);
      C.bodies.setMatrixAt(i, C.m4); C.cabs.setMatrixAt(i, C.m4);
      if (hide) { G.set(c.h, 0, -9999, 0, 0.01); G.set(c.r, 0, -9999, 0, 0.01); }
      else { G.set(c.h, x + fx * 1.55, BY + 0.55, z + fz * 1.55, 0.8); G.set(c.r, x - fx * 1.55, BY + 0.55, z - fz * 1.55, 0.55); }
    }
    C.bodies.instanceMatrix.needsUpdate = true; C.cabs.instanceMatrix.needsUpdate = true;
  }
  function update(K, CC, st, dt) {
    CC.t += dt; const t = CC.t;
    const on = st.phase !== 'intro' && st.s > A.city - 160 && st.s < A.box + 60;
    if (!on && !ARCADECOIN_SCENE.camOverride) return;
    if (CC.fan) CC.fan.rotation.z += dt * 3;
    for (const f of CC.fans) f.fan.rotation.z += dt * f.sp;
    for (const k of CC.knobs) k.rotation.y += dt * 0.22;
    CC.riders.forEach((r, i) => LIFE.pose(r, i % 2 ? 'wave' : 'cheer', t + i));
    if (CC.washer) { const w = CC.washer; w.cradle.position.y = 10 + (Math.sin(t * 0.15) + 1) * 0.5 * (w.TH - 16); LIFE.pose(w.wsh, 'work', t * 1.5); }
    for (const b of CC.beams) { const a = t * 0.3 + b.ph; b.b.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), new T.Vector3(Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55).normalize()); }
    placeCars(CC, dt);
    for (const u of CC.ups) u(t, st);
    for (const b of CC.blimps) b.place(t, dt);
  }

  return { build, update };
})();
