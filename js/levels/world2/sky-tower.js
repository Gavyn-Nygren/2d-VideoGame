/* Pip & Bo - 2-2 Sky Tower (rebuilt Dec 2026): build a skyscraper from the street up to the stars, a storey at a time, while
   standing on its roof. A crane swings the next storey overhead with two pull cords under it, an orange one and a blue one.
   Each hero jumps up and hangs on their own cord; with both of them on it, the storey drops where it is and they pop out of
   its roof. Dropped right on top it is a Perfect; off to a side the tower leans over (too far and floors come down).
   Whoever hangs first can swing their legs (left and right) to slow the storey for the other.
   On the way: roofs that do things (trampolines, ice, a treadmill, fans, a pool), wind, a grumpy thundercloud, Bertie the
   giant ape (stomp the hand in your colour, then drop a hat shop on his head), low gravity and space junk, and a star for
   the top. Pictures: sky-tower-art.js. Sky: SkyTowerDrawn in js/backdrops/world2-sky-drawn.js.
   The crane stands on the pavement beside the tower and is tied to it every few floors, as such cranes are. */
'use strict';

const SK = {
  gy: 84 * T, cx: 32 * T, FH: 78, W: 240, mark: 90, cord: 58, mast: 372,
  // the street the tower grows out of: [across, width, height, roof, how]
  houses: [[-905, 168, 236, 'hip', { kind: 'render', wall: '#d2bd92', shutter: '#5b7a72' }], [-742, 150, 312, 'steps', { kind: 'brick', wall: '#9a5546', arch: 1, shop: '#4f7a72' }], [-588, 142, 246, 'mansard', { kind: 'render', wall: '#d8c7a4', shutter: '#6a6f5a', shop: '#a8503f' }], [-436, 148, 330, 'clock', { kind: 'brick', wall: '#a5614b', arch: 1 }], [-296, 122, 206, 'garden', { kind: 'stone', wall: '#c3aa7c', shop: '#5f7a4c' }], [236, 128, 222, 'flat', { kind: 'stone', wall: '#b8ab96', shop: '#b58a3e' }], [372, 138, 300, 'hip', { kind: 'brick', wall: '#9a5546', arch: 1 }], [516, 134, 240, 'dome', { kind: 'render', wall: '#cdb98f', shop: '#4f6f86' }], [672, 162, 326, 'steps', { kind: 'stone', wall: '#c3aa7c' }], [838, 152, 226, 'mansard', { kind: 'brick', wall: '#ab6c50', shop: '#5f7a4c' }]],
  hat: 262,                       // how long the cords of the hat shop are: it has to pass over Bertie's head
  lamps: [-820, -590, -232, 292, 666],   // where they stand in the street
  up: -170,                       // how high over the roof he holds his face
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
      wasG: [true, true], vx0: [0, 0], tap: [-9, -9], jw: [false, false], wind: { t: 4, k: 0, dir: 1, warn: 0 }, storm: 0, cloud: null, sats: [], satT: 3, ape: null, friend: 0, debris: [], eve: 0, side: 1, lit: 0, low: false, pop: 0, flat: null,
    });
    this.next(st); this.dress(); Cam.lock({ x: 0, y: 14, w: 64 * T, h: 90 * T - 14 });
  },
  dress() {
    const K = TownKit, P = (x, y, box, key, paint, l = 'back') => Props.add(l, SK.cx + x, SK.gy + y, box, 'sk' + key, c => DrawnKit.at(0.05, () => paint(Quill.raw(c)))());
    P(0, 0, [-1010, -8, 1010, 212], 'road', c => SKart.road(c, 2010));
    SK.houses.forEach(([x, w, h, roof, o], i) => P(x, 0, [-w * 0.85, -h - w * 1.05, w * 0.7, 8], 'house' + i, c => K.building(c, 0, 0, w, h, Object.assign({ roof, lit: 0.05 }, o), i + 61)));
    SK.houses.forEach(([x, w, h, roof, o], i) => P(x, 0, [-w * 0.55, -h - 8, w * 0.55, 4], 'evening' + i, c => SKart.evening(c, w, h, Object.assign({ roof }, o), i + 61), 'evening'));
    for (const [x, s, kd] of [[-668, 96, 'ball'], [-515, 84, 'box'], [-366, 104, 'tiers'], [462, 92, 'cone'], [594, 100, 'box'], [754, 88, 'ball']]) P(x, 13, [-60, -118, 60, 10], 'tree' + s, c => K.topiary(c, 0, 0, s, { leaf: s % 3 ? '#66803f' : '#73893f' }, kd, s));
    for (const x of SK.lamps) P(x, 18, [-26, -128, 26, 8], 'lamp', c => K.lamp(c, 0, 0, 112, '#f0d99c'));
    P(SK.mast, 10, [-96, -76, 96, 14], 'foot', c => SKart.foot(c)); P(-160, 14, [-46, -46, 46, 10], 'bricks', c => K.brickStack(c, 0, 0, 38, '#a9604a', 4)); P(158, 14, [-60, -56, 60, 10], 'barrow', c => K.barrow(c, 0, 0, 50)); P(0, 2, [-190, -16, 190, 20], 'shade', c => QB.shadow(c, 0, 2, 150, 0.5));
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
  cordOf: st => (st.load && st.load.cord) || SK.cord,
  // how tall the thing on the hook is
  tall: st => (!st.load ? SK.FH : st.load.ids[0] === 'star' ? 202 : st.load.ids.length * SK.FH),
  // the middle of Bertie's face
  face(st) { const a = st.ape, t = G.clock; return [this.tx(st) + a.look * 16 + (a.duck || 0) + (a.mode === 'dizzy' ? Math.sin(t * 3) * 14 : 0), this.ry(st) + a.y + Math.sin(t * 2) * 3]; },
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
    const st = G.mst, jy = this.ry(st) - (st.ape ? Math.max(430, 94 + this.cordOf(st) + 78) : (st.load && st.load.hang || this.hangAt(st)) + SK.cord + this.tall(st)) - 66; st.jy = st.jy === undefined ? jy : st.jy + (jy - st.jy) * Math.min(1, dt * 5); st.t += dt; st.sq = Math.max(0, st.sq - dt * 2.6); st.joy = Math.max(0, st.joy - dt * 0.7); st.pop = Math.max(0, st.pop - dt); if (st.flat && (st.flat.t -= dt) <= 0) st.flat = null;
    this.roofStep(st, dt); this.loadStep(st, dt); if (G.mode !== 'play') return;
    if (!st.ape) { this.windStep(st, dt); this.cloudStep(st, dt); this.satStep(st, dt); } else this.apeStep(st, dt);
    st.storm = approach(st.storm, st.n >= 10 && st.n <= SK.apeAt && !st.friend ? 1 : 0, dt * 0.5); for (const d of st.debris) { d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; } st.debris = st.debris.filter(d => d.y < this.ry(st) + 900);
    for (const p of G.players) if (p.alive && !st.held[p.id] && st.mode !== 'drop' && this.feet(p) > this.ry(st) + 300) { FX.word('Waaah!', this.mid(p), p.y - 30, '#fff', 20); kill(p); }
    if (st.friend && !st.ape) st.friend = Math.min(1, st.friend + dt * 0.8); this.camera(st);
  },
  camera(st) {
    if (st.mode === 'end') return; const r = this.ry(st), up = st.ape ? (st.ape.mode === 'dizzy' || st.ape.mode === 'hat' ? 486 : 352) : this.hangAt(st) + this.tall(st) + SK.cord + 104, h = Math.max(500, up + 192); st.camH = st.camH ? st.camH + (h - st.camH) * 0.02 : h; const w = st.camH * W / H; Cam.show(SK.cx + st.X[st.n - 1] * 0.6 - w / 2, r - up - (h - up - 192) / 2, w, st.camH, 0.3);
  },

  // ---------- what the roof does to the heroes
  roofStep(st, dt) {
    const kind = this.roofOf(st), r = this.ry(st); st.low = st.n > SK.apeAt; for (const p of G.players) {
      if (p.input.jump && !st.jw[p.id]) st.tap[p.id] = st.clock; st.jw[p.id] = p.input.jump;   // (a tap on the way down counts for the next bounce)
      if (!p.alive || st.held[p.id]) { st.wasG[p.id] = false; continue; } const on = p.grounded && p.onMover === st.roof, was = st.wasG[p.id];
      if (st.low && !p.grounded) { if (was && p.vy < -500) p.vy *= 0.74; p.vy -= PHYS.g * 0.55 * dt; }
      if (on) {
        if (kind === 'bounce') { p.vy = p.input.jump || st.clock - st.tap[p.id] < 0.32 ? -815 : -520; p.grounded = false; p.coyote = 0; st.jv += (Math.random() - 0.5) * 10; if (!was) { Sfx.play('skBoing', p.id); FX.ring(this.mid(p), r, 30, '#ff8fd0', 3, 0.3); } }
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
      // (hanging alone: pushes against the swing slow it down; pushed at the wrong moment it swings no wider than it came)
      const c = this.swingMid(st), d = L.x - c, one = st.held[0] !== st.held[1] ? (st.held[0] ? 0 : 1) : -1; let a = -L.w * L.w * d; if (one >= 0) { const p = G.players[one], m = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), far = Math.hypot(d, L.v / L.w) > L.A; a += m * (far && m * L.v > 0 ? 60 : 400); L.v *= 1 - dt * (far ? 0.6 : 0.12); if (m && Math.random() < dt * 3) Sfx.play('byMotor'); } else { const A2 = d * d + L.v * L.v / (L.w * L.w); L.v *= 1 + clamp((L.A * L.A - A2) / (L.A * L.A), -1, 1) * dt * 0.9; } L.v += a * dt; L.x += L.v * dt; if (Math.abs(d) > L.A + 60) { L.x = c + Math.sign(d) * (L.A + 60); L.v *= -0.2; }
      const want = one >= 0 ? this.sideOf(st, one) * 0.07 : 0; L.tilt += (want - L.tilt) * dt * 5; L.up = st.ape && st.ape.mode !== 'dizzy' ? -360 : approach(L.up, 0, dt * 420);
      for (const p of G.players) {
        const id = p.id; if (st.held[id]) { st.heldT[id] += dt; if (p.input.down || !p.alive || p.stun > 0) { this.letGo(st, p); continue; } } else if (p.alive && p.stun <= 0 && !p.grounded && L.up > -20 && !(st.noGrab && st.noGrab[id] > 0)) { const ex = this.cordX(st, id), ey = this.cordY(st); if (Math.abs(this.mid(p) - ex) < 13 && p.y < ey + 3 && p.y > ey - SK.cord) { st.held[id] = true; st.heldT[id] = 0; Sfx.play('skGrab', id); FX.glint(ex, ey); rumble(id, 0.3, 0.3, 60); L.hit = 1; } }
        if (st.noGrab && st.noGrab[id] > 0) st.noGrab[id] -= dt;
      }
      this.hold(st); if (st.held[0] && st.held[1]) { st.mode = 'drop'; st.t = 0; L.y = 0; L.vy = -60; Sfx.play('byDrop'); L.dropX = L.x; }
    } else if (st.mode === 'drop') {
      L.vy += 2300 * dt; L.y += L.vy * dt; L.tilt *= 1 - dt * 12; if (st.ape) { const a = st.ape, hx = this.tx(st) + a.look * 16; a.duck = approach(a.duck || 0, clamp(L.x - hx, -46, 46), dt * 420); L.x += (this.face(st)[0] - L.x) * Math.min(1, dt * 16); } const fall = this.fallH(st); if (L.y >= fall) { L.y = fall; this.land(st); return; } this.hold(st);
    }
  },
  // how far the load falls: to the roof, or to the top of Bertie's head
  fallH(st) { const h = (st.load.hang || 94) + this.cordOf(st); return st.ape ? h + 78 + this.face(st)[1] - this.ry(st) - 188 : h; },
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
    if (at(5)) HUD.say('Trampolines! Hold jump to go higher', 2.6); else if (at(7)) { say('Windy Heights', 'Mind the gusts'); Lumen.look({ dayCol: '#fdfaff', rays: 0.36 }); } else if (at(10)) { say('Thunderhead', 'Keep away from the sparks'); Lumen.look({ day: 1.2, dayCol: '#f2f2f4', sunCol: '#cfd8ee', rays: 0.05, mist: 0.06, mistCol: '#8f96b4' }); } else if (at(13)) HUD.say('Hold jump to ride the wind', 2.4); else if (at(15)) { say('Among the Stars', 'Everything floats a little up here'); Lumen.look({ day: 1.16, dayCol: '#f0f1f6', sunCol: '#dfe4f4', sun: [770, 130], rays: 0.06, mist: 0, bloom: 0.34, shadowTint: '#1c2140' }); } else if (at(SK.last)) say('The Star', 'Put it on top');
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
    if (a.mode === 'rise') { for (const [i, t0] of [[0, 0.5], [1, 1]]) { const q = a.paws[i]; if (a.t > t0) { if (q.y > 0) { q.y = Math.max(0, q.y - 1500 * dt); if (q.y === 0) { Sfx.play('skSlam'); fxShake(0.4); st.jv += (i ? 1 : -1) * 130; FX.dust(top + q.x, r, 0, 8); this.bump(st, 200); } } } } const u = clamp((a.t - 1.3) / 1, 0, 1); a.y = 420 + (1 - Math.pow(1 - u, 3)) * (SK.up - 432); if (a.t > 2.3 && !a.roared) { a.roared = true; Sfx.play('skRoar'); fxShake(0.7); FX.ring(top, r - 60, 260, '#fff', 6, 0.6); for (const p of G.players) p.mood = 'scared'; } if (a.t > 3.1) go('aim'); return; }
    if (a.mode !== 'hat' || a.t < 3) a.y += ((a.mode === 'dizzy' || a.mode === 'hat' ? SK.up + 20 : SK.up) - a.y) * dt * 4;
    if (a.mode === 'aim') { rest(1 - own); const lock = a.t > 0.95, tx = bait.alive ? clamp(this.mid(bait) - top, -112, 112) : P.x; if (!lock) P.x += clamp((tx - P.x) * 6, -300, 300) * dt; P.y += ((lock ? -176 : -140) - P.y) * dt * 9; if (a.t > 1.3) { go('slam'); P.v = 300; } }
    else if (a.mode === 'slam') { P.v += 6500 * dt; P.y += P.v * dt; if (P.y >= 0) { P.y = 0; go('stuck'); Sfx.play('skSlam'); fxShake(0.5); Cam.kick(0, 10); st.jv += Math.sign(P.x) * 120; FX.dust(top + P.x - 40, r, -1, 7); FX.dust(top + P.x + 40, r, 1, 7); for (const p of G.players) if (p.alive && Math.abs(this.mid(p) - top - P.x) < 50 && this.feet(p) > r - 44) { st.flat = { x: this.mid(p), y: r, t: 0.75, id: p.id }; FX.word('SQUASH!', this.mid(p), r - 70, '#ffb3a0', 28); Sfx.play('squash', p.id); kill(p); } this.bump(st, 150); } }
    else if (a.mode === 'stuck') {
      rest(1 - own); for (const p of live) if (p.vy > 40 && Math.abs(this.mid(p) - top - P.x) < 54 && this.feet(p) > r - 60 && this.feet(p) < r - 26) { p.vy = -520; p.grounded = false; FX.ring(this.mid(p), r - 50, 40, PCOL[p.id], 4, 0.35); if (p.id === own) { a.hits++; a.flash = 1; Sfx.play('skOw'); Sfx.play('stomp', p.id); FX.word('OUCH!', top + P.x, r - 110, '#ffe08a', 34); FX.hit(top + P.x, r - 46, { k: 1, col: '#ffe08a' }); go(a.hits >= 4 ? 'dizzy' : 'ow'); if (a.hits >= 4) { Sfx.play('skOw'); st.mode = 'swing'; this.hatLoad(st); HUD.say('Now! Drop it on his head!', 2.6); } return; } Sfx.play('skBoing', p.id); FX.word('Wrong hand!', this.mid(p), p.y - 22, '#fff', 18); }
      if (a.t > 2.1) go('aim');
    }
    else if (a.mode === 'ow') { for (const i of [0, 1]) rest(i, 5); if (a.t > 1.1) { go('sweep'); a.sw = a.hits % 2 ? 1 : 0; a.dir = a.sw ? -1 : 1; } }
    else if (a.mode === 'sweep') { // the other hand sweeps the roof: jump it
      const q = a.paws[a.sw]; rest(1 - a.sw); if (a.t < 0.75) { q.x += ((a.dir > 0 ? -168 : 168) - q.x) * dt * 6; q.y += (-8 - q.y) * dt * 6; if (!a.warn) { a.warn = true; Sfx.play('skRumble'); HUD.say('Jump!', 1); } } else { q.x += a.dir * 300 * dt; q.y = -2; if (Math.random() < dt * 30) FX.dust(top + q.x - a.dir * 40, r, -a.dir, 2); for (const p of live) if (p.stun <= 0 && Math.abs(this.mid(p) - top - q.x) < 46 && this.feet(p) > r - 34) { p.stun = 0.35; p.knockT = 0.5; p.vx = a.dir * 400; p.vy = -330; p.grounded = false; Sfx.play('bonk'); FX.word('Whoops!', this.mid(p), p.y - 24, '#ffb3a0', 22); } if (q.x * a.dir > 176) { a.warn = false; go('aim', 0.1); } } }
    else if (a.mode === 'dizzy') for (const i of [0, 1]) rest(i, 4);
    else if (a.mode === 'hat') { for (const i of [0, 1]) rest(i, 4); for (const p of G.players) p.mood = 'happy'; if (a.t > 0.9 && !a.joy) { a.joy = true; Sfx.play('skJoy'); FX.word('A HAT!', top, r - 376, '#ffe08a', 40); confetti(top - 80, r - 300); confetti(top + 80, r - 300); st.friend = 0.01; } if (a.t > 3) { a.y += dt * 760 * Math.min(1, (a.t - 3) * 2); for (const q of a.paws) q.y += dt * 520 * Math.min(1, (a.t - 3) * 2); if (a.t > 4.1) { st.ape = null; st.friend = 0.02; this.next(st); HUD.say('Bertie holds the tower still for you now', 3); } } }
  },
  bump(st, v) { for (const p of G.players) if (p.alive && p.grounded) { p.vy = -v; p.grounded = false; } },
  hatLoad(st) { st.load = { ids: ['hats'], x: SK.cx - 150, v: 0, y: 0, A: 150, w: 1.75, swap: false, hang: 94, cord: SK.hat, tilt: 0, up: -330, hit: 0 }; st.held = [false, false]; },
  hatted(st) { const a = st.ape, r = this.ry(st); for (const p of G.players) { if (st.held[p.id] && p.alive) { p.vy = -240; p.vx = 0; } st.held[p.id] = false; } st.load = null; st.mode = 'hat'; a.mode = 'hat'; a.t = 0; a.hat = true; a.flash = 1; Sfx.play('skThud'); Sfx.play('byClang'); fxShake(0.5); hitStop(0.08); FX.word('BONK!', this.tx(st), r - 300, '#ffe08a', 40); FX.hit(this.tx(st), r - 262, { k: 1.4, col: '#ffe08a' }); st.perfect++; },

  // ---------- the star goes on: night falls, the lights come on floor by floor, and the camera rides up past them all
  popOutStar(st) { const x = this.tx(st), y = this.ry(st) + SK.FH; st.load = null; st.n--; st.X.pop(); st.ids.pop(); st.star = 1; this.popOut(st, x, y); st.mode = 'end'; st.t = 0; Sfx.play('skThud'); Sfx.play('roundWin'); fxShake(0.4); FX.ring(x, y - 90, 260, '#ffe08a', 7, 0.8); Lumen.flash('#fff0b0', 0.5); FX.word('We did it!', x, y - 200, '#ffe08a', 40); for (const p of G.players) p.mood = 'happy'; },
  endStep(st, dt) {
    const t = st.t, r = this.ry(st), w = 1000, h = w * H / W; for (const p of G.players) { p.mood = 'happy'; if (t > 0.8) heroPose(p.id, 'cheer'); } st.joy = 1; if (t > 1.1) st.eve = approach(st.eve, 1, dt * 1.6);
    if (t < 1.5) Cam.show(SK.cx - 430, r - 300, 860, 484, 0.3); else { const u = clamp((t - 1.5) / 4.6, 0, 1), e = u * u * (3 - 2 * u), y0 = SK.gy + 110 - h, y1 = r - 330; if (!st.cut) { st.cut = true; Cam.cx = SK.cx; Cam.cy = y0 + h / 2; Cam._z = W / w; } Cam.show(SK.cx - w / 2, y0 + (y1 - y0) * e, w, h, 0.3); const lit = Math.floor(u * 1.12 * (SK.last + 1)); if (lit > st.lit && st.lit < SK.last + 1) { st.lit = lit; Sfx.play('skLight'); } }
    if (t > 5.4) { st.fire = (st.fire || 0) - dt; if (st.fire <= 0) { st.fire = 0.2; const V = Cam.view(), x = V.x + (0.08 + Math.random() * 0.84) * V.w, y = V.y + (0.06 + Math.random() * 0.4) * V.h, c = ['#ffd98a', '#f0a45c', '#e07a5c', '#9cc7b8', '#fff2cc', '#8fb4d8'][Math.random() * 6 | 0]; FX.sparks(x, y, 34, [c, '#ffffff'], null, 0, 380); FX.ring(x, y, 90, c, 4, 0.5); Sfx.play('byFire'); } } if (t > 8.2) levelClear();
  },

  onRespawn(p) { const st = G.mst; if (!st.roof) return; const x = this.tx(st) + (p.id ? 40 : -40); p.x = x - p.w / 2; p.y = this.ry(st) - 120; p.vx = p.vy = 0; p.stompSafe = 1; FX.word('Hop!', x, p.y - 10, PCOL[p.id], 16); },

  // ---------- drawing. Everything is a kept picture (artSprite); what moves in between is drawn straight onto the screen (c)
  sprite(k, w, h, ox, oy, f) { return artSprite('sk' + k, w, h, ox, oy, f, 1.25); },
  storey(id, x, y, t, joy, lit, rot = 0, sq = 0, live = true) {
    const c = Quill.raw(ctx); c.save(); c.translate(x, y); if (rot) { c.translate(0, 39); c.rotate(rot); c.translate(0, -39); } if (sq) { const k = Math.sin(sq * 12) * sq * 0.07; c.translate(0, 78); c.scale(1 + k, 1 - k); c.translate(0, -78); }
    if (id === 'star') blitSprite(this.sprite('spire' + (lit ? 1 : 0), 140, 210, 70, 112, q => SKart.spire(q, lit)), 0, 0); else { c.translate(-120, 0); const wall = l => this.sprite('fl' + id + l, 260, 92, 10, 6, q => SKart.storey(q, id, !!l)), sp = wall(lit ? 1 : 0); blitSprite(lit && sp === Quill.none && !Quill.scouting ? wall(0) : sp, 0, 0);   // (by day until its lights are painted)
      if (live) SKart.life(id, 0, 0, t, joy); else SKart.pane1(id, 0, 0); SKart.words(c, id); } c.restore();
  },
  // every picture that comes up later on, asked for while the level opens (Quill.scouting). In the order in which people climb
  // past them (from the thunderstorm on the windows are lit), because the painters work through the list from the front: Bertie once came nine seconds after his own roar
  scout() {
    const S = SkyTowerDrawn, O = SKart.order, floors = (a, b) => { for (const id of O.slice(a, b)) { for (let lit = 0; lit < (a < 6 ? 1 : 2); lit++) this.storey(id, 0, 0, 0, 0, lit); const k = SKart.floors[id].roof || 'plain'; for (let t = 0; t < (k === 'disco' ? 2 : 0.1); t += 0.38) SKart.roof(k, 0, 0, t, false, id); SKart.roof(k, 0, 0, 0, true, id); } };
    S.all(0); for (const i of [0, 1]) { SKart.cord(0, 0, 9, 90, i, false); SKart.pad(0, 0, i, 0, 0); this.duck(i); } for (let i = 0; i < 5; i++) this.auto(i); this.tie(); floors(0, 4); S.all(1); floors(4, 6); floors(6, 10);
    this.sprite('storm', 236, 150, 118, 78, c => SKart.storm(c)); for (const i of [0, 1]) this.stormy(i); S.all(2); floors(10, 14);
    for (const m of ['grr', 'ow', 'dizzy', 'wow', 'joy', 'calm']) SKart.face(0, 0, m, 0, 3.6); SKart.bone('up', 0, 0, 9, 9); SKart.bone('fore', 0, 0, 9, 9); for (const i of [0, 1]) { this.paw(i); this.body(i); } this.grip();
    SKart.roof('plain', 0, 0, 0, false, 'hats'); S.all(3); floors(14); for (const id in SKart.floors) if (!O.includes(id)) for (const lit of [0, 1]) this.storey(id, 0, 0, 0, 0, lit); for (let i = 0; i < 3; i++) this.sat(i); for (const lit of [0, 1]) this.storey('star', 0, 0, 0, 0, lit);
    for (const id of O.slice(0, 6)) this.storey(id, 0, 0, 0, 0, 1); SKart.scout();
  },
  paw(i) { return this.sprite('paw' + i, 116, 80, 58, 74, c => SKart.paw(c, i)); },
  body(i) { return this.sprite('body' + i, 470, 452, 235, 44, c => SKart.body(c, i)); },
  grip() { return this.sprite('grip', 62, 112, 18, 54, c => SKart.grip(c)); },
  stormy(hot) { return this.sprite('stface' + hot, 84, 60, 42, 26, c => SKart.stormFace(c, hot)); },
  sat(i) { return this.sprite('sat' + i, 100, 56, 50, 28, c => SKart.sat(c, i)); },
  duck(q) { return this.sprite('duck' + q, 44, 46, 24, 28, c => SKart.duck(c, q ? 1.4 : 0)); },
  tie() { return this.sprite('tie', 414, 30, 386, 15, c => SKart.tie(c)); },
  auto(i) { const [k, col] = [[3, '#9c5a3e'], [0, '#a5483a'], [2, '#4f7a72'], [1, '#5f6f86'], [0, '#b08d4a']][i]; return this.sprite('auto' + i, 236, 110, 118, 98, c => SKart.auto(c, k, col)); },

  backdrop() { const st = G.mst, V = Cam.view(); SkyTowerDrawn.draw(Math.max(0, SK.gy + 150 - (V.y + V.h)), { eve: st.eve, storm: st.storm }); return true; },
  back() { Props.draw('back'); this.dusk(-620, -300, 26); const e = Quill.coming(G.mst.eve); if (e > 0) { ctx.globalAlpha = e; Props.draw('evening'); ctx.globalAlpha = 1; } },
  // when the night comes (at the end) the street goes blue as well, and its lamps are lit
  dusk(y0, y1, y2) {
    const e = G.mst.eve, V = Cam.view(), c = Quill.raw(ctx); if (!e || V.y + V.h < SK.gy + y0) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = e; const g = c.createLinearGradient(0, SK.gy + y0, 0, SK.gy + y1); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#58648e'); c.fillStyle = g; c.fillRect(V.x - 2, SK.gy + y0, V.w + 4, y2 - y0); c.restore();
    if (y0 < 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (const x of SK.lamps) { const X = SK.cx + x, Y = SK.gy - 79; Lumen.lamp(X, Y, 170, '#ffd98a', 0.9 * e); for (const [r, a] of [[78, 0.3], [15, 0.95]]) { const g2 = c.createRadialGradient(X, Y, 1, X, Y, r); g2.addColorStop(0, `rgba(255,214,130,${a * e})`); g2.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g2; c.fillRect(X - r, Y - r, r * 2, r * 2); } } c.restore(); }
  },
  draw() {
    if (Quill.scouting) this.scout(); const st = G.mst, t = G.clock, V = Cam.view(), r = this.ry(st), top = this.tx(st), end = st.mode === 'end', c = Quill.raw(ctx), mx = SK.cx + SK.mast, J = st.jy || r - 330;
    // the crane: its mast goes from the ground to the arm, and grows with the tower
    c.save(); c.beginPath(); c.rect(mx - 40, J, 80, SK.gy - J); c.clip(); for (let y = SK.gy - 172; y > J - 172; y -= 160) if (y + 170 > V.y && y < V.y + V.h) blitSprite(this.sprite('mast', 54, 172, 27, 4, q => SKart.mast(q, 160)), mx, y); c.restore();
    for (let k = 3; k < st.n - 1; k += 4) { const y = SK.gy - (k + 1) * SK.FH + 73; if (y > V.y - 20 && y < V.y + V.h + 20) blitSprite(this.tie(), mx, y); }
    blitSprite(this.sprite('jib', 1030, 144, 802, 98, q => SKart.jib(q)), mx, J);
    // Bertie, behind the tower
    if (st.ape) this.drawApe(st, t, false); else if (st.friend) this.drawFriend(st, t, false);
    // the floors that are in the picture
    const k0 = Math.max(0, Math.floor((SK.gy - V.y - V.h) / SK.FH) - 1), k1 = Math.min(st.n - 1, Math.ceil((SK.gy - V.y) / SK.FH)); for (let k = k0; k <= k1; k++) { const lit = end ? st.lit > k : st.n > 10, x = this.floorX(st, k), y = SK.gy - (k + 1) * SK.FH; this.storey(st.ids[k], x, y, t, k >= st.n - 5 ? st.joy : 0, lit, 0, k >= st.n - 2 ? st.sq : 0, Cam.z > 0.4); if (lit && (end || k % 2 === 0)) Lumen.lamp(x, y + 42, 150, '#ffd98a', end ? 0.55 : 0.3); }
    if (V.y + V.h > SK.gy - 40) { this.cars(t); this.dusk(26, 27, 220); }
    if (st.star) { this.storey('star', top, r - 94, t, 0, true); if (st.lit > SK.last - 2) this.beacon(top, r - 156, t); }
    else SKart.roof(this.roofOf(st), top, r, t, false, st.ids[st.n - 1]);
    // the marks, the load on its hook, and the driver
    if (st.load && st.mode !== 'drop' && !end) for (const id of [0, 1]) if (!st.held[id]) SKart.pad(top + this.sideOf(st, id) * SK.mark, r, id, t, Math.abs(this.cordX(st, id) - top - this.sideOf(st, id) * SK.mark) < 60 ? 1 : 0);
    const L = st.load; if (L) { if (st.mode !== 'drop') this.drawLoad(st, L, t); this.drawCab(st, L.x, J, t); } else { st.cabX = st.cabX || SK.cx; this.drawCab(st, st.cabX + (SK.cx + 200 - st.cabX) * 0.05, J, t); }
    for (const d of st.debris) this.storey(d.id, d.x, d.y - 39, t, 0, false, d.r, 0, false);
    for (const s of st.sats) {
      c.save(); c.translate(s.x, r + s.dy); c.rotate(s.kind === 2 ? Math.sin(t * 3) * 0.1 : s.r); if (s.kind === 2 && s.d < 0) c.scale(-1, 1); blitSprite(this.sat(s.kind), 0, 0); c.restore();
      if (s.x < V.x || s.x > V.x + V.w) { const x = s.d > 0 ? V.x + 34 : V.x + V.w - 34, y = r + s.dy, d = s.d * (3 + Math.sin(t * 14) * 3); c.fillStyle = '#c8452f'; c.strokeStyle = '#2a1c1a'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + d + s.d * 15, y); c.lineTo(x + d - s.d * 8, y - 14); c.lineTo(x + d - s.d * 3, y); c.lineTo(x + d - s.d * 8, y + 14); c.closePath(); c.fill(); c.stroke(); }
    }
  },
  // the trolley runs under the arm; the driver's cabin hangs beside it
  drawCab(st, x, J, t) {
    st.cabX = x; blitSprite(this.sprite('cab0', 84, 76, 42, 68, c => SKart.cab(c, 0)), x + 64, J + 44); blitSprite(this.duck(Math.floor(t * 2) % 7 === 0 ? 1 : 0), x + 63, J + 14 + Math.sin(t * 3)); blitSprite(this.sprite('cab1', 84, 76, 42, 68, c => SKart.cab(c, 1)), x + 64, J + 44); blitSprite(this.sprite('trol', 78, 40, 39, 24, c => BYart.trolley(c)), x, J + 16);
  },
  rope(c, L, w, col) { c.lineCap = 'round'; for (const [k, q] of [[w + 1.8, '#2a1f1a'], [w, col]]) { c.strokeStyle = q; c.lineWidth = k; c.beginPath(); for (const [x0, y0, x1, y1] of L) { c.moveTo(x0, y0); c.lineTo(x1, y1); } c.stroke(); } },
  drawLoad(st, L, t) {
    const c = Quill.raw(ctx), n = L.ids.length, r = this.ry(st), star = L.ids[0] === 'star', y = r - L.hang - this.cordOf(st) - 78 + L.up, x = L.x, J = st.jy + 16, a = clamp(-L.v * 0.0002, -0.05, 0.05) + L.tilt, ty = star ? y + 52 : y - (n - 1) * 78 + 3, e = star ? 46 : 96, hy = Math.max(J + 14, y - (star ? 152 : (n - 1) * 78 + 38));
    this.rope(c, [[x - 5, J, x - 5, hy], [x + 5, J, x + 5, hy]], 1.2, '#8f8472'); const sling = () => this.rope(c, [-1, 1].map(s => [x, hy + 6, x + s * e - a * 60 * (star ? 0 : 1), ty + s * a * e]), 1.8, '#c9ad7c'); if (!star) sling();
    c.save(); c.translate(x, y + 39); c.rotate(a); L.ids.forEach((id, i) => { if (id === 'star') this.storey('star', 0, -56, t, 0, false); else this.storey(id, 0, -39 - i * 78, t, 0, st.n > 10); }); if (n === 1 && !star) SKart.roof((SKart.floors[L.ids[0]] || {}).roof || 'plain', 0, -39, t, false, L.ids[0]); c.restore(); if (star) sling(); blitSprite(this.sprite('hook', 44, 34, 22, 14, q => BYart.hook(q)), x, hy);
    if (L.up > -200) for (const id of [0, 1]) { const s = this.sideOf(st, id); SKart.cord(x + s * SK.mark - a * 39, y + 77 + s * a * SK.mark, this.cordX(st, id), this.cordY(st), id, st.held[id]); if (!st.held[id] && st.mode === 'swing') { c.globalAlpha = 0.45 + 0.25 * Math.sin(t * 6); c.strokeStyle = PCOL[id]; c.lineWidth = 2.6; c.beginPath(); c.arc(this.cordX(st, id), this.cordY(st) - 4, 18, 0, 6.3); c.stroke(); c.globalAlpha = 1; } }
  },
  drawTop() {
    const st = G.mst, t = G.clock, L = st.load, r = this.ry(st), top = this.tx(st), V = Cam.view(), c = Quill.raw(ctx);
    if (L && st.mode === 'drop') {
      const y = r - L.hang - this.cordOf(st) - 78 + L.y; if (st.ape) for (const id of [0, 1]) { const x = L.dropX + this.sideOf(st, id) * SK.mark; SKart.cord(x + (L.x - L.dropX) * 0.5, y + 77, x, this.cordY(st) + L.y * 0.4, id, true); } L.ids.forEach((id, i) => this.storey(id, L.x, (id === 'star' ? y - 17 : y) - i * 78, t, 0, st.n > 10)); const yt = y - (L.ids[0] === 'star' ? 104 : (L.ids.length - 1) * 78) - 18;
      c.strokeStyle = 'rgba(255,248,226,0.7)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const o of [-100, -62, -20, 28, 70, 104]) { c.moveTo(L.x + o, yt); c.lineTo(L.x + o, yt - L.vy * (0.05 + Math.abs(o % 7) * 0.008)); } c.stroke();
    }
    if (!st.star) SKart.roof(this.roofOf(st), top, r, t, true, st.ids[st.n - 1]); if (st.ape) this.drawApe(st, t, true); else if (st.friend) this.drawFriend(st, t, true);
    if (st.flat) { const q = st.flat; c.fillStyle = PCOL[q.id]; c.strokeStyle = '#2a1c1a'; c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, q.y - 4, 24, 4.5, 0, 0, 6.3); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#fff8e8'; c.beginPath(); c.ellipse(q.x + s * 7, q.y - 5, 4.6, 2.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#2a1c1a'; c.beginPath(); c.arc(q.x + s * 7, q.y - 5, 1.4, 0, 6.3); c.fill(); } }
    if (st.cloud) this.drawCloud(st, st.cloud, r, top, t); if (st.storm > 0.05) this.rain(st, V, t);
    // the wind: strokes of air, and leaves of paper from the street
    const w = st.wind, k = Math.max(w.k, w.warn ? 0.3 : 0); if (k > 0.02) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const sp = 620 + (i * 53 % 300), x = V.x + ((w.dir * t * sp + i * 197) % (V.w + 240) + V.w + 240) % (V.w + 240) - 120, y = V.y + (i * 71 % 100) / 100 * V.h + Math.sin(t * 3 + i) * 8; c.globalAlpha = k * 0.6; c.strokeStyle = '#fbf6e6'; c.lineWidth = 1.2 + i % 3 * 0.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - w.dir * 40, y - 5, x - w.dir * (74 + i * 2), y); if (i % 4 === 0) c.arc(x - w.dir * 4, y - 6, 6, 1.6, w.dir > 0 ? -2.6 : 5.6, w.dir > 0); c.stroke(); if (i % 5 === 0) { c.globalAlpha = Math.min(1, k * 1.4); c.save(); c.translate(x, y + 20); c.rotate(t * 5 + i); c.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 7 + i))); c.fillStyle = i % 10 ? '#efe4c8' : '#a8843c'; c.strokeStyle = '#3a2a22'; c.lineWidth = 1; c.beginPath(); c.moveTo(-7, -4); c.quadraticCurveTo(0, -7, 7, -4); c.lineTo(6, 5); c.quadraticCurveTo(0, 2, -7, 5); c.closePath(); c.fill(); c.stroke(); c.restore(); } } c.restore(); }
    Props.draw('front');
  },
  rain(st, V, t) { const c = Quill.raw(ctx); c.lineCap = 'round'; for (const [n, l, w, a, sp] of [[70, 13, 0.9, 0.34, 620], [46, 24, 1.5, 0.5, 860]]) { c.strokeStyle = `rgba(214,222,230,${a})`; c.lineWidth = w; c.globalAlpha = st.storm; c.beginPath(); for (let i = 0; i < n; i++) { const x = V.x + ((i * 137.5 - t * sp * 0.24) % V.w + V.w) % V.w, y = V.y + ((i * 91.7 + t * sp) % V.h + V.h) % V.h; c.moveTo(x, y); c.lineTo(x - l * 0.24, y + l); } c.stroke(); } c.globalAlpha = 1; },
  drawCloud(st, q, r, top, t) {
    const c = Quill.raw(ctx), hot = q.mode === 'aim', L = clamp((top - q.x) / 200, -1, 1); c.save(); c.lineJoin = c.lineCap = 'round';
    if (hot) { const u = 1 - q.t / 1.05, x = top + q.tx; c.globalAlpha = 0.4 + 0.3 * Math.sin(t * 26); c.fillStyle = '#f2d98a'; c.beginPath(); c.ellipse(x, r - 1, 27, 6, 0, 0, 6.3); c.fill(); c.globalAlpha = 1; for (const [w, col] of [[4.6, '#2a1f1a'], [2.6, '#f2c84a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, r - 1, 27 + (1 - u) * 34, 6 + (1 - u) * 8, 0, 0, 6.3); c.stroke(); } c.strokeStyle = 'rgba(255,240,180,0.75)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const v = (i + t * 2 % 1) / 6; c.beginPath(); c.moveTo(q.x + (x - q.x) * v, q.y + 34 + (r - q.y - 34) * v); c.lineTo(q.x + (x - q.x) * (v + 0.07), q.y + 34 + (r - q.y - 34) * (v + 0.07)); c.stroke(); } }
    if (q.mode === 'zap') { // a bolt that forks, with a line of ink round it
      const x1 = top + q.tx, R = Brush.rng((q.seed | 0) + 3), y0 = q.y + 26, P = [], F = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([q.x + (x1 - q.x) * u + (i && i < 8 ? R(-19, 19) : 0), y0 + (r - y0) * u]); } for (const i of [2, 4, 6]) { const [a, b] = P[i], d = R() < 0.5 ? -1 : 1; F.push([[a, b], [a + d * R(12, 20), b + R(8, 16)], [a + d * R(22, 40), b + R(22, 40)]]); } const way = Q => { c.beginPath(); Q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); }; for (const [w, f, col] of [[16, 8, 'rgba(206,220,240,0.35)'], [8, 4.4, '#33304a'], [5, 2.4, '#f4dc84'], [2, 1, '#fffdf0']]) { c.strokeStyle = col; c.lineWidth = w; way(P); c.lineWidth = f; F.forEach(way); } Lumen.lamp(x1, r - 30, 220, '#cfd8ff', 1.2);
    }
    c.globalAlpha = q.out ? Math.max(0, 1 - q.out) : 1; c.translate(q.x + (hot ? Math.sin(t * 60) * 2.5 : 0), q.y); const s = 1 + q.puff * 0.1 + (hot ? 0.05 : 0); c.scale(s, s); const body = this.sprite('storm', 236, 150, 118, 78, z => SKart.storm(z)); if (body !== Quill.none) { blitSprite(body, 0, 0); blitSprite(this.stormy(hot ? 1 : 0), L * 14, -2); } c.restore();
  },
  // his arms: from the shoulder beside the tower out and down to the elbow, and up again to the hand on the roof
  drawApe(st, t, front) {
    const a = st.ape, c = Quill.raw(ctx), r = this.ry(st), top = this.tx(st), shake = a.mode === 'aim' && a.t > 0.95 ? Math.sin(t * 70) * 2 : 0, [hx, hy] = this.face(st), rot = a.mode === 'dizzy' ? Math.sin(t * 3) * 0.14 : a.mode === 'hat' ? Math.sin(t * 4) * 0.05 : 0;
    const arm = a.paws.map((q, i) => { const s = i ? 1 : -1, sx = top + (hx - top) * 0.4 + s * 158, sy = hy + 190, wx = top + q.x + s * 3, wy = r + q.y + shake - 58, d = Math.hypot(sx - wx, sy - wy); return { sx, sy, wx, wy, e: d > 350 ? [wx + (sx - wx) / d * 186, wy + (sy - wy) / d * 186] : SKart.elbow(sx, sy, wx, wy, s) }; });
    if (!front) {
      const mood = a.mode === 'dizzy' ? (st.mode === 'drop' ? 'wow' : 'dizzy') : a.mode === 'hat' ? (a.t < 0.9 ? 'wow' : 'joy') : a.mode === 'ow' ? 'ow' : 'grr'; blitSprite(this.body(0), top + (hx - top) * 0.4, hy + 150); for (const m of arm) SKart.bone('up', m.sx, m.sy, m.e[0], m.e[1]); SKart.face(hx, hy, mood, a.look, t, rot, 1.02); if (a.hat) { c.save(); c.translate(hx, hy); c.rotate(rot); this.storey('hats', 0, -188, t, 1, true); SKart.roof('plain', 0, -188, t, false, 'hats'); c.restore(); }
      if (a.mode === 'dizzy') for (let i = 0; i < 5; i++) { const q = t * 4 + i * 1.257, z = 0.8 + 0.2 * Math.sin(q); c.save(); c.translate(hx + Math.cos(q) * 128, hy - 126 + Math.sin(q) * 22); c.scale(z, z); ctx.save(); PICKUP_ART.star(ctx, t); ctx.restore(); c.restore(); } return;
    }
    a.paws.forEach((q, i) => { const m = arm[i], x = top + q.x, y = r + q.y + shake, up = -q.y; if (up > 20) { const u = clamp(up / 150, 0, 1); c.fillStyle = `rgba(${a.mode === 'aim' && a.t > 0.95 ? '190,50,30' : '34,20,30'},${0.24 + u * 0.26})`; c.beginPath(); c.ellipse(x, r - 1, 56, 8, 0, 0, 6.3); c.fill(); } SKart.bone('fore', m.e[0], m.e[1], m.wx, m.wy); c.save(); c.translate(x, y); if (a.mode === 'stuck' && a.hits % 2 === i) { const j = Math.min(1, a.t * 6), z = 1 - (1 - j) * 0.3; c.scale(2 - z, z); } blitSprite(this.paw(i), 0, 0); c.restore(); });
  },
  // after the hat he climbs up between the tower and the crane and holds them both, one hand on each
  drawFriend(st, t, front) {
    const c = Quill.raw(ctx), f = Math.max(0, st.friend), e = f * f * (3 - 2 * f), r = this.ry(st), k = Math.max(0, st.n - 3), tx = this.floorX(st, k), mx = SK.cx + SK.mast, bob = Math.sin(t * 1.6) * 4, x = Math.max(tx + 238, (tx + 120 + mx - 16) / 2), y = r + 104 + (1 - e) * 420 + bob, s = 0.8, gy = r + 150 + (1 - e) * 420;
    if (front) { blitSprite(this.grip(), tx - 121, gy); return; }
    const sx = q => x + q * 120, sy = y + 150, wx = mx - 20, wy = y + 40, el = SKart.elbow(sx(1), sy + 10, wx, wy + 30, 1, 90, 150), rot = 0.04 + Math.sin(t * 1.6) * 0.03; SKart.bone('up', sx(-1), sy + 8, tx + 40, gy + 10); c.save(); c.translate(x, y + 122); c.scale(s, s); blitSprite(this.body(1), 0, 0); c.restore(); SKart.bone('up', sx(1) - 6, sy, el[0], el[1]); SKart.bone('fore', el[0], el[1], wx, wy + 22); c.save(); c.translate(mx - 17, wy); c.scale(0.86, 0.72); blitSprite(this.grip(), 0, 0); c.restore();
    SKart.face(x, y, st.joy > 0.2 || st.mode === 'end' ? 'joy' : 'calm', st.mode === 'end' ? 0 : -0.7, t, rot, s); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); this.storey('hats', 0, -188, t, st.joy, true); SKart.roof('plain', 0, -188, t, false, 'hats'); c.restore();
  },
  beacon(x, y, t) { const c = Quill.raw(ctx); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const a = t * 0.9 + i * 3.14, w = 0.09, g = c.createRadialGradient(x, y, 20, x, y, 620); g.addColorStop(0, 'rgba(255,232,170,0.42)'); g.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 620, a - w, a + w); c.closePath(); c.fill(); } c.restore(); Lumen.lamp(x, y, 420, '#ffe9a0', 1.1); },
  // two lanes: the tram and a car behind it on the far one, three on the near one. All of a lane keep the same pace
  cars(t) { const c = Quill.raw(ctx); for (const [i, far, x0] of [[0, 1, 0], [1, 1, 900], [2, 0, 300], [3, 0, 980], [4, 0, 1700]]) { const d = far ? -1 : 1, x = SK.cx + (((t * (far ? 58 : 82) * d + x0) % 2300 + 2300) % 2300) - 1150, y = SK.gy + (far ? 82 : 115); if (!Cam.see(x, y, 130)) continue; c.save(); c.translate(x, y + Math.sin(t * 13 + i) * 0.5); c.scale(d, 1); blitSprite(this.auto(i), 0, 0); c.restore(); } },
  hud() {
    const st = G.mst; HUD.count(0, c => SKart.icon(c), Math.min(st.n, SK.last), SK.last); HUD.count(1, c => PICKUP_ART.star(c, 0), st.perfect);
    // a spirit level shows how far over the tower leans
    if (st.mode !== 'end' && !st.ape) { const c = Quill.raw(ctx), x = 88, y = 58, u = clamp(st.X[st.n - 1] / 128, -1, 1), bx = x + u * 34 + (reduceMotion ? 0 : Math.sin(G.clock * 3) * 0.6); c.save(); blitSprite(this.sprite('level', 142, 36, 71, 18, q => SKart.level(q)), x, y); if (Math.abs(u) > 0.6) { c.fillStyle = `rgba(214,84,48,${0.4 + 0.2 * Math.sin(G.clock * 8)})`; rrOn(c, x - 43, y - 5.6, 86, 11.2, 5.6); c.fill(); } c.fillStyle = 'rgba(252,252,232,0.9)'; c.strokeStyle = '#3a4a30'; c.lineWidth = 1; c.beginPath(); c.ellipse(bx, y - 0.6, 10, 4.6, 0, 0, 6.3); c.fill(); c.stroke(); c.strokeStyle = 'rgba(42,31,26,0.9)'; c.lineWidth = 1.5; c.beginPath(); for (const s of [-13, 13]) { c.moveTo(x + s, y - 6); c.lineTo(x + s, y + 6); } c.stroke(); c.restore(); }
    if (st.mode === 'swing' && st.n <= 3 && !st.ape) for (const p of G.players) if (p.alive && !st.held[p.id] && Math.abs(this.mid(p) - this.tx(st) - this.sideOf(st, p.id) * SK.mark) < 34 && p.grounded) HUD.prompt(p.id, 'jump', 'grab it');
    if (st.mode === 'swing' && st.n <= 4) for (const p of G.players) if (st.held[p.id] && !st.held[1 - p.id] && st.heldT[p.id] > 0.8) HUD.prompt(p.id, ['left', 'right'], 'slow it');
    if (st.ape && st.ape.mode === 'stuck') { const i = st.ape.hits % 2, q = st.ape.paws[i]; HUD.point(this.tx(st) + q.x, this.ry(st) - 84, { id: i }); }
  },
};
