/* Pip & Bo - Level previews for World 36 Movie Studio. Helpers are prefixed pw36. Each level's preview sits between
   its own BEGIN/END lines. */
'use strict';

// shared: the backlot sky, a clapperboard, Director Bellow, and each level's outfit (small: helmet, cap, suit, cape)
const pw36TAU = Math.PI * 2;
const pw36Sky = (v, o = {}) => {
  const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H);
  if (o.night) { g.addColorStop(0, '#141838'); g.addColorStop(1, '#3a3a6a'); }
  else if (o.dusk) { g.addColorStop(0, '#ff9a6a'); g.addColorStop(1, '#ffd8a8'); }
  else { g.addColorStop(0, '#7ab8ff'); g.addColorStop(1, '#d8eeff'); }
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  if (o.night) { for (let k = 0; k < 24; k++) { c.fillStyle = 'rgba(255,255,240,' + (0.3 + 0.4 * Math.abs(Math.sin(v.t + k))) + ')'; c.fillRect(v.rand(k) * v.W, v.rand(k + 30) * 70, 1.2, 1.2); } }
  else if (!o.plain) { // a soft cloud or two
    for (let k = 0; k < 2; k++) { const cx = ((k * 180 + 60 - v.t * 3) % 400 + 400) % 400 - 40, cy = 18 + k * 14;
      c.fillStyle = o.dusk ? 'rgba(255,236,210,0.7)' : 'rgba(255,255,255,0.8)'; v.circle(cx, cy, 7); c.fill(); v.circle(cx + 9, cy - 3, 9); c.fill(); v.circle(cx + 19, cy, 7); c.fill(); c.fillRect(cx, cy, 19, 5); }
  }
};
// the soundstages far behind (big numbered sheds with a lit side, ribs, a door and a roof lamp)
const pw36Stages = (v, base, scroll) => {
  const c = v.ctx;
  for (let k = -1; k < 6; k++) {
    const x = k * 70 - (scroll * 0.2) % 70;
    c.fillStyle = '#c8c0b0'; c.fillRect(x, base - 46, 62, 46);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, base - 46, 3, 46);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 56, base - 46, 6, 46);
    c.fillStyle = 'rgba(120,100,80,0.18)'; for (let r = 10; r < 62; r += 10) c.fillRect(x + r, base - 46, 1, 46);
    c.fillStyle = '#8a7a6a'; c.fillRect(x + 8, base - 16, 14, 16); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 8, base - 16, 14, 2);
    c.fillStyle = '#a89a8a'; c.beginPath(); c.moveTo(x - 2, base - 46); c.quadraticCurveTo(x + 31, base - 62, x + 64, base - 46); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(x - 2, base - 46); c.quadraticCurveTo(x + 31, base - 62, x + 64, base - 46); c.quadraticCurveTo(x + 31, base - 58, x - 2, base - 46); c.fill();
    c.fillStyle = '#f6efdf'; v.circle(x + 31, base - 30, 7); c.fill(); c.strokeStyle = '#8a7a6a'; c.lineWidth = 1; c.stroke();
    v.text(String(3 + ((k + Math.floor(scroll * 0.2 / 70)) % 9 + 9) % 9), x + 31, base - 29.5, 9, '#7a6a5a', 'center');
    c.fillStyle = '#ffe9a8'; c.fillRect(x + 28, base - 18, 6, 2);
  }
};
const pw36Clapper = (v, x, y, s, open) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2a2a34'; c.fillRect(-14, -6, 28, 18);
  c.fillStyle = '#ffffff'; c.fillRect(-12, -2, 24, 2); c.fillRect(-12, 4, 24, 2);
  c.save(); c.translate(-14, -6); c.rotate(-open * 0.5);
  c.fillStyle = '#2a2a34'; c.fillRect(0, -6, 28, 6);
  c.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(3 + k * 7, -6); c.lineTo(7 + k * 7, -6); c.lineTo(4 + k * 7, 0); c.lineTo(0 + k * 7, 0); c.fill(); }
  c.restore(); c.restore();
};
const pw36Bellow = (v, x, y, s, shout) => {
  const c = v.ctx;
  c.fillStyle = '#e8c0a0'; v.circle(x, y - 10 * s, 8 * s); c.fill();
  c.fillStyle = '#3a3a5a'; c.beginPath(); c.ellipse(x, y - 4 * s, 9 * s, 7 * s, 0, 0, pw36TAU); c.fill();
  c.fillStyle = '#c8323a'; c.beginPath(); c.ellipse(x - 1 * s, y - 17 * s, 9 * s, 3 * s, -0.2, 0, pw36TAU); c.fill();
  c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(x + 6 * s, y - 11 * s); c.lineTo(x + 18 * s, y - 17 * s); c.lineTo(x + 18 * s, y - 3 * s); c.closePath(); c.fill();
  if (shout) v.label(shout, x - 22 * s, y - 24 * s, 9, '#ffffff');
};
// Pip or Bo in the level's outfit: 'stunt' (helmet + goggles), 'crew' (peaked cap), 'agent' (sunglasses + tie), 'show' (cape + visor)
const pw36Hero = (v, id, x, y, look, o = {}) => {
  const c = v.ctx, s = o.s || 0.6, face = o.face || 1, rot = o.rot || 0;
  if (look === 'show') {
    c.save(); c.translate(x, y - 13 * s); c.rotate(rot);
    c.fillStyle = id === 0 ? '#7a1a8a' : '#1a7a6a';
    c.beginPath(); c.moveTo(-6 * s, -10 * s); c.lineTo(6 * s, -10 * s); c.lineTo(-face * 20 * s, 10 * s + Math.sin(v.t * 9) * 2); c.closePath(); c.fill();
    c.restore();
  }
  v.hero(id, x, y, o);
  c.save(); c.translate(x, y - 13 * s); c.rotate(rot);
  const top = -15 * s;
  if (look === 'stunt' || look === 'show') {
    c.fillStyle = id === 0 ? '#d8dce4' : '#ffd23a'; c.beginPath(); c.arc(0, top + 6 * s, 12 * s, Math.PI, pw36TAU); c.fill();
    c.fillStyle = id === 0 ? '#e8322a' : '#2a6ae8'; c.fillRect(-1.5 * s, top - 6 * s, 3 * s, 12 * s);
    if (look === 'stunt') { c.fillStyle = id === 0 ? '#ffd68c' : '#9fd8ff'; v.circle(-4 * s + face * 2 * s, top + 2 * s, 2.5 * s); c.fill(); v.circle(4 * s + face * 2 * s, top + 2 * s, 2.5 * s); c.fill(); }
    else { c.fillStyle = id === 0 ? 'rgba(255,200,120,0.35)' : 'rgba(150,230,255,0.35)'; c.fillRect(-9 * s, top + 4 * s, 18 * s, 5 * s); }
  } else if (look === 'crew') {
    c.fillStyle = id === 0 ? '#5a1a1a' : '#1a2a5a'; c.beginPath(); c.arc(0, top + 6 * s, 11 * s, Math.PI, pw36TAU); c.fill();
    c.fillRect(face > 0 ? 0 : -16 * s, top + 4 * s, 16 * s, 3 * s);
    c.fillStyle = '#ffd23a'; c.fillRect(-2 * s, top - 2 * s, 4 * s, 3 * s);
  }
  // Pip's sprout and Bo's ears poke out through the helmet or cap
  if (look !== 'agent') {
    if (id === 0) { c.strokeStyle = '#3f8f5c'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(0, top - 5 * s); c.lineTo(1 * s, top - 10 * s); c.stroke(); c.fillStyle = '#5cc27f'; c.beginPath(); c.ellipse(4 * s, top - 12 * s, 5 * s, 2.5 * s, -0.5, 0, pw36TAU); c.fill(); }
    else if (look !== 'crew') { c.fillStyle = '#5b95ff'; c.strokeStyle = '#2f5fc4'; c.lineWidth = 1.2 * s; v.circle(-10 * s, top - 1 * s, 4 * s); c.fill(); c.stroke(); v.circle(10 * s, top - 1 * s, 4 * s); c.fill(); c.stroke(); }
  }
  if (look === 'agent') {
    c.fillStyle = '#0a0a10'; c.fillRect(-9 * s + face * s, top + 8 * s, 18 * s, 4 * s);
    c.fillStyle = id === 0 ? '#e8322a' : '#2a6ae8'; c.fillRect(-1.5 * s, top + 22 * s, 3 * s, 6 * s);
  }
  c.restore();
};
const pw36Prop = (v, x, y) => { const c = v.ctx; c.fillStyle = '#ffd23a'; c.fillRect(x - 9, y - 4, 18, 8); v.text('PROP', x, y + 0.5, 5, '#2a2a34', 'center'); };
const pw36Real = (v, x, y, w) => { const c = v.ctx; for (let k = 0; k < w; k += 6) { c.fillStyle = (k / 6) % 2 ? '#ffffff' : '#e8322a'; c.fillRect(x + k, y, 6, 4); } };

