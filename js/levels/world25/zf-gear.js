/* Pip & Bo - 25-1 Defend the Heart: what the heroes hold and what flies about (ZFW). The pictures are in acre-arms.js.
   hands(st, p, t)   before the engine draws the heroes: where their hands go (gun, tool, turret overhead)
   held(st, p, t)    after it: the gun or tool itself, its recoil and its muzzle flash, and the hand on it
   shots(st, t)      bullets, lasers, rockets, lightning, chickens, slime, eggs      sky(st, t)  the supply plane, crates */
'use strict';

const ZFW = (() => {
  const { glowEye } = ZFC, near = f => (f > 0 ? 1 : 0), INK = '#1f1716', show = p => { if (p) ctx.drawImage(p.cv, p.x0, p.y0, p.w, p.h); }, art = (n, k, l) => show(AP.arms.pic(n, k, l));
  // tip: how far the muzzle is from the grip; at: where the other hand holds on
  const GUN = [{ tip: 15, at: [1, 1] }, { tip: 20, at: [12.6, 1] }, { tip: 25, at: [14, 1] }, { tip: 26, at: [11, 0] }, { tip: 31, at: [13, 1] }, { tip: 28, at: [9, 1] }, { tip: 27, at: [13, 2] }];
  const opTool = { chop: 'axe', dig: 'pick', take: 'pick', place: 'hammer', fix: 'hammer' };
  // what is in the hands now
  function holding(st, p) {
    const k = p.id, h = st.hold[k]; if (st.carry[k] && !(h && h.op && h.op !== 'place')) return { turret: true };
    const op = h && (h.op || (h.t > 0.12 ? (ZFG.target(p, null) || {}).op : null)), n = opTool[op]; return n ? { tool: n, op } : { gun: st.gun[k] };
  }
  const angle = (st, p) => { const k = p.id, ago = G.clock - st.lastShot[k], low = p.input.down && !(st.hold[k] && st.hold[k].t > 0.12) ? 0.72 : 0.16; return ago < 0.35 ? st.aimA[k] : low + (st.aimA[k] - low) * Math.exp(-(ago - 0.35) * 9); };
  function pose(st, p) {
    const k = p.id, f = p.face, q = holding(st, p); if (q.turret) return { q, over: true };
    if (q.tool) { const s = st.swing[k], a = q.op === 'place' ? -0.5 + 1.2 * s : -1.15 + 2.1 * s, down = p.input.down ? 0.7 : 0; return { q, x: f * 9, y: -12, a: a + down }; }
    const a = angle(st, p), r = st.recoil[k] * ZF.guns[q.gun].kick * 0.55; return { q, x: f * (10.5 - r * Math.cos(a)), y: -9.4 - r * Math.sin(a) * 0.6, a: a - st.recoil[k] * ZF.guns[q.gun].kick * 0.016 };
  }
  function hands(st, p) {
    p.hands = null; if (p.pose === 'carry' || p.pose === 'climb') p.pose = null; if (!p.alive || p.stun > 0) return; if (st.climb[p.id]) { p.pose = 'climb'; return; } const o = pose(st, p), f = p.face, n = near(f); if (o.over) { p.pose = 'carry'; return; }
    const at = o.q.tool ? [Math.sin(o.a) * 9, -Math.cos(o.a) * 9] : GUN[o.q.gun].at, c = Math.cos(o.a), s = Math.sin(o.a), h = [null, null]; h[n] = [o.x, o.y + 2]; h[1 - n] = o.q.tool ? [o.x + f * at[0], o.y + at[1]] : [o.x + f * (at[0] * c - at[1] * s), o.y + at[0] * s + at[1] * c]; p.hands = h;
  }
  // the flash at the muzzle: torn paper, dark rim, the colour, white-hot in the middle
  const HOT = { bullet: ['#e9a23c', 11], pellet: ['#e58a34', 17], laser: ['#5cc3d6', 13], rocket: ['#dd7a30', 19], storm: ['#86b0dc', 14], chicken: ['#e8d2a0', 18], turret: ['#e9a23c', 10] };
  function flare(x, y, a, kind, u) {
    const [col, r0] = HOT[kind] || HOT.bullet, r = r0 * (0.75 + 0.45 * u), n = kind === 'pellet' ? 11 : 8, s0 = Math.floor(u * 3) * 5; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    for (const [k, c] of [[1.22, INK], [1, col], [0.6, '#fff3d2']]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const b = i / (n * 2) * 6.283, q = r * k * (i & 1 ? 0.36 : (0.62 + (hash(i, s0) % 100) / 300) * (Math.cos(b) > 0.5 ? 1.75 : 1)); ctx.lineTo(Math.cos(b) * q + r * 0.35, Math.sin(b) * q * 0.66); } ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function held(st, p, t) {
    if (!p.alive || p.stun > 0) return; const k = p.id, f = p.face, o = pose(st, p), cx = p.x + p.w / 2, fy = p.y + p.h - 4, S = HERO_SKIN[k];
    if (st.climb[k] && !o.over) return;
    if (o.over) { const y = p.y - 26 + Math.sin(t * 5) * 0.8; blitSprite(ZFT.icon('turret', st.carry[k].lv), cx - 15, y - 8); return; }
    const x = cx + o.x, y = fy + o.y; ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate(o.a);
    if (o.q.tool) { if (st.swing[k] > 0.35) { const u = st.swing[k]; ctx.save(); ctx.globalAlpha = (u - 0.35) * 0.9; Quill.lines(ctx, [0, 1, 2].map(i => { const L = []; for (let j = 0; j <= 6; j++) { const a = -2.9 + j * 0.2; L.push(Math.cos(a) * (20 + i * 3.4), Math.sin(a) * (20 + i * 3.4)); } return L; }), 1.6, '#f2e6cb', { smooth: true, a: 0.6, b: 0.2, seed: 4 }); ctx.restore(); } ctx.translate(0, 2); art(o.q.tool); }
    else { art('gun', o.q.gun, f < 0); if (o.q.gun === 5) glowEye(25, -3.2, 9, '#a8cdf0', 0.35 + 0.25 * Math.sin(t * 21)); const m = st.muz[k]; if (m) flare(GUN[o.q.gun].tip + 3, -2.6, 0, ZF.guns[o.q.gun].kind, m.t / 0.07); }
    ctx.restore();
    for (const h of p.hands ? [p.hands[near(f)]] : []) { ctx.fillStyle = S.edge; circle(cx + h[0], fy + h[1], 3.7); ctx.fill(); ctx.fillStyle = S.mid; circle(cx + h[0], fy + h[1], 2.8); ctx.fill(); ctx.fillStyle = S.hi; circle(cx + h[0] + 0.7, fy + h[1] - 0.8, 1); ctx.fill(); }
    if (st.newGun[k] > 0) { const u = st.newGun[k] / 1.4; ctx.save(); ctx.globalAlpha = Math.min(1, u * 3); ctx.translate(cx, p.y - 36 - (1 - u) * 12); ctx.scale(1.5, 1.5); ctx.translate(-4, 0); art('gun', st.gun[k]); ctx.restore(); if (Math.random() < 0.16) ZFE.gleam(cx + (Math.random() - 0.5) * 50, p.y - 40 + (Math.random() - 0.5) * 22, 9); }
  }

  /* ---------- in the air ---------- */
  const fly = (n, x, y, a, s = 1, k = 0) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.scale(s, Math.abs(s)); art(n, k); ctx.restore(); };
  function shots(st, t) {
    let lamps = 0; const lamp = (x, y, r, col, k) => { if (lamps++ < 5 && Cam.see(x, y, r)) Lumen.lamp(x, y, r, col, k); };
    for (const s of st.shots) {
      const a = Math.atan2(s.vy, s.vx);
      if (s.kind === 'rocket') { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); const l = 17 + Math.random() * 10; for (const [k, c] of [[1.25, INK], [1, '#cf692c'], [0.6, '#f6d68a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-8, -3.4 * k); ctx.quadraticCurveTo(-12, -5 * k, -8 - l * k, 0); ctx.quadraticCurveTo(-12, 5 * k, -8, 3.4 * k); ctx.fill(); } art('rocket'); ctx.restore(); lamp(s.x, s.y, 130, '#ffb060', 0.9); }
      else if (s.kind === 'laser') { ZFE.streak(s.x, s.y, s.vx, s.vy, 86, 7, 'rgba(24,60,74,0.75)'); ZFE.streak(s.x, s.y, s.vx, s.vy, 82, 4.8, '#5cc3d6'); ZFE.streak(s.x, s.y, s.vx, s.vy, 70, 2.2, '#f0feff'); lamp(s.x, s.y, 120, '#7adfef', 0.7); }
      else if (s.kind === 'tplasma') { ZFE.streak(s.x, s.y, s.vx, s.vy, 28, 7, INK); ZFE.streak(s.x, s.y, s.vx, s.vy, 25, 5, '#dd8a3c'); ctx.fillStyle = INK; circle(s.x, s.y, 4.4); ctx.fill(); ctx.fillStyle = '#ffe9b8'; circle(s.x, s.y, 3.2); ctx.fill(); lamp(s.x, s.y, 90, '#ffb060', 0.6); }
      else { const big = s.kind === 'pellet' ? 17 : 28; ZFE.streak(s.x, s.y, s.vx, s.vy, big + 3, 4.2, 'rgba(38,24,18,0.8)'); ZFE.streak(s.x, s.y, s.vx, s.vy, big, 2.6, '#f0bd5c'); ZFE.streak(s.x, s.y, s.vx, s.vy, big * 0.5, 1.7, '#fff6da'); }
    }
    for (const b of st.bolts) { const u = 1 - b.t / 0.22, L = []; b.pts.forEach(([x, y], i) => { if (!i) return; const [a, c] = b.pts[i - 1], n = 6, l = Math.hypot(x - a, y - c) || 1, q0 = []; for (let j = 0; j <= n; j++) { const q = j / n, d = j && j < n ? Math.sin(i * 9 + j * 5 + Math.floor(t * 40) * 2.3) * 9 : 0; q0.push(a + (x - a) * q - (y - c) / l * d, c + (y - c) * q + (x - a) / l * d); } L.push(q0); }); ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, u * 1.6)); for (const [w, c] of [[7, 'rgba(28,40,70,0.75)'], [4.4, '#86b0dc'], [1.9, '#ffffff']]) Quill.lines(ctx, L, w, c, { a: 0, b: 0.25, wob: 0, seed: 3 }); ctx.restore(); for (const [x, y] of b.pts.slice(1, 4)) { lamp(x, y, 130, '#9ac8ff', 0.9 * u); } }
    for (const c of st.chicks) { fly('hen' + Math.floor(c.t * 18) % 2, c.x, c.y - (c.vy === 0 ? Math.abs(Math.sin(c.t * 22)) * 3 : 0), c.vy ? clamp(c.vy / 900, -0.5, 0.5) * c.f : 0, c.f * 1.1); if (Math.random() < 0.4) ZFE.sparks(c.x - c.f * 10, c.y - 13, 1, '#f6c65e', -1.57 - c.f * 0.6, 0.6, 120); if (Math.random() < 0.05) ZFE.feathers(c.x, c.y - 4, 1, '#d9cdb4'); }
    for (const g of st.goo) { fly('goo', g.x, g.y, Math.atan2(g.vy, g.vx), 1 + Math.min(0.2, Math.hypot(g.vx, g.vy) / 3000)); if (Math.random() < 0.25) ZFE.drops(g.x, g.y, 1, '#9fb24a', 60); }
    for (const e of st.eggs) fly('egg', e.x, e.y, e.t * 3);
  }
  function sky(st, t) {
    const a = st.plane; if (a) { const y = 66 + Math.sin(t * 2.2) * 5, D = ZFS.dark(st); ctx.save(); ctx.translate(a.x, y); ctx.scale(a.dir * 0.94, 0.94); ctx.rotate(Math.sin(t * 2.2 + 1) * 0.04); art('plane', 0, a.dir < 0); const q = Math.cos(t * 50) * 25; Quill.lines(ctx, [[55, -q, 56, 0, 57, q], [57.4, q * 0.6, 57, 0, 56, -q * 0.7]], 3, '#33292a', { a: 0.3, b: 0.3, seed: 2 }); ctx.fillStyle = 'rgba(222,214,196,0.28)'; ctx.beginPath(); ctx.ellipse(56, 1, 3.2, 26, 0, 0, 6.3); ctx.fill(); ctx.restore(); if (D > 0.3) { Lumen.lamp(a.x + a.dir * 60, y + 10, 150, '#ffe9b0', 0.8); glowEye(a.x - a.dir * 68, y - 22, 8, '#ff5a4a', 0.4 + 0.4 * Math.sin(t * 9)); } if (Math.random() < 0.25) ZFE.puff(a.x - a.dir * 80, y + 2, 1, 'white', 9, { life: 1.1 }); }
    for (const c of st.crates) { ctx.save(); ctx.translate(c.x, c.y); if (c.air) { ctx.translate(0, -70); ctx.rotate(Math.sin(c.t * 2) * 0.12); ctx.translate(0, 70); ZFT.put('chute', 0, 0); } ZFT.put(c.loot === 'medkit' ? 'med' : 'star', 0, 0); ctx.restore(); if (!c.air) { Lumen.lamp(c.x, c.y - 14, 70 + Math.sin(t * 4) * 6, '#ffd98a', 0.5); if (Math.random() < 0.03) ZFE.gleam(c.x + (Math.random() - 0.5) * 26, c.y - 8 - Math.random() * 18, 7); } }
  }
  return { hands, held, shots, sky, flare, GUN, art };
})();
