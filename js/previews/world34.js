/* Pip & Bo - Level previews for World 34 Viking Voyage. Every one is drawn with its own level's pictures (NORSE, FORT, HALL)
   and sits between its own BEGIN/END lines. */
'use strict';

// On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still
// and shows its last whole picture (first of all a turning shield on dark oak), never Pip and Bo in the sky without a ship.
// (The same as pw37Whole of World 37.)
const pw34Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now();
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw34 && v.pw34.name === name ? v.pw34 : (v.pw34 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
    if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
    // (every waiting card has its turn in each frame, a longer one each time: where drawing alone takes these 5 ms, nothing would ever be painted)
    if (h.at >= 0 || !h.last) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
    const u = v.t = mod(t - h.lag), was = PV.busy; PV.busy = false; draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; return; } // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas');
      if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else {
      const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#5a4636'); g.addColorStop(1, '#33271f'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      PV.paced = false; v.game(() => NORSE.put('shield0', v.W / 2, v.H / 2, { s: 1.5, rot: now / 900 })); PV.paced = true;
    }
    c.restore();
  } }));
};

// ----- BEGIN 34-1 Sea Serpent Chase -----
// Down a wave and off the top of the next; the serpent comes up behind, gets an arrow in the gob, is hopped over - and then
// comes from in front, a good deal bigger. The rest happens inside it.
{
  const Z = 0.42, h = x => 318 - 40 * Math.sin(x / 105) - 7 * Math.sin(x / 41);   // (in the game's own pixels, like all of this)
  pw34Whole('Sea Serpent Chase', {
    blurb: 'Surf the waves and fire arrows with a sea serpent on your tail. It is hungry, and it is not just any old serpent.',
    loop: 8.4, still: 2.45,
    draw(v, t) {
      const c = v.ctx, inside = t > 6.05; NORSE.scenes(); if (!inside) v.scene('w34open', t * 40, { y: 0 });
      v.game(() => {
        c.save(); if (inside) { c.save(); c.scale(v.W / 960, v.W / 960); NORSE.belly(t, t * 130); c.restore(); } c.scale(Z, Z); const X = t * 420, pal = inside ? 'belly' : 'open', hh = inside ? x => 330 + Math.sin(x / 90) * 12 : h, line = x => hh(x + X), sx = 380;
        // the ship: with the wave, over the loop at 3.7, off the last crest at 4.75
        const hop = (a, b, H) => Math.sin(v.seg(t, a, b) * Math.PI) * H, up = hop(0.75, 1.6, 70) + hop(3.3, 4.4, 112), leap = inside ? 0 : v.seg(t, 4.95, 5.75), air = up > 4 || leap > 0, y = line(sx) - up - (leap ? Math.sin(leap * 2.3) * 96 : 0), slope = Math.atan((line(sx + 100) - line(sx - 100)) / 200), rot = leap ? -0.28 + leap * 0.6 : air ? -0.1 : slope, held = !air && slope > 0.08 && !inside, s = 0.8 - leap * 0.36;
        const ship = () => {
          const O = { t, sail: held ? 0.16 : 1, row: air ? null : t * 1.1, shields: Array(8).fill(true), mood: leap || (t > 1.6 && t < 3.2) ? 'fear' : 'row', look: t > 1.7 && t < 3 ? -1 : 1 }, D = NORSE.deck, aim = t > 1.95 && t < 3 ? [-1, 0.5] : inside ? [1, 1] : null, pull = t < 2.6 ? v.seg(t, 2, 2.4) : inside ? v.seg(t, 6.5, 6.8) * (t < 6.95 ? 1 : 0) : 0;
          c.save(); c.translate(sx, y); c.rotate(rot); c.scale(s, s); NORSE.ship(0, 0, Object.assign({ back: true }, O)); v.hero(0, -134, D(-134), { s: 1.62, face: 1, mood: leap ? 'scared' : up > 4 ? 'joy' : t > 1.7 && t < 3 ? 'scared' : 'happy', hands: [[-9, -13], [9, held ? -17 : -29]], shadow: false });
          const f = aim ? aim[0] : 1, a = aim ? -aim[1] : 0.6; v.hero(1, 40, D(40), { s: 1.62, face: f, mood: leap ? 'scared' : aim ? 'fierce' : 'happy', hands: [[f * 17, -15 + a * 6], [f * (6 - pull * 9), -14]], shadow: false });
          c.save(); c.translate(40, D(40) - 24); c.scale(f, 1); c.rotate(a); c.translate(19, 0); c.lineCap = 'round'; for (const [col, w] of [['#3c1f10', 6], ['#d89a4a', 3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-14, -31); c.quadraticCurveTo(9, -16, 7, 0); c.quadraticCurveTo(9, 16, -14, 31); c.stroke(); } c.strokeStyle = '#f6f0e0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, -31); c.lineTo(-14 - pull * 15, 0); c.lineTo(-14, 31); c.stroke(); if (pull) MODES.serpentchase.arrow(16 - pull * 15, 0, 0, false, t); c.restore();
          NORSE.ship(0, 0, Object.assign({ front: true }, O)); c.restore();
        };
        NORSE.water(pal, 'back', line, { dy: -13, x0: -20, x1: 790, t }); if (!inside) {
          // the loop they hop over
          const LX = sx + (3.85 - t) * 420, k = v.seg(t, 2.7, 3.3) * (1 - v.seg(t, 4.5, 5)); if (k > 0) NORSE.body(NORSE.loop(LX - 140, LX + 140, line(LX) + 50 + (1 - k) * 150, 84, 34, t * 1.6), 34, { flow: Math.floor(t * 1.6) });
          // behind them: up, jaws open, an arrow in the throat, down again
          const r = v.ease.out(v.seg(t, 1.5, 2.1)) * (1 - v.ease.in(v.seg(t, 2.95, 3.5))), ow = v.seg(t, 2.6, 2.75); if (r > 0.01) { const HX = 56 + v.seg(t, 2, 2.6) * 22 - ow * 40, HY = 420 - r * 300 + Math.sin(t * 3) * 6, pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18, w = 1 - u; pts.push([w * w * w * -60 + 3 * w * w * u * -190 + 3 * w * u * u * -110 + u * u * u * (HX - 30), w * w * w * 520 + 3 * w * w * u * 300 + 3 * w * u * u * (HY - 70) + u * u * u * (HY + 12)]); } NORSE.body(pts, 48, {}); NORSE.head(HX, HY, { s: 0.88, rot: -0.06 - ow * 0.5, open: ow ? 0.45 : v.seg(t, 1.95, 2.25), mood: ow ? 'ow' : 'mean', sore: true, look: [0.8, 0.4] }); }
          const a = v.seg(t, 2.42, 2.62); if (a > 0 && a < 1) MODES.serpentchase.arrow(v.lerp(sx + 20, 160, a), v.lerp(y - 80, 150, a), 3.3, false, t);
          for (let i = 0; i < 5; i++) { const px = 1010 + i * 60 - X, q = i * 0.05; if (px > sx + 60 && px < 800) NORSE.put('pearl', px, 150 - Math.sin((i + 0.5) / 5 * 3.14) * 26 + Math.sin(t * 3 + i) * 3 + q); }
          // and then from in front
          const g = v.ease.out(v.seg(t, 4.5, 5.2)); if (g > 0) { const HX = 880 - v.seg(t, 4.9, 5.75) * 190, HY = 600 - g * 330, shut = v.seg(t, 5.62, 5.8), neck = []; for (let i = 0; i <= 14; i++) neck.push([HX + 420 - i * 26, HY + 460 - i * 32]); NORSE.body(neck, 130, { under: true }); if (!shut) NORSE.head(HX, HY, { flip: true, s: 2.1, open: 1, mood: 'wow', sore: true }); if (leap < 1 || !shut) ship(); if (t > 5.45) NORSE.head(HX, HY, { flip: true, s: 2.1, open: 1 - shut * 0.94, mood: 'mean', look: [0.9, 0.3] }); } else ship();
        } else {
          const gx = 660 - (t - 6.05) * 90, hit = v.seg(t, 7.05, 7.2); c.strokeStyle = '#8a3050'; c.lineWidth = 24; c.beginPath(); c.moveTo(gx, -10); c.lineTo(gx, 24); c.stroke(); NORSE.put('gland', gx, 20, { rot: hit ? Math.sin(t * 24) * 0.4 * Math.exp(-(t - 7.05) * 2.4) : Math.sin(t * 2) * 0.08, s: 1.05 }); ship(); const a = v.seg(t, 6.93, 7.07); if (a > 0 && a < 1) MODES.serpentchase.arrow(v.lerp(sx + 60, gx, a), v.lerp(y - 90, 144, a), -0.5, false, t);
        }
        NORSE.water(pal, 'front', line, { x0: -20, x1: 790, t }); NORSE.foam(pal, line, { t, x0: -20, x1: 790 }); c.restore();
      });
      const w = Math.max(v.seg(t, 5.78, 6) * (1 - v.seg(t, 6.05, 6.4)), v.seg(t, 8.1, 8.4), 1 - v.seg(t, 0, 0.3)); if (w > 0) { c.fillStyle = t > 5.5 && t < 7 ? `rgba(24,6,28,${w})` : `rgba(255,246,220,${w})`; c.fillRect(0, 0, v.W, v.H); }
      if (t > 2.65 && t < 3.4) v.label('Bull’s-eye!', 96, 34 - v.seg(t, 2.65, 3.4) * 8, 13, '#ffd86a'); if (t > 7.08 && t < 7.9) v.label('Hic!', 236, 52 - v.seg(t, 7.08, 7.9) * 12, 17, '#f4ffb0');
    },
  });
}
// ----- END 34-1 Sea Serpent Chase -----

