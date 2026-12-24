/* Pip & Bo - 6-1 Monster Feeding: the four monsters, drawn by hand (Dec 2026) with js/levels/world6/yard-pen.js.
     BEAST.munch / slurp / cinder / grum(m, st, t)   a monster of st.mon, at m.x: it breathes, looks at food, chews, stamps
     BEAST.mood(m, t)   its face just now: lid, brow, smile        BEAST.gaze(m, st, x, y)   where it looks
     BEAST.flame(x, y, h, t)   a live fire      BEAST.steam   what comes out of the ears of a cross one */
'use strict';

const BEAST = {
  // where they look: the nearest food in the air, else a full tray, else a hero
  gaze(m, st, x, y) { let b = null, bd = 520; for (const f of st.foods) { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; b = f; } } if (!b) for (const h of st.hero) { const p = G.players[h.k]; if (p.hide) continue; const d = Math.hypot(feedCx(p) - x, p.y - y) - h.tray.length * 90; if (d < bd + 900 && (!b || d < b.d)) b = { x: feedCx(p), y: p.y - 20, d }; } if (!b) return [0, 0]; const a = Math.atan2(b.y - y, b.x - x); return [Math.cos(a), Math.sin(a)]; },
  // moods for the face: lid, brow, smile
  mood(m, t) { const g = m.grump / 100, blink = (t * 0.27 + m.seed * 0.37) % 1 > 0.965 ? 1 : 0; if (m.tan > 0) return { lid: 0.14, brow: 1, smile: -0.6 }; if (m.happy > 0) return { lid: 1, brow: -0.2, smile: 1 }; if (m.yuck > 0) return { lid: 0.42, brow: -0.8, smile: -0.9 }; return { lid: Math.max(blink, 0.16 + g * 0.2), brow: -0.1 + g * 1.05, smile: 0.5 - g * 1.2 }; },
  puff(k) { return YP.sp('puff' + k, [-20, -18, 20, 16], c => { const P = YP.form(c, [[-14, 8], [-20, 2, -13, -3], [-14, -12, -4, -11], [2, -17, 7, -9], [16, -10, 14, -1], [20, 6, 12, 9], [6, 14, 0, 9], [-8, 14, -14, 8]], '#e6dccd', { seed: k + 2, w: 1.4, size: [3, 9], cross: false }); Quill.lines(c, [[-8, 2, -4, -4, 1, -2, 0, 3], [4, 5, 9, 4, 9, -1]], 1, 'rgba(60,46,54,0.6)', { smooth: true }); return P; }); },
  steam(m, t, pts) { if (m.grump < 60 && !(m.tan > 0)) return; const k = m.tan > 0 ? 1 : (m.grump - 60) / 40; for (const [x, y, d] of pts) for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3) % 1; ctx.globalAlpha = 0.85 * k * (1 - u) * Math.min(1, u * 6); YP.put(this.puff(i), x + d * u * 40, y - u * 20, u * d, 0.35 + u * 0.7); } ctx.globalAlpha = 1; },
  // a flame: four tongues inside each other, the outer one with a pen line
  flame(x, y, h, t, a = 1) {
    this._flame(ctx, x, y, h, t, a);
  },
  _flame(ctx, x, y, h, t, a) {
    ctx.save(); for (const [k, col] of [[1, '#b8381c'], [0.8, '#dc6a26'], [0.55, '#f0a83c'], [0.3, '#fbe6a4']]) { const H2 = h * k, w = H2 * 0.4, s = Math.sin(t * 11 + x) * H2 * 0.14, s2 = Math.sin(t * 17 + x * 2) * H2 * 0.09; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + H2 * 0.08); ctx.bezierCurveTo(x - w * 1.35, y, x - w * 0.95 + s2, y - H2 * 0.42, x - w * 0.42 + s, y - H2 * 0.78); ctx.quadraticCurveTo(x - w * 0.2 + s * 0.4, y - H2 * 0.58, x + s * 0.6, y - H2 * 0.6); ctx.quadraticCurveTo(x + w * 0.24 + s, y - H2 * 0.8, x + s * 1.3 + w * 0.2, y - H2); ctx.bezierCurveTo(x + w * 0.9 + s, y - H2 * 0.62, x + w * 1.5, y - H2 * 0.16, x, y + H2 * 0.08); ctx.fill(); if (k === 1 && h > 13) { ctx.strokeStyle = 'rgba(60,18,16,0.8)'; ctx.lineWidth = clamp(h * 0.04, 0.8, 1.8); ctx.lineJoin = 'round'; ctx.stroke(); } } ctx.restore();
  },
  look(m, st, x, y) { return m.gz || this.gaze(m, st, x, y); },

  // ---------- Munch: a shaggy old wood beast, plum-coloured, with ram's horns
  MU: ['#251a30', '#3d2c4c', '#56406c', '#725888', '#9176a4', '#b59cbf', '#d9c6d4'], MB: ['#4a3746', '#6d5664', '#94798a', '#b89ca4', '#d3bdba', '#e8d8cc', '#f4eadc'],
  munch(m, st, t) { YP.live(() => this._munch(m, st, t)); },
  munchArm(part) {
    return YP.sp('muarm' + part, part ? [-34, -22, 34, 84] : [-32, -28, 32, 74], c => {
      if (part) { for (const [x, a] of [[-15, 1.95], [-4, 1.7], [8, 1.45], [18, 1.1]]) YP.claw(c, x, 58, 20, a, 9); YP.pelt(c, [[0, 2, 17, 0], [1, 24, 18, 1], [1, 46, 21, 2]], [-34, -22, 68, 96], this.MU, { l: 12, seed: 6, dir: (x, y) => 1.57 - x * 0.012 }); }
      else YP.pelt(c, [[0, 2, 24, 0], [0, 26, 21, 0], [0, 48, 18, 0]], [-34, -28, 68, 100], this.MU, { l: 13, seed: 5 });
    });
  },
  _munch(m, st, t) {
    const full = m.eaten / m.need, S = 1 + full * 0.14, chew = m.chew > 0 ? Math.sin(st.clock * 36) * 0.04 : 0, br = Math.sin(t * 2) * 0.016 + chew * 0.5, ang = m.tan > 0 ? Math.sin(t * 50) * 0.02 : 0, hop = m.tan > 0.9 ? Math.abs(Math.sin((m.tan - 1.1) * 9)) * 34 : m.hop || 0, q = this.mood(m, t), g = this.look(m, st, m.x - 40, 610);
    ctx.save(); ctx.translate(m.x, m.y || 720); YP.shadow(0, 2, 112 * S, 0.42 - hop * 0.005); ctx.translate(0, -hop); ctx.rotate(ang + (m.lean || 0)); ctx.scale(S * (1 - br), S * (1 + br));
    YP.put(YP.sp('mutail', [-24, -56, 78, 30], c => YP.pelt(c, [[0, 0, 17, 0], [20, -8, 20, 1], [42, -18, 18, 2], [58, -28, 11, 3]], [-24, -56, 102, 86], this.MU, { l: 14, seed: 8, dir: () => -0.35 })), 78, -22, Math.sin(t * (m.happy > 0 ? 14 : 3)) * 0.16);
    // the body, an arm on each side of it, the head over all
    const up = m.tan > 0 ? 1 : m.happy > 0 ? 0.85 : m.open > 0.5 ? 0.4 : 0, w = Math.sin(t * (up ? 13 : 2)) * (up ? 9 : 2), arm = s => { const x0 = s * 66, y0 = -122, x1 = s * (104 - up * 4) + (m.push ? 40 : 0), y1 = y0 + 78 - up * 142 + w * s, b = YP.bend(x0, y0, x1, y1, 48, 56, -s); YP.put(this.munchArm(0), x0, y0, b.a); YP.put(this.munchArm(1), b.x, b.y, b.b, s, 1); };
    blitSprite(YP.sp('mubody', [-128, -190, 128, 22], c => {
      YP.pelt(c, [[0, -78, 82, 0], [0, -128, 60, -6], [-52, -34, 40, 12], [56, -34, 40, 12]], [-128, -196, 256, 216], this.MU, { l: 17, seed: 11, ramp2: this.MB, where: (x, y) => clamp(1.7 - Math.hypot((x + 10) / 46, (y + 66) / 52) * 1.5, 0, 1) });
      for (const s of [-1, 1]) { const X = s * 56 - 6; for (const d of [-26, -9, 9, 24]) YP.claw(c, X + d, -5, 19, 1.9 - (d + 26) * 0.006, 11); YP.pelt(c, [[X, -18, 21, 0], [X - 19, -13, 15, 1], [X + 18, -13, 15, 1]], [X - 44, -48, 88, 56], this.MU, { l: 11, seed: 12 + s, big: 0.5 }); }
    }), 0, 0);
    arm(1); arm(-1);
    // the head: he looks down the road, to the left
    const nod = Math.sin(t * 2 + 0.7) * 1.6 + chew * 40; ctx.save(); ctx.translate(-14, -152 + nod); ctx.rotate(g[0] * 0.02 + g[1] * -0.03 + Math.sin(t * 1.3) * 0.012);
    blitSprite(YP.sp('muhead', [-124, -116, 124, 104], c => {
      YP.horn(c, [[34, -44], [52, -104], [112, -84], [96, -36]], 30, 4, '#b8a17c', 3, 0.55); YP.horn(c, [[-34, -46], [-48, -104], [-112, -86], [-98, -40]], 30, 4, '#a8916e', 4, 0.55);
      for (const s of [-1, 1]) YP.pelt(c, [[s * 58, -22, 15, 0], [s * 74, -14, 14, 1], [s * 90, -2, 10, 2]], [s > 0 ? 34 : -112, -46, 78, 70], this.MU, { l: 12, seed: 21 + s, dir: () => (s > 0 ? 0.6 : 2.54) });
      YP.pelt(c, [[4, -8, 62, 0], [-24, -28, 38, 6], [26, -30, 38, 6], [-54, 24, 30, 8], [46, 26, 32, 8]], [-104, -86, 206, 170], this.MU, { l: 14, seed: 22, dir: (x, y) => (y < -18 ? Math.atan2(y + 6, x * 1.5) * 0.35 + 1.57 * 0.65 + (x > 0 ? 0 : 0.25) : 1.57 - clamp(x / 80, -1, 1) * 0.6) });
      YP.pelt(c, [[-34, 34, 30, 0], [12, 34, 32, 0], [-10, 56, 36, 2]], [-84, 0, 150, 104], this.MB, { l: 10, seed: 23, mean: 40, dir: (x, y) => 1.57 - clamp((x + 10) / 40, -1.1, 1.1) * 0.9 });
      // sockets, and a leathery nose
      for (const [x, y, r] of [[-36, 2, 24], [18, -3, 28]]) { const gr = c.createRadialGradient(x, y, r * 0.6, x, y, r * 1.25); gr.addColorStop(0, 'rgba(30,18,36,0.75)'); gr.addColorStop(1, 'rgba(30,18,36,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = gr; c.fillRect(x - 40, y - 40, 80, 80); c.globalCompositeOperation = 'source-over'; }
      const N = YP.form(c, [[-32, 18], [-34, 8, -12, 8], [10, 8, 10, 18], [8, 31, -4, 32], [-12, 28, -20, 32], [-32, 30, -32, 18]], '#4c3440', { seed: 5, w: 2, size: [5, 14] }); c.save(); N.on(c); c.clip(); YP.e(c, -22, 24, 4.6, 3.4, '#1a1016', 0.5); YP.e(c, -1, 24, 4.6, 3.4, '#1a1016', -0.5); YP.e(c, -4, 12.4, 7, 2.2, 'rgba(255,236,220,0.5)', 0.1); c.restore(); Quill.lines(c, [[-11, 31, -12, 38, -12, 44]], 1.8, YP.ink, { smooth: true });
    }), 0, 0);
    const o = { skin: '#6a5080', iris: '#c08a34' }; YP.eye(-36, 3, 18, g, q.lid, q.brow, 1, o); YP.eye(18, -2, 22, g, q.lid, q.brow, -1, o);
    for (const [x, y, r, s] of [[-36, 2, 18, 1], [18, -3, 22, -1]]) YP.put(YP.sp('mubrow' + r, [-36, -22, 36, 18], c => YP.pelt(c, [[-14, 0, 8, 0], [0, -2, 9, 0], [14, 0, 8, 0]], [-36, -22, 72, 40], this.MU.slice(0, 5), { l: 13, seed: r, dir: x2 => (s > 0 ? 2.5 : 0.6) + x2 * 0.006 })), x, y - r - 3 + (q.lid > 0.9 ? -4 : q.brow * 5), s * q.brow * 0.34);
    ctx.save(); ctx.translate(-12, 50); YP.maw('mu', 40, m.open, q.smile, { lip: '#6d4a5a', teeth: [[-0.62, 12], [0.6, 14], [-0.2, 8], [0.18, 8], [-0.78, 15, 1], [0.76, 17, 1]], tall: 0.92 }); ctx.restore(); ctx.restore();
    this.steam(m, t, [[-104, -160, -1], [84, -168, 1]]); ctx.restore();
  },
};

// ---------- Slurp: an old lake serpent, scaled, with fins like leather
Object.assign(BEAST, {
  SL: ['#12262a', '#1e3f43', '#2f5f5c', '#4a8273', '#74a688', '#a5c69c', '#dbe3b6'], SB: ['#5c4a3a', '#86704f', '#ad966a', '#cdb888', '#e2d2a4', '#efe5c2', '#f8f1da'], FIN: '#a85a36',
  // a fin: leather between bony rays. pts = the tips of its rays, from its root 0, 0
  fin(key, L, col = this.FIN) { const xs = L.map(p => p[0]), ys = L.map(p => p[1]); return YP.sp('fin' + key, [Math.min(-8, ...xs) - 8, Math.min(-8, ...ys) - 8, Math.max(8, ...xs) + 8, Math.max(8, ...ys) + 8], c => this.finOn(c, 0, 0, L, col)); },
  finOn(c, x, y, L, col = this.FIN) {
    c.save(); c.translate(x, y);
    const n = L.length, P = Quill.path(g => { g.moveTo(0, 0); g.quadraticCurveTo(L[0][0] * 0.5 - L[0][1] * 0.06, L[0][1] * 0.5 + L[0][0] * 0.06, L[0][0], L[0][1]); for (let i = 1; i < n; i++) { const a = L[i - 1], b = L[i]; g.quadraticCurveTo((a[0] + b[0]) * 0.36, (a[1] + b[1]) * 0.36, b[0], b[1]); } g.closePath(); }); YP.form(c, P, col, { seed: n, w: 1.6, size: [6, 18], a: 0.5, k: 0.6 });
    c.save(); P.on(c); c.clip(); const V = []; for (let i = 1; i < n; i++) for (const u of [0.3, 0.6]) { const a = L[i - 1], b = L[i]; V.push([a[0] * 0.3 + b[0] * 0.05, a[1] * 0.3 + b[1] * 0.05, (a[0] * (1 - u) + b[0] * u) * 0.8, (a[1] * (1 - u) + b[1] * u) * 0.8]); } Quill.lines(c, V, 0.8, rgbaOf(YP.ink, 0.45), { wob: 0.4, seed: 5 }); c.restore();
    Quill.lines(c, L.map(p => [0, 0, p[0] * 0.5 - p[1] * 0.03, p[1] * 0.5 + p[0] * 0.03, p[0], p[1]]), 3.6, qMix(col, YP.ink, 0.55), { smooth: true, a: 0, b: 0.6, wob: 0 }); Quill.lines(c, L.map(p => [0, -0.8, p[0] * 0.5 - p[1] * 0.03 + 0.6, p[1] * 0.5 + p[0] * 0.03 - 0.8, p[0] * 0.92, p[1] * 0.92]), 1.2, qMix(col, '#ffe3b0', 0.45), { smooth: true, a: 0, b: 0.6, wob: 0 });
    c.restore();
  },
  // one ring of the neck, its belly to the left, w thick
  slRing(w, k) { return YP.sp('slring' + w + '|' + k, [-w / 2 - 6, -20, w / 2 + 22, 24], c => {
    const h = 26; if (k) { const F = YP.path([[w * 0.36, -12], [w * 0.5 + 10, -14, w * 0.5 + 17, -7], [w * 0.5 + 6, 0, w * 0.4, 12]]); YP.form(c, F, this.FIN, { seed: 3, w: 1.4, size: [4, 10] }); Quill.lines(c, [[w * 0.44, 0, w * 0.5 + 12, -7]], 1, rgbaOf(YP.ink, 0.6)); }
    c = Quill.cut(c, YP.path([[-w * 0.5, -12], [0, -17, w * 0.5, -12], [w * 0.54, 0, w * 0.5, 13], [0, 21, -w * 0.5, 13], [-w * 0.54, 0, -w * 0.5, -12]])); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); [[0, this.SL[0]], [0.3, this.SL[1]], [0.52, this.SL[3]], [0.78, this.SL[4]], [0.93, this.SL[5]], [1, this.SL[3]]].forEach(([u, q]) => g.addColorStop(u, q)); c.fillStyle = g; c.fillRect(-w, -30, w * 2, 60);
    const S = [], HI = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const x = -w * 0.12 + (i + (j + k & 1) * 0.5) * w * 0.095, y = -14 + j * 10.5, r = w * 0.062; S.push([x - r, y - 2, x - r * 0.8, y + 5, x, y + 8, x + r * 0.8, y + 5, x + r, y - 2]); if (x > 0) HI.push([x - r * 0.2, y + 4, x + r * 0.5, y + 2]); } Quill.lines(c, S, 0.95, rgbaOf(YP.ink, 0.62), { smooth: true, wob: 0 }); Quill.lines(c, HI, 1.4, rgbaOf(this.SL[6], 0.5), { wob: 0 });
    // the belly: broad plates, lying over each other
    const B = YP.path([[-w * 0.56, -20], [-w * 0.1, -20], [-w * 0.02, 0, -w * 0.12, 24], [-w * 0.56, 24]]), gb = c.createLinearGradient(-w * 0.5, 0, 0, 0); gb.addColorStop(0, this.SB[1]); gb.addColorStop(0.55, this.SB[3]); gb.addColorStop(1, this.SB[2]); Quill.fill(c, B, gb); Quill.ink(c, B, 1.3, YP.ink, { seed: 4 }); Quill.lines(c, [[-w * 0.5, 9, -w * 0.3, 14, -w * 0.08, 9], [-w * 0.5, -4, -w * 0.3, 1, -w * 0.07, -4]], 1.5, rgbaOf(YP.ink, 0.8), { smooth: true }); Quill.lines(c, [[-w * 0.44, 6, -w * 0.3, 10, -w * 0.12, 6], [-w * 0.44, -7, -w * 0.3, -3, -w * 0.1, -7]], 1.5, rgbaOf(this.SB[6], 0.6), { smooth: true });
    Quill.hatch(c, [-w / 2, -20, w, 44], { ang: -0.6, gap: 4, len: 12, w: 0.9, col: YP.ink, a: 0.4, dens: x => clamp((-x / w - 0.16) * 2, 0, 0.7), seed: 6 }); c = Quill.glue(c); Quill.lines(c, [[-w * 0.5, -12, -w * 0.525, 0, -w * 0.5, 13], [w * 0.5, -12, w * 0.525, 0, w * 0.5, 13]], 2, YP.ink, { smooth: true, a: 0, b: 0, wob: 0.1 }); return h;
  }); },
  slHump(r, k = 0) { return YP.sp('slhump' + r + '|' + k, [-r - 26, -r - 40, r + 26, 14], c => {
    for (let i = -3; i <= 3; i++) { const a = -1.57 + i * 0.36, x = Math.cos(a) * r * 0.94, y = Math.sin(a) * r * 0.94, l = r * (0.42 - Math.abs(i) * 0.04), F = YP.path([[x - Math.sin(a) * -l * 0.42, y + Math.cos(a) * -l * 0.42], [x + Math.cos(a) * l * 0.7, y + Math.sin(a) * l * 0.7, x + Math.cos(a + 0.42) * l, y + Math.sin(a + 0.42) * l], [x + Math.cos(a) * l * 0.2, y + Math.sin(a) * l * 0.2, x - Math.sin(a) * l * 0.42, y + Math.cos(a) * l * 0.42]]); YP.form(c, F, this.FIN, { seed: i + 5, w: 1.4, size: [4, 9] }); }
    c.save(); c.beginPath(); c.rect(-r - 30, -r - 44, r * 2 + 60, r + 50); c.clip(); YP.hide(c, [[0, 0, r, 0]], [-r - 4, -r - 4, r * 2 + 8, r + 12], this.SL, { s: clamp(r * 0.19, 7, 11), seed: r, mean: r, dir: (x, y) => Math.atan2(y, x) + 1.57 }); c.restore();
  }); },
  slHead() { return YP.sp('slhead', [-124, -104, 118, 84], c => {
    // fins of leather behind the cheeks, horns, the skull, the long lip
    this.finOn(c, 54, -14, [[30, -50], [52, -30], [58, -4], [46, 20], [26, 34]]);
    YP.horn(c, [[20, -46], [28, -74], [62, -92], [88, -80]], 17, 3, '#c0a77c', 5, 0.6); YP.horn(c, [[-14, -48], [-14, -72], [6, -92], [32, -94]], 14, 3, '#a8916c', 6, 0.6);
    YP.hide(c, [[14, -24, 46, 0], [40, -10, 34, 0], [-30, -8, 38, 8], [-66, 2, 27, 10], [2, 10, 34, 4]], [-98, -76, 176, 126], this.SL, { s: 9, seed: 31, dir: (x, y) => Math.atan2(y + 10, x + 90) * 0.5 + 0.2 });
    // the jowl, pale and wrinkled
    c = Quill.cut(c, YP.path([[-92, 6], [-60, 20, -20, 16], [30, 14, 58, 2], [66, 34, 30, 44], [-20, 58, -70, 38], [-96, 28, -92, 6]])); YP.hide(c, [[-52, 18, 34, 0], [-4, 20, 36, 0], [34, 12, 30, 0]], [-98, -10, 170, 70], this.SB, { s: 8, seed: 33 }); c = Quill.glue(c); Quill.line(c, [-92, 6, -60, 19, -20, 15, 30, 13, 58, 2], 1.8, YP.ink, { smooth: true, seed: 4 });
    for (const x of [-80, -66]) { YP.e(c, x, -8, 5, 3.6, '#0f1a1c', 0.5); Quill.lines(c, [[x - 6, -9, x - 2, -13.4, x + 5, -9]], 1.6, YP.ink, { smooth: true }); } for (const [x, y] of [[-26, -22], [22, -24]]) { const g = c.createRadialGradient(x, y, 10, x, y, 32); g.addColorStop(0, 'rgba(14,28,32,0.8)'); g.addColorStop(1, 'rgba(14,28,32,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(x - 34, y - 34, 68, 68); c.globalCompositeOperation = 'source-over'; }
    Quill.lines(c, [[60, -36, 66, -24, 60, -10], [68, -34, 75, -22, 68, -8]], 1.4, rgbaOf(YP.ink, 0.7), { smooth: true });
  }); },
  slurp(m, st, t) { if (m.up >= 0.02) YP.live(() => this._slurp(m, st, t)); },
  _slurp(m, st, t) {
    const X = m.x, W0 = 768, u = m.up, k = this.look(m, st, X, 620), q = this.mood(m, t), sw = Math.sin(t * 1.4) * 7, hy = 634 + (1 - u) * 190 + Math.sin(t * 2.1) * 4 + (m.tan > 0 ? Math.sin(t * 44) * 5 : 0), fat = 1 + m.eaten / m.need * 0.3;
    ctx.save(); ctx.beginPath(); ctx.rect(X - 420, -200, 900, W0 + 214); ctx.clip();
    // humps and tail behind him
    if (!m.bridge) {
      ctx.save(); ctx.translate(X + 246, W0 + 12 + (1 - u) * 120); ctx.rotate(Math.sin(t * 2) * 0.2 + 0.1); blitSprite(YP.sp('sltail', [-30, -96, 62, 34], c => { YP.hide(c, [[0, 14, 13, 0], [2, -2, 11.6, 0], [4, -17, 10, 0], [6, -31, 8.4, 0], [8, -43, 7, 0]], [-16, -56, 40, 84], this.SL, { s: 6, seed: 4, mean: 12 }); this.finOn(c, 8, -44, [[-22, -26], [-4, -44], [20, -42], [38, -22]]); }), 0, 0); ctx.restore();
      for (const [d, r, h] of [[176, 40, 2 + Math.sin(t * 1.7 + 1.2) * 5], [98, 54, 4 + Math.sin(t * 1.7) * 5]]) YP.put(this.slHump(r), X + d, W0 + 22 + (1 - u) * 120 - h);
    }
    // the neck: ring over ring, as thick as he is full
    const bx = X + 34, by = W0 + 60, hx = X - 4 + sw, w = 60, Q = [[bx, by], [bx + 46, by - 74], [hx + 52, hy + 92], [hx + 12, hy + 14]], at = v => { const a = 1 - v; return [0, 1].map(j => a * a * a * Q[0][j] + 3 * a * a * v * Q[1][j] + 3 * a * v * v * Q[2][j] + v * v * v * Q[3][j]); }, N = 13; for (let i = 0; i <= N; i++) { const v = i / N, [x, y] = at(v), [x2, y2] = at(Math.min(1, v + 0.02)), [x3, y3] = at(Math.max(0, v - 0.02)), f = (1.02 - v * 0.2) * fat * (m.chew > 0 ? 1 + 0.1 * Math.max(0, Math.sin(st.clock * 9 - i * 0.7)) : 1); YP.put(this.slRing(w, i & 1), x, y, Math.atan2(y2 - y3, x2 - x3) + 1.57, f, 1); }
    // the head
    ctx.translate(hx, hy); ctx.rotate((m.tan > 0 ? -0.1 : 0) + Math.sin(t * 1.4 + 0.6) * 0.04 + (m.chew > 0 ? Math.sin(st.clock * 32) * 0.03 : 0)); blitSprite(this.slHead(), 0, 0);
    // feelers that sway like weed
    for (const [x, y, l, s] of [[-86, 6, 44, 1], [-74, 16, 34, 2]]) { const a = Math.sin(t * 1.9 + s) * 8; Quill.line(ctx, [x, y, x - 14, y + 10, x - 18 + a * 0.5, y + l * 0.6, x - 8 + a, y + l], 4.4, YP.ink, { smooth: true, a: 0, b: 0.7, wob: 0 }); Quill.line(ctx, [x, y, x - 14, y + 10, x - 18 + a * 0.5, y + l * 0.6, x - 8 + a, y + l - 1], 2.4, this.SL[4], { smooth: true, a: 0, b: 0.7, wob: 0 }); }
    const o = { skin: '#3f7266', iris: '#c9b23c', pupil: 'slit' }; YP.eye(-26, -23, 16, k, q.lid, q.brow, 1, o); YP.eye(22, -25, 19, k, q.lid, q.brow, -1, o); for (const [x, y, r, s] of [[-26, -23, 16, 1], [22, -25, 19, -1]]) { const b = s * q.brow * r * 0.3, up = y - r - 5 + (q.lid > 0.9 ? -3 : q.brow * 4); const P = YP.path([[x - r * 1.2, up + 5 - b * 0 + s * b * 0], [x, up - 8, x + r * 1.2, up + 4], [x, up - 1, x - r * 1.2, up + 5]]); ctx.save(); ctx.translate(x, up); ctx.rotate(s * q.brow * 0.3); ctx.translate(-x, -up); Quill.fill(ctx, P, this.SL[2]); Quill.ink(ctx, P, 1.8, YP.ink, { seed: 3, wob: 0.1 }); ctx.restore(); }
    ctx.save(); ctx.translate(-22, 12); YP.maw('sl', 46, m.open, q.smile * 0.7, { lip: '#8f7a58', teeth: [[-0.8, 9], [-0.5, 8], [-0.2, 7], [0.2, 7], [0.5, 8], [0.8, 9], [-0.62, 8, 1], [0, 8, 1], [0.62, 8, 1]], tall: 0.8 }); ctx.restore(); this.steam(m, t, [[-92, -14, -1], [96, -40, 1]]); ctx.restore();
    // rings where he comes out of the water
    ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const v = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = (1 - v) * u * 0.8; ctx.strokeStyle = '#eef0dc'; ctx.lineWidth = 2.2 * (1 - v * 0.5); for (const [a, b] of [[0.1, 1.2], [1.5, 2.9], [3.3, 4.1], [4.4, 6]]) { ctx.beginPath(); ctx.ellipse(X + 34, W0 + 5, 42 + v * 60, 5 + v * 6, 0, a, b); ctx.stroke(); } } ctx.restore();
  },
});

