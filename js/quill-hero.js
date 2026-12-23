/* Pip & Bo - Quill's heroes: how the pen draws Pip and Bo in a hand-drawn level (js/quill.js; Dec 2026).

   js/hero.js decides how they stand, run, look and trail their sprout and ears; QHero paints the parts, and says nothing new
   about the rules or the hitbox. Pip has the skin of something pulled out of the ground: creases, freckles, a fibrous side.
   Bo is a small bear in thick fur. Both keep their shape and are the strongest colours in the picture.
   Body, ears, hands, feet and leaves are painted once into sharp little pictures, each in three takes: swapping the takes a
   few times a second makes the line live, as in a film drawn on paper (not with Reduce motion on). Eyes are drawn live. */
'use strict';

const QHero = {
  skin: [
    { hi: '#f7b46c', mid: '#e47a2e', lo: '#b4501f', edge: '#3d1a10', foot: '#7d3a1c', footHi: '#c4713a', lid: '#cf6a27', iris: '#6f3d18', leaf: '#6d9a45' },
    { hi: '#aec8ea', mid: '#5a8bd0', lo: '#355d9e', edge: '#141f3c', foot: '#2c4675', footHi: '#6b93cb', lid: '#4c7bbd', iris: '#2d4f86', belly: '#bed0e6' },
  ],
  take(id) { return reduceMotion ? 0 : Math.floor(G.clock * 6.5 + id * 1.3) % 3; },
  pic(key, w, h, ox, oy, paint) { return Quill.whole(() => artSprite('hero' + key, w, h, ox, oy, c => { c = Quill.raw(c); c.lineJoin = c.lineCap = 'round'; const u = Quill.pure; Quill.pure = true; paint(c); Quill.pure = u; }, 2.6)); },
  cloth(c) { if (c._c) return c; if (!this._cloth || this._cloth._c !== c) this._cloth = new QuillCtx(c, { quick: true }); return this._cloth; },
  shade(w) { ctx.fillStyle = 'rgba(30,20,26,0.16)'; ctx.beginPath(); ctx.ellipse(-1.5, 0.7, w * 0.86, 4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(30,20,26,0.4)'; ctx.beginPath(); ctx.ellipse(-1, 0.3, w * 0.55, 2.1, 0, 0, 6.3); ctx.fill(); },
  outline(g, w, h) { const x = w / 2, b = Math.min(1.1, w * 0.05); g.moveTo(0, -h); g.bezierCurveTo(x * 0.72, -h, x - 0.2, -h * 0.9, x - 0.1, -h * 0.62); g.bezierCurveTo(x + b * 0.4, -h * 0.4, x + b, -h * 0.02, x * 0.62, 0); g.lineTo(-x * 0.62, 0); g.bezierCurveTo(-x - b, -h * 0.02, -x - b * 0.4, -h * 0.4, -x + 0.1, -h * 0.62); g.bezierCurveTo(-x + 0.2, -h * 0.9, -x * 0.72, -h, 0, -h); g.closePath(); },
  // fur round a path: tufts that stick out of the edge, all combed the way `lean` says
  fur(c, P, col, ink, len, step, seed, lean = 0.5, lw = 0.75) {
    const R = Brush.rng(seed), T1 = [], I = []; for (const { q } of P.s) { const n = q.length / 2; let d = 0, next = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, dx = q[j * 2] - q[i * 2], dy = q[j * 2 + 1] - q[i * 2 + 1], l = Math.hypot(dx, dy); if (l < 1e-3) continue; while (next < d + l) { const u = (next - d) / l, x = q[i * 2] + dx * u, y = q[i * 2 + 1] + dy * u, nx = dy / l, ny = -dx / l, L = len * R(0.55, 1.2), ax = nx + R(-0.25, 0.25), ay = ny + lean, k = Math.hypot(ax, ay) || 1; T1.push([x, y, ax / k * L, ay / k * L, dx / l, dy / l]); next += step * R(0.7, 1.3); } d += l; } }
    c.fillStyle = col; c.beginPath(); for (const [x, y, ax, ay, tx, ty] of T1) { const w = step * 0.62; c.moveTo(x - tx * w, y - ty * w); c.quadraticCurveTo(x + ax * 0.5 - tx * w * 0.3, y + ay * 0.5 - ty * w * 0.3, x + ax, y + ay); c.quadraticCurveTo(x + ax * 0.4 + tx * w * 0.8, y + ay * 0.4 + ty * w * 0.8, x + tx * w, y + ty * w); I.push([x - tx * w * 0.8, y - ty * w * 0.8, x + ax * 0.55 - tx * w * 0.3, y + ay * 0.55 - ty * w * 0.3, x + ax, y + ay], [x + ax, y + ay, x + ax * 0.45 + tx * w * 0.7, y + ay * 0.45 + ty * w * 0.7, x + tx * w * 0.7, y + ty * w * 0.7]); } c.fill();
    Quill.lines(c, I, lw, ink, { smooth: true, seed, wob: 0, a: 0.1, b: 0.12 });
  },
  body(id, w, h) {
    const v = this.take(id), s = this.skin[id], sp = this.pic('Body' + id + v, 34, 36, 17, 32, c => {
      const P = Quill.path(g => this.outline(g, 22, 26)), R = Brush.rng(id * 40 + 7); // (the paint is the same in every take, only the line moves)
      Quill.fill(c, P, s.mid); c.save(); P.on(c); c.clip();
      const g = c.createLinearGradient(9, -25, -9, -2); g.addColorStop(0, s.hi); g.addColorStop(0.42, s.mid); g.addColorStop(1, s.lo); c.fillStyle = g; c.fillRect(-14, -28, 28, 30);
      if (id === 0) {
        Quill.dabs(c, [-12, -27, 24, 28], [s.hi, s.mid, s.lo, '#f09a48'], 46, { size: [4, 11], a: 0.36, ang: 1.45, turn: 0.35, seed: 4 });
        // creases that run in from the sides, like rings on a root
        const K = [], L = []; for (const [y, l, r] of [[-22.6, 5.5, 4.5], [-19.6, 3, 2.4], [-8.4, 3.6, 5], [-6.2, 6.4, 3.2], [-3.6, 4, 7], [-1.6, 6.5, 4]]) { const xx = 11.4 - Math.max(0, -y - 17) * 0.55; K.push([-xx, y - 0.6, -xx + l * 0.5, y + 0.5, -xx + l, y + 0.3], [xx, y - 0.8, xx - r * 0.5, y + 0.4, xx - r, y + 0.2]); L.push([-xx + 0.6, y + 0.9, -xx + l * 0.5, y + 1.5, -xx + l - 0.6, y + 1.3], [xx - 0.6, y + 0.7, xx - r * 0.5, y + 1.4, xx - r + 0.6, y + 1.2]); }
        Quill.lines(c, L, 0.6, rgbaOf(s.hi, 0.85), { smooth: true, wob: 0, a: 0.1, b: 0.5 }); Quill.lines(c, K, 0.85, rgbaOf(s.edge, 0.85), { smooth: true, seed: v + 1, wob: 0.12, a: 0, b: 0.75 });
        c.fillStyle = rgbaOf(s.edge, 0.5); c.beginPath(); for (const [x, y, r] of [[-7.4, -11.4, 0.4], [-6, -10.4, 0.32], [-8.2, -9.9, 0.3], [7.4, -11.2, 0.38], [8.6, -10.2, 0.32], [3.2, -4.4, 0.4], [-2.4, -2.4, 0.42], [-4.8, -23.4, 0.36], [5.4, -23.2, 0.34], [0.6, -5.6, 0.3]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill();
        c.fillStyle = 'rgba(255,240,205,0.55)'; c.beginPath(); c.ellipse(6.6, -22.4, 2.7, 0.95, 0.72, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(9, -18.8, 0.6, 1.5, 0.12, 0, 6.3); c.fill();
      } else {
        // coat: short hairs in rows, combed down and outward, a pale bib
        for (const [col, n, a0] of [[s.lo, 120, 0.7], [s.mid, 90, 0.8], [s.hi, 80, 0.75]]) { c.fillStyle = rgbaOf(col, a0); c.beginPath(); for (let i = 0; i < n; i++) { const x = R(-11, 11), y = R(-26, 0), lit = (x * 0.53 - (y + 13) * 0.6) / 10 + R(-0.5, 0.5); if (col === s.lo ? lit > 0.05 : col === s.hi ? lit < 0.15 : false) continue; QB.leafTo(c, x, y, R(1.8, 3.2), 1.57 - x * 0.05 + R(-0.2, 0.2), 0.24); } c.fill(); }
        c.fillStyle = rgbaOf(s.belly, 0.92); c.beginPath(); for (let i = 0; i < 90; i++) { const a = R(0, 6.28), q = Math.sqrt(R()), x = Math.cos(a) * q * 5.4 + 0.6, y = -4.6 + Math.sin(a) * q * 4.6; QB.leafTo(c, x, y - 1, R(1.8, 3), 1.57 - x * 0.09 + R(-0.2, 0.2), 0.3); } c.fill();
        const B = []; for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.32, x = Math.cos(a) * 5.9 + 0.6, y = -4.6 + Math.sin(a) * 4.4; B.push([x, y - 1, x + R(-0.5, 0.5), y + 1]); } Quill.lines(c, B, 0.55, rgbaOf(s.edge, 0.6), { wob: 0, seed: 2 }); const D = []; for (let i = 0; i < 26; i++) { const x = R(-10.6, 9.6), y = R(-24.5, -1); if (Math.abs(x) < 8.4 && y < -8 && y > -20) continue; D.push([x, y, x - x * 0.04, y + R(1.3, 2.4)]); } Quill.lines(c, D, 0.55, rgbaOf(s.edge, 0.55), { wob: 0, seed: v + 4 });
      }
      Quill.hatch(c, [-13, -27, 26, 28], { ang: -0.95, gap: 1.45, len: 4.6, w: 0.5, col: s.edge, a: 0.5, dens: (X, Y) => clamp((-X * 0.62 + (Y + 13) * 0.42) / 9 - 0.36, 0, 0.85), seed: 11 + v }); Quill.hatch(c, [-13, -9, 26, 10], { ang: 0.35, gap: 1.6, len: 3.6, w: 0.45, col: s.edge, a: 0.42, dens: (X, Y) => clamp((-X * 0.6 + (Y + 13) * 0.6) / 9 - 0.8, 0, 0.8), seed: 21 + v });
      c.restore(); if (id) this.fur(c, P, s.mid, s.edge, 2, 2.3, 31 + v, 0.75, 0.85); else Quill.ink(c, P, 1.45, s.edge, { seed: 3 + v * 7, wob: 0.22 });
    });
    ctx.save(); ctx.scale(w / 22, h / 26); blitSprite(sp, 0, 0); ctx.restore();
  },
  ear(s, sd) { const v = this.take(1); blitSprite(this.pic('Ear' + (sd > 0) + v, 18, 18, 9, 10, c => { const P = Quill.path(g => g.ellipse(0, -1.5, 5, 5, 0, 0, 6.3)), g = c.createLinearGradient(4, -6, -4, 3); g.addColorStop(0, s.hi); g.addColorStop(0.5, s.mid); g.addColorStop(1, s.lo); Quill.fill(c, P, g); this.fur(c, P, s.mid, s.edge, 1.3, 2, 5 + v + sd, 0.1, 0.8); c.fillStyle = g; P.on(c); c.fill(); const I = Quill.path(q => q.ellipse(sd * -0.3, -1.1, 2.9, 3.1, 0, 0, 6.3)); Quill.fill(c, I, '#8d6f86'); c.save(); I.on(c); c.clip(); c.fillStyle = 'rgba(38,22,44,0.45)'; c.beginPath(); c.arc(-1.4, 0.8, 2.8, 0, 6.3); c.fill(); c.restore(); Quill.lines(c, [[-2, 1.6, -1.2, -1.2], [-0.6, 2, -0.2, -0.8], [1, 1.9, 0.7, -1]], 0.5, rgbaOf('#d9c0cc', 0.8), { wob: 0 }); Quill.ink(c, I, 0.55, s.edge, { seed: 3 + v, wob: 0.1 }); }), 0, 0); },
  limb(x0, y0, x1, y1, s, w, end) {
    const id = s === this.skin[1] ? 1 : 0, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, bx = (x0 + x1) / 2 - dy / l * Math.min(2, l * 0.14) * Math.sign(x0 || 1), by = (y0 + y1) / 2 + Math.abs(dx) / l * Math.min(2, l * 0.14); ctx.lineCap = 'round';
    for (const [col, lw, o] of [[s.edge, w + 1.7, 0], [s.lo, w, 0], [s.mid, w * 0.5, -0.45]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0 + o); ctx.quadraticCurveTo(bx, by + o, x1, y1 + o); ctx.stroke(); }
    const v = this.take(id), sp = this.pic('Hand' + id + v, 14, 14, 7, 7, c => { const P = Quill.path(g => { g.moveTo(-2.6, -1.9); g.quadraticCurveTo(-0.6, -3.5, 1.6, -2.8); g.quadraticCurveTo(3.6, -2, 3.5, 0.2); g.quadraticCurveTo(3.4, 2.6, 1.2, 3); g.quadraticCurveTo(-1.6, 3.3, -2.8, 1.7); g.closePath(); }), T1 = Quill.path(g => { g.moveTo(-1.2, -2.2); g.quadraticCurveTo(-0.6, -4.6, 0.8, -4.3); g.quadraticCurveTo(1.7, -3.9, 0.9, -2.2); g.closePath(); }); const g = c.createLinearGradient(2, -3, -2, 3); g.addColorStop(0, s.hi); g.addColorStop(0.5, s.mid); g.addColorStop(1, s.lo); Quill.fill(c, T1, s.mid); Quill.ink(c, T1, 0.7, s.edge, { seed: v + 2, wob: 0 }); Quill.fill(c, P, g); if (id) this.fur(c, Quill.path(q => { q.moveTo(-2.8, 1.8); q.lineTo(-2.7, -1.9); }), s.mid, s.edge, 1.5, 1.2, 3 + v, 0.2, 0.55); Quill.ink(c, P, 0.95, s.edge, { seed: v + 5, wob: 0.1 }); Quill.lines(c, [[3.4, -0.9, 1.9, -0.8], [3.3, 0.7, 1.8, 0.7]], 0.6, s.edge, { a: 0, b: 0.6, wob: 0 }); });
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y1 - by, x1 - bx)); if (dx < 0) ctx.scale(1, -1); ctx.scale(end / 2.9, end / 2.9); blitSprite(sp, 0, 0); ctx.restore();
  },
  foot(x, y, rot, s, f) {
    const id = s === this.skin[1] ? 1 : 0, v = this.take(id), sp = this.pic('Foot' + id + v, 20, 14, 9, 9, c => {
      const P = Quill.path(g => { g.moveTo(-3.7, 0.2); g.quadraticCurveTo(-4.4, -4.7, -0.6, -4.9); g.quadraticCurveTo(2.2, -4.8, 4, -3.6); g.quadraticCurveTo(6.6, -2.6, 6, -0.6); g.quadraticCurveTo(5.8, 0.4, 4.4, 0.3); g.closePath(); }), g = c.createLinearGradient(3, -5, -2, 1); g.addColorStop(0, s.footHi); g.addColorStop(1, s.foot); Quill.fill(c, P, g); c.save(); P.on(c); c.clip(); Quill.hatch(c, [-5, -5, 12, 6], { ang: -0.9, gap: 1.2, len: 3, w: 0.45, col: s.edge, a: 0.55, dens: (X, Y) => clamp(0.55 - X * 0.12 + Y * 0.06, 0, 0.8), seed: 3 + v }); c.restore();
      if (id) this.fur(c, Quill.path(q => { q.moveTo(-0.6, -5); q.lineTo(-3.4, -3.6); }), s.footHi, s.edge, 1.6, 1.3, 2 + v, 0.6, 0.5); Quill.ink(c, P, 1.1, s.edge, { seed: 4 + v, wob: 0.12 }); Quill.lines(c, [[5.6, -2.2, 4, -1.7], [6, -0.9, 4.4, -0.7]], 0.65, s.edge, { a: 0, b: 0.6, wob: 0 });
    });
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(f < 0 ? -1 : 1, 1); blitSprite(sp, 0, 0); ctx.restore();
  },
  sprout(a, t, still) {
    ctx.lineCap = 'round'; for (const [col, w] of [['#22331c', 2.5], ['#6b8f42', 1.2]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0.6); ctx.quadraticCurveTo(-0.9, -4, 0.8, -7.2); ctx.stroke(); }
    const v = this.take(0); [[-0.42, 12, '#7ea548'], [-2.62, 8, '#5f8a3e']].forEach(([rot, l, col], i) => { const sp = this.pic('Leaf' + i + v, 20, 16, 3, 8, c => { const P = Quill.path(g => { g.moveTo(0, 0); g.bezierCurveTo(l * 0.2, -l * 0.42, l * 0.66, -l * 0.44, l, -l * 0.08); g.bezierCurveTo(l * 0.7, l * 0.24, l * 0.3, l * 0.3, 0, 0); }), ink = '#22331c'; Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); c.fillStyle = 'rgba(28,46,34,0.4)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(l, -l * 0.08); c.lineTo(l, l); c.lineTo(0, l); c.fill(); c.fillStyle = 'rgba(236,232,150,0.45)'; c.beginPath(); c.ellipse(l * 0.55, -l * 0.24, l * 0.3, l * 0.07, 0.1, 0, 6.3); c.fill(); const V = []; for (let k = 1; k < 5; k++) { const u = l * k / 5.4; V.push([u, -l * 0.02 * k / 3, u + l * 0.13, -l * 0.22], [u, -l * 0.02 * k / 3, u + l * 0.12, l * 0.14]); } Quill.lines(c, V, 0.45, rgbaOf(ink, 0.75), { wob: 0 }); c.restore(); Quill.line(c, [0, 0, l * 0.5, -l * 0.05, l * 0.92, -l * 0.08], 0.7, ink, { a: 0, b: 0.6, wob: 0 }); Quill.ink(c, P, 0.95, ink, { seed: 2 + v * 3, wob: 0.12 }); }); ctx.save(); ctx.translate(0.7, -7); ctx.rotate(rot + a.sway * 0.7 + Math.sin(t * 2.2) * 0.05 * still); blitSprite(sp, 0, 0); ctx.restore(); });
  },
  face(p, a, w, h, fs, st) {
    const t = G.clock, id = p.id, s = this.skin[id], c = ctx, mood = heroMood(p, a, st), [gx, gy] = heroGaze(p, a), lx = p.face * 2.6, ey = -h * 0.6 + clamp(p.vy / 300, -1.4, 1.4), wide = mood === 'scared' || mood === 'wow'; c.lineCap = 'round'; c.lineJoin = 'round';
    // a flush laid in with three strokes
    c.strokeStyle = id ? 'rgba(168,78,104,0.42)' : 'rgba(150,44,20,0.4)'; c.lineWidth = 0.6; c.beginPath(); for (const sd of [-1, 1]) for (let i = -1; i <= 1; i++) { const X = sd * 8 * w / 22 + lx * 0.55 + i * 1.35, Y = ey + 5.6; c.moveTo(X - 0.6, Y + 1); c.lineTo(X + 0.6, Y - 1); } c.stroke();
    if (st.stun) { c.strokeStyle = s.edge; c.lineWidth = 1.3; for (const ex of [-5, 5]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = i * 0.75 + t * 9, r = i * 0.25; c.lineTo(ex + lx * 0.6 + Math.cos(q) * r, ey + Math.sin(q) * r); } c.stroke(); } }
    else for (const sd of [-1, 1]) {
      const ex = sd * 4.5 * w / 22 + lx, rx = wide ? 3.6 : 3.35, ry = wide ? 4.5 : 3.95, lid = p.blink > 0 ? 1 : mood === 'sleepy' ? 0.55 : mood === 'fierce' ? 0.3 : wide ? 0 : mood === 'happy' ? 0.08 : 0.17, sl = mood === 'fierce' ? sd * 0.9 : mood === 'sad' ? -sd * 0.7 : -sd * 0.12;
      if (lid >= 1) { c.strokeStyle = s.edge; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex - 3.1, ey + 0.2); c.quadraticCurveTo(ex, ey + 2.1, ex + 3.1, ey + 0.2); c.stroke(); }
      else {
        c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 6.3); c.fillStyle = '#f6eeda'; c.fill(); c.clip(); const px = ex + gx * 1.25, py = ey + 0.5 + gy * 1.4, pr = wide ? 1.75 : 2.35;
        c.fillStyle = 'rgba(70,48,60,0.3)'; c.fillRect(ex - 5, ey - ry, 10, 1.7 + ry * 2 * lid); c.fillStyle = s.edge; c.beginPath(); c.arc(px, py, pr + 0.35, 0, 6.3); c.fill(); c.fillStyle = s.iris; c.beginPath(); c.arc(px, py, pr - 0.1, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,220,160,0.4)'; c.beginPath(); c.arc(px - 0.3, py + 0.75, pr * 0.6, 0, 6.3); c.fill(); c.fillStyle = '#150d10'; c.beginPath(); c.arc(px, py, pr * 0.58, 0, 6.3); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(px + 0.85, py - 0.95, 0.78, 0, 6.3); c.fill();
        const ly = ey - ry + ry * 2 * lid; if (lid > 0) { c.fillStyle = s.lid; c.beginPath(); c.moveTo(ex - 5, ey - ry - 2); c.lineTo(ex + 5, ey - ry - 2); c.lineTo(ex + 5, ly - sl); c.quadraticCurveTo(ex, ly - 0.9, ex - 5, ly + sl); c.closePath(); c.fill(); } c.restore();
        // the lid is a heavy line, the rest of the eye a thin one
        c.strokeStyle = rgbaOf(s.edge, 0.85); c.lineWidth = 0.65; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0.15, 3); c.stroke(); c.strokeStyle = s.edge; c.lineWidth = 1.35; c.beginPath(); if (lid > 0.02) { const k = Math.min(1, lid * 2), xw = rx * Math.sqrt(Math.max(0.1, 1 - (1 - k) * (1 - k))) + 0.5; c.moveTo(ex - xw, ly + sl * 0.7 + 0.5); c.quadraticCurveTo(ex, ly - 1.1, ex + xw, ly - sl * 0.7 + 0.5); } else c.ellipse(ex, ey, rx, ry, 0, 3.35, 6.07); c.stroke();
      }
      // brows say most of it
      const bx = ex + sd * 0.4, by = ey - ry - (wide ? 2.5 : mood === 'fierce' ? 0.5 : 1.35), k = mood === 'fierce' ? 1.7 : mood === 'sad' || mood === 'scared' ? -1.3 : id ? -0.15 : 0.25; c.strokeStyle = s.edge; c.lineWidth = id ? 1.35 : 1.2; c.beginPath(); c.moveTo(bx - sd * 2.7, by + k); c.quadraticCurveTo(bx, by - 0.9, bx + sd * 2.8, by - k * 0.45 + 0.5); c.stroke();
    }
    const mx = lx * 1.05, my = ey + 7; if (id) { c.fillStyle = '#1b1a28'; c.beginPath(); c.moveTo(mx - 1.75, my - 3.3); c.quadraticCurveTo(mx, my - 4.2, mx + 1.75, my - 3.3); c.quadraticCurveTo(mx + 1.2, my - 1.7, mx, my - 1.55); c.quadraticCurveTo(mx - 1.2, my - 1.7, mx - 1.75, my - 3.3); c.fill(); c.fillStyle = 'rgba(230,238,250,0.75)'; c.beginPath(); c.ellipse(mx + 0.5, my - 3.15, 0.6, 0.3, 0.1, 0, 6.3); c.fill(); }
    c.strokeStyle = s.edge; c.lineWidth = 1.15; c.beginPath(); if (mood === 'happy') { c.moveTo(mx - 3.2, my - 0.5); c.quadraticCurveTo(mx, my + 0.5, mx + 3.4, my - 0.8); c.quadraticCurveTo(mx + 1.6, my + 3.8, mx - 0.4, my + 3.1); c.quadraticCurveTo(mx - 2.4, my + 2.3, mx - 3.2, my - 0.5); c.closePath(); c.fillStyle = '#4c1620'; c.fill(); c.stroke(); c.fillStyle = '#c4626a'; c.beginPath(); c.ellipse(mx + 0.2, my + 2.1, 1.3, 0.7, 0, 0, 6.3); c.fill(); c.fillStyle = '#f3e9d4'; c.beginPath(); c.moveTo(mx - 2.2, my + 0.1); c.quadraticCurveTo(mx, my + 0.9, mx + 2.4, my - 0.1); c.lineTo(mx + 2, my + 0.7); c.quadraticCurveTo(mx, my + 1.5, mx - 1.8, my + 0.8); c.closePath(); c.fill(); }
    else if (wide) { c.ellipse(mx, my + 1, mood === 'scared' ? 1.9 : 1.45, mood === 'scared' ? 2.4 : 1.7, 0, 0, 6.3); c.fillStyle = '#4c1620'; c.fill(); c.stroke(); } else if (st.stun) { for (let i = 0; i <= 4; i++) c.lineTo(mx - 3 + i * 1.5, my + 0.6 + (i % 2 ? -0.9 : 0.9)); c.stroke(); }
    else if (mood === 'fierce') { c.moveTo(mx - 2.6, my + 1); c.quadraticCurveTo(mx, my + 0.1, mx + 2.6, my + 0.5); c.stroke(); } else if (mood === 'sad') { c.moveTo(mx - 2.3, my + 1.4); c.quadraticCurveTo(mx, my - 0.8, mx + 2.3, my + 1.4); c.stroke(); }
    else { const o = fs || 1; c.moveTo(mx - o * 2.3, my + 0.3); c.quadraticCurveTo(mx + o * 0.4, my + 1.5, mx + o * 2.7, my - 0.5); c.moveTo(mx + o * 2.4, my - 1); c.lineTo(mx + o * 3, my - 0.1); c.stroke(); }
  },
};
