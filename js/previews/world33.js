/* Pip & Bo - Level previews for World 33 Storm Chasers. Helpers are prefixed pw33. Each level's preview sits between
   its own BEGIN/END lines. */
'use strict';

// shared: a storm sky (with an optional lightning flash), a storm chaser in a rain jacket, a funnel cloud, the van
const pw33TAU = Math.PI * 2;
const pw33Sky = (v, t, o = {}) => {
  const c = v.ctx, cols = { storm: ['#1c2620', '#4e5e52', '#7a8a72'], flood: ['#2a2420', '#5a4a3c', '#8a7a64'], snow: ['#8a98a8', '#c4ced8', '#e4eaf0'] }[o.mood || 'storm'];
  const g = c.createLinearGradient(0, 0, 0, v.H);
  g.addColorStop(0, cols[0]); g.addColorStop(0.6, cols[1]); g.addColorStop(1, cols[2]);
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  // rolling cloud banks
  for (let layer = 0; layer < 2; layer++) {
    c.fillStyle = layer ? 'rgba(30,36,34,0.55)' : 'rgba(90,100,96,0.45)';
    if (o.mood === 'snow') c.fillStyle = layer ? 'rgba(150,160,175,0.5)' : 'rgba(210,218,228,0.5)';
    for (let i = 0; i < 8; i++) {
      const x = ((i * 52 - t * (8 + layer * 10)) % 420 + 420) % 420 - 50, y = 14 + layer * 16 + v.rand(i + layer * 9) * 12;
      v.circle(x, y, 22 + v.rand(i + 3) * 10); c.fill(); v.circle(x + 22, y + 4, 18); c.fill();
    }
  }
  if (o.flash) {
    const k = v.phase(t, o.flash);
    if (k < 0.03) { c.fillStyle = 'rgba(240,244,255,0.5)'; c.fillRect(0, 0, v.W, v.H); }
    if (k < 0.05) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); let x = o.boltX || 250, y = 0; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (v.rand(s + 7) - 0.5) * 24; y += 14; c.lineTo(x, y); } c.stroke(); }
  }
};
// a storm chaser: the usual Pip / Bo with a rain jacket over the body and goggles on the forehead
const pw33Chaser = (v, id, x, y, o = {}) => {
  const c = v.ctx, s = o.s || 0.6, face = o.face == null ? 1 : o.face;
  v.hero(id, x, y, Object.assign({ s, face }, o));
  if (o.alpha != null) { c.save(); c.globalAlpha *= o.alpha; }
  const w = 22 * s * (1 + (o.sq || 0) * 0.5), h = 26 * s * (1 - (o.sq || 0) * 0.5);
  c.save(); c.translate(x, y - h / 2); c.rotate(o.rot || 0); c.translate(0, h / 2);
  c.fillStyle = id === 0 ? '#ffd23a' : '#ff8a2a'; c.strokeStyle = id === 0 ? '#c89a10' : '#c45a10'; c.lineWidth = 1.2;
  v.rr(-w / 2 - 1, -h * 0.36, w + 2, h * 0.36 + 1, 3 * s); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-w / 2 - 1, -h * 0.16, w + 2, 1.4 * s);
  c.fillStyle = '#2a2a34'; c.fillRect(-w / 2 - 1, -h * 0.86, w + 2, 2.4 * s);
  v.fillCircle(-3.5 * s + face * s, -h * 0.86 + 1, 2.6 * s, '#8fdcff'); v.fillCircle(3.5 * s + face * s, -h * 0.86 + 1, 2.6 * s, '#8fdcff');
  c.restore();
  if (o.alpha != null) c.restore();
};
const pw33Funnel = (v, x, y, h, w, t, o = {}) => {
  const c = v.ctx, n = 16, foot = o.foot || 6;
  for (let i = n; i >= 0; i--) {
    const u = i / n, yy = y - u * h, sway = Math.sin(t * 2 + u * 4) * 6 * (1 - u) + (o.lean || 0) * u * u;
    const ww = v.lerp(foot, w, Math.pow(u, 1.7));
    c.fillStyle = o.col || '#4e5650'; c.globalAlpha = o.alpha || 0.92;
    c.beginPath(); c.ellipse(x + sway, yy, ww / 2, 3 + u * 6, 0, 0, pw33TAU); c.fill();
    c.globalAlpha = 0.35; c.strokeStyle = '#1e2420'; c.lineWidth = 1;
    const a0 = (t * 7 + u * 9) % pw33TAU; c.beginPath(); c.ellipse(x + sway, yy, ww / 2 * 0.85, (3 + u * 6) * 0.6, 0, a0, a0 + 1.6); c.stroke();
  }
  c.globalAlpha = 1;
  if (o.dust !== false) for (let k = 0; k < 8; k++) { const a = t * 5 + k * 0.8, r = 8 + (k % 3) * 5; v.fillCircle(x + Math.cos(a) * r, y - 2 + Math.sin(a) * 2 - (k % 2) * 2, 4 + (k % 3) * 2, k % 2 ? 'rgba(150,130,100,0.55)' : 'rgba(120,104,84,0.6)'); }
};
const pw33Van = (v, x, y, s, t, o = {}) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#f2f2ea'; v.rr(-40, -30, 80, 24, 5); c.fill();
  c.fillStyle = '#ffd23a'; c.fillRect(-40, -18, 80, 6); c.fillStyle = '#ff8a2a'; c.fillRect(-40, -12, 80, 3);
  c.fillStyle = '#3a4a5a'; v.rr(16, -27, 20, 10, 2); c.fill(); v.rr(-30, -27, 36, 9, 2); c.fill();
  for (const wx of [-24, 24]) { v.fillCircle(wx, -4, 7, '#2a2a30'); v.fillCircle(wx, -4, 2.5, '#9a9aa4'); }
  // the roof: a dish and a spinning wind gauge
  c.fillStyle = '#c8ccd4'; c.beginPath(); c.ellipse(-20, -34, 7, 4, -0.4, 0, pw33TAU); c.fill();
  v.line(10, -30, 10, -40, '#5a5e66', 1.5);
  for (let k = 0; k < 3; k++) { const a = t * 12 + k * 2.1; v.fillCircle(10 + Math.cos(a) * 5, -40 + Math.sin(a) * 1.5, 1.8, '#e8e8f0'); }
  if (o.dents) for (let k = 0; k < o.dents; k++) { c.strokeStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.arc(-30 + k * 18, -24, 3, 0, Math.PI); c.stroke(); }
  c.restore();
};
// a picture from the level's own art file (made by artSprite), k times its size
const pw33Art = (v, sp, x, y, k = 1, a = 0) => { const c = v.ctx, q = _spriteScale * (sp.k || 1); c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(k / q, k / q); c.drawImage(sp, -sp.px, -sp.py); c.restore(); };
const pw33Rain = (v, t, n = 40, lean = 4, col = 'rgba(210,220,230,0.45)') => {
  const c = v.ctx;
  c.strokeStyle = col; c.lineWidth = 1;
  for (let i = 0; i < n; i++) { const x = (v.rand(i) * (v.W + 40) + t * 80) % (v.W + 40) - 20, y = (v.rand(i + 9) * v.H + t * 300) % v.H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - lean, y + 10); c.stroke(); }
};
const pw33Hay = (v, x, y, s, rot) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  c.fillStyle = '#e8c45a'; c.strokeStyle = '#a8842a'; c.lineWidth = 1.5; v.rr(-10, -7, 20, 14, 3); c.fill(); c.stroke();
  v.line(-10, -2, 10, -2, '#a8842a', 1); v.line(-10, 3, 10, 3, '#a8842a', 1);
  c.restore();
};
const pw33Cow = (v, x, y, s, rot) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  c.fillStyle = '#ffffff'; v.rr(-11, -7, 22, 12, 5); c.fill();
  v.fillCircle(-4, -3, 3, '#2a2a30'); v.fillCircle(5, 0, 2.5, '#2a2a30');
  c.fillStyle = '#ffffff'; v.rr(9, -10, 8, 8, 3); c.fill(); v.fillCircle(16, -5, 2.4, '#f2a2a8');
  for (const lx of [-8, -3, 4, 8]) v.line(lx, 5, lx, 9, '#2a2a30', 1.6);
  c.restore();
};

