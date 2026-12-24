/* Pip & Bo - Level 38-1 Skyscraper Window Climb (team, World 38 Operation Midnight). Rebuilt Dec 2026.

   ===== mode 'spyclimb' =====
   Act one: break in. One climb without a cut, from the street to the glass dome on the roof of Zero Tower. Two agents on suction
   cups, one rope between them, the camera with both. The land: y = 0 is the street, up is negative, the middle of the tower is
   x = 0; heights below are "h" = -y. Drawn by window-climb-view.js.
   Both do the same job all the way:
     THE ARROWS   climb, S.climb px/s
     ACTION held  clamp: flat and still. A clamped agent can't be seen or thrown off, and is the anchor of the rope
     THE SWING    stone, louvres, running water and the sign hold no cup. Going onto them while the partner is clamped lets go: a
                  pendulum under the partner (hold the way you want to go). You stick to the first good glass on the way
     Slip (nobody holding): down S.slip px and back on the glass. Spotted full: shutters, back to the last terrace.
   The five parts (PART, each a tower of its own width, a terrace between them = checkpoint):
     0 The Lower Floors   searchlights, guards who come to the window (SOL, GUARDS, LIGHTS)
     1 The Aquarium       a shark behind the glass rams the spot it aims at: get away from there (shark()). Then the tank bursts:
                          both hold on (burst())
     2 The Neon Sign      three swings past the O and the R, then the E comes off: both on it, it swings out over the city (sign())
     3 Midnight           over the face of the clock while it strikes twelve: every stroke throws off who is not clamped (bong())
     4 The Express        the window cleaners' cradle, its counterweight cut: up the last fifty floors with the helicopter beside
                          it. The cradle slides to the side where the two stand (ride(), RIDE)
     and the roof: both thrown over the edge onto the dome, both hold to cut the circle (cut()).
   MODES.spyclimb.plan(st) = what each agent should do now: the prompts and the brain read it. */
'use strict';

