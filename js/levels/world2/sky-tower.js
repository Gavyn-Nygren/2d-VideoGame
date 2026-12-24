/* Pip & Bo - 2-2 Sky Tower (rebuilt Dec 2026): build a skyscraper from the street up to the stars, a storey at a time, while
   standing on its roof. A crane swings the next storey overhead with two pull cords under it, an orange one and a blue one.
   Each hero jumps up and hangs on their own cord; with both of them on it, the storey drops where it is and they pop out of
   its roof. Dropped right on top it is a Perfect; off to a side the tower leans over (too far and floors come down).
   Whoever hangs first can swing their legs (left and right) to slow the storey for the other.
   On the way: roofs that do things (trampolines, ice, a treadmill, fans, a pool), wind, a grumpy thundercloud, Bertie the
   giant ape (stomp the hand in your colour, then drop a hat shop on his head), low gravity and space junk, and a star for
   the top. Pictures: sky-tower-art.js. Sky: SkyTowerSky in js/backdrops/world2.js. */
'use strict';

const SK = {
  gy: 84 * T, cx: 32 * T, FH: 78, W: 240, mark: 90, cord: 58,
  last: 21,                       // storeys when the star goes on
  apeAt: 14,                      // Bertie comes when this many are up
  // how high the cords' ends hang over each kind of roof
  hang: { bounce: 146, fan: 146, pool: 88 },
  // the swing of the load for each storey (by how many are up): half width px, speed
  swing: n => [Math.min(190, 104 + n * 6), Math.min(2.5, 1.5 + n * 0.055)],
  swap: { 4: 1, 11: 1, 15: 1, 18: 1, 20: 1 },   // loads with the cords the other way round
};

const SK_LAND = Land.make(64, 90, m => { m.fill(0, 84, 64, 6, '%'); m.put(29, 80, '1'); m.put(34, 80, '2'); });

(() => {
  const LV = LEVELS.find(l => l.name === 'Sky Tower');
  for (const k of ['map', 'signs', 'medals', 'switches', 'build']) delete LV[k];
  Object.assign(LV, SK_LAND, {
    mode: 'skytower', drawn: true, big: true, respawn: 'safe', recordName: 'Sky Tower 2', outfit: 'steeplejacks', passPartners: true, ownArt: '%',
    cam: { zoom: 1.1, min: 0.5, look: 0, pad: [200, 200], y: 0.5, leash: false },
    theme: { terrain: { base: 'castle', col: '#8f93a8', col2: '#6f7389', top: 'none' }, look: { day: 1, dayCol: '#fff6e4', sunCol: '#fff0b4', sun: [780, 120], rays: 0.28, mist: 0.03, bloom: 0.3 } },
    music: 'blocks', tip: 'Jump up and grab the cord in your colour. Both on? Down comes the next floor!',
    legend: '<kbd>◀</kbd><kbd>▶</kbd> run <kbd>▲</kbd> jump and grab <kbd>▼</kbd> let go', howTo: ['Grab your own cord right over your mark', 'Hanging alone? Push left and right to slow it down'],
  });
})();

Object.assign(Sfx.extra, {
  skGrab() { this.tone(520, 0.06, 'triangle', 0.06, 780); this.noise(0.05, { f: 1800, to: 900, vol: 0.03 }); },
  skThud() { this.tone(96, 0.3, 'triangle', 0.17, 44); this.noise(0.16, { f: 800, to: 160, vol: 0.12 }); },
  skPerfect() { const k = Math.pow(2, Math.min(9, G.mst.combo || 0) / 12); [523, 659, 784, 1047].forEach((f, i) => this.tone(f * k, 0.16, 'triangle', 0.055, null, i * 0.055)); },
  skMeh() { this.tone(300, 0.14, 'triangle', 0.05, 220); },
  skCreak() { for (let i = 0; i < 3; i++) this.tone(150 - i * 18, 0.22, 'sawtooth', 0.03, 118 - i * 16, i * 0.17); },
  skCrumble() { this.noise(0.9, { f: 900, to: 120, vol: 0.14 }); this.tone(70, 0.6, 'sawtooth', 0.07, 34); },
  skBoing() { this.tone(210, 0.16, 'sine', 0.07, 520); },
  skWind() { this.noise(1.5, { f: 420, to: 1200, vol: 0.05 }); },
  skRumble() { this.tone(64, 0.6, 'sawtooth', 0.06, 40); this.noise(0.5, { f: 260, to: 90, vol: 0.06 }); },
  skZap() { this.noise(0.22, { f: 5200, to: 700, vol: 0.13 }); this.tone(1500, 0.12, 'sawtooth', 0.06, 160); },
  skRoar() { this.tone(118, 0.9, 'sawtooth', 0.14, 58); this.tone(171, 0.7, 'square', 0.05, 80, 0.05); this.noise(0.8, { f: 620, to: 160, vol: 0.13 }); },
  skSlam() { this.tone(80, 0.34, 'triangle', 0.2, 32); this.noise(0.2, { f: 700, to: 100, vol: 0.16 }); },
  skOw() { this.tone(330, 0.32, 'sawtooth', 0.08, 180); this.tone(420, 0.26, 'square', 0.04, 220, 0.03); },
  skBeep() { this.tone(980, 0.06, 'square', 0.03); this.tone(980, 0.06, 'square', 0.03, null, 0.13); },
  skJoy() { [392, 494, 587, 784, 988].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.07, f * 1.02, i * 0.08)); },
  skLight() { this.tone(660 + (G.mst.lit || 0) * 34, 0.07, 'triangle', 0.035); },
});

