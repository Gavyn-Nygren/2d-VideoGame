/* Pip & Bo - Level 37-4 Grand Joust (versus, best of 5, World 37 Medieval Tournament). Rebuilt Dec 2026.

   ===== mode 'grandjoust' =====
   The final of the tournament, Pip against Bo. Both horses gallop at each other by themselves; the picture is split along a slanted
   line and the two halves become one as the riders meet. Every round is ridden in a place of its own (TOURNEY.lists.places), with
   its own rule (RULES).
     A PASS (about 4 s, then 1.4 s until the next one): both ride. Three rings hang over each lane, both riders get the same heights:
       every ring caught with the point makes the lance burn, two or more make the hit one harder.
     UP / DOWN    the lance: r.aim = the height above the other rider's ground where the point will arrive (px)
     FORWARD (Pip right, Bo left)  gallop: one harder, but the point swings      BACK  rein in: slow and steady
     ACTION       the shield, up or down. It covers the helm or the chest, never both; it moves in S.swap s, then rests S.swapCd
     THE HIT      where the point arrives: helm (Z.mid..Z.top) 3, chest (Z.low..Z.mid) 2, a shield in the way 0, else a miss.
                  A shield breaks after S.shHp blocks and is new in the next pass but one
     BOTH ON THE SHIELDS   the lances lock, the horses rise: tap the action, the stronger pushes the other (2)
     Balance S.hp. At 0 the rider flies off, each place with a landing of its own, and the other one has the round. Both at once:
     whoever kept more; level = a tied round.
   A round behind: a golden horseshoe, S.gold more balance. Sudden death: one hit.
   MODES.grandjoust.plan(st, id) is what the brain may know (js/cpu/levels/world37/grand-joust.js): only what is on the screen. */
'use strict';

