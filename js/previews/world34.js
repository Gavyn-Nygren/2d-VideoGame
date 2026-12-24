/* Pip & Bo - Level previews for World 34 Viking Voyage. Every one is drawn with its own level's pictures (NORSE, FORT, HALL)
   and sits between its own BEGIN/END lines. */
'use strict';

// ----- BEGIN 34-1 Sea Serpent Chase -----
// Down a wave and off the top of the next; the serpent comes up behind, gets an arrow in the gob, is hopped over - and then
// comes from in front, a good deal bigger. The rest happens inside it.
{
  const Z = 0.42, h = x => 318 - 40 * Math.sin(x / 105) - 7 * Math.sin(x / 41);   // (in the game's own pixels, like all of this)
  definePreview('Sea Serpent Chase', {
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
          for (let i = 0; i < 5; i++) { const px = 1010 + i * 60 - X, q = i * 0.05; if (px > sx + 60 && px < 800) MODES.serpentchase.pearl(px, 150 - Math.sin((i + 0.5) / 5 * 3.14) * 26 + Math.sin(t * 3 + i) * 3 + q, t + i); }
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
  definePreview('Ice Fortress Raid', {
    blurb: 'Storm the frost giant’s fortress! Axes make steps, a shield stops the arrows, and a sneeze is as good as a ladder.',
    loop: 6, still: 2.1,
    draw(v, t) {
      const c = v.ctx, A = FORT.art, sp = (k, b, f) => artSprite('pw34r' + k, b[2] - b[0], b[3] - b[1], -b[0], -b[1], f), art = (s, x, y, k = 1, a = 0, sx = 1) => { const q = _spriteScale * (s.k || 1); c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(k / q * sx, k / q); c.drawImage(s, -s.px, -s.py); c.restore(); }, g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#071433'); g.addColorStop(0.5, '#16447a'); g.addColorStop(1, '#4fa8a4'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      // stars, moon, northern lights, the towers behind
      for (let i = 0; i < 26; i++) v.fillCircle(v.rand(i) * v.W, v.rand(i + 40) * 80, 0.6 + v.rand(i + 9) * 0.6, 'rgba(255,255,255,0.8)'); v.fillCircle(286, 26, 11, '#e8fbff'); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = i / 45, ph = t * Math.PI / 3, y = 74 + Math.sin(u * 5 + ph) * 15 + Math.sin(u * 11 - ph * 2) * 6; c.globalAlpha = 0.34 + 0.24 * Math.sin(u * 17 + ph * 2); c.drawImage(FORT.ray(i % 7 === 0 ? 1 : 0), u * 340 - 16, y - 74, 12, 76); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      const K = ['#17406a', '#2d6a92', '#6cc4c8', '#dcfaf4', '#ffc06e']; for (const [x, w, h, s, k] of [[20, 70, 260, 3, 0], [64, 56, 190, 5, 1], [262, 60, 210, 7, 1], [304, 76, 270, 9, 0]]) art(sp('t' + s, [-w, -h - w * 1.8, w, 20], q => A.tower(q, 0, 0, w, h, K, s, k)), x, 186, 0.5);
      // the wall it is carved in
      c.fillStyle = '#1f5684'; c.fillRect(62, 0, 196, v.H); for (let i = 0; i < 26; i++) { c.fillStyle = i & 1 ? 'rgba(150,226,232,0.13)' : 'rgba(10,30,70,0.2)'; const x = 62 + v.rand(i + 3) * 180, y = v.rand(i + 60) * 170; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12, y); c.lineTo(x + 6, y + 26); c.lineTo(x - 6, y + 26); c.fill(); } for (const [x, y, w] of [[80, 60, 1], [240, 74, 2], [78, 132, 2], [242, 140, 1]]) art(sp('w' + w, [-22, -60, 22, 12], q => A.win(q, 0, 0, 26, 44, w)), x, y, 0.5);
      const X = 160, Y = 138, k = 0.37, tick = v.seg(t, 1.15, 2.75), choo = v.seg(t, 2.75, 3.2), boom = t > 2.75 && t < 3.25, w = tick > 0 && tick < 1 ? Math.sin(t * 38) * tick : 0; art(sp('face', [-236, -430, 236, 200], A.face), X, Y, k * (1 + (tick < 1 ? tick : 0) * 0.02));
      for (const s of [-1, 1]) { const ex = X + s * 82 * k, ey = Y - 172 * k; if ((tick > 0.2 && t < 3.4) || (t > 4.6 && t < 4.72)) { c.strokeStyle = '#8fdfe0'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 13, ey + 2); c.quadraticCurveTo(ex, ey - 6 + (boom ? 10 : 0), ex + 13, ey + 2); c.stroke(); } else { const up = t > 3.4 && t < 5.2 ? -1 : 1; c.fillStyle = '#d8fff0'; c.beginPath(); c.ellipse(ex, ey, 16, 9.4, 0, 0, 6.3); c.fill(); v.fillCircle(ex, ey + up * 3, 6.4, '#1fae8c'); v.fillCircle(ex, ey + up * 3.6, 3.3, '#0b1c40'); v.fillCircle(ex + 2, ey + up * 3 - 2.4, 1.5, '#fff'); } art(sp('brow', [-66, -30, 66, 34], A.brow), ex, Y - 216 * k - (tick > 0.4 && tick < 1 ? 5 : 0) + (boom ? 5 : 0), k, s * (tick > 0 && tick < 1 ? -0.24 : 0.12)); }
      art(sp('nose', [-70, -110, 70, 56], A.nose), X + w * 4, Y - 86 * k - (tick > 0.4 && tick < 1 ? 3 : 0), k * (1 + (tick > 0.7 && tick < 1 ? 0.1 : 0))); if (boom) { c.fillStyle = '#0b1c40'; c.beginPath(); c.ellipse(X, Y + 12, 22, 14, 0, 0, 6.3); c.fill(); }
      if (boom) for (let i = 0; i < 13; i++) { const a = -1.571 + (i / 12 - 0.5) * 1.9, r = 20 + choo * 130; c.globalAlpha = 1 - choo; v.line(X + Math.cos(a) * r, Y + Math.sin(a) * r, X + Math.cos(a) * (r + 30), Y + Math.sin(a) * (r + 30), i & 1 ? '#ffffff' : '#bff4ee', 4); c.globalAlpha = 1; }
      // the two of them on the moustache
      art(sp('tash', [-214, -30, 214, 80], A.tash), X, Y, k); const fly = v.seg(t, 2.78, 3.7), fall = v.seg(t, 4.9, 5.5), yy = i => fly < 1 ? Y - fly * (2 - fly) * 210 - i * 6 * fly : t < 4.9 ? -80 : Y - (1 - fall * fall) * 210, land = v.hop(v.seg(t, 5.5, 5.8), 7);
      for (const [id, x] of [[0, 133], [1, 188]]) { const f = id ? -1 : 1, up = t > 2.78 && t < 5.5; v.hero(id, x + (up ? f * -6 * Math.sin(Math.min(1, fly) * 3.1) : 0), (up ? yy(id) : Y) + (t > 5.5 ? land : 0), { s: 0.86, face: f, mood: up ? 'wow' : tick > 0.3 ? 'scared' : 'happy', rot: up ? f * -0.3 * (fly < 1 ? 1 : -0.6) : 0 }); const hy = (up ? yy(id) : Y) - 24; A.helmet(c, x, hy, 7.4, id ? '#9aa6b8' : '#c79a4a', !id); if (id) art(sp('sh', [-28, -28, 28, 28], q => A.roundShield(q, 0, 0, 23, '#c9583f', '#f2dfb4', 0.4)), x - 10, (up ? yy(1) : Y) - 10, 0.42, 0, 0.6); }
      // the axe: out to the nose and back
      const th = v.seg(t, 0.75, 1.15), bk = v.seg(t, 1.15, 1.6), ax = sp('axe', [-24, -36, 34, 18], q => A.axe(q, 1.1)); if (th > 0 && bk < 1) { const u = bk > 0 ? 1 - bk : th; art(ax, 143 + (X - 4 - 143) * u, Y - 14 + (-86 * k + 14) * u - Math.sin(u * 3.14) * 10, 0.66, t * 20); } else if (t < 2.78 || t > 5.5) art(ax, 144, Y - 8 + (t > 5.5 ? land : 0), 0.6, 0.32 - v.seg(t, 0.55, 0.75) * 1.4);
      if (tick > 0.32 && tick < 0.62) v.label('Ah...', 226, 62, 11, '#dff6ff'); if (tick >= 0.62 && tick < 1) v.label('AAH...', 230, 54, 14, '#dff6ff'); if (t > 2.75 && t < 3.6) v.label('CHOO!!', 160, 44, 22, '#ffffff');
      for (let i = 0; i < 30; i++) { const u = (v.rand(i) + t / 6 * (1 + i % 2)) % 1; v.fillCircle((v.rand(i + 30) * 340 - u * 30 + 340) % 340 - 10, u * 190 - 5, 0.8 + v.rand(i + 7), 'rgba(255,255,255,0.8)'); }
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
  definePreview('Mead Hall Feast Brawl', {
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
          const joy = q > 1.7, b = joy ? Math.abs(Math.sin(t * 7.2)) * 10 : 0, s = 0.82; HALL.put('trB', X, Y, { s, sy: 1 + Math.sin(t * 2.4) * 0.012 }); HALL.put('trG', X - 36, Y - 170, { s: s * (done ? 1.14 : 0.94) }); HALL.put('trH' + (joy ? 3 : done ? 2 : 1), X - 70, Y - 332 - b, { s, rot: joy ? Math.sin(t * 3.6) * 0.08 : -0.05, sy: done && !joy ? 1 + Math.sin(t * 24) * 0.04 : 1 });
          const hx = joy ? X - 330 : X - 210, hy = joy ? lerp(410, 250, v.ease.out(seg(q, 1.7, 2.2))) : 392; HALL.limb(X - 136, Y - 206, joy ? hx + 108 : hx + 20, joy ? hy + 14 : hy - 20, joy ? -1 : 1, 0.86); if (joy) { HALL.put('trP', hx, hy + 4, { s: 0.98 }); [0, 1].forEach(id => cook(v, id, hx - 32 + id * 62, hy - 4, [], { mood: 'joy', face: id ? -1 : 1, hands: [[-14, -30 - Math.sin(t * 9) * 4], [14, -30 + Math.sin(t * 9) * 4]] })); } else { HALL.put('trF', hx, hy, { s: 0.9 }); [0, 1].forEach(id => { const x = 120 + id * 150; shade(c, x, Y - 10, 28); cook(v, id, x, Y - 10, [], { mood: 'grit', hands: [[-10, -31], [10, -31]] }); }); }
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
  definePreview('Longship Race', {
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