// ----- BEGIN 34-2 Ice Fortress Raid -----
// The stone face in the ice wall: Pip's axe tickles its nose, and the sneeze throws them both up to the ramparts. They
// come down again on the moustache, which closes the loop.
{
  const Z = 0.42, X = 381, Y = 318, K = 0.8;   // (762 x 428 of the game's own pixels; the moustache, how big the face is)
  pw34Whole('Ice Fortress Raid', {
    blurb: 'Storm the frost giant’s fortress! Axes make steps, a shield stops the arrows, and a sneeze is as good as a ladder.',
    loop: 6, still: 2.1,
    draw(v, t) {
      FORT.scenes(); const c = v.ctx, F = FORT, D = NordPen; if (!F.P.pvwall) F.pen('pvwall', [-262, -470, 262, 190], g => { F.blocks(g, D.poly([-240, 200, -232, -480, 232, -480, 240, 200]), { row: 46, len: 96, seed: 5, K: F.WALL, dark: 0.5 }); }, 1);
      v.scene('w34keep', 60 + t * 3, { y: 0 }); v.game(() => {
        c.save(); c.scale(Z, Z); c.lineCap = c.lineJoin = 'round'; const tick = v.seg(t, 1.15, 2.75), choo = v.seg(t, 2.75, 3.2), boom = t > 2.75 && t < 3.3, on = tick > 0 && tick < 1, w = on ? Math.sin(t * 38) * tick : 0;
        F.put('pvwall', X, 262); c.save(); c.translate(X, Y); c.scale(K, K); const up = t > 3.3 && t < 5.2, th = v.seg(t, 0.75, 1.15), bk = v.seg(t, 1.15, 1.6), u = bk > 0 ? 1 - bk : th, fl = u > 0 && u < 1;
        F.stoneface(0, 0, { t, tk: on ? 0.02 + tick * 1.9 : 0, bl: boom, w, look: up ? [0, -900] : [-60, 60] }); c.restore();
        // the sneeze: a storm of air and snow
        if (boom) { const r = Quill.raw(c); r.save(); r.lineCap = 'round'; for (let i = 0; i < 15; i++) { const a = -1.571 + (i / 14 - 0.5) * 2, q = 60 + choo * 330, l = 60 + v.rand(i) * 60; r.globalAlpha = (1 - choo) * 0.9; r.strokeStyle = i & 1 ? '#ffffff' : '#cfeef0'; r.lineWidth = 6 + v.rand(i + 9) * 6; r.beginPath(); r.moveTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); r.quadraticCurveTo(X + Math.cos(a + 0.06) * (q + l * 0.5), Y + Math.sin(a + 0.06) * (q + l * 0.5), X + Math.cos(a) * (q + l), Y + Math.sin(a) * (q + l)); r.stroke(); } r.restore(); }
        // the two of them on the moustache
        const fly = v.seg(t, 2.78, 3.7), fall = v.seg(t, 4.9, 5.5), yy = i => (fly < 1 ? Y - fly * (2 - fly) * 500 - i * 14 * fly : t < 4.9 ? -190 : Y - (1 - fall * fall) * 500), land = v.hop(v.seg(t, 5.5, 5.8), 16), air = t > 2.78 && t < 5.5;
        for (const [id, x] of [[0, 316], [1, 448]]) { const f = id ? -1 : 1, y = (air ? yy(id) : Y) + (t > 5.5 ? land : 0), X0 = x + (air ? f * -14 * Math.sin(Math.min(1, fly) * 3.1) : 0), sw = !id && t > 0.6 && t < 0.9; v.hero(id, X0, y, { s: 2.05, face: f, mood: air ? 'wow' : tick > 0.3 ? 'scared' : 'happy', rot: air ? f * -0.3 * (fly < 1 ? 1 : -0.6) : 0, shadow: false }); if (id) F.put('shield', X0 - 34, y - 26, { s: 1.5, sx: 0.95 }); else if (!fl) F.put('axe', X0 + 30, y - 22, { s: 1.6, rot: 0.32 - (sw ? 1.4 : 0) }); }
        if (fl) F.put('axe', 346 + (X - 10 - 346) * u, Y - 34 + (-78 * K + 34) * u - Math.sin(u * 3.14) * 24, { s: 1.6, rot: t * 20 }); c.restore();
      });
      const k = v.seg(t, 1.15, 2.75); if (k > 0.32 && k < 0.62) v.label('Ah...', 236, 62, 11, '#dff6ff'); if (k >= 0.62 && k < 1) v.label('AAH...', 240, 54, 14, '#dff6ff'); if (t > 2.75 && t < 3.6) v.label('CHOO!!', 160, 40, 22, '#ffffff');
      const r = Quill.raw(c); r.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 30; i++) { const u = (v.rand(i) + t / 6 * (1 + i % 2)) % 1; r.beginPath(); r.arc((v.rand(i + 30) * 340 - u * 30 + 340) % 340 - 10, u * 190 - 5, 0.8 + v.rand(i + 7), 0, 6.3); r.fill(); }
    },
  });
}
// ----- END 34-2 Ice Fortress Raid -----

