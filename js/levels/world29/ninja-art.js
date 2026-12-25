/* Pip & Bo - World 29 Ninja Dojo: Pip and Bo as ninjas, live on the game's canvas. NJA is World 29's box of painters; the
   next two files fill it: ninja-pen.js the town, its gardens and castles, ninja-folk.js the people, animals and small things.

     NJA.hero(id, x, y, o)   ninja Pip and Bo: headband with long tails, sword in hand. Feet at x, y.
                             o { s, face, pose, hands [[x, y], [x, y]], sword (angle), len, mood, vx, vy, grounded, rot,
                             squash, tails 0..1, dizzy, item: 'star', bare (no headband), alpha }
     NJA.sil(key, col, paint)   a silhouette picture of what paint() draws at 110, 170 in a 220 x 200 box. Call it in
                             backdrop(), before anything else is on the canvas. */
'use strict';

const NJA = {
  hero(id, x, y, o = {}) {
    const s = o.s || 1.5, f = o.face || 1, t = G.clock, still = reduceMotion ? 0.3 : 1, sq = o.squash || 1, band = id ? '#cfe4ff' : '#ffd0b4', edge = id ? '#1f3f8a' : '#8a2f16';
    const p = Object.assign({}, G.players[id], { x: -PW / 2, y: -PH, sx: 2 - sq, sy: sq, vx: o.vx || 0, vy: o.vy || 0, grounded: o.grounded !== false, stun: o.dizzy ? 0.5 : 0, alive: true, face: f, pose: o.pose || null, hands: o.hands || null, mood: o.mood || null, gaze: o.gaze || null, blink: 0, stompSafe: 0 });
    ctx.save(); ctx.translate(x, y); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.scale(s, s); ctx.translate(0, -PH / 2); ctx.rotate(o.rot || 0); ctx.translate(0, PH / 2);
    const h = PH * sq, w = PW * (2 - sq), by = -h * 0.86 - HERO_LIMB * (p.grounded ? 1 : 0.8), kx = -f * (w / 2 + 1), wind = o.tails === undefined ? 0.35 : o.tails;
    ctx.lineCap = ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 2; k++) { ctx.strokeStyle = pass ? (k ? band : Brush.lite(band, 0.35)) : edge; ctx.beginPath(); ctx.moveTo(kx, by); for (let i = 1; i <= 6; i++) { const u = i / 6, q = Math.sin(t * (7 + wind * 7) - i * 0.95 + k * 1.7 + id) * (1.2 + 4 * wind) * u * still; ctx.lineTo(kx - f * i * (1.3 + 4.2 * wind) + (1 - wind) * q * 0.4, by + i * (4.4 - 3.8 * wind) + (k ? 3.4 : -2.4) * u + q); } ctx.lineWidth = pass ? 3.1 - k * 0.5 : 5.2; ctx.stroke(); }
    drawPlayer(p);
    if (!o.bare) { ctx.fillStyle = band; ctx.strokeStyle = edge; ctx.lineWidth = 1.6; rr(-w / 2 - 1.4, by - 2.6, w + 2.8, 5.2, 2.4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#dfe6f4'; rr(-5 + f * 2, by - 2, 10, 4, 1.4); ctx.fill(); ctx.strokeStyle = '#5a6284'; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = band; ctx.strokeStyle = edge; ctx.lineWidth = 1.6; circle(kx, by, 3); ctx.fill(); ctx.stroke(); }
    if (o.sword !== undefined && o.hands && o.hands[f > 0 ? 1 : 0]) { const q = o.hands[f > 0 ? 1 : 0]; NJA.sword(q[0], q[1] - HERO_LIMB, f > 0 ? o.sword : Math.PI - o.sword, o.len || 27, id, o.hot || 0); }
    if (o.item === 'star' && o.hands) { const q = o.hands[f > 0 ? 1 : 0]; NJA.star(q[0] + f * 3, q[1] - HERO_LIMB - 3, o.itemR || 6, t * (o.hot ? 16 : 2), id, o.hot || 0); }
    ctx.restore();
  },
  sil(key, col, paint) {
    const m = NJA._sil || (NJA._sil = {}), sc = canvas.width / W, w = Math.round(220 * sc), h = Math.round(200 * sc), q = m[key] && m[key].width === w ? m[key] : (m[key] = Object.assign(document.createElement('canvas'), { width: w, height: h })), c = q.getContext('2d');
    ctx.save(); ctx.setTransform(sc, 0, 0, sc, 0, 0); ctx.clearRect(0, 0, 224, 204); ctx.beginPath(); ctx.rect(0, 0, 220, 200); ctx.clip(); paint(110, 170); ctx.restore();
    c.globalCompositeOperation = 'copy'; c.drawImage(canvas, 0, 0, w, h, 0, 0, w, h); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; return q;
  },
};
