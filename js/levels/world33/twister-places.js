/* Pip & Bo - 33-4 Twister Tag: the five places it is played in (js/levels/world33/twister-tag.js has the rules, twister-art.js the
   things that stand around). TAG.places[i], one per round:
     name, sub           the title as the round begins                look      the light (Lumen.look)
     sky                 colours of the sky and the far land          dust      what boils round a funnel's foot
     *ground(c, R)       paints the land in steps (a generator, so the next round's land is painted a little each frame)
     crops               [kind, x0, y0, x1, y1] patches of standing plants (mirrored: the field is the same for both)
     stuff               [kind, x, y, look] things to pick up, each mirrored; `mid` ones stand on the middle line
     water(x, y)         is it water there (the lake)
     start(st) tick(st, dt, live) things(st, push) under(st) over(st)     the place's own trouble: stampede, runaway big
                         wheel, lightning and a jumping catfish, trains, fuel pumps
   The land runs from y 300 (far) to 1040 (near) and x 40 to 1880. */
'use strict';

TAG.Y0 = 300; TAG.Y1 = 1040; TAG.X0 = 50; TAG.X1 = 1870;
TAG.sc = y => 0.82 + 0.28 * clamp((y - TAG.Y0) / (TAG.Y1 - TAG.Y0), 0, 1);

