/* Pip & Bo - Level previews for World 29 Ninja Dojo. Helpers are prefixed pw29. Each level's preview sits between its
   own BEGIN/END lines. */
'use strict';

// ----- BEGIN 29-1 Rooftop Moonlight Run -----
// Under a big moon Pip throws the grappling hook onto a lantern post over a wide gap, Bo swings across on the rope and
// leaps onto the far roof, then heaves Pip up and over. Both cheer.
{
  const pw29rrTAU = Math.PI * 2;
  // a tiled roof with curled eaves and its house: top from x to x + w at y
  const pw29rrRoof = (v, x, y, w) => {
    const c = v.ctx;
    c.fillStyle = '#3a3566'; c.fillRect(x + 6, y + 6, w - 12, 180 - y);
    c.fillStyle = '#2b2750'; c.fillRect(x + 6, y + 6, w - 12, 5);
    c.fillStyle = '#ffd98a'; for (let wx = x + 16; wx + 10 < x + w - 10; wx += 26) c.fillRect(wx, y + 20, 10, 12);
    c.fillStyle = '#c8474a'; c.fillRect(x + 3, y + 6, w - 6, 2);
    c.fillStyle = '#46507f'; c.strokeStyle = '#1f2244'; c.lineWidth = 1.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.quadraticCurveTo(x + w + 5, y, x + w + 8, y - 5); c.quadraticCurveTo(x + w + 5, y + 6, x + w - 3, y + 7);
    c.lineTo(x + 3, y + 7); c.quadraticCurveTo(x - 5, y + 6, x - 8, y - 5); c.quadraticCurveTo(x - 5, y, x, y); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#8090c8'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 1, y + 0.8); c.lineTo(x + w - 1, y + 0.8); c.stroke();
  };
  // ninja Pip / Bo: the hero plus a headband tail. hang: x, y is the grip and rot swings the body under it
  const pw29rrNinja = (v, id, x, y, o = {}) => {
    const c = v.ctx, s = 0.6, f = o.face || 1, t = o.t || 0;
    c.save(); c.translate(x, y);
    if (o.hang) { c.rotate(o.rot || 0); c.translate(0, 19); }
    c.strokeStyle = id ? '#d4e6ff' : '#ffd9c2'; c.lineWidth = 1.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-f * 6, -11.5); c.quadraticCurveTo(-f * 11, -12 + Math.sin(t * 9 + id) * 1.5, -f * 15, -9 + Math.sin(t * 9 + id + 1) * 2.5); c.stroke();
    v.hero(id, 0, 0, { s, face: f, mood: o.mood, rot: o.hang ? 0 : o.rot, sq: o.sq, shadow: !o.hang && !o.air });
    c.fillStyle = id ? '#d4e6ff' : '#ffd9c2'; c.fillRect(-6.4, -12.6, 12.8, 2.2);
    if (o.hang) { c.strokeStyle = id ? '#5b95ff' : '#ff6b4a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-4, -14); c.lineTo(-1, -19); c.moveTo(4, -14); c.lineTo(1, -19); c.stroke(); }
    c.restore();
  };
  const pw29rrRope = (v, x0, y0, x1, y1, sag) => {
    const c = v.ctx;
    c.strokeStyle = '#4a3a2a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + (sag || 0), x1, y1); c.stroke();
    c.strokeStyle = '#e8d8b0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + (sag || 0), x1, y1); c.stroke();
  };
  const pw29rrHook = (v, x, y, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot);
    for (const [col, lw] of [['#1c1a36', 3.4], ['#dfe4f5', 1.6]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(8, 0); c.quadraticCurveTo(12, -1, 10, -5); c.moveTo(8, 0); c.quadraticCurveTo(12, 1, 10, 5); c.stroke();
    }
    c.restore();
  };
  definePreview('Rooftop Moonlight Run', {
    blurb: 'One throws the grappling hook, the other swings over the gap and pulls them across.',
    loop: 6.4, still: 2.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease, ry = 122, HX = 160, HY = 46;
      // night sky, stars, a big moon, far pagodas
      const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#0e1434'); g.addColorStop(0.6, '#2b2a68'); g.addColorStop(1, '#5a4a86');
      c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      c.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.45 + 0.4 * Math.sin(t * (pw29rrTAU / 3.2) * (1 + i % 2) + i); c.fillRect(v.rand(i * 3 + 1) * 320, v.rand(i * 3 + 2) * 90, 1.4, 1.4); }
      c.globalAlpha = 1;
      v.fillCircle(248, 44, 34, 'rgba(210,216,255,0.12)'); v.fillCircle(248, 44, 23, '#faf4d6');
      v.fillCircle(241, 38, 4.5, 'rgba(196,190,170,0.5)'); v.fillCircle(256, 47, 3, 'rgba(196,190,170,0.5)');
      c.fillStyle = '#2c2a58';
      for (const [px, pw, ph] of [[30, 30, 44], [118, 22, 30], [196, 26, 38], [292, 30, 48]]) {
        c.fillRect(px - pw * 0.3, 150 - ph, pw * 0.6, ph);
        for (let k = 0; k < 3; k++) { const yy = 150 - ph + k * ph * 0.3, ww = pw * (0.9 - k * 0.12); c.beginPath(); c.moveTo(px - ww, yy + 5); c.lineTo(px, yy - 4); c.lineTo(px + ww, yy + 5); c.closePath(); c.fill(); }
      }
      c.fillStyle = '#211d48'; c.fillRect(0, 150, 320, 30);
      // the lantern post over the gap, and a hay cart below
      c.fillStyle = '#5a3824'; c.fillRect(HX - 2, HY + 3, 4, 140); c.fillRect(HX - 14, HY + 8, 28, 2.5);
      for (const lx of [HX - 12, HX + 12]) { v.fillCircle(lx, HY + 18, 9, 'rgba(255,190,110,0.16)'); c.fillStyle = '#ff7a4a'; c.beginPath(); c.ellipse(lx, HY + 18, 4.2, 5.4, 0, 0, pw29rrTAU); c.fill(); }
      c.fillStyle = '#e8c860'; c.beginPath(); c.ellipse(HX, 164, 20, 10, 0, Math.PI, 0); c.fill(); c.fillStyle = '#8a5a3a'; v.rr(HX - 20, 163, 40, 8, 2); c.fill();
      v.fillCircle(HX - 12, 172, 5, '#3c2634'); v.fillCircle(HX + 12, 172, 5, '#3c2634');
      pw29rrRoof(v, -10, ry, 116); pw29rrRoof(v, 214, ry, 120);
      // a moon star in the swing's path
      const got = t > 2.3 && t < 5.9;
      if (!got) v.star(HX, HY + 96, 5, '#eaf2ff'); else if (t < 2.7) v.sparkle(HX, HY + 96, (t - 2.3) / 0.4, '#eaf2ff', 8);
      c.strokeStyle = '#dfe4f5'; c.lineWidth = 1.6; v.circle(HX, HY, 3.4); c.stroke();
      // the beats: aim and throw (0-1.3), swing (1.7-2.9), leap (2.9-3.3), the pull (3.7-4.9), cheers
      const pipX = 78, hooked = t >= 1.3 && t < 5.9, gx = 104, gy = ry - 20, L = Math.hypot(gx - HX, gy - HY), th0 = Math.atan2(gx - HX, gy - HY);
      const hand = { x: pipX + 9, y: ry - 9 };
      if (t < 0.9) {
        // the aim line sweeps, the ring waits
        // the aim sweeps and crosses the ring (about 0.74 rad from the hand) just as it turns green
        const a = 0.74 + 0.45 * Math.sin((t - 0.85) * 5.2);
        c.fillStyle = '#ffffff'; for (let d = 12; d < 84; d += 11) v.fillCircle(hand.x + Math.cos(a) * d, hand.y - Math.sin(a) * d, 1.3, '#ffffff');
        c.strokeStyle = t > 0.72 ? '#8fe3b0' : 'rgba(255,255,255,0.8)'; c.lineWidth = 1.6; c.setLineDash(t > 0.7 ? [] : [3, 3]); v.circle(HX, HY, 11); c.stroke(); c.setLineDash([]);
      }
      // the swinger's state
      let bo = null, zipU = v.seg(t, 3.7, 4.9);
      if (t >= 1.7 && t < 2.9) {
        const u = v.seg(t, 1.7, 2.9), th = v.lerp(th0, 0.92, e.inOut(u));
        bo = { hang: true, x: HX + Math.sin(th) * L, y: HY + Math.cos(th) * L, rot: -th };
      } else if (t >= 2.9 && t < 3.3) {
        const u = v.seg(t, 2.9, 3.3), x0 = HX + Math.sin(0.92) * L, y0 = HY + Math.cos(0.92) * L + 19;
        bo = { x: v.lerp(x0, 260, u), y: v.lerp(y0, ry, u) + v.hop(u, 16), air: true };
      } else if (t >= 3.3) bo = { x: 260, y: ry };
      // ropes
      if (t >= 0.9 && t < 1.3) {
        const u = v.seg(t, 0.9, 1.3), hx = v.lerp(hand.x, HX, u), hy = v.lerp(hand.y, HY, u);
        pw29rrRope(v, hand.x, hand.y, hx, hy, 3); pw29rrHook(v, hx, hy, Math.atan2(HY - hand.y, HX - hand.x));
      }
      const zp = (() => { const u = e.inOut(zipU), w = 1 - u, ax = 92, ay = ry - 20, bx = 226, by = ry - 20; return { x: w * w * ax + 2 * w * u * HX + u * u * bx, y: w * w * ay + 2 * w * u * (ry - 70) + u * u * by }; })();
      if (hooked) {
        if (t < 3.7) pw29rrRope(v, hand.x, hand.y, HX, HY, 2); else if (zipU < 1) pw29rrRope(v, zp.x, zp.y, HX, HY, 0);
        if (bo && bo.hang) pw29rrRope(v, HX, HY, bo.x, bo.y, 0);
        else if (bo && zipU < 1) pw29rrRope(v, HX, HY, bo.x - 8, bo.y - (bo.air ? 14 : 9), bo.air ? 6 : 0);
        else if (t < 1.7) pw29rrRope(v, HX, HY, gx, gy, 5);
        if (zipU < 1) pw29rrHook(v, HX, HY + 2, -Math.PI / 2);
      }
      // Bo
      if (!bo) pw29rrNinja(v, 1, 96 + v.lerp(-30, 0, e.out(v.seg(t, 0, 0.8))), ry, { face: 1, t });
      else if (bo.hang) pw29rrNinja(v, 1, bo.x, bo.y, { hang: true, rot: bo.rot, face: 1, t, mood: 'wow' });
      else if (t < 4.9) pw29rrNinja(v, 1, bo.x, bo.y, { face: -1, t, air: bo.air, rot: t >= 3.7 ? 0.2 + 0.18 * Math.sin(t * 16) : 0, mood: t >= 3.7 ? 'grit' : 'happy' });
      else pw29rrNinja(v, 1, bo.x, ry + v.hop(v.phase(t, 0.5), 9), { face: -1, t, mood: 'joy', air: true });
      // Pip
      if (t < 3.7) pw29rrNinja(v, 0, pipX, ry, { face: 1, t, rot: t >= 0.9 && t < 1.15 ? 0.3 : 0 });
      else if (zipU < 1) pw29rrNinja(v, 0, zp.x, zp.y, { hang: true, rot: -0.15 + Math.sin(t * 9) * 0.12, face: 1, t, mood: 'wow' });
      else pw29rrNinja(v, 0, 226, ry + v.hop(v.phase(t, 0.5, 0.25), 9), { face: 1, t, mood: 'joy', air: true });
      // words and sparkle
      if (t >= 1.3 && t < 1.9) { v.label('Hooked!', HX, HY - 18, 13, '#ffffff'); v.sparkle(HX, HY, (t - 1.3) / 0.6, '#ffffff', 10); }
      if (t >= 3.7 && t < 4.9) v.label(v.phase(t, 0.6) < 0.5 ? 'Heave!' : 'Ho!', 262, ry - 34, 12, '#ffffff');
      if (t >= 4.9) { v.label('Across!', 236, 78, 15, '#ffffff'); v.confetti(236, 84, v.seg(t, 4.9, 6.4)); }
    },
  });
}
// ----- END 29-1 Rooftop Moonlight Run -----

