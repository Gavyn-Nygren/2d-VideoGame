/* Pip & Bo - Level previews for World 34 Viking Voyage. Helpers are prefixed pw34. Each level's preview sits between
   its own BEGIN/END lines. */
'use strict';

// shared: a grey northern sea, a longship, and Viking helmets on Pip and Bo
const pw34TAU = Math.PI * 2;
const pw34Sky = (v, o = {}) => {
  const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H);
  if (o.night) { g.addColorStop(0, '#081428'); g.addColorStop(1, '#2e4a62'); } else { g.addColorStop(0, '#8aa4b8'); g.addColorStop(1, '#d8e2ea'); }
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  if (o.night) for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(120,255,180,' + (0.12 + 0.06 * Math.sin(v.t * 1.3 + k)) + ')'; c.beginPath(); c.moveTo(0, 30 + k * 12); for (let x = 0; x <= v.W; x += 20) c.lineTo(x, 24 + k * 12 + Math.sin(x * 0.03 + v.t + k) * 8); c.lineTo(v.W, 60 + k * 12); c.lineTo(0, 60 + k * 12); c.fill(); }
  // fjord cliffs
  c.fillStyle = o.night ? '#24344a' : '#5a6a7a';
  c.beginPath(); c.moveTo(0, o.base || 96); for (let k = 0; k <= 8; k++) c.lineTo(k * 42 - ((o.scroll || 0) * 0.2 % 42), (o.base || 96) - 20 - v.rand(k + Math.floor((o.scroll || 0) * 0.2 / 42)) * 30); c.lineTo(v.W, o.base || 96); c.fill();
};
const pw34Sea = (v, y0, scroll, t) => {
  const c = v.ctx;
  c.fillStyle = '#2e5a72'; c.fillRect(0, y0, v.W, v.H - y0);
  for (let k = 0; k < 3; k++) {
    const y = y0 + 6 + k * 20;
    c.strokeStyle = 'rgba(232,244,246,' + (0.35 + k * 0.15) + ')'; c.lineWidth = 1.5 + k * 0.5; c.beginPath();
    for (let x = 0; x <= v.W; x += 8) c.lineTo(x, y + Math.sin((x + scroll * (1 + k * 0.4)) * 0.06 + t * 2 + k) * (2 + k));
    c.stroke();
  }
};
const pw34Ship = (v, x, y, s, o = {}) => {
  const c = v.ctx, t = v.t;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-(o.tilt || 0));
  // hull
  c.fillStyle = '#8a5a32'; c.beginPath(); c.moveTo(-60, -10); c.quadraticCurveTo(-50, 12, 0, 12); c.quadraticCurveTo(50, 12, 60, -10); c.closePath(); c.fill();
  c.fillStyle = '#5a3418'; c.fillRect(-56, -10, 112, 4);
  c.strokeStyle = '#8a5a32'; c.lineWidth = 4; c.beginPath(); c.moveTo(56, -10); c.quadraticCurveTo(70, -26, 62, -36); c.stroke(); c.beginPath(); c.moveTo(-56, -10); c.quadraticCurveTo(-68, -24, -60, -32); c.stroke();
  c.fillStyle = '#8a5a32'; v.circle(62, -38, 5); c.fill(); c.fillStyle = '#ffc53d'; v.circle(64, -39, 1.5); c.fill();
  // shields on the rail
  const cols = o.cols || ['#c8323a', '#ffc53d', '#3a7ad8', '#5fb84a'];
  for (let k = 0; k < 6; k++) { c.fillStyle = cols[k % cols.length]; v.circle(-40 + k * 16, -10, 5); c.fill(); c.fillStyle = '#c8ccd6'; v.circle(-40 + k * 16, -10, 1.5); c.fill(); }
  // mast and sail
  c.fillStyle = '#5a3418'; c.fillRect(-2, -64, 4, 54);
  const sail = o.sail === undefined ? 1 : o.sail, sc = o.sailCols || ['#c8323a', '#f2e6c8'];
  for (let k = 0; k < 5; k++) { c.fillStyle = o.gold ? (k % 2 ? '#ffd86a' : '#e8a82a') : sc[k % 2]; c.beginPath(); c.moveTo(-22 + k * 9, -60); c.lineTo(-13 + k * 9, -60); c.lineTo(-13 + k * 9 + sail * 4, -22); c.lineTo(-22 + k * 9 + sail * 4, -22); c.fill(); }
  // oars
  if (o.oars !== null) for (let k = 0; k < 5; k++) { const a = Math.sin((o.oars || t * 2) * pw34TAU + k * 0.3) * 0.4; c.strokeStyle = '#c89a6a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-30 + k * 14, -4); c.lineTo(-30 + k * 14 - 14 + a * 10, 16); c.stroke(); }
  c.restore();
};
const pw34Helmet = (v, id, x, y, s = 0.6) => {
  const c = v.ctx;
  c.fillStyle = '#9aa0aa'; c.beginPath(); c.arc(x, y, 10 * s, Math.PI, pw34TAU); c.fill();
  if (id === 0) { c.fillStyle = '#f2e6c8'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 9 * s, y - 2 * s); c.quadraticCurveTo(x + d * 20 * s, y - 6 * s, x + d * 17 * s, y - 18 * s); c.quadraticCurveTo(x + d * 13 * s, y - 8 * s, x + d * 6 * s, y - 6 * s); c.fill(); } }
  else { c.fillStyle = '#ffffff'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 8 * s, y - 4 * s); c.quadraticCurveTo(x + d * 18 * s, y - 16 * s, x + d * 20 * s, y - 8 * s); c.quadraticCurveTo(x + d * 14 * s, y - 6 * s, x + d * 8 * s, y); c.fill(); } }
};
// Pip or Bo in a Viking helmet (and Pip's orange beard)
const pw34Viking = (v, id, x, y, o = {}) => {
  const s = o.s || 0.6;
  v.hero(id, x, y, o);
  const top = y - 30 * s * (1 - (o.sq || 0) * 0.3);
  if (id === 0) { const c = v.ctx; c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(x + (o.face || 1) * 2 * s, y - 13 * s, 7 * s, 4 * s, 0, 0, pw34TAU); c.fill(); }
  pw34Helmet(v, id, x, top, s);
};
const pw34Food = (v, k, x, y, s = 1) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === 'roast') { c.fillStyle = '#f2e6c8'; c.fillRect(3, -2, 7, 3); c.fillStyle = '#b5562a'; c.beginPath(); c.ellipse(-2, 0, 7, 5, -0.3, 0, pw34TAU); c.fill(); }
  else if (k === 'fish') { c.fillStyle = '#7fb4cc'; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, pw34TAU); c.fill(); c.beginPath(); c.moveTo(7, 0); c.lineTo(12, -4); c.lineTo(12, 4); c.fill(); }
  else if (k === 'barrel') { c.fillStyle = '#8a5a32'; c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, pw34TAU); c.fill(); c.strokeStyle = '#8a8e96'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-7, -4); c.lineTo(7, -4); c.moveTo(-7, 4); c.lineTo(7, 4); c.stroke(); }
  c.restore();
};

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
// A roaring mead hall. Pip slides a roast down the long table and it stops right at a hungry Viking, who cheers; Bo
// catches a fish tossed from the kitchen; then a barrel rolls along the top table past raised mugs: SKOL!
{
  definePreview('Mead Hall Feast Brawl', {
    blurb: 'Feed the starving crew! Toss food to your partner, slide it down the tables and roll barrels for SKOL!',
    loop: 6, still: 2.2,
    draw(v, t) {
      const c = v.ctx;
      c.fillStyle = '#3a2416'; c.fillRect(0, 0, v.W, v.H);
      for (let x = 0; x < v.W; x += 26) { c.fillStyle = (x / 26) % 2 ? '#4a2e1a' : '#43291a'; c.fillRect(x, 0, 26, 160); }
      c.fillStyle = '#6a4424'; c.fillRect(0, 160, v.W, 20);
      // fire pit
      for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#ff8a2a' : '#ffc53d'; c.beginPath(); c.moveTo(150 + k * 8, 160); c.quadraticCurveTo(148 + k * 8, 140 - Math.sin(t * 9 + k) * 4, 154 + k * 8, 134 - Math.sin(t * 9 + k) * 4); c.quadraticCurveTo(158 + k * 8, 146, 156 + k * 8, 160); c.fill(); }
      // two tables with Vikings
      const tables = [{ y: 120 }, { y: 70 }];
      const vik = (x, y, k, up, cheer) => {
        const b = cheer ? Math.sin(t * 12) * 2 : 0;
        c.fillStyle = ['#7a3a2a', '#3a5a7a', '#5a6a3a', '#6a4a7a'][k % 4]; v.rr(x - 8, y - 20 + b, 16, 18, 4); c.fill();
        c.fillStyle = '#f2c8a6'; v.circle(x, y - 25 + b, 6); c.fill();
        c.fillStyle = ['#e8c070', '#a0522d', '#d8d8d8', '#ff8a2a'][k % 4]; c.beginPath(); c.moveTo(x - 6, y - 24 + b); c.quadraticCurveTo(x, y - 12 + b, x + 6, y - 24 + b); c.fill();
        c.fillStyle = '#9aa0aa'; c.beginPath(); c.arc(x, y - 28 + b, 6, Math.PI, pw34TAU); c.fill();
        if (up) { c.fillStyle = up > 1 ? '#ffc53d' : '#c8ccd6'; c.fillRect(x + 6, y - 44, 6, 7); }
      };
      // the top table raises mugs from 3.4; the barrel rolls 3.8-5.2 and fills them
      const roll = v.seg(t, 3.8, 5.2), bx = v.lerp(90, 300, roll);
      for (let k = 0; k < 4; k++) vik(120 + k * 46, tables[1].y, k + 1, t > 3.4 ? (t > 3.8 && bx > 120 + k * 46 ? 2 : 1) : 0, t > 3.8 && bx > 120 + k * 46);
      const roastStop = 166, slide = v.ease.out(v.seg(t, 0.6, 1.4)), rx = v.lerp(84, roastStop, slide);
      for (let k = 0; k < 4; k++) vik(120 + k * 46, tables[0].y, k, 0, k === 1 && t > 1.4 && t < 3.0);
      for (const tb of tables) { c.fillStyle = '#8a5a32'; c.fillRect(80, tb.y, 220, 6); c.fillStyle = '#5a3418'; c.fillRect(88, tb.y + 6, 4, 10); c.fillRect(288, tb.y + 6, 4, 10); }
      // the steps on the left
      for (const tb of tables) { c.fillStyle = '#8a5a32'; c.fillRect(44, tb.y + 14, 36, 4); }
      // Pip on the low step slides a roast (charging 0.1-0.6)
      if (t < 1.4) pw34Food(v, 'roast', t < 0.6 ? 70 : rx, tables[0].y - 4, 1);
      else if (t < 2.6) pw34Food(v, 'roast', roastStop, tables[0].y - 4, 1);
      if (t > 1.4 && t < 2.6) v.label('YUM!', 166, tables[0].y - 46, 10, '#ffd23a');
      pw34Viking(v, 0, 62, tables[0].y + 14, { s: 0.45, face: 1, mood: t > 1.4 && t < 2.6 ? 'joy' : 'grit' });
      if (t < 0.6) { c.fillStyle = '#ffc53d'; c.fillRect(52, tables[0].y - 30, 22 * v.seg(t, 0.05, 0.6), 3); }
      // a fish tossed from the kitchen to Bo on the upper step (2.0-2.8)
      const toss = v.seg(t, 2.0, 2.8);
      c.fillStyle = '#2a180e'; v.rr(4, 110, 30, 40, 4); c.fill(); c.fillStyle = 'rgba(255,176,96,0.5)'; v.rr(7, 113, 24, 34, 3); c.fill();
      if (toss > 0 && toss < 1) pw34Food(v, 'fish', v.lerp(20, 62, toss), v.lerp(120, 50, toss) - Math.sin(toss * Math.PI) * 26, 1);
      const caught = t >= 2.8 && t < 3.8;
      pw34Viking(v, 1, 62, tables[1].y + 14, { s: 0.45, face: 1, mood: caught ? 'joy' : 'grit' });
      if (caught) { pw34Food(v, 'fish', 62, tables[1].y - 14, 1); v.label('Caught!', 62, tables[1].y - 30, 9, '#d9ffd0'); }
      // the barrel
      if (roll > 0 && roll < 1) { c.save(); c.translate(bx, tables[1].y - 8); c.rotate(roll * 18); pw34Food(v, 'barrel', 0, 0, 0.9); c.restore(); }
      if (t > 4.2 && t < 5.6) v.label('SKOL!', 200, 18, 16, '#ffd23a');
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
