/* Pip & Bo - Games kit, drawn by hand (Dec 2026): the pen and brush versions of what js/levels/world11/games-kit.js paints.

   Same names, same calls, same sizes and places: in a level with  drawn: true  GAMES.stand(...) paints this grandstand, in any
   other the old one. Shared by Worlds 9, 11 and 12. They follow "The hand-drawn look" in GAME_NOTES.md: warm ink that swells,
   gouache under it, light from the upper right, earthy colours, so that Pip and Bo stay the brightest things in the picture.
     GAMES.fan    a person in town clothes (or a fox, a hare, a bear, a cat dressed up for the day)
     GAMES.stand  benches on tiers of planks, stairs with a handrail, people sitting close together
     GAMES.city   gables, mansards, domes, stepped towers, steeples, works with chimneys. o.air: 0..1 how far away it is
                  (paler ink, less in it); o.haze and the rest as before
     GAMES.hoop   a ring of bent wood bound with ribbon. It hangs in the air: draw what holds it (GAMES.cord, a post, a kite)
     GAMES.flood, judge, bunting, star5, beam, fireworks   as before
   New, only here:
     GAMES.cord(c, x0, y0, x1, y1, sag, w)      a rope or cable from one place to the other, hanging through by sag
     GAMES.kite(c, x, y, s, col, t)             a paper kite with a tail, s wide, its bridle at (x, y + s * 0.2)
     GAMES.sky/strip/band/vstrip/pic            take their pictures from the background painters (js/painters.js) */
'use strict';