// ----- BEGIN 33-1 Tornado Alley Run -----
// The storm bus with the tornado right behind it: over the broken bridge, a car batted away, a cow caught in passing.
// Then the turbo is not enough: up they go, and out over the clouds.
{
  const Z = 0.42, land = x => 356 + Math.sin(x / 210) * 9;   // (in the game's own pixels, like all of this)
  definePreview('Tornado Alley Run', {
    blurb: 'Drive the storm bus, bat the wreckage away and rescue everyone who falls from the sky, with a tornado on your bumper.',
    loop: 7, still: 1.5,
    draw(v, t) {
      const c = v.ctx, up = t > 4.7; ALLEY.scenes(); v.scene(up ? 'w33above' : 'w33farm', t * (up ? 20 : 60), { y: up ? 0 : -8 });
      v.game(() => {
        c.save(); c.scale(Z, Z); const bat = (at, len = 0.3) => { const u = v.seg(t, at, at + len); return u > 0 && u < 1 ? -2.5 + (1 - (1 - u) ** 3) * 4.5 : null; };
        const bus = (x, y, rot, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot); ALLEY.bus(0, 0, { t, spin: t * 14, wind: 16, up: o.up || 0, drop: o.air ? 5 : 0, turbo: o.turbo || 0, ready: true, saved: ['pig', 'hen', 'sheep', 'dog'].concat(t > 3.15 ? ['cow'] : []), hero: v.hero, pip: { s: 1.42, mood: up ? 'joy' : o.air ? 'wow' : 'fierce', hands: [[12, -14], [14, -19]], vx: 0, air: false, shadow: false } });
          const A = o.sw == null ? -0.5 : o.sw, on = o.sw != null; v.hero(1, -34, -111 + (o.up || 0) - (o.bo || 0), { s: 1.42, face: 1, vx: 0, air: !!o.bo, shadow: false, mood: up ? 'joy' : on ? 'fierce' : 'happy', pose: up ? 'cheer' : '', hands: up ? null : on ? [[Math.sin(A) * 9, -14 - Math.cos(A) * 6], [Math.sin(A) * 13, -15 - Math.cos(A) * 9]] : [[8, -10], [11, -14]] });
          if (!up) { c.save(); c.translate(-34 + (on ? Math.sin(A) * 12 : 13), -130 + (o.up || 0) - (o.bo || 0)); c.rotate(A); ALLEY.put('bat', 0, 0, { s: 1.24 }); c.restore(); } c.restore(); };
        if (!up) {
          const X = t * 420, sx = 420, gap = [1000, 1230], g0 = X + sx, G2 = x => x > gap[0] && x < gap[1];
          // the road, broken off over a stream
          for (const [a, b] of [[X - 20, gap[0]], [gap[1], X + 790]]) { const x0 = Math.max(a, X - 20), x1 = Math.min(b, X + 790); if (x1 <= x0) continue; const line = (d) => { for (let x = x0; x <= x1; x += 15) c.lineTo(x - X, land(x) + d); c.lineTo(x1 - X, land(x1) + d); };
            c.fillStyle = '#5a3a2c'; c.beginPath(); c.moveTo(x0 - X, 440); line(0); c.lineTo(x1 - X, 440); c.fill(); c.lineJoin = 'round'; for (const [d, w, col] of [[8, 26, '#2c2832'], [6, 22, '#5a5664'], [-3, 3, '#8f8a98']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0 - X, land(x0) + d); line(d); c.stroke(); }
            c.strokeStyle = '#ffd86a'; c.lineWidth = 3; for (let k = Math.floor(x0 / 70); k * 70 < x1; k++) if (k * 70 > x0 && k * 70 + 34 < x1) { c.beginPath(); c.moveTo(k * 70 - X, land(k * 70) + 7); c.lineTo(k * 70 + 34 - X, land(k * 70 + 34) + 7); c.stroke(); } }
          if (gap[1] > X && gap[0] < X + 790) { c.fillStyle = '#4a9aa8'; c.fillRect(gap[0] - X, 400, 230, 40); c.strokeStyle = '#e8faff'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 230; x += 10) c.lineTo(gap[0] + x - X, 400 + Math.sin(x * 0.09 + t * 8) * 3); c.stroke(); ALLEY.put('sign-hop', gap[0] - 130 - X, land(gap[0] - 130) - 4); }
          for (const [k, x, s, w] of [['tree', 640, 1, 0], ['mailbox', 830, 1.1, 0], ['fence', 1390, 1, 0], ['tree', 1560, 1, 2], ['pumpkin', 1720, 1, 0], ['tree', 2160, 1, 1], ['fence', 2330, 1, 0]]) if (TAG.K[k] && x - X > -120 && x - X < 900) TAG.draw(k, x - X, land(x) - 6, { s, v: w });
          // the tornado leans in behind them
          const T = 96 + 16 * Math.sin(t * 1.4) + v.seg(t, 3.9, 4.7) ** 2 * 330, F = { foot: 58, top: 300, lean: 60, snake: 20, pal: 'storm', spin: 1.35, fine: true, seed: 3 }; FUNNEL.bits(T, 366, 470, t, Object.assign({}, F, { n: 14, s: 1.5 })); FUNNEL.draw(T, 366, 470, t, F); for (const [k, i] of [['tree', 0], ['crate', 1], ['chair', 2], ['hay', 3]]) { const a = t * 3.6 + i * 1.7, f = FUNNEL.at(0.25 + i * 0.16, T, 366, 470, t, F); TAG.draw(k, f.x + Math.cos(a) * (f.r + 26), f.y + Math.sin(a) * 16 + 20, { s: 0.62, rot: a, v: 0, a: Math.sin(a) > 0 ? 1 : 0.5 }); } FUNNEL.skirt(T, 372, 80, t, { col: 'rgba(196,164,112,0.95)', n: 10, k: 1.2 });
          // the bus: the hop, the turbo at the end, then off the ground
          const h = v.seg(g0, gap[0] - 90, gap[1] + 90), hop = -Math.sin(h * Math.PI) * 74, air = h > 0 && h < 1, lift = v.seg(t, 4.2, 4.7) ** 2, y = land(g0) + (air ? hop : 0) - lift * 300, rot = air ? -0.2 + h * 0.36 : Math.atan2(land(g0 + 90) - land(g0 - 90), 180) - lift * 0.5, sw = bat(0.75) ?? bat(3.55), jump = Math.sin(v.seg(t, 2.7, 3.3) * Math.PI) * 62;
          bus(sx - 40, y, rot, { air: air || lift > 0, sw, bo: jump, turbo: v.seg(t, 3.7, 3.9) * (1 - lift), up: v.hop(v.seg(g0, gap[1] + 90, gap[1] + 220), -5) });
          // a car comes at them and goes back faster; so does a barn door later on; the cow floats down with a brolly
          const thrown = (k, at, w, s) => { const a = v.seg(t, at - 0.75, at), b = v.seg(t, at, at + 0.8); if (a <= 0 || b >= 1) return; const HX = sx - 10, HY = y - 170; TAG.draw(k, b > 0 ? HX + b * 520 : v.lerp(-60, HX, a), b > 0 ? HY - b * 260 + b * b * 90 : v.lerp(20, HY, a) - Math.sin(a * 3.14) * 40, { s, rot: b > 0 ? b * 14 : -a * 4, v: w }); if (b > 0 && b < 0.3) { c.fillStyle = `rgba(255,248,214,${1 - b * 3.3})`; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i * 0.349, r = (i & 1 ? 0.45 : 1) * (46 + b * 80); c.lineTo(HX + 10 + Math.cos(a) * r, HY + 16 + Math.sin(a) * r); } c.fill(); } };
          thrown('car', 0.88, 1, 0.8); thrown('crate', 3.68, 0, 1.2);
          const f = v.seg(t, 1.7, 3); if (f > 0 && f < 1) { const x = v.lerp(560, sx - 80, f) + Math.sin(t * 4) * 14, Y = v.lerp(-60, y - 172, f); c.save(); c.translate(x, Y); c.rotate(Math.sin(t * 4) * 0.16); ALLEY.put('brolly', 0, -46, { s: 1.5 }); TAG.draw('cow', 0, 26, { s: 0.62, v: 0 }); c.restore(); }
        } else {
          const u = v.seg(t, 4.7, 7), at = k => [v.lerp(-160, 940, k), 410 - Math.sin(k * 2.9) * 195], [x, y] = at(u), [x2, y2] = at(u + 0.02);
          c.save(); c.translate(150, 372); c.scale(1, 0.24); c.rotate(t * 1.6); c.drawImage(FUNNEL.swirl('pip'), -190, -190, 380, 380); c.restore();
          for (const [k, X, Y, s, w] of [['house', 610, 92, 0.7, 0], ['cow', 130, 120, 0.8, 0], ['bath', 330, 60, 0.8, 0], ['car', 700, 250, 0.7, 0], ['sheep', 505, 330, 0.8, 0]]) if (TAG.K[k]) TAG.draw(k, X - (t - 4.7) * 16, Y + Math.sin(t * 2 + X) * 6, { s, rot: Math.sin(t * 0.9 + X) * 0.5, v: w });
          for (let i = 0; i < 9; i++) { const k = 0.2 + i * 0.085, [X, Y] = at(k); if (k > u + 0.1) { c.save(); c.translate(X, Y - 60 + Math.sin(t * 3 + i) * 3); c.scale(1.4, 1.4); PICKUP_ART.sonde(c, t + i); c.restore(); } }
          bus(x, y, Math.atan2(y2 - y, x2 - x) * 0.7, { air: true });
        }
        c.restore();
      });
      // the dust that hides the cut
      const w = Math.max(v.seg(t, 4.35, 4.7) * (1 - v.seg(t, 4.7, 5.05)), v.seg(t, 6.75, 7), 1 - v.seg(t, 0, 0.25)); if (w > 0) { c.fillStyle = `rgba(240,222,190,${w})`; c.fillRect(0, 0, v.W, v.H); }
      if (!up) for (let i = 0; i < 30; i++) { const x = ((v.rand(i) * 380 - t * 320) % 380 + 380) % 380 - 30, y = (v.rand(i + 7) * 200 + t * 260) % 200 - 10; v.line(x, y, x - 3, y + 8, 'rgba(226,240,232,0.4)', 0.8); }
      if (t > 0.88 && t < 1.7) v.label('Home run!', 214, 44 - v.seg(t, 0.88, 1.7) * 10, 13, '#ffd86a'); if (t > 3.0 && t < 3.7) v.heart(168, 62 - v.seg(t, 3, 3.7) * 14, 6, '#ff7a9a');
    },
  });
}
// ----- END 33-1 Tornado Alley Run -----

