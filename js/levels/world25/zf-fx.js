/* Pip & Bo - 25-1 Defend the Heart: smoke, fire, sparks and wreckage, drawn with the pen (ZFE).
   The rules and the pictures call puff, burst, nick, ... with a place; what is in the air lives in st.air and moves only
   while it is drawn. Pieces of blocks, cartridges and bones (bits) fall, bounce and lie about for a while. */
'use strict';

const ZFE = (() => {
  const { RO, cellAt } = ZFK, R = (a, b) => a + (b - a) * Math.random(), INK = '#1f1716', MAX = 170;
  const PAL = { dust: { dark: '#715a43', mid: '#a08564', lite: '#c9b08c', ink: '#3b2b1d' }, smoke: { dark: '#4b4546', mid: '#746c68', lite: '#a19789', ink: '#272022' }, stone: { dark: '#5f6167', mid: '#8a8b8c', lite: '#b7b5ab', ink: '#2d2d33' }, white: { dark: '#8f8c8e', mid: '#c0bbb2', lite: '#e8e1d2', ink: '#565055' }, rot: { dark: '#555b42', mid: '#828764', lite: '#adae88', ink: '#2a2d1e' }, slime: { dark: '#5d6e2c', mid: '#8fa440', lite: '#c9d478', ink: '#2b3014' }, fire: { dark: '#8a341c', mid: '#cf692c', lite: '#f0bd5c', ink: '#3f170e' } };
  const cloud = (kind, i) => AV.pic('puff' + kind + i, -36, -34, 36, 32, 0.9, c => QB.billow(c, [[-10, 6, 15], [10, 5, 16], [i * 3 - 4, -8, 16]], PAL[kind], i * 5 + 3));
  const list = () => { const st = G.mst; return st.air || (st.air = []); }, add = o => { const L = list(); if (L.length < MAX) L.push(Object.assign({ t: 0, s: Math.floor(Math.random() * 999) }, o)); };
  // n clouds of a kind, r px large; o: { dir, up, wide, life }
  function puff(x, y, n, kind = 'dust', r = 9, o = {}) { for (let i = 0; i < n; i++) add({ k: 'puff', kind, x: x + R(-1, 1) * (o.wide || r * 0.7), y: y + R(-0.4, 0.4) * r, vx: R(-34, 34) + (o.dir || 0) * R(30, 80), vy: -R(6, 40) * (o.up || 1), r: r * R(0.7, 1.25), life: (o.life || 0.62) * R(0.8, 1.3), rot: R(-0.6, 0.6), v: Math.floor(R(0, 3)) }); }
  // something blows up, k = 1 for a rocket
  function burst(x, y, k = 1, kind = 'fire') { add({ k: 'star', x, y, r: 40 * k, life: 0.13, col: kind === 'slime' ? '#e4ec9a' : '#fff0c4', rim: kind === 'slime' ? '#8fa440' : '#d9762e' }); const n = Math.round(4 + 5 * k); for (let i = 0; i < n; i++) { const a = (i + Math.random()) / n * 6.283, d = R(0.4, 1); add({ k: 'puff', kind, x: x + Math.cos(a) * 10 * k, y: y + Math.sin(a) * 8 * k, vx: Math.cos(a) * 150 * k * d, vy: Math.sin(a) * 120 * k * d - 20, r: R(11, 19) * Math.sqrt(k), life: R(0.24, 0.42), rot: R(-1, 1), v: i % 3 }); add({ k: 'puff', kind: kind === 'slime' ? 'rot' : 'smoke', x: x + Math.cos(a) * 14 * k, y: y + Math.sin(a) * 10 * k, vx: Math.cos(a) * 90 * k * d, vy: Math.sin(a) * 60 * k * d - 34, r: R(12, 21) * Math.sqrt(k), life: R(0.6, 1.1), wait: R(0.08, 0.2), rot: R(-1, 1), v: (i + 1) % 3 }); } add({ k: 'rays', x, y, r: 62 * k, n: 13, life: 0.26, col: kind === 'slime' ? '#c9d478' : '#f0bd5c' }); sparks(x, y, Math.round(8 * k), kind === 'slime' ? '#c9d478' : '#f6c65e', null, 0, 330 * Math.sqrt(k)); add({ k: 'lamp', x, y, r: 230 * k, col: kind === 'slime' ? '#c4e07a' : '#ffb060', life: 0.34 }); fxShake(Math.min(0.5, 0.26 * k)); }
  // a hit: a torn star and a few strokes flying off along a
  function nick(x, y, a, k = 1, col = '#f0bd5c') { add({ k: 'star', x, y, r: 11 * k, life: 0.09, col: '#fff3d2', rim: col }); add({ k: 'rays', x, y, r: 22 * k, n: 5, a, life: 0.16, col }); }
  function ring(x, y, r, col = '#f3e3c0', life = 0.34, w = 3) { add({ k: 'ring', x, y, r, col, life, w }); }
  function gleam(x, y, r = 8, col = '#fff3cf') { add({ k: 'gleam', x, y, r, col, life: 0.42 }); }
  function sparks(x, y, n, col = '#f6c65e', a = null, wide = 0.7, v = 280) { for (let i = 0; i < n; i++) { const b = a === null ? R(0, 6.283) : a + R(-wide, wide), s = v * R(0.35, 1.1); add({ k: 'spark', x, y, vx: Math.cos(b) * s, vy: Math.sin(b) * s, g: 620, col, life: R(0.16, 0.42), w: R(1.1, 2.2) }); } }
  function drops(x, y, n, col = '#9fb24a', v = 190) { for (let i = 0; i < n; i++) { const b = -1.57 + R(-0.9, 0.9), s = v * R(0.4, 1.1); add({ k: 'drop', x: x + R(-4, 4), y, vx: Math.cos(b) * s, vy: Math.sin(b) * s, g: 760, col, life: R(0.3, 0.6), w: R(1.6, 3) }); } }
  function feathers(x, y, n, col = '#4a4a56') { for (let i = 0; i < n; i++) add({ k: 'plume', x: x + R(-8, 8), y: y + R(-6, 6), vx: R(-90, 90), vy: -R(20, 130), g: 170, drag: 2.2, col, life: R(0.8, 1.7), rot: R(0, 6), vr: R(-4, 4), r: R(5, 9) }); }

  /* pieces that fall and lie about */
  function bits(x, y, kind, n, sp, dir = 0, o = {}) { const v = G.mst.v; if (!v) return; for (let i = 0; i < n; i++) v.bits.push({ kind, v: kind === 'bone' ? 0 : Math.floor(Math.random() * 4), x: x + R(-9, 9), y: y + R(-9, 9), vx: R(-1, 1) * sp + dir * sp * 0.6, vy: -R(0.3, 1.2) * sp, rot: R(0, 6), vr: R(-9, 9), s: o.s ? o.s * R(0.8, 1.2) : R(0.7, 1.25), t: 0, life: o.life || R(5, 14) }); if (v.bits.length > 230) v.bits.splice(0, v.bits.length - 230); }

  function tick(st, dt) {
    const L = list(); for (const q of L) { if (q.wait > 0) { q.wait -= dt; continue; } q.t += dt; if (q.vx !== undefined) { const f = Math.exp(-dt * (q.drag || (q.k === 'puff' ? 4.5 : 0.8))); q.vx *= f; q.vy *= q.k === 'spark' || q.k === 'drop' ? 1 : f; if (q.g) q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.rot += q.vr * dt; if (q.k === 'drop' && q.vy > 0 && cellAt(Math.floor(q.x / T), Math.floor(q.y / T))) q.t = q.life; } }
    st.air = L.filter(q => q.t < q.life);
    const v = st.v; for (const b of v.bits) { b.t += dt; if (b.rest) { if (!cellAt(Math.floor(b.x / T), Math.floor((b.y + 3) / T))) b.rest = false; continue; } b.vy += 900 * dt; const nx = b.x + b.vx * dt; if (cellAt(Math.floor(nx / T), Math.floor(b.y / T))) b.vx *= -0.3; else b.x = nx; b.y += b.vy * dt; b.rot += b.vr * dt; const r = Math.floor((b.y + 1) / T); if (b.vy > 0 && r < RO && cellAt(Math.floor(b.x / T), r)) { b.y = r * T - 1; if (b.vy > 130) { b.vy *= -0.34; b.vx *= 0.6; b.vr *= 0.6; } else { b.rest = true; b.vy = b.vx = 0; } } }
    v.bits = v.bits.filter(b => b.t < b.life && b.y < ZF.H + 20);
  }
  function drawBits(st) { for (const b of st.v.bits) { if (!Cam.see(b.x, b.y, 20)) continue; const p = b.kind === 'bucket' ? AP.dead.part('bucket') : AP.arms.pic(b.kind, b.v); if (!p) continue; ctx.save(); ctx.globalAlpha = Math.min(1, (b.life - b.t) * 2); ctx.translate(b.x, b.y - (b.rest ? 2.4 * b.s : 0)); if (b.kind === 'bucket') { ctx.rotate(b.rest ? 1.5 : b.rot); ctx.translate(0, b.rest ? 9 : 9); } else ctx.rotate(b.rot); ctx.scale(b.s, b.s); ctx.drawImage(p.cv, p.x0, p.y0, p.w, p.h); ctx.restore(); } }
  // a star torn out of paper
  function star(x, y, r, a, col, n = 9, sq = 0.5) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const b = a + i / (n * 2) * 6.283, q = r * (i & 1 ? sq * (0.8 + (hash(i, n) % 100) / 300) : 0.74 + (hash(i, 7) % 100) / 260); ctx.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } ctx.closePath(); ctx.fill(); }
  const streak = (x, y, vx, vy, l, w, col) => { const v = Math.hypot(vx, vy) || 1, a = vx / v, b = vy / v; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + a * w * 0.6, y + b * w * 0.6); ctx.lineTo(x - b * w * 0.5, y + a * w * 0.5); ctx.lineTo(x - a * l, y - b * l); ctx.lineTo(x + b * w * 0.5, y - a * w * 0.5); ctx.closePath(); ctx.fill(); };
  function draw(st) {
    let lamps = 0; for (const q of st.air || []) {
      if (q.wait > 0 || !Cam.see(q.x, q.y, (q.r || 10) + 30)) continue; const u = q.t / q.life, e = 1 - (1 - u) * (1 - u);
      if (q.k === 'puff') { const p = cloud(q.kind, q.v); if (!p) continue; const s = q.r / 24 * (0.45 + 0.85 * e); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot + u * 0.5); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, (1 - u) * 2.2) * 0.94; ctx.drawImage(p.cv, p.x0, p.y0, p.w, p.h); ctx.restore(); }
      else if (q.k === 'star') { const r = q.r * (0.7 + 0.5 * e); star(q.x, q.y, r * 1.2, q.s, INK); star(q.x, q.y, r, q.s, q.rim); star(q.x, q.y, r * 0.66, q.s, q.col); }
      else if (q.k === 'rays') { const D = Brush.rng(q.s + 1); for (let i = 0; i < q.n; i++) { const a = q.a === undefined ? (i + D(0.1, 0.9)) / q.n * 6.283 : q.a + D(-0.8, 0.8), r0 = q.r * (0.3 + 0.6 * e) * D(0.7, 1), r1 = r0 + q.r * D(0.25, 0.5) * (1 - u), w = (1.6 + q.r * 0.035) * (1 - u * 0.6), c = Math.cos(a), s = Math.sin(a); streak(q.x + c * r1, q.y + s * r1, c, s, r1 - r0, w * 1.9, INK); streak(q.x + c * r1, q.y + s * r1, c, s, r1 - r0 - 1, w, i % 3 ? q.col : '#fff3d2'); } }
      else if (q.k === 'spark') { const l = 5 + Math.hypot(q.vx, q.vy) * 0.035; streak(q.x, q.y, q.vx, q.vy, l + 1.5, q.w + 1.5, rgbaOf(INK, 0.8)); streak(q.x, q.y, q.vx, q.vy, l, q.w, q.col); }
      else if (q.k === 'drop') { streak(q.x, q.y, q.vx, q.vy, 7, q.w + 1.6, INK); streak(q.x, q.y, q.vx, q.vy, 6, q.w, q.col); }
      else if (q.k === 'ring') { const r = q.r * (0.35 + 0.65 * e), w = q.w * (1 - u), Q = []; for (let k = 0; k < 3; k++) { const a = q.s + k * 2.09, L = []; for (let i = 0; i <= 8; i++) { const b = a + i / 8 * 1.7; L.push(q.x + Math.cos(b) * r, q.y + Math.sin(b) * r); } Q.push(L); } const o = { smooth: true, a: 0.4, b: 0.4, wob: 0.2, seed: q.s % 90 }; Quill.lines(ctx, Q, w + 1.6, rgbaOf(INK, 0.55 * (1 - u)), o); Quill.lines(ctx, Q, w, q.col, o); }
      else if (q.k === 'gleam') { const r = q.r * Math.sin(u * 3.14), a = 0.2; for (let i = 0; i < 4; i++) { const b = a + i * 1.571, c = Math.cos(b), s = Math.sin(b), l = r * (i & 1 ? 0.7 : 1.1); streak(q.x, q.y, -c, -s, l, 2.6, q.col); } }
      else if (q.k === 'plume') { ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 3); ctx.translate(q.x + Math.sin(q.t * 5 + q.s) * 4, q.y); ctx.rotate(q.rot); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, q.r + 0.8, q.r * 0.34 + 0.8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = q.col; ctx.beginPath(); ctx.ellipse(0, 0, q.r, q.r * 0.34, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(244,234,214,0.6)'; ctx.fillRect(-q.r, -0.4, q.r * 1.7, 0.8); ctx.restore(); }
      else if (q.k === 'lamp' && lamps++ < 4) Lumen.lamp(q.x, q.y, q.r, q.col, 1.2 * (1 - u));
    }
  }
  function later() { for (const k in PAL) for (let i = 0; i < 3; i++) cloud(k, i); }
  return { puff, burst, nick, ring, gleam, sparks, drops, feathers, bits, tick, draw, drawBits, star, streak, later, PAL, INK };
})();