// ----- BEGIN 34-3 Mead Hall Feast Brawl -----
// Food finds three hungry mouths, a barrel bowls over a row of shields, two trays fly over a fire between the tables, and
// a boar goes into the troll in the dark: the lights come back and everybody sings.
{
  const Z = 0.4, FY = 270, DZ = 118;   // 800 x 450 units; the floor's back edge, its depth
  const vik = (v, i, m, x, y, o = {}) => HALL.put(`v${i}-${m}`, x, y - (o.up || 0), Object.assign({ s: 0.98 }, o)), cook = (v, id, x, y, food, o = {}) => { v.hero(id, x, y, Object.assign({ s: 2.15, face: 1, shadow: false, hands: food.length ? [[-10, -31], [10, -31]] : [[-9, -14], [13, -20]], mood: 'happy' }, o)); food.forEach((k, i) => HALL.put('fd' + k, x + Math.sin(v.t * 6 + i * 0.8 + id) * (1 + i), y - 92 - i * 23, { s: 0.78, rot: i % 2 ? 0.1 : -0.08 })); };
  const shade = (c, x, y, r) => { c.fillStyle = 'rgba(38,10,20,0.32)'; c.beginPath(); c.ellipse(x, y, r, r * 0.27, 0, 0, 7); c.fill(); }, sing = (v, i, x, y, k = 0, s = 0.9) => vik(v, i, (v.t * 2.3 + k) % 2 < 1 ? 's0' : 's1', x, y, { s, up: Math.abs(Math.sin((v.t * 2.3 + k) * Math.PI)) * 11 });
  const floor = off => { for (let x = -(off % 640); x < 830; x += 640) HALL.put('floor', x, FY, { sy: 0.66 }); };
  pw34Whole('Mead Hall Feast Brawl', {
    blurb: 'Hungry Vikings fight! Throw food into their mouths until the whole hall sings. The last guest is very, very big.',
    loop: 10.4, still: 1.1,
    draw(v, t) {
      HALL.scenes(); const c = v.ctx, seg = v.seg, lerp = v.lerp, k = t < 2.9 ? 0 : t < 5.1 ? 1 : t < 7.5 ? 2 : 3, q3 = t - 7.5, cold = k === 3 ? 1 - seg(q3, 1.35, 1.75) : 0;
      v.scene(cold > 0.5 ? 'w34cold' : 'w34hall', k === 2 ? (t - 5.1) * 60 : k * 90, { y: k === 2 ? -52 : -46 }); v.game(() => {
        c.save(); c.scale(Z, Z); c.lineCap = c.lineJoin = 'round';
        if (k === 0) {   // three mouths, one after the other
          floor(0); for (const [x, h] of [[130, 0], [430, 2], [700, 3]]) { if (x === 430) { sing(v, 3, 330, FY + 2, 0.3); sing(v, 6, 545, FY + 2, 0.7); } HALL.put('tab', x, FY + 12); for (const d of [-74, 74]) HALL.put('sp' + (h + (d > 0 ? 1 : 0)) % 4, x + d, FY - 78, { s: 0.82 }); } HALL.put('rug0', 400, FY + 92, { s: 1.1 });
          const X = 190, Y = FY + 96, G = [[0.45, 470, FY + 60, 0], [0.95, 610, FY + 112, 1], [1.45, 690, FY + 44, 4]], n = G.filter(g => t > g[0]).length; const all = [...G.map((g, i) => [g[2], () => { const hit = g[0] + 0.32, u = t - hit, x = g[1] - (u < 0 ? seg(t, 0, hit) * 60 : 60); shade(c, x, g[2], 34); if (u < 0) vik(v, g[3], 'r' + ((t * 7 + i | 0) & 1), x, g[2], { flip: true }); else if (u < 0.6) vik(v, g[3], 'nm', x, g[2], { flip: true, sy: 1 + Math.sin(t * 22) * 0.05 }); else sing(v, g[3], x, g[2], i * 0.3, 0.98); }]),
            [Y, () => { shade(c, X, Y, 28); cook(v, 0, X, Y, [0, 2, 1, 4].slice(0, 4 - n), n && t - G[n - 1][0] < 0.22 ? { hands: [[-10, -20], [19, -26]], mood: 'grit' } : {}); }], [Y - 50, () => { const x = 70 + seg(t, 0.2, 1.2) * 40; shade(c, x, Y - 50, 28); cook(v, 1, x, Y - 50, [7, 6, 3], { vx: t < 1.2 ? 160 : 0 }); }]]; all.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); for (const [i, g] of G.entries()) { const u = seg(t, g[0], g[0] + 0.32); if (u > 0 && u < 1) HALL.put('fd' + [4, 1, 2][i], lerp(X + 20, g[1] - 50, u), lerp(Y - 90, g[2] - 88, u) - Math.sin(u * 3.14) * 46, { s: 0.95, rot: t * 14 }); }
          if (t > 1.9) { const u = seg(t, 1.9, 2.8); HALL.put('boar', lerp(-160, 360, u), 210 - Math.sin(u * 3.1) * 120, { rot: u * 0.4 - 0.2 }); }
        } else if (k === 1) {   // bowling
          const q = t - 2.9; HALL.put('stairs', 330, FY + 6, { s: 0.94 }); for (const [x, y] of [[70, 2], [130, 6], [100, -84], [600, 4], [664, 2], [632, -82]]) HALL.put('barrel', x, FY + y); floor(120); HALL.put('rug1', 420, FY + 92, { s: 1.1 }); const hit = 0.85, dn = seg(q, 0, hit), go = q - hit, Y = FY + 78, bx = 330 + Math.max(0, go) * 700, by = go < 0 ? lerp(FY - 210, Y, dn) - Math.abs(Math.sin(dn * 9.4)) * 26 * (1 - dn) : Y;
          for (let i = 0; i < 5; i++) { const x0 = 560 + i * 66 - q * 40, at = (x0 - 330 - 50) / 740, u = go - at; if (u < 0) { shade(c, x0, Y + 20, 32); vik(v, [0, 3, 4, 5, 1][i], 'r' + ((t * 4.4 | 0) & 1), x0, Y + 20, { flip: true, up: Math.abs(Math.sin(t * 13.8)) * 8 }); NORSE.put('shield' + i % 5, x0 - 24, Y - 24, { s: 1.42 }); } else { shade(c, x0 + u * 90, Y + 20, 30); vik(v, [0, 3, 4, 5, 1][i], 'nm', x0 + u * 90, Y + 20, { up: Math.max(0, 420 * u - 900 * u * u), rot: u < 0.46 ? u * 4 - 0.4 : 0 }); NORSE.put('shield' + i % 5, x0 - 24 + u * 240, Y - 24 - 520 * u + 900 * u * u, { s: 1.3, rot: u * 9 }); } }
          HALL.put('roll', bx, by - 36, { rot: go < 0 ? t * 8 : go * 18, s: 0.9 }); shade(c, 250, Y + 18, 28); const sw = q > hit - 0.12 && q < hit + 0.2; cook(v, 1, 250, Y + 18, [], sw ? { mood: 'grit', hands: [[-8, -12], [16, -18]] } : {}); HALL.put('ladle', 264, Y - 22, { rot: sw ? -1.6 + seg(q, hit - 0.12, hit + 0.06) * 2.4 : -2.3, s: 1.2 }); shade(c, 120, Y - 14, 28); cook(v, 0, 120, Y - 14, q > 1.1 ? [] : [5, 0], q > 1.1 ? { hands: [[-14, -30], [14, -30]], mood: 'joy' } : {});
        } else if (k === 2) {   // down the longest table
          const q = t - 5.1, off = q * 520, g0 = 1010 - off, g1 = 1330 - off; for (let i = 0; i < 24; i++) { const x = i * 84 + 20 - off; if (x > -80 && x < 880 && !(x > g0 - 30 && x < g1 + 30)) sing(v, (i * 5) % 8, x, FY + 6, i * 0.21, 0.88); } c.save(); c.beginPath(); c.rect(-10, FY - 20, g0 + 10, 260); c.rect(g1, FY - 20, 900, 260); c.clip(); for (let x = -(off % 480); x < 830; x += 480) HALL.put('ttop', x, FY - 12, { sy: 0.56 }); c.restore();
          if (g0 < 820 && g1 > 0) { { const r = Quill.raw(c), g = r.createLinearGradient(0, FY, 0, 450); g.addColorStop(0, '#2b1a1a'); g.addColorStop(0.5, '#5a2619'); g.addColorStop(1, '#a8481f'); r.fillStyle = g; r.fillRect(g0, FY - 12, g1 - g0, 200); } for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) HALL.put('coals', g0 + 80 + i * 160, FY + 64 + r * 56, { s: 0.92 + r * 0.06 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) HALL.fire(g0 + 44 + i * 76 + (r & 1) * 14, FY + 56 + r * 56, 0.62 + r * 0.2, t + i * 1.7 + r, 0); HALL.put('wedge', g0 - 98, FY + 74); } HALL.put('candle', 560 - off, FY + 30, { s: 0.86 }); HALL.put('jelly', 1640 - off, FY + 60, { s: 1.1 });
          [[0, 250, FY + 34, [2, 0, 1, 7], 0], [1, 360, FY + 92, [4, 3, 6, 0, 5], 0.1]].forEach(([id, x, y, f, d]) => { const u = seg(q, (g0 + off - x) / 520 - 0.36 + d * 0, (g1 + off - x) / 520 + 0.12), h = Math.sin(u * 3.14) * 120, w = Math.sin(t * 7 + id) * 0.06; if (!h || x < g0) shade(c, x, y, 46); HALL.put('tray', x, y - h, { rot: w - (u > 0 && u < 0.5 ? 0.2 : u > 0.5 && u < 1 ? -0.16 : 0) }); cook(v, id, x, y - h - 6, f, { mood: h > 30 ? 'wow' : 'happy', rot: w }); });
          for (let i = 0; i < 20; i++) { const x = i * 116 + 60 - off * 1.06; if (x > -80 && x < 880) HALL.put('bk' + i % 4, x, 452 - Math.abs(Math.sin(t * 7 + i)) * 7, { s: 0.92 }); }
        } else {   // the last guest
          const q = q3, eat = 0.95, u = seg(q, 0.25, eat), done = q > eat, X = 640, Y = 420; floor(300); HALL.put('tab', 130, FY + 12); HALL.put('sp0', 60, FY - 78, { s: 0.82 }); HALL.put('sp3', 200, FY - 78, { s: 0.82 }); for (let i = 0; i < 4; i++) if (cold > 0.5) vik(v, [0, 6, 3, 1][i], 'ow', 40 + i * 92, FY + 6, { s: 0.88 }); else sing(v, [0, 6, 3, 1][i], 40 + i * 92, FY + 6, i * 0.3, 0.9); if (cold > 0) { c.fillStyle = `rgba(18,40,120,${0.5 * cold})`; c.fillRect(-10, -10, 830, 480); }
          const joy = q > 1.7, b = joy ? Math.abs(Math.sin(t * 7.2)) * 10 : 0, s = 0.82; HALL.put('trB', X, Y, { s, sy: 1 + Math.sin(t * 2.4) * 0.012 }); HALL.put('trG', X - 36, Y - 170, { s: s * (done ? 1.14 : 0.94) }); if (joy) HALL.limb(X - 60, Y - 272, X - 222, lerp(410, 250, v.ease.out(seg(q, 1.7, 2.2))) + 14, -1, 0.86); HALL.put('trH' + (joy ? 3 : done ? 2 : 1), X - 70, Y - 332 - b, { s, rot: joy ? Math.sin(t * 3.6) * 0.08 : -0.05, sy: done && !joy ? 1 + Math.sin(t * 24) * 0.04 : 1 });
          const hx = joy ? X - 330 : X - 210, hy = joy ? lerp(410, 250, v.ease.out(seg(q, 1.7, 2.2))) : 392; if (!joy) HALL.limb(X - 136, Y - 206, hx + 20, hy - 20, 1, 0.86); if (joy) { HALL.put('trP', hx, hy + 4, { s: 0.98 }); [0, 1].forEach(id => cook(v, id, hx - 32 + id * 62, hy - 4, [], { mood: 'joy', face: id ? -1 : 1, hands: [[-14, -30 - Math.sin(t * 9) * 4], [14, -30 + Math.sin(t * 9) * 4]] })); } else { HALL.put('trF', hx, hy, { s: 0.9 }); [0, 1].forEach(id => { const x = 120 + id * 150; shade(c, x, Y - 10, 28); cook(v, id, x, Y - 10, [], { mood: 'grit', hands: [[-10, -31], [10, -31]] }); }); }
          if (!done) HALL.put('boar', lerp(200, X - 130, u), lerp(Y - 60, Y - 270, u) - Math.sin(u * 3.14) * 90, { rot: Math.sin(u * 3) * 0.3 }); if (joy) for (let i = 0; i < 6; i++) sing(v, [4, 2, 7, 5, 0, 3][i], 40 + i * 92, 446, i * 0.27, 1);
        }
        c.restore();
      });
      if (t > 1.1 && t < 1.8) v.label('Yum!', 236, 66, 15, '#ffe27a'); if (t > 4.1 && t < 5) v.label('STRIKE!', 200, 38, 21, '#ffe27a'); if (k === 2 && t > 6.1 && t < 7) v.label('Wheee!', 90, 40, 16, '#ffffff'); if (t > 7.55 && t < 8.3) v.label('HUNGRYYY!', 130, 40, 17, '#ffffff'); if (t > 8.45 && t < 9.1) v.label('GULP!', 120, 46, 20, '#ffe27a'); if (t > 9.3) v.label('SKOL!', 92, 40, 27, '#ffe27a');
    },
  });
}
// ----- END 34-3 Mead Hall Feast Brawl -----

