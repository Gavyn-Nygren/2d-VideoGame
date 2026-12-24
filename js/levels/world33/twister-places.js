/* Pip & Bo - 33-4 Twister Tag: the five places it is played in (js/levels/world33/twister-tag.js has the rules, twister-land.js
   paints the land, the skies and the crops, twister-draw.js the rest). TAG.places[i], one per round:
     name, sub           the title as the round begins                look      the light (Lumen.look)
     dust                what boils round a funnel's foot             scraps    what is carried on the wind (kinds of GALE.scrap)
     crops               [kind, x0, y0, x1, y1] patches of standing plants (mirrored: the field is the same for both)
     stuff               [kind, x, y, look] things to pick up, each mirrored; `mid` ones stand on the middle line, `late` ones
                         turn up in the course of the round (for the painters)
     water(x, y)         is it water there (the lake)                 earth(x, y), earths   what a twister tears up there (TAG.gouge)
     start(st) tick(st, dt, live) things(st, push) under(st) over(st)     the place's own trouble: stampede, runaway big
                         wheel, lightning and a jumping catfish, trains, fuel pumps. pics() asks for its pictures ahead
   The land runs from y 300 (far) to 1040 (near) and x 40 to 1880. */
'use strict';

TAG.Y0 = 300; TAG.Y1 = 1040; TAG.X0 = 50; TAG.X1 = 1870;
TAG.sc = y => 0.82 + 0.28 * clamp((y - TAG.Y0) / (TAG.Y1 - TAG.Y0), 0, 1);

