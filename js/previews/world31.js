/* Pip & Bo - Level previews for World 31 Shrunk in the Backyard. Each level's preview sits between
   its own BEGIN/END lines and paints with the level's own art. */
'use strict';

// ----- BEGIN 31-1 Lawnmower Escape -----
// Three shots of the level's own art: Bo bends the grass and Pip cuts it with the Chomper's teeth right behind them;
// the roller skate flies over the brook; the Chomper can't stop and splashes into the pool, they sit on the rubber duck.
{
  const put = (v, sp, x, y, k, r = 0, kx = 1) => { const c = v.ctx; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(k * kx, k); v.game(() => blitSprite(sp, 0, 0)); c.restore(); }, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const land = (v, off, gy, look = 'meadow') => v.pic('mwland' + look, [0, 0, 1800, 260], c => v.game(() => { Slope.paint(c, { f: x => 22 + Math.sin(x / 1800 * Math.PI * 4) * 6, x0: -99, x1: 1999, from: -99, to: 1999, depth: 300, t: Terra.look(look), id: 'pvm' + look }, 0, 1800, 0, 260); }), -(off % 560), gy - 11, 0.5);
  const beast = (v, x, y, k, o) => { const c = v.ctx; c.save(); c.translate(x, y); c.scale(k, k); v.game(() => MOWA.mower(0, 0, o)); c.restore(); };
  const thorn = (v, x, y, a) => { const c = v.ctx; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#d8485a'; c.beginPath(); c.moveTo(0, -3.4); c.quadraticCurveTo(12, -4, 20, 1.4); c.quadraticCurveTo(10, 2, 0, 3.4); c.fill(); c.strokeStyle = '#4a1028'; c.lineWidth = 0.9; c.stroke(); c.fillStyle = '#6faa48'; c.fillRect(-4, -2.4, 6, 4.8); c.restore(); };
  definePreview('Lawnmower Escape', {
    blurb: 'You are tiny and the lawnmower is awake! Bend, slash, float, skate, and run for the pool.',
    loop: 9.2, still: 1.35,
    draw(v, t) {
      const c = v.ctx;
      if (t < 3.1) { // the wall of grass
        const gy = 150, cut = 1.75, run = Math.max(0, t - cut - 0.15), off = run * 120, hits = Math.floor(Math.min(t, cut) / 0.35), jolt = Math.sin(t * 60) * 0.8, mx = 70 + Math.min(t, cut) * 22 + Math.max(0, t - cut) * 4;
        c.save(); c.translate(0, jolt); v.scene('gdnMorning', 100 + off * 0.7, { y: 2 }); for (let i = 0; i < 5; i++) put(v, MOWA.pic.tall(i * 3 + 1), 60 + i * 74 - off % 370 + (i * 74 + 60 - off % 370 < -40 ? 370 : 0), gy + 2, 0.32, Math.sin(t * 2 + i) * 0.03); land(v, off, gy); beast(v, mx, gy + 3, 0.36, { t, turn: t * 5, shake: 1, lamp: 1 });
        const gx = 236 - off; for (let k = 0; k < 8; k++) { const up = t < cut && k < 8 - hits * 1.4, u = t < cut ? 1 : (t - cut) / 0.5; if (gx < -60) break; const x = gx - 14 + (k * 5 % 8) * 5.4; if (up) put(v, MOWA.pic.blade(k), x, gy + 2, 0.4, 0.42 + Math.sin(t * 40) * 0.02, k & 1 ? 1 : -1); else { put(v, MOWA.pic.stub(k), x, gy + 2, 0.42); if (u < 1) { c.globalAlpha = 1 - u; put(v, MOWA.pic.blade(k), x + u * 20, gy - 6 - Math.sin(u * 3) * 10, 0.38, 0.4 + u * 1.4); c.globalAlpha = 1; } } }
        const sw = t < cut ? (t % 0.35) / 0.35 : 1, a = t < cut ? -1.9 + Math.min(1, sw * 2) * 2.5 : -0.7, x0 = 200 + Math.min(run * 26, 40), px = x0 + 14, bx = x0 - 14; for (const [id, x] of [[1, bx], [0, px]]) v.hero(id, x, gy, { s: 0.62, face: 1, vx: run ? 260 : 0, pose: !run && id ? 'pull' : undefined, mood: run ? 'scared' : 'grit' }); if (t < cut && sw < 0.6) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(px + 4, gy - 11, 25, a - 1.3, a); c.stroke(); } thorn(v, px + 8, gy - 10, a);
        for (let i = 0; i < 12; i++) { const u = (t * 1.5 + i * 0.37) % 1, q = i * 0.618 % 1; c.globalAlpha = 1 - u; put(v, MOWA.clip(i), mx + 4 + u * (20 + q * 90), gy - 26 - (u * (60 + q * 70) - u * u * 90), 0.4, u * 8 + i); c.globalAlpha = 1; } c.restore(); if (t > 0.3 && t < 1.5) v.label('CHOP CHOP!', 226, 34, 14, '#d8ff9a'); if (t > cut && t < cut + 0.9) v.label('SNIP!', 232, 44 - (t - cut) * 10, 20, '#ffe07a');
      } else if (t < 6) { // over the brook
        const q = t - 3.1, gy = 148, off = q * 190, u = clamp((q - 0.75) / 1.25, 0, 1), sx = 176, sy = gy - Math.sin(u * Math.PI) * 36, rot = u > 0 && u < 1 ? (u - 0.45) * 0.42 : 0, g0 = 176 + 0.75 * 190 - off + 34, g1 = g0 + 190;
        v.scene('gdnRock', 200 + off * 0.6, { y: 4 }); c.save(); c.beginPath(); c.rect(-9, 0, Math.max(0, g0 + 9), v.H); c.rect(g1, 0, 400, v.H); c.clip(); land(v, off, gy); for (let i = 0; i < 9; i++) { const X = ((i * 61 - off) % 549 + 549) % 549 - 60; if (X < g0 - 30 || X > g1 + 26) { c.fillStyle = 'rgba(60,40,50,0.4)'; c.fillRect(X, gy - 3, 58, 14); c.fillStyle = ['#c9bda9', '#b9ada4', '#d2c4aa'][i % 3]; c.fillRect(X + 1, gy - 5, 56, 12); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(X + 3, gy - 5, 52, 1.6); } } c.restore();
        if (g1 > 0 && g0 < v.W) { const w = c.createLinearGradient(0, gy + 8, 0, v.H); w.addColorStop(0, '#8fe0e8'); w.addColorStop(1, '#1f6480'); c.fillStyle = w; c.fillRect(g0, gy + 10, g1 - g0, 40); c.strokeStyle = '#eaffff'; c.lineWidth = 1.4; c.beginPath(); for (let x = g0; x <= g1; x += 6) c.lineTo(x, gy + 10 + Math.sin(x * 0.12 + t * 6) * 1.4); c.stroke(); put(v, MOWA.pic.lily(1), (g0 + g1) / 2, gy + 12, 0.42); put(v, MOWA.pic.frog(1), (g0 + g1) / 2 - 4, gy + 11, 0.3); c.strokeStyle = '#8a5a38'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(g0 - 52, gy); c.lineTo(g0 + 2, gy - 18); c.moveTo(g0 - 4, gy - 14); c.lineTo(g0 - 4, gy + 16); c.moveTo(g1 + 2, gy + 14); c.lineTo(g1 + 2, gy - 16); c.stroke(); c.strokeStyle = '#d8a468'; c.lineWidth = 2; c.beginPath(); c.moveTo(g0 - 52, gy - 1.5); c.lineTo(g0 + 2, gy - 19.5); c.stroke(); }
        beast(v, 74 + Math.sin(q * 2) * 8, gy + 3, 0.34, { t, turn: t * 8, shake: 1, lamp: 1 }); c.save(); c.translate(sx, sy); c.rotate(rot); c.scale(0.42, 0.42); v.game(() => { for (const x of [-92, -64, 70, 98]) { ctx.save(); ctx.translate(x, -24); ctx.rotate(t * 14); blitSprite(MOWA.pic.skwheel(), 0, 0); ctx.restore(); } }); c.restore();
        c.save(); c.translate(sx, sy); c.rotate(rot); v.hero(1, -27, -90, { s: 0.6, face: 1, mood: 'joy', shadow: false, pose: u > 0 && u < 1 ? 'cheer' : undefined }); c.scale(0.42, 0.42); v.game(() => blitSprite(MOWA.pic.skate(), 0, 0)); c.restore(); c.save(); c.translate(sx, sy); c.rotate(rot); v.hero(0, 26, -46, { s: 0.6, face: 1, mood: 'joy', pose: 'sit', shadow: false }); thorn(v, 34, -56, -0.7); c.restore();
        c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const l = ((q * 420 + i * 57) % 90); c.beginPath(); c.moveTo(110 - l, sy - 16 - i * 13); c.lineTo(84 - l, sy - 16 - i * 13); c.stroke(); } if (u > 0.05 && u < 0.95) v.label('WHEEEE!', 262, 30, 19, '#ffe07a');
      } else { // the pool
        const q = t - 6, wl = 142, fly = clamp(q / 0.95, 0, 1), dive = clamp((q - 0.45) / 0.5, 0, 1), sunk = clamp((q - 0.95) / 1.2, 0, 1), bob = Math.sin(t * 3) * 1.6, shake = q > 0.95 && q < 1.3 ? Math.sin(q * 80) * (1.3 - q) * 9 : 0;
        c.save(); c.translate(0, shake); v.scene('mowPool', 140, { y: 0 }); const w = c.createLinearGradient(0, wl, 0, v.H); w.addColorStop(0, '#6fd0ec'); w.addColorStop(1, '#1a6cae'); c.fillStyle = w; c.fillRect(0, wl - 3, v.W, 60); for (let i = 0; i < 27; i++) { c.fillStyle = i & 1 ? '#1f7fc0' : '#f0fbff'; c.fillRect(i * 12, wl - 11, 11.4, 7); } land(v, 0, 1200);
        beast(v, 34 + Math.min(q, 0.95) * 128 + sunk * 6, wl - 6 + dive * dive * 40 + sunk * 24, 0.32, { t, turn: t * 8, shake: 1 - sunk, lamp: 1 - sunk * 0.8, mad: 1, rot: dive * 0.3 }); put(v, MOWA.pic.duck(), 248, wl + 6 + bob, 0.36, Math.sin(t * 2) * 0.04);
        const x = v.lerp(60, 238, fly), y = v.lerp(120, wl - 33, fly) - Math.sin(fly * Math.PI) * 74 + (fly >= 1 ? bob : 0); for (const id of [0, 1]) v.hero(id, x + (id ? -17 : 2), y + (id && fly < 1 ? 7 : 0), { s: 0.6, face: fly < 1 || q > 1.6 ? 1 : -1, rot: fly < 1 ? q * 6 : 0, pose: q > 1.4 ? 'cheer' : fly < 1 ? undefined : 'sit', mood: q > 1 ? 'joy' : 'scared', shadow: false });
        c.fillStyle = 'rgba(70,180,226,0.5)'; c.beginPath(); c.moveTo(0, v.H + 9); for (let i = 0; i <= v.W; i += 8) c.lineTo(i, wl + Math.sin(i * 0.07 + t * 5) * 1.8); c.lineTo(v.W, v.H + 9); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= v.W; i += 8) c.lineTo(i, wl + Math.sin(i * 0.07 + t * 5) * 1.8); c.stroke();
        if (q > 0.95 && q < 2.1) { const s = q - 0.95; for (let i = 0; i < 44; i++) { const a = -1.57 + (i * 0.618 % 1 - 0.5) * 1.9, r = 90 + (i * 53 % 160), X = 150 + (i * 29 % 40 - 20) + Math.cos(a) * r * s, Y = wl + Math.sin(a) * r * s + 210 * s * s; if (Y < wl + 6) v.fillCircle(X, Y, (1.4 + i % 5 * 0.8) * (1.25 - s) + 0.4, i % 3 ? 'rgba(236,250,255,0.95)' : 'rgba(150,214,244,0.95)'); } }
        c.restore(); if (q > 1 && q < 2) v.label('SPLASH!', 118, 58 - (q - 1) * 8, 24, '#ffffff'); if (q > 1.6) v.confetti(244, 70, q - 1.6);
      }
      const f = Math.max(1 - Math.min(Math.abs(t - 3.1), Math.abs(t - 6)) / 0.16, 1 - t / 0.2, (t - 9) / 0.2); if (f > 0) { c.fillStyle = 'rgba(236,255,214,' + Math.min(1, f) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 31-1 Lawnmower Escape -----

// ----- BEGIN 31-2 Ant Hill Heist -----
// The crumb on its way out: a guard's lamp sweeps over (Hide!), they carry on, and then the flood comes and the crumb is
// a sled with a wave behind it. Painted with the level's own art (ANTS); the still parts are pictures painted once.
{
  const pics = wipeable({}), pic = (key, w, h, fn) => { let q = pics[key]; if (!q) { q = pics[key] = document.createElement('canvas'); q.width = w * 3; q.height = h * 3; const c = q.getContext('2d'); c.scale(3, 3); fn(c, w, h); } return q; };
  const hall = (v, key, cols, glow, floor) => pic(key, v.W + 200, v.H, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h), R = Brush.rng(key.length); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = 20 + i * 62 + R(-14, 14), y = R(56, 112), r = R(9, 17), q = c.createRadialGradient(x, y, 2, x, y, r * 2.6); q.addColorStop(0, glow + '88'); q.addColorStop(1, glow + '00'); c.fillStyle = q; c.fillRect(x - 60, y - 60, 120, 120); c.fillStyle = glow; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.fill(); }
    c.fillStyle = 'rgba(20,8,14,0.35)'; for (let i = 0; i < 7; i++) { const x = 40 + i * 84; c.beginPath(); c.moveTo(x - 22, 0); c.quadraticCurveTo(x - 4, 80, x - 20, h); c.lineTo(x + 20, h); c.quadraticCurveTo(x + 4, 80, x + 24, 0); c.fill(); }
    for (const [y0, side, amp] of [[20, 0, 7], [floor, h, 4]]) { c.beginPath(); c.moveTo(0, side); for (let x = 0; x <= w; x += 6) c.lineTo(x, y0 + Math.sin(x * 0.045 + side) * amp * (side ? 0 : 1)); c.lineTo(w, side); c.closePath(); const e = c.createLinearGradient(0, y0 - 8, 0, side || -10); e.addColorStop(0, side ? cols[1] : '#1c0e14'); e.addColorStop(0.25, '#2a171a'); e.addColorStop(1, '#160b10'); c.fillStyle = e; c.fill(); if (side) { c.strokeStyle = glow; c.globalAlpha = 0.55; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; } }
    c.strokeStyle = '#8a6a52'; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = i * 21 + R(0, 12), l = R(8, 26); c.lineWidth = R(0.8, 2); c.beginPath(); c.moveTo(x, 16); c.quadraticCurveTo(x + 5, 16 + l * 0.6, x + R(-5, 5), 18 + l); c.stroke(); }
  });
  const crumb = (v, x, y, rot) => { const c = v.ctx; c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.62, 0.62); c.drawImage(pic('crumb', 170, 92, q => { q.translate(85, 50); MODES.antheist.paintCrumb(q); }), -85, -50, 170, 92); c.restore(); };
  const ant = (v, x, y, s, f, t, up) => { const c = v.ctx; c.save(); c.translate(x, y); c.scale(f * s, up ? -s : s); ANTS.legs(c, t); c.drawImage(pic('ant', 150, 100, q => { q.translate(78, 88); ANTS.body(q, 'soldier'); }), -78, -88, 150, 100); c.restore(); };
  const baby = (v, x, y, t) => { const c = v.ctx; for (let i = 0; i < 4; i++) { c.fillStyle = '#ffd9dd'; c.strokeStyle = '#b06a78'; c.lineWidth = 0.8; c.beginPath(); c.arc(x + i * 5, y - Math.abs(Math.sin(t * 6 + i)) * 1.6, 4.4 + (i === 3 ? 1 : 0), 0, 6.3); c.fill(); c.stroke(); } v.fillCircle(x + 14, y - 2, 1.2, '#2a1018'); v.fillCircle(x + 18, y - 2, 1.2, '#2a1018'); };
  definePreview('Ant Hill Heist', {
    blurb: 'Carry a giant cookie crumb past the guards, wake the queen, then ride it out of the flood!',
    loop: 8.4, still: 2.5,
    draw(v, t) {
      const c = v.ctx, fl = 142;
      if (t < 4.6) { // the guard's lamp
        c.drawImage(hall(v, 'warm', ['#2a160f', '#7a4420', '#3a1f14'], '#ffb24a', fl), -t * 14, 0, v.W + 200, v.H);
        const cx = 84 + v.seg(t, 0, 1.3) * 56 + v.seg(t, 3.5, 4.6) * 90, hid = t > 1.4 && t < 3.45, ax = v.lerp(310, -20, v.seg(t, 0.2, 4.2)), lx = ax - 26;
        const g = c.createLinearGradient(0, 40, 0, fl); g.addColorStop(0, 'rgba(255,226,140,0.7)'); g.addColorStop(1, 'rgba(255,226,140,0.16)'); c.fillStyle = g; c.beginPath(); c.moveTo(lx - 2, 44); c.lineTo(lx + 2, 44); c.lineTo(lx + 34, fl); c.lineTo(lx - 34, fl); c.fill(); c.fillStyle = 'rgba(255,236,170,0.4)'; c.beginPath(); c.ellipse(lx, fl + 1, 34, 5, 0, 0, 6.3); c.fill();
        ant(v, ax, 25, 0.5, -1, t * 9, true);
        if (hid) { crumb(v, cx, fl - 17, Math.sin(t * 40) * 0.01); for (const id of [0, 1]) v.hero(id, cx + (id ? 40 : -40), fl, { s: 0.52, face: id ? -1 : 1, crouch: 1, armL: 0.7, armR: 0.7 }); }
        else { for (const id of [0, 1]) v.hero(id, cx + (id ? 24 : -24), fl - Math.abs(Math.sin(t * 11 + id * 2)) * 2, { s: 0.62, face: 1, armL: Math.PI, armR: Math.PI }); crumb(v, cx, fl - 45 - Math.abs(Math.sin(t * 11)) * 1.6, Math.sin(t * 11) * 0.03); }
        const top = hid ? fl - 46 : fl - 75; baby(v, cx - 12, top, hid ? 0 : t);
        if (hid && Math.abs(lx - cx) < 60) { v.fillCircle(ax + 8, 74, 9, 'rgba(24,22,30,0.88)'); v.label('?', ax + 8, 75, 13, '#ffd447'); }
        if (t > 1.3 && t < 2.2) v.label('Hide!', cx, 60, 14, v.c.gold);
      } else { // the flood
        const q = t - 4.6; c.save(); c.translate(v.W / 2, v.H / 2); c.rotate(0.22); c.scale(1.24, 1.24); c.translate(-v.W / 2, -v.H / 2);
        c.drawImage(hall(v, 'cold', ['#0b1420', '#2f5570', '#101d2c'], '#7fc8e8', fl), -((q * 150) % 190), 0, v.W + 200, v.H);
        const wx = 84 + Math.sin(q * 3) * 8, hop = q > 1.5 && q < 2.3 ? Math.sin((q - 1.5) / 0.8 * Math.PI) * 30 : 0, rx = 380 - q * 118;
        c.strokeStyle = '#7d5636'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(rx, fl + 6, 16, Math.PI, 0); c.stroke(); c.strokeStyle = '#c09462'; c.lineWidth = 2; c.beginPath(); c.arc(rx, fl + 5, 18, Math.PI * 1.1, -0.5); c.stroke();
        const g = c.createLinearGradient(0, 50, 0, fl); g.addColorStop(0, 'rgba(190,235,250,0.95)'); g.addColorStop(1, 'rgba(28,84,130,0.95)'); c.fillStyle = g; c.beginPath(); c.moveTo(-40, fl); c.lineTo(-40, 52); c.quadraticCurveTo(wx - 26, 54, wx - 8, 92); c.quadraticCurveTo(wx, 120, wx + 10, fl); c.fill();
        for (let i = 0; i < 15; i++) { const k = i / 14; v.fillCircle(wx + 8 - k * k * 44 + Math.sin(q * 13 + i * 2) * 3, fl - 4 - k * 86, 7 + Math.sin(i * 3 + q * 9) * 3, i & 1 ? '#ffffff' : '#d3eefa'); }
        const x = 168 + Math.sin(q * 2) * 6; crumb(v, x, fl - 18 - hop, -hop * 0.006); for (const id of [0, 1]) v.hero(id, x + (id ? 20 : -20), fl - 40 - hop, { s: 0.6, face: 1, armL: hop ? 2.7 : 1.3, armR: hop ? 2.7 : 1.3 }); baby(v, x - 9, fl - 44 - hop, q * 2); c.restore();
        if (q < 1.1) v.label('FLOOD!', v.W / 2, 34, 19, '#c4f0ff'); if (q > 1.5 && q < 2.3) v.label('HUP!', v.W / 2 + 20, 40, 16, v.c.gold);
      }
      const f = Math.max(1 - Math.abs(t - 4.6) / 0.18, 1 - t / 0.2, (t - 8.2) / 0.2); if (f > 0) { c.fillStyle = 'rgba(12,8,12,' + Math.min(1, f) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 31-2 Ant Hill Heist -----

// ----- BEGIN 31-3 Bird Attack Dash -----
// Three shots of the level's own art: the robin dives among the cabbages and Bo's leaf saves them (THUNK!); she hops after
// them through the flowers; then they ride her home over the garden, through a ring of cherries.
{
  const land = (v, off, gy, look = 'meadow') => v.pic('land' + look, [0, 0, 1800, 260], c => v.game(() => { Slope.paint(c, { f: x => 22 + Math.sin(x / 1800 * Math.PI * 4) * 7, x0: -99, x1: 1999, from: -99, to: 1999, depth: 300, t: Terra.look(look), id: 'pv3' + look }, 0, 1800, 0, 260); }), -off, gy - 11, 0.5);
  const put = (v, sp, x, y, k) => { const c = v.ctx; c.save(); c.translate(x, y); c.scale(k, k); v.game(() => blitSprite(sp, 0, 0)); c.restore(); };
  const bird = (v, o) => v.game(() => { ctx.save(); BIRD.robin(Object.assign({ f: 1, mood: 'hunt' }, o)); ctx.restore(); }), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  definePreview('Bird Attack Dash', {
    blurb: 'A robin as big as a house is hungry! Hide, feed her, hold up a leaf, and win a ride home.',
    loop: 9, still: 1.62,
    draw(v, t) {
      const c = v.ctx;
      if (t < 3.1) { // the dive
        const gy = 150, x = 96 + ease(t / 1.05) * 96, dive = clamp((t - 0.95) / 0.5, 0, 1), up = clamp((t - 2.25) / 0.7, 0, 1), jolt = t > 1.45 && t < 1.75 ? Math.sin(t * 70) * (1.75 - t) * 9 : 0;
        c.save(); c.translate(0, jolt); v.scene('gdnVeg', 60 + t * 5, { y: 2 }); put(v, BIRD.pic.cabbage(0), 44, gy + 2, 0.42); land(v, 60, gy);
        const k = dive * dive, bx = v.lerp(-60, 98, k) - up * 210, by = v.lerp(26, 152, k) - ease(up) * 170; if (t < 1.45) { c.fillStyle = 'rgba(30,12,30,' + (0.18 + 0.22 * dive) + ')'; c.beginPath(); c.ellipse(x + 4, gy + 3, 62 - dive * 18, 5, 0, 0, 6.3); c.fill(); }
        for (const id of [0, 1]) v.hero(id, x + (id ? 13 : -13), gy, { s: 0.6, face: t > 1.15 ? -1 : 1, mood: t > 0.7 && t < 2.2 ? 'scared' : t >= 2.2 ? 'joy' : 'happy', hands: id && t > 0.95 ? [[-10, -30], [10, -30]] : undefined, sq: t > 1.45 && t < 1.7 ? 0.2 : 0 });
        if (t > 0.95) put(v, BIRD.pic.leaf(0), x + 1, gy - 25 + (t > 1.45 && t < 1.8 ? 5 : 0), 0.5);
        if (t > 0.9) { const flying = t < 1.45 || up > 0; bird(v, flying ? { x: bx, y: by - 40, s: 0.36, wing: t < 1.45 ? -0.5 + Math.sin(t * 24) * 0.3 : Math.sin(t * 20), sweep: t < 1.45 ? 0.6 : 0, legs: 'tuck', lean: t < 1.45 ? 0.3 : -0.2, beak: t < 1.45 ? 0.75 : 0.1, mood: up ? 'dizzy' : 'hunt', head: 0.2 } : { x: 92, y: gy + 3, s: 0.36, wing: null, head: 0.5, hx: 70, hy: 96, beak: 0.12, sq: 0.16 * Math.max(0, 1 - (t - 1.45) * 4), legs: 'stand', mood: t > 1.9 ? 'dizzy' : 'hunt' }); }
        c.restore(); if (t > 0.35 && t < 1.2) v.label('LOOK OUT!', x, gy - 50, 13, '#ffcf5a'); if (t > 1.47 && t < 2.3) v.label('THUNK!', x + 34, gy - 66 - (t - 1.47) * 8, 18, '#ffffff');
      } else if (t < 6) { // the chase
        const q = t - 3.1, gy = 152, off = 20 + q * 168, st = q * 2.6, hopY = Math.abs(Math.sin(st * Math.PI)) * 17, hero = 214 + Math.sin(q * 2) * 8, jit = Math.max(0, 1 - ((st % 1) * 4)) * 2.4;
        c.save(); c.translate(0, jit); v.scene('gdnMorning', 120 + off * 0.6, { y: 2 }); land(v, off, gy);
        for (const [id, X] of [[0, 1], [1, -1]]) { const x = hero + X * 17, j = q > 1.15 + (id ? 0.14 : 0) && q < 1.85 + (id ? 0.14 : 0) ? Math.sin((q - 1.15 - (id ? 0.14 : 0)) / 0.7 * Math.PI) * 28 : 0; v.hero(id, x, gy - j, { s: 0.62, face: 1, vx: 260, air: j > 0, mood: id ? 'scared' : 'grit' }); }
        { const x = 214 + (1.55 - q) * 168; if (x > -30 && x < 350) put(v, BIRD.pic.root(0), x, gy + 1, 0.56); }
        bird(v, { x: 74 + Math.sin(q * 1.6) * 10, y: gy + 4 - hopY, s: 0.4, legs: [[-26 + Math.sin(st * 6.28) * 22, 0], [26 - Math.sin(st * 6.28) * 22, 0]], lean: 0.14, head: 0.14, hx: 18, hy: 26, wing: -0.35 + Math.sin(t * 13) * 0.4, beak: 0.3 + 0.3 * Math.sin(t * 9), eye: [0.8, 0.6] });
        c.restore(); for (let i = 0; i < 6; i++) { const u = (q * 1.7 + i / 6) % 1; v.fillCircle(66 - u * 60, gy - 2 - u * 12, 3 + u * 6, 'rgba(196,150,110,' + 0.5 * (1 - u) + ')'); } if (q < 1.1) v.label('RUN!', v.W / 2 + 50, 40, 22, '#ffcf5a');
      } else { // the ride home
        const q = t - 6, y = 98 + Math.sin(q * 2.3) * 12, rx = 380 - q * 128; v.scene('gdnSky', 100 + q * 60, { y: 0 });
        const ring = front => { c.strokeStyle = '#4d8a3a'; c.lineWidth = 4; c.beginPath(); c.ellipse(rx, 90, 22, 66, 0, front ? -1.57 : 1.57, front ? 1.57 : 4.71); c.stroke(); for (let i = 0; i < 6; i++) { const a = (front ? -1.35 : 1.8) + i * 0.54; v.fillCircle(rx + Math.cos(a) * 22, 90 + Math.sin(a) * 66, 4.8, '#d8202c'); v.fillCircle(rx + Math.cos(a) * 22 - 1.4, 90 + Math.sin(a) * 66 - 1.6, 1.3, '#ffd8d4'); } };
        ring(false); bird(v, { x: 150, y: y + 6, s: 0.34, wing: Math.sin(t * 10.5) * 0.9, lean: 0.12, legs: 'tuck', mood: 'happy', head: 0.02, hx: 14, hy: 16, beak: 0.1 });
        for (const id of [0, 1]) v.hero(id, 150 + (id ? -22 : 2), y - 33 + (id ? 5 : 0), { s: 0.6, face: 1, pose: 'cheer', mood: 'joy', shadow: false }); ring(true);
        const u = q - 1.62; if (u > 0) { v.confetti(178, 80, u); if (u < 1) v.label('WHEEE!', 176, 30 - u * 8, 18, '#ffe07a'); }
      }
      const f = Math.max(1 - Math.min(Math.abs(t - 3.1), Math.abs(t - 6)) / 0.16, 1 - t / 0.2, (t - 8.8) / 0.2); if (f > 0) { c.fillStyle = 'rgba(255,236,200,' + Math.min(1, f) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 31-3 Bird Attack Dash -----

// ----- BEGIN 31-4 Snail Race -----
// One big hill. Pip mashes at the top, the snail panics ("EEK!") and its shell rolls down past Bo, over the ramp, to the
// finish. Painted with the level's own art (SHRUNK.snailArt, GDN); the still parts are pictures painted once.
{
  const pics = wipeable({}), pic = (key, w, h, fn) => { let q = pics[key]; if (!q) { q = pics[key] = document.createElement('canvas'); q.width = w * 3; q.height = h * 3; const c = q.getContext('2d'); c.scale(3, 3); fn(c); } return q; };
  const Y = x => { const u = Math.max(0, Math.min(1, (x - 100) / 170)); return 88 + 58 * u * u * (3 - 2 * u) - 9 * Math.max(0, 1 - Math.abs(x - 60) / 60); };
  const back = v => pic('back', v.W, v.H, c => {
    Brush.sky(c, v.W, v.H, [[0, '#4fa9e6'], [0.5, '#a5daf4'], [1, '#f6f6d4']], { sun: [262, 30, 11, '#ffe08a'], seed: 4 });
    for (const [x, y, w] of [[60, 34, 80], [196, 22, 66], [300, 50, 70]]) Brush.cloud(c, x, y, w, { lite: '#ffffff', mid: '#eef3fb', dark: '#bcd0ea' }, x);
    GDN.planks(c, v.W, 96, v.H, 26, '#d8b088', 4);
    GDN.tulip(c, 34, 128, 92, { col: '#ff6f9f' }, 2); GDN.daisy(c, 92, 130, 100, { col: '#fffaf2' }, 3); GDN.poppy(c, 158, 160, 116, { col: '#f2583c' }, 4); GDN.bell(c, 206, 160, 96, { col: '#7f8cf0' }, 5); GDN.daisy(c, 246, 164, 104, { col: '#ffe0ee' }, 6);
    for (let i = 0; i < 9; i++) GDN.tuft(c, 12 + i * 38, 140 + (i % 3) * 6, 56 + (i * 17) % 30, 4, i & 1 ? '#4f9f45' : '#63b44c', i);
    const line = d => { for (let x = -4; x <= v.W + 4; x += 4) c.lineTo(x, Y(x) + d); }, lineB = d => { for (let x = v.W + 4; x >= -4; x -= 4) c.lineTo(x, Y(x) + d); };
    const g = c.createLinearGradient(0, 90, 0, v.H); g.addColorStop(0, '#7d4f33'); g.addColorStop(1, '#3e2434'); c.fillStyle = g; c.beginPath(); line(12); c.lineTo(v.W + 4, v.H + 4); c.lineTo(-4, v.H + 4); c.fill();
    for (const [a, b, col] of [[-9, 14, '#6b4630'], [-8, 12, '#8a6040'], [-6, 9, '#b98a5a'], [-3, 6, '#cda272']]) { c.fillStyle = col; c.beginPath(); line(a); lineB(b); c.fill(); }
    Brush.grass(c, -4, v.W + 4, x => Y(x) - 7, 6, ['#3f9444', '#5cb84a', '#8fdb62'], 3); Brush.grass(c, -4, v.W + 4, x => Y(x) + 14, 5, ['#3f9444', '#5cb84a', '#8fdb62'], 5);
  });
  definePreview('Snail Race', {
    blurb: 'Tap to race your snail, but scare it and it hides. Downhill, the shell rolls!',
    loop: 5.6, still: 3.35,
    draw(v, t) {
      const c = v.ctx, A = SHRUNK.snailArt, put = (key, w, h, x, y, k, rot, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(pic(key, w, h, q => { q.translate(w / 2, h / 2); q.scale(k, k); fn(q); }), -w / 2, -h / 2, w, h); c.restore(); };
      c.drawImage(back(v), 0, 0, v.W, v.H);
      for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { c.fillStyle = (i + k) & 1 ? '#26222e' : '#fff8ea'; c.fillRect(296 + k * 4, Y(298) - 7 + i * 3.5, 4, 3.5); }
      // Pip: taps to the top, panics at 1.5, rolls from 1.9, flies off the ramp; Bo crawls on
      const pk = v.seg(t, 1.9, 3.9), px = t < 1.5 ? v.lerp(14, 92, v.seg(t, 0, 1.5)) : t < 1.9 ? 92 : v.lerp(92, 318, pk * pk * 0.55 + pk * 0.45), eek = t > 1.5, bx = v.lerp(78, 262, v.seg(t, 0, 5.6)), fly = px > 246 && px < 312 ? Math.sin((px - 246) / 66 * Math.PI) * 26 : 0;
      put('ramp', 40, 26, 240, Y(240) - 1, 0.36, 0.06, q => { q.translate(0, 18); A.ramp(q); });
      const sl = x => Math.atan((Y(x + 4) - Y(x - 4)) / 8), snail = (id, x, y, hid, roll) => {
        const y0 = y + (id ? 5 : 0), col = id ? '#5a94ff' : '#ff8248', st = Math.sin(t * 9 + id) * 0.8; c.fillStyle = 'rgba(30,14,40,0.3)'; c.beginPath(); c.ellipse(x, Y(x) + (id ? 5 : 0) + 0.6, 13, 2.2, sl(x), 0, 6.3); c.fill();
        c.save(); c.translate(x, y0); c.rotate(sl(x) * (fly && !id ? 0.2 : 1));
        if (!hid) { c.fillStyle = id ? '#c9d7e6' : '#f0dcae'; c.strokeStyle = id ? '#6f86a8' : '#a8845a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-16 - st, 0); c.quadraticCurveTo(-8, -5, 5, -5); c.quadraticCurveTo(8, -13, 13, -13); c.quadraticCurveTo(19, -10, 15 + st, 0); c.closePath(); c.fill(); c.stroke(); for (const s of [0, 1]) { v.line(12 + s * 2.4, -12, 12 + s * 4, -20, id ? '#8fa4c2' : '#c8a878', 1.4); v.fillCircle(12 + s * 4, -21, 2.4, '#ffffff'); v.fillCircle(12.8 + s * 4, -21, 1.1, '#241c34'); } }
        c.save(); c.translate(hid ? 0 : -3, hid ? -9.4 : -12); c.rotate(roll); c.drawImage(pic('shell' + id, 22, 22, q => { q.translate(11, 11); q.scale(0.39, 0.39); A.shell(q, col, id ? v.c.boDark : v.c.pipDark); }), -11, -11, 22, 22); c.restore();
        v.hero(id, hid ? 0 : -3, hid ? -18 : -21, { s: 0.42, face: 1, rot: hid && roll ? Math.sin(t * 12) * 0.12 : 0.08, mood: hid ? 'wow' : 'grit', shadow: false }); c.restore();
      };
      snail(1, bx, Y(bx), false, 0);
      if (eek && pk > 0 && pk < 1) for (let i = 0; i < 4; i++) v.line(px - 14 - i * 3, Y(px) - fly - 4 - i * 4, px - 26 - i * 8, Y(px - 12) - fly - 4 - i * 4, 'rgba(255,255,255,0.6)', 1.4);
      snail(0, px, Y(px) - fly, eek, pk * 17);
      if (t > 1.5 && t < 2.1) v.label('EEK!', px + 4, Y(px) - 44, 14, v.c.gold);
      if (t > 2.2 && t < 3.3) v.label('ROLL!', px - 4, Y(px) - fly - 46, 13, '#ffb03d');
      if (t > 3.9) { v.label('Pip wins!', 236, 34, 14, v.c.gold); v.confetti(286, 90, t - 3.9); }
    },
  });
}
// ----- END 31-4 Snail Race -----