// ---------- Cinder: a small dragon whose fire went out. Blue with cold; as he eats, the fire comes back through his cracks
Object.assign(BEAST, {
  CI: ['#171d2c', '#26324a', '#384b69', '#536a88', '#7890a6', '#a5b8bf', '#d5dccf'], CB: ['#4b4448', '#6f6562', '#968a7f', '#b8ab98', '#d2c6ae', '#e6dcc4', '#f5eedb'],
  // a wing with bony fingers, spread to the upper right from its shoulder 0, 0
  ciWing(warm) { return YP.sp('ciwing' + warm, [-26, -118, 116, 44], c => {
    const T2 = [[26, -104], [78, -98], [104, -58], [98, -8], [64, 26]], E = [14, -52], col = qMix('#6b7f9a', '#b5552c', warm / 4), P = Quill.path(g => { g.moveTo(-6, 6); g.quadraticCurveTo(-6, -26, E[0], E[1]); g.quadraticCurveTo(14, -80, T2[0][0], T2[0][1]); for (let i = 1; i < 5; i++) { const a = T2[i - 1], b = T2[i]; g.quadraticCurveTo((a[0] + b[0]) * 0.4 + E[0] * 0.2, (a[1] + b[1]) * 0.4 + E[1] * 0.2, b[0], b[1]); } g.quadraticCurveTo(34, 8, 10, 16); g.closePath(); });
    YP.form(c, P, col, { seed: 6, w: 2, size: [8, 26], a: 0.5, k: 0.7 }); c.save(); P.on(c); c.clip(); const V = []; for (let i = 1; i < 5; i++) { const a = T2[i - 1], b = T2[i]; for (const u of [0.35, 0.65]) V.push([E[0] + 8, E[1] + 6 + i * 3, (a[0] * (1 - u) + b[0] * u) * 0.6 + E[0] * 0.3, (a[1] * (1 - u) + b[1] * u) * 0.6 + E[1] * 0.3, (a[0] * (1 - u) + b[0] * u) * 0.86, (a[1] * (1 - u) + b[1] * u) * 0.86]); } Quill.lines(c, V, 0.9, rgbaOf(YP.ink, 0.4), { smooth: true, wob: 0.6, seed: 5 }); c.restore();
    for (const [w, cl, k] of [[7, YP.ink, 0], [4.2, '#53677f', 0], [1.4, '#a9bac4', 1]]) { Quill.lines(c, T2.map(p => [E[0] + k, E[1] - k, (E[0] + p[0]) / 2 + (p[1] > -50 ? 4 : -2) + k, (E[1] + p[1]) / 2 - 5 - k, p[0], p[1]]), w * 0.72, cl, { smooth: true, a: 0, b: 0.55, wob: 0 }); Quill.line(c, [-2 + k, 8, -4 + k, -22, E[0] + k, E[1] - k], w * 1.5, cl, { smooth: true, a: 0.05, b: 0.05, wob: 0 }); } YP.claw(c, E[0], E[1] - 2, 14, -1.9, 7);
  }); },
  ciArm() { return YP.sp('ciarm', [-20, -16, 24, 62], c => { for (const [x, a] of [[-8, 1.9], [1, 1.57], [10, 1.2]]) YP.claw(c, x, 44, 13, a, 6.6); YP.hide(c, [[0, 0, 13, 0], [0, 12, 11, 0], [1, 24, 10, 1], [1, 38, 12, 2]], [-20, -16, 44, 68], this.CI, { s: 6, seed: 4, w: 1.7, mean: 14 }); }); },
  // the tail, from the hip 0, 0 round to its tip at 96, -44
  ciTail() { return YP.sp('citail', [-26, -72, 130, 34], c => {
    const at = v => { const a = 1 - v; return [3 * a * a * v * 66 + 3 * a * v * v * 124 + v * v * v * 96, 3 * a * a * v * 26 + 3 * a * v * v * 16 + v * v * v * -44]; }, B = []; for (let i = 0; i <= 15; i++) { const v = i / 15, [x, y] = at(v); B.push([x, y, 22 - v * 15.5, 0]); }
    for (let i = 3; i < 15; i += 2) { const v = i / 15, [x, y] = at(v), [x2, y2] = at(v + 0.05), a = Math.atan2(y2 - y, x2 - x), r = 22 - v * 15.5, co = Math.cos(a), si = Math.sin(a), f = (u, w) => [x + co * u + si * w, y + si * u - co * w]; YP.form(c, [f(-r * 0.5, r * 0.8), [...f(-r * 0.2, r * 1.5), ...f(r * 0.45, r * 1.7)], [...f(r * 0.2, r * 1.2), ...f(r * 0.55, r * 0.8)]], '#8a96a0', { seed: i, w: 1.3, size: [3, 8] }); }
    YP.hide(c, B, [-24, -56, 150, 90], this.CI, { s: 7, seed: 5, w: 1.9, mean: 22, dir: (x, y) => (x > 88 ? -1.5 : x > 60 ? -0.6 : 0.25) });
  }); },
  cinder(m, st, t) { YP.live(() => this._cinder(m, st, t)); },
  _cinder(m, st, t) {
    const hot = m.full ? 1 : m.eaten / m.need, cold = 1 - hot, sh = cold > 0.4 ? Math.sin(t * 46) * 1.6 * cold : 0, br = Math.sin(t * 2.2) * 0.018, q = this.mood(m, t), g = this.look(m, st, m.x - 50, 420), sw = m.swell ? 0.12 + Math.sin(t * 30) * 0.02 : 0, K = m.k || 1, warm = Math.round(hot * 4), X = m.x + sh, Y = m.y || 510;
    ctx.save(); ctx.translate(X, Y); if (!m.fly) YP.shadow(6, 2, 100, 0.4); ctx.scale(K, K); if (m.fly) { ctx.translate(0, -64); ctx.rotate(-0.2 + Math.sin(t * 2.3) * 0.03); ctx.translate(0, 64); } /* (leaning into the wind) */ if (hot > 0.05) Lumen.lamp(m.x - 10 * K, Y - 60 * K, 60 + hot * 190, '#ff8a3a', hot * 0.9);
    // the tail, thick to thin, with the flame on its tip coming back
    ctx.save(); ctx.translate(26, -24); ctx.rotate(Math.sin(t * 1.8) * 0.07); blitSprite(this.ciTail(), 0, 0); if (hot > 0.12) this.flame(97, -46, 14 + hot * 24, t); else { blitSprite(YP.sp('ciash', [84, -64, 110, -38], c => { YP.form(c, [[90, -44], [87, -54, 96, -61], [99, -55, 104, -57], [106, -48, 102, -43]], '#8b8a8c', { seed: 3, w: 1.4, size: [2, 6] }); }), 0, 0); BackLife.smoke(t, 97, -62, 0.5, '190,195,205'); } ctx.restore();
    // wings, then the body
    const fl = m.fly ? Math.sin(t * 17) * 0.7 : m.happy > 0 || m.tan > 0 ? Math.sin(t * 15) * 0.4 : Math.sin(t * 1.6) * 0.05 - 0.1; YP.put(this.ciWing(warm), -4, -98, -0.62 + fl, -0.72, 0.86); YP.put(this.ciWing(warm), 34, -100, -0.1 - fl);
    ctx.scale(1 - br + sw, 1 + br + sw * 0.4); blitSprite(YP.sp('cibody', [-92, -146, 104, 18], c => {
      for (let i = 0; i < 6; i++) { const a = -1.15 + i * 0.36, x = 4 + Math.cos(a) * 58, y = -64 + Math.sin(a) * 60, l = 21 - Math.abs(i - 2) * 2.4; YP.form(c, [[x - Math.sin(a) * -8, y - Math.cos(a) * 8], [x + Math.cos(a) * l * 0.6 + Math.sin(a) * 4, y + Math.sin(a) * l * 0.6 - Math.cos(a) * 4, x + Math.cos(a - 0.3) * l, y + Math.sin(a - 0.3) * l], [x + Math.cos(a) * l * 0.4 - Math.sin(a) * 6, y + Math.sin(a) * l * 0.4 + Math.cos(a) * 6, x - Math.sin(a) * 9, y + Math.cos(a) * 9]], '#8a96a0', { seed: i + 2, w: 1.5, size: [3, 9] }); }
      YP.hide(c, [[4, -62, 62, 0], [4, -98, 42, -2], [-40, -28, 28, 9], [52, -28, 30, 9]], [-84, -142, 170, 148], this.CI, { s: 9.5, seed: 41, w: 2.2, dir: (x, y) => 1.57 + clamp((4 - x) / 70, -1, 1) * 0.5 });
      // belly plates, one over the other
      const P = Quill.path(e => e.ellipse(-16, -54, 37, 48, 0.06, 0, 6.3)); c = Quill.cut(c, P); const H = QForm.heap([[-16, -54, 50, 0]], [-60, -110, 90, 110], 1.4, { mean: 48, big: 0.8 }); QForm.wash(c, H, this.CB, { seed: 4, rag: 0.4 }); for (let i = 0; i < 7; i++) { const y = -98 + i * 14.5; Quill.line(c, [-58, y - 5, -38, y + 3, -16, y + 5, 8, y + 3, 26, y - 5], 1.7, YP.ink, { smooth: true, seed: i, wob: 0.3 }); Quill.line(c, [-52, y - 0.6, -34, y + 5.6, -14, y + 7.6, 8, y + 5.6, 22, y], 1.5, rgbaOf(this.CB[6], 0.75), { smooth: true, seed: i, wob: 0.3 }); } Quill.hatch(c, [-60, -110, 90, 112], { ang: -0.95, gap: 3.6, len: 13, w: 0.85, col: YP.ink, a: 0.4, dens: (x, y) => clamp(((-16 - x) / 37 * 0.8 + (y + 54) / 48 * 0.7 - 0.2), 0, 0.75), seed: 7 }); c = Quill.glue(c); Quill.ink(c, P, 1.6, YP.ink, { seed: 5 });
      for (const s of [-1, 1]) { const x = s * 46 + 6; for (const d of [-22, -8, 6, 19]) YP.claw(c, x + d, -4, 15, 1.95 - (d + 22) * 0.007, 8.6); YP.hide(c, [[x - 4, -13, 17, 0], [x - 18, -9, 11, 1], [x + 14, -9, 12, 1]], [x - 34, -32, 66, 36], this.CI, { s: 7, seed: 43 + s, w: 1.8, mean: 24 }); }
    }), 0, 0);
    // the fire in his belly, as big as he is full, and the glow through his cracks
    if (hot > 0.02) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(-16, -54, 35, 46, 0.06, 0, 7); ctx.clip(); const gg = ctx.createRadialGradient(-14, -40, 4, -14, -46, 30 + hot * 30); gg.addColorStop(0, `rgba(255,236,160,${0.35 + hot * 0.55})`); gg.addColorStop(0.45, `rgba(236,130,40,${0.25 + hot * 0.55})`); gg.addColorStop(1, 'rgba(190,50,20,0)'); ctx.fillStyle = gg; ctx.fillRect(-70, -120, 110, 130); ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(hot * 1.15, 0, 1) * (0.86 + Math.sin(t * 7) * 0.12); blitSprite(YP.sp('cicrack', [-84, -130, 90, 6], c => { const L = [[18, -118, 24, -104, 20, -92, 31, -78, 26, -64, 33, -50], [31, -78, 44, -72, 52, -60], [26, -64, 16, -52, 20, -38], [-44, -112, -50, -98, -46, -86, -56, -72], [-50, -98, -62, -92], [50, -46, 60, -36, 56, -22], [-52, -38, -60, -26, -54, -16], [60, -36, 72, -32], [6, -122, 2, -112]]; Quill.lines(c, L, 6, 'rgba(214,74,24,0.5)', { wob: 0.4, a: 0.1, b: 0.4 }); Quill.lines(c, L, 3, '#f08a34', { wob: 0.4, a: 0.1, b: 0.5 }); Quill.lines(c, L, 1.3, '#fff0b8', { wob: 0.4, a: 0.1, b: 0.6 }); }), 0, 0); ctx.restore();
    }
    const u = m.happy > 0 || m.tan > 0 ? 1 : 0; for (const s of [-1, 1]) YP.put(this.ciArm(), s * 40 + 4, -92, (s < 0 ? 0.42 : 0.5) * (u ? -s * 4.6 : 1) + (cold > 0.4 && !u ? s * 0.16 + 0.1 : 0) + Math.sin(t * 9 + s) * u * 0.16, 1, 1);
    // the head
    ctx.save(); ctx.translate(-26, -130 + Math.sin(t * 2.2 + 0.5) * 2); ctx.rotate(m.tan > 0 ? -0.14 : m.chew > 0 ? Math.sin(st.clock * 32) * 0.05 : 0); blitSprite(YP.sp('cihead', [-100, -104, 96, 56], c => {
      YP.horn(c, [[34, -34], [54, -52], [66, -72], [86, -78]], 20, 3, '#b9a88a', 5, 0.55); YP.horn(c, [[10, -42], [20, -62], [34, -82], [58, -92]], 18, 3, '#a4937a', 6, 0.55); this.finOn(c, 54, 0, [[22, -30], [36, -8], [28, 14], [12, 26]], '#7d6a72');
      YP.hide(c, [[14, -12, 46, 0], [38, 2, 28, 0], [-20, 0, 32, 6], [-52, 6, 26, 10], [-66, 4, 17, 12]], [-94, -64, 166, 108], this.CI, { s: 8, seed: 51, w: 2.2, dir: (x, y) => Math.atan2(y + 6, x + 90) * 0.4 + 0.15 });
      for (let i = 0; i < 4; i++) { const x = -40 + i * 11, y = -26 - i * 5.6; YP.form(c, [[x - 5, y + 5], [x - 1, y - 9, x + 5, y - 11], [x + 4, y - 3, x + 7, y + 3]], '#8a96a0', { seed: i, w: 1.2, size: [2, 5] }); }
      for (const x of [-74, -60]) { YP.e(c, x, -6, 5, 3.8, '#0d1018', 0.4); Quill.lines(c, [[x - 6, -6, x - 1, -11.6, x + 6, -7]], 1.8, YP.ink, { smooth: true }); } c.globalCompositeOperation = 'source-atop'; for (const [x, y] of [[-14, -20], [24, -22]]) { const e = c.createRadialGradient(x, y, 9, x, y, 30); e.addColorStop(0, 'rgba(12,16,28,0.8)'); e.addColorStop(1, 'rgba(12,16,28,0)'); c.fillStyle = e; c.fillRect(x - 32, y - 32, 64, 64); } c.globalCompositeOperation = 'source-over';
    }), 0, 0);
    const o = { skin: '#566d88', iris: ['#7f9fb4', '#9a9c8c', '#b8964e', '#d08a34', '#e88a2c'][warm], pupil: 'slit' }; YP.eye(-14, -22, 14, g, q.lid, q.brow, 1, o); YP.eye(24, -24, 17, g, q.lid, q.brow, -1, o);
    for (const [x, y, r, s] of [[-14, -22, 14, 1], [24, -24, 17, -1]]) { ctx.save(); ctx.translate(x, y - r - 3 + (q.lid > 0.9 ? -3 : q.brow * 4)); ctx.rotate(s * q.brow * 0.34); const P = YP.path([[-r * 1.2, 3], [-r * 0.2, -9, r * 1.25, 1], [r * 0.2, 1, -r * 1.2, 3]]); Quill.fill(ctx, P, this.CI[2]); Quill.ink(ctx, P, 1.8, YP.ink, { seed: 3, wob: 0.1 }); ctx.restore(); }
    ctx.save(); ctx.translate(-38, 16); YP.maw('ci' + warm, 33, m.open, q.smile * 0.8, { lip: '#33445c', teeth: [[-0.8, 9], [-0.46, 7], [0, 6], [0.46, 7], [0.8, 9], [-0.6, 8, 1], [0.6, 8, 1]], tall: 0.85, in: ['#6d3040', '#8a3a34', '#a84a2c', '#c86a2c', '#e08a34'][warm], glow: warm > 1 ? '#f2a444' : null }); ctx.restore();
    if (m.swell) for (const x of [-60, -12]) YP.put(YP.sp('cicheek', [-24, -22, 24, 22], c => YP.hide(c, [[0, 0, 18, 0]], [-20, -20, 40, 40], ['#5a3038', '#8a4a3c', '#b8683e', '#dc8c4c', '#f0b46a', '#fad79a'], { s: 6, seed: 4, mean: 18 })), x, 18, 0, 1 + Math.sin(t * 30) * 0.05);
    if (cold > 0.45) { const y = 4 + (t % 2) * 5; Quill.fill(ctx, YP.path([[-70, y - 5], [-65, y + 1, -67, y + 4], [-70, y + 7, -73, y + 4], [-75, y + 1, -70, y - 5]]), '#b9d6de'); Quill.ink(ctx, YP.path([[-70, y - 5], [-65, y + 1, -67, y + 4], [-70, y + 7, -73, y + 4], [-75, y + 1, -70, y - 5]]), 1, YP.ink); } else if (hot > 0.3) for (const [x, y] of [[-76, -10], [-62, -12]]) BackLife.smoke(t * 1.4 + x + 99, x, y, 0.35, '235,215,190');
    this.steam(m, t, [[-88, -4, -1], [66, -20, 1]]); ctx.restore(); ctx.restore();
  },
});