// ----- BEGIN 29-2 Shadow Sneak -----
// Two pairs of eyes in the bamboo. Pip's pebble goes "Tik!", the guard looks the wrong way, and Bo pops a basket on his
// head. Cut to the alarm: everybody after them, and out over the moon under the giant kite with the golden scroll.
{
  const pics = {}, pic = (key, w, h, fn) => { let q = pics[key]; if (!q) { q = pics[key] = document.createElement('canvas'); q.width = w * 3; q.height = h * 3; const c = q.getContext('2d'); c.scale(3, 3); fn(c, w, h); } return q; };
  const FLR = 142, ground = (c, w) => { const g = c.createLinearGradient(0, FLR, 0, 180); g.addColorStop(0, '#2c5a4c'); g.addColorStop(1, '#0c1822'); c.fillStyle = g; c.fillRect(0, FLR, w, 60); c.fillStyle = '#7f9a98'; c.fillRect(0, FLR - 1, w, 8); c.fillStyle = 'rgba(220,244,232,0.4)'; for (let i = 0; i < w / 26; i++) { c.beginPath(); c.ellipse(i * 26 + 9, FLR + 3, 9, 2.2, 0, 0, 6.3); c.fill(); } c.save(); c.scale(0.5, 0.5); Brush.grass(c, 0, w * 2, () => FLR * 2 - 1, 12, ['#23614e', '#3a8a62', '#8fdc98'], 5); c.restore(); };
  const back = v => pic('back', v.W, v.H, c => { c.save(); c.scale(v.W / W, v.W / W); c.translate(0, -30); const S = SCENES.njaGarden, R = () => Brush.rng(77); S.sky(c, W, H + 80, R()); for (const L of S.layers.slice(0, 2)) L.paint(c, W * 1.3, H + 60, R(), (x, half, fn) => fn(x)); c.restore(); ground(c, v.W); });
  const stalks = v => pic('stalks', 90, 150, c => { c.save(); c.scale(0.55, 0.55); for (const [x, h, q] of [[34, 210, 1], [66, 236, 2], [104, 220, 3], [132, 200, 4]]) NJA.bamboo(c, x, 262, h, 13, q & 1 ? '#57ad7c' : '#3f9070', q * 9, (q - 2) * 6); for (let k = 0; k < 6; k++) Brush.fern(c, 16 + k * 24, 264, 34 + (k * 13) % 18, { leaf: k & 1 ? '#3f9068' : '#2f7a58' }, k); c.restore(); });
  const put = (c, sp, x, y, s, f = 1, rot = 0) => { const q = _spriteScale * (sp.k || 1) / s; c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(rot); c.drawImage(sp, -sp.px / q, -sp.py / q, sp.width / q, sp.height / q); c.restore(); };
  const guard = (v, x, y, s, f, o = {}) => {
    const c = v.ctx, w = o.walk || 0, b = Math.abs(Math.sin(w)) * 1.4; c.fillStyle = 'rgba(8,8,26,0.35)'; c.beginPath(); c.ellipse(x, y + 1, 13 * s / 0.6, 2.6, 0, 0, 6.3); c.fill(); c.lineCap = 'round'; c.strokeStyle = '#2a2650'; c.lineWidth = 5 * s / 0.6; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * 4, y - 8); c.lineTo(x + k * 4 + Math.sin(w) * k * 5, y - 1); c.stroke(); }
    put(c, NJA.guardPic(o.cap), x, y - b, s, f, o.rot || 0); if (o.basket) { put(c, NJA.basketPic(), x, y - b - 40 * s, s, 1, Math.sin(v.t * 6) * 0.1); return; }
    for (const k of [-2, 8]) { c.fillStyle = '#2a1424'; c.beginPath(); c.arc(x + f * k * s, y - b - 51 * s, 2.1 * s, 0, 6.3); c.fill(); } if (o.lamp) { const lx = x + f * 38 * s, ly = y - b - 52 * s; c.strokeStyle = '#3a2018'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + f * 12 * s, y - 20 * s); c.lineTo(lx, ly - 6); c.stroke(); v.fillCircle(lx, ly, 11, 'rgba(255,214,120,0.28)'); v.fillCircle(lx, ly, 5.4, '#ffe6a0'); }
  };
  const eyes = (v, x, y) => { for (const k of [-4, 4]) { v.fillCircle(x + k, y, 3.4, '#ffffff'); v.fillCircle(x + k + 1.2, y, 1.6, '#1a1430'); } };
  const burst = (v, x, y, k, col) => { const c = v.ctx; if (k <= 0 || k >= 1) return; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = 8 + v.ease.out(k) * 24; c.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); c.restore(); };
  definePreview('Shadow Sneak', {
    blurb: 'Throw a pebble, pop a basket on his head, grab the golden scroll, then RUN!',
    loop: 8, still: 2.5,
    draw(v, t) {
      const c = v.ctx, e = v.ease, Y = FLR; v.t = t;
      if (t < 4) {
        c.drawImage(back(v), 0, 0, v.W, v.H); const tik = 1.35, bop = 2.45, look = t > tik + 0.15, on = t >= bop, gx = 206 + (t > tik + 0.35 ? Math.min(1, (t - tik - 0.35) / 0.75) * 34 : 0) + (on ? Math.sin((t - bop) * 3) * 10 : 0), f = look ? 1 : -1;
        if (!on) { const lx = gx + f * 24, g = c.createLinearGradient(lx, 0, lx + f * 92, 0); g.addColorStop(0, 'rgba(255,232,160,0.6)'); g.addColorStop(1, 'rgba(255,232,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(lx, Y - 38); c.quadraticCurveTo(lx + f * 60, Y - 42, lx + f * 92, Y - 30); c.lineTo(lx + f * 92, Y + 5); c.lineTo(gx + f * 8, Y + 5); c.closePath(); c.fill(); }
        const go = v.seg(t, 1.6, 2.4), thr = t > 0.62 && t < 1, px = 54, bx = v.lerp(84, 214, go), out = go > 0;
        c.save(); c.globalAlpha = 0.55; if (!out) v.hero(1, bx, Y, { s: 0.8, face: 1, crouch: 0.4 }); c.globalAlpha = thr || t > 2.6 ? 1 : 0.55; v.hero(0, px, Y - (t > 2.7 ? Math.abs(Math.sin(t * 8)) * 8 : 0), { s: 0.8, face: 1, mood: t > 2.6 ? 'happy' : 'normal', armR: thr ? 2.4 : 0.3, crouch: thr ? 0 : 0.3 }); c.restore();
        c.drawImage(stalks(v), 26, Y - 142, 90, 150); if (t < 2.6) eyes(v, px, Y - 17); if (!out) eyes(v, bx, Y - 16);
        if (t > 0.72 && t < tik) { const u = (t - 0.72) / (tik - 0.72), x = v.lerp(px + 10, 268, u), y = v.lerp(Y - 26, Y - 2, u) - Math.sin(Math.PI * u) * 84; v.fillCircle(x, y, 3.4, '#1f2a3a'); v.fillCircle(x, y, 2.6, '#dfe8f0'); }
        if (t >= tik && t < tik + 0.7) { const u = (t - tik) / 0.7; c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(268, Y + 1, 8 + u * 34, 2 + u * 8, 0, 0, 6.3); c.stroke(); v.label('Tik!', 268, Y - 16 - u * 8, 13, '#ffffff'); }
        guard(v, gx, Y, 0.6, on ? Math.cos((t - bop) * 3) > 0 ? 1 : -1 : f, { lamp: !on, basket: on, walk: on ? t * 9 : t > tik + 0.35 && t < 2.45 ? t * 9 : 0 }); if (t > tik + 0.1 && t < 2.1) v.label('Hm?', gx, Y - 60, 13, '#ffe0a0');
        if (out) { const y = on ? -Math.abs(Math.sin(t * 8)) * 8 : go < 1 ? 0 : -Math.sin(v.seg(t, 2.3, 2.5) * Math.PI) * 10, x = on ? 204 : bx; v.hero(1, x, Y + y, { s: 0.8, face: 1, walk: go < 1 ? t * 12 : 0, mood: on ? 'happy' : 'normal', armL: on ? 2.8 : 1.9, armR: on ? 2.8 : 2.2, crouch: go < 1 ? 0.25 : 0 }); if (!on) put(c, NJA.basketPic(), x + 14, Y - 22, 0.55, 1, 0.3); }
        if (on && t < 3.3) { burst(v, gx, Y - 34, v.seg(t, bop, bop + 0.3), '#ffd98a'); v.label('BASKET!', gx - 6, Y - 66 - v.seg(t, bop, 3.3) * 8, 17, v.c.gold); }
      } else if (t < 5.7) {
        const T = t - 4, sc = T * 190; c.drawImage(back(v), 0, 0, v.W, v.H); c.fillStyle = 'rgba(120,16,20,0.24)'; c.fillRect(0, 0, v.W, v.H); for (let k = -1; k < 3; k++) { const x = ((k * 210 + sc) % 630 + 630) % 630 - 120; c.drawImage(stalks(v), x, Y - 142, 90, 150); } for (let k = 0; k < 14; k++) { const x = (k * 53 + sc) % 370 - 30; c.fillStyle = 'rgba(220,244,232,0.45)'; c.beginPath(); c.ellipse(x, Y + 3, 9, 2.2, 0, 0, 6.3); c.fill(); }
        for (const [x, q] of [[282, 0], [252, 1], [306, 2], [226, 3]]) guard(v, x + Math.sin(T * 5 + q) * 4, Y - Math.abs(Math.sin(T * 11 + q)) * 4 + (q & 1) * 3, 0.6, -1, { lamp: q === 1, cap: q === 3 ? 1 : 0, walk: T * 17 + q, rot: 0.1 });
        v.hero(0, 92, Y - Math.abs(Math.sin(T * 12)) * 5, { s: 0.82, face: -1, walk: T * 18, mood: 'scared', armL: 2.6, armR: 2.6 }); v.hero(1, 146, Y - Math.abs(Math.sin(T * 12 + 1)) * 5, { s: 0.82, face: -1, walk: T * 18 + 2, mood: 'scared', armL: 2.6, armR: 2.6 }); const sy = Y - 44 - Math.abs(Math.sin(T * 12)) * 4; c.save(); c.translate(119, sy); c.rotate(Math.sin(T * 9) * 0.08); v.rr(-30, -7, 60, 14, 5); c.fillStyle = '#ffc93a'; c.fill(); c.strokeStyle = '#6a3a08'; c.lineWidth = 1.5; c.stroke(); for (const k of [-1, 1]) { v.rr(k * 31 - 4, -9, 8, 18, 3); c.fillStyle = '#c8322f'; c.fill(); c.stroke(); } c.restore();
        if (T < 1.3) v.label('MY SCROLL!', 240, 48 + Math.sin(T * 24) * 1.5, 18, '#ff9a80');
      } else {
        const T = t - 5.7, u = e.out(Math.min(1, T / 1.6)), g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#0d1c44'); g.addColorStop(1, '#2f8a94'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); for (let i = 0; i < 24; i++) v.fillCircle(v.rand(i) * v.W, v.rand(i + 40) * 120, 0.9, 'rgba(255,255,255,0.7)');
        v.fillCircle(176, 84, 74, 'rgba(255,244,208,0.25)'); v.fillCircle(176, 84, 62, '#fff6d8'); for (const [x, y, r] of [[150, 70, 12], [192, 98, 16], [168, 118, 8], [202, 58, 8]]) v.fillCircle(x, y, r, 'rgba(214,190,140,0.4)'); for (const [x, y, q, col] of [[52, 46, 0.3, '#ff9a80'], [276, 40, 0.7, '#ffd24a'], [64, 98, 1.1, '#8fe0b0'], [268, 92, 1.4, '#ffb0cc']]) if (T > q && T < q + 0.8) burst(v, x, y, (T - q) / 0.8, col);
        c.fillStyle = '#123a4c'; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= v.W; x += 16) c.lineTo(x, 160 - 12 * Math.sin(x * 0.03) - 6 * Math.sin(x * 0.11)); c.lineTo(v.W, 180); c.fill();
        const x = v.lerp(60, 176, u) + Math.sin(T * 2) * 5, y = v.lerp(150, 62, u) + Math.sin(T * 3) * 3, r = Math.sin(T * 2) * 0.1 - 0.06; for (const k of [-1, 1]) { c.strokeStyle = k > 0 ? '#ffd24a' : '#ff8a6a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + k * 26, y + 14); c.quadraticCurveTo(x + k * 34 - 8, y + 40, x + k * 40 - 14 + Math.sin(T * 6 + k) * 5, y + 66); c.stroke(); } put(c, NJA.kitePic(60), x, y, 1, 1, r);
        v.hero(0, x - 13, y + 48, { s: 0.7, face: 1, mood: 'happy', armL: 2.9, armR: 2.9, shadow: false }); v.hero(1, x + 13, y + 48, { s: 0.7, face: 1, mood: 'happy', armL: 2.9, armR: 2.9, shadow: false });
      }
      const q = Math.max(1 - t / 0.2, (t - 7.8) / 0.2, 1 - Math.abs(t - 4) / 0.12, 1 - Math.abs(t - 5.7) / 0.12); if (q > 0) { c.fillStyle = 'rgba(8,14,30,' + Math.min(1, q) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 29-2 Shadow Sneak -----

// ----- BEGIN 29-3 Runaway Rickshaw -----
// The runaway rickshaw rolls down the moonlit market street: Bo steers and hops a crate, a rival ninja on a roof
// throws a foam star, Pip swings the sword just in time and it flies back ("Bonk!", the rival goes dizzy), then the
// rickshaw flies off a ramp, scoops up a row of dumplings, lands, and both cheer.
{
  const pw29rkTAU = Math.PI * 2, pw29rkV = 70, pw29rkX = 118, pw29rkK = 0.17;
  // the street's height at screen x (downhill to the right)
  const pw29rkGy = x => 120 + (x - pw29rkX) * pw29rkK;
  const pw29rkStar = (v, x, y, r, rot, col) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = col || '#dfe4f5'; c.strokeStyle = '#2a2546'; c.lineWidth = 1.2; c.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.38 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2a2546'; v.circle(0, 0, r * 0.18); c.fill();
    c.restore();
  };
  // a rival ninja (purple, masked); feet at x, y
  const pw29rkRival = (v, x, y, mode, t) => {
    const c = v.ctx, wob = mode === 'dizzy' ? Math.sin(t * 14) * 0.25 : 0;
    c.save(); c.translate(x, y); c.rotate(wob);
    c.fillStyle = '#4a3f78'; c.strokeStyle = '#211b3c'; c.lineWidth = 1.4; v.rr(-7, -16, 14, 16, 5); c.fill(); c.stroke();
    v.circle(0, -19, 7); c.fill(); c.stroke();
    c.fillStyle = '#f2e6c8'; c.fillRect(-6, -21.5, 12, 4);
    c.fillStyle = '#211b3c';
    if (mode === 'dizzy') { c.font = '700 5px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('x x', 0, -19.5); }
    else { v.circle(-2.4, -19.5, 1.1); c.fill(); v.circle(2.4, -19.5, 1.1); c.fill(); }
    c.fillStyle = '#c8474a'; c.fillRect(-7, -9, 14, 2);
    c.restore();
    if (mode === 'alert') v.label('!', x, y - 36, 13, '#ff9aa8');
    if (mode === 'dizzy') for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1; v.star(x + Math.cos(a) * 10, y - 30 + Math.sin(a) * 3, 2.6, '#ffe7a8'); }
  };
  // a steamer basket
  const pw29rkSteamer = (v, x, y) => { const c = v.ctx; c.fillStyle = '#d9b06a'; c.strokeStyle = '#7a5a2a'; c.lineWidth = 1; v.rr(x - 7, y - 3, 14, 6, 2); c.fill(); c.stroke(); };
  const pw29rkBao = (v, x, y) => {
    const c = v.ctx;
    v.fillCircle(x, y, 7.5, 'rgba(255,240,210,0.18)');
    c.fillStyle = '#fff6e6'; c.strokeStyle = '#8a6a4a'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x - 5.5, y + 3); c.quadraticCurveTo(x - 6.5, y - 3, x, y - 5); c.quadraticCurveTo(x + 6.5, y - 3, x + 5.5, y + 3); c.quadraticCurveTo(x, y + 4.5, x - 5.5, y + 3); c.closePath(); c.fill(); c.stroke();
  };
  definePreview('Runaway Rickshaw', {
    blurb: 'One steers the runaway rickshaw downhill, the other swats foam stars with a sword.',
    loop: 6.4, still: 2.9,
    draw(v, t) {
      const c = v.ctx, e = v.ease, scroll = t * pw29rkV;
      // sky, stars, moon, far pagodas
      const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#0e1434'); g.addColorStop(0.65, '#2b2a68'); g.addColorStop(1, '#5a4a86');
      c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      c.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { c.globalAlpha = 0.4 + 0.4 * Math.sin(t * (pw29rkTAU / 3.2) * (1 + i % 2) + i); c.fillRect(v.rand(i * 5 + 1) * 320, v.rand(i * 5 + 2) * 70, 1.4, 1.4); }
      c.globalAlpha = 1;
      v.fillCircle(272, 32, 30, 'rgba(210,216,255,0.12)'); v.fillCircle(272, 32, 19, '#faf4d6'); v.fillCircle(266, 28, 3.5, 'rgba(196,190,170,0.5)');
      c.fillStyle = '#2c2a58';
      for (let k = -1; k < 5; k++) {
        const px = k * 112 - ((scroll * 0.25) % 112) + 40, ph = 30 + v.rand(k + 40) * 16;
        c.fillRect(px - 6, 104 - ph, 12, ph + 20);
        for (let q = 0; q < 3; q++) { const yy = 104 - ph + q * ph * 0.3, ww = 18 - q * 3; c.beginPath(); c.moveTo(px - ww, yy + 5); c.lineTo(px, yy - 4); c.lineTo(px + ww, yy + 5); c.closePath(); c.fill(); }
      }
      // houses and stalls along the far side of the street (scroll with the street, 4 per loop)
      const cols = ['#c8474a', '#3f8468', '#d98a3a', '#6a6cc0'];
      for (let k = -1; k < 5; k++) {
        const n = k + Math.floor(scroll / 112), hx = n * 112 - scroll + 20, base = pw29rkGy(hx + 40) - 16;
        c.fillStyle = '#3a3566'; c.fillRect(hx, base - 54, 80, 54);
        c.fillStyle = '#46507f'; c.beginPath(); c.moveTo(hx - 8, base - 52); c.quadraticCurveTo(hx + 40, base - 60, hx + 88, base - 52); c.lineTo(hx + 82, base - 60); c.lineTo(hx - 2, base - 60); c.closePath(); c.fill();
        c.fillStyle = '#ffd98a'; c.fillRect(hx + 12, base - 44, 12, 12); c.fillRect(hx + 56, base - 44, 12, 12);
        const col = cols[((n % 4) + 4) % 4];
        for (let q = 0; q < 4; q++) { c.fillStyle = q % 2 ? '#f2e6c8' : col; c.fillRect(hx + 18 + q * 11, base - 22, 11, 7); }
        c.fillStyle = '#8a5a3a'; c.fillRect(hx + 18, base - 12, 44, 12);
        // a lantern string
        for (let q = 0; q < 3; q++) { const lx = hx + 20 + q * 30, ly = base - 70 + Math.sin(q * 1.3) * 2; c.fillStyle = q === 1 ? '#ffb85a' : '#ff7a4a'; c.beginPath(); c.ellipse(lx, ly, 3, 4, 0, 0, pw29rkTAU); c.fill(); }
      }
      // the rival's watch roof (scrolls with the street)
      const rx = 400 - pw29rkV * t, ry = pw29rkGy(rx) - 64;
      c.fillStyle = '#3a3566'; c.fillRect(rx - 16, ry + 4, 32, 90);
      c.fillStyle = '#46507f'; c.strokeStyle = '#1f2244'; c.lineWidth = 1; v.rr(rx - 22, ry, 44, 6, 2); c.fill(); c.stroke();
      // the street: sloping cobbles, then the stone wall under it
      c.fillStyle = '#48446e'; c.beginPath(); c.moveTo(0, pw29rkGy(0) - 16); c.lineTo(320, pw29rkGy(320) - 16); c.lineTo(320, 180); c.lineTo(0, 180); c.closePath(); c.fill();
      c.strokeStyle = '#7d77a6'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, pw29rkGy(0) - 16); c.lineTo(320, pw29rkGy(320) - 16); c.stroke();
      c.fillStyle = '#241f44'; c.beginPath(); c.moveTo(0, pw29rkGy(0) + 14); c.lineTo(320, pw29rkGy(320) + 14); c.lineTo(320, 180); c.lineTo(0, 180); c.closePath(); c.fill();
      c.fillStyle = 'rgba(20,18,50,0.35)';
      for (let k = -1; k < 22; k++) { const x = k * 16 - (scroll % 16), r = v.rand((k + Math.floor(scroll / 16)) * 3); c.fillRect(x, pw29rkGy(x) - 10 + r * 18, 6, 1.6); }
      c.strokeStyle = 'rgba(120,112,170,0.3)'; c.lineWidth = 1;
      for (let r = 0; r < 3; r++) { const off = 26 + r * 12; c.beginPath(); c.moveTo(0, pw29rkGy(0) + off); c.lineTo(320, pw29rkGy(320) + off); c.stroke(); }
      // the rival: pops up (1.6), warns (2.0-2.35), throws, then gets bonked (3.3) and goes dizzy
      if (t > 1.5 && rx > -20) {
        const pop = e.out(v.seg(t, 1.5, 1.9)) * (1 - v.seg(t, 3.75, 4.05)), mode = t >= 3.3 && t < 3.85 ? 'dizzy' : t >= 3.85 ? 'gone' : t >= 2.0 && t < 2.4 ? 'alert' : 'idle';
        c.save(); c.beginPath(); c.rect(rx - 30, ry - 60, 60, 60); c.clip();
        pw29rkRival(v, rx, ry + (1 - pop) * 26, mode, t);
        c.restore();
        if (mode === 'alert') { c.strokeStyle = 'rgba(255,150,160,' + (0.6 + 0.3 * Math.sin(t * 20)) + ')'; c.lineWidth = 2; v.circle(rx, ry - 18, 20 - 8 * v.seg(t, 2.0, 2.4)); c.stroke(); }
      }
      // the crate (passes the rickshaw at 1.9 s) and the ramp (at 3.9 s)
      const cx = pw29rkX + pw29rkV * (1.9 - t);
      if (cx > -20 && cx < 340) {
        const cy = pw29rkGy(cx);
        c.fillStyle = '#a8744c'; c.strokeStyle = '#4a2c1a'; c.lineWidth = 1.4; v.rr(cx - 8, cy - 13, 16, 13, 2); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(cx - 8, cy - 6.5); c.lineTo(cx + 8, cy - 6.5); c.stroke();
        for (const dx of [-4, 0, 4]) v.fillCircle(cx + dx, cy - 15, 3, dx ? '#ff6b5a' : '#ff9a4a');
      }
      const px = pw29rkX + 8 + pw29rkV * (3.9 - t);
      if (px > -40 && px < 360) {
        const py = pw29rkGy(px);
        c.fillStyle = '#a8744c'; c.strokeStyle = '#3c2416'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px - 36, py - 36 * pw29rkK + 1); c.lineTo(px + 4, py - 16); c.lineTo(px + 4, py + 1); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px - 18, py - 6); c.lineTo(px - 13, py - 10); c.lineTo(px - 14, py - 4); c.stroke();
      }
      // the rickshaw: a hop over the crate (1.55-2.25), a ramp jump (3.9-5.0)
      const hopU = v.seg(t, 1.55, 2.25), jumpU = v.seg(t, 3.9, 5.0), air = hopU > 0 && hopU < 1 ? -v.hop(hopU, 16) : jumpU > 0 && jumpU < 1 ? -v.hop(jumpU, 46) : 0;
      const land = t >= 5.0 && t < 5.3 ? Math.sin(v.seg(t, 5.0, 5.3) * Math.PI) * 2 : 0;
      const gx = pw29rkX, gy0 = pw29rkGy(gx), ang = Math.atan(pw29rkK) + (jumpU > 0 && jumpU < 1 ? -0.25 * (1 - 2 * jumpU) : 0);
      // dumplings along the ramp jump's path: each is scooped as the rickshaw passes it
      let got = 0;
      for (let k = 0; k < 4; k++) {
        const tk = 4.15 + k * 0.22, bx = gx + pw29rkV * (tk - t), u = v.seg(tk, 3.9, 5.0), by = pw29rkGy(bx) - 34 - (-v.hop(u, 46));
        if (t < tk) { if (bx < 340 && t > 3.0) { c.globalAlpha = v.seg(t, 3.0, 3.3); pw29rkBao(v, bx, by + Math.sin(t * 5 + k) * 1.5); c.globalAlpha = 1; } }
        else { got++; v.sparkle(gx + pw29rkV * (tk - t) + 4, by, v.seg(t, tk, tk + 0.4), '#ffffff', 8); }
      }
      c.fillStyle = 'rgba(14,12,40,0.3)'; c.beginPath(); c.ellipse(gx, gy0 + 1, 26 - Math.min(12, air * 0.2), 3, 0, 0, pw29rkTAU); c.fill();
      c.save(); c.translate(gx, gy0 - air + land); c.rotate(ang);
      const wa = scroll / 10;
      const wheel = (x, r, far) => {
        c.strokeStyle = far ? '#1c1430' : '#2c1c26'; c.lineWidth = far ? 2 : 2.6; v.circle(x, -r, r - 1); c.stroke();
        c.strokeStyle = far ? '#4a3040' : '#a8744c'; c.lineWidth = 1.2; c.beginPath();
        for (let k = 0; k < 3; k++) { const a = wa + k * Math.PI / 3; c.moveTo(x + Math.cos(a) * (r - 2), -r + Math.sin(a) * (r - 2)); c.lineTo(x - Math.cos(a) * (r - 2), -r - Math.sin(a) * (r - 2)); }
        c.stroke(); v.fillCircle(x, -r, 2, far ? '#4a3040' : '#e2a93b');
      };
      wheel(4, 11, true);
      // the steamer baskets, the seat back and canopy posts
      c.fillStyle = '#5a3824'; c.fillRect(-32, -21, 14, 2.5);
      for (let k = 0; k < 4; k++) pw29rkSteamer(v, -25, -24 - k * 5);
      c.fillStyle = '#8a2c34'; v.rr(-20, -40, 7, 28, 3); c.fill();
      c.fillStyle = '#5a3824'; c.fillRect(-18, -52, 2, 14); c.fillRect(13, -52, 2, 30);
      // Bo steers from the seat
      const lean = t > 0.4 && t < 1.0 ? -0.15 : 0;
      v.hero(1, -3, -19, { s: 0.55, face: 1, rot: lean, shadow: false, mood: t >= 5.0 ? 'joy' : t > 1.3 && t < 2.3 ? 'grit' : 'happy' });
      c.fillStyle = '#d4e6ff'; c.fillRect(-8.5, -30, 11, 2);
      // the red tub, the shafts and their lantern
      c.fillStyle = '#c8474a'; c.strokeStyle = '#3c1420'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-20, -23); c.lineTo(15, -23); c.quadraticCurveTo(19, -17, 15, -10); c.lineTo(-17, -10); c.quadraticCurveTo(-21, -15, -20, -23); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f2e6c8'; c.fillRect(-18, -19, 33, 2);
      c.strokeStyle = '#8a5a3a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(15, -16); c.lineTo(40, -12); c.stroke();
      v.fillCircle(40, -9, 5, 'rgba(255,190,110,0.25)'); c.fillStyle = '#ff7a4a'; c.beginPath(); c.ellipse(40, -9, 2.6, 3.3, 0, 0, pw29rkTAU); c.fill();
      // the canopy roof
      c.fillStyle = '#46507f'; c.strokeStyle = '#1f2244'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-25, -50); c.quadraticCurveTo(-28, -51, -29, -55); c.lineTo(21, -55); c.quadraticCurveTo(20, -51, 17, -50); c.closePath(); c.fill(); c.stroke();
      wheel(-4, 12, false);
      // Pip rides on top with the sword
      const swingU = v.seg(t, 2.72, 2.95), cheer = t >= 5.05;
      const hx = 3, hy = -64, sa = cheer ? -Math.PI / 2 - 0.15 : swingU > 0 && swingU < 1 ? v.lerp(-2.3, 0.35, e.out(swingU)) : swingU >= 1 && t < 3.3 ? 0.35 : -0.75;
      v.hero(0, -4, -55, { s: 0.6, face: 1, shadow: false, mood: cheer ? 'joy' : t > 2.3 && t < 2.95 ? 'grit' : 'happy', sq: cheer ? -0.1 + 0.1 * Math.sin(t * 14) : 0 });
      c.fillStyle = '#ffd9c2'; c.fillRect(-10, -67.5, 12, 2.2);
      c.strokeStyle = '#ffd9c2'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -66.5); c.quadraticCurveTo(-15, -67 + Math.sin(t * 12) * 1.5, -19, -64 + Math.sin(t * 12 + 1) * 2.5); c.stroke();
      c.strokeStyle = '#3c2416'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(sa) * 4, hy + Math.sin(sa) * 4); c.stroke();
      c.strokeStyle = '#eef2ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx + Math.cos(sa) * 4, hy + Math.sin(sa) * 4); c.lineTo(hx + Math.cos(sa) * 19, hy + Math.sin(sa) * 19); c.stroke();
      if (swingU > 0 && swingU < 1) { c.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - swingU)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 17, -2.3, sa); c.stroke(); }
      c.restore();
      // the foam star: thrown 2.4, arrives at the sword 2.85, flies back 2.9-3.3
      const tipX = gx + 18, tipY = gy0 - 66;
      if (t >= 2.4 && t < 2.88) {
        const u = v.seg(t, 2.4, 2.88), sx = v.lerp(400 - pw29rkV * 2.4 - 8, tipX, u), sy = v.lerp(pw29rkGy(400 - pw29rkV * 2.4) - 84, tipY, u) - Math.sin(Math.PI * u) * 14;
        pw29rkStar(v, sx, sy, 6, t * 16);
        if (u > 0.55) { c.strokeStyle = '#8fe3b0'; c.lineWidth = 1.6; v.circle(sx, sy, 9); c.stroke(); }
      } else if (t >= 2.88 && t < 3.3) {
        const u = v.seg(t, 2.88, 3.3), tx = 400 - pw29rkV * 3.3, ty = pw29rkGy(400 - pw29rkV * 3.3) - 84;
        pw29rkStar(v, v.lerp(tipX, tx, u), v.lerp(tipY, ty, u) - Math.sin(Math.PI * u) * 12, 6, -t * 20, '#ffd9c2');
      }
      // chevrons by Pip while the star is coming
      if (t >= 2.0 && t < 2.85) {
        c.strokeStyle = Math.sin(t * 18) > -0.2 ? '#ff9aa8' : '#ffd0d8'; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round';
        for (let k = 0; k < 2; k++) { const x = gx + 34 + k * 7; c.beginPath(); c.moveTo(x + 4, tipY - 12); c.lineTo(x, tipY - 6); c.lineTo(x + 4, tipY); c.stroke(); }
      }
      // words, sparkles and the cheer
      if (t >= 1.75 && t < 2.35) v.label('Boing!', gx - 4, gy0 - 92, 12, '#d9ffd0');
      if (t >= 2.85 && t < 3.6) { v.sparkle(tipX, tipY, v.seg(t, 2.85, 3.25), '#ffffff', 10); v.label('Shing!', tipX + 16, tipY - 16, 13, '#ffffff'); }
      if (t >= 3.3 && t < 3.95) v.label('Bonk!', 400 - pw29rkV * t, pw29rkGy(400 - pw29rkV * t) - 128, 13, '#ffe7a8');
      if (t >= 3.95 && t < 4.8) v.label('Wheeee!', gx + 34, 30, 14, '#ffffff');
      v.pill('Dumplings: ' + got, 6, 12, { align: 'left', size: 10 });
      if (t >= 5.0) { v.label('Yum! +' + got, 170, 38, 16, '#ffe7a8'); v.confetti(gx, gy0 - 70, v.seg(t, 5.0, 6.4)); }
    },
  });
}
// ----- END 29-3 Runaway Rickshaw -----

