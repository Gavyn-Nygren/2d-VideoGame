/* Pip & Bo - 25-1 Defend the Heart: the picture, put together: what is drawn when, wreckage, weather, signs and the HUD.
   The rules (defend-the-heart.js, zf-zombies.js) push what happens into st.fx, st.pops and st.sparks; spend() turns that
   into dust, splinters and light once per drawn frame. Everything here only looks at the state, except its own st.v (what
   the pictures remember: debris, scorch marks, slime, rain, smoothed bars). */
'use strict';

const ZFD = (() => {
  const { CO, cellAt, HX, HY } = ZFK, R = (a, b) => a + (b - a) * Math.random(), art = ZFW.art;
  const SMOKE = { dirt: 'dust', wood: 'dust', stone: 'stone', metal: 'smoke', crystal: 'white', turret: 'smoke' }, GLEAM = { wood: '#f0d9a8', stone: '#dcdcd2', metal: '#dbe4e4', crystal: '#f3c6d2', turret: '#f0cf86' };
  const seen = () => ({ bits: [], marks: [], drops: null, heart: ZF.heartMax, charge: 0, boss: 0, php: [ZF.playerHp, ZF.playerHp], coins: 0, coinPop: 0, last: G.clock, dt: 0, bolt: 6, tall: [], tallT: -9 });

  /* ---------- what happened since the last picture ---------- */
  function spend(st) {
    const v = st.v; if (st.fx.length > 60) st.fx.splice(0, st.fx.length - 14); // (a long time without a picture)
    for (const e of st.fx) {
      const X = e.x * T + 15, Y = e.y * T + 15;
      if (e.k === 'break') { if (!Cam.see(X, Y, 80)) continue; ZFE.bits(X, Y, e.kind, e.dig ? 4 : e.kind === 'crystal' ? 10 : 7, e.dig ? 110 : 190); ZFE.puff(X, Y, e.dig ? 2 : 3, SMOKE[e.kind] || 'dust', e.dig ? 8 : 12); if (e.built && !e.dig) { fxShake(0.06); if (e.kind === 'metal') ZFE.sparks(X, Y, 8); if (e.kind === 'turret') ZFE.burst(X, Y, 0.45); } }
      else if (e.k === 'chip') { if (Cam.see(X, Y, 60)) ZFE.bits(X + (e.f || 0) * -12, Y, e.kind, 1, 90, -(e.f || 0), { s: 0.7 }); if (e.kind === 'metal' && Math.random() < 0.4) ZFE.sparks(X - (e.f || 0) * 14, Y, 2); }
      else if (e.k === 'place') ZFE.puff(X, Y + 13, 3, 'dust', 7, { wide: 14 });
      else if (e.k === 'land') { if (!Cam.see(X, Y, 80)) continue; ZFE.puff(X, Y + 13, 3, SMOKE[e.kind] || 'dust', 11, { wide: 16 }); ZFE.bits(X, Y + 10, e.kind, 1, 90); fxShake(0.08); }
      else if (e.k === 'fix') { ZFE.gleam(X - 6, Y - 4, 9); ZFE.gleam(X + 7, Y + 5, 7); }
      else if (e.k === 'up') { const c = GLEAM[e.kind] || '#f3e3c0'; ZFE.ring(X, Y, 30, c, 0.32, 4); ZFE.sparks(X, Y, 8, c, null, 0, 210); ZFE.gleam(X + 8, Y - 8, 13, c); }
      else if (e.k === 'chop') { ZFE.bits(e.x - (e.f || 0) * 8, e.y, 'wood', 3, 130, -(e.f || 0), { s: 0.75 }); FX.leaves(e.x, e.y - 90, 5, [ZFS.FALL[e.tree.look % 7], ZFS.FALL[(e.tree.look + 3) % 7]]); }
      else if (e.k === 'pumpkin') { ZFE.bits(e.x, e.y, 'pumpkin', 9, 260, 0, { s: 1.2 }); mark(e.x, e.y + 14, 44); }
      else if (e.k === 'slime') v.marks.push({ x: e.x, y: e.y, r: R(8, 13), t: 0, life: 9, slime: true, f: Math.random() < 0.5 ? -1 : 1 });
      else if (e.k === 'scorch') mark(e.x, e.y, 40);
      else if (e.k === 'bucket') { v.bits.push({ kind: 'bucket', v: 0, x: e.x, y: e.y, vx: Math.cos(e.a) * 170, vy: -230, rot: 0, vr: 9, s: 1, t: 0, life: 8 }); ZFE.sparks(e.x, e.y, 8, '#f3dfa8'); }
      else if (e.k === 'hit') { const strong = e.w > 1.2, bird = e.kind === 'crow' || e.kind === 'queen'; if (strong || st.air.length < 60 || Math.random() < 0.35) ZFE.nick(e.x, e.y, e.a, strong ? 1.5 : 0.95, strong ? '#e9a23c' : '#d8b98a'); if (e.kind === 'spitter') ZFE.drops(e.x, e.y, 2); else if (bird) ZFE.feathers(e.x, e.y, 1); else if (Math.random() < 0.3) ZFE.bits(e.x, e.y, 'bone', 1, 120, Math.cos(e.a), { s: 0.45, life: 3 }); if (strong && Math.random() < 0.3) FX.word('x2', e.x + R(-8, 8), e.y - 26, '#f3cf86', 15); }
      else if (e.k === 'wall') { ZFE.sparks(e.x, e.y, 3, e.kind === 'laser' ? '#a8e6ee' : '#f3cf86', e.a + 3.14, 0.9, 180); ZFE.puff(e.x, e.y, 1, 'stone', 5); }
      else if (e.k === 'muzzle') { const turret = e.id < 0; if (Cam.see(e.x, e.y, 60)) { v.flash = v.flash || []; v.flash.push({ x: e.x, y: e.y, a: e.a, kind: e.kind, t: 0, turret }); if (!turret || Math.random() < 0.4) ZFE.puff(e.x, e.y, 1, 'white', turret ? 4 : 5.5, { life: 0.45 }); if (e.kind === 'bullet' || e.kind === 'pellet') v.bits.push({ kind: 'shell', v: e.kind === 'pellet' ? 1 : 0, x: e.x - Math.cos(e.a) * 12, y: e.y, vx: -Math.cos(e.a) * R(50, 110), vy: -R(120, 200), rot: 0, vr: 14, s: 0.8, t: 0, life: 3 }); } if (!turret) { const kick = ZF.guns[G.mst.gun[e.id]].kick; if (kick > 6) { fxShake(kick * 0.008); Cam.kick(-Math.cos(e.a) * kick * 0.35, 0); } } }
      else if (e.k === 'feathers') ZFE.feathers(e.x, e.y, 9, '#d9cdb4');
      else if (e.k === 'crate') ZFE.bits(e.x || X, e.y || Y, 'wood', 8, 190);
    }
    st.fx.length = 0; if (v.flash) { for (const f of v.flash) f.t += v.dt; v.flash = v.flash.filter(f => f.t < 0.07); }
  }
  // (a second blast on the same spot renews its patch: one over the other they grew into a pitch-black hole)
  function mark(x, y, r) { const v = G.mst.v, old = v.marks.find(m => !m.slime && Math.hypot(m.x - x, m.y - y) < 36); if (old) { old.t = 0; old.r = Math.min(54, Math.max(old.r, r) + 2); return; } v.marks.push({ x, y, r, t: 0, life: 22, a: Math.random() * 6 }); if (v.marks.length > 26) v.marks.shift(); }
  // burnt patches on whatever is solid there, slime on the floor
  function drawMarks(st) {
    for (const m of st.v.marks) {
      m.t += st.v.dt; if (!Cam.see(m.x, m.y, 60)) continue; ctx.save(); ctx.globalAlpha = Math.min(1, (m.life - m.t) * 0.6);
      if (m.slime) { ctx.translate(m.x, m.y + 1); ctx.scale(m.f * m.r / 13, m.r / 13); art('splat'); }
      else { ctx.beginPath(); const c0 = Math.floor((m.x - m.r) / T), c1 = Math.floor((m.x + m.r) / T), r0 = Math.floor((m.y - m.r) / T), r1 = Math.floor((m.y + m.r) / T); for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (cellAt(x, y)) ctx.rect(x * T, y * T, T, T); ctx.clip(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.scale(m.r / 38, m.r / 38); art('scorch'); }
      ctx.restore();
    }
    st.v.marks = st.v.marks.filter(m => m.t < m.life);
  }

  /* ---------- the fort's own lights: a lantern here and there on the outside of a wall, a flag on each side's tallest tower ---------- */
  const lampPic = lit => AV.pic('fortlamp' + lit, -20, -10, 20, 30, 1.3, c => { c.scale(0.86, 0.86); AP.lantern(c, !!lit); }), arm = () => AV.pic('fortarm', -14, -8, 14, 8, 1.3, c => { AP.rod(c, [10, -1, 0, -2, -4, -2], 2, 3); AP.rod(c, [10, 5, 3, -1.4], 1.4, 4); }), put = (p, x, y, f = 1, a = 0) => { if (!p) return; ctx.save(); ctx.translate(x, y); if (f < 0) ctx.scale(-1, 1); if (a) ctx.rotate(a); ctx.drawImage(p.cv, p.x0, p.y0, p.w, p.h); ctx.restore(); };
  const HEART = [[0, 27], [-29, -3], [-29, -15], [-20, -26], [-9, -27], [0, -17], [9, -27], [20, -26], [29, -15], [29, -3]];
  function flag(X, Y, s, t) {
    const w = i => Math.sin(t * 5 - i * 0.8) * i * 0.45, col = s < 0 ? '#a8493a' : '#3f5f8a', n = 7, P = [], Q = []; for (let i = 0; i <= n; i++) { P.push([X + i * 4.6, Y - 44 + w(i)]); Q.push([X + i * 4.6, Y - 26 + w(i)]); } const L = [...P, [X + 27, Y - 35 + w(5.6)], ...Q.reverse()];
    Quill.lines(ctx, [[X, Y + 1, X, Y - 47]], 4.2, INK, { a: 0, b: 0, seed: 3 }); Quill.lines(ctx, [[X, Y + 1, X, Y - 47]], 2.2, '#8f7046', { a: 0, b: 0, seed: 3 }); ctx.fillStyle = INK; circle(X, Y - 48, 2.8); ctx.fill(); ctx.fillStyle = '#b9954e'; circle(X, Y - 48, 1.7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); L.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(24,14,18,0.26)'; for (let i = 1; i < n; i += 2) ctx.fillRect(X + i * 4.6 + Math.sin(t * 5 - i) * 1.5, Y - 60, 4.4, 60); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.translate(X + 12, Y - 35 + w(2.6)); ctx.scale(0.17, 0.17); ctx.fillStyle = '#eadfc6'; ctx.beginPath(); HEART.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.fill(); ctx.restore();
  }
  function fortLights(st, t) {
    const v = st.v, D = ZFS.dark(st), mine = (x, y) => { const c = cellAt(x, y); return c && c.by >= 0 && c.k !== 'turret'; };
    if (t - v.tallT > 0.8) { v.tallT = t; v.tall = []; v.lamps = []; for (const s of [-1, 1]) { let best = null; for (let i = 2; i < 22; i++) { const x = s < 0 ? i : CO - 1 - i, y = ZFK.topRow(x); if (mine(x, y) && y < ZF.surf[x] - 1 && (!best || y < best[1])) best = [x, y]; } if (best) v.tall.push([...best, s]); }
      for (let x = 2; x < CO - 2; x++) for (let y = 3; y < 14; y++) { if (!mine(x, y)) continue; const s = x < CO / 2 ? -1 : 1; if ((x * 5 + y * 3) % 7 === 0 && !cellAt(x - s, y) && !cellAt(x - s, y + 1)) v.lamps.push([x - s, y, s]); } if (v.lamps.length > 8) v.lamps = v.lamps.filter((q, i) => i % Math.ceil(v.lamps.length / 8) === 0); }
    for (const [x, y, s] of v.lamps || []) { if (!cellAt(x + s, y)) continue; const X = x * T + 15 + s * 5, Y = y * T + 8; put(arm(), X, Y, s); put(lampPic(D > 0.12 ? 1 : 0), X - s * 4, Y - 1.4, 1, Math.sin(t * 1.7 + x) * 0.08); if (D > 0.12) Lumen.lamp(X - s * 4, Y + 11, 120, '#ffc27a', 0.75 * D * (0.94 + 0.06 * Math.sin(t * 9 + x))); }
    for (const [x, y, s] of v.tall) if (cellAt(x, y)) flag(x * T + 15, y * T, s, t);
  }

  /* ---------- the two stalls: what you get next and its price ---------- */
  const INK = '#1f1716', coin = (c, x, y, r) => { const p = AP.arms.pic('coin'); if (p) { const k = r / 6.6; c.drawImage(p.cv, x + p.x0 * k, y + p.y0 * k, p.w * k, p.h * k); } };
  const closest = x => { const [a, b] = G.players; return !b || !b.alive || (a && a.alive && Math.abs(a.x - x) <= Math.abs(b.x - x)) ? a : b; };
  // a price on a paper tag that hangs from a string
  const tagPic = ok => AV.pic('price' + ok, -19, -13, 19, 11, 1.4, c => { const P = AP.poly(-16, -5, -12, -8, 14, -8.4, 16, 7, -14, 7.4, -17, 4); Quill.line(c, [-13, -4, -9, -12.6], 1, '#3a2c22', { a: 0, b: 0 }); Quill.form(c, P, ok ? '#a9b27c' : '#b9ab8a', { w: 1.5, ink: INK, shade: 0.25 }); Quill.fill(c, AP.disc(-13, -4, 1.2), INK); });
  // what a stall asks this hero for its next piece: { cost (0: it has nothing better), n turrets of the team, full, low (level of the weakest) }
  function offer(st, what, p) {
    if (what === 'gun') { const nx = st.gun[p.id] + 1; return { cost: nx < ZF.guns.length ? ZF.gunCost[nx] : 0 }; }
    const n = st.cell.reduce((q, c) => q + (c && c.k === 'turret' ? 1 : 0), 0) + (st.carry[0] ? 1 : 0) + (st.carry[1] ? 1 : 0), full = n >= ZF.turretMax, low = full ? st.cell.reduce((q, c) => (c && c.k === 'turret' ? Math.min(q, c.lv || 0) : q), 9) : 0;
    return { n, full, low, cost: full ? (low < ZF.turrets.length - 1 ? ZF.turrets[low + 1].cost : 0) : ZF.turretCost };
  }
  function pads(st) {
    for (const [col, what] of [[ZF.pads.guns, 'gun'], [ZF.pads.turret, 'turret']]) {
      const x = col * T + 15, y = (ZF.pads.row + 1) * T; ZFT.put(what === 'gun' ? 'gunStall' : 'workBench', x, y); const p = closest(x), o = offer(st, what, p), price = o.cost ? String(o.cost) : 'best', ok = o.cost > 0 && st.coins >= o.cost;
      if (what === 'gun') { const nx = st.gun[p.id] + 1; ctx.save(); ctx.translate(x - (nx > 0 ? 5 : 3), y - 39); ctx.scale(0.98, 0.98); art('gun', Math.min(nx, 6)); ctx.restore(); ctx.fillStyle = INK; circle(x + 13, y - 49, 3.8); ctx.fill(); ctx.fillStyle = PCOL[p.id]; circle(x + 13, y - 49, 2.7); ctx.fill(); }
      else { const { n, full, low } = o; ctx.save(); ctx.translate(x - 14, y - 51); ctx.scale(0.8, 0.8); blitSprite(ZFT.icon('turret', full ? Math.min(2, low + 1) : 0), 0, 0); ctx.restore(); text(full && low < 2 ? 'up' : n + '/' + ZF.turretMax, x + 11, y - 46, 8.5, '#f3e3c0', 'center'); }
      put(tagPic(ok ? 1 : 0), x, y - 21); if (price !== 'best') coin(ctx, x - 6, y - 21, 4.2); text(price, x + (price === 'best' ? 1 : 6), y - 20.4, 10, '#2f2118', 'center');
    }
  }

  /* ---------- the build cursor ---------- */
  const words = c => (c ? Object.entries(c).map(([k, n]) => n + ' ' + (k === 'coins' ? (n > 1 ? 'coins' : 'coin') : k)).join(', ') : '');
  function cursor(st, p) {
    if (!p.alive || st.phase === 'over' || (cpuOn(p.id) && !st.hold[p.id])) return; const h = st.hold[p.id], tg = ZFG.target(p, h && h.op); if (!tg || !tg.op || tg.op === 'buy' || tg.op === 'chop' || (tg.under && !(h && h.t > 0.1))) return;
    const idle = !h && (st.phase !== 'build' || Math.abs(p.vx) > 40 || !p.grounded || (tg.op === 'place' && ZFG.canPlace(tg.x, tg.y, ZFG.material(st, p)))); if (idle) return;
    const X = tg.x * T, Y = tg.y * T, a = h ? 1 : 0.62, col = PCOL[p.id], c = cellAt(tg.x, tg.y); ctx.save(); ctx.globalAlpha = a; let label = '';
    if (tg.op === 'place') { const m = ZFG.material(st, p), no = ZFG.canPlace(tg.x, tg.y, ZFG.material(st, p)); if (m && !no) { ctx.save(); ctx.globalAlpha = a * 0.5; blitSprite(ZFT.icon(m, m === 'turret' && st.carry[p.id] ? st.carry[p.id].lv : 0), X, Y); ctx.restore(); if (h && m !== 'turret') label = ZF.kinds[m].name + ' ' + ZF.kinds[m].hp; } }
    if (tg.op === 'fix' && c) { const up = ZFG.payCost(st, c); label = c.hp < c.max - 0.01 ? 'fix' : up ? words(up) : 'best'; if (h) { const k = c.hp / c.max; HUD.meter(X + 15, Y - 5, 26, k, k > 0.6 ? '#8fb05a' : k > 0.3 ? '#dba53d' : '#c5543f'); } }
    ctx.lineCap = 'round'; for (const [w, q] of [[4.6, 'rgba(16,14,26,0.8)'], [2.4, tg.op === 'dig' || tg.op === 'take' ? '#f3e8cf' : col]]) { ctx.strokeStyle = q; ctx.lineWidth = w; const s = 1 + Math.sin(G.clock * 6) * 1; for (const [x, y, dx, dy] of [[X - s, Y - s, 1, 1], [X + T + s, Y - s, -1, 1], [X + T + s, Y + T + s, -1, -1], [X - s, Y + T + s, 1, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * 8, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 8); ctx.stroke(); } }
    if (h && h.t < ZF.holdBuild && h.t > 0.06) { ctx.strokeStyle = '#f3e8cf'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X + 15, Y + 15, 9, -1.571, -1.571 + 6.283 * h.t / ZF.holdBuild); ctx.stroke(); }
    ctx.restore(); if (label && h) st.v.tags.push([label, X + 15, Y + T + 4]);   // (written by drawTop, over the heroes)
  }

  /* ---------- weather ---------- */
  function rain(st, dt) {
    const v = st.v, on = ZFS.stormy(st); v.wet = clamp((v.wet || 0) + (on ? dt * 0.7 : -dt * 0.5), 0, 1); if (v.wet <= 0) return;
    if (on && (v.bolt -= dt) <= 0) { v.bolt = R(4.5, 9); st.boltAt = G.clock; st.boltX = R(0.1, 0.9); Lumen.flash('#cfe0ff', 0.5); setTimeout(() => { if (G.mst === st && G.mode === 'play') Sfx.play('zombiefortThunder'); }, 350); }
    if (!v.drops) v.drops = Array.from({ length: 150 }, () => [Math.random() * W, Math.random() * H, R(0.6, 1.3)]);
    ctx.save(); ctx.strokeStyle = 'rgba(190,214,240,0.5)'; ctx.lineCap = 'round'; for (let k = 0; k < 2; k++) { ctx.lineWidth = k ? 1.6 : 0.9; ctx.beginPath(); v.drops.forEach((d, i) => { if (i / 150 > v.wet || (d[2] > 0.95) !== !!k) return; d[1] += 1150 * d[2] * dt; d[0] -= 190 * d[2] * dt; if (d[1] > H) { d[1] = -20; d[0] = Math.random() * (W + 120); } ctx.moveTo(d[0], d[1]); ctx.lineTo(d[0] + 3.6 * d[2], d[1] - 22 * d[2]); }); ctx.stroke(); } ctx.restore();
    const V = Cam.view(); for (let i = 0; i < 3 * v.wet; i++) { const x = V.x + Math.random() * V.w, c = clamp(Math.floor(x / T), 0, CO - 1), y = ZFK.topRow(c) * T; if (Math.random() < 0.3) ZFE.drops(x, y, 1, '#b9cbd6', 70); }
  }
  function bolt(st) { // lightning far behind the farm (drawn by ZFS between the sky and the hills, with the plain ctx: ink along it would make it black)
    const k = G.clock - (st.boltAt || -9); if (k > 0.34 || !st.boltX) return; ctx.save(); ctx.globalAlpha = k < 0.08 ? 1 : k < 0.14 ? 0.3 : (0.34 - k) * 4; let x = st.boltX * W, y = -10; const P = [x, y], B = [], D = Brush.rng(Math.floor(st.boltX * 900)); for (let i = 1; i < 12; i++) { x += D(-30, 30); y += D(17, 30); P.push(x, y); if (i % 4 === 2) { const q = [x, y]; let a = x, b = y; const s = D() < 0.5 ? -1 : 1; for (let j = 0; j < 4; j++) { a += s * D(8, 22); b += D(10, 24); q.push(a, b); } B.push(q); } }
    for (const [w, c] of [[10, 'rgba(120,150,210,0.4)'], [5.6, '#c4d5ee'], [2.8, '#ffffff']]) { Quill.lines(ctx, [P], w, c, { a: 0, b: 0.6, wob: 0, seed: 2 }); Quill.lines(ctx, B, w * 0.6, c, { a: 0, b: 0.9, wob: 0, seed: 3 }); } ctx.restore();
  }

  /* ---------- HUD ---------- */
  const bar = (x, y, w, h, k, col, back, ghost) => { ctx.fillStyle = 'rgba(12,12,20,0.86)'; rr(x - 2, y - 2, w + 4, h + 4, h / 2 + 2); ctx.fill(); ctx.fillStyle = back || 'rgba(255,255,255,0.12)'; rr(x, y, w, h, h / 2); ctx.fill(); if (ghost > k + 0.004) { ctx.fillStyle = 'rgba(255,240,220,0.85)'; rr(x, y, Math.max(h, w * ghost), h, h / 2); ctx.fill(); } if (k > 0.003) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, Brush.lite(col, 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, Brush.dark(col, 0.22)); ctx.fillStyle = g; rr(x, y, Math.max(h, w * k), h, h / 2); ctx.fill(); } };
  const heartPic = () => artSprite('zfheart0', 72, 66, 36, 33, AP.pen(c => AP.heartStone(c, 0)), 1.5), heartIcon = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s / 60, s / 60); blitSprite(heartPic(), 0, 0); ctx.restore(); };
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // a little window on the sky: sun and moon go over it
  const orb = sun => AV.pic('dial' + sun, -12, -12, 12, 12, 2, c => { if (sun) { const L = []; for (let i = 0; i < 12; i++) { const a = i * 0.5236; L.push([Math.cos(a) * 7.4, Math.sin(a) * 7.4, Math.cos(a) * 10.6, Math.sin(a) * 10.6]); } Quill.lines(c, L, 1.7, '#e0a63c', { a: 0.1, b: 0.5 }); Quill.form(c, AP.disc(0, 0, 6), '#e6b04a', { w: 1.2, ink: '#6b421a', shade: 0.35 }); } else { const P = AP.soft(-3, -7, 3, -7.4, 7.4, -2, 7, 4, 2, 7.6, -4, 6.4, 1, 4, 3, 0, 1, -4); Quill.form(c, P, '#d9d6c4', { w: 1.2, ink: '#3c3b48', shade: 0.35 }); } });
  function dial(st, x, y, r) {
    const h = (((st.hour || 0) % 6) + 6) % 6, D = ZFS.dark(st), K = ZFS.look(st); ctx.save(); ctx.fillStyle = 'rgba(16,12,14,0.92)'; circle(x, y, r + 2.6); ctx.fill(); circle(x, y, r); ctx.clip(); const g = ctx.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, K.sky[0]); g.addColorStop(1, K.sky[2]); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const go = (q, sun) => { const u = -1.571 + q * 3.1416; put(orb(sun ? 1 : 0), x + Math.sin(u) * r * 0.62, y + 4 - Math.cos(u) * r * 0.66); };
    if (h < 2.6) go(0.45 + h / 2.6 * 0.6, true); else if (h < 3.7) go(0.5, false); else go((h - 3.7) / 2.3 * 0.45, true); ctx.fillStyle = D > 0.5 ? '#231f1c' : '#6f6a3e'; ctx.beginPath(); ctx.ellipse(x, y + r * 1.2, r * 1.3, r * 0.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = D > 0.5 ? '#14110f' : '#4a3328'; ctx.beginPath(); ctx.moveTo(x - 6, y + r * 0.72); ctx.lineTo(x - 6, y + r * 0.42); ctx.lineTo(x - 1.5, y + r * 0.2); ctx.lineTo(x + 3, y + r * 0.42); ctx.lineTo(x + 3, y + r * 0.72); ctx.fill(); ctx.restore();
  }
  function topBar(st, v) {
    const cx = W / 2, wave = st.phase === 'wave', left = st.queue.length + st.zs.filter(z => z.hp > 0).length, w = 268, x = cx - w / 2, urgent = !wave && st.phase === 'build' && st.buildT < 10; pill(cx, 8, w, 46, 'center'); dial(st, x + 25, 31, 18);
    if (st.phase === 'over') text('The heart fell', cx + 20, 31, 18, C.paper, 'center');
    else if (wave) { text('Wave ' + st.wave, x + 52, 23, 18, C.paper); bar(x + 53, 37, 118, 6, 1 - left / Math.max(1, st.waveTotal), '#9aae62'); { const p = AP.dead.part('head', ZFC.LOOK[3]), j = AP.dead.part('jaw', ZFC.LOOK[3]); ctx.save(); ctx.translate(x + w - 66, 43); ctx.scale(1.7, 1.7); if (p && j) { ctx.drawImage(j.cv, 0.25 + j.x0, -3 + j.y0, j.w, j.h); ctx.drawImage(p.cv, p.x0, p.y0, p.w, p.h); } } ctx.restore(); text(String(left), x + w - 20, 31, 22, '#ffd98a', 'right'); }
    else { const p = urgent && Math.sin(G.clock * 12) > 0; text(st.wave === 1 ? 'Build your fort' : 'Wave ' + st.wave + ' is next', x + 52, 23, 15, C.paper); text('dark in', x + 52, 40, 11, 'rgba(255,246,228,0.75)'); text(mmss(st.buildT), x + w - 18, 31, p ? 26 : 24, urgent ? '#ff9a7a' : '#ffd98a', 'right'); }
    // the heart: health, and the blast filling below it
    const hy = 62, k = st.heart / ZF.heartMax, need = ZFG.blastNeed(st), full = st.charge >= need && wave, hw = 230; v.heart += (st.heart - v.heart) * Math.min(1, v.dt * 2.2); v.charge += (st.charge / need - v.charge) * Math.min(1, v.dt * 6); const sh = st.heartFlash > 0 ? Math.sin(G.clock * 60) * 2 : 0, low = k < 0.4 && Math.sin(G.clock * 7) > 0;
    bar(cx - hw / 2 + 12 + sh, hy, hw - 12, 11, k, low ? '#d98a5a' : '#c2577a', null, v.heart / ZF.heartMax); bar(cx - hw / 2 + 20 + sh, hy + 14, hw - 36, 4, Math.min(1, v.charge), full ? '#f0cf86' : '#d18a4e'); heartIcon(cx - hw / 2 + 6 + sh, hy + 7, 30 + (full ? Math.sin(G.clock * 8) * 2 : 0)); { const n = String(Math.ceil(st.heart)), at = Math.max(cx - hw / 2 + 48, cx - hw / 2 + 12 + (hw - 12) * k - 5); text(n, at + sh, hy + 6, 11, '#fff6ee', 'right'); }
  }
  function stock(st, v) { // coins and materials, top right, clear of the menu button
    const L = [['coins', st.coins], ['dirt', st.res.dirt], ['wood', st.res.wood], ['stone', st.res.stone], ['metal', st.res.iron]], g = 46, big = st.coins > 999 ? 9 : 0, w = L.length * g + 10 + big, x0 = W - HUD.right - w - 4, y = 8; if (st.coins !== v.coins) { if (st.coins > v.coins) v.coinPop = 1; v.coins = st.coins; } v.coinPop = Math.max(0, v.coinPop - v.dt * 4);
    pill(x0, y, w, 26, 'left'); L.forEach(([k, n], i) => { const x = x0 + 17 + i * g + (i ? big : 0); if (k === 'coins') coin(ctx, x, y + 13, 7 + v.coinPop * 2.4); else if (k === 'metal') { ctx.save(); ctx.translate(x, y + 13); ctx.scale(0.86, 0.86); art('ingot'); ctx.restore(); } else { ctx.save(); ctx.translate(x - 7, y + 6); ctx.scale(0.47, 0.47); blitSprite(ZFT.icon(k), 0, 0); ctx.restore(); } text(String(n), x + 11, y + 13.6, 14, n ? C.paper : 'rgba(255,246,228,0.45)'); });
  }
  function cards(st, v) { // each hero: gun, health; a brush stroke of their colour under the name
    for (const p of G.players) {
      const k = p.id, w = 156, x = k ? W - w - 10 : 10, y = H - 46, hp = st.php[k] / ZF.playerHp, name = ZF.guns[st.gun[k]].name; v.php[k] += (st.php[k] - v.php[k]) * Math.min(1, v.dt * 3); ctx.save(); if (st.hurtFlash[k] > 0) ctx.translate(Math.sin(G.clock * 70) * 3, 0); pill(x, y, w, 38, 'left');
      Quill.lines(ctx, [[k ? x + w - 5 : x + 5, y + 5, k ? x + w - 4.4 : x + 4.4, y + 33]], 5.4, PCOL[k], { a: 0.06, b: 0.1, seed: k + 3 }); ctx.save(); ctx.translate(x + 27, y + 22); ctx.scale(0.96, 0.96); ctx.translate(st.gun[k] === 0 ? -5 : -4, 0); art('gun', st.gun[k]); ctx.restore();
      ctx.font = '11.5px "Lilita One", sans-serif'; const tw = ctx.measureText(name).width; text(name, x + 63, y + 13, tw > 82 ? 11.5 * 82 / tw : 11.5, C.paper); if (p.alive) bar(x + 64, y + 22, 78, 7, hp, hp > 0.5 ? '#8fb05a' : hp > 0.25 ? '#dba53d' : '#c5543f', null, v.php[k] / ZF.playerHp); else text('back in ' + Math.max(1, Math.ceil(p.respawnT)), x + 63, y + 27, 12, '#e8a890'); ctx.restore();
    }
  }
  function tiers(st) { // how strong each block is, in build time
    const L = ['dirt', 'wood', 'stone', 'metal', 'crystal'], g = 84, w = L.length * g + 4, x0 = W / 2 - w / 2, y = H - 40; pill(W / 2, y, w, 32, 'center'); L.forEach((k, i) => { const x = x0 + 14 + i * g; ctx.save(); ctx.translate(x, y + 5); ctx.scale(0.74, 0.74); blitSprite(ZFT.icon(k), 0, 0); ctx.restore(); text(ZF.kinds[k].name, x + 27, y + 11, 10.5, C.paper); shield(x + 32, y + 22, 4.6); text(String(ZF.kinds[k].hp), x + 40, y + 22.6, 11.5, '#ffd98a'); if (i < L.length - 1) { ctx.fillStyle = 'rgba(255,246,228,0.5)'; ctx.beginPath(); ctx.moveTo(x + g - 12, y + 11); ctx.lineTo(x + g - 6, y + 16); ctx.lineTo(x + g - 12, y + 21); ctx.fill(); } });
  }
  const shield = (x, y, r) => { ctx.fillStyle = '#a9b0ae'; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y - r * 0.6); ctx.quadraticCurveTo(x + r, y + r * 0.6, x, y + r * 1.1); ctx.quadraticCurveTo(x - r, y + r * 0.6, x - r, y - r * 0.6); ctx.closePath(); ctx.fill(); };
  function boss(st) { const L = st.zs.filter(z => z.boss && z.hp > 0); L.slice(0, 2).forEach((z, i) => { const n = L.length, w = n > 1 ? 210 : 330, x = W / 2 + (n > 1 ? (i ? 8 : -218) : -165), y = H - 34; text(ZF.zombies[z.kind].boss, x + w / 2, y - 12, 16, '#ffe2cc', 'center'); bar(x, y, w, 12, clamp(z.hp / z.max, 0, 1), '#a8493a'); }); }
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
    if (st.idle) { const y = st.phase === 'wave' && st.card ? 262 : 210; pill(W / 2, y, 330, 40, 'center'); text('The zombies wait. Press any key', W / 2, y + 21, 18, '#ffd98a', 'center'); }
    if (st.phase === 'over' && st.overT > 2.8) { const e = Math.min(1, (st.overT - 2.8) * 2), n = st.stats.waves; ctx.save(); ctx.globalAlpha = e; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(20,16,34,0)'); g.addColorStop(0.3, 'rgba(20,16,34,0.7)'); g.addColorStop(0.7, 'rgba(20,16,34,0.7)'); g.addColorStop(1, 'rgba(20,16,34,0)'); ctx.fillStyle = g; ctx.fillRect(0, 170, W, 96); text('You held ' + n + ' wave' + (n === 1 ? '' : 's'), W / 2, 206, 38, '#fff4dc', 'center'); text(st.newBest ? 'New best!' : 'Best ' + st.best, W / 2, 242, 18, '#ffd98a', 'center'); ctx.restore(); }
  }
  function edges(st) { // trouble outside the picture
    if (st.phase !== 'wave') return; const V = Cam.view(), n = [0, 0]; for (const z of st.zs) if (z.hp > 0 && !z.hid) { if (z.px < V.x - 8) n[0]++; else if (z.px > V.x + V.w + 8) n[1]++; }
    const c = st.crates.find(q => !q.air), cy = c ? clamp(Cam.sy(c.y - 40), 80, H - 66) : -99, cs = c ? Cam.sx(c.x) < 24 ? 0 : Cam.sx(c.x) > W - 24 ? 1 : -1 : -1;   // (the arrow to a crate may stand at the same edge)
    for (const s of [0, 1]) if (n[s]) { const x = s ? W - 28 : 28, y = cs === s && Math.abs(cy - 250) < 40 ? cy - 42 : 250, q = Math.sin(G.clock * 6) * 2 * (s ? 1 : -1); ctx.save(); ctx.fillStyle = 'rgba(20,10,16,0.8)'; circle(x, y, 17); ctx.fill(); ctx.strokeStyle = '#ff7a5a'; ctx.lineWidth = 2.4; circle(x, y, 17); ctx.stroke(); ctx.fillStyle = '#ff7a5a'; ctx.beginPath(); const e = s ? 1 : -1; ctx.moveTo(x + e * 25 + q, y); ctx.lineTo(x + e * 19 + q, y - 6); ctx.lineTo(x + e * 19 + q, y + 6); ctx.fill(); text(String(n[s]), x, y + 1, 16, '#ffe2cc', 'center'); ctx.restore(); }
  }
  // what to press, over a hero's head, until each has done it once
  function prompts(st) {
    if (st.phase === 'over' || st.idle) return; const card = st.phase === 'wave' && st.card && st.card.t < 3.9;
    for (const p of G.players) {
      if (!p.alive || cpuOn(p.id) || st.say[p.id]) continue; if (card && Cam.sy(p.y) > 120 && Cam.sy(p.y) < 320) continue;   // (the wave's card is up there: hints wait)
      const k = p.id, d = st.did[k], h = st.hold[k], cx = p.x + p.w / 2, col = Math.floor(cx / T), feet = Math.floor((p.y + p.h - 1) / T), pad = feet === ZF.pads.row && p.grounded, over = { at: [col * T + 15, ZF.pads.row * T - 34], flip: T + 34 },
        // (a tag never lies on the bars at the top: up on a tower it goes under the hero)
        top = Math.abs(Cam.sx(cx) - W / 2) > 300 ? 44 : st.bonus ? 190 : st.phase === 'build' ? 126 : 86, tip = (what, s, o) => HUD.prompt(k, what, s, Object.assign({ flip: p.h, top }, o));
      // (shut in with the heart is a shelter, not a trap: there it shows only to somebody who pushes against the wall)
      { const v = st.v, shut = ZFG.shutIn(p), push = p.grounded && (p.input.left || p.input.right) && Math.abs(p.vx) < 12; v.push = v.push || [0, 0]; v.push[k] = shut ? push ? v.push[k] + v.dt : v.push[k] > 0.5 ? Math.min(3, v.push[k] - v.dt * 0.4) : 0 : 0;
        if (shut && p.grounded && !(h && h.op) && (!d.out || ZFG.room(p).length < 14) && (v.push[k] > 0.5 || !ZFG.withHeart(p)) && ZFG.wayOut(p)) { tip(['down', 'act'], 'hold to break out'); continue; } }
      // a while under the earth, with nothing but ground overhead: there is a way up
      { const v = st.v, over = [1, 2, 3].map(i => ZFK.cellAt(col, feet - i)).find(Boolean), low = feet > ZF.ground && ZFK.natural(over); v.deep = v.deep || [0, 0]; v.deep[k] = low ? v.deep[k] + v.dt : 0; if (v.deep[k] > 5 && !d.up && p.grounded && !(h && h.op)) { tip(['jump', 'act'], 'hold to dig up'); continue; } }
      if (st.phase === 'wave' && !d.tap && st.zs.length && !h) { tip('act', 'tap to shoot'); continue; }
      if (st.carry[k]) { const tg = !d.setT && ZFG.target(p, h && h.op); if (tg && tg.op === 'place' && !ZFG.canPlace(tg.x, tg.y, 'turret')) tip('act', 'hold to set it up'); continue; } // (only where it can stand)
      if (pad && (col === ZF.pads.guns || col === ZF.pads.turret)) { // (only when there are coins for it. What it costs hangs on the stall)
        const { cost } = offer(st, col === ZF.pads.guns ? 'gun' : 'turret', p); if (cost && st.coins >= cost && !(h && h.done)) tip(['down', 'act'], 'buy', over); if (cost || !(h && h.op)) continue;
      }
      if (pad && Math.abs(cx - HX) < 44) { if (st.phase === 'wave' && st.charge >= ZFG.blastNeed(st)) { tip(['down', 'act'], 'heart blast!'); continue; } if (st.heart < ZF.heartMax - 15 && st.coins >= ZF.repairCost) { tip(['down', 'act'], 'heal ' + ZF.repairCost); continue; } }
      const tg = ZFG.target(p, h && h.op); if (!tg) continue;
      if (tg.op === 'chop' && (d.n_chop || 0) < 1 && st.phase === 'build') tip('act', 'hold to chop');
      else if (st.phase === 'build' && d.chop && !d.place && tg.op === 'place') tip('act', 'hold to build');
      else if (st.phase === 'build' && d.place && !d.fix && tg.op === 'fix' && h === null) tip('act', 'hold to upgrade');
      else if (st.phase === 'build' && d.place && !d.dig && st.playT > 20 && Math.abs(p.vx) < 30 && p.grounded && !h && !pad) tip(['down', 'act'], 'hold to dig');
      if (d.chop) d.n_chop = 1;
    }
    if (st.phase === 'wave' && st.charge >= ZFG.blastNeed(st) && !(st.card && st.card.t < 4) && !G.players.some(p => p.alive && Math.abs(p.x + 11 - HX) < 60)) HUD.point(HX, HY - 84, { col: '#ffe08a', text: 'blast ready' });
    for (const c of st.crates) if (!c.air) { HUD.point(c.x, c.y - 40, { col: '#ffd36b', foot: 66, top: Math.abs(Cam.sx(c.x) - W / 2) > 190 ? 0 : st.bonus ? 180 : st.phase === 'build' ? 126 : 86 }); break; }
  }

  /* ---------- the picture ---------- */
  function draw(st, t) {
    const V = Cam.view(), v = st.v || (st.v = seen()); v.dt = clamp(t - v.last, 0, 0.1); v.last = t; spend(st); ZFE.tick(st, v.dt); const D = ZFS.dark(st);
    ZFT.trees(st, t); fortLights(st, t); ZFT.draw(st, V); drawMarks(st); ZFT.live(st, V, t); for (const f of st.falls || []) ZFT.drawPiece(f.L, f.dy); ZFT.hollows(st, t);
    for (const b of st.chests) { ZFT.put(b.open ? 'chest1' : 'chest0', b.x * T + 15, (b.y + 1) * T); if (!b.open && Math.random() < 0.02) ZFE.gleam(b.x * T + 15 + R(-12, 12), b.y * T + R(6, 24), 8); if (!b.open) Lumen.lamp(b.x * T + 15, b.y * T + 14, 70, '#ffd98a', 0.5); }
    pads(st); ZFT.heart(st, t); ZFS.lights(st); if (D > 0.12 && !(st.phase === 'over' && st.burstDone)) Lumen.lamp(HX, HY - 40, 210 + 14 * Math.sin(t * 3), '#ff9fae', 0.7 * D);
    ZFE.drawBits(st); ZFW.sky(st, t); for (const z of st.zs) if (z.hp > 0 && Cam.see(z.px, z.py - 30, 130)) { if (!z.hid && z.kind !== 'worm') { ctx.fillStyle = 'rgba(24,14,16,0.28)'; const gy = z.kind === 'crow' || z.kind === 'queen' ? ZFK.topRow(ZFZ.col(z.px)) * T : z.py; if (gy - z.py < 160) { ctx.beginPath(); ctx.ellipse(z.px, gy + 1, ZFZ.SIZE[z.kind][0] * 0.62, 3, 0, 0, 6.3); ctx.fill(); } } ZFC.draw(z, t); }
    st.ghosts = st.ghosts.filter(g => ZFC.ghost(g, v.dt)); v.tags = []; for (const p of G.players) { cursor(st, p); ZFW.hands(st, p); if (p.alive && D > 0.12) Lumen.lamp(p.x + 11, p.y + 8, 135, '#ffe2b8', 0.62 * D); }
    prompts(st);
  }
  // the heart strikes back: a wave of rose light, laid down in strokes
  function blastRing(b) {
    const k = clamp(1 - b.r / (b.last ? ZF.W : ZF.blast.r), 0, 1), cx = HX, cy = HY - ZFT.HR; for (const [q, w, col] of [[0.985, 15, 'rgba(70,24,44,0.4)'], [1, 9, '#c2577a'], [1.005, 4, '#f3c6d2'], [0.9, 5, 'rgba(226,140,160,0.65)'], [0.8, 3, 'rgba(226,140,160,0.4)']]) { const L = [], r = Math.max(4, b.r * q), n = 14; for (let i = 0; i < n; i++) { const a0 = i / n * 6.283 + q * 9, S = []; for (let j = 0; j <= 5; j++) { const a = a0 + j / 5 * 0.4; S.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } L.push(S); } Quill.lines(ctx, L, w * (0.35 + k * 0.9), col, { a: 0.35, b: 0.35, wob: 0.4, seed: 5 }); }
    Lumen.lamp(cx, cy, 200 + b.r * 0.6, '#ff9ab0', 1.1 * k + 0.2);
  }
  // all that flashes, flies and glows
  function bright(st, t) {
    const v = st.v;
    for (const f of v.flash || []) { if (f.turret) ZFW.flare(f.x, f.y, f.a, 'turret', 1 - f.t / 0.07); if (f.t <= v.dt * 1.5) Lumen.lamp(f.x, f.y, f.turret ? 110 : 190, f.kind === 'laser' ? '#7ef0ff' : f.kind === 'storm' ? '#a8c8ff' : '#ffd08a', f.turret ? 0.7 : 1.15); }
    ZFW.shots(st, t);
    ZFE.draw(st);
    // what kept the fallen on their feet goes home to the heart
    for (const s of st.sparks) { s.t += v.dt; if (s.t < 0) continue; const u = Math.min(1, s.t / 0.95), e = u * u, x = (s.x + s.vx * s.t) * (1 - e) + HX * e, y = (s.y + s.vy * s.t * (1 - u)) * (1 - e) + (HY - ZFT.HR) * e; if (s.X !== undefined) ZFE.streak(x, y, x - s.X, y - s.Y, 16, 3, 'rgba(226,140,160,0.6)'); s.X = x; s.Y = y; ctx.save(); ctx.translate(x, y); ctx.rotate(s.t * 5 + s.vx); ctx.scale(0.62, 0.62); art('shard'); ctx.restore(); if (u >= 1) { s.done = true; ZFE.ring(HX, HY - ZFT.HR, 30, '#eba9b8', 0.22, 2.4); } } st.sparks = st.sparks.filter(s => !s.done);
    if (st.blast) blastRing(st.blast);
  }
  function drawTop(st, t) {
    const v = st.v, V = Cam.view(), inside = (x, w) => clamp(x, V.x + w / 2 + 5, V.x + V.w - w / 2 - 5); if (!v) return; for (const p of G.players) ZFW.held(st, p, t);
    Quill.bare(() => bright(st, t)); // (with the plain ctx: shots, sparks, rings and lightning bring what ink they need. The pen's lines round such thin things would turn them black)
    for (const q of st.pops) { const u = q.t; if (!Cam.see(q.x, q.y, 40)) continue; ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 3); const y = q.y - 26 * (1 - Math.pow(1 - u, 2)); if (q.what && q.what !== 'coins') { ctx.save(); ctx.translate(q.x - 20, y - 8); ctx.scale(0.5, 0.5); blitSprite(ZFT.icon(q.what === 'iron' ? 'metal' : q.what), 0, 0); ctx.restore(); } else coin(ctx, q.x - 12, y, 6); ctx.lineJoin = 'round'; ctx.font = '15px "Lilita One", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(28,20,18,0.88)'; ctx.strokeText(q.s, q.x - 2, y); text(q.s, q.x - 2, y, 15, '#f3e0b0'); ctx.restore(); }
    for (const [s, X, y] of v.tags) { ctx.save(); ctx.font = '11px "Lilita One", sans-serif'; const w = ctx.measureText(s).width + 16, x = inside(X, w); pill(x, y, w, 17, 'center'); text(s, x, y + 9, 11, '#fff6e0', 'center'); ctx.restore(); }
    for (const p of G.players) { const b = st.say[p.id]; if (!b || !p.alive) continue; ctx.save(); ctx.font = '12.5px "Lilita One", sans-serif'; const w = ctx.measureText(b.s).width + 18, y = p.y - 40 - (st.carry[p.id] ? 22 : 0), x = inside(p.x + 11, w); ctx.globalAlpha = Math.min(1, (1.6 - b.t) * 4, b.t * 12); pill(x, y, w, 21, 'center'); text(b.s, x, y + 11, 12.5, '#ffe2cc', 'center'); ctx.restore(); }
  }
  function hud(st) { const v = st.v; if (!v) return; rain(st, v.dt); edges(st); topBar(st, v); stock(st, v); cards(st, v); const wave = st.phase === 'wave'; if (wave) boss(st); else if (st.phase === 'build') tiers(st); waveCard(st); lines(st); }
  const later = () => { lampPic(0); lampPic(1); arm(); tagPic(0); tagPic(1); orb(0); orb(1); heartPic(); };
  return { draw, drawTop, hud, coin, seen, later, prompts, bolt };
})();

Object.assign(MODES.zombiefort, {
  backdrop() { const st = G.mst; if (!st.cell) return false; const c = G.clock; ZFS.hour(st, clamp(c - (st.hourAt === undefined ? c : st.hourAt), 0, 0.1)); st.hourAt = c; return ZFS.backdrop(st); },
  draw() { if (G.mst.cell) ZFD.draw(G.mst, G.clock); },
  // what is only wanted later in the game, named for the painters while the level opens
  pictures() { AV.all(); ZFT.later(); ZFC.later(); AP.arms.later(); ZFE.later(); ZFD.later(); },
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