// ---------- Grum: a whole mountain with a face. What grows on him stands on ledges of his own rock
Object.assign(BEAST, {
  GR: { n: { col: '#5a6479', col2: '#464f65', deep: '#1a2032', stone: '#93a0b0', leaf: '#3f5a4c', lite: '#6f8a68', trunk: '#3a3336', snow: '#c4d2e2', tooth: '#c9cfd0' }, d: { col: '#94795f', col2: '#786250', deep: '#35272d', stone: '#cdb08c', leaf: '#66773c', lite: '#a3a452', trunk: '#5a4034', snow: '#f4e6d0', tooth: '#ecdcb8' } },
  // a ledge of rock from xa to xb with turf on it and what stands there
  grLedge(c, p, xa, xb, y, sd, put) {
    const w = xb - xa, f = x => y + Math.sin(x * 0.04 + sd) * 3 + Math.abs((x - (xa + xb) / 2) / w) * 9; put(f); const L = [[xa - 10, f(xa) + 5]]; for (let i = 0; i <= 6; i++) L.push([xa + w * i / 6, f(xa + w * i / 6)]); L.push([xb + 10, f(xb) + 6], [xb + 2, f(xb) + 22]); for (let i = 5; i > 0; i--) L.push([xa + w * i / 6 + (i & 1 ? 7 : -5), y + 26 + (i * 7 + sd * 5) % 17 + (i === 3 ? 12 : 0)]); L.push([xa - 3, f(xa) + 20]);
    const P = YP.path(L); c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(-7, 13); Quill.fill(c, P, rgbaOf(p.deep, 0.42)); c.translate(-4, 9); Quill.fill(c, P, rgbaOf(p.deep, 0.24)); c.restore(); c.save(); c.globalCompositeOperation = 'source-atop'; Quill.hatch(c, [xa - 6, y + 26, w, 34], { ang: 1.2, gap: 5, len: 16, w: 1, col: p.deep, a: 0.6, dens: (X, Y) => clamp(1 - (Y - y - 26) / 30, 0, 0.8), seed: sd }); c.restore();
    YP.crag(c, P, [xa - 14, y - 8, w + 28, 70], p, { B: 34, W: 30, seed: sd, w: 2.4, tuft: 0 }); QB.grass(c, xa - 8, xb + 8, x => f(x) + 3, 11, [qMix(p.leaf, p.deep, 0.4), p.leaf, p.lite], sd);
  },
  grBack(key) { const p = this.GR[key]; return YP.sp('grback' + key, [-420, -640, 580, 260], c => {
    // three masses: the far shoulder, the peak, the near shoulder; snow on the highest rock
    YP.crag(c, YP.path([[150, 240], [140, -120], [190, -260], [236, -330], [262, -318], [300, -236], [352, -214], [390, -150], [452, -96], [486, -10], [548, 60], [572, 240]]), [130, -340, 450, 590], p, { B: 74, W: 44, seed: 5 });
    YP.crag(c, YP.path([[-250, 240], [-262, -60], [-214, -168], [-206, -262], [-150, -320], [-126, -392], [-84, -430], [-60, -520], [-8, -572], [34, -580], [70, -520], [104, -470], [150, -438], [176, -360], [222, -296], [238, -190], [292, -90], [300, 240]]), [-270, -590, 580, 840], p, { B: 86, W: 50, seed: 2, over: k => {
      const S = YP.path([[-150, -316], [-134, -352], [-120, -400], [-60, -528], [-8, -580], [34, -590], [78, -520], [110, -470], [160, -432], [178, -372], [160, -392], [146, -376], [128, -416], [108, -400], [100, -372], [84, -412], [70, -422], [54, -370], [44, -344], [30, -404], [12, -420], [-6, -372], [-22, -414], [-36, -396], [-50, -340], [-64, -380], [-84, -330], [-96, -352], [-118, -300], [-130, -322]]), hi = qMix(p.snow, '#fffaf0', 0.7), lo = qMix(p.snow, p.col, 0.42); k = Quill.cut(k, S); k.fillStyle = p.snow; k.fillRect(-170, -600, 360, 320);
      // its folds: every rib has a light side to the right and a blue one to the left
      const RB = [[-8, -580, -60, -470, -96, -340], [14, -586, -14, -470, -24, -380], [30, -588, 34, -480, 50, -350], [36, -580, 80, -480, 104, -372], [50, -560, 118, -460, 168, -376]]; for (const [ax, ay, bx, by, ex, ey] of RB) { Quill.fill(k, YP.path([[ax, ay], [bx, by, ex, ey], [ex - 34, ey - 4], [bx - 30, by, ax - 4, ay]]), rgbaOf(hexOf(lo), 0.75)); Quill.fill(k, YP.path([[ax, ay], [bx, by, ex, ey], [ex + 22, ey - 10], [bx + 20, by - 6, ax, ay]]), rgbaOf(hexOf(hi), 0.85)); Quill.line(k, [ax, ay, bx, by, ex, ey], 1.1, rgbaOf(YP.ink, 0.5), { smooth: true, wob: 0.8 }); }
      Quill.hatch(k, [-170, -600, 360, 320], { ang: 1.15, gap: 5, len: 20, w: 0.9, col: p.deep, a: 0.45, dens: (x, y) => clamp((-x - (y + 590) * 0.36 + 20) / 60, 0, 0.8) + (QForm.n2(x * 0.03, y * 0.02) > 0.62 ? 0.3 : 0), seed: 5 }); for (const [x, y, w] of [[-52, -452, 26], [62, -470, 22], [4, -500, 16], [118, -424, 18], [-84, -392, 18]]) { const P = YP.path([[x - w / 2, y + 4], [x - w * 0.2, y - w * 0.4], [x + w * 0.24, y - w * 0.26], [x + w * 0.5, y + 3], [x + w * 0.1, y + w * 0.3]]); YP.form(k, P, p.col, { seed: x + 90, w: 1.2, size: [4, 10] }); }
      k = Quill.glue(k); Quill.ink(k, S, 1.7, QLand.ink(p), { seed: 6 });
    } });
    YP.crag(c, YP.path([[-404, 260], [-372, 100], [-352, -10], [-318, -70], [-296, -140], [-256, -168], [-226, -120], [-196, -40], [-170, 260]]), [-410, -180, 250, 440], p, { B: 62, W: 40, seed: 9 });
    // his ledges: woods, and somebody who doesn't mind living on a giant
    const wood = (xa, xb, y, sd, n, hs) => this.grLedge(c, p, xa, xb, y, sd, f => { for (let i = 0; i < n; i++) { const x = xa + (i + 0.5) / n * (xb - xa) + (i & 1 ? 5 : -3); if (hs && Math.abs(x - hs) < 38) continue; Brush.tree(c, x, f(x) + 4, 58 + (i * 37 + sd * 11) % 48, { leaf: p.leaf, trunk: p.trunk }, i + sd, (i + sd) % 4 ? 'pine' : 'oak'); } if (hs) { Brush.house(c, hs, f(hs) + 5, 52, { wall: '#a88460', roof: '#7f4234', glass: '#f4cf7a' }, 6); } });
    wood(-218, -92, -200, 1, 4); wood(98, 228, -196, 3, 4, 172); wood(-92, 74, -252, 2, 6); wood(306, 446, -92, 4, 5); wood(-338, -250, -44, 6, 3);
  }, 0); },
  grTooth(c, x, y, w, h, up, col, seed) { const d = up ? -1 : 1, P = YP.path([[x - w / 2, y], [x - w * 0.46, y + d * h * 0.7, x - w * 0.24, y + d * h], [x - w * 0.02, y + d * h * 1.06, x + w * 0.3, y + d * h * 0.94], [x + w * 0.5, y + d * h * 0.7, x + w / 2, y]]); YP.form(c, P, col, { seed, w: 2, size: [5, 16], ang: 1.5 }); Quill.lines(c, [[x - w * 0.12, y + d * h * 0.2, x - w * 0.06, y + d * h * 0.56, x - w * 0.16, y + d * h * 0.86]], 1.2, rgbaOf(YP.ink, 0.6), { smooth: true }); },
  grJaw(key) { const p = this.GR[key]; return YP.sp('grjaw' + key, [-196, -44, 196, 128], c => {
    for (const [x, w, h] of [[-96, 32, 27], [-58, 26, 19], [38, 28, 21], [84, 34, 29]]) this.grTooth(c, x, 6, w, h, 1, p.tooth, x + 200);
    YP.crag(c, YP.path([[-172, -12], [-146, -4], [-128, 2], [-70, -1], [-10, 4], [60, 0], [128, 2], [150, -6], [176, -12], [184, 40], [160, 78], [112, 104], [40, 112], [-50, 112], [-112, 102], [-166, 74], [-184, 36]]), [-190, -16, 380, 134], p, { B: 44, W: 36, seed: 12, w: 3 }); QB.grass(c, -160, 160, x => 8 + Math.abs(x) * -0.05, 7, [p.leaf, p.lite], 4);
    // a beard of ivy that hangs from the lip
    const R = Brush.rng(6); for (let i = 0; i < 13; i++) { const x = -132 + i * 22 + R(-6, 6), l = R(34, 72), q = [x, 16, x + R(-6, 6), 16 + l * 0.5, x + R(-8, 8), 16 + l]; Quill.line(c, q, 1.6, QLand.ink(p), { smooth: true }); for (let k = 0; k < l / 6; k++) { const v = (k + 0.6) * 6 / l, X = x + (q[4] - x) * v + (k & 1 ? 3 : -3), Y = 16 + l * v; QB.leaf(c, X, Y, 9, k & 1 ? 0.7 : 2.4, k % 3 ? p.leaf : p.lite); } }
  }); },
  grFace(key) { const p = this.GR[key], ink = QLand.ink(p); return YP.sp('grface' + key, [-290, -200, 290, 130], c => {
    // the upper teeth hang from under the lip; then the cheeks, the eye caves, the brow over them, the nose
    for (const [x, w, h] of [[-108, 28, 22], [-72, 32, 31], [-34, 24, 19], [2, 24, 17], [36, 26, 21], [74, 34, 32], [110, 26, 20]]) this.grTooth(c, x, 40, w, h, 0, p.tooth, x + 300);
    YP.crag(c, YP.path([[-222, -30], [-196, -92], [-120, -128], [0, -120], [120, -128], [196, -92], [226, -28], [206, 28], [150, 50], [96, 44], [40, 52], [-20, 44], [-76, 52], [-140, 46], [-200, 32]]), [-230, -134, 460, 190], p, { B: 48, W: 42, seed: 21, w: 3 });
    for (const s of [-1, 1]) YP.crag(c, YP.path([[s * 156, -18], [s * 200, -48], [s * 238, -24], [s * 246, 26], [s * 206, 66], [s * 160, 58], [s * 140, 26]]), [s > 0 ? 134 : -250, -54, 116, 124], p, { B: 42, W: 34, seed: 30 + s, w: 2.6 });
    for (const s of [-1, 1]) { const P = YP.path([[s * 30, -48], [s * 36, -96, s * 86, -104], [s * 138, -98, s * 142, -50], [s * 134, -8, s * 84, -4], [s * 36, -8, s * 30, -48]]); Quill.fill(c, P, qMix(p.deep, '#07080e', 0.4)); Quill.ink(c, P, 3, ink, { seed: s + 3, wob: 0.8 }); Quill.lines(c, [0, 1, 2, 3, 4, 5, 6].map(i => { const a = 0.4 + i * 0.36; return [s * 85 + Math.cos(a) * 58, -52 + Math.sin(a) * 50, s * 85 + Math.cos(a) * (72 + i % 3 * 6), -52 + Math.sin(a) * (62 + i % 2 * 6)]; }), 1.6, rgbaOf(hexOf(ink), 0.7), { wob: 0.6 }); }
    YP.crag(c, YP.path([[-30, -24], [-24, -86], [-8, -104], [16, -102], [28, -80], [36, -26], [50, 0], [38, 22], [14, 18], [2, 26], [-14, 18], [-36, 24], [-48, 2]]), [-52, -110, 106, 140], p, { B: 38, W: 30, seed: 41, w: 2.8, shade: 0.4 }); for (const [x, a] of [[-22, 0.3], [24, -0.3]]) { YP.e(c, x, 13, 9, 5.4, qMix(p.deep, '#07080e', 0.4), a); }
    // moss in his wrinkles
    for (const [x, y, r] of [[-170, 44, 24], [176, 50, 22], [-8, -92, 16], [-196, -76, 20]]) { const R = Brush.rng(x + 400); for (const [i, n] of [[0, 26], [1, 18]]) { c.fillStyle = i ? p.lite : p.leaf; c.beginPath(); for (let k = 0; k < n; k++) QB.leafTo(c, x + R(-r, r), y + R(-5, 5), R(4, 8), 1.57 + R(-0.9, 0.9), 0.3); c.fill(); } }
  }); },
  grum(m, st, t) { YP.live(() => this._grum(m, st, t)); },
  _grum(m, st, t) {
    const F = st.fin || { wake: 0 }, W1 = F.wake, x = FEED.face[0], y = FEED.face[1], q = this.mood(m, t), g = this.look(m, st, x, y - 60), dawn = !!F.dawn, br = Math.sin(t * 1.1) * 3, sh = m.tan > 0 ? Math.sin(t * 48) * 4 : m.chew > 0 ? Math.sin(st.clock * 26) * 3 : 0, op = m.open, dn = op * 66, key = dawn ? 'd' : 'n', p = this.GR[key]; ctx.save(); ctx.translate(x + sh, y);
    blitSprite(this.grBack(key), 0, 0); if (st.fin && F.t !== undefined) BackLife.smoke(t, 183, -254, 0.8, '216,216,222'); ctx.translate(0, br);
    // the dark of the mouth with his tongue, the jaw that drops, the face over both
    ctx.save(); ctx.translate(0, 40); if (op > 0.02) { const P = YP.path([[-140, -16], [140, -16], [132, dn + 30], [-132, dn + 30]]), g3 = ctx.createLinearGradient(0, -10, 0, dn + 40); g3.addColorStop(0, '#120a12'); g3.addColorStop(1, '#5c2a34'); Quill.fill(ctx, P, g3); ctx.save(); ctx.beginPath(); ctx.rect(-132, -16, 264, dn + 44); ctx.clip(); YP.put(YP.sp('grtongue', [-100, -20, 100, 60], c => { const T2 = YP.form(c, [[-90, 56], [-92, 4, -40, -6], [-8, -10, 2, -2], [16, -10, 46, -6], [94, 4, 90, 56]], '#9c4a50', { seed: 3, w: 2.2, size: [10, 34] }); Quill.lines(c, [[2, 0, 6, 20, 2, 46]], 2.4, 'rgba(60,16,28,0.7)', { smooth: true }); return T2; }), 0, dn + 8); ctx.restore(); }
    ctx.translate(0, dn); blitSprite(this.grJaw(key), 0, 0); ctx.restore(); blitSprite(this.grFace(key), 0, 0);
    // eyes like two lit caves; shut while he sleeps
    const lid = Math.max(q.lid, 1 - W1); for (const s of [-1, 1]) { if (lid > 0.94) { YP.put(YP.sp('grlid' + key, [-52, -50, 52, 50], c => { YP.crag(c, YP.path([[-46, 2], [-44, -36, 0, -42], [44, -36, 46, 2], [40, 40, 0, 43], [-40, 40, -46, 2]]), [-48, -44, 96, 90], p, { B: 30, W: 26, seed: 71, w: 2.2, shade: 0.5 }); Quill.line(c, [-47, 2, -24, 17, 0, 21, 24, 17, 47, 2], 5.4, QLand.ink(p), { smooth: true, a: 0.1, b: 0.1 }); Quill.lines(c, [[-40, 12, -44, 20], [-24, 21, -27, 30], [40, 12, 44, 20], [24, 21, 27, 30]], 2, QLand.ink(p)); }), s * 85, -52, 0, 1, W1 < 0.9 ? 1 : -1); continue; } YP.eye(s * 85, -52, 40, g, lid, q.brow, -s, { skin: qMix(p.col, p.stone, 0.25), iris: '#d6a03a', size: 0.56, sleep: W1 < 0.9, bare: true }); if (lid < 0.9) Lumen.lamp(x + s * 85, y - 54, 120, '#ffd27a', 0.35); }
    // brows: ledges with a hedge on each
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 86, -104 + q.brow * 13 - (q.lid > 0.9 && W1 > 0.9 ? 10 : 0)); ctx.rotate(-s * q.brow * 0.24); blitSprite(YP.sp('grbrow' + key + s, [-90, -64, 90, 34], c => { for (let i = 0; i < 8; i++) QB.bush(c, -56 + i * 16, 2, 32 + (i * 13) % 14, { leaf: i % 3 ? p.leaf : qMix(p.leaf, p.lite, 0.5) }, i + 20 + s); YP.crag(c, YP.path([[-78, -4], [-40, -9], [10, -6], [50, -10], [80, -3], [74, 14], [36, 21], [-6, 15], [-44, 22], [-72, 13]]), [-80, -12, 162, 38], p, { B: 24, W: 28, seed: 50 + s, w: 2.6 }); QB.grass(c, -76, 78, () => -4, 8, [p.leaf, p.lite], s + 5); }), 0, 0); ctx.restore(); }
    if (m.blow) { const k = m.blow === 1 ? 0.7 : 1; for (const s of [-1, 1]) YP.put(YP.sp('grblow' + key, [-52, -46, 52, 46], c => YP.crag(c, YP.path([[-44, 4], [-40, -26, -10, -36], [24, -40, 42, -12], [50, 20, 22, 36], [-26, 42, -44, 4]]), [-50, -44, 100, 88], p, { B: 34, W: 28, seed: 60 })), s * 152, 34, 0, s * k, k); }
    this.steam(m, t, [[-250, -60, -2], [250, -60, 2]]); ctx.restore();
  },
});