// ----- BEGIN 36-1 Car Chase, Take One -----
// Two cars after the magpies' laundry van: out through the wall of the studio, through the china on the first floor of a
// store, squeezing the van on the hill, over the roofs at night, and out of the screen of the cinema.
{
  const Z = 0.36, INKY = '#2c1620';
  const car = (v, id, x, y, o = {}) => { const c = v.ctx, w = v.t * 22 % 6.283, b = o.air ? 0 : Math.sin(v.t * 31 + id * 2) * 1.2; if (!o.air) { c.fillStyle = 'rgba(20,10,34,0.3)'; c.beginPath(); c.ellipse(x + 6, y, 112, 14, 0, 0, 6.3); c.fill(); } c.save(); c.translate(x, y); c.rotate(o.rot || 0); const s = o.s || 1; c.scale(o.flip ? -s : s, s); for (const q of [-50, 66]) { c.fillStyle = '#17131f'; v.circle(q, -22, 17); c.fill(); } c.save(); c.translate(0, b); FILM.put('carB' + id, 0, 0); v.hero(id, o.up ? 0 : -8, o.up ? -76 : -41, { s: 2, face: 1, air: !!o.up, hands: o.up ? [[-13, -30], [14, -31]] : [[13, -14], [21, -17]], mood: o.mood || 'fierce', shadow: false }); FILM.put('carF' + id, 0, 0); c.restore(); for (const q of [-58, 58]) FILM.put('cwheel', q, -19, { rot: w }); c.restore(); };
  const van = (v, x, y, k, rot = 0) => { const c = v.ctx; c.fillStyle = 'rgba(20,10,34,0.3)'; c.beginPath(); c.ellipse(x + 8, y, 150, 16, 0, 0, 6.3); c.fill(); c.save(); c.translate(x, y); c.rotate(rot); FILM.put('vanS', 0, 0); if (k < 3) FILM.put('vanB', 0, 0, k === 2 ? { sy: 0.72 } : {}); FILM.put('idol', -34, -36); FILM.put('mag0', 86, -78); FILM.put('vanF' + k, 0, 0); FILM.put(Math.sin(v.t * 14) > 0 ? 'mag1a' : 'mag1b', k ? -122 : -150, -96 + Math.sin(v.t * 11) * 3, { flip: true }); for (const q of [-82, 86]) FILM.put('cwheel', q, -22, { rot: v.t * 20 % 6.283, s: 1.2 }); c.restore(); };
  const road = (c, y, h, col, edge, off, dash) => { c.fillStyle = col; c.fillRect(-10, y, 910, h); c.fillStyle = edge; c.fillRect(-10, y - 6, 910, 8); c.fillRect(-10, y + h, 910, 12); c.fillStyle = dash; for (let i = -1; i < 7; i++) c.fillRect(i * 170 - off % 170, y + h * 0.48, 84, 8); };
  const spray = (v, x, y, u, n, sp, draw) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = v.rand(i) * 6.28, r = (0.3 + v.rand(i + 40)) * sp * u; ctx.save(); ctx.translate(x + Math.cos(a) * r - u * 120, y + Math.sin(a) * r * 0.7 + 240 * u * u - 90 * u); ctx.rotate(a + u * 9); ctx.globalAlpha = 1 - u * u; draw(i); ctx.restore(); } };
  const chip = cols => i => { ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = INKY; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-15, -9); ctx.lineTo(17, -6); ctx.lineTo(8, 14); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const stars = (v, l) => { for (const [x, y] of l) { ctx.save(); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * Math.abs(Math.cos(v.t * 3 + x)), 1); FILM.star(ctx, '#7a4410', null, 23); FILM.star(ctx, '#ffd447', null, 18.5); ctx.restore(); } };
  definePreview('Car Chase, Take One', {
    blurb: 'Your own car each: chase the reel robbers out of the studio, through a store and over the roofs, and squeeze their van between you.',
    loop: 9.6, still: 1.05,
    draw(v, t) {
      FILM.scenes(); FILM.chaseScenes(); const c = v.ctx, seg = v.seg, k = t < 2.4 ? 0 : t < 4.6 ? 1 : t < 7.2 ? 2 : 3;
      v.scene(k === 0 ? 'w36hill' : 'w36roof', t * (k ? 30 : 60), { y: k ? 0 : 6 }); v.game(() => {
        c.save(); c.scale(Z, Z); c.lineCap = c.lineJoin = 'round';
        if (k === 0) {   // out of the studio, into the street
          const off = t * 560, hit = seg(t, 0.7, 1.7), wx = 440 - (t - 0.7) * 560; for (let i = 0; i < 7; i++) { const x = 760 + i * 262 - off * 0.94; if (x > -160 && x < 1060) FILM.put('lady' + (i * 5 + 1) % 6, x, 268); } road(c, 262, 160, '#6f6c82', '#f4ead8', off, 'rgba(255,236,190,0.8)'); c.fillStyle = '#d8c8c0'; c.fillRect(-10, 432, 910, 80);
          if (wx > -700) { c.fillStyle = '#3a2c40'; c.fillRect(-10, 0, wx - 20, 258); blitSprite(MODES.takeone.cloth(), wx - 1650, -290); c.fillStyle = '#5c4038'; c.fillRect(-10, 434, wx + 30, 70); c.save(); c.transform(92 / 240, 172 / 240, 0, 1, wx - 46, 256); if (hit) { c.beginPath(); c.rect(-20, -600, 280, 660); for (const u of [74, 176]) { const m = [-64, 4, -60, -40, -76, -46, -54, -66, -30, -70, -34, -110, -10, -128, 14, -112, 24, -76, 44, -90, 40, -60, 66, -50, 58, -26, 70, 0]; for (let i = m.length - 2; i >= 0; i -= 2) c[i === m.length - 2 ? 'moveTo' : 'lineTo'](u + m[i], m[i + 1]); c.closePath(); } c.clip('evenodd'); } c.fillStyle = '#b8644a'; c.fillRect(0, -600, 240, 600); for (let r = 0; r < 28; r++) for (let q = 0; q < 6; q++) { c.fillStyle = (r * 3 + q * 5) % 4 ? 'rgba(60,14,14,0.16)' : 'rgba(255,220,190,0.2)'; c.fillRect(q * 42 - (r & 1) * 21, -20 - r * 20, 38, 16); } FILM.word(c, 'STAGE', 120, -220, 58, '#fff2d8', '#4a1c14', 9); FILM.word(c, '7', 120, -110, 110, '#ffd447', '#4a1c14', 11); c.restore(); }
          van(v, 690, 372, 0); const hop = Math.sin(seg(t, 1.35, 2) * 3.14) * 70; car(v, 0, 336 + Math.sin(t) * 10, 318 - hop, { air: hop > 3, rot: hop ? -0.1 : 0 }); car(v, 1, 226, 406 - hop * 0.7, { s: 1.08, air: hop > 3, rot: hop ? -0.08 : 0 }); spray(v, 420, 330, hit, 34, 420, chip(['#c85a40', '#e0b48a', '#fff4dc', '#5ab0dc', '#a84a34'])); FILM.put('op', 1010 - off * 0.7, 520, { s: 1.6 });
        } else if (k === 1) {   // the store
          const q = t - 2.4, off = q * 520, hit = seg(q, 0.62, 1.7), px = 470 - (q - 0.62) * 520; for (let i = 0; i < 3; i++) { const x = i * 900 - off * 0.94 - 40; if (x < 900) FILM.put('dept' + [0, 1, 2][i], x, 262); } road(c, 262, 170, '#f4e0cc', '#c8644a', off, 'rgba(200,100,74,0.35)'); c.fillStyle = '#c8987c'; c.fillRect(-10, 444, 910, 70); if (!hit) { FILM.put('china1', px, 312); FILM.put('china0', px + 40, 400); } FILM.put('teddy', px + 620, 330); FILM.put('hats', px + 960, 390); van(v, 700, 372, 1); car(v, 0, 330, 318, { mood: hit ? 'joy' : 'fierce' }); car(v, 1, 220, 408, { s: 1.08, mood: hit ? 'wow' : 'fierce' });
          spray(v, 440, 320, hit, 34, 460, i => { TAG.E(c, 0, 0, 16, 16 * Math.abs(Math.cos(t * 9 + i)) + 2, '#fffaf0', '#4a5a8a', 2.6); TAG.E(c, 0, 0, 9, 9 * Math.abs(Math.cos(t * 9 + i)) + 1, null, '#6a8ac8', 2); }); for (let i = 0; i < 5; i++) FILM.put('fan' + i + (Math.sin(t * 9 + i * 2) > 0 ? 'a' : 'b'), 120 + i * 170 - off * 0.2, 500 - Math.abs(Math.sin(t * 8 + i)) * 12, { s: 1.6 });
        } else if (k === 2) {   // from roof to roof, and the squeeze
          const q = t - 4.6, off = q * 560, e = 620 - off * 1, hop = Math.sin(seg(q, 0.35, 1.15) * 3.14) * 140, sq = seg(q, 1.5, 1.9), cr = seg(q, 1.95, 2.6), wall = (a, b, col) => { c.fillStyle = '#5a5080'; c.beginPath(); c.moveTo(a - 40, 262); c.lineTo(b - 40, 262); c.lineTo(b + 40, 440); c.lineTo(a + 40, 440); c.fill(); c.fillStyle = col; c.fillRect(a + 40, 440, b - a, 90); c.fillStyle = '#e0c0b8'; c.fillRect(a - 44, 256, b - a, 12); c.fillRect(a + 34, 434, b - a + 12, 18); for (let x = a + 70; x < b; x += 120) { c.fillStyle = (Math.round((x - a) / 120) * 3) % 4 ? '#2c2850' : '#ffd98a'; c.fillRect(x, 470, 50, 60); } FILM.stripes(c, b - 40, 436, 74, 15); FILM.stripes(c, a + 40, 436, 74, 15); };
          FILM.put('neon0', e + 640, 258); FILM.put('stairhut', e + 980, 258); FILM.put('wtank', e - 330, 258); wall(-300, e, '#6a3a4a'); wall(e + 260, e + 2400, '#4a4678'); const vx = v.lerp(700, 420, v.ease.inOut(sq)) + cr * 240, vh = Math.sin(seg(q, -0.25, 0.4) * 3.14) * 60; const K = cr > 0 ? 3 : 2; const a = 324 - sq * 34 - hop, b = 408 + sq * 12 - hop; car(v, 0, 336 + sq * 70, a, { air: hop > 2, rot: hop ? (q < 0.75 ? -0.2 : 0.16) : 0 }); van(v, vx, 366 - vh, K); car(v, 1, 226 + sq * 150, b, { s: 1.08, air: hop > 2, rot: hop ? (q < 0.75 ? -0.2 : 0.16) : 0 }); stars(v, [0, 1, 2, 3].map(i => [e + 10 + i * 80, 160 - Math.sin(i / 3 * 3.14) * 40]).filter(s => s[0] > 420)); spray(v, 430, 280, cr, 30, 460, chip(['#fffaf0', '#c8ced8', '#ffd447', '#e0523a', '#8ac0d4']));
        } else {   // the cinema: out of the picture
          const q = t - 7.2, u = seg(q, 0.55, 1.1), up = q > 1.25, R = seg(q, 0.55, 0.75); c.fillStyle = '#4a1c34'; c.fillRect(-10, -10, 920, 530); c.save(); c.beginPath(); c.rect(120, 40, 648, 300); c.clip(); blitSprite(MODES.takeone.film2(), 100 - q * 110, -120); if (R) { c.fillStyle = '#241844'; c.strokeStyle = '#fff4e0'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = (i & 1 ? 0.72 : 1.1) * R; c.lineTo(444 + Math.cos(a) * r * 240, 210 + Math.sin(a) * r * 130); } c.closePath(); c.fill(); c.stroke(); } c.restore(); c.strokeStyle = '#f0b83a'; c.lineWidth = 14; c.strokeRect(120, 40, 648, 300); for (let i = 0; i < 18; i++) { c.fillStyle = (i + (t * 7 | 0)) % 3 ? '#fffbe4' : '#a8601c'; v.circle(126 + i * 37.5, 40, 5); c.fill(); } for (const s of [0, 1]) { const x = s ? 890 : -4, d = s ? -1 : 1; c.fillStyle = '#b8302c'; c.strokeStyle = '#5a0f18'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + d * 130, -10); c.quadraticCurveTo(x + d * 120, 190, x + d * 40, 270); c.lineTo(x + d * 80, 430); c.lineTo(x, 430); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#c88a5a'; c.fillRect(-10, 400, 920, 60); c.fillStyle = '#7a3a2c'; c.fillRect(-10, 452, 920, 16);
          if (q < 0.55) { c.globalAlpha = 0.75; car(v, 0, 300 + q * 240, 240 - Math.sin(q * 3) * 60, { s: 0.5, air: 1, rot: -0.2 }); car(v, 1, 220 + q * 240, 262 - Math.sin(q * 3) * 50, { s: 0.5, air: 1, rot: -0.2 }); c.globalAlpha = 1; c.globalCompositeOperation = 'color'; c.fillStyle = '#b8a080'; c.fillRect(126, 46, 636, 288); c.globalCompositeOperation = 'source-over'; } else { const s = 0.6 + u * 0.6, y = 200 + u * u * 240 - Math.sin(u * 3.14) * 90, J = up ? Math.abs(Math.sin(q * 6)) * 3 : 0; car(v, 0, 444 - 60 - u * 150, y, { s, air: u < 1, up, mood: 'joy' }); car(v, 1, 444 + 60 + u * 150, y, { s, air: u < 1, up, mood: 'joy', flip: 1 }); const f = seg(q, 0.9, 1.35); if (f) FILM.put('idol', 444, -60 + f * f * 420 - J * 6, { s: 1.5, rot: (1 - f) * 4 }); } spray(v, 444, 210, seg(q, 0.55, 1.5), 34, 460, chip(['#fff4dc', '#e8dcc4', '#ffd447', '#5fd0b0', '#e0523a']));
          for (let i = 0; i < 10; i++) { const x = i * 100 - 10, y = 486 - (up ? Math.abs(Math.sin(t * 8 + i * 2)) * 14 : 0); c.fillStyle = '#1c0a1e'; v.circle(x, y, 27); c.fill(); c.beginPath(); c.ellipse(x, y + 54, 48, 34, 0, 0, 6.3); c.fill(); if (up && i % 2) { c.strokeStyle = '#1c0a1e'; c.lineWidth = 15; c.beginPath(); c.moveTo(x - 32, y + 40); c.lineTo(x - 48, y - 46); c.moveTo(x + 32, y + 40); c.lineTo(x + 48, y - 46); c.stroke(); } }
        }
        c.restore();
      });
      if (t > 0.75 && t < 1.7) v.label('KA-BLAM!', 160, 32, 18, '#ffe27a'); if (t > 3.1 && t < 4) v.label('Oops!', 170, 34, 15, '#ffffff'); if (t > 6.5 && t < 7.2) v.label('CRUNCH!', 170, 36, 18, '#ffe27a'); if (t > 8.5) v.label('Best picture!', 160, 26, 15, '#ffe27a');
    },
  });
}
// ----- END 36-1 Car Chase, Take One -----