(() => {
  const W0 = 1920, TAU = Math.PI * 2;
  // the trouble of each place gives back what the rules need: hit(st, T, share, why, vx, vy)
  const near = (T, x, y) => Math.hypot(T.x - x, (T.y - y) * 1.3), rnd = (a, b) => a + Math.random() * (b - a);
  const crowd = (st, y0, y1, dir) => { const n = 9; for (let i = 0; i < n; i++) { const o = st.put('cow', dir > 0 ? -60 - i * 62 - rnd(0, 40) : W0 + 60 + i * 62 + rnd(0, 40), y0 + (y1 - y0) * ((i * 7 % n) / (n - 1)) + rnd(-14, 14), i % 3); o.run = dir * rnd(300, 350); o.flip = dir < 0; } Sfx.play('ttStampede'); };

  TAG.places = [
    /* ===== round 1: the farm ===== */
    {
      rich: 0.85, name: "Miller's Farm", sub: 'Mind the cows', dust: 'rgba(196,160,104,0.95)', scraps: [0, 0, 1, 6, 3], rain: 0,
      look: { day: 1, dayCol: '#ffeccc', sun: [820, 60], sunCol: '#ffd488', rays: 0.3, shadow: 0.34, soft: 0, deep: 0, bevel: 0.24, rim: 0.3, haze: 0, mist: 0.05, mistCol: '#ffdca0', bloom: 0.26, sat: 1.16, contrast: 1.1, shadowTint: '#2e2a4a', lightTint: '#ffeabf', vignette: 0.3 },
      crops: [['corn', 110, 372, 470, 552], ['wheat', 520, 850, 850, 990], ['corn', 90, 900, 330, 1000]],
      stuff: [['silo', 806, 440], ['tractor', 640, 560], ['tractor', 420, 650, 1], ['hay', 560, 640], ['hay', 590, 480], ['hay', 700, 700], ['hay', 260, 640], ['hay', 380, 840], ['hay', 880, 760], ['hen', 860, 560], ['hen', 890, 590, 1], ['hen', 830, 610, 2], ['hen', 760, 600], ['cow', 240, 720], ['cow', 330, 770, 1], ['cow', 160, 800, 2], ['cow', 560, 760], ['pig', 720, 820], ['pig', 650, 790], ['sheep', 440, 740], ['sheep', 500, 700], ['scarecrow', 300, 470], ['scarecrow', 690, 930], ['outhouse', 530, 440], ['windmill', 640, 410], ['shed', 300, 330], ['fence', 160, 600, 0], ['fence', 226, 600, 0], ['fence', 292, 600, 0], ['fence', 358, 600, 0], ['pumpkin', 400, 930], ['pumpkin', 430, 960], ['pumpkin', 460, 920], ['pumpkin', 420, 900], ['mailbox', 480, 806], ['pickup', 860, 836], ['tree', 80, 340], ['tree', 60, 700, 1], ['tree', 540, 340, 3], ['bush', 700, 350], ['bush', 90, 860, 1]],
      mid: [['barn', 960, 470], ['hay', 960, 620], ['cow', 960, 700, 1], ['tractor', 960, 930], ['scarecrow', 960, 1000]],
      start(st) { st.herd = [13, 27]; },
      tick(st, dt) { if (st.herd.length && st.t > st.herd[0]) { st.herd.shift(); const d = st.herd.length ? 1 : -1; crowd(st, 620, 780, Math.random() < 0.5 ? d : -d); HUD.say('Stampede!', 1.8); } },
    },
    /* ===== round 2: the fair ===== */
    {
      rich: 0.8, name: 'County Fair', sub: 'The big wheel is loose!', dust: 'rgba(150,116,120,0.95)', scraps: [5, 1, 0, 6], rain: 0.15,
      look: { day: 0.9, dayCol: '#ffdce0', sun: [140, 90], sunCol: '#ff9a7a', rays: 0.16, shadow: 0.34, soft: 0, deep: 0, bevel: 0.24, rim: 0.3, haze: 0, mist: 0.06, mistCol: '#e09aa0', bloom: 0.3, bloomAt: 0.86, sat: 1.16, contrast: 1.12, shadowTint: '#2a1c4a', lightTint: '#ffe0c0', vignette: 0.36 },
      crops: [['corn', 80, 340, 380, 460], ['tulip', 700, 860, 850, 880], ['tulip', 560, 860, 650, 880], ['corn', 80, 940, 350, 1010]],
      stuff: [['carousel', 620, 560], ['tent', 240, 560], ['tent', 420, 480, 1], ['tent', 120, 700, 2], ['tent', 500, 860, 3], ['stall', 300, 700], ['stall', 400, 700, 1], ['stall', 760, 720, 2], ['popcorn', 560, 700], ['popcorn', 840, 600], ['balloons', 480, 600], ['balloons', 700, 640, 1], ['balloons', 340, 800, 2], ['balloons', 880, 860], ['teddy', 330, 740], ['teddy', 430, 740, 1], ['teddy', 790, 760, 2], ['teddy', 740, 770], ['bumper', 560, 960], ['bumper', 640, 990, 1], ['bumper', 720, 960, 2], ['bumper', 800, 1000, 3], ['pig', 170, 830], ['pig', 230, 860], ['pumpkin', 380, 880], ['pumpkin', 410, 900], ['pumpkin', 350, 900], ['bench', 640, 780], ['bench', 820, 500], ['lamp', 520, 780], ['lamp', 860, 700], ['lamp', 320, 620], ['lamp', 720, 430], ['bin', 460, 800], ['bin', 860, 470], ['crate', 250, 640], ['crate', 280, 650], ['sheep', 130, 860], ['pickup', 160, 480, 1], ['tree', 60, 600, 3], ['hay', 580, 340], ['hay', 620, 350], ['bush', 500, 340, 2]],
      mid: [['stall', 960, 760, 3], ['balloons', 960, 660, 1], ['carousel', 960, 960], ['popcorn', 960, 860]],
      start(st) { st.poles = [[180, 420], [420, 372], [660, 352], [848, 306, 1], [1072, 306, 1], [1260, 352], [1500, 372], [1740, 420]].map(([x, y, gate]) => ({ x, y, up: true, gate })); st.big = { x: 960, y: 470, vx: 0, vy: 0, rot: 0, on: false, z: 0, vz: 0, hit: [0, 0], gone: false, wob: 0 }; },
      tick(st, dt, live) {
        // (the strings of lights come down when a twister goes over one of their poles)
        if (live) for (const q of st.poles) for (const T of st.tw) if (q.up && !q.gate && !T.eaten && T.g >= 1 && near(T, q.x, q.y) < T.r + 22) { q.up = false; FX.sparks(q.x, q.y - 100, 14, '#ffd76a'); Sfx.play('ttSnap'); const o = st.put('plank', q.x, q.y); Object.assign(o, { m: 3, st: 'fly', z: 40, vz: 260, vx: T.vx * 0.3, vr: 6, safe: 0.4 }); }
        const w = st.big; if (w.gone) return; if (!w.on) { w.rot += dt * 0.35; if (!live) return; if (st.t > 6.5) { w.wob = Math.min(1, w.wob + dt * 0.4); if (Math.random() < dt * 6) FX.sparks(w.x + rnd(-50, 50), w.y - 10, 3, '#ffd76a'); } if (st.t > 9) { w.on = true; w.vx = (st.tw[0].m > st.tw[1].m ? -1 : st.tw[1].m > st.tw[0].m ? 1 : Math.random() < 0.5 ? -1 : 1) * 210; w.vy = 60; w.vz = 200; Sfx.play('ttSnap'); fxShake(0.4); HUD.say('The big wheel broke loose!', 2); FX.dust(w.x, w.y, 0, 14, 'rgba(208,160,112,0.9)'); } return; }
        if (!live) return; const B = st.bounds(); w.vx = approach(w.vx, Math.sign(w.vx || 1) * 390, 200 * dt); w.x += w.vx * dt; w.rot += w.vx * dt / 112; w.y += w.vy * dt; w.vz -= 900 * dt; w.z += w.vz * dt; if (w.z < 0) { w.z = 0; if (w.vz < -150) { Sfx.play('stormThud'); fxShake(0.14); } w.vz = Math.random() < 0.5 ? rnd(40, 170) : 0; }
        // it leans towards whoever is biggest, turns round at the edges
        const lead = st.tw[0].m > st.tw[1].m ? st.tw[0] : st.tw[1]; w.vy = approach(w.vy, clamp((lead.y - w.y) * 0.9, -120, 120), 130 * dt); if (w.x > B.x1 - 70 && w.vx > 0 || w.x < B.x0 + 70 && w.vx < 0) { w.vx *= -0.75; w.vz = 230; fxShake(0.2); Sfx.play('stormThud'); FX.sparks(w.x, w.y - 40, 10, '#ffd76a'); } w.y = clamp(w.y, B.y0 + 40, B.y1 - 20);
        if (Math.random() < dt * 26) FX.dust(w.x, w.y, -Math.sign(w.vx), 1, 'rgba(208,160,112,0.8)');
        for (const T of st.tw) { w.hit[T.id] -= dt; if (T.eaten || w.hit[T.id] > 0) continue; if (Math.abs(T.x - w.x) < 66 + T.r * 0.6 && Math.abs(T.y - w.y) < 36 + T.r * 0.4) {
          if (T.g >= 4) { w.gone = true; const o = st.put('wheel', w.x, w.y); st.take(T, o); FX.word('GOT IT!', T.x, T.y - T.h, PCOL[T.id], 34); return; }
          w.hit[T.id] = 1.4; st.hit(T, 0.16, 'wheel', Math.sign(w.vx) * 420, (T.y < w.y ? -1 : 1) * 160); w.vz = 170; } }
      },
      late: [['wheel', 0, 0]], pics() { TAG.pic.rim(); TAG.pic.stand(); TAG.pic.pole(); for (let k = 0; k < 4; k++) { TAG.pic.bulb(k); TAG.sprite('gondola', k, true); } },
      things(st, push) {
        // strings of bulbs from pole to pole and to the posts of the gate
        const q = st.poles, t = st.clock; for (const o of q) if (o.up && !o.gate) push(o.y, () => blitSprite(TAG.pic.pole(), o.x, o.y));
        for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; if (!a.up || !b.up || a.gate && b.gate || !Cam.see((a.x + b.x) / 2, 300, 220)) continue; push(Math.min(a.y, b.y) + 0.5, () => {
          const sway = Math.sin(t * 1.7 + i) * 9, X = (a.x + b.x) / 2 + sway, Y = (a.y + b.y) / 2 - 46, at = u => [(1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * X + u * u * b.x, (1 - u) * (1 - u) * (a.y - 100) + 2 * u * (1 - u) * Y + u * u * (b.y - 100)], L = []; for (let j = 0; j <= 10; j++) L.push(...at(j / 10)); FLOOD.line(L, 2, '#33262c', { smooth: true, a: 0, b: 0, wob: 0 });
          for (let j = 1; j < 9; j++) { const [x, y] = at(j / 9); GALE.put(TAG.pic.bulb(j % 4), x, y + 2, 1, Math.sin(t * 3 + j + i) * 0.2); } }); }
        const w = st.big; if (w.gone) return; push(w.y, () => { const s = TAG.sc(w.y); ctx.save(); ctx.translate(w.x + (w.wob && !w.on ? Math.sin(st.clock * 40) * 2.4 * w.wob : 0), w.y - w.z); ctx.scale(s, s); ctx.fillStyle = 'rgba(20,12,34,0.35)'; ctx.beginPath(); ctx.ellipse(-14, w.z / s, 96 - w.z * 0.2, 13, 0, 0, TAU); ctx.fill(); TAG.wheelAt(0, w.on ? -112 : -126, w.rot, !w.on); ctx.restore(); for (let i = 0; i < 3; i++) { const a = w.rot + i * 2.1; Lumen.lamp(w.x + Math.cos(a) * 104 * s, w.y - w.z - 118 * s + Math.sin(a) * 104 * s, 80, ['#ffd28a', '#ff9a8a', '#a0f0dc'][i], 0.38); } });
      },
    },
    /* ===== round 3: the lake ===== */
    {
      rich: 1.45, name: 'Catfish Lake', sub: 'Slippery! Watch for lightning', dust: 'rgba(214,240,248,0.95)', scraps: [6, 4, 6, 1], rain: 0.8, wet: true,
      look: { day: 0.86, dayCol: '#d2ecf0', sun: [480, 40], sunCol: '#d8f4ff', rays: 0.12, shadow: 0.3, soft: 0, deep: 0, bevel: 0.2, rim: 0.3, haze: 0, mist: 0.1, mistCol: '#a8ccd0', bloom: 0.28, sat: 1.12, contrast: 1.12, shadowTint: '#0e2a44', lightTint: '#e8fff4', vignette: 0.36 },
      isles: [[960, 660, 210, 86], [40, 520, 190, 330], [1880, 520, 190, 330], [560, 400, 120, 40], [1360, 400, 120, 40]],
      crops: [['reed', 890, 600, 1010, 620], ['reed', 70, 860, 250, 900], ['reed', 490, 420, 640, 420]],
      stuff: [['cabin', 110, 470], ['cabin', 150, 680, 1], ['cabin', 560, 396, 1], ['sail', 420, 560], ['sail', 700, 820, 1], ['sail', 330, 920, 2], ['speedboat', 600, 660], ['speedboat', 300, 800, 1], ['rowboat', 340, 660], ['rowboat', 480, 760, 1], ['rowboat', 760, 480, 2], ['rowboat', 260, 380], ['duck', 520, 520], ['duck', 548, 534, 1], ['duck', 576, 522, 2], ['duck', 700, 600], ['duck', 640, 960, 1], ['duck', 400, 460, 2], ['duck', 840, 900], ['fish', 460, 640], ['fish', 620, 760, 1], ['fish', 760, 920, 2], ['fish', 380, 740], ['fish', 860, 460, 1], ['fish', 540, 900], ['fish', 660, 540, 2], ['lily', 260, 580], ['lily', 300, 600, 1], ['lily', 250, 620], ['lily', 800, 1000, 1], ['lily', 760, 1010], ['lily', 440, 1000, 1], ['lily', 690, 380], ['lily', 730, 390, 1], ['buoy', 500, 860], ['buoy', 716, 730], ['buoy', 700, 460], ['barrel', 820, 640], ['barrel', 180, 600], ['crate', 210, 560], ['bench', 90, 760], ['tree', 60, 380], ['tree', 90, 860, 1], ['bush', 170, 790], ['reeds', 380, 380]],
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
      late: [['catfish', 0, 0]], earth: () => 'sand', earths: ['sand'], pics() { for (let k = 0; k < 3; k++) { TAG.pic.ripple(k); TAG.pic.flash(k); } TAG.pic.shade(); },
      under(st) {
        const t = st.clock, V = Cam.view(); ctx.save();
        for (let i = 0; i < 80; i++) { const x = (i * 197.3 + t * 16) % W0, y = 316 + (i * 83.7) % 716; if (x < V.x - 50 || x > V.x + V.w + 50 || !this.water(x - 30, y) || !this.water(x + 30, y)) continue; const s = TAG.sc(y) * (0.6 + (i % 5) * 0.1); ctx.globalAlpha = 0.6 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.1)); GALE.put(TAG.pic.ripple(i % 3), x, y, s); }
        // rings where the drops fall
        const c = Quill.raw(ctx); c.lineWidth = 1.5; c.strokeStyle = '#e6f0dc'; for (let i = 0; i < 60; i++) { const q = (t * 1.6 + i * 0.37) % 1, s0 = Math.floor(t * 1.6 + i * 0.37), x = Math.abs(Math.sin(i * 12.9 + s0 * 4.1) * 43758) % 1 * V.w + V.x, y = 310 + Math.abs(Math.sin(i * 78.2 + s0 * 7.7) * 1234) % 1 * 720; if (!this.water(x, y)) continue; c.globalAlpha = 0.5 * (1 - q); c.beginPath(); c.ellipse(x, y, 3 + q * 13, 1.2 + q * 5, 0, 0, TAU); c.stroke(); }
        ctx.globalAlpha = 1; const w = st.whisk; if (w && w.on > 0) { const k = Math.min(1, w.on, (2.2 - w.on) * 2); ctx.save(); ctx.globalAlpha = k; ctx.translate(w.x, w.y); ctx.scale(1, 0.5); ctx.rotate(st.t * 3 + 1.6); blitSprite(TAG.pic.shade(), 0, 0); ctx.restore(); }
        // where lightning is about to strike: sparks run round the spot
        for (const q of st.zap ? st.zap.list : []) if (!q.done) { const u = 1 - q.t / 1.15, L = []; ctx.globalAlpha = 0.14 + 0.3 * u; ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.ellipse(q.x, q.y, 74 * u, 40 * u, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 1.6, p = []; for (let k = 0; k < 6; k++) { const b = a + k * 0.095, r = 1 + (k & 1 ? 0.07 : -0.05) + 0.04 * Math.sin(i * 5 + Math.floor(t * 16) * 3 + k); p.push(q.x + Math.cos(b) * 74 * r, q.y + Math.sin(b) * 40 * r); } L.push(p); } FLOOD.lines(L, 6, '#4a3410', { a: 0.3, b: 0.3, wob: 0 }); FLOOD.lines(L, 3.6, '#ffdf5a', { a: 0.3, b: 0.3, wob: 0 }); }
        ctx.restore();
      },
      over(st) { for (const q of st.zap ? st.zap.list : []) if (q.done) TAG.bolt(q.x, q.y, q.flash); },
    },
    /* ===== round 4: the railroad ===== */
    {
      rich: 1.25, name: 'Railroad Crossing', sub: 'Pull the wagons off the train', dust: 'rgba(150,124,104,0.95)', scraps: [0, 4, 3, 5], rain: 0.5,
      look: { day: 0.94, dayCol: '#ece4f0', sun: [860, 60], sunCol: '#ffb890', rays: 0.1, shadow: 0.34, soft: 0, deep: 0, bevel: 0.24, rim: 0.32, haze: 0, mist: 0.12, mistCol: '#b8a8c0', bloom: 0.3, sat: 1.12, contrast: 1.12, shadowTint: '#1c1c44', lightTint: '#ffe4cc', vignette: 0.38 },
      crops: [['wheat', 100, 350, 460, 470], ['wheat', 80, 900, 420, 1000], ['wheat', 620, 940, 830, 1000]],
      stuff: [['elevator', 520, 500], ['watertower', 760, 500], ['station', 330, 590], ['shed', 160, 830], ['car', 640, 800], ['car', 560, 870, 1], ['pickup', 760, 860], ['bus', 480, 780], ['crate', 400, 560], ['crate', 440, 575], ['crate', 420, 540], ['luggage', 250, 600], ['luggage', 280, 610, 1], ['luggage', 440, 610, 2], ['bench', 200, 600], ['barrel', 620, 520], ['barrel', 650, 530], ['handcar', 640, 588], ['tyre', 200, 850], ['tyre', 230, 860], ['bin', 840, 530], ['sign', 880, 990], ['outhouse', 836, 392], ['lamp', 460, 596, 1], ['lamp', 880, 800, 1], ['cow', 160, 540, 1], ['cow', 250, 530, 0], ['sheep', 120, 740], ['sheep', 180, 760], ['sheep', 240, 740], ['hay', 600, 380], ['hay', 640, 400], ['hay', 700, 370], ['tree', 60, 600, 3], ['tree', 80, 820, 1], ['bush', 560, 930], ['bush', 860, 960, 1], ['mailbox', 880, 900], ['postbox', 700, 760], ['bike', 720, 780], ['hen', 330, 820], ['hen', 360, 830, 1], ['pumpkin', 460, 900], ['pumpkin', 490, 920]],
      mid: [['pickup', 960, 858, 1], ['car', 960, 574, 2], ['tyre', 960, 790], ['tyre', 960, 960]],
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
      late: [0, 1, 2, 3].map(v => ['boxcar', 0, 0, v]), pics() { for (let k = 0; k < 3; k++) TAG.pic.signal(k); for (const b of [false, true]) TAG.sprite('engine', 0, false, b); },
      things(st, push) {
        const q = st.train, t = st.clock, k = q ? 1 + (Math.floor(t * 4) & 1) : 0; for (const x of [880, 1042]) push(618, () => { blitSprite(TAG.pic.signal(k), x, 618); if (k) Lumen.lamp(x + (k === 1 ? -12 : 12), 583, 90, '#ff5a3a', 0.7); });
        if (!q || q.warn > 0) return; const s = 0.98; push(674, () => { const f = q.d < 0, sh = Math.sin(t * 50) * 1; for (let i = 5; i >= 0; i--) if (q.w[i].on) { const x = q.x - q.d * (172 + i * 148); if (Cam.see(x, 640, 160)) TAG.draw('boxcar', x, 676 + (i & 1 ? sh : -sh), { v: q.w[i].v, s }); else continue; } TAG.draw('engine', q.x, 676 + sh, { s, flip: f }); }); Lumen.lamp(q.x + q.d * 90, 630, 260, '#fff0c0', 1.1);
      },
      over(st) { const q = st.train; if (q && q.warn > 0) { const x = q.d > 0 ? TAG.X0 : TAG.X1; HUD.point(clamp(x, Cam.x + 40, Cam.x + W / Cam.z - 40), 640, { col: '#ff8a5a', text: 'Train!' }); } },
    },
    /* ===== round 5: the town, by night ===== */
    {
      rich: 0.78, name: 'Night of the Supercell', sub: 'A fuel pump sets you on fire', dust: 'rgba(150,140,164,0.95)', scraps: [5, 2, 1, 3], fuel: true, earths: ['road', 'earth'], earth: (x, y) => (y > 636 && y < 850 || Math.abs(x - 960) < 92 ? 'road' : 'earth'), rain: 1,
      look: { day: 0.76, dayCol: '#bcc6f4', sun: [700, 30], sunCol: '#c8d0ff', rays: 0, shadow: 0.36, soft: 0, deep: 0, bevel: 0.26, rim: 0.36, haze: 0, mist: 0.14, mistCol: '#6a6a9a', bloom: 0.3, bloomAt: 0.88, sat: 1.16, contrast: 1.1, shadowTint: '#0e1238', lightTint: '#ffe8c8', vignette: 0.42 },
      crops: [['tulip', 120, 590, 210, 610], ['tulip', 250, 590, 340, 610], ['tulip', 560, 990, 740, 1010], ['tulip', 330, 380, 450, 380]],
      stuff: [['house', 230, 470], ['house', 420, 540, 1], ['house', 160, 920, 2], ['house', 400, 1000, 3], ['shop', 640, 540], ['shop', 660, 940, 1], ['bus', 760, 770], ['car', 340, 770, 0], ['car', 500, 730, 1], ['car', 620, 790, 2], ['car', 92, 786, 4], ['pickup', 180, 740, 2], ['pump', 860, 620], ['pump', 820, 620], ['phone', 760, 600], ['phone', 520, 620], ['lamp', 300, 670, 1], ['lamp', 460, 670, 1], ['lamp', 620, 670, 1], ['lamp', 780, 670, 1], ['lamp', 380, 860, 1], ['lamp', 560, 860, 1], ['hydrant', 560, 660], ['hydrant', 340, 860], ['bin', 720, 660], ['bin', 480, 860], ['bin', 740, 950], ['bench', 260, 660], ['bench', 700, 860], ['postbox', 420, 660], ['bike', 200, 660], ['bike', 480, 610], ['chair', 366, 606], ['chair', 392, 614], ['bath', 100, 560], ['fence', 104, 634, 1], ['fence', 170, 634, 1], ['fence', 296, 634, 1], ['bench', 862, 936], ['fence', 300, 1020, 1], ['mailbox', 206, 634], ['mailbox', 470, 1012], ['tree', 80, 460, 2], ['tree', 530, 450, 2], ['tree', 74, 872], ['tree', 306, 890, 2], ['bush', 330, 490, 2], ['bush', 520, 1010, 2], ['crate', 730, 530], ['crate', 750, 550], ['balloons', 560, 560], ['tyre', 880, 650]],
      mid: [['cinema', 960, 500], ['car', 960, 740, 3], ['bike', 960, 910], ['tyre', 960, 990], ['balloons', 960, 610]],
      start(st) { st.fires = []; },
      tick(st, dt, live) { for (const f of st.fires) f.t -= dt; st.fires = st.fires.filter(f => f.t > 0); if (!live) return; for (const f of st.fires) if (Math.random() < dt * 14) fxAdd({ kind: 'soft', x: f.x + rnd(-26, 26), y: f.y - 6, vx: rnd(-14, 14), vy: rnd(-90, -40), life: rnd(0.3, 0.7), col: Math.random() < 0.5 ? 'rgba(255,190,80,0.9)' : 'rgba(255,110,40,0.85)', size: rnd(6, 12), grow: -8, grav: -60 }); st.pumpT = (st.pumpT === undefined ? 14 : st.pumpT) - dt; if (st.pumpT <= 0) { st.pumpT = 12; if (st.items.filter(o => o.k === 'pump' && o.st === 'stand').length < 2) st.drop('pump', rnd(700, 1220), rnd(700, 860)); } },
      things(st, push) { const t = st.clock; for (const f of st.fires || []) push(f.y + 1, () => { const k = Math.min(1, f.t); for (let i = 0; i < 6; i++) BLIZ.put('flame' + ((Math.floor(t * 9) + i) & 3), f.x + [-24, 20, -8, 30, 6, -34][i], f.y + [-6, -5, 2, 3, 6, 4][i], { s: k * [0.9, 1, 1.3, 0.7, 0.9, 0.6][i] }); Lumen.lamp(f.x, f.y - 14, 170, '#ff8a3a', 0.8 * k); }); },
    },
  ];
})();
