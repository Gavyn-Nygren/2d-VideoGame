/* Pip & Bo - Level previews for World 19 Tumbleweed Gulch (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw19. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 19-1 Train Heist Hop preview -----
  // Bo jumps the wide gap first, Pip tosses the gold sack over, Bo catches it, Pip hops across and they cheer.
  const pw19heistRoof = 112;
  const pw19heistSack = (v, x, y, rot, s) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s || 1, s || 1);
    c.fillStyle = '#c9a36a'; c.beginPath(); c.moveTo(-5, -7); c.quadraticCurveTo(-11, 2, -9, 8); c.quadraticCurveTo(0, 11, 9, 8); c.quadraticCurveTo(11, 2, 5, -7); c.closePath(); c.fill();
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = '#ffd34a'; v.circle(-3, -9, 3); c.fill(); v.circle(3, -10, 2.6); c.fill();
    c.strokeStyle = '#7a5228'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, -6); c.stroke();
    v.star(0, 2, 3.4, '#b9850f');
    c.restore();
  };
  const pw19heistBack = (v, t) => {
    const c = v.ctx;
    const g = c.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, '#f6b86a'); g.addColorStop(0.55, '#fbd99a'); g.addColorStop(1, '#f2c48a');
    c.fillStyle = g; c.fillRect(0, 0, 320, 180);
    v.fillCircle(250, 52, 30, 'rgba(255,240,190,0.55)'); v.fillCircle(250, 52, 18, '#fff1b8');
    // far mesas: repeat every 160 px, slide 160 px per 6 s loop
    const off = (t / 6) * 160;
    c.fillStyle = '#d98a5a';
    for (let k = -1; k < 3; k++) {
      const x = k * 160 - off;
      c.beginPath(); c.moveTo(x + 10, 120); c.lineTo(x + 24, 78); c.lineTo(x + 70, 78); c.lineTo(x + 82, 120); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + 100, 120); c.lineTo(x + 108, 96); c.lineTo(x + 130, 96); c.lineTo(x + 140, 120); c.closePath(); c.fill();
    }
    c.fillStyle = '#e8b27a'; c.fillRect(0, 118, 320, 62);
    // telegraph poles every 80 px, 480 px per loop
    const po = (t * 80) % 80;
    for (let x = -po; x < 340; x += 80) { v.line(x, 132, x, 92, '#7a5034', 2.4); v.line(x - 7, 96, x + 7, 96, '#7a5034', 2); }
    c.strokeStyle = 'rgba(90,60,40,0.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 97); c.lineTo(320, 97); c.stroke();
    // track
    c.fillStyle = '#9a6e4a'; c.fillRect(0, 160, 320, 4);
    c.fillStyle = '#6b4a30';
    const so = (t * 120) % 16;
    for (let x = -so; x < 330; x += 16) c.fillRect(x, 164, 9, 4);
    c.fillStyle = '#d9a46e'; c.fillRect(0, 168, 320, 12);
  };
  const pw19heistCar = (v, x0, x1, col, label, t) => {
    const c = v.ctx, R = pw19heistRoof;
    c.fillStyle = col; v.rr(x0, R, x1 - x0, 38, 3); c.fill();
    c.fillStyle = '#5a3420'; c.fillRect(x0 - 2, R - 3, x1 - x0 + 4, 5);
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(x0, R + 30, x1 - x0, 8);
    c.fillStyle = '#ffe6a8';
    for (let wx = x0 + 12; wx < x1 - 18; wx += 26) { v.rr(wx, R + 9, 14, 11, 2); c.fill(); }
    if (label) v.text(label, (x0 + x1) / 2, R + 32, 6, '#fff1c4', 'center');
    for (const wx of [x0 + 18, x0 + 36, x1 - 36, x1 - 18]) {
      v.fillCircle(wx, 156, 7, '#3a2a22'); v.fillCircle(wx, 156, 2.4, '#c9a36a');
      const a = t * Math.PI * 2;
      v.line(wx + Math.cos(a) * 6, 156 + Math.sin(a) * 6, wx - Math.cos(a) * 6, 156 - Math.sin(a) * 6, '#c9a36a', 1.4);
    }
  };
  definePreview('Train Heist Hop', {
    blurb: 'Jump the train gaps and toss the gold sack to your partner!',
    loop: 6,
    still: 3.3,
    draw(v, t) {
      const R = pw19heistRoof, e = v.ease;
      pw19heistBack(v, t);
      // couplers, then the two cars with a wide gap 150..196
      v.line(150, 146, 196, 146, '#3a2a22', 3);
      pw19heistCar(v, -20, 150, '#b8462e', 'GULCH LINE', t);
      pw19heistCar(v, 196, 340, '#3f6fa8', 'EXPRESS', t);
      // Bo: run to the edge, leap the gap, turn and wait; then cheer
      const kb1 = v.seg(t, 0.2, 1.0), kb2 = v.seg(t, 1.0, 1.65);
      let bx = v.lerp(70, 138, e.inOut(kb1)), by = R, bf = 1, bmood = 'happy', bsq = 0;
      if (t >= 1.0) { bx = v.lerp(138, 226, kb2); by = R + v.hop(kb2, 34); }
      if (t >= 1.65) { bf = -1; bsq = t < 1.8 ? 0.25 : 0; }
      const kt = v.seg(t, 2.5, 3.25);
      if (t >= 2.6 && t < 3.25) bmood = 'wow';
      if (t >= 3.25) { bmood = 'joy'; bsq = t < 3.4 ? 0.2 : 0; }
      // Pip: walks to the edge with the sack, winds up, tosses; then hops across (no sack: full jump)
      const kp1 = v.seg(t, 1.2, 2.1), kp2 = v.seg(t, 3.5, 4.1);
      let px = v.lerp(40, 128, e.inOut(kp1)), py = R, psq = 0, pmood = 'happy';
      if (t >= 2.1 && t < 2.5) { psq = 0.3 * v.seg(t, 2.1, 2.45); pmood = 'grit'; }
      if (t >= 3.5) { px = v.lerp(128, 200, kp2); py = R + v.hop(kp2, 40); pmood = 'joy'; }
      const cheer = v.seg(t, 4.2, 6);
      if (t >= 4.2) { py = R + v.hop(v.phase(t, 0.6), 7); by = R + v.hop(v.phase(t, 0.6, 0.3), 7); }
      v.shadow(px, R, 18); v.shadow(bx, R, 18);
      v.hero(1, bx, by, { face: bf, sq: bsq, mood: bmood });
      v.hero(0, px, py, { face: 1, sq: psq, mood: pmood });
      // the sack: on Pip's back, in the air, then held up by Bo
      if (t < 2.5) pw19heistSack(v, px - 13, py - 15, -0.3, 1);
      else if (t < 3.25) {
        const arc = k => R - 26 - 70 * 4 * k * (1 - k) + k * 6;
        // dotted aim arc fades as it flies
        v.ctx.globalAlpha = 0.5 * (1 - kt);
        for (let k = 0.1; k < 1; k += 0.1) v.fillCircle(v.lerp(136, 222, k), arc(k), 1.5, '#fff6d8');
        v.ctx.globalAlpha = 1;
        pw19heistSack(v, v.lerp(136, 222, kt), arc(kt), kt * 9, 1.1);
      } else pw19heistSack(v, bx, by - 40 + (t < 3.4 ? 3 : 0), 0, 1.1);
      if (t >= 3.25 && t < 4.2) { v.sparkle(bx, by - 42, v.seg(t, 3.25, 3.9)); v.label('Nice catch!', bx, by - 58, 11, '#ffd34a'); }
      if (t >= 0.25 && t < 1.0) v.bubble('Jump first!', 112, 74);
      if (t >= 1.8 && t < 2.45) v.bubble('Toss it!', 222, 72);
      if (t >= 4.2) {
        v.confetti(213, 70, cheer);
        v.pill('All aboard the gold!', 160, 34, { size: 12, align: 'center' });
      }
    },
  });
  // ----- END 19-1 Train Heist Hop preview -----
  //
  //
  //
  // ----- BEGIN 19-2 Handcar Hustle preview -----
  // Pip and Bo pump over the hills, Bo hops for a mail sack, the Iron Duke comes up behind, and they leap a broken bridge.
  definePreview('Handcar Hustle', {
    blurb: 'Pump in turns, faster and faster: over broken bridges, away from a runaway express, to Silver Town by night.',
    loop: 6.6, still: 3.2,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, G0 = 1180, G1 = 1400, cam = 236 * t - 70, dusk = v.seg(t, 3, 5), f = x => 132 + Math.sin(x * 0.014) * 9 + (x > 900 && x < G0 ? -24 * ((x - 900) / 280) ** 2 : 0) + (x > G1 ? 6 : 0);
      const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, tMix('#2a86d4', '#3a2a80', dusk)); g.addColorStop(0.6, tMix('#a8dcea', '#e8685c', dusk)); g.addColorStop(1, tMix('#ffe6bc', '#ffb45e', dusk)); c.fillStyle = g; c.fillRect(-10, -10, 340, 200); v.glow(236, 82, 74, '#ffd070', 0.5 + 0.3 * dusk); c.fillStyle = '#ffe9a8'; v.circle(236, 82 + 20 * dusk, 15); c.fill();
      const far = (key, w, p, y, k, fn) => { for (let x = -((cam * p) % (w * k)) - 6; x < 330; x += w * k) v.pic(key, [0, -160, w, 60], fn, x, y, k); };
      far('hcPv1', 900, 0.1, 122, 0.5, q => { for (const [x, w, h, s] of [[90, 160, 120, 3], [320, 220, 150, 8], [560, 60, 130, 5], [740, 190, 110, 11]]) West.mesa(q, x, 0, w, h, s); q.fillStyle = '#e0a468'; q.fillRect(0, -4, 900, 60); });
      // the land and the rails
      const land = (a, b) => { a = Math.max(a, cam - 20); b = Math.min(b, cam + 340); if (b <= a) return; const p = d => { c.beginPath(); for (let x = a; x <= b; x += 5) c.lineTo(x - cam, f(x) + d); c.lineTo(b - cam, f(b) + d); }; p(5); c.lineTo(b - cam - 3, 200); c.lineTo(a - cam + 3, 200); c.closePath(); const q = c.createLinearGradient(0, 130, 0, 186); q.addColorStop(0, '#d0744a'); q.addColorStop(1, '#6a2c3a'); c.fillStyle = q; c.fill(); p(7); c.strokeStyle = '#f2bc6e'; c.lineWidth = 5; c.stroke(); for (let x = Math.ceil(a / 11) * 11; x < b; x += 11) { c.fillStyle = '#6b4230'; c.fillRect(x - cam - 3.6, f(x) + 0.4, 7, 3.6); } p(0); c.strokeStyle = '#3a3048'; c.lineWidth = 2.6; c.stroke(); p(-0.8); c.strokeStyle = '#e8e0f0'; c.lineWidth = 1; c.stroke(); };
      for (const [x, z, s] of [[60, 74, 3], [214, 96, 8], [430, 64, 5], [640, 90, 2], [830, 70, 9], [1500, 88, 4], [1660, 70, 6]]) if (x - cam > -30 && x - cam < 350) v.pic('hcPvC' + s, [-60, -120, 60, 8], q => West.cactus(q, z, Brush.rng(s)), x - cam, f(x) + 6, 0.5);
      for (const x of [140, 390, 700, 950, 1470]) if (x - cam > -30 && x - cam < 350) v.pic('hcPvP', [-40, -214, 40, 12], West.pole, x - cam, f(x) + 5, 0.46);
      const sack = 330; if (sack - cam > -40) { v.pic('hcPvH', [-40, -44, 60, 130], HCart.hook, sack - cam, f(sack) - 62, 0.5); if (t < 1.18) v.pic('hcPvS', [-22, -22, 22, 22], West.sack, sack - cam, f(sack) - 58, 0.6); }
      land(-200, G0); land(G1, 2400); for (const [x, s] of [[G0, 1], [G1, -1]]) for (let i = 0; i < 3; i++) if (x - cam > -60 && x - cam < 400) v.pic('hcPvB', [-40, -14, 40, 130], q => West.bent(q, 110), x - cam - s * (6 + i * 17), f(x) + 5, 0.5);
      // the handcar: x follows the picture, y the rails or the leap
      const X = cam + 176 + 22 * e(v.seg(t, 2.2, 3.4)), air = X > G0 && X < G1 + 34, u = v.clamp((X - G0) / (G1 + 34 - G0), 0, 1), y = air ? v.lerp(f(G0), f(G1 + 34), u) - Math.sin(u * Math.PI) * 30 : f(X), a = air ? v.lerp(-0.4, 0.22, u) : Math.atan2(f(X + 6) - f(X - 6), 12), beat = Math.sin(t * 7.4), h = Math.max(-1, Math.min(1, beat * 1.6));
      // the Duke
      const dx = X - cam - 78 - 150 * (1 - e(v.seg(t, 1.9, 2.9))) - 260 * v.ease.in(v.seg(t, 3.9, 4.7)); if (t > 1.8 && t < 4.7) { const Y = f(dx + cam - 40); v.pic('hcPvD', [-442, -214, 60, 6], West.duke, dx, Y, 0.42); for (const [wx, r] of [[-390, 24], [-290, 33], [-215, 33], [-140, 33], [-66, 18]]) { c.save(); c.translate(dx + wx * 0.42, Y - r * 0.42); c.rotate(t * 9); c.strokeStyle = '#d8584e'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.rotate(1.047); c.beginPath(); c.moveTo(-r * 0.36, 0); c.lineTo(r * 0.36, 0); c.stroke(); } c.strokeStyle = '#241c34'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, r * 0.4, 0, 7); c.stroke(); c.restore(); } for (let i = 0; i < 5; i++) { const q = (t * 1.6 + i / 5) % 1; c.fillStyle = `rgba(250,246,250,${0.7 * (1 - q)})`; v.circle(dx - 28 - q * 70, Y - 90 - q * 22, 5 + q * 10); c.fill(); } v.glow(dx - 8, Y - 61, 34, '#fff0b8', 0.8); }
      c.save(); c.translate(X - cam, y); c.rotate(a); const K = 0.62, hop = Math.sin(v.seg(t, 0.84, 1.4) * Math.PI) * 30; for (const s of [-29, 29]) { c.save(); c.translate(s, -8.4); c.rotate(t * 22); v.pic('hcPvW', [-16, -16, 16, 16], HCart.wheel, 0, 0, K); c.restore(); } v.pic('hcPvT', [-30, -84, 30, 0], HCart.tower, 0, 0, K); for (let i = 0; i < (t > 1.2 ? 4 : 3); i++) v.pic('hcPvS', [-22, -22, 22, 22], West.sack, -15 + i * 10, -24, 0.44); v.pic('hcPvK', [-105, -36, 105, 2], HCart.deck, 0, 0, K);
      for (const id of [0, 1]) { const s = id ? 1 : -1, end = id ? -h : h, gy = -44.6 - end * 9.5; v.hero(id, s * 42, -17 - (id ? hop : 0), { face: -s, s: 0.86, mood: air ? 'wow' : id && t > 1.1 && t < 1.8 ? 'joy' : t > 2.1 && t < 4 ? 'scared' : 'happy', shadow: false, air: id && hop > 2, hands: id && hop > 2 ? [[-8, -32], [8, -32]] : [[-s * 15, (gy + 17) / 0.86], [-s * 11, (gy + 17) / 0.86]] }); }
      c.save(); c.translate(0, -44.6); c.rotate(h * 0.31); v.pic('hcPvA', [-65, -8, 65, 8], q => Brush.beam(q, -50, 0, 50, 0, 7, '#c88a50', 6), 0, 0, K); c.restore(); c.restore();
      if (t > 1.2 && t < 1.7) v.label('Mail!', X - cam + 34, y - 74, 12, '#ffd447'); if (air) v.label('Yeehaw!', X - cam, y - 74, 15, '#ffd447'); if (t > 2.1 && t < 2.8) v.label('Behind you!', 214, 40, 13, '#ffffff');
    },
  });
  // ----- END 19-2 Handcar Hustle preview -----
  //
  //
  //
  // ----- BEGIN 19-3 Gold Mine Cart preview -----
  // the cart rolls through the lantern-lit mine; a sign says gold up top and a dead end below, Bo flips the lever up,
  // the cart takes the upper track (the lower one ends at a hay buffer), and Pip hops a gap scooping a gold arc. Yee-haw!
  const pw19MineX = t => 40 + 72 * t;                                // the cart along the mine (world px)
  const pw19MineFork = 250, pw19MineGap = [372, 404];
  const pw19MineRail = (x, lane) => {
    // the main line at 122; past the fork the upper track climbs to 80 and the lower one dips to 156
    if (x <= pw19MineFork || lane === 'm') return 122;
    const u = Math.min(1, (x - pw19MineFork) / 70), s = u * u * (3 - 2 * u);
    return 122 + (lane === 'u' ? -42 : 34) * s;
  };
  const pw19MineNugget = (v, x, y, s) => {
    const ctx = v.ctx;
    v.fillCircle(x, y, 7 * s, 'rgba(255,220,100,0.28)');
    ctx.fillStyle = '#ffcf4a'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y, 5 * s, 4 * s, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    v.fillCircle(x - 1.5 * s, y - 1.5 * s, 1.2 * s, 'rgba(255,255,255,0.8)');
  };
  const pw19MineTrack = (v, cam, lane, x0, x1) => {
    const ctx = v.ctx;
    for (let x = Math.ceil(x0 / 12) * 12; x <= x1; x += 12) {
      if (lane === 'u' && x > pw19MineGap[0] && x < pw19MineGap[1]) continue;
      const y = pw19MineRail(x, lane);
      ctx.fillStyle = '#7a4a28'; ctx.fillRect(x - cam - 4, y + 1, 8, 4);
      if (x % 48 === 0) { ctx.fillStyle = 'rgba(42,25,14,0.8)'; ctx.fillRect(x - cam - 2, y + 4, 4, 70); }
    }
    ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 2.5; ctx.beginPath();
    let on = false;
    for (let x = x0; x <= x1; x += 3) {
      const gap = lane === 'u' && x > pw19MineGap[0] && x < pw19MineGap[1];
      const y = pw19MineRail(x, lane);
      if (gap) { on = false; continue; }
      if (!on) { ctx.moveTo(x - cam, y); on = true; } else ctx.lineTo(x - cam, y);
    }
    ctx.stroke();
  };
  definePreview('Gold Mine Cart', {
    blurb: 'One jumps gaps and ducks beams, one pulls the lever to find the gold!',
    loop: 6,
    still: 4.6,
    draw(v, t) {
      const ctx = v.ctx, W = v.W, H = v.H;
      // the mine: a warm dark cavern, timber frames with lanterns, gold veins
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#3d2618'); g.addColorStop(1, '#1f130c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const cx = pw19MineX(t), cam = cx - 96;
      for (let k = -1; k < 5; k++) {
        const x = k * 110 - ((cam * 0.5) % 110);
        ctx.fillStyle = 'rgba(42,25,14,0.85)'; ctx.fillRect(x, 14, 6, H); ctx.fillRect(x - 4, 14, 74, 6);
        const lx = x + 34;
        v.fillCircle(lx, 40, 22, 'rgba(255,200,110,0.22)');
        ctx.fillStyle = '#ffd27a'; ctx.fillRect(lx - 3, 35, 6, 8);
        ctx.strokeStyle = 'rgba(255,207,74,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 10, 96 + (k % 2) * 8); ctx.quadraticCurveTo(x + 40, 84, x + 80, 100); ctx.stroke();
      }
      ctx.fillStyle = '#4a2d1c'; ctx.fillRect(0, 168, W, 12);
      // the sign: gold up top, a boarded X down below
      const sx = 172 - cam;
      ctx.fillStyle = '#5a3a1c'; ctx.fillRect(sx - 2, 60, 4, 62);
      ctx.fillStyle = '#c98e57'; v.rr(sx - 22, 28, 44, 40, 4); ctx.fill(); ctx.strokeStyle = '#704622'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#3a200c';
      ctx.beginPath(); ctx.moveTo(sx - 16, 43); ctx.lineTo(sx - 11, 34); ctx.lineTo(sx - 6, 43); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(sx - 16, 53); ctx.lineTo(sx - 11, 62); ctx.lineTo(sx - 6, 53); ctx.closePath(); ctx.fill();
      pw19MineNugget(v, sx + 9, 39, 1);
      ctx.strokeStyle = '#a3321e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + 3, 52); ctx.lineTo(sx + 15, 63); ctx.moveTo(sx + 15, 52); ctx.lineTo(sx + 3, 63); ctx.stroke();
      // the tracks: the main line, the upper track (with a gap and a net) and the lower one ending at a hay buffer
      pw19MineTrack(v, cam, 'm', cam - 10, pw19MineFork);
      pw19MineTrack(v, cam, 'u', pw19MineFork, cam + W + 10);
      pw19MineTrack(v, cam, 'd', pw19MineFork, 436);
      const bx = 436 - cam, by = pw19MineRail(436, 'd');
      ctx.fillStyle = '#e8c27a'; v.rr(bx, by - 18, 16, 18, 4); ctx.fill();
      ctx.fillStyle = '#8a5a30'; ctx.save(); ctx.translate(bx + 28, by - 22); ctx.rotate(0.7); ctx.fillRect(-16, -3, 32, 6); ctx.rotate(-1.4); ctx.fillRect(-16, -3, 32, 6); ctx.restore();
      ctx.strokeStyle = 'rgba(233,210,154,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let k = 0; k <= 10; k++) { const x = pw19MineGap[0] - 14 + k * 6.2; ctx.lineTo(x - cam, 120 + Math.sin(Math.PI * k / 10) * 8); }
      ctx.stroke();
      // the switch arrow: down, then up once Bo pulls the lever
      const flip = v.seg(t, 1.1, 1.35), up = flip > 0.5;
      const ax = pw19MineFork - 12 - cam;
      ctx.fillStyle = '#fff3d6'; v.circle(ax, 142, 7); ctx.fill(); ctx.strokeStyle = '#704622'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); ctx.translate(ax, 142); ctx.rotate(up ? -0.75 : 0.75); ctx.fillStyle = v.c.bo; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-2, -4); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill(); ctx.restore();
      // gold: a row on the upper track, and an arc over the gap
      const lane = cx > pw19MineFork ? 'u' : 'm';
      const hk = v.seg(cx, pw19MineGap[0] - 34, pw19MineGap[1] + 34), hop = v.hop(hk, 30);
      const golds = [[300, 0], [318, 0], [336, 0], [370, 16], [388, 26], [406, 16]];
      golds.forEach(([gx, gh], q) => {
        const got = cx > gx - 4;
        const gy = pw19MineRail(gx, 'u') - 14 - gh;
        if (!got) pw19MineNugget(v, gx - cam, gy + Math.sin(t * 4 + q) * 1, 1);
        else v.sparkle(gx - cam, gy, v.seg(cx, gx - 4, gx + 24), '#fff3b0', 6);
      });
      // the cart with the crew: Pip rides up front, Bo works the lever at the back
      const ry = pw19MineRail(cx, lane) + hop, slope = (pw19MineRail(cx + 4, lane) - pw19MineRail(cx - 4, lane)) / 8;
      const sxc = cx - cam;
      ctx.save(); ctx.translate(sxc, ry); ctx.rotate(Math.atan(slope));
      const duckBob = Math.sin(t * 18) * 0.6;
      v.hero(1, -9, -19 + duckBob, { s: 0.62, face: 1, mood: up && t < 2.4 ? 'joy' : 'happy' });
      v.hero(0, 9, -19 - duckBob, { s: 0.62, face: 1, mood: hk > 0 && hk < 1 ? 'wow' : t > 5 ? 'joy' : 'happy' });
      // hats
      for (const [hx, hid] of [[-9, 1], [9, 0]]) {
        ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(hx, -34 + (hid ? duckBob : -duckBob), 8, 2, 0, 0, Math.PI * 2); ctx.fill();
        v.rr(hx - 4, -40 + (hid ? duckBob : -duckBob), 8, 6, 2); ctx.fill();
      }
      ctx.fillStyle = '#8a5a30'; ctx.strokeStyle = '#4a2d18'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(24, -20); ctx.lineTo(20, -5); ctx.lineTo(-20, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c6070'; ctx.fillRect(-25, -21, 50, 3);
      ctx.fillStyle = v.c.pip; ctx.fillRect(3, -14, 16, 3); ctx.fillStyle = v.c.bo; ctx.fillRect(-19, -14, 16, 3);
      for (const wx of [-14, 14]) { ctx.fillStyle = '#3b3a45'; v.circle(wx, -4, 5); ctx.fill(); ctx.fillStyle = '#c9ced8'; v.circle(wx, -4, 1.6); ctx.fill(); }
      ctx.fillStyle = '#ffd27a'; ctx.fillRect(23, -27, 6, 7);
      // the lever: it swings from down to up
      const la = v.lerp(-3.75, -2.25, v.ease.out(flip));
      ctx.save(); ctx.translate(-24, -13); ctx.rotate(la);
      ctx.strokeStyle = '#5c6070'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(15, 0); ctx.stroke();
      v.fillCircle(16, 0, 3.5, '#e04a3a');
      ctx.restore();
      ctx.restore();
      // speech: Bo reads the sign, the gold rains in, and a happy finish
      if (t > 0.5 && t < 1.6) v.bubble('Gold is up top!', sxc - 10, ry - 34, { size: 9 });
      if (t > 2.0 && t < 2.9) v.label('UP!', sxc - 34, ry - 40, 12, v.c.gold);
      if (hk > 0.1 && hk < 0.9 && t <= 5.0) v.label('Jump!', sxc + 22, ry - 44, 12, v.c.gold);
      if (t > 5.0) { v.bubble('Yee-haw!', sxc + 8, ry - 34, { size: 10 }); v.confetti(sxc, ry - 30, v.seg(t, 5.0, 6.0)); }
      // a gold counter
      const n = golds.filter(([gx]) => cx > gx - 4).length;
      v.pill('Gold ' + (12 + n * 3), W - 8, 14, { align: 'right', col: '#ffe27a', size: 10 });
    },
  });
  // ----- END 19-3 Gold Mine Cart preview -----
  //
  //
  //
  // ----- BEGIN 19-4 Quick-Draw Showdown preview -----
  // Three paces on Main Street, a long stare, DRAW!, and Bo's top hat goes flying. Then the clock strikes for one more.
  definePreview('Quick-Draw Showdown', {
    blurb: 'Seven duels from high noon to midnight. Wait for the DRAW!, fire first, and keep your hat on.',
    loop: 6.4, still: 3.5,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, G = 148, K = 0.5, pace = Math.min(3, t / 0.42), step = Math.floor(pace) + e(Math.min(1, (pace % 1) * 1.3)), D = 20 + Math.min(3, step) * 23, turned = t > 1.5, x0 = 160 - D, x1 = 160 + D, shot = 3.62, u = v.seg(t, shot, shot + 0.42), hit = t - shot - 0.42, z = 1 + 0.1 * v.seg(t, 1.5, 3.2) + (u > 0 && hit < 0.5 ? 0.16 : 0), cx = u > 0 && hit < 0.5 ? v.lerp(160, 210, u) : 160;
      const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#2a86d4'); g.addColorStop(1, '#ffe6bc'); c.fillStyle = g; c.fillRect(-10, -10, 340, 200); c.save(); c.translate(160, 110); c.scale(z, z); c.translate(-cx, -110); v.glow(262, 24, 50, '#fff0c0', 0.8); c.fillStyle = '#fff6d0'; v.circle(262, 24, 11); c.fill();
      for (const [x, w, h, k, n] of [[42, 190, 226, 4, 'BARBER'], [276, 196, 238, 3, 'BANK']]) v.pic('qdPv' + n, [-w / 2 - 25, -h - 36, w / 2 + 25, 14], q => West.front(q, w, h, k, n), x, G - 24, K); v.pic('qdPvS', [-220, -400, 220, 10], q => QDArt.saloon(q), 160, G - 24, K); for (const s of [-1, 1]) v.pic('qdPvL', [-2, -82, 46, 2], q => QDArt.leaf(q), 160 + s * 22.5, G - 24, K, { flip: s > 0 }); v.pic('qdPvR', [-215, -44, 215, 6], q => QDArt.rail(q), 160, G - 110, K);
      v.pic('qdPvG', [0, 0, 540, 200], q => QDArt.dirt(q, 0, QD_PAL.noon), -40, G - 15, 0.75); for (const x of [24, 300]) v.pic('qdPvB', [-30, -66, 30, 8], q => QDArt.barrel(q), x, G - 8, K); v.pic('qdPvH', [-64, -130, 86, 10], q => QDArt.horse(q, '#a8643c'), -4, G - 7, K);
      const P = [[0, x0, turned ? 1 : -1], [1, x1, turned ? -1 : 1]]; for (const [id, x, f] of P) {
        const out = id === 0 ? t > shot - 0.06 : t > shot + 0.14 && hit < 1.4, dz = id === 1 && hit > 0 && hit < 1.3, walk = t < 1.26, hand = out ? [f * 17, -17.5] : [f * 13.6, -8 + (t > 1.6 ? Math.sin(t * 23 + id) : 0)], y = G + (id === 0 && hit > 0.4 ? -Math.abs(Math.sin(t * 9)) * 5 : 0);
        v.hero(id, x + (dz ? Math.min(6, hit * 20) : 0), y, { face: f, s: 1.05, outfit: id && hit > 0 ? 'qd1' : 'qd2', vx: walk ? (id ? 90 : -90) : 0, mood: dz ? 'dizzy' : id === 0 && hit > 0.4 ? 'joy' : 'fierce', hands: walk || dz ? undefined : f > 0 ? [[-13, -8], hand] : [hand, [13, -8]] }); if (!walk && !dz) { const S = 1.05, tw = id === 0 && hit > 0.5 && hit < 1.6; v.pic('qdPvGun' + id, [-9, -12, 26, 10], q => QDArt.gun(q, id), x + hand[0] * S, y + (hand[1] - 4) * S, S, { flip: f < 0, rot: tw ? t * 24 : out ? 0 : f * 1.35 }); }
      }
      if (u > 0 && hit < 0) { const X = v.lerp(x0 + 40, x1 - 8, u), Y = G - 23; const q = c.createLinearGradient(X - 46, 0, X, 0); q.addColorStop(0, 'rgba(255,140,90,0)'); q.addColorStop(1, 'rgba(255,190,150,0.9)'); c.fillStyle = q; c.fillRect(X - 46, Y - 3.4, 46, 6.8); v.pic('qdPvC', [-12, -8, 12, 8], a => QDArt.cork(a), X, Y, 0.8); }
      if (hit > 0 && hit < 1.6) { const h = Math.min(1.25, hit); v.pic('qdPvHat', [-19, -13, 19, 5], q => qdHat(q, ...QD_HATS[1][1]), x1 + h * 34, Math.min(G + 9, G - 44 - 120 * h + 130 * h * h), 1.15, { rot: h < 1.2 ? h * 9 : 0.1 }); if (hit < 0.3) { v.glow(x1, G - 36, 40 * (1 - hit * 3), '#ffe08a', 0.9); v.sparkle(x1, G - 38, hit * 3); } }
      c.restore();
      // the stare
      const s = v.seg(t, 1.75, 1.88) - v.seg(t, 3.0, 3.12); if (s > 0) for (const id of [0, 1]) { const Y = id ? 88 : 34, X = id ? 330 - 214 * s : -224 + 214 * s; const strip = () => { c.beginPath(); c.moveTo(X + (id ? 10 : 0), Y); c.lineTo(X + 214 + (id ? 0 : 10), Y); c.lineTo(X + 214, Y + 42); c.lineTo(X, Y + 42); c.closePath(); }; c.save(); strip(); c.save(); c.clip(); const q = c.createLinearGradient(0, Y, 0, Y + 42); q.addColorStop(0, '#f0a04c'); q.addColorStop(1, '#ffd890'); c.fillStyle = q; c.fillRect(-10, Y, 340, 42); v.hero(id, X + 107, Y + 98, { face: id ? -1 : 1, s: 3.6 + (t - 1.8) * 0.25, mood: 'fierce', shadow: false, gaze: [id ? -1 : 1, 0.1] }); c.restore(); strip(); c.strokeStyle = '#1c1020'; c.lineWidth = 4; c.stroke(); c.strokeStyle = PCOL[id]; c.lineWidth = 1.6; c.stroke(); c.restore(); }
      if (t > 3.34 && t < 4.2) { const k = 1 + 0.8 * (1 - Math.min(1, (t - 3.34) / 0.1)); v.label('DRAW!', 160, 46, 40 * k, '#ffd034'); } if (hit > 0.35 && hit < 1.8) v.label('231 ms!', x0 + 4, G - 62, 13, '#fff2c8');
      const n = v.seg(t, 5.7, 6.0) - v.seg(t, 6.2, 6.4); if (n > 0) { c.fillStyle = `rgba(12,14,44,${n})`; c.fillRect(-10, -10, 340, 200); }
    },
  });
  // ----- END 19-4 Quick-Draw Showdown preview -----
  //
  //
  //
}
