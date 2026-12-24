/* Pip & Bo - Level previews for World 13 Spooky Hollow (Halloween, silly-spooky). See js/previews/preview-core.js.
   Top-level helpers are prefixed pw13. Each level's preview sits between its own BEGIN/END lines. */
'use strict';

/* ----- BEGIN 13-1 Pumpkin Patch Roll ----- */
// Great Jack rolls through the corn with the harvester behind him: Pip pushes, Bo rides, crates burst, a plough is leapt and a crow is swatted
definePreview('Pumpkin Patch Roll', {
  blurb: 'Pip pushes Great Jack, Bo rides him: all the way to the Midnight Parade.',
  loop: 5, still: 3.12,
  draw(v, t) {
    const A = SPOOK.patch, T = A.things, TAU = Math.PI * 2, R = 78, u = v.phase(t, 5) * 5, V = 320, L = V * 5, G0 = 432, X = u * V, JX = 470, E = q => q * q * (3 - 2 * q), S = q => Math.min(1, Math.max(0, q));
    v.game(() => {
      ctx.save(); ctx.scale(v.W / 960, v.W / 960); ctx.beginPath(); ctx.rect(0, 0, 960, 540); ctx.clip(); const put = (k, x, y, b, fn, q) => A.put('pv' + k, x, y, b, fn, q || 0.7), at = A.at;
      put('sky', 0, -20, [-60, -60, 1020, 640], c => A.sky(c, 1), 0.5); for (let i = 0; i < 3; i++) at(((i * 420 + 90 - u * 16) % 1300 + 1300) % 1300 - 160, 100 + i * 46, () => put('cl', 0, 0, [-200, -200, 200, 60], c => A.cloud(c, 1)), 0, 0.7 + i * 0.12);
      const g0 = () => G0; for (let i = -1; i < 4; i++) { const x = i * 400 - X % 400; put('corn', x, 0, [0, G0 - 330, 400.8, G0 + 40], c => { c.save(); c.beginPath(); c.rect(0, 0, 401, 600); c.clip(); A.back(c, 0, 400, g0, 1); c.restore(); }); }
      for (let i = -1; i < 4; i++) { const x = i * 400 - X % 400; put('gr', x, 0, [0, G0 - 20, 404, 560], c => { c.fillStyle = A.lg(c, 0, G0, 0, 560, '#7a5638', '#3a2430'); c.fillRect(0, G0, 404, 140); const r = Brush.rng(5); for (let k = 0; k < 26; k++) A.el(c, r(10, 390), G0 + r(24, 104), r(3, 9), r(2, 6), 0, r(0, 1) > 0.5 ? 'rgba(200,160,130,0.35)' : 'rgba(30,16,30,0.4)'); c.fillStyle = '#8f6a34'; c.fillRect(0, G0 - 1, 404, 12); c.fillStyle = '#d9a84a'; c.fillRect(0, G0 - 2, 404, 7); for (let k = 0; k < 66; k++) A.line(c, [[k * 6.1, G0 + 2], [k * 6.1 + r(-4, 4), G0 - r(4, 13)]], ['#e8c070', '#b8843f', '#ffe08a'][k % 3], 2); }); }
      const at0 = x => JX + ((x - X + L / 2) % L + L) % L - L / 2;   // a thing at x on the way, seen from Jack
      const cr = at0(430), pl = at0(1010), hopT = (u * V - 1010) / V + 0.373, hop = hopT > 0 && hopT < 0.747 ? 560 * hopT - 750 * hopT * hopT : 0, since = X - 430 + 60;
      if (since < 0) at(cr, G0 + 5, () => put('crate', 0, 0, [-66, -140, 66, 12], c => T.crates(c), 0.8));
      at(pl, G0 + 6, () => put('plough', 0, 0, [-98, -86, 62, 12], c => T.plough(c), 0.8)); A.shine(pl - 78, G0 - 60, 44, '255,80,50', 0.6);
      for (let i = 0; i < 3; i++) if (X < 1010 + (i - 1) * 60 - 20) at(at0(1010 + (i - 1) * 60), G0 - (i === 1 ? 292 : 270), () => put('sweet', 0, 0, [-20, -18, 20, 18], c => T.candy(c), 1), Math.sin(t * 2 + i) * 0.2, 1.4);
      // the harvester
      const hx = 96 + Math.sin(u * TAU / 5) * 26, jig = Math.sin(t * 38) * 1.5; ctx.save(); ctx.translate(hx, G0 + jig); const b = ctx.createLinearGradient(40, 0, 560, 0); b.addColorStop(0, 'rgba(255,240,170,0.4)'); b.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(30, -276); ctx.lineTo(560, -390); ctx.lineTo(560, -30); ctx.lineTo(30, -256); ctx.fill();
      put('harv', 0, 0, [-350, -362, 204, 12], c => T.harvester(c), 0.8); at(150, -72, () => put('reel', 0, 0, [-108, -108, 108, 108], c => T.reel(c, 78), 0.8), t * 9); at(-40, -48, () => put('hw', 0, 0, [-54, -54, 54, 54], c => T.wheel(c, 50), 0.8), t * 7); ctx.restore();
      // the crates in bits
      if (since > 0 && since < 330) { const q = since / V; for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.16, w = 260 + (i * 97 % 200); at(JX + 40 + Math.cos(a) * w * q + 120 * q, G0 - 70 + Math.sin(a) * w * q + 620 * q * q, () => { ctx.fillStyle = ['#c98a54', '#8a5a3c', '#ff8a2a'][i % 3]; ctx.strokeStyle = '#17101f'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.rect(-11, -6, 22, 12); ctx.fill(); ctx.stroke(); }, i + q * 12); } }
      // Jack, Bo on top of him, the vine and Pip
      const sq = hopT > 0.747 && hopT < 1 ? Math.sin((hopT - 0.747) / 0.253 * Math.PI) * 0.1 : since > 0 && since < 60 ? 0.06 : 0, jy = G0 - R - hop, px = JX - R - 26, py = G0;
      ctx.fillStyle = 'rgba(14,4,22,0.4)'; ctx.beginPath(); ctx.ellipse(JX, G0 + 5, 62 - hop * 0.12, 8, 0, 0, TAU); ctx.fill(); A.shine(JX, jy, 220, '255,160,60', 0.4);
      const by = jy - R * (1 - sq) - Math.max(0, hop > 0 ? 16 : 0), sw = S((u - 4.05) / 0.28), swing = u > 4.05 && u < 4.36, ba = swing ? -2.4 + 3 * E(sw) : -0.5;
      ctx.save(); ctx.translate(JX, jy + R); ctx.scale(1 + sq * 0.7, 1 - sq); ctx.translate(0, -R); ctx.save(); ctx.rotate(X / R); put('stem', 0, 0, [-60, -128, 60, -40], c => A.stem(c, R), 1); put('jack', 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A.jack(c, R), 1); ctx.restore(); put('shade', 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A.shade(c, R), 1); ctx.restore();
      ctx.lineCap = 'round'; for (const [w, col] of [[9, '#17101f'], [5.4, '#5f8a3a'], [2, '#a8cc6a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px + 10, py - 24); ctx.quadraticCurveTo((px + JX) / 2 - 10, (py + jy) / 2 + 10, JX - R * 0.8, jy + R * 0.3); ctx.stroke(); }
      at(JX + (swing ? Math.cos(ba) * 50 : 20), by - (swing ? 40 - Math.sin(ba) * 46 : 48), () => put('broom', 0, 0, [-66, -22, 54, 22], c => SPOOK.broom(c, 92), 1), swing ? ba + Math.PI : ba); v.hero(1, JX, by + 2, { s: 1.7, face: 1, vx: hop > 0 ? 0 : 230, air: hop > 0, mood: hop > 0 ? 'joy' : swing ? 'fierce' : '', shadow: false });
      const cu = S((u - 3) / 1.15), off = u > 4.2; if (u > 3) { const q = u - 4.2; at(off ? JX + 60 + q * 330 : 1000 - (1000 - JX - 70) * E(cu), off ? by - 40 - q * 300 + 240 * q * q : 60 + (by - 100) * E(cu), () => A.crow(0, 0, { t, seed: 2, s: 1.4, pose: 'fly', face: off ? 1 : -1 }), off ? q * 7 : 0); }
      at(px - 6, py - 30, () => put('spade', 0, 0, [-14, -12, 84, 12], c => { A.rod(c, [[-8, 0], [44, 0]], '#c9925a', 5, 2); A.poly(c, [[42, -9], [62, -10], [80, 0], [62, 10], [42, 9]], A.lg(c, 0, -10, 0, 10, '#eef4ff', '#8a96b0'), 2.6); }, 1), 2.4); v.hero(0, px, py + 1, { s: 1.7, face: 1, vx: 300, rot: 0.3, mood: 'fierce', shadow: false, hands: [[17, -26], [17, -18]] });
      ctx.restore();
    });
  },
});
/* ----- END 13-1 Pumpkin Patch Roll ----- */

/* ----- BEGIN 13-2 Graveyard Bone Hunt ----- */
// Big Bert strides through the valley of crosses with Pip and Bo on his head and his shoulder; Old Hush sends sleepy
// stars, Bo swats two, the third makes Bert nod off, Pip drums him awake; the whole band marches along in front
definePreview('Graveyard Bone Hunt', {
  blurb: 'Dig up a skeleton band, sneak past a very grumpy ghost, wake a giant, and play a concert on a flying ghost train!',
  loop: 8, still: 2.12,
  draw(v, t) {
    const ctx = v.ctx, TAU = Math.PI * 2, fade = v.seg(t, 7.2, 8), step = t / 8 * TAU * 6, X = 196, Y = 62 + Math.abs(Math.sin(step)) * -3, nap = v.seg(t, 4.5, 5) * (1 - v.seg(t, 6.1, 6.3));
    v.scene('gbvalley', 560 + t * 26); if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; v.scene('gbvalley', 560 + (t - 8) * 26); ctx.restore(); }
    const swat = q => v.seg(t, q - 0.12, q + 0.16), star = [[2.1, 262, 74], [3.35, 258, 70], [4.5, 214, 86]];
    v.game(() => {
      // Old Hush, far too cross to look where he floats
      ctx.save(); ctx.translate(46 + Math.sin(t / 8 * TAU) * 6, 62 + Math.sin(t / 8 * TAU * 3) * 4); ctx.scale(-0.44, 0.44); GBHart.hush({ look: 0.6, shh: 1, s: 1 }); ctx.restore();
      ctx.save(); ctx.translate(X, Y); ctx.scale(0.5, 0.5); GBHart.bert({ k: 1, step, sleepy: nap * 3 + v.seg(t, 4, 4.5) * 0.5 * (1 - nap) * (t < 5 ? 1 : 0), nap: nap > 0.95, yawn: v.seg(t, 4.5, 4.8) * (1 - v.seg(t, 5, 5.3)) }); ctx.restore();
      star.forEach(([q, sx, sy], i) => { const u = v.seg(t, q - 1.5, q); if (u <= 0 || (u >= 1 && i === 2)) return; const k = v.seg(t, q, q + 0.7); if (k >= 1) return; const x = u < 1 ? v.lerp(344, sx, u) : sx + k * 90, y = u < 1 ? v.lerp(38 + i * 14, sy, u) + Math.sin(u * 9) * 5 : sy - k * 70; v.glow(x, y, 20, '#bfe0ff', 0.5 * (1 - k)); ctx.globalAlpha = 1 - k; pw13Put(v, 'gbz', 60, 60, 30, 30, x, y, u < 1 ? Math.sin(u * 8) * 0.25 : k * 9, c => { const P = r => { c.beginPath(); for (let n = 0; n < 10; n++) { const a = -1.5708 + n * 0.6283, l = n & 1 ? r * 0.56 : r; c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.closePath(); }; c.lineJoin = 'round'; P(21); c.fillStyle = c.strokeStyle = '#1c2a54'; c.lineWidth = 6; c.stroke(); c.fill(); const g = c.createRadialGradient(4, -5, 2, 0, 0, 22); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8fc0f8'); P(20); c.fillStyle = c.strokeStyle = g; c.lineWidth = 2; c.stroke(); c.fill(); c.strokeStyle = '#1c2a54'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const e of [-6, 6]) { c.beginPath(); c.arc(e, -2, 3.4, 0.3, 2.84); c.stroke(); } }, 0.5); ctx.globalAlpha = 1; });
    });
    // the two of them
    const drum = v.seg(t, 5.2, 5.3) * (1 - v.seg(t, 6.2, 6.3)), by = Y + 47, bang = Math.abs(Math.sin(t * 16)) * drum, sw = Math.max(...star.slice(0, 2).map(q => { const k = swat(q[0]); return k > 0 && k < 1 ? k : 0; })), hopB = v.seg(t, 1.8, 2.4), hopC = v.seg(t, 3.05, 3.65), air = (hopB > 0 && hopB < 1) || (hopC > 0 && hopC < 1), yB = by + v.hop(hopB, 22) + v.hop(hopC, 24);
    v.hero(0, X - 8, Y + 1, { s: 0.92, face: 1, sq: bang * 0.24, mood: nap > 0.2 ? (drum ? 'fierce' : 'wow') : 'joy', shadow: false, vx: 0, air: false });
    v.hero(1, X + 50, yB, { s: 0.92, face: 1, mood: sw ? 'fierce' : nap > 0.2 ? 'wow' : 'happy', shadow: false, vx: 0, air });
    v.game(() => {
      if (sw) { ctx.save(); ctx.translate(X + 54, yB - 13); ctx.strokeStyle = '#5aa0ff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = 0.7 * (1 - sw); ctx.beginPath(); ctx.arc(0, 0, 25, -2.6 + sw * 2, -1.5 + sw * 2.4); ctx.stroke(); ctx.globalAlpha = 1; ctx.rotate(-0.8 + sw * 2.4); ctx.translate(0, -17); ctx.rotate(1.57); PICKUP_ART.gbbone(ctx, 0.36); ctx.restore(); }
      // the hill in front, and the band on it
      const hy = x => 163 + Math.sin(x * 0.016 + 0.6) * 4; pw13Put(v, 'gbhill', 324, 40, 2, 22, 0, 163, 0, c => { const top = x => Math.sin(x * 0.016 + 0.6) * 4, g = c.createLinearGradient(0, -6, 0, 18); g.addColorStop(0, '#6e7050'); g.addColorStop(0.3, '#4a4a38'); g.addColorStop(1, '#262620'); c.beginPath(); c.moveTo(-2, 18); for (let x = -2; x <= 322; x += 6) c.lineTo(x, top(x)); c.lineTo(322, 18); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#a8a468'; c.lineWidth = 1.6; c.beginPath(); for (let x = -2; x <= 322; x += 6) c.lineTo(x, top(x)); c.stroke(); });
      for (let i = 0; i < 46; i++) { const x = ((i * 23 - t * 46 * 2.875) % 368 + 368) % 368 - 20, y = hy(x); ctx.strokeStyle = i % 3 ? '#8a9258' : '#c0b878'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const q of [-2, 0, 2]) { ctx.moveTo(x, y + 1); ctx.lineTo(x + q, y - 4 - (i * 7 % 4)); } ctx.stroke(); }
      ['horn', 'xylo', 'bones', 'drum'].forEach((who, i) => { const x = 34 + i * 34; ctx.save(); ctx.translate(x, hy(x) + 2); ctx.scale(0.66, 0.66); GBHart.skel({ who, b: t * 2, walk: step * 1.5 + i * 1.6, play: 1 }); ctx.restore(); });
      ctx.save(); ctx.translate(278, hy(278) + 2); ctx.scale(0.66, 0.66); GBHart.dog({ run: step * 2, wag: 1 }); ctx.restore();
      for (let i = 0; i < 8; i++) { const u = v.phase(t, 2, i / 4), x = 40 + (i % 4) * 34 - u * 16 + Math.sin(u * 7 + i) * 4; GBHset.note(x, 122 - u * 34, 0.5, i % 2, ['#ffd070', '#ffb0c0', '#a8f0d8', '#c8dcff'][i % 4], Math.sin(u * Math.PI)); }
    });
    for (const [q, x, y] of star.slice(0, 2)) if (t > q && t < q + 0.5) { v.sparkle(x, y, v.seg(t, q, q + 0.5)); v.label('Swat!', x + 14, y - 22 - v.seg(t, q, q + 0.5) * 8, 13, '#cfe6ff'); }
    if (nap > 0.4 && !drum) for (let i = 0; i < 3; i++) { const u = v.phase(t, 1.2, i / 3); ctx.globalAlpha = Math.sin(u * Math.PI); v.label('z', X + 40 + u * 14, Y + 18 - u * 26, 9 + u * 7, '#dbe8ff'); ctx.globalAlpha = 1; }
    if (drum) v.label('Wake up!', X - 8, Y - 38, 15, '#ffb070');
    if (t > 6.3 && t < 7.1) v.sparkle(X + 12, Y + 22, v.seg(t, 6.3, 7.1));
  },
});
/* ----- END 13-2 Graveyard Bone Hunt ----- */

/* ----- BEGIN 13-3 Haunted Mansion ----- */
// the dark ballroom: two eyes in the air, Pip's light finds the Big Boo, he tumbles down dazed, Bo pulls the curtain off him, and there is another sheet underneath
definePreview('Haunted Mansion', {
  blurb: 'Pip’s light finds the ghosts, Bo’s sack takes them. All the way up to the midnight bell.',
  loop: 5, still: 1.95,
  draw(v, t) {
    const M = SPOOK.manor, A = SPOOK.patch, TAU = Math.PI * 2, u = v.phase(t, 5) * 5, FY = -1465, X0 = 7960, L = q => Math.min(1, Math.max(0, q)), E = q => q * q * (3 - 2 * q), mix = (a, b, q) => a + (b - a) * q;
    v.game(() => {
      ctx.save(); ctx.scale(v.W / 1200, v.W / 1200); ctx.beginPath(); ctx.rect(0, 0, 1200, 675); ctx.clip(); ctx.translate(-X0, 575 - FY); const put = (k, x, y, b, fn, q) => A.put('pv' + k, x, y, b, fn, q || 0.62);
      put('mbsky', X0, FY, [0, -600, 1200, 0], c => { c.fillStyle = A.lg(c, 0, -600, 0, 0, '#141a22', '#2e3a48', '#6e6a64'); c.fillRect(0, -600, 1200, 600); A.el(c, 330, -400, 60, 60, 0, '#f0e6c8'); }, 0.4);
      put('mbwall', 0, 0, [X0, FY - 580, X0 + 1200, FY + 3], c => M.wall(c, X0, X0 + 1200, M.ROOMS.find(r => r.k === 'ball'))); put('mbfl', 0, 0, [X0, FY - 6, X0 + 1200, FY + 110], c => M.floor(c, X0 - 20, X0 + 1220, FY, 'ball', 120));
      // 0 hidden, 1.3 found, 2.2 he falls, 2.7 to 3.9 four pulls, 3.95 the curtain is off, 4.5 gone again
      const off = u > 3.95, found = L((u - 1.25) / 0.2), gone = L((u - 4.55) / 0.4), n = off ? 1 : 0, s = n ? 262 : 300, a = off ? 1 - gone : mix(0.04, 1, found), dz = u > 2.15 && !off, fall = E(L((u - 2.15) / 0.3)), up = off ? E(L((u - 3.95) / 0.35)) : 0, bx = X0 + 760 + (u < 1.3 || off && gone > 0 ? Math.sin(u * 1.26) * 0 : 0), hi = FY - 330 + Math.sin(t * TAU / 2.5) * 10, by = off ? mix(FY - s * 0.42, hi, up) : mix(hi, FY - s * 0.42, fall), tug = u > 2.7 && u < 3.95 ? L(1 - ((u - 2.7) % 0.31) / 0.2) : 0, pull = u > 2.7 && u < 3.95;
      ctx.fillStyle = 'rgba(14,12,18,' + (0.62 - 0.2 * found * (1 - gone)).toFixed(3) + ')'; ctx.fillRect(X0, FY - 600, 1200, 720);
      const px = X0 + 300, py = FY, on = u > 0.45 && u < 4, aim = u < 1.25 ? mix(-1.25, -0.62, E(L((u - 0.45) / 0.8))) : mix(-0.62, -0.2, fall), lx = px + 16, ly = py - 52; if (on || off) A.shine(bx, by, 330, off ? '255,210,200' : '255,120,180', 0.2 * a);
      ctx.save(); ctx.globalAlpha = Math.max(0.04, a); M.boo(bx - tug * 16, by, s, t, { stage: n, mood: dz ? 'daze' : 'angry', roar: dz ? 0.2 : found, arms: dz ? -0.8 : 1 + Math.sin(t * TAU * 2 / 2.5) * 0.4, look: -1, sx: 1 + tug * 0.12, sy: dz && fall >= 1 ? 0.9 : 1, rot: -tug * 0.06 }); ctx.restore();
      if (a < 0.5) for (const e of [-1, 1]) { const X = bx + e * s * 0.19, Y = by - s * 0.2; A.el(ctx, X, Y, s * 0.05, u > 0.7 && u < 0.8 ? 2 : s * 0.075, 0, '#ffe86a'); A.shine(X, Y, 40, '255,230,110', 0.7); }
      if (dz && fall >= 1) for (let i = 0; i < 5; i++) { const q = t * TAU / 2.5 + i * TAU / 5; A.poly(ctx, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const r = k % 2 ? 6 : 14, w = k * Math.PI / 5; return [bx + Math.cos(q) * 124 + Math.sin(w) * r, by - 176 + Math.sin(q) * 26 - Math.cos(w) * r]; }), '#ffe07a', 2.4); }
      if (off) { const q = u - 3.95; ctx.globalAlpha = 1 - L((u - 4.6) / 0.35); A.at(bx - 90 - q * 520, by - 40 - q * 460 + q * q * 620, () => put('mbsheet', 0, 0, [-134, -84, 134, 94], c => { c.beginPath(); c.moveTo(-120, -30); c.bezierCurveTo(-60, -90, 0, 10, 60, -60); c.bezierCurveTo(140, -70, 120, 40, 100, 60); c.bezierCurveTo(40, 20, 0, 90, -50, 50); c.bezierCurveTo(-90, 30, -110, 80, -120, -30); c.closePath(); c.fillStyle = '#9a4a3c'; c.fill(); c.strokeStyle = M.INK; c.lineWidth = 4; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(50,16,16,0.5)'; for (const [x, y, X, Y] of [[-94, -34, -70, 44], [-50, -30, -40, 40], [6, -26, 10, 42], [54, -48, 52, 30], [88, -46, 86, 42]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, (y + Y) / 2, X, Y); c.stroke(); } c.strokeStyle = '#e0b050'; c.lineWidth = 5; c.beginPath(); c.moveTo(98, 56); c.bezierCurveTo(38, 18, 0, 84, -50, 46); c.bezierCurveTo(-88, 26, -108, 70, -117, -26); c.stroke(); }, 0.8), -q * 3, 1.25); ctx.globalAlpha = 1; }
      // the light
      if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(lx + Math.cos(aim) * 30, ly + Math.sin(aim) * 30); ctx.rotate(aim); const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 760); g.addColorStop(0, 'rgba(255,246,200,0.55)'); g.addColorStop(0.5, 'rgba(255,238,170,0.2)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; for (const k of [1, 0.62]) { const h = 0.25 * k; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(Math.cos(h) * 760, -Math.sin(h) * 760); ctx.lineTo(Math.cos(h) * 760, Math.sin(h) * 760); ctx.lineTo(0, 9); ctx.fill(); } ctx.restore(); }
      for (const [x, id] of [[px, 0], [0, 1]]) if (!id) { const c = Math.cos(aim), q = Math.sin(aim); A.shine(x, py - 46, 110, '255,190,150', 0.3); v.hero(0, x, py, { s: 2.35, face: 1, mood: on ? 'fierce' : '', hands: [[c * 17, -26 + q * 14], [c * 10, -21 + q * 8]], shadow: false }); A.at(x + c * 46, py - 58 + q * 40, () => put('mbtorch', 0, 0, [-26, -22, 60, 22], k => { k.scale(1.7, 1.7); A.box(k, -10, -5, 24, 10, 3, '#5a5652', 2.4); A.poly(k, [[12, -5], [24, -9.6], [24, 9.6], [12, 5]], '#a89a80', 2.4); A.el(k, 24, 0, 3.4, 9, 0, '#fffbe0', 1.8); }, 0.9), aim); }
        else { const run = E(L((u - 2.05) / 0.6)), back = E(L((u - 4.3) / 0.65)), X = mix(mix(X0 + 150, bx - 176, run), X0 + 150, back), go = u > 2.05 && u < 2.65 || u > 4.3 && u < 4.95, hop = off && u < 4.3 ? Math.sin(L((u - 3.95) / 0.35) * Math.PI) * 34 : 0; A.shine(X, FY - 46, 110, '150,190,255', 0.3); const sk = pull ? -0.5 + tug * 1.1 : -0.3; A.at(X + (pull ? 62 - tug * 30 : -40), FY - 50 - hop - (pull ? 26 : 0), () => put('mbsack', 0, 0, [-34, -40, 34, 34], k => { A.poly(k, [[-9, -19], [9, -19], [7, -30], [-7, -30]], '#a08458', 2.6); A.el(k, 0, 4, 28, 26, 0, A.rg(k, 8, -8, 2, 34, '#d8c090', '#8f7046'), 3); A.line(k, [[-10, -19], [10, -19]], '#ffd770', 4.4); A.box(k, 4, 6, 12, 11, 2, '#e0a05a', 2); }, 1), sk); v.hero(1, X, FY - hop, { s: 2.35, face: u > 4.3 ? -1 : 1, vx: go ? 260 : 0, air: hop > 2, mood: off ? 'joy' : pull ? 'fierce' : u < 1.3 ? 'scared' : '', hands: pull ? [[18 - tug * 8, -24], [16 - tug * 8, -20]] : undefined, rot: pull ? -0.1 - tug * 0.22 : 0, shadow: false }); }
      ctx.restore();
    });
  },
});
/* ----- END 13-3 Haunted Mansion ----- */

/* ----- BEGIN 13-4 Broomstick Race ----- */
// Pictures for the previews of Worlds 13 to 15: anything painted once and copied, and a level's own backdrop at card size
const pw13Pics = wipeable({});
function pw13Pic(key, w, h, ox, oy, fn, k = 2) { let cv = pw13Pics[key]; if (!cv) { cv = pw13Pics[key] = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(ox, oy); fn(c); } return cv; }
// put a painted picture at x, y (its own 0,0 there), turned by a and scaled by s
function pw13Put(v, key, w, h, ox, oy, x, y, a, fn, s = 1) { const ctx = v.ctx; ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1) ctx.scale(s, s); ctx.drawImage(pw13Pic(key, w, h, ox, oy, fn), -ox, -oy, w, h); ctx.restore(); }
// the backdrop of a level (js/backdrop.js scene), a third of its size: camX in card px, camY moves the layers up and down
function pw13Scene(v, name, camX = 0, camY = 0) {
  const ctx = v.ctx, S = SCENES[name], W = 960, H = 540, k = 2 / 3; if (!S) return;
  ctx.drawImage(pw13Pic('sc' + name, W, H, 0, 0, c => S.sky(c, W, H, Brush.rng(7)), k), 0, 0, 320, 180);
  S.layers.forEach((L, i) => { const w = Math.round(W * (L.w || 1.5)), up = L.tall || 0, cv = pw13Pic('sc' + name + i, w, H + up, 0, up, c => L.paint(c, w, H, Brush.rng(101 + i * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)), k), dw = w / 3; let x = -((camX * L.par) % dw + dw) % dw; for (; x < 320; x += dw) ctx.drawImage(cv, x, -up / 3 - camY * L.par, dw, (H + up) / 3); });
}
definePreview('Broomstick Race', {
  blurb: 'Race witch brooms over five haunted courses. Chain the rings, brew a spell and turn your rival into a pumpkin!',
  loop: 7, still: 3.1,
  draw(v, t) {
    const ctx = v.ctx, cam = 60 + t * 168 + Math.max(0, t - 5.1) * -168, X = wx => wx - cam, home = 1130;
    pw13Scene(v, 'spooktown', cam * 1.4);
    // roofs and the bell tower they fly past
    for (const [wx, w, h, q] of [[190, 82, 92, 3], [330, 64, 70, 8], [505, 90, 104, 5], [742, 74, 84, 11], [900, 84, 96, 2]]) { const x = X(wx); if (x > -90 && x < 410) pw13Put(v, 'bh' + q, 130, 150, 65, 140, x, 184, 0, c => SPOOK.house(c, 0, 0, w, h, { seed: q })); }
    // where everyone is: Bo casts at 2.6, Pip is a pumpkin from 2.9 to 3.8, then a comet from 4.1 and home first
    const T = (a, b) => v.ease.inOut(v.seg(t, a, b)), pump = t > 2.9 && t < 3.8, comet = t > 4.1 && t < 5.2;
    const pw = 60 + 88 + t * 168 - T(2.9, 3.8) * 58 + T(4.1, 5) * 122 + T(5.1, 5.8) * 26 - Math.max(0, t - 5.2) * 168, bw = 60 + 100 + t * 168 + T(1.4, 2.4) * 44 + T(4.4, 5.2) * -44 + T(5.3, 6.1) * 40 - Math.max(0, t - 5.6) * 168;
    const py = 92 + Math.sin(t * 1.9) * 26 - 8 * T(4.6, 5.2) + (pump ? Math.sin(v.seg(t, 2.9, 3.8) * Math.PI) * 26 : 0) + (92 - (92 + Math.sin(t * 1.9) * 26)) * T(4.4, 5), by = 74 + Math.sin(t * 1.9 + 0.9) * 26 + (112 - (74 + Math.sin(t * 1.9 + 0.9) * 26)) * T(5, 5.6);
    const hx = X(home); if (hx < 480) pw13Put(v, 'home0', 380, 280, 190, 140, hx, 92, 0, c => BROOMart.home(c, -1), 0.4);
    const rings = [[330, 98], [420, 84], [760, 66], [820, 76]]; const ring = (part) => { for (const [i, [wx, y]] of rings.entries()) { const x = X(wx); if (x < -30 || x > 350) continue; if (part < 0) for (const e of [-1, 1]) { const bx = x + e * 13 + Math.sin(t * 3 + e + i) * 1.4, by = y - 55 - (e > 0 ? 4 : 0) + Math.sin(t * 5 + e * 2 + i) * 1.4; ctx.strokeStyle = '#2a2220'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y - 35); ctx.lineTo(bx, by + 4); ctx.stroke(); v.game(() => SPOOK.patch.bat(bx, by, 9, t + i * 0.3 + e * 0.13, e)); } pw13Put(v, 'ring' + part, 60, 136, 30, 70, x, y, 0, c => BROOMart.ring(c, part, '#f0b860'), 0.62); } };
    ring(-1);
    // potions, and the one Bo grabs at 1.9
    for (const [wx, y, col, off] of [[548, 76, '#93b068', 1.95], [548, 142, '#dc8a3c', 9], [712, 126, '#7fa8b4', 4.05]]) if (t < off) { const x = X(wx); if (x > -20 && x < 340) { v.glow(x, y - 24, 26, '#ffd48c', 0.5); pw13Put(v, 'pot' + col, 72, 124, 36, 94, x, y + Math.sin(t * 3 + wx) * 2, Math.sin(t * 2) * 0.1, c => BROOMart.potion(c, col), 0.6); } }
    for (let i = 0; i < 3; i++) { const x = X(640 + i * 34) - Math.sin(t + i) * 12, y = 40 + i * 9 + Math.sin(t * 2.4 + i * 2) * 8; if (x > -20 && x < 340) v.game(() => SPOOK.patch.bat(x, y, 11, t + i * 0.2)); }
    const rider = (id, wx, y, o) => {
      const x = X(wx), col = id ? v.c.bo : v.c.pip, tilt = v.clamp(Math.cos(t * 1.9 + id * 0.9) * 0.22, -0.3, 0.3);
      if (o.comet) { for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.34 * (1 - i / 8); v.fillCircle(x - 8 - i * 9, y + Math.sin(t * 20 + i) * 2, 15 - i * 1.4, i < 2 ? '#fff0b4' : '#ffab3d'); } ctx.globalAlpha = 1; }
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const L = 12 + v.rand(Math.floor(t * 20) * 3 + i + id * 9) * 18; ctx.beginPath(); ctx.moveTo(x - 34, y - 8 + i * 8); ctx.lineTo(x - 34 - L, y - 8 + i * 8); ctx.stroke(); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.pump ? t * 9 : tilt);
      ctx.save(); ctx.scale(0.78, 0.78); ctx.drawImage(pw13Pic('broom', 128, 40, 66, 20, c => SPOOK.broom(c, 92)), -70, -10, 128, 40);
      if (!o.pump) { const sw = Math.sin(t * 11 + id) * 4; ctx.fillStyle = Brush.dark(col, 0.35); ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(-22, -14 + sw, -38, -6 + sw); ctx.lineTo(-34, 6 + sw * 0.6); ctx.quadraticCurveTo(-18, 2, -4, 6); ctx.fill(); }
      ctx.restore();
      if (o.pump) ctx.drawImage(pw13Pic('beP' + id, 76, 84, 38, 46, c => SPOOK.pumpkin(c, 0, 0, 24, { face: 5, seed: 2 })), -30, -40, 60, 66); else v.hero(id, 0, 9, { s: 0.8, face: 1, mood: o.mood || 'happy', shadow: false });
      ctx.save(); ctx.translate(0, o.pump ? -22 : -14); ctx.rotate(-0.1 + Math.sin(t * 6 + id) * 0.04); ctx.drawImage(pw13Pic('hat' + id, 60, 60, 30, 42, c => SPOOK.hat(c, 17, '#3a3034', col)), -24, -34, 48, 48); ctx.restore();
      ctx.restore();
    };
    rider(1, bw, by, { mood: t > 2.5 && t < 3.6 ? 'joy' : t > 4.6 && t < 5.4 ? 'wow' : 'happy' }); rider(0, pw, py, { pump, comet, mood: comet || t > 5 ? 'joy' : t < 1.4 ? 'grit' : 'happy' });
    if (t > 2.6 && t < 2.92) { const k = v.seg(t, 2.6, 2.9), x = v.lerp(X(bw), X(pw), k), y = v.lerp(by, py, k); v.fillCircle(x, y, 13, 'rgba(184,204,106,0.4)'); pw13Put(v, 'hex', 44, 44, 22, 22, x, y, t * 9, c => SPOOK.pumpkin(c, 0, 0, 12, { face: 2, green: 1 }), 0.7); }
    v.sparkle(X(pw), py, v.seg(t, 2.9, 3.4), '#ffb04a', 20); v.sparkle(X(pw), py, v.seg(t, 3.8, 4.2), '#ffffff', 16);
    ring(1); for (const [wx, y, a] of [[330, 98, 1.02], [420, 84, 1.5], [760, 66, 3.3], [820, 76, 3.66]]) { const k = v.seg(t, a, a + 0.5); if (k > 0 && k < 1) { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X(wx), y, 9 + k * 16, 28 + k * 22, 0, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; } }
    if (hx < 520) pw13Put(v, 'home1', 720, 700, 360, 430, hx, 92, 0, c => BROOMart.home(c, 1), 0.4);
    const pop = (s, x, y, a, b, col, size) => { const k = v.seg(t, a, b); if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - v.seg(k, 0.75, 1); v.label(s, x, y - k * 8, size * (0.7 + 0.3 * v.ease.back(v.seg(k, 0, 0.25))), col); ctx.restore(); };
    pop('2 in a row!', X(420), 40, 1.5, 2.2, '#ffe9a0', 11); pop('PUMPKIN!', X(pw) + 6, 48, 2.95, 3.8, '#c8dc94', 17); pop('WHOOSH!', Math.min(X(pw), 250), 58, 4.15, 4.9, '#ffd35c', 17);
    for (const [x, y, a, n] of [[70, 74, 5.3, 30], [130, 50, 5.6, 26], [40, 100, 5.9, 24]]) v.confetti(x, y, v.seg(t, a, a + 1.1), n);
    if (t > 5.2) { const k = v.ease.back(v.seg(t, 5.2, 5.5)); v.pill('Pip wins!', 66, 24, { size: 13 * k + 0.01, bg: v.c.pip, body: false }); }
    // an iris closes on the pumpkin's mouth and opens on the start
    const cl = v.seg(t, 6.45, 7), op = v.seg(t, 0, 0.45), r = cl > 0 ? 340 * (1 - v.ease.inOut(cl)) : op < 1 ? 340 * v.ease.inOut(op) : -1; if (r >= 0) { const cx = cl > 0 ? hx : 120, cy = 92; ctx.fillStyle = '#161214'; ctx.beginPath(); ctx.rect(0, 0, v.W, v.H); ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2, true); ctx.fill(); if (r > 1) { ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 3; v.circle(cx, cy, r); ctx.stroke(); } }
  },
});
/* ----- END 13-4 Broomstick Race ----- */