(() => {
  const { E, B, L, P, lg, pt } = TAG, W0 = 1920, TAU = Math.PI * 2, A = (c, k) => Brush.a(c, k);
  // the trouble of each place gives back what the rules need: hit(st, T, share, why, vx, vy)
  const near = (T, x, y) => Math.hypot(T.x - x, (T.y - y) * 1.3), rnd = (a, b) => a + Math.random() * (b - a);
  const crowd = (st, y0, y1, dir) => { const n = 9; for (let i = 0; i < n; i++) { const o = st.put('cow', dir > 0 ? -60 - i * 62 - rnd(0, 40) : W0 + 60 + i * 62 + rnd(0, 40), y0 + (y1 - y0) * ((i * 7 % n) / (n - 1)) + rnd(-14, 14), i % 3); o.run = dir * rnd(300, 350); o.flip = dir < 0; } Sfx.play('ttStampede'); };

  TAG.places = [
    /* ===== round 1: the farm ===== */
    {
      rich: 0.85, name: "Miller's Farm", sub: 'Mind the cows', dust: 'rgba(196,160,104,0.95)', bits: ['#d8b050', '#6a8a3a', '#8a6a3a', '#efe2b0'], rain: 0,
      look: { day: 1, dayCol: '#ffeccc', sun: [820, 60], sunCol: '#ffd488', rays: 0.3, shadow: 0.34, soft: 0, deep: 0, bevel: 0.24, rim: 0.3, haze: 0, mist: 0.05, mistCol: '#ffdca0', bloom: 0.26, sat: 1.16, contrast: 1.1, shadowTint: '#2e2a4a', lightTint: '#ffeabf', vignette: 0.3 },
      crops: [['corn', 110, 372, 470, 552], ['wheat', 520, 850, 850, 990], ['corn', 90, 900, 330, 1000]],
      stuff: [['silo', 806, 440], ['tractor', 640, 560], ['tractor', 420, 650, 1], ['hay', 560, 640], ['hay', 590, 480], ['hay', 700, 700], ['hay', 260, 640], ['hay', 380, 840], ['hay', 880, 760], ['hen', 860, 560], ['hen', 890, 590, 1], ['hen', 830, 610, 2], ['hen', 760, 600], ['cow', 240, 720], ['cow', 330, 770, 1], ['cow', 160, 800, 2], ['cow', 560, 760], ['pig', 720, 820], ['pig', 650, 790], ['sheep', 440, 740], ['sheep', 500, 700], ['scarecrow', 300, 470], ['scarecrow', 690, 930], ['outhouse', 530, 440], ['windmill', 640, 410], ['shed', 300, 330], ['fence', 160, 600, 0], ['fence', 226, 600, 0], ['fence', 292, 600, 0], ['fence', 358, 600, 0], ['pumpkin', 400, 930], ['pumpkin', 430, 960], ['pumpkin', 460, 920], ['pumpkin', 420, 900], ['mailbox', 480, 806], ['pickup', 860, 836], ['tree', 80, 340], ['tree', 60, 700, 1], ['tree', 540, 340, 3], ['bush', 700, 350], ['bush', 90, 860, 1]],
      mid: [['barn', 960, 470], ['hay', 960, 620], ['cow', 960, 700, 1], ['tractor', 960, 930], ['scarecrow', 960, 1000]],
      start(st) { st.herd = [13, 27]; },
      tick(st, dt) { if (st.herd.length && st.t > st.herd[0]) { st.herd.shift(); const d = st.herd.length ? 1 : -1; crowd(st, 620, 780, Math.random() < 0.5 ? d : -d); HUD.say('Stampede!', 1.8); } },
    },
    /* ===== round 2: the fair ===== */
    {
      rich: 0.8, name: 'County Fair', sub: 'The big wheel is loose!', dust: 'rgba(150,116,120,0.95)', bits: ['#e0453a', '#fff1d8', '#f0b03a', '#4fb8a0', '#e77fb0'], rain: 0.15,
      look: { day: 0.9, dayCol: '#ffdce0', sun: [140, 90], sunCol: '#ff9a7a', rays: 0.16, shadow: 0.34, soft: 0, deep: 0, bevel: 0.24, rim: 0.3, haze: 0, mist: 0.06, mistCol: '#e09aa0', bloom: 0.3, bloomAt: 0.86, sat: 1.16, contrast: 1.12, shadowTint: '#2a1c4a', lightTint: '#ffe0c0', vignette: 0.36 },
      crops: [['corn', 80, 340, 380, 460], ['tulip', 700, 880, 850, 940], ['corn', 80, 940, 350, 1010]],
      stuff: [['carousel', 620, 560], ['tent', 240, 560], ['tent', 420, 480, 1], ['tent', 120, 700, 2], ['tent', 500, 860, 3], ['stall', 300, 700], ['stall', 400, 700, 1], ['stall', 760, 720, 2], ['popcorn', 560, 700], ['popcorn', 840, 600], ['balloons', 480, 600], ['balloons', 700, 640, 1], ['balloons', 340, 800, 2], ['balloons', 880, 860], ['teddy', 330, 740], ['teddy', 430, 740, 1], ['teddy', 790, 760, 2], ['teddy', 740, 770], ['bumper', 560, 960], ['bumper', 640, 990, 1], ['bumper', 720, 960, 2], ['bumper', 800, 1000, 3], ['pig', 170, 830], ['pig', 230, 860], ['pumpkin', 380, 880], ['pumpkin', 410, 900], ['pumpkin', 350, 900], ['bench', 640, 780], ['bench', 820, 500], ['lamp', 520, 780], ['lamp', 860, 700], ['lamp', 320, 620], ['lamp', 720, 430], ['bin', 460, 800], ['bin', 860, 470], ['crate', 250, 640], ['crate', 280, 650], ['sheep', 130, 860], ['pickup', 160, 480, 1], ['tree', 60, 600, 3], ['hay', 580, 340], ['hay', 620, 350], ['bush', 500, 340, 2]],
      mid: [['stall', 960, 760, 3], ['balloons', 960, 660, 1], ['carousel', 960, 960], ['popcorn', 960, 860]],
      start(st) { st.big = { x: 960, y: 470, vx: 0, vy: 0, rot: 0, on: false, z: 0, vz: 0, hit: [0, 0], gone: false, wob: 0 }; },
      tick(st, dt, live) {
        const w = st.big; if (w.gone) return; if (!w.on) { w.rot += dt * 0.35; if (!live) return; if (st.t > 6.5) { w.wob = Math.min(1, w.wob + dt * 0.4); if (Math.random() < dt * 6) FX.sparks(w.x + rnd(-50, 50), w.y - 10, 3, '#ffd76a'); } if (st.t > 9) { w.on = true; w.vx = (st.tw[0].m > st.tw[1].m ? -1 : st.tw[1].m > st.tw[0].m ? 1 : Math.random() < 0.5 ? -1 : 1) * 210; w.vy = 60; w.vz = 200; Sfx.play('ttSnap'); fxShake(0.4); HUD.say('The big wheel broke loose!', 2); FX.dust(w.x, w.y, 0, 14, 'rgba(208,160,112,0.9)'); } return; }
        if (!live) return; const B = st.bounds(); w.vx = approach(w.vx, Math.sign(w.vx || 1) * 390, 200 * dt); w.x += w.vx * dt; w.rot += w.vx * dt / 112; w.y += w.vy * dt; w.vz -= 900 * dt; w.z += w.vz * dt; if (w.z < 0) { w.z = 0; if (w.vz < -150) { Sfx.play('stormThud'); fxShake(0.14); } w.vz = Math.random() < 0.5 ? rnd(40, 170) : 0; }
        // it leans towards whoever is biggest, turns round at the edges
        const lead = st.tw[0].m > st.tw[1].m ? st.tw[0] : st.tw[1]; w.vy = approach(w.vy, clamp((lead.y - w.y) * 0.9, -120, 120), 130 * dt); if (w.x > B.x1 - 70 && w.vx > 0 || w.x < B.x0 + 70 && w.vx < 0) { w.vx *= -0.75; w.vz = 230; fxShake(0.2); Sfx.play('stormThud'); FX.sparks(w.x, w.y - 40, 10, '#ffd76a'); } w.y = clamp(w.y, B.y0 + 40, B.y1 - 20);
        if (Math.random() < dt * 26) FX.dust(w.x, w.y, -Math.sign(w.vx), 1, 'rgba(208,160,112,0.8)');
        for (const T of st.tw) { w.hit[T.id] -= dt; if (T.eaten || w.hit[T.id] > 0) continue; if (Math.abs(T.x - w.x) < 66 + T.r * 0.6 && Math.abs(T.y - w.y) < 36 + T.r * 0.4) {
          if (T.g >= 4) { w.gone = true; const o = st.put('wheel', w.x, w.y); st.take(T, o); FX.word('GOT IT!', T.x, T.y - T.h, PCOL[T.id], 34); return; }
          w.hit[T.id] = 1.4; st.hit(T, 0.16, 'wheel', Math.sign(w.vx) * 420, (T.y < w.y ? -1 : 1) * 160); w.vz = 170; } }
      },
      things(st, push) { const w = st.big; if (w.gone) return; push(w.y, () => { const s = TAG.sc(w.y); ctx.save(); ctx.translate(w.x + (w.wob && !w.on ? Math.sin(st.clock * 40) * 2.4 * w.wob : 0), w.y - w.z); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,12,34,0.35)'; ctx.beginPath(); ctx.ellipse(-14, w.z / s, 96 - w.z * 0.2, 13, 0, 0, TAU); ctx.fill(); TAG.ferris(ctx, 0, w.on ? -112 : -126, w.rot, !w.on); ctx.restore(); for (let i = 0; i < 3; i++) { const a = w.rot * 1 + i * 2.1; Lumen.lamp(w.x + Math.cos(a) * 104 * s, w.y - w.z - 118 * s + Math.sin(a) * 104 * s, 90, ['#ffd28a', '#ff9a8a', '#a0f0dc'][i], 0.5); } }); },
      // strings of bulbs from pole to pole
      over(st) { const q = [[180, 420], [420, 372], [720, 356], [960, 344], [1200, 356], [1500, 372], [1740, 420]]; ctx.lineCap = 'round'; for (let i = 0; i < q.length - 1; i++) { const [a, b] = [q[i], q[i + 1]], sway = Math.sin(st.clock * 1.7 + i) * 9; ctx.strokeStyle = 'rgba(30,20,44,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 96); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + sway, (a[1] + b[1]) / 2 - 46, b[0], b[1] - 96); ctx.stroke(); for (let j = 1; j < 9; j++) { const u = j / 9, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * ((a[0] + b[0]) / 2 + sway) + u * u * b[0], y = (1 - u) * (1 - u) * (a[1] - 96) + 2 * u * (1 - u) * ((a[1] + b[1]) / 2 - 46) + u * u * (b[1] - 96); ctx.fillStyle = ['#ffe9a0', '#ff9a80', '#a8f0dc', '#ffc0dc'][j % 4]; circle(x, y + 4, 3.4); ctx.fill(); } } for (const [x, y] of q) { TAG.L(ctx, [x, y, x, y - 98], '#2c2638', 4); } },
    },
    /* ===== round 3: the lake ===== */
    {
      rich: 1.45, name: 'Catfish Lake', sub: 'Slippery! Watch for lightning', dust: 'rgba(214,240,248,0.95)', bits: ['#e8f8ff', '#9ad0e0', '#c8ecf4'], rain: 0.8, wet: true,
      look: { day: 0.86, dayCol: '#d2ecf0', sun: [480, 40], sunCol: '#d8f4ff', rays: 0.12, shadow: 0.3, soft: 0, deep: 0, bevel: 0.2, rim: 0.3, haze: 0, mist: 0.1, mistCol: '#a8ccd0', bloom: 0.28, sat: 1.12, contrast: 1.12, shadowTint: '#0e2a44', lightTint: '#e8fff4', vignette: 0.36 },
      isles: [[960, 660, 210, 86], [40, 520, 190, 330], [1880, 520, 190, 330], [560, 400, 120, 40], [1360, 400, 120, 40]],
      crops: [['reed', 890, 600, 1010, 620], ['reed', 70, 860, 250, 900], ['reed', 490, 420, 640, 420]],
      stuff: [['cabin', 110, 470], ['cabin', 150, 680, 1], ['cabin', 560, 396, 1], ['sail', 420, 560], ['sail', 700, 820, 1], ['sail', 330, 920, 2], ['speedboat', 600, 660], ['speedboat', 300, 800, 1], ['rowboat', 340, 660], ['rowboat', 480, 760, 1], ['rowboat', 760, 480, 2], ['rowboat', 260, 380], ['duck', 520, 520], ['duck', 548, 534, 1], ['duck', 576, 522, 2], ['duck', 700, 600], ['duck', 640, 960, 1], ['duck', 400, 460, 2], ['duck', 840, 900], ['fish', 460, 640], ['fish', 620, 760, 1], ['fish', 760, 920, 2], ['fish', 380, 740], ['fish', 860, 460, 1], ['fish', 540, 900], ['fish', 660, 540, 2], ['lily', 260, 580], ['lily', 300, 600, 1], ['lily', 250, 620], ['lily', 800, 1000, 1], ['lily', 760, 1010], ['lily', 440, 1000, 1], ['lily', 690, 380], ['lily', 730, 390, 1], ['buoy', 500, 860], ['buoy', 820, 700], ['buoy', 700, 460], ['barrel', 820, 640], ['barrel', 180, 600], ['crate', 210, 560], ['bench', 90, 760], ['tree', 60, 380], ['tree', 90, 860, 1], ['bush', 170, 790], ['reeds', 380, 380]],
      mid: [['paddler', 960, 900], ['cabin', 960, 660], ['sail', 960, 480, 1], ['duck', 960, 560], ['tree', 880, 640, 1], ['tree', 1044, 640]],
      water(x, y) { for (const [a, b, rx, ry] of this.isles) if (((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 1) return false; return true; },
      start(st) { st.zap = { t: 5, list: [] }; st.whisk = { t: 15, x: 0, y: 0, on: 0 }; },
      tick(st, dt, live) {
        if (!live) return; const z = st.zap; z.t -= dt;
        if (z.t <= 0) { z.t = rnd(2.3, 3.1); const T = st.tw[z.n = 1 - (z.n || 0)], B = st.bounds(); if (!T.eaten) { z.list.push({ x: clamp(T.x + T.vx * 0.55 + rnd(-30, 30), B.x0, B.x1), y: clamp(T.y + T.vy * 0.55 + rnd(-20, 20), B.y0, B.y1), t: 1.15 }); Sfx.play('ttHum'); } }
        for (const q of z.list) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; q.flash = 0.45; Lumen.flash('#e4f4ff', 0.5); fxShake(0.3); Sfx.play('ttBolt'); FX.splash(q.x, q.y, 1.6, '#e0f6ff'); FX.ring(q.x, q.y, 90, '#fff6b0', 6, 0.35); for (const T of st.tw) if (!T.eaten && near(T, q.x, q.y) < 58 + T.r * 0.5) { st.hit(T, 0.15, 'zap', T.vx * -0.4, T.vy * -0.4); T.stun = 0.55; } } if (q.done) q.flash -= dt; }
        z.list = z.list.filter(q => !q.done || q.flash > 0);
        // old Whiskers circles, then jumps
        const w = st.whisk; w.t -= dt; if (w.t <= 0 && !w.on) { w.on = 2.2; w.x = 960 + rnd(-300, 300); w.y = rnd(460, 540); if (Math.random() < 0.5) w.y = rnd(780, 840); HUD.say('Something big is down there...', 2); }
        if (w.on > 0) { w.on -= dt; w.x += Math.cos(st.t * 3) * 130 * dt; w.y += Math.sin(st.t * 3) * 60 * dt; if (Math.random() < dt * 12) FX.bubbles(w.x, w.y, 2); if (w.on <= 0) { w.on = 0; w.t = 15; const o = st.put('catfish', w.x, w.y); o.st = 'fly'; o.vz = 640; o.vx = rnd(-120, 120); o.vy = 0; o.vr = 2.2; Sfx.play('ttSplosh'); FX.splash(w.x, w.y, 3, '#e0f6ff'); fxShake(0.3); } }
      },
      under(st) {
        const t = st.clock, V = Cam.view(); ctx.save(); ctx.lineCap = 'round';
        for (let i = 0; i < 90; i++) { const x = (i * 197.3 + t * 16) % W0, y = 312 + (i * 83.7) % 720; if (x < V.x - 40 || x > V.x + V.w + 40 || !this.water(x, y)) continue; const s = TAG.sc(y), a = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.1); ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = '#d8fff4'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.quadraticCurveTo(x, y - 5 * s, x + 20 * s, y); ctx.stroke(); }
        // rain rings
        for (let i = 0; i < 60; i++) { const q = (t * 1.6 + i * 0.37) % 1, s0 = Math.floor(t * 1.6 + i * 0.37), x = Math.abs(Math.sin(i * 12.9 + s0 * 4.1) * 43758) % 1 * V.w + V.x, y = 310 + Math.abs(Math.sin(i * 78.2 + s0 * 7.7) * 1234) % 1 * 720; if (!this.water(x, y)) continue; ctx.globalAlpha = 0.5 * (1 - q); ctx.strokeStyle = '#e8fffa'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, y, 3 + q * 13, 1.2 + q * 5, 0, 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = 1; const w = st.whisk; if (w && w.on > 0) { const k = Math.min(1, w.on, (2.2 - w.on) * 2); ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.translate(w.x, w.y); ctx.scale(1, 0.5); ctx.rotate(st.t * 3 + 1.6); ctx.fillStyle = '#0c2430'; ctx.beginPath(); ctx.ellipse(0, 0, 96, 32, 0, 0, TAU); ctx.moveTo(-80, 0); ctx.lineTo(-128, -36); ctx.lineTo(-116, 0); ctx.lineTo(-128, 36); ctx.fill(); ctx.restore(); }
        for (const q of st.zap ? st.zap.list : []) if (!q.done) { const u = 1 - q.t / 1.15; ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 4; ctx.setLineDash([14, 9]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(q.x, q.y, 74, 40, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 0.16 + 0.3 * u; ctx.fillStyle = '#fff2a0'; ctx.beginPath(); ctx.ellipse(q.x, q.y, 74 * u, 40 * u, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      over(st) { for (const q of st.zap ? st.zap.list : []) if (q.done) TAG.bolt(q.x, q.y, q.flash); },
    },
    /* ===== round 4: the railroad ===== */
    {
      rich: 1.25, name: 'Railroad Crossing', sub: 'Pull the wagons off the train', dust: 'rgba(150,124,104,0.95)', bits: ['#caa24a', '#5a4a44', '#8a8090', '#c86a3a'], rain: 0.5,
      look: { day: 0.94, dayCol: '#ece4f0', sun: [860, 60], sunCol: '#ffb890', rays: 0.1, shadow: 0.34, soft: 0, deep: 0, bevel: 0.24, rim: 0.32, haze: 0, mist: 0.12, mistCol: '#b8a8c0', bloom: 0.3, sat: 1.12, contrast: 1.12, shadowTint: '#1c1c44', lightTint: '#ffe4cc', vignette: 0.38 },
      crops: [['wheat', 100, 350, 460, 470], ['wheat', 80, 900, 420, 1000], ['wheat', 620, 940, 830, 1000]],
      stuff: [['elevator', 520, 500], ['watertower', 760, 500], ['station', 330, 590], ['shed', 160, 830], ['car', 640, 800], ['car', 560, 870, 1], ['pickup', 760, 860], ['bus', 480, 780], ['crate', 400, 560], ['crate', 440, 575], ['crate', 420, 540], ['luggage', 250, 600], ['luggage', 280, 610, 1], ['luggage', 440, 610, 2], ['bench', 200, 600], ['barrel', 620, 520], ['barrel', 650, 530], ['handcar', 640, 588], ['tyre', 200, 850], ['tyre', 230, 860], ['bin', 840, 530], ['sign', 860, 580], ['lamp', 460, 596, 1], ['lamp', 880, 800, 1], ['cow', 160, 540, 1], ['cow', 250, 530, 0], ['sheep', 120, 740], ['sheep', 180, 760], ['sheep', 240, 740], ['hay', 600, 380], ['hay', 640, 400], ['hay', 700, 370], ['tree', 60, 600, 3], ['tree', 80, 820, 1], ['bush', 560, 930], ['bush', 860, 960, 1], ['mailbox', 880, 900], ['postbox', 700, 760], ['bike', 720, 780], ['hen', 330, 820], ['hen', 360, 830, 1], ['pumpkin', 460, 900], ['pumpkin', 490, 920]],
      mid: [['pickup', 960, 900, 1], ['car', 960, 480, 2], ['outhouse', 960, 380], ['crate', 960, 800], ['sign', 960, 990]],
      start(st) { st.train = null; st.trains = [5, 15.5, 26, 36]; },
      tick(st, dt, live) {
        if (!live) return; const Y = 672;
        if (!st.train && st.trains.length && st.t > st.trains[0]) { st.trains.shift(); const d = st.trains.length & 1 ? 1 : -1; st.train = { d, x: d > 0 ? -140 : W0 + 140, w: [0, 1, 2, 3, 4, 5].map(i => ({ v: (i * 3 + st.trains.length) % 4, on: true })), warn: 2, hit: [0, 0], pull: [0, 0] }; Sfx.play('ttTrain'); }
        const q = st.train; if (!q) return; if (q.warn > 0) { q.warn -= dt; if (Math.floor(q.warn * 4) !== Math.floor((q.warn + dt) * 4)) Sfx.play('ttDing'); return; }
        q.x += q.d * 610 * dt; if (Math.random() < dt * 22) FX.smoke(q.x - q.d * 14, Y - 96, 1, 'rgba(90,80,96,0.75)', 14);
        const at = i => q.x - q.d * (172 + i * 148); if (q.d > 0 ? at(5) > W0 + 160 : at(5) < -160) { st.train = null; return; }
        for (const T of st.tw) {
          q.hit[T.id] -= dt; q.pull[T.id] -= dt; if (T.eaten || Math.abs(T.y - Y + 8) > 46 + T.r * 0.5) continue;
          if (q.hit[T.id] <= 0 && Math.abs(T.x - q.x) < 96 + T.r * 0.5) { q.hit[T.id] = 1.6; st.hit(T, 0.17, 'train', q.d * 380, (T.y < Y ? -1 : 1) * 520); continue; }
          for (let i = 0; i < 6; i++) if (q.w[i].on && q.pull[T.id] <= 0 && Math.abs(at(i) - T.x) < 78 + T.r) { if (T.g >= 2) { q.w[i].on = false; q.pull[T.id] = 0.28; const o = st.put('boxcar', at(i), Y, q.w[i].v); Sfx.play('ttSnap'); FX.sparks(at(i), Y - 14, 12, '#ffd76a'); fxShake(0.18); st.take(T, o); } else if (q.hit[T.id] <= 0) { q.hit[T.id] = 0.7; T.vy = (T.y < Y ? -1 : 1) * 380; T.vx += q.d * 160; FX.sparks(T.x, Y - 20, 8, '#ffd76a'); Sfx.play('stormThud'); } }
        }
      },
      things(st, push) {
        const q = st.train, t = st.clock, on = q && Math.floor(t * 4) & 1; for (const x of [880, 1042]) push(618, () => { TAG.L(ctx, [x, 618, x, 548], '#d8d0c0', 6); ctx.save(); ctx.translate(x, 556); for (const r of [-0.7, 0.7]) { ctx.save(); ctx.rotate(r); TAG.B(ctx, -24, -5, 48, 10, '#fff8e8', '#3a3034', 1); ctx.restore(); } ctx.restore(); for (const s of [-1, 1]) { const lit = q && (s > 0) === !!on; ctx.fillStyle = '#1c1820'; circle(x + s * 11, 584, 8); ctx.fill(); ctx.fillStyle = lit ? '#ff5a3a' : '#5a1c18'; circle(x + s * 11, 584, 5.6); ctx.fill(); if (lit) Lumen.lamp(x + s * 11, 584, 110, '#ff5a3a', 0.9); } });
        if (!q || q.warn > 0) return; const s = 0.98; push(674, () => { const f = q.d < 0, sh = Math.sin(t * 50) * 1; for (let i = 5; i >= 0; i--) if (q.w[i].on) { const x = q.x - q.d * (172 + i * 148); if (Cam.see(x, 640, 160)) TAG.draw('boxcar', x, 676 + (i & 1 ? sh : -sh), { v: q.w[i].v, s, flip: f }); else continue; } TAG.draw('engine', q.x, 676 + sh, { s, flip: f }); }); Lumen.lamp(q.x + q.d * 90, 630, 260, '#fff0c0', 1.1);
      },
      over(st) { const q = st.train; if (q && q.warn > 0) { const x = q.d > 0 ? TAG.X0 : TAG.X1; HUD.point(clamp(x, Cam.x + 40, Cam.x + W / Cam.z - 40), 640, { col: '#ff8a5a', text: 'Train!' }); } },
    },
    /* ===== round 5: the town, by night ===== */
    {
      rich: 0.78, scar: ['rgba(112,98,116,0.32)', 'rgba(52,44,64,0.3)', 'rgba(140,120,122,0.28)'], name: 'Night of the Supercell', sub: 'A fuel pump sets you on fire', dust: 'rgba(150,140,164,0.95)', bits: ['#8a8aa0', '#c8b890', '#5a5470', '#e0a060'], rain: 1,
      look: { day: 0.76, dayCol: '#bcc6f4', sun: [700, 30], sunCol: '#c8d0ff', rays: 0, shadow: 0.36, soft: 0, deep: 0, bevel: 0.26, rim: 0.36, haze: 0, mist: 0.14, mistCol: '#6a6a9a', bloom: 0.3, bloomAt: 0.88, sat: 1.16, contrast: 1.1, shadowTint: '#0e1238', lightTint: '#ffe8c8', vignette: 0.42 },
      crops: [['tulip', 170, 590, 290, 610], ['tulip', 560, 990, 740, 1010], ['tulip', 330, 380, 450, 380]],
      stuff: [['house', 230, 470], ['house', 420, 540, 1], ['house', 160, 920, 2], ['house', 400, 1000, 3], ['shop', 640, 540], ['shop', 660, 940, 1], ['bus', 760, 770], ['car', 340, 770, 0], ['car', 500, 730, 1], ['car', 620, 790, 2], ['car', 880, 890, 4], ['pickup', 180, 740, 2], ['pump', 860, 620], ['pump', 820, 620], ['phone', 760, 600], ['phone', 520, 620], ['lamp', 300, 670, 1], ['lamp', 460, 670, 1], ['lamp', 620, 670, 1], ['lamp', 780, 670, 1], ['lamp', 380, 860, 1], ['lamp', 560, 860, 1], ['hydrant', 560, 660], ['hydrant', 340, 860], ['bin', 720, 660], ['bin', 480, 860], ['bin', 740, 950], ['bench', 260, 660], ['bench', 700, 860], ['postbox', 420, 660], ['bike', 200, 660], ['bike', 480, 610], ['chair', 330, 600], ['chair', 360, 610], ['bath', 100, 560], ['fence', 90, 620, 1], ['fence', 156, 640, 1], ['fence', 300, 1020, 1], ['mailbox', 300, 610], ['mailbox', 480, 1010], ['tree', 80, 460, 2], ['tree', 530, 450, 2], ['tree', 80, 820], ['tree', 270, 890, 2], ['bush', 330, 490, 2], ['bush', 520, 1010, 2], ['crate', 730, 530], ['crate', 750, 550], ['balloons', 560, 560], ['tyre', 880, 650]],
      mid: [['cinema', 960, 500], ['car', 960, 740, 3], ['phone', 960, 900], ['bench', 960, 970], ['balloons', 960, 600]],
      start(st) { st.fires = []; },
      tick(st, dt, live) { for (const f of st.fires) f.t -= dt; st.fires = st.fires.filter(f => f.t > 0); if (!live) return; for (const f of st.fires) if (Math.random() < dt * 14) fxAdd({ kind: 'soft', x: f.x + rnd(-26, 26), y: f.y - 6, vx: rnd(-14, 14), vy: rnd(-90, -40), life: rnd(0.3, 0.7), col: Math.random() < 0.5 ? 'rgba(255,190,80,0.9)' : 'rgba(255,110,40,0.85)', size: rnd(6, 12), grow: -8, grav: -60 }); st.pumpT = (st.pumpT === undefined ? 14 : st.pumpT) - dt; if (st.pumpT <= 0) { st.pumpT = 12; if (st.items.filter(o => o.k === 'pump' && o.st === 'stand').length < 2) st.drop('pump', rnd(700, 1220), rnd(700, 860)); } },
      over(st) { for (const f of st.fires || []) Lumen.lamp(f.x, f.y - 14, 170, '#ff8a3a', Math.min(1, f.t)); },
    },
  ];
  // a lightning bolt from the clouds to (x, y); k fades it
  TAG.bolt = (x, y, k) => {
    const s = Math.floor(x * 7 + y), r = i => Math.abs(Math.sin(i * 91.7 + s) * 4375.85) % 1 - 0.5, n = 13, top = Math.max(-20, Cam.y - 30), q = []; for (let i = 0; i <= n; i++) { const u = i / n; q.push(x + (i === n ? 0 : r(i) * 90 + (1 - u) * 60), top + (y - top) * u); }
    ctx.save(); ctx.globalAlpha = clamp(k * 3, 0, 1) * (0.7 + 0.3 * Math.sin(k * 90)); TAG.L(ctx, q, 'rgba(150,200,255,0.4)', 18); TAG.L(ctx, q, 'rgba(190,226,255,0.9)', 7); TAG.L(ctx, q, '#ffffff', 3); for (const i of [4, 7, 9]) TAG.L(ctx, [q[i * 2], q[i * 2 + 1], q[i * 2] + r(i + 20) * 180, q[i * 2 + 1] + 40, q[i * 2] + r(i + 20) * 250, q[i * 2 + 1] + 88], 'rgba(220,240,255,0.8)', 2.4); ctx.restore(); Lumen.lamp(x, y - 20, 380, '#cfe6ff', 1.6 * clamp(k * 3, 0, 1));
  };
})();
