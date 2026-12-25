/* Pip & Bo - World page previews: World 25 Zombie Acres (25-1 Defend the Heart). See js/previews/preview-core.js.
   One evening on the farm: Pip hammers up the wall and Bo hangs a turret on it while the sun goes down. Night: they come
   from both sides; Bo's shotgun and the turret hold the right, a brute pounds the left wall, and the Heart's blast throws
   them all back. Everything is the level's own: the land and the yard (AV), blocks and heart (ZFT), the dead (ZFC), guns
   (ZFW), posed here by the clock. Game px (x, y) lie on the card at (160 + (x - 720) k, 150 + (y - 420) k). */
'use strict';

// On the menu a card's pictures are painted a few in each frame. Until all of a moment are there the card stands still and shows
// its last whole picture (first of all the wind pump's wheel turning in the dusk), never a farm without its ground or heart.
// (The same as pw39Whole of World 39.)
const pw25Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now();
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw25 || (v.pw25 = { lag: 0, at: -1, last: null, from: now, tries: 0 });
    if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
    // (a waiting card gets a longer turn each time: where drawing alone takes these 5 ms, nothing would ever be painted)
    const waits = h.at >= 0 || (!h.last && !h.done), u = mod(t - h.lag), full = waits && now > PV.until + 60;
    if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
    const was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; } // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas');
      if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else {
      const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#3b4468'); g.addColorStop(0.62, '#b5654a'); g.addColorStop(1, '#2a1f1e'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      c.translate(v.W / 2, v.H * 0.46); c.fillStyle = c.strokeStyle = '#1f1a1f'; c.lineWidth = 3; c.lineCap = 'round';
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 3, 0); c.lineTo(d * 20, v.H); c.stroke(); } c.rotate(now / 900);
      for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(-2, 9); c.lineTo(2, 9); c.lineTo(6.5, 33); c.lineTo(-6.5, 33); c.closePath(); c.fill(); } c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill();
    }
    c.restore();
  } }));
};