// ----- BEGIN 34-4 Longship Race -----
// Neck and neck down the fjord on the beat of two drums. Bo's goose lands on Pip's drum; Pip blows the horn and goes
// straight through a rock; then both of them go round and round the hole in the sea.
{
  const Z = 0.42, LINE = [250, 322, 396], SIZE = [0.62, 0.71, 0.82], h = (i, x) => LINE[i] - 9 * Math.sin(x / 105 + i * 2.1) - 4 * Math.sin(x / 47 + i);
  const RING = '#ffd23a', COL = ['#f0603a', '#4a8af0'];
  // one of the two ships with its drummer; e: how far the oars are in this stroke (0..1)
  const ship = (v, id, x, y, s, e, o) => {
    const c = v.ctx, D = NORSE.deck, O = Object.assign({ t: v.t + id * 3, cloth: ['pip', 'bo'][id], sail: 0.8, row: e < 0.4 ? e * 1.25 : 0.5 + (e - 0.4) / 1.2, skip: 1, mood: 'row' }, o.ship), up = e ** 1.6, HX = -140, HY = D(-140) - 9, hands = [[10, -13 - up * 14], [16, -11 - up * 17]];
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (o.fx || 1), s); NORSE.ship(0, 0, Object.assign({ back: true }, O)); NORSE.put('drum', -84, D(-86) + 1, { s: 1.24 + (e < 0.12 ? 0.1 : 0) }); NORSE.put('barrel', -144, D(-144) + 15, { s: 1.5 });
    v.hero(id, HX, HY, { s: 2.3, face: 1, hands, mood: o.mood || 'fierce', shadow: false }); c.lineCap = 'round'; for (const [hx, hy] of hands) for (const [col, w] of [['#3c1f10', 5], ['#f0d8a0', 2.6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(HX + hx * 2.3, HY + hy * 2.3); c.lineTo(HX + hx * 2.3 + 17, HY + hy * 2.3 + 6); c.stroke(); }
    NORSE.ship(0, 0, Object.assign({ front: true }, O)); if (o.goose) NORSE.put('goose' + ((v.t * 9 | 0) & 1), -86, D(-86) - 62 + Math.sin(v.t * 21) * 5, { s: 0.95 });
    if (!o.goose) { c.translate(-84, D(-86) - 28); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,0.8)'; v.circle(0, 0, 24); c.stroke(); c.lineWidth = 7; c.strokeStyle = e > 0.88 ? RING : COL[id]; v.circle(0, 0, 24 + (1 - e) * 70); c.stroke(); } c.restore();
  };
  pw34Whole('Longship Race', {
    blurb: 'Beat the drum and your crew rows! Five seas to race across: a fjord, pack ice, a whirlpool, a storm and a serpent’s back.',
    loop: 8, still: 2.1,
    draw(v, t) {
      const c = v.ctx, whirl = t > 5; NORSE.scenes(); v.scene(whirl ? 'w34open' : 'w34gold', t * 40, { y: whirl ? 0 : 14 });
      v.game(() => {
        c.save(); const beat = (d) => ((t + d) / 0.55) % 1;
        if (!whirl) {
          c.scale(Z, Z); const X = t * 420, boost = v.ease.out(v.seg(t, 3, 3.4)), pipX = 330 - v.seg(t, 1.6, 2.6) * 90 + v.ease.in(v.seg(t, 3, 4.4)) * 330, boX = 380 + v.seg(t, 1.6, 2.6) * 60 - v.seg(t, 3.2, 4.8) * 150, rock = 1840 - X, hit = rock < pipX + 130 && t > 3;
          for (let i = 0; i < 3; i++) {
            const line = x => h(i, x + X), tilt = x => Math.atan((line(x + 60) - line(x - 60)) / 120); NORSE.water('gold', 'back', line, { dy: -6, x0: -20, x1: 790, t, sc: 0.65, cut: i < 2 ? 220 : 0 });
            if (i === 0) { const sx = 900 - X * 0.98 % 1500; NORSE.put('skerry1', sx, line(sx) + 4, { s: 0.5 }); ship(v, 1, boX, line(boX), SIZE[0], beat(0.2), { rot: tilt(boX), mood: t > 1.7 && t < 3 ? 'joy' : 'fierce' }); }
            if (i === 1) { if (!hit) NORSE.put('skerry0', rock, line(rock) + 6, { s: 0.62 }); const g = t > 1.65 && t < 2.95; ship(v, 0, pipX, line(pipX), SIZE[1], beat(0), { rot: tilt(pipX) - boost * 0.03, goose: g, mood: g ? 'wow' : t > 3 ? 'joy' : 'fierce', ship: { sail: t > 3 ? 1 : 0.8, cloth: t > 3 ? 'gold' : 'pip', skew: t > 3 ? 0.1 : 0 } }); }
            if (i === 2) for (const k of [0, 1, 2]) { const cx = 1100 + k * 700 - X; if (cx > -60 && cx < 800) NORSE.put('chest', cx, line(cx) - 6, { s: 1.05, rot: Math.sin(t * 3 + k) * 0.12 }); }
            NORSE.water('gold', 'front', line, { x0: -20, x1: 790, t, sc: 0.65, cut: i < 2 ? 160 : 0 }); NORSE.foam('gold', line, { t: t + i * 2, x0: -20, x1: 790 });
          }
          const u = v.seg(t, 1, 1.65); if (u > 0 && u < 1) NORSE.put('goose' + ((t * 11 | 0) & 1), v.lerp(boX + 40, pipX - 60, u), v.lerp(170, 190, u) - Math.sin(u * 3.14) * 100, { flip: true });
          if (hit) { const q = t - 3.3; for (let k = 0; k < 14; k++) { const a = -2.6 + k * 0.17, w = 240 + v.rand(k) * 260; c.fillStyle = ['#5a6472', '#8a96a4', '#eaf6ff'][k % 3]; c.save(); c.translate(pipX + 40 - q * 150 + Math.cos(a) * w * q, 300 + Math.sin(a) * w * q + 520 * q * q); c.rotate(q * 9 + k); c.fillRect(-8, -6, 16, 12); c.restore(); } }
        } else {
          const q = t - 5, z = 0.3, B = NORSE.bowl; c.scale(z, z); NORSE.maelstrom(533, 330, t, { top: 118, view: { x: 0, y: 0, w: 1067, h: 600 } }); const list = [];
          for (const [id, r, a0] of [[0, 330 - q * 10, 2.6], [1, 330 - Math.max(0, q - 0.6) * 62, 0.2]]) { const a = a0 - q * 0.95, [x, y] = B.at(533, 330, r, a), sn = Math.sin(a), fx = (sn >= 0 ? 1 : -1) * Math.max(0.34, Math.min(1, Math.abs(sn) * 1.7)); list.push([y, () => { ship(v, id, x, y, 0.56 + 0.12 * sn, beat(id * 0.2), { fx, rot: Math.cos(a) * 0.2 * Math.sign(fx), mood: id && q > 1.4 ? 'scared' : 'fierce' }); for (const d of [-60, 0, 60]) NORSE.put('cap', x + d, y + 8, { s: 0.45 }); }]); }
          for (const [k, r, a0] of [['wreck', 200, 1.2], ['chest', 300, 4], ['barrel', 390, 5.4]]) { const [x, y] = B.at(533, 330, r, a0 - q * 0.6); list.push([y, () => NORSE.put(k, x, y, { s: k === 'wreck' ? 0.42 : 1 })]); } list.sort((m, n) => m[0] - n[0]); for (const e of list) e[1]();
        } c.restore();
      });
      const w = Math.max(v.seg(t, 4.75, 5) * (1 - v.seg(t, 5, 5.3)), v.seg(t, 7.7, 8), 1 - v.seg(t, 0, 0.3)); if (w > 0) { c.fillStyle = `rgba(255,246,220,${w})`; c.fillRect(0, 0, v.W, v.H); }
      if (t > 1.7 && t < 2.6) v.label('HONK!', 84, 46 - v.seg(t, 1.7, 2.6) * 8, 14, '#ffffff'); if (t > 3 && t < 3.8) v.label('BRÖÖÖT!', 120, 40 - v.seg(t, 3, 3.8) * 8, 15, '#ffd86a');
    },
  });
}
// ----- END 34-4 Longship Race -----