// ----- BEGIN 29-4 Throwing Star Duel -----
// The castle top in front of the giant moon. Pip throws, Bo bats it back ("Clang!"), Pip answers with a Perfect and the
// star comes back burning: one beat in ink, and Bo sits down seeing stars. The scenery is the level's own, painted once.
{
  const pics = {}, pic = (key, w, h, fn) => { let q = pics[key]; if (!q) { q = pics[key] = document.createElement('canvas'); q.width = w * 3; q.height = h * 3; const c = q.getContext('2d'); c.scale(3, 3); fn(c, w, h); } return q; };
  const FLR = 140, back = v => pic('back', v.W, v.H, c => {
    c.save(); c.scale(v.W / W, v.W / W); c.translate(0, -34); const S = SCENES.njaSummit, R = () => Brush.rng(101); S.sky(c, W, H + 80, R()); for (const L of S.layers.slice(0, 2)) L.paint(c, W * 1.3, H + 60, R(), (x, half, fn) => fn(x)); c.restore();
    c.save(); c.translate(0, FLR); c.scale(0.55, 0.55); NJA.tiles(c, 40, v.W / 0.55 - 40, 0, 100, '#3f3a66', 4); c.restore();
    const Q = Brush.rng(5); for (const s of [0, 1]) for (let i = 0; i < 60; i++) { const x = Q(0, 74), y = Q(0, 26) * (1 - x / 110); c.fillStyle = Q.pick(['#ff9fb8', '#ffc4d0', '#e8708f']); c.beginPath(); c.arc(s ? v.W - x : x, y + 14, Q(1.6, 4), 0, 6.3); c.fill(); }
  });
  const star = (v, x, y, r, rot, col, hot, dir) => { const c = v.ctx; const g = c.createLinearGradient(x - dir * 46, 0, x, 0), k = hot ? '255,150,60' : '255,255,255'; g.addColorStop(0, 'rgba(' + k + ',0)'); g.addColorStop(1, 'rgba(' + k + ',0.7)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - dir * 46, y); c.lineTo(x, y - r * 0.6); c.lineTo(x, y + r * 0.6); c.fill(); c.save(); c.translate(x, y); c.rotate(rot); for (const [R, cl] of [[r * 1.15, hot ? '#7a3210' : '#3a3e66'], [r, '#eef3ff'], [r * 0.6, col]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i & 1 ? R * 0.4 : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); } c.restore(); };
  const sword = (v, x, y, a, f) => { const c = v.ctx; c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(a); c.fillStyle = '#eef2ff'; c.strokeStyle = '#2a2f56'; c.lineWidth = 1; c.beginPath(); c.moveTo(3, -1.4); c.quadraticCurveTo(14, -2.4, 24, -4); c.quadraticCurveTo(15, 1.4, 3, 1.4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8b84a'; c.fillRect(2, -3, 1.8, 6); c.restore(); };
  const swoosh = (v, x, y, f, u) => { if (u <= 0 || u >= 1) return; const c = v.ctx; c.save(); c.translate(x, y); c.scale(f, 1); c.globalAlpha = 1 - u; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(0, 0, 30, -1.6, 0.8); c.arc(4, 2, 21, 0.8, -1.6, true); c.fill(); c.restore(); };
  definePreview('Throwing Star Duel', {
    blurb: 'Duck it, hop it or bat it back! Throwing stars through bamboo, paper walls and a dragon.',
    loop: 6.2, still: 2.05,
    draw(v, t) {
      const c = v.ctx, Y = FLR, px = 74, bx = v.W - 74, y0 = Y - 20; c.drawImage(back(v), 0, 0, v.W, v.H);
      for (let i = 0; i < 9; i++) { const u = (t / 6.2 * (1 + i % 2) + i * 0.13) % 1; c.fillStyle = '#ffd0dc'; c.beginPath(); c.ellipse(-10 + u * (v.W + 20), (20 + i * 23 + u * 60) % 130, 2.6, 1.5, u * 9 + i, 0, 6.3); c.fill(); }
      const A = 0.5, B = 1.5, C = 2.2, D = 2.75, ink = t > D && t < D + 0.7, done = t >= D + 0.7;
      if (ink) { const u = (t - D) / 0.7; c.fillStyle = '#f2e2c4'; c.fillRect(0, 0, v.W, v.H); v.fillCircle(v.W / 2, 74, 54, '#d8301f'); c.fillStyle = '#17121c'; c.fillRect(0, Y + 2, v.W, 60); const blob = (x, y, r, f) => { c.save(); c.translate(x, y); c.rotate(r); v.rr(-13, -30, 26, 30, 7); c.fill(); c.beginPath(); c.moveTo(-f * 12, -24); c.quadraticCurveTo(-f * 34, -26, -f * 40, -12); c.lineTo(-f * 36, -8); c.quadraticCurveTo(-f * 28, -20, -f * 12, -18); c.fill(); if (f > 0) { c.beginPath(); c.ellipse(-3, -35, 7, 3, -0.5, 0, 6.3); c.fill(); } else for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9, -31, 5, 0, 6.3); c.fill(); } c.restore(); }; blob(px, Y + 3, 0.1, 1); blob(bx + u * 22, Y - Math.sin(u * 3.1) * 14, u * 0.8, -1); sword(v, px + 16, Y - 16, -1.2, 1); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, y0 - 8 * (1 - u)); c.lineTo(v.W, y0); c.lineTo(0, y0 + 4 * (1 - u)); c.fill(); return; }
      const hurt = done && t < 5.6, bob = Math.sin(t * 5) * 0.03, thr = t > A - 0.18 && t < A + 0.12, sB = t > B - 0.05 && t < B + 0.24, sP = t > C - 0.05 && t < C + 0.24;
      v.hero(0, px, Y - (done && t < 5.4 ? Math.abs(Math.sin(t * 8)) * 9 : 0), { s: 0.9, face: 1, mood: done ? 'happy' : 'fierce', rot: thr || sP ? 0.14 : bob, armR: thr ? 1.5 : 2.4, armL: done ? 2.8 : 0.6 }); if (!thr) sword(v, px + 16, Y - 14, sP ? -1.9 + (t - C + 0.05) * 9 : -1.05, 1); swoosh(v, px + 6, Y - 18, 1, (t - C) / 0.26);
      v.hero(1, bx, Y, { s: 0.9, face: -1, mood: hurt ? 'sad' : 'fierce', rot: hurt ? Math.sin(t * 6) * 0.12 : sB ? -0.14 : -bob, crouch: hurt ? 0.6 : 0, armL: 2.4, armR: 0.6, stun: hurt }); if (!hurt) sword(v, bx - 16, Y - 14, sB ? -1.9 + (t - B + 0.05) * 9 : -1.05, -1); swoosh(v, bx - 6, Y - 18, -1, (t - B) / 0.26);
      if (hurt) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; v.star(bx + Math.cos(a) * 15, Y - 40 + Math.sin(a) * 4, 3.2, '#ffd447'); }
      if (t > A && t < B) star(v, v.lerp(px + 18, bx - 24, (t - A) / (B - A)), y0, 8, t * 14, '#ff9a5c', 0, 1); else if (t >= B && t < C) star(v, v.lerp(bx - 24, px + 24, (t - B) / (C - B)), y0, 8.5, -t * 18, '#7fb0ff', 0, -1); else if (t >= C && t < D) star(v, v.lerp(px + 24, bx - 8, (t - C) / (D - C)), y0, 10, t * 24, '#ffd24a', 1, 1);
      if (t > B && t < B + 0.6) v.label('Clang!', bx - 8, Y - 56, 13, '#ffffff'); if (t > C && t < C + 0.55) v.label('Perfect!', px + 12, Y - 58, 16, v.c.gold); if (done && t < 5) v.confetti(px, Y - 50, t - D - 0.7);
      const f = Math.max(1 - t / 0.2, (t - 6) / 0.2); if (f > 0) { c.fillStyle = 'rgba(20,8,16,' + Math.min(1, f) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 29-4 Throwing Star Duel -----