// ----- BEGIN 33-2 Flash Flood Climb -----
// The Dry Wash: the two of them run up the canyon with a wall of water behind them that carries their own van along; Bo
// kicks the road block to pieces. The scenery repeats every 900 px, which is one loop.
{
  definePreview('Flash Flood Climb', {
    blurb: 'A wall of water is coming down the canyon! Hook, kick, climb and ride it all the way up to the dam.',
    loop: 6, still: 1.7,
    draw(v, t) {
      const c = v.ctx, X = t * 150, L = 900, G0 = 146, sp = (k, w, h, ox, oy, f) => artSprite('pw33f' + k, w, h, ox, oy, f), A = FLOOD.art, g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#1d3152'); g.addColorStop(0.45, '#6f8296'); g.addColorStop(0.72, '#f0b27c'); g.addColorStop(1, '#e88d5c'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      // storm clouds, a bolt, red buttes
      for (let l = 0; l < 2; l++) for (let i = 0; i < 9; i++) { const x = ((i * 52 - t * (10 + l * 15) * 1.0) % 468 + 468) % 468 - 70, y = 8 + l * 15 + v.rand(i + l * 9) * 10; v.fillCircle(x, y, 24 + v.rand(i + 3) * 10, l ? '#34496a' : '#53698a'); }
      const k = v.phase(t, 6); if (k > 0.55 && k < 0.6) { c.strokeStyle = '#f4f7ff'; c.lineWidth = 2; c.beginPath(); let x = 236, y = 26; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (v.rand(s + 7) - 0.5) * 24; y += 14; c.lineTo(x, y); } c.stroke(); }
      for (let l = 0; l < 2; l++) for (let i = -1; i < 5; i++) { const w = 100, p = 0.0556 * (1 + l), x = i * w - (X * p * 2) % w + 20, h = 44 + v.rand(((i + Math.floor(X * p * 2 / w)) % (l ? 2 : 1)) + l * 7 + 3) * 26 + l * 8, q = 34 - l * 7; c.fillStyle = l ? '#8f4640' : '#a8707a'; c.beginPath(); c.moveTo(x - q - 9, G0); c.lineTo(x - q, G0 - h); c.lineTo(x + q, G0 - h - 2); c.lineTo(x + q + 10, G0); c.fill(); c.fillStyle = l ? '#d9805a' : '#d99a86'; c.fillRect(x - q, G0 - h - 2, q * 2, 3); c.fillStyle = 'rgba(60,24,40,0.25)'; for (let j = 1; j < 4; j++) c.fillRect(x - q - j * 2, G0 - h + j * h * 0.22, q * 2 + j * 4, 3); }
      const at = (x, f) => { for (const o of [-L, 0, L]) { const s = x + o - X; if (s > -90 && s < v.W + 90) f(s); } }, cac = (x, s, n) => at(x, q => pw33Art(v, sp('cac' + n, 130, 140, 65, 130, cc => A.cactus(cc, 110, n)), q, G0 + 1, s));
      cac(60, 0.62, 3); cac(210, 0.8, 4); cac(395, 0.55, 5); cac(560, 0.85, 7); cac(760, 0.66, 9); for (const [x, n] of [[20, 2], [140, 3], [300, 4], [470, 5], [640, 6], [840, 7]]) at(x, q => pw33Art(v, sp('aga' + (n & 1), 60, 50, 30, 42, cc => (n & 1 ? A.agave : A.shrub)(cc, 24, n)), q, G0 + 1, 0.8)); at(120, q => pw33Art(v, sp('sig', 64, 92, 32, 86, cc => A.sign(cc, 'WASH')), q, G0 + 1, 0.55)); at(690, q => pw33Art(v, sp('sig2', 64, 92, 32, 86, cc => A.sign(cc, 'WET?')), q, G0 + 1, 0.55));
      // the wash
      c.fillStyle = '#a8542f'; c.fillRect(0, G0, v.W, v.H); c.fillStyle = '#eeb27a'; c.fillRect(0, G0 - 1, v.W, 5); c.fillStyle = '#7f3a28'; for (let i = Math.floor(X / 30); i * 30 < X + v.W + 30; i++) { const h = (i % 30 + 30) % 30; v.rr(i * 30 - X, G0 + 10 + v.rand(h) * 14, 18, 5, 2); c.fill(); }
      // the gate Bo kicks to pieces, the bumps they hop over
      const hero = 176, gate = 500, d = gate - X - hero; if (d > 22) at(gate, q => pw33Art(v, sp('gate', 120, 180, 60, 172, cc => A.gate(cc, 30, 120)), q, G0 + 1, 0.42)); else if (d > -90) { const u = (22 - d) / 112; for (let i = 0; i < 9; i++) { c.fillStyle = i & 1 ? '#e2574c' : '#fff6e4'; c.save(); c.translate(hero + 22 + (i % 3) * 20 * u + 30 * u, G0 - 40 + i * 4 - Math.sin(u * 3.1) * (14 + i * 4) + u * u * 34); c.rotate(u * 7 + i); c.fillRect(-7, -2.5, 14, 5); c.restore(); } }
      for (const x of [330, 740]) at(x, q => { c.fillStyle = '#c4683c'; v.rr(q - 22, G0 - 13, 44, 16, 3); c.fill(); c.fillStyle = '#eeb27a'; c.fillRect(q - 23, G0 - 14, 46, 4); });
      const hop = x => v.hop(v.seg(X + x, 330 - 52, 330 + 40), 24) + v.hop(v.seg(X + x, 740 - 52, 740 + 40), 24), run = x => Math.abs(Math.sin((X + x) * 0.09)) * -2.2, kick = d > 4 && d < 44;
      for (const [id, x, y] of [[0, 146, G0 + hop(146) + run(146)], [1, hero, G0 + hop(hero) + run(hero)]]) { v.hero(id, x, y, { s: 0.7, face: 1, mood: id && kick ? 'grit' : 'wow', rot: 0.1 }); }
      if (kick) { v.line(hero + 4, G0 - 8, hero + 20, G0 - 11, '#3f8f4c', 4); v.fillCircle(hero + 21, G0 - 11, 3.4, '#5b3a24'); } v.line(152, G0 - 9 + hop(146), 160, G0 - 14 + hop(146), '#f2d79a', 2);
      // the flood: its body, the van on top, the breaking front
      const sway = Math.sin(t * Math.PI) * 6, fx = 74 + sway, wv = x => G0 - 62 - Math.exp(-(fx - x) / 60) * 20 + Math.sin(x * 0.07 + t * Math.PI * 4) * 2; const w = c.createLinearGradient(0, 60, 0, G0 + 4); w.addColorStop(0, '#8fc0ba'); w.addColorStop(0.35, '#4d868d'); w.addColorStop(1, '#1c4058');
      pw33Art(v, sp('goat', 80, 80, 36, 74, A.goat), 8, wv(8) + 6 + Math.sin(t * Math.PI * 2) * 3, 0.5); pw33Art(v, sp('van', 200, 140, 100, 126, A.van), 40, wv(40) + 9 + Math.sin(t * Math.PI * 2 + 1) * 3, 0.46, -0.1 + Math.sin(t * Math.PI * 2) * 0.08);
      c.fillStyle = w; c.beginPath(); c.moveTo(0, G0 + 2); for (let x = 0; x <= fx; x += 6) c.lineTo(x, wv(x)); c.quadraticCurveTo(fx + 24, G0 - 78, fx + 20, G0 - 52); c.quadraticCurveTo(fx + 2, G0 - 58, fx - 2, G0 - 30); c.quadraticCurveTo(fx - 2, G0 - 8, fx + 14, G0 + 2); c.fill(); c.strokeStyle = 'rgba(220,244,236,0.5)'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(fx - 8 - i * 10, G0); c.quadraticCurveTo(fx - 16 - i * 9, G0 - 34, fx - 10 - i * 8, G0 - 66); c.stroke(); } c.strokeStyle = '#f6f1e2'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= fx; x += 6) c.lineTo(x, wv(x)); c.stroke();
      for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 0.5) % 1, a = -1.9 + u * 2.6; pw33Art(v, FLOOD.puff(i & 3), fx + 4 + Math.cos(a) * 18 - (i % 3) * 5, G0 - 66 + Math.sin(a) * 14, 0.12 + 0.12 * Math.sin(u * 3.14), t * 2 + i); } for (let i = 0; i < 9; i++) { const u = (i / 9 + t) % 1; pw33Art(v, FLOOD.puff(i & 3), fx - 14 + u * 36, G0 - 3 - Math.sin(u * 3.14) * 12, 0.08 + 0.12 * Math.sin(u * 3.14), t * 3 + i); } for (let i = 0; i < 12; i++) { const u = (t * 1.5 + v.rand(i)) % 1; v.fillCircle(fx + 18 + u * 46, G0 - 40 - v.rand(i + 4) * 34 - Math.sin(u * 3.1) * 16 + u * u * 40, 1 + v.rand(i + 8) * 1.6, '#ffffff'); }
      pw33Rain(v, t, 34, 4, 'rgba(226,238,246,0.5)');
    },
  });
}
// ----- END 33-2 Flash Flood Climb -----