// ----- BEGIN 36-2 Backlot Tram Runaway -----
// The tour tram rolls through a western set. Bo hauls the brake on the front car (sparks), while Pip, ahead on foot,
// pushes a foam cactus off the rails just in time and jumps back aboard as the front car arrives.
{
  definePreview('Backlot Tram Runaway', {
    blurb: 'The studio tram has no brakes! One brakes in short pulls; the other runs ahead and clears the props off the line.',
    loop: 6, still: 2.6,
    draw(v, t) {
      const c = v.ctx, scroll = t * 40;
      pw36Sky(v);
      pw36Stages(v, 110, scroll);
      // saloon fronts
      for (let k = -1; k < 5; k++) { const x = k * 90 - (scroll * 0.6) % 90; c.fillStyle = ['#c8844a', '#a8643a'][((k % 2) + 2) % 2]; c.fillRect(x, 66, 76, 66); c.fillStyle = '#5a3418'; c.fillRect(x + 28, 104, 20, 28); }
      // rails
      c.fillStyle = '#7a6a5a'; c.fillRect(0, 150, v.W, 30);
      c.fillStyle = '#5a4a3a'; for (let k = 0; k < 14; k++) c.fillRect(k * 26 - (scroll % 26), 148, 14, 5);
      c.fillStyle = '#c8ccd6'; c.fillRect(0, 146, v.W, 3);
      // the tram: front at x tx
      const tx = 150 + v.seg(t, 0, 4.4) * 60, brake = t > 0.6 && t < 2.6;
      for (let k = 0; k < 3; k++) {
        const x0 = tx - 52 - k * 56;
        c.fillStyle = '#e8d8b8'; c.fillRect(x0, 124, 50, 20);
        c.fillStyle = k % 2 ? '#e8322a' : '#ffffff'; for (let q = 0; q < 5; q++) { c.fillStyle = q % 2 ? '#e8322a' : '#ffffff'; c.fillRect(x0 + q * 10, 106, 10, 6); }
        c.fillStyle = '#5a5a6a'; c.fillRect(x0 + 2, 112, 3, 12); c.fillRect(x0 + 45, 112, 3, 12);
        c.fillStyle = '#2a2a34'; v.circle(x0 + 10, 146, 4); c.fill(); v.circle(x0 + 40, 146, 4); c.fill();
      }
      if (brake) for (let k = 0; k < 4; k++) v.sparkle(tx - 40 + v.rand(k + Math.floor(t * 10)) * 20, 146, k);
      pw36Hero(v, 1, tx - 20, 124, 'crew', { s: 0.42, face: 1, mood: brake ? 'grit' : 'happy' });
      if (brake) v.label('BRAKE!', tx - 20, 92, 9, '#ffe7a8');
      // the cactus on the line, pushed off 1.6-2.4
      const push = v.seg(t, 1.6, 2.4), cxp = 262, off = v.ease.in(push) * 40;
      if (t < 3.4) {
        c.save(); c.translate(cxp + off * 0.3, 146 + off); c.rotate(push * 1.2);
        c.fillStyle = '#5fb84a'; v.rr(-6, -36, 12, 36, 5); c.fill(); v.rr(-16, -26, 8, 14, 4); c.fill(); v.rr(8, -22, 8, 12, 4); c.fill();
        pw36Prop(v, 0, -42);
        c.restore();
      }
      // Pip: pushing 1.0-2.4, then jumps aboard at 3.6
      const board = v.seg(t, 3.4, 3.9);
      const px = t < 2.4 ? 244 : t < 3.4 ? 244 : v.lerp(244, tx - 34, board), py = t < 3.4 ? 146 : 146 - 22 * board + v.hop(board, 18);
      pw36Hero(v, 0, t > 3.9 ? tx - 34 : px, t > 3.9 ? 124 : py, 'crew', { s: 0.42, face: 1, mood: push > 0 && push < 1 ? 'grit' : 'joy' });
      if (push > 0 && push < 1) v.label('PUSH!', 244, 100, 9, '#d9ffd0');
    },
  });
}
// ----- END 36-2 Backlot Tram Runaway -----

