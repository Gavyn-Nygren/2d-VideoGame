/* Pip & Bo - 25-1 Defend the Heart: how the zombies and the bosses move, dig, fly, throw and fall.
   A zombie z: { id, kind, cx, cy (its cell), px, py (its feet, px), hp, max, arm (a bucket's HP), act, face, stagger, ... }.
   The ones on foot step from cell to cell along ZFK.fields (walk, jump, climb, fall, dig); crows fly; the four bosses have
   their own ticks below. z.hid: under the ground, can't be hit. All numbers are in zf-data.js. */
'use strict';

const ZFZ = (() => {
  const K = ZFK, { CO, idx, cellAt, zSolid, tunOK, setCell, supported, inHeart, HX, HY } = K;
  const R = (a, b) => a + (b - a) * Math.random();
  const SIZE = { walker: [22, 32], bucket: [22, 34], digger: [22, 32], leaper: [20, 27], crow: [24, 18], bomber: [24, 32], brute: [32, 44], spitter: [26, 30], tusk: [62, 40], worm: [46, 150], behemoth: [46, 74], queen: [70, 44] };
  const rect = z => { const b = SIZE[z.kind]; return { x: z.px - b[0] / 2, y: z.py - b[1], w: b[0], h: b[1] }; };
  const mid = z => z.py - SIZE[z.kind][1] * (z.kind === 'worm' ? 0.62 : 0.55);
  const col = x => clamp(Math.floor(x / T), 0, CO - 1);
  const surfY = c => K.topRow(clamp(c, 0, CO - 1)) * T;

  function spawn(st, kind, side, under) {
    const zt = ZF.zombies[kind], x = side < 0 ? 0 : CO - 1, sp = st.spec;
    let y = ZF.surf[x] - 1;
    if (under) {
      y = ZF.surf[x] + 1 + ((st.zid * 7) % 2); // (2 at most: the shaft a digger leaves in the lane is 3 deep, which a jump gets out of)
      if (cellAt(x, y) && cellAt(x, y).k !== 'bed') setCell(x, y, null);
      st.tun[idx(x, y)] = 1; st.ver++;
      puff(x * T + T / 2, y * T + T / 2, 8, '#6b4a34');
    } else while (y > 0 && zSolid(x, y)) y--;
    const hp = Math.round(zt.hp * (zt.boss ? sp.bossK : sp.hpK) * 10) / 10;
    const z = { id: st.zid++, kind, cx: x, cy: y, px: x * T + T / 2, py: (y + 1) * T, hp, max: hp, arm: zt.arm ? zt.arm * sp.hpK : 0, side, boss: !!zt.boss,
      speed: zt.speed * sp.spdK, dig: zt.dig * sp.digK, dps: zt.dps * sp.dpsK, digK: sp.digK, face: side < 0 ? 1 : -1, act: null, flash: 0, rec: 0,
      t: Math.random() * 6, groanT: 2 + Math.random() * 6, lurch: 0.8 + Math.random() * 0.4, stagger: 0, look: (st.zid * 7 + (side > 0 ? 3 : 0)) % 6 };
    if (kind === 'crow') { z.py = R(90, 170); z.cruise = z.py; z.px = side < 0 ? -20 : ZF.W + 20; }
    if (kind === 'spitter') z.spitT = 1.5;
    if (zt.boss) { z.st = 'in'; z.s = 0; if (kind === 'tusk') z.px = side < 0 ? 44 : ZF.W - 44; if (kind === 'worm') { z.hid = true; z.st = 'dig'; z.px = side < 0 ? 40 : ZF.W - 40; } if (kind === 'queen') { z.px = side < 0 ? -60 : ZF.W + 60; z.py = 120; z.st = 'glide'; } if (kind === 'behemoth') z.throwT = 5; }
    st.zs.push(z);
    return z;
  }

  /* ---------- on foot: one step at a time ---------- */
  function choose(st, z) {
    const zt = ZF.zombies[z.kind], F = ZF.fields[zt.field], here = idx(z.cx, z.cy);
    if (K.isGoal[here] && !zSolid(z.cx, z.cy) && supported(z.cx, z.cy)) { z.act = { type: 'chew', t: 0 }; z.face = HX > z.px ? 1 : -1; return; }
    const fd = st.fields[zt.field], tmp = st.tmpMoves || (st.tmpMoves = []);
    K.movesFrom(z.cx, z.cy, zt.jump, F.digW, tmp, false, F.downPen);
    let best = -1, bv = Infinity;
    for (let k = 0; k < tmp.length; k += 2) { const to = tmp[k], v = tmp[k + 1] + fd[to] + ((to * 31 + z.id * 17) % 7) * 0.002; if (v < bv) { bv = v; best = to; } }
    if (best < 0 || bv === Infinity) { z.act = { type: 'wait', t: 0, dur: 0.5 }; return; }
    const tx = best % CO, ty = (best / CO) | 0;
    if (tx !== z.cx) z.face = tx > z.cx ? 1 : -1;
    if (zSolid(tx, ty)) { z.act = { type: 'dig', tx, ty, t: 0 }; return; }
    const kind = ty < z.cy && tx !== z.cx ? 'jump' : ty > z.cy && !tunOK(z.cx, z.cy) && !K.rough(z.cx, z.cy) ? 'fall' : ty !== z.cy ? 'climb' : 'walk';
    const dur = kind === 'fall' ? 0.13 : kind === 'jump' ? (0.45 + 0.12 * (z.cy - ty)) / Math.max(0.6, z.speed) : kind === 'climb' ? 0.7 / z.speed : 1 / z.speed;
    z.act = { type: 'move', kind, tx, ty, t: 0, dur, x0: z.cx, y0: z.cy };
  }
  function crack(st, x, y, dmg, z, own) { // a hit on one block; true when it broke
    const c = cellAt(x, y);
    if (!c || c.k === 'bed' || (own && c.by < 0)) return false;
    c.hp -= dmg; c.hit = 0.25;
    if (c.hp > 0) return false;
    broke(st, x, y, c); return true;
  }
  function broke(st, x, y, c) {
    setCell(x, y, null); st.tun[idx(x, y)] = 1;
    st.fx.push({ k: 'break', x, y, kind: c.k, built: c.by >= 0 });
    if (c.by >= 0) st.stats.lost++;
    if (c.k === 'turret') ZFG.news(st, 'A turret got knocked out!');
  }
  function walkTick(st, z, dt) {
    if (!z.act) choose(st, z);
    let a = z.act;
    // the ground went from under it (dug out by a player): drop
    if (a.type !== 'move' && a.type !== 'air' && !supported(z.cx, z.cy)) { choose(st, z); a = z.act; }
    a.t += dt;
    if (a.type === 'wait') { if (a.t >= a.dur) z.act = null; }
    else if (a.type === 'chew') {
      if (zSolid(z.cx, z.cy)) { z.act = null; return; }
      if (z.kind === 'bomber') return fuse(st, z, dt);
      ZFG.heartHit(st, z.dps * dt, z);
      if (a.t > 0.6) z.act = null; // look again now and then
    } else if (a.type === 'dig') {
      const c = cellAt(a.tx, a.ty);
      if (!c) { z.act = null; return; }
      if (z.kind === 'bomber' && c.by >= 0) return fuse(st, z, dt);
      if (z.kind === 'behemoth') return slam(st, z, a, dt);
      c.hp -= z.dig * dt; c.hit = 0.25;
      if ((st.digSfx -= dt) <= 0) { st.digSfx = 0.18; Sfx.play('zombiefortChomp', z.id & 1); }
      if (Math.random() < dt * 7) st.fx.push({ k: 'chip', x: a.tx, y: a.ty, kind: c.k, f: z.face });
      if (c.hp <= 0) { broke(st, a.tx, a.ty, c); z.act = null; }
    } else if (a.type === 'air') { // thrown over the wall by the Behemoth
      const u = Math.min(1, a.t / a.dur);
      z.px = a.x0 + (a.x1 - a.x0) * u; z.py = a.y0 + (a.y1 - a.y0) * u - Math.sin(u * Math.PI) * a.h; z.spin = u * 9;
      if (u >= 1 || (u > 0.5 && zSolid(col(z.px), Math.floor((z.py - 2) / T)))) {
        z.spin = 0; z.cx = col(z.px); let y = Math.floor((z.py - 2) / T); while (y > 0 && zSolid(z.cx, y)) y--;
        z.cy = y; z.py = (y + 1) * T; z.act = null; z.stagger = 0.9; ZFE.puff(z.px, z.py - 3, 6, 'dust', 9, { wide: 14 }); fxShake(0.1); Sfx.play('zombiefortThud');
      }
      return;
    } else if (a.type === 'move') {
      if (zSolid(a.tx, a.ty)) { z.act = null; return; } // a block went in: think again (it will dig)
      const u = Math.min(1, a.t / a.dur), x0 = a.x0 * T + T / 2, y0 = (a.y0 + 1) * T, x1 = a.tx * T + T / 2, y1 = (a.ty + 1) * T;
      if (a.kind === 'jump') { // up first, then over the top of the wall
        z.px = x0 + (x1 - x0) * clamp((u - 0.3) / 0.7, 0, 1);
        z.py = y0 + (y1 - y0) * Math.min(1, u / 0.6) - Math.sin(u * Math.PI) * 12;
      } else { z.px = x0 + (x1 - x0) * u; z.py = y0 + (y1 - y0) * u; }
      if (u >= 1) {
        z.cx = a.tx; z.cy = a.ty; z.px = x1; z.py = y1; z.act = null;
        if (a.kind === 'jump') puff(x1, y1, 3, 'rgba(255,255,255,0.4)');
        if (z.kind === 'behemoth') { fxShake(0.05); if (z.boss) ZFE.puff(x1, y1 - 3, 3, 'dust', 11, { wide: 18 }); Sfx.play('zombiefortStep'); }
      }
    }
    if (z.act === a && a.type !== 'move') { z.px = z.cx * T + T / 2 + (a.type === 'dig' ? Math.sin(z.t * 30) * 1.5 : 0); z.py = (z.cy + 1) * T; }
  }

  /* ---------- special ones ---------- */
  function fuse(st, z, dt) { z.fuse = (z.fuse || 0) + dt; z.px = z.cx * T + T / 2 + Math.sin(z.t * 60) * 1.4; if (z.fuse > 1.1) { z.hp = 0; blow(st, z, true); } }
  function blow(st, z, own) { // the pumpkin goes off: blocks near it, zombies and players too
    const x = z.px, y = z.py - 18; z.gone = true;
    ZFE.burst(x, y, 0.8); Sfx.play('zombiefortBoom'); st.fx.push({ k: 'pumpkin', x, y });
    for (let cy = z.cy - 2; cy <= z.cy + 1; cy++) for (let cx = z.cx - 2; cx <= z.cx + 2; cx++) {
      const d = Math.hypot(cx * T + 15 - x, cy * T + 15 - y), c = cellAt(cx, cy);
      if (c && c.by >= 0 && d < 74) crack(st, cx, cy, (own ? 8 : 3) * z.digK * (1 - d / 130), z, true);
    }
    for (const q of st.zs) if (q !== z && q.hp > 0 && !q.hid && Math.hypot(q.px - x, mid(q) - y) < 82) hurt(st, q, 6, z.lastBy === undefined ? -1 : z.lastBy, Math.atan2(mid(q) - y, q.px - x), 1.6);
    for (const p of G.players) if (p.alive && Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < 66) ZFG.hurtPlayer(st, p, 18, x, 1.1);
    if (Math.hypot(HX - x, HY - 30 - y) < 70) ZFG.heartHit(st, 8, z);
    if (own) st.ghosts.push(ragdoll(z, 0, 1.4));
  }
  function crowTick(st, z, dt) {
    const v = z.speed * T, gx = HX + Math.sin(z.id * 2.4) * 16, gy = HY - 62 + Math.sin(z.t * 5) * 2, far = Math.abs(z.px - HX) > 190;
    const tx = far ? HX : gx, ty = far ? z.cruise + Math.sin(z.t * 2 + z.id) * 16 : gy, d = Math.hypot(tx - z.px, ty - z.py) || 1;
    if (!far && d < 7) { z.act = { type: 'chew', t: 0 }; z.face = z.id & 1 ? 1 : -1; ZFG.heartHit(st, z.dps * dt, z); return at(z); }
    const nx = z.px + (tx - z.px) / d * v * dt, ny = z.py + (ty - z.py) / d * v * dt, cx = Math.floor((nx + Math.sign(tx - z.px) * 9) / T), cy = Math.floor((ny + (ny > z.py ? 3 : -9)) / T), c = cellAt(cx, cy);
    if (Math.abs(tx - z.px) > 3) z.face = tx > z.px ? 1 : -1;
    if (c && c.by >= 0) { // a roof or a wall in the way: peck at it
      z.act = { type: 'dig', tx: cx, ty: cy, t: 0 }; c.hp -= z.dig * dt; c.hit = 0.25;
      if (Math.random() < dt * 5) st.fx.push({ k: 'chip', x: cx, y: cy, kind: c.k, f: z.face });
      if ((st.digSfx -= dt) <= 0) { st.digSfx = 0.2; Sfx.play('zombiefortChomp', 1); }
      if (c.hp <= 0) broke(st, cx, cy, c);
      return at(z);
    }
    z.act = null; z.px = nx; z.py = c ? z.py - v * dt : ny; at(z);
  }
  function at(z) { z.cx = col(z.px); z.cy = clamp(Math.floor((z.py - 4) / T), 0, ZF.rows - 1); }
  function spitTick(st, z, dt) { // near enough and up in the open: lobs slime at a player or the heart
    z.spitT -= dt; const d = Math.abs(z.px - HX) / T;
    if (z.act && z.act.type === 'spit') {
      z.act.t += dt;
      if (z.act.t > 0.75 && !z.act.done) {
        z.act.done = true; const q = target(z), x0 = z.px + z.face * 12, y0 = z.py - 26, tt = clamp(Math.abs(q.x - x0) / 260, 0.8, 1.5), g = 720;
        st.goo.push({ x: x0, y: y0, vx: (q.x - x0) / tt, vy: (q.y - y0) / tt - g * tt / 2, g, t: 0, dps: z.digK }); Sfx.play('zombiefortSpit');
      }
      if (z.act.t > 1.25) { z.act = null; z.spitT = 2.6; z.hold = (z.hold || 9.5) - 1.1; } // (a little nearer after every shot)
      return true;
    }
    if (z.act && z.act.type === 'move') return false;
    if (d < (z.hold || 9.5) && d > 2.5 && z.cy < ZF.surf[z.cx]) { // holds its ground here
      z.face = HX > z.px ? 1 : -1;
      if (z.spitT <= 0) z.act = { type: 'spit', t: 0 }; else { if (!supported(z.cx, z.cy)) return false; z.act = null; }
      return true;
    }
    return false;
  }
  function target(z) {
    let best = null, bd = 11 * T; for (const p of G.players) if (p.alive) { const d = Math.abs(p.x - z.px); if (d < bd) { bd = d; best = p; } }
    return best ? { x: best.x + best.w / 2 + best.vx * 0.4, y: best.y + 8 } : { x: HX, y: HY - 40 };
  }
  function gooTick(st, dt) {
    for (let i = st.goo.length - 1; i >= 0; i--) {
      const g = st.goo[i]; g.t += dt; g.vy += g.g * dt; g.x += g.vx * dt; g.y += g.vy * dt; let hit = g.y > ZF.H || g.x < -30 || g.x > ZF.W + 30;
      for (const p of G.players) if (!hit && p.alive && st.inv[p.id] <= 0 && Math.hypot(p.x + p.w / 2 - g.x, p.y + p.h / 2 - g.y) < 19) { ZFG.hurtPlayer(st, p, 13, g.x, 0.5); hit = true; }
      if (!hit && Math.hypot(HX - g.x, HY - 36 - g.y) < 26) { ZFG.heartHit(st, 4); hit = true; }
      const cx = Math.floor(g.x / T), cy = Math.floor(g.y / T), c = !hit && cellAt(cx, cy);
      if (c) { if (c.by >= 0) crack(st, cx, cy, 2.2 * g.dps, null, true); hit = true; }
      if (hit) { st.goo.splice(i, 1); ZFE.drops(g.x, g.y, 9); ZFE.puff(g.x, g.y, 2, 'slime', 8); st.fx.push({ k: 'slime', x: g.x, y: g.y }); Sfx.play('zombiefortSplat'); }
    }
  }

  /* ---------- the bosses ---------- */
  function to(z, s) { z.st = s; z.s = 0; z.did = false; }
  // the first solid cell his front edge (dir) would run into: what he already stands in doesn't stop him
  const ahead = (x, y, w, h, dir) => { const cx = Math.floor((x + dir * w / 2 - (dir > 0 ? 0.01 : 0)) / T); for (let cy = Math.floor((y - 2) / T); cy >= Math.floor((y - h + 2) / T); cy--) if (zSolid(cx, cy)) return [cx, cy]; return null; };
  // Old Tusk, a dead boar: trots in, scrapes his hoof, charges until something stops him, then sees stars. A pit stops him too,
  // once: from then on he jumps when he comes to one, and rams the wall behind it in mid-air
  // out of a pit he gets only where the ground is about as high as the farm was. The top of a wall is no place for a boar
  const flatTop = c => { const r = K.topRow(c); return r >= ZF.surf[c] - 2 && r <= ZF.surf[c] + 1; };
  function wayOut(z, dir, back) { // where his leap ends: [x, y]
    const x = clamp(z.px + dir * 66, 30, ZF.W - 30), c = col(x); if (!back && K.topRow(c) >= ZF.surf[c] - 2) return [x, surfY(c)];
    for (let k = back ? 1 : 0; k < 16; k++) { const q = col(z.px) - dir * k; if (q < 1 || q > CO - 2) break; if (flatTop(q)) return [q * T + 15 - (flatTop(q - dir) ? dir * 12 : 0), surfY(q)]; }
    return back ? null : [x, surfY(c)];
  }
  function tuskTick(st, z, dt) {
    z.s += dt; const w = 50, h = 38, dir = HX > z.px ? 1 : -1, near = Math.abs(HX - z.px) < 64 && z.py <= HY + 4; let foot = 0; // (foot: the row he stands on, 0 in the air)
    const gap = x => foot && !zSolid(col(x), foot) && !zSolid(col(x), foot + 1);
    if (z.st !== 'leap') { // he has weight
      const under = [Math.floor((z.px - 16) / T), Math.floor((z.px + 16) / T)], r = Math.floor((z.py + 1) / T), on = under.some(c => zSolid(c, r)) && z.vy >= 0;
      if (on) { if (z.vy > 300) { ZFE.puff(z.px, z.py - 3, 5, 'dust', 9, { wide: 12 }); fxShake(0.12); Sfx.play('zombiefortThud'); if (z.st === 'charge' && z.py > ZF.surf[col(z.px)] * T + 8) { to(z, 'dazed'); ZFG.news(st, 'Old Tusk fell in a hole!'); } } z.vy = 0; z.py = r * T; foot = r; } else { z.vy = Math.min(760, (z.vy || 0) + 1500 * dt); z.py += z.vy * dt; }
    }
    z.vy = z.vy || 0;
    if (z.st === 'in') { // comes trotting up
      z.face = dir; const x = z.px + dir * 120 * dt;
      if (ahead(x + dir * 6, z.py, w, h, dir) || Math.abs(HX - z.px) < 420) to(z, 'aim'); else z.px = x;
      if (z.did !== 1 && z.s > 0.4) { z.did = 1; Sfx.play('zombiefortBoar'); }
    } else if (z.st === 'aim') {
      z.face = dir;
      if (!z.did) { // blocks he is wedged in get shaken loose
        z.did = true;
        for (let y = Math.floor((z.py - h + 2) / T); y <= Math.floor((z.py - 2) / T); y++) for (let x = Math.floor((z.px - w / 2) / T); x <= Math.floor((z.px + w / 2 - 0.01) / T); x++) if (zSolid(x, y)) crack(st, x, y, 9 * z.digK, z);
      }
      if (Math.random() < dt * 9) ZFE.puff(z.px - dir * 18, z.py - 3, 1, 'dust', 8, { dir: -dir }); if (z.s > 1.05) { to(z, 'charge'); z.vx = 0; Sfx.play('zombiefortBoar'); } }
    else if (z.st === 'charge') {
      z.vx = Math.min(470, (z.vx || 0) + 900 * dt); const x = z.px + z.face * z.vx * dt, b = ahead(x + z.face * 4, z.py, w, h, z.face);
      if (foot && Math.random() < dt * 24) ZFE.puff(z.px - z.face * 22, z.py - 4, 1, 'dust', 13, { dir: -z.face });
      if (z.wary && gap(z.px + z.face * 22)) { z.vy = -430; ZFE.puff(z.px - z.face * 10, z.py - 3, 4, 'dust', 12, { wide: 20 }); }
      if (near) { ZFG.heartHit(st, 9 * z.dps / 9, z); ZFE.nick(z.px + z.face * 28, z.py - 20, z.face > 0 ? 0 : 3.14, 2, '#eba9b8'); to(z, 'dazed'); z.short = true; }
      else if (b) {
        const cx = b[0], k = clamp(z.vx / 470, 0.3, 1), r0 = Math.floor((z.py - 2) / T);
        for (let y = r0 - 2; y <= r0; y++) { const c = cellAt(cx, y); if (c) crack(st, cx, y, (c.by >= 0 ? 9 : 14) * z.digK * k, z); }
        ZFE.nick(z.px + z.face * 30, z.py - 20, z.face > 0 ? 0 : 3.14, 1.4 + k); Sfx.play('zombiefortThud'); to(z, 'dazed');
      } else if (z.s > 3) to(z, 'back'); else z.px = clamp(x, 30, ZF.W - 30);
    } else if (z.st === 'dazed') { if (z.s > (z.short ? 1.3 : 2.5)) { z.short = false; to(z, z.py > ZF.surf[col(z.px)] * T + 8 ? 'leap' : 'back'); } }
    else if (z.st === 'back') { z.face = dir; const x = z.px - dir * 130 * dt; if (gap(x - dir * 22)) { z.l = wayOut(z, dir, true); to(z, z.l ? 'leap' : 'aim'); z.did = !!z.l; if (z.l) z.l = [z.px, z.py, ...z.l]; } else if (z.s > 1.25 || ahead(x - dir * 4, z.py, w, h, -dir) || x < 40 || x > ZF.W - 40) to(z, 'aim'); else z.px = x; }
    else if (z.st === 'leap') { // out of the pit he fell into, or back over it for a new run-up
      if (!z.did) { z.did = true; z.l = [z.px, z.py, ...wayOut(z, dir)]; }
      const l = z.l; if (l.length < 5) { l.push(clamp(Math.abs(l[2] - l[0]) / 170, 0.75, 1.3)); z.wary = true; z.vy = 0; z.face = dir; Sfx.play('zombiefortBoar'); }
      const u = Math.min(1, z.s / l[4]); z.px = l[0] + (l[2] - l[0]) * u; z.py = l[1] + (l[3] - l[1]) * u - Math.sin(u * Math.PI) * 70; if (u >= 1) { ZFE.puff(z.px, z.py - 3, 6, 'dust', 12, { wide: 26 }); fxShake(0.14); z.vy = 0; to(z, 'aim'); }
    }
    at(z);
  }
  // the ground he is in: the first solid cell from the farm's old surface down, so the floor of a pit where one was dug
  const bottom = c => { c = clamp(c, 0, CO - 1); let y = ZF.surf[c]; while (y < ZF.rows - 1 && !zSolid(c, y)) y++; return y; };
  const groundY = x => bottom(col(x)) * T;
  // how far the ground goes on at the same height round a spot, at most three cells each way: [left, right] in px
  function level(x) { const c = col(x), r = bottom(c); let a = c, b = c; while (a > 0 && c - a < 3 && bottom(a - 1) === r) a--; while (b < CO - 1 && b - c < 3 && bottom(b + 1) === r) b++; return [a * T, (b + 1) * T]; }
  // the Grave Worm: a mound runs along the ground; where it stops, he comes up and bites what stands there. Where the ground
  // drops the mound sinks away and comes up again on the new level (z.up: how much of it shows)
  function wormTick(st, z, dt) {
    z.s += dt; if (z.gy === undefined) { z.gy = groundY(z.px); z.up = 1; }
    if (z.st !== 'dig') { z.up = Math.min(1, z.up + dt * 9); z.gy += (groundY(z.px) - z.gy) * Math.min(1, dt * 9); z.py = z.gy; }
    if (z.st === 'dig') {
      z.hid = true;
      if (!z.did) {
        z.did = true; z.goal = null; const s = z.side, a = s < 0 ? 2 : CO - 3, b = s < 0 ? ZF.heart.c0 - 2 : ZF.heart.c1 + 2;
        for (let c = a; s < 0 ? c <= b : c >= b; c -= s) { let own = false; const r = bottom(c); for (let y = r - 6; y <= r; y++) { const q = cellAt(c, y); if (q && q.by >= 0) own = true; } if (own) { z.goal = c * T + 15; break; } } // (what he can't reach from there doesn't count)
        if (z.goal == null) z.goal = b * T + 15;
        const [lo, hi] = level(z.goal); z.goal = clamp(hi - lo < 88 ? (lo + hi) / 2 : clamp(z.goal, lo + 44, hi - 44), z.goal - 30, z.goal + 30); // (all of him over firm ground)
      }
      const d = z.goal - z.px, v = 175 * dt; z.face = d > 0 ? 1 : -1;
      if (Math.abs(d) > v) z.px += Math.sign(d) * v; else { z.px = z.goal; to(z, 'warn'); Sfx.play('zombiefortRumble'); }
      const g = groundY(z.px), even = Math.abs(z.gy - g) < 2 && groundY(z.px - 26) === g && groundY(z.px + 26) === g; z.up = clamp(z.up + (even ? 1 : -1) * dt * 9, 0, 1); if (!z.up) z.gy = g; z.py = z.gy;
      if (z.up > 0.5 && Math.random() < dt * 22) ZFE.puff(z.px + R(-14, 14), z.py - 2, 1, 'dust', 7); if (Math.random() < dt * 5) fxShake(0.05);
    } else if (z.st === 'warn') { fxShake(0.06); if (Math.random() < dt * 30) FX.dust(z.px + R(-20, 20), z.py, 0, 2); if (z.s > 1.15) { to(z, 'out'); z.hid = false; ZFE.bits(z.px, z.py - 6, 'dirt', 12, 330); ZFE.puff(z.px, z.py - 8, 7, 'dust', 16, { wide: 34, up: 3 }); Sfx.play('zombiefortWorm'); fxShake(0.3); } }
    else if (z.st === 'out') {
      if (z.s > 0.4 && !z.did) {
        z.did = true; const c0 = col(z.px), r = bottom(c0); let n = 0;
        for (let c = c0 - 1; c <= c0 + 1; c++) for (let y = r - 6; y <= r; y++) { const q = cellAt(c, y); if (q && q.by >= 0) { crack(st, c, y, (c === c0 ? 11 : 6) * z.digK, z, true); n++; } }
        if (Math.abs(HX - z.px) < 112) ZFG.heartHit(st, 9 * z.dps / 9, z);
        for (const p of G.players) if (p.alive && Math.abs(p.x + p.w / 2 - z.px) < 46 && z.py - p.y < 190) ZFG.hurtPlayer(st, p, 22, z.px, 1.3);
        ZFE.nick(z.px, z.py - 40, 1.57, n ? 2.4 : 1.4); Sfx.play('zombiefortThud');
      }
      if (z.s > 4.6) to(z, 'sink');
    } else if (z.st === 'sink') { if (z.s > 0.6) { if (Math.random() < 0.34) z.side = -z.side; to(z, 'dig'); } }
    at(z); z.cy = clamp(bottom(z.cx) - 2, 0, 25);
  }
  // the Crow Queen: sweeps over the fort dropping eggs, then rests on the tallest tower and calls her crows
  function queenTick(st, z, dt) {
    z.s += dt;
    if (z.st === 'glide') {
      const dir = z.side < 0 ? 1 : -1; z.face = dir; z.px += dir * 215 * dt; if (z.high === undefined || z.s < dt * 1.5) { let r = 9; for (let c = 4; c < CO - 4; c++) r = Math.min(r, K.topRow(c)); z.high = clamp(r * T - 96, 104, 152); } // (above the highest tower, but clear of the cards at the top where she can)
      z.py += (z.high + Math.sin(z.t * 1.7) * 26 - z.py) * Math.min(1, dt * 1.6);
      if ((z.egg = (z.egg === undefined ? 1.6 : z.egg) - dt) <= 0 && Math.abs(z.px - HX) < 480) { z.egg = 0.95; st.eggs.push({ x: z.px, y: z.py + 12, vy: 40, vx: dir * 60, k: z.digK, t: 0 }); Sfx.play('zombiefortEgg'); }
      if (dir > 0 ? z.px > ZF.W - 150 : z.px < 150) { z.side = -z.side; z.laps = (z.laps || 0) + 1; if (z.laps >= 2) { z.laps = 0; to(z, 'come'); } }
    } else if (z.st === 'come') {
      if (!z.did) { z.did = true; let best = null; for (let c = 4; c < CO - 4; c++) { const r = K.topRow(c), q = cellAt(c, r); if (q && q.by >= 0 && (!best || r < best[1])) best = [c, r]; } z.seat = best ? [best[0] * T + 15, best[1] * T] : [HX, HY - 62]; }
      const d = Math.hypot(z.seat[0] - z.px, z.seat[1] - z.py), v = 260 * dt; z.face = z.seat[0] > z.px ? 1 : -1;
      if (d < v) { z.px = z.seat[0]; z.py = z.seat[1]; to(z, 'perch'); Sfx.play('zombiefortCaw'); for (const s of [-1, 1]) spawn(st, 'crow', s); st.waveTotal += 2; } else { z.px += (z.seat[0] - z.px) / d * v; z.py += (z.seat[1] - z.py) / d * v; }
    } else if (z.st === 'perch') {
      const cx = col(z.px), cy = Math.round(z.py / T), c = cellAt(cx, cy);
      if (c && c.by >= 0) { if (crack(st, cx, cy, 3 * z.digK * dt, z, true)) z.py += 2; } else if (Math.hypot(z.px - HX, z.py - HY + 62) < 30) ZFG.heartHit(st, z.dps * dt, z); else z.py += 200 * dt;
      if (z.s > 4.4) { to(z, 'glide'); z.egg = 1.2; }
    }
    at(z);
  }
  function eggTick(st, dt) {
    for (let i = st.eggs.length - 1; i >= 0; i--) {
      const e = st.eggs[i]; e.t += dt; e.vy += 620 * dt; e.x += e.vx * dt; e.y += e.vy * dt; const cx = Math.floor(e.x / T), cy = Math.floor((e.y + 8) / T); let hit = e.y > ZF.H || !!cellAt(cx, cy) || inHeart(cx, cy);
      for (const p of G.players) if (p.alive && Math.hypot(p.x + p.w / 2 - e.x, p.y + p.h / 2 - e.y) < 22) hit = true;
      if (!hit) continue;
      st.eggs.splice(i, 1); ZFE.burst(e.x, e.y, 0.45, 'slime'); Sfx.play('zombiefortBoom');
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) crack(st, x, y, (x === cx && y === cy ? 5 : 2) * e.k, null, true);
      for (const p of G.players) if (p.alive && Math.hypot(p.x + p.w / 2 - e.x, p.y + p.h / 2 - e.y) < 48) ZFG.hurtPlayer(st, p, 14, e.x, 0.9);
      if (Math.hypot(HX - e.x, HY - 34 - e.y) < 46) ZFG.heartHit(st, 5);
    }
  }
  // the Behemoth: walks like the others, but breaks walls with both fists, and throws zombies over them
  function slam(st, z, a, dt) {
    if (a.t > 0.85 && !a.hit) {
      a.hit = true; const x = z.px + z.face * 26;
      for (let y = a.ty - 1; y <= a.ty + 1; y++) { const c = cellAt(a.tx, y); if (c && (y === a.ty || c.by >= 0)) crack(st, a.tx, y, (y === a.ty ? 12 : 7) * z.digK, z); }
      if (a.tx !== z.cx) crack(st, a.tx + z.face, a.ty, 5 * z.digK, z, true);
      for (const p of G.players) if (p.alive && Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - (z.py - 20)) < 74) ZFG.hurtPlayer(st, p, 20, z.px, 1.4);
      ZFE.nick(x, a.ty * T + 15, z.face > 0 ? 0 : 3.14, 2.4); ZFE.ring(x, z.py - 8, 70, '#e8d2a4', 0.4); Sfx.play('zombiefortThud');
    }
    if (a.t > 1.3) z.act = null;
  }
  function behemothTick(st, z, dt) {
    z.throwT -= dt; const a = z.act;
    if (a && a.type === 'throw') {
      a.t += dt; z.face = HX > z.px ? 1 : -1;
      if (a.t > 0.9 && !a.done) {
        a.done = true; const q = spawn(st, st.wave > 13 && Math.random() < 0.4 ? 'bucket' : 'walker', z.side); st.waveTotal++;
        const x1 = clamp(HX - z.face * R(60, 130), 40, ZF.W - 40); q.act = { type: 'air', t: 0, dur: 1.15, x0: z.px, y0: z.py - 70, x1, y1: surfY(col(x1)), h: 150 }; q.px = z.px; q.py = z.py - 70; q.face = z.face; Sfx.play('zombiefortThrow');
      }
      if (a.t > 1.4) { z.act = null; z.throwT = 6.5; }
      return;
    }
    const d = Math.abs(z.px - HX) / T;
    if (z.throwT <= 0 && (!a || a.type === 'dig') && d > 4.5 && d < 17 && z.cy < ZF.surf[z.cx]) { z.act = { type: 'throw', t: 0 }; return; }
    walkTick(st, z, dt);
  }
  const BOSS = { tusk: tuskTick, worm: wormTick, queen: queenTick, behemoth: behemothTick };

  /* ---------- each step ---------- */
  function tick(st, z, dt) {
    z.t += dt; z.flash = Math.max(0, z.flash - dt); z.rec *= Math.exp(-dt * 11);
    if ((z.groanT -= dt) <= 0) { z.groanT = 4 + Math.random() * 7; if (Math.random() < 0.5) Sfx.play(z.kind === 'crow' ? 'zombiefortCaw' : 'zombiefortGroan', z.id & 1); }
    if (z.stagger > 0 && !(z.act && z.act.type === 'air')) { z.stagger -= dt; if (z.kind === 'crow') z.py += 20 * dt; return; }
    if (BOSS[z.kind]) return BOSS[z.kind](st, z, dt);
    if (z.kind === 'crow') return crowTick(st, z, dt);
    if (z.kind === 'spitter' && !(z.act && z.act.type === 'air') && spitTick(st, z, dt)) return;
    walkTick(st, z, dt);
  }
  // how much of a hit gets through right now (bosses have good and bad moments)
  function weak(z) { return z.kind === 'tusk' ? (z.st === 'dazed' ? 2 : z.st === 'charge' ? 0.5 : 1) : z.kind === 'queen' ? (z.st === 'perch' ? 1.7 : 1) : z.kind === 'behemoth' ? (z.act && z.act.type === 'throw' ? 1.6 : 1) : 1; }
  const ragdoll = (z, a, k) => ({ x: z.px, y: z.py, face: z.face, kind: z.kind, look: z.look, id: z.id, t: 0, vx: Math.cos(a) * 130 * k, vy: -90 - 130 * k + Math.sin(a) * 40, rot: 0, vr: (Math.cos(a) >= 0 ? 1 : -1) * (3 + 4 * k), floor: 0, boss: z.boss });
  function hurt(st, z, dmg, by, ang = 0, push = 1) {
    if (z.hp <= 0 || z.hid) return;
    const w = weak(z); dmg *= w; if (!z.boss) z.flash = 0.12; else if (!(z.pale > z.t)) { z.flash = 0.1; z.pale = z.t + 0.45; } z.lastBy = by; z.rec = clamp(Math.cos(ang) * 0.5 * push, -0.7, 0.7);
    if (z.arm > 0) { z.arm -= dmg; ZFE.sparks(z.px + z.face * 6, z.py - 30, 5, '#f3dfa8'); Sfx.play('zombiefortTonk', by >= 0 ? by : 0); if (z.arm <= 0) { st.fx.push({ k: 'bucket', x: z.px, y: z.py - 34, a: ang }); z.stagger = 0.35; } return; }
    z.hp -= dmg;
    if (!z.boss) z.stagger = Math.max(z.stagger || 0, z.kind === 'brute' ? 0.06 : 0.12);
    st.fx.push({ k: 'hit', x: z.px, y: mid(z), a: ang, w, kind: z.kind });
    Sfx.play('zombiefortHit', by >= 0 ? by : 0);
    if (z.hp <= 0) fall(st, z, by, ang, push);
  }
  function fall(st, z, by, ang, push) {
    const zt = ZF.zombies[z.kind];
    st.coins += zt.coins; st.stats.coins += zt.coins;
    if (by >= 0) st.stats.downed[by]++; else st.stats.turret++;
    ZFG.pop(st, z.px, mid(z) - 16, zt.coins);
    if (st.phase === 'wave') { st.charge = Math.min(ZFG.blastNeed(st), st.charge + (z.boss ? 10 : 1)); for (let i = 0; i < (z.boss ? 8 : 1); i++) st.sparks.push({ x: z.px + R(-10, 10), y: mid(z), t: -i * 0.06, vx: R(-60, 60), vy: R(-160, -60) }); }
    if (z.kind === 'bomber' && !z.gone) blow(st, z, false);
    st.ghosts.push(ragdoll(z, ang, push)); if (st.ghosts.length > 40) st.ghosts.shift();
    Sfx.play('zombiefortDown', by >= 0 ? by : 0);
    if (z.boss) { st.stats.bosses++; st.bossDown = 0.01; st.show = { x: z.px - 260, y: z.py - 230, w: 520, h: 300, t: 1.5 }; ZFE.burst(z.px, mid(z), 1.4); Sfx.play('zombiefortBossDown'); ZFG.news(st, zt.boss + ' is down! +' + zt.coins + ' coins'); }
  }
  return { spawn, rect, mid, tick, hurt, crack, gooTick, eggTick, SIZE, col, weak, groundY, level, blow };
})();
