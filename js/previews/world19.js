/* Pip & Bo - Level previews for World 19 Tumbleweed Gulch (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw19. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 19-1 Train Heist Hop preview -----
  // Bo clears the wide gap, the gold sack flies after, Pip lands on a raccoon, and a bridge beam sweeps over: duck!
  definePreview('Train Heist Hop', {
    blurb: 'Raccoons stole the gold and the whole train. Hop the roofs, toss the sack over the wide gaps, and beat Ringtail Rex.',
    loop: 6.6, still: 2.3,
    draw(v, t) {
      const c = v.ctx, K = 0.46, R = 96, e = v.ease.inOut, roll = t * 300, L = v.lerp, sg = (a, b) => v.seg(t, a, b);
      const bx = t < 1 ? L(170, 300, sg(0, 0.95)) : t < 1.7 ? L(300, 505, sg(1, 1.7)) : L(505, 640, e(sg(1.8, 2.3)) * 0.25 + sg(4.4, 6.6) * 0.75 + 0), by = Math.sin(sg(1, 1.7) * Math.PI) * 118, px = t < 3.4 ? L(110, 296, sg(0, 1.35)) + (t > 2.5 ? L(0, 200, sg(2.5, 3.2)) : 0) : L(496, 632, sg(3.5, 4.05)) - 60 * e(sg(4.1, 4.4)) + 60 * sg(4.5, 6.6), py = Math.sin(sg(2.5, 3.2) * Math.PI) * 118 + (t > 3.5 && t < 4.05 ? Math.sin(sg(3.5, 4.05) * 2.7) * 90 : 0) + Math.sin(sg(4.06, 4.42) * Math.PI) * 40, cam = L(250, 590, e(sg(0.6, 4.4))) + 40 * sg(4.4, 6.6), X = x => 160 + (x - cam) * K;
      const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#6a5cae'); g.addColorStop(0.5, '#f39a76'); g.addColorStop(1, '#ffd28a'); c.fillStyle = g; c.fillRect(-10, -10, 340, 200); v.glow(226, 74, 80, '#ffd890', 0.8); c.fillStyle = '#fff0b8'; v.circle(226, 74, 14); c.fill();
      const far = (key, w, p, y, k, fn) => { for (let x = -((roll * p + cam * 0.3 * p) % (w * k)) - 6; x < 330; x += w * k) v.pic(key, [0, -280, w, 60], fn, x, y, k); };
      far('thPv1', 1100, 0.05, 150, 0.5, q => { for (const [x, w, h, s] of [[110, 200, 190, 3], [400, 250, 230, 8], [680, 70, 220, 5], [920, 230, 170, 11]]) West.mesa(q, x, 0, w, h, s); });
      far('thPv2', 900, 0.24, 196, 0.6, q => { for (const [x, w, h, s] of [[90, 130, 170, 21], [480, 200, 130, 24], [790, 90, 190, 27]]) West.mesa(q, x, 0, w, h, s); });
      for (let i = 0; i < 9; i++) { const x = i * 58 - (roll % 58); v.pic('thPvB', [-85, -14, 85, 130], q => West.bent(q, 110), x, R + 90, K); } c.fillStyle = '#6b4030'; c.fillRect(-10, R + 88, 340, 5); c.fillStyle = '#e8d8ec'; c.fillRect(-10, R + 86, 340, 1.6);
      // the gate that sweeps by
      const gx = L(420, -110, sg(4.75, 5.7)), gate = t > 4.75 && t < 5.7; if (gate) v.pic('thPvG', [-45, -70, 45, 230], THA.portal, gx + 5, R - 5, K);
      const car = (x, w, kind, i) => { if (X(x + w) < -10 || X(x) > 330) return; v.pic('thPvC' + kind, [-14, -30, w + 14, 184], q => THA.car[kind](q, w, i), X(x), R, K); for (const wx of [26, 78, w - 78, w - 26]) { c.save(); c.translate(X(x + wx), R + 169 * K); c.rotate(roll * 0.1); v.pic('thPvW', [-21, -21, 21, 21], THA.wheel, 0, 0, K); c.restore(); } };
      for (const [a, b] of [[330, 450], [780, 840]]) { c.fillStyle = '#33263e'; c.fillRect(X(a) - 2, R + 150 * K, (b - a) * K + 4, 4); } car(0, 330, 'box', 0); car(450, 330, 'stock', 0); car(840, 330, 'coach', 0);
      // the raccoon
      if (t > 2.9 && t < 4.9) { const hit = t - 4.05, x = hit < 0 ? L(752, 632, sg(3.1, 4.05)) : 632 + hit * 260, y = hit < 0 ? -90 * (1 - v.ease.out(sg(2.9, 3.15))) : 40 * hit * 4 - 420 * hit * hit; c.save(); c.translate(X(x), R - y * K); if (hit > 0) c.rotate(hit * 11); c.scale(-0.86, 0.86); v.game(() => THA.coon(t, { col: 1, run: hit < 0 ? t * 16 : 0, panic: hit > 0, dizzy: hit > 0, air: hit > 0 })); c.restore(); }
      const duck = sg(4.95, 5.1) - sg(5.5, 5.65), hold = (id, x, y) => v.pic('thPvS', [-25, -27, 25, 23], THA.sack, X(x) - 7, R - y * K - 13 + duck * 4, 0.52, { rot: -0.3 }), u = sg(1.95, 2.55);
      if (t < 1.95) hold(0, px, py); if (t >= 2.55) hold(1, bx, by);
      v.hero(0, X(px), R - py * K, { s: 0.94, face: 1, sy: 1 - duck * 0.4, vx: t < 1.35 || t > 4.6 ? 120 : 0, air: py > 3, mood: t > 1.9 && t < 2.6 ? 'fierce' : t > 4 && t < 4.7 ? 'joy' : duck > 0.3 ? 'scared' : 'happy', hands: t > 1.7 && t < 1.95 ? [[-12, -26], [2, -30]] : t >= 1.95 && t < 2.3 ? [[10, -24], [17, -20]] : undefined });
      v.hero(1, X(bx), R - by * K, { s: 0.94, face: t > 1.75 && t < 2.7 ? -1 : 1, sy: 1 - duck * 0.4, vx: t < 0.95 || t > 4.6 ? 120 : 0, air: by > 3, mood: u > 0 && u < 1 ? 'wow' : t > 3.1 && t < 4 ? 'scared' : duck > 0.3 ? 'scared' : 'joy', hands: u > 0 && u < 1 ? [[-15, -26], [8, -28]] : undefined });
      if (u > 0 && u < 1) v.pic('thPvS', [-25, -27, 25, 23], THA.sack, X(L(300, 515, u)), R - 14 - Math.sin(u * Math.PI) * 44, 0.58, { rot: u * 9 });
      if (gate) v.pic('thPvF', [-60, -74, 60, 16], THA.beamFront, gx, R - 8, K);
      if (t > 2.55 && t < 3.2) v.label('Caught!', X(bx) + 4, R - 48, 14, '#ffd447'); if (t > 4.05 && t < 4.6) { v.label('Shoo!', X(640), R - 52, 15, '#ffd447'); if (t < 4.3) v.sparkle(X(632), R - 12, (t - 4.05) * 3.6); } if (t > 4.7 && t < 5.2) v.label('Duck!', 160, 34, 20, '#ffffff');
      const n = v.seg(t, 6.2, 6.45) - v.seg(t, 6.5, 6.6) * 0; if (n > 0) { c.fillStyle = `rgba(40,16,50,${n})`; c.fillRect(-10, -10, 340, 200); }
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
  // Bo flips the points onto the high track, Pip hops the cart over a hole; then the mountain comes down behind them
  // and they leap out of it over the sunset with the biggest nugget in the world.
  definePreview('Gold Mine Cart', {
    blurb: 'Bo picks the track, Pip hops and digs. Dig out the giant nugget and outrun the mountain!',
    loop: 6.8, still: 5.1,
    draw(v, t) {
      const c = v.ctx, S = (x, a, b) => { const u = v.clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, out = t > 3.5, K = 0.6, FOOT = 134;
      const spin = [[-31, 'A'], [31, 'B']], wheels = (r, w) => { for (const [s] of spin) { c.save(); c.translate(s * w * K, -13 * K); c.rotate(r); v.pic('gmPvW', [-16, -16, 16, 16], q => GMA.wheel(q), 0, 0, K); c.restore(); } };
      const bent = (x, y, h) => v.pic('gmPvB' + h, [-60, -16, 60, h + 8], q => West.bent(q, h), x, y + 6, 0.5);
      const rail = (f, a, b, cam) => { const p = d => { c.beginPath(); for (let x = a; x <= b; x += 5) c.lineTo(x - cam, f(x) + d); c.lineTo(b - cam, f(b) + d); }; for (let x = Math.ceil(a / 11) * 11; x < b; x += 11) { c.fillStyle = '#7a4c36'; c.fillRect(x - cam - 3.8, f(x) + 0.6, 7.6, 4); } p(0); c.strokeStyle = '#3a3048'; c.lineWidth = 2.8; c.stroke(); p(-0.9); c.strokeStyle = '#efe6f4'; c.lineWidth = 1; c.stroke(); };
      // the crew: cart, wagon behind, both of them
      const crew = (x, y, a, o) => {
        const wx = x - 76 * Math.cos(o.wa == null ? a : (a + o.wa) / 2), wy = o.wy; c.save(); c.translate(wx, wy); c.rotate(o.wa == null ? a : o.wa); if (o.nug) { v.glow(0, -56, 62, '#ffd870', 0.55); v.pic('gmPvN', [-68, -98, 68, 12], q => GMA.big(q), 0, -24, K); } else v.pic('gmPvH', [-60, -48, 60, 16], q => GMA.heap(q, 0.6), 0, -21, K); v.pic('gmPvG', [-66, -54, 66, 4], q => GMA.tub(q, 0.88), 0, 0, K); wheels(t * 17, 0.88); c.restore();
        c.save(); c.translate(x, y); c.rotate(a); v.pic('gmPvK', [-66, -50, 66, 4], q => GMA.tubBack(q), 0, 0, K); c.strokeStyle = '#a89cc0'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-31, -22); c.lineTo(-37 + o.lever * 9, -45); c.stroke(); c.fillStyle = PCOL[1]; v.circle(-37 + o.lever * 9, -45, 3.4); c.fill();
        v.hero(1, -15, -20, { face: 1, s: 0.84, mood: o.mood, shadow: false, hands: [[-24 + o.lever * 10, -29], [8, -12]] }); v.hero(0, 15, -20 - (o.up || 0), { face: 1, s: 0.84, mood: o.mood, shadow: false, air: !!o.air, hands: o.air ? [[-10, -32], [12, -33]] : [[10, -14], [14, -13]] });
        v.pic('gmPvT', [-76, -56, 76, 6], q => GMA.tub(q, 1, '7'), 0, 0, K); wheels(t * 17, 1); v.pic('gmPvL', [-14, -4, 14, 40], q => West.lantern(q), 46, -36, 0.46); c.restore(); v.glow(x + 46, y - 26, 40, '#ffce70', 0.5);
      };
      if (!out) {
        // in the mine: the points, the high track, a hole in it
        const G0 = 520, G1 = 588, cam = 190 * t - 96, lo = x => FOOT + Math.sin(x * 0.012) * 4 + 26 * S(x, 236, 330), hi = x => FOOT + Math.sin(x * 0.012) * 4 - 26 * S(x, 236, 330), X = cam + 150, P = { dark: '#4a2844', col: '#8a4c58', lite: '#d08a68' };
        const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#4e2a48'); g.addColorStop(0.6, '#a85e50'); g.addColorStop(1, '#e8a468'); c.fillStyle = g; c.fillRect(-10, -10, 340, 200);
        for (let i = 0; i < 6; i++) { const x = i * 150 - ((cam * 0.24) % 150) - 60, s = i + Math.floor(cam * 0.24 / 150); v.pic('gmPvC' + (s % 3), [-90, -10, 90, 420], q => GMA.column(q, 0, 0, 410, 130, P, 3 + s % 3), x, -8, 0.46); v.pic('gmPvO' + (s % 4), [-60, -80, 60, 12], q => GMA.nook(q, 96, 62, [1, 2, 3, 1][s % 4], 4 + s % 4), x + 74, 62 + (s % 2) * 30, 0.62); v.glow(x + 74, 48 + (s % 2) * 30, 26, '#ffc870', 0.5); }
        for (let i = 0; i < 5; i++) { const x = i * 116 - ((cam * 0.55) % 116) - 20, s = i + Math.floor(cam * 0.55 / 116); v.pic('gmPvX' + (s % 2), [-60, -90, 60, 8], q => GMA.bunch(q, 74, Brush.rng(s % 2 + 5), s % 2 ? ['#c8fff4', '#3fc8b8', '#176a7a'] : ['#fff0b0', '#ffb83a', '#a8601c'], 6), x, 150, 0.6); }
        // floor and roof
        c.fillStyle = '#5a2c3c'; c.beginPath(); c.moveTo(-10, -10); for (let x = -10; x <= 330; x += 10) c.lineTo(x, 15 + Math.sin((x + cam) * 0.031) * 6 + Math.sin((x + cam) * 0.083) * 4); c.lineTo(330, -10); c.fill(); c.strokeStyle = '#c87a5a'; c.lineWidth = 2; c.stroke();
        c.beginPath(); for (let x = -10; x <= 330; x += 5) c.lineTo(x, lo(x + cam) + 5); c.lineTo(330, 200); c.lineTo(-10, 200); const q = c.createLinearGradient(0, 130, 0, 186); q.addColorStop(0, '#b8683c'); q.addColorStop(1, '#5a2838'); c.fillStyle = q; c.fill(); c.beginPath(); for (let x = -10; x <= 330; x += 5) c.lineTo(x, lo(x + cam) + 6.6); c.strokeStyle = '#f2bc6e'; c.lineWidth = 4; c.stroke();
        for (let x = 330; x < 900; x += 44) if ((x < G0 || x > G1) && x - cam > -30 && x - cam < 350) bent(x - cam, hi(x), 96);
        const a = Math.max(-20, cam - 20), b = cam + 340; rail(lo, a, b, cam); if (b > 236) { rail(hi, Math.max(236, a), Math.min(G0, b), cam); if (b > G1) rail(hi, Math.max(G1, a), b, cam); }
        // the points' signal, and the dead end below
        const flip = v.seg(t, 0.85, 1.05), sx = 226 - cam; if (sx > -30) { v.pic('gmPvS', [-18, -84, 18, 18], q => GMA.stand(q), sx, lo(226) + 4, 0.6); c.save(); c.translate(sx, lo(226) - 35); c.rotate(0.5 - 1.1 * flip); c.strokeStyle = flip > 0.5 ? '#9cf06a' : '#ffd447'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(2, -4); c.lineTo(6, 0); c.lineTo(2, 4); c.stroke(); c.restore(); }
        if (660 - cam < 350) v.pic('gmPvY', [-20, -90, 90, 6], q => GMA.hay(q), 660 - cam, lo(660) + 3, 0.6);
        // gold along the high track, in an arc over the hole
        const gold = [...[360, 392, 424, 456].map(x => [x, hi(x) - 34]), ...[0, 1, 2, 3].map(i => [G0 - 6 + i * 27, hi(G0) - 50 - Math.sin((i + 0.5) / 4 * Math.PI) * 17])]; for (const [x, y] of gold) if (x > X + 14 && x - cam < 340) { v.pic('gmPvJ', [-18, -18, 18, 18], z => PICKUP_ART.gold(z, 0), x - cam, y + Math.sin(t * 4 + x) * 1.5, 0.52); if (x - cam < 300) v.glow(x - cam, y, 13, '#ffd870', 0.3); } else if (x > X - 34 && x <= X + 14) v.sparkle(x - cam, y - (X + 14 - x) * 0.5, 7);
        const L = G0 - 26, R0 = G1 + 26, u = v.clamp((X - L) / (R0 - L), 0, 1), air = u > 0 && u < 1, y = hi(X) - Math.sin(u * Math.PI) * 32, wx = X - 76, wu = v.clamp((wx - L) / (R0 - L), 0, 1), slope = x => Math.atan2(hi(x + 8) - hi(x - 8), 16);
        crew(X - cam, y, air ? v.lerp(-0.2, 0.16, u) : slope(X), { wy: hi(wx) - Math.sin(wu * Math.PI) * 30, wa: slope(wx), lever: 1 - 2 * flip, air, up: air ? 4 : 0, mood: air ? 'joy' : t > 0.8 && t < 1.7 ? 'joy' : 'happy' });
        if (t > 0.9 && t < 1.7) v.label('High track!', X - cam - 24, 62, 13, '#ffffff'); if (air) v.label('Hop!', X - cam + 34, y - 58, 15, '#ffd447');
      } else {
        // out of the mountain, over the gorge
        const w = t - 3.5, LIP = 420, LAND = 700, cam = 200 * w - 90, X = cam + 158, f = x => 128 - 22 * S(x, 300, LIP) + (x > LAND - 40 ? 10 : 0), u = v.clamp((X - LIP) / (LAND - LIP), 0, 1), arc = q => v.lerp(f(LIP), f(LAND), q) - Math.sin(q * Math.PI) * 42, wx = X - 76, wu = v.clamp((wx - LIP) / (LAND - LIP), 0, 1), air = u > 0 && u < 1;
        const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#3a2a7a'); g.addColorStop(0.45, '#b04a7a'); g.addColorStop(0.8, '#ff9a5e'); g.addColorStop(1, '#ffd08a'); c.fillStyle = g; c.fillRect(-10, -10, 340, 200); v.glow(236, 104, 80, '#ffd070', 0.7); c.fillStyle = '#fff0b8'; v.circle(236, 106, 17); c.fill();
        for (const [k, p, y, s, col] of [['1', 0.08, 150, 0.52, '#a04a78'], ['2', 0.22, 172, 0.7, '#70305e']]) for (let i = 0; i < 4; i++) { const W = 300 * s * 1.3, x = i * W - ((cam * p) % W) - 60; v.pic('gmPvM' + k, [-10, -200, 310, 60], q => { q.fillStyle = col; for (const [mx, mw, mh] of [[30, 96, 96], [160, 52, 136], [236, 60, 70]]) { q.beginPath(); q.moveTo(mx - mw * 0.1, 50); q.lineTo(mx, -mh); q.quadraticCurveTo(mx + mw * 0.5, -mh - 14, mx + mw, -mh + 4); q.lineTo(mx + mw * 1.14, 50); q.fill(); } }, x, y, s); }
        for (let x = 40; x < LIP; x += 46) if (x - cam > -30 && x - cam < 350) bent(x - cam, f(x), 150); for (const x of [LAND - 4]) if (x - cam < 380) { const z = x - cam; c.beginPath(); c.moveTo(z, f(LAND) + 4); c.lineTo(420, f(LAND) + 4); c.lineTo(420, 200); c.lineTo(z + 14, 200); c.fillStyle = '#8a4034'; c.fill(); c.strokeStyle = '#f2bc6e'; c.lineWidth = 4; c.beginPath(); c.moveTo(z, f(LAND) + 5); c.lineTo(420, f(LAND) + 5); c.stroke(); v.pic('gmPvZ', [-110, -170, 110, 6], q => West.front(q, 190, 130, 1, 'SALOON'), z + 110, f(LAND) + 4, 0.5); }
        rail(f, Math.max(-20, cam - 20), Math.min(LIP, cam + 340), cam); if (cam + 340 > LAND) rail(f, LAND, cam + 340, cam);
        // the mountain falls in behind them
        const mx = 90 - w * 150; if (mx > -120) { c.fillStyle = '#4a2238'; c.beginPath(); c.moveTo(-20, -10); c.lineTo(mx + 26, -10); c.lineTo(mx + 6, 40); c.lineTo(mx + 20, 86); c.lineTo(mx - 6, 200); c.lineTo(-20, 200); c.fill(); c.strokeStyle = '#ff9a6a'; c.lineWidth = 2; c.stroke(); }
        for (let i = 0; i < 9; i++) { const q = (w * 1.3 + i * 0.37) % 1, x = X - cam - 118 - (i % 4) * 16 - q * 24; v.pic('gmPvR' + (i % 3), [-24, -24, 24, 24], z => Brush.rock(z, 0, 14, 38, { col: '#9a5a48' }, 4 + i % 3), x, 10 + q * 170, 0.5 + (i % 3) * 0.2, { rot: t * 3 + i }); c.fillStyle = `rgba(232,178,148,${0.42 * (1 - q)})`; v.circle(x + 6, 128 - q * 46, 9 + q * 15); c.fill(); }
        crew(X - cam, air ? arc(u) : f(X), air ? v.lerp(-0.32, 0.26, u) : Math.atan2(f(X + 6) - f(X - 6), 12), { wy: wu > 0 && wu < 1 ? arc(wu) : f(wx), wa: wu > 0 && wu < 1 ? v.lerp(-0.32, 0.26, wu) : Math.atan2(f(wx + 6) - f(wx - 6), 12), nug: true, lever: -1, air, up: air ? 5 : 0, mood: air ? 'joy' : w < 1.2 ? 'scared' : 'happy' });
        if (w < 1) v.label('Go, go, go!', X - cam + 8, 54, 14, '#ffffff'); if (air) v.label('YEEHAW!', X - cam - 20, arc(u) + 40, 19, '#ffd447');
      }
      const wipe = Math.max(1 - Math.abs(t - 3.5) / 0.22, 1 - t / 0.16, 1 - (6.8 - t) / 0.16); if (wipe > 0) { c.fillStyle = `rgba(74,34,40,${Math.min(1, wipe)})`; c.fillRect(-10, -10, 340, 200); }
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