// ----- BEGIN 36-3 Stunt Double Fall -----
// Hand in hand through a ballroom and its floor of sugar glass, down the shaft with the lift on their heels, along the
// front of the toppling tower through a water tank, and into the airbag in the middle of the set.
{
  const Z = 0.36, STARS = (v, l) => { for (const [x, y] of l) { v.ctx.save(); v.ctx.translate(x, y); v.ctx.scale(0.8 + 0.2 * Math.sin(v.t * 6 + x), 1); FILM.star(v.ctx, '#ffd447', '#7a4410', 17); v.ctx.restore(); } };
  // the two of them, holding hands (or not: gap), turned by rot round the middle
  const pair = (v, x, y, o = {}) => { const c = ctx, d = o.gap || 34, w = Math.sin(v.t * 13) * 3; c.save(); c.translate(x, y - 28); c.rotate(o.rot || 0); c.translate(0, 28); if (o.gap > 60) { c.strokeStyle = 'rgba(255,240,200,0.8)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-d, -26); c.quadraticCurveTo(0, -12, d, -26); c.stroke(); } for (const id of [0, 1]) { const s = id ? 1 : -1; v.hero(id, s * d, 0, { s: 2, face: -s, air: o.air !== false, hands: o.gap > 60 ? [[-14, -26 + w], [14, -26 - w]] : id ? [[-13, -17], [13, -27 + w]] : [[-13, -27 - w], [13, -17]], mood: o.mood || 'joy', shadow: false }); } c.restore(); };
  const shards = (v, x, y, u, cols, n = 22, sp = 300) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = v.rand(i) * 6.28, r = (0.3 + v.rand(i + 40)) * sp * u; ctx.save(); ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + 200 * u * u - 60 * u); ctx.rotate(a + u * 9); ctx.globalAlpha = 1 - u * u; ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(15, -4); ctx.lineTo(-2, 12); ctx.fill(); ctx.restore(); } };
  const wind = (v, k) => { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 18; i++) { const x = v.rand(i) * 890, y = 560 - ((v.rand(i + 9) * 560 + v.t * k) % 620); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); } ctx.stroke(); };
  definePreview('Stunt Double Fall', {
    blurb: 'One long fall from an airship to an airbag: hold hands to smash the sugar glass, let go to slip through the steel.',
    loop: 9.4, still: 1.25,
    draw(v, t) {
      FILM.scenes(); FILM.fallScenes(); const c = v.ctx, seg = v.seg, WOOD = ['#e8b878', '#a8703e', '#6a4428'];
      v.scene(t < 4.9 ? 'w36gold' : t < 7.2 ? 'w36blaze' : 'w36night', t < 4.9 ? 30 : t * 30, { y: t < 4.9 ? -8 : 6 }); v.game(() => {
        c.save(); c.scale(Z, Z); c.lineCap = c.lineJoin = 'round';
        if (t < 2.7) { // the ballroom, the glass, the kitchen
          const y = t * 400, hit = seg(t, 1.12, 2.1), Y = q => q - y + 60, x = 444 - Math.sin(t * 1.3) * 30; for (const [i, n] of [[1, 0], [3, 1], [5, 2]]) { c.fillStyle = '#2c1a24'; c.fillRect(4, Y(n * 640 - 40), 880, 46); FILM.put('room' + i, 4, Y(n * 640)); } for (let i = 0; i < 4; i++) { FILM.put('cut', 4, Y(i * 640 - 44)); FILM.put('cut', 884, Y(i * 640 - 44), { flip: true }); }
          FILM.slab(4, 884, Y(596), 'g', { seed: 2, hole: hit ? [x, 150] : null }); FILM.slab(4, 330, Y(1236), 's', { seed: 3 }); FILM.slab(560, 884, Y(1236), 's', { seed: 4 }); STARS(v, [[x, Y(300)], [x, Y(420)], [440, Y(860)], [440, Y(980)], [440, Y(1100)]].filter(q => q[1] > 270)); wind(v, 900); pair(v, x, 226 + (hit ? Math.sin(hit * 3.14) * -22 : 0), { rot: Math.sin(t * 2) * 0.08, mood: hit && hit < 1 ? 'joy' : 'wow' }); shards(v, x, Y(596), hit, ['#e8fbff', '#bfeaf6', '#ffffff', '#9adcee'], 30, 420);
        } else if (t < 4.9) { // the shaft
          const q = t - 2.7, y = q * 440, Y = n => n - y + 60, w = 1 - seg(q, 1.3, 1.6) + seg(q, 0.1, 0.4) - 1, g = v.lerp(34, 176, v.ease.inOut(w)); for (let i = 0; i < 4; i++) { FILM.put('shaft' + (i & 1), 4, Y(i * 640 - 260)); FILM.put('cut', 4, Y(i * 640 - 260)); FILM.put('cut', 884, Y(i * 640 - 260), { flip: true }); } const b = Y(660), k = seg(q, 1.42, 2.1); for (const [l, r] of [[194, 214], [326, 562], [676, 694]]) FILM.slab(l, r, b, 's', {}); const p = Y(836); FILM.slab(194, 694, p, 'w', { hole: k ? [444, 118] : null }); STARS(v, [[268, Y(480)], [620, Y(480)], [268, Y(590)], [620, Y(590)], [444, Y(980)], [444, Y(1080)]].filter(s => s[1] > 300)); wind(v, 1000); pair(v, 444, 262, { gap: g, mood: q < 0.7 ? 'scared' : 'joy' }); shards(v, 444, p, k, WOOD, 20, 330); const ly = 96 + Math.sin(q * 3) * 34 - (1 - v.ease.out(seg(q, 0, 0.5))) * 260; FILM.put('lift', 444 + Math.sin(t * 60) * 2, ly); for (let i = 0; i < 16; i++) { const u = (t * 3 + v.rand(i)) % 1, s = i & 1 ? 1 : -1; c.fillStyle = `rgba(255,${200 - u * 90 | 0},110,${1 - u})`; v.circle(444 + s * (236 - u * 70 * v.rand(i + 5)), ly - 100 + u * 150, 4 - u * 2); c.fill(); }
        } else if (t < 7.2) { // down the front of the tower as it falls over
          const q = t - 4.9, a = 0.52 - q * 0.13, u = q * 620, hit = seg(q, 1.18, 2), hop = Math.sin(seg(q, 0.12, 0.72) * Math.PI) * 120, sn = Math.sin(a), cs = Math.cos(a), at = (d, z) => [350 + d * cs + z * sn, 268 + d * sn - z * cs]; for (let i = -1; i < 4; i++) { const [x, y] = at(i * 640 - u, 0); c.save(); c.transform(sn, -cs, cs, sn, x - 902 * sn, y + 902 * cs); FILM.put('face' + (i * 2 + 4) % 3, 0, 0); c.restore(); } c.save(); c.translate(350, 268); c.rotate(a); c.fillStyle = '#e0b890'; c.strokeStyle = '#3a1c24'; c.lineWidth = 4; c.beginPath(); c.rect(-700, 0, 1800, 34); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); for (let x = -700 - u % 80; x < 1100; x += 80) { c.moveTo(x, 2); c.lineTo(x, 32); } c.stroke(); FILM.put('chim', 260 - u, 2); if (!hit) FILM.put('tank2', 830 - u, 2, { s: 1.06 }); c.restore();
          pair(v, 350, 266 - hop, { rot: a * 0.6, air: hop > 4, mood: hit && hit < 0.6 ? 'fierce' : 'joy' }); const [x, y] = at(80, 90); shards(v, x, y, hit, [...WOOD, '#bff0ff'], 30, 420); const P = softPuff('rgba(206,150,120,0.8)'); for (let i = 0; i < 14; i++) { const [X, Y] = at(-430 + v.rand(i) * 150 + Math.sin(t * 3 + i) * 20, 180 - i * 46), s = 200 + v.rand(i + 7) * 140; c.drawImage(P, X - s / 2, Y - s / 2, s, s); } STARS(v, [[350 + 620 - q * 420, 250 + 60], [350 + 760 - q * 420, 330]].filter(s => s[0] > 430));
        } else { // the bag
          const q = t - 7.2, f = seg(q, 0, 0.72), e = Math.max(0, q - 0.72), sq = e ? Math.exp(-e * 2.6) * Math.cos(e * 11) : 0, hop = e < 0.24 ? 0 : e < 1 ? Math.sin((e - 0.24) / 0.76 * Math.PI) * 130 : Math.max(0, Math.sin(e * 9)) * 18; c.fillStyle = '#2c3458'; c.fillRect(0, 440, 900, 140); c.strokeStyle = '#8a96c0'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 440); c.lineTo(900, 440); c.stroke(); FILM.stand(-20, 330, 420, t, { rows: 3, joy: 1, view: { x: 0, y: 0, w: 900, h: 560 } }); FILM.stand(560, 910, 420, t, { rows: 3, joy: 1, view: { x: 0, y: 0, w: 900, h: 560 } }); for (const [x, A, col] of [[60, -1.25, '#cfe4ff'], [840, -1.9, '#fff2c8']]) FILM.beam(x, 440, A + Math.sin(t) * 0.16, 700, col, 0.1, 0.24); for (let i = 0; i < 5; i++) { const u = (q * 0.7 + i * 0.2) % 1, X = 90 + (i * 331) % 760, Y = 70 + (i * 97) % 120; for (let k = 0; k < 16; k++) { const A = k * 0.393, R = 110 * Math.sqrt(u); c.strokeStyle = ['#ff8a6a', '#ffe27a', '#8affc8', '#8ad0ff', '#ffa0e0'][i]; c.globalAlpha = 1 - u; c.lineWidth = 4; c.beginPath(); c.moveTo(X + Math.cos(A) * R, Y + Math.sin(A) * R + 40 * u * u); c.lineTo(X + Math.cos(A) * R * 0.8, Y + Math.sin(A) * R * 0.8 + 40 * u * u); c.stroke(); } c.globalAlpha = 1; }
          FILM.put('op', 130, 500, { s: 1.4 }); FILM.put('boss', 800, 512, { s: 1.6, flip: true }); c.save(); c.translate(444, 524); c.scale(1 + Math.max(0, sq) * 0.07, 1 - Math.max(0, sq) * 0.36); FILM.put('cushion', 0, 0); c.restore(); pair(v, 444, f < 1 ? -80 + f * f * 500 : 424 + Math.max(0, sq) * 40 - hop, { rot: f < 1 ? f * 6.283 : 0, mood: 'joy' });
        }
        c.restore();
      });
      if (t > 1.15 && t < 2.1) v.label('CRASH!', 160, 32, 17, '#e8fbff'); if (t > 6.1 && t < 6.9) v.label('SMASH!', 176, 40, 17, '#ffffff'); if (t > 8.2) v.label('CUT! That’s a wrap!', 160, 40, 16, '#ffe27a');
    },
  });
}
// ----- END 36-3 Stunt Double Fall -----