(() => {
  const K = SPY, A = () => K.art, TAU = Math.PI * 2, L01 = v => clamp(v, 0, 1), rnd = (a, b) => a + Math.random() * (b - a), ease = v => v * v * (3 - 2 * v);
  const S = { climb: 196, rope: 262, grav: 1500, pump: 1500, damp: 0.12, reel: 120, slip: 170, stickT: 0.22, spotLight: 60, spotGuard: 80, drain: 9, goldSlow: 0.6, tell: 0.95, look: 1.5, sharkT: 1.35, sharkR: 74, burstTell: 1.6, burstT: 2.4, bongT: 1.75, signT: 7.6, cutT: 2.6, idleWait: 20, goldT: 180, silverT: 290, back: 1.35, slow: 0.45, intel: 26, hp: 5, room: 46, shuffle: 64 };
  const PART = [{ h: 0, hw: 352, n: 'The Lower Floors', s: 'Clamp when a light comes' }, { h: 1296, hw: 320, n: 'The Aquarium', s: 'Something is hungry in there' }, { h: 2448, hw: 320, n: 'The Neon Sign', s: 'One clamps, one swings' }, { h: 3888, hw: 256, n: 'Midnight', s: 'Clamp on every stroke of the clock' }, { h: 5040, hw: 256, n: 'The Express', s: 'Lean together to steer' }];
  const RB = 5092, RL = 9900, ROOF = RB + RL + 108, DOME = ROOF + 214, DR = 176, play = (n, ...a) => Sfx.play('spyclimb' + n, ...a);
  // what no cup holds on: [x0, x1, h0, h1, kind]. 'band's block the way up, the strips between them are the swings
  const SOL = [[-352, 108, 560, 632, 'stone'], [-20, 108, 632, 992, 'louvre'], [108, 352, 920, 992, 'stone'],
    [-108, 320, 1650, 1710, 'steel'], [-108, 20, 1710, 2070, 'wet'], [-320, -108, 2010, 2070, 'steel'],
    [-320, -75, 2470, 2530, 'stone'], [-75, 75, 2448, 3040, 'sign'], [75, 320, 2850, 2910, 'stone'], [-320, -75, 3126, 3186, 'stone'], [-75, 75, 3272, 3640, 'sign'], [75, 320, 3330, 3390, 'stone'], [-320, -75, 3330, 3390, 'stone']].map(([x0, x1, a, b, k]) => ({ x0, x1, h0: a, h1: b, k, band: k === 'stone' || k === 'steel' }));
  // the swings: [near edge, far edge, height of the anchor, both sides are apart from h0 on, until h1]
  const SW = [[108, -20, 880, 630, 992], [-108, 20, 1965, 1706, 2070], [75, -75, 2800, 2526, 2910]].map(([near, far, h, h0, h1], n) => { const dir = Math.sign(far - near); return { n, near, far, h, h0, h1, dir, s1: near - dir * 34, s2: far + dir * 34, drop: Math.min(222, Math.abs(far - near) + 72) }; });
  const LIGHTS = [{ p: 0, x: 0, ax: 300, h: 420, ah: 120, w: 0.5, ph: 2.2, from: 640 }, { p: 0, x: 20, ax: 290, h: 1100, ah: 90, w: 0.46, ph: 0, from: -640 }, { p: 2, x: 60, ax: 230, h: 2700, ah: 160, w: 0.42, ph: 1, from: 700 }, { p: 2, x: -60, ax: 220, h: 3230, ah: 90, w: 0.45, ph: 3, from: -700 }];
  const GUARDS = [{ f: 2, x0: 40, x1: 250, per: 6.4, off: 3 }, { f: 4, x0: 200, x1: 300, per: 5.6, off: 1 }, { f: 7, x0: -270, x1: -90, per: 6, off: 2.4 }, { f: 28, x0: -190, x1: -40, per: 6, off: 2 }, { f: 33, x0: 20, x1: 200, per: 5.6, off: 0.5 }, { f: 34, x0: -200, x1: -20, per: 6.4, off: 4 }];
  const CLOCK = { h: 4400, r: 214, h0: 4150, h1: 4650 }, PIV = 3880, SIGN = { h: 3156, w: 150, H: 232 };
  // on the express: d = px above the start; pole = a flag from one side to past the middle, win = a window that opens (x), net = the gunner aims
  const RIDE = []; { let d = 900, q = 1; const R = [['pole', 1], ['pole', -1], ['win', -120], ['pole', 1], ['net'], ['win', 120], ['pole', -1], ['net'], ['net'], ['pole', 1], ['win', 0], ['pole', -1], ['net'], ['pole', 1], ['win', 120], ['net'], ['pole', -1]]; for (const [k, v] of R) { RIDE.push({ k, d, side: k === 'pole' ? v : 0, x: k === 'win' ? v : 0, n: q++ }); d += k === 'net' ? 430 : k === 'win' && !v ? 680 : 540; } } // (more way after the window in the middle: the lift must cross the whole shaft)
  const REST = [0, 3300, 6500]; // where the express starts again
  const INTEL = [[-240, 420], [180, 620], [40, 770], [-200, 1130], [250, 1500], [-220, 1690], [-44, 1850], [180, 2230], [200, 2620], [0, 2680], [-200, 2960], [-250, 3056], [0, 3205], [-150, 4020], [0, 4330], [150, 4560], [-120, 4800]].map(([x, h]) => ({ x, h })); for (const [x, d] of [[0, 640], [-140, 960], [140, 1500], [140, 2060], [-140, 2580], [130, 4100], [-140, 5000], [140, 6500], [0, 9500]]) INTEL.push({ x, h: RB + d + 46 });

  /* ---------- the wall ---------- */
  const partOf = h => (h < 1296 ? 0 : h < 2448 ? 1 : h < 3888 ? 2 : h < 5040 ? 3 : h < ROOF ? 4 : 5), hwAt = h => (h > ROOF ? Math.sqrt(Math.max(0, DR * DR - (h - DOME) * (h - DOME))) : PART[Math.min(4, partOf(h))].hw);
  function surf(st, x, h) { // '' = holds a cup
    const hw = hwAt(h); if (Math.abs(x) > hw - 8 || h < 170) return 'edge'; for (const s of SOL) if (x > s.x0 && x < s.x1 && h > s.h0 && h < s.h1) return s.k; if (Math.abs(x) < 75 && h >= 3040 && h <= 3272) return st.sg && st.sg.gone ? 'sign' : ''; return '';
  }
  const good = (st, x, h) => !surf(st, x, h), partner = (st, a) => st.ag[1 - a.id], anchored = (st, a) => { const o = partner(st, a); return o.st === 'climb' && o.clamp; }, dist = (a, b) => Math.hypot(a.x - b.x, a.h - b.h);
  const fx = (st, x, h, fn) => Lens.fx(x - st.camX, -h - st.camY, fn), word = (st, x, h, s, col = '#ffffff', size = 20) => fx(st, x, h, (X, Y) => FX.word(s, X, Y, col, size));

  // (the agents of Operation Midnight without the painted cups: here the cups are where the hands are)
  defineOutfit('spywall', { pip: [['spyHarness', { buckle: '#d8a640' }], ['spyChalk', { col: '#ffd23f' }], ['spyKnit', {}]], bo: [['spyHarness', { buckle: '#d8dce0' }], ['spyPads', { col: '#2a9a9a' }], ['spyHeadlamp', {}]] });

  /* ---------- a run ---------- */
  function room(st, def, k) {
    st.L = { intel: INTEL }; st.got = INTEL.map(() => false); st.k = 0; st.cp = 0; st.seen = {}; st.leak = false; st.gold = st.goldUsed = false; st.bad = 0; st.sg = null; st.bg = null; st.heli = null; st.cr = null; st.cracks = []; st.fall = []; st.state = 'go'; st.T = 0; st.iris = 0; st.slow = 0; st.radioDue = 1.2; void def; void k;
    place(st); Lens.free = true; st.cx = 0; st.cy = -640; Lens.cut(0.5, 480, 270); cam(st, 0); K.fx(st);
  }
  function place(st) { // both at the last terrace
    const c = st.cp, off = c === 2 && st.sg && st.sg.gone, h = off ? 3760 : c ? PART[c].h + 52 : 252; st.ag = [0, 1].map(id => ({ id, x: (c === 1 ? -120 : c === 2 && !off ? 200 : 0) + (id ? 42 : -42), h, st: 'climb', clamp: false, moved: false, th: 0, om: 0, Lr: 0, hangT: 0, face: id ? -1 : 1, crooked: 0, squeak: 0, stepT: 0, ph: 0, vx: 0, vh: 0 }));
    st.spot = 0; st.lead = {}; st.prevAct = [false, false]; st.env = st.memo = null; st.shk = { x: 0, h: 1900, f: 1, st: 'swim', t: rnd(2, 3), a: 0 }; st.lit = [false, false]; if (!st.leak) st.bu = null; if (!st.sg || !st.sg.gone) st.sg = null; if (!(st.bg && st.bg.n >= 12)) st.bg = null; st.cr = null; st.heli = null; if (c === 4) { st.ag.forEach((a, i) => { a.x = i ? 40 : -40; }); }
  }
  function bad(st, x, h, s) { st.bad++; word(st, x, h + 60, s, '#ffd0c8', 24); if (st.bad >= 4 && !st.goldUsed && K.both(st)) { st.goldUsed = st.gold = true; K.goldHelp(st, 'Gold suction cups! Lights and guards take longer to spot you'); } }

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.ag) return; K.track(st); st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait); const live = G.introT <= 0 && !st.waiting; st.clock += dt; if (!G.manual) G.slow = st.slow > 0 ? S.slow : 1; if (st.slow > 0) st.slow -= dt;
    if (live) {
      st.T += dt; if (st.radioDue != null && (st.radioDue -= dt) <= 0) { st.radioDue = null; K.control(st, K.STORY.spyclimb); }
      if (st.state === 'go') { for (const a of st.ag) agent(st, a, dt); apart(st, dt); tether(st); lights(st, dt); guards(st, dt); shark(st, dt); burst(st, dt); sign(st, dt); bong(st, dt); parts(st); st.spot = Math.max(0, st.spot - S.drain * dt); if (st.spot >= 100) { st.state = 'spotted'; st.endT = 0; st.stats.spotted++; Sfx.play('spyAlarm'); Sfx.play('spyHey'); play('Shutter'); bad(st, (st.ag[0].x + st.ag[1].x) / 2, st.ag[0].h, 'Spotted!'); } }
      else if (st.state === 'spotted') { st.endT += dt; if (st.endT > S.back) { place(st); st.state = 'go'; } }
      else if (st.state === 'ride') ride(st, dt); else if (st.state === 'fly') fly(st, dt); else if (st.state === 'cut') cut(st, dt); else if (st.state === 'in') endStep(st, dt);
      pickups(st);
    }
    for (const f of st.fall) { f.t += dt; f.vh -= 900 * dt; f.x += f.vx * dt; f.h += f.vh * dt; f.a += f.va * dt; } st.fall = st.fall.filter(f => f.t < 5); K.tickControl(st, dt); for (const p of G.players) p.pendingJump = p.pendingAct = false; for (const a of st.ag) if (a.crooked > 0) a.crooked -= dt; cam(st, dt); K.tickFx(st, dt); st.spyLook = st.ag.map(a => ({ crooked: a.crooked > 0, clamp: a.clamp })); for (const a of st.ag) K.place(a.id, Lens.sx(a.x - st.camX), Lens.sy(-a.h - st.camY) + 20);
  }
  const wants = id => { const i = G.players[id].input; return { x: (i.right ? 1 : 0) - (i.left ? 1 : 0), y: (i.jump || i.up ? 1 : 0) - (i.down ? 1 : 0), act: !!i.act }; };
  function agent(st, a, dt) {
    const w = wants(a.id), o = partner(st, a), ox = a.x, oh = a.h; a.moved = false; if (st.sg && st.sg.on && a.on) return onSign(st, a, w, dt);
    if (a.st === 'climb') {
      if (w.act && !a.clamp) { st.stats.clampT++; play('Clamp'); fx(st, a.x, a.h, (X, Y) => FX.ring(X, Y, 26, 'rgba(230,246,255,0.8)', 3, 0.22)); } a.clamp = w.act; if (a.clamp) { a.vx = a.vh = 0; return; }
      if (w.x) a.face = w.x; const n = Math.hypot(w.x, w.y) || 1, sp = S.climb * (0.86 + 0.28 * Math.abs(Math.sin(a.ph))); a.vx += (w.x / n * sp - a.vx) * Math.min(1, dt * 16); a.vh += (w.y / n * sp - a.vh) * Math.min(1, dt * 16);
      const go = (nx, nh) => {
        if (Math.hypot(nx - o.x, nh - o.h) > S.rope && Math.hypot(nx - o.x, nh - o.h) > dist(a, o)) { if (st.clock - (a.ropeT || -9) > 1.2) { a.ropeT = st.clock; play('Twang'); word(st, a.x, a.h + 46, 'Rope!', '#ffffff', 17); } return false; }
        if (Math.abs(nx) > hwAt(nh) - 22 || nh < 196) return false; const lx = nx + Math.sign(nx - a.x) * 13, lh = nh + Math.sign(nh - a.h) * 20; if (good(st, lx, lh)) { a.x = nx; a.h = nh; return true; }
        if (anchored(st, a) && o.h > a.h - 16 && dist(a, o) <= S.rope + 4) { hang(st, a, Math.sign(nx - a.x)); return true; } if (st.clock - (a.edgeT || -9) > 0.7) { a.edgeT = st.clock; play('Squeak'); } st.need = { id: o.id, t: st.clock }; return false;
      };
      if (Math.abs(a.vx) > 4) { if (!go(a.x + a.vx * dt, a.h)) a.vx = 0; } if (a.st === 'climb' && Math.abs(a.vh) > 4) { if (!go(a.x, a.h + a.vh * dt)) a.vh = 0; }
      const v = Math.hypot(a.x - ox, a.h - oh) / Math.max(1e-6, dt); a.moved = v > 30; if (a.moved) { a.ph += dt * 9.5; a.squeak -= dt; if (a.squeak <= 0) { a.squeak = 0.2; play('Squeak', a.id ? 0.86 : 1.06); } } return;
    }
    if (a.st === 'hang') {
      a.clamp = false; a.hangT += dt; if (!anchored(st, a)) { slip(st, a, 'Hold on!', true); return; }
      // (right under the partner's feet and no cup holds there: past them onto the wall, instead of hanging there for ever)
      if (a.past) { const q = a.past; q.t += dt; const k = L01(q.t / 0.34), e = ease(k); a.x = q.x0 + (q.x - q.x0) * e; a.h = q.h0 + (q.h - q.h0) * e; a.moved = true; a.face = Math.sign(q.x - q.x0) || a.face; if (k >= 1) stick(st, a); return; }
      if (w.y > 0 && a.Lr <= 34.5 && Math.abs(a.om) < 2 && !good(st, a.x, a.h)) { const sd = Math.sign(a.x - o.x) || a.face || 1, q = [[sd * 52, 4], [-sd * 52, 4], [sd * 52, 30], [-sd * 52, 30], [0, 62]].map(([x, h]) => ({ x: o.x + x, h: o.h + h })).find(q => room4(st, q.x, q.h)); if (q) { a.past = { x: q.x, h: q.h, x0: a.x, h0: a.h, t: 0 }; play('Whoosh'); return; } }
      const acc = -(S.grav / a.Lr) * Math.sin(a.th) + (S.pump / a.Lr) * w.x * Math.max(0.15, Math.cos(a.th)) - S.damp * a.om; a.om += acc * dt; a.th += a.om * dt; if (Math.abs(a.th) > 1.62) { a.th = clamp(a.th, -1.62, 1.62); a.om *= -0.2; }
      if (w.y) a.Lr = clamp(a.Lr - w.y * S.reel * dt, 34, S.rope); else if (a.entry && w.x === a.entry && a.Lr < a.need) a.Lr += S.reel * dt; // (the rope runs out as far as the gap needs)
      a.x = o.x + a.Lr * Math.sin(a.th); a.h = Math.max(196, o.h - a.Lr * Math.cos(a.th)); const hw = hwAt(a.h) + 60; if (Math.abs(a.x) > hw) { a.x = clamp(a.x, -hw, hw); a.om *= -0.3; } if (w.x) a.face = w.x; a.vx = (a.x - ox) / Math.max(1e-6, dt); a.moved = true;
      if (Math.abs(a.om) > 1.5 && st.clock - (a.whT || -9) > 0.55) { a.whT = st.clock; play('Whoosh'); } if (st.clock - (a.crT || -9) > 0.8) { a.crT = st.clock; play('Creak'); } if (Math.abs(a.om) > 1.2 && Math.random() < dt * 26) fx(st, a.x, a.h, (X, Y) => FX.smoke(X, Y, 1, 'rgba(220,240,255,0.35)'));
      if (a.hangT > S.stickT && good(st, a.x, a.h) && Math.abs(a.x) < hwAt(a.h) - 24 && (!a.entry || a.hangT > 3.2 || Math.sign(a.x - a.edge) === a.entry && Math.abs(a.x - a.edge) > 40)) stick(st, a);
      return;
    }
    if (a.st === 'slide') { a.moved = true; a.slT += dt; a.h -= dt * 330; a.x = clamp(a.x, -hwAt(a.h) + 26, hwAt(a.h) - 26); if (Math.random() < dt * 30) fx(st, a.x, a.h + 20, (X, Y) => FX.sparks(X, Y, 2, '#dff4ff')); const lo = Math.max(204, PART[st.cp].h + 52); if (dist(a, o) > S.rope && o.st === 'climb') { if (o.clamp) { hang(st, a, 0); return; } o.h = Math.max(a.h, o.h - dt * 330); } if (a.h <= lo && !room4(st, a.x, lo)) { a.h = lo; let x = null; for (let k = 10; k < 340 && x === null; k += 10) for (const d of [1, -1]) if (x === null && room4(st, a.x + k * d, lo)) x = a.x + k * d; if (x !== null) { a.x += clamp(x - a.x, -420 * dt, 420 * dt); return; } } if (a.h <= lo || a.from - a.h > S.slip && good(st, a.x, a.h)) { a.h = Math.max(a.h, lo); a.st = 'climb'; play('Clamp'); a.vx = a.vh = 0; } }
  }
  function hang(st, a, dir) { const o = partner(st, a); a.st = 'hang'; a.hangT = 0; a.past = null; a.entry = dir; a.edge = a.x; const s = SW.find(k => o.h > k.h0 - 40 && o.h < k.h1 + 80 && dir === k.dir); a.need = s && (o.x - (s.near + s.far) / 2) * s.dir < 0 ? s.drop : 0; a.Lr = clamp(dist(a, o), 60, S.rope); a.th = Math.atan2(a.x - o.x, o.h - a.h); a.om = 0; a.clamp = false; play('Pop'); }
  function stick(st, a) { a.st = 'climb'; a.past = null; a.vx = a.vh = 0; play('Clamp'); fx(st, a.x, a.h, (X, Y) => { FX.ring(X, Y, 34, '#eaf8ff', 4, 0.25); FX.dust(X, Y, 0, 5, 'rgba(230,246,255,0.7)'); }); if (a.entry && Math.abs(a.x - a.edge) > 90) { st.stats.swings++; word(st, a.x, a.h + 54, ['Swoosh!', 'Smooth!', 'Like a cat!'][st.stats.swings % 3], '#c8f4ff', 21); } }
  function slip(st, a, s, drop) {
    if (a.st === 'slide' || st.state !== 'go') return; st.stats.slips++; st.stats.why.push((s || 'Slip!') + Math.round(a.h)); a.crooked = 3; bad(st, a.x, a.h, s || 'Slip!'); play('Yelp', a.id ? 0.86 : 1.1); rumble(a.id, 0.5, 200); const o = partner(st, a); if (!drop && anchored(st, a) && dist(a, o) <= S.rope) { hang(st, a, 0); a.h -= 4; return; } a.st = 'slide'; a.slT = 0; a.from = a.h; a.clamp = false; play('Slide');
  }
  function tether(st) { const [a, b] = st.ag, d = dist(a, b); if (d <= S.rope + 6 || a.st === 'hang' || b.st === 'hang' || st.sg && st.sg.on) return; const k = (d - S.rope) / d, [u, v] = a.h > b.h ? [b, a] : [a, b]; if (!u.clamp) { u.x += (v.x - u.x) * k; u.h += (v.h - u.h) * k; } }

  function apart(st, dt) { // two on the same pane: whoever has a hand free shuffles aside, so that nobody hides behind the other
    const [a, b] = st.ag, d = dist(a, b); if (d >= S.room || a.st !== 'climb' || b.st !== 'climb' || st.sg && st.sg.on) return; const k = S.shuffle * (1 - d / S.room) * dt, s = a.x <= b.x ? -1 : 1;
    for (const [g, m] of [[a, s], [b, -s]]) { const x = g.x + m * k; if (!g.clamp && Math.abs(x) < hwAt(g.h) - 24 && good(st, x + m * 15, g.h)) g.x = x; }
  }

  /* ---------- what watches ---------- */
  const lightAt = (q, t) => ({ x: q.x + q.ax * Math.sin(q.w * t + q.ph), h: q.h + q.ah * Math.sin(q.w * 0.66 * t + q.ph * 1.7), rx: 84, ry: 74 }), inside = (e, a, m = 0) => ((a.x - e.x) / (e.rx + m)) ** 2 + ((a.h - e.h) / (e.ry + m)) ** 2 < 1;
  const spots = (st, dt, v, a) => { st.spot += v * dt * (st.gold ? S.goldSlow : 1); st.lit[a.id] = true; };
  function lights(st, dt) { st.lit = [false, false]; for (const q of LIGHTS) { if (q.p !== partOf(st.ag[0].h) && q.p !== partOf(st.ag[1].h)) continue; const e = lightAt(q, st.T); for (const a of st.ag) if (a.moved && inside(e, a)) spots(st, dt, S.spotLight, a); } }
  function guardAt(st, g) { const u = ((st.T + g.off) % g.per + g.per) % g.per, walk = g.per - S.tell - S.look, m = (g.x0 + g.x1) / 2, r = (g.x1 - g.x0) / 2, x = m + r * Math.sin((st.T - u + g.off + Math.min(u, walk)) * 0.9 + g.f); return { x, ph: u < walk ? 'walk' : u < walk + S.tell ? 'tell' : 'look', u: u < walk ? u / walk : u < walk + S.tell ? (u - walk) / S.tell : (u - walk - S.tell) / S.look, dir: Math.cos((st.T + g.off) * 0.9 + g.f) > 0 ? 1 : -1 }; }
  const guardSees = (g, q, a, m = 0) => Math.abs(a.x - q.x) < 104 + m && a.h > g.f * 144 - 14 - m && a.h < g.f * 144 + 158 + m;
  function guards(st, dt) { for (const g of GUARDS) { if (Math.abs(g.f * 144 - st.ag[0].h) > 700) continue; const q = guardAt(st, g); if (q.ph === 'tell' && g.was !== 'tell') play('Hm'); if (q.ph === 'look') for (const a of st.ag) if (a.moved && guardSees(g, q, a)) spots(st, dt, S.spotGuard, a); g.was = q.ph; } }

  /* ---------- the aquarium ---------- */
  function shark(st, dt) {
    const s = st.shk, on = !st.leak && !st.bu ? st.ag.filter(a => a.h > 1370 && a.h < 2300) : []; s.t -= dt;
    if (s.st === 'swim') { const m = on[0] || st.ag[0], tx = Math.sin(st.clock * 0.7) * 210, th = clamp(m.h + 60 + Math.sin(st.clock * 0.5) * 90, 1450, 2300), vx = (tx - s.x) * 1.4; s.x += vx * dt; s.h += (th - s.h) * dt * 0.9; if (Math.abs(vx) > 14) s.f = Math.sign(vx); if (s.t <= 0 && on.length && st.ag.every(q => q.st === 'climb' && !q.clamp)) { s.st = 'aim'; s.n = (s.n || 0) + 1; s.t = S.sharkT; s.a = on[Math.floor(Math.random() * on.length)].id; play('Jaws'); } else if (s.t <= 0) s.t = 0.4; }
    else if (s.st === 'aim') { const a = st.ag[s.a]; if (s.t > 0.7 || !s.tx) { s.tx = a.x; s.th = clamp(a.h, 1400, 2330); } s.x += (s.tx - s.f * 60 - s.x) * dt * 2.4; s.h += (s.th - s.h) * dt * 2.4; if (s.t <= 0) { s.st = 'ram'; s.t = 0.7; play('Ram'); Lens.kick(0, -14); Lens.punch(0.05); st.cracks.push({ x: s.tx, h: s.th, r: rnd(52, 76), a: rnd(0, 6) }); if (st.cracks.length > 9) st.cracks.shift(); fx(st, s.tx, s.th, (X, Y) => { FX.ring(X, Y, 90, '#eaffff', 7, 0.35); FX.shards(X, Y, 16, ['#dffcff', '#9fe6f0', '#ffffff'], 340); FX.hit(X, Y, { k: 1.1, dir: -1.57 }); }); for (const q of st.ag) if (q.st === 'climb' && Math.hypot(q.x - s.tx, q.h - s.th) < S.sharkR) slip(st, q, 'CHOMP!', true); } }
    else if (s.t <= 0) { s.st = 'swim'; s.tx = 0; s.t = rnd(3, 4.4); }
  }
  function burst(st, dt) { // the last crack: the tank lets go
    if (!st.bu) { if (!st.leak && st.ag.every(a => a.st === 'climb' && a.h > 2180)) { st.bu = { t: 0 }; play('CrackBig'); st.shk.st = 'aim'; st.shk.t = 9; st.shk.tx = 0; } return; }
    const b = st.bu, was = b.t; b.t += dt; const at = v => was < v && b.t >= v; if (b.t < S.burstTell) { if (Math.random() < dt * 9) { Lens.kick(rnd(-4, 4), rnd(-3, 3)); st.cracks.push({ x: rnd(-150, 150), h: rnd(2290, 2410), r: rnd(40, 80), a: rnd(0, 6) }); play('CrackSmall'); } return; }
    if (at(S.burstTell)) { st.leak = true; play('Burst'); Sfx.play('spyAlarm'); hitStop(0.12); Lens.kick(0, 26); Lens.punch(0.08); st.slow = 0.5; fx(st, 0, 2350, (X, Y) => { FX.boom(X, Y, 1.2); FX.splash(X, Y, 2.4); FX.shards(X, Y, 60, ['#dffcff', '#9fe6f0', '#ffffff'], 620); }); for (let i = 0; i < 16; i++) st.fall.push({ k: 'fish', x: rnd(-120, 120), h: 2350, vx: rnd(-420, 420), vh: rnd(80, 560), a: 0, va: rnd(-6, 6), t: 0, n: i % 5 }); st.fall.push({ k: 'shark', x: -40, h: 2330, vx: 330, vh: 480, a: 0, va: 1.1, t: 0 }); }
    if (b.t > S.burstTell + 0.12 && b.t < S.burstTell + S.burstT - 0.7) for (const a of st.ag) if (a.st === 'climb' && !a.clamp && a.h < 2350) slip(st, a, 'Splash!', true);
    if (b.t > S.burstTell + S.burstT && !b.end) { b.end = true; if (!st.seen[2]) st.hush = st.clock + 1.3; word(st, 0, Math.max(st.ag[0].h, st.ag[1].h) + 90, 'So much for quiet...', '#dff8ff', 24); }
  }

  /* ---------- the letter that comes off ---------- */
  function sign(st, dt) {
    const g = st.sg; if (!g) { const on = a => Math.abs(a.x) < 62 && a.h > 3056 && a.h < 3262 && a.st === 'climb'; if (st.ag.every(on)) { st.sg = { t: 0, on: true, th: 0, om: 0, L: PIV - SIGN.h, x: 0, h: SIGN.h, broke: false }; for (const a of st.ag) { a.on = true; a.lx = a.x; a.lh = a.h - SIGN.h; } play('Spark'); } return; }
    if (!g.on) return; const was = g.t; g.t += dt; const at = v => was < v && g.t >= v;
    if (at(0.15)) play('CrackSmall'); if (at(0.5)) play('CrackSmall'); if (g.t < 0.95) { g.sh = Math.sin(g.t * 60) * 3; if (Math.random() < dt * 24) fx(st, rnd(-70, 70), SIGN.h + rnd(90, 116), (X, Y) => FX.sparks(X, Y, 8, '#ffd27a')); return; }
    if (at(0.95)) { g.broke = true; g.om = 0.62; play('Snap'); Sfx.play('spyThud'); Lens.kick(16, 10); st.slow = 0.35; fx(st, 0, SIGN.h + 110, (X, Y) => { FX.sparks(X, Y, 46, '#ffd27a'); FX.flash && FX.flash('#ff8aa8', 0.25); }); word(st, 0, SIGN.h + 160, 'It is coming off!', '#ffd0dc', 28); }
    const u = L01((g.t - 1.2) / (S.signT - 1.2)); g.L = K.lerp(PIV - SIGN.h, 150, ease(u)); g.om += (-(1350 / g.L) * Math.sin(g.th) - g.om * 0.05) * dt; if (g.t < 5) g.om += Math.sign(g.om || 1) * dt * 0.2; else g.om *= Math.exp(-dt * 1.6); g.th = clamp(g.th + g.om * dt, -0.95, 0.95); if (g.t > S.signT - 1) g.th *= Math.exp(-dt * 3); g.x = Math.sin(g.th) * g.L; g.h = PIV - Math.cos(g.th) * g.L; if (Math.abs(g.om) > 0.5 && st.clock - (g.wh || -9) > 0.8) { g.wh = st.clock; play('Whoosh'); play('Creak'); }
    { const [p, q] = st.ag, d = Math.hypot(p.lx - q.lx, p.lh - q.lh); if (d < 74) { const k = (74 - d) * Math.min(1, dt * 5) / 2, m = p.lx < q.lx || p.lx === q.lx ? -1 : 1; p.lx = clamp(p.lx + m * k, -60, 60); q.lx = clamp(q.lx - m * k, -60, 60); if (Math.abs(p.lx - q.lx) < 60 && d < 60) { p.lh += k * (p.lh < q.lh ? -1 : 1); q.lh -= k * (p.lh < q.lh ? -1 : 1); } } } // (room for two)
    for (const a of st.ag) { if (!a.on) continue; const c = Math.cos(-g.th), s = Math.sin(-g.th); a.x = g.x + a.lx * c + a.lh * s; a.h = g.h + a.lh * c - a.lx * s; }
    if (g.t > S.signT) { g.on = false; g.gone = true; g.parked = true; for (const a of st.ag) { a.on = false; a.st = 'climb'; a.th = 0; a.x = clamp(a.lx, -60, 60) + (a.id ? 40 : -40); a.h = Math.max(3690, g.h + a.lh); a.vx = a.vh = 0; } play('Clamp'); Sfx.play('spyThud'); word(st, 0, 3790, 'All the way up!', '#ffe9a0', 26); }
  }
  function onSign(st, a, w, dt) { // (a letter in the wind: who doesn't hold it slides to its rim, but nobody drops)
    if (w.act && !a.clamp) play('Clamp'); a.clamp = w.act; a.moved = false; a.vx = a.vh = 0; const g = st.sg, wild = g.broke && Math.abs(g.om) > 0.35; if (!a.clamp && wild) { a.sl = (a.sl || 0) + dt; a.lh = Math.max(-150, a.lh - dt * 90); a.lx = clamp(a.lx + Math.sign(g.om) * dt * 50, -66, 66); if (a.sl > 0.5 && !a.told) { a.told = true; a.crooked = 3; st.stats.slips++; bad(st, a.x, a.h, 'Hold it!'); play('Yelp', a.id ? 0.86 : 1.1); } } else if (!a.clamp) { a.lx = clamp(a.lx + w.x * 90 * dt, -62, 62); a.lh = clamp(a.lh + w.y * 90 * dt, -92, 92); a.moved = !!(w.x || w.y); }
  }

  /* ---------- the clock strikes twelve ---------- */
  function bong(st, dt) {
    const b = st.bg, inn = a => a.h > CLOCK.h0 && a.h < CLOCK.h1; if (!b) { if (st.ag.some(inn)) { st.bg = { n: 0, t: 1.9, k: 0 }; play('Gears'); } return; } if (b.n >= 12) return; b.t -= dt; b.k = Math.max(0, b.k - dt * 1.6);
    if (b.t <= 0) { b.n++; b.t = S.bongT; b.k = 1; play('Bong'); Lens.kick(0, 12); Lens.punch(0.045); fx(st, 0, CLOCK.h, (X, Y) => { FX.ring(X, Y, 330, '#ffe2a0', 12, 0.6); FX.ring(X, Y, 200, '#fff6dc', 6, 0.45); }); for (const a of st.ag) if (inn(a) && a.st === 'climb' && !a.clamp) slip(st, a, 'BONG!'); }
  }

  /* ---------- terraces ---------- */
  function parts(st) {
    const lo = Math.min(st.ag[0].h, st.ag[1].h), hi = Math.max(st.ag[0].h, st.ag[1].h); while (st.cp < 4 && lo > PART[st.cp + 1].h + 24) { st.cp++; st.stats.roomT.push(G.time); st.spot = 0; st.bad = Math.max(0, st.bad - 1); Sfx.play('spySting'); fx(st, 0, PART[st.cp].h, (X, Y) => FX.ring(X, Y, 300, '#ffe9a0', 6, 0.5)); }
    const p = Math.min(4, partOf(hi)); if (!st.seen[p] && hi > PART[p].h + (p ? 24 : 0) && !(st.clock < st.hush)) { st.seen[p] = true; HUD.chapter(PART[p].n, PART[p].s); }
    if (st.cp === 4 && st.ag.every(a => a.st === 'climb' && Math.abs(a.x) < 118 && a.h > 5058)) startRide(st, st.rideAt || 0);
  }

  /* ---------- the express ---------- */
  function startRide(st, i) {
    st.state = 'ride'; st.rideAt = i; const d = REST[i]; st.cr = { x: 0, vx: 0, d, v: 0, t: 0, hp: S.hp, tilt: 0, hurt: 0, hits: {}, sw: 0 }; st.nets = []; st.heli = { x: 760, h: RB + d - 420, side: 1, t: 0, gun: 0 }; st.ag.forEach(a => { a.st = 'ride'; a.o = clamp(a.x, -80, 80) || (a.id ? 40 : -40); a.vo = 0; a.clamp = false; a.vh = 0; a.oh = 0; }); play('Snap'); play('Heli'); if (!i) K.control(st, 'They have a helicopter. Of course they do. Up, agents!');
  }
  function ride(st, dt) {
    const c = st.cr; c.t += dt; if (c.hurt > 0) c.hurt -= dt; c.sw += dt;
    for (const a of st.ag) { const w = wants(a.id); a.vo += (w.x * 270 - a.vo) * Math.min(1, dt * 12); const was = a.o; a.o = clamp(a.o + a.vo * dt, -92, 92); if (a.o === was) a.vo = 0; if (w.x) a.face = w.x; if (w.y > 0 && !a.oh && !a.prevUp) { a.vh = 330; a.oh = 0.01; play('Pop'); } a.prevUp = w.y > 0; if (a.oh > 0) { a.vh -= 1250 * dt; a.oh += a.vh * dt; if (a.oh <= 0) { a.oh = 0; a.vh = 0; } } a.moved = Math.abs(a.vo) > 20; a.ph += dt * Math.abs(a.vo) * 0.06; }
    c.tilt += ((st.ag[0].o + st.ag[1].o) / 184 - c.tilt) * Math.min(1, dt * 9); if (c.t < 1.1) { c.v = 0; } else { if (!c.gone) { c.gone = true; play('Launch'); Lens.kick(0, 22); word(st, 0, RB + c.d + 170, 'Up!', '#ffe9a0', 40); } const want = (300 + 125 * L01(c.d / RL)) * (1 - 0.06 * Math.min(5, st.crashes || 0)); // (slower with every crash)
      c.v += (want * (c.hurt > 0 ? 0.62 : 1) - c.v) * Math.min(1, dt * 2.2); c.vx += (c.tilt * 1250 - c.vx * 2.5) * dt; }
    c.x += c.vx * dt; if (Math.abs(c.x) > 176) { c.x = clamp(c.x, -176, 176); if (Math.abs(c.vx) > 120) { Sfx.play('spyThud'); Lens.kick(Math.sign(c.vx) * 5, 0); } c.vx = 0; } c.d += c.v * dt; const h = RB + c.d; for (const a of st.ag) { a.x = c.x + a.o; a.h = h + 30 + a.oh + a.o * c.tilt * -0.16; }
    if (Math.random() < dt * 22 && c.v > 50) fx(st, c.x + (Math.random() < 0.5 ? -114 : 114), h, (X, Y) => FX.sparks(X, Y, 3, '#ffd27a')); while (st.rideAt < 2 && c.d > REST[st.rideAt + 1]) st.rideAt++;
    for (const o of RIDE) {
      if (o.d < c.d - 300 || c.hits[o.n]) continue; const g = o.d - c.d;
      if (o.k === 'net') { if (g < 420 && g > 0) { c.hits[o.n] = true; st.nets.push({ t: 0, x: c.x, n: o.n }); play('Aim'); } continue; }
      if (g < 96 && g > -10) { const hit = o.k === 'pole' ? (o.side > 0 ? c.x + 112 > 26 : c.x - 112 < -26) : Math.abs(c.x - o.x) < 112 + 44; if (hit) { c.hits[o.n] = true; st.stats.why.push(o.k + o.n + '@' + Math.round(c.x)); bump(st, o.k === 'pole' ? o.side * 120 : o.x, h + 96, o.k === 'pole' ? 'CLANG!' : 'BONK!'); } } else if (g < -10) { c.hits[o.n] = true; if (o.k === 'pole') play('Whoosh'); st.stats.dodged++; }
    }
    const H = st.heli; H.t += dt; H.gun = 0; for (const n of st.nets) { n.t += dt; if (n.t < 1.05) H.gun = 1; if (n.t >= 1.05 && !n.shot) { n.shot = true; play('Shot'); } if (n.t >= 1.3 && !n.done) { n.done = true; if (Math.abs(c.x - n.x) < 92) { st.stats.why.push('net' + n.n + '@' + Math.round(c.x - n.x)); bump(st, n.x, h + 40, 'Net!'); } else { st.stats.dodged++; fx(st, n.x, h + 20, (X, Y) => FX.dust(X, Y, 0, 6, 'rgba(255,255,255,0.6)')); } } } st.nets = st.nets.filter(n => n.t < 2.4);
    const side = Math.floor(c.d / 1900) % 2 ? -1 : 1; H.side += (side - H.side) * Math.min(1, dt * 1.1); const tx = H.side * 408 + Math.sin(st.clock * 1.3) * 22, th = h + 66 - 330 * (1 - Math.abs(H.side)) + Math.sin(st.clock * 1.9) * 40; H.x += (tx - H.x) * Math.min(1, dt * 1.7); H.h += (th - H.h) * Math.min(1, dt * 1.9) + c.v * dt; if (c.t < 1.1) H.h = Math.min(H.h, h - 150); if (st.clock - (H.th || -9) > 0.13) { H.th = st.clock; play('Thud'); } // (it changes sides below them)
    if (c.d >= RL) { c.d = RL; st.state = 'fly'; st.ft = 0; st.slow = 1.5; play('Launch'); Sfx.play('spyThud'); Lens.kick(0, 34); Lens.punch(0.1); hitStop(0.1); fx(st, c.x, h + 20, (X, Y) => { FX.boom(X, Y, 0.8); FX.sparks(X, Y, 50, '#ffd27a'); }); for (const a of st.ag) { a.fx = a.x; a.fh = a.h; a.st = 'fly'; } word(st, 0, ROOF - 10, 'Whoa!', '#ffe9a0', 34); }
  }
  function bump(st, x, h, s) {
    const c = st.cr; c.hp--; c.bumpD = c.d; c.hurt = 1; c.v *= 0.35; c.vx = -Math.sign(x - c.x || 1) * 160; st.stats.bumps++; play('Clang'); hitStop(0.07); Lens.kick(rnd(-14, 14), 16); fx(st, clamp(x, c.x - 100, c.x + 100), h, (X, Y) => { FX.hit(X, Y, { k: 1.2, dir: -1.57 }); FX.sparks(X, Y, 30, '#ffd27a'); }); word(st, c.x, h + 90, s, '#ffd0c8', 28); for (const a of st.ag) { a.vh = 220; a.oh = Math.max(a.oh, 0.01); a.crooked = 2; rumble(a.id, 0.6, 200); }
    if (c.hp <= 0) { st.state = 'spotted'; st.endT = 0; st.crash = true; st.crashes = (st.crashes || 0) + 1; play('Snap'); word(st, c.x, h + 150, 'The cable!', '#ffd0c8', 34); st.stats.spotted++; }
  }
  // over the edge, in slow motion in front of the moon, onto the dome. The helicopter gets the flag of the roof into its rotor
  const LAND = [[-96, DOME - 40], [96, DOME - 40]];
  function fly(st, dt) {
    const was = st.ft; st.ft += dt * (st.slow > 0 && G.manual ? 0.5 : 1); const t = st.ft, at = v => was < v && t >= v, H = st.heli, D = 1.9; for (const a of st.ag) { const u = L01(t / D), to = LAND[a.id]; a.x = K.lerp(a.fx, to[0], u) + Math.sin(u * Math.PI) * (a.id ? 130 : 60); a.h = K.lerp(a.fh, to[1], u) + Math.sin(u * Math.PI) * 330; a.rot = u * TAU * (a.id ? 1 : -1) * 2; a.moved = true; }
    if (!H.wrap) { H.x += (300 - H.x) * dt * 1.4; H.h += (ROOF + 150 - H.h) * dt * 1.6; } if (at(0.9)) { H.wrap = true; H.vx = 90; H.vh = 120; play('Tangle'); word(st, H.x, H.h + 130, 'Oh no, the flag!', '#ffd0c8', 24); }
    if (at(D)) { for (const a of st.ag) { a.st = 'climb'; a.rot = 0; a.vx = a.vh = 0; fx(st, a.x, a.h, (X, Y) => { FX.ring(X, Y, 60, '#ffffff', 6, 0.3); FX.dust(X, Y, 0, 8, 'rgba(255,255,255,0.7)'); }); } play('Clamp'); play('Squeak'); play('Ram'); Lens.kick(0, 14); st.state = 'cut'; st.cut = 0; st.stats.roomT.push(G.time); }
  }
  function heliGo(st, dt) { const H = st.heli; if (!H || !H.wrap) return; H.wt = (H.wt || 0) + dt; H.vh -= 90 * dt; H.x += H.vx * dt + Math.sin(H.wt * 5) * 60 * dt; H.h += H.vh * dt; H.tilt = Math.sin(H.wt * 5) * 0.35; if (Math.random() < dt * 24) fx(st, H.x, H.h + 60, (X, Y) => FX.smoke(X, Y, 2, 'rgba(60,64,76,0.7)')); if (H.wt > 1.3 && !H.out) { H.out = true; for (const q of [0, 1]) st.fall.push({ k: 'goon', x: H.x + q * 60 - 30, h: H.h, vx: 60 + q * 60, vh: 200, a: 0, va: 0, t: 0, chute: true, zero: !q }); } for (const f of st.fall) if (f.chute && f.t > 0.5) { f.vh = Math.max(f.vh, -70); f.vx *= Math.exp(-dt); } }
  function cut(st, dt) {
    heliGo(st, dt); let ok = 0; for (const a of st.ag) { const w = wants(a.id), sx = a.id ? 62 : -62; a.moved = false; a.clamp = false; const near = Math.hypot(a.x - sx, a.h - DOME) < 34; if (w.act && near) { a.clamp = true; a.x += (sx - a.x) * Math.min(1, dt * 10); a.h += (DOME - a.h) * Math.min(1, dt * 10); ok++; continue; } if (!w.x && !w.y) continue; const n = Math.hypot(w.x, w.y), nx = a.x + w.x / n * S.climb * 0.8 * dt, nh = a.h + w.y / n * S.climb * 0.8 * dt; if (Math.hypot(nx, nh - DOME) < DR - 34) { a.x = nx; a.h = nh; a.moved = true; a.ph += dt * 9; a.face = w.x || a.face; } }
    if (ok === 2) { if (!st.cut) play('Cut'); st.cut += dt / S.cutT; const q = st.cut * TAU - Math.PI / 2; if (Math.random() < dt * 60) for (const s of [0, Math.PI]) fx(st, Math.cos(q / 2 + s) * 46, DOME - Math.sin(q / 2 + s) * 46, (X, Y) => FX.sparks(X, Y, 3, '#fff2c0')); if (st.clock - (st.cutS || -9) > 0.16) { st.cutS = st.clock; play('Cut'); } } else st.cut = Math.max(0, st.cut - dt * 0.12);
    if (st.cut >= 1) { st.state = 'in'; st.endT = 0; play('GlassPop'); st.stats.endAt = G.time; Lens.punch(0.05); for (const a of st.ag) { a.fx = a.x; a.fh = a.h; } }
  }
  function endStep(st, dt) { heliGo(st, dt); st.endT += dt; const t = st.endT; st.ag.forEach((a, i) => { const u = L01((t - 0.5 - i * 0.45) / 0.35), v = L01((t - 0.95 - i * 0.45) / 0.9); a.inn = u >= 1; a.x = K.lerp(a.fx, i ? 7 : -7, ease(u)) + v * (i ? 60 : -60); a.h = K.lerp(a.fh, DOME, ease(u)) - v * v * 88; a.clamp = false; a.st = v > 0 ? 'drop' : 'climb'; if (v >= 1 && !a.down) { a.down = true; Sfx.play('spyThud'); } }); if (t > 2.3 && !st.party) { st.party = true; Sfx.play('spyCheer'); } if (t > 3.3 && !st.cleared) { st.cleared = true; G.slow = 1; G.level.goal = { x: W / 2, y: 300 }; levelClear(); } }
  function pickups(st) { INTEL.forEach((e, i) => { if (st.got[i]) return; for (const a of st.ag) if (Math.hypot(a.x - e.x, a.h - e.h) < 44) { st.got[i] = true; st.intel++; Sfx.play('spyIntel'); fx(st, e.x, e.h, (X, Y) => { FX.glint(X, Y, '#ffe9a0', 24); FX.ring(X, Y, 30, '#ffe9a0', 4, 0.3); }); break; } }); }

  /* ---------- the camera ---------- */
  function cam(st, dt) {
    const [a, b] = st.ag, mx = (a.x + b.x) / 2, mh = (a.h + b.h) / 2; let x = mx * 0.55, h = mh + 44, z = 1.06, r = 3.2; const d = Math.max(Math.abs(a.h - b.h) + 230, 300); z = clamp(540 / (d + 210), 0.82, 1.1);
    if (st.T < 0.05 && st.state === 'go' && G.introT > 0) { x = 0; h = 640; z = 0.5; } if (st.state === 'go') { if (st.sg && st.sg.on) { x = mx * 0.6; z = 0.72; h = mh + 60; r = 2.6; } else if (st.bu && st.bu.t < S.burstTell + 1.6) { z = 0.92; h = mh + 60; x = 0; } else if (mh > 4060 && mh < 4760) { z = Math.min(z, 0.94); x = mx * 0.3; } }
    if (st.state === 'ride') { const c = st.cr; x = c.x * 0.4 + st.heli.side * 46; h = RB + c.d + (c.t < 1.1 ? 118 : 176); z = c.t < 1.1 ? 1.02 : 0.86; r = c.t < 1.1 ? 3 : 6.5; } if (st.state === 'fly') { x = mx * 0.5 + 40; h = K.lerp(RB + RL + 110, DOME + 60, L01(st.ft / 1.6)); z = 0.86; r = 5; } if (st.state === 'cut') { x = 30; h = DOME + 34; z = 1.02; r = 2.4; } if (st.state === 'in') { const u = L01((st.endT - 0.4) / 1.8); x = 0; h = DOME - 40 * u; z = 1.05 + u * 0.85; r = 3; }
    st.cx += (x - st.cx) * Math.min(1, dt * r); st.cy += (-h - st.cy) * Math.min(1, dt * (st.state === 'ride' ? 8 : r)); if (st.state === 'ride' && st.cr.t > 1.1) st.cy -= st.cr.v * dt * 0.86; Lens.to(dt, z, 480, 270, st.state === 'in' ? 1.6 : 2); st.camX = st.cx - 480; st.camY = st.cy - 270;
  }

  /* ---------- the way: a grid over the whole wall, and for every place somebody wants to go the distance to it from everywhere ---------- */
  const GZ = 20, GC = 35, GR = 262, ways = new Map(), cellX = c => (c - 17) * GZ, cellAt = (x, h) => [clamp(Math.round(x / GZ) + 17, 0, GC - 1), clamp(Math.round(h / GZ), 0, GR - 1)];
  const room4 = (st, x, h) => Math.abs(x) < hwAt(h) - 25 && h > 198 && good(st, x - 15, h - 21) && good(st, x + 15, h - 21) && good(st, x - 15, h + 21) && good(st, x + 15, h + 21) && good(st, x, h);
  const clear = (st, x0, h0, x1, h1) => { const n = Math.ceil(Math.hypot(x1 - x0, h1 - h0) / 16); for (let i = 1; i <= n; i++) if (!room4(st, K.lerp(x0, x1, i / n), K.lerp(h0, h1, i / n))) return false; return true; };
  // the distances to (x, h), as far as `reach` rows up and down; kept, because the same places are asked for again and again
  function field(st, x, h, reach = GR) {
    const [c1, r1] = cellAt(x, h), key = (st.sg && st.sg.gone ? 'g' : '') + c1 + ',' + r1 + ',' + reach; let D = ways.get(key); if (D) return D;
    D = new Float32Array(GC * GR).fill(1e9); let now = [c1 + r1 * GC]; D[now[0]] = 0;
    for (let guard = 0; now.length && guard < 4000; guard++) { // (rings: straight steps cost 1, slanting ones 1.4)
      const next = []; for (const i of now) { const c = i % GC, r = (i - c) / GC; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const c2 = c + dc, r2 = r + dr, j = c2 + r2 * GC; if (!dc && !dr || c2 < 0 || r2 < 0 || c2 >= GC || r2 >= GR || Math.abs(r2 - r1) > reach) continue; const v = D[i] + (dc && dr ? 1.4 : 1); if (v >= D[j] - 0.01) continue; if (!room4(st, cellX(c2), r2 * GZ) || dc && dr && (!room4(st, cellX(c2), r * GZ) || !room4(st, cellX(c), r2 * GZ))) continue; D[j] = v; next.push(j); } } now = next;
    }
    if (ways.size > 160) ways.delete(ways.keys().next().value); ways.set(key, D); return D;
  }
  const far = (D, x, h) => { const [c, r] = cellAt(x, h); let v = D[c + r * GC]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (v > 1e8 && c + a >= 0 && c + a < GC && r + b >= 0 && r + b < GR) v = Math.min(v, D[c + a + (r + b) * GC] + 1); return v; };
  // where to head for now to get to (x, h): straight there, or to the furthest spot of the way that is in sight
  function head(st, g, x, h) {
    if (clear(st, g.x, g.h, x, h)) return [x, h]; const D = field(st, x, h, Math.abs(h - g.h) > 700 ? GR : 48); let [c, r] = cellAt(g.x, g.h), seen = null, near = null;
    for (let k = 0; k < 22; k++) { let b = D[c + r * GC], n = null; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const c2 = c + dc, r2 = r + dr; if (c2 < 0 || r2 < 0 || c2 >= GC || r2 >= GR) continue; const v = D[c2 + r2 * GC]; if (v < b - 0.01) { b = v; n = [c2, r2]; } } if (!n) break; [c, r] = n; const p = [cellX(c), r * GZ]; if (!seen || clear(st, g.x, g.h, p[0], p[1])) seen = p; else if (k > 2) break; if (!near || Math.hypot(near[0] - g.x, near[1] - g.h) < 38) near = p; }
    return seen && Math.hypot(seen[0] - g.x, seen[1] - g.h) > 34 ? seen : near || [x, h]; // (never a spot right under the hands: they would not set off for it)
  }

  /* ---------- what to do now ---------- */
  function plan(st) { const m = st.memo; if (m && m.n === G.tickN && m.s === st.state && m.g === st.ag) return m.p; const p = planNow(st); st.memo = { n: G.tickN, s: st.state, g: st.ag, p }; return p; }
  const side = (g, s) => (g.h > s.h1 ? true : g.h > s.h0 && (g.x - (s.near + s.far) / 2) * s.dir > 0), need = g => SW.find(s => g.h < s.h1 + 10 && !side(g, s));
  // the next place both have to get to, and how far each has come: the swing's edge, the letter E, the cradle
  const goalOf = (st, g) => { const s = need(g); if (s) return { n: s.n, x: s.s1, h: Math.max(s.h0 + 26, s.h - s.drop) }; return g.h < 3400 && !(st.sg && st.sg.gone) ? { n: 4, x: g.id ? 30 : -30, h: 3180 } : { n: 5, x: g.id ? 46 : -46, h: 5086 }; };
  const left = (st, g) => { const q = goalOf(st, g); return (5 - q.n) * 1e4 + Math.min(9e3, far(field(st, q.x, q.h), g.x, g.h) * GZ); };
  // on the far side already, the partner still has to come: this spot will do to hold them from
  const lands = (g, o, s) => g.h - dist(g, o) > s.h0 - 6, holds = (st, g, o, s) => g.st === 'climb' && Math.abs(g.x - s.s2) < 86 && g.h > o.h + 44 && dist(g, o) < S.rope - 8 && lands(g, o, s), holdsNear = (st, g, o, s) => g.st === 'climb' && (g.x - s.s1) * s.dir > -25 && (g.x - s.s1) * s.dir < 57 && g.h - o.h > 84 && dist(g, o) < S.rope - 4;
  function planNow(st) {
    const out = [0, 1].map(id => ({ id, x: st.ag[id].x, h: st.ag[id].h, act: false, why: '', dir: 0 })); if (st.state === 'ride') return planRide(st, out); if (st.state === 'cut') { for (const q of out) { q.x = q.id ? 62 : -62; q.h = DOME; q.act = Math.hypot(st.ag[q.id].x - q.x, st.ag[q.id].h - q.h) < 26; q.why = q.act ? 'cut' : 'spot'; } return out; } if (st.state !== 'go') return out;
    if (st.sg && st.sg.on) { for (const q of out) { q.act = true; q.why = 'sign'; } return out; }
    const [a, b] = st.ag, solo = cpuOn(0) !== cpuOn(1), jaws = st.shk.st === 'aim';
    // one is already over the stone, the other right under it: the upper one holds, the lower one climbs the rope
    const over = (g, o) => SOL.find(t => t.band && g.h < t.h0 + 4 && g.h > t.h0 - 190 && o.h > t.h1 - 4 && o.h < t.h1 + 190 && [g, o].every(k => k.x > t.x0 - 12 && k.x < t.x1 + 12)), [lw, up] = a.h < b.h ? [a, b] : [b, a], ov = lw.st === 'climb' && up.st === 'climb' ? over(lw, up) : null;
    const free = []; // who is simply on the way up
    for (const g of st.ag) {
      const q = out[g.id], o = partner(st, g), s = need(g), so = need(o);
      if (ov) { const x = clamp((a.x + b.x) / 2, ov.x0 + 24, ov.x1 - 24); q.x = clamp(x, -hwAt(ov.h1) + 40, hwAt(ov.h1) - 40); if (g === up) { q.h = ov.h1 + 64; if (Math.hypot(g.x - q.x, g.h - q.h) < 18 || g.clamp && Math.abs(g.x - o.x) < 60 && g.h > ov.h1 + 42 && g.h < ov.h1 + 96) { q.act = true; q.why = 'anchor'; } else q.why = 'spot'; } else { q.h = ov.h0 - 32; q.why = 'ready'; if (o.clamp && Math.abs(o.x - g.x) < 60 && !jaws) { q.x = o.x; q.h = g.h + 99; q.why = 'rope'; } } continue; }
      if (g.st === 'hang') { // swing over, or, where nothing has to be crossed any more, up the rope to the partner
        const cross = s && !side(g, s) && g.h > s.h0 - 40 && side(o, s) && ((o.x - (s.near + s.far) / 2) * s.dir > 0 || Math.abs(o.x - s.s1) < 70 && o.h < s.h1) || g.entry && g.hangT < 3.4, late = g.hangT > 3.4; q.why = cross ? 'swing' : 'rope'; q.dir = !cross ? 0 : late || !g.entry ? Math.sign(g.om) || 1 : g.entry; q.x = g.x + q.dir * 99; if (!cross || g.hangT > 6) { q.h = g.h + 99; if (!cross) q.x = g.x; } continue;
      } if (g.st === 'slide') continue;
      if (o.st === 'hang') { q.act = true; q.why = 'anchor'; continue; }
      // the partner still has to come over to me: hold them, from here if this will do
      const c = so && side(g, so) && o.h > so.h0 - 60 ? so : null; if (c) { if (holds(st, g, o, c) || g.clamp && dist(g, o) < S.rope && g.h > o.h + 20 && lands(g, o, c)) { q.act = true; q.why = 'anchor'; } else { q.x = c.s2; q.h = c.h; q.why = 'spot'; } continue; }
      if (s && g.h > s.h0 - 40 && Math.abs(g.x - s.s1) < 330) {
        if (side(o, s)) { // I am the second one: up beside the edge, and off when the other holds
          q.x = s.s1; q.h = clamp(o.h - 60, s.h0 + 26, s.h); if (o.clamp && !jaws && (g.x - s.s1) * s.dir > -26 && (g.x - s.s1) * s.dir < 60 && dist(g, o) < S.rope && o.h > g.h + 10 && lands(o, g, s)) { q.x = g.x + s.dir * 99; q.h = g.h; q.dir = s.dir; q.why = 'swing'; } else q.why = 'ready'; continue; }
        const near = k => Math.abs(k.x - s.s1) + Math.abs(k.h - s.h); if (st.lead[s.n] === undefined && Math.min(near(a), near(b)) < 330) st.lead[s.n] = solo ? (cpuOn(0) ? 0 : 1) : near(a) < near(b) ? 0 : 1; // (beside a person the computer holds: the swing is theirs)
        let ld = st.lead[s.n]; if (holdsNear(st, o, g, s) && o.clamp && !g.clamp) ld = st.lead[s.n] = o.id; else if (holdsNear(st, g, o, s) && g.clamp && !o.clamp) ld = st.lead[s.n] = g.id;
        if (ld === g.id) { q.x = s.s1; q.h = s.h; if (Math.hypot(g.x - q.x, g.h - q.h) < 20 || holdsNear(st, g, o, s) && g.clamp) { q.act = true; q.why = 'anchor'; } else q.why = 'spot'; continue; }
        if (ld === o.id) { q.x = s.s1; q.h = Math.max(s.h0 + 26, s.h - s.drop); if (o.clamp && !jaws && holdsNear(st, o, g, s) && Math.abs(g.x - s.s1) < 40 && g.h > s.h0 + 14) { q.x = g.x + s.dir * 99; q.h = g.h; q.dir = s.dir; q.why = 'swing'; } else q.why = 'ready'; continue; }
      }
      if (g.h > 3040 && g.h < 3400 && !(st.sg && st.sg.gone)) { q.x = g.id ? 30 : -30; q.h = 3180; q.why = 'board'; if (Math.abs(g.x) < 60 && Math.abs(g.h - 3180) < 46) { q.x = g.x; q.h = g.h; } continue; }
      if (st.cp >= 3 && g.h > 5000) { q.x = g.id ? 46 : -46; q.h = 5086; q.why = 'cradle'; continue; }
      free.push(g);
    }
    // on the way up, in a loose pair: who is well ahead waits, and comes back a little when the other one doesn't follow
    for (const g of free) {
      const q = out[g.id], o = partner(st, g), T = goalOf(st, g), ahead = left(st, o) - left(st, g), wait = ahead > (g.wt ? 100 : 160) && !(o.st === 'slide'); if (wait !== !!g.wt) { g.wt = wait; g.wtAt = st.T; }
      if (wait) { q.x = g.x; q.h = g.h; q.why = 'wait'; if (dist(g, o) > 206 && st.T - g.wtAt > 1.6 || g.bk) { g.bk = dist(g, o) > 150; if (g.bk && far(field(st, o.x, o.h, 48), g.x, g.h) > 40) g.bk = false; if (g.bk) [q.x, q.h] = head(st, g, o.x, o.h); } continue; } g.bk = false;
      q.x = T.x; q.h = T.h; if (T.n > 4 && g.h < 4860) { q.x = g.id ? 64 : -64; } else if (T.n < 5 && dist(g, T) > 190) q.x += g.id ? 26 : -26; // (side by side as long as there is room)
    }
    // the next envelope: one goes for it, the other one stays in reach. Who was meant to and doesn't leaves it to the other
    { let E = st.env; const lo = Math.min(a.h, b.h), hi = Math.max(a.h, b.h), ok = g => free.includes(g) && g.st === 'climb', near = n => n.h < RB && n.h > hi - 90 && n.h < lo + 230; if (E && (st.got[E.i] || !near(INTEL[E.i]) || !ok(st.ag[E.id]) || !ok(st.ag[1 - E.id]) || st.T - E.t > 9)) { if (!st.got[E.i] && st.T - E.t > 9) st.skip = Object.assign({}, st.skip, { [E.i]: st.T + 20 }); E = st.env = null; }
      if (!E && ok(a) && ok(b)) INTEL.forEach((n, i) => { if (E || st.got[i] || !near(n) || (st.skip && st.skip[i] > st.T)) return; for (const g of dist(a, n) < dist(b, n) ? [a, b] : [b, a]) if (!E && clear(st, g.x, g.h, n.x, n.h)) E = st.env = { i, id: g.id, t: st.T, d: dist(g, n), dt: st.T }; });
      if (E) { const n = INTEL[E.i]; let g = st.ag[E.id], o = partner(st, g); if (dist(g, n) < E.d - 12) { E.d = dist(g, n); E.dt = st.T; } else if (st.T - E.dt > 2.4 && clear(st, o.x, o.h, n.x, n.h)) { E.id = o.id; [g, o] = [o, g]; E.d = dist(g, n); E.dt = st.T; } const q = out[g.id], p = out[o.id]; q.x = n.x; q.h = n.h; q.why = 'intel'; p.x = clamp(o.x, n.x - 170, n.x + 170); p.h = clamp(o.h, n.h - 130, n.h + 60); if (!clear(st, o.x, o.h, p.x, p.h)) { p.x = o.x; p.h = o.h; } p.why = 'wait'; } }
    for (const g of st.ag) { const q = out[g.id]; if (g.st === 'climb' && !q.act && !q.dir && !g.bk && q.why !== 'rope') [q.x, q.h] = head(st, g, q.x, q.h); }
    // danger first
    for (const g of st.ag) {
      const q = out[g.id]; if (g.st !== 'climb') continue; const w = danger(st, g); if (w === 'shark') { const e = dodge(st, g); q.x = e.x; q.h = e.h; q.act = false; q.dir = 0; q.why = 'shark'; } else if (w) { q.act = true; q.why = w; }
    }
    return out;
  }
  function dodge(st, g) { // the way out of the jaws: the free direction that leads furthest from them, and it stays the same one
    const s = st.shk, o = partner(st, g), k = g.dg && g.dg.n === s.n ? g.dg.k : -1; let best = null; for (let i = 0; i < 8; i++) { const c = Math.cos(i * TAU / 8), n = Math.sin(i * TAU / 8); let r = 0; while (r < 130) { const x = g.x + c * (r + 26), h = g.h + n * (r + 26); if (!good(st, x, h) || Math.abs(x) > hwAt(h) - 26 || Math.hypot(x - o.x, h - o.h) > S.rope - 6 && Math.hypot(x - o.x, h - o.h) > dist(g, o)) break; r += 20; } const v = Math.hypot(g.x + c * r - s.tx, g.h + n * r - s.th) + (i === k ? 46 : 0) + Math.abs(c) * 6; if (!best || v > best.v) best = { v, k: i, x: g.x + c * 90, h: g.h + n * 90 }; }
    g.dg = { n: s.n, k: best.k }; return best;
  }
  function danger(st, g, m = 0.42) {
    for (const k of LIGHTS) if (k.p === partOf(g.h)) { for (const u of [0, m * 0.5, m]) if (inside(lightAt(k, st.T + u), g, 14)) return 'light'; } for (const k of GUARDS) { const q = guardAt(st, k); if ((q.ph === 'look' || q.ph === 'tell' && q.u > 1 - m / S.tell) && guardSees(k, q, g, 12)) return 'guard'; }
    if (st.bu && st.bu.t < S.burstTell + S.burstT - 0.6 && st.bu.t > S.burstTell - 0.9) return 'burst'; if (st.bg && st.bg.n < 12 && g.h > CLOCK.h0 - 10 && g.h < CLOCK.h1 + 10 && (st.bg.t < 0.42 || st.bg.t > S.bongT - 0.1)) return 'bong'; const s = st.shk; if (s.st === 'aim' && !st.bu && s.tx && Math.hypot(g.x - s.tx, g.h - s.th) < S.sharkR + 26) return 'shark'; return '';
  }
  function planRide(st, out) {
    const c = st.cr, next = RIDE.filter(o => !c.hits[o.n] && o.k !== 'net' && o.d - c.d > -10 && o.d - c.d < 1300).slice(0, 2), [p, p2] = next, side = (o, x) => (!o ? x : o.k === 'pole' ? -o.side * 150 : o.x > 20 ? Math.min(x, -70) : o.x < -20 ? Math.max(x, 70) : x >= 0 ? 172 : -172); let tx = c.x, why = '', best = p ? p.d - c.d : 1e9;
    if (best < 660) { tx = side(p, p2 && p.k === 'win' && (p.x || best > p2.d - p.d) ? side(p2, c.x) : c.x); why = 'lean'; }
    const n = st.nets.find(k => !k.done); if (n && Math.abs(tx - n.x) < 124 && best > 190) { const l = n.x - 126, r = n.x + 126, w = p ? side(p, tx) : tx; tx = l < -176 ? r : r > 176 ? l : Math.abs(w - l) < Math.abs(w - r) ? l : r; why = 'net'; }
    if (!why) INTEL.forEach((e, i) => { const g = e.h - RB - c.d; if (!st.got[i] && g > 0 && g < 420) tx = clamp(e.x, -150, 150); });
    c.want = tx; const f = clamp((tx - c.x) / 60 - c.vx / 260, -1, 1); for (const q of out) { q.o = clamp(f * 78 + (q.id ? 24 : -24), -92, 92); q.why = why; q.dir = Math.abs(tx - c.x) > 40 ? Math.sign(tx - c.x) : 0; } return out;
  }

  // the picture: window-climb-view.js (made when it is first needed: the pens and brushes load after the levels)
  let made = null; const view = () => made || (made = K.climbView({ S, PART, RB, RL, ROOF, DOME, DR, SOL, LIGHTS, GUARDS, CLOCK, PIV, SIGN, RIDE, INTEL, partOf, partner, lightAt, inside, guardAt, plan }));

  /* ---------- HUD ---------- */
  // which way to a spot of the wall: both keys when it lies off to one side as well as above or below
  const way = (say, dx, dh) => { const x = dx > 0 ? 'right' : 'left', h = dh > 0 ? 'jump' : 'down'; if (Math.abs(dx) > 18 && Math.abs(dh) > 18) say([x, h], 'This way'); else if (Math.abs(dx) > Math.abs(dh)) say(x, 'Closer'); else say(h, dh > 0 ? 'Higher' : 'Lower'); };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, () => K.intel('envelope', 0, 0, 0.8, 0), st.intel, S.intel); if (st.state === 'go') A().noise(st.spot / 100, 'eye', st.spot > 60); if (st.waiting) HUD.say(K.BREAK, 0.4); if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); K.drawControl(st);
    if (st.state === 'spotted') { const k = L01((st.endT - 0.7) / 0.5); if (k > 0) Lens.iris(k, 480, 270); K.strobe(0.5 * (1 - k) * (0.5 + 0.5 * Math.sin(st.clock * 12))); return; } if (st.state === 'in' && st.endT > 2.7) Lens.iris(L01((st.endT - 2.7) / 0.7), Lens.sx(0 - st.camX), Lens.sy(-DOME + 70 - st.camY));
    if (st.state === 'ride') { const c = st.cr; for (let i = 0; i < S.hp; i++) { ctx.fillStyle = 'rgba(16,18,24,0.72)'; rr(424 + i * 23, 50, 20, 11, 4); ctx.fill(); ctx.fillStyle = i < c.hp ? '#ffd34a' : 'rgba(255,255,255,0.14)'; rr(426 + i * 23, 52, 16, 7, 3); ctx.fill(); } HUD.meter(480, 40, 116, c.d / RL, '#9fe0ea'); }
    if (G.introT > 0 || st.waiting || !st.pl) return; for (const q of st.pl) {
      const a = st.ag[q.id], say = (w, s) => A().prompt(st, a.id, a.x, -a.h - 52, w, s); if (st.state === 'ride') { if (q.why && q.dir && a.o * q.dir < 30 && (st.cr.d < 3600 || st.crashes || st.cr.d < (st.cr.bumpD || -1e9) + 1600)) say(q.dir > 0 ? 'right' : 'left', q.why === 'net' ? 'Dodge!' : 'Lean'); continue; } if (st.state === 'cut') { if (!q.act) way(say, q.x - a.x, q.h - a.h); else if (!a.clamp) say('act', 'Hold'); continue; } if (st.state !== 'go') continue;
      if (q.why === 'spot' && st.pl[1 - q.id].why === 'ready') { const dx = q.x - a.x, dh = q.h - a.h; if (Math.hypot(dx, dh) > 16) way(say, dx, dh); else if (!a.clamp) say('act', 'Clamp'); continue; } 
      // (the partner holds the rope, or waits where it wants to hold it, but from up here, or from over there, it can't swing anybody: after a moment it says which way to go)
      const pq = st.pl[1 - q.id], pa = st.ag[1 - q.id];
      if (q.why === 'ready' && a.st === 'climb' && (pq.why === 'anchor' && pa.clamp || pq.why === 'spot' && Math.hypot(pq.x - pa.x, pq.h - pa.h) < 60)) { const dx = q.x - a.x, dh = q.h - a.h, far = Math.hypot(dx, dh) > 16; if (!far) a.lostT = 0; else if (a.lostT == null || st.clock < a.lostT || !a.lostT) a.lostT = st.clock; if (far && st.clock - a.lostT > 0.6) { way(say, dx, dh); continue; } } else a.lostT = 0;
      if (q.why === 'swing' && q.dir) { say(q.dir > 0 ? 'right' : 'left', 'Swing!'); continue; } if (q.act && !a.clamp && a.st === 'climb') { if (['anchor', 'sign', 'burst'].includes(q.why)) say('act', q.why === 'anchor' ? 'Clamp' : 'Hold on!'); else if (st.stats.clampT < 12 || q.why === 'bong') { say('act', 'Clamp'); } } else if (q.why === 'shark') { const dx = q.x - a.x, dh = q.h - a.h; say(Math.abs(dx) >= Math.abs(dh) - 4 ? (dx > 0 ? 'right' : 'left') : dh > 0 ? 'jump' : 'down', 'Move!'); } else if (q.why === 'rope') say('jump', 'Up the rope!'); else if (q.why === 'board' && st.pl[1 - q.id].why === 'board' && Math.abs(a.x) > 66) say(a.x > 0 ? 'left' : 'right', 'Onto the sign!'); else if (q.why === 'cradle' && a.h < 5050) say('jump', 'Get on!');
    }
  }

  // puts the two on terrace n, as if they had just climbed there (the card on the world page, tests)
  function at(st, n) { st.cp = n; place(st); st.state = 'go'; st.cx = 0; st.cy = -st.ag[0].h - 44; st.radio = st.radioDue = null; cam(st, 0); }

  MODES.spyclimb = {
    S, plan, danger, INTEL, SW, SOL, PART, RIDE, REST, startRide, good, place, at,
    medals: { bronze: 'Climb in through the dome', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'slips', gold: 3, silver: 9, text: n => 'Slip, get spotted or bump the cradle ' + n + ' times at most', gap: (v, n) => Math.ceil(v - n) + ' fewer slips and bumps' }, { key: 'intel', gold: 18, silver: 11, more: true, text: n => 'At least ' + n + ' of the ' + S.intel + ' envelopes', gap: (v, n) => Math.ceil(n - v) + ' more envelopes' }] },
    medalValues() { const s = G.mst.stats; return { slips: s.slips + s.spotted + s.bumps, intel: G.mst.intel }; },
    music() { const st = G.mst; if (!st || !st.ag) return null; return { song: st.state === 'ride' || st.state === 'fly' || st.sg && st.sg.on || st.bu && st.bu.t > S.burstTell && st.bu.t < 5 ? 'spychase' : 'spysneak' }; },
    setup(st, L) { st.stats = { slips: 0, spotted: 0, swings: 0, bumps: 0, dodged: 0, helps: 0, clampT: 0, why: [], roomT: [] }; st.intel = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0; for (const row of L.grid) row.fill('.'); room(st, L.def, 0); },
    step(dt) { tick(G.mst, dt); }, backdrop() { const st = G.mst; return st.ag ? view().backdrop(st) : false; }, draw() { const st = G.mst; if (!st.ag) return; view().draw(st); K.hide(st); }, pictures() { view().pictures(); }, drawTop() { K.unhide(G.mst); }, hud() { const st = G.mst; if (st.ag) hud(st); },
    stats() { const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Envelopes', value: st.intel + ' of ' + S.intel }, { label: 'Slips', value: String(s.slips) }, { label: 'Spotted', value: String(s.spotted) }]; out.push('Swings: ' + s.swings + '. Dodged on the express: ' + s.dodged + '. The aquarium needs a new pane.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out; },
  };

  /* ---------- the level ---------- */
  SPY.defs.spyclimb = {
    name: 'Skyscraper Window Climb', world: 37, kind: 'team', mode: 'spyclimb', outfit: 'spywall', drawn: true, loadScene: 'spynight', ownStep: true, ownHUD: true, noFalls: true, noTiles: true, recordName: 'Skyscraper Window Climb 2',
    theme: { look: { day: 0.94, dayCol: '#eef2ff', rays: 0, haze: 0, soft: 0.12, shadow: 0.4, rim: 0.34, bevel: 0.2, deep: 0.1, bloom: 0.32, vignette: 0.3, shadowTint: '#12183a', lightTint: '#fff0d6', sat: 1.12, contrast: 1.05 } },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> climb', bo: '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> climb' },
    tip: 'One clamps, one swings. Freeze when a light comes over you.',
    howTo: ['Hold the action to clamp: nobody sees you and nothing throws you off.', 'Cups don\'t stick to stone and wet glass. Clamp, and the other one swings across.'],
    act: { label: 'clamp' }, map: K.stubMap(),
  };

  /* ---------- sounds ---------- */
  const X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {})), def = (n, fn) => { X['spyclimb' + n] = fn; };
  def('Squeak', function (p) { this.tone(1500 * (p || 1), 0.05, 'sine', 0.02, 2000 * (p || 1)); });
  def('Pop', function () { this.tone(500, 0.06, 'sine', 0.05, 1200); });
  def('Clamp', function () { this.tone(160, 0.08, 'sine', 0.08, 90); N(this, 0.04, 'lowpass', 900, 0.05); });
  def('Creak', function () { this.tone(190, 0.18, 'sawtooth', 0.008, 150); });
  def('Twang', function () { this.tone(110, 0.25, 'triangle', 0.05, 90); this.tone(220, 0.15, 'sawtooth', 0.012, 200); });
  def('Whoosh', function () { N(this, 0.32, 'bandpass', 700, 0.08, { q: 1 }); this.tone(300, 0.26, 'sine', 0.02, 620); });
  def('Yelp', function (p) { this.tone(700 * (p || 1), 0.18, 'square', 0.03, 1100 * (p || 1)); });
  def('Slide', function () { this.tone(2200, 0.55, 'sine', 0.025, 900); this.tone(2600, 0.5, 'sine', 0.012, 1100, 0.03); });
  def('Hm', function () { this.tone(170, 0.12, 'sawtooth', 0.03, 210); this.tone(210, 0.16, 'sawtooth', 0.03, 260, 0.16); });
  def('Shutter', function () { for (let i = 0; i < 8; i++) N(this, 0.05, 'highpass', 1800, 0.05, { delay: i * 0.04 }); this.tone(90, 0.4, 'sawtooth', 0.03, 60); });
  def('Jaws', function () { this.tone(62, 0.24, 'sawtooth', 0.08); this.tone(66, 0.24, 'sawtooth', 0.08, null, 0.3); this.tone(62, 0.16, 'sawtooth', 0.09, null, 0.6); this.tone(66, 0.16, 'sawtooth', 0.09, null, 0.78); });
  def('Ram', function () { this.tone(120, 0.34, 'sine', 0.18, 44); N(this, 0.2, 'lowpass', 1200, 0.22); for (let i = 0; i < 4; i++) this.tone(1900 + i * 340, 0.06, 'sine', 0.02, 1400, 0.04 + i * 0.03); });
  def('CrackSmall', function () { for (let i = 0; i < 3; i++) this.tone(1600 + Math.random() * 1400, 0.05, 'square', 0.012, 900, i * 0.04); N(this, 0.08, 'highpass', 2600, 0.09); });
  def('CrackBig', function () { N(this, 0.3, 'highpass', 1500, 0.2); this.tone(90, 0.5, 'sawtooth', 0.05, 50); for (let i = 0; i < 7; i++) this.tone(1300 + Math.random() * 1700, 0.05, 'square', 0.014, 800, i * 0.07); });
  def('Burst', function () { N(this, 0.3, 'highpass', 1600, 0.24); N(this, 2.2, 'lowpass', 900, 0.26, { delay: 0.05 }); N(this, 1.6, 'bandpass', 2200, 0.1, { q: 0.6, delay: 0.1 }); this.tone(70, 0.8, 'sine', 0.16, 34); });
  def('Spark', function () { for (let i = 0; i < 5; i++) N(this, 0.03, 'highpass', 3000, 0.09, { delay: i * 0.06 }); this.tone(110, 0.4, 'sawtooth', 0.02, 118); });
  def('Snap', function () { N(this, 0.1, 'highpass', 1400, 0.22); this.tone(240, 0.3, 'sawtooth', 0.05, 70); this.tone(1400, 0.14, 'square', 0.02, 500); });
  def('Gears', function () { for (let i = 0; i < 9; i++) this.tone(300 + (i % 2) * 90, 0.03, 'square', 0.02, 200, i * 0.09); });
  def('Bong', function () { for (const [f, v, d] of [[98, 0.16, 1.9], [196, 0.07, 1.5], [247, 0.045, 1.2], [392, 0.03, 0.9], [588, 0.016, 0.6]]) this.tone(f, d, 'sine', v, f * 0.995); N(this, 0.05, 'lowpass', 1400, 0.16); });
  def('Heli', function () { for (let i = 0; i < 9; i++) N(this, 0.1, 'lowpass', 240, 0.05 + i * 0.012, { delay: i * 0.12 }); });
  def('Thud', function () { N(this, 0.08, 'lowpass', 230, 0.075); });
  def('Launch', function () { N(this, 0.7, 'bandpass', 500, 0.16, { q: 0.7 }); this.tone(120, 0.7, 'sawtooth', 0.05, 520); });
  def('Aim', function () { for (let i = 0; i < 4; i++) this.tone(880, 0.05, 'square', 0.026, null, i * 0.24); });
  def('Shot', function () { this.tone(320, 0.14, 'triangle', 0.1, 90); N(this, 0.12, 'bandpass', 1100, 0.12, { q: 0.8 }); });
  def('Clang', function () { this.tone(420, 0.4, 'square', 0.04, 380); this.tone(710, 0.5, 'triangle', 0.05, 660); this.tone(110, 0.2, 'sine', 0.16, 50); N(this, 0.1, 'highpass', 1600, 0.16); });
  def('Tangle', function () { for (let i = 0; i < 6; i++) N(this, 0.09, 'bandpass', 900 - i * 100, 0.12, { q: 0.8, delay: i * 0.1 }); this.tone(500, 0.9, 'sawtooth', 0.04, 90); });
  def('Cut', function () { this.tone(2500 + Math.random() * 400, 0.13, 'sine', 0.018, 3200); });
  def('GlassPop', function () { this.tone(900, 0.08, 'sine', 0.06, 2000); N(this, 0.2, 'highpass', 4000, 0.04); this.tone(1800, 0.3, 'sine', 0.02, 1400, 0.1); });
})();
