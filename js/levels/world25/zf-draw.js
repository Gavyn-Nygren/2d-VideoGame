/* Pip & Bo - 25-1 Defend the Heart: the picture, put together: what is drawn when, wreckage, weather, signs and the HUD.
   The rules (defend-the-heart.js, zf-zombies.js) push what happens into st.fx, st.pops and st.sparks; spend() turns that
   into dust, splinters and light once per drawn frame. Everything here only looks at the state, except its own st.v (what
   the pictures remember: debris, scorch marks, slime, rain, smoothed bars). */
'use strict';

const ZFD = (() => {
  const { CO, RO, idx, cellAt, HX, HY } = ZFK, COL = ZFT.COL, R = (a, b) => a + (b - a) * Math.random();
  const CRUMB = { dirt: ['#7d5236', '#94643f', '#5c3a24'], stone: ['#7e8294', '#9aa0b0', '#5c5f74'], wood: ['#b5804a', '#94633a', '#d0a06a'], metal: ['#b6c8d2', '#8ea6b6', '#657c8e'], crystal: ['#ff8ab6', '#ffd2e2', '#c43a78'], turret: ['#7d8898', '#4a5264', '#ffd36b'] };
  const seen = () => ({ bits: [], marks: [], drops: null, heart: ZF.heartMax, charge: 0, boss: 0, php: [ZF.playerHp, ZF.playerHp], coins: 0, coinPop: 0, last: G.clock, dt: 0, fort: null, fortT: -9, bolt: 6, tall: [], tallT: -9 });

  /* ---------- what happened since the last picture ---------- */
  function crumbs(x, y, kind, n, sp, dir = 0) { const v = G.mst.v, C0 = CRUMB[kind] || CRUMB.dirt; for (let i = 0; i < n; i++) v.bits.push({ x: x + R(-9, 9), y: y + R(-9, 9), vx: R(-1, 1) * sp + dir * sp * 0.6, vy: -R(0.3, 1.2) * sp, rot: R(0, 6), vr: R(-9, 9), s: R(2.4, kind === 'wood' ? 5 : 5.6), long: kind === 'wood' ? R(1.8, 3.2) : R(0.8, 1.3), col: C0[i % 3], t: 0, life: R(5, 16) }); if (v.bits.length > 260) v.bits.splice(0, v.bits.length - 260); }
  function spend(st) {
    const v = st.v; if (st.fx.length > 60) st.fx.splice(0, st.fx.length - 14); // (a long time without a picture)
    for (const e of st.fx) {
      const X = e.x * T + 15, Y = e.y * T + 15;
      if (e.k === 'break') { const see = Cam.see(X, Y, 80); if (!see) continue; crumbs(X, Y, e.kind, e.dig ? 5 : e.kind === 'crystal' ? 12 : 9, e.dig ? 110 : 190); FX.smoke(X, Y, e.dig ? 2 : 4, e.kind === 'dirt' ? 'rgba(150,110,80,0.6)' : 'rgba(200,196,204,0.6)', 8); if (e.built && !e.dig) { fxShake(0.06); if (e.kind === 'crystal' || e.kind === 'metal') FX.sparks(X, Y, 8, e.kind === 'metal' ? '#ffe0a0' : '#ffc0dc'); if (e.kind === 'turret') FX.boom(X, Y, 0.35); } }
      else if (e.k === 'chip') { if (Cam.see(X, Y, 60)) crumbs(X + (e.f || 0) * -12, Y, e.kind, 2, 90, -(e.f || 0)); if (e.kind === 'metal' && Math.random() < 0.4) FX.sparks(X - (e.f || 0) * 14, Y, 2, '#ffe0a0'); }
      else if (e.k === 'place') { FX.dust(X, Y + 14, 0, 4, 'rgba(220,206,184,0.6)'); }
      else if (e.k === 'fix') { FX.glint(X - 6, Y - 4, '#eafff0', 8); FX.glint(X + 7, Y + 5, '#eafff0', 6); }
      else if (e.k === 'up') { const c = { stone: '#cfd6e6', metal: '#d6ecf8', crystal: '#ffc0dc', wood: '#ffd9a0', turret: '#ffe08a' }[e.kind] || '#fff6c8'; FX.ring(X, Y, 34, c, 4, 0.32); FX.sparks(X, Y, 9, c); }
      else if (e.k === 'chop') { crumbs(e.x - (e.f || 0) * 8, e.y, 'wood', 4, 130, -(e.f || 0)); FX.leaves(e.x, e.y - 90, 5, [ZFS.FALL[e.tree.look % 7], ZFS.FALL[(e.tree.look + 3) % 7]]); }
      else if (e.k === 'pumpkin') { for (let i = 0; i < 12; i++) v.bits.push({ x: e.x, y: e.y, vx: R(-260, 260), vy: R(-330, -60), rot: R(0, 6), vr: R(-12, 12), s: R(4, 8), long: 1.2, col: i % 3 ? '#e8822a' : '#ffd27a', t: 0, life: R(4, 9) }); mark(e.x, e.y + 14, 44); }
      else if (e.k === 'slime') v.marks.push({ x: e.x, y: e.y, r: R(8, 13), t: 0, life: 9, slime: true, s: Math.random() * 9 });
      else if (e.k === 'scorch') mark(e.x, e.y, 40);
      else if (e.k === 'bucket') { v.bits.push({ x: e.x, y: e.y, vx: Math.cos(e.a) * 170, vy: -230, rot: 0, vr: 9, s: 0, bucket: true, t: 0, life: 8 }); FX.sparks(e.x, e.y, 8, '#ffe9b0'); }
      else if (e.k === 'hit') { const g = e.kind === 'spitter' ? '#b8e04a' : e.kind === 'crow' || e.kind === 'queen' ? '#4a4668' : '#8a9c6a'; FX.sparks(e.x, e.y, e.w > 1.2 ? 9 : 4, e.w > 1.2 ? '#fff0a0' : '#ffe2b0', e.a, 0.6, 260); FX.smoke(e.x, e.y, 1, g, 5); FX.flash(e.x, e.y, 13, '#fffdf2', 0.06); if (e.w > 1.2 && Math.random() < 0.3) FX.word('x2', e.x + R(-8, 8), e.y - 26, '#ffe08a', 15); if (e.kind === 'crow' || e.kind === 'queen') FX.leaves(e.x, e.y, 1, ['#35304c', '#2f2c40']); }
      else if (e.k === 'wall') { FX.sparks(e.x, e.y, 3, e.kind === 'laser' ? '#9af0ff' : '#ffe2a8', e.a + 3.14, 0.9, 200); FX.smoke(e.x, e.y, 1, 'rgba(210,200,196,0.6)', 5); }
      else if (e.k === 'muzzle') { const turret = e.id < 0; if (Cam.see(e.x, e.y, 60)) { v.flash = v.flash || []; v.flash.push({ x: e.x, y: e.y, a: e.a, kind: e.kind, t: 0, turret }); FX.smoke(e.x, e.y, 1, 'rgba(230,226,220,0.4)', 4); if (e.kind === 'bullet' || e.kind === 'pellet') v.bits.push({ x: e.x - Math.cos(e.a) * 12, y: e.y, vx: -Math.cos(e.a) * R(50, 110), vy: -R(120, 200), rot: 0, vr: 14, s: 2, long: 2, col: e.kind === 'pellet' ? '#e0503e' : '#f0c860', t: 0, life: 3 }); } if (!turret) { const kick = ZF.guns[G.mst.gun[e.id]].kick; if (kick > 6) { fxShake(kick * 0.008); Cam.kick(-Math.cos(e.a) * kick * 0.35, 0); } } }
      else if (e.k === 'feathers') FX.leaves(e.x, e.y, 12, ['#fffaf0', '#f0e8dc', '#ffe08a']);
      else if (e.k === 'crate') crumbs(e.x || X, e.y || Y, 'wood', 10, 190);
    }
    st.fx.length = 0; if (v.flash) { for (const f of v.flash) f.t += v.dt; v.flash = v.flash.filter(f => f.t < 0.07); }
  }
  function mark(x, y, r) { const v = G.mst.v; v.marks.push({ x, y, r, t: 0, life: 22, s: Math.random() * 9 }); if (v.marks.length > 26) v.marks.shift(); }
  function bitsTick(st, dt) {
    const v = st.v;
    for (const b of v.bits) { b.t += dt; if (b.rest) { if (!cellAt(Math.floor(b.x / T), Math.floor((b.y + 3) / T))) b.rest = false; continue; } b.vy += 900 * dt; const nx = b.x + b.vx * dt; if (cellAt(Math.floor(nx / T), Math.floor(b.y / T))) b.vx *= -0.3; else b.x = nx; b.y += b.vy * dt; b.rot += b.vr * dt; const r = Math.floor((b.y + 1) / T); if (b.vy > 0 && r < RO && cellAt(Math.floor(b.x / T), r)) { b.y = r * T - 1.5; if (b.vy > 130) { b.vy *= -0.34; b.vx *= 0.6; b.vr *= 0.6; } else { b.rest = true; b.vy = b.vx = 0; } } }
    v.bits = v.bits.filter(b => b.t < b.life && b.y < ZF.H + 20); for (const m of v.marks) m.t += dt; v.marks = v.marks.filter(m => m.t < m.life);
  }
  function drawBits(st) { for (const b of st.v.bits) { ctx.save(); ctx.globalAlpha = Math.min(1, (b.life - b.t) * 2); ctx.translate(b.x, b.y - (b.rest ? 1 : 0)); ctx.rotate(b.bucket && b.rest ? 1.5 : b.rot); if (b.bucket) blitSprite(artSprite('zfbuckb', 34, 34, 17, 20, c => { c.translate(0, 8); ZFC.bucket(c); }, 1.6), 0, b.rest ? 4 : 0); else { const w = b.s * b.long; ctx.fillStyle = ZFC.INK; ctx.fillRect(-w / 2 - 0.8, -b.s / 2 - 0.8, w + 1.6, b.s + 1.6); ctx.fillStyle = b.col; ctx.fillRect(-w / 2, -b.s / 2, w, b.s); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-w / 2, -b.s / 2, w, b.s * 0.3); } ctx.restore(); } }
  function drawMarks(st) { for (const m of st.v.marks) { const a = Math.min(1, (m.life - m.t) * 0.6); if (m.slime) { ctx.globalAlpha = a * 0.9; for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#9ccf3e' : '#c8ec70'; ctx.beginPath(); ctx.ellipse(m.x + Math.cos(m.s + i * 1.3) * m.r * 0.7, m.y + Math.sin(m.s + i) * 2 + Math.min(6, m.t * 1.5) * (i % 2), m.r * 0.5, m.r * 0.26, 0, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; } else { const g = ctx.createRadialGradient(m.x, m.y, 2, m.x, m.y, m.r); g.addColorStop(0, `rgba(20,10,18,${0.5 * a})`); g.addColorStop(0.6, `rgba(20,10,18,${0.26 * a})`); g.addColorStop(1, 'rgba(20,10,18,0)'); ctx.fillStyle = g; ctx.save(); ctx.beginPath(); const c0 = Math.floor((m.x - m.r) / T), c1 = Math.floor((m.x + m.r) / T), r0 = Math.floor((m.y - m.r) / T), r1 = Math.floor((m.y + m.r) / T); for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (cellAt(x, y)) ctx.rect(x * T, y * T, T, T); ctx.clip(); ctx.fillRect(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2); ctx.restore(); } } }

  /* ---------- the fort's own lights: a lantern here and there on the outside of a wall, a flag on each side's tallest tower ---------- */
  function fortLights(st, t) {
    const v = st.v, D = ZFS.dark(st);
    if (t - v.tallT > 0.8) { v.tallT = t; v.tall = []; v.lamps = []; for (const s of [-1, 1]) { let best = null; for (let i = 2; i < 22; i++) { const x = s < 0 ? i : CO - 1 - i, y = ZFK.topRow(x), c = cellAt(x, y); if (c && c.by >= 0 && c.k !== 'turret' && y < ZF.surf[x] - 1 && (!best || y < best[1])) best = [x, y]; } if (best) v.tall.push([...best, s]); }
      for (let x = 2; x < CO - 2; x++) for (let y = 3; y < 14; y++) { const c = cellAt(x, y); if (!c || c.by < 0 || c.k === 'turret') continue; const s = x < CO / 2 ? -1 : 1; if ((x * 5 + y * 3) % 7 === 0 && !cellAt(x - s, y) && !cellAt(x - s, y + 1)) v.lamps.push([x - s, y, s]); } if (v.lamps.length > 8) v.lamps = v.lamps.filter((q, i) => i % Math.ceil(v.lamps.length / 8) === 0); }
    for (const [x, y, s] of v.lamps || []) { if (!cellAt(x + s, y)) continue; const X = x * T + 15 + s * 8, Y = y * T + 8, sw = Math.sin(t * 1.7 + x) * 0.08; blitSprite(artSprite('zflan' + s, 26, 34, 13, 6, c => { ZFC.line(c, ZFC.INK, 3.4, s * 8, -2, -s * 2, -2); ZFC.line(c, '#6b5a4a', 1.8, s * 8, -2, -s * 2, -2); }, 1.6), X, Y); ctx.save(); ctx.translate(X - s * 2, Y - 2); ctx.rotate(sw); blitSprite(artSprite('zflanb', 20, 26, 10, 3, c => { ZFC.line(c, ZFC.INK, 1.4, 0, 0, 0, 4); ZFC.solid(c, [[-4.6, 5], [4.6, 5], [5.4, 16], [-5.4, 16]], '#ffd98a', { sharp: 1, d: 0.6, lw: 2 }); c.fillStyle = '#4a4450'; c.fillRect(-5.4, 3.6, 10.8, 2.6); c.fillRect(-6, 15, 12, 2.4); c.fillRect(-0.6, 5, 1.2, 11); ZFC.dot(c, 0, 11, 2.2, '#fffbe0'); }, 1.7), 0, 0); ctx.restore(); if (D > 0.12) { ZFC.glowEye(X - s * 2, Y + 9, 15, '#ffc86a', 0.55 * D); Lumen.lamp(X - s * 4, Y + 10, 120, '#ffc27a', 0.75 * D * (0.94 + 0.06 * Math.sin(t * 9 + x))); } }
    for (const [x, y, s] of v.tall) { if (!cellAt(x, y)) continue; const X = x * T + 15, Y = y * T; ZFC.line(ctx, ZFC.INK, 4, X, Y, X, Y - 44); ZFC.line(ctx, '#c9a46a', 2, X, Y, X, Y - 44); ctx.fillStyle = s < 0 ? PCOL[0] : PCOL[1]; ctx.strokeStyle = ZFC.INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X, Y - 43); const n = 6; for (let i = 1; i <= n; i++) ctx.lineTo(X + i * 5, Y - 43 + Math.sin(t * 6 - i * 0.9) * i * 0.5); ctx.lineTo(X + 24, Y - 34 + Math.sin(t * 6 - 4.6) * 2.6); for (let i = n; i >= 0; i--) ctx.lineTo(X + i * 5, Y - 25 + Math.sin(t * 6 - i * 0.9) * i * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(X + 12, Y - 34 + Math.sin(t * 6 - 2) * 1.2); ctx.scale(0.17, 0.17); ctx.fillStyle = '#fff3dc'; ctx.beginPath(); [[0, 27], [-29, -3], [-29, -15], [-20, -26], [-9, -27], [0, -17], [9, -27], [20, -26], [29, -15], [29, -3]].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.fill(); ctx.restore(); }
  }

  /* ---------- the two stalls: what you get next and its price ---------- */
  const coin = (c, x, y, r) => { c.fillStyle = '#7a4a08'; circleOn(c, x, y + 0.8, r + 1); c.fill(); c.fillStyle = '#f5b52e'; circleOn(c, x, y, r); c.fill(); c.fillStyle = '#ffdf7a'; circleOn(c, x - r * 0.1, y - r * 0.12, r * 0.72); c.fill(); c.fillStyle = '#d9901c'; c.fillRect(x - r * 0.16, y - r * 0.44, r * 0.32, r * 0.88); };
  const closest = x => { const [a, b] = G.players; return !b || !b.alive || (a && a.alive && Math.abs(a.x - x) <= Math.abs(b.x - x)) ? a : b; };
  function pads(st) {
    for (const [col, what] of [[ZF.pads.guns, 'gun'], [ZF.pads.turret, 'turret']]) {
      const x = col * T + 15, y = (ZF.pads.row + 1) * T; ZFT.put(what === 'gun' ? 'gunStall' : 'workBench', x, y); let price = '', ok = false;
      if (what === 'gun') { const p = closest(x), lv = st.gun[p.id], nx = lv + 1; ctx.save(); ctx.translate(x - 8, y - 74); ctx.scale(1.18, 1.18); blitSprite(ZFW.gunPic(Math.min(nx, 6)), 0, 0); ctx.restore(); price = nx < ZF.guns.length ? String(ZF.gunCost[nx]) : 'best'; ok = nx < ZF.guns.length && st.coins >= ZF.gunCost[nx]; ctx.fillStyle = PCOL[p.id]; circle(x + 24, y - 82, 3.4); ctx.fill(); }
      else { const n = st.cell.reduce((q, c) => q + (c && c.k === 'turret' ? 1 : 0), 0) + (st.carry[0] ? 1 : 0) + (st.carry[1] ? 1 : 0), full = n >= ZF.turretMax, low = full ? st.cell.reduce((q, c) => (c && c.k === 'turret' ? Math.min(q, c.lv || 0) : q), 9) : 0; ctx.save(); ctx.translate(x - 13, y - 88); ctx.scale(0.86, 0.86); blitSprite(ZFT.icon('turret', full ? Math.min(2, low + 1) : 0), 0, 0); ctx.restore(); const c = full ? (low < 2 ? ZF.turrets[low + 1].cost : 0) : ZF.turretCost; price = c ? String(c) : 'best'; ok = c > 0 && st.coins >= c; text(full && low < 2 ? 'up' : n + '/' + ZF.turretMax, x + 21, y - 80, 9, '#4a2418', 'center'); }
      ctx.save(); const w = price === 'best' ? 26 : 30; ctx.fillStyle = ok ? '#3f7d3a' : 'rgba(50,24,20,0.82)'; rr(x - w / 2, y - 62, w, 13, 4); ctx.fill(); if (price !== 'best') coin(ctx, x - 7, y - 55.6, 4.2); text(price, x + (price === 'best' ? 0 : 6), y - 55, 10.5, '#fff6e0', 'center'); ctx.restore();
    }
  }

  /* ---------- the build cursor ---------- */
  const words = c => (c ? Object.entries(c).map(([k, n]) => n + ' ' + (k === 'coins' ? (n > 1 ? 'coins' : 'coin') : k)).join(', ') : '');
  function cursor(st, p) {
    if (!p.alive || st.phase === 'over' || (cpuOn(p.id) && !st.hold[p.id])) return; const h = st.hold[p.id], tg = ZFG.target(p, h && h.op); if (!tg || !tg.op || tg.op === 'buy' || tg.op === 'chop' || (tg.under && !(h && h.t > 0.1))) return;
    const idle = !h && (st.phase !== 'build' || Math.abs(p.vx) > 40 || !p.grounded || (tg.op === 'place' && ZFG.canPlace(tg.x, tg.y))); if (idle) return;
    const X = tg.x * T, Y = tg.y * T, a = h ? 1 : 0.62, col = PCOL[p.id], c = cellAt(tg.x, tg.y); ctx.save(); ctx.globalAlpha = a; let label = '';
    if (tg.op === 'place') { const m = ZFG.material(st, p), no = ZFG.canPlace(tg.x, tg.y); if (m && !no) { ctx.save(); ctx.globalAlpha = a * 0.5; blitSprite(ZFT.icon(m, m === 'turret' && st.carry[p.id] ? st.carry[p.id].lv : 0), X, Y); ctx.restore(); if (h && m !== 'turret') label = ZF.kinds[m].name + ' ' + ZF.kinds[m].hp; } }
    if (tg.op === 'fix' && c) { const up = ZFG.payCost(st, c); label = c.hp < c.max - 0.01 ? 'fix' : up ? words(up) : 'best'; if (h) { const k = c.hp / c.max; HUD.meter(X + 15, Y - 5, 26, k, k > 0.6 ? '#7ae07a' : k > 0.3 ? '#ffc53d' : '#ff6a5a'); } }
    ctx.lineCap = 'round'; for (const [w, q] of [[4.6, 'rgba(16,14,26,0.8)'], [2.4, tg.op === 'dig' || tg.op === 'take' ? '#ffffff' : col]]) { ctx.strokeStyle = q; ctx.lineWidth = w; const s = 1 + Math.sin(G.clock * 6) * 1; for (const [x, y, dx, dy] of [[X - s, Y - s, 1, 1], [X + T + s, Y - s, -1, 1], [X + T + s, Y + T + s, -1, -1], [X - s, Y + T + s, 1, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * 8, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 8); ctx.stroke(); } }
    if (h && h.t < ZF.holdBuild && h.t > 0.06) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X + 15, Y + 15, 9, -1.571, -1.571 + 6.283 * h.t / ZF.holdBuild); ctx.stroke(); }
    ctx.restore(); if (label && h) { ctx.font = '11px "Lilita One", sans-serif'; const w = ctx.measureText(label).width + 12; ctx.fillStyle = 'rgba(20,20,30,0.86)'; rr(X + 15 - w / 2, Y + T + 5, w, 15, 7); ctx.fill(); text(label, X + 15, Y + T + 13, 11, '#fff6e0', 'center'); }
  }

  /* ---------- weather ---------- */
  function rain(st, dt) {
    const v = st.v, on = ZFS.stormy(st); v.wet = clamp((v.wet || 0) + (on ? dt * 0.7 : -dt * 0.5), 0, 1); if (v.wet <= 0) return;
    if (on && (v.bolt -= dt) <= 0) { v.bolt = R(4.5, 9); st.boltAt = G.clock; st.boltX = R(0.1, 0.9); Lumen.flash('#cfe0ff', 0.5); setTimeout(() => { if (G.mst === st && G.mode === 'play') Sfx.play('zombiefortThunder'); }, 350); }
    if (!v.drops) v.drops = Array.from({ length: 150 }, () => [Math.random() * W, Math.random() * H, R(0.6, 1.3)]);
    ctx.save(); ctx.strokeStyle = 'rgba(190,214,240,0.5)'; ctx.lineCap = 'round'; for (let k = 0; k < 2; k++) { ctx.lineWidth = k ? 1.6 : 0.9; ctx.beginPath(); v.drops.forEach((d, i) => { if (i / 150 > v.wet || (d[2] > 0.95) !== !!k) return; d[1] += 1150 * d[2] * dt; d[0] -= 190 * d[2] * dt; if (d[1] > H) { d[1] = -20; d[0] = Math.random() * (W + 120); } ctx.moveTo(d[0], d[1]); ctx.lineTo(d[0] + 3.6 * d[2], d[1] - 22 * d[2]); }); ctx.stroke(); } ctx.restore();
    const V = Cam.view(); for (let i = 0; i < 3 * v.wet; i++) { const x = V.x + Math.random() * V.w, c = clamp(Math.floor(x / T), 0, CO - 1), y = ZFK.topRow(c) * T; if (Math.random() < 0.6) FX.splash(x, y, 0.09, '#d8ecff'); }
  }
  function bolt() { const st = G.mst, k = G.clock - (st.boltAt || -9); if (k > 0.34 || !st.boltX) return; ctx.save(); ctx.globalAlpha = k < 0.08 ? 1 : k < 0.14 ? 0.3 : (0.34 - k) * 4; ctx.lineJoin = 'round'; let x = st.boltX * W, y = -10; const P = [[x, y]]; for (let i = 1; i < 11; i++) { x += Math.sin(i * 7.7 + st.boltX * 90) * 26; y += 27; P.push([x, y]); } for (const [w, c] of [[11, 'rgba(150,180,255,0.35)'], [4.4, '#cfe0ff'], [2, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); P.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.moveTo(P[4][0], P[4][1]); ctx.lineTo(P[4][0] + 36, P[4][1] + 32); ctx.lineTo(P[4][0] + 30, P[4][1] + 66); ctx.stroke(); } ctx.restore(); }

  /* ---------- HUD ---------- */
  const bar = (x, y, w, h, k, col, back, ghost) => { ctx.fillStyle = 'rgba(12,12,20,0.86)'; rr(x - 2, y - 2, w + 4, h + 4, h / 2 + 2); ctx.fill(); ctx.fillStyle = back || 'rgba(255,255,255,0.12)'; rr(x, y, w, h, h / 2); ctx.fill(); if (ghost > k + 0.004) { ctx.fillStyle = 'rgba(255,240,220,0.85)'; rr(x, y, Math.max(h, w * ghost), h, h / 2); ctx.fill(); } if (k > 0.003) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, Brush.lite(col, 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, Brush.dark(col, 0.22)); ctx.fillStyle = g; rr(x, y, Math.max(h, w * k), h, h / 2); ctx.fill(); } };
  const heartIcon = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s / 60, s / 60); blitSprite(artSprite('zfheart0', 72, 66, 36, 33, AP.pen(c => AP.heartStone(c, 0)), 1.5), 0, 0); ctx.restore(); };
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function dial(st, x, y, r) { // sun and moon go round a little window
    const h = (((st.hour || 0) % 6) + 6) % 6, D = ZFS.dark(st), a = h < 3 ? h / 3 : (h - 3) / 3, K = ZFS.look(st); ctx.save(); ctx.fillStyle = 'rgba(12,12,20,0.9)'; circle(x, y, r + 2.6); ctx.fill(); circle(x, y, r); ctx.clip(); const g = ctx.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, K.sky[0]); g.addColorStop(1, K.sky[2]); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const put = (q, sun) => { const u = -1.571 + q * 3.1416, px = x + Math.sin(u + 1.571 - 1.571) * r * 0.62, py = y + 3 - Math.cos(u) * r * 0.62; if (sun) { ctx.fillStyle = '#ffd34a'; circle(px, py, r * 0.4); ctx.fill(); ctx.fillStyle = '#fff3b8'; circle(px - 1.5, py - 1.5, r * 0.2); ctx.fill(); } else { ctx.fillStyle = st.phase === 'wave' && st.spec.bosses.length ? '#ff7a5a' : '#eef3ff'; circle(px, py, r * 0.38); ctx.fill(); ctx.fillStyle = K.sky[0]; circle(px + r * 0.18, py - r * 0.08, r * 0.3); ctx.fill(); } };
    if (h < 2.6) put(0.45 + h / 2.6 * 0.6, true); else if (h < 3.7) put(0.5, false); else put((h - 3.7) / 2.3 * 0.45, true); ctx.fillStyle = D > 0.5 ? '#1c2c22' : '#5f7a3a'; ctx.beginPath(); ctx.ellipse(x, y + r * 1.15, r * 1.3, r * 0.62, 0, 0, 6.3); ctx.fill(); ctx.restore();
  }
  function topBar(st, v) {
    const cx = W / 2, wave = st.phase === 'wave', left = st.queue.length + st.zs.filter(z => z.hp > 0).length, w = 268, x = cx - w / 2, urgent = !wave && st.phase === 'build' && st.buildT < 10; pill(cx, 8, w, 46, 'center'); dial(st, x + 25, 31, 18);
    if (st.phase === 'over') text('The heart fell', cx + 20, 31, 18, C.paper, 'center');
    else if (wave) { text('Wave ' + st.wave, x + 52, 23, 18, C.paper); bar(x + 53, 37, 118, 6, 1 - left / Math.max(1, st.waveTotal), '#8ed06a'); ctx.save(); ctx.translate(x + w - 64, 32); ctx.scale(0.52, 0.52); const S = ZFC.LOOK[3]; ZFC.puppet({ x: 0, y: 34, f: 1, s: 1.5, L: S, walk: 0, lean: 0, head: 0, jaw: 0.4, hands: [[13, -16], [11, -14]], feet: [[4, 0], [-4, 0]], flash: 0 }); ctx.restore(); text(String(left), x + w - 20, 31, 22, '#ffd98a', 'right'); }
    else { const p = urgent && Math.sin(G.clock * 12) > 0; text(st.wave === 1 ? 'Build your fort' : 'Wave ' + st.wave + ' is next', x + 52, 23, 15, C.paper); text('dark in', x + 52, 40, 11, 'rgba(255,246,228,0.75)'); text(mmss(st.buildT), x + w - 18, 31, p ? 26 : 24, urgent ? '#ff9a7a' : '#ffd98a', 'right'); }
    // the heart: health, and the blast filling below it
    const hy = 62, k = st.heart / ZF.heartMax, need = ZFG.blastNeed(st), full = st.charge >= need && wave, hw = 230; v.heart += (st.heart - v.heart) * Math.min(1, v.dt * 2.2); v.charge += (st.charge / need - v.charge) * Math.min(1, v.dt * 6); const sh = st.heartFlash > 0 ? Math.sin(G.clock * 60) * 2 : 0, low = k < 0.4 && Math.sin(G.clock * 7) > 0;
    bar(cx - hw / 2 + 12 + sh, hy, hw - 12, 11, k, low ? '#ff8a6a' : '#ff5c8a', null, v.heart / ZF.heartMax); bar(cx - hw / 2 + 20 + sh, hy + 14, hw - 36, 4, Math.min(1, v.charge), full ? '#ffe08a' : '#ffb06a'); heartIcon(cx - hw / 2 + 6 + sh, hy + 7, 30 + (full ? Math.sin(G.clock * 8) * 2 : 0)); text(String(Math.ceil(st.heart)), cx + hw / 2 - 6 + sh, hy + 6, 11, '#fff6ee', 'right');
  }
  function stock(st, v) { // coins and materials, top right, clear of the menu button
    const L = [['coins', st.coins], ['dirt', st.res.dirt], ['wood', st.res.wood], ['stone', st.res.stone], ['metal', st.res.iron]], g = 46, w = L.length * g + 10, x0 = W - HUD.right - w - 4, y = 8; if (st.coins !== v.coins) { if (st.coins > v.coins) v.coinPop = 1; v.coins = st.coins; } v.coinPop = Math.max(0, v.coinPop - v.dt * 4);
    pill(x0, y, w, 26, 'left'); L.forEach(([k, n], i) => { const x = x0 + 17 + i * g; if (k === 'coins') coin(ctx, x, y + 13, 7 + v.coinPop * 2.4); else if (k === 'metal') { ctx.save(); ctx.translate(x, y + 13); blitSprite(artSprite('zfingot', 22, 18, 11, 9, c => { ZFC.solid(c, [[-7, 5], [-4, -4], [6, -4], [8.4, 5]], '#b8cad6', { sharp: 1, d: 1.2 }); ZFC.solidTri(c, [[-4, -4], [6, -4], [4.6, -1.4], [-4.6, -1.4]], '#e6f0f6'); }, 1.7), 0, 0); ctx.restore(); } else { ctx.save(); ctx.translate(x - 7, y + 6); ctx.scale(0.47, 0.47); blitSprite(ZFT.icon(k), 0, 0); ctx.restore(); } text(String(n), x + 11, y + 13.6, 14, n ? C.paper : 'rgba(255,246,228,0.45)'); });
  }
  function cards(st, v) { // each hero: gun, health
    for (const p of G.players) { const k = p.id, w = 148, x = k ? W - w - 10 : 10, y = H - 46, hp = st.php[k] / ZF.playerHp; v.php[k] += (st.php[k] - v.php[k]) * Math.min(1, v.dt * 3); ctx.save(); if (st.hurtFlash[k] > 0) ctx.translate(Math.sin(G.clock * 70) * 3, 0); pill(x, y, w, 38, 'left'); ctx.strokeStyle = PCOL[k]; ctx.lineWidth = 2; rr(x, y, w, 38, 19); ctx.stroke(); ctx.save(); ctx.translate(x + 24, y + 21); ctx.scale(1.05, 1.05); blitSprite(ZFW.gunPic(st.gun[k]), -2, 1); ctx.restore(); text(ZF.guns[st.gun[k]].name, x + 60, y + 13, 11.5, C.paper); if (p.alive) bar(x + 61, y + 22, 72, 8, hp, hp > 0.5 ? '#7ed56a' : hp > 0.25 ? '#ffb83d' : '#ff6a5a', null, v.php[k] / ZF.playerHp); else text('back in ' + Math.max(1, Math.ceil(p.respawnT)), x + 60, y + 27, 12, '#ffb0a0'); ctx.restore(); }
  }
  function tiers(st) { // how strong each block is, in build time
    const L = ['dirt', 'wood', 'stone', 'metal', 'crystal'], g = 74, w = L.length * g + 6, x0 = W / 2 - w / 2, y = H - 40; pill(W / 2, y, w, 32, 'center'); L.forEach((k, i) => { const x = x0 + 14 + i * g; ctx.save(); ctx.translate(x, y + 5); ctx.scale(0.74, 0.74); blitSprite(ZFT.icon(k), 0, 0); ctx.restore(); text(ZF.kinds[k].name, x + 27, y + 11, 10.5, C.paper); shield(x + 32, y + 22, 4.6); text(String(ZF.kinds[k].hp), x + 40, y + 22.6, 11.5, '#ffd98a'); if (i < L.length - 1) { ctx.fillStyle = 'rgba(255,246,228,0.5)'; ctx.beginPath(); ctx.moveTo(x + g - 13, y + 11); ctx.lineTo(x + g - 7, y + 16); ctx.lineTo(x + g - 13, y + 21); ctx.fill(); } });
  }
  const shield = (x, y, r) => { ctx.fillStyle = '#b8cad6'; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y - r * 0.6); ctx.quadraticCurveTo(x + r, y + r * 0.6, x, y + r * 1.1); ctx.quadraticCurveTo(x - r, y + r * 0.6, x - r, y - r * 0.6); ctx.closePath(); ctx.fill(); };
  function boss(st) { const L = st.zs.filter(z => z.boss && z.hp > 0); L.slice(0, 2).forEach((z, i) => { const n = L.length, w = n > 1 ? 210 : 330, x = W / 2 + (n > 1 ? (i ? 8 : -218) : -165), y = H - 34; text(ZF.zombies[z.kind].boss, x + w / 2, y - 12, 16, '#ffe2cc', 'center'); bar(x, y, w, 12, clamp(z.hp / z.max, 0, 1), '#e0483a'); }); }
  function waveCard(st) {
    const c = st.card; if (!c || st.phase !== 'wave') return; const t = c.t, e = t < 0.3 ? 1 - Math.pow(1 - t / 0.3, 3) : t > 3.5 ? 1 - (t - 3.5) / 0.5 : 1, y = 150; if (e <= 0) return; ctx.save(); ctx.globalAlpha = e; ctx.translate((1 - e) * (t < 1 ? -90 : 90), 0);
    const h = c.sub ? 104 : 60, g = ctx.createLinearGradient(0, 0, W, 0), k = c.boss ? '90,14,22' : '16,18,34'; g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(0.28, `rgba(${k},0.78)`); g.addColorStop(0.72, `rgba(${k},0.78)`); g.addColorStop(1, `rgba(${k},0)`); ctx.fillStyle = g; ctx.fillRect(0, y - 34, W, h); const x = W / 2 + (c.sub ? 34 : 0);
    text(c.title, x, y, c.sub ? 32 : 40, '#fff4dc', 'center'); if (c.sub) { text(c.sub, x, y + 30, 21, c.boss ? '#ff9a7a' : '#ffd98a', 'center'); text(c.tip, x, y + 53, 14.5, 'rgba(255,246,228,0.92)', 'center'); const kind = st.spec.bosses[0] || st.spec.fresh, z = { id: 3, kind, px: 0, py: 0, face: 1, t: t + 2, act: { type: 'move', kind: 'walk', t: 0, dur: 1 }, flash: 0, rec: 0, stagger: 0, look: 0, arm: 4, max: 4, st: kind === 'worm' ? 'out' : 'in', s: 2, vy: 0 }, S = { tusk: 0.72, worm: 0.5, behemoth: 0.86, queen: 0.62, crow: 1.6, brute: 1.36 }[kind] || 1.7; if (kind && kind !== 'worm') { ctx.save(); ctx.translate(x - 176, y + (kind === 'crow' ? 36 : kind === 'queen' ? 42 : 62)); ctx.scale(S, S); z.px = t * 9; ctx.translate(-z.px, 0); ZFC.draw(z, G.clock); ctx.restore(); } }
    ctx.restore();
  }
  function lines(st) {
    if (st.bonus) { const b = st.bonus, e = Math.min(1, b.t * 4, (5 - b.t) * 2); ctx.save(); ctx.globalAlpha = Math.max(0, e); ctx.translate(0, (1 - Math.min(1, b.t * 4)) * -16); pill(W / 2, 128, 330, 58, 'center'); text('You held wave ' + (st.wave - 1) + '!', W / 2, 146, 20, '#d6f5b0', 'center'); const s = `Fort ${b.f.wide} wide, ${b.f.tall} tall`; ctx.font = '14px "Lilita One", sans-serif'; const w = ctx.measureText(s).width; text(s, W / 2 - 30, 169, 14, C.paper, 'center'); coin(ctx, W / 2 - 30 + w / 2 + 20, 169, 7); text('+' + b.bonus, W / 2 - 30 + w / 2 + 31, 169.5, 16, '#ffd98a'); ctx.restore(); }
    if (st.news) { const n = st.news, e = Math.min(1, n.t * 6, (ZF.newsLife - n.t) * 3); ctx.save(); ctx.globalAlpha = Math.max(0, e); ctx.font = '15px "Lilita One", sans-serif'; const w = ctx.measureText(n.s).width + 34, y = H - 84; pill(W / 2, y, w, 26, 'center'); text(n.s, W / 2, y + 13.6, 15, C.paper, 'center'); ctx.restore(); }
    if (st.phase === 'build' && !st.idle) { const near = G.players.filter(p => p.alive && Math.abs(p.x + 11 - HX) < 100 && p.y > HY - 90).length; if (st.readyT > 0 || (near && (st.wave > 1 || st.playT > 25))) { const k = st.readyT / ZF.readyHold, y = 100; ctx.save(); ctx.font = '13px "Lilita One", sans-serif'; const s = 'Both hold        here to start now', w = ctx.measureText(s).width + 30; pill(W / 2, y, w, 24, 'center'); if (k > 0) { ctx.save(); rr(W / 2 - w / 2, y, w, 24, 12); ctx.clip(); ctx.fillStyle = 'rgba(255,197,61,0.55)'; ctx.fillRect(W / 2 - w / 2, y, w * k, 24); ctx.restore(); } text(s, W / 2, y + 12.6, 13, C.paper, 'center'); const x = W / 2 - w / 2 + 15 + ctx.measureText('Both hold ').width + 8; ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(x - 6, y + 8); ctx.lineTo(x + 6, y + 8); ctx.lineTo(x, y + 17); ctx.fill(); ctx.restore(); } }
    if (st.idle) { pill(W / 2, 210, 330, 40, 'center'); text('The zombies wait. Press any key', W / 2, 231, 18, '#ffd98a', 'center'); }
    if (st.phase === 'over' && st.overT > 2.8) { const e = Math.min(1, (st.overT - 2.8) * 2), n = st.stats.waves; ctx.save(); ctx.globalAlpha = e; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(20,16,34,0)'); g.addColorStop(0.3, 'rgba(20,16,34,0.7)'); g.addColorStop(0.7, 'rgba(20,16,34,0.7)'); g.addColorStop(1, 'rgba(20,16,34,0)'); ctx.fillStyle = g; ctx.fillRect(0, 170, W, 96); text('You held ' + n + ' wave' + (n === 1 ? '' : 's'), W / 2, 206, 38, '#fff4dc', 'center'); text(st.newBest ? 'New best!' : 'Best ' + st.best, W / 2, 242, 18, '#ffd98a', 'center'); ctx.restore(); }
  }
  function edges(st) { // trouble outside the picture
    if (st.phase !== 'wave') return; const V = Cam.view(), n = [0, 0]; for (const z of st.zs) if (z.hp > 0 && !z.hid) { if (z.px < V.x - 8) n[0]++; else if (z.px > V.x + V.w + 8) n[1]++; }
    for (const s of [0, 1]) if (n[s]) { const x = s ? W - 28 : 28, y = 250, q = Math.sin(G.clock * 6) * 2 * (s ? 1 : -1); ctx.save(); ctx.fillStyle = 'rgba(20,10,16,0.8)'; circle(x, y, 17); ctx.fill(); ctx.strokeStyle = '#ff7a5a'; ctx.lineWidth = 2.4; circle(x, y, 17); ctx.stroke(); ctx.fillStyle = '#ff7a5a'; ctx.beginPath(); const e = s ? 1 : -1; ctx.moveTo(x + e * 25 + q, y); ctx.lineTo(x + e * 19 + q, y - 6); ctx.lineTo(x + e * 19 + q, y + 6); ctx.fill(); text(String(n[s]), x, y + 1, 16, '#ffe2cc', 'center'); ctx.restore(); }
  }
  // what to press, over a hero's head, until each has done it once
  function prompts(st) {
    if (st.phase === 'over' || st.idle) return;
    for (const p of G.players) {
      if (!p.alive || cpuOn(p.id)) continue; const k = p.id, d = st.did[k], h = st.hold[k], cx = p.x + p.w / 2, col = Math.floor(cx / T), feet = Math.floor((p.y + p.h - 1) / T), pad = feet === ZF.pads.row && p.grounded, over = { at: [col * T + 15, ZF.pads.row * T - 34] };
      if (st.phase === 'wave' && !d.tap && st.zs.length && !h) { HUD.prompt(k, 'act', 'tap to shoot'); continue; }
      if (st.carry[k]) { if (!d.setT) HUD.prompt(k, 'act', 'hold to set it up'); continue; }
      if (pad && col === ZF.pads.guns && !(h && h.done)) { const nx = st.gun[k] + 1; if (nx < ZF.guns.length) { HUD.prompt(k, ['down', 'act'], 'buy', over); continue; } }
      if (pad && col === ZF.pads.turret && !(h && h.done)) { HUD.prompt(k, ['down', 'act'], 'buy', over); continue; }
      if (pad && Math.abs(cx - HX) < 44) { if (st.phase === 'wave' && st.charge >= ZFG.blastNeed(st)) { HUD.prompt(k, ['down', 'act'], 'heart blast!'); continue; } if (st.heart < ZF.heartMax - 15 && st.coins >= ZF.repairCost) { HUD.prompt(k, ['down', 'act'], 'heal ' + ZF.repairCost); continue; } }
      const tg = ZFG.target(p, h && h.op); if (!tg) continue;
      if (tg.op === 'chop' && (d.n_chop || 0) < 1) HUD.prompt(k, 'act', 'hold to chop');
      else if (st.phase === 'build' && d.chop && !d.place && tg.op === 'place') HUD.prompt(k, 'act', 'hold to build');
      else if (st.phase === 'build' && d.place && !d.fix && tg.op === 'fix' && h === null) HUD.prompt(k, 'act', 'hold to upgrade');
      else if (st.phase === 'build' && d.place && !d.dig && st.playT > 20 && Math.abs(p.vx) < 30 && p.grounded && !h && !pad) HUD.prompt(k, ['down', 'act'], 'hold to dig');
      if (d.chop) d.n_chop = 1;
    }
    if (st.phase === 'wave' && st.charge >= ZFG.blastNeed(st) && !G.players.some(p => p.alive && Math.abs(p.x + 11 - HX) < 60)) HUD.point(HX, HY - 84, { col: '#ffe08a', text: 'blast ready' });
    for (const c of st.crates) if (!c.air) { HUD.point(c.x, c.y - 40, { col: '#ffd36b' }); break; }
  }

  /* ---------- the picture ---------- */
  function draw(st, t) {
    const V = Cam.view(), v = st.v || (st.v = seen()); v.dt = clamp(t - v.last, 0, 0.1); v.last = t; spend(st); bitsTick(st, v.dt); const D = ZFS.dark(st);
    ZFT.trees(st, t); fortLights(st, t); ZFT.draw(st, V); drawMarks(st); ZFT.live(st, V, t); ZFT.hollows(st, t);
    for (const b of st.chests) { ZFT.put(b.open ? 'chest1' : 'chest0', b.x * T + 15, (b.y + 1) * T); if (!b.open && Math.random() < 0.02) FX.glint(b.x * T + 15 + R(-12, 12), b.y * T + R(6, 24), '#ffe9a0', 8); if (!b.open) Lumen.lamp(b.x * T + 15, b.y * T + 14, 70, '#ffd98a', 0.5); }
    pads(st); ZFT.heart(st, t); ZFS.lights(st); if (D > 0.12 && !(st.phase === 'over' && st.burstDone)) Lumen.lamp(HX, HY - 40, 210 + 14 * Math.sin(t * 3), '#ff8fb0', 0.8 * D);
    drawBits(st); ZFW.sky(st, t); for (const z of st.zs) if (z.hp > 0 && Cam.see(z.px, z.py - 30, 130)) { if (!z.hid && z.kind !== 'worm') { ctx.fillStyle = 'rgba(16,8,30,0.26)'; const gy = z.kind === 'crow' || z.kind === 'queen' ? ZFK.topRow(ZFZ.col(z.px)) * T : z.py; if (gy - z.py < 160) { ctx.beginPath(); ctx.ellipse(z.px, gy + 1, ZFZ.SIZE[z.kind][0] * 0.62, 3, 0, 0, 6.3); ctx.fill(); } } ZFC.draw(z, t); }
    st.ghosts = st.ghosts.filter(g => ZFC.ghost(g, v.dt)); for (const p of G.players) { cursor(st, p); ZFW.hands(st, p); if (p.alive && D > 0.12) Lumen.lamp(p.x + 11, p.y + 8, 135, '#ffe2b8', 0.62 * D); }
    prompts(st);
  }
  function drawTop(st, t) {
    const v = st.v; if (!v) return; for (const p of G.players) ZFW.held(st, p, t);
    for (const f of v.flash || []) { if (f.turret) ZFW.flare(f.x, f.y, f.a, 'turret', 1 - f.t / 0.07); if (f.t <= v.dt * 1.5) Lumen.lamp(f.x, f.y, f.turret ? 110 : 190, f.kind === 'laser' ? '#7ef0ff' : f.kind === 'storm' ? '#a8c8ff' : '#ffd08a', f.turret ? 0.7 : 1.15); }
    ZFW.shots(st, t);
    // sparks of the fallen go home to the heart
    for (const s of st.sparks) { s.t += v.dt; if (s.t < 0) continue; const u = Math.min(1, s.t / 0.95), e = u * u, x = (s.x + s.vx * s.t) * (1 - e) + HX * e, y = (s.y + s.vy * s.t * (1 - u)) * (1 - e) + (HY - 44) * e; s.X = x; s.Y = y; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, '#ffe2ee'); g.addColorStop(0.35, 'rgba(255,110,160,0.8)'); g.addColorStop(1, 'rgba(255,80,140,0)'); ctx.fillStyle = g; circle(x, y, 9); ctx.fill(); ctx.restore(); if (u >= 1) { s.done = true; FX.ring(HX, HY - 44, 26, '#ffc0d8', 2.5, 0.22); } } st.sparks = st.sparks.filter(s => !s.done);
    if (st.blast) { const b = st.blast, k = clamp(1 - b.r / (b.last ? ZF.W : ZF.blast.r), 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a, q] of [[46, 0.22, 0.94], [16, 0.6, 1], [5, 1, 1.01]]) { ctx.strokeStyle = `rgba(255,${150 + 80 * a},${190 + 40 * a},${a * (0.25 + 0.75 * k)})`; ctx.lineWidth = w * (0.4 + k); circle(HX, HY - 36, Math.max(1, b.r * q)); ctx.stroke(); } ctx.restore(); Lumen.lamp(HX, HY - 40, 200 + b.r * 0.6, '#ff9ac0', 1.3 * k + 0.2); }
    for (const q of st.pops) { const u = q.t; if (!Cam.see(q.x, q.y, 40)) continue; ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 3); const y = q.y - 26 * (1 - Math.pow(1 - u, 2)); if (q.what && q.what !== 'coins') { ctx.save(); ctx.translate(q.x - 20, y - 8); ctx.scale(0.5, 0.5); blitSprite(ZFT.icon(q.what === 'iron' ? 'metal' : q.what), 0, 0); ctx.restore(); } else coin(ctx, q.x - 12, y, 6); ctx.lineJoin = 'round'; ctx.font = '15px "Lilita One", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,14,26,0.85)'; ctx.strokeText(q.s, q.x - 2, y); text(q.s, q.x - 2, y, 15, '#fff0c0'); ctx.restore(); }
    for (const p of G.players) { const b = st.say[p.id]; if (!b || !p.alive) continue; ctx.save(); ctx.font = '12.5px "Lilita One", sans-serif'; const w = ctx.measureText(b.s).width + 18, y = p.y - 40 - (st.carry[p.id] ? 22 : 0); ctx.globalAlpha = Math.min(1, (1.6 - b.t) * 4, b.t * 12); pill(p.x + 11, y, w, 21, 'center'); text(b.s, p.x + 11, y + 11, 12.5, '#ffe2cc', 'center'); ctx.restore(); }
  }
  function hud(st) { const v = st.v; if (!v) return; bolt(); rain(st, v.dt); if (st.hurtFlash[0] > 0 || st.hurtFlash[1] > 0) {} edges(st); topBar(st, v); stock(st, v); cards(st, v); const wave = st.phase === 'wave'; if (wave) boss(st); else if (st.phase === 'build') tiers(st); waveCard(st); lines(st); }
  return { draw, drawTop, hud, coin, seen };
})();

