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
// The level itself, small (MODES.rickshaw.demo): down Market Hill past a stall and a melon cart, Bo cuts a crow's star
// back, and a hop over the crates. The street is painted a piece at a time on the menus.
{
  let pieces = 0;
  definePreview('Runaway Rickshaw', {
    blurb: 'No brakes! One steers a cart of dumplings down the hill, the other cuts throwing stars from its roof.',
    loop: 6.9, still: 4.05,
    draw(v, t) {
      const c = v.ctx; if (PV.paced && pieces < 4) { if (performance.now() < PV.until || !pieces) { RIK.step(); pieces++; } if (pieces < 4) { PV.busy = true; c.fillStyle = '#e8956a'; c.fillRect(0, 0, v.W, v.H); return; } }
      let q; c.save(); c.scale(v.W / W, v.W / W); v.game(() => { q = MODES.rickshaw.demo(t); }); c.restore(); const k = v.W / W, u = 0.03 - q.c;
      if (u > 0 && u < 0.8) v.label('Perfect!', q.spot.X * k, q.spot.Y * k - 14 - u * 12, 14, '#ffe07a'); if (q.hop > 0 && q.hop < 1.6) v.label('Hop!', v.W / 2 + 62, 74 - q.hop * 8, 14, '#d9ffd0');
      const f = Math.max(1 - t / 0.3, (t - 6.6) / 0.3); if (f > 0) { c.fillStyle = 'rgba(255,226,186,' + Math.min(1, f) + ')'; c.fillRect(0, 0, v.W, v.H); }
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