(() => {
  const K = TOURNEY, TAU = Math.PI * 2, A = () => K.art, Q = () => K.ride, J = () => K.joust;
  const S = { hp: 8, gold: 2, shHp: 2, canter: 430, gallop: 560, rein: 330, len: 250, meet: 292, aimV: 200, swap: 0.15, swapCd: 0.55, wob: [3, 9, 21], lanes: 4000, over: 1.05, wipe: 0.5, slow: 0.4, lockT: 1.9, push: 0.105, dbl: 6 };
  const Z = { low: 88, mid: 141, top: 200, hi: 169, lo: 115 }, HS = 1.3, GYS = [468, 436], D0 = [32, -32], L01 = v => clamp(v, 0, 1), ease = v => v * v * (3 - 2 * v), rnd = (a, b) => a + Math.random() * (b - a);
  const RULES = [
    { title: 'The Summer Yard', sub: 'Hit where the shield is not' },
    { title: 'The Long Bridge', sub: 'Gusts of wind throw the lances', wind: true },
    { title: 'The Frozen Lake', sub: 'Faster every time, and shields break at once', ice: true },
    { title: 'The Lantern Wood', sub: 'In the mist you see the shield late', fog: true },
    { title: 'The Storm Castle', sub: 'Lightning in the lances: it all counts double', storm: true },
  ];
  const COATS = [{ coat: '#c07a42', mane: '#4a2418', sock: '#fbf0e0', blaze: '#fbf0e0', cloth: ['#f0702e', '#ffd26a'], plume: '#f0702e', rein: '#7a3420' }, { coat: '#eceaf2', mane: '#7f88a8', sock: '#c8cce0', cloth: ['#2f6fd8', '#dcecff'], plume: '#2f6fd8', rein: '#2a3a6a' }];
  const FLAG = 700; // (in the mist: how near the riders are when the shields come out of it)
  const play = (n, ...a) => Sfx.play('grandjoust' + n, ...a);

  /* ---------- a round ---------- */
  function newRound(st, n, info) {
    const w = info.wins || [0, 0]; st.round = n; st.sd = !!info.suddenDeath; st.k = Math.min(n - 1, 4); st.rule = RULES[st.k]; st.pass = 0; st.phase = 'ready'; st.t = 0; st.win = -1; st.said = false; st.bits = []; st.gust = null; st.flash = 0; st.ko = null; st.wipeT = 0; st.split = 1; st.hush = st.swung = false; G.slow = 1; K.fx(st);
    st.r = [0, 1].map(id => { const gold = !st.sd && !st.noHelp && w[1 - id] - w[id] >= 1, max = S.hp + (gold ? S.gold : 0); return { id, dir: id ? -1 : 1, gy: GYS[id], gold, max, hp: st.sd ? 1 : max, shown: 1, lean: 0, shHp: st.rule.ice ? 1 : S.shHp, noSh: 0 }; }); line(st, true); st.cam = undefined; Lens.free = true; Lens.cut(1.28, 480, 300); HUD.chapter(st.sd ? 'Sudden death' : st.rule.title, st.sd ? 'The first hit wins' : st.rule.sub);
  }
  // back to the two ends
  function line(st, first) {
    for (const r of st.r) {
      if (r.noSh > 0 && --r.noSh === 0) r.shHp = st.rule.ice ? 1 : S.shHp;
      Object.assign(r, { x: r.id ? S.lanes : 0, v: first ? 0 : 300, aim: Z.mid, av: 0, wobT: rnd(0, 6), sh: 0, shK: 0, cd: 0, val: 0, ph: rnd(0, 6), broke: 0, amp: S.wob[1], hit: null, off: null, hurtT: 0, helmOff: false, prev: {}, caught: 0, hop: 0 });
    }
    const hs = [0, 1, 2].map(() => rnd(98, 192)); st.rings = []; for (const r of st.r) hs.forEach((h, i) => st.rings.push({ id: r.id, x: r.x + r.dir * (640 + i * 390), h, done: 0 }));
    if (st.rule.wind) st.gust = { at: rnd(1150, 1750), dir: Math.random() < 0.5 ? 1 : -1, t: 0, on: false, done: false };
  }
  const slowAt = g => (g < 800 ? K.lerp(S.slow, 1, L01((g - 640) / 160)) : 1);
  const gap = st => st.r[1].x - st.r[0].x, foe = (st, r) => st.r[1 - r.id], word = (st, r, x, y, s, col = '#ffe9a0', size = 22) => fx(st, r, x, y, (X, Y) => FX.word(s, X, Y, col, size));
  const fx = (st, r, x, y, fn) => { st.camX = r && st.cams ? st.cams[r.id] : st.camX; if (!G.manual || G.mode === 'play') fn(Lens.sx(x - st.camX), Lens.sy(y - st.camY)); };
  const wobble = r => Math.sin(r.wobT) * r.amp + Math.sin(r.wobT * 0.43 + 1) * r.amp * 0.4, point = r => r.aim + (r.amp ? wobble(r) : 0);
  // hand, angle and point of the lance
  const hand = r => [r.x + r.dir * 16, r.gy - 128], angle = r => Math.asin(clamp((point(r) - 128 + D0[r.id]) / S.len, -0.8, 0.8)), tipOf = r => { const [x, y] = hand(r), a = angle(r); return [x + r.dir * Math.cos(a) * S.len, y - Math.sin(a) * S.len]; };
  const covers = (r, z) => r.shHp > 0 && !r.noSh && (z === 'helm' ? r.shK > 0.55 : z === 'chest' ? r.shK < 0.45 : false), zoneOf = h => (h > Z.top || h < Z.low ? 'miss' : h >= Z.mid ? 'helm' : 'chest');

  /* ---------- the tick ---------- */
  function tick(st, dt, live) {
    if (!st.r) return; st.clock += dt; st.t += dt; K.tickFx(st, dt); if (st.flash > 0) st.flash -= dt; if (st.wipeT > 0) st.wipeT -= dt; bits(st, dt); if (st.rule.storm) { st.boltT = (st.boltT || 2) - dt; if (st.boltT <= 0) { st.boltT = rnd(2.6, 6); st.flash = 0.34; st.boltX = rnd(120, 840); play('Thunder'); } }
    for (const r of st.r) { const p = G.players[r.id]; r.shown += (Math.max(0, r.hp) / r.max - r.shown) * Math.min(1, dt * 5); r.lean += ((1 - Math.max(0, r.hp) / r.max) * -0.16 - r.lean) * Math.min(1, dt * 5); if (r.hurtT > 0) r.hurtT -= dt; r.hop *= Math.exp(-dt * 6); r.ph += dt * (3 + (r.v || 0) * 0.026); if (!live) { p.pendingAct = p.pendingJump = false; } }
    if (st.phase === 'ready' && live) { st.phase = 'charge'; st.t = 0; st.pass = 1; for (const r of st.r) r.v = 240; Sfx.play('tourneyWhinny'); }
    if (st.phase === 'charge' && live) charge(st, dt); else if (st.phase === 'lock' && live) lock(st, dt); else if (st.phase === 'over') over(st, dt); else if (st.phase === 'ko') ko(st, dt, live);
    for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; } frame(st, dt); mirror(st);
  }
  function mirror(st) { for (const r of st.r) { const p = G.players[r.id]; p.x = Lens.sx((r.off ? r.off.x : r.x) - st.cams[r.id]) - PW / 2; p.y = Lens.sy((r.off ? r.off.y : r.gy - 104) - st.camY) - PH; p.vx = p.vy = 0; } }
  function steer(st, r, dt) {
    const i = G.players[r.id].input, up = i.up || i.jump, on = !!i.act, hit = on && !r.prev.act; r.prev.act = on; const fwd = r.id ? i.left : i.right, back = r.id ? i.right : i.left;
    r.gal = fwd && !back; r.rein = back && !fwd; const plus = st.rule.ice ? 40 + Math.min(4, st.pass) * 62 : 0, to = (r.gal ? S.gallop : r.rein && !st.rule.ice ? S.rein : S.canter) + plus; r.v += clamp(to - r.v, -700 * dt, 520 * dt); r.x += r.dir * r.v * dt;
    const want = ((up ? 1 : 0) - (i.down ? 1 : 0)) * S.aimV; r.av += (want - r.av) * Math.min(1, dt * 14); r.aim = clamp(r.aim + r.av * dt, 74, 214); r.wobT += dt * 9.5; r.amp += ((r.gal ? S.wob[2] : r.rein && !st.rule.ice ? S.wob[0] : S.wob[1]) - r.amp) * Math.min(1, dt * 7);
    r.cd -= dt; if (hit && r.cd <= 0 && !r.noSh) { r.sh = 1 - r.sh; r.cd = S.swapCd; play('Swap'); r.moved = st.clock; } r.shK += clamp(r.sh - r.shK, -dt / S.swap, dt / S.swap); r.hoof = (r.hoof || 0) + dt * r.v / 118; if (r.hoof > 1) { r.hoof -= 1; Sfx.play('tandemjoustHoof', r.id ? 1.12 : 0.92); } if (Math.random() < dt * r.v / 24) dust(st, r);
  }
  function dust(st, r) { const x = r.x - r.dir * rnd(10, 70); fx(st, r, x, r.gy + 4, (X, Y) => (st.rule.ice ? FX.dust(X, Y, -r.dir, 2, 'rgba(255,255,255,0.8)') : st.rule.storm ? FX.dust(X, Y - 3, -r.dir, 2, 'rgba(190,214,250,0.55)') : FX.dust(X, Y, -r.dir, 2, st.k === 3 ? 'rgba(120,150,110,0.5)' : 'rgba(226,200,156,0.62)'))); }
  function charge(st, dt) {
    for (const r of st.r) steer(st, r, dt); const g = gap(st); if (!G.manual) G.slow = slowAt(g); if (g < 800 && !st.hush) { st.hush = true; play('Hush'); }
    for (const q of st.rings) { if (q.done) { q.done += dt; continue; } const r = st.r[q.id], [tx] = tipOf(r); if ((tx - q.x) * r.dir >= 0) { const ok = Math.abs(point(r) - q.h) < 24; q.done = ok ? 0.001 : -1; if (q.done < 0) { q.missed = true; q.done = 1e-9; } else { r.val++; st.stat.rings[r.id]++; const y = ringY(q); Sfx.play('tandemjoustRing', 1 + r.val * 0.12); fx(st, r, q.x, y, (X, Y) => { FX.glint(X, Y, PCOL[r.id], 22); FX.ring(X, Y, 34, '#ffd76a', 5, 0.3); }); if (r.val === 2) word(st, r, r.x, r.gy - 250, 'Burning!', '#ffd76a', 22); } } }
    const w = st.gust; if (w && !w.done) { if (!w.t && g < w.at + 700) { w.t = 0.001; play('Gust'); } if (w.t) { w.t += dt; w.on = w.t > 0.55 && w.t < 1.05; if (w.on) for (const r of st.r) r.aim = clamp(r.aim + w.dir * 150 * dt, 74, 214); if (w.t > 1.05) w.done = true; } }
    if (g <= S.meet) meet(st);
  }

  /* ---------- the hit ---------- */
  function meet(st) {
    const hs = st.r.map(r => { const h = point(r), z = zoneOf(h); return { h, z, block: z !== 'miss' && covers(foe(st, r), z) }; }), mx = (st.r[0].x + st.r[1].x) / 2; st.hush = false; st.last = hs.map(q => (q.block ? 'block' : q.z));
    if (hs[0].block && hs[1].block) { st.phase = 'lock'; st.t = 0; st.m = 0; if (!G.manual) G.slow = 1; play('Lock'); hitStop(0.1); Lens.kick(0, 14); for (const r of st.r) { r.v = 0; r.prev.act = true; r.hop = 0; st.stat.blocks[r.id]++; } fx(st, null, mx, 300, (X, Y) => { FX.sparks(X, Y, 34, '#fff0b0'); FX.boom(X, Y, 0.7); }); word(st, null, mx, 206, 'PUSH!', '#ffe9a0', 40); return; }
    let any = 0; for (const r of st.r) { const q = hs[r.id], o = foe(st, r), y = o.gy - q.h, X0 = o.x + o.dir * 26; r.broke = q.z === 'miss' ? 0 : 1;
      if (q.z === 'miss') { word(st, null, X0 - r.dir * 60, y - 30, q.h > Z.top ? 'Too high!' : 'Too low!', '#e8e0d0', 21); play('Miss'); st.stat.miss[r.id]++; continue; }
      if (q.block) { o.shHp--; st.stat.blocks[o.id]++; play('Block'); splinters(st, X0, y, r.id, 7); fx(st, null, X0, y, (X, Y) => FX.sparks(X, Y, 22, '#e8f0ff')); if (o.shHp <= 0) { o.noSh = 2; for (let i = 0; i < 3; i++) bit(st, 'shard' + o.id, X0, y, rnd(-220, 220), rnd(-460, -220), 1); word(st, null, X0, y - 64, 'Shield gone!', '#ffd0b8', 24); play('Split'); } else word(st, null, X0, y - 56, 'Blocked!', '#d9e6ff', 23); continue; }
      const gal = r.gal ? 1 : 0, fire = r.val >= 2 ? 1 : 0; let dmg = (q.z === 'helm' ? 3 : 2) + gal + fire; if (st.rule.storm || st.pass >= S.dbl) dmg = Math.ceil(dmg * 1.8); if (st.sd) dmg = 99; any = Math.max(any, dmg); o.hp -= dmg; o.hit = { z: q.z, dmg }; o.hurtT = 0.9; o.lean = -0.62 - dmg * 0.03; st.stat.hits[r.id]++; if (q.z === 'helm') { st.stat.helms[r.id]++; o.helmOff = true; bit(st, 'helm' + o.id, X0, y - 10, r.dir * rnd(120, 260), rnd(-620, -480), 1); }
      splinters(st, X0, y, r.id, 9 + dmg * 2); rumble(o.id, 0.8, 260); fx(st, null, X0, y, (X, Y) => { FX.hit(X, Y, { k: 0.9 + dmg * 0.14, dir: r.dir > 0 ? 0 : 3.14 }); FX.sparks(X, Y, 18 + dmg * 4, fire ? '#ffb03a' : '#fff0c0'); if (st.rule.storm) FX.flash && FX.flash('#cfe4ff', 0.3); }); word(st, null, X0 + r.dir * 30, y - 74, q.z === 'helm' ? ['Bonk!', 'On the helm!', 'CLONK!'][st.pass % 3] : ['Oof!', 'Right in the middle!', 'CRACK!'][st.pass % 3], PCOL[r.id], 24 + dmg * 2);
    }
    st.phase = 'over'; st.t = 0; const lost = st.r.filter(r => r.hp <= 0); if (any) { play('Crack'); Sfx.play('tourneyRoar'); hitStop(0.07 + any * 0.012); Lens.kick(any * 3, -any * 2); Lens.punch(0.05 + any * 0.01); if (st.rule.storm) { st.flash = 0.4; st.boltX = 480; play('Thunder'); } }
    if (lost.length) { const [a, b] = st.r, w = a.hp <= 0 && b.hp <= 0 ? (a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1) : a.hp <= 0 ? 1 : 0; st.win = w; st.phase = 'ko'; st.ko = { t: 0, said: false }; for (const r of lost) if (w < 0 || r.id !== w) thrown(st, r); if (w >= 0) { st.r[w].hp = Math.max(1, st.r[w].hp); st.stat.falls[w]++; } play('Fall'); Sfx.play('tourneyWhinny'); hitStop(0.16); }
  }
  function splinters(st, x, y, id, n) { for (let i = 0; i < n; i++) bit(st, 'splint' + id + (i % 2), x, y, rnd(-300, 300), rnd(-560, -60), rnd(9, 17)); fx(st, null, x, y, (X, Y) => FX.shards(X, Y, 14 + n, ['#fff2d8', K.lists.COL[id].a, K.lists.COL[id].b], 480)); }
  function lock(st, dt) {
    for (const r of st.r) { const on = !!G.players[r.id].input.act; if (on && !r.prev.act) { st.m += r.dir * S.push; r.hop = 1; play('Shove'); if (Math.random() < 0.5) fx(st, null, (st.r[0].x + st.r[1].x) / 2, 300, (X, Y) => FX.sparks(X, Y, 5, '#fff0b0')); } r.prev.act = on; }
    if (Math.abs(st.m) < 1 && st.t < S.lockT) return; const w = Math.abs(st.m) < 0.04 ? null : st.r[st.m > 0 ? 0 : 1], mx = (st.r[0].x + st.r[1].x) / 2; for (const r of st.r) { r.broke = 1; r.v = 420; } splinters(st, mx, 300, 0, 8); splinters(st, mx, 300, 1, 8); play('Crack'); hitStop(0.08); Lens.kick(st.m * 16, 0);
    if (w) { const o = foe(st, w), dmg = st.sd ? 99 : 2; o.hp -= dmg; o.hurtT = 0.9; o.lean = -0.6; o.v = 260; st.stat.shoves[w.id]++; word(st, null, mx, 214, NAMES[w.id] + ' pushes through!', PCOL[w.id], 28); Sfx.play('tourneyRoar'); if (o.hp <= 0) { st.win = w.id; st.phase = 'ko'; st.t = 0; st.ko = { t: 0 }; st.stat.falls[w.id]++; thrown(st, o); play('Fall'); return; } } else word(st, null, mx, 190, 'Even!', '#ffffff', 28); st.phase = 'over'; st.t = 0;
  }
  // they ride on past each other; a swing of banners, and the next pass
  function over(st, dt) {
    if (!G.manual) G.slow = st.t < 0.14 ? 0.35 : 1; for (const r of st.r) { r.v += (470 - r.v) * Math.min(1, dt * 4); r.x += r.dir * r.v * dt; if (Math.random() < dt * 14) dust(st, r); } if (st.t > S.over && st.wipeT <= 0 && !st.swung) { st.swung = true; st.wipeT = S.wipe; play('Banner'); }
    if (st.swung && st.wipeT <= S.wipe / 2) { st.swung = false; line(st); st.pass++; st.phase = 'charge'; st.t = 0; st.cam = undefined; Lens.cut(0.98, 480, 292); Sfx.play('tourneyWhinny'); G.particles.length = 0; st.bits = []; if (st.pass === S.dbl) word(st, null, 480 + st.camX, 170, 'Everything counts double!', '#ffd0b8', 28); }
  }

  /* ---------- off the horse ---------- */
  const LAND = [{ y: 104, d: 0 }, { y: -500, d: 1 }, { y: 4, d: 0 }, { y: 46, d: 0 }, { y: 60, d: 0 }];
  function thrown(st, r) {
    const back = -r.dir, vy = 570, g = 900, land = LAND[st.k], y0 = r.gy - 104, floor = (st.k === 1 ? 436 : r.gy) - land.y, T1 = (vy + Math.sqrt(vy * vy + 2 * g * (floor - y0))) / g, vx = back * (st.k === 1 ? 170 : 235); r.off = { x: r.x, y: y0, vx, vy: -vy, a: 0, t: 0, T: T1, floor, lx: r.x + vx * T1, down: 0 }; r.empty = true; r.v = 520;
  }
  function ko(st, dt, live) {
    const k = st.ko; k.t += dt; if (!G.manual) G.slow = live && k.t < 0.55 ? 0.34 : 1; let down = Infinity;
    for (const r of st.r) {
      if (r.off) { const o = r.off; r.x += r.dir * r.v * dt; o.t += dt; if (!o.down) { o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 7.4 * -r.dir; if (o.y >= o.floor && o.vy > 0) { o.y = o.floor; o.down = 0.001; o.a = 0; landed(st, r); } } else o.down += dt; down = Math.min(down, o.down || 0); }
      else { const l = foe(st, r).off, tx = l ? l.lx - r.dir * (st.k === 1 ? 60 : 215) : r.x; if (k.t < 0.9) { r.v += (420 - r.v) * Math.min(1, dt * 3); r.x += r.dir * r.v * dt; } else { r.home = true; const d = tx - r.x, s = Math.sign(d), sp = Math.min(520, Math.abs(d) * 5); r.back = Math.abs(d) > 14 ? s : 0; r.v = sp; r.x += s * sp * dt; } }
    }
    if (down > 0.75 && !k.said && live) { k.said = true; G.slow = 1; const w = st.win, r = st.r[1 - w] || st.r[0]; if (w >= 0) st.stat.wins[w]++; matchRoundEnd(w, w < 0 ? 'Both of them, at the same moment!' : NAMES[1 - w] + [' lands in the hay!', ' goes for a swim!', ' is on ice now!', ' has found a bush!', ' rolls out the barrels!'][st.k]); void r; }
  }
  function landed(st, r) {
    const o = r.off, x = o.x, y = o.y, f = fn => fx(st, null, x, y, fn); Lens.kick(0, 18); rumble(r.id, 0.7, 220); if (st.k === 0) { play('Hay'); f((X, Y) => FX.leaves(X, Y, 60, ['#ffe490', '#d8a040', '#fff0b0'])); } else if (st.k === 1) { Sfx.play('tandemjoustSplash'); f((X, Y) => { FX.splash(X, Y, 2); FX.hit(X, Y, { k: 1, dir: -1.57 }); }); } else if (st.k === 2) { Sfx.play('tandemjoustSplash'); play('Ice'); f((X, Y) => { FX.shards(X, Y, 40, ['#ffffff', '#b4e0f6', '#7ac0e8'], 460); FX.splash(X, Y, 1.2); }); } else if (st.k === 3) { play('Hay'); f((X, Y) => { FX.leaves(X, Y, 50, ['#3a7a52', '#5aa060', '#ff9ac0', '#ffd34a']); }); } else { Sfx.play('tandemjoustCrash'); f((X, Y) => FX.boom(X, Y, 0.7)); for (let i = 0; i < 9; i++) bit(st, 'plank', x, y, rnd(-340, 340), rnd(-600, -200), rnd(9, 16)); } Sfx.play('tourneyBoing'); Sfx.play('tourneyCheer');
  }
  function bit(st, k, x, y, vx, vy, s) { if (st.bits.length > 90) st.bits.shift(); st.bits.push({ k, x, y, vx, vy, s, a: rnd(0, 6), va: rnd(-14, 14), t: 0 }); }
  function bits(st, dt) { for (const b of st.bits) { b.t += dt; b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (st.k !== 1 && b.y > 470 && b.vy > 0) { b.y = 470; b.vy *= -0.34; b.vx *= 0.6; b.va *= 0.5; } } st.bits = st.bits.filter(b => b.t < 4.5); }

  /* ---------- the camera: two pictures that become one ---------- */
  function frame(st, dt) {
    const [a, b] = st.r, g = b.x - a.x; let z = 1, y = 292, rate = 1.6, fx0 = 0; st.camY = 0; const sep = 560;
    if (st.phase === 'ready') { z = 1.2; y = 300; rate = 0.8; } else if (st.phase === 'charge') { const u = L01((g - S.meet) / 480); z = g > 1500 ? 1 : g > 780 ? K.lerp(0.73, 1, (g - 780) / 720) : K.lerp(1.28, 0.73, ease(u)); y = g > 1500 ? 284 : K.lerp(306, 252, u); rate = g < 780 ? 7 : 3.4; } else if (st.phase === 'lock') { z = 1.42; y = 306; rate = 4; } else if (st.phase === 'over') { z = 0.92; y = 286; rate = 2.6; } else if (st.phase === 'ko') { const r = st.r.find(q => q.off), o = r && r.off, t = st.ko.t; z = o && !o.down ? 0.98 : 1; rate = 3; if (o) { y = o.down ? 226 : clamp(o.y + 60, 206, 290); if (st.k === 1) { z = o.y > 480 ? 0.62 : 0.95; y = o.y > 480 ? 604 : 270; } } void t; }
    Lens.to(dt, z, 480, y, rate); const mid = (a.x + b.x) / 2 - 480; let L = a.x - 480 + (sep / 2) / Lens.zz, R = b.x - 480 - (sep / 2) / Lens.zz;
    if (st.phase === 'over' || st.phase === 'lock' || L >= R) L = R = mid; if (st.phase === 'ko') { const r = st.r.filter(q => q.off), o = r.length > 1 ? (r[0].off.x + r[1].off.x) / 2 : r[0].off.x, w = st.r.find(q => !q.off); const to = (w && w.home ? (o * 0.62 + w.x * 0.38) : o) - 480; st.cam = st.cam === undefined ? mid : st.cam + (to - st.cam) * Math.min(1, dt * 4); L = R = st.cam; } else st.cam = undefined; void fx0;
    st.split = L < R ? 1 : 0; st.near = L01(1 - (R - L) / 420); st.cams = [L, R]; st.camX = (L + R) / 2;
  }

  /* ---------- what a rider can see ---------- */
  function plan(st, id) {
    const r = st.r[id], o = st.r[1 - id], g = gap(st), q = st.rings.find(k => k.id === id && !k.done), [tx] = tipOf(r), w = st.gust;
    return { phase: st.phase, pass: st.pass, gap: g, slow: slowAt(g), tc: (g - S.meet) / Math.max(200, r.v + o.v), aim: r.aim, av: r.av, sh: r.sh, cd: r.cd, shield: !r.noSh, val: r.val, hp: r.hp, ice: !!st.rule.ice, m: st.m, ring: q ? { t: (q.x - tx) * r.dir / Math.max(150, r.v), h: q.h } : null, gust: w && w.t && !w.done ? { t: 0.55 - w.t, dir: w.dir } : null, other: { aim: o.aim, sh: o.noSh ? null : st.rule.fog && g > FLAG ? undefined : o.sh, hp: o.hp } };
  }
  const ringY = q => GYS[1 - q.id] - q.h;

  /* ---------- drawing: the place ---------- */
  const put = (key, x, y, box, paint, k) => TOURNEY.pic('gj' + key, x, y, box, paint, k || 1.25), PC = 320, NP = 6;
  const at = (x, y, fn, a = 0, s = 1, sy = s) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1 || sy !== 1) ctx.scale(s, sy); fn(); ctx.restore(); };
  let glowPic = null; LOST.push(() => { glowPic = null; }); function shine(x, y, r, k = 0.5) { if (!glowPic) { glowPic = document.createElement('canvas'); glowPic.width = glowPic.height = 96; A().glow(glowPic.getContext('2d'), 48, 48, 48, '#ffb04a', 1); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= k; ctx.drawImage(glowPic, x - r, y - r, r * 2, r * 2); ctx.restore(); }
  const PARTS = { back: [-190, 440], ground: [418, 640], rail: [360, 470] }, partBox = (k, n, j) => [j * PC, PARTS[n][0], j * PC + PC + 0.8, k === 1 && n === 'ground' ? 1060 : PARTS[n][1]], partPic = (k, n, j) => put(n + k + '|' + j, 0, 0, partBox(k, n, j), c => K.lists.places[k][n](c, j * PC, j * PC + PC), 1.15);
  // the ground goes round and round: six pieces of 320
  function loop(k, n, v) { for (let i = Math.floor(v.x / PC); i * PC < v.x + v.w; i++) { const j = ((i % NP) + NP) % NP; ctx.save(); ctx.translate((i - j) * PC, 0); partPic(k, n, j); ctx.restore(); } }
  // while the riders wait at the ends: paint what is not painted yet, a piece a frame
  function warm(st) { for (const n in PARTS) for (let j = 0; j < NP; j++) if (!Lens._pics.has('gj' + n + st.k + '|' + j)) { ctx.save(); ctx.globalAlpha = 0; partPic(st.k, n, j); ctx.restore(); return; } }
  function halves(st, fn) { // the same picture from both riders' side of the slanted line, or once
    if (!st.split) { fn(st.camX, 0); return; } for (const id of [0, 1]) { ctx.save(); ctx.beginPath(); if (id) { ctx.moveTo(536, -80); ctx.lineTo(1080, -80); ctx.lineTo(1080, 640); ctx.lineTo(424, 640); } else { ctx.moveTo(-120, -80); ctx.lineTo(536, -80); ctx.lineTo(424, 640); ctx.lineTo(-120, 640); } ctx.closePath(); ctx.clip(); fn(st.cams[id], id); ctx.restore(); }
  }
  function backdrop(st) {
    const P = K.lists.places[st.k], t = st.clock, k = st.k; Lens.layer(0.008, st.camX, st.camY, () => put('sky' + k, 0, 0, [-90, -60, 1050, 620], c => P.sky(c), 1), 0.1); if (k === 4 && st.flash > 0) bolt(st);
    if (k < 3) { ctx.strokeStyle = ['#5a7a9a', '#4a6a6a', '#6a7aa0'][k]; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = ((i * 47 + t * 26) % 1300) - 170 - Math.abs(i - 3) * 20, y = 96 + Math.abs(i - 3) * 13 + Math.sin(t * 0.8) * 10, f = Math.sin(t * 6 + i) * 4; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 9, y - f); ctx.quadraticCurveTo(x - 4, y - 4, x, y); ctx.quadraticCurveTo(x + 4, y - 4, x + 9, y - f); ctx.stroke(); } }
    halves(st, cam => { for (const [n, q] of [['far', P.far], ['mid', P.mid]]) Lens.layer(q.p, cam + 9000, st.camY, v => { for (let i = Math.floor(v.x / q.len); i * q.len < v.x + v.w; i++) TOURNEY.strip('gj' + n + k, i * q.len, 0, k === 1 ? 1100 : 760, q.len, q.len / 5, q.paint, { top: -160, k: 0.95 }); if (n === 'mid') midLife(st, v, t); }, n === 'far' ? 0.05 : 0.2); }); return true;
  }
  function midLife(st, v, t) {
    if (st.k === 0) { const wild = st.phase === 'over' || st.phase === 'ko' || st.phase === 'lock'; for (let i = Math.floor(v.x / 320); i * 320 < v.x + v.w; i++) for (const e of [0, 1]) { const j = ((i % 3) + 3) % 3, dy = Math.abs(Math.sin(t * (wild ? 9 : 3.2) + e * 1.6 + i)) * (wild ? 12 : 4); put('cw' + j + e, i * 320, 452 - dy, [0, -160, 322, 24], c => J().crowd(c, 320, 4, j + 5, e), 0.95); } }
    if (st.k === 4) for (let i = Math.floor(v.x / 1920); i * 1920 < v.x + v.w; i++) for (const [n, X] of [[0, 90], [1, 330], [2, 560]]) { // the sea breaks on the open cliffs
      const u = (t * 0.32 + i * 0.37 + n * 0.41) % 1, x = i * 1920 + X, q = Math.sin(Math.min(1, u * 2) * Math.PI); if (u < 0.5) { ctx.fillStyle = 'rgba(226,238,250,' + (0.8 * q).toFixed(2) + ')'; for (let m = 0; m < 13; m++) { const w = m - 6; circle(x + w * (9 + q * 5), 420 - q * (118 - w * w * 2.6) * (0.6 + 0.4 * ((m * 7) % 5) / 4), 7 + (m * 5) % 8); ctx.fill(); } } }
  }
  function bolt(st) { const a = st.flash / 0.4; ctx.save(); ctx.fillStyle = 'rgba(214,226,255,' + (0.42 * a).toFixed(2) + ')'; ctx.fillRect(-40, -40, W + 80, H + 80); const R = Brush.rng(Math.floor(st.boltX)); let x = st.boltX, y = -20; for (const [w, col] of [[9, 'rgba(180,200,255,0.5)'], [3.4, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); const S2 = Brush.rng(Math.floor(st.boltX)); let X = x, Y = y; for (let i = 0; i < 9; i++) { X += S2(-34, 34); Y += S2(26, 46); ctx.lineTo(X, Y); } ctx.stroke(); } void R; ctx.restore(); }
  // the people behind the lists, and what waves and burns
  function folk(st, v, t) {
    const k = st.k, hop = i => (st.phase === 'over' || st.phase === 'ko' || st.phase === 'lock' ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 15 : 0), each = (step, off, m, fn) => { for (let i = Math.floor((v.x - m - off) / step); i * step + off < v.x + v.w + m; i++) fn(i * step + off, ((i % 60) + 60) % 60); };
    if (k > 0) each([0, 116, 98, 190, 128][k], 30, 50, (x, i) => { if ((i * 7) % 5 === 4) return; A().guard(x, [0, 396, 408, 432, 410][k] - hop(i), { t, seed: i, s: 1.15, face: i % 2 ? 1 : -1, pose: i % 3 === 0 ? 'cheer' : i % 3 === 1 ? 'wave' : 'stand', spear: 0, mood: 'happy', hat: ['cap', 'hood', 'kettle'][k === 2 || k === 4 ? 1 : i % 3], hatCol: [['#b0503a', '#2f7a8a', '#d8a030'], ['#8a5a3a', '#6a7ab0', '#a83a4a'], ['#5a7a3a', '#8a5a3a', '#3a6a5a'], ['#4a4a6a', '#6a3a4a', '#3a5a6a']][k - 1][i % 3], a: ['#c25a3a', '#2f7a8a', '#d8a23a', '#6a8a4a'][i % 4], b: '#f0e2c4', beard: i % 5 === 2 ? '#e8e0d4' : null }); });
    if (k === 3) each(480, 190, 60, (x, i) => { A().guard(x, 432 - hop(i + 3), { t, seed: i + 9, s: 1.1, face: 1, pose: 'wave', spear: 0, mood: 'happy', hat: 'hood', hatCol: '#3a6a5a', a: '#8a6a3a', b: '#e8d8b0' }); put('lan', x + 32, 380 + Math.sin(t * 3 + i) * 3, [-72, -60, 72, 90], c => K.lists.lantern(c, 0, 0, 0.8)); });
  }
  function waves(st, v, t) {
    const k = st.k, each = (step, off, m, fn) => { for (let i = Math.floor((v.x - m - off) / step); i * step + off < v.x + v.w + m; i++) fn(i * step + off, ((i % 60) + 60) % 60); }, gust = st.gust && st.gust.t && !st.gust.done ? 1 : 0;
    if (k === 1) each(640, 480, 120, (x, i) => A().flagCloth(x + 4, 178, 92, 58, i % 2 ? '#c2503a' : '#2f7a8a', '#ffe9b8', t * (gust ? 5 : 2) + i, ctx, i % 2 ? 'star' : 'cross'));
    if (k === 4) { each(320, 96, 100, (x, i) => A().flagCloth(x + 4, 198, 84, 70, '#8a2036', '#e8c05a', t * 4.4 + i, ctx, 'crown')); each(320, 256, 60, (x, i) => { shine(x, 356, 110, 0.6); A().flame(x, 380, 1.25, t * 1.3, i); Lumen.lamp(x, 352, 210, '#ffb060', 0.8); }); }
    if (k === 3) { each(240, 238, 90, (x, i) => { shine(x, 318, 80 + Math.sin(t * 3 + i) * 5, 0.45); Lumen.lamp(x, 318, 150, '#ffc070', 0.6); }); for (let i = 0; i < 16; i++) { const x = Math.floor(v.x / 80 + i) * 80 + Math.sin(t * 0.7 + i * 2.1) * 30, y = 300 + Math.sin(i * 7.3) * 110 + Math.sin(t * 1.3 + i) * 14, q = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.9); ctx.fillStyle = 'rgba(240,255,170,' + (0.3 + q * 0.6).toFixed(2) + ')'; circle(x, y, 2.4); ctx.fill(); shine(x, y, 17, q * 0.25); } }
  }
  function river(st, v, t) { if (st.k !== 1 || v.y + v.h < 760) return; const y = 936, g = ctx.createLinearGradient(0, y - 10, 0, y + 260); g.addColorStop(0, '#7ac0c8'); g.addColorStop(0.2, '#3a8a9c'); g.addColorStop(1, '#123a50'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(v.x, y + 500); for (let x = v.x; x <= v.x + v.w + 10; x += 10) ctx.lineTo(x, y + Math.sin(x * 0.04 + t * 3) * 4); ctx.lineTo(v.x + v.w + 10, y + 500); ctx.fill(); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = v.x + ((i * 97 + t * (60 + (i % 4) * 20)) % (v.w + 80)) - 40, Y = y + 8 + (i * 31) % 150; ctx.strokeStyle = 'rgba(235,250,246,' + (0.55 - (Y - y) / 400).toFixed(2) + ')'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x + 40 + (i % 3) * 20, Y); ctx.stroke(); } }

  /* ---------- drawing: the riders ---------- */
  function rider(st, r, t) {
    const ko = st.phase === 'ko', rear = st.phase === 'lock' || ko && r.home && !r.back && st.ko.t > 1.5, still = st.phase === 'ready', face = ko && r.home && r.back ? r.back : r.dir, pose = rear ? 'rear' : still ? 'stand' : ko && r.home && !r.back ? 'stand' : 'gallop', gx = r.x + (st.phase === 'lock' ? st.m * 46 + r.dir * -14 : 0), y = r.gy, bob = pose === 'gallop' ? Math.sin(r.ph + 0.6) * 3 : pose === 'stand' ? Math.sin(t * 1.8 + r.id) : 0, gone = r.off, hurt = r.hurtT > 0;
    ctx.fillStyle = 'rgba(10,8,24,0.3)'; ctx.beginPath(); ctx.ellipse(gx, y + 4, 76, 9, 0, 0, TAU); ctx.fill();
    if (st.k === 2 || st.k === 4) { ctx.save(); ctx.globalAlpha = st.k === 2 ? 0.2 : 0.16; ctx.beginPath(); ctx.rect(gx - 220, y + 4, 440, 130); ctx.clip(); ctx.translate(gx, y + 6); ctx.scale(face, -0.62); Q().horse(0, 0, Object.assign({ s: HS, ph: r.ph, pose, t }, COATS[r.id])); if (!gone) Lens.hero(r.id, 0, -104 + bob, { s: 2, face: 1, pose: 'sit' }); ctx.restore(); }
    ctx.save(); ctx.translate(gx, y); ctx.scale(face, 1); if (rear && !ko) ctx.translate(0, 0); Q().horse(0, 0, Object.assign({ s: HS, ph: r.ph, pose, t, mood: st.phase === 'ready' ? 'calm' : 'wild' }, COATS[r.id]));
    if (!gone) {
      const lx = rear ? -34 : 0, ly = rear ? -146 : -104, rot = (rear ? -0.5 : pose === 'gallop' ? Math.sin(r.ph) * 0.05 : 0) + r.lean, up = ko, a = st.phase === 'lock' ? 0.06 : ko ? 0.95 : still ? 0.75 : r.broke && st.phase === 'over' ? angle(r) + 0.25 : angle(r), low = r.hp / r.max < 0.34, X = lx + Math.sin(rot) * 46;
      if (!(ko && r.broke)) J().lance(lx + 16, -128 + bob + (rear ? -34 : 0), a, r.broke ? 96 : S.len, { back: 62, t, cols: [K.lists.COL[r.id].a, K.lists.COL[r.id].b, r.id ? '#eaf2ff' : '#fff4dc'], bend: st.phase === 'lock' ? Math.sin(t * 40) * 3 + 14 : -r.av * 0.02 + Math.sin(r.ph) * 2, glow: r.val >= 2 && !r.broke ? 0.7 + 0.3 * Math.sin(t * 20) : 0 });
      if (!r.broke) { const [tx, ty] = tipOf(r), LX = (tx - r.x) * r.dir, LY = ty - y; if (r.val > 0 && st.phase === 'charge') for (let i = 0; i < r.val; i++) A().flame(LX - 14 - i * 20, LY + 8 + i * 1.5, 0.5 + r.val * 0.09, t * 1.4, i + r.id * 3); if (st.rule.storm && st.phase !== 'ready') sparks(LX, LY, t, r.id); if (st.rule.fog && st.phase === 'charge') { shine(LX, LY + 12, 54, 0.6); put('lt', LX - 6, LY + 4, [-72, -60, 72, 90], c => K.lists.lantern(c, 0, 0, 0.62)); } }
      const p = G.players[r.id], was = p.outfit; if (r.helmOff) p.outfit = OUTFITS.championsBare; Lens.hero(r.id, lx, ly + bob - r.hop * 6, { s: 2, face: 1, pose: 'sit', rot, mood: hurt ? 'dizzy' : ko || st.phase === 'over' && foe(st, r).hurtT > 0 ? 'happy' : low ? 'scared' : 'fierce', hands: up ? [[13, -40 - Math.abs(Math.sin(t * 8)) * 4], [-13, -20]] : [[11, -13], [8, -15]] }); p.outfit = was;
      if (!r.noSh && !still) { const k = r.shK, fogged = st.rule.fog && st.phase === 'charge' && gap(st) > FLAG, sx = lx + 33 + Math.sin(k * Math.PI) * 9, sy = (rear ? -176 : 0) + K.lerp(-116, -172, ease(k)) + (rear ? 176 - 40 : 0) + bob; ctx.save(); if (fogged) ctx.globalAlpha *= 0.12; at(sx, sy, () => put('sh' + r.id + (r.shHp < S.shHp && !st.rule.ice ? 1 : 0), 0, 0, [-38, -40, 38, 46], c => K.lists.shield(c, r.id, r.shHp < S.shHp && !st.rule.ice), 2), -0.12 + k * 0.1, 0.84); ctx.restore(); }
      if (hurt || low && st.phase === 'charge') stars(X, ly - 78, t);
    }
    ctx.restore();
    if (r.gold && !gone && st.phase === 'ready') shine(gx, y - 130, 90, 0.5);
  }
  function sparks(x, y, t, seed) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#bcd8ff'; ctx.lineWidth = 2; const R = Brush.rng(Math.floor(t * 18) + seed * 77); for (let i = 0; i < 4; i++) { ctx.beginPath(); let X = x - R(0, 120), Y = y + R(-4, 6); ctx.moveTo(X, Y); for (let q = 0; q < 4; q++) { X += R(-4, 18); Y += R(-13, 13); ctx.lineTo(X, Y); } ctx.stroke(); } ctx.restore(); shine(x, y, 30, 0.35); }
  function stars(x, y, t) { for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; ctx.save(); ctx.translate(x + Math.cos(a) * 26, y + Math.sin(a) * 7); A().charge(ctx, 0, 0, 8.4, 'star', '#17131a'); A().charge(ctx, 0, 0, 6.2, 'star', '#ffe06a'); ctx.restore(); } }
  // the open place on the other rider: a ring of light in the colour of the one who aims at it
  function mark(st, r, t) { const o = foe(st, r), g = gap(st), u = L01((900 - g) / 260); if (st.phase !== 'charge' || u <= 0 || o.noSh && false) return; const zs = o.noSh ? ['helm', 'chest'] : [covers(o, 'helm') ? 'chest' : covers(o, 'chest') ? 'helm' : null]; for (const z of zs) { if (!z) continue; const x = o.x + o.dir * 24, y = o.gy - (z === 'helm' ? Z.hi : Z.lo), R = 19 + (1 - u) * 20 + Math.sin(t * 12) * 2; ctx.save(); ctx.globalAlpha *= u; for (const [w, col] of [[7, 'rgba(16,10,20,0.6)'], [3.6, PCOL[r.id]]]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x, y, R, i * TAU / 4 + 0.25 + t * 2, i * TAU / 4 + 1.25 + t * 2); ctx.stroke(); } } ctx.restore(); } }
  function rings(st, id, t, part) { for (const q of st.rings) { if (q.id !== id) continue; const y = ringY(q), gy = GYS[id], dir = id ? -1 : 1; if (part === 0) at(q.x - dir * 44, gy + 2, () => { ctx.scale(dir, 1); put('post', 0, 0, [-18, -276, 54, 10], c => K.lists.props.post(c)); }); else { const u = q.done, sw = q.missed ? Math.sin(t * 9) * 0.25 : Math.sin(t * 2.4 + q.x) * 0.05; if (u > 0 && !q.missed) continue; ctx.strokeStyle = 'rgba(40,28,28,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x, gy - 252); ctx.lineTo(q.x + sw * 30, y - 20); ctx.stroke(); J().ringAt(q.x + sw * 30, y, 1.24, 0.5 + 0.3 * Math.abs(Math.sin(t * 2 + q.x))); } } }
  function flown(st, t) { // off the horse: through the air, and where they land
    for (const r of st.r) { const o = r.off; if (!o) continue; const x = o.lx, gy = r.gy + 6, d = o.down, k = st.k, face = r.dir, bare = r.helmOff ? OUTFITS.championsBare : undefined, p = G.players[r.id], was = p.outfit; if (bare) p.outfit = bare; const hero = (X, Y, q) => Lens.hero(r.id, X, Y, Object.assign({ s: 2, face, mood: 'dizzy' }, q));
      if (k === 0) { put('wag', x, gy, [-86, -112, 86, 8], c => K.lists.props.wagon(c)); if (d) { hero(x, gy - 78, { pose: 'sit' }); ctx.save(); ctx.beginPath(); ctx.rect(x - 90, gy - 84, 180, 90); ctx.clip(); put('wag', x, gy, [-86, -112, 86, 8], c => K.lists.props.wagon(c)); ctx.restore(); } }
      if (k === 1 && d) { const Y = 948 + Math.sin(t * 3) * 4 - Math.min(1, d * 2) * 10; hero(x, Y + 26, { pose: 'none', rot: Math.sin(t * 2) * 0.1 }); ctx.fillStyle = '#4a9aa8'; ctx.beginPath(); ctx.ellipse(x, Y + 26, 62, 15, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(240,252,250,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, Y + 16, 50 + (t * 40) % 30, 9, 0, 0, TAU); ctx.stroke(); at(x + 4, Y - 48, () => put('dk', 0, 0, [-24, -36, 30, 6], c => J().props.duck(c, true), 2), Math.sin(t * 2) * 0.1, 1.2); }
      if (k === 2 && d) { put('hole', x, r.gy + 4, [-80, -24, 80, 24], c => K.lists.props.hole(c)); const u = L01((d - 0.35) / 0.3), Y = r.gy + 4 - ease(u) * 6; if (u > 0) { const block = () => at(x, Y + (1 - u) * 60, () => put('icb', 0, 0, [-50, -95, 50, 8], c => K.lists.props.ice(c), 1.6), Math.sin(t * 24) * 0.012 * u, 1.24); block(); hero(x + Math.sin(t * 24) * 0.8, Y - 16 + (1 - u) * 60, { pose: 'none', mood: 'wow', s: 1.75 }); ctx.save(); ctx.globalAlpha *= 0.34; block(); ctx.restore(); } }
      if (k === 3) { if (d) hero(x, gy - 38, { pose: 'sit' }); put('bush', x, gy, [-110, -110, 110, 20], c => K.lists.props.bush(c)); }
      if (k === 4) { if (!d) put('brl', x, gy, [-80, -112, 80, 14], c => K.lists.props.barrel(c)); else { hero(x, gy - 2, { pose: 'sit' }); for (const [q, s] of [[-1, 1], [1, 0.8]]) at(x + q * (60 + Math.min(1, d) * 60), gy - 18, () => put('b1', 0, 0, [-34, -66, 34, 8], c => Brush.barrel(c, 0, 0, 56, {})), q * Math.min(1, d) * 5, s); } }
      if (!d) hero(o.x, o.y, { rot: o.a, air: true, mood: 'scared', hands: [[14, -30], [-14, -30]] }); else if (k !== 2) stars(x, (k === 1 ? 906 : gy - (k === 0 ? 178 : k === 3 ? 130 : 96)), t); p.outfit = was; }
  }
  function flying(st) {
    for (const b of st.bits) { ctx.globalAlpha = Math.min(1, 4.5 - b.t); at(b.x, b.y, () => { if (b.k.startsWith('splint')) { const q = K.lists.COL[+b.k[6]]; ctx.scale(b.s / 12, b.s / 12); ctx.fillStyle = '#17131a'; ctx.fillRect(-19, -5, 38, 10); ctx.fillStyle = b.k[7] === '1' ? q.a : q.b; ctx.fillRect(-17, -3, 34, 6); ctx.fillStyle = '#fff2d8'; ctx.fillRect(-7, -3, 11, 6); } else if (b.k.startsWith('helm')) put('hb' + b.k[4], 0, 0, [-34, -40, 34, 26], c => { c.save(); c.scale(2, 2); c.translate(0, 27); champHelm(c, +b.k[4]); c.restore(); }, 1.6); else if (b.k.startsWith('shard')) { ctx.save(); ctx.beginPath(); const q = b.va > 4 ? -40 : b.va < -4 ? 6 : -12; ctx.rect(q, -44, 30, 90); ctx.clip(); put('sh' + b.k[5] + '1', 0, 0, [-38, -40, 38, 46], c => K.lists.shield(c, +b.k[5], 1), 2); ctx.restore(); } else { ctx.scale(b.s / 11, b.s / 11); put('bb', 0, 0, [-24, -6, 24, 6], c => A().wood(c, -22, -4, 44, 8, '#8a5e40', 4), 1.2); } }, b.a); } ctx.globalAlpha = 1;
  }

  /* ---------- drawing: all of it ---------- */
  function draw(st) {
    const t = st.clock, k = st.k; if (st.phase === 'ready' || st.wipeT > 0) warm(st);
    halves(st, (cam, id) => {
      Lens.layer(1, cam, st.camY, v => { folk(st, v, t); loop(k, 'back', v); waves(st, v, t); river(st, v, t); loop(k, 'ground', v); rings(st, 1, t, 0); if (st.r[0].off && !st.r[1].off || !st.r[0].off) rider(st, st.r[1], t); rings(st, 1, t, 1); loop(k, 'rail', v); rings(st, 0, t, 0); if (st.r[0].off && st.r[1].off) rider(st, st.r[1], t); if (st.phase === 'ko') flown(st, t); rider(st, st.r[0], t); rings(st, 0, t, 1); for (const r of st.r) { mark(st, r, t); Lumen.lamp(r.off ? r.off.x : r.x, r.gy - 130, 230, '#ffe6c8', k > 2 ? 0.34 : 0.14); } flying(st); });
      const fr = st.phase === 'ready' ? 1 : st.phase === 'charge' ? L01((gap(st) - 1000) / 300) : 0; if (fr > 0) Lens.layer(1.5, cam, st.camY, v => { ctx.globalAlpha *= fr; const w = 1700; for (let i = Math.floor((v.x - 380) / w); i * w < v.x + v.w; i++) put('fr' + k + (((i % 2) + 2) % 2), i * w + 700, 700, [-60, -420, 380, 70], c => { c.filter = 'blur(2px)'; K.lists.places[k].front(c, ((i % 2) + 2) % 2); }, 0.7); }, 1); void id;
    });
    if (st.split) { const a = 1 - st.near * st.near; ctx.globalAlpha = a; for (const [w, col] of [[15, '#17131a'], [9, '#e8c05a'], [4, '#fff4d0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(536, -80); ctx.lineTo(424, 640); ctx.stroke(); } ctx.globalAlpha = 1; } weather(st, t);
  }
  function banner(st) { // the two colours sweep across between two passes
    if (st.wipeT > 0) { const u = 1 - st.wipeT / S.wipe, x = -1300 + u * 2600; ctx.save(); ctx.translate(x, 0); for (const [d, col, c2] of [[-560, K.lists.COL[1].a, K.lists.COL[1].b], [0, K.lists.COL[0].a, K.lists.COL[0].b]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(480 + d + 90 - 280, -40); ctx.lineTo(480 + d + 90 + 290, -40); ctx.lineTo(480 + d - 90 + 290, 580); ctx.lineTo(480 + d - 90 - 280, 580); ctx.fill(); ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(480 + d + 90 + 250, -40); ctx.lineTo(480 + d + 90 + 292, -40); ctx.lineTo(480 + d - 90 + 292, 580); ctx.lineTo(480 + d - 90 + 250, 580); ctx.fill(); } A().charge(ctx, 480, 270, 110, 'sun', K.lists.COL[0].b); A().charge(ctx, -80, 270, 110, 'moon', K.lists.COL[1].b); ctx.restore(); }
  }
  function pushBar(st) { // (the tug of the lances, under the two bars)
    const x = 480, y = 116, w = 300, q = x + st.m * w / 2; ctx.fillStyle = 'rgba(16,18,24,0.8)'; rr(x - w / 2 - 6, y - 16, w + 12, 32, 16); ctx.fill(); ctx.save(); rr(x - w / 2, y - 10, w, 20, 10); ctx.clip(); ctx.fillStyle = PCOL[0]; ctx.fillRect(x - w / 2, y - 10, q - x + w / 2, 20); ctx.fillStyle = PCOL[1]; ctx.fillRect(q, y - 10, x + w / 2 - q, 20); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x - w / 2, y - 9, w, 5); ctx.restore(); ctx.fillStyle = '#17131a'; rr(q - 5, y - 17, 10, 34, 5); ctx.fill(); ctx.fillStyle = '#ffffff'; rr(q - 2.6, y - 14, 5.2, 28, 2.6); ctx.fill();
  }
  function weather(st, t) {
    const k = st.k, g = st.gust, blow = g && g.t && !g.done ? Math.min(1, g.t * 3) * Math.min(1, (1.05 - g.t) * 6 + 0.2) : 0; ctx.save(); ctx.lineCap = 'round';
    if (k === 0 || k === 1) for (let i = 0; i < (k ? 46 : 24); i++) { const q = (i * 0.618) % 1, sp = (k ? 90 : 26) + blow * 900, x = ((i * 113 - t * sp * (0.6 + q)) % 1080 + 1080) % 1080 - 50, y = ((i * 71 + t * (26 + q * 40) + (g ? g.dir * -60 * blow : 0)) % 600) - 30 + Math.sin(t * 2 + i) * 12; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + q * 3) + i); ctx.fillStyle = k ? ['#e8803a', '#d2483a', '#f0c048', '#b86a2a'][i % 4] : ['#ffffff', '#ffd0dc', '#fff0a8'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, k ? 6 + q * 4 : 3.4 + q * 2, k ? 3 : 2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (blow > 0) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * blow).toFixed(2) + ')'; for (let i = 0; i < 12; i++) { const y = 60 + i * 34, x = ((i * 211 - t * 1500) % 1300 + 1300) % 1300 - 180; ctx.lineWidth = 2 + (i % 3); ctx.beginPath(); ctx.moveTo(x + 220, y + g.dir * 30); ctx.quadraticCurveTo(x + 120, y + g.dir * 26, x, y - g.dir * 26); ctx.stroke(); } const u = 0.6 + 0.4 * Math.sin(t * 16); ctx.globalAlpha = blow; for (const r of st.r) { const X = r.id ? 860 : 100, Y = 280; ctx.fillStyle = 'rgba(16,18,24,0.78)'; circle(X, Y, 30); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; for (const d of [-9, 5]) { ctx.beginPath(); ctx.moveTo(X - 12, Y - g.dir * (d - 4 + u * 5) + g.dir * 7); ctx.lineTo(X, Y - g.dir * (d + 8 + u * 5) + g.dir * 7); ctx.lineTo(X + 12, Y - g.dir * (d - 4 + u * 5) + g.dir * 7); ctx.stroke(); } } ctx.globalAlpha = 1; }
    if (k === 2) for (let i = 0; i < 80; i++) { const q = (i * 0.618) % 1, x = ((i * 97 - t * (30 + q * 60) + Math.sin(t + i) * 20) % 1060 + 1060) % 1060 - 50, y = (i * 53 + t * (40 + q * 70)) % 600 - 30; ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + q * 0.5).toFixed(2) + ')'; circle(x, y, 1.4 + q * 2.6); ctx.fill(); }
    if (k === 3) { const thick = st.phase === 'charge' ? L01((gap(st) - 500) / 400) : 0.3; for (let i = 0; i < 9; i++) { const x = ((i * 190 - t * (14 + i * 4)) % 1500 + 1500) % 1500 - 270, y = 330 + (i * 67) % 150, g2 = ctx.createRadialGradient(0, 0, 10, 0, 0, 240); g2.addColorStop(0, 'rgba(190,226,196,' + (0.12 + thick * 0.14).toFixed(2) + ')'); g2.addColorStop(1, 'rgba(190,226,196,0)'); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); ctx.fillStyle = g2; ctx.fillRect(-240, -240, 480, 480); ctx.restore(); } }
    if (k === 4) { for (let i = 0; i < 130; i++) { const q = (i * 0.618) % 1, sp = 1000 + q * 700, x = ((i * 97 - t * (420 + q * 300)) % 1100 + 1100) % 1100 - 60, y = (i * 53 + t * sp) % 620 - 40, l = 18 + q * 26; ctx.strokeStyle = 'rgba(206,222,250,' + (0.14 + q * 0.24).toFixed(2) + ')'; ctx.lineWidth = 0.9 + q * 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.5, y + l); ctx.stroke(); } if (st.flash > 0) { ctx.fillStyle = 'rgba(220,232,255,' + (0.22 * st.flash / 0.4).toFixed(2) + ')'; ctx.fillRect(-20, -20, W + 40, H + 40); } } ctx.restore();
  }

  /* ---------- HUD: two bars that shrink towards the middle ---------- */
  function hud(st) {
    banner(st);
    const w = 236, y = 62, gapX = 30; for (const r of st.r) {
      const id = r.id, x0 = id ? 480 + gapX : 480 - gapX - w, n = r.max, k = Math.max(0, r.shown), real = Math.max(0, r.hp) / r.max, sh = r.hurtT > 0.5 ? Math.sin(st.clock * 60) * 3 : 0; ctx.save(); ctx.translate(sh, 0); ctx.fillStyle = 'rgba(16,18,24,0.76)'; rr(x0 - 5, y - 11, w + 10, 22, 11); ctx.fill(); ctx.save(); rr(x0, y - 6.5, w, 13, 6.5); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x0, y - 7, w, 14); const bar = (q, col) => { ctx.fillStyle = col; ctx.fillRect(id ? x0 : x0 + w * (1 - q), y - 7, w * q, 14); }; bar(k, '#fff4dc'); bar(Math.min(k, real), real < 0.34 && Math.sin(st.clock * 10) > 0 ? '#ff5a4a' : PCOL[id]); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x0, y - 6, w, 3.6); if (!st.sd) { ctx.fillStyle = 'rgba(16,18,24,0.7)'; for (let i = 1; i < n; i++) ctx.fillRect(x0 + w * i / n - 1, y - 7, 2, 14); } ctx.restore();
      at(id ? x0 + w + 16 : x0 - 16, y + 1, () => { if (r.noSh) ctx.globalAlpha = 0.35; put('sh' + id + (r.shHp < S.shHp && !st.rule.ice ? 1 : 0), 0, 0, [-38, -40, 38, 46], c => K.lists.shield(c, id, r.shHp < S.shHp && !st.rule.ice), 2); }, 0, 0.42); for (let i = 0; i < 3; i++) { const X = id ? x0 + 10 + i * 19 : x0 + w - 10 - i * 19; ctx.globalAlpha = i < r.val ? 1 : 0.32; J().ringAt(X, y + 21, 0.38, 0.9); } ctx.globalAlpha = 1; ctx.restore();
    }
    if (!G.match || G.match.phase !== 'live') return; const cap = !G.sawJoust && st.pass < 3, say = (r, what, s, up = 200) => { st.camX = st.cams[r.id]; A().prompt(st, r.id, r.x, r.gy - up, what, s); };
    if (st.phase === 'lock') { pushBar(st); for (const r of st.r) say(r, 'act', 'Tap!', 236); return; } if (st.phase !== 'charge') return;
    for (const r of st.r) { const o = foe(st, r), g = gap(st), q = st.rings.find(k => k.id === r.id && !k.done); if (g < 1000 && g > 330 && cap) { const z = zoneOf(o.aim); if (z !== 'miss' && !covers(r, z) && r.cd <= 0 && !r.noSh && !(st.rule.fog && g > FLAG)) say(r, 'act', 'Shield'); else { const open = o.noSh ? null : covers(o, 'helm') ? Z.lo : Z.hi; if (open && Math.abs(open - r.aim) > 22) say(r, open > r.aim ? 'jump' : 'down', 'Aim'); } } else if (cap && st.pass === 1 && q && Math.abs(q.h - r.aim) > 16 && Math.abs(q.x - r.x) < 720) say(r, q.h > r.aim ? 'jump' : 'down', 'Rings'); }
  }

  const statsOf = () => ({ rings: [0, 0], hits: [0, 0], helms: [0, 0], blocks: [0, 0], falls: [0, 0], shoves: [0, 0], miss: [0, 0], wins: [0, 0] });
  MODES.grandjoust = {
    S, Z, RULES, plan,
    setup(st, L) { for (const row of L.grid) row.fill('.'); st.stat = statsOf(); st.stats = { helps: 0 }; st.clock = 0; st.cams = [0, 0]; st.camX = 0; st.camY = 0; st.noHelp = !!this.testNoHelp; K.fx(st); },
    resetRound(n, info) { const st = G.mst; newRound(st, n, info); G.particles.length = 0; frame(st, 0); mirror(st); },
    go() { const st = G.mst, g = st.r.find(r => r.gold); Sfx.play('tourneyFanfare'); if (g) K.goldHelp(st, 'A golden horseshoe for ' + NAMES[g.id] + ': harder to knock off'); },
    music() { const st = G.mst; return st && st.r ? { song: st.k > 2 ? 'joustnight' : 'jousttilt' } : null; },
    step(dt) { tick(G.mst, dt, true); }, idle(dt) { const st = G.mst; if (st.r) tick(st, dt, false); }, timeUp() { return -1; },
    tiebreak() { const s = G.mst.stat; return s.hits[0] !== s.hits[1] ? { winner: s.hits[0] > s.hits[1] ? 0 : 1, reason: 'More hits landed wins the tiebreak!' } : -1; },
    backdrop() { const st = G.mst; return st.r ? backdrop(st) : false; }, draw() { const st = G.mst; if (!st.r) return; draw(st); K.hide(st); }, drawTop() { K.unhide(G.mst); }, hud() { const st = G.mst; if (st.r && G.match) hud(st); },
    stats() {
      const st = G.mst, s = st.stat; if (!s) return []; const out = [{ label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() }, { label: 'Hits landed', values: s.hits.slice() }, { label: 'On the helm', values: s.helms.slice() }, { label: 'Shield blocks', values: s.blocks.slice() }, { label: 'Rings', values: s.rings.slice() }]; if (s.shoves[0] + s.shoves[1]) out.push({ label: 'Pushes won', values: s.shoves.slice() }); const hl = K.helpLine(st.stats ? st.stats.helps : 0); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  TOURNEY.defs.grandjoust = {
    drawn: true, name: 'Grand Joust', world: 36, kind: 'versus', mode: 'grandjoust', outfit: 'champions', ownStep: true, noTiles: true, noFalls: true,
    match: { bestOf: 5 }, act: { label: 'shield' }, tagLift: 40,
    theme: { look: { day: 1, dayCol: '#fffaf2', rays: 0, haze: 0, soft: 0.1, shadow: 0.34, rim: 0.32, bevel: 0.2, deep: 0.06, bloom: 0.26, vignette: 0.16, shadowTint: '#241a3a', lightTint: '#fff0d8', sat: 1.1, contrast: 1.05 } },
    legend: {
      pip: '<kbd>W</kbd><kbd>S</kbd> aim the lance <kbd>D</kbd> gallop, hits harder <kbd>A</kbd> slow, aims steadier',
      bo: '<kbd>↑</kbd><kbd>↓</kbd> aim the lance <kbd>←</kbd> gallop, hits harder <kbd>→</kbd> slow, aims steadier',
      pad: 'stick: up and down aims, forward gallops, back is slow and steady,',
    },
    tip: 'Hit where the shield is not. Knock the other one off the horse.',
    howTo: ['The shield covers the helm or the chest, never both.', 'Rings on the way set your lance on fire: a harder hit.'],
    switches: {}, signs: [], map: K.stubMap(),
  };

  /* ---------- what they wear: the best armour in the kingdom ---------- */
  const champHelm = (g, id) => { // crest, plume, open visor
    const [a, b] = id ? ['#2f6fd8', '#dcecff'] : ['#f0702e', '#ffd26a']; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-3, -35); g.bezierCurveTo(-8, -50, -26, -50, -25, -36); g.bezierCurveTo(-24, -28, -19, -27, -18, -24); g.bezierCurveTo(-17, -32, -12, -34, -7, -31); g.closePath(); ofFillStroke(g, a, OF_INK, 1.1); g.strokeStyle = b; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-6, -35); g.bezierCurveTo(-11, -45, -21, -44, -21, -34); g.stroke();
    const m = g.createLinearGradient(-11, 0, 11, 0); m.addColorStop(0, '#5a667a'); m.addColorStop(0.35, '#f6f9fc'); m.addColorStop(0.65, '#aab6c6'); m.addColorStop(1, '#4a566a'); g.beginPath(); g.moveTo(-11.6, -19); g.bezierCurveTo(-13.4, -40, 13.4, -40, 11.6, -19); g.lineTo(8.8, -18.6); g.quadraticCurveTo(9, -26.4, 0, -26.8); g.quadraticCurveTo(-9, -26.4, -8.8, -18.6); g.closePath(); ofFillStroke(g, m, OF_INK, 1.2); g.beginPath(); g.moveTo(-10.6, -27.6); g.quadraticCurveTo(0, -24.4, 10.6, -27.6); g.lineTo(13.8, -34); g.quadraticCurveTo(0, -30.6, -9, -34); g.closePath(); ofFillStroke(g, '#d2dae4', OF_INK, 1); g.fillStyle = a; g.beginPath(); g.moveTo(-8.4, -28.4); g.quadraticCurveTo(0, -26, 9.6, -28.6); g.lineTo(10.6, -30.6); g.quadraticCurveTo(0, -27.8, -8.6, -30.4); g.fill();
    if (id) { g.beginPath(); g.arc(1, -39, 5.4, 0.5, 5.2); g.quadraticCurveTo(-1, -39.6, 5.7, -36.4); g.closePath(); ofFillStroke(g, b, OF_INK, 1); } else { g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 3.6 : 6.6, t = i * Math.PI / 8; g.lineTo(1 + Math.cos(t) * r, -39 + Math.sin(t) * r); } g.closePath(); ofFillStroke(g, b, OF_INK, 1); } g.fillStyle = '#e8c05a'; for (const s of [-1, 1]) { ofCircle(g, s * 10.8, -26, 1.6); g.fill(); }
  };
  defineOutfitPart('champPlate', { draw(c, o) {
    const g = c.g, m = g.createLinearGradient(-12, 0, 12, 0); m.addColorStop(0, '#6a7688'); m.addColorStop(0.35, '#f4f8fb'); m.addColorStop(0.62, '#aebac8'); m.addColorStop(1, '#586476'); g.beginPath(); g.moveTo(-11, -14); g.quadraticCurveTo(0, -11.6, 11, -14); g.quadraticCurveTo(13, -7, 11.4, 0); g.quadraticCurveTo(0, 2.6, -11.4, 0); g.quadraticCurveTo(-13, -7, -11, -14); g.closePath(); ofFillStroke(g, m, OF_INK, 1.1); g.beginPath(); g.moveTo(-6.6, -12.6); g.quadraticCurveTo(0, -11, 6.6, -12.6); g.lineTo(5.6, -3); g.lineTo(0, 0.8); g.lineTo(-5.6, -3); g.closePath(); ofFillStroke(g, o.a, OF_INK, 0.9); g.fillStyle = o.b; if (o.moon) { g.beginPath(); g.arc(0, -7, 3.4, 0.6, 5.3); g.quadraticCurveTo(-1.2, -7.4, 2.8, -5); g.fill(); } else { g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 2.2 : 4, t = i * Math.PI / 8; g.lineTo(Math.cos(t) * r, -7 + Math.sin(t) * r); } g.fill(); }
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 11, -12, 4.6, 3.6, s * 0.4, 0, Math.PI * 2); ofFillStroke(g, '#d2dae4', OF_INK, 1); g.fillStyle = o.a; g.beginPath(); g.ellipse(s * 11, -10.8, 3.4, 1.3, s * 0.4, 0, Math.PI * 2); g.fill(); }
  } });
  defineOutfitPart('champHelm', { layer: 'head', lift: 8, draw(c, o) { champHelm(c.g, o.moon ? 1 : 0); } });
  const PL = [['champPlate', { a: '#f0702e', b: '#ffd26a' }], ['cape', { col: '#c2401f', lining: '#ffd26a' }]], BL = [['champPlate', { a: '#2f6fd8', b: '#dcecff', moon: 1 }], ['cape', { col: '#24509e', lining: '#dcecff' }]];
  defineOutfit('champions', { pip: [...PL, ['champHelm', {}]], bo: [...BL, ['champHelm', { moon: 1 }]] }); defineOutfit('championsBare', { pip: PL, bo: BL });

  /* ---------- music and sounds ---------- */
  SONGS.jousttilt = {
    bpm: 160, vol: 0.21, root: 57, scale: 'mixolydian', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'bass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 . 0 . 4 . 2 .', comp: 'x . x x . x x .', drums: { k: 'x..x.x..', t: 'xxx.xxx.', s: '..x...x.', j: 'x.x.x.x.' },
    sec: { A: { ch: [0, 6, 3, 0], lead: ['4 - 4 5 7 - 5 4', '6 - 5 4 2 - . .', '3 - 3 5 7 - 5 3', '4 - 2 1 0 - . .'], lead2: ['7 . . 7 . . 9 .', '8 . . 6 . . 8 .', '7 . . 5 . . 7 .', '7 . 9 . 11 - . .'] }, B: { ch: [5, 3, 6, 4], lead: ['7 7 . 7 9 - 7 .', '5 5 . 5 7 - 5 .', '6 6 . 6 8 - 6 .', '4 . 5 . 6 . 8 .'] } },
  };
  const X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {})), def = (n, fn) => { X['grandjoust' + n] = fn; };
  def('Swap', function () { N(this, 0.08, 'bandpass', 1500, 0.08, { q: 1.4 }); this.tone(520, 0.07, 'triangle', 0.04, 760); });
  def('Hush', function () { N(this, 0.9, 'lowpass', 420, 0.16); this.tone(58, 0.9, 'sine', 0.12, 46); for (let i = 0; i < 3; i++) this.tone(70, 0.1, 'sine', 0.14, 40, 0.1 + i * 0.3); });
  def('Gust', function () { N(this, 1.1, 'bandpass', 640, 0.16, { q: 0.7 }); this.tone(720, 0.8, 'sine', 0.016, 420); });
  def('Thunder', function () { N(this, 0.1, 'highpass', 1800, 0.2); N(this, 1.3, 'lowpass', 240, 0.3, { delay: 0.05 }); this.tone(54, 1, 'sine', 0.13, 30, 0.05); });
  def('Miss', function () { N(this, 0.24, 'bandpass', 1000, 0.1, { q: 0.9 }); });
  def('Block', function () { this.tone(220, 0.16, 'triangle', 0.13, 90); this.tone(980, 0.24, 'square', 0.02, 760); N(this, 0.12, 'lowpass', 2000, 0.22); });
  def('Split', function () { N(this, 0.16, 'highpass', 1200, 0.2); N(this, 0.26, 'lowpass', 1500, 0.2, { delay: 0.03 }); this.tone(160, 0.2, 'triangle', 0.1, 60); });
  def('Lock', function () { this.tone(190, 0.4, 'sawtooth', 0.05, 210); this.tone(1240, 0.4, 'sine', 0.03, 1180); N(this, 0.2, 'lowpass', 1800, 0.24); });
  def('Shove', function () { this.tone(150 + Math.random() * 40, 0.07, 'triangle', 0.08, 90); N(this, 0.05, 'bandpass', 800, 0.06, { q: 1.4 }); });
  def('Crack', function () { N(this, 0.12, 'highpass', 1400, 0.24); N(this, 0.36, 'lowpass', 2100, 0.26, { delay: 0.02 }); this.tone(130, 0.34, 'triangle', 0.15, 42); for (let i = 0; i < 5; i++) this.tone(700 + i * 160, 0.04, 'square', 0.02, 300, 0.04 + i * 0.035); });
  def('Fall', function () { this.tone(900, 1, 'triangle', 0.05, 220, 0.06); N(this, 0.3, 'lowpass', 900, 0.2); });
  def('Banner', function () { N(this, 0.36, 'bandpass', 520, 0.13, { q: 0.8 }); });
  def('Hay', function () { N(this, 0.4, 'lowpass', 1500, 0.24); this.tone(170, 0.2, 'triangle', 0.1, 60); });
  def('Ice', function () { for (let i = 0; i < 7; i++) this.tone(1500 + Math.random() * 1600, 0.07, 'sine', 0.03, 900, i * 0.03); N(this, 0.14, 'highpass', 2400, 0.16); });
})();
