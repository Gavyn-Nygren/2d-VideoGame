/* Pip & Bo - Level previews for World 31 Shrunk in the Backyard. Helpers are prefixed pw31. Each level's preview sits
   between its own BEGIN/END lines. */
'use strict';

// shared: a bug's-eye lawn (sky, huge blades, soil) and a giant grass blade
const pw31TAU = Math.PI * 2;
const pw31Blade = (v, x, y, h, lean, col) => {
  const c = v.ctx;
  c.fillStyle = col; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 5 + lean * 0.35, y - h * 0.55, x + lean, y - h);
  c.quadraticCurveTo(x + 5 + lean * 0.35, y - h * 0.55, x + 5, y); c.closePath(); c.fill();
};
const pw31Lawn = (v, t, gy, o = {}) => {
  const c = v.ctx;
  const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#6ec0f0'); g.addColorStop(1, '#e8f6dc'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  v.fillCircle(270, 30, 26, 'rgba(255,240,170,0.45)'); v.fillCircle(270, 30, 15, '#fff6c8');
  c.fillStyle = 'rgba(214,190,160,0.5)'; for (let x = -20; x < v.W; x += 46) { c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 50); c.lineTo(x + 20, 40); c.lineTo(x + 40, 50); c.lineTo(x + 40, 110); c.fill(); }
  for (let i = 0; i < 18; i++) pw31Blade(v, i * 20 + v.rand(i) * 14 - (o.scroll || 0) % 20, gy + 4, 70 + v.rand(i + 9) * 70, (v.rand(i + 3) - 0.5) * 30 + Math.sin(t * 1.3 + i) * 2, i % 2 ? 'rgba(96,170,80,0.7)' : 'rgba(118,186,96,0.7)');
  c.fillStyle = '#6b4a32'; c.fillRect(0, gy, v.W, v.H - gy); c.fillStyle = '#4a3122'; c.fillRect(0, gy + 10, v.W, v.H - gy);
  // (art pass) the soil like the level's: a lighter stratum, roots, stones with a lit cap, crumbs, blades on the turf
  const sc = (o.scroll || 0) % 40;
  c.fillStyle = 'rgba(255,220,170,0.12)'; c.fillRect(0, gy + 18, v.W, 4); c.fillStyle = 'rgba(20,10,5,0.2)'; c.fillRect(0, gy + 30, v.W, v.H - gy);
  c.strokeStyle = 'rgba(200,170,130,0.45)'; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 12; i++) { const x = i * 34 + v.rand(i + 40) * 20 - sc; c.moveTo(x, gy + 2); c.quadraticCurveTo(x + 4, gy + 9, x - 2, gy + 16 + v.rand(i + 41) * 8); } c.stroke();
  for (let i = 0; i < 16; i++) { const x = i * 24 + v.rand(i + 50) * 18 - sc, y = gy + 8 + v.rand(i + 51) * (v.H - gy - 10), r = 1.6 + v.rand(i + 52) * 2.4; c.fillStyle = ['#b8a58a', '#8f8678', '#d1b48c'][i % 3]; c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0, 0, pw31TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 0.5, r * 0.28, 0, 0, pw31TAU); c.fill(); }
  c.fillStyle = 'rgba(30,15,8,0.45)'; for (let i = 0; i < 40; i++) c.fillRect(i * 9 + v.rand(i + 60) * 8 - sc % 9, gy + 4 + v.rand(i + 61) * (v.H - gy - 6), 1.2, 1.2);
  c.fillStyle = '#5fb84a'; c.fillRect(0, gy - 2, v.W, 3);
  c.strokeStyle = '#3c8a36'; c.lineWidth = 1.2; c.beginPath(); for (let x = -sc % 5; x < v.W; x += 5) { c.moveTo(x, gy); c.lineTo(x + (v.rand(x | 0) - 0.5) * 2, gy - 3 - v.rand((x | 0) + 7) * 3); } c.stroke();
};

