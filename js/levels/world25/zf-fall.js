/* Pip & Bo - 25-1 Defend the Heart: nothing hangs in the air (ZFL).
   Every block has to hang together, side by side or one on the other, with the rock below. When the ground or the fort has
   changed (st.ver), settle() looks what is still held: loose earth crumbles, and a piece of the fort that has lost its hold
   comes down in one piece (st.falls), knocks flat what it meets, and stands where it lands. A block that would land on a
   hero, on a zombie that is still up, on the heart, a pad or a trunk breaks instead, and its material goes back to the team. */
'use strict';

const ZFL = (() => {
  const { CO, RO, idx, cellAt, setCell, inHeart, isPad } = ZFK, N = CO * RO, seen = new Uint8Array(N), Q = [];
  // does a cell have something to hold on to? (all that stands is held, so one neighbour will do)
  const held = (x, y) => !!(cellAt(x, y + 1) || cellAt(x - 1, y) || cellAt(x + 1, y) || cellAt(x, y - 1));
  // everything that hangs together with cell i, among the cells for which ok(cell)
  function spread(st, i, ok, out) {
    Q.length = 0; Q.push(i); seen[i] = 1;
    while (Q.length) {
      const u = Q.pop(), x = u % CO, y = (u / CO) | 0; if (out) out.push(u);
      for (let s = 0; s < 4; s++) { const a = x + (s === 0) - (s === 1), b = y + (s === 2) - (s === 3), v = b * CO + a; if (a < 0 || a >= CO || b < 0 || b >= RO || seen[v]) continue; const c = st.cell[v]; if (c && ok(c)) { seen[v] = 1; Q.push(v); } }
    }
  }
  function settle(st) {
    if (st.heldV === st.ver) return; st.heldV = st.ver; seen.fill(0);
    for (let i = 0; i < N; i++) { const c = st.cell[i]; if (c && c.k === 'bed' && !seen[i]) spread(st, i, () => true); }
    let loose = false;
    for (let i = 0; i < N; i++) if (st.cell[i] && !seen[i]) { loose = true; const c = st.cell[i]; if (c.by >= 0) continue; const x = i % CO, y = (i / CO) | 0; setCell(x, y, null); st.fx.push({ k: 'break', x, y, kind: c.k, dig: true }); }
    if (!loose) return;
    for (let i = 0; i < N; i++) if (st.cell[i] && !seen[i]) {
      const own = []; spread(st, i, c => c.by >= 0, own); // (what is held has been seen: this stays among the loose ones)
      const L = own.map(u => [u % CO, (u / CO) | 0, st.cell[u]]); for (const [x, y] of L) setCell(x, y, null); st.falls.push({ L, dy: 0, vy: 0, n: 0, hit: [] });
    }
    st.heldV = st.ver; if (!st.told) { st.told = true; st.news = { s: 'It came loose! Every block needs something to hold it', t: 0 }; } Sfx.play('zombiefortDig');
  }
  // a block that can't stand where it comes down
  function smash(st, f, q, n) {
    const [x, y, c] = q; f.L.splice(f.L.indexOf(q), 1); st.fx.push({ k: 'break', x, y: y + n, kind: c.k, built: true });
    if (c.k === 'turret') { st.coins += ZF.turretCost; st.got(Math.max(0, c.by), 'coins', ZF.turretCost, x * T + 15, (y + n) * T); } else { const r = c.k === 'metal' || c.k === 'crystal' ? 'iron' : c.k; st.res[r]++; st.got(Math.max(0, c.by), r, 1, x * T + 15, (y + n) * T); }
  }
  const over = (r, x, y) => r.x < x + T - 2 && r.x + r.w > x + 2 && r.y < y + T - 2 && r.y + r.h > y + 2;
  function land(st, f) {
    const n = f.n, trunk = (x, y) => st.trees.some(t => t.col === x && t.row === y && ZFG.treeUp(t)); let wide = 0, x0 = 0;
    for (const q of f.L.slice()) {
      const [x, y, c] = q, Y = (y + n) * T, X = x * T; let bad = isPad(x, y + n) || inHeart(x, y + n) || trunk(x, y + n) || !!cellAt(x, y + n) || st.zs.some(z => z.hp > 0 && !z.hid && over(ZFZ.rect(z), X, Y));
      for (const p of G.players) if (!bad && p.alive && rectHit(p, X + 0.01, Y + 0.01, T - 0.02, T - 0.02)) { if (p.y + p.h < Y + 16) { p.y = Y - p.h; if (p.vy > 0) p.vy = 0; } else bad = true; }
      if (bad) { smash(st, f, q, n); continue; }
      setCell(x, y + n, c); wide++; x0 += X + 15; if (!f.L.some(([a, b]) => a === x && b === y + 1)) st.fx.push({ k: 'land', x, y: y + n, kind: c.k });
    }
    if (wide) { Sfx.play('zombiefortThud'); if (wide > 3) fxShake(0.12); }
  }
  function tick(st, dt) {
    settle(st);
    for (let i = st.falls.length - 1; i >= 0; i--) {
      const f = st.falls[i]; f.vy = Math.min(900, f.vy + 1500 * dt); f.dy += f.vy * dt; let down = false;
      while (!down && f.dy > f.n * T) {
        for (const q of f.L.slice()) if (inHeart(q[0], q[1] + f.n + 1)) smash(st, f, q, f.n);
        if (f.L.every(([x, y]) => y + f.n + 1 < RO && !cellAt(x, y + f.n + 1))) f.n++; else { f.dy = f.n * T; land(st, f); down = true; }
      }
      if (down || !f.L.length) { st.falls.splice(i, 1); continue; }
      for (const q of f.L.slice()) {
        const X = q[0] * T, Y = q[1] * T + f.dy;
        for (const z of st.zs) if (z.hp > 0 && !z.hid && !f.hit.includes(z.id) && over(ZFZ.rect(z), X, Y)) { f.hit.push(z.id); ZFZ.hurt(st, z, 2 + q[2].max * 0.3, Math.max(0, q[2].by), 1.571, 0.6); }
        if (f.dy > 5) for (const p of G.players) if (p.alive && p.y + p.h > Y + 14 && rectHit(p, X + 3, Y + 3, T - 6, T - 6)) { smash(st, f, q, Math.round(f.dy / T)); if (p.vy < 0) p.vy = 0; break; }
      }
    }
  }
  return { held, settle, tick };
})();
