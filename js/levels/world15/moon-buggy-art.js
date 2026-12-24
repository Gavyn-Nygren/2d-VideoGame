/* Pip & Bo - 15-3 Moon Buggy Crew, the pictures: places the things of moon-things.js (MBUGpen) and moves them (MBUGlive), dresses
   the road and lights each place (MBUGart), and holds the drawing hooks of MODES.buggy.
   The rules are in moon-buggy-crew.js, the ground in moon-land.js, the skies and the songs in moon-sky.js.
   The buggy is painted round its middle, nose to the right; the wheels are a picture each. */
'use strict';

const MBUGlive = {
  ink: '#1c1a20', FIRE: ['#b93a1d', '#ee9a3e', '#fff0bd'],
  // a picture of one of MBUGpen's things: its name, any more words it wants, the box round its 0, 0
  sp(n, a, w, h, ox, oy, z = 1.5) { return artSprite('mb' + n + (a ? a.join('_') : ''), w, h, ox, oy, c => MBUGpen[n](c, ...(a || [])), z); },
  put(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  glow(x, y, r, col, k = 1) { GRAVlive.glow(x, y, r, col, k); },
  crystal(c, x, y, h, w, a, col) { SPACE.crystal(c, x, y, h, w, a - 1.571, col); }, // (h tall, leaning by a)

  // ---------- the buggy
  arm2(st) { // shoulder, elbow, hand
    const b = st.b, k = st.k, P = MODES.buggy.pivot(b), dx = k.x - P.x, dy = k.y - P.y, d = clamp(Math.hypot(dx, dy), 20, 216), l1 = 112, l2 = 106, a0 = Math.atan2(dy, dx), q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), e = st.elb === undefined ? 1 : st.elb, t = G.clock; st.elb = e + ((dx < -26 ? -1 : dx > 26 ? 1 : Math.sign(e) || 1) - e) * (1 - Math.exp(-9 * clamp(t - (st.elbT || 0), 0, 1))); st.elbT = t;
    // the elbow swings round the line from shoulder to hand, over to its other side: seen from here both bones grow shorter on the way
    const u = l1 * Math.cos(q), v = -l1 * Math.sin(q) * st.elb, ex = P.x + Math.cos(a0) * u - Math.sin(a0) * v, ey = P.y + Math.sin(a0) * u + Math.cos(a0) * v; return { P, a1: Math.atan2(ey - P.y, ex - P.x), ex, ey, a2: Math.atan2(k.y - ey, k.x - ex), s1: Math.hypot(ex - P.x, ey - P.y) / l1, s2: Math.hypot(k.x - ex, k.y - ey) / l2 };
  },
  armDraw(st) {
    const b = st.b, k = st.k, { P, a1, ex, ey, a2, s1, s2 } = this.arm2(st), ca = Math.cos(a2), sa = Math.sin(a2); this.put(this.sp('turret', null, 44, 40, 22, 14), P.x, P.y, b.a);
    const hose = (w, col, o) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P.x - 6, P.y + o); ctx.quadraticCurveTo((P.x + ex) / 2 - 14, (P.y + ey) / 2 + 20 + o, ex, ey + 5 + o); ctx.quadraticCurveTo((k.x + ex) / 2, (k.y + ey) / 2 + 18 + o, k.x - ca * 16, k.y - sa * 16 + o); ctx.stroke(); }; hose(4.6, this.ink, 0); hose(2.6, '#5e594f', 0); hose(0.9, '#b7b1a3', -0.7);
    this.put(this.sp('bone', [112, 15], 150, 34, 14, 15), P.x, P.y, a1, Math.max(s1, 0.2)); this.put(this.sp('bone', [106, 12.4], 140, 30, 14, 13), ex, ey, a2, Math.max(s2, 0.2));
    const H = k.hold, open = H ? (H.r ? 0.5 : 0.1) : 0.34 + (k.hungry > 0 ? 0.42 : 0) - k.snap * 0.3, f = this.sp('finger', null, 40, 30, 6, 18); for (const s of [1, -1]) this.put(f, k.x - ca * 10, k.y - sa * 10, a2 + s * -open * 0.9 + s * 0.2, 1, s); this.put(this.sp('wrist', null, 26, 26, 13, 13), k.x - ca * 13, k.y - sa * 13, a2);
    if (k.hungry > 0) this.glow(k.x + ca * 6, k.y + sa * 6, 30, '#bfe9d6', 0.5); Lumen.lamp(k.x, k.y, 90, '#dff4e8', 0.4);
  },
  seats: [[-50, -23], [46, -20], [-58, -23], [37, -21], [-10, -13], [2, -13], [-43, -25], [54, -15]],
  buggy(st) {
    const b = st.b, t = G.clock, M = MBUG, sq = (st.squash || 0) * 4, wheel = this.sp('wheel', null, 42, 42, 21, 21); ctx.save(); ctx.translate(b.x, b.y + sq); ctx.rotate(b.a);
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; this.put(wheel, s * M.WX + 5, M.WY - b.wh[i].d * 0.8 - 3 - sq, b.wh[i].spin + 1, 0.94, 0.94); } ctx.fillStyle = 'rgba(26,24,34,0.5)'; for (const s of [-1, 1]) { circle(s * M.WX + 5, M.WY - 4, 18); ctx.fill(); }
    if (b.burn > 0) for (const y of [-15, -3]) SPACE.flame(ctx, -71, y, Math.PI, 62, 17, t + y, this.FIRE);
    blitSprite(this.sp('back', null, 128, 84, 64, 64), 0, 0);
    // the passengers they picked up
    st.aboard.forEach((n, i) => { if (i > 7) return; const [x, y] = this.seats[i], h = Math.abs(Math.sin(t * 5 + n * 1.7)) * (b.on ? 1.4 : 5) + (b.air > 0.3 ? 4 : 0); this.moonling(n, x, y - h, 0.62, b.air > 0.25 ? 2 : 1, 1); });
    // the crew
    const W = st.worm, scared = W.m === 'rise' || W.m === 'chase' && b.x - W.x < 420, wow = b.air > 0.35 && b.vy < 60, k = st.k, P = G.players, done = st.phase !== 'run', upside = Math.cos(b.a) < 0; for (const id of [1, 0]) {
      const p = P[id], sx = id ? -17 : 17, sy = id ? -13 : -7, h = b.air > 0.3 ? clamp(b.vy * 0.012, -4, 3) : 0; ctx.save(); ctx.translate(sx, sy + h * 0.5 + (b.on ? Math.sin(t * 22 + id * 2) * clamp(Math.abs(b.vx) / 500, 0, 0.7) : 0)); ctx.rotate(clamp(-b.vx * 0.0003 + b.w * -0.06, -0.24, 0.24));
      heroDraw(Object.assign({}, p, { x: -PW / 2, y: -PH, alive: true, face: id && k.x < b.x - 20 ? -1 : 1, vx: 0, vy: 0, grounded: true, noShade: true, sx: 1, sy: 1, rot: 0, outfit: OUTFITS.space, pose: done && st.upT > 0.9 ? 'cheer' : 'sit', _poseT: undefined, hands: done && st.upT > 0.9 ? null : id ? [[clamp((k.x - b.x) * 0.03, -9, 13), -12 + clamp((k.y - b.y) * 0.02, -5, 4)], [13, -9]] : [[13, -11], [12, -7]], mood: b.inv > 1.2 || st.bonkT > 0.1 ? 'dizzy' : done ? 'happy' : scared ? 'scared' : upside || wow ? 'wow' : b.burn > 0 ? 'fierce' : 'happy', gaze: id ? [clamp((k.x - b.x) / 120, -1, 1), clamp((k.y - b.y + 30) / 120, -1, 1)] : [0.9, clamp(b.vy / 500, -0.6, 0.7)], stun: 0 })); ctx.restore();
    }
    // Pip's wheel, the tub, and three tubes of crystal light: what is in the tanks
    ctx.lineCap = 'round'; for (const [w, col] of [[4.8, this.ink], [2.4, '#8c5a3a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(31, -23); ctx.lineTo(36, -9); ctx.stroke(); }
    blitSprite(this.sp('front', null, 156, 60, 78, 34), 0, 0); this.put(this.sp('gauge', null, 30, 26, 6, 21), -49, -3); for (let i = 0; i < 3; i++) { const q = clamp(b.tank - i, 0, 1), x = -48.8 + i * 7.4; ctx.fillStyle = '#20262a'; ctx.fillRect(x - 1.7, -18.6, 3.4, 14.6); if (q > 0.04) { ctx.fillStyle = q >= 1 ? '#bfe9d6' : '#5f9488'; ctx.fillRect(x - 1.7, -4 - 14.6 * q, 3.4, 14.6 * q); ctx.fillStyle = 'rgba(255,255,246,0.7)'; ctx.fillRect(x + 0.4, -4 - 14.6 * q, 0.8, 14.6 * q); } }
    if (b.tank >= 1) this.glow(-42, -12, 22 + (st.full > 0 ? 20 : 0), '#bfe9d6', 0.25 + (st.full > 0 ? 0.5 : 0));
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, y = M.WY - b.wh[i].d - sq, x0 = s * 22, dx = s * M.WX - x0, dy = y - 4, l = Math.hypot(dx, dy); this.put(this.sp('leg', null, 30, 14, 4, 7), x0, 4, Math.atan2(dy, dx), l / 22, 1); this.put(wheel, s * M.WX, y, b.wh[i].spin); }
    ctx.restore(); const L = MODES.buggy.pt(b, 66, -8), c = Math.cos(b.a), s = Math.sin(b.a); Lumen.lamp(L.x + c * 60, L.y + s * 60, 170, '#fff0c8', 0.7); Lumen.lamp(L.x + c * 190, L.y + s * 190 + 14, 230, '#ffeec8', 0.55); Lumen.lamp(b.x, b.y - 40, 130, '#f4f0e4', 0.45); if (b.burn > 0) { const q = MODES.buggy.pt(b, -84, -8); Lumen.lamp(q.x, q.y, 220, '#ff9a4a', 1); }
    if (st.dark > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(L.x, L.y); ctx.rotate(b.a); const g = ctx.createLinearGradient(0, 0, 320, 0); g.addColorStop(0, 'rgba(255,240,200,' + 0.24 * st.dark + ')'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(330, -66); ctx.lineTo(330, 74); ctx.lineTo(0, 4); ctx.fill(); ctx.restore(); }
  },
  shadow(st) { const b = st.b, y = st.C.wy(b.x), d = y - b.y; if (d > 420 || d < -40) return; const k = clamp(1 - d / 420, 0, 1); if (!st.land.hit(b.x, y, 8)) return; ctx.save(); ctx.translate(b.x, y + 1); ctx.rotate(Slope.slope(st.C.wy, b.x, 40)); ctx.fillStyle = 'rgba(24,20,30,' + 0.38 * k + ')'; ctx.beginPath(); ctx.ellipse(0, 0, 66 + d * 0.08, 6 + d * 0.01, 0, 0, 6.3); ctx.fill(); ctx.restore(); },

  // ---------- the moon folk. mood 0 waves, 1 rides, 2 arms up
  moonling(n, x, y, s = 1, mood = 0, face = 1) {
    const k = n % 8, t = G.clock + n * 1.3, i = this.ink, w = Math.sin(t * 4) * 0.16, a = mood === 0 ? Math.sin(t * 9) * 0.5 - 2 : mood === 2 ? -2.2 + Math.sin(t * 20) * 0.2 : 0.7, paw = this.sp('paw', [k], 20, 12, 4, 6, 1.7); ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
    ctx.lineCap = 'round'; for (const [lw, col] of [[2.8, i], [1.2, MBUGpen.FUR[k]]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, -27); ctx.quadraticCurveTo(w * 20, -35, w * 46, -40); ctx.stroke(); } this.put(this.sp('lantern', null, 12, 14, 6, 7, 1.7), w * 46, -41, w); this.put(paw, -10, -12, mood === 0 ? 2.4 : 3.1416 - a);
    blitSprite(this.sp('folk', [k], 44, 44, 22, 36, 1.7), 0, 0); this.put(paw, 10, -12, a);
    const bl = t * 0.27 % 1 > 0.965; if (bl) { ctx.strokeStyle = i; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5.4, -18); ctx.lineTo(-1.6, -18); ctx.moveTo(4.4, -18); ctx.lineTo(8.2, -18); ctx.stroke(); } else for (const X of [-3.4, 6.2]) { ctx.fillStyle = i; ctx.beginPath(); ctx.ellipse(X, -18, 2, 2.5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(X + 0.8, -18.9, 0.8, 0, 6.3); ctx.fill(); }
    ctx.fillStyle = '#4a2a28'; ctx.beginPath(); ctx.ellipse(2, -15.4, 1.7, 1.1, 0, 0, 6.3); ctx.fill(); if (mood) { ctx.beginPath(); ctx.ellipse(1.8, -12.2, 2.2, 1.7, 0, 0, 6.3); ctx.fill(); } else { ctx.strokeStyle = '#4a2a28'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(1.8, -14, 2.2, 0.4, 2.7); ctx.stroke(); } ctx.restore();
  },
  moons(st) {
    const t = G.clock; for (const m of st.moons) if (m.on && Cam.see(m.x, m.y, 90)) { const y = m.y + 11; if (m.post) this.put(this.sp('post', null, 80, 200, 40, 10), m.x, y); this.glow(m.x, y - 40, 34, '#ffe2a0', 0.3 + 0.1 * Math.sin(t * 3)); this.moonling(m.n, m.x, y - Math.abs(Math.sin(t * 4 + m.n)) * 5, 1.12, 0, st.b.x > m.x ? 1 : -1); Lumen.lamp(m.x, y - 40, 90, '#ffe2a0', 0.5); }
    for (const f of st.flying) { const u = f.t, q = MODES.buggy.pt(st.b, -46, -26); this.moonling(f.q.n, f.x + (q.x - f.x) * u, f.y + (q.y - f.y) * u - Math.sin(u * 3.14) * 60, 1.1 - 0.45 * u, 2); }
  },
  cheese(st) { for (const q of st.cheese.concat(st.stock)) if (q.on && Cam.see(q.x, q.y, 70)) { const t = G.clock, need = st.worm.fed < MBUG.FULL && !q.held && !q.fly; if (need) this.glow(q.x, q.y, 40, '#f0c870', 0.3 + 0.14 * Math.sin(t * 5 + q.n)); this.put(this.sp('cheese', null, 48, 46, 24, 23), q.x, q.y, q.a); Lumen.lamp(q.x, q.y, 80, '#f0d08a', 0.4); } },
  // what only comes later in the drive (the painters in the background write it down)
  later() { for (let k = 0; k < 6; k++) this.sp('stone', [k % 3, k > 2 ? 1 : 0], 78, 78, 39, 39); for (const i of [0, 1]) this.sp('spurt', [i], 80, 212, 40, 106, 1.1); for (const n of ['jaw', 'skull']) this.sp(n, null, 290, 260, 150, 150, 1.15); this.sp('seg', null, 84, 200, 42, 108, 1.15); this.sp('rocket', null, 300, 580, 150, 340, 1.2); },
  rocks(st) { for (const q of st.rocks.concat(st.barrels)) if (q.on && Cam.see(q.x, q.y, 60)) { if (q.barrel) this.put(this.sp('barrel', null, 56, 56, 28, 28), q.x, q.y, q.a); else { const d = q.x0 > st.C.gey.x; this.put(this.sp('stone', [q.n % 3, d ? 1 : 0], 78, 78, 39, 39), q.x, q.y, q.a, q.r / 28, q.r / 28); } } },
  flags(st) {
    for (const f of st.C.flags) if (Cam.see(f.x, f.y - 50, 110)) {
      const on = f.on, u = on ? 1 - Math.exp(-(f.t || 0) * 5) : 0, t = G.clock, col = on ? '#bfe9d6' : '#f0a850'; if (u > 0.02) { const w = 46 * u, at = (i, d) => [f.x + 2 + w * i / 8, f.y - 76 + d + Math.sin(t * 6 - i * 0.8) * 2.4 * i / 8], S = [], fill = (a, b2, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo(...at(i, a)); for (let i = 8; i >= 0; i--) ctx.lineTo(...at(i, b2)); ctx.closePath(); ctx.fill(); }; fill(-1.4, 26.4, this.ink); fill(0, 25, '#b9552f'); fill(10.6, 14.4, '#efe6d0'); fill(14.4, 25, '#8f3f28'); for (let i = 1; i < 8; i++) for (const d of [3, 17]) if ((i + d) % 3) S.push([...at(i, d), ...at(i + 0.4, d + 6)]); Quill.lines(ctx, S, 1, 'rgba(40,22,20,0.4)', { a: 0.1, b: 0.6 }); }
      this.put(this.sp('flagPost', null, 34, 96, 17, 88), f.x, f.y); this.put(this.sp('lampGlass', [on ? 1 : 0], 18, 18, 9, 10), f.x, f.y - 85); this.glow(f.x, f.y - 87, 28, col, 0.55); Lumen.lamp(f.x, f.y - 80, 130, col, 0.5);
    }
  },

  // ---------- the ropeway, the cable, the plug
  ring(x, y, s, hot, sw) { if (hot) { const t = G.clock, u = t * 1.2 % 1; this.glow(x, y, 48, '#f6dc92', 0.4 + 0.16 * Math.sin(t * 7)); ctx.strokeStyle = 'rgba(246,226,160,' + (0.6 - u * 0.6) + ')'; ctx.lineWidth = 2.4; circle(x, y, 20 + u * 24); ctx.stroke(); } this.put(this.sp('ring', null, 60, 66, 30, 40), x, y, sw || 0, s, s); },
  rope(x0, y0, x1, y1, w = 5, sag = 0) { ctx.lineCap = 'round'; for (const [q, col, o] of [[w, this.ink, 0], [w * 0.5, '#8f897d', 0], [w * 0.18, '#e2dac6', -w * 0.12]]) { ctx.strokeStyle = col; ctx.lineWidth = q; ctx.beginPath(); ctx.moveTo(x0, y0 + o); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2 + o, x1, y1 + o); ctx.stroke(); } },
  mast(x, y, h, s = 1) { this.put(this.sp('mast', [h], 92, h + 66, 46, h + 46, 1.2), x, y, 0, s); Lumen.lamp(x, y - h - 35, 80, '#e0604a', 0.35 + 0.35 * Math.max(0, Math.sin(G.clock * 3))); },
  gate(st, V, x0, x1, top, L) { // an old ropeway across a gap: two masts, two wires, a trolley over every ring
    if (x1 < V.x - 60 || x0 > V.x + V.w + 60) return; const C = st.C, t = G.clock, y0 = C.wy(x0) + 4, y1 = C.wy(x1) + 4, a = y0 - top - 17, b = y1 - top - 17; for (const d of [0, 13]) this.rope(x0, a + d, x1, b + d, d ? 3.6 : 5, d ? 17 : 14); this.mast(x0, y0, top); this.mast(x1, y1, top, -1); const at = x => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return a + (b - a) * u + 56 * u * (1 - u); };
    for (const h of L) { const sw = Math.sin(t * 2 + h.n) * 0.03 + Math.sin(t * 7) * 0.12 * h.sw, y = at(h.x); this.rope(h.x, y + 24, h.x + sw * -20, h.y - 32, 5); this.put(this.sp('trolley', null, 60, 40, 30, 16), h.x, y + 7); this.ring(h.x, h.y, 1, st.k.hold !== h && Math.abs(h.x - st.b.x) < 640 && h.x > st.b.x - 40, sw); Lumen.lamp(h.x, h.y, 110, '#f6dc92', 0.5); }
  },
  hooks(st, V) { const [a, b1, b2, cr] = st.hooks, A = st.C.at; this.gate(st, V, A.canA.x - 60, A.canA.x + 940, 270, [a]); this.gate(st, V, A.canB.x - 70, A.canB.x + 1370, 300, [b1, b2]); this.gate(st, V, A.crane.x - 60, A.crane.x + 1020, 280, [cr]); const Z = st.C.zip; for (const x of [Z.x0 - 34, Z.x1 + 30]) if (Cam.see(x, Z.y0, 400)) { const g = st.C.wy(x) + 4; this.mast(x, g, Math.round(g - st.C.zy(x) + 34 - 17)); } },
  // the cable of the mine, over the lake: it runs through slots cut into the stone teeth
  cable(st, V) {
    const C = st.C, Z = C.zip, z = st.zip; if (Z.x1 < V.x - 200 || Z.x0 > V.x + V.w + 200) return; for (const [x, s] of C.teeth) if (s > 0 && Cam.see(x, C.zy(x), 120)) this.put(this.sp('slot', null, 160, 84, 80, 42), x, C.zy(x) - 26, Math.atan2(C.zy(x + 40) - C.zy(x - 40), 80));
    const y = x => C.zy(x) - 34 + (z.on ? 10 * Math.exp(-Math.pow((x - z.x) / 200, 2)) : 0); for (const [w, col, o] of [[5.4, this.ink, 0], [2.8, '#8f897d', 0], [1, '#e2dac6', -0.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const x = Z.x0 - 34 + (Z.x1 - Z.x0 + 64) * i / 60; if (x < V.x - 80 || x > V.x + V.w + 80) continue; ctx.lineTo(x, y(x) + o); } ctx.stroke(); }
    this.put(this.sp('trolley', null, 60, 40, 30, 16), z.x, z.y - 21); this.ring(z.x, z.y + 6, 0.9, !z.on && st.b.x < Z.x0 + 100); Lumen.lamp(z.x, z.y, 140, '#f6dc92', 0.6); if (z.on && Math.abs(z.v) > 100 && Math.random() < 0.4) FX.sparks(z.x - 16, z.y - 40, 2, '#ffd98a', 3.4, 0.7, 180);
  },
  plug(st) {
    const p = st.plug, S = () => this.sp('plug', null, 290, 330, 145, 170, 1.25); if (p.done) { if (st.popT !== undefined && st.popT < 2.2) { st.popT += 1 / 60; const u = st.popT; this.put(S(), p.cx - 60 - u * 420, p.cy - u * 620 + u * u * 300, -u * 3.4); } return; } if (!Cam.see(p.cx, p.cy, 260)) return;
    const sh = st.k.hold === p && st.b.dir < 0 ? Math.sin(G.clock * 60) * 2.4 : 0, x = p.cx - p.u * 26 + sh; this.put(S(), x, p.cy); const K = []; for (let i = 0; i < Math.floor(p.u * 3 + 0.02); i++) { let X = x - 70 + i * 40, Y = p.cy - 110 + i * 24; const q = [X, Y]; for (let k = 0; k < 6; k++) { X += ((k * 37 + i * 11) % 23) - 9; Y += 26; q.push(X, Y); } K.push(q); } Quill.lines(ctx, K, 4, '#14181c', { a: 0.1, b: 0.5 }); Quill.lines(ctx, K.map(q => q.map((v, i) => v + (i & 1 ? 0 : 2.6))), 1.4, 'rgba(226,236,222,0.6)', { a: 0.1, b: 0.5 });
    const n = 9, x0 = x - 96, y0 = p.cy + 7, x1 = p.x + 14, y1 = p.y - 6, sag = st.k.hold === p ? 0 : 20, at = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 3.14) * sag]; for (let i = 0; i < n; i++) { const [X, Y] = at((i + 0.5) / n), [a, b] = at(i / n), [c, d] = at((i + 1) / n); this.put(this.sp('link', [i & 1], 28, 20, 14, 10), X, Y, Math.atan2(d - b, c - a), 0.62, 0.8); }
    this.ring(p.x, p.y, 1, st.k.hold !== p); Lumen.lamp(p.x, p.y, 120, '#f6dc92', 0.55); Lumen.lamp(p.cx, p.cy, 260, '#c4ddd0', 0.5);
  },
  walls(st) { for (const w of st.walls) if (w.on && Cam.see(w.x, w.y - 150, 220)) { this.put(this.sp('wall', null, 160, 440, 80, 410, 1.2), w.x, w.y); const t = G.clock; for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i * 0.25) % 1, k = Math.sin(u * 3.14), x = w.x + Math.sin(i * 9) * 16, y = w.y - 60 - i * 74, r = 8 * k; Quill.lines(ctx, [[x - r, y, x + r, y], [x, y - r, x, y + r]], 1.6, 'rgba(255,250,240,' + 0.9 * k + ')', { a: 0.9, b: 0.9 }); } Lumen.lamp(w.x, w.y - 90, 230, '#f0c0b8', 0.7); Lumen.lamp(w.x, w.y - 250, 220, '#f0c0b8', 0.6); } },
  mush(st) {
    for (const m of st.mush) if (Cam.see(m.x, m.y + 60, 460)) {
      const q = m.hitT < 0.7 ? Math.sin(m.hitT * 26) * Math.exp(-m.hitT * 6) * 0.34 : Math.sin(G.clock * 2 + m.x) * 0.015, g = MOONland.gaps(st).find(e => e.m), f = g ? g.y + 238 + 14 * Math.sin(m.x * 0.011) : m.y + 400; this.put(this.sp('stalk', null, 100, 410, 50, 392, 1.2), m.x, f, q * 0.05, m.r / 80, (f - m.y - 24 - q * 20) / 384);
      ctx.save(); ctx.translate(m.x, m.y); const k = m.r / 74; ctx.scale(k * (1 + q * 0.6), k * (1 - q)); blitSprite(this.sp('cap', null, 200, 90, 100, 20, 1.9), 0, 0); ctx.restore(); Lumen.lamp(m.x, m.y + 20, 240, '#f0b8a8', 0.6);
    }
  },
};
MBUGpen.stone = (c, n, d) => SPACE.rock(c, 29, 3 + n, { mid: d ? '#a87e58' : '#8f8a84' });

