/* Pip & Bo - Level previews for World 37 Medieval Tournament. Helpers are prefixed pw37. Each level's preview sits
   between its own BEGIN/END lines. Pip and Bo wear each level's outfit, drawn by TOURNEY_OUTFITS (the same drawing the
   levels use), so the world page shows what they wear in that level. */
'use strict';

// shared: a bright tournament sky, green hills, pennants, a horse
const pw37TAU = Math.PI * 2;
// Pip or Bo in a World 37 outfit ('livery', 'borrowed', 'engineer', 'champion'); o: s, face, mood, arms, prop, visor,
// wobble, helmOff, backwards, laurel, dizzy, rot, sq, v (speed for ribbons)
const pw37Hero = (v, id, x, y, outfit, o = {}) => {
  const face = o.face == null ? (id === 0 ? 1 : -1) : o.face, s = o.s || 0.6;
  TOURNEY_OUTFITS.draw(v.ctx, id, outfit, Object.assign({}, o, { x, y, s, bw: 20, bh: 24, face, t: v.t }), () => v.hero(id, 0, 0, { s: 1, face, mood: o.mood, shadow: false }));
};
const pw37Sky = (v, o = {}) => {
  const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H), base = o.base || 110, sc = o.scroll || 0;
  g.addColorStop(0, o.dusk ? '#f0a070' : '#7cc8f4'); g.addColorStop(1, o.dusk ? '#ffe0b0' : '#dff2fb');
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  // the sun (or the low evening sun) and two soft clouds drifting by
  const sx = o.dusk ? 70 : 46, sy = o.dusk ? base - 30 : 30;
  c.fillStyle = o.dusk ? 'rgba(255,230,170,0.35)' : 'rgba(255,250,210,0.45)'; v.circle(sx, sy, 20); c.fill();
  c.fillStyle = o.dusk ? '#fff0c0' : '#fffbe6'; v.circle(sx, sy, 11); c.fill();
  for (let k = 0; k < 2; k++) {
    const cx = ((k * 170 + 90 - v.t * 4 - sc * 0.05) % 400 + 400) % 400 - 40, cy = 22 + k * 16;
    c.fillStyle = 'rgba(255,255,255,0.85)'; v.circle(cx, cy, 8); c.fill(); v.circle(cx + 10, cy - 4, 10); c.fill(); v.circle(cx + 22, cy, 8); c.fill(); c.fillRect(cx, cy, 22, 6);
    c.fillStyle = 'rgba(150,180,210,0.25)'; c.fillRect(cx - 2, cy + 4, 28, 3);
  }
  // a hazy far ridge
  c.fillStyle = o.dusk ? 'rgba(200,130,120,0.45)' : 'rgba(140,190,170,0.55)'; c.beginPath(); c.moveTo(0, base);
  for (let x = 0; x <= v.W + 20; x += 20) c.lineTo(x, base - 26 - Math.sin((x + sc * 0.1) * 0.013 + 1) * 8);
  c.lineTo(v.W, base); c.fill();
  if (o.castle !== false) { // a far castle with merlons, a lit side and a flag
    const cx = 250 - (sc * 0.1) % 400, cb = base - 10;
    c.fillStyle = 'rgba(120,120,140,0.6)'; c.fillRect(cx, cb - 34, 40, 34); c.fillRect(cx - 8, cb - 44, 12, 44); c.fillRect(cx + 36, cb - 44, 12, 44);
    for (let k = 0; k < 4; k++) c.fillRect(cx + 2 + k * 10, cb - 38, 6, 6);
    for (const tx of [cx - 8, cx + 36]) for (let k = 0; k < 2; k++) c.fillRect(tx + k * 7, cb - 48, 4, 4);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(cx - 8, cb - 44, 3, 44); c.fillRect(cx, cb - 34, 3, 34);
    c.fillStyle = 'rgba(60,50,70,0.4)'; c.beginPath(); c.arc(cx + 20, cb - 6, 6, Math.PI, 0); c.lineTo(cx + 26, cb); c.lineTo(cx + 14, cb); c.fill();
    c.strokeStyle = 'rgba(80,70,80,0.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + 42, cb - 48); c.lineTo(cx + 42, cb - 60); c.stroke();
    c.fillStyle = '#d8323a'; c.beginPath(); c.moveTo(cx + 42, cb - 60); c.lineTo(cx + 52 + Math.sin(v.t * 5) * 1.5, cb - 57); c.lineTo(cx + 42, cb - 54); c.fill();
  }
  // the near hill: a lit crest, a shaded foot, and a few round trees
  const hy = x => base - 14 - Math.sin((x + sc * 0.2) * 0.02) * 10;
  const hg = c.createLinearGradient(0, base - 24, 0, v.H); hg.addColorStop(0, '#9ad06a'); hg.addColorStop(1, '#6aa64a');
  c.fillStyle = hg; c.beginPath(); c.moveTo(0, base);
  for (let x = 0; x <= v.W + 20; x += 20) c.lineTo(x, hy(x));
  c.lineTo(v.W, v.H); c.lineTo(0, v.H); c.fill();
  c.strokeStyle = 'rgba(230,255,190,0.6)'; c.lineWidth = 1.5; c.beginPath();
  for (let x = 0; x <= v.W + 20; x += 20) { if (x) c.lineTo(x, hy(x)); else c.moveTo(x, hy(x)); }
  c.stroke();
  for (let k = 0; k < 5; k++) {
    const tx = ((k * 83 + 30 - sc * 0.2) % 420 + 420) % 420 - 50, ty = hy(tx) + 3, r = 6 + v.rand(k + 60) * 3;
    c.fillStyle = 'rgba(40,70,30,0.25)'; c.beginPath(); c.ellipse(tx + 2, ty + 1, r + 2, 2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#6a4a2a'; c.fillRect(tx - 1, ty - 6, 2, 6);
    c.fillStyle = '#4e8a3a'; v.circle(tx, ty - 8 - r * 0.5, r); c.fill();
    c.fillStyle = '#6aaa4a'; v.circle(tx - r * 0.3, ty - 10 - r * 0.6, r * 0.6); c.fill();
  }
};
const pw37Pennants = (v, x0, x1, y, sag = 10) => {
  const c = v.ctx, cols = ['#d8323a', '#ffc53d', '#3a6ee8', '#5fb84a', '#f6ecd0'];
  c.strokeStyle = '#5e3a1c'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); c.stroke();
  const n = Math.floor((x1 - x0) / 14);
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, px = v.lerp(x0, x1, u), py = y + sag * 4 * u * (1 - u) + 1, fl = Math.sin(v.t * 6 + k) * 1.5;
    c.fillStyle = cols[k % cols.length]; c.beginPath(); c.moveTo(px - 4, py); c.lineTo(px + 4, py); c.lineTo(px + fl, py + 9); c.fill();
  }
};
// a horse side-on, hooves at x, y; o: face, s, run (0 stand .. 1 gallop), cap (caparison colours), coat
const pw37Horse = (v, x, y, o = {}) => {
  const c = v.ctx, f = o.face || 1, s = o.s || 1, ph = v.t * 10 * (o.run == null ? 1 : o.run), run = o.run == null ? 1 : o.run;
  c.save(); c.translate(x, y); c.scale(f * s, s);
  const coat = o.coat || '#a8683a', dark = o.coatDark || '#7a4a20';
  const bob = Math.sin(ph * 2) * 1.5 * run;
  // legs
  for (let k = 0; k < 4; k++) {
    const lx = k < 2 ? -16 + k * 5 : 12 + (k - 2) * 5, sw = Math.sin(ph + k * 1.6) * 0.6 * run;
    c.save(); c.translate(lx, -22 + bob); c.rotate(sw); c.fillStyle = k % 2 ? dark : coat; c.fillRect(-2, 0, 4, 22); c.fillStyle = '#3a2a1a'; c.fillRect(-2.5, 19, 5, 3); c.restore();
  }
  // body, neck, head
  c.fillStyle = coat; c.beginPath(); c.ellipse(0, -28 + bob, 24, 10, 0, 0, pw37TAU); c.fill();
  c.beginPath(); c.moveTo(14, -32 + bob); c.lineTo(24, -48 + bob); c.lineTo(31, -45 + bob); c.lineTo(24, -28 + bob); c.fill();
  c.beginPath(); c.ellipse(32, -46 + bob, 8, 4.5, 0.5, 0, pw37TAU); c.fill();
  c.fillStyle = '#222'; v.circle(31, -49 + bob, 1.2); c.fill();
  c.fillStyle = o.mane || '#3a2a1a'; c.beginPath(); c.moveTo(14, -36 + bob); c.lineTo(24, -52 + bob); c.lineTo(22, -44 + bob); c.fill();
  // tail
  c.strokeStyle = o.mane || '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-23, -32 + bob); c.quadraticCurveTo(-34, -30 + bob, -36 - run * 4, -20 + bob + Math.sin(ph) * 2); c.stroke();
  // caparison
  if (o.cap) {
    c.fillStyle = o.cap[0]; c.beginPath(); c.moveTo(-22, -34 + bob); c.lineTo(20, -34 + bob); c.lineTo(22, -16 + bob); c.lineTo(-24, -16 + bob); c.fill();
    c.fillStyle = o.cap[1]; c.fillRect(-1, -34 + bob, 10, 18);
    c.fillStyle = o.cap[0]; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-24 + k * 8, -16 + bob); c.lineTo(-20 + k * 8, -12 + bob); c.lineTo(-16 + k * 8, -16 + bob); c.fill(); }
  }
  c.restore();
  return { x: x + f * 2 * s, y: y - 38 * s + bob * s };
};
const pw37Lance = (v, x, y, ang, len, cols) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.rotate(ang);
  for (let k = 0; k < 6; k++) { c.fillStyle = cols[k % 2]; c.beginPath(); c.moveTo(k * len / 6, -1.8 + k * 0.2); c.lineTo((k + 1) * len / 6, -1.6 + k * 0.2); c.lineTo((k + 1) * len / 6, 1.6 - k * 0.2); c.lineTo(k * len / 6, 1.8 - k * 0.2); c.fill(); }
  c.fillStyle = '#c8ccd6'; c.beginPath(); c.moveTo(-4, -5); c.lineTo(6, -3); c.lineTo(6, 3); c.lineTo(-4, 5); c.fill();
  c.restore();
};
const pw37Shield = (v, x, y, r, col, col2, moon) => {
  const c = v.ctx;
  c.fillStyle = col; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y - r); c.lineTo(x + r, y); c.quadraticCurveTo(x + r * 0.8, y + r, x, y + r * 1.4); c.quadraticCurveTo(x - r * 0.8, y + r, x - r, y); c.fill();
  c.fillStyle = col2; if (moon) { v.circle(x, y, r * 0.5); c.fill(); c.fillStyle = col; v.circle(x + r * 0.22, y - r * 0.1, r * 0.42); c.fill(); } else { v.circle(x, y, r * 0.38); c.fill(); }
};
const pw37Dirt = (v, y, scroll) => {
  const c = v.ctx, g = c.createLinearGradient(0, y, 0, v.H);
  g.addColorStop(0, '#d2aa72'); g.addColorStop(1, '#b08a58');
  c.fillStyle = g; c.fillRect(0, y, v.W, v.H - y);
  c.fillStyle = 'rgba(255,240,200,0.45)'; c.fillRect(0, y, v.W, 1.5);
  c.fillStyle = 'rgba(90,60,30,0.25)'; c.fillRect(0, y + 1.5, v.W, 2);
  c.fillStyle = 'rgba(120,90,50,0.35)'; for (let k = 0; k < 10; k++) c.fillRect(((k * 47 - scroll) % (v.W + 40) + v.W + 40) % (v.W + 40) - 20, y + 6 + (k % 3) * 10, 18, 2);
  for (let k = 0; k < 12; k++) { const px = ((k * 29 + 7 - scroll) % (v.W + 20) + v.W + 20) % (v.W + 20) - 10, py = y + 5 + v.rand(k + 80) * (v.H - y - 8);
    c.fillStyle = 'rgba(90,70,50,0.45)'; v.circle(px, py, 1.4); c.fill(); c.fillStyle = 'rgba(255,240,210,0.5)'; c.fillRect(px - 1, py - 1.2, 1, 1); }
};