Object.assign(MODES.zombiefort, {
  backdrop() { const st = G.mst; if (!st.cell) return false; const c = G.clock; ZFS.hour(st, clamp(c - (st.hourAt === undefined ? c : st.hourAt), 0, 0.1)); st.hourAt = c; return ZFS.backdrop(st); },
  draw() { if (G.mst.cell) ZFD.draw(G.mst, G.clock); },
  // what is only wanted later in the game, named for the painters while the level opens
  pictures() { AV.all(); ZFT.later(); ZFC.later(); },
  // a porch tune by day, dread at night, and a gallop when a boss is about
  music() {
    const st = G.mst; if (!st || !st.zs) return {};
    if (st.phase === 'wave') return { song: st.zs.some(z => z.boss) ? 'zombieboss' : 'zombies', amb: ZFS.stormy(st) ? 'storm' : 'spooky' };
    const day = st.phase !== 'build' || st.buildT > (st.wave === 1 ? 45 : 6); // it gets dark a little before they come
    return { song: day ? 'zombieday' : 'zombies', amb: day ? 'meadow' : 'spooky', duck: st.phase === 'over' ? 0.6 : 1 };
  },
  drawTop() { if (G.mst.cell) ZFD.drawTop(G.mst, G.clock); },
  hud() { if (G.mst.cell) ZFD.hud(G.mst); },
});
