/* Pip & Bo - 27-3 Magnet Crane Crew: its machines, drawn with the pen of js/levels/world27/iron-pen.js (Dec 2026). They are painters
   of P27 (js/levels/world27/scenes.js), each round the point the level hangs it from:
     mcMagnet, mcCabB, mcCabF     the crane: magnet, the cab's back wall with its wheels on the rail, and its front
     mcGate, mcJamb, mcPower      what stands in the way      mcDial, mcScale, mcSocket, mcChute, mcOffice, mcTyres, mcCoil
     mcTracks, mcWheel, mcLink, mcHull, mcRoller, mcLow, mcUp, mcEye, mcLid     the car crusher, "Muncher": an old scrap mill on
                                  tracks, with a furnace in its belly, two jaws of steel and a pair of headlamps to see with */
'use strict';

Object.assign(P27, {
  // ----- the crane
  mcMagnet(c) {
    const w = 96; for (const s of [-1, 1]) IRW.rod(c, s * 34, 3, s * 5, -9, 4.4, IRW.STEEL); IRW.ring(c, 0, -14, 5, 10, IRW.STEEL); IRW.skin(c, IRW.box(-9, -6, 18, 9, 2), IRW.GUN, { seed: 2 });
    IRW.skin(c, Quill.path(g => { g.moveTo(-w / 2 + 6, 0); g.lineTo(w / 2 - 6, 0); g.quadraticCurveTo(w / 2, 1, w / 2, 7); g.lineTo(w / 2, 17); g.lineTo(-w / 2, 17); g.lineTo(-w / 2, 7); g.quadraticCurveTo(-w / 2, 1, -w / 2 + 6, 0); g.closePath(); }), IRW.OCHRE, { vol: 'y', seed: 4, wear: 0.9 }); IRW.stripes(c, -w / 2 + 6, 6.4, w - 12, 7, 8, { ink: 0 });
    // the coils under it, wound in copper, and two poles painted red
    IRW.skin(c, IRW.box(-26, 16, 52, 8, 1), IRW.COPPER, { vol: 'y', shade: 0 }); const L = []; for (let x = -24; x < 26; x += 3.4) L.push([x, 16.6, x + 0.8, 23.6]); Quill.lines(c, L, 0.9, rgbaOf(IRW.ink(IRW.COPPER), 0.8), { wob: 0 }); for (const x of [-45, 21]) IRW.skin(c, IRW.box(x, 15.4, 24, 11, 1.6), '#a8342c', { vol: 'y', seed: 5 }); for (const x of [-45, 38]) IRW.skin(c, IRW.box(x, 19, 7, 7.4, 1), '#c9cdc6', { vol: 'y', shade: 0, wear: 0 }); for (const x of [-40, 40]) IRW.hex(c, x, 4, 2.8, IRW.BRASS);
  },
  mcCabB(c) {
    IRW.skin(c, IRW.box(-40, -76, 80, 21, 4), IRW.GUN, { vol: 'y', seed: 3 }); for (const x of [-26, 26]) { IRW.skin(c, IRW.round(x, -66, 11), IRW.STEEL, { vol: 'ball', wear: 0 }); IRW.ring(c, x, -66, 5, 8, IRW.GUN); IRW.hex(c, x, -66, 3.4, IRW.BRASS); }
    IRW.skin(c, IRW.box(-36, -56, 72, 62, 7), '#4a4038', { seed: 5, wear: 0 }); const g = c.createRadialGradient(4, -34, 4, 0, -30, 44); g.addColorStop(0, 'rgba(246,208,138,0.65)'); g.addColorStop(1, 'rgba(246,208,138,0)'); c.fillStyle = g; c.fillRect(-32, -52, 64, 54); Quill.lines(c, [[-31, -40, 31, -40], [-31, -24, 31, -24]], 1, rgbaOf(IRW.ink('#4a4038'), 0.5), { wob: 0.2 }); IRW.gauge(c, 21, -40, 6, -0.6); IRW.skin(c, IRW.box(-13, -32, 26, 32, 5), '#7a4632', { seed: 7 }); Quill.lines(c, [[-13, -21, 13, -21], [-4, -31, -4, -3], [5, -31, 5, -3]], 0.9, rgbaOf(IRW.ink('#7a4632'), 0.7), { wob: 0.2 });
  },
  mcCabF(c) {
    const W2 = IRW.box(-31, -51, 62, 40, 5); IRW.glass(c, W2, { a: 0.12, ink: 0 }); IRW.skin(c, Quill.path(g => { g.roundRect(-38, -58, 76, 66, 8); g.moveTo(-31, -47); g.lineTo(-31, -15); g.lineTo(31, -15); g.lineTo(31, -47); g.quadraticCurveTo(31, -51, 27, -51); g.lineTo(-27, -51); g.quadraticCurveTo(-31, -51, -31, -47); g.closePath(); }), IRW.OCHRE, { seed: 6, wear: 0.9 });
    IRW.studs(c, -38, -58, 76, 66, 3.6, 18, '#a8843c', 1.5); IRW.stripes(c, -32, -3.4, 64, 7.4, 8); IRW.word(c, 'No. 3', 0, -9, 9, '#4a2f22', { font: 'plain' }); for (const x of [-27, 27]) IRW.lens(c, x, -9.4, 5, { on: 1 });
  },
  mcOffice(c) { // the yard's office, two old goods boxes with a stove pipe, a window and a door
    c.save(); c.translate(-50, -96); this.container(c, 170, 96, '#a87a3c', 9, { bare: 1 }); this.window2(c, 42, 60, 46, 36); IRW.skin(c, IRW.box(100, 24, 42, 70, 2), '#5f4734', { ang: 1.57, seed: 4 }); Quill.ink(c, IRW.box(107, 31, 28, 24, 1), 1.1, IRW.ink('#5f4734'), {}); Quill.ink(c, IRW.box(107, 61, 28, 26, 1), 1.1, IRW.ink('#5f4734'), {}); IRW.rivet(c, 137, 60, 2.8, IRW.BRASS); c.restore();
    c.save(); c.translate(-30, -191); this.container(c, 150, 95, '#4a7472', 4); IRW.skin(c, IRW.box(118, -42, 11, 44, 1), IRW.GUN, { vol: 'x' }); IRW.skin(c, IRW.poly([[112, -42], [135, -42], [124, -54]]), IRW.GUN, { seed: 2 }); c.restore();
  },
  // a small lit window, its foot at (x, y)
  window2(c, x, y, w, h) { IRW.skin(c, IRW.box(x - w / 2 - 4, y - h - 4, w + 8, h + 8, 2), '#5f4734', { seed: 3 }); const P = IRW.box(x - w / 2, y - h, w, h, 1), g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#f8dc9c'); g.addColorStop(1, '#d99a4e'); Quill.fill(c, P, g); Quill.lines(c, [[x, y - h, x, y], [x - w / 2, y - h / 2, x + w / 2, y - h / 2]], 2.6, IRW.ink('#5f4734'), { a: 0, b: 0, wob: 0.1 }); Quill.ink(c, P, 1.2, IRW.ink('#5f4734'), { wob: 0.1 }); },
  mcTyres(c, s) { // old tyres lying one on the other, one leaning on them
    const R = Brush.rng(s); for (let i = 0; i < 3 + s; i++) { const y = -8 - i * 14, dx = R(-5, 5); IRW.skin(c, IRW.box(dx - 27, y - 7.6, 54, 15.4, 6.6), '#3d3834', { vol: 'y', seed: i + s, wear: 0, grime: 0 }); const L = []; for (let k = -23; k < 26; k += 5) L.push([dx + k, y - 6, dx + k + 2, y + 6]); Quill.lines(c, L, 1.6, rgbaOf('#1c181a', 0.8), { a: 0.1, b: 0.1, wob: 0.1 }); } c.save(); c.translate(39, -17); c.rotate(-0.2); IRW.tyre(c, 0, 0, 17, IRW.OXIDE); c.restore();
  },
  mcSocket(c) { // the plate where the battery belongs: two copper jaws
    IRW.plate(c, -72, -26, 144, 30, IRW.SLATE, { vol: 'y', rv: 18, seed: 3 }); IRW.stripes(c, -66, -7, 132, 9, 9); IRW.skin(c, IRW.box(-41, -31, 82, 9, 2), '#2f2b2c', { shade: 0, wear: 0 }); for (const x of [-56, 56]) { IRW.skin(c, IRW.box(x - 10, -57, 20, 33, 3), IRW.COPPER, { vol: 'x', seed: 5 }); IRW.hex(c, x, -48, 4.4, IRW.BRASS); Quill.lines(c, [[x - 9, -36, x + 9, -36], [x - 9, -32, x + 9, -32]], 1, IRW.ink(IRW.COPPER), {}); }
  },
  mcChute(c) { // the pipe the petrol drums come out of, hung from the rail
    IRW.skin(c, IRW.box(-32, -16, 64, 108, 4), '#8a4a34', { vol: 'x', seed: 4, mark: (b, k, g) => IRW.streaks(g, [-26, 0, 52, 70], 5, 9, 0.5) }); for (const y of [2, 44]) { IRW.skin(c, IRW.box(-37, y, 74, 10, 2), '#74402f', { vol: 'x', seed: 5 }); IRW.rivets(c, -28, y + 5, 28, y + 5, 5, '#a86a50', 2); } IRW.stripes(c, -40, 86, 80, 17, 11); c.fillStyle = IRW.T('#1a1618'); c.beginPath(); c.ellipse(0, 105, 32, 5, 0, 0, 6.3); c.fill(); IRW.board(c, 0, 66, 54, 20, 'PETROL', { col: IRW.CREAM, ink: '#8a2f26' });
  },
  // a coil of the live line, hung from the rail: an iron stem, porcelain ribs, a brass ball
  mcCoil(c) { IRW.skin(c, IRW.box(-7, 0, 14, 26, 2), IRW.GUN, { vol: 'x' }); for (let i = 0; i < 6; i++) IRW.skin(c, IRW.box(-18 + i * 0.7, 21 + i * 8.4, 36 - i * 1.4, 8, 3.6), i & 1 ? '#8a4f36' : '#a2613f', { vol: 'x', seed: i + 2, wear: 0 }); IRW.orb(c, 0, 79, 9.4, IRW.BRASS); },
  mcDial(c) {
    IRW.ring(c, 0, 0, 45, 54, IRW.BRASS, { studs: 10 }); const F = IRW.round(0, 0, 45.6), L = []; Quill.fill(c, F, IRW.T('#ebdfc0')); c.save(); F.on(c); c.clip(); Quill.dabs(c, [-46, -46, 92, 92], ['#f6eed6', '#d6c39a', '#c9b48a'], 26, { size: [20, 60], a: 0.3, turn: 1.5, seed: 4 }); c.fillStyle = 'rgba(122,146,78,0.75)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 42, -0.7, 0.5); c.closePath(); c.fill(); c.fillStyle = IRW.T('#ebdfc0'); c.beginPath(); c.arc(0, 0, 30, 0, 6.3); c.fill(); c.restore(); Quill.ink(c, F, 1.6, IRW.ink(IRW.BRASS), { wob: 0.1 });
    for (let i = 0; i < 21; i++) { const a = -3.9 + i * 0.22, l = i % 5 ? (i % 2 ? 38 : 36) : 32; L.push([Math.cos(a) * l, Math.sin(a) * l, Math.cos(a) * 42, Math.sin(a) * 42]); } Quill.lines(c, L, 1.5, '#4a3526', { a: 0, b: 0, wob: 0 }); c.save(); c.translate(-17, 10); c.scale(0.27, 0.27); this.car(c, 130, 58, '#a8483c', 0, 1); c.restore();
  },
  mcDialPost(c) { IRW.skin(c, IRW.box(-5.4, 0, 10.8, 156, 1), IRW.GUN, { vol: 'x', seed: 5 }); for (const y of [0, 70, 140]) IRW.skin(c, IRW.box(-9, y, 18, 10, 2), IRW.GUN, { vol: 'x', shade: 0 }); },
  mcScale(c, on) { IRW.skin(c, IRW.box(-60, 0, 120, 13, 2), on ? '#7d9150' : '#b98f42', { vol: 'y', seed: 5, wear: 0.9 }); IRW.tread(c, -56, 2.4, 112, 5, on ? '#8ba05a' : '#c49a4a', 3); IRW.rivets(c, -50, 10, 50, 10, 6, IRW.STEEL, 1.6); },
  // a lightning catcher: a copper hoop, 62 from its middle (0, 0), on a mast that stands h lower, and the spike on top of it
  mcHoop(c, h) {
    IRW.girder(c, 0, h - 8, 0, 74, 22, '#5a6468', 4); IRW.plate(c, -26, h - 14, 52, 16, IRW.SLATE, { vol: 'y', rv: 12, seed: 5 }); for (const s of [-1, 1]) IRW.rod(c, s * 9, 92, s * 34, 54, 5, IRW.GUN); for (let i = 0; i < 3; i++) IRW.skin(c, IRW.box(-9 + i, 64 + i * 5, 18 - i * 2, 5.4, 2), '#d8cdb4', { vol: 'x', shade: 0, wear: 0 });
    IRW.ring(c, 0, 0, 58, 66.5, IRW.COPPER, { studs: 12 }); IRW.skin(c, IRW.poly([[-3.4, -64], [-1, -128], [1, -128], [3.4, -64]]), IRW.COPPER, { vol: 'x', wear: 0 }); IRW.orb(c, 0, -76, 6, IRW.BRASS); c.fillStyle = '#f0e6c8'; c.beginPath(); c.arc(0, -128, 2.2, 0, 6.3); c.fill();
  },
  // ----- what stands in the way
  mcGate(c, w, h) { for (let y = 0; y < h; y += 32) { IRW.skin(c, IRW.box(3, y, w - 6, 31.4, 1.4), y % 64 ? '#6c7678' : '#747d7c', { vol: 'y', seed: 1 + (y >> 5), wear: 0.8, mark: (b, k, g) => { if ((y >> 5) % 3 === 0) IRW.streaks(g, [6, y + 4, w - 12, 22], y, 3, 0.5); } }); IRW.rivets(c, 11, y + 16, w - 11, y + 16, 3, '#8d9490', 2.4); } IRW.stripes(c, 3, h - 46, w - 6, 40, 14); },
  mcJamb(c) { IRW.skin(c, IRW.box(0, -8, 18, 490, 1), '#5a5f60', { vol: 'x', ang: 1.57, seed: 5 }); IRW.rivets(c, 9, 10, 9, 460, 16, '#7d8480', 2.2); },
  mcLampOff(c, on) { IRW.skin(c, IRW.box(-8, 2, 16, 12, 1), IRW.GUN, { shade: 0 }); IRW.lens(c, 0, 0, 11, { on, col: on === 2 ? '#8fb85a' : on ? '#d2523a' : '#5a2a24', rim: IRW.GUN }); },
  // the power house of the yard: a tall iron cupboard full of coils
  mcPower(c, w, h, seed) {
    IRW.plate(c, 0, 0, w, h, '#5f6a6c', { seed, rv: 34, rust: 26 }); for (let y = 34; y < h - 48; y += 62) { const P = IRW.box(12, y, w - 24, 46, 3); Quill.fill(c, P, IRW.T('#231f22')); const g = c.createLinearGradient(0, y, 0, y + 46); g.addColorStop(0, 'rgba(240,170,80,0.05)'); g.addColorStop(1, 'rgba(240,170,80,0.34)'); c.fillStyle = g; c.fillRect(12, y, w - 24, 46); for (let i = 0; i < 4; i++) { const x = 17 + i * (w - 40) / 3.6; IRW.skin(c, IRW.box(x, y + 5, 10, 36, 2), IRW.COPPER, { vol: 'x', wear: 0, seed: i + 2 }); const L = []; for (let k = 0; k < 8; k++) L.push([x, y + 9 + k * 4, x + 10, y + 7.6 + k * 4]); Quill.lines(c, L, 0.9, rgbaOf(IRW.ink(IRW.COPPER), 0.8), { a: 0, b: 0, wob: 0 }); } Quill.ink(c, P, 1.8, IRW.ink('#4a4a4a'), { wob: 0.15 }); }
    IRW.stripes(c, 2, h - 30, w - 4, 22, 12); for (const x of [16, w - 16]) { for (let i = 0; i < 3; i++) IRW.skin(c, IRW.box(x - 7 + i, -10 + i * 4, 14 - i * 2, 4.4, 1.6), '#d8cdb4', { vol: 'x', shade: 0, wear: 0 }); }
    const T3 = IRW.poly([[w / 2, 5], [w / 2 + 15, 29], [w / 2 - 15, 29]]); Quill.fill(c, T3, IRW.T(IRW.OCHRE)); Quill.ink(c, T3, 1.8, IRW.ink(IRW.SOOT), { wob: 0.1 }); const Z = IRW.poly([[w / 2 + 2, 11], [w / 2 - 5, 21], [w / 2, 21], [w / 2 - 2, 27], [w / 2 + 5, 17.6], [w / 2, 17.6]]); Quill.fill(c, Z, IRW.T(IRW.SOOT));
  },

  // ----- Muncher
  mcTracks(c) {
    const O = Quill.path(g => g.roundRect(-560, -108, 540, 108, 52)); IRW.skin(c, O, '#35302f', { vol: 'y', seed: 3, wear: 0 }); const I = Quill.path(g => g.roundRect(-546, -95, 512, 82, 41)); Quill.fill(c, I, IRW.T('#1d191c')); Quill.ink(c, I, 2, IRW.ink('#35302f'), {}); IRW.girder(c, -500, -46, -80, -46, 26, IRW.GUN, 6); for (let i = 0; i < 6; i++) IRW.skin(c, IRW.round(-500 + 84 * i, -90, 7), IRW.GUN, { vol: 'ball', wear: 0 });
  },
  mcWheel(c) { IRW.spoked(c, 34, 6, '#5a6062', { hub: IRW.OXIDE }); },
  mcLink(c) { IRW.skin(c, IRW.box(-9, -5, 18, 10, 2), '#6d7070', { vol: 'y', seed: 3, wear: 0.9 }); IRW.rivets(c, -5, 0, 5, 0, 2, '#8d9490', 1.4); },
  // the far wall of its throat: black iron, ribbed and riveted, baked by the fire
  mcMaw(c) {
    const P = Quill.path(g => { g.moveTo(-244, -366); g.lineTo(-96, -366); g.quadraticCurveTo(-134, -290, -134, -214); g.quadraticCurveTo(-134, -140, -86, -72); g.lineTo(-244, -72); g.closePath(); }), col = '#4a3531';
    IRW.skin(c, P, col, { seed: 6, wear: 0.3, grime: 1.2, mark: (b, k, g) => { for (let i = 0; i < 6; i++) { const y = -340 + i * 48; Quill.lines(g, [[-244, y, -90, y + (i - 2.5) * 5]], 2.4, 'rgba(14,8,8,0.6)', { wob: 0.4 }); Quill.lines(g, [[-244, y + 3, -90, y + 3 + (i - 2.5) * 5]], 1.2, 'rgba(240,150,90,0.22)', { wob: 0.4 }); } Quill.dabs(g, [-244, -366, 160, 296], ['#1a1112', '#2a1c1a', '#6a3a28'], 60, { size: [14, 50], ang: 1.57, turn: 0.8, a: 0.4, seed: 4 }); } });
    IRW.skin(c, Quill.path(g => { g.moveTo(-108, -366); g.quadraticCurveTo(-146, -290, -146, -214); g.quadraticCurveTo(-146, -140, -98, -72); g.lineTo(-82, -72); g.quadraticCurveTo(-131, -140, -131, -214); g.quadraticCurveTo(-131, -290, -92, -366); g.closePath(); }), '#7a4032', { vol: 0, seed: 5, wear: 0.7 });
    for (const [x, y] of [[-109, -346], [-122, -314], [-131, -281], [-137, -248], [-138.5, -214], [-136, -181], [-128, -149], [-115, -118], [-98, -90]]) IRW.rivets(c, x, y, x, y, 1, '#a4634c', 2.6);
  },
  mcHull(c) {
    IRW.skin(c, IRW.poly([[-362, -408], [-338, -446], [-322, -446], [-300, -410]]), IRW.GUN, { seed: 8 }); IRW.hex(c, -330, -438, 8, IRW.BRASS);   // the bracket of the piston that lifts the jaw
    const col = '#9a4430', P = IRW.poly([[-586, -70], [-588, -90], [-573, -370], [-540, -396], [-241, -426], [-212, -399], [-212, -343], [-240, -332], [-240, -93], [-42, -93], [-36, -76], [-60, -64], [-568, -64]]);
    for (const [i, x] of [-520, -470, -420].entries()) { IRW.skin(c, IRW.box(x - 14, -466, 28, 90, 2), IRW.GUN, { vol: 'x', seed: i + 3 }); IRW.skin(c, IRW.box(x - 18, -472, 36, 12, 3), IRW.GUN, { vol: 'x', shade: 0, seed: i }); IRW.skin(c, IRW.box(x - 17, -420, 34, 7, 1), IRW.BRASS, { vol: 'x', shade: 0 }); c.fillStyle = '#17131a'; c.beginPath(); c.ellipse(x, -471, 13, 3.6, 0, 0, 6.3); c.fill(); }
    IRW.skin(c, P, col, { seed: 7, wear: 0.9, grime: 1, ang: 0, mark: (b, k, g) => { IRW.streaks(g, [-570, -380, 320, 270], 9, 30, 0.55); Quill.dabs(g, [-590, -170, 350, 110], ['#3a2622', '#54342a'], 46, { size: [20, 70], ang: 1.57, turn: 0.5, a: 0.34, seed: 5 }); } });
    // its plates, seam by seam
    const S = [[-486, -67, -482, -400], [-386, -67, -382, -410], [-300, -67, -296, -418], [-580, -236, -243, -244]]; Quill.lines(c, S, 2, IRW.ink(col), { wob: 0.3, a: 0, b: 0 }); Quill.lines(c, S.map(q => q.map((v, i) => v + (i & 1 ? 2 : -2.4))), 1.1, 'rgba(255,220,180,0.35)', { wob: 0.3, a: 0, b: 0 }); for (const [x0, y0, x1, y1] of S) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 26); for (const d of [-8, 8]) if (y0 === -67) IRW.rivets(c, x0 + d, y0 - 12, x1 + d, y1 + 12, n, '#b46a50', 2.2); else IRW.rivets(c, x0 + 16, y0 + d, x1 - 10, y1 + d, n, '#b46a50', 2.2); }
    // the furnace's grate, a pressure gauge, pipes along its flank, its name
    IRW.skin(c, IRW.box(-472, -222, 90, 108, 6), IRW.GUN, { seed: 5 }); IRW.studs(c, -472, -222, 90, 108, 6, 22, IRW.STEEL, 2); IRW.grille(c, IRW.box(-460, -210, 66, 84, 4), 7, '#5a5450', { glow: '#f0963c' }); IRW.pipe(c, [[-562, -340], [-562, -268], [-508, -268], [-508, -196], [-474, -196]], 13, IRW.COPPER); IRW.skin(c, IRW.box(-575, -350, 26, 14, 3), IRW.BRASS, { seed: 3 }); IRW.gauge(c, -350, -186, 25, -0.4); IRW.gauge(c, -286, -186, 18, -2.2); IRW.pipe(c, [[-350, -158], [-350, -126], [-264, -126], [-264, -104]], 9, IRW.BRASS); IRW.tap(c, -540, -186, 15); IRW.stripes(c, -582, -106, 336, 19, 16);
    c.save(); c.translate(-404, -320); c.rotate(-0.066); IRW.skin(c, IRW.box(-136, -38, 276, 76, 5), '#b98f42', { seed: 4, wear: 0.8 }); Quill.ink(c, IRW.box(-130, -32, 264, 64, 4), 1.6, IRW.ink('#7a5a2c'), {}); IRW.word(c, 'Muncher', 2, 3, 62, '#5a201c', { worn: IRW.T('#b98f42'), sx: 1.02 }); IRW.studs(c, -136, -38, 276, 76, 6, 130, IRW.BRASS, 3); c.restore();
  },
  // one of the two toothed rollers in its throat, round 0, 0
  mcRoller(c) { const P = Quill.path(g => { for (let i = 0; i < 9; i++) { const a = i * 0.698; for (const [d, r] of [[-0.24, 41], [0.02, 65], [0.13, 63], [0.3, 41]]) g.lineTo(Math.cos(a + d) * r, Math.sin(a + d) * r); } g.closePath(); }); IRW.skin(c, P, '#7b8280', { vol: 'flat', seed: 4, turn: 1.5, wear: 0.9 }); IRW.ring(c, 0, 0, 24, 38, IRW.GUN, { studs: 6 }); IRW.hex(c, 0, 0, 13, IRW.BRASS); },
  mcTeeth(c, x0, x1, y, s, len) { const n = 6, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w; IRW.skin(c, Quill.path(g => { g.moveTo(x + 1, y); g.quadraticCurveTo(x + w * 0.24, y + s * len * 0.6, x + w * 0.54, y + s * len); g.quadraticCurveTo(x + w * 0.84, y + s * len * 0.5, x + w - 1, y); g.closePath(); }), '#c2c0b2', { vol: 'x', seed: i + 2, wear: 0, shade: 0.4 }); IRW.hex(c, x + w / 2, y - s * 5, 3.6, IRW.GUN); } },
  mcLow(c) { this.mcTeeth(c, 70, 238, -34, -1, 50); IRW.skin(c, Quill.path(g => { g.moveTo(-6, -38); g.lineTo(236, -38); g.quadraticCurveTo(246, -36, 243, -20); g.lineTo(236, 14); g.quadraticCurveTo(232, 21, 222, 21); g.lineTo(2, 21); g.quadraticCurveTo(-9, 20, -9, 8); g.lineTo(-9, -28); g.quadraticCurveTo(-9, -38, -6, -38); g.closePath(); }), '#8f3f2e', { seed: 5, wear: 0.9, grime: 0.9 }); IRW.rivets(c, 8, -28, 234, -28, 10, '#b46a50', 2.6); IRW.stripes(c, 58, -10, 176, 15, 12); IRW.ring(c, 22, -4, 9, 16, IRW.GUN); IRW.hex(c, 22, -4, 7, IRW.BRASS); },
  mcUp(c) {
    this.mcTeeth(c, 74, 244, 74, 1, 58); IRW.skin(c, Quill.path(g => { g.moveTo(-12, -30); g.lineTo(148, -43); g.quadraticCurveTo(232, -42, 249, 8); g.lineTo(247, 78); g.lineTo(-6, 78); g.closePath(); }), '#9a4430', { seed: 8, wear: 0.9, grime: 0.6, mark: (b, k, g) => IRW.streaks(g, [0, -30, 230, 90], 4, 14, 0.5) });
    Quill.lines(c, [[70, -36, 74, 52], [160, -42, 164, 52]], 1.8, IRW.ink('#9a4430'), { a: 0, b: 0 }); IRW.rivets(c, 8, 42, 236, 42, 12, '#b46a50', 2.4); IRW.rivets(c, 14, -22, 138, -32, 7, '#b46a50', 2.2); IRW.stripes(c, 2, 54, 242, 18, 14); IRW.ring(c, 0, 20, 13, 27, IRW.GUN, { studs: 8 }); IRW.hex(c, 0, 20, 12, IRW.BRASS); for (let i = 0; i < 5; i++) IRW.skin(c, IRW.box(196 + i * 9, 6 + i, 5, 26, 2), '#2a2224', { shade: 0, wear: 0 }); // (nostrils: a vent)
  },
  // one of its headlamps, r: how big, without its glass: that is lit
  mcEye(c, r) { IRW.skin(c, IRW.box(-9, r * 0.6, 18, r * 0.9, 2), IRW.GUN, { vol: 'x' }); IRW.ring(c, 0, 0, r, r + 7, IRW.BRASS, { studs: 9 }); Quill.fill(c, IRW.round(0, 0, r + 0.5), IRW.T('#2a2426')); },
  mcGlass(c, r, dead) { const P = IRW.round(0, 0, r), g = c.createRadialGradient(r * 0.2, -r * 0.2, 1, 0, 0, r); for (const [u, q] of dead ? [[0, '#6a6a66'], [1, '#35353a']] : [[0, '#fff6d6'], [0.55, '#f3cf86'], [1, '#d08f42']]) g.addColorStop(u, q); Quill.fill(c, P, g); const L = []; for (let i = 1; i < 8; i++) { const x = -r + i * r / 4, e = Math.sqrt(Math.max(0, r * r - x * x)) * 0.95; L.push([x, -e, x, e]); } Quill.lines(c, L, 1, dead ? 'rgba(20,18,26,0.5)' : 'rgba(140,84,34,0.42)', { a: 0, b: 0, wob: 0.1 }); Quill.ink(c, P, 2, IRW.ink(IRW.BRASS), { wob: 0.1 }); },
  mcPupil(c, r, hurt) { const k = r * 0.42; IRW.ring(c, 0, 0, k * 0.62, k, hurt ? '#d9d2c0' : '#8c2f22'); Quill.fill(c, IRW.round(0, 0, k * 0.64), '#1c1418'); c.fillStyle = hurt ? '#fff6e0' : '#f08a4a'; c.beginPath(); c.arc(0, 0, k * 0.26, 0, 6.3); c.fill(); },
  // its lid: a visor that turns down over the lamp
  mcLid(c, r, drop) { const P = Quill.path(g => { g.arc(0, 0, r + 8, 3.1416, 6.2832); g.lineTo(r + 8, drop); g.lineTo(-r - 8, drop); g.closePath(); }); IRW.skin(c, P, '#8f3f2e', { vol: 'flat', seed: 4, wear: 0.9 }); IRW.rivets(c, -r + 1, drop - 5, r - 1, drop - 5, 5, '#b46a50', 1.8); },
});
IRW.own(P27, ['mcMagnet', 'mcCabB', 'mcCabF', 'mcOffice', 'mcTyres', 'mcSocket', 'mcChute', 'mcCoil', 'mcHoop', 'mcDial', 'mcDialPost', 'mcScale', 'mcGate', 'mcJamb', 'mcLampOff', 'mcPower', 'mcTracks', 'mcWheel', 'mcLink', 'mcMaw', 'mcHull', 'mcRoller', 'mcLow', 'mcUp', 'mcEye', 'mcGlass', 'mcPupil', 'mcLid']);