const GPen = {
  // a colour of the old palette as gouache: earthier, and with some of the paper in it
  col(q, to = '#8a7458', k = 0.18) { return qMix(hexOf(Quill.tone(hexOf(q))), to, k); },
  CLOTH: ['#9c4a3c', '#46647c', '#b98a42', '#66794c', '#7b5a72', '#b4693f', '#4c7672', '#cdbb94', '#84583f', '#6c7280', '#a8784e', '#d6cbb0'],
  HAIR: ['#3a2a22', '#6a4629', '#b8894a', '#2a2526', '#94502f', '#9a938c', '#50372a'],
  SKIN: ['#e6bd94', '#c98f63', '#8a5a3c', '#efd0ab', '#ad7449', '#d9a67c'],

  star5(c, x, y, r, col) {
    const P = Quill.path(g => { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, q = i & 1 ? r * 0.46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }), v = qRgba(col) || [220, 170, 70, 1], t = Quill.toneRgb(v[0], v[1], v[2]), hex = `rgb(${t[0]},${t[1]},${t[2]})`;
    c.save(); c.lineJoin = 'round'; Quill.fill(c, P, `rgba(${t[0]},${t[1]},${t[2]},${v[3]})`); if (v[3] > 0.6 && r > 3) {
      // the lower left half of every ray lies in the shade
      if (r > 6) { c.fillStyle = rgbaOf(qMix(hexOf(hex), '#3a2028', 0.5), 0.42); c.beginPath(); for (let i = 0; i < 5; i++) { const a = -1.5708 + i * 1.2566; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a - 0.6283) * r * 0.46, y + Math.sin(a - 0.6283) * r * 0.46); c.closePath(); } c.fill(); }
      Quill.ink(c, P, clamp(r * 0.09, 0.6, 1.8), Quill.inkOf(hexOf(hex)), { seed: 3, wob: 0.1 }); }
    c.restore();
  },

  // ---------- people
  // one spectator, about 20 px high at s = 1. The same R gives the same person with the arms down or up
  fan(c, x, y, s, R, up, dim = 0) {
    const n = '#20233c', k = q => (dim ? qMix(q, n, dim) : q), kind = R(), coat = k(R.pick(this.CLOTH)), dy = R(-1.6, 1.4), lean = R(-0.8, 0.8), arm = R() < 0.7, fl = R(), hr = R(), hat = R(), look = R(-0.7, 0.7), wide = R(0.88, 1.14), beast = kind > 0.74, B = Math.floor((kind - 0.74) / 0.065);
    const fur = beast ? k(['#b8733c', '#b39c7c', '#6e4a34', '#8a8480'][clamp(B, 0, 3)]) : k(R.pick(this.SKIN)), hair = k(R.pick(this.HAIR)), hc = k(R.pick(['#d8c08c', '#4c4640', '#8c4238', '#3f566a', '#c9b48a'])), deep = qMix(coat, '#231c26', 0.45), ink = Quill.inkOf(coat, Quill.air), S = [];
    c.save(); c.translate(x, y + dy + (up ? -2.2 : 0)); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
    // coat
    const W2 = 6.6 * wide, body = Quill.path(g => { g.moveTo(-W2, 4); g.quadraticCurveTo(-W2 - 0.6, -4.6, -W2 * 0.52, -7); g.quadraticCurveTo(0, -8.2, W2 * 0.52, -7); g.quadraticCurveTo(W2 + 0.6, -4.6, W2, 4); g.closePath(); });
    if (up && arm) for (const d of [-1, 1]) { const hx = d * (8.4 + lean * d), hy = -16.4 - fl * 1.6; c.strokeStyle = ink; c.lineWidth = 4.1; c.beginPath(); c.moveTo(d * 5, -4.6); c.quadraticCurveTo(d * 9.4, -8, hx, hy + 2); c.stroke(); c.strokeStyle = d < 0 ? deep : coat; c.lineWidth = 2.8; c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(hx, hy, 2.2, 0, 6.3); c.fill(); c.fillStyle = fur; c.beginPath(); c.arc(hx, hy, 1.6, 0, 6.3); c.fill(); }
    if (up && arm && fl < 0.2) { const t = k(fl < 0.07 ? '#d9743c' : fl < 0.14 ? '#4f7fb4' : '#d6cbb0'); S.push([8.6, -14, 9.4, -27]); const F = Quill.path(g => { g.moveTo(9.2, -26.6); g.quadraticCurveTo(13, -28.4, 18.6, -25.6); g.quadraticCurveTo(14, -23.8, 9.6, -20.4); g.closePath(); }); Quill.fill(c, F, t); Quill.ink(c, F, 0.6, Quill.inkOf(t), { wob: 0.1 }); }
    Quill.fill(c, body, coat); c.fillStyle = rgbaOf(deep, 0.7); c.beginPath(); c.moveTo(-W2, 4); c.quadraticCurveTo(-W2 - 0.6, -4.6, -W2 * 0.52, -7); c.quadraticCurveTo(-W2 * 0.2, -2, -W2 * 0.3, 4); c.fill(); c.fillStyle = rgbaOf(qMix(coat, '#fff0cc', 0.5), 0.5); c.beginPath(); c.moveTo(W2 * 0.44, -7); c.quadraticCurveTo(W2 + 0.4, -5, W2 - 0.5, 1); c.quadraticCurveTo(W2 * 0.6, -3, W2 * 0.44, -7); c.fill();
    // what he wears round the neck: a scarf, lapels, a shirt front, stripes
    if (hr < 0.24) { c.fillStyle = hc; c.beginPath(); c.moveTo(-3.6, -7.6); c.quadraticCurveTo(0, -5, 3.6, -7.6); c.lineTo(3, -5.2); c.quadraticCurveTo(0, -3.6, -3, -5.2); c.fill(); c.fillRect(0.6, -5, 1.7, 5.4); S.push([-3.4, -5.6, 0, -4, 3.2, -5.6]); } else if (hr < 0.55) { c.fillStyle = k('#e6dcc4'); c.beginPath(); c.moveTo(-1.9, -7.7); c.lineTo(1.9, -7.7); c.lineTo(0, -1.6); c.fill(); S.push([-2, -7.6, 0, -1.4, 0.1, 3.4], [2, -7.6, 0, -1.4]); } else if (hr < 0.72) { c.fillStyle = rgbaOf(k('#e6dcc4'), 0.7); for (let i = 0; i < 3; i++) c.fillRect(-W2 * 0.9, -4.6 + i * 2.8, W2 * 1.8, 1); } else S.push([0, -7, 0.2, 3.6]);
    if (!(up && arm)) S.push([-W2 * 0.62, -4.6, -W2 * 0.74, 3.4], [W2 * 0.6, -4.6, W2 * 0.76, 3.4]);
    Quill.ink(c, body, 0.85, ink, { seed: 2, wob: 0.12 });
    // head
    const hy = -12, X = lean; const head = Quill.path(g => g.ellipse(X, hy, beast ? 4.9 : 4.4, beast ? 4.7 : 5, 0, 0, 6.3)), fi = Quill.inkOf(fur, Quill.air);
    if (beast) { const ears = Quill.path(g => { for (const d of [-1, 1]) { if (B === 1) { g.moveTo(X + d * 0.8, hy - 3.6); g.quadraticCurveTo(X + d * 0.6, hy - 12, X + d * 2.6, hy - 12.6); g.quadraticCurveTo(X + d * 4.6, hy - 9, X + d * 3.4, hy - 3); g.closePath(); } else if (B === 2) g.ellipse(X + d * 3.5, hy - 3.8, 1.9, 1.9, 0, 0, 6.3); else { g.moveTo(X + d * 1.2, hy - 3.8); g.lineTo(X + d * 4.2, hy - 8); g.lineTo(X + d * 4.7, hy - 1.4); g.closePath(); } } }); Quill.fill(c, ears, qMix(fur, '#2a1c1c', 0.16)); Quill.ink(c, ears, 0.7, fi, { wob: 0.1 }); }
    else if (hr > 0.6 && hat > 0.3) { c.fillStyle = hair; c.beginPath(); c.ellipse(X, hy + 1.4, 5.6, 5.4, 0, 0, 6.3); c.fill(); }   // long hair behind the head
    Quill.fill(c, head, fur); c.save(); head.on(c); c.clip(); c.fillStyle = rgbaOf(qMix(fur, '#5a2c2c', 0.55), 0.42); c.beginPath(); c.ellipse(X - 3.6, hy + 2.2, 3.6, 5.6, 0.3, 0, 6.3); c.fill(); if (beast && B !== 2) { c.fillStyle = k('#ece0c8'); c.beginPath(); c.ellipse(X + look, hy + 3.4, 3.2, 2.6, 0, 0, 6.3); c.fill(); } c.restore(); Quill.ink(c, head, 0.75, fi, { seed: 4, wob: 0.1 });
    if (!beast) { // hair, then whatever is on it
      if (hr < 0.94) { c.fillStyle = hair; c.beginPath(); c.moveTo(X - 4.8, hy + 0.6); c.quadraticCurveTo(X - 5.6, hy - 6, X, hy - 5.9); c.quadraticCurveTo(X + 5.6, hy - 6, X + 4.8, hy + 0.4); c.quadraticCurveTo(X + 3.8, hy - 2.6, X + (hr < 0.4 ? 1.6 : -1.4), hy - 2.9); c.quadraticCurveTo(X - 3.6, hy - 2.8, X - 4.8, hy + 0.6); c.fill(); if (hr > 0.8 && hat > 0.42) { c.beginPath(); c.arc(X - 0.6, hy - 6.4, 2.2, 0, 6.3); c.fill(); } }
      if (hr > 0.24 && hr < 0.4) { c.fillStyle = hair; c.beginPath(); c.moveTo(X - 3.4, hy + 1.8); c.quadraticCurveTo(X, hy + 1, X + 3.4, hy + 1.8); c.quadraticCurveTo(X + 2.6, hy + 5.6, X, hy + 5.8); c.quadraticCurveTo(X - 2.6, hy + 5.6, X - 3.4, hy + 1.8); c.fill(); }
    }
    if (hat < 0.42 && !(beast && B === 1)) { const H = Quill.path(g => { if (hat < 0.14) { g.moveTo(X - 7.4, hy - 2.6); g.quadraticCurveTo(X, hy - 1.2, X + 7.4, hy - 2.6); g.lineTo(X + 3.8, hy - 3.6); g.lineTo(X + 3.5, hy - 7); g.quadraticCurveTo(X, hy - 7.7, X - 3.5, hy - 7); g.lineTo(X - 3.8, hy - 3.6); g.closePath(); } else if (hat < 0.28) { g.moveTo(X - 5, hy - 2.4); g.quadraticCurveTo(X - 5.4, hy - 6.6, X + 0.4, hy - 6.8); g.quadraticCurveTo(X + 6, hy - 6.4, X + 7.4, hy - 2.6); g.quadraticCurveTo(X + 1, hy - 3.6, X - 5, hy - 2.4); g.closePath(); } else { g.moveTo(X - 5.6, hy - 2.2); g.quadraticCurveTo(X, hy - 3.6, X + 5.6, hy - 2.2); g.quadraticCurveTo(X + 5.4, hy - 7.4, X, hy - 7.6); g.quadraticCurveTo(X - 5.4, hy - 7.4, X - 5.6, hy - 2.2); g.closePath(); } }); Quill.fill(c, H, hc); c.fillStyle = rgbaOf('#2a1c22', 0.3); c.save(); H.on(c); c.clip(); c.fillRect(X - 8, hy - 9, 6.4, 9); if (hat < 0.14) { c.fillStyle = k('#5a3430'); c.fillRect(X - 4, hy - 4.9, 8, 1.4); } c.restore(); Quill.ink(c, H, 0.75, Quill.inkOf(hc, Quill.air), { wob: 0.1, seed: 5 }); }
    // face
    c.fillStyle = k('#2b1f1d'); const ex = X + look; c.beginPath(); c.ellipse(ex - 1.7, hy + 0.2, 0.58, 0.8, 0, 0, 6.3); c.ellipse(ex + 1.7, hy + 0.2, 0.58, 0.8, 0, 0, 6.3); c.fill();
    if (up) { c.fillStyle = k('#5c2a26'); c.beginPath(); c.ellipse(ex, hy + 2.7, 1.3, 1.1, 0, 0, 6.3); c.fill(); } else S.push([ex - 1.3, hy + 2.5, ex, hy + 3, ex + 1.3, hy + 2.4]); if (beast) { c.fillStyle = k('#2b1f1d'); c.beginPath(); c.ellipse(ex, hy + 1.6, 0.9, 0.6, 0, 0, 6.3); c.fill(); }
    Quill.lines(c, S, 0.62, ink, { smooth: true, wob: 0.05, a: 0.1, b: 0.2 }); c.restore();
  },
  // a grandstand: tiers of planks with people on them. o as in games-kit.js, and roof: false/true (posts and a tiled roof over it)
  stand(c, x, y, w, o = {}) {
    const rh = o.rh || 26, n = o.rows || 5, s = Math.max(o.s || 1, rh / 18.5), dim = o.dim || 0, night = q => (dim ? qMix(q, '#20233c', dim * 0.85) : q), ais = o.aisle || 330, wood = qMix(this.col(o.step || '#5a6690', '#8b6a4a', 0.55), '#7a5a40', 0.2), R0 = Brush.rng((o.seed || 3) * 13 + 5), h = n * rh;
    const L = [], G = [], T1 = [], up = [];
    if (!o.fansOnly) { c.fillStyle = night(qMix(wood, '#1c1a24', 0.6)); c.fillRect(x, y, w, h + 1); }
    for (let r = 0; r < n; r++) {
      const yy = y + r * rh, R = Brush.rng((o.seed || 3) * 31 + r * 7 + 1), u = r / Math.max(1, n - 1);
      if (!o.fansOnly) {
        // the riser in the shade under the bench, the bench itself with the light on its edge
        c.fillStyle = night(qMix(wood, '#2c2326', 0.36 - u * 0.12)); c.fillRect(x, yy, w, rh * 0.72); const g = c.createLinearGradient(0, yy, 0, yy + rh * 0.8); g.addColorStop(0, 'rgba(24,16,20,0.36)'); g.addColorStop(1, 'rgba(24,16,20,0.02)'); c.fillStyle = g; c.fillRect(x, yy, w, rh * 0.8);
        c.fillStyle = night(qMix(wood, '#e6c48e', 0.24 + u * 0.1)); c.fillRect(x, yy + rh * 0.7, w, rh * 0.3); c.fillStyle = night(qMix(wood, '#ffe9bd', 0.55)); c.fillRect(x, yy + rh * 0.7, w, 1.3);
        L.push([x, yy + rh * 0.7, x + w, yy + rh * 0.7], [x, yy + rh - 0.6, x + w, yy + rh - 0.6]); for (let q = x + R(10, 60); q < x + w; q += R(50, 120)) G.push([q, yy + rh * 0.72, q + R(-0.6, 0.6), yy + rh - 1]); for (let i = 0; i < w / 30; i++) { const q = x + R(0, w), l = R(10, 40); G.push([q, yy + rh * R(0.76, 0.94), Math.min(x + w, q + l), yy + rh * R(0.76, 0.94)]); }
      }
      if (!o.fansOnly) up.push(yy);
    }
    if (!o.fansOnly) { c.save(); c.beginPath(); c.rect(x, y, w, h + 1); c.clip(); Quill.dabs(c, [x, y, w, h], [night(qMix(wood, '#f0d3a0', 0.3)), night(qMix(wood, '#1f181f', 0.5))], Math.round(w * h / 1400), { size: [20, 64], ang: 0, turn: 0.05, a: 0.24, seed: o.seed || 3 }); c.restore(); const ink = Quill.inkOf(wood, Quill.air); Quill.lines(c, L, 1, rgbaOf(hexOf(ink), 0.85), { a: 0, b: 0, wob: 0.3, seed: 5 }); Quill.lines(c, G, 0.6, rgbaOf(hexOf(ink), 0.45), { wob: 0.2, seed: 9 }); }
    for (let r = 0; r < n; r++) {
      const yy = y + r * rh, R = Brush.rng((o.seed || 3) * 57 + r * 11 + 2), N = Math.floor(w / (12.6 * s)), aisleAt = X => (((X % ais) + ais) % ais) < 26;
      if (!o.fansOnly) for (let ax = Math.ceil(x / ais) * ais; ax < x + w; ax += ais) { // the stairs between the benches
        for (let j = 0; j < 2; j++) { const q = yy + j * rh / 2; c.fillStyle = night(qMix('#a79a86', '#2a2226', 0.42)); c.fillRect(ax, q, 23, rh / 2); c.fillStyle = night(qMix('#b9ab94', '#e8d6b0', 0.2 + 0.4 * r / n)); c.fillRect(ax, q + rh * 0.22, 23, rh * 0.28); T1.push([ax, q + rh * 0.22, ax + 23, q + rh * 0.22], [ax, q + rh / 2, ax + 23, q + rh / 2]); }
        T1.push([ax, yy, ax, yy + rh], [ax + 23, yy, ax + 23, yy + rh]); }
      for (let i = 0; i < N; i++) { const fx = x + (i + 0.5) * w / N + ((r & 1) ? 4 : -2) + R(-1.6, 1.6) * s, e = R() < (o.gap || 0.95), q = Brush.rng((o.seed || 3) * 977 + r * 131 + i * 17), z = s * R(0.92, 1.08); if (!e || aisleAt(fx - 4) || aisleAt(fx + 7 * s) || fx > x + w - 7 * s || fx < x + 7 * s) continue; this.fan(c, fx, yy + rh - 4 + (i & 1), z, q, o.up, clamp(dim + (1 - r / n) * 0.2, 0, 0.8)); }
    }
    if (!o.fansOnly) { const K = []; for (let ax = Math.ceil(x / ais) * ais; ax < x + w; ax += ais) { for (let r = 0; r < n; r++) K.push([ax - 1.4, y + r * rh - 9, ax - 1.4, y + r * rh + rh * 0.72]); K.push([ax - 1.4, y - 9, ax - 1.4, y + h - rh * 0.6]); } Quill.lines(c, T1, 0.9, night('#3a2c28'), { a: 0, b: 0, wob: 0.2, seed: 3 }); Quill.lines(c, K, 2.3, night('#2c2624'), { a: 0, b: 0, wob: 0.1, seed: 4 }); Quill.lines(c, K.map(q => [q[0] + 0.6, q[1], q[2] + 0.6, q[3]]), 0.8, night('#c0a468'), { a: 0, b: 0, wob: 0.1, seed: 4 }); }
  },

  // ---------- a city: many kinds of house along `base`. o: { col, lit, n, min, max, k: lit part of the windows, haze, air }
  city(c, w, base, R, p, o = {}) {
    const n = o.n || Math.round(w / 70), h0 = o.min || 60, h1 = o.max || 200, K = o.k === undefined ? 0.24 : o.k, air0 = Quill.air, air = o.air === undefined ? (o.haze ? 0.4 : 0.16) : o.air, own = this.col(o.col, '#7a6a68', 0.16), lit = (o.lit || ['#f0c878', '#f4dcaa', '#e0a058', '#d8e0d8']).map(q => hexOf(q)), hz = o.haze ? this.col(o.haze, '#b8a898', 0.1) : null;
    const v = qRgba(hexOf(own)), dark = (v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) < 110; Quill.air = air;
    const all = []; for (let i = 0; i < n; i++) all.push({ x: (i + R(0.1, 0.9)) * w / n, bw: R(38, 84), bh: R(h0, h1) * (R() < 0.2 ? 1.25 : 1), kind: R.int(0, 7), tint: R.pick(['#7a5a4e', '#4a5a68', '#8a6a58', '#5a6660', '#6a5a6c', '#94805e']), mix: R(0.08, 0.34), s: R.int(1, 99999) });
    all.sort((a, b) => b.bh - a.bh); // (the low ones stand in front)
    for (const b of all) p(b.x, b.bw * 0.8, X => this.block(c, X, base, b.bw, b.bh, b.kind, qMix(own, b.tint, b.mix), b.s, { K, lit, dark, air, hz }));
    Quill.air = air0;
    if (hz) { const g = c.createLinearGradient(0, base - h1 * 0.75, 0, base); g.addColorStop(0, rgbaOf(hz, 0)); g.addColorStop(1, rgbaOf(hz, 0.72)); c.fillStyle = g; c.fillRect(0, base - h1 * 0.75, w, h1 * 0.75 + 2); for (let i = 0; i < w / 26; i++) { const x = R(0, w), y = base - Math.pow(R(), 1.6) * h1 * 0.5, l = R(90, 260); p(x, l / 2, X => { c.globalAlpha = 0.2; c.drawImage(Quill.stamp(hz, 1 + i % 4), X - l / 2, y - 9, l, 18); c.globalAlpha = 1; }); } }
  },
  // one house of a skyline, bw wide and bh high, standing on `base` with its middle at X
  block(c, X, base, bw, bh, kind, col, seed, o) {
    const Q = Brush.rng(seed), l = X - bw / 2, r = X + bw / 2, y = base - bh, air = o.air, ink = rgbaOf(hexOf(QB.ink(col)), 0.9 - air * 0.45), roof = qMix(qMix(col, Q.pick(['#6a3c32', '#4a4a52', '#5c4a3c']), 0.6), o.dark ? '#1c1c2c' : '#8a7a70', 0.2 + air * 0.3), lite = qMix(col, '#ffe8bf', o.dark ? 0.16 : 0.34), deep = qMix(col, '#1e1a2a', 0.42), L = [], F = [], roofs = [], walls = [];
    const wall = (x0, y0, x1, y1 = base) => walls.push([x0, y0, x1 - x0, y1 - y0]), poly = (col2, ...q) => { const P = Quill.path(g => { for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }); roofs.push([P, col2 || roof]); return P; }, stack = (sx, sy, sw, sh) => roofs.push([Quill.path(g => { g.rect(sx - sw / 2, sy - sh, sw, sh + 4); g.rect(sx - sw / 2 - 1.4, sy - sh - 1.6, sw + 2.8, 3); }), qMix(col, '#7a4a3c', 0.45)]);
    let top = y, wins = [[l, y, bw]];
    if (kind === 0) { const p = bw * R1(0.42, 0.6); stack(X + bw * 0.27, y - p * 0.42, 6, p * 0.36 + 7); wall(l, y, r); poly(null, l - 3, y + 1, X, y - p, r + 3, y + 1); F.push([X, y - p * 0.36, 5, 7]); }
    else if (kind === 1) { const p = clamp(bw * 0.34, 14, 26); stack(l + bw * 0.2, y - p, 7, 9); stack(r - bw * 0.16, y - p, 5, 12); wall(l, y, r); poly(null, l - 2, y + 1, l + p * 0.3, y - p, r - p * 0.3, y - p, r + 2, y + 1); for (let i = 1; i < 4; i++) { const dx = l + bw * i / 4; poly(qMix(col, lite, 0.4), dx - 4.6, y - 1, dx - 4.6, y - p * 0.55, dx, y - p * 0.82, dx + 4.6, y - p * 0.55, dx + 4.6, y - 1); F.push([dx, y - p * 0.3, 4.4, 6]); } }
    else if (kind === 2) { wall(l, y, r); poly(qMix(col, '#fff0cc', 0.14), l - 3, y - 4, r + 3, y - 4, r + 3, y + 2, l - 3, y + 2); const tx = X + Q(-0.2, 0.2) * bw; for (const d of [-7, 7]) L.push([tx + d, y - 4, tx + d * 0.9, y - 14]); L.push([tx - 7, y - 5, tx + 6, y - 13], [tx + 7, y - 5, tx - 6, y - 13]); poly(qMix('#7a5640', col, 0.4 + air * 0.4), tx - 9, y - 13, tx - 8.4, y - 27, tx, y - 34, tx + 8.4, y - 27, tx + 9, y - 13); L.push([tx - 9, y - 17, tx + 9, y - 17], [tx - 9, y - 23, tx + 9, y - 23], [tx - 9.4, y - 27, tx + 9.4, y - 27]); }
    else if (kind === 3) { const d = bw * 0.4; wall(l, y, r); poly(qMix(col, '#fff0cc', 0.12), l - 2, y - 3, r + 2, y - 3, r + 2, y + 2, l - 2, y + 2); roofs.push([Quill.path(g => { g.moveTo(X - d, y - 3); g.lineTo(X - d, y - 11); g.quadraticCurveTo(X - d * 0.95, y - 11 - d * 1.2, X, y - 13 - d * 1.3); g.quadraticCurveTo(X + d * 0.95, y - 11 - d * 1.2, X + d, y - 11); g.lineTo(X + d, y - 3); g.closePath(); }), qMix('#5f7f70', col, 0.4 + air * 0.3)]); poly(lite, X - 3.4, y - 12 - d * 1.24, X - 3.4, y - 20 - d * 1.24, X, y - 27 - d * 1.24, X + 3.4, y - 20 - d * 1.24, X + 3.4, y - 12 - d * 1.24); L.push([X - d, y - 11, X + d, y - 11]); for (const q of [-0.5, 0, 0.5]) L.push([X + d * q * 1.2, y - 11, X + d * q * 0.8, y - 11 - d * 0.8, X + d * q * 0.1, y - 13 - d * 1.25]); }
    else if (kind === 4) { wins = []; let a = bw, yy = y + bh * 0.42; wall(l, yy, r); wins.push([l, yy, bw]); for (let j = 0; j < 2; j++) { const a2 = a * 0.66, y2 = yy - bh * (j ? 0.18 : 0.24); wall(X - a2 / 2, y2, X + a2 / 2, yy + 1); poly(qMix(col, '#fff0cc', 0.14), X - a / 2 - 2, yy - 2, X + a / 2 + 2, yy - 2, X + a / 2 + 2, yy + 2, X - a / 2 - 2, yy + 2); wins.push([X - a2 / 2, y2, a2, yy - 6]); a = a2; yy = y2; } poly(null, X - a / 2 - 1.6, yy + 1, X - a * 0.2, yy - bh * 0.1, X, yy - bh * 0.24, X + a * 0.2, yy - bh * 0.1, X + a / 2 + 1.6, yy + 1); L.push([X, yy - bh * 0.23, X, yy - bh * 0.3]); top = yy; }
    else if (kind === 5) { const tw = bw * 0.44, tx = l + tw / 2, y2 = y + bh * 0.4; wall(l + tw * 0.7, y2, r); poly(null, l + tw * 0.6, y2 + 1, l + tw + bw * 0.06, y2 - bw * 0.26, r - bw * 0.06, y2 - bw * 0.26, r + 3, y2 + 1); wall(l, y, l + tw); poly(null, l - 2.4, y + 1, tx, y - tw * 1.7, l + tw + 2.4, y + 1); L.push([tx, y - tw * 1.66, tx, y - tw * 1.9], [tx - 2.4, y - tw * 1.82, tx + 2.4, y - tw * 1.82]); wins = [[l + tw * 0.7, y2, bw - tw * 0.7], [l, y + tw * 1.1, tw]]; roofs.push([Quill.path(g => g.ellipse(tx, y + tw * 0.56, tw * 0.3, tw * 0.3, 0, 0, 6.3)), o.dark ? '#ecd6a0' : '#e6dcc4']); L.push([tx, y + tw * 0.56, tx, y + tw * 0.36], [tx, y + tw * 0.56, tx + tw * 0.14, y + tw * 0.62]); }
    else if (kind === 6) { const y2 = y + bh * 0.36, hh = bh * 0.36; for (const q of [0.2, 0.52]) { const cx = l + bw * q; poly(qMix('#8a5240', col, 0.4 + air * 0.4), cx - 4.4, y2 + 2, cx - 3, y - (q > 0.4 ? 0 : hh * 0.2), cx + 3, y - (q > 0.4 ? 0 : hh * 0.2), cx + 4.4, y2 + 2); L.push([cx - 3.4, y + 4, cx + 3.4, y + 4]); } wall(l, y2, r); const m = 4; for (let i = 0; i < m; i++) { const a = l + bw * i / m, b = l + bw * (i + 1) / m; poly(null, a, y2 + 1, b - 1, y2 - bw / m * 0.62, b, y2 + 1); } wins = [[l, y2, bw]]; }
    else { const m = bw * 0.5; for (const d of [0, 1]) { const a = l + d * m, y2 = y + (d ? 0 : bh * 0.12), u = m / 2; wall(a, y2, a + m); poly(qMix(d ? col : qMix(col, '#8a5a48', 0.4), lite, 0.12), a - 1, y2 + 1, a - 1, y2 - u * 0.34, a + u * 0.42, y2 - u * 0.34, a + u * 0.42, y2 - u * 0.8, a + u * 0.72, y2 - u * 0.8, a + u * 0.72, y2 - u * 1.2, a + u * 1.28, y2 - u * 1.2, a + u * 1.28, y2 - u * 0.8, a + u * 1.58, y2 - u * 0.8, a + u * 1.58, y2 - u * 0.34, a + m + 1, y2 - u * 0.34, a + m + 1, y2 + 1); F.push([a + u, y2 - u * 0.44, 4, 6]); } wins = [[l, y + bh * 0.12, m], [l + m, y, m]]; }
    function R1(a, b) { return Q(a, b); }
    // the roofs that rise behind the walls, the walls with their dark and their lit side, the pen
    const draw = ([P, q]) => { Quill.fill(c, P, q); const b = P.box(); c.save(); P.on(c); c.clip(); c.fillStyle = rgbaOf(qMix(q, '#1c1824', 0.6), 0.4); c.fillRect(b[0], b[1], b[2] * 0.44, b[3]); c.fillStyle = rgbaOf(qMix(q, '#ffe8bf', 0.5), o.dark ? 0.2 : 0.4); c.fillRect(b[0] + b[2] * 0.78, b[1], b[2] * 0.22, b[3]); c.restore(); };
    for (const [a, b, q, h] of walls) { c.fillStyle = col; c.fillRect(a, b, q, h); const g = c.createLinearGradient(a, 0, a + q, 0); g.addColorStop(0, rgbaOf(deep, 0.75)); g.addColorStop(0.42, rgbaOf(deep, 0.1)); g.addColorStop(0.8, rgbaOf(lite, 0.05)); g.addColorStop(1, rgbaOf(lite, 0.7)); c.fillStyle = g; c.fillRect(a, b, q, h); if (air < 0.7) { c.save(); c.beginPath(); c.rect(a, b, q, h); c.clip(); Quill.dabs(c, [a, b, q, h], [lite, deep, col], Math.min(40, Math.round(q * h / 260)), { size: [10, 34], ang: 1.57, turn: 0.3, a: 0.2, seed }); if (air < 0.5) Quill.hatch(c, [a, b, q * 0.4, Math.min(h, 160)], { ang: -0.95, gap: 4, len: 13, w: 0.7, col: ink, a: 0.4, dens: X0 => clamp(1 - (X0 - a) / (q * 0.42), 0, 0.85), seed }); c.restore(); } }
    roofs.forEach(draw);
    // windows in rows, each floor with its line; a lit one here and there
    const wx = Q.pick([8, 9, 11]), wy = Q.pick([12, 14, 16]), ww = wx * 0.46, wh = wy * 0.56, off = [], on = lit4(), glass = o.dark ? qMix(col, '#0e1020', 0.6) : qMix(col, '#2a2c3a', 0.55); function lit4() { return o.lit.map(() => []); }
    for (const [a, b, q, stop] of wins) { const m = Math.max(1, Math.floor((q - 5) / wx)), x0 = a + (q - (m - 1) * wx) / 2; let f = 0; for (let Y = b + 9; Y < (stop || base) - 5; Y += wy, f++) { if (f % 3 === 0 && f) L.push([a, Y - wy * 0.36, a + q, Y - wy * 0.36]); for (let i = 0; i < m; i++) { const k = Q(), e = [x0 + i * wx - ww / 2, Y, ww, wh]; if (k < o.K) on[Math.floor(k / o.K * o.lit.length) % o.lit.length].push(e); else off.push(e); } } }
    for (const [fx, fy, fw, fh] of F) (Q() < 0.5 ? on[0] : off).push([fx - fw / 2, fy - fh / 2, fw, fh]);
    const boxes = (A, q) => { if (!A.length) return; c.fillStyle = q; c.beginPath(); for (const [a, b, d, h] of A) c.rect(a, b, d, h); c.fill(); }; boxes(off, rgbaOf(glass, 0.85 - air * 0.4)); on.forEach((A, i) => boxes(A, rgbaOf(o.dark ? o.lit[i] : qMix(o.lit[i], '#fff6dc', 0.3), 0.92)));
    if (air < 0.62) { boxes(off.concat(...on).map(([a, b, d, h]) => [a - 0.7, b + h, d + 1.4, 1]), rgbaOf(lite, 0.55)); c.strokeStyle = ink; c.lineWidth = 0.5; c.beginPath(); for (const [a, b, d, h] of off.concat(...on)) c.rect(a, b, d, h); c.stroke(); }
    const lw = 1.15 - air * 0.5; Quill.lines(c, L, lw * 0.8, ink, { wob: 0.25, a: 0.03, b: 0.05, seed }); for (const [P] of roofs) Quill.ink(c, P, lw, ink, { seed, wob: 0.25 }); Quill.lines(c, walls.map(([a, b, , h]) => [a, b, a, b + h]).concat(walls.map(([a, b, q, h]) => [a + q, b, a + q, b + h])), lw, ink, { a: 0, b: 0, wob: 0.35, seed }); if (kind === 2 || kind === 3) Quill.lines(c, [[l, y + 2, r, y + 2]], lw * 0.8, ink, { a: 0, b: 0 });
  },

  // ---------- the ring one goes through, bent wood bound with ribbon. It is drawn every frame, in two halves
  hoop(x, y, r, col, half, t, o = {}) {
    const c = Quill.raw(ctx), k = o.tall ? 1.5708 : 0, f = o.flat || 0.3, a = o.a === undefined ? 1 : o.a, q = this.col(col, '#6a4a30', 0.08), back = half < 0, s0 = back ? Math.PI : 0, s1 = s0 + Math.PI, w = clamp(r * 0.13, 6, 10), arc = (d, lw, cl) => { c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); c.ellipse(0, d, r, r * f, 0, s0, s1); c.stroke(); };
    c.save(); c.translate(x, y); c.rotate(k); c.globalAlpha *= a; c.lineCap = 'butt'; arc(0, w + 2.4, '#2a1c18'); arc(0, w, back ? qMix(q, '#2a1a22', 0.36) : q); c.save(); const len = r * 1.05; c.setLineDash([len * 0.1, len * 0.16]); arc(0, w, back ? '#a8987c' : '#e8dcc0'); c.restore(); arc(back ? 1.5 : -w * 0.26, w * 0.22, rgbaOf('#fff4d4', back ? 0.22 : 0.6)); if (!back) arc(w * 0.32, w * 0.24, 'rgba(42,24,28,0.34)');
    c.setLineDash([1.1, len * 0.13 - 1.1]); arc(0, w, 'rgba(42,28,24,0.62)'); c.setLineDash([]); c.restore();
  },
  // a rope or cable from one place to the other that hangs through by sag
  cord(c, x0, y0, x1, y1, sag = 0, w = 1.6, col = '#4a382c') {
    c = Quill.raw(c); c.lineCap = 'round'; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.strokeStyle = '#231815'; c.lineWidth = w + 1; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (w > 2) { c.setLineDash([w * 0.9, w * 1.3]); c.strokeStyle = 'rgba(255,236,196,0.4)'; c.lineWidth = w * 0.4; c.stroke(); c.setLineDash([]); }
  },
  kite(c, x, y, s, col, t = 0) {
    c = Quill.raw(c); const q = this.col(col, '#c8a878', 0.1), sp = artSprite('gmKite' + col, 60, 80, 30, 34, g => { g = Quill.raw(g); const P = Quill.path(p => { p.moveTo(0, -30); p.lineTo(24, -6); p.lineTo(0, 34); p.lineTo(-24, -6); p.closePath(); }); Quill.fill(g, P, q); g.save(); P.on(g); g.clip(); g.fillStyle = qMix(q, '#f4e6c6', 0.72); g.beginPath(); g.moveTo(0, -30); g.lineTo(24, -6); g.lineTo(0, -6); g.moveTo(0, 34); g.lineTo(-24, -6); g.lineTo(0, -6); g.fill(); g.fillStyle = 'rgba(40,24,34,0.22)'; g.fillRect(-30, -34, 30, 80); Quill.dabs(g, [-24, -30, 48, 64], ['#fff2d2', '#4a2c30'], 14, { size: [10, 26], a: 0.2, ang: 1.2 }); g.restore(); Quill.lines(g, [[0, -30, 0, 34], [-24, -6, 24, -6]], 1.4, '#3a281f', { a: 0, b: 0 }); Quill.ink(g, P, 1.7, '#2e211b', {}); }, 1.5), k = s / 48;
    const T = []; for (let i = 0; i <= 8; i++) T.push(Math.sin(t * 3 - i * 0.8) * i * 1.3, 30 + i * 8); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3 + x) * 0.12); c.scale(k, k); Quill.line(c, T, 1.2, '#3a281f', { smooth: true, a: 0, b: 0.1, wob: 0 }); for (let i = 2; i < 9; i += 2) { const a = T[i * 2], b = T[i * 2 + 1]; c.fillStyle = i & 2 ? q : '#e2d3b0'; c.beginPath(); c.moveTo(a, b); c.lineTo(a - 6, b - 3.4); c.lineTo(a - 5, b + 3.4); c.lineTo(a + 5, b - 3.4); c.lineTo(a + 6, b + 3.4); c.closePath(); c.fill(); c.strokeStyle = '#2e211b'; c.lineWidth = 0.8; c.stroke(); } c.drawImage(sp, -30, -34, 60, 80); c.restore();
  },

  // ---------- light and party
  // a mast for floodlights: legs of iron with braces between them, a ladder, a gallery, a bank of lamps under little hoods
  flood(c, x, y, h, on = true) {
    const iron = '#5c5652', ink = '#241c1c', A = [], B2 = [], at = u => 8.5 - 5 * u, n = Math.max(3, Math.round(h / 24));
    for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, y0 = y - h * u, y1 = y - h * v; A.push([x - at(u), y0, x + at(v), y1], [x + at(u), y0, x - at(v), y1]); B2.push([x - at(v), y1, x + at(v), y1]); }
    Quill.lines(c, A, 1.5, ink, { a: 0, b: 0, wob: 0.1 }); Quill.lines(c, B2, 1.8, ink, { a: 0, b: 0, wob: 0.1 }); for (const d of [-1, 1]) { Quill.line(c, [x + d * at(0), y, x + d * at(1), y - h], 4.4, ink, { a: 0, b: 0, wob: 0.1 }); Quill.line(c, [x + d * at(0) + 0.4, y, x + d * at(1) + 0.4, y - h], 2.6, d > 0 ? '#8c8478' : iron, { a: 0, b: 0, wob: 0.1 }); }
    const foot = Quill.path(g => { g.moveTo(x - 15, y + 1); g.lineTo(x - 12, y - 7); g.lineTo(x + 12, y - 7); g.lineTo(x + 15, y + 1); g.closePath(); }); Quill.form(c, foot, '#8f877c', { seed: 3 });
    QB.beam(c, x - 34, y - h + 3, x + 34, y - h + 3, 4.6, '#6b5847', 2); Quill.lines(c, [[x - 33, y - h + 2, x - 33, y - h - 11], [x + 33, y - h + 2, x + 33, y - h - 11], [x - 33, y - h - 8, x + 33, y - h - 8]], 1.1, ink, { a: 0, b: 0 });
    const F = Quill.path(g => g.rect(x - 31, y - h - 43, 62, 38)); Quill.fill(c, F, '#4a4340'); Quill.shade(c, F, '#171214', { a: 0.6 });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const X = x - 22.5 + i * 15, Y = y - h - 33 + j * 17.5, P = Quill.path(g => g.ellipse(X, Y, 6.2, 6.2, 0, 0, 6.3)), g = c.createRadialGradient(X + 1.5, Y - 2, 0.6, X, Y, 6.4); g.addColorStop(0, on ? '#fffdf0' : '#b8b4a8'); g.addColorStop(0.55, on ? '#ffeab4' : '#8c887e'); g.addColorStop(1, on ? '#d8a858' : '#5c5852'); Quill.fill(c, P, g); Quill.ink(c, P, 1.1, ink, { seed: i + j, wob: 0.1 }); const D = Quill.path(q => { q.moveTo(X - 7, Y - 3); q.quadraticCurveTo(X, Y - 11.4, X + 7, Y - 3); q.quadraticCurveTo(X, Y - 7, X - 7, Y - 3); q.closePath(); }); Quill.fill(c, D, '#6e655c'); Quill.ink(c, D, 0.9, ink, { wob: 0.1 }); }
    Quill.ink(c, F, 1.8, ink, { seed: 6 });
  },
  bunting(c, x0, y0, x1, y1, sag, cols, n = 10) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2, at = u => { const v = 1 - u; return [v * v * x0 + 2 * v * u * mx + u * u * x1, v * v * y0 + 2 * v * u * my + u * u * y1]; }, line = []; for (let i = 0; i <= 16; i++) line.push(...at(i / 16)); const all = Quill.path(() => {}), folds = [], w = clamp(Math.hypot(x1 - x0, y1 - y0) / n * 0.4, 4, 9), h = w * 2.1;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, [x, y] = at(u), q = this.col(cols[i % cols.length], '#a88a62', 0.2), b = Math.sin(i * 2.3 + x0) * 1.6, P = Quill.path(g => { g.moveTo(x - w, y); g.lineTo(x + w, y + 0.4); g.quadraticCurveTo(x + w * 0.6 + b * 0.4, y + h * 0.6, x + b, y + h); g.quadraticCurveTo(x - w * 0.6 + b * 0.2, y + h * 0.5, x - w, y); g.closePath(); }); Quill.fill(c, P, q); c.fillStyle = rgbaOf(qMix(q, '#2a1a24', 0.6), 0.34); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 0.1, y); c.quadraticCurveTo(x - w * 0.2, y + h * 0.5, x + b, y + h); c.quadraticCurveTo(x - w * 0.6, y + h * 0.5, x - w, y); c.fill(); all.s.push(...P.s); folds.push([x + w * 0.3, y + 1, x + w * 0.16 + b * 0.5, y + h * 0.6]); }
    Quill.ink(c, all, 0.85, '#33251f', { seed: 4, wob: 0.12 }); Quill.lines(c, folds, 0.6, 'rgba(50,32,30,0.5)', {}); Quill.line(c, line, 1.5, '#33251f', { a: 0, b: 0, wob: 0.15 });
  },
  // a shaft of light: warm and thin, with the edge of a brush in it
  beam(x, y, ang, len, w, col, a) {
    const c = Quill.raw(ctx), q = this.col(col, '#f0dcb0', 0.3); c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter'; for (const [k, b] of [[1, 0.4], [0.78, 0.3], [0.45, 0.24]]) { const g = c.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, rgbaOf(q, a * b * 1.2)); g.addColorStop(0.5, rgbaOf(q, a * b * 0.6)); g.addColorStop(1, rgbaOf(q, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(-w * 0.1 * k, 0); c.lineTo(-w / 2 * k, -len); c.lineTo(w / 2 * k, -len); c.lineTo(w * 0.1 * k, 0); c.closePath(); c.fill(); } c.restore();
  },
  // rockets: a trail, then a chrysanthemum of brush strokes that droops and burns out
  fireworks(t, n, box, cols = ['#e8b45c', '#d9785c', '#e8e0c4', '#9fb8c0', '#c99a4a']) {
    if (reduceMotion) t = 3; const c = Quill.raw(ctx), P = 3.6; cols = cols.map(q => qMix(this.col(q, '#e8c078', 0.3), '#ffe6b0', 0.2)); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const sliver = (X, Y, a, l, w) => { const co = Math.cos(a), si = Math.sin(a); c.moveTo(X - si * w, Y + co * w); c.lineTo(X + co * l, Y + si * l); c.lineTo(X + si * w, Y - co * w); };
    for (let i = 0; i < n; i++) {
      const tt = t + i * P / n + i * 0.37, k = Math.floor(tt / P), u = (tt / P - k) * P, h = hash(k * 7 + i, 41), x = box[0] + (h % 1000) / 1000 * box[2], y = box[1] + ((h >>> 10) % 1000) / 1000 * box[3], col = cols[(h >>> 20) % cols.length], r0 = 48 + (h >>> 5) % 46;
      if (u < 0.8) { const e = u / 0.8, yy = y + (H - y) * (1 - e) * (1 - e); c.fillStyle = rgbaOf(col, 0.6); c.beginPath(); sliver(x, yy, 1.5708 + Math.sin(k) * 0.08, 44 * (1 - e) + 10, 1.5); c.fill(); }
      else if (u < 2.9) {
        const v = (u - 0.8) / 2.1, e = 1 - Math.pow(1 - v, 3), al = 1 - v * v * v; for (let ring = 0; ring < 3; ring++) { const q = [1, 0.72, 0.42][ring]; c.fillStyle = rgbaOf(ring === 1 ? '#fff0cc' : col, al * [0.75, 0.6, 0.7][ring]); c.beginPath(); for (let j = 0; j < 22 - ring * 4; j++) { const g = j * 6.283 / (22 - ring * 4) + (h & 7) + ring * 0.2, m = r0 * q * e * (0.9 + 0.2 * ((j * 7 + h) % 5) / 5), dr = 30 * v * v * (0.6 + q * 0.6), X = x + Math.cos(g) * m, Y = y + Math.sin(g) * m + dr, ta = Math.atan2(-Math.sin(g) * m - dr * 1.6, -Math.cos(g) * m); sliver(X, Y, ta, 6 + r0 * 0.3 * (1 - v) * q, 1.25 * (1 - v * 0.5)); } c.fill(); }
        if (v < 0.35) { const q = softPuff(col), s = r0 * 1.5; c.globalAlpha = (0.35 - v) * 0.8; c.drawImage(q, x - s, y - s, s * 2, s * 2); c.globalAlpha = 1; }
      }
    }
    c.restore();
  },

  // ---------- the three judges, about 60 px high at s = 1: an owl with spectacles, a penguin in a top hat, a frog with a bow tie
  judge(c, kind, x, y, s, card, t) {
    c = Quill.raw(c); const b = Math.sin(t * 2.4 + kind * 2) * 1.1, sp = artSprite('gmJudge' + kind, 70, 84, 35, 78, g => this.sitter(Quill.raw(g), kind), 1.6); c.save(); c.translate(x, y); c.scale(s, s); c.save(); c.scale(1 + b * 0.006, 1 - b * 0.012); c.drawImage(sp, -35, -78, 70, 84); c.restore();
    if (card) { const cs = artSprite('gmCard' + card.str + (card.col || ''), 64, 66, 32, 34, g => { g = Quill.raw(g); QB.beam(g, 0, 8, 0, 30, 4.6, '#8a6238', 3); const q = this.col(card.col || '#c98a3a', '#a07848', 0.15), P = Quill.path(p => { p.moveTo(-26, -29); p.lineTo(26.6, -30); p.lineTo(26, 9.4); p.lineTo(-26.6, 10); p.closePath(); }); Quill.fill(g, P, '#efe3c8'); g.save(); P.on(g); g.clip(); Quill.dabs(g, [-27, -30, 54, 40], ['#fffaea', '#d2bd94'], 14, { size: [14, 40], a: 0.4 }); g.restore(); const I = Quill.path(p => p.rect(-22.6, -26, 45.4, 32.4)); Quill.ink(g, I, 1.7, q, { even: true, wob: 0.2 }); Quill.ink(g, P, 1.8, '#2e211b', { seed: 3 }); g.fillStyle = '#2b2024'; g.font = '900 28px "Overlock", "Lilita One"'; /* (not in Almendra: its 1 is a capital I, and a ten reads IO) */ g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(card.str, 0, -8.6); }, 1.6); c.save(); c.translate(19, -64 + b); c.rotate(0.05 + b * 0.02); c.drawImage(cs, -32, -34, 64, 66); c.restore(); }
    c.restore();
  },
  sitter(c, kind) {
    const w = 1.5, eye = (x, y, r, lid) => { const P = Quill.path(g => g.ellipse(x, y, r, r, 0, 0, 6.3)); Quill.fill(c, P, '#f2e8cf'); c.fillStyle = '#8a5a24'; c.beginPath(); c.arc(x, y + 0.4, r * 0.68, 0, 6.3); c.fill(); c.fillStyle = '#1e1618'; c.beginPath(); c.arc(x, y + 0.4, r * 0.42, 0, 6.3); c.fill(); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(x + r * 0.2, y - r * 0.18, r * 0.16, 0, 6.3); c.fill(); if (lid) { c.save(); P.on(c); c.clip(); c.fillStyle = lid; c.fillRect(x - r, y - r, r * 2, r * 0.62); c.restore(); Quill.line(c, [x - r, y - r * 0.38, x + r, y - r * 0.38], 1, '#2a1f1a', {}); } Quill.ink(c, P, 1.1, '#2a1f1a', { wob: 0.1 }); };
    c.lineJoin = c.lineCap = 'round';
    if (kind === 0) {
      const B = Quill.path(g => { g.moveTo(-17, 2); g.bezierCurveTo(-25, -20, -22, -44, -16, -54); g.quadraticCurveTo(-11, -47, -5, -48.4); g.quadraticCurveTo(0, -49.4, 5, -48.4); g.quadraticCurveTo(11, -47, 16, -54); g.bezierCurveTo(22, -44, 25, -20, 17, 2); g.closePath(); }), feather = []; const R = Brush.rng(4);
      Quill.form(c, B, '#8f6440', { seed: 2, ang: 1.5, w, mark: () => { const F = Quill.path(g => g.ellipse(0, -14, 12, 18, 0, 0, 6.3)); Quill.fill(c, F, '#d8bf92'); for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) { const X = i * 5 + (j & 1) * 2.5, Y = -27 + j * 6.4; feather.push([X - 2, Y, X, Y + 3, X + 2, Y]); } Quill.lines(c, feather, 0.9, '#7a5532', { smooth: true }); Quill.fur(c, [-24, -46, 48, 48], ['#5c3c28', '#b8895a'], 26, () => 1.5, { keep: (X, Y) => (X * X) / 150 + (Y + 14) * (Y + 14) / 330 > 1.05, l0: 4, l1: 9, w: 1.2, seed: R.int(1, 9) }); } });
      const D = Quill.path(g => { g.ellipse(-7, -35, 9.4, 9.8, 0.2, 0, 6.3); g.ellipse(7, -35, 9.4, 9.8, -0.2, 0, 6.3); }); Quill.fill(c, D, '#cdaa78'); Quill.ink(c, D, 0.8, '#5a3c28', { wob: 0.2 }); eye(-7, -35, 5.4, '#a87e50'); eye(7, -35, 5.4, '#a87e50');
      const G = Quill.path(g => { g.ellipse(-7, -35, 7.4, 7.2, 0, 0, 6.3); g.ellipse(7, -35, 7.4, 7.2, 0, 0, 6.3); }); Quill.ink(c, G, 1.5, '#a07a34', { even: true, wob: 0.05 }); Quill.line(c, [-1, -36.4, 1, -36.4], 1.5, '#a07a34', {}); const K = Quill.path(g => { g.moveTo(-3, -31.6); g.quadraticCurveTo(0, -34, 3, -31.6); g.quadraticCurveTo(1.6, -26.6, 0, -24.4); g.quadraticCurveTo(-1.6, -26.6, -3, -31.6); g.closePath(); }); Quill.fill(c, K, '#c98c3a'); Quill.ink(c, K, 1, '#2a1f1a', { wob: 0.1 });
      for (const d of [-1, 1]) { const W2 = Quill.path(g => { g.moveTo(d * 17, -30); g.quadraticCurveTo(d * 27, -16, d * 17, 0); g.quadraticCurveTo(d * 13, -14, d * 17, -30); g.closePath(); }); Quill.form(c, W2, '#6e4a30', { seed: 5 + d, w: 1.2, shade: 0.4 }); }
    } else if (kind === 1) {
      const B = Quill.path(g => { g.moveTo(-15, 2); g.bezierCurveTo(-22, -16, -18, -50, 0, -51); g.bezierCurveTo(18, -50, 22, -16, 15, 2); g.closePath(); }); Quill.form(c, B, '#3c4048', { seed: 3, ang: 1.5, w, mark: () => { const F = Quill.path(g => { g.moveTo(-10, 4); g.bezierCurveTo(-15, -14, -9, -29, -3, -30); g.lineTo(3, -30); g.bezierCurveTo(9, -29, 15, -14, 10, 4); g.closePath(); }); Quill.fill(c, F, '#ece2cc'); Quill.dabs(c, [-12, -30, 24, 34], ['#fffaea', '#c2b498'], 12, { size: [8, 20], ang: 1.5, a: 0.4 }); const M = Quill.path(g => { g.ellipse(-4.8, -38, 5.6, 6.6, 0.2, 0, 6.3); g.ellipse(4.8, -38, 5.6, 6.6, -0.2, 0, 6.3); }); Quill.fill(c, M, '#ece2cc'); } });
      eye(-4.8, -38.4, 3.5, '#50545c'); eye(4.8, -38.4, 3.5, '#50545c'); const K = Quill.path(g => { g.moveTo(-4.4, -34); g.quadraticCurveTo(0, -37, 4.4, -34); g.quadraticCurveTo(0, -27.6, -4.4, -34); g.closePath(); }); Quill.fill(c, K, '#c98c3a'); Quill.ink(c, K, 1, '#2a1f1a', { wob: 0.1 }); const T1 = Quill.path(g => { g.moveTo(0, -25.4); g.lineTo(-8, -29.4); g.lineTo(-7.6, -20.8); g.closePath(); g.moveTo(0, -25.4); g.lineTo(8, -29.4); g.lineTo(7.6, -20.8); g.closePath(); }); Quill.fill(c, T1, '#9c4038'); Quill.ink(c, T1, 1, '#2a1f1a', { wob: 0.1 });
      for (const d of [-1, 1]) { const W2 = Quill.path(g => { g.moveTo(d * 15.4, -28); g.quadraticCurveTo(d * 25, -14, d * 20, -3); g.quadraticCurveTo(d * 13, -12, d * 15.4, -28); g.closePath(); }); Quill.form(c, W2, '#33363e', { seed: 5 + d, w: 1.2, shade: 0.4 }); }
      const Hh = Quill.path(g => { g.moveTo(-9.6, -50); g.quadraticCurveTo(-11, -62, -10.4, -73); g.quadraticCurveTo(0, -75.4, 10.4, -73); g.quadraticCurveTo(11, -62, 9.6, -50); g.closePath(); }); Quill.form(c, Hh, '#2f2a30', { seed: 7, w, ang: 1.5, mark: () => { c.fillStyle = '#9c4038'; c.fillRect(-14, -57, 28, 5); c.fillStyle = 'rgba(255,240,210,0.26)'; c.fillRect(4, -76, 3, 26); } }); const E = Quill.path(g => { g.moveTo(-17, -51); g.quadraticCurveTo(0, -46.4, 17, -51); g.quadraticCurveTo(0, -54.6, -17, -51); g.closePath(); }); Quill.form(c, E, '#2f2a30', { w: 1.3, shade: 0.3 });
    } else {
      const B = Quill.path(g => { g.moveTo(-18, 2); g.bezierCurveTo(-28, -16, -22, -42, -10, -43); g.quadraticCurveTo(0, -40.6, 10, -43); g.bezierCurveTo(22, -42, 28, -16, 18, 2); g.closePath(); }); for (const d of [-1, 1]) { const E = Quill.path(g => g.ellipse(d * 9.6, -44, 8.4, 8.2, 0, 0, 6.3)); Quill.form(c, E, '#7c944e', { seed: 4, w: 1.3 }); }
      Quill.form(c, B, '#72904a', { seed: 5, ang: 1.5, w, mark: () => { const F = Quill.path(g => g.ellipse(0, -8, 13, 14, 0, 0, 6.3)); Quill.fill(c, F, '#d4d09c'); c.fillStyle = 'rgba(62,84,40,0.6)'; for (const [a, b, r] of [[-15, -22, 2.6], [15, -18, 3], [-12, -34, 1.8], [18, -30, 2], [-19, -9, 2]]) { c.beginPath(); c.ellipse(a, b, r, r * 0.8, 0.3, 0, 6.3); c.fill(); } } }); eye(-9.6, -45, 5.6, '#8ca45c'); eye(9.6, -45, 5.6, '#8ca45c'); Quill.lines(c, [[-13, -31, -6, -27, 0, -26, 6, -27, 13, -31]], 1.6, '#2a2a1c', { smooth: true, wob: 0.1 }); c.fillStyle = '#2a2a1c'; c.beginPath(); c.arc(-2, -34, 0.8, 0, 6.3); c.arc(2, -34, 0.8, 0, 6.3); c.fill();
      const T1 = Quill.path(g => { g.moveTo(0, -20.4); g.lineTo(-9, -25); g.lineTo(-8.6, -15.4); g.closePath(); g.moveTo(0, -20.4); g.lineTo(9, -25); g.lineTo(8.6, -15.4); g.closePath(); }); Quill.fill(c, T1, '#3f6484'); Quill.ink(c, T1, 1, '#2a1f1a', { wob: 0.1 }); for (const d of [-1, 1]) Quill.line(c, [d * 17, -20, d * 24, -8, d * 18, 0], 4.6, '#4e6634', { smooth: true, a: 0.1, b: 0.1 });
    }
  },
};
Quill.pens(GPen, ['star5', 'fan', 'stand', 'city', 'flood', 'bunting', 'judge', 'sitter']);
// from here on GAMES.stand(...) and the rest ask, every time, which look is on
for (const k of ['star5', 'fan', 'stand', 'city', 'hoop', 'flood', 'bunting', 'beam', 'fireworks', 'judge']) { const old = GAMES[k]; GAMES[k] = function (...a) { return Quill.on() ? GPen[k](...a) : old.apply(GAMES, a); }; }
Object.assign(GAMES, { cord: (...a) => GPen.cord(...a), kite: (...a) => GPen.kite(...a) });
// mountains whose feet stand in even haze, so that the strip has no seam where it repeats. The colour to go on with below it: GAMES.haze(o.haze)
GAMES.haze = q => hexOf(Quill.tone(q));
GAMES.range = (c, w, h, o) => { Brush.range(c, w, h, o); c = Quill.raw(c); const q = GAMES.haze(o.haze || o.col), y = o.base - o.amp * 0.16, y1 = o.base + o.amp * 0.1, g = c.createLinearGradient(0, y, 0, y1); g.addColorStop(0, rgbaOf(q, 0)); g.addColorStop(1, q); c.fillStyle = g; c.fillRect(0, y, w, y1 - y + 0.5); c.fillStyle = q; c.fillRect(0, y1, w, h - y1); };

