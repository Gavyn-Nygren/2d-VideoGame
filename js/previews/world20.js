/* Pip & Bo - World page previews: World 20 Dragon Peak (20-1 Volcano Dragon). See js/previews/preview-core.js. */
'use strict';

/* 20-1 Volcano Dragon: on the way up Cinder breathes fire at them; Pip's shield splits it, Bo bats his rock back onto his
   nose. Then the way home: they ride down the lava river after him, with the cake on his back and the big wave behind.
   Everything is the level's own: its views (VDV.scenes), its ground, Cinder, his fire (MODES.dragon.fire), the river and the
   wave (VDF), posed here by the clock. */
definePreview('Volcano Dragon', {
  blurb: 'Pip shields, Bo swings. Climb the volcano, find the birthday cake, and race a dragon home on the lava!',
  loop: 7.6, still: 1.75,
  // the level's painters at their own size: fn draws in game px, k card px each
  own(v, k, fn) { const c = v.ctx; c.save(); c.scale(k, k); try { v.game(() => Quill.bare(fn)); } finally { c.restore(); } },
  dragon(v, t, o) {
    const q = this.cin || (this.cin = Cinder.make({ x: 0, y: 0, s: 1 })); Object.assign(q, { eye: '', arms: '', ar: 0, foam: 0, hat: 0, rot: 0, sq: 0, tail: 0.3, lava: null, glow0: 0, puff0: 0, jaw0: 0, hr0: 0, wing0: 1, flap: 2, fl: 1, gx0: -0.5, gy0: 0.3, blink: 1 }, o, { t, fp: t * 12, tp: t * 3 });
    q.f = q.face; q.dy = -Math.sin(q.fp) * 13; v.game(() => Cinder.draw(q)); return Cinder.mouth(q);
  },
  ground(v, key, x, w, d, f, kind, k, X, Y) { v.pic(key, [0, -60, w, d], c => v.game(() => Slope.paint(c, { f, x0: -99, x1: w + 99, from: -99, to: w + 99, depth: d + 60, t: Object.assign({ top: kind }, VDL.place(x).t), id: key }, 0, w, -60, d)), X, Y, k); },
  draw(v, t) {
    VDV.scenes(); const c = v.ctx; if (t < 4) this.climb(v, t); else this.home(v, t - 4, t);
    const cut = 1 - Math.min(1, Math.abs(t - 4) / 0.18); if (cut > 0) { c.fillStyle = `rgba(255,214,150,${cut})`; c.fillRect(-10, -10, 340, 200); }
  },

  // the slope in the evening
  climb(v, t) {
    const c = v.ctx, S = (a, b) => { const u = v.clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, f = x => 154 - 34 * Math.max(0, (x - 40) / 280) - 4 * Math.sin(x * 0.03);
    c.fillStyle = '#4a4254'; c.fillRect(0, 0, v.W, v.H); v.scene('vdevening', 70 + t * 1.5, { y: -4 }); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#f6dccf'; c.fillRect(-10, -10, 340, 200); c.restore();
    v.pic('knight', [-45, -148, 45, 12], q => VDP.knight(q, 0), 26, f(26) + 3, 0.42); v.pic('lamp', [-20, -118, 40, 12], q => VDP.lamp(q), 58, f(58) + 3, 0.42); v.glow(66, f(58) - 34, 22, '#ffce70', 0.5);
    this.ground(v, 'slope', 1500, 720, 160, x => (f(x / 2.1 - 10) - 154) * 2.1, 'grass', 1 / 2.1, -10, 154);
    const aim = S(0.25, 0.8), blow = t > 1 && t < 2.35, rock = t > 2.7, hit = t > 3.2, dx = 258 + 6 * Math.sin(t * 1.4), dy = 112 + 4 * Math.sin(t * 2.2) + 14 * S(3.2, 3.4);
    const m = this.dragon(v, t, { x: dx, y: dy, s: 0.4, face: -1, hx: -100, hy: hit ? -196 : v.lerp(-216, -176, aim), hr0: hit ? 0.5 : v.lerp(-0.2, -0.62, aim), jaw0: blow ? 1 : hit ? 0.6 : 0.1, puff0: t < 1 ? aim : 0, eye: hit ? 'dizzy' : rock ? 'wide' : 'angry', arms: rock && !hit ? 'up' : '' });
    const px = 108, py = f(px) + 1, bx = 82; let a = -0.55;
    // Bo behind, his hammer; the rock he sends back
    const sw = S(2.5, 2.72) - S(2.95, 3.3); v.hero(1, bx, f(bx) + 1, { face: 1, s: 0.94, mood: hit ? 'joy' : blow ? 'wow' : 'happy', air: false, hands: [[-9, -13], [10, -14 - sw * 4]] }); c.save(); c.translate(bx + 9, f(bx) - 14); c.rotate(-0.7 + sw * 2.1); v.pic('hammer', [-28, -62, 28, 16], q => VDP.hammer(q), 0, 0, 0.52); c.restore();
    if (rock) {
      const u = v.clamp((t - 2.7) / 0.5, 0, 1), w = v.clamp((t - 3.2) / 0.6, 0, 1), x = hit ? v.lerp(m.x + 6, m.x - 50, w) : v.lerp(bx + 34, m.x + 6, u), y = hit ? m.y - 14 - Math.sin(w * 2.4) * 16 + w * w * 80 : v.lerp(f(bx) - 18, m.y - 12, u) - Math.sin(u * 3.14) * 16;
      v.pic('rock', [-40, -40, 40, 40], q => VDP.roller(q, 1), x, y, 0.36, { rot: t * 9 }); if (t < 3.45 && hit) this.own(v, 0.4, () => { const L = [], z = (t - 3.2) * 4; for (let i = 0; i < 9; i++) { const q = i * 0.698 + 0.2, r0 = 14 + 34 * z, r1 = r0 + 34 * (1 - z * 0.6); L.push([m.x / 0.4 + Math.cos(q) * r0, m.y / 0.4 - 30 + Math.sin(q) * r0, m.x / 0.4 + Math.cos(q) * r1, m.y / 0.4 - 30 + Math.sin(q) * r1]); } Quill.lines(ctx, L, 9, VDI, { a: 0.4, b: 0.6, wob: 0.4 }); Quill.lines(ctx, L, 5, '#fff0b8', { a: 0.4, b: 0.6, wob: 0.4 }); });
    }
    const w = blow ? Math.min(1, (t - 1) * 8) : 0; if (blow) { const an = Math.atan2(py - 24 - m.y, px + 13 - m.x); a = an + Math.PI; }
    v.hero(0, px, py, { face: 1, s: 0.94, mood: blow ? 'grit' : hit ? 'joy' : 'happy', air: false, vx: 0, hands: [[-9, -12], [13, -18]] });
    c.save(); c.translate(px + 13, py - 21); c.rotate(t < 2.45 ? a + 0.5 : 0); v.pic('shield', [-26, -40, 26, 40], q => VDP.shield(q), 0, 0, blow || t < 1 && aim > 0.5 ? 0.6 : 0.46); c.restore();
    if (blow) { const k = 0.4, x = px + 20 - m.x, y = py - 25 - m.y, st = { c: Object.assign(Object.create(this.cin), { x: this.cin.x / k, y: this.cin.y / k, s: this.cin.s / k }), br: { s: 'blow', a: Math.atan2(y, x), len: Math.hypot(x, y) / k * Math.min(1, w * 1.2), t: t - 1, blow: 1.35, wide: 6, block: w >= 0.8 ? 1 : 0 } }; this.own(v, k, () => MODES.dragon.fire(st, t)); v.glow(m.x, m.y, 34, '#ffb050', 0.45); v.glow(px + 14, py - 24, 44, '#ffa040', 0.4 * w); }
    if (hit) v.label('WHACK!', m.x - 34, Math.max(26, m.y - 40), 17, '#ffd447'); if (t > 0.2 && t < 1) v.label('Shield!', px - 4, py - 58, 14, '#ffffff');
  },

  // home on the lava
  home(v, w, t) {
    const c = v.ctx, k = 0.42, cam = 250 * w, f = x => 126 + 9 * Math.sin(x * 0.0125) + 5 * Math.sin(x * 0.031 + 1), wav = x => f(x + cam) + 0.9 * Math.sin(x * 0.075 - t * 5), Y = x => wav(x * k) / k;
    c.fillStyle = '#1c2742'; c.fillRect(0, 0, v.W, v.H); v.scene('vdhome', 60 + cam * 0.55, { y: -6 });
    // the bank under the river, and the river on it
    for (let x = -(cam % 280) - 10; x < 330; x += 280) this.ground(v, 'bank', 28000, 672, 110, () => 0, 'none', k, x, 150);
    const dx = 246 + 6 * Math.sin(w * 1.7), dy = 88 + 5 * Math.sin(w * 2.3); this.dragon(v, t, { x: dx, y: dy, s: 0.3, face: 1, hx: -98, hy: -214, hr0: 0.05, eye: w > 2 ? 'happy' : '', gx0: 0.8, hat: 1 }); v.game(() => { const p = Cinder.at(this.cin, 14, -186); VDP.whole(12, 0.8, t, p.x, p.y + 3, 0.2); });
    this.own(v, k, () => {
      const a = -30, b = 800, off = -cam / k; ctx.lineCap = ctx.lineJoin = 'round'; VDF.slide(VDF.body(), a, b, Y, off + t * 60, -1, 104); VDF.lip(a, b, Y, t, 300 - 250 / k); VDF.slide(VDF.skin(), a, b, Y, off + t * 90, -13, 72);
      VDF.wave((40 + 10 * Math.sin(w * 1.6)) / k, Y, 236, t, { x: -30, y: 0, w: 800, h: 430 }); VDF.spit(150, b, Y, t);
    });
    v.glow(40, f(40 + cam) - 40, 70, '#ff9a4a', 0.3); for (const x of [120, 230]) v.glow(x, wav(x), 50, '#ff8a3c', 0.18);
    // the race: a hop over a rock each
    const hop = (a, b) => (w > a && w < b ? Math.sin((w - a) / (b - a) * Math.PI) : 0), rx = 250 * 1.55 + 150 - cam; if (rx > -30 && rx < 350) v.pic('stone', [-45, -44, 45, 20], q => VDP.boulder(q, 1), rx, wav(rx) + 2, 0.5);
    for (const [id, x0, a, b] of [[1, 112 + 12 * Math.sin(w * 1.3), 1.3, 2], [0, 158 - 12 * Math.sin(w * 1.3 + 0.4), 1.12, 1.82]]) { const h = hop(a, b), y = wav(x0) - h * 34, r = h > 0 ? (w - a) / (b - a) * 0.5 - 0.3 : Math.atan2(wav(x0 + 8) - wav(x0 - 8), 16); c.save(); c.translate(x0, y); c.rotate(r); v.pic('ride' + id, [-44, -16, 48, 12], q => (id ? VDP.tray(q) : VDP.sledge(q)), 0, -1, 0.56); v.hero(id, 0, -4, { face: 1, s: 0.92, mood: h > 0 ? 'joy' : 'happy', air: h > 0, shadow: false, vx: 0, hands: h > 0 ? [[-12, -30], [12, -31]] : [[-14, -16], [14, -18]] }); c.restore(); if (!h) this.own(v, k, () => { for (let i = 0; i < 4; i++) { const u = (t * 3 + i * 0.27) % 1, s = 6 * (1 - u); ctx.drawImage(VDF.clot(i % 3), (x0 - 16 - u * 20) / k - s, (y - 2 - Math.sin(u * 3.14) * 9 - i) / k - s, s * 2, s * 2); } }); }
    for (let i = 0; i < 9; i++) { const x = 190 + i * 62 - cam * 0.92; if (x < 172 || x > 345) continue; const y = f(x + cam) - 40 - 10 * Math.sin(i * 1.3); v.glow(x, y - 8, 12, '#ffe9a0', 0.35); v.pic('skyL' + i % 5, [-20, -87, 20, -27], q => VDP.skylamp(q, i % 5), x, y, 0.42); v.pic('stick' + i % 5, [-7, -30, 7, 4], q => VDP.stick(q, i), x, y, 0.42); v.game(() => VDP.flame(x, y - 10.5, 0.34, t + i)); }
    if (w > 0.2 && w < 1.2) v.label('Race you home!', 118, 40, 16, '#ffffff');
  },
});