/* ---------- the big ones: the worm, the sea it swims in, the lake, the rocket ---------- */
Object.assign(MBUGlive, {
  head(W, x, y, a, s = 1) {
    const t = G.clock, flip = Math.cos(a) < 0, open = clamp(W.jaw, 0, 1), yum = W.yum > 0 || W.fed >= MBUG.FULL ? 1 : 0; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, flip ? -s : s);
    // the mouth
    for (const [k, col] of [[4, this.ink], [0, '#7c2c34'], [-14, '#4a1822'], [-30, '#240e16']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(12 + (k < 0 ? k * 0.7 : 0), 12, 70 + k, Math.max(4, 15 + open * 44 + k * 0.8), 0, 0, 6.3); ctx.fill(); } if (open > 0.3) { for (const [k, col] of [[2.4, this.ink], [0, '#b85a5c']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(6, 30 + open * 14, 44 + k, 13 + k, 0.1 + Math.sin(t * 9) * 0.05, 0, 6.3); ctx.fill(); } Quill.lines(ctx, [[-26, 26 + open * 14, 6, 29 + open * 14, 38, 34 + open * 14]], 1.6, 'rgba(50,16,20,0.6)', { smooth: true }); }
    const part = (n, r) => { ctx.save(); ctx.translate(-34, 10); ctx.rotate(r); ctx.translate(34, -10); blitSprite(this.sp(n, null, 290, 260, 150, 150, 1.15), 0, 0); ctx.restore(); }; part('jaw', open * 0.62); part('skull', -open * 0.34);
    // the eyes go with the upper half
    ctx.translate(-34, 10); ctx.rotate(-open * 0.34); ctx.translate(34, -10); const bl = (t * 0.33) % 1 > 0.965 ? 0.12 : 1; for (const [X, Y, k] of [[58, -56, 0.78], [16, -46, 1.16]]) this.put(this.sp('eye', [yum], 40, 40, 20, 20, 1.4), X, Y, 0, k, k * bl); ctx.restore(); Lumen.lamp(x, y - 30, 190, '#f0d0a0', 0.45);
  },
  worm(st, V) {
    const W = st.worm, M = MODES.buggy, R = st.ride; if (W.m === 'sleep') return; const P = []; let head = null;
    if (R && W.m === 'dock') { for (let x = R.x - R.len + 20; x < R.x - 96; x += 40) { const u = (R.x - x) / R.len; P.push([x, M.spine(R, x, st.T) + 74, Math.atan2(M.spine(R, x + 20, st.T) - M.spine(R, x - 20, st.T), 40), 1 - Math.pow(clamp((u - 0.72) / 0.28, 0, 1), 1.6) * 0.6]); } const y = M.spine(R, R.x - 150, st.T) - 22; P.push([R.x - 104, M.spine(R, R.x - 104, st.T) + 52, -0.2, 1.02]); head = [R.x - 34, y, -0.1 + Math.sin(st.T * 2.2) * 0.05]; W.jaw = W.yum > 0 ? 0.2 : 0.1 + 0.08 * Math.sin(st.T * 3); }
    else if (W.m === 'pier') { if (W.up < 0.02) return; for (let i = 9; i >= 0; i--) { const u = i / 9; P.push([W.x + 40 + Math.sin(u * 2.2) * 74, W.y + 34 + u * 330, 1.57 + 0.9 * (1 - u), 1]); } head = [W.x, W.y, W.a]; }
    else { const T = W.trail; let d = 0, next = 46, k = 0; for (let i = 1; i < T.length && k < 20; i++) { const a = T[i - 1], b = T[i], l = Math.hypot(a[0] - b[0], a[1] - b[1]); d += l; if (d >= next) { next += 41; k++; P.unshift([b[0], b[1], Math.atan2(a[1] - b[1], a[0] - b[0]), 1 - Math.pow(k / 21, 2) * 0.65]); } } head = [W.x, W.y, W.a]; }
    if (st.eaten) head[1] += Math.sin(st.eaten * 30) * 3; const s = this.sp('seg', null, 84, 200, 42, 108, 1.15); for (const [x, y, a, k] of P) if (x > V.x - 100 && x < V.x + V.w + 100) this.put(s, x, y, a, k, Math.cos(a) < 0 ? -k : k); this.head(W, head[0], head[1], head[2], 1.04); W.hx = head[0]; W.hy = head[1];
  },
  // rows of drawn swell that slide one before the other
  rows(V, x0, x1, y, water, L) { const t = G.clock; for (const [k, dy, v, amp] of L) { const s = this.sp('swell', [k, water], 484, water ? 122 : 142, 2, 12, 1.1), off = (reduceMotion ? 0 : t * v) % 480, Y = y + dy + Math.sin(t * 0.9 + k * 1.9) * amp; for (let x = Math.floor((V.x - off) / 480) * 480 + off; x < V.x + V.w; x += 480) if (x + 480 > x0 && x < x1) blitSprite(s, x, Y); } },
  sea(st, V) {
    const S = st.C.sea, t = G.clock; if (V.x > S.x1 + 60 || V.x + V.w < S.x0 - 60) return; this.rows(V, S.x0 - 40, S.x1 + 40, S.y, 0, [[0, 0, -26, 4], [1, 26, -44, 5], [2, 56, -66, 6], [3, 92, -92, 6]]); const y = S.y + 212; if (V.y + V.h > y) { ctx.fillStyle = '#57362b'; ctx.fillRect(Math.max(V.x, S.x0 - 40), y, Math.min(V.x + V.w, S.x1 + 40) - Math.max(V.x, S.x0 - 40), V.y + V.h - y); }
    if (!reduceMotion) { const W2 = []; for (let i = 0; i < 9; i++) { const x = V.x + ((i * 271 - t * 160) % (V.w + 200) + V.w + 200) % (V.w + 200) - 100, y2 = S.y - 6 + (i * 41) % 90; if (x > S.x0 && x < S.x1 - 90) W2.push([x, y2, x + 40, y2 - 4, x + 84, y2 + 1]); } Quill.lines(ctx, W2, 1.7, 'rgba(255,240,206,0.5)', { smooth: true, a: 0.5, b: 0.5, wob: 0 }); }
    const R = st.ride; if (R && R.go && R.v > 80 && Math.random() < 0.6) SPACE.waft({ x: R.x + 40 - Math.random() * 60, y: S.y + 4, vx: -60 - Math.random() * 120, vy: -90 - Math.random() * 120, life: 0.6, tone: 'sand', size: 9, grow: 18, grav: 260, drag: 1 });
  },
  // (two goes: behind the stones in it, and in front of them)
  lake(st, V, front) {
    const L = st.C.lake; if (V.x > L.x1 + 40 || V.x + V.w < L.x0 - 40) return; if (!front) { this.rows(V, L.x0 - 40, L.x1 + 40, L.y, 1, [[0, 0, 10, 2], [1, 12, -16, 2]]); return; } ctx.save(); ctx.beginPath(); ctx.rect(L.x0 - 2, L.y - 20, L.x1 - L.x0 + 4, 900); ctx.clip(); this.rows(V, L.x0, L.x1, L.y, 1, [[2, 24, 24, 2]]); const y = L.y + 128; if (V.y + V.h > y) { ctx.fillStyle = '#123340'; ctx.fillRect(V.x, y, V.w, V.y + V.h - y); } ctx.restore();
    for (let x = Math.ceil(Math.max(L.x0, V.x) / 260) * 260; x < Math.min(L.x1, V.x + V.w); x += 260) Lumen.lamp(x, L.y + 10, 300, '#a9d8c8', 0.55);
  },

  rocket(st, V) {
    const r = st.rocket; if (!r || r.y < V.y - 700) return; const t = G.clock, sh = r.lit ? Math.sin(t * 70) * 1.4 : 0;
    if (r.lit) { const l = 160 + (st.phase !== 'run' ? 130 : 0); for (const x of [-32, 32, 0]) SPACE.flame(ctx, r.x + x + sh, r.y + 220, 1.5708 - x * 0.0011, l * (x ? 0.84 : 1.15), 27, t + x, this.FIRE); Lumen.lamp(r.x, r.y + 270, 520, '#ff9a4a', 1.1); if (Math.random() < 0.6) SPACE.waft({ x: r.x + (Math.random() - 0.5) * 90, y: r.y + 340, vx: (Math.random() - 0.5) * 260, vy: 160, life: 1.1, tone: Math.random() < 0.25 ? 'sand' : 'steam', size: 26, grow: 60, grav: -40, drag: 1.2 }); }
    this.put(this.sp('rocket', null, 300, 580, 150, 340, 1.2), r.x + sh, r.y); if (st.phase !== 'run') st.aboard.slice(0, 2).forEach((n, k) => { ctx.save(); ctx.beginPath(); ctx.arc(r.x + 4, r.y - [196, 136][k], [15, 18][k], 0, 6.3); ctx.clip(); this.moonling(n, r.x + 4, r.y - [196, 136][k] + 22, 1.05, 2); ctx.restore(); }); this.ring(r.x - 96 + sh, r.y, 1.2, r.lit && st.phase === 'run'); Lumen.lamp(r.x - 60, r.y - 150, 280, '#fff2d8', 0.6);
  },
  pod(st) { // where they came down in 15-2's pod: its door is open, the buggy stands in front of it
    const x = 96, y = 1492; if (!Cam.see(x, y, 300)) return; this.put(this.sp('podDown', null, 230, 150, 115, 75, 1.7), x, y, 0.24, 1.5, 1.5);
    if (Math.random() < 0.12) SPACE.waft({ x: x - 130, y: y - 60, vx: -20, vy: -60 - Math.random() * 40, life: 2.4, tone: 'smoke', thin: 0.75, size: 12, grow: 30, grav: -14, drag: 0.4 }); Lumen.lamp(x, y - 20, 200, '#ffc27a', 0.6);
  },
  stars(st) {
    for (const s of st.stars) {
      if (s.t < 1.25) {
        const u = s.t / 1.25, y = s.y, S = [], r = 78 - 26 * u; for (let i = 0; i < 18; i++) { const a = i * 0.349 + G.clock * 0.9, q = []; for (let k = 0; k < 4; k++) q.push(s.x + Math.cos(a + k * 0.07) * r, y + Math.sin(a + k * 0.07) * r * 0.2); S.push(q); } ctx.fillStyle = 'rgba(224,72,60,' + 0.2 * u + ')'; ctx.beginPath(); ctx.ellipse(s.x, y, r, r * 0.2, 0, 0, 6.3); ctx.fill(); Quill.lines(ctx, S, 4.4, 'rgba(224,80,58,' + (0.5 + 0.45 * u) + ')', { a: 0.05, b: 0.05, wob: 0.1 });
        if (u > 0.4) { const q = (u - 0.4) / 0.6, X = s.x + (1 - q) * 460, Y = y - (1 - q) * 900; SPACE.flame(ctx, X, Y, -1.097, 330, 54, G.clock + s.x, this.FIRE, 0.95); this.put(this.sp('stone', [1, 1], 78, 78, 39, 39), X, Y, G.clock * 7, 0.72, 0.72); this.glow(X, Y, 56, '#ffb45a', 0.7); Lumen.lamp(X, Y, 260, '#ff9a4a', 1); }
      } else { const u = (s.t - 1.25) / 0.75; ctx.save(); ctx.globalAlpha = 1 - u; this.put(this.sp('scorch', null, 160, 30, 80, 15), s.x, s.y); ctx.restore(); this.glow(s.x, s.y - 6, 60, '#ff9a4a', 0.7 * (1 - u)); }
    }
  },
  // steam: n puffs that rise from (x, y) by h
  steamUp(x, y, h, w, n, v, k = 1, s = 1) { const t = G.clock * v, L = []; for (let i = 0; i < n; i++) { const u = (t + i / n) % 1; L.push([u, i]); } L.sort((a, b) => b[0] - a[0]); for (const [u, i] of L) { ctx.save(); ctx.globalAlpha *= k * Math.min(1, u * 8) * (1 - Math.pow(u, 3)); this.put(this.sp('steam', [i % 4], 120, 110, 60, 58, 1.2), x + Math.sin(i * 2.4 + t * 2) * w * u, y - u * h, i + u, s * (0.6 + u * 0.7), s * (0.6 + u * 0.7)); ctx.restore(); } },
  vents(st, V) { // the jet itself stands behind the edge of the rock; its rim and the grates come after the land (rims)
    const g = st.C.gey; if (!Cam.see(g.x, g.y, 500) && !Cam.see(g.x, g.top, 500)) return; const on = st.vent > 1 && st.vent < 3.6, t = G.clock; if (on) { const top = g.top - 160, off = t * 900 % 208; ctx.save(); ctx.beginPath(); ctx.rect(g.x - 120, top, 240, g.y - top); ctx.clip(); for (let y = g.y + 104 - off, i = Math.floor(t * 900 / 208); y > top - 104; y -= 208, i++) this.put(this.sp('spurt', [i & 1], 80, 212, 40, 106, 1.1), g.x, y, 0, 1.9, 1); ctx.restore(); this.steamUp(g.x, g.y - 10, g.y - top, 46, 22, 1.3, 0.95, 1.15); for (let y = g.y; y > top; y -= 260) Lumen.lamp(g.x, y - 60, 260, '#e6f2e4', 0.6); }
  },
  rims(st) {
    const g = st.C.gey, t = G.clock; if (Cam.see(g.x, g.y, 300)) { const on = st.vent > 1 && st.vent < 3.6; if (!on) this.steamUp(g.x, g.y - 12, 60 + 130 * Math.min(1, st.vent || 0), 34, 5, 0.32 + (st.vent > 0 ? 0.6 : 0), 0.7, 0.55); this.put(this.sp('crust', null, 280, 70, 140, 40), g.x, g.y + 10); this.glow(g.x, g.y - 10, 46, '#c8ecd8', 0.25 + 0.4 * Math.min(1, st.vent || 0)); Lumen.lamp(g.x, g.y - 20, 240, '#cfeede', 0.5); }
    for (const s of st.puffs || []) if (Cam.see(s.x, s.y - 100, 300)) { if (s.on) this.steamUp(s.x, s.y - 4, 250, 24, 11, 1.7, 0.9, 0.7); else if (s.u > 1.05) this.steamUp(s.x, s.y - 4, 44, 26, 4, 1.4, 0.7, 0.3); this.put(this.sp('grate', null, 130, 30, 65, 10), s.x, s.y); if (!s.on && s.u > 1.05) this.glow(s.x, s.y, 40, '#f0a850', 0.6); Lumen.lamp(s.x, s.y - 30, 120, s.on ? '#eef2e6' : '#f0a850', 0.45); }
  },
  // who is at home under the road (the rooms are part of the ground: MOONland.UNDER)
  homes(st) {
    const t = G.clock; for (const q of MOONland.under(st)) if (Cam.see(q.x, q.y, q.w + 20)) {
      if (q.k === 'home') { const F = q.y + q.h * 0.6 + 1, near = Math.abs(st.b.x - q.x) < 260, hop = near ? Math.abs(Math.sin(t * 7 + q.n)) * 6 : 0, d = st.b.x > q.x ? 1 : -1; this.moonling(q.n, q.x + [36, -41, 12, -40][q.v], F - (q.v === 1 && !near ? 11 : 0) - hop, 0.7, near ? 2 : 1, near ? d : [-1, 1, -1, 1][q.v]); if (q.v === 3) this.moonling(q.n + 3, q.x + 30, F - (near ? Math.abs(Math.sin(t * 7 + 2)) * 6 : 0), 0.6, near ? 0 : 1, -1); Lumen.lamp(q.x, q.y - q.h * 0.3, 130, '#ffdca0', 0.75); }
      else if (q.k === 'geode') Lumen.lamp(q.x, q.y, 100, ['#c4e6da', '#ecc8c4', '#f0d8a0', '#c8d6e6'][q.v], 0.4 + 0.15 * Math.sin(t * 1.6 + q.n)); else if (q.k === 'pipes') Lumen.lamp(q.x, q.y, 110, '#f0c890', 0.4); else Lumen.lamp(q.x, q.y, 90, '#f4e0c0', 0.25);
    }
  },
  // moon folk by the road at the base: they hop and wave as the buggy goes by
  crowd(st) { const t = G.clock; for (const q of st.crowd || []) if (Cam.see(q.x, st.C.wy(q.x) - 20, 60)) { const near = clamp(1 - Math.abs(st.b.x - q.x) / 620, 0, 1); this.moonling(q.n, q.x, st.C.wy(q.x) + 3 - Math.abs(Math.sin(t * 6 + q.n * 1.7)) * 16 * near, q.s, near > 0.25 ? (q.n & 1 ? 2 : 0) : 0, st.b.x > q.x ? 1 : -1); } },
});
MBUGpen.podDown = c => { // the escape pod of 15-2 after its landing: burnt, dented, its lid gone
  GRAVlive.pod(c); const u = Quill.pure; Quill.pure = true; const g = Quill.raw(c), R = Brush.rng(3); for (let i = 0; i < 12; i++) { const X = R(-84, 78), Y = R(-38, 38), r = R(8, 20); Quill.dabs(g, [X - r, Y - r * 0.6, r * 2, r * 1.2], ['#2a2220', '#3b2c26', '#1f1a1e'], 7, { size: [r * 0.6, r * 1.5], ang: 0.1, turn: 0.5, a: 0.4, seed: i }); } const K = []; for (let i = 0; i < 12; i++) { const X = R(-70, 70), Y = R(-34, 34); K.push([X, Y, X + R(-16, 16), Y + R(-5, 5)]); } Quill.lines(g, K, 1, 'rgba(255,246,222,0.5)', { seed: 3 });
  { const G2 = GRAVart.box4(-44, -28, 92, 38, 17); Quill.fill(g, G2, '#1b1a20'); GRAVart.part(g, -36, -8, 26, 17, 5, '#8c5a3a', { w: 1.3, per: 40 }); GRAVart.part(g, 8, -8, 26, 17, 5, '#8c5a3a', { w: 1.3, per: 40 }); Quill.ink(g, G2, 1.8, '#1c1a20', { seed: 5 }); const T = []; for (let i = 0; i < 9; i++) T.push([-40 + i * 10, i & 1 ? -28 : 9, -36 + i * 10, i & 1 ? -22 : 4]); Quill.lines(g, T, 3, 'rgba(210,232,226,0.7)', { a: 0, b: 0.9 }); } Quill.pure = u;
};

/* ---------- what people and time have left beside the road, and the light of each place ---------- */
const MBUGart = {
  dust(st) { const x = st.b.x, C = st.C; return x < C.at.mouth.x || x > C.at.base.x - 60 ? 'rgba(214,206,190,0.75)' : x < C.gey.x + 100 ? 'rgba(150,186,166,0.6)' : 'rgba(236,206,152,0.75)'; },
  dress(st) {
    const C = st.C, A = C.at, wy = C.wy, add = (x, box, n, a, dy = 0, o) => Props.add('mid', x, wy(x) + dy, box, 'mb' + n + (a || []).join('_'), c => MBUGpen[n](c, ...(a || [])), o), sign = (x, t, k = 0) => add(x, [-70, -124, 70, 18], 'sign', [t, k]);
    // the crash site
    for (const [x, r, s, a] of [[-150, 86, 4, -0.5], [330, 60, 6, 0.3], [560, 74, 5, -0.2], [-20, 58, 7, 0.8]]) add(x, [-86, -76, 86, 36], 'wreck', [r, s, a]);
    add(1010, [-70, -150, 80, 18], 'dishOn', [70, 42, -0.6]); sign(2700, 'CRATERS'); add(4980, [-130, -146, 130, 24], 'dome', [116, 1]); add(5230, [-80, -92, 80, 24], 'dome', [66, 2]); add(5110, [-60, -200, 60, 18], 'dishOn', [116, 34, -0.9]); sign(7700, 'LOOK UP!', 1); add(8560, [-130, -110, 130, 30], 'satDown');
    // the mine
    add(A.mouth.x - 300, [-60, -236, 60, 24], 'rig'); sign(A.mouth.x - 520, 'MINE 7'); for (const x of [A.mush.x - 330, A.shore.x + 330, A.vent.x - 160]) add(x, [-70, -110, 70, 16], 'cart'); for (const x of [A.mush.x - 120, A.lake.x - 420, A.shore.x + 60, A.shore.x + 760, A.vent.x - 330]) add(x, [-14, -120, 32, 14], 'mineLamp', null, 0, { lamp: 1 });
    // giant bones in the dunes
    for (const [x, k] of C.ribs) for (let j = -2; j <= 2; j++) { const h = Math.round((230 - Math.abs(j) * 34) * k / 10) * 10; add(x + j * 86 * k, [-h * 0.62, -h * 1.08, h * 0.62, 36], 'rib', [h]); } add(C.gey.x + 760, [-150, -170, 170, 34], 'skullBig'); sign(A.pier.x - 170, 'NO ROAD', 1); add(A.pier.x - 296, [-80, -120, 80, 12], 'crates', [3]);
    // the base
    for (const x of [A.base.x + 90, A.base.x + 1330, A.barrel.x + 60, A.barrel.x + 760, A.ramp.x + 40, A.ramp.x + 420, A.ramp.x + 760, A.lip.x - 130]) add(x, [-50, -270, 60, 18], 'flood', null, 0, { flood: 1 });
    add(A.base.x + 330, [-172, -196, 172, 26], 'dome', [156, 4]); add(A.base.x + 880, [-74, -232, 74, 20], 'tank'); sign(A.barrel.x + 330, 'ROCKET'); add(A.ramp.x - 220, [-150, -160, 150, 26], 'dome', [128, 5]); add(C.rocket.x + 210, [-110, -500, 90, 700], 'tower', null, A.lip.y - wy(C.rocket.x + 210));
    add(A.base.x + 1090, [-215, -250, 215, 24], 'hangar'); add(A.base.x + 1180, [-5, -5, 5, 5], 'none', null, -60, { lamp: 1, hide: true }); for (const [x, n] of [[A.base.x + 640, 3], [A.barrel.x + 180, 5], [A.barrel.x + 560, 4], [A.ramp.x - 30, 6]]) add(x, [-72, -116, 72, 10], 'crates', [n]); add(A.barrel.x + 900, [-110, -310, 110, 20], 'radar');
    // the send-off: moon folk along the road, a string of flags over it
    st.crowd = []; let n = 0; for (const [x, k] of [[A.base.x + 200, 3], [A.base.x + 1240, 4], [A.barrel.x + 420, 4], [A.ramp.x - 330, 5], [A.ramp.x + 210, 5], [A.ramp.x + 600, 4]]) for (let j = 0; j < k; j++) st.crowd.push({ x: x + j * 36 + (j * 17 % 9), n: n++, s: 0.86 + (j * 7 % 5) * 0.05 }); add(A.ramp.x + 60, [-240, -260, 240, 22], 'banner');
  },
  // each place its own light
  LOOK: {
    mooncamp: { day: 0.9, dayCol: '#f4f2ea', sun: [780, 40], sunCol: '#fff2d8', haze: 0, mist: 0, rim: 0.45, shadowTint: '#20202e', lightTint: '#fff6e6', vignette: 0.3 },
    mooncave: { day: 0.66, dayCol: '#d4e6dc', sun: [480, -60], sunCol: '#d8eede', haze: 0, mist: 0.04, mistCol: '#8fb4a8', rim: 0.5, shadowTint: '#101f26', lightTint: '#fff2dc', vignette: 0.42 },
    moondune: { day: 0.94, dayCol: '#fff0dc', sun: [700, 250], sunCol: '#ffd8a0', haze: 0.03, hazeCol: '#d9a878', mist: 0, rim: 0.5, shadowTint: '#33222c', lightTint: '#fff0d4', vignette: 0.28 },
    moonhome: { day: 0.92, dayCol: '#f0f2ee', sun: [820, 60], sunCol: '#fff2d8', haze: 0, mist: 0, rim: 0.45, shadowTint: '#161e2c', lightTint: '#fff4dc', vignette: 0.28 },
    moonport: { day: 0.8, dayCol: '#e6ecec', sun: [780, 60], sunCol: '#f0f0e6', haze: 0, mist: 0.04, mistCol: '#9fb0b4', rim: 0.48, shadowTint: '#182230', lightTint: '#fff4dc', vignette: 0.36 },
  },
  want(st) { if (st.phase !== 'run' && st.upT > 1.7) return 'moonhome'; const x = st.b.x, C = st.C, y = st.b.y; return x > C.at.pier.x + 3000 ? 'moonport' : x > C.gey.x + 170 || x > C.gey.x - 120 && y < C.gey.top + 120 ? 'moondune' : x > C.at.mouth.x + 170 && x < C.gey.x + 170 ? 'mooncave' : 'mooncamp'; },
  scene(st) { const w = this.want(st); if (st.scn !== w) { const first = !st.scn; st.scn = w; Lumen.look(this.LOOK[w]); if (first) C.scene = w; else SPACE.toScene(w); } st.dark = approach(st.dark || 0, w === 'mooncave' ? 1 : w === 'moonport' ? 0.5 : 0, 1 / 60); },
  partIn() {},
};
QThings.mooncrystal = c => MBUGpen.crystalGem(c); PICKUP_ART.mooncrystal = (c, t) => { c.save(); c.rotate(Math.sin((t || 0) * 1.7) * 0.16); QThings.pickup('mooncrystal', c, 0); c.restore(); };

Object.assign(MODES.buggy, {
  // (everything here is painted with the bare pen: the wrapped one of the hooks would go over it a second time)
  bare(fn) { const g = ctx; ctx = Quill.raw(g); try { fn(); } finally { ctx = g; } },
  draw() { if (Quill.scouting) MBUGlive.later(); this.bare(() => this.paintAll()); }, drawTop() { this.bare(() => this.paintTop()); },
  paintAll() {
    const st = G.mst, L = MBUGlive, V = Cam.view(), t = G.clock, zip = st.k.hold === st.zip; if (!st.dressed) { st.dressed = true; MBUGart.dress(st); } SPACE.scenes(); SPACE.fade(1.2); MBUGart.scene(st); Lumen.mark();
    if (st.phase !== 'run' && st.upT > 0.5) { const k = clamp((st.upT - 0.5) / 1.4, 0, 1), S = []; for (let i = 0; i < 46; i++) { const sp = 700 + (i * 97 % 900), l = 30 + sp * 0.12 * k, x = V.x + (i * 211 % 100) / 100 * V.w, y = V.y - 100 + (t * sp + i * 173) % (V.h + 200); S.push([x, y, x, y - l]); } Quill.lines(ctx, S, i => 1.2 + i % 3 * 0.7, 'rgba(236,236,220,' + 0.4 * k + ')', { a: 0.1, b: 0.8, wob: 0 }); }
    // behind the road
    MOONland.layer(st, 'far'); if (st.scn !== 'moonhome') Props.draw('mid'); for (const p of Props.list) if (p.lamp && Cam.see(p.x, p.y - 90, 200)) { L.glow(p.x + 18, p.y - 86, 30, '#ffd890', 0.5); Lumen.lamp(p.x + 18, p.y - 86, 240, '#ffd9a0', 0.75); } else if (p.flood && Cam.see(p.x, p.y - 240, 300)) { L.glow(p.x, p.y - 247, 44, '#fff2d0', 0.4); Lumen.lamp(p.x, p.y - 200, 330, '#fff2d8', 0.6); }
    L.pod(st); L.rocket(st, V); L.hooks(st, V); L.worm(st, V); L.sea(st, V); L.lake(st, V); L.mush(st); L.vents(st, V);
    MOONland.layer(st, 'rock'); L.lake(st, V, true); L.cable(st, V); L.homes(st); L.crowd(st); L.walls(st); L.plug(st); L.rims(st); L.stars(st); L.flags(st); L.moons(st); Pickups.draw(); for (const q of st.near.gem || []) if (!q.by && Cam.see(q.x, q.y, 30) && (q.x + q.y | 0) % 3 === 0) Lumen.lamp(q.x, q.y, 60, '#cfeede', 0.35);
    L.rocks(st); L.cheese(st); if (!st.eaten) { L.shadow(st); if (zip) L.armDraw(st); L.buggy(st); if (!zip) L.armDraw(st); } for (const p of G.players) p.alive = false;
  },
  paintTop() {
    const st = G.mst, V = Cam.view(); SPACE.puffs(); for (const p of G.players) p.alive = true; if (st.wipe) { const u = st.wipe < 0.5 ? st.wipe / 0.5 : 1 - (st.wipe - 0.5) / 0.4; ctx.fillStyle = 'rgba(16,14,20,' + clamp(u * 1.15 - 0.1, 0, 1) + ')'; ctx.fillRect(V.x - 10, V.y - 10, V.w + 20, V.h + 20); }
  },
  hud() {
    const st = G.mst, L = MBUGlive; HUD.count(0, c => { c.save(); c.scale(0.8, 0.8); QThings.pickup('mooncrystal', c, 0); c.restore(); }, Pickups.got, Pickups.total); HUD.count(1, () => { this.bare(() => L.moonling(0, 0, 11, 0.56, 1)); }, st.aboard.length, st.moons.length); if (G.mode !== 'play' || st.phase !== 'run' || st.wipe || st.eaten) return;
    const b = st.b, k = st.k, C = st.C, W = st.worm, x = b.x, H = k.hold, T = st.told; let two = 0; const bo = (...a) => { two = 1; HUD.prompt(1, 'act', ...a); }, pip = (w, s) => HUD.prompt(0, w, s, { at: [G.players[0].x + PW / 2, G.players[0].y - (two && !cpuSolo() ? 38 / Cam.z : 0)] }); // (both sit in one buggy: Pip's tag goes above Bo's)
    if (H && H.k === 'plug') pip('left', 'Back up!'); else if (H && H.k === 'hook') bo('Let go to fly'); else if (H && H.k === 'cheese' && (W.m === 'chase' || W.m === 'pier')) bo('Swing it over, let go'); else if (H && H.k === 'zip') { const n = C.teeth.find(([q]) => q > st.zip.x - 60); if (st.zip.x > C.zip.x1 - 40) bo('Let go!'); else if (n && n[0] - st.zip.x < 430) HUD.prompt(1, n[1] > 0 ? 'down' : 'jump', n[1] > 0 ? 'Lower us!' : 'Pull us up!'); }
    else if (!H) { const near = this.things(st).filter(q => q.k !== 'rock' && !(q.k === 'cheese' && !(W.fed < MBUG.FULL && W.m !== 'sleep'))).sort((p, q) => Math.abs(p.x - x - 60) - Math.abs(q.x - x - 60))[0]; if (near && near.x > x - 120 && near.x - x < 430) { bo({ hook: 'Grab the ring', zip: 'Grab the ring', plug: 'Grab the ring', ring: 'Grab the ring', cheese: 'Grab the cheese', moon: 'Pick them up' }[near.k]); } }
    if (st.T < 7 && b.on && !T.hop) { if (x > 560) pip('jump', 'Hop'); } const w = st.near.solid.find(q => q.k === 'wall' && q.on && q.x > x && q.x - x < 620); if (w || x > C.at.ramp.x + 260 && x < C.at.lip.x) { if (b.tank >= 1 && b.burn <= 0) pip('act', w ? 'Boost through!' : 'Boost!'); } else if (this.short(st)) pip('act', 'Boost!');
    if (W.m === 'chase' && b.x - W.x > 700) HUD.point(W.x, W.y - 60, { col: '#e08a4a', text: 'Hungry' });
  },
});