MODES.skytower = {
  medals: { bronze: 'The star is on top', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'perfect', gold: 13, silver: 6, more: true, word: 'perfect drop' }, { key: 'falls', gold: 4, silver: 10, word: 'accident' }] },
  medalValues() { return { perfect: G.mst.perfect }; },
  stats() { return [['Perfect drops', String(G.mst.perfect)], ['Best run of them', String(G.mst.best)]]; },
  legend: '<kbd>◀</kbd><kbd>▶</kbd> run <kbd>▲</kbd> jump and grab <kbd>▼</kbd> let go',
  mid: p => p.x + p.w / 2, feet: p => p.y + p.h,

  setup(st) {
    Object.assign(st, {
      n: 1, X: [0], ids: ['lobby'], mode: 'arrive', t: 0, clock: 0, load: null, held: [false, false], heldT: [0, 0], perfect: 0, combo: 0, best: 0, sway: 0, jx: 0, jv: 0, sq: 0, joy: 0,
      roof: Movers.add({ kind: 'roof', x: SK.cx - 120, y: SK.gy - 78, w: 240, h: 12 }), ledge: [0, 1, 2].map(() => Movers.add({ kind: 'ledge', x: 0, y: 0, w: 240, h: 10, off: true })),
      wasG: [true, true], vx0: [0, 0], wind: { t: 4, k: 0, dir: 1, warn: 0 }, storm: 0, cloud: null, sats: [], satT: 3, ape: null, friend: 0, debris: [], eve: 0, side: 1, lit: 0, low: false, pop: 0, flat: null,
    });
    this.next(st); this.dress(); Cam.lock({ x: 0, y: 14, w: 64 * T, h: 90 * T - 14 });
  },
  dress() {
    const K = BlockKit, P = (l, x, box, key, paint) => Props.add(l, x, SK.gy, box, 'sk' + key, paint), cx = SK.cx;
    P('back', cx, [-960, -40, 960, 180], 'road', c => { c.fillStyle = '#c9cfdd'; c.fillRect(-960, -6, 1920, 20); c.fillStyle = '#eef1f8'; c.fillRect(-960, -6, 1920, 4); c.fillStyle = '#9097ad'; for (let i = 0; i < 40; i++) c.fillRect(-960 + i * 48, -2, 2, 16); c.fillStyle = '#585e78'; c.fillRect(-960, 14, 1920, 170); c.fillStyle = '#6b718c'; c.fillRect(-960, 14, 1920, 5); c.fillStyle = '#ffe06a'; for (let i = 0; i < 24; i++) c.fillRect(-950 + i * 80, 66, 44, 6); });
    [[-760, 190, 330, '#ff9d8a', 41], [-560, 150, 200, '#8fd39a', 42], [-395, 130, 280, '#ffd86a', 43], [420, 150, 240, '#c9a4ff', 44], [590, 160, 340, '#7fc6ea', 45], [790, 190, 220, '#ffb84a', 46]].forEach(([x, w, h, col, s]) => P('back', cx + x, [-w * 0.6, -h - w * 1.1, w * 0.6, 6], 'tw' + s, c => K.tower(c, 0, 0, w, h, col, s)));
    for (const [x, s] of [[-690, 1], [-470, 2], [-300, 3], [330, 4], [505, 5], [700, 6]]) P('back', cx + x, [-60, -110, 60, 6], 'tr' + s, c => K.tree(c, 0, 0, 86 + s * 5, ['#6cbf5c', '#86cc5e', '#58ab50'][s % 3], s));
    for (const x of [-620, -230, 230, 640]) P('mid', cx + x, [-20, -120, 20, 4], 'lamp', c => { c.fillStyle = '#33364a'; c.fillRect(-2.6, -96, 5.2, 96); c.fillRect(-8, -5, 16, 5); c.fillStyle = '#ffcf33'; rrOn(c, -11, -112, 22, 18, 5); c.fill(); c.fillStyle = '#fff6cc'; rrOn(c, -8, -109, 16, 12, 3); c.fill(); });
  },

  // ---------- where things are
  roofOf(st) { return st.n >= SK.last + 1 ? 'plain' : (SKart.floors[st.ids[st.n - 1]] || {}).roof || 'plain'; },
  ry(st) { return SK.gy - st.n * SK.FH; },
  swayAt(st, k) { return (st.sway + st.jx) * Math.pow((k + 1) / st.n, 1.5); },
  floorX(st, k) { return SK.cx + st.X[k] + this.swayAt(st, k); },
  tx(st) { return this.floorX(st, st.n - 1); },
  // the crane swings about here: over the middle of the street, pulled most of the way to where the tower leans
  swingMid(st) { return SK.cx + st.X[st.n - 1] * 0.7 + st.wind.k * st.wind.dir * 42; },
  hangAt(st) { return st.low ? 106 : SK.hang[this.roofOf(st)] || 94; },
  // the end of hero id's cord
  sideOf(st, id) { return (id ? 1 : -1) * (st.load && st.load.swap ? -1 : 1); },
  cordX(st, id) { const L = st.load; return L ? L.x + this.sideOf(st, id) * SK.mark + (st.held[id] ? 0 : clamp(-L.v * 0.03, -9, 9)) : 0; },
  cordY(st) { return this.ry(st) - (st.load.hang || this.hangAt(st)) + (st.load.up || 0); },

  // the next storey comes in on the crane
  next(st) {
    st.side = -st.side; const n = st.n, star = n >= SK.last, [A, w] = SK.swing(n), ids = star ? ['star'] : [SKart.order[n]]; if (!star && st.combo && st.combo % 3 === 0 && n + 1 !== SK.apeAt && n + 1 < SK.last && !st.dbl) { ids.push(SKart.order[n + 1]); st.dbl = true; HUD.say('Double floor!', 1.8); } else st.dbl = false;
    st.load = { ids, x: SK.cx + st.side * 560, v: 0, y: 0, A: star ? 150 : A, w: star ? 1.7 : w, swap: !!SK.swap[n], hang: this.hangAt(st), tilt: 0, up: 0, hit: 0 }; st.mode = 'arrive'; st.t = 0;
  },

  pre(dt) {
    const st = G.mst; st.clock += dt; for (const p of G.players) st.vx0[p.id] = p.vx;
    const lean = st.X[st.n - 1], amp = st.friend ? 1.2 : 1.6 + Math.abs(lean) * 0.085; st.jv += (-st.jx * 90 - st.jv * 5) * dt; st.jx = clamp(st.jx + st.jv * dt, -40, 40); st.sway = Math.sin(st.clock * 1.9) * amp + (st.wind.k ? st.wind.dir * st.wind.k * 7 : 0);
    Movers.to(st.roof, this.tx(st) - 120, this.ry(st)); st.ledge.forEach((m, i) => { const k = st.n - 2 - i; m.off = k < 0; if (k >= 0) Movers.to(m, this.floorX(st, k) - 120, SK.gy - (k + 1) * SK.FH); });
  },

  step(dt) {
    const st = G.mst, jy = this.ry(st) - (st.load && st.load.hang || this.hangAt(st)) - SK.cord - 78 * (st.load ? st.load.ids.length : 1) - 66 - (st.ape ? 90 : 0); st.jy = st.jy === undefined ? jy : st.jy + (jy - st.jy) * Math.min(1, dt * 5); st.t += dt; st.sq = Math.max(0, st.sq - dt * 2.6); st.joy = Math.max(0, st.joy - dt * 0.7); st.pop = Math.max(0, st.pop - dt); if (st.flat && (st.flat.t -= dt) <= 0) st.flat = null;
    this.roofStep(st, dt); this.loadStep(st, dt); if (G.mode !== 'play') return;
    if (!st.ape) { this.windStep(st, dt); this.cloudStep(st, dt); this.satStep(st, dt); } else this.apeStep(st, dt);
    st.storm = approach(st.storm, st.n >= 10 && st.n <= SK.apeAt && !st.friend ? 1 : 0, dt * 0.5); for (const d of st.debris) { d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; } st.debris = st.debris.filter(d => d.y < this.ry(st) + 900);
    for (const p of G.players) if (p.alive && !st.held[p.id] && st.mode !== 'drop' && this.feet(p) > this.ry(st) + 300) { FX.word('Waaah!', this.mid(p), p.y - 30, '#fff', 20); kill(p); }
    if (st.friend && !st.ape) st.friend = Math.min(1, st.friend + dt * 0.8); this.camera(st);
  },
  camera(st) {
    if (st.mode === 'end') return; const r = this.ry(st), up = st.ape ? 350 : this.hangAt(st) + (st.load && st.load.ids[1] ? 78 : 0) + 204, h = Math.max(500, up + 192); st.camH = st.camH ? st.camH + (h - st.camH) * 0.02 : h; const w = st.camH * W / H; Cam.show(SK.cx + st.X[st.n - 1] * 0.6 - w / 2, r - up - (h - up - 192) / 2, w, st.camH, 0.3);
  },

  // ---------- what the roof does to the heroes
  roofStep(st, dt) {
    const kind = this.roofOf(st), r = this.ry(st); st.low = st.n > SK.apeAt; for (const p of G.players) {
      if (!p.alive || st.held[p.id]) { st.wasG[p.id] = false; continue; } const on = p.grounded && p.onMover === st.roof, was = st.wasG[p.id];
      if (st.low && !p.grounded) { if (was && p.vy < -500) p.vy *= 0.74; p.vy -= PHYS.g * 0.55 * dt; }
      if (on) {
        if (kind === 'bounce') { p.vy = p.input.jump ? -815 : -520; p.grounded = false; p.coyote = 0; st.jv += (Math.random() - 0.5) * 10; if (!was) { Sfx.play('skBoing', p.id); FX.ring(this.mid(p), r, 30, '#ff8fd0', 3, 0.3); } }
        if (kind === 'ice') p.vx = st.vx0[p.id] + clamp(p.vx - st.vx0[p.id], -520 * dt, 520 * dt); if (kind === 'belt') moveX(p, 62 * dt, true); if (kind === 'pool') { p.vx = clamp(p.vx, -130, 130); if (!was) FX.splash(this.mid(p), r - 9, 0.7, '#a8e4f8'); else if (Math.abs(p.vx) > 60 && Math.random() < dt * 9) FX.splash(this.mid(p), r - 8, 0.25, '#a8e4f8'); }
      } else if (kind === 'fan' && !p.grounded && p.input.jump && Math.abs(this.mid(p) - this.tx(st)) < 126 && this.feet(p) < r && this.feet(p) > r - 170) { p.vy = Math.max(-300, p.vy - (PHYS.g + 700) * dt); if (Math.random() < dt * 14) FX.smoke(this.mid(p), this.feet(p), 1, 'rgba(235,244,255,0.5)', 5); }
      st.wasG[p.id] = p.grounded || (kind === 'bounce' && on);
      // space for two on a small roof: they gently make way for each other
      const o = other(p); if (o.alive && p.grounded && o.grounded && !st.held[o.id] && Math.abs(o.x - p.x) < 16 && Math.abs(o.y - p.y) < 8 && !p.input.left && !p.input.right) moveX(p, (p.x - o.x || p.id - 0.5) > 0 ? 40 * dt : -40 * dt, true);
    }
  },

  // ---------- the load, the cords, the drop
  loadStep(st, dt) {
    const L = st.load;
    if (st.mode === 'end') { this.endStep(st, dt); return; } if (st.mode === 'land' && st.t > 0.62) { if (st.n === SK.apeAt && !st.friend) this.apeStart(st); else this.next(st); return; } if (!L) return;
    if (st.mode === 'arrive') { const e = Math.min(1, st.t / 1.05), k = 1 - Math.pow(1 - e, 3), x0 = SK.cx + st.side * 560, x1 = this.swingMid(st) + st.side * L.A, was = L.x; L.x = x0 + (x1 - x0) * k; L.v = (L.x - was) / dt; L.up = 0; if (e >= 1) { st.mode = 'swing'; L.v = 0; st.t = 0; } }
    else if (st.mode === 'swing') {
      const c = this.swingMid(st), d = L.x - c, one = st.held[0] !== st.held[1] ? (st.held[0] ? 0 : 1) : -1; let a = -L.w * L.w * d; if (one >= 0) { const p = G.players[one], m = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0); a += m * 400; L.v *= 1 - dt * 0.12; if (m && Math.random() < dt * 3) Sfx.play('byMotor'); } else { const A2 = d * d + L.v * L.v / (L.w * L.w); L.v *= 1 + clamp((L.A * L.A - A2) / (L.A * L.A), -1, 1) * dt * 0.9; } L.v += a * dt; L.x += L.v * dt; if (Math.abs(d) > L.A + 60) { L.x = c + Math.sign(d) * (L.A + 60); L.v *= -0.2; }
      const want = one >= 0 ? this.sideOf(st, one) * 0.07 : 0; L.tilt += (want - L.tilt) * dt * 5; L.up = st.ape && st.ape.mode !== 'dizzy' ? -360 : approach(L.up, 0, dt * 420);
      for (const p of G.players) {
        const id = p.id; if (st.held[id]) { st.heldT[id] += dt; if (p.input.down || !p.alive || p.stun > 0) { this.letGo(st, p); continue; } } else if (p.alive && p.stun <= 0 && !p.grounded && L.up > -20 && !(st.noGrab && st.noGrab[id] > 0)) { const ex = this.cordX(st, id), ey = this.cordY(st); if (Math.abs(this.mid(p) - ex) < 13 && p.y < ey + 3 && p.y > ey - SK.cord) { st.held[id] = true; st.heldT[id] = 0; Sfx.play('skGrab', id); FX.glint(ex, ey); rumble(id, 0.3, 0.3, 60); L.hit = 1; } }
        if (st.noGrab && st.noGrab[id] > 0) st.noGrab[id] -= dt;
      }
      this.hold(st); if (st.held[0] && st.held[1]) { st.mode = 'drop'; st.t = 0; L.y = 0; L.vy = -60; Sfx.play('byDrop'); L.dropX = L.x; }
    } else if (st.mode === 'drop') {
      L.vy += 2300 * dt; L.y += L.vy * dt; L.tilt *= 1 - dt * 12; const fall = this.fallH(st); if (L.y >= fall) { L.y = fall; this.land(st); return; } this.hold(st);
    }
  },
  // how far the load falls: to the roof, or to the top of Bertie's head
  fallH(st) { return (st.load.hang || 94) + SK.cord - (st.ape ? 118 : 0); },
  letGo(st, p) { st.held[p.id] = false; (st.noGrab = st.noGrab || [0, 0])[p.id] = 0.35; p.vy = 0; p.vx = clamp(st.load.v, -200, 200); },
  // the heroes on the cords hang from them; in the drop they are inside the falling storey
  hold(st) { const L = st.load; for (const p of G.players) if (st.held[p.id]) { const inside = st.mode === 'drop' && L.y > 30 && !st.ape, s = this.sideOf(st, p.id); p.x = L.x + s * (inside ? 56 : SK.mark) - p.w / 2; p.y = inside ? this.ry(st) - (L.hang + SK.cord) + L.y - 34 : this.cordY(st) - 5 + (st.mode === 'drop' ? L.y * 0.4 : 0); p.vx = p.vy = 0; p.grounded = false; p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.onMover = null; p.face = -s; heroPose(p.id, 'cheer'); } },
  popOut(st, x, y) { for (const p of G.players) { const was = st.held[p.id]; st.held[p.id] = false; if (!p.alive || !was) continue; const s = this.sideOf(st, p.id); p.x = x + s * SK.mark - p.w / 2; p.y = y - p.h - 2; p.vy = this.roofOf(st) === 'bounce' ? -500 : -400; p.vx = 0; p.grounded = false; p.face = -s; FX.smoke(this.mid(p), y - 4, 5, 'rgba(255,255,255,0.8)', 9); } st.pop = 0.5; },

  land(st) {
    const L = st.load, r = this.ry(st), top = this.tx(st), d0 = L.x - top; if (st.ape) { this.hatted(st); return; }
    if (L.ids[0] === 'star') { st.X.push(st.X[st.n - 1]); st.ids.push('star'); st.n++; this.popOutStar(st); return; }
    if (Math.abs(d0) > 116) { // it slides off and is gone
      const w = Math.sign(d0); L.ids.forEach((id, i) => st.debris.push({ id, x: L.x, y: r - 39 - i * 78, vx: w * 150, vy: -120, r: 0, vr: w * 1.6 })); st.load = null; this.popOut(st, top, r); st.combo = 0; G.falls++; Sfx.play('skCrumble'); fxShake(0.4); st.jv += w * 190; FX.word('Missed!', top, r - 120, '#ffb3a0', 34); st.mode = 'land'; st.t = -0.4; return;
    }
    const perfect = Math.abs(d0) <= 17, good = Math.abs(d0) <= 46, d = perfect ? 0 : d0; L.ids.forEach((id, i) => { st.X.push(st.X[st.n - 1] + (i ? 0 : d)); st.ids.push(id); st.n++; }); const nr = this.ry(st), nx = this.tx(st); st.sq = 1; st.jv += clamp(d * 2.4, -170, 170); st.load = null;
    Sfx.play('skThud'); fxShake(perfect ? 0.16 : 0.28); Cam.kick(0, 7); for (let i = -2; i <= 2; i++) FX.dust(nx + i * 56, r, i || 1, 3, 'rgba(255,246,230,0.85)');
    if (perfect) { st.perfect += L.ids.length; st.combo++; st.best = Math.max(st.best, st.combo); st.joy = 1; Sfx.play('skPerfect'); FX.word(st.combo > 1 ? 'Perfect x' + st.combo + '!' : 'Perfect!', nx, nr - 78, '#ffe08a', 32); FX.ring(nx, r, 170, '#ffe08a', 5, 0.5); for (const s of [-1, 1]) FX.sparks(nx + s * 122, r, 16, '#ffe08a', s > 0 ? 0 : 3.14, 1.1, 340); } else { st.combo = 0; Sfx.play(good ? 'skMeh' : 'skCreak'); FX.word(good ? 'Good!' : 'Wobbly!', nx, nr - 78, good ? '#d8f4ff' : '#ffc59a', good ? 26 : 30); }
    st.mode = 'land'; st.t = 0; this.popOut(st, nx, nr); if (Math.abs(st.X[st.n - 1]) > 128) this.timber(st); this.milestones(st);
  },
  // too far over: the top two floors come down
  timber(st) { const w = Math.sign(st.X[st.n - 1]); Sfx.play('skCreak'); Sfx.play('skCrumble'); fxShake(0.6); FX.word('TIMBER!', this.tx(st), this.ry(st) - 130, '#ffb3a0', 42); G.falls++; for (let i = 0; i < 2 && st.n > 2; i++) { const k = st.n - 1; st.debris.push({ id: st.ids[k], x: this.floorX(st, k), y: SK.gy - (k + 0.5) * 78, vx: w * (170 + i * 40), vy: -200 - i * 60, r: 0, vr: w * (1.3 + i * 0.5) }); st.X.pop(); st.ids.pop(); st.n--; } st.jv += w * 200; st.t = -0.9; },
  milestones(st) {
    const say = (a, b) => HUD.chapter(a, b), n = st.n, at = k => n >= k && !(st.said = st.said || {})[k] && (st.said[k] = true); if (n === 2 && at(2)) return;
    if (at(5)) HUD.say('Trampolines! Hold jump to go higher', 2.6); else if (at(7)) { say('Windy Heights', 'Mind the gusts'); Lumen.look({ dayCol: '#fdfaff', rays: 0.36 }); } else if (at(10)) { say('Thunderhead', 'Keep away from the sparks'); Lumen.look({ day: 0.86, dayCol: '#d8d8f4', sunCol: '#cfd4ff', rays: 0.08, mist: 0.16, mistCol: '#a8a6d0' }); } else if (at(13)) HUD.say('Hold jump to ride the wind', 2.4); else if (at(15)) { say('Among the Stars', 'Everything floats a little up here'); Lumen.look({ day: 0.82, dayCol: '#dcd8ff', sunCol: '#dfe4ff', sun: [790, 130], rays: 0.12, mist: 0, bloom: 0.36, shadowTint: '#1c1a4a' }); } else if (at(SK.last)) say('The Star', 'Put it on top');
  },

  // ---------- wind (floors 7 to 9)
  windStep(st, dt) {
    const w = st.wind; if (st.n < 7 || st.n > 9) { w.k = approach(w.k, 0, dt * 2); w.warn = 0; return; } w.t -= dt; if (w.t < 0.8 && w.t > 0) w.warn = 1; if (w.t <= 0 && !w.on) { w.on = 1.8; w.warn = 0; Sfx.play('skWind'); } if (w.on) { w.on -= dt; w.k = approach(w.k, 1, dt * 3); if (w.on <= 0) { w.on = 0; w.t = 3.4; w.next = -w.dir; } } else { w.k = approach(w.k, 0, dt * 2.4); if (w.next && w.k <= 0) { w.dir = w.next; w.next = 0; } }
    if (w.k > 0) for (const p of G.players) if (p.alive && !st.held[p.id]) { if (p.grounded) moveX(p, w.dir * w.k * 46 * dt, true); else p.vx += w.dir * w.k * 300 * dt; }
  },
  // ---------- the thundercloud (10 to 13)
  cloudStep(st, dt) {
    if (st.n < 10 || st.n >= SK.apeAt) { if (st.cloud) { st.cloud.out = (st.cloud.out || 0) + dt; if (st.cloud.out > 2) st.cloud = null; } return; } const r = this.ry(st), c = st.cloud || (st.cloud = { x: SK.cx - 620, y: r - 260, t: 2.4, mode: 'float', side: -1, puff: 0 }), hx = SK.cx + c.side * 300; c.x += (hx + Math.sin(st.clock * 0.9) * 26 - c.x) * dt * 1.7; c.y += (r - 176 + Math.sin(st.clock * 1.4) * 9 - c.y) * dt * 3; c.t -= dt; c.puff = Math.max(0, c.puff - dt * 2);
    if (c.mode === 'float' && c.t <= 0 && st.mode !== 'drop') { const live = G.players.filter(p => p.alive && !st.held[p.id]); if (live.length) { const p = live[Math.random() * live.length | 0]; c.mode = 'aim'; c.t = 1.05; c.tx = clamp(this.mid(p) - this.tx(st), -104, 104); Sfx.play('skRumble'); } else c.t = 0.4; }
    if (c.mode === 'aim' && c.t <= 0) { const x = this.tx(st) + c.tx; c.mode = 'zap'; c.t = 0.28; c.puff = 1; c.seed = Math.random() * 99; Sfx.play('skZap'); Lumen.flash('#cfd8ff', 0.5); fxShake(0.25); FX.sparks(x, r, 18, '#fff6b0', -1.57, 2.4, 300); for (const p of G.players) if (p.alive && !st.held[p.id] && Math.abs(this.mid(p) - x) < 27 && this.feet(p) > r - 150) this.zap(st, p); }
    if (c.mode === 'zap' && c.t <= 0) { c.mode = 'float'; c.t = 2.5; c.side = -c.side; }
  },
  zap(st, p) { G.falls++; p.stun = 0.8; p.vy = -260; p.grounded = false; Sfx.play('bonk'); FX.word('ZAP!', this.mid(p), p.y - 26, '#fff6b0', 26); FX.smoke(this.mid(p), p.y, 8, 'rgba(50,46,70,0.8)', 10); rumble(p.id, 0.8, 0.6, 200); },

  // ---------- space junk (16 up): some of it to jump over, some of it to stay under
  satStep(st, dt) {
    if (st.n >= 16 && st.n <= SK.last - 1 && st.mode !== 'end') { st.satT -= dt; if (st.satT <= 0) { st.satT = 4.4; const d = Math.random() < 0.5 ? 1 : -1, hi = st.sats.c & 1; st.sats.c = (st.sats.c || 0) + 1; st.sats.push({ kind: st.sats.c % 3, d, x: SK.cx - d * 640, dy: hi ? -74 : -15, r: 0, warn: 0 }); Sfx.play('skBeep'); } }
    const c0 = st.sats.c; st.sats = st.sats.filter(s => { s.x += s.d * 235 * dt; s.r += dt * (s.kind === 1 ? 3 : 0.8) * s.d; const y = this.ry(st) + s.dy; for (const p of G.players) if (p.alive && !st.held[p.id] && !s.hit && p.stun <= 0 && Math.abs(this.mid(p) - s.x) < 27 && Math.abs(p.y + p.h / 2 - y) < 22) { s.hit = true; p.stun = 0.3; p.vx = s.d * 330; p.vy = -240; p.knockT = 0.4; p.grounded = false; Sfx.play('bonk'); FX.hit(this.mid(p), p.y + 10, { k: 0.8, col: '#dfe4ff' }); FX.word('Bonk!', this.mid(p), p.y - 22, '#dfe4ff', 22); } return Math.abs(s.x - SK.cx) < 700; }); st.sats.c = c0;
  },

  // ---------- Bertie
  apeStart(st) { st.mode = 'ape'; st.ape = { mode: 'rise', t: 0, hits: 0, y: 420, paws: [{ x: -106, y: 200 }, { x: 106, y: 200 }], k: 0, look: 0, flash: 0 }; st.load = null; st.cloud = null; st.sats.length = 0; HUD.chapter('Bertie', 'Stomp the hand in your colour'); Sfx.play('skRumble'); fxShake(0.4); },
  apeStep(st, dt) {
    const a = st.ape, r = this.ry(st), top = this.tx(st), own = a.hits % 2, bait = G.players[1 - own], hero = G.players[own], P = a.paws[own], Q = a.paws[1 - own], home = i => (i ? 106 : -106); a.t += dt; a.flash = Math.max(0, a.flash - dt * 3); const live = G.players.filter(p => p.alive), mx = live.length ? live.reduce((s, p) => s + this.mid(p), 0) / live.length : top; a.look += (clamp((mx - top) / 90, -1, 1) - a.look) * dt * 4;
    const go = (m, t = 0) => { a.mode = m; a.t = t; }, rest = (i, sp = 7) => { const q = a.paws[i]; q.x += (home(i) - q.x) * Math.min(1, dt * sp); q.y += (0 - q.y) * Math.min(1, dt * sp); };
    if (a.mode === 'rise') { for (const [i, t0] of [[0, 0.5], [1, 1]]) { const q = a.paws[i]; if (a.t > t0) { if (q.y > 0) { q.y = Math.max(0, q.y - 1500 * dt); if (q.y === 0) { Sfx.play('skSlam'); fxShake(0.4); st.jv += (i ? 1 : -1) * 130; FX.dust(top + q.x, r, 0, 8); this.bump(st, 200); } } } } const u = clamp((a.t - 1.3) / 1, 0, 1); a.y = 420 - (1 - Math.pow(1 - u, 3)) * 500; if (a.t > 2.3 && !a.roared) { a.roared = true; Sfx.play('skRoar'); fxShake(0.7); FX.ring(top, r - 60, 260, '#fff', 6, 0.6); for (const p of G.players) p.mood = 'scared'; } if (a.t > 3.1) go('aim'); return; }
    a.y += (-80 - a.y) * dt * 4;
    if (a.mode === 'aim') { rest(1 - own); const lock = a.t > 0.95, tx = bait.alive ? clamp(this.mid(bait) - top, -112, 112) : P.x; if (!lock) P.x += clamp((tx - P.x) * 6, -300, 300) * dt; P.y += ((lock ? -176 : -140) - P.y) * dt * 9; if (a.t > 1.3) { go('slam'); P.v = 300; } }
    else if (a.mode === 'slam') { P.v += 6500 * dt; P.y += P.v * dt; if (P.y >= 0) { P.y = 0; go('stuck'); Sfx.play('skSlam'); fxShake(0.5); Cam.kick(0, 10); st.jv += Math.sign(P.x) * 120; FX.dust(top + P.x - 40, r, -1, 7); FX.dust(top + P.x + 40, r, 1, 7); for (const p of G.players) if (p.alive && Math.abs(this.mid(p) - top - P.x) < 50 && this.feet(p) > r - 44) { st.flat = { x: this.mid(p), y: r, t: 0.75, id: p.id }; FX.word('SQUASH!', this.mid(p), r - 70, '#ffb3a0', 28); Sfx.play('squash', p.id); kill(p); } this.bump(st, 150); } }
    else if (a.mode === 'stuck') {
      rest(1 - own); for (const p of live) if (p.vy > 40 && Math.abs(this.mid(p) - top - P.x) < 54 && this.feet(p) > r - 60 && this.feet(p) < r - 26) { p.vy = -520; p.grounded = false; FX.ring(this.mid(p), r - 50, 40, PCOL[p.id], 4, 0.35); if (p.id === own) { a.hits++; a.flash = 1; Sfx.play('skOw'); Sfx.play('stomp', p.id); FX.word('OUCH!', top + P.x, r - 110, '#ffe08a', 34); FX.hit(top + P.x, r - 46, { k: 1, col: '#ffe08a' }); go(a.hits >= 4 ? 'dizzy' : 'ow'); if (a.hits >= 4) { Sfx.play('skOw'); st.mode = 'swing'; this.hatLoad(st); HUD.say('Now! Drop it on his head!', 2.6); } return; } Sfx.play('skBoing', p.id); FX.word('Wrong hand!', this.mid(p), p.y - 22, '#fff', 18); }
      if (a.t > 2.1) go('aim');
    }
    else if (a.mode === 'ow') { for (const i of [0, 1]) rest(i, 5); if (a.t > 1.1) { go('sweep'); a.sw = a.hits % 2 ? 1 : 0; a.dir = a.sw ? -1 : 1; } }
    else if (a.mode === 'sweep') { // the other hand sweeps the roof: jump it
      const q = a.paws[a.sw]; rest(1 - a.sw); if (a.t < 0.75) { q.x += ((a.dir > 0 ? -168 : 168) - q.x) * dt * 6; q.y += (-8 - q.y) * dt * 6; if (!a.warn) { a.warn = true; Sfx.play('skRumble'); HUD.say('Jump!', 1); } } else { q.x += a.dir * 300 * dt; q.y = -2; if (Math.random() < dt * 30) FX.dust(top + q.x - a.dir * 40, r, -a.dir, 2); for (const p of live) if (p.stun <= 0 && Math.abs(this.mid(p) - top - q.x) < 46 && this.feet(p) > r - 34) { p.stun = 0.35; p.knockT = 0.5; p.vx = a.dir * 400; p.vy = -330; p.grounded = false; Sfx.play('bonk'); FX.word('Whoops!', this.mid(p), p.y - 24, '#ffb3a0', 22); } if (q.x * a.dir > 176) { a.warn = false; go('aim', 0.1); } } }
    else if (a.mode === 'dizzy') { for (const i of [0, 1]) rest(i, 4); a.y += (-64 - a.y) * dt * 2; }
    else if (a.mode === 'hat') { for (const i of [0, 1]) rest(i, 4); for (const p of G.players) p.mood = 'happy'; if (a.t > 0.9 && !a.joy) { a.joy = true; Sfx.play('skJoy'); FX.word('A HAT!', top, r - 270, '#ffe08a', 40); confetti(top - 80, r - 200); confetti(top + 80, r - 200); st.friend = 0.01; } if (a.t > 3) { a.y += dt * 260 * Math.min(1, (a.t - 3) * 2); for (const q of a.paws) q.y += dt * 260 * Math.min(1, (a.t - 3) * 2); if (a.t > 4.1) { st.ape = null; st.friend = 0.02; this.next(st); HUD.say('Bertie holds the tower still for you now', 3); } } }
  },
  bump(st, v) { for (const p of G.players) if (p.alive && p.grounded) { p.vy = -v; p.grounded = false; } },
  hatLoad(st) { st.load = { ids: ['hats'], x: SK.cx - 150, v: 0, y: 0, A: 150, w: 1.75, swap: false, hang: 94, tilt: 0, up: -330, hit: 0, lift: 0 }; st.held = [false, false]; },
  hatted(st) { const a = st.ape, r = this.ry(st); this.popOut(st, this.tx(st), r); st.load = null; st.mode = 'hat'; a.mode = 'hat'; a.t = 0; a.hat = true; a.flash = 1; Sfx.play('skThud'); Sfx.play('byClang'); fxShake(0.5); hitStop(0.08); FX.word('BONK!', this.tx(st), r - 250, '#ffe08a', 40); FX.hit(this.tx(st), r - 200, { k: 1.4, col: '#ffe08a' }); st.perfect++; },

  // ---------- the star goes on: night falls, the lights come on floor by floor, and the camera rides up past them all
  popOutStar(st) { const x = this.tx(st), y = this.ry(st) + SK.FH; st.load = null; st.n--; st.X.pop(); st.ids.pop(); st.star = 1; this.popOut(st, x, y); st.mode = 'end'; st.t = 0; Sfx.play('skThud'); Sfx.play('roundWin'); fxShake(0.4); FX.ring(x, y - 90, 260, '#ffe08a', 7, 0.8); Lumen.flash('#fff0b0', 0.5); FX.word('We did it!', x, y - 200, '#ffe08a', 40); for (const p of G.players) p.mood = 'happy'; },
  endStep(st, dt) {
    const t = st.t, r = this.ry(st), w = 1000, h = w * H / W; for (const p of G.players) { p.mood = 'happy'; if (t > 0.8) heroPose(p.id, 'cheer'); } st.joy = 1; if (t > 1.1) st.eve = approach(st.eve, 1, dt * 1.6);
    if (t < 1.5) Cam.show(SK.cx - 430, r - 300, 860, 484, 0.3); else { const u = clamp((t - 1.5) / 4.6, 0, 1), e = u * u * (3 - 2 * u), y0 = SK.gy + 110 - h, y1 = r - 330; if (!st.cut) { st.cut = true; Cam.cx = SK.cx; Cam.cy = y0 + h / 2; Cam._z = W / w; } Cam.show(SK.cx - w / 2, y0 + (y1 - y0) * e, w, h, 0.3); const lit = Math.floor(u * 1.12 * (SK.last + 1)); if (lit > st.lit && st.lit < SK.last + 1) { st.lit = lit; Sfx.play('skLight'); } }
    if (t > 5.4) { st.fire = (st.fire || 0) - dt; if (st.fire <= 0) { st.fire = 0.2; const V = Cam.view(), x = V.x + (0.08 + Math.random() * 0.84) * V.w, y = V.y + (0.06 + Math.random() * 0.4) * V.h, c = BlockKit.cols[Math.random() * 8 | 0]; FX.sparks(x, y, 34, [c, '#ffffff'], null, 0, 380); FX.ring(x, y, 90, c, 4, 0.5); Sfx.play('byFire'); } } if (t > 8.2) levelClear();
  },

  onRespawn(p) { const st = G.mst; if (!st.roof) return; const x = this.tx(st) + (p.id ? 40 : -40); p.x = x - p.w / 2; p.y = this.ry(st) - 120; p.vx = p.vy = 0; p.stompSafe = 1; FX.word('Hop!', x, p.y - 10, PCOL[p.id], 16); },

  // ---------- drawing
  sprite(k, w, h, ox, oy, f) { return artSprite('sk' + k, w, h, ox, oy, f, 1.25); },
  storey(id, x, y, t, joy, lit, rot = 0, sq = 0, live = true) {
    ctx.save(); ctx.translate(x, y); if (rot) { ctx.translate(0, 39); ctx.rotate(rot); ctx.translate(0, -39); } if (sq) { const k = Math.sin(sq * 12) * sq * 0.07; ctx.translate(0, 78); ctx.scale(1 + k, 1 - k); ctx.translate(0, -78); } ctx.translate(-120, 0);
    if (id === 'star') { ctx.translate(120, 0); blitSprite(this.sprite('spire' + (lit ? 1 : 0), 140, 210, 70, 112, c => SKart.spire(c, lit)), 0, 0); } else { blitSprite(this.sprite('fl' + id + (lit ? 1 : 0), 256, 92, 8, 4, c => SKart.storey(c, id, lit)), 0, 0); if (live) SKart.life(id, 0, 0, t, joy); } ctx.restore();
  },
  backdrop() { const st = G.mst, V = Cam.view(); SkyTowerSky.draw(Math.max(0, SK.gy + 150 - (V.y + V.h)), { eve: st.eve, storm: st.storm }); return true; },
  back() { Props.draw('back'); },
  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(), r = this.ry(st), top = this.tx(st), end = st.mode === 'end'; Props.draw('mid'); if (V.y + V.h > SK.gy - 60) this.cars(t);
    // the crane stands behind the tower and grows with it
    const mx = SK.cx + 372, J = st.jy || r - 330; ctx.save(); ctx.beginPath(); ctx.rect(mx - 40, J - 60, 80, SK.gy - J + 62); ctx.clip(); for (let y = J - 60; y < Math.min(SK.gy, V.y + V.h + 10); y += 160) if (y + 162 > V.y) blitSprite(this.sprite('mast', 54, 172, 27, 4, c => SKart.mast(c, 160)), mx, y); ctx.restore(); blitSprite(this.sprite('jib', 1010, 44, 5, 16, c => SKart.jib(c, 1000)), mx - 780, J); ctx.strokeStyle = '#7a4a0c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, J - 58); ctx.lineTo(mx - 620, J); ctx.moveTo(mx, J - 58); ctx.lineTo(mx + 200, J); ctx.stroke();
    // Bertie, behind the tower
    if (st.ape) this.drawApe(st, t, false); else if (st.friend) this.drawFriend(st, t);
    // the floors that are in the picture
    const k0 = Math.max(0, Math.floor((SK.gy - V.y - V.h) / SK.FH) - 1), k1 = Math.min(st.n - 1, Math.ceil((SK.gy - V.y) / SK.FH)); for (let k = k0; k <= k1; k++) { const lit = end ? st.lit > k : st.n > 10, x = this.floorX(st, k), y = SK.gy - (k + 1) * SK.FH; this.storey(st.ids[k], x, y, t, k >= st.n - 5 ? st.joy : 0, lit, 0, k >= st.n - 2 ? st.sq : 0, Cam.z > 0.4); if (lit && (end || k % 2 === 0)) Lumen.lamp(x, y + 42, 150, '#ffd98a', end ? 0.55 : 0.3); }
    if (st.star) { this.storey('star', top, r - 94, t, 0, true); if (st.lit > SK.last - 2) this.beacon(top, r - 156, t); }
    else SKart.roof(this.roofOf(st), top, r, t, false);
    // the marks, the load on its hook, and the driver
    if (st.load && st.mode !== 'drop' && !end) for (const id of [0, 1]) if (!st.held[id]) SKart.pad(top + this.sideOf(st, id) * SK.mark, r, id, t, Math.abs(this.cordX(st, id) - top - this.sideOf(st, id) * SK.mark) < 60 ? 1 : 0);
    const L = st.load; if (L) { if (st.mode !== 'drop') this.drawLoad(st, L, t); this.drawCab(st, L.x, J, t); } else { st.cabX = st.cabX || SK.cx; this.drawCab(st, st.cabX + (SK.cx + 200 - st.cabX) * 0.05, J, t); }
    for (const d of st.debris) this.storey(d.id, d.x, d.y - 39, t, 0, false, d.r, 0, false);
    for (const s of st.sats) { ctx.save(); ctx.translate(s.x, r + s.dy); ctx.rotate(s.kind === 2 ? Math.sin(t * 3) * 0.1 : s.r); blitSprite(this.sprite('sat' + s.kind, 100, 56, 50, 28, c => SKart.sat(c, s.kind)), 0, 0); ctx.restore(); const on = s.x > V.x && s.x < V.x + V.w; if (!on) { const x = s.d > 0 ? V.x + 34 : V.x + V.w - 34; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 14); ctx.fillStyle = '#ff5a4a'; circle(x, r + s.dy, 15); ctx.fill(); ctx.fillStyle = '#fff'; rr(x - 2.4, r + s.dy - 9, 4.8, 11, 2); ctx.fill(); circle(x, r + s.dy + 6.4, 2.6); ctx.fill(); ctx.globalAlpha = 1; } }
  },
  drawCab(st, x, J, t) { st.cabX = x; blitSprite(this.sprite('cab', 80, 72, 40, 64, c => SKart.cab(c)), x + 62, J + 42); ctx.save(); ctx.translate(x + 60, J + 12 + Math.sin(t * 3) * 1); const q = Math.floor(t * 2) % 7 === 0 ? 1.4 : 0; blitSprite(this.sprite('duck' + (q ? 1 : 0), 44, 46, 24, 28, c => SKart.duck(c, q)), 0, 0); ctx.restore(); blitSprite(this.sprite('trol', 76, 30, 38, 20, c => BYart.trolley(c)), x, J + 8); },
  drawLoad(st, L, t) {
    const n = L.ids.length, r = this.ry(st), y = r - L.hang - SK.cord - 78 + L.up, x = L.x, J = st.jy + 10, a = clamp(-L.v * 0.0002, -0.05, 0.05) + L.tilt, ty = y - (n - 1) * 78; ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(x, J + 14); ctx.lineTo(x + s * 96 - a * 60, ty + 4 + s * a * 100); } ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, J - 4); ctx.lineTo(x, J + 14); ctx.stroke(); blitSprite(this.sprite('hook', 44, 30, 22, 12, c => BYart.hook(c)), x, J + 12);
    ctx.save(); ctx.translate(x, y + 39); ctx.rotate(a); L.ids.forEach((id, i) => { if (id === 'star') this.storey('star', 0, -56, t, 0, false); else this.storey(id, 0, -39 - i * 78, t, 0, st.n > 10); }); if (n === 1 && L.ids[0] !== 'star') SKart.roof((SKart.floors[L.ids[0]] || {}).roof || 'plain', 0, -39, t, false); ctx.restore();
    if (L.up > -200) for (const id of [0, 1]) { const s = this.sideOf(st, id); SKart.cord(x + s * SK.mark - a * 39, y + 77 + s * a * SK.mark, this.cordX(st, id), this.cordY(st), id, st.held[id]); if (!st.held[id] && st.mode === 'swing') { ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 6); ctx.strokeStyle = PCOL[id]; ctx.lineWidth = 3; circle(this.cordX(st, id), this.cordY(st) - 4, 17); ctx.stroke(); ctx.globalAlpha = 1; } }
  },
  drawTop() {
    const st = G.mst, t = G.clock, L = st.load, r = this.ry(st), top = this.tx(st), V = Cam.view();
    if (L && st.mode === 'drop') { const y = r - L.hang - SK.cord - 78 + L.y; if (st.ape) { const a = L; for (const id of [0, 1]) { const s = this.sideOf(st, id); SKart.cord(a.x + s * SK.mark, y + 77, a.x + s * SK.mark, this.cordY(st) + L.y * 0.4, id, true); } } L.ids.forEach((id, i) => this.storey(id, L.x, (id === 'star' ? y - 16 : y) - i * 78, t, 0, st.n > 10)); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; for (const s of [-1, 1]) for (const o of [40, 100]) { ctx.beginPath(); ctx.moveTo(L.x + s * o, y - 20); ctx.lineTo(L.x + s * o, y - 20 - L.vy * 0.08); ctx.stroke(); } }
    if (!st.star) SKart.roof(this.roofOf(st), top, r, t, true); if (st.ape) this.drawApe(st, t, true); else if (st.friend) { const x = this.floorX(st, Math.max(0, st.n - 4)), y = r + 300 - st.friend * 116 + 190 + Math.sin(t * 1.6) * 4; SKart.arm(x + 232, y - 66, x + 112, y - 40, 26); ctx.save(); ctx.translate(x + 92, y); ctx.rotate(-0.5); ctx.scale(0.86, 0.86); blitSprite(this.sprite('paw1', 112, 76, 56, 70, c => SKart.paw(c, 1)), 0, 0); ctx.restore(); }
    if (st.flat) { const q = st.flat; ctx.fillStyle = PCOL[q.id]; ctx.strokeStyle = '#2a1a30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q.x, q.y - 4, 24, 4.5, 0, 0, 6.3); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(q.x + s * 7, q.y - 5, 4.6, 2.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1b1e33'; circle(q.x + s * 7, q.y - 5, 1.4); ctx.fill(); } }
    if (st.cloud) this.drawCloud(st, st.cloud, r, top, t);
    // the wind, in streaks and paper
    const w = st.wind, k = Math.max(w.k, w.warn ? 0.3 : 0); if (k > 0.02) { ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const sp = 620 + (i * 53 % 300), x = V.x + ((w.dir * t * sp + i * 197) % (V.w + 240) + V.w + 240) % (V.w + 240) - 120, y = V.y + (i * 71 % 100) / 100 * V.h + Math.sin(t * 3 + i) * 8; ctx.globalAlpha = k * 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - w.dir * 40, y - 4, x - w.dir * (70 + i * 2), y); ctx.stroke(); if (i % 5 === 0) { ctx.globalAlpha = k; ctx.save(); ctx.translate(x, y + 20); ctx.rotate(t * 6 + i); ctx.fillStyle = i % 10 ? '#fff8e6' : '#9acb58'; rr(-6, -4, 12, 8, 1.5); ctx.fill(); ctx.restore(); } } ctx.globalAlpha = 1; }
    if (st.storm > 0.05) this.rain(st, V, t); Props.draw('front');
  },
  rain(st, V, t) { ctx.strokeStyle = 'rgba(206,216,255,0.42)'; ctx.lineWidth = 1.6; ctx.globalAlpha = st.storm; ctx.beginPath(); for (let i = 0; i < 60; i++) { const x = V.x + ((i * 137.5 - t * 190) % V.w + V.w) % V.w, y = V.y + ((i * 91.7 + t * 780) % V.h + V.h) % V.h; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 19); } ctx.stroke(); ctx.globalAlpha = 1; },
  drawCloud(st, c, r, top, t) {
    const a = c.out ? Math.max(0, 1 - c.out) : 1, hot = c.mode === 'aim'; if (hot) { const u = 1 - c.t / 1.05, x = top + c.tx; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 26); ctx.fillStyle = '#fff6a0'; ctx.beginPath(); ctx.ellipse(x, r - 1, 27, 6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#fff2a0'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(c.x, c.y + 20); ctx.lineTo(x, r); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.strokeStyle = '#ffde59'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, r - 1, 27 + (1 - u) * 34, 6 + (1 - u) * 8, 0, 0, 6.3); ctx.stroke(); }
    if (c.mode === 'zap') { const x1 = top + c.tx, R = Brush.rng(c.seed + Math.floor(t * 30)); for (const [w, col] of [[11, 'rgba(160,190,255,0.5)'], [5.4, '#fff6b0'], [2, '#ffffff']]) { const Q = Brush.rng(c.seed | 0 || 3); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(c.x + (x1 - c.x) * u + (i && i < 8 ? Q(-17, 17) : 0), c.y + 16 + (r - c.y - 16) * u); } ctx.stroke(); } Lumen.lamp(x1, r - 30, 220, '#cfd8ff', 1.2); }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(c.x + (hot ? Math.sin(t * 60) * 2.5 : 0), c.y); const s = 1 + c.puff * 0.1 + (hot ? 0.05 : 0); ctx.scale(s, s); blitSprite(this.sprite('storm', 220, 130, 110, 70, q => { q.save(); q.translate(-110, -70); SKart.storm(q); q.restore(); }), 0, 0); const k = SKart.kit(ctx), L = clamp((top - c.x) / 200, -1, 1); for (const q of [-1, 1]) { const ex = q * 21 + L * 12; k.o(ex, -2, 10, '#fff'); k.o(ex + L * 4, 0, 4.6, '#1b1e33'); k.l(ex - q * 13, -8 + (hot ? 3 : 0), ex + q * 10, -15, 5, '#2b2f50'); } const mxx = L * 12; if (hot) k.e(mxx, 19, 10, 8, '#1b1e33'); else { ctx.strokeStyle = '#1b1e33'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(mxx, 27, 11, 3.6, 5.8); ctx.stroke(); } for (const q of [-1, 1]) k.e(q * 36 + L * 12, 12, 7, 4, 'rgba(255,150,180,0.5)'); ctx.restore();
  },
  drawApe(st, t, front) {
    const a = st.ape, r = this.ry(st), top = this.tx(st), shake = a.mode === 'aim' && a.t > 0.95 ? Math.sin(t * 70) * 2 : 0; if (!front) {
      const hx = top + a.look * 16 + (a.mode === 'dizzy' ? Math.sin(t * 3) * 14 : 0), hy = r + a.y + Math.sin(t * 2) * 3 - 6, mood = a.mode === 'dizzy' ? 'dizzy' : a.mode === 'hat' ? (a.t < 0.9 ? 'wow' : 'joy') : a.mode === 'ow' ? 'ow' : 'grr'; for (const s of [-1, 1]) SKart.arm(top + s * 210, r + 330 + a.y * 0.4, top + s * 118, r + 90 + a.y * 0.4, s * 60); SKart.face(hx, hy, mood, a.look, t, a.mode === 'dizzy' ? Math.sin(t * 3) * 0.14 : a.mode === 'hat' ? Math.sin(t * 4) * 0.05 : 0, 1.02); if (a.hat) this.storey('hats', hx, hy - 188, t, 1, true, Math.sin(t * 4) * 0.05); if (a.mode === 'dizzy') for (let i = 0; i < 5; i++) { const q = t * 4 + i * 1.257; ctx.save(); ctx.translate(hx + Math.cos(q) * 100, hy - 120 + Math.sin(q) * 18); PICKUP_ART.star(ctx, t); ctx.restore(); } return;
    }
    a.paws.forEach((q, i) => { const s = i ? 1 : -1, x = top + q.x, y = r + q.y + shake, own = a.hits % 2 === i, up = -q.y; if (up > 20) { const u = clamp(up / 150, 0, 1); ctx.fillStyle = `rgba(${a.mode === 'aim' && a.t > 0.95 ? '255,60,40' : '40,20,40'},${0.2 + u * 0.24})`; ctx.beginPath(); ctx.ellipse(x, r - 1, 56, 8, 0, 0, 6.3); ctx.fill(); } const out = Math.max(150, Math.abs(q.x) + 40); SKart.arm(top + s * (out + 60), r + 230 + Math.max(0, a.y + 80), x + s * 8, y - 56, s * (60 + up * 0.5)); ctx.save(); ctx.translate(x, y); if (a.mode === 'stuck' && own) { const j = Math.min(1, a.t * 6), z = 1 - (1 - j) * 0.3; ctx.scale(2 - z, z); } blitSprite(this.sprite('paw' + i, 112, 76, 56, 70, c => SKart.paw(c, i)), 0, 0); ctx.restore(); });
  },
  // after the hat he sits against the tower and holds it, peeking round it
  drawFriend(st, t) { const f = st.friend, r = this.ry(st), s = 1, x = this.floorX(st, Math.max(0, st.n - 3)) + s * 172, y = r + 300 - f * 116 + Math.sin(t * 1.6) * 4; ctx.save(); blitSprite(this.sprite('apebody', 340, 440, 170, 60, c => SKart.body(c)), x + 14, y + 128); SKart.face(x, y, st.joy > 0.2 || st.mode === 'end' ? 'joy' : 'calm', -0.6, t, 0.06 + Math.sin(t * 1.6) * 0.03, 0.82); this.storey('hats', x + 6, y - 154, t, st.joy, true, 0.06 + Math.sin(t * 1.6) * 0.03); ctx.restore(); },
  beacon(x, y, t) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const a = t * 0.9 + i * 3.14, w = 0.09; const g = ctx.createRadialGradient(x, y, 20, x, y, 620); g.addColorStop(0, 'rgba(255,240,170,0.5)'); g.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 620, a - w, a + w); ctx.closePath(); ctx.fill(); } ctx.restore(); Lumen.lamp(x, y, 420, '#ffe9a0', 1.1); },
  cars(t) { const cols = ['#ff6a78', '#ffd046', '#5b95ff', '#62cf78', '#ffffff']; for (let i = 0; i < 6; i++) { const d = i & 1 ? 1 : -1, x = SK.cx + (((t * (70 + i * 11) * d + i * 340) % 2100 + 2100) % 2100) - 1050, y = SK.gy + (d > 0 ? 112 : 58); if (!Cam.see(x, y, 60)) continue; ctx.save(); ctx.translate(x, y); ctx.scale(d * 1.3, 1.3); blitSprite(this.sprite('car' + i, 80, 40, 40, 32, c => { const k = SKart.kit(c), q = cols[i % 5]; k.r(-30, -16, 60, 13, Brush.dark(q, 0.35), 4); k.r(-28, -15, 56, 10, q, 3); k.r(-16, -27, 30, 13, Brush.dark(q, 0.35), 5); k.r(-14, -25, 26, 11, '#cdeefb', 3); k.r(-2, -25, 2.6, 11, q); for (const w of [-17, 17]) { k.o(w, -3, 6.4, '#23263a'); k.o(w, -3, 2.8, '#c9cfdd'); } k.r(26, -13, 4, 4, '#fff6b0', 1); }), 0, 0); ctx.restore(); } },
  hud() {
    const st = G.mst; HUD.count(0, c => { const k = SKart.kit(c); k.r(-7, -8, 14, 16, '#a8650c', 2); k.r(-6, -7, 12, 14, '#ffc53d', 1.5); for (const x of [-3.6, 0.8]) for (const y of [-4.6, 0]) k.r(x, y, 2.8, 3, '#5a3a10'); }, Math.min(st.n, SK.last), SK.last); HUD.count(1, c => PICKUP_ART.star(c, 0), st.perfect);
    // a spirit level shows how far over the tower leans
    if (st.mode !== 'end' && !st.ape) { const x = W / 2, y = 24, u = clamp(st.X[st.n - 1] / 128, -1, 1), hot = Math.abs(u) > 0.6; ctx.fillStyle = '#6a4320'; rr(x - 62, y - 12, 124, 24, 7); ctx.fill(); ctx.fillStyle = '#c98f4e'; rr(x - 60, y - 11, 120, 20, 6); ctx.fill(); ctx.fillStyle = '#2a4a22'; rr(x - 47, y - 8, 94, 15, 7.5); ctx.fill(); ctx.fillStyle = hot ? '#ff8a6a' : '#b8ec5a'; rr(x - 45, y - 6.4, 90, 12, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(x - 42, y - 5, 84, 3, 1.5); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,20,0.75)'; ctx.lineWidth = 1.6; for (const s of [-13, 13]) { ctx.beginPath(); ctx.moveTo(x + s, y - 6.4); ctx.lineTo(x + s, y + 5.6); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.ellipse(x + u * 34 + (reduceMotion ? 0 : Math.sin(G.clock * 3) * 0.6), y - 0.4, 9, 5, 0, 0, 6.3); ctx.fill(); }
    if (st.mode === 'swing' && st.n <= 3 && !st.ape) for (const p of G.players) if (p.alive && !st.held[p.id] && Math.abs(this.mid(p) - this.tx(st) - this.sideOf(st, p.id) * SK.mark) < 34 && p.grounded) HUD.prompt(p.id, 'jump', 'grab it');
    if (st.mode === 'swing' && st.n <= 4) for (const p of G.players) if (st.held[p.id] && !st.held[1 - p.id] && st.heldT[p.id] > 0.8) HUD.prompt(p.id, ['left', 'right'], 'slow it');
    if (st.ape && st.ape.mode === 'stuck') { const i = st.ape.hits % 2, q = st.ape.paws[i]; HUD.point(this.tx(st) + q.x, this.ry(st) - 84, { id: i }); }
  },
};