// ----- BEGIN 36-4 Stunt Show Showdown -----
// Over the buses side by side, Pip through the hoop with a somersault; Bo off the high board, turning, into the bay;
// then the two of them out of a street that blows up behind them, and the judge's card.
{
  const Z = 0.4, TAU = Math.PI * 2;
  const rider = (v, id, x, y, s, o = {}) => { const c = v.ctx; c.save(); c.translate(x, y - 24 * s); c.rotate(o.rot || 0); c.scale(s, s); c.translate(0, 24); v.hero(id, -13, -33, { s: 1.75, face: 1, hands: [[12, -13], [15, -11]], mood: o.mood || 'fierce', air: !!o.air, shadow: false }); for (const w of [-27, 28]) FILM.put('wheel', w, -13, { rot: v.t * 30 % TAU, s: 1.04 }); FILM.put('bike' + id, 0, 0); if (o.turbo) for (const [w, l, q] of [[8, 46, 'rgba(255,110,40,0.85)'], [4.6, 30, '#fff0b0']]) { c.fillStyle = q; c.beginPath(); c.moveTo(-48, -12 - w); c.quadraticCurveTo(-60, -12 - w, -48 - l * (0.8 + 0.3 * Math.sin(v.t * 50)), -12); c.quadraticCurveTo(-60, -12 + w, -48, -12 + w); c.fill(); } c.restore(); };
  // a ramp: x0..x1, going up or down
  const ramp = (c, x0, x1, h, up) => { const f = x => 400 - h * (up ? ((x - x0) / (x1 - x0)) ** 1.6 : ((x1 - x) / (x1 - x0)) ** 1.3), n = 14; for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; c.fillStyle = i & 1 ? '#d8a468' : '#c89058'; c.beginPath(); c.moveTo(a, f(a) - 84); c.lineTo(b + 1, f(b) - 84); c.lineTo(b + 1, f(b) + 22); c.lineTo(a, f(a) + 22); c.fill(); } c.strokeStyle = '#fff0d8'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; c.lineTo(x, f(x) - 84); } c.stroke(); FILM.ramp(x0, 0, x1, 0, 426, { f: x => f(x) + 22 }); return f; };
  const boom = (v, x, y, r, q) => { if (q <= 0 || q >= 1) return; const c = v.ctx, g = c.createRadialGradient(x, y, 0, x, y, r * (0.5 + q)); g.addColorStop(0, `rgba(255,244,190,${1 - q})`); g.addColorStop(0.4, `rgba(255,160,50,${0.95 * (1 - q)})`); g.addColorStop(0.8, `rgba(180,50,30,${0.7 * (1 - q)})`); g.addColorStop(1, 'rgba(60,20,24,0)'); c.fillStyle = g; v.circle(x, y, r * (0.5 + q)); c.fill(); for (let i = 0; i < 9; i++) { const a = i * 0.7 + x, w = r * 2.2 * q; c.fillStyle = ['#ffd447', '#3a2a34', '#e0523a'][i % 3]; c.save(); c.translate(x + Math.cos(a) * w, y + Math.sin(a) * w + 160 * q * q); c.rotate(q * 9 + i); c.fillRect(-7, -4, 14, 8); c.restore(); } };
  definePreview('Stunt Show Showdown', {
    blurb: 'Five acts, three judges: bikes over buses, a high dive, an air show, a giant trampoline and a finale that blows up.',
    loop: 8.4, still: 1.5,
    draw(v, t) {
      const c = v.ctx, view = { x: 0, y: 0, w: 800, h: 450 }; FILM.scenes();
      if (t < 3) { // the bus jump
        v.scene('w36day', t * 60, { y: 6 }); v.game(() => {
          c.save(); c.scale(Z, Z); const X = t * 470, s = x => x - X; FILM.stand(-20, 820, 286, t, { rows: 4, joy: 1, view }); const g = c.createLinearGradient(0, 300, 0, 450); g.addColorStop(0, '#e0b078'); g.addColorStop(1, '#8a5a34'); c.fillStyle = g; c.fillRect(0, 302, 800, 150);
          for (const x of [660, 868, 1076]) FILM.put('bus', s(x), 382); ramp(c, s(210), s(510), 120, true); ramp(c, s(1230), s(1500), 96, false); if (t > 0.5 && t < 1.7) for (const [x, y] of [[526, 318], [1214, 318]]) FILM.jet(s(x), y, 170 * Math.sin(v.seg(t, 0.5, 1.7) * Math.PI), t + x, '#ffa03a');
          const at = (d, turn) => { const x = 250 + d + t * 470, u = (x - 510) / 740; if (u < 0) { const q = Math.max(0, (x - 210) / 300); return { x: s(x), y: 400 - 120 * q ** 1.6, rot: -Math.atan(0.64 * q ** 0.6), turbo: true }; } if (u < 1) return { x: s(x), y: 280 - 660 * u * (1 - u) + 24 * u, rot: -0.55 + u * 0.95 - turn * TAU * v.ease.inOut(v.seg(u, 0.12, 0.88)), air: true, mood: 'joy' }; const q = Math.max(0, 1 - (x - 1250) / 250); return { x: s(x), y: 400 - 96 * q ** 1.3, rot: q > 0 ? 0.42 * q ** 0.3 : 0, mood: 'joy' }; };
          const b = at(56, 1), p = at(-10, 2); FILM.ring(s(880), 122, 1.34, t, 0); rider(v, 1, b.x, b.y - 70, 1.1, b); rider(v, 0, p.x, p.y + 8, 1.28, p); FILM.ring(s(880), 122, 1.34, t, 1); FILM.put('op', s(980), 470); FILM.put('boss', s(300), 474); c.restore();
        }); if (t > 2.15) v.label('Double flip! +3', 150, 70 - v.ease.out(v.seg(t, 2.15, 2.5)) * 12, 13, '#ffe27a');
      } else if (t < 5.2) { // the high dive
        const q = t - 3, u = v.seg(q, 0.5, 1.7), fall = u * u, up = Math.sin(Math.min(1, u * 2.4) * Math.PI) * 30, cam = v.ease.inOut(v.seg(q, 0.5, 1.6)); v.scene('w36bay', 40, { y: 30 - cam * 34 }); v.game(() => {
          c.save(); c.scale(Z, Z); c.translate(0, -cam * 560); const wy = 900; FILM.stand(-20, 820, wy - 40, t, { rows: 4, joy: 1, view: { x: 0, y: 300, w: 800, h: 700 } }); const w = c.createLinearGradient(0, wy, 0, wy + 130); w.addColorStop(0, '#6fe0dc'); w.addColorStop(1, '#1a6a98'); c.fillStyle = w; c.fillRect(0, wy - 16, 800, 160); for (const [r, k] of [[110, '#ffffff'], [84, '#4a8af0'], [56, '#ffffff'], [28, '#ffd447']]) { c.fillStyle = k; c.beginPath(); c.ellipse(400, wy + 24, r, r * 0.17, 0, 0, TAU); c.fill(); }
          for (const X of [610, 726]) { c.lineWidth = 14; c.strokeStyle = '#3a2418'; c.beginPath(); c.moveTo(X, wy + 20); c.lineTo(X, 180); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#c89a5a'; c.stroke(); } for (let y = wy; y > 200; y -= 96) for (const [a, b] of [[610, 726], [726, 610]]) { c.lineWidth = 9; c.strokeStyle = '#3a2418'; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y - 90); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#a87a44'; c.stroke(); } const bend = q < 0.5 ? v.ease.inOut(q * 2) * 26 : Math.sin(q * 40) * 8 * Math.exp(-(q - 0.5) * 4); c.lineCap = 'round'; for (const [k, lw] of [['#2c1620', 15], ['#6aa8ff', 10]]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.moveTo(700, 184); c.quadraticCurveTo(600, 184, 500, 184 + bend); c.stroke(); }
          FILM.put('sparky', 690, 178, { flip: true }); const x = v.lerp(530, 400, u), y = 180 + bend * (q < 0.5 ? 1 : 0) + fall * (wy - 176) - up; for (const [sx, sy] of [[470, 420], [424, 640]]) if (y < sy) { c.save(); c.translate(sx, sy); FILM.star(c, '#ffd447', '#7a4410', 26); c.restore(); } if (u < 1) v.hero(1, x, y, { s: 2, face: -1, air: u > 0, rot: -TAU * 2 * v.seg(u, 0.05, 0.8), hands: u > 0.82 ? [[-9, -36], [9, -36]] : u > 0 ? [[-8, -5], [8, -5]] : [[-14, -12], [14, -12]], mood: u > 0.8 ? 'scared' : 'fierce', shadow: false });
          else { const k = v.seg(q, 1.7, 2.2); for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.14; c.fillStyle = i & 1 ? '#ffffff' : '#a8f0f4'; v.circle(400 + Math.cos(a) * 170 * k, wy + 6 + Math.sin(a) * 230 * k + 260 * k * k, 9 * (1 - k * 0.5)); c.fill(); } } c.restore();
        }); if (q > 1.75) v.label('Like a needle! +3', 160, 74, 13, '#ffe27a');
      } else { // the grand finale
        const q = t - 5.2; v.scene('w36blaze', 60 + q * 60, { y: 4 }); v.game(() => {
          c.save(); c.scale(Z, Z); const X = q * 520, fx = 150 + Math.sin(q * 2) * 24; for (let k = 0; k < 11; k++) { const x = k * 236 - 100 - X; if (x < -300 || x > 1000) continue; const f = v.clamp((fx - x + 60) / 320, 0, 1); c.save(); c.translate(x, 318); if (f) c.transform(1, 0, -f * 0.5, 1 - f * 0.7, 0, 0); FILM.put('front' + k % 6, 0, 0, { s: 1.02 }); c.restore(); } c.fillStyle = '#4a3048'; c.fillRect(0, 306, 800, 150); c.fillStyle = 'rgba(255,220,160,0.7)'; for (let k = 0; k < 20; k++) c.fillRect(k * 130 - X, 380, 66, 5);
          const g = c.createLinearGradient(0, 0, fx + 90, 0); g.addColorStop(0, 'rgba(240,100,40,0.95)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(0, 0, fx + 90, 450); for (let i = 0; i < 6; i++) FILM.fire(fx - 170 + i * 46, 460 - (i % 3) * 110, 2.7, t + i, 0.7); for (let i = 0; i < 7; i++) boom(v, 40 + (i * 97) % 240, 120 + (i * 71) % 220, 110, q * 1.6 - i * 0.62); const hop = Math.abs(Math.sin(q * 2.1)) * 20;
          { const tx = 1150 - X; if (tx > -200 && tx < 900) { const f = v.seg(tx, 420, 100); FILM.put('taxi', tx, 384 - Math.sin(f * Math.PI) * 170, { rot: f * 3 }); boom(v, tx, 370, 130, f * 1.3); } }
          rider(v, 1, 520 + Math.sin(q * 1.7) * 40, 330 - (q > 1.1 && q < 2.1 ? Math.sin((q - 1.1) * Math.PI) * 120 : 0), 1.1, { turbo: true, mood: 'scared', air: q > 1.1 && q < 2.1, rot: -Math.cos(v.seg(q, 1.1, 2.1) * Math.PI) * (q > 1.1 && q < 2.1 ? 0.4 : 0) }); rider(v, 0, 440 + q * 34, 412 - hop * 0.3, 1.28, { turbo: true, mood: 'fierce' });
          const j = v.ease.back(v.seg(q, 2.1, 2.5)); if (q > 2.1) { c.translate(664, 620 - j * 210); FILM.put('judge2', 0, 60, { s: 1.2 }); c.fillStyle = '#8a5a34'; c.fillRect(-5, -110, 10, 60); c.fillStyle = '#fffaf0'; c.strokeStyle = '#2c1620'; c.lineWidth = 5; c.fillRect(-46, -186, 92, 86); c.strokeRect(-46, -186, 92, 86); c.fillStyle = '#e0523a'; c.font = '700 66px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('10', 0, -120); } c.restore();
        });
      }
    },
  });
}
// ----- END 36-4 Stunt Show Showdown -----