// ----- BEGIN 37-1 Runaway Royal Carriage -----
// Sunset over the gorge: the golden coach gallops along the bridge, Bo's pillow sends a bandit flying, the bridge ends, and the whole train sails across.
{
  const kept = wipeable({}), pic = (v, key, x, y, w, h, paint) => { let q = kept[key]; if (!q) { q = kept[key] = document.createElement('canvas'); const s = Math.min(2.4, 1400 / w); q.width = Math.ceil(w * s); q.height = Math.ceil(h * s); const g = q.getContext('2d'); g.scale(s, s); paint(g); } v.ctx.drawImage(q, x, y, w, h); };
  definePreview('Runaway Royal Carriage', {
    blurb: 'The King\'s golden coach has bolted! One drives the wild horses, one fights bandits on the roof, from the market to a bridge that falls apart.',
    loop: 4.6, still: 2.75,
    draw(v, t) {
      const c = v.ctx, M = TOURNEY.realm, Q = TOURNEY.ride, k = 0.41, u = v.phase(t, 4.6) * 4.6, put = (key, x, y, b, fn, rot = 0, s = k) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); pic(v, key, b[0], b[1], b[2] - b[0], b[3] - b[1], q => { q.translate(-b[0], -b[1]); fn(q); }); c.restore(); };
      const d = u * 330, A0 = 1010, B0 = 1330, by = 138, S = M.scenes[3]; // world px: d = how far the coach has come
      pic(v, 'sky', 0, 0, v.W, v.H, q => { q.scale(0.34, 0.34); q.translate(40, -10); S.sky(q); }); for (let n = 0; n < 2; n++) put('far', n * 1600 * 0.3 - d * 0.02 - 60, -22, [0, 100, 1600, 700], q => S.far.paint(q, 0, 1600), 0, 0.3); put('mid', -d * 0.1 - 20, -48, [0, 60, 1560, 800], q => S.mid.paint(q, 0, 1560), 0, 0.36);
      const sx = x => (x - d + 120) * k; // world to picture
      for (let i = 0; i < 7; i++) { const x = i * 170 - 180 + 1; if (x + 170 > A0 + 10) break; const fell = Math.max(0, (d - 250 - x - 170) / 330), y = by + 200 * fell * fell; if (y > 230) continue; if (i % 2 === 0) put('pier', sx(x), by + 8, [-90, 10, 90, 430], q => M.props.pier(q)); put('span' + (i === 6 ? 'e' : ''), sx(x), y, [-26, -60, 196, 60], q => { for (const z of [0, 85]) { q.save(); q.translate(z, 0); M.props.rail(q); q.restore(); } M.road(q, 0, 170, () => 0, 3); }, fell * 0.6 * (i % 2 ? 1 : -1)); }
      put('end', sx(A0), by, [-40, -30, 60, 40], q => M.props.end(q, 1)); put('bank', sx(B0), by, [0, -210, 1300, 330], q => { M.back(q, 0, 1300, () => 0, 4, 20); M.road(q, 0, 1300, () => 0, 4); });
      const lift = x => { const q = (x - A0 + 30) / (B0 - A0 + 60); return q > 0 && q < 1 ? 4 * q * (1 - q) * 150 : 0; }, y = r => by - lift(d + r) * k, gal = t * 14, ang = (a, b) => Math.atan2(y(b) - y(a), (b - a) * k), px = r => sx(d + r);
      // the bandit: he lands, the pillow lands on him
      const hit = 1.25, nick = u < hit ? [Math.min(56, 56 + (0.5 - u) * 200), 146 + Math.max(0, 0.5 - u) * 420] : [56 + (u - hit) * 330, 146 + (u - hit) * 420 - (u - hit) * (u - hit) * 640], cy = (y(-66) + y(70)) / 2;
      for (const [r, ph] of [[215, 2.1], [335, 0]]) for (const far of [1, 0]) Q.horse(px(r + far * 20), y(r + far * 20) - far * 3 + 1, { ph: gal + ph + far * 0.7, pose: lift(d + r) > 5 ? 'jump' : 'gallop', air: Math.min(1, lift(d + r) / 60), rot: ang(r - 14, r + 14) * 0.75, s: k, coat: [['#f0e8dc', '#8a4f2c'], ['#b8763e', '#3c2c2c']][r < 300 ? 1 : 0][far], mane: [['#c9b8a0', '#2a1712'], ['#f0e2c0', '#141014']][r < 300 ? 1 : 0][far], tack: '#a8262e', plume: '#e2a838', t }, c);
      c.save(); c.translate(px(0), cy); c.rotate(ang(-66, 70)); c.scale(k, k); c.fillStyle = '#3a1830'; c.fillRect(-24, -134, 48, 52); Q.king(0, -84, { pose: 'window', mood: 'scared', t, s: 1.12 }, c); pic(v, 'shell', -112, -156, 258, 164, q => { q.translate(112, 156); Q.coach.shell(q); }); for (const [x, r] of [[-66, 34], [70, 28]]) { c.save(); c.translate(x, -r + 2); c.rotate(d / r); pic(v, 'w' + r, -r - 3, -r - 3, r * 2 + 6, r * 2 + 6, q => { q.translate(r + 3, r + 3); Q.coach.wheel(q, r); }); c.restore(); }
      if (u < 2.5) Q.rogue(nick[0], -nick[1], { kind: 'nick', pose: u < 0.5 ? 'fly' : u < hit ? 'run' : 'fly', face: -1, t, s: 1.25, rot: u > hit ? (u - hit) * 8 : 0 }, c);
      const sw = u > 1.05 && u < 1.5 ? v.seg(u, 1.05, 1.32) : -1, up = lift(d) > 20; v.hero(0, 114, -84, { s: 1.32, face: 1, mood: up ? 'wow' : 'grit', arms: up ? 'up' : 'fwd', shadow: false }); v.hero(1, 6, -146, { s: 1.32, face: 1, mood: up ? 'wow' : 'grit', arms: up ? 'up' : 'fwd', shadow: false, rot: sw >= 0 ? sw * 0.3 : 0 });
      c.save(); const a = sw >= 0 ? -1.6 + sw * 2.6 : 0.3; c.translate(6 + (sw >= 0 ? Math.sin(a + 0.6) * 36 + 10 : 26), -146 - (sw >= 0 ? 32 + Math.cos(a + 0.6) * 28 : 24)); c.rotate(a); if (!up) pic(v, 'pil', -26, -20, 52, 40, q => { q.translate(26, 20); M.props.pillow(q); }); c.restore(); if (u > hit && u < hit + 0.5) { const q = (u - hit) / 0.5; for (let i = 0; i < 12; i++) { const w = i * 0.52; c.fillStyle = 'rgba(255,255,255,' + (1 - q).toFixed(2) + ')'; c.beginPath(); c.ellipse(60 + Math.cos(w) * q * 70, -176 + Math.sin(w) * q * 50, 6, 2.6, w, 0, 7); c.fill(); } } c.restore();
      c.strokeStyle = '#5a2020'; c.lineWidth = 0.9; for (const r of [215, 335]) { c.beginPath(); c.moveTo(px(132), y(120) - 104 * k); c.quadraticCurveTo((px(132) + px(r + 74)) / 2, (y(120) + y(r)) / 2 - 86 * k, px(r + 74), y(r + 60) - 88 * k); c.stroke(); }
      if (u > hit && u < hit + 0.6) v.label('POOF!', px(70), by - 190 * k - (u - hit) * 14, 12, '#ffffff'); if (u > 2.3 && u < 3.2) v.label('FLY!', 160, 30, 17, '#ffe9a0');
      const m = v.seg(u, 4.38, 4.6) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(40,14,36,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 37-1 Runaway Royal Carriage -----

// ----- BEGIN 37-2 Tandem Joust Run -----
// The night lists: two horses at full gallop, the long lance finds the black shield, and out of the armour fly two small bandits.
{
  definePreview('Tandem Joust Run', {
    blurb: 'The knight overslept, so two squires ride for him! One drives the horse, one aims the lance, all the way to a joust with the Black Knight.',
    loop: 4.6, still: 1.5,
    draw(v, t) {
      const c = v.ctx, J = TOURNEY.joust, Q = TOURNEY.ride, k = 0.4, u = v.phase(t, 4.6) * 4.6, hit = 1.72, gy = 146, after = Math.max(0, u - hit), d = (u < hit ? u : hit + v.ease.out(Math.min(1, after / 1.4)) * 0.8) * 300, S = J.scenes[4], flat = () => 0;
      v.pic('tj4sky', [0, 0, 960, 540], q => S.sky(q), 0, -20, 0.36); for (const n of [0, 1]) { v.pic('tj4far', [0, 0, S.far.len, 760], q => S.far.paint(q, 0, S.far.len), n * S.far.len * 0.36 - d * 0.03 - 90, -34, 0.36); }
      for (let i = -1; i < 4; i++) { const x = i * 300 * 0.38 - (d * 0.14) % (300 * 0.38); v.pic('tj4mid' + (((i + Math.floor(d * 0.14 / 114)) % 2) + 2) % 2, [0, 0, 300, 700], q => S.mid.paint(q, 0, 300), x, -44, 0.38); }
      const e = Math.sin(t * (after > 0 ? 12 : 6)) > 0 ? 1 : 0; for (let i = 0; i < 3; i++) v.pic('tj4cr' + e, [0, -170, 304, 24], q => J.crowd(q, 304, 4, 3, e), i * 121 - (d * 0.14) % 121, gy - 14 - e * 1.6 - (after > 0 ? Math.abs(Math.sin(t * 12 + i)) * 4 : 0), k);
      for (let i = 0; i < 4; i++) { const x = i * 320 * k - (d * k) % (320 * k); v.pic('tj4back', [0, -150, 321, 60], q => J.back(q, 0, 320, flat, 4), x, gy, k); v.pic('tj4road', [0, -60, 321, 300], q => J.road(q, 0, 320, flat, 4), x, gy, k); }
      const run = t * 15, mx = 92 + Math.min(u, hit) * 8, rel = u < hit ? 260 - u * 88 : 260 - hit * 88 - after * 170, rear = after > 1.1, horse = (x, o) => v.game(() => Q.horse(x, 0, o, c));
      const bx = mx + rel; if (bx > -80) { c.save(); c.translate(bx, gy + 1); c.scale(0.5, 0.5); v.game(() => J.black(0, 0, { s: 1, face: -1, ph: run + 1, t, arm: after > 0 ? 'none' : 'lance', aim: 0.04, sh: after > 0 ? null : 0, helm: after > 0 ? 0 : 1 }, c)); c.restore(); }
      c.save(); c.translate(mx, gy + 1); c.scale(0.5, 0.5); horse(0, { s: 1, ph: run, pose: rear ? 'rear' : 'gallop', t, coat: '#c98a4e', mane: '#f2e2c0', sock: '#fbf3e4', blaze: '#fbf3e4', cloth: ['#e8663a', '#3f7fd8'], rein: '#7a3a2a', mood: 'wild' }); c.restore();
      const bob = Math.sin(run) * 1.2, up = rear ? -14 : 0, back = rear ? -8 : 0;
      c.save(); c.translate(mx - 2 + back, gy - 40 + bob + up); c.scale(0.5, 0.5); v.game(() => J.lance(0, 0, rear ? 0.6 : after > 0 ? 0.14 : 0.1 - u * 0.03, after > 0 ? 130 : 178, { back: 40, bend: Math.sin(run) * 3, rings: 7, t }, c)); c.restore();
      v.hero(1, mx - 9 + back, gy - 31 + bob + up * 0.6, { s: 0.6, face: 1, pose: 'sit', mood: after > 0 ? 'joy' : 'grit', shadow: false, rot: rear ? -0.4 : 0 }); v.hero(0, mx + 7 + back, gy - 31 + bob + up, { s: 0.6, face: 1, pose: 'sit', mood: after > 0 ? 'joy' : 'grit', shadow: false, rot: rear ? -0.4 : 0 });
      for (let i = 0; i < 4; i++) { const x = i * 320 * k - (d * k) % (320 * k); v.pic('tj4tilt', [0, -62, 321, 6], q => { for (let X = 0; X < 320; X += 40) { q.fillStyle = (X / 40) % 2 ? '#c2323c' : '#f2e4c8'; q.fillRect(X, -44, 40.6, 24); q.fillStyle = 'rgba(30,10,20,0.28)'; q.fillRect(X, -28, 40.6, 8); } q.fillStyle = '#17131a'; q.fillRect(0, -46, 321, 2); q.fillRect(0, -20, 321, 2); for (let X = 20; X < 320; X += 80) { q.fillStyle = '#17131a'; q.fillRect(X - 7, -56, 14, 60); q.fillStyle = '#8a5a36'; q.fillRect(X - 5, -54, 10, 58); } }, x, gy + 6, k); }
      if (after > 0) { // the armour comes apart, and look who was in it
        const X = mx + 104, Y = gy - 62; for (let i = 0; i < 22; i++) { const a = i * 2.4, s = 60 + (i * 37) % 90, x = X + Math.cos(a) * s * after, y = Y + Math.sin(a) * s * after - 40 * after + 130 * after * after; if (y > gy + 4) continue; c.save(); c.translate(x, y); c.rotate(after * 9 + i); c.fillStyle = '#17131a'; c.fillRect(-5, -2, 10, 4); c.fillStyle = ['#5a586c', '#e8663a', '#3f7fd8', '#fff2d8', '#a81c2c'][i % 5]; c.fillRect(-4, -1.2, 8, 2.4); c.restore(); }
        for (const q of [0, 1]) { const x = X + 6 + after * (34 + q * 26), y = Y + 14 - after * (108 + q * 34) + after * after * 92; if (y < gy - 2 || after < 0.4) { c.save(); c.translate(x, y); c.rotate(after * (q ? 7 : -6)); c.scale(0.56, 0.56); v.game(() => Q.rogue(0, 22, { kind: q ? 'nick' : 'slim', pose: 'fly', t }, c)); c.restore(); } else { c.save(); c.translate(X + 72 + q * 30, gy + 2); c.scale(0.56, 0.56); v.game(() => Q.rogue(0, 0, { kind: q ? 'nick' : 'slim', pose: 'stun', t, face: -1 }, c)); c.restore(); } }
        if (after < 0.35) { v.glow(X, Y, 60 * (1 - after * 2), '#fff0b0', 0.9 * (1 - after / 0.35)); } if (after < 1.3) v.label('CRAAACK!', X - 6, 40 - after * 6, 20, '#ffe9a0');
      }
      const m = v.seg(u, 4.38, 4.6) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(16,8,30,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 37-2 Tandem Joust Run -----

// ----- BEGIN 37-3 Siege Tower Push -----
// The runaway tower takes the broken bridge at full speed, sails over the moat in the moonlight, and thumps down in the mud.
{
  const kept = wipeable({}), pic = (v, key, x, y, w, h, paint) => { let q = kept[key]; if (!q) { q = kept[key] = document.createElement('canvas'); const s = Math.min(2.4, 1400 / w); q.width = Math.ceil(w * s); q.height = Math.ceil(h * s); const g = q.getContext('2d'); g.scale(s, s); paint(g); } v.ctx.drawImage(q, x, y, w, h); };
  definePreview('Siege Tower Push', {
    blurb: 'Roll a siege tower to the castle through one wild night. One fights on its decks, one pushes, and downhill it goes by itself!',
    loop: 4.4, still: 1.75,
    draw(v, t) {
      const c = v.ctx, V = TOURNEY.siege, A = TOURNEY.art, D = [0, 86, 168, 250], k = 0.36, u = v.phase(t, 4.4) * 4.4, fly = v.seg(u, 1.1, 2.7), land = v.seg(u, 2.7, 3), roll = v.seg(u, 0, 1.1), out = v.seg(u, 3.2, 4.4);
      const cam = v.ease.inOut(v.seg(u, 0.6, 3)) * 74 + out * 60, put = (key, x, y, b, fn, s = k, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); pic(v, key, b[0], b[1], b[2] - b[0], b[3] - b[1], q => { q.translate(-b[0], -b[1]); fn(q); }); c.restore(); };
      pic(v, 'sky', 0, 0, v.W, v.H, q => { q.scale(0.36, 0.36); q.translate(-60, -40); V.sky(q, 2); }); put('keep', 232 - cam * 0.12, 132, [-210, -300, 210, 12], q => A.keep(q, 0, 0, 1, { col: '#3a4468', seed: 9 }), 0.4);
      put('mid', -cam * 0.4 - 1010, -36, [2700, 250, 4100, 640], q => V.mid(q, 2700, 4100), k);
      // the moat, the broken bridge, the mud
      c.save(); c.translate(-cam, 0); const lip = 112, by = 142; c.fillStyle = '#1b4a68'; c.fillRect(lip - 30, 160, 220, 24); for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? 'rgba(200,230,250,0.4)' : 'rgba(255,200,130,0.5)'; c.fillRect(lip + 4 + (i * 37) % 120 + Math.sin(t * 2 + i) * 3, 163 + (i * 7) % 16, 9, 0.8); }
      put('bankl', lip, 120, [-300, -80, 60, 330], q => { V.road(q, -300, 0, x => 0.334 * Math.max(0, -x) * 0.9, () => [2, 2, 0]); V.bank(q, 1); V.ramp(q); });
      put('bankr', 236, by, [-60, -60, 620, 330], q => { q.save(); q.beginPath(); q.rect(0, -60, 620, 400); q.clip(); V.road(q, 0, 620, () => 0, () => [2, 2, 0]); V.mud(q, 0, 620, () => 0, -60, 760); q.restore(); V.bank(q, -1); });
      // the tower
      const x = u < 1.1 ? -40 + roll * 128 : 88 + fly * 192 + out * 26, ground = 120 + Math.max(0, lip - x) * 0.3, y = u < 1.1 ? ground - 2 : fly < 1 ? 118 + (by - 118) * fly - Math.sin(fly * Math.PI) * 24 : by, rot = u < 1.1 ? 0.2 - roll * 0.42 : fly < 1 ? -0.22 + fly * 0.4 : 0.18 * (1 - land) - 0.02;
      // the stone that chases them
      const gx = -130 + u * 78, gy = gx < lip ? 100 + Math.max(0, lip - gx) * 0.3 : 100 + Math.pow((gx - lip) * 0.13, 2) * 1.2; if (gy < 230) put('giant', gx, gy, [-88, -88, 88, 88], q => { V.things.stone(q, 80, 11); q.fillStyle = '#12141d'; for (const z of [-26, 24]) { q.beginPath(); q.ellipse(z, -14, 13, 17, 0, 0, 7); q.fill(); } q.beginPath(); q.moveTo(-34, 24); q.quadraticCurveTo(0, 12, 34, 24); q.quadraticCurveTo(0, 48, -34, 24); q.fill(); }, 0.32, u * 3.4);
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.82, 0.82); const T = V.tower, P = (key, X, Y, b, fn, r = 0) => put(key, X * k, Y * k, b, fn, k, r);
      P('back', 0, 0, [-90, -312, 90, 4], q => { T.back(q, D); for (const z of [1, 2, 3]) { q.save(); q.translate(0, -D[z]); T.deck(q, 66); q.restore(); } for (const [X, h, Y] of [[-46, 52, 30], [46, 82, 86], [-46, 82, 86], [46, 82, 168], [-46, 82, 168]]) { q.save(); q.translate(X, -Y); T.ladder(q, h); q.restore(); } A.glow(q, -20, -130, 70, '#ffb45c', 0.8); A.glow(q, 26, -212, 60, '#ffb45c', 0.7); });
      P('ram', 34, -106, [-62, -14, 74, 16], q => T.ram(q));
      v.hero(0, 0, -D[3] * k, { s: 0.52, face: 1, mood: 'wow', arms: 'up', air: fly > 0 && fly < 1 }); P('front', 0, 0, [-90, -316, 90, 4], q => { T.front(q, D); for (let i = 0; i < 6; i++) { q.save(); q.translate(74, -62 - i * 44); T.hide(q, i); q.restore(); } }); for (const X of [-46, 46]) P('wheel', X, -22, [-26, -26, 26, 26], q => V.wheelPic(q, 0, 0, 23, '#7a5034'), u * 9);
      P('bar', -84, 0, [-18, -66, 42, 2], q => T.bar(q)); P('roof', -64, -304, [-10, -46, 186, 40], q => T.roof(q), -1.72 + Math.sin(t * 6) * 0.03); c.save(); c.scale(k, k); A.flagCloth(-62, -360, 66, 40, '#c23a34', '#f0e2c0', t * 2, c, 'star'); c.fillStyle = '#5a3a26'; c.fillRect(-66, -366, 4, 62); c.restore();
      v.hero(1, -116 * k, fly > 0 && fly < 1 ? -9 : 0, { s: 0.52, face: 1, mood: 'grit', rot: fly > 0 && fly < 1 ? -1 : 0.2 }); c.restore();
      if (land > 0 && u < 3.7) { const q = v.seg(u, 2.7, 3.7); c.fillStyle = 'rgba(122,96,78,' + (1 - q).toFixed(2) + ')'; for (let i = 0; i < 16; i++) { const a = -0.3 - i * 0.17; v.circle(x + Math.cos(a) * q * 62, by - 2 + Math.sin(a) * q * 44 + q * q * 40, 3.4 * (1 - q * 0.6)); c.fill(); } }
      if (fly > 0.02 && fly < 0.8) v.label('FLY!', x - 34, y - 84, 14, '#ffe9a0'); c.restore();
      const m = v.seg(u, 4.2, 4.4) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(8,12,28,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 37-3 Siege Tower Push -----

// ----- BEGIN 37-4 Grand Joust -----
// The final in the summer yard: the picture is split, the halves become one, the lances splinter, and Bo flies into the hay.
{
  definePreview('Grand Joust', {
    blurb: 'The final: Pip against Bo! Aim your lance where the shield is not, and send the other one flying. Every round is in a new place.',
    loop: 5, still: 1.86,
    draw(v, t) {
      const c = v.ctx, T = TOURNEY.lists, J = TOURNEY.joust, Q = TOURNEY.ride, A = TOURNEY.art, P = T.places[0], k = 0.4, u = v.phase(t, 5) * 5, hit = 1.8, after = Math.max(0, u - hit), gy = 158, fy = gy - 13, near = v.seg(u, 0.5, 1.25), slow = u < 1.3 ? u : 1.3 + (Math.min(u, hit) - 1.3) * 0.55, run = t * 15, wild = after > 0 ? 1 : 0;
      const box = { back: [0, -190, 321, 440], ground: [0, 418, 321, 640], rail: [0, 360, 321, 470] }, loop = (n, cam) => { for (let i = Math.floor(cam / 320); i * 320 * k < cam * k + v.W; i++) { const j = ((i % 6) + 6) % 6, b = box[n]; v.pic('tl' + n + j, b, q => { q.save(); q.beginPath(); q.rect(0, b[1], 321, b[3] - b[1]); q.clip(); q.translate(-j * 320, 0); P[n](q, j * 320, j * 320 + 320); q.restore(); }, (i * 320 - cam) * k, gy - T.NEAR * k, k); } };
      const COAT = [{ coat: '#c07a42', mane: '#4a2418', sock: '#fbf0e0', blaze: '#fbf0e0', cloth: ['#f0702e', '#ffd26a'], plume: '#f0702e', rein: '#7a3420' }, { coat: '#eceaf2', mane: '#7f88a8', sock: '#c8cce0', cloth: ['#2f6fd8', '#dcecff'], plume: '#2f6fd8', rein: '#2a3a6a' }];
      const rider = (id, x, o) => { const y = id ? fy : gy, dir = id ? -1 : 1, rear = o.rear, bob = Math.sin(run + id) * 1.1; c.save(); c.fillStyle = 'rgba(10,8,24,0.3)'; c.beginPath(); c.ellipse(x, y + 1.5, 30, 3.6, 0, 0, 7); c.fill(); c.translate(x, y); c.scale(dir * k, k); v.game(() => Q.horse(0, 0, Object.assign({ s: 1.3, ph: run + id, pose: rear ? 'rear' : 'gallop', t, mood: 'wild' }, COAT[id]), c)); if (!o.gone) v.game(() => J.lance(rear ? -18 : 16, rear ? -162 : -128, o.aim, o.broke ? 96 : 250, { back: 62, t, cols: [T.COL[id].a, T.COL[id].b, id ? '#eaf2ff' : '#fff4dc'], bend: Math.sin(run) * 2 }, c)); c.restore();
        if (o.gone) return; v.hero(id, x + dir * (rear ? -14 : 0), y - (rear ? 58 : 41.6) + bob, { s: 0.8, face: dir, pose: 'sit', mood: o.mood, shadow: false, rot: rear ? -0.5 : 0 }); c.save(); c.translate(x + dir * (rear ? 0 : 13), y - (rear ? 74 : 0) - (o.up ? 68 : 46) + (rear ? 46 : 0) + bob); c.scale(dir, 1); v.pic('tlsh' + id, [-38, -40, 38, 46], q => T.shield(q, id, 0), 0, 0, 0.34); c.restore(); };
      const scene = (cam, x0, x1) => {
        v.pic('tlsky', [-90, -60, 1050, 620], q => P.sky(q), 0, -20, 0.36); for (const n of ['far', 'mid']) { const L = P[n], w = L.len * 0.38, X = (cam * L.p * 0.38) % w; for (let i = -1; i < 3; i++) if (i * w - X < v.W && (i + 1) * w - X > 0) { v.pic('tl' + n, [0, -160, L.len, 600], q => L.paint(q, 0, L.len), i * w - X, gy - T.NEAR * 0.38, 0.38); } }
        const e = Math.sin(t * (wild ? 12 : 6)) > 0 ? 1 : 0; for (let i = Math.floor(cam * P.mid.p / 320); (i * 320 - cam * P.mid.p) * 0.38 < v.W; i++) v.pic('tlcr' + e, [0, -170, 322, 24], q => J.crowd(q, 320, 4, 3, e), (i * 320 - cam * P.mid.p) * 0.38, gy - 6 - (wild ? Math.abs(Math.sin(t * 11 + i)) * 4 : 1), 0.38);
        loop('back', cam); loop('ground', cam); if (after > 0) wagon(cam, 0); if (x1 !== null) rider(1, x1, { aim: after > 0 ? 0.5 : 0.1, mood: after > 0 ? 'happy' : 'grit', gone: after > 0 }); loop('rail', cam); if (after > 0) wagon(cam, 1); if (x0 !== null) rider(0, x0, { aim: after > 0 ? (rears ? 0.9 : 0.4) : 0.16, mood: after > 0 ? 'joy' : 'grit', broke: after > 0, rear: rears });
      };
      const rears = after > 1.5, sep = v.lerp(238, 112, near) - (slow > 1.25 ? (slow - 1.25) * 24 : 0), d = after > 0 ? v.ease.out(Math.min(1, after / 1.5)) * 70 : 0, camB = 700 + u * 60, off = v.lerp(900, 0, near), wx = v.W / 2 + 92, flyT = v.seg(after, 0, 1.15), fx = v.lerp(v.W / 2 + 44, wx, flyT), fly = [fx, v.lerp(gy - 62, gy - 34, flyT) - Math.sin(flyT * Math.PI) * 62];
      function wagon(cam, front) { v.pic('tlwag', [-86, -112, 86, 8], q => T.props.wagon(q), wx, gy - 1, k); if (!front || flyT < 1) return; v.hero(1, wx, gy - 32, { s: 0.8, face: -1, pose: 'sit', mood: 'dizzy', shadow: false }); c.save(); c.beginPath(); c.rect(wx - 36, gy - 34, 72, 36); c.clip(); v.pic('tlwag', [-86, -112, 86, 8], q => T.props.wagon(q), wx, gy - 1, k); c.restore(); }
      if (near < 1) for (const id of [0, 1]) { c.save(); c.beginPath(); const m = v.W / 2; if (id) { c.moveTo(m + 18, 0); c.lineTo(v.W, 0); c.lineTo(v.W, v.H); c.lineTo(m - 18, v.H); } else { c.moveTo(0, 0); c.lineTo(m + 18, 0); c.lineTo(m - 18, v.H); c.lineTo(0, v.H); } c.closePath(); c.clip(); scene(camB + (id ? off : -off), id ? null : m - sep / 2, id ? m + sep / 2 : null); c.restore(); }
      else scene(camB, v.W / 2 - sep / 2 + (after > 0 ? d : 0), v.W / 2 + sep / 2 - (after > 0 ? after * 150 : 0));
      if (near < 1) { c.globalAlpha = 1 - near * near; for (const [w, col] of [[7, '#17131a'], [4, '#e8c05a'], [1.6, '#fff4d0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(v.W / 2 + 18, -4); c.lineTo(v.W / 2 - 18, v.H + 4); c.stroke(); } c.globalAlpha = 1; }
      if (after > 0) {
        const X = v.W / 2 + 26, Y = gy - 66; for (let i = 0; i < 26; i++) { const a = i * 2.4, s = 50 + (i * 37) % 90, x = X + Math.cos(a) * s * after, y = Y + Math.sin(a) * s * after - 50 * after + 130 * after * after; if (y > gy + 8) continue; c.save(); c.translate(x, y); c.rotate(after * 9 + i); c.fillStyle = '#17131a'; c.fillRect(-6, -2.2, 12, 4.4); c.fillStyle = ['#f0702e', '#fff4dc', '#2f6fd8', '#dcecff'][i % 4]; c.fillRect(-5, -1.3, 10, 2.6); c.restore(); }
        if (flyT < 1) v.hero(1, fly[0], fly[1], { s: 0.8, face: -1, mood: 'scared', shadow: false, air: true, rot: after * 6 }); else for (let i = 0; i < 14; i++) { const q = after - 1.15, a = -0.3 - i * 0.19, x = wx + Math.cos(a) * q * 74, y = gy - 40 + Math.sin(a) * q * 90 + q * q * 90; if (y > gy) continue; c.strokeStyle = i % 2 ? '#ffe490' : '#d8a040'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + (i % 3) * 2 - 2); c.stroke(); }
        if (after < 0.35) v.glow(X, Y, 60 * (1 - after * 2), '#fff0b0', 0.9 * (1 - after / 0.35)); if (after < 1.2) v.label('CLONK!', X, 34 - after * 6, 20, '#ffe9a0');
      }
      const m = v.seg(u, 4.78, 5) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(16,18,30,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); } void A;
    },
  });
}
// ----- END 37-4 Grand Joust -----