// ----- BEGIN 31-1 Lawnmower Escape -----
// A giant red mower roars in from the left. Pip chops through a clump of tall grass, Bo bends a springy grass blade
// down at a pebble, Pip runs onto its tip and is flung up, drops a kite string, Bo climbs it, and the two of them cheer
// on top as the mower rattles behind.
{
  const pw31mwPebble = (v, x, y, w, h) => {
    const c = v.ctx;
    c.fillStyle = '#9a968c'; c.strokeStyle = '#6c695f'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x - w / 2, y); c.bezierCurveTo(x - w / 2 - 2, y - h * 0.8, x - w / 4, y - h - 1, x, y - h); c.bezierCurveTo(x + w / 3, y - h - 1, x + w / 2 + 2, y - h * 0.6, x + w / 2, y); c.closePath(); c.fill(); c.stroke();
    // (art pass) the boulder's shaded flank, speckle, a crack, moss at the foot and a ground shadow
    c.save(); c.clip();
    c.fillStyle = 'rgba(40,36,30,0.22)'; c.beginPath(); c.ellipse(x + w * 0.3, y - h * 0.2, w * 0.45, h * 0.8, 0, 0, pw31TAU); c.fill();
    c.fillStyle = 'rgba(60,56,50,0.5)'; for (let i = 0; i < 26; i++) c.fillRect(x - w / 2 + v.rand(i + 70) * w, y - h + v.rand(i + 71) * h, 1.3, 1.3);
    c.fillStyle = 'rgba(255,255,255,0.45)'; for (let i = 0; i < 10; i++) c.fillRect(x - w / 2 + v.rand(i + 90) * w * 0.6, y - h + v.rand(i + 91) * h * 0.6, 1.2, 1.2);
    c.strokeStyle = 'rgba(50,46,40,0.6)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x + w * 0.05, y - h); c.lineTo(x + w * 0.1, y - h * 0.6); c.lineTo(x + w * 0.02, y - h * 0.3); c.stroke();
    c.fillStyle = '#6f9a3a'; c.beginPath(); c.ellipse(x - w * 0.25, y - 1, w * 0.18, 3.5, 0, 0, pw31TAU); c.ellipse(x + w * 0.2, y - 1, w * 0.12, 3, 0, 0, pw31TAU); c.fill();
    c.restore();
    c.fillStyle = '#c8c4b8'; c.beginPath(); c.ellipse(x - w * 0.18, y - h * 0.72, w * 0.15, h * 0.1, -0.3, 0, pw31TAU); c.fill();
  };
  const pw31mwMower = (v, x, gy, t) => {
    const c = v.ctx, sh = Math.sin(t * 40) * 1.2;
    c.save(); c.translate(sh, 0);
    c.fillStyle = '#d8342a'; v.rr(x - 140, gy - 46, 140, 30, 8); c.fill();
    c.fillStyle = '#8a1e18'; c.fillRect(x - 140, gy - 18, 140, 16);
    c.fillStyle = '#e8e8e8'; v.rr(x - 6, gy - 46, 7, 44, 3); c.fill();
    const wx = x - 40, wy = gy - 26;
    v.fillCircle(wx, wy, 28, '#1e1e22'); v.fillCircle(wx, wy, 14, '#3a3a40'); v.fillCircle(wx, wy, 5, '#e8e8e8');
    c.fillStyle = '#d8342a'; v.rr(x - 140, -10, 80, gy - 40, 10); c.fill();
    c.restore();
    c.fillStyle = 'rgba(95,184,74,0.9)';
    for (let k = 0; k < 6; k++) { const u = ((t * 1.7 + k * 0.17) % 1); c.fillRect(x + 4 + u * 50, gy - 10 - Math.sin(u * Math.PI) * 30 - k * 2, 4, 2); }
  };
  definePreview('Lawnmower Escape', {
    blurb: 'Outrun the roaring mower! Chop through tall grass, spring off a bent blade and drop a kite string.',
    loop: 6, still: 3.0,
    draw(v, t) {
      const c = v.ctx, gy = 150, e = v.ease;
      pw31Lawn(v, t, gy);
      // the clump of grass Pip chops (falls at 1.4)
      const cut = v.seg(t, 1.2, 1.6);
      for (let k = 0; k < 5; k++) {
        const x = 128 + k * 5;
        if (cut < 1) { c.save(); c.translate(x, gy); c.rotate(cut * 1.3); pw31Blade(v, 0, 0, 120, (k - 2) * 4, k % 2 ? '#2f7f2a' : '#378f30'); c.restore(); }
        else { pw31Blade(v, x, gy, 8, 0, '#378f30'); c.save(); c.translate(x, gy - 3); c.rotate(1.45); pw31Blade(v, 0, 0, 90, 0, '#378f30'); c.restore(); }
      }
      pw31mwPebble(v, 236, gy + 1, 50, 44);
      // the springy grass blade at the pebble's foot: Bo bends it down (2.0-2.2), it flings Pip up at 2.85
      const sx = 206, slen = 40, bend = e.inOut(v.seg(t, 2.0, 2.2)), fl = v.seg(t, 2.85, 4);
      const ang = t < 2.85 ? -1.35 * bend + 0.04 * Math.sin(t * 2.4) : 0.45 * Math.exp(-5 * fl) * Math.sin(fl * 26) - 1.35 * Math.max(0, 1 - fl * 9);
      c.save(); c.translate(sx, gy); c.rotate(ang); pw31Blade(v, 0, 0, slen, 0, '#4fae3a'); v.fillCircle(0, -slen, 3.2, '#ffd23a'); c.restore();
      // Bo walks to the blade and holds it down (2.0-2.85), jumps for the kite string (3.55) and climbs it (3.7-4.15)
      let boX = v.lerp(100, sx - 2, e.inOut(v.seg(t, 1.5, 2.2))), boY = gy, boClimb = false;
      if (t > 3.55) { const u = v.seg(t, 3.55, 3.7); boX = v.lerp(sx - 2, 216, u); boY = gy + v.hop(u, 12); }
      if (t > 3.7) { boX = 216; boY = v.lerp(gy - 4, gy - 40, e.inOut(v.seg(t, 3.7, 4.15))); boClimb = true; }
      if (t > 4.15) { const u = v.seg(t, 4.15, 4.35); boX = v.lerp(216, 242, u); boY = gy - 44 + v.hop(u, 6); boClimb = false; }
      // Pip: chops (0.6-1.4), runs onto the blade's tip (2.3-2.8), is flung up onto the pebble (2.85-3.35), drops the string
      let pipX = v.lerp(60, 118, e.out(v.seg(t, 0.2, 0.7))), pipY = gy;
      if (t > 2.3) { const u = v.seg(t, 2.3, 2.8); pipX = v.lerp(118, 170, e.inOut(u)); pipY = gy - 7 * v.seg(t, 2.6, 2.8); }
      if (t > 2.85) { const u = v.seg(t, 2.85, 3.35); pipX = v.lerp(170, 224, u); pipY = v.lerp(gy - 7, gy - 44, u) + v.hop(u, 46); }
      if (t > 4.2) { pipX = 224 + Math.sin(t * 9) * 1; }
      const chop = t > 0.6 && t < 1.4 ? Math.abs(Math.sin(t * 12)) : 0;
      // the thorn
      if (t < 2.4) { c.fillStyle = '#7a2a3a'; c.save(); c.translate(pipX + 8, pipY - 12); c.rotate(-0.8 + chop * 1.4); c.beginPath(); c.moveTo(0, -2); c.lineTo(16, 0); c.lineTo(0, 2); c.fill(); c.restore(); }
      // the kite string, dropped from the pebble's edge (3.35-3.55) and pulled up once Bo is on top
      const strLen = 42 * (v.seg(t, 3.35, 3.55) - v.seg(t, 4.3, 4.5));
      if (strLen > 1) { v.line(214, gy - 46, 214 + Math.sin(t * 5) * 1.2, gy - 46 + strLen, '#fdf6e6', 1.6); v.fillCircle(214 + Math.sin(t * 5) * 1.2, gy - 46 + strLen, 2.2, '#e8443a'); }
      const bent = t > 2.15 && t < 2.85;
      v.hero(1, boX, boY, { s: 0.6, face: 1, sq: bent ? 0.3 : 0, shadow: !boClimb, mood: t > 4.2 ? 'joy' : bent || boClimb ? 'grit' : 'happy' });
      v.hero(0, pipX, pipY, { s: 0.6, face: t > 3.35 && t < 4.2 ? -1 : 1, mood: t > 4.2 ? 'joy' : t > 2.85 && t < 3.35 ? 'wow' : 'grit' });
      if (t > 2.85 && t < 3.15) v.label('BOING!', 186, gy - 44, 12, v.c.gold);
      if (t > 3.45 && t < 4.1) v.bubble('Grab the string!', 214, gy - 76, { size: 10 });
      if (t > 1.35 && t < 1.9) v.label('Chop!', 134, gy - 50, 12, '#fff');
      if (t > 4.3) { v.confetti(232, gy - 60, t - 4.3); v.label('Made it!', 232, gy - 78, 13, v.c.gold); }
      // the mower creeps in from the left
      pw31mwMower(v, v.lerp(-20, 60, v.seg(t, 0, 5.5)), gy, t);
    },
  });
}
// ----- END 31-1 Lawnmower Escape -----

