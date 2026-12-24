/* Pip & Bo - Level 5-4 Rising Lava: everything that moves or changes (the hooks of MODES.lava that draw): steps, buttons,
   round stones, masks, rocks, the lava, the ride, the landing, and the little there is on the screen. */
'use strict';

PICKUP_ART.lavagem = (c, t) => { // a little gold sun with a green stone in it
  const k = 0.5 + 0.5 * Math.sin(t * 3); c.fillStyle = '#8a5416'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * 0.7854); c.beginPath(); c.moveTo(-3.2, -6.4); c.lineTo(0, -11.4); c.lineTo(3.2, -6.4); c.fill(); c.restore(); }
  c.fillStyle = '#ffd05a'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * 0.7854); c.beginPath(); c.moveTo(-2.1, -6.4); c.lineTo(0, -9.8); c.lineTo(2.1, -6.4); c.fill(); c.restore(); }
  c.fillStyle = '#8a5416'; c.beginPath(); c.arc(0, 0, 7.6, 0, 6.3); c.fill(); c.fillStyle = '#ffc53d'; c.beginPath(); c.arc(0, -0.4, 6.5, 0, 6.3); c.fill(); c.fillStyle = '#0f7d6c'; c.beginPath(); c.arc(0, 0, 4.4, 0, 6.3); c.fill(); c.fillStyle = '#3fd0ae'; c.beginPath(); c.arc(-0.4, -0.6, 3.5, 0, 6.3); c.fill();
  c.fillStyle = `rgba(255,255,255,${0.55 + 0.4 * k})`; c.beginPath(); c.arc(-1.6, -1.9, 1.2, 0, 6.3); c.fill();
};
// the great wheels of the works: x, height over the floor, radius, teeth, how fast and which way, height of the floor its post stands on
const LAVA_WHEELS = [[430, 9, 70, 12, 1, 0], [770, 22, 84, 14, -1, 14], [452, 28.5, 58, 10, 1, 14], [744, 41, 72, 12, -1, 33], [520, 43.4, 40, 8, 1.7, 33]];
const LAVA_CAST = {
  wheelPost(c0, l) { const c = Quill.raw(c0), I = LAVA_INK; I.timber(c, -14, 26, -24, l, 9, '#4d3b34', 5); I.timber(c, 14, 26, 24, l, 9, '#4d3b34', 6); I.timber(c, 0, -8, 0, l, 17, '#5c463b', 7); for (let y = 90; y < l - 20; y += 120) I.timber(c, -22, y, 22, y - 4, 8, '#503c34', y); },
  cog(c0, r, n) {
    const c = Quill.raw(c0), ink = '#1f1517', P = Quill.path(g => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, w = 3.1416 / n, p = (q, u) => g.lineTo(Math.cos(a + u * w) * r * q, Math.sin(a + u * w) * r * q); if (!i) g.moveTo(Math.cos(a - 0.62 * w) * r * 0.9, Math.sin(a - 0.62 * w) * r * 0.9); p(0.9, -0.6); p(1.07, -0.36); p(1.07, 0.36); p(0.9, 0.6); p(0.9, 1); } g.closePath(); }); Quill.form(c, P, '#7a5c3c', { size: [r * 0.2, r * 0.5], per: 220, ink, seed: n, shade: 0.42, w: 2 });
    const ring = q => Quill.path(g => g.ellipse(0, 0, r * q, r * q, 0, 0, 6.3)); Quill.lines(c, [0.83, 0.79].map(q => { const o = []; for (let i = 0; i <= 40; i++) o.push(Math.cos(i * 0.15708) * r * q, Math.sin(i * 0.15708) * r * q); return o; }), 1.3, ink, { wob: 0.2, a: 0, b: 0 });
    // five windows between the spokes, cut right through
    const holes = [], m = 5; for (let i = 0; i < m; i++) holes.push(Quill.path(g => { const a = i / m * 6.2832, w = 0.44; g.arc(0, 0, r * 0.72, a - w, a + w); g.lineTo(Math.cos(a + w * 0.62) * r * 0.34, Math.sin(a + w * 0.62) * r * 0.34); g.arc(0, 0, r * 0.34, a + w * 0.62, a - w * 0.62, true); g.closePath(); })); c.globalCompositeOperation = 'destination-out'; for (const H1 of holes) Quill.fill(c, H1, '#000'); c.globalCompositeOperation = 'source-over'; for (const H1 of holes) Quill.ink(c, H1, 1.9, ink, { seed: 4 });
    for (let i = 0; i < 15; i++) { const a = (i + 0.5) / 15 * 6.2832, x = Math.cos(a) * r * 0.79, y = Math.sin(a) * r * 0.79; c.fillStyle = ink; c.beginPath(); c.arc(x, y, r * 0.034 + 0.6, 0, 6.3); c.fill(); c.fillStyle = '#c49a5c'; c.beginPath(); c.arc(x + 0.4, y - 0.4, r * 0.026, 0, 6.3); c.fill(); } Quill.form(c, ring(0.25), '#8d6b42', { size: [6, 14], ink, seed: 6 });
  },
  hub(c0) { const c = Quill.raw(c0), P = Quill.path(g => { for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * 1.0472) * 9, Math.sin(i * 1.0472) * 9); g.closePath(); }); Quill.form(c, P, '#c59650', { size: [4, 10], seed: 3 }); c.fillStyle = '#2a1a16'; c.beginPath(); c.arc(0, 0, 3, 0, 6.3); c.fill(); },
  torch(c0) {
    const c = Quill.raw(c0), ink = '#1f1416', L = Quill.path(g => { g.moveTo(-3.4, 8); g.lineTo(3.4, 8); g.lineTo(2, 46); g.lineTo(-2, 46); g.closePath(); }), K = Quill.path(g => { g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(6, 13); g.quadraticCurveTo(0, 17, -6, 13); g.closePath(); }), A = Quill.path(g => g.roundRect(-9, 23, 18, 8, 2)); c.fillStyle = 'rgba(12,6,12,0.4)'; c.fillRect(-8, 8, 6, 40);
    Quill.form(c, L, '#6d4a33', { size: [5, 14], ink, seed: 3 }); Quill.form(c, A, '#5a4a4c', { size: [4, 9], ink, seed: 5 }); for (const x of [-6, 6]) { c.fillStyle = '#d8bd8c'; c.beginPath(); c.arc(x, 27, 1.3, 0, 6.3); c.fill(); } Quill.form(c, K, '#a8743a', { size: [5, 14], ink, seed: 7 }); Quill.lines(c, [[-8, 3.4, 8, 3.4], [-3, 5, -2, 14], [3, 5, 2, 14]], 1, ink, { wob: 0.1 }); const R = Quill.path(g => g.roundRect(-11, -3, 22, 5, 2)); Quill.form(c, R, '#d0a058', { size: [4, 9], ink, seed: 2, shade: 0.3 });
  },
  // one tile of a step in a player's colour: a glazed stone that has slid out of the wall. k: 0 left end, 1 middle, 2 right end, 3 alone
  step(own, k, v = 0) {
    return artSprite('lavastep' + own + k + v, 48, 52, 9, 5, c0 => {
      const c = Quill.raw(c0), col = own ? '#4a8cc6' : '#de6a3c', ink = own ? '#14202e' : '#2c1512', lf = k === 0 || k === 3, rt = k === 2 || k === 3, x0 = lf ? 0.6 : -0.6, x1 = rt ? 29.4 : 30.6, e = v ? 1 : 0, h = InkLand.h;
      c.fillStyle = 'rgba(12,6,14,0.42)'; c.beginPath(); c.moveTo(x0 - (lf ? 6 : 0), 8); c.lineTo(x0, 4); c.lineTo(x1, 4); c.lineTo(x1, 32); c.lineTo(x1 - (rt ? 5 : 0), 39); c.lineTo(x0 - (lf ? 6 : 0), 39); c.fill();
      const P = Quill.path(g => { g.moveTo(x0 + (lf ? 2 : 0), 0); g.lineTo(x1 - (rt ? 2 : 0), 0); g.lineTo(x1, rt ? 3 : 0); g.lineTo(x1, 27); g.lineTo(x1 - (rt ? 3 : 0), 30); if (e) { g.lineTo(18, 30); g.lineTo(15, 28.2); g.lineTo(11, 30); } g.lineTo(x0 + (lf ? 3 : 0), 30); g.lineTo(x0, 27); g.lineTo(x0, lf ? 3 : 0); g.closePath(); }); Quill.fill(c, P, col); const Q = Quill.brush(c); for (let i = 0; i < 9; i++) Q.dab(4 + 22 * h(i, own + v), 10 + 17 * h(i, own + v + 5), 0.1, 15 + 12 * h(i, 7), 0.4, i % 3 === 0 ? qMix(col, '#ffe9bd', 0.34) : i % 3 === 1 ? qMix(col, '#251522', 0.3) : col, 1 + (i & 3), 0.5); Q.done();
      c.fillStyle = Brush.a('#1c0f1a', 0.3); c.fillRect(x0 + (lf ? 0.5 : 0), 23.6, x1 - x0 - (lf ? 0.5 : 0), 5.6); if (lf) c.fillRect(x0 + 0.5, 8, 3.4, 16); LAVA_INK.glyph(c, 15, 18, own ? 3 : 1, 7, { ink, lite: '#ffeec6' }, qMix(col, '#ffe9bd', 0.62), 1); Quill.hatch(c, [x0, 9, 11, 20], { ang: -0.9, gap: 3, len: 8, w: 0.85, col: ink, a: 0.5, dens: (x, y) => clamp((y - 12 - x) / 14, 0, 1), seed: 3 + v });
      // the worn tread on top
      const D = Quill.path(g => { g.moveTo(x0 - (lf ? 1.6 : 0), -0.8); g.lineTo(x1 + (rt ? 1.6 : 0), -0.8); g.lineTo(x1 + (rt ? 1.6 : 0), 6.4); g.lineTo(x0 - (lf ? 1.6 : 0), 6.4); g.closePath(); }), top = qMix(col, '#ffeccb', 0.52); c.fillStyle = 'rgba(28,14,24,0.34)'; c.fillRect(x0, 6.4, x1 - x0, 2.6); Quill.fill(c, D, top); c.fillStyle = Brush.a('#fffaf0', 0.8); c.fillRect(x0, -0.4, x1 - x0, 1.8); c.fillStyle = Brush.a(ink, 0.24); c.fillRect(x0, 4.4, x1 - x0, 1.8); const S = []; for (let i = 0; i < 3; i++) S.push([3 + i * 10, 5, 3 + i * 10, 2.8, 7 + i * 10, 2.8, 7 + i * 10, 5]); Quill.lines(c, S, 0.8, Brush.a(ink, 0.7), { wob: 0.1, a: 0, b: 0 });
      const L = [[x0 - (lf ? 1.6 : 0), 6.4, x1 + (rt ? 1.6 : 0), 6.4]], H = [[x0 + (lf ? 3 : 0), 30, x1 - (rt ? 3 : 0), 30]]; if (lf) H.push([x0 - 1.6, -0.8, x0 - 1.6, 6.4], [x0, 7, x0, 27, x0 + 3, 30]); if (rt) L.push([x1 + 1.6, -0.8, x1 + 1.6, 6.4], [x1, 7, x1, 27, x1 - 3, 30]); else L.push([30, 7, 30, 30]); L.push([x0 - (lf ? 1.6 : 0), -0.8, x1 + (rt ? 1.6 : 0), -0.8]); Quill.lines(c, L, 1.25, ink, { wob: 0.2, seed: 3 + v, a: 0, b: 0 }); Quill.lines(c, H, 2, ink, { wob: 0.2, seed: 6 + v, a: 0, b: 0 });
    }, 1.4);
  },
  // the face of a stone mask on a side wall; now: 0 resting, 1 the eyes glow, 2 fire. u: how far along
  mask(m) {
    const st = G.mst, x = m.side ? (LAVA.off + 31) * T - 4 : (LAVA.off + 1) * T + 4, y = m.r * T + 4, s = 118, on = m.sec === st.sec && G.mode !== 'title', u = m.u || 0, heat = !on ? 0 : m.now === 1 ? u : m.now === 2 ? 1 - Math.max(0, u - 0.8) * 5 : 0;
    const sh = m.now === 1 && on && !reduceMotion ? Math.sin(G.clock * 60) * 1.2 * u : 0;
    blitSprite(artSprite('lavamask' + m.side, 170, 190, 85, 116, c => LAVA_INK.face(Quill.raw(c), 0, 0, s, LAVA_PAL[1], 21 + m.side, { col: m.side ? '#6f8f86' : '#b57c50', hollow: 1, glow: 0.24 }), 1.4), x + sh, y);
    if (heat > 0) { const f = lavaFire(heat, u); for (const d of [-1, 1]) { ctx.fillStyle = f(0.9); ctx.beginPath(); ctx.ellipse(x + sh + d * 0.2 * s, y - 0.03 * s, s * 0.1, s * 0.075, d * 0.1, 0, 6.3); ctx.fill(); ctx.fillStyle = `rgba(255,248,206,${heat})`; circle(x + sh + d * 0.2 * s, y - 0.03 * s, s * 0.035); ctx.fill(); } ctx.fillStyle = f(0.8); rr(x + sh - 0.22 * s, y + 0.3 * s, 0.44 * s, 0.09 * s, 5); ctx.fill(); Lumen.lamp(x, y, 170, '#ff9a4a', heat * 1.1); }
    m.x = x; m.y = y;
  },
  fire(m) {
    if (m.sec !== G.mst.sec || m.now !== 2) return; const u = m.u, len = Math.min(1, u * 5) * m.reach * T, d = m.side ? -1 : 1, x0 = m.side ? (LAVA.off + 31) * T : (LAVA.off + 1) * T, y = m.r * T + T / 2, fade = u > 0.82 ? (1 - u) / 0.18 : 1, t = G.clock;
    ctx.save(); ctx.globalAlpha = fade; for (const [k, col] of [[1, '#d8431f'], [0.72, '#ff8a2e'], [0.4, '#ffe08a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y - 6 * k); for (let i = 0; i <= 12; i++) { const q = i / 12, w = (7 + q * 9) * k * (1 - Math.pow(q, 6)); ctx.lineTo(x0 + d * len * q, y - w + Math.sin(t * 34 - q * 12 + k * 2) * 3 * q); } for (let i = 12; i >= 0; i--) { const q = i / 12, w = (7 + q * 9) * k * (1 - Math.pow(q, 6)); ctx.lineTo(x0 + d * len * q, y + w + Math.sin(t * 29 - q * 11 + k) * 3 * q); } ctx.fill(); }
    ctx.restore(); for (const q of [0.25, 0.65, 0.95]) Lumen.lamp(x0 + d * len * q, y, 150, '#ff8a3c', 0.9 * fade); if (!reduceMotion && Math.random() < 0.5) FX.sparks(x0 + d * len * Math.random(), y, 1, '#ffb35c', m.side ? 3.14 : 0, 0.5, 260);
  },
  // the round stone: w wide, its top at 0
  disc(w, sun) {
    return artSprite('lavadisc' + w, w + 48, 90, w / 2 + 24, 14, c0 => {
      const c = Quill.raw(c0), col = sun ? '#c1975a' : '#a98f72', h = sun ? 38 : 28, ink = '#241619', p = { ink, lite: '#ffeec6' }, B = Quill.path(g => { g.moveTo(-w / 2 + 1, 6); g.lineTo(w / 2 - 1, 6); g.lineTo(w / 2 - 5, h - 9); g.quadraticCurveTo(w * 0.3, h + 3, 0, h + 4); g.quadraticCurveTo(-w * 0.3, h + 3, -w / 2 + 5, h - 9); g.closePath(); });
      c.fillStyle = 'rgba(12,6,14,0.4)'; c.beginPath(); c.ellipse(-4, h + 2, w * 0.47, 8, 0, 0, 6.3); c.fill(); Quill.form(c, B, col, { size: [12, 40], per: 110, ink, seed: 4, shade: 0.5, w: 2 }); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(30,14,26,0.5)'); g.addColorStop(0.3, 'rgba(30,14,26,0)'); g.addColorStop(0.72, 'rgba(255,238,198,0.2)'); g.addColorStop(1, 'rgba(30,14,26,0.3)'); c.save(); B.on(c); c.clip(); c.fillStyle = g; c.fillRect(-w / 2, 0, w, h + 8); c.restore();
      const n = Math.round(w / (sun ? 24 : 20)); for (let i = 0; i < n; i++) LAVA_INK.glyph(c, -w / 2 + (i + 0.5) * w / n, 8 + (h - 16) / 2, i % 4, sun ? 8 : 5, p, i & 1 ? LAVA_DYE.teal : LAVA_DYE.red, 0.85); Quill.carve(c, [[-w / 2 + 6, h - 9.5, 0, h - 6, w / 2 - 6, h - 9.5]], 1.2, ink, { lite: 'rgba(255,238,198,0.5)' });
      LAVA_INK.stones(c, Array.from({ length: Math.max(3, Math.round(w / 42)) }, (_, i, m = Math.max(3, Math.round(w / 42))) => [-w / 2 - 3 + (w + 6) * i / m, -1, -w / 2 - 3 + (w + 6) * (i + 1) / m, 8.6, i * 3 + (sun ? 1 : 0), 5]), Object.assign({}, LAVA_PAL[0], { col: sun ? '#d8b272' : '#cbb08a' }), { glyphs: 0, gap: 0.7, seed: 3 }); Quill.line(c, [-w / 2, 0, w / 2, 0], 1.6, 'rgba(255,248,226,0.85)', { wob: 0.3, a: 0, b: 0 }); if (sun) Quill.line(c, [-w * 0.3, 8, -w * 0.27, 17, -w * 0.31, 27, -w * 0.29, 36], 1.7, ink, { wob: 0.5, a: 0, b: 0.7 });
    }, 1.4);
  },
  // a glazed plate or knob: pen, paint, a shine
  glaze(c, P, col, seed, ink) { Quill.form(c, P, col, { size: [5, 14], per: 60, ink, seed, shade: 0.36, w: 1.5 }); },
  button(b, gr) {
    const x = b.c * T, y = b.r * T, own = b.owner, par = 1 - own, wig = b.wig > 0 ? Math.sin(b.wig * 60) * 1.5 : 0, t = G.clock; if (!Cam.see(x, y, 50)) return; const cols = ['#de6a3c', '#4a8cc6'], ink = '#22151a';
    if (b.hold) { // a chain plate: two rings hold it up; under it the chain runs to the steps
      const dn = b.down ? 4 : 0, lit = gr && gr.state === 'fading' && Math.floor(t * 16) % 2; blitSprite(artSprite('lavaplate', 60, 52, 15, 14, c0 => { const c = Quill.raw(c0); for (const q of [2, 28]) { const S = Quill.path(g => g.rect(q - 2.4, -7, 4.8, 34)); Quill.form(c, S, '#6b5a56', { size: [4, 10], ink, seed: q, shade: 0.4, w: 1.2 }); const N = Quill.path(g => g.ellipse(q, -8, 4, 4, 0, 0, 6.3)); Quill.form(c, N, '#b8935a', { size: [3, 7], ink, seed: 3, w: 1.1 }); } LAVA_CAST.glaze(c, Quill.path(g => g.roundRect(-5, 24, 40, 6.4, 2)), '#57484a', 4, ink); }, 1.4), x, y);
      blitSprite(artSprite('lavaplate2' + own + (lit ? 'w' : ''), 60, 30, 15, 8, c0 => { const c = Quill.raw(c0), P = Quill.path(g => g.roundRect(-3.4, -1.4, 36.8, 9, 3)); LAVA_CAST.glaze(c, P, lit ? '#fff4e0' : cols[own], 5, ink); c.fillStyle = 'rgba(255,250,236,0.75)'; c.fillRect(-0.5, -0.2, 31, 1.6); LAVA_CAST.glaze(c, Quill.path(g => g.roundRect(10, 2.2, 10, 3.6, 1.4)), cols[par], 6, ink); }, 1.4), x + wig, y + 19 + dn); if (b.down) Lumen.lamp(x + 15, y + 16, 60, PCOL[own], 0.55); return;
    }
    const inv = gr && gr.invite && !b.latched && !reduceMotion ? Math.max(0, Math.sin(t * 8)) : 0, dn = b.latched ? 9 : 0;
    blitSprite(artSprite('lavacap' + own, 50, 34, 10, 7, c0 => { const c = Quill.raw(c0); LAVA_CAST.glaze(c, Quill.path(g => { g.moveTo(2, 5); g.quadraticCurveTo(2, -1.4, 8, -1.4); g.lineTo(22, -1.4); g.quadraticCurveTo(28, -1.4, 28, 5); g.lineTo(28, 19); g.lineTo(2, 19); g.closePath(); }), cols[own], 5, ink); c.fillStyle = 'rgba(255,250,236,0.72)'; c.fillRect(7, 0, 16, 1.8); LAVA_CAST.glaze(c, Quill.path(g => g.roundRect(8.4, 3.4, 13.2, 8, 2)), '#2c1c24', 6, ink); LAVA_CAST.glaze(c, Quill.path(g => g.roundRect(9.8, 4.6, 10.4, 5.2, 1.4)), cols[par], 7, ink); }, 1.4), x + wig, y + 10 + dn - inv * 2);
    // (its stone foot stands in front of the knob, which sinks into it)
    blitSprite(artSprite('lavabtn' + own, 60, 40, 15, 5, c0 => { const c = Quill.raw(c0); c.fillStyle = 'rgba(12,6,14,0.35)'; c.beginPath(); c.ellipse(13, 30, 20, 2.6, 0, 0, 6.3); c.fill(); Quill.form(c, Quill.path(g => { g.moveTo(-1, 21.4); g.lineTo(31, 21.4); g.lineTo(32.6, 30); g.lineTo(-2.6, 30); g.closePath(); }), '#8f7667', { size: [6, 16], ink, seed: 4, shade: 0.5, w: 1.6 }); c.fillStyle = 'rgba(255,240,208,0.5)'; c.fillRect(1, 22.4, 28, 1.4); for (const q of [4, 26]) { c.fillStyle = ink; c.beginPath(); c.arc(q, 26.4, 2, 0, 6.3); c.fill(); c.fillStyle = '#d8b777'; c.beginPath(); c.arc(q + 0.3, 26, 1.2, 0, 6.3); c.fill(); } }, 1.4), x, y);
    if (inv > 0) { ctx.strokeStyle = Brush.a(PCOL[own], 0.7 * inv); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + 15, y + 26, 18 + inv * 8, 5 + inv * 2, 0, 0, 6.3); ctx.stroke(); }
    if (b.latched && gr) { ctx.fillStyle = PCOL[par]; circle(x + 15, y + 26, 2.6); ctx.fill(); }
  },
  // a fire bowl at each player's spot: their own colour once they stood there, gold when both did
  bowl(x, y, k, seen, lit) {
    blitSprite(artSprite('lavabowl', 48, 66, 24, 56, c0 => { const c = Quill.raw(c0), ink = '#22151a'; c.fillStyle = 'rgba(12,6,14,0.35)'; c.beginPath(); c.ellipse(-2, 0, 14, 2.6, 0, 0, 6.3); c.fill(); Quill.form(c, Quill.path(g => { g.moveTo(-10, 0); g.lineTo(-8, -5); g.lineTo(-3.4, -8); g.lineTo(-2.8, -26); g.lineTo(2.8, -26); g.lineTo(3.4, -8); g.lineTo(8, -5); g.lineTo(10, 0); g.closePath(); }), '#7a6460', { size: [4, 12], ink, seed: 3, shade: 0.5 }); Quill.form(c, Quill.path(g => { g.moveTo(-15, -37); g.lineTo(15, -37); g.quadraticCurveTo(12, -23.4, 0, -23.4); g.quadraticCurveTo(-12, -23.4, -15, -37); g.closePath(); }), '#b98a45', { size: [5, 14], ink, seed: 5, shade: 0.5, w: 1.6 }); Quill.carve(c, [[-11, -30, -7, -33, -4, -30, 0, -33, 4, -30, 7, -33, 11, -30]], 1, ink, { smooth: false }); Quill.form(c, Quill.path(g => g.roundRect(-17, -39.4, 34, 4, 2)), '#dcb265', { size: [4, 9], ink, seed: 6, shade: 0.3 }); }, 1.4), x, y);
    if (lit) { lavaFlame(x, y - 35, 15, G.clock + x); Lumen.lamp(x, y - 48, 150, '#ffb45c', 0.8); }
    else if (seen) { ctx.fillStyle = PCOL[k]; const b = Math.sin(G.clock * 9) * 1.5; ctx.beginPath(); ctx.moveTo(x - 6, y - 35); ctx.quadraticCurveTo(x - 6, y - 46, x, y - 55 + b); ctx.quadraticCurveTo(x + 6, y - 46, x + 6, y - 35); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x, y - 39, 2.4, 4, 0, 0, 6.3); ctx.fill(); Lumen.lamp(x, y - 46, 90, PCOL[k], 0.7); }
    else { ctx.strokeStyle = Brush.a(PCOL[k], 0.75); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 38, 5 + (reduceMotion ? 0 : Math.sin(G.clock * 3) * 0.8), Math.PI, 0); ctx.stroke(); }
  },
  ice(x, y, t) {
    blitSprite(artSprite('lavaice', 60, 60, 30, 30, c0 => { const c = Quill.raw(c0), ink = '#1c2a3a', g = c.createRadialGradient(0, 0, 4, 0, 0, 26); g.addColorStop(0, 'rgba(190,232,244,0.5)'); g.addColorStop(1, 'rgba(190,232,244,0)'); c.fillStyle = g; c.fillRect(-28, -28, 56, 56); Quill.form(c, Quill.path(q => q.roundRect(-2.4, 5, 4.8, 13, 2)), '#c79a68', { size: [3, 8], ink: '#3a241a', seed: 3 }); Quill.form(c, Quill.path(q => q.roundRect(-8.4, -14, 16.8, 22.4, 7.4)), '#8fcbe0', { size: [5, 14], ink, seed: 5, shade: 0.4, w: 1.7 }); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.roundRect(1.6, -10.4, 3, 11, 1.5); c.fill(); Quill.lines(c, [[-3.6, -8, -3.6, 4], [0, -9, 0, 5]], 1.2, 'rgba(38,86,120,0.55)', { wob: 0.2 }); Quill.form(c, Quill.path(q => { q.moveTo(-8.4, -5); q.quadraticCurveTo(-8.4, -14, 0, -14); q.quadraticCurveTo(8.4, -14, 8.4, -5); q.quadraticCurveTo(5, -2, 3, -5); q.quadraticCurveTo(0, -1, -3, -5); q.quadraticCurveTo(-6, -2, -8.4, -5); q.closePath(); }), '#e9f3ee', { size: [4, 9], ink, seed: 7, shade: 0.3 }); }, 1.4), x, y);
    const s = ((t % 1.2) / 1.2); if (s < 0.4) { const q = 6 * Math.sin(s / 0.4 * Math.PI); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 8 - q, y - 11); ctx.lineTo(x + 8 + q, y - 11); ctx.moveTo(x + 8, y - 11 - q); ctx.lineTo(x + 8, y - 11 + q); ctx.stroke(); }
  },
  // a raft of cooled crust on the lava: 6 shapes in 3 sizes
  plate(n, big, cold) {
    const w = [30, 52, 84][big] + n * 5;
    return artSprite('lavaplate_' + n + big + (cold ? 'c' : ''), w + 20, w * 0.5 + 22, w / 2 + 10, w * 0.25 + 10, c0 => {
      const c = Quill.raw(c0), R = Brush.rng(n * 7 + big + 1), P = [], m = 8 + big * 2, ink = cold ? '#1a2733' : '#26100f'; for (let i = 0; i < m; i++) { const a = i / m * 6.283 + R(-0.24, 0.24), q = R(0.7, 1); P.push([Math.cos(a) * w / 2 * q, Math.sin(a) * w * 0.2 * q]); }
      const shape = (k, dx, dy) => Quill.path(g => { P.forEach(([x, y], i) => (i ? g.lineTo(x * k + dx, y * k + dy) : g.moveTo(x * k + dx, y * k + dy))); g.closePath(); }), rim = shape(1.06, 0, 2.4), top = shape(0.94, 0, -1.2);
      c.fillStyle = cold ? 'rgba(210,236,244,0.5)' : 'rgba(255,214,110,0.55)'; rim.on(c); c.lineJoin = 'round'; c.strokeStyle = c.fillStyle; c.lineWidth = 3.4; c.stroke(); Quill.fill(c, rim, cold ? '#38505f' : ['#8a3520', '#6b261d', '#4a1a1b'][big]); Quill.ink(c, rim, 1.4, ink, { seed: n }); Quill.form(c, top, cold ? '#7c98a6' : ['#74443a', '#5f3a38', '#4d3236'][big], { size: [8, w * 0.6], per: 90, turn: 0.2, ang: 0, ink, seed: n + big * 7, shade: 0.42, w: 1.5 });
      const C1 = []; for (let i = 0; i < 1 + big; i++) { const [x, y] = P[(i * 3 + n) % m]; C1.push([x * 0.9, y * 0.9 - 1, x * 0.55 + R(-4, 4), y * 0.4 - 1, x * 0.2 + R(-7, 7), R(-3, 2)]); } for (const [k, col] of cold ? [[2.4, '#dcedf0'], [0.9, ink]] : [[3.6, 'rgba(214,74,26,0.7)'], [1.7, '#ffb04a'], [0.7, '#fff0b0']]) Quill.lines(c, C1, k, col, { wob: 0.4, a: 0, b: 0.7, seed: 5 }); Quill.lines(c, [[P[0][0] * 0.6, P[0][1] * 0.5 - 4, 0, -w * 0.12, P[m >> 1][0] * 0.5, -w * 0.1]], 1, 'rgba(255,226,190,0.3)', { smooth: true });
    }, 1.4);
  },
  // a loose slab of old floor, n tiles wide
  slab(q, x, y, a = 0) {
    const n = q.c1 - q.c0 + 1, w = n * T; const sp = artSprite('lavaslab' + n + (q.seed % 3), w + 24, 64, 12, 8, c0 => {
      const c = Quill.raw(c0), p = LAVA_PAL[3], ink = p.ink, h = InkLand.h, s = q.seed % 3; c.fillStyle = 'rgba(12,6,14,0.4)'; c.fillRect(-3, 27, w - 4, 8); const P = Quill.path(g => { g.moveTo(1, 4); g.lineTo(w - 1, 4); g.lineTo(w - 3, 22); for (let X = w - 9, i = 0; X > 8; X -= 15, i++) g.lineTo(X, 24 + 12 * h(i + s, n)); g.lineTo(3, 22); g.closePath(); }); Quill.form(c, P, '#8d6e68', { size: [12, 34], per: 110, ink, seed: 4 + s, shade: 0.6, w: 2 });
      const S = [], m = Math.max(2, Math.round(w / 52)); for (let i = 0; i < m; i++) S.push([w * i / m, 7, w * (i + 1) / m, 24, i * 3 + s, 11 + n]); LAVA_INK.stones(c, S, Object.assign({}, p, { col: '#a07c70', col2: '#7e6262', warm: ['#94756c', '#b08e7c'] }), { glyphs: 0.7, seed: 5 + s }); LAVA_INK.stones(c, [[-2, -1, w * 0.46, 8.4, 1, n], [w * 0.46, -1, w + 2, 8.4, 2, n]], Object.assign({}, p, { col: '#cfa888', col2: '#a8846f', warm: ['#d8b796'] }), { glyphs: 0, gap: 0.7, seed: 3 }); Quill.line(c, [0, 0.2, w, 0.2], 1.6, 'rgba(255,244,220,0.8)', { wob: 0.3, a: 0, b: 0 });
      // cracked nearly through: it will not hold for long
      const K = []; for (let i = 1; i < m; i++) { let X = w * i / m, Y = 0; const L = [X, Y]; for (let k = 0; k < 4; k++) { X += (h(i * 5 + k, n + s) - 0.5) * 13; Y += 7; L.push(X, Y); } K.push(L); } Quill.lines(c, K.map(L => L.map((v, i) => (i & 1 ? v : v + 1.8))), 1.2, 'rgba(255,220,180,0.5)', { wob: 0.4 }); Quill.lines(c, K, 2.2, ink, { wob: 0.5, a: 0, b: 0.5, seed: 4 }); }, 1.4);
    if (!a) { blitSprite(sp, x, y); return; } ctx.save(); ctx.translate(x + w / 2, y + 14); ctx.rotate(a); blitSprite(sp, -w / 2, -14); ctx.restore();
  },
  rock(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); blitSprite(artSprite('lavarock', 60, 60, 30, 30, c0 => { const c = Quill.raw(c0), ink = '#1c1016', P = Quill.path(g => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = 14.4 + (i * 37 % 5); i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }); Quill.form(c, P, '#5c4650', { size: [6, 18], per: 60, ink, seed: 5, shade: 0.55, w: 2 }); Quill.fill(c, Quill.path(g => { g.moveTo(-3, -13); g.lineTo(8, -9); g.lineTo(11, 0); g.lineTo(3, -3); g.closePath(); }), 'rgba(196,160,150,0.4)'); LAVA_INK.hot(c, [[[-11, 5, -4, 2, 1, 7, 9, 3], 0.9], [[-4, 2, -1, -6, 3, -10], 0.7]]); Quill.lines(c, [[-9, -6, -4, -9], [5, 9, 9, 6], [3, -3, 8, -9], [3, -3, 11, 0]], 1, ink, { wob: 0.2 }); }, 1.4), 0, 0); ctx.restore(); void r;
  },
  star(own) { return artSprite('lavastar' + own, 64, 50, 32, 24, c0 => { const c = Quill.raw(c0), ink = '#22151a'; Quill.form(c, Quill.path(g => { g.moveTo(-17, 6); g.lineTo(17, 6); g.lineTo(20, 13); g.lineTo(-20, 13); g.closePath(); }), '#8f7667', { size: [6, 16], ink, seed: 4, shade: 0.5, w: 1.6 }); LAVA_CAST.glaze(c, Quill.path(g => g.ellipse(0, 0, 13, 13, 0, 0, 6.3)), own ? '#4a8cc6' : '#de6a3c', 5, ink); c.strokeStyle = 'rgba(255,248,230,0.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 10.4, -1.3, 0.3); c.stroke(); }, 1.4); },
  // the bars and chains round the sun stone, w wide and h high, the middle of its foot at 0
  cage(w, h) {
    return artSprite('lavacage' + w, w + 40, h + 40, w / 2 + 20, h + 20, c0 => {
      const c = Quill.raw(c0), p = LAVA_PAL[4], ink = '#20141a', x0 = -w / 2, x1 = w / 2; for (const s of [-1, 1]) { const x = s * (w / 2 - 15), S = []; for (let k = 0; k < 4; k++) S.push([x - 11, -h + 26 + k * (h - 26) / 4, x + 11, -h + 26 + (k + 1) * (h - 26) / 4, k * 3 + s, 6]); LAVA_INK.stones(c, S, Object.assign({}, p, { col: '#b08a5c', col2: '#80624a', warm: ['#a07a50', '#c09a68'] }), { glyphs: 0, seed: 7 }); LAVA_INK.glyph(c, x, -h * 0.42, 1, 7, { ink, lite: '#ffeec6' }, LAVA_DYE.red, 0.8); for (const y of [-h + 34, -10]) Quill.form(c, Quill.path(g => g.rect(x - 14, y - 5, 28, 10)), '#6a5450', { size: [5, 12], ink, seed: 5 }); }
      const n = 6, S = []; for (let i = 0; i < n; i++) S.push([x0 + w * i / n, -h - 1, x0 + w * (i + 1) / n, -h + 26, i * 3 + 1, 9]); LAVA_INK.stones(c, S, Object.assign({}, p, { col: '#c29a62', col2: '#93704a', warm: ['#b28a56', '#d0ac74'] }), { glyphs: 0, seed: 6 }); for (let i = 0; i < 7; i++) { const x = (i - 3) * 38, P = Quill.path(g => { for (let k = 0; k < 10; k++) { const a = -1.571 + k * 0.6283, q = k & 1 ? 3.4 : 8; k ? g.lineTo(x + Math.cos(a) * q, -h + 13 + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, -h + 13 + Math.sin(a) * q); } g.closePath(); }); Quill.fill(c, P, '#f0c860'); Quill.ink(c, P, 1.2, ink, { seed: 3 }); }
      const link = (X, Y, a, flat) => { c.save(); c.translate(X, Y); c.rotate(a); const P = Quill.path(g => g.roundRect(-7, flat ? -2 : -4, 14, flat ? 4 : 8, flat ? 2 : 4)); if (flat) { Quill.form(c, P, '#8c7a66', { size: [3, 8], ink, seed: 3 }); } else { c.lineJoin = 'round'; P.on(c); c.lineWidth = 5.4; c.strokeStyle = ink; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#a5927a'; c.stroke(); Quill.line(c, [-3.6, -4.6, 3.6, -4.6], 1, 'rgba(255,244,216,0.8)', { wob: 0.1 }); } c.restore(); };
      const H1 = h - 34; for (const d of [-1, 1]) { const ax = -d * (w - 44) / 2, bx = -ax, N = 28, L = []; for (let i = 0; i <= N; i++) { const u = i / N; L.push([ax + (bx - ax) * u, -h + 28 + H1 * u + Math.sin(u * 3.14) * 15, u]); } const go = k => L.forEach(([X, Y, u], i) => { if ((i & 1) !== k) return; link(X, Y, Math.atan2(H1 + Math.cos(u * 3.14) * 47, bx - ax), k); }); go(1); go(0); }
      c.save(); c.translate(0, -h / 2 + 22); c.strokeStyle = ink; c.lineWidth = 9; c.beginPath(); c.arc(0, -9, 10, 3.14, 0); c.stroke(); c.strokeStyle = '#bcaa8c'; c.lineWidth = 5; c.stroke(); LAVA_CAST.glaze(c, Quill.path(g => g.roundRect(-19, -9, 38, 32, 6)), '#c99a48', 5, ink); c.fillStyle = 'rgba(255,248,226,0.6)'; c.fillRect(-14, -6.6, 28, 2); for (const [x, y] of [[-14, 18], [14, 18], [-14, -3], [14, -3]]) { c.fillStyle = ink; c.beginPath(); c.arc(x, y, 1.6, 0, 6.3); c.fill(); } const P = Quill.path(g => { for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.6283, r = i % 2 ? 4 : 9.4; i ? g.lineTo(Math.cos(a) * r, 7 + Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, 7 + Math.sin(a) * r); } g.closePath(); }); Quill.fill(c, P, '#3c2217'); c.restore();
    }, 1.4);
  },
};

Object.assign(MODES.lava, {
  star(x, y, ro, ri) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); },
  // far away: the scene of each part, cut along the rock between two parts, or slowly turning into the next one
  far(name, base, a = 1) { const mh = Cam.mapH; Cam.mapH = () => base === null ? Cam.y + H / Cam.z : base; ctx.save(); ctx.globalAlpha = a; try { Backdrop.draw(name); } finally { ctx.restore(); Cam.mapH = mh; } },
  backdrop() {
    const st = G.mst, M = MODES.lava; if (!st.secs) return false; const v = Cam.view(), mid = v.y + v.h / 2, R = st.ride, base = i => st.secs[i].floorR * T + 70, last = st.secs.length - 1;
    if (R && R.mode === 'fly') { M.flyBack(R); return true; }
    const top = (st.secs[last].topR * T - 330 - mid) / 420; if (top > 0) { if (top < 1) M.far('lava5', base(last)); M.far('lava6', null, Math.min(1, top)); return true; }
    let i = st.secs.length - 1; while (i > 0 && mid > st.secs[i].floorR * T + (st.secs[i - 1].part.join === 'lift' ? 4 * T : 5 * T)) i--;
    if (i === last || (i === last - 1 && mid < st.secs[last].floorR * T + 12 * T)) { const k = clamp((st.secs[last].floorR * T + 7 * T - mid) / (13 * T), 0, 1); if (k < 1) M.far('lava4', base(last - 1)); if (k > 0) M.far('lava5', base(last), k); return true; }
    M.far(LAVA_LOOK[i].scene, base(i));
    for (const j of [i - 1, i + 1]) { if (j < 0 || j > last || st.secs[Math.min(i, j)].part.join !== 'lift') continue; const y = Cam.sy((st.secs[Math.max(i, j)].floorR + 3) * T); if (y <= 0 || y >= H) continue; ctx.save(); ctx.beginPath(); if (j > i) ctx.rect(0, 0, W, y); else ctx.rect(0, y, W, H - y); ctx.clip(); M.far(LAVA_LOOK[j].scene, base(j)); ctx.restore(); }
    return true;
  },
  back() {
    const st = G.mst; if (!st.secs) return; if (st.ride && st.ride.mode === 'fly') return; const L = LAVA_VIEW.lands(st), t = reduceMotion ? 1 : G.clock, v = Cam.view();
    // the works: wheels that run while somebody holds a plate, each on a post that stands on the floor below it
    const S = st.secs[2], held = st.buttons.some(b => b.hold && b.down); st.turn = (st.turn || 0) + (held ? 0.012 : 0.002);
    if (v.y < S.floorR * T && v.y + v.h > S.topR * T) for (const [x, h, r, n, d, foot] of LAVA_WHEELS) { const y = (S.floorR - h) * T, l = (h - foot) * T - 6; if (x + r + 10 < v.x || x - r - 10 > v.x + v.w || y + l < v.y || y - r - 10 > v.y + v.h) continue; blitSprite(artSprite('lavawheelpost' + l, 60, l + 24, 30, 14, c => LAVA_CAST.wheelPost(c, l)), x, y); const sp = artSprite('lavacog' + r, r * 2.3, r * 2.3, r * 1.15, r * 1.15, c => LAVA_CAST.cog(c, r, n)); ctx.save(); ctx.translate(x, y); ctx.rotate(st.turn * 60 / r * d + d); blitSprite(sp, 0, 0); ctx.restore(); blitSprite(artSprite('lavahub', 30, 30, 15, 15, c => LAVA_CAST.hub(c)), x, y); }
    L.back.draw();
    for (const S2 of st.secs) for (const [x0, h, s] of LAVA_TORCH[S2.part.key]) for (const x of [x0, 1200 - x0]) { const y = (S2.floorR - h) * T; if (!Cam.see(x, y, 160)) continue; blitSprite(artSprite('lavatorch', 44, 70, 22, 16, c => LAVA_CAST.torch(c)), x, y); lavaFlame(x, y - 1, 16 * s, t + x); Lumen.lamp(x, y - 14, 190, '#ffa04a', 0.75); }
  },
  draw() {
    const st = G.mst, M = MODES.lava, t = G.clock, ps = G.players; if (!st.secs) return; const v = Cam.view(), R = st.ride;
    M.lookOf(st); if (R && R.mode === 'fly') { M.flyDraw(R); return; }
    const see = (x, y, m = 60) => Cam.see(x, y, m);
    LAVA_VIEW.lands(st).front.draw();
    for (const m of st.masks) if (see(m.side ? 1050 : 150, m.r * T, 120)) LAVA_CAST.mask(m);
    for (const q of st.slabs) if (q.on && see((q.c0 + q.c1) * 15, q.r * T, 160)) { const j = q.t > 0 && !reduceMotion ? 1.8 : 0; LAVA_CAST.slab(q, q.c0 * T + (j ? Math.sin(t * 70 + q.seed) * j : 0), q.r * T + (j ? Math.cos(t * 61) * j * 0.6 : 0)); }
    for (const q of st.pads) if (see(q.c0 * T, q.r * T, 120)) for (let c = q.c0; c <= q.c1; c++) blitSprite(LAVA_CAST.step(q.owner, q.c0 === q.c1 ? 3 : c === q.c0 ? 0 : c === q.c1 ? 2 : 1, c & 1), c * T, q.r * T);
    // the round stones: under a moving one the geyser
    for (const D of st.seals) { if (D.state !== 'up') continue; if (!R) M.geyser((D.x0 + D.x1) / 2, D.y + 22, D.x1 - D.x0 - 14, v.y + v.h + 30, t); }
    for (const D of st.seals) { if (R && D.ride) continue; const x = (D.x0 + D.x1) / 2, sh = D.state === 'up' && st.lift && st.lift.t < st.cfg.sealShake && !reduceMotion ? Math.sin(t * 60) * 2 : 0; if (!see(x, D.y, 160)) continue; blitSprite(LAVA_CAST.disc(D.x1 - D.x0, D.ride), x + sh, D.y); if (D.state === 'rest' && D.sec === st.sec && (!D.ride || st.hatchOpen)) { const k = 0.4 + 0.3 * Math.sin(t * 5); for (const q of [0, 1]) { const on = D.on && D.on[q], X = x + (q ? 1 : -1) * 30; ctx.fillStyle = Brush.a(PCOL[q], on ? 0.95 : k); ctx.beginPath(); ctx.ellipse(X, D.y - 1, 17, 3, 0, 0, 6.3); ctx.fill(); if (!on) { const b = reduceMotion ? 0 : Math.abs(Math.sin(t * 4 + q)) * 5; ctx.beginPath(); ctx.moveTo(X - 7, D.y - 22 - b); ctx.lineTo(X + 7, D.y - 22 - b); ctx.lineTo(X, D.y - 12 - b); ctx.fill(); } } } }
    if (st.hatch.length && !R) M.cage(st, t);
    // fire bowls at the checkpoints
    for (const cp of st.cps) if (!cp.start && see(0, cp.r * T, 1e4) && Math.abs(cp.r * T - v.y - v.h / 2) < v.h) cp.at.forEach(([c, r], k) => LAVA_CAST.bowl(c * T + T / 2 + (k ? 16 : -16), (r + 1) * T, k, cp.seen[k], cp.lit));
    M.steps(st, t);
    for (const b of st.buttons) LAVA_CAST.button(b, st.groups[b.group]);
    for (const tw of st.twins) { const cx = tw.c * T + 15 + (tw.wig > 0 ? Math.sin(tw.wig * 60) * 1.5 : 0), cy = tw.r * T + 18, lit = tw.down || st.hatchOpen; if (!see(cx, cy)) continue; blitSprite(LAVA_CAST.star(tw.owner), cx, cy); const s = tw.down && !reduceMotion ? 1 + 0.15 * Math.sin(t * 10) : 1; ctx.fillStyle = lit ? C.gold : '#ffffff'; M.star(cx, cy, 8 * s, 3.5 * s); ctx.fill(); if (lit) Lumen.lamp(cx, cy, 80, '#ffd76a', 0.7); }
    for (const ic of st.icePops) if (!ic.got && see(ic.x, ic.y)) LAVA_CAST.ice(ic.x, ic.y + (reduceMotion ? 0 : Math.sin((t * 0.9 + ic.ph) * 6.28) * 2.5), t + ic.ph * 3);
    Pickups.draw();
    // a bright dot zips from a pressed button to the first step it builds
    for (const z of st.zips) { const f = z.t / 0.2, x = z.x0 + (z.x1 - z.x0) * f, y = z.y0 + (z.y1 - z.y0) * f; ctx.fillStyle = z.col; circle(x, y, 5); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(x, y, 2.4); ctx.fill(); Lumen.lamp(x, y, 90, z.col, 0.8); }
    if (R) M.rideDraw(R, t);
    for (const p of ps) { p.mood = R && R.mode === 'up' ? 'wow' : st.soot[p.id] > 5 ? 'sad' : st.cfg.chase && st.phase === 'climb' ? 'scared' : ''; }
  },
  // the light of each part: dark enough for the fire to do its work, never so warm that everything turns one colour
  lookOf(st) {
    const R = st.ride, key = R ? (R.mode === 'fly' ? 'fly' : 'ride') : st.secs[st.sec].part.key; if (st.lookKey === key) return; st.lookKey = key;
    const cave = { day: 0.86, dayCol: '#e4e2ee', sun: [600, -60], sunCol: '#cfe4f0', rays: 0.16, shadow: 0.55, rim: 0.4, bevel: 0.16, deep: 0.08, soft: 0.42, haze: 0.03, mist: 0, bloom: 0.26, bloomAt: 0.86, sat: 1.14, contrast: 1.1, shadowTint: '#1d1a34', lightTint: '#ffe6cc', split: 0.14, vignette: 0.36 };
    const more = { run: { day: 0.84, dayCol: '#f0dcd8', vignette: 0.42 }, crater: { day: 0.86, dayCol: '#dfe2f6', sun: [800, 80], sunCol: '#dfe8ff', rays: 0.08, shadow: 0.36 }, ride: { day: 0.94, dayCol: '#e2e8ff', sun: [800, 80], sunCol: '#dfe8ff', rays: 0.05, shadow: 0.2, soft: 0.2, vignette: 0.32 }, fly: { day: 1.02, dayCol: '#fff4e6', sun: [250, 360], sunCol: '#ffe0a0', rays: 0.3, shadow: 0.12, soft: 0.1, vignette: 0.2, bloom: 0.24 } };
    Lumen.look(Object.assign({}, cave, more[key] || {}));
  },
  // the chains and bars round the sun stone
  cage(st, t) {
    if (st.hatchOpen) return; const D = st.seals[st.seals.length - 1], x0 = D.x0 - T, x1 = D.x1 + T, y0 = D.y - 4 * T, y1 = D.y; if (!Cam.see((x0 + x1) / 2, y1, 260)) return; const sh = st.twinT > 0 && !reduceMotion ? Math.sin(t * 70) * 2 : 0;
    blitSprite(LAVA_CAST.cage(x1 - x0, y1 - y0), (x0 + x1) / 2 + sh, y1);
    const held = st.twins.filter(tw => tw.down); if (held.length === 1) { const tw = held[0], sx = tw.c * T + 15, sy = tw.r * T + 14, ex = tw.owner ? x1 : x0; ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.moveTo(sx, sy - 14); ctx.quadraticCurveTo((sx + ex) / 2, sy - 60, ex, y0 + 40); ctx.stroke(); ctx.setLineDash([]); }
  },
  // steps: ghosts of the ones to come, the ones that stand, and the dotted line from a button to what it builds
  steps(st, t) {
    const M = MODES.lava, ps = G.players, v = Cam.view(), r0 = v.y / T - 1, r1 = (v.y + v.h) / T + 1, blink = Math.floor(t * 16) % 2 === 0;
    for (const gr of Object.values(st.groups)) {
      const cs = gr.cells; if (!cs.some(cl => cl.r > r0 && cl.r < r1)) continue; const b = gr.btn, o = b && ps[b.owner], col = PCOL[gr.holder];
      gr.invite = gr.state === 'hidden' && gr.sec === st.sec && !!o && o.alive && Math.abs(o.x + o.w / 2 - (b.c * T + T / 2)) <= 4 * T && Math.abs(o.y + o.h - (b.r + 1) * T) <= 4 * T;
      const has = (c, r) => cs.some(cl => cl.c === c && cl.r === r), a = gr.invite && !reduceMotion ? 0.74 + 0.24 * Math.sin(t * 12) : 0.6, blk = gr.state === 'building' && gr.waitK >= 0;
      cs.forEach((cl, k) => {
        const x = cl.c * T, y = cl.r * T, l = has(cl.c - 1, cl.r), r = has(cl.c + 1, cl.r);
        // (its empty place is painted: a slot in the wall or a cradle. Live is only the light on it when it is asked for or somebody is in the way)
        if (!cl.on) { const q = blk && k >= gr.waitK && M.cellBlockedFor(cl, gr.tile) ? (blink ? 0.95 : 0.3) : gr.invite ? a : 0.16; ctx.fillStyle = Brush.a(Brush.lite(col, 0.2), q * 0.4); ctx.fillRect(x + (l ? 0 : 2), y + 2, T - (l ? 0 : 2) - (r ? 0 : 2), T - 4); if (q < 0.2) return; ctx.strokeStyle = Brush.a(Brush.lite(col, 0.4), q); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.lineTo(x + T, y - 1); ctx.moveTo(x, y + T + 1); ctx.lineTo(x + T, y + T + 1); if (!l) { ctx.moveTo(x - 1, y - 2); ctx.lineTo(x - 1, y + T + 2); } if (!r) { ctx.moveTo(x + T + 1, y - 2); ctx.lineTo(x + T + 1, y + T + 2); } ctx.stroke(); return; }
        // it comes out of the dark towards you: small and deep in its slot first, a little too far, then in its place
        const sp = LAVA_CAST.step(gr.holder, l ? (r ? 1 : 2) : r ? 0 : 3, cl.c & 1), u = Math.min(1, cl.t / 0.2);
        if (u < 1 && !reduceMotion) { const s = 0.72 + 0.28 * u + 0.1 * Math.sin(u * Math.PI); ctx.save(); ctx.translate(x + 15, y + 15); ctx.scale(s, s); blitSprite(sp, -15, -15); ctx.restore(); if (u < 0.6) { ctx.fillStyle = `rgba(16,8,18,${0.6 * (1 - u / 0.6)})`; ctx.fillRect(x + 15 - 15 * s, y + 15 - 15 * s, T * s, T * s); } } else blitSprite(sp, x, y + (gr.state === 'fading' && !reduceMotion ? Math.sin(t * 50 + cl.c) * 1.4 : 0));
        const f = Math.max(cl.flash > 0 ? 0.7 * cl.flash / 0.15 : 0, gr.state === 'fading' && blink ? 0.5 : 0); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(x, y, T, T); }
      });
      if (!b || gr.state !== 'hidden' || gr.sec !== st.sec || !o.alive || Math.abs(o.y + o.h - (b.r + 1) * T) > 1.5 * T || Math.abs(o.x + o.w / 2 - (b.c * T + T / 2)) > 6 * T) continue;
      const c0 = cs[0], x0 = b.c * T + T / 2, y0 = b.r * T + 10, x1 = c0.c * T + T / 2, y1 = c0.r * T + T / 2, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 30 - Math.abs(x1 - x0) * 0.08;
      ctx.lineCap = 'round'; ctx.setLineDash([2, 8]); ctx.lineDashOffset = reduceMotion ? 0 : -t * 22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.strokeStyle = 'rgba(18,8,20,0.6)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
    }
  },
  // a jet of lava from yb up to y, w wide, with a crown where it hits the stone
  geyser(x, y, w, yb, t) {
    for (const [k, col] of [[1, '#c23c1e'], [0.8, '#f0702a'], [0.5, '#ffb648'], [0.22, '#fff0b8']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2 * k, yb); for (let Y = yb; Y > y; Y -= 24) ctx.lineTo(x - w / 2 * k * (0.86 + 0.1 * Math.sin(Y * 0.05 + t * 19)) - 1, Y); ctx.lineTo(x - w * 0.56 * k, y); ctx.lineTo(x + w * 0.56 * k, y); for (let Y = y; Y < yb; Y += 24) ctx.lineTo(x + w / 2 * k * (0.86 + 0.1 * Math.sin(Y * 0.047 + t * 21 + 2)) + 1, Y); ctx.lineTo(x + w / 2 * k, yb); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,236,160,0.6)'; for (let i = 0; i < 12; i++) { const u = (t * 2.1 + i * 0.37) % 1; ctx.fillRect(x + Math.sin(i * 2.4) * w * 0.36, yb - u * (yb - y), 3, 34); }
    for (let i = 0; i < 9; i++) { const u = (t * 1.7 + i / 9) % 1, d = i & 1 ? 1 : -1; ctx.fillStyle = i % 3 ? '#ff9a3d' : '#ffe08a'; circle(x + d * (w * 0.42 + u * (30 + i * 6)), y + 6 - Math.sin(u * 3.14) * 16 + u * u * 70, (1 - u) * 7 + 1); ctx.fill(); }
    Lumen.lamp(x, y + 70, 230, '#ff8a3c', 0.8); Lumen.lamp(x, y + 230, 240, '#ff7a30', 0.8);
  },
  drawTop() {
    const st = G.mst, M = MODES.lava, t = G.clock, ps = G.players, R = st.ride; if (!st.secs) return; if (R && R.mode === 'fly') { M.flyTop(R); return; }
    for (const m of st.masks) LAVA_CAST.fire(m);
    // the lamps on their helmets: a warm pool of light round each of them
    const pool = (R || st.lift ? 0.2 : 0.44) * (Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) < 110 ? 0.62 : 1); for (const p of ps) if (p.alive) Lumen.lamp(p.x + PW / 2 + 14 * (p.face || 1), p.y - 6, 250, '#ffb870', pool);
    // falling rocks: a mark where one comes down, then the rock with its smoke
    for (const q of st.rocks) { const k = clamp(q.t / st.cfg.rockWarn, 0, 1); ctx.strokeStyle = `rgba(255,90,50,${0.5 + 0.4 * Math.sin(t * 22)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.land - 2, 30 - 14 * k, 6 - 2 * k, 0, 0, 6.3); ctx.stroke(); ctx.fillStyle = `rgba(30,10,16,${0.45 * k})`; ctx.beginPath(); ctx.ellipse(q.x, q.land - 2, 16 * k, 3.4 * k, 0, 0, 6.3); ctx.fill(); if (q.y !== null) { for (let i = 5; i > 0; i--) { ctx.fillStyle = `rgba(${200 - i * 20},${110 - i * 10},${80},${0.42 - i * 0.07})`; circle(q.x + Math.sin(i + t * 8) * 4, q.y - i * 17, 6 + i * 2.6); ctx.fill(); } LAVA_CAST.rock(q.x, q.y, q.r, q.t * 6); Lumen.lamp(q.x, q.y, 110, '#ff8a3c', 0.8); } }
    for (const b of st.bits) LAVA_CAST.slab(b.q, b.x, b.y, b.a || 0.001);
    if (R) M.rideTop(R, t);
    M.drawLava(st, t);
    for (const b of st.buttons) if (b.hold && b.down) { ctx.fillStyle = PCOL[b.owner]; rr(b.c * T - 2, b.r * T + 23, T + 4, 5, 2.5); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke(); }
    for (const tw of st.twins) if (tw.down && !st.hatchOpen) { const p = ps[tw.owner], s = reduceMotion ? 1 : 1 + 0.12 * Math.sin(t * 10); ctx.fillStyle = C.gold; M.star(p.x + p.w / 2, p.y - 20, 9 * s, 3.8 * s); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
    // standing where your own step should pop in: a bouncing arrow beside you shows which way to scoot
    for (const gr of Object.values(st.groups)) { if (gr.state !== 'building' || gr.waitK < 0 || gr.blockT < st.cfg.blockHint || !gr.blkDir) continue; const p = ps[gr.holder]; if (!p.alive) continue; const s = hudBig() ? 1.4 : 1, bob = reduceMotion ? 0 : Math.abs(Math.sin(t * 7)) * 5; ctx.save(); ctx.translate(p.x + p.w / 2 + gr.blkDir * (p.w / 2 + 4 + bob), p.y + p.h / 2); ctx.scale(gr.blkDir * s, s); ctx.beginPath(); for (const [a, b] of [[0, -4], [9, -4], [9, -9], [19, 0], [9, 9], [9, 4], [0, 4]]) ctx.lineTo(a, b); ctx.closePath(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = PCOL[gr.holder]; ctx.fill(); ctx.restore(); }
    for (const p of ps) {
      if (!p.alive) continue; const cx = p.x + p.w / 2, k = p.id;
      if (st.soot[k] > 0) { const a = Math.min(1, st.soot[k]); ctx.fillStyle = `rgba(34,24,30,${0.55 * a})`; for (const [dx, dy, r] of [[-5, 7, 3.4], [6, 11, 2.8], [-2, 17, 3], [4, 4, 2]]) { circle(cx + dx, p.y + dy, r); ctx.fill(); } if (!reduceMotion && Math.random() < 0.12 * a) FX.smoke(cx, p.y, 1, 'rgba(90,80,90,0.5)', 5); }
      const hs = M.headStack(p); if (st.downT[k] >= st.cfg.returnShow) { const f = clamp(st.downT[k] / st.cfg.returnHold, 0, 1); ctx.lineWidth = 3 * hs.rs; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; circle(cx, hs.ringY, hs.ringR); ctx.stroke(); ctx.lineWidth = 3.5 * hs.rs; ctx.lineCap = 'round'; ctx.strokeStyle = PCOL[k]; ctx.beginPath(); ctx.arc(cx, hs.ringY, hs.ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke(); ctx.lineCap = 'butt'; }
      if (hs.heat) { ctx.fillStyle = '#ffffff'; rr(cx - 9, hs.heatY - 9, 18, 18, 6); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx - 3, hs.heatY + 8); ctx.lineTo(cx + 3, hs.heatY + 8); ctx.lineTo(cx, hs.heatY + 12); ctx.fill(); text('!', cx, hs.heatY + 1, 15, '#e5322d', 'center', 'display'); }
    }
  },
  // where things sit above a head: the go-back ring, then the heat "!", then a hint bubble
  headStack(p) {
    const st = G.mst, heat = st.heat[p.id], rs = hudBig() ? 1.6 : 1, ring = st.downT[p.id] >= st.cfg.returnShow || (!st.hatchOpen && st.twins.some(tw => tw.down && tw.owner === p.id)), ringR = 9 * rs, ringY = p.y - 10 - ringR, heatY = ring ? ringY - ringR - 15 : p.y - 22, top = Math.min(ring ? ringY - ringR - 2 : p.y - 8, heat ? heatY - 11 : 1e9);
    return { ring, heat, ringR, rs, ringY, heatY, bubbleBottom: top - 4 };
  },
  // the lava: a thick skin of dark plates that drift apart over the glow, and light on everything near it
  drawLava(st, t) {
    const v = Cam.view(), y0 = st.lavaY, bot = v.y + v.h, x0 = v.x - 10, x1 = v.x + v.w + 10; if (y0 - 260 >= bot) return; const frozen = st.freezeT > 0, warn = st.warned && !frozen, m = reduceMotion ? 0.3 : 1;
    // its light on the walls over it
    const gl = ctx.createLinearGradient(0, y0 - 250, 0, y0); gl.addColorStop(0, frozen ? 'rgba(120,200,240,0)' : 'rgba(255,110,40,0)'); gl.addColorStop(1, frozen ? 'rgba(120,200,240,0.2)' : `rgba(255,110,40,${warn ? 0.36 + 0.12 * Math.sin(t * 24) : 0.22})`); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gl; ctx.fillRect(x0, y0 - 250, x1 - x0, Math.min(250, bot - y0 + 250)); ctx.globalCompositeOperation = 'source-over';
    if (y0 - 20 >= bot) { Lumen.lamp(v.x + v.w / 2, y0 + 30, 420, '#ff7a30', 0.7); return; }
    if (!frozen) { for (let i = 0; i < 6; i++) Lumen.lamp(v.x + (i + 0.5) / 6 * v.w, y0 + 26, 175, '#ff8a40', 0.5 + 0.1 * Math.sin(t * 2 + i * 2)); Lumen.warp(v.x, y0 - 170, v.w, 176, warn ? 1.7 : 1, 'heat'); }
    const amp = frozen ? 0.2 : warn ? 2.4 : 1, wave = x => y0 + m * amp * (4 * Math.sin(x * 0.034 + t * 1.5) + 2.4 * Math.sin(x * 0.083 - t * 2.3) + 1.2 * Math.sin(x * 0.19 + t * 3.1)) + (warn ? m * 2.4 * Math.sin(x * 0.5 + t * 53) : 0);
    const g = ctx.createLinearGradient(0, y0 - 8, 0, y0 + 230); if (frozen) { g.addColorStop(0, '#a9d3e6'); g.addColorStop(0.12, '#6d95ae'); g.addColorStop(1, '#2f4660'); } else { g.addColorStop(0, '#ffd45c'); g.addColorStop(0.07, '#ff9a33'); g.addColorStop(0.24, '#e85a22'); g.addColorStop(0.6, '#a92f1c'); g.addColorStop(1, '#6a1c1c'); }
    ctx.beginPath(); ctx.moveTo(x0, bot + 4); for (let x = x0; x <= x1; x += 9) ctx.lineTo(x, wave(x)); ctx.lineTo(x1, bot + 4); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
    // rafts of crust drift over the glow, small ones on top, big dark ones below, each row at its own speed
    for (let row = 0; row < 5; row++) {
      const Y = y0 + 19 + row * (22 + row * 9), step = 62 + row * 26, n = Math.ceil(1250 / step), span = n * step; if (Y - 24 > bot) break;
      for (let i = 0; i < n; i++) { const s = hash(i + row * 31, 3) >>> 0, x = ((i * step + s % Math.round(step * 0.7) + t * m * (11 - row * 2) * (row & 1 ? -1 : 1)) % span + span) % span + v.x - 60, y = Y + (s >>> 6) % (12 + row * 5) + m * 2.6 * Math.sin(t * 1.3 + i + row); if (x > x1 + 60) continue; blitSprite(LAVA_CAST.plate((s >>> 11) % 6, Math.min(2, row >> 1), frozen), x, y); }
    }
    ctx.restore();
    let crest = frozen ? '#e4fbff' : '#fff0a8'; if (frozen && st.freezeT < 1 && Math.floor(t * 8) % 2 === 0) crest = '#ffb347'; ctx.strokeStyle = crest; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.beginPath(); for (let x = x0; x <= x1; x += 9) ctx.lineTo(x, wave(x) + 1.5); ctx.stroke();
    if (frozen) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; for (let x = Math.ceil(x0 / 130) * 130; x < x1; x += 130) { const y = wave(x) + 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7, y + 11); ctx.lineTo(x - 4, y + 22); ctx.lineTo(x + 5, y + 36); ctx.moveTo(x + 7, y + 11); ctx.lineTo(x + 19, y + 17); ctx.stroke(); } }
    // tongues that leap up now and then
    else if (!reduceMotion) for (let i = 0; i < 5; i++) {
      const p = 2.7 + i * 0.6, u = ((t + i * 1.9) % p) / 1.1; if (u > 1) continue; const n = Math.floor((t + i * 1.9) / p), x = v.x + ((hash(n, i) >>> 0) % 1000) / 1000 * v.w, h = Math.sin(Math.min(1, u * 1.5) * 3.14) * (15 + i * 5) * (warn ? 1.7 : 1), w = 11 + i;
      ctx.beginPath(); for (let k = -10; k <= 10; k++) ctx.lineTo(x + k * w * 0.28, wave(x + k * w * 0.28) + 3 - h * Math.exp(-k * k * 0.09)); ctx.closePath(); ctx.fillStyle = '#ffa43c'; ctx.fill(); ctx.strokeStyle = crest; ctx.lineWidth = 3; ctx.beginPath(); for (let k = -10; k <= 10; k++) ctx.lineTo(x + k * w * 0.28, wave(x + k * w * 0.28) + 1.5 - h * Math.exp(-k * k * 0.09)); ctx.stroke();
      for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 13, Y = y0 - Math.sin(u * 3.14) * (34 + ((k * 7 + n) % 5) * 9) + 6; ctx.fillStyle = k & 1 ? '#ffd45c' : '#ff9a33'; circle(x + d * u * 1.5, Y, (3.8 - k * 0.5) * (1 - u * 0.5)); ctx.fill(); }
    }
    for (const b of st.bubbles) { const y = y0 + b.d; if (y > bot + 6) continue; ctx.fillStyle = '#ffb347'; circle(b.x, y, b.r); ctx.fill(); ctx.fillStyle = '#fff0b8'; circle(b.x - b.r * 0.3, y - b.r * 0.35, b.r * 0.38); ctx.fill(); }
    lavaEmbers(st);
  },
  stats() {
    const st = G.mst, M = MODES.lava, tot = st.ouches, mmss = s => { const r = Math.round(s); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); }, falls = st.singes[0] + st.singes[1] + st.tosses[0] + st.tosses[1];
    M.nearDone(st, 0); M.nearDone(st, 1); const who = st.closest[0] <= st.closest[1] ? 0 : 1, cl = st.closest[who];
    return [
      { label: 'Gems', values: st.gems.slice() }, { label: 'Buttons pressed', values: st.presses.slice() }, { label: 'Lava ouches', values: st.ouch.slice() }, { label: 'Singed and dizzy', values: [0, 1].map(k => st.singes[k] + st.tosses[k]) },
      cl >= 999 ? 'The lava never even got close. Cool!' : cl < 0.5 ? 'Closest call: ' + NAMES[who] + '’s toes touched the lava!' : 'Closest call: ' + NAMES[who] + ', ' + Math.round(cl) + ' px from the lava!',
      st.secs.slice(0, st.partT.length).map((S, i) => S.part.name.replace(/^The |!$/g, '') + ' ' + mmss(st.partT[i])).join(' · '),
      tot === 0 && !falls ? 'Not one toe toasted!' : tot <= 3 ? 'Warm toes, cool heads!' : 'Hot stuff, and you made it together!',
    ];
  },
  hud() {
    const st = G.mst, M = MODES.lava, big = hudBig(), t = G.clock; if (!st.secs) return; const R = st.ride;
    HUD.count(0, (c, x, y) => { c.save(); c.translate(x, y); c.scale(0.8, 0.8); PICKUP_ART.lavagem(c, 0); c.restore(); }, st.gems[0] + st.gems[1], Pickups.total + LAVA_RIDE.gems.length);
    // the lava below the picture: a glow along the bottom edge that brightens as it nears
    const v = Cam.view(), below = st.lavaY - (v.y + v.h); if (below > 0 && G.mode === 'play' && st.phase === 'climb') { const near = clamp(1 - below / 300, 0, 1), gh = 14 + 30 * near, g = ctx.createLinearGradient(0, H - gh, 0, H), col = st.freezeT > 0 ? '170,225,255' : '255,110,40'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${0.2 + 0.6 * near})`); ctx.fillStyle = g; ctx.fillRect(0, H - gh, W, gh); }
    // one status pill, top centre: the most important lava news
    let msg = null, icon = null, shake = 0;
    if (G.mode === 'play' && G.introT <= 0 && !R) {
      if (st.beatT > 0) msg = 'Hot toes! Back to the fire bowls'; else if (st.paused) msg = 'Lava paused. Move to go!'; else if (st.breatherT > 0) msg = 'Phew! The lava takes a breather'; else if (st.freezeT > 0) { msg = 'Frozen ' + Math.ceil(st.freezeT); icon = 'snow'; } else if (st.warned) { msg = 'Rumble!'; shake = reduceMotion ? 0 : 1; }
      else if (st.waitingFor >= 0 && !(cpuSolo() && cpuOn(st.waitingFor))) msg = NAMES[st.waitingFor] + ', still there? The lava waits for you'; else if (st.startT > 0 && st.sec === 0) msg = 'Here comes the lava!';
    }
    if (msg) {
      const fs = big ? 20 : 14, h = big ? 32 : 24, y = big ? 8 : 14; ctx.font = '700 ' + fs + 'px "Atkinson Hyperlegible", system-ui, sans-serif'; const tw = ctx.measureText(msg).width, iw = icon ? fs + 6 : 0, w = tw + iw + 30, px = pill(W / 2, y, w, h, 'center'), dx = shake ? Math.round(Math.sin(t * 60)) : 0, dy = shake ? Math.round(Math.cos(t * 47)) : 0;
      if (icon) { const sx = px + 15 + fs / 2, sy = y + h / 2, s = fs * 0.45; ctx.strokeStyle = '#c8f1ff'; ctx.lineWidth = big ? 2.4 : 1.6; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(sx - Math.cos(a) * s, sy - Math.sin(a) * s); ctx.lineTo(sx + Math.cos(a) * s, sy + Math.sin(a) * s); } ctx.stroke(); ctx.lineCap = 'butt'; }
      text(msg, px + 15 + iw + tw / 2 + dx, y + h / 2 + 0.5 + dy, fs, st.beatT > 0 ? '#ffb38a' : st.warned && !icon ? '#ffcf6b' : icon ? '#c8f1ff' : C.paper, 'center', 'body');
    }
    if (G.mode === 'play' && !R) M.gauge(st, big);
    // hint bubbles above the players
    for (const p of G.players) {
      const h = st.hints[p.id]; if (!h || !p.alive || G.mode !== 'play') continue; const a = clamp(Math.min(h.t, h.life - h.t) / 0.2, 0, 1), fs = big ? 20 : 13; ctx.font = '700 ' + fs + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
      const tw = ctx.measureText(h.text).width + (big ? 22 : 18), th = fs + (big ? 14 : 11), px = Cam.sx(p.x + p.w / 2), cx = clamp(px, tw / 2 + 4, W - tw / 2 - 4), by = Math.max(th + 6, Cam.sy(M.headStack(p).bubbleBottom)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = PCOL[p.id]; ctx.lineWidth = 2; rr(cx - tw / 2, by - th, tw, th, th / 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px - 5, by - 1); ctx.lineTo(px + 5, by - 1); ctx.lineTo(px, by + 5); ctx.closePath(); ctx.fill(); text(h.text, cx, by - th / 2 + 0.5, fs, C.ink, 'center', 'body'); ctx.restore();
      if (h.group) { const q = Cam.sx(h.group.cells[0].c * T + 15); let tc = h.group.cells[0]; for (const cl of h.group.cells) if (cl.r > tc.r) tc = cl; void q; HUD.point(tc.c * T + T, tc.r * T - 4, { id: h.group.holder }); }
    }
    if (st.flashT > 0 && !reduceMotion) { ctx.fillStyle = `rgba(255,120,50,${st.flashT})`; ctx.fillRect(0, 0, W, H); }
  },
  // the mountain at the right edge: how high the lava, Pip and Bo are, and where the parts begin
  gauge(st, big) {
    const x = W - (big ? 26 : 22), y0 = 120, y1 = H - 60, a = st.secs[0].floorR * T, b = st.secs[st.secs.length - 1].topR * T, at = y => y1 - (y1 - y0) * clamp((a - y) / (a - b), -0.03, 1.04), wd = y => 7 + (y - y0) / (y1 - y0) * 7, ly = at(st.lavaY);
    ctx.fillStyle = 'rgba(23,20,30,0.62)'; ctx.beginPath(); ctx.moveTo(x - 9, y0 - 6); ctx.lineTo(x + 9, y0 - 6); ctx.lineTo(x + 18, y1 + 8); ctx.lineTo(x - 18, y1 + 8); ctx.closePath(); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.moveTo(x - 5, y0); ctx.lineTo(x + 5, y0); ctx.lineTo(x + wd(y1), y1 + 4); ctx.lineTo(x - wd(y1), y1 + 4); ctx.closePath(); ctx.fillStyle = 'rgba(120,100,120,0.4)'; ctx.fill(); ctx.clip(); ctx.fillStyle = st.freezeT > 0 ? '#9fe8ff' : '#ff7a35'; ctx.fillRect(x - 20, ly, 40, y1 + 10 - ly); ctx.fillStyle = st.freezeT > 0 ? '#e4fbff' : '#ffe08a'; ctx.fillRect(x - 20, ly, 40, 2); ctx.restore();
    for (let i = 1; i < st.secs.length; i++) { const y = at(st.secs[i].floorR * T); ctx.fillStyle = i <= st.sec ? C.gold : 'rgba(255,255,255,0.5)'; ctx.fillRect(x - wd(y), y - 1, wd(y) * 2, 2); }
    ctx.fillStyle = C.gold; MODES.lava.star(x, y0 - 13, 6, 2.6); ctx.fill();
    for (const p of G.players) { const y = at(p.alive ? p.y + p.h : (st.cp[p.id].r + 1) * T); ctx.fillStyle = PCOL[p.id]; circle(x + (p.id ? 4 : -4), y, big ? 6 : 4.6); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3; ctx.stroke(); }
  },

  /* ---------- the ride ---------- */
  rideDraw(R, t) { // the fountain and the stone (the heroes stand on it)
    lavaCone(R, t);
    const w = R.half * 2, v = Cam.view(), y = R.Y + 34; if (R.mode !== 'up' || R.t > LAVA_RIDE.shake) lavaFountain(R, y, v, t, R.a);
    if (R.gustW) { const x = R.X + R.side * R.half * 0.75, k = R.gustW; ctx.fillStyle = '#ff9a3d'; ctx.beginPath(); ctx.ellipse(x, y + 14 - k * 20, 40 + k * 10, 16 + k * 22, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(x, y + 18 - k * 20, 24, 10 + k * 14, 0, 0, 6.3); ctx.fill(); Lumen.lamp(x, y, 170, '#ffb04a', k); }
    const sh = R.mode === 'up' && R.t < LAVA_RIDE.shake && !reduceMotion ? Math.sin(t * 60) * 3 : 0; ctx.save(); ctx.translate(R.X + sh, R.Y); ctx.rotate(R.a); blitSprite(LAVA_CAST.disc(w - 4, true), 0, 0); ctx.restore();
  },
  rideTop(R, t) {
    for (const g of R.gems) { const u = Math.min(1, g.t / 0.35), out = LAVA_RIDE.gemLife - g.t; if (g.x === undefined || (out < 1 && Math.floor(t * 12) % 2)) continue; ctx.save(); ctx.translate(g.x, g.y + Math.sin(t * 3 + g.u * 5) * 3 + (1 - u) * 60); ctx.scale(1.25 * u, 1.25 * u); PICKUP_ART.lavagem(ctx, t); ctx.restore(); }
    for (const r of R.rocks) { if (r.x === undefined) continue; if (!r.on && !r.off) { const gy = MODES.lava.rideY(R, r.x); ctx.save(); ctx.translate(r.x, gy - 2); ctx.rotate(R.a); ctx.strokeStyle = `rgba(255,90,50,${0.6 + 0.4 * Math.sin(t * 22)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 28 - r.t * 12, 5, 0, 0, 6.3); ctx.stroke(); ctx.restore(); if (r.y < Cam.y - 30) continue; for (let i = 5; i > 0; i--) { ctx.fillStyle = `rgba(150,96,80,${0.4 - i * 0.06})`; circle(r.x + Math.sin(i + t * 8) * 4, r.y - i * 17, 6 + i * 2.6); ctx.fill(); } } LAVA_CAST.rock(r.x, r.y, 14, (r.rot || 0) + (r.on ? 0 : r.t * 5)); Lumen.lamp(r.x, r.y, 100, '#ff8a3c', 0.7); }
    if (R.mode === 'dance' && R.t < 3.4) for (const p of G.players) HUD.prompt(p.id, p.id ? 'right' : 'left', 'Keep it level');
  },
  flyBack(R) { // the sky turns to morning while the land runs by under you
    const t = R.t, x0 = G.camX, k = clamp(t / 1.3, 0, 1), M = MODES.lava; G.camX = x0 + t * 520; if (k < 1) M.far('lava6', null); if (k > 0) M.far('lava7', null, k); G.camX = x0;
  },
  // where the sea lies in the picture, and how far the beach still is
  flySea(R) { const t = R.t, K = LAVA_RIDE; return { y: R.Yf + 128 + (1 - Math.min(1, Math.pow(t / K.sea, 1.6))) * 520, bx: R.X + 36 + Math.max(0, K.beach - t) * 900, run: Math.min(t, K.beach) * 900 }; },
  flyDraw(R) {
    const v = Cam.view(), t = G.clock, q = MODES.lava.flySea(R), x0 = v.x - 20, x1 = v.x + v.w + 20, bot = v.y + v.h + 10, K = LAVA_RIDE;
    if (R.t < 1) lavaCone(R, t);
    // the trail of smoke behind the stone
    for (let i = 14; i > 0; i--) { const u = i / 14; lavaPuff(R.X - R.half + 20 - i * 30 * Math.min(1, R.t), R.Y + 18 - Math.sin(i * 0.9 + t * 2) * 6 + (R.t < K.sea ? i * 5 * (0.4 - R.t / K.sea * 1.4) : 0), 15 + i * 3.6, i < 4 && R.t < K.sea ? 1 : 2, 0.75 * (1 - u) * clamp((K.beach - R.t) * 1.2, 0, 1), i * 1.7); }
    if (R.t < 1.1) { const y = R.Yf + 34 + R.t * R.t * 620; ctx.globalAlpha = clamp((1.1 - R.t) * 2, 0, 1); lavaFountain(R, y, v, t, 0); ctx.globalAlpha = 1; }
    if (q.y < bot) {
      const g = ctx.createLinearGradient(0, q.y - 16, 0, bot); g.addColorStop(0, '#8fd0d8'); g.addColorStop(0.25, '#3fa3bd'); g.addColorStop(1, '#1f6d92'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, bot); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, q.y - 12 + Math.sin(x * 0.03 + q.run * 0.03 + t * 2) * 3); ctx.lineTo(x1, bot); ctx.fill();
      ctx.lineWidth = 2; for (let i = 0; i < 26; i++) { const s = hash(i, 7) >>> 0, dy = 6 + (s % 100) * 1.6, sp = 1 + dy / 90, x = x0 + (((s >>> 8) % 1100 - q.run * sp) % 1100 + 1100) % 1100; if (q.y + dy > bot) continue; ctx.strokeStyle = `rgba(240,252,255,${0.25 + (i % 3) * 0.12})`; ctx.beginPath(); ctx.moveTo(x, q.y + dy); ctx.quadraticCurveTo(x + 18 * sp, q.y + dy - 4, x + 36 * sp, q.y + dy); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, q.y - 12 + Math.sin(x * 0.03 + q.run * 0.03 + t * 2) * 3); ctx.stroke();
      if (R.t > K.beach - 1.3) MODES.lava.beach(q.bx, q.y, bot, t);
    }
    if (R.t > K.sea && R.t < K.beach) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 12; i++) { const u = (t * 2.4 + i / 12) % 1, near = R.Y + 30 > q.y - 30 ? 1 : 0; if (!near) break; circle(R.X + 100 - u * 260, q.y - 12 - Math.sin(u * 3.14) * (18 + i % 4 * 8), 3 + 4 * (1 - u)); ctx.fill(); } }
    ctx.save(); ctx.translate(R.X, R.Y); ctx.rotate(R.a); blitSprite(LAVA_CAST.disc(R.half * 2 - 4, true), 0, 0); ctx.restore(); for (const p of G.players) { p.mood = R.t > K.beach ? 'happy' : R.t < K.sea ? 'wow' : 'happy'; if (R.t > K.beach) heroPose(p.id, 'cheer'); else heroPose(p.id, 'crouch'); }
  },
  flyTop(R) {
    const q = MODES.lava.flySea(R), v = Cam.view(), t = G.clock, bot = v.y + v.h + 10, K = LAVA_RIDE; if (q.y < bot && R.t > K.skips[2]) { // the water in front of the stone, thinner and thinner up the sand
      const x0 = v.x - 10, xe = Math.min(q.bx, v.x + v.w + 10), wv = x => q.y + 9 + Math.sin(x * 0.05 + t * 2.4) * 2.4 - Math.max(0, x - q.bx + 90) * 0.12, wash = Math.sin(t * 1.7) * 9, g = ctx.createLinearGradient(0, q.y, 0, bot); g.addColorStop(0, 'rgba(120,206,212,0.5)'); g.addColorStop(0.4, 'rgba(50,156,184,0.72)'); g.addColorStop(1, 'rgba(31,109,146,0.86)');
      const edge = d => { for (let x = x0; x <= xe; x += 10) ctx.lineTo(x, wv(x)); if (xe >= q.bx) ctx.bezierCurveTo(q.bx + 70 + d, q.y + 24, q.bx - 60 + d, q.y + 70, q.bx + 30 + d, q.y + 120), ctx.bezierCurveTo(q.bx + 90 + d, q.y + 160, q.bx + 60 + d, q.y + 210, q.bx + 190 + d, bot); };
      ctx.beginPath(); ctx.moveTo(x0, bot); edge(wash + 16); ctx.fillStyle = 'rgba(150,110,70,0.35)'; ctx.fill(); ctx.beginPath(); ctx.moveTo(x0, bot); edge(wash); ctx.fillStyle = g; ctx.fill(); ctx.beginPath(); edge(wash); ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.beginPath(); edge(wash - 16); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = 0; i < 16; i++) { const u = (t * 0.8 + i / 16) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; circle(R.X - R.half + i * 17, wv(R.X - R.half + i * 17) + u * 5, 2 + 3 * u); ctx.fill(); }
    }
    lavaEmbers(G.mst);
  },
  // the beach where the road trip parked
  beach(x, y, bot, t) {
    const g = ctx.createLinearGradient(0, y - 60, 0, bot); g.addColorStop(0, '#ffe7b0'); g.addColorStop(0.35, '#eec688'); g.addColorStop(1, '#c08a58');
    const land = () => { ctx.beginPath(); ctx.moveTo(x - 420, bot); ctx.bezierCurveTo(x - 260, y + 120, x - 130, y + 40, x, y - 6); ctx.bezierCurveTo(x + 90, y - 34, x + 200, y - 30, x + 330, y - 40); ctx.quadraticCurveTo(x + 600, y - 60, x + 1000, y - 56); ctx.lineTo(x + 1000, bot); ctx.closePath(); };
    land(); ctx.fillStyle = g; ctx.fill(); ctx.save(); land(); ctx.clip(); ctx.strokeStyle = 'rgba(190,130,80,0.28)'; ctx.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const Y = y + 14 + i * 26; ctx.beginPath(); for (let X = x - 380; X < x + 700; X += 30) ctx.lineTo(X, Y + Math.sin(X * 0.021 + i * 1.8) * 7 - (X - x) * 0.05); ctx.stroke(); } for (let i = 0; i < 40; i++) { const s = hash(i, 11) >>> 0; ctx.fillStyle = ['#fff2d2', '#d98a70', '#a8794e'][i % 3]; circle(x - 200 + s % 800, y + 4 + (s >>> 9) % 160, 1.4 + (s >>> 5) % 3); ctx.fill(); } ctx.restore();
    blitSprite(artSprite('lavabeach', 620, 330, 90, 280, c => { const R = Brush.rng(4); Brush.tree(c, 60, -10, 210, { leaf: '#4f9f5a', trunk: '#9a7048' }, 3, 'palm'); Brush.tree(c, 330, -26, 250, { leaf: '#5aa85c', trunk: '#9a7048' }, 8, 'palm');
      // a little open car with bags on the back, a parasol and a towel
      c.save(); c.translate(190, -18); c.fillStyle = 'rgba(90,60,40,0.25)'; c.beginPath(); c.ellipse(4, 2, 76, 8, 0, 0, 6.3); c.fill(); c.fillStyle = '#c23a34'; rrOn(c, -70, -36, 140, 28, 11); c.fill(); c.fillStyle = '#e8574a'; rrOn(c, -68, -37, 136, 15, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; rrOn(c, -60, -35, 116, 3, 1.5); c.fill(); c.fillStyle = '#7a4a34'; rrOn(c, -20, -46, 22, 14, 5); c.fill(); rrOn(c, 8, -46, 22, 14, 5); c.fill(); c.strokeStyle = '#d8ecf4'; c.lineWidth = 4; c.beginPath(); c.moveTo(34, -36); c.lineTo(24, -60); c.stroke(); c.fillStyle = '#c79650'; rrOn(c, -64, -52, 30, 17, 3); c.fill(); c.fillStyle = '#3f8f94'; rrOn(c, -58, -64, 22, 13, 3); c.fill(); c.fillStyle = '#ffe9a8'; circleOn(c, 66, -25, 5); c.fill(); for (const q of [-42, 42]) { c.fillStyle = '#2b2530'; circleOn(c, q, -9, 14); c.fill(); c.fillStyle = '#d9d4cc'; circleOn(c, q, -9, 7); c.fill(); } c.restore();
      c.save(); c.translate(400, -22); c.rotate(0.12); c.fillStyle = '#e9e2d4'; c.fillRect(-2.4, -120, 4.8, 122); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#fff6e6' : '#3f9fb0'; c.beginPath(); c.moveTo(0, -128); c.quadraticCurveTo(-66 + i * 22, -120, -72 + i * 24, -86); c.quadraticCurveTo(-60 + i * 24, -94, -48 + i * 24, -86); c.quadraticCurveTo(-44 + i * 22, -120, 0, -128); c.fill(); } c.restore();
      for (let i = 0; i < 16; i++) { const X = R(-20, 480); c.fillStyle = R.pick(['#fff6e6', '#e8a08a', '#c79650']); circleOn(c, X, R(0, 22), R(1.6, 3.4)); c.fill(); } }), x + 150, y - 22); void t;
  },
});
// the colour of fire that is k hot
function lavaFire(k) { return a => `rgba(255,${Math.round(150 + 80 * k)},70,${k * a})`; }
function lavaEmbers(st) { for (const e of st.embers) { ctx.globalAlpha = clamp(e.life / e.max * 1.6, 0, 1); ctx.fillStyle = e.col; circle(e.x, e.y, e.size); ctx.fill(); } ctx.globalAlpha = 1; }
// the fire fountain that carries the sun stone: out of the crater far below, spreading out under it, falling down round it.
// a: the tilt of the stone it breaks on
function lavaFountain(R, y, v, t, a) {
  const cr = lavaCrater(R), yb = R.mode === 'up' ? Math.max(cr.y, Math.min(v.y + v.h + 40, R.y0 + 40)) : cr.y, x = R.X, w = R.half * 1.25, ta = Math.tan(a), len = Math.max(1, yb - y), m = reduceMotion ? 0.2 : 1;
  // curtains of lava that run off both ends and fall away in arcs
  for (const [s, from, far, fall, fat] of [[-1, 0.42, 150, 250, 0.7], [1, 0.42, 158, 236, 0.7], [-1, 0.62, 92, 190, 1], [1, 0.62, 84, 204, 1], [-1, 0.7, 40, 120, 0.7], [1, 0.7, 46, 132, 0.7]]) for (const [k, col] of [[1, '#a92f1c'], [0.7, '#e8622a'], [0.36, '#ffae44']]) {
    const x0 = x + s * R.half * from, y0 = y + s * R.half * from * ta - 4, L = [], N = 16, seed = far; for (let i = 0; i <= N; i++) { const u = i / N, X = x0 + s * (u * far + 24 * Math.sin(Math.min(1, u * 3) * 1.57)) + m * Math.sin(u * 9 - t * 9 + seed) * 5 * u, Y = y0 - Math.sin(Math.min(1, u * 2.6) * 1.57) * far * 0.12 + u * u * fall, th = 15 * fat * k * Math.pow(1 - u, 0.7) * (1 + m * 0.34 * Math.sin(u * 24 - t * 17 + seed)); L.push([X, Y, th]); }
    ctx.fillStyle = col; ctx.beginPath(); for (const [X, Y, th] of L) ctx.lineTo(X + s * th * 0.8, Y - th * 0.5); for (const [X, Y, th] of L.reverse()) ctx.lineTo(X - s * th * 0.8, Y + th * 0.5); ctx.fill();
  }
  for (const [k, col] of [[1, '#b8361c'], [0.84, '#ea6426'], [0.6, '#ff9e36'], [0.34, '#ffd45c'], [0.13, '#fff4c4']]) {
    const at = (Y, s) => { const u = clamp((yb - Y) / len, 0, 1), e = u * u * u, ww = w * k * (0.36 + 0.2 * u + 0.46 * e) * (1 + m * (0.07 * Math.sin(Y * 0.045 + t * 17 + s) + 0.05 * Math.sin(Y * 0.1 + t * 27))); return x + s * ww * 0.6 + m * Math.sin(Y * 0.012 + t * 3) * 8 * (1 - u); };
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(at(yb, -1), yb); for (let Y = yb; Y > y + 20; Y -= 18) ctx.lineTo(at(Y, -1), Y); const l = at(y, -1), r = at(y, 1); ctx.lineTo(l, y + (l - x) * ta - 6); ctx.lineTo(r, y + (r - x) * ta - 6); for (let Y = y + 20; Y < yb; Y += 18) ctx.lineTo(at(Y, 1), Y); ctx.lineTo(at(yb, 1), yb); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,244,190,0.55)'; for (let i = 0; i < 16; i++) { const u = (t * 1.6 * m + i * 0.37) % 1; ctx.fillRect(x + Math.sin(i * 2.4) * w * 0.3 * (0.5 + u * 0.5), yb - u * len, 3.4, Math.min(40, u * len)); }
  // drops that fly off where it breaks
  for (let i = 0; i < 46; i++) { const u = (t * 0.85 * (0.8 + (i % 5) * 0.1) + i / 46) % 1, s = i & 1 ? 1 : -1, q = (hash(i, 3) >>> 0) % 100 / 100, X = x + s * (R.half * 0.7 + u * (80 + q * 190)), Y = y + s * R.half * 0.7 * ta + 8 - Math.sin(Math.min(1, u * 2.2) * 1.57) * (20 + q * 60) + u * u * 420; ctx.fillStyle = i % 3 === 0 ? '#ffe08a' : i % 3 === 1 ? '#ff9a3d' : '#d8481f'; circle(X, Y, (1 - u * 0.7) * (3 + q * 6)); ctx.fill(); }
  Lumen.lamp(x, y + 60, 280, '#ff9340', 0.85); Lumen.lamp(x - R.half, y + 90, 180, '#ff7a30', 0.7); Lumen.lamp(x + R.half, y + 90, 180, '#ff7a30', 0.7); Lumen.lamp(x, y + 260, 260, '#ff7a30', 0.9);
}
// the volcano seen from high above, at the bottom of the picture: where its crater lies now (world px)
function lavaCrater(R) { const v = Cam.view(), k = R.mode === 'up' ? clamp((R.t - LAVA_RIDE.shake) / LAVA_RIDE.upTime, 0, 1) : 1, e = 1 - Math.pow(1 - k, 2); return { x: R.X, y: v.y + v.h - 74 + (1 - e) * 260 + (R.mode === 'fly' ? R.t * 120 : 0), k: e }; }
function lavaCone(R, t) {
  const cr = lavaCrater(R), s = (1 + (1 - cr.k) * 0.8), dx = R.mode === 'fly' ? -R.t * 460 : 0, a = R.mode === 'fly' ? clamp(1 - R.t, 0, 1) : clamp(cr.k * 1.6 - 0.3, 0, 1); if (a <= 0) return;
  const sp = artSprite('lavacone', 1100, 260, 550, 60, c => {
    const R2 = Brush.rng(12), g = c.createLinearGradient(-420, 0, 420, 120); g.addColorStop(0, '#5a5676'); g.addColorStop(0.45, '#40395a'); g.addColorStop(1, '#6a5a78'); const side = () => { c.beginPath(); c.moveTo(-550, 200); c.bezierCurveTo(-330, 150, -190, 40, -128, 0); c.bezierCurveTo(-90, 22, 90, 22, 128, 0); c.bezierCurveTo(190, 40, 330, 150, 550, 200); c.closePath(); };
    side(); c.fillStyle = g; c.fill(); c.save(); side(); c.clip(); for (let i = 0; i < 70; i++) { const u = i / 69, a0 = (u - 0.5) * 2, x0 = a0 * 128, x1 = a0 * 560, l = R2(0.5, 1); c.strokeStyle = R2() < 0.5 ? `rgba(160,160,200,${R2(0.08, 0.24)})` : `rgba(20,14,40,${R2(0.15, 0.4)})`; c.lineWidth = R2(2, 8); c.beginPath(); c.moveTo(x0, 14 - Math.abs(a0) * 12); c.quadraticCurveTo(x0 + (x1 - x0) * 0.3 * l, 90 * l, x1 * l, 200 * l); c.stroke(); }
    for (const [x0, x1, l, w] of [[-84, -300, 150, 9], [-30, -90, 180, 13], [52, 150, 180, 10], [104, 330, 150, 8], [12, 20, 120, 6]]) for (const [q, col] of [[1, '#8e2c1e'], [0.62, '#f0702a'], [0.26, '#ffd070']]) { c.strokeStyle = col; c.lineWidth = w * q; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, 8); c.bezierCurveTo(x0 + (x1 - x0) * 0.2 + 14, l * 0.4, x0 + (x1 - x0) * 0.6 - 18, l * 0.55, x1, l); c.stroke(); }
    c.restore(); // the rim and the lake of fire in it
    c.fillStyle = '#7d7294'; c.beginPath(); c.ellipse(0, 0, 134, 27, 0, 0, 6.3); c.fill(); c.fillStyle = '#2a1c2c'; c.beginPath(); c.ellipse(0, 2, 118, 21, 0, 0, 6.3); c.fill(); const f = c.createRadialGradient(0, 6, 5, 0, 6, 104); f.addColorStop(0, '#fff0b0'); f.addColorStop(0.4, '#ffae44'); f.addColorStop(1, '#d8481f'); c.save(); c.beginPath(); c.ellipse(0, 2, 118, 21, 0, 0, 6.3); c.clip(); c.fillStyle = f; c.beginPath(); c.ellipse(0, 8, 104, 16, 0, 0, 6.3); c.fill(); for (let i = 0; i < 12; i++) { const b = R2(0, 6.28), q = R2(0.5, 0.95); c.fillStyle = 'rgba(90,30,30,0.6)'; c.beginPath(); c.ellipse(Math.cos(b) * 100 * q, 8 + Math.sin(b) * 14 * q, R2(6, 13), R2(2, 4), 0, 0, 6.3); c.fill(); } c.restore();
  }, 1);
  ctx.save(); ctx.globalAlpha = a; for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (t * 0.12 + i / 5) % 1; lavaPuff(cr.x + dx + d * (120 + u * 210), cr.y - 6 - u * 90, 34 + u * 60, u < 0.3 ? 1 : 0, 0.6 * Math.sin(u * 3.14) * a, i); } ctx.translate(cr.x + dx, cr.y); ctx.scale(s, s); blitSprite(sp, 0, 0); ctx.restore(); Lumen.lamp(cr.x + dx, cr.y, 240, '#ff8a3c', 0.8 * a);
}