pw25Whole('Defend the Heart', {
  blurb: 'Chop, dig and build a fort before dark. Then hold off the zombies, wave after wave!',
  loop: 8, still: 4.55,
  draw(v, t) {
    const c = v.ctx, k = 0.56, X0 = 160 - 720 * k, Y0 = 150 - 420 * k, cl = v.clamp, S = (a, b) => { const u = cl((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, at = (x, y) => [X0 + x * k, Y0 + y * k];
    const night = S(2, 2.9) - S(7.5, 8), dusk = S(0.8, 2) - S(2.2, 3), day = t < 2.4, blast = t > 6.1 ? (t - 6.1) * 620 : 0;
    // the sky: the level's own colours, stars, the moon
    const sky = (name, a) => { if (a <= 0.01) return; const g = c.createLinearGradient(0, 0, 0, 140); ZFS.SKY[name].sky.forEach((q, i) => g.addColorStop([0, 0.36, 0.72, 1][i], q)); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-10, -10, 340, 200); c.globalAlpha = 1; };
    sky('gold', 1); sky('sunset', dusk); sky('night', night);
    if (night > 0.02) { c.fillStyle = '#e8eefc'; for (let i = 0; i < 30; i++) { c.globalAlpha = night * (0.35 + 0.6 * v.rand(i + 70)); v.circle(v.rand(i) * 320, v.rand(i + 40) * 78, 0.4 + v.rand(i + 9) * 0.6); c.fill(); } c.globalAlpha = night; v.glow(48, 30, 34, '#b8ccf0', 0.4); c.fillStyle = '#e6e4d2'; v.circle(48, 30, 9); c.fill(); c.fillStyle = 'rgba(150,152,160,0.5)'; for (const [x, y, r] of [[45, 28, 2.2], [51, 33, 2.8], [50, 26, 1.4]]) { v.circle(x, y, r); c.fill(); } c.globalAlpha = 1; }
    // a painting of the farm as it is by day, and the same in the dark laid over it
    const shade = fn => q => { fn(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(20,32,74,0.58)'; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalCompositeOperation = 'source-over'; };
    const both = (key, box, fn, x, y, o = {}) => { const g = w => v.game(() => { const u = Quill.pure, q = Quill.raw(w); Quill.pure = true; q.lineCap = q.lineJoin = 'round'; try { Quill.whole(() => fn(q)); } finally { Quill.pure = u; } }); v.pic(key, box, g, x, y, k, o); if (night > 0.02) v.pic(key + 'N', box, shade(g), x, y, k, Object.assign({}, o, { a: night })); };
    for (const L of AV.LAND) if (L.id !== 'range') both('land' + L.id, [-300, L.y0, 300, 34], q => { const a = Quill.air; Quill.air = L.air; try { L.paint(q); } finally { Quill.air = a; } }, 160, Y0 + (330 + 90 * L.up) * k);
    both('wheel', [-52, -52, 52, 52], q => AP.sails(q), ...at(...AV.PUMP), { rot: t * 0.7854 }); both('cock', [-30, -46, 30, 6], q => AP.cock(q), ...at(...AV.RIDGE));
    for (const q of AV.YARD) { const a = Math.max(424, q.x0), b = Math.min(1016, q.x1); if (b > a) both(q.id, [a, 40, b, 440], d => { const u = Quill.air; Quill.air = 0.1; try { q.paint(d); } finally { Quill.air = u; } }, X0, Y0); }
    if (night > 0.1) { v.glow(...at(720, 350), 42, '#ff9a3c', 0.5 * night); v.glow(...at(720, 236), 20, '#ffb050', 0.6 * night); }
    // the ground, cut open
    both('soil', [424, 398, 1016, 480], q => { q.fillStyle = ZFT.SOIL.col; q.fillRect(424, 421, 592, 60); const R = Brush.rng(4); for (let i = 0; i < 34; i++) QLand.stone(q, R(428, 1012), R(444, 478), R(3, 9), ['#8c8d88', '#8a7a66', '#7b8790'][i % 3], i + 2, ZFT.SOIL); QLand.strip(q, ZFT.SOIL, 424, 1016, 420, false, false); }, X0, Y0);
    both('stones', [596, 418, 844, 452], q => { let x = 600; for (const [i, w] of [44, 58, 40, 52, 46].entries()) { Quill.form(q, AP.poly(x + 1.4, 424, x + 5, 422, x + w - 4, 422.6, x + w - 1, 426, x + w - 1.2, 444, x + w - 5, 448, x + 4, 448, x + 1, 443), ['#79736a', '#6d6a66', '#807868', '#716c64', '#7b7469'][i], { w: 1.8, ink: '#1f1716', ang: 0.5 + i * 0.3, size: [6, 15], shade: 0.45, seed: i + 3 }); x += w; } }, X0, Y0);
    // the wall on the left goes up block by block, and its wood turns to stone; the one on the right stands
    const own = fn => v.game(() => { c.save(); c.translate(X0, Y0); c.scale(k, k); try { fn(); } finally { c.restore(); } }), hit = t > 3.9 && t < 6.1 ? Math.max(0, Math.sin((t - 3.9) * 7)) * 1.8 : 0, placed = t > 1.35 && t < 7.8;
    const block = (kind, x, y, from) => { if (t < from && t < 7.95) return; const q = 1 + 0.35 * Math.max(0, 1 - (t - from) * 6) * (from > 0 ? 1 : 0); c.save(); c.translate(x + 15, y + 15); c.scale(q, q); blitSprite(ZFT.icon(kind), -15, -15); c.restore(); };
    if (placed) both('foot', [-3, -3, 33, 33], q => AP.gunFoot(q, 0, -1), ...at(900, 330));
    own(() => {
      const st = { heart: 100, charge: t < 6.1 ? S(3.2, 5.8) * 24 : 0, blasts: 0, phase: 'wave', heartFlash: 0, overT: 0, wave: 3 }; ZFT.heart(st, t);
      c.save(); c.translate(hit, 0); for (let i = 0; i < 5; i++) { const from = i > 1 ? 0.4 + (i - 2) * 0.55 : 0; block(t > 1.7 + i * 0.09 && t < 7.8 && i < 3 ? 'stone' : 'wood', 560, 390 - i * 30, from); } c.restore();
      for (let i = 0; i < 5; i++) block(i < 2 ? 'metal' : 'stone', 870, 390 - i * 30, 0);
      if (placed) ZFT.head(c, 915, 342, night > 0.6 ? 0.5 : 0.1, (t * 2.2) % 1 < 0.2 && t > 3.3 && t < 6 ? 1 : 0, 0);
    });
    // Pip on the left with the hammer, then his pistol; Bo on the right carries the turret, then his shotgun
    const sw = day ? Math.max(0, Math.sin(t * 14)) : 0, [px, py] = at(day ? 612 : 622, 420), shot = [3.35, 4.1, 4.85, 5.5].map(q => (t > q ? Math.exp(-(t - q) * 9) : 0)).reduce((a, b) => Math.max(a, b), 0), set = t < 1.35, [bx, by] = at(set ? v.lerp(790, 838, S(0.2, 1.2)) : 838, 420);
    v.hero(0, px, py, { face: -1, s: 0.66, mood: blast ? 'joy' : day ? 'happy' : 'fierce', air: false, vx: 0, hands: [[-10, day ? -12 - sw * 5 : -11], [-14, -11]] });
    v.hero(1, bx, by, { face: 1, s: 0.66, mood: blast ? 'joy' : day ? 'happy' : 'fierce', air: false, pose: set ? 'carry' : '', hands: set ? null : [[12, -10], [9, -11]] });
    own(() => {
      const hold = (x, y, f, a, fn) => { c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(a); fn(); c.restore(); };
      if (day) hold(601, 404, -1, -0.9 + sw * 1.6, () => ZFW.art('hammer')); else hold(610, 409, -1, 0, () => ZFW.art('gun', 0, true));
      if (set) blitSprite(ZFT.icon('turret'), (bx - X0) / k - 15, 344 + Math.sin(t * 9)); else hold(850 - shot * 6, 408, 1, night > 0.6 ? -0.1 * shot : 0.2, () => { ZFW.art('gun', 2); if (shot > 0.6) ZFW.flare(28, -2.6, 0, 'pellet', shot); });
      // the dead: on the right they fall one after the other, on the left the brute pounds the wall, till the heart has had enough
      if (night > 0.3) {
        const one = (id, kind, look, x, die, o) => { const u = die === null ? 0 : Math.max(0, t - die); if (u > 1.2) return; const f = x < 720 ? 1 : -1; c.save(); if (u > 0) { c.globalAlpha = 1 - cl((u - 0.7) * 2, 0, 1); c.translate(-f * 130 * (1 - Math.exp(-u * 3)), -90 * u + 240 * u * u > 0 ? 0 : -90 * u + 240 * u * u); c.translate(x, 402); c.rotate(-f * Math.min(1.5, u * 4)); c.translate(-x, -402); } ZFC.draw(Object.assign({ kind, look, id, px: x, py: 420, face: f, t: t + id * 1.7, act: null, flash: u > 0 && u < 0.09 ? 1 : 0, rec: 0, max: 4, arm: 0, stagger: 0 }, o), t); c.restore(); };
        for (const [id, die, x1, kind, look] of [[0, 3.42, 944, 'walker', 0], [1, 4.18, 938, 'walker', 1], [2, 4.92, 942, 'bucket', 3], [3, 9, 960, 'walker', 4], [4, 9, 992, 'walker', 2]]) { const x = Math.max(x1 - (id > 2 ? 40 * S(4.6, 6) : 0), 1050 + id * 34 - (t - 2.6) * 74), gone = 6.1 + Math.abs(x - 720) / 620; one(id, kind, look, x, t > die ? die : t > gone ? gone : null, kind === 'bucket' ? { arm: 4 } : {}); }
        const x = Math.min(530, 380 + (t - 2.6) * 110), gone = 6.1 + 190 / 620; one(7, 'brute', 0, x, t > gone ? gone : null, x >= 530 ? { act: { type: 'dig', tx: 1, ty: 0, t: 0 }, cy: 0 } : {}); one(8, 'walker', 5, Math.min(484, 330 + (t - 2.6) * 80), t > gone + 0.06 ? gone + 0.06 : null, {});
      }
      for (let i = 0; i < 6; i++) { const u = (t - 3.4 - i * 0.45) / 0.16; if (u > 0 && u < 1 && t < 6) ZFE.streak(930 + u * 40, 350 + u * 40, 40, 40, 22, 3, '#f0bd5c'); }
      if (blast) { const q = cl(1 - blast / 900, 0, 1); for (const [w, col, a] of [[20, '#8d2f56', 0.7], [13, '#f08aa8', 0.9], [4, '#fff0ea', 1]]) { c.globalAlpha = a * q; c.strokeStyle = col; c.lineWidth = w * (0.4 + 0.6 * q); c.beginPath(); c.ellipse(720, 376, blast, blast * 0.62, 0, Math.PI, 0); c.stroke(); } c.globalAlpha = 1; }
    });
    v.glow(...at(720, 376), 46, '#ff6a9a', 0.2 + 0.24 * night); if (shot > 0.5 && !set) v.glow(...at(880, 402), 26, '#ffc870', 0.7 * shot);
    if (t > 1.7 && t < 2.5) v.label('Stone!', at(575, 0)[0], Y0 + 226 * k, 11, '#dfe2e4'); if (t > 6.1 && t < 7.1) v.label('Heart blast!', 160, 40, 17, '#ffd0dc'); if (t > 2.7 && t < 3.6) v.label('Wave 3', 160, 26, 14, '#ffe0a0');
  },
});