// ----- BEGIN 31-2 Ant Hill Heist -----
// The crumb on its way out: a guard's lamp sweeps over (Hide!), they carry on, and then the flood comes and the crumb is
// a sled with a wave behind it. Painted with the level's own art (ANTS); the still parts are pictures painted once.
{
  const pics = {}, pic = (key, w, h, fn) => { let q = pics[key]; if (!q) { q = pics[key] = document.createElement('canvas'); q.width = w * 3; q.height = h * 3; const c = q.getContext('2d'); c.scale(3, 3); fn(c, w, h); } return q; };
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
// Pip lies under a flowerpot watching the sky; the robin stares down at Bo, Pip warns "LOOK OUT!", Bo dashes into a
// curled leaf, and the robin dives and pecks the leaf: THUNK! It flaps away and Bo cheers.
{
  const pw31bdRobin = (v, x, y, s, t, tuck, f = 1) => {
    const c = v.ctx, flap = tuck ? -0.9 : Math.sin(t * 10) * 0.7;
    c.save(); c.translate(x, y); c.scale(s * f, s);
    c.fillStyle = '#5a3a28'; c.save(); c.rotate(-0.4 - flap * 0.6); c.beginPath(); c.ellipse(-10, -30, 26, 60, -0.6, 0, pw31TAU); c.fill(); c.restore();
    c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-110, -20); c.lineTo(-110, 20); c.closePath(); c.fill();
    c.fillStyle = '#6a4a34'; c.beginPath(); c.ellipse(0, 0, 66, 46, 0, 0, pw31TAU); c.fill();
    c.fillStyle = '#e8702a'; c.beginPath(); c.ellipse(18, 14, 46, 34, 0.2, 0, pw31TAU); c.fill();
    v.fillCircle(62, -30, 34, '#5a3a28'); v.fillCircle(74, -38, 9, '#fff'); v.fillCircle(76, -38, 6, '#100808');
    c.fillStyle = '#f2c03a'; c.beginPath(); c.moveTo(90, -34); c.lineTo(132, -26); c.lineTo(92, -20); c.closePath(); c.fill();
    c.fillStyle = '#7a5038'; c.save(); c.rotate(0.2 + flap); c.beginPath(); c.ellipse(-16, -26, 24, 62, -0.5, 0, pw31TAU); c.fill(); c.restore();
    c.restore();
  };
  definePreview('Bird Attack Dash', {
    blurb: 'A hungry robin hunts you! Watch the sky, warn, and dash between hiding spots.',
    loop: 6, still: 3.0,
    draw(v, t) {
      const c = v.ctx, gy = 150, e = v.ease;
      pw31Lawn(v, t, gy);
      // Pip under a flowerpot, looking up with a spyglass
      v.hero(0, 60, gy, { s: 0.6, face: 1, rot: -1.2, mood: t > 1.2 && t < 2.2 ? 'wow' : 'happy' });
      c.fillStyle = '#c8643a'; c.beginPath(); c.moveTo(34, gy + 1); c.lineTo(40, gy - 34); c.lineTo(80, gy - 34); c.lineTo(86, gy + 1); c.closePath(); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1;
      // the leaf Bo hides under
      c.fillStyle = '#c8a040'; c.strokeStyle = '#8a6420'; c.lineWidth = 1.5;
      const pk = t > 2.85 && t < 3.2 ? Math.sin(t * 60) * 2 : 0;
      // Bo runs from the middle to the leaf (1.6-2.4)
      const boX = v.lerp(150, 238, e.inOut(v.seg(t, 1.55, 2.4))), hid = t > 2.4 && t < 4.5;
      if (t <= 4.5) v.hero(1, boX, gy, { s: 0.6, face: 1, mood: t > 4.5 ? 'joy' : t > 1.5 ? 'wow' : 'happy', alpha: hid ? 0.5 : 1 });
      c.beginPath(); c.moveTo(214 + pk, gy + 1); c.quadraticCurveTo(222 + pk, gy - 40, 240 + pk, gy - 34); c.quadraticCurveTo(268 + pk, gy - 24, 264 + pk, gy + 1); c.closePath(); c.fill(); c.stroke();
      if (t > 4.5) v.hero(1, 238, gy - 30 + v.hop(v.seg(t, 4.5, 4.9), 10), { s: 0.6, face: 1, mood: 'joy' });
      // the robin: circling high (0-1.2), staring (1.2-2.2), tuck (2.2-2.5), dive (2.5-2.9), flap away (3.2-4.5)
      let rx = 160 + Math.cos(t * 1.4) * 60, ry = 26, tuck = false, s = 0.14;
      if (t > 1.2) { rx = 200; ry = 26; s = 0.18; }
      if (t > 2.2) { tuck = true; }
      if (t > 2.5) { const u = v.seg(t, 2.5, 2.9); rx = v.lerp(200, 238, u); ry = v.lerp(26, gy - 40, u * u); s = v.lerp(0.18, 0.32, u); }
      if (t > 2.9) { rx = 238; ry = gy - 40; s = 0.32; }
      if (t > 3.2) { const u = v.seg(t, 3.2, 4.6); rx = v.lerp(238, 340, u); ry = v.lerp(gy - 40, -40, u); tuck = false; }
      if (t > 1.2 && t < 2.5) { c.strokeStyle = 'rgba(255,60,40,0.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(238, gy + 1, 18, 3, 0, 0, pw31TAU); c.stroke(); }
      pw31bdRobin(v, rx, ry, s, t, tuck, 1);
      if (t > 1.25 && t < 2.2) v.label('!', 215, 18, 16, '#ff4a3a');
      if (t > 1.4 && t < 2.3) v.label('LOOK OUT!', 70, gy - 52, 12, v.c.gold);
      if (t > 2.9 && t < 3.6) v.label('THUNK!', 238, gy - 66, 13, '#fff');
      if (t > 4.6) { v.label('Missed me!', 238, gy - 40, 12, v.c.gold); v.confetti(238, gy - 30, t - 4.6); }
    },
  });
}
// ----- END 31-3 Bird Attack Dash -----

// ----- BEGIN 31-4 Snail Race -----
// One big hill. Pip mashes at the top, the snail panics ("EEK!") and its shell rolls down past Bo, over the ramp, to the
// finish. Painted with the level's own art (SHRUNK.snailArt, GDN); the still parts are pictures painted once.
{
  const pics = {}, pic = (key, w, h, fn) => { let q = pics[key]; if (!q) { q = pics[key] = document.createElement('canvas'); q.width = w * 3; q.height = h * 3; const c = q.getContext('2d'); c.scale(3, 3); fn(c); } return q; };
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