// what the two run through on the loading screen (js/loading.js): the town in the evening, the park, the stands behind their fence
Backdrop.scene('summergames', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#54688a'], [0.3, '#94889a'], [0.56, '#d8a084'], [0.8, '#efc48c'], [1, '#f4dcae']], { sun: [770, 170, 34, '#ffd290'], seed: 4 }); },
  clouds: { n: 6, y: [70, 210], w: [160, 380], pal: { lite: '#fff0d6', mid: '#e8c0a4', dark: '#a88694' }, speed: 5, par: 0.04 },
  layers: [
    { par: 0.08, w: 1.5, paint(c, w, h, R, p) { GAMES.city(c, w, 420, R, p, { col: '#a87f74', n: 26, min: 90, max: 240, k: 0.26, haze: '#e6b48c', air: 0.42 }); c.fillStyle = '#a08a7c'; c.fillRect(0, 418, w, h - 418); } },
    { par: 0.2, w: 1.6, paint(c, w, h, R, p) { const a = Quill.air, f = Brush.ridge(9, w, 396, 16, 3); Quill.air = 0.22; Brush.hill(c, w, h, f, { top: '#8a9460', bot: '#66784a', rim: '#d9cf8c', tex: 'grass', seed: 4 }); for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.9)) * w / 20, s = R(110, 190), l = R.pick(['#6f8450', '#7f8c4c', '#5f7a4c', '#94884a']); p(x, s * 0.7, X => Brush.tree(c, X, f(((x % w) + w) % w) + 10, s, { leaf: l }, i + 3, i % 4 === 1 ? 'poplar' : 'oak')); } Quill.air = a; } },
    { par: 0.45, w: 2, paint(c, w, h, R, p) {
      const q = Quill.raw(c), cols = ['#a8503a', '#e0d0a8', '#4a6a88', '#c9a452']; for (const x of [430, 1390]) { GAMES.stand(q, x - 330, 250, 660, { rows: 6, rh: 27, s: 1.1, dim: 0, step: '#a08474', seed: x }); for (const d of [-336, 0, 336]) QB.beam(q, x + d, 420, x + d, 206, 11, '#6e5038', 3); QB.boards(q, x - 356, 192, 712, 26, '#8d5a44', 7, { row: 13 }); GAMES.bunting(q, x - 350, 220, x + 350, 220, 16, cols, 18); }
      QB.boards(q, 0, 396, w, 74, '#8d6844', 7, { up: true, row: 20, nails: 0 }); for (let i = 0; i < 16; i++) { const x = i * 120, P = Quill.path(g => { g.moveTo(x + 6, 402); g.lineTo(x + 114, 402); g.bezierCurveTo(x + 104, 436, x + 82, 450, x + 60, 451); g.bezierCurveTo(x + 38, 450, x + 16, 436, x + 6, 402); g.closePath(); }); Quill.form(q, P, cols[i & 3], { seed: i, w: 1.5 }); } QB.beam(q, -6, 397, w + 6, 397, 9, '#9a7148', 3);
      q.fillStyle = '#66784a'; q.fillRect(0, 468, w, h - 468); QB.grass(q, 0, w, () => 474, 14, ['#54683e', '#76884e', '#97a05c'], 3);
    } },
  ],
});