// ----- BEGIN 33-3 Blizzard Whiteout -----
// The sled run: the two of them race down the mountain in front of an avalanche with the yeti surfing on it; a hop over
// a crevasse, a flare that melts the ice curtain, a pick through the barrier.
{
  const sp = (k, w, h, ox, oy, f) => artSprite('pw33' + k, w, h, ox, oy, f), A = () => BLIZ.art;
  const yeti = () => sp('yeti', 320, 420, 160, 300, c => {
    const a = A(); for (const [x, r] of [[66, 2.4], [-70, -2.5]]) { c.save(); c.translate(x, -190); c.rotate(-r); a.yUp(c); c.translate(0, 74); c.rotate(r * 0.2); a.yLow(c); c.restore(); }
    a.yBody(c); c.save(); c.translate(-2, -206); a.yHead(c); for (const e of [-1, 1]) { const X = -12 + e * 19; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(X, -60, 11, 12, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffd447'; c.beginPath(); c.arc(X + 3, -58, 7, 0, 6.3); c.fill(); c.fillStyle = '#1c2440'; c.beginPath(); c.arc(X + 4, -58, 4, 0, 6.3); c.fill(); c.strokeStyle = '#eef5ff'; c.lineWidth = 9; c.beginPath(); c.moveTo(X - 13, -73 - (e < 0 ? 5 : -2)); c.lineTo(X + 13, -73 - (e < 0 ? -2 : 5)); c.stroke(); }
    c.fillStyle = '#22325c'; c.beginPath(); c.ellipse(-10, -20, 26, 19, 0, 0, 6.3); c.fill(); c.fillStyle = '#ff9db0'; c.beginPath(); c.ellipse(-10, -9, 14, 7, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; for (const x of [-26, 0]) { c.beginPath(); c.moveTo(x, -35); c.lineTo(x + 11, -35); c.lineTo(x + 5, -22); c.fill(); } c.restore();
  });
  definePreview('Blizzard Whiteout', {
    blurb: 'Roped together through a blizzard: light the way, break the ice, outrun an avalanche on a sled.',
    loop: 6, still: 1.05,
    draw(v, t) {
      const c = v.ctx, X = t * 150, at = x => 96 + (x - X) * 0.17 + Math.sin(x / 50) * 2, g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#1d2f66'); g.addColorStop(0.55, '#4d6db4'); g.addColorStop(1, '#a9c0e6'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      // the mountains and firs behind
      for (let l = 0; l < 2; l++) for (let k = -1; k < 5; k++) { const w = 100 + l * 10, x = k * w - (X * (0.08 + l * 0.1)) % w, h = 56 + v.rand(k + 9 + l * 7) * 22 - l * 12, y = 128 + l * 12; c.fillStyle = l ? '#5f7fc0' : '#46639f'; c.beginPath(); c.moveTo(x - 66, y); c.lineTo(x, y - h); c.lineTo(x + 66, y); c.fill(); c.fillStyle = l ? '#c8d8f2' : '#9db4dc'; c.beginPath(); c.moveTo(x - 22, y - h * 0.66); c.lineTo(x, y - h); c.lineTo(x + 22, y - h * 0.66); c.lineTo(x + 9, y - h * 0.58); c.lineTo(x, y - h * 0.7); c.lineTo(x - 9, y - h * 0.56); c.fill(); }
      const fir = (x, y, s) => { for (let i = 0; i < 3; i++) { const w = (15 - i * 3.6) * s, Y = y - i * 9 * s; c.fillStyle = '#255068'; c.beginPath(); c.moveTo(x - w, Y); c.lineTo(x, Y - 16 * s); c.lineTo(x + w, Y); c.fill(); c.fillStyle = '#eaf3ff'; c.beginPath(); c.moveTo(x - w * 0.62, Y - 6 * s); c.lineTo(x, Y - 16 * s); c.lineTo(x + w * 0.62, Y - 6 * s); c.lineTo(x + w * 0.2, Y - 8 * s); c.lineTo(x - w * 0.2, Y - 5 * s); c.fill(); } };
      for (let k = Math.floor((X - 30) / 74); k * 74 < X + 350; k++) { const x = k * 74 + v.rand(k) * 30; fir(x - X, at(x) + 3, 1 + v.rand(k + 5) * 0.8); }
      // the slope, with a crevasse, an ice curtain and a barrier in it
      const gap = [390, 438], cur = 610, bar = 800, in6 = x => x - X; c.fillStyle = '#1c3a7a'; c.fillRect(in6(gap[0]) - 2, at(gap[0]) + 8, gap[1] - gap[0] + 4, v.H); for (const [a, b] of [[X - 20, gap[0]], [gap[1], X + 360]]) { if (b < X - 20 || a > X + 360) continue; c.fillStyle = '#7f9fd4'; c.beginPath(); c.moveTo(in6(a), v.H); for (let x = a; x <= b; x += 8) c.lineTo(in6(x), at(x)); c.lineTo(in6(b), at(b)); c.lineTo(in6(b), v.H); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); for (let x = a; x <= b; x += 8) c.lineTo(in6(x), at(x) + 2); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.14)'; for (let k = Math.floor(a / 40); k * 40 < b; k++) if (k * 40 > a) c.fillRect(in6(k * 40), at(k * 40) + 18 + v.rand(k) * 40, 18, 5); }
      if (cur - X > -30) { const x = in6(cur), y = at(cur); c.fillStyle = '#a8623c'; c.fillRect(x - 20, y - 56, 4, 58); c.fillRect(x + 16, y - 56, 4, 58); c.fillStyle = '#f4f9ff'; v.rr(x - 25, y - 62, 50, 8, 4); c.fill(); if (cur - X > 172) for (let k = 0; k < 6; k++) { c.fillStyle = k & 1 ? '#bfe6ff' : '#8fcaf4'; c.beginPath(); c.moveTo(x - 16 + k * 5.4, y - 54); c.lineTo(x - 10 + k * 5.4, y - 54); c.lineTo(x - 13 + k * 5.4, y - 8 - (k % 3) * 6); c.fill(); } else if (cur - X > 110) v.puff(x, y - 30, (172 - cur + X) / 62); }
      if (bar - X > 124) { const x = in6(bar), y = at(bar); c.fillStyle = '#c0793f'; for (let k = 0; k < 3; k++) { v.rr(x - 15, y - 12 - k * 10, 32, 8, 2); c.fill(); } c.fillStyle = '#6fb4ea'; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x - 5, y - 40); c.lineTo(x + 2, y - 6); c.lineTo(x + 10, y - 32); c.lineTo(x + 17, y); c.fill(); }
      // the sled and its riders
      const sx = 112, hop = v.hop(v.seg(X + sx, gap[0] - 20, gap[1] + 26), 34) + v.hop(v.seg(t, 5.45, 5.95), 10), sy = at(X + sx) + hop, tilt = 0.17 + (hop < -1 ? -0.24 + v.seg(X + sx, gap[0] - 20, gap[1] + 26) * 0.3 : 0), sw = v.seg(X + sx, bar - 60, bar - 10); c.save(); c.translate(sx, sy); c.rotate(tilt); pw33Art(v, sp('sled', 170, 90, 76, 64, cc => A().sled(cc)), 0, 0, 0.62); pw33Chaser(v, 0, -13, -12, { s: 0.62, mood: hop < -8 ? 'joy' : 'happy' }); pw33Chaser(v, 1, 10, -12, { s: 0.62, mood: sw > 0 && sw < 1 ? 'grit' : 'happy' }); BLIZ.pick(c, 21, -20, sw > 0 && sw < 1 ? -0.8 + sw * 2.6 : -0.4, 0.7); c.restore();
      const fl = v.seg(X + sx, cur - 190, cur - 60); if (fl > 0 && fl < 1) { const x = v.lerp(sx, sx + 80, fl), y = sy - 26 - Math.sin(fl * 3.14) * 10; v.fillCircle(x, y, 7, 'rgba(255,170,80,0.45)'); v.fillCircle(x, y, 3.4, '#fff0b0'); } if (X + sx > bar - 14 && X + sx < bar + 60) for (let k = 0; k < 9; k++) { const u = (X + sx - bar + 14) / 74; c.fillStyle = k & 1 ? '#c0793f' : '#bfe6ff'; c.fillRect(sx + 20 + (k - 2) * 13 * u, sy - 20 - (k % 4) * 12 * Math.sin(u * 3) + u * u * 40, 5, 4); }
      // the avalanche, the yeti on top
      pw33Art(v, yeti(), 34, 92 + Math.sin(t * 5) * 3, 0.25, 0.16 + Math.sin(t * 3) * 0.08); for (let k = 0; k < 15; k++) { const u = (k / 15 + t * 0.5) % 1, a = -1.1 + u * 2.4, x = 14 + Math.cos(a) * 44 - (k % 3) * 16, y = 104 + Math.sin(a) * 44; pw33Art(v, BLIZ.billow(k % 4), x, y, 0.18 + (k % 4) * 0.04, Math.sin(t * 3 + k) * 0.4); } for (let k = 0; k < 7; k++) { const u = (t * 1.3 + k / 7) % 1; v.fillCircle(50 + u * 46, 118 - Math.sin(u * 3.1) * (16 + k * 3) + u * 8, 2.6 - u, '#ffffff'); }
      for (let i = 0; i < 46; i++) { const x = ((v.rand(i) * 400 - t * (150 + v.rand(i + 4) * 90)) % 400 + 400) % 400 - 40, y = (v.rand(i + 9) * v.H + t * 40) % v.H; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.8 + v.rand(i + 5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y - 1.6); c.stroke(); }
    },
  });
}
// ----- END 33-3 Blizzard Whiteout -----

// ----- BEGIN 33-4 Twister Tag -----
// Miller's farm under a golden storm. Bo in the bathtub is a small twister; Pip on the barn door grows from grade to grade
// as the hay, the cows and at last the whole barn go up, then swallows Bo, who comes out of the top.
{
  const Z = 0.4, thing = [['hay', 250, 330, 0.5], ['cow', 330, 370, 0.8], ['pig', 300, 410, 1], ['cow', 410, 330, 1.25, 1], ['tractor', 470, 390, 1.6], ['barn', 520, 285, 2.15], ['silo', 660, 275, 2.35], ['hay', 700, 400, 9], ['cow', 90, 410, 9, 2], ['tree', 60, 270, 9, 0], ['windmill', 160, 262, 9], ['tree', 770, 270, 9, 3]];
  definePreview('Twister Tag', {
    blurb: 'You ARE the tornado! Pick up cows, tractors and whole barns to grow, then swallow the other twister.',
    loop: 6, still: 3.1,
    draw(v, t) {
      const c = v.ctx, e = v.ease, S = TAG.places[0].sky; v.game(() => {
        c.save(); c.scale(Z, Z); const g = c.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, '#46545a'); g.addColorStop(0.6, '#b89a68'); g.addColorStop(1, '#ffe0a0'); c.fillStyle = g; c.fillRect(0, 0, 800, 240);
        c.restore(); v.pic('tt-land', [560, 285, 1370, 700], q => TAG.land(q, 0), -224, -27, Z);
        c.save(); c.scale(Z, Z); const cl = softPuff('rgba(57,70,78,0.95)'); for (let i = 0; i < 9; i++) { const x = ((i * 120 + t * 30) % 1000) - 110; c.drawImage(cl, x - 130, -90 + 24 * Math.sin(i * 2.1), 260, 170); }
        for (let i = 0; i < 16; i++) Brush.bush(c, i * 54 + 10, 243, 26 + 10 * Math.sin(i * 3), { leaf: '#6f7d44' }, i);
        // where the two are: Pip sweeps in from the left and grows, Bo runs, turns, and is caught at 4 s
        const px = v.lerp(150, 620, e.inOut(v.seg(t, 0.2, 3.9))), py = 372 + 26 * Math.sin(t * 2), m = 6 + 26 * v.seg(t, 0.4, 1.4) + 60 * v.seg(t, 1.5, 2.3) + 150 * v.seg(t, 2.2, 3), q = Math.sqrt(m) * (1 - v.seg(t, 5.6, 6) * 0.6), bx = 650 + 60 * Math.sin(t * 1.7) + 30 * v.seg(t, 3, 4), by = 390 + 14 * Math.cos(t * 2), ate = t > 4;
        const tw = (id, x, y, k) => ({ x, y, h: 120 + k * 11, o: { foot: 22 + k * 5, top: 70 + k * 10, lean: id ? -10 : 18, snake: 9, seed: id * 2, pal: ['pip', 'bo'][id], spin: 0.85 } }), A = tw(0, px, py, q), B = tw(1, bx, by, 3.4 * (1 - v.seg(t, 3.8, 4)));
        const list = []; for (const [k, x, y, at, w] of thing) { const u = v.seg(t, at, at + 0.7); if (u <= 0) { list.push([y, () => TAG.draw(k, x + (at < 9 && t > at - 0.4 ? Math.sin(t * 60) * 2 : 0), y, { v: w || 0, s: 0.92 })]); continue; } const f = FUNNEL.at(0.2 + ((x * 7) % 10) / 16, A.x, A.y, A.h, t, A.o), a = t * 4.4 + x, R = f.r + 14, X = v.lerp(x, f.x + Math.cos(a) * R, u), Y = v.lerp(y, f.y + Math.sin(a) * R * 0.3, u); list.push([Math.sin(a) > 0 ? A.y + 1 : A.y - 1, () => TAG.draw(k, X, Y + 14, { v: w || 0, s: v.lerp(0.92, TAG.K[k].need > 2 ? 0.45 : 0.66, u), rot: a * 0.8 })]); }
        const funnel = (id, T, w) => { const at = FUNNEL.at(1, T.x, T.y, T.h, t, T.o); c.fillStyle = 'rgba(14,12,30,0.3)'; c.beginPath(); c.ellipse(T.x, T.y + 3, T.o.foot * 0.9, T.o.foot * 0.36, 0, 0, 6.283); c.fill(); const sk = { col: 'rgba(196,160,104,0.95)', n: 10 }; FUNNEL.skirt(T.x, T.y, T.o.foot * 0.9, t, sk); FUNNEL.bits(T.x, T.y, T.h, t, Object.assign({ front: false, n: 14 }, T.o)); FUNNEL.draw(T.x, T.y, T.h, t, Object.assign({ mouth: true }, T.o)); FUNNEL.skirt(T.x, T.y, T.o.foot * 0.9, t, Object.assign({ front: true }, sk)); FUNNEL.bits(T.x, T.y, T.h, t, Object.assign({ front: true, n: 14 }, T.o));
          c.save(); c.translate(at.x, at.y + 5); c.scale(1.9, 1.9); TAG.ride(id, t, { cheer: w, hero: (x, y, p) => v.hero(id, x, y, { s: 1.11, face: id ? -1 : 1, mood: w ? 'joy' : id ? 'scared' : t > 2.9 ? 'fierce' : 'happy', pose: p.pose || '', hands: p.hands, vx: 0, air: false, shadow: false }) }); c.restore(); };
        list.push([A.y, () => funnel(0, A, ate)]); if (!ate) list.push([B.y, () => funnel(1, B, false)]); list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
        if (ate) { const u = v.seg(t, 4, 4.9), at = FUNNEL.at(0.1 + u * 0.9, A.x, A.y, A.h, t, A.o), a = t * 11, w = Math.max(0, t - 4.9), X = u < 1 ? at.x + Math.cos(a) * (at.r + 12) : at.x - 60 - w * 170, Y = u < 1 ? at.y + Math.sin(a) * 14 : at.y - 40 * Math.sin(Math.min(1, w * 2) * 1.57) + w * w * 120; c.save(); c.translate(X, Y); c.scale(1.7, 1.7); v.hero(1, 0, 0, { s: 1.11, rot: a, mood: 'dizzy', shadow: false, vx: 0, air: true }); c.restore(); }
        c.restore();
        const gr = m < 15 ? 0 : m < 42 ? 1 : m < 84 ? 2 : m < 140 ? 3 : 4; if (!ate) v.label('F' + gr, A.x * Z, (A.y + 34) * Z, 11, '#ff7a4a'); if (!ate) v.label('F1', B.x * Z, (B.y + 30) * Z, 10, '#6aa4ff');
      });
      if (t > 4 && t < 5.3) v.label('GULP!', 222, 52 - v.seg(t, 4, 5.3) * 12, 20, '#ff7a4a');
    },
  });
}
// ----- END 33-4 Twister Tag -----
