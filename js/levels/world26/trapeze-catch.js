/* Pip & Bo - 26-1 Trapeze Catch (rebuilt Dec 2026): one flight through a giant big top, bar to bar and hand to hand.
   1 Curtain Up     the curtain opens on a high platform. Jump to a swinging bar, swing with left and right, let go near the
                    top of the swing and fly to the next one. Everybody does this alone.
   2 The Catch      the bars hang too far apart. Whoever is ahead hangs by the knees and holds the action to reach; the other
                    lets go and is caught. They swing together, the catcher lets go of the action and throws the friend on
                    to the next bar. Now that one is ahead and does the catching: the pair leapfrogs across the ring.
   3 Ring of Fire   the same, through burning hoops that ride up and down.
   4 Peanut         down on the sawdust, both stand on a see-saw and an elephant jumps on the other end: up to the roof.
   5 No Net!        lamps out, drum roll, the net is rolled away and the bars hang from travelling hoists. Whoever falls
                    comes back up under a bunch of balloons. The last platform is a chandelier that sinks into the ring.
   Holding down in the air rolls into a ball for flips (cheers), but nobody can catch a ball: open up first.
   The heroes walk and jump with the game's own physics; on a bar, in a friend's hands and while bouncing back the mode
   places them; in flight it only makes gravity softer. A bar glows when letting go right now would reach: `aim()` flies the
   flight ahead of time, and the prompts and the computer read the same answer. */
'use strict';

const TZ = {
  L: 190, w2: 7.2, P: 2.4, gF: 800, HK: 38, HL: 64,           // rope, swing speed squared, push, soft gravity, hands under a knee-hang, a held friend's middle
  swing: 3,                                                   // no swing to and fro takes longer than this (s): a press that waits this long meets the next glow
  boost: 1.25, kick: 60, hop: 140, steer: 120, grabR: 40, catchR: 104,
  floor: 62 * T, deckY: 44 * T, topY: 15 * T, netY: 1690,
  decks: [[0, 690], [1530, 1770], [4290, 4530], [7050, 7260]],
  // bars in the order they are flown: x, y of the hoist, dir = which way on, sway = how far the hoist travels
  bars: [[805, 0], [1275, 0], [1885, 0], [2345, 0], [3185, 0], [4025, 0], [4645, 0], [5105, 0], [5945, 0], [6785, 0], [7265, 1], [6795, 1], [5955, 1, 34], [5115, 1, 0], [4275, 1, 34]],
  hoops: [[6000 - 460, 1052, 54, 0], [6785 - 420, 1052, 52, 34], [5520, 172, 54, 0], [4690, 172, 50, 40]],
  top: { x: 7380, w: 390 }, crown: { x: 3715, w: 300 },
  saw: { x: 7660, l: 132, plate: [7534, 7640], drum: 7940 },
};
const TZ_LAND = Land.make(300, 66, m => {
  m.ground(0, 299, 62); for (const [x0, x1] of TZ.decks) m.fill(x0 / T, 44, (x1 - x0) / T, 1, '%');
  m.wall(0, 28, 11, 16, 'C'); m.put(4, 43, '1'); m.put(6, 43, '2'); 
});
const TZ_DEF = Object.assign({
  name: 'Trapeze Catch', world: 25, kind: 'team', mode: 'trapeze', big: true, passPartners: true, recordName: 'Trapeze Catch 2', drawn: true,
  cam: { zoom: 1.24, min: 0.5, look: 40, pad: [210, 165], y: 0.52, leash: false },
  theme: { terrain: 'w26saw', scene: 'w26top', sun: 'rgba(255, 244, 200, 0)' },
  act: { label: 'catch' },
  tip: 'Swing, let go at the top, and catch each other. Hold down in the air to flip!',
  signs: [
    { x: 15.6 * T, y: 44 * T, text: 'Jump to the bar', post: true, bare: true },
    { x: 56.4 * T, y: 44 * T, text: 'One reaches,\none flies', post: true, bare: true, size: 16 },
    { x: 248 * T, y: 62 * T, text: 'Both on here!', post: true, bare: true },
  ],
}, TZ_LAND);

Object.assign(Sfx.extra, {
  tzGrab() { this.tone(520, 0.06, 'triangle', 0.06, 700); this.noise(0.07, { f: 1400, to: 700, vol: 0.05 }); },
  tzGo() { this.noise(0.4, { f: 500, to: 1600, vol: 0.05 }); this.tone(330, 0.2, 'sine', 0.03, 620); },
  tzCatch() { this.noise(0.09, { f: 900, to: 300, vol: 0.12 }); this.tone(392, 0.12, 'triangle', 0.07); this.tone(587, 0.18, 'triangle', 0.07, null, 0.07); this.tone(784, 0.3, 'triangle', 0.06, null, 0.14); },
  tzFlip(n = 1) { this.tone(440 * Math.pow(1.19, n), 0.1, 'triangle', 0.05, 660 * Math.pow(1.19, n)); },
  tzBoing() { this.tone(110, 0.5, 'sine', 0.12, 340); this.tone(170, 0.36, 'triangle', 0.05, 420, 0.04); },
  tzCheer(k = 1) { for (let i = 0; i < 5; i++) this.noise(0.8 + i * 0.1, { f: 900 + i * 260, to: 700 + i * 200, vol: 0.022 * k }); this.tone(880, 0.3, 'sine', 0.012 * k, 1400, 0.1); },
  tzFire() { this.noise(0.4, { f: 900, to: 240, vol: 0.09 }); },
  tzDrum(k = 1) { for (let i = 0; i < 7; i++) this.noise(0.05, { f: 210, to: 120, vol: 0.05 * k + i * 0.004 }, i * 0.05); this.noise(0.4, { f: 180, to: 160, vol: 0.05 * k }); },
  tzPeanut() { this.tone(300, 0.5, 'sawtooth', 0.05, 720); this.tone(306, 0.5, 'square', 0.02, 734); },
  tzSlam() { this.noise(0.4, { f: 220, to: 60, vol: 0.2 }); this.tone(70, 0.4, 'sine', 0.16, 34); this.tone(220, 0.7, 'triangle', 0.06, 1500, 0.04); },
  tzPop() { this.noise(0.06, { f: 2200, to: 900, vol: 0.1 }); this.tone(900, 0.06, 'square', 0.02, 300); },
  tzTada() { for (const [f, d] of [[392, 0], [392, 0.14], [523, 0.28], [659, 0.28], [784, 0.28]]) this.tone(f, d ? 0.8 : 0.12, 'sawtooth', 0.03, null, d); this.noise(0.9, { f: 5200, to: 3600, vol: 0.05 }); },
});

MODES.trapeze = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> swing <kbd>W</kbd> let go <kbd>S</kbd> flip in the air', bo: '<kbd>←</kbd><kbd>→</kbd> swing <kbd>↑</kbd> let go <kbd>↓</kbd> flip in the air' },
  medals: { bronze: 'Fly all the way to the chandelier', goals: [{ key: 'time', gold: 130, silver: 210 }, { key: 'cheers', gold: 2000, silver: 1300, more: true, word: 'cheer' }, { key: 'falls', gold: 7, silver: 14, word: 'fall' }] },
  medalValues() { return { cheers: G.mst.cheers }; },
  stats() { const s = G.mst; return [['Cheers', s.cheers], ['Catches', s.n.catch], ['Flips', s.n.flip], ['Hoops', s.n.hoop], ['Stars', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    Object.assign(st, { part: -1, cheers: 0, cheer: 0, n: { catch: 0, flip: 0, hoop: 0 }, curtain: 0, net: [1, 1, 1], dent: null, saw: 0, tilt: -1, dark: 0, crown: 0, bow: 0, told: {}, drum: 0, pops: [] });
    st.bars = TZ.bars.map(([x, up, sway], i) => ({ i, x, x0: x, y: (up ? TZ.topY : TZ.deckY) - 100 - TZ.L, up, sway: sway || 0, dir: up ? -1 : 1, th: 0.22 * (i & 1 ? 1 : -1), w: 0, by: null, held: null, glow: 0, cd: 0, slide: 0, lift: i === 2 ? 1 : 0 }));
    for (const b of st.bars) b.y0 = b.y;
    st.R = [0, 1].map(id => ({ id, s: 'foot', b: null, t: 0, vx: 0, vy: 0, spin: 0, flips: 0, turn: 0, cd: 0, cdBar: null, last: null, px: 0, act: false, lag: 0, hot: 0, ox: 0, oy: 0 }));
    st.hoops = TZ.hoops.map(([x, y, r, amp], i) => ({ x, y0: y, y, r, amp, i, t: 9 }));
    st.top = Movers.add({ x: TZ.top.x, y: TZ.topY, w: TZ.top.w, h: 14, thin: true }); st.deck = Movers.add({ x: TZ.crown.x, y: TZ.topY, w: TZ.crown.w, h: 14, thin: true });
    const arc = (x0, x1, y, up, n = 4) => Pickups.line('star', n, x0, y, x1, y, up), y = TZ.deckY - 170;
    arc(960, 1130, y, 70, 3); arc(2010, 2180, y, 50, 3); arc(2560, 2990, y, 110); arc(3400, 3830, y, 110); arc(5300, 5480, y, 96, 3); arc(6140, 6300, y, 104, 3);
    for (let i = 0; i < 6; i++) { Pickups.add('star', 7500, 1560 - i * 170); Pickups.add('star', 7628, 1480 - i * 170); }
    Pickups.line('star', 4, 7330, 61 * T, 7450, 61 * T); const u = TZ.topY - 170; arc(7110, 6950, u, 60, 3); arc(6570, 6160, u, 110); arc(5400, 5240, u, 80, 3); arc(4560, 4460, u, 60, 3);
    P26.cheer = 0; this.dress();
  },

  // ---------- the flight
  hands(b, d = 0) { return [b.x + (TZ.L + d) * Math.sin(b.th), b.y + (TZ.L + d) * Math.cos(b.th)]; },
  amp(b) { return Math.sqrt(b.th * b.th + b.w * b.w / TZ.w2); },
  // speed of someone who lets go now, their middle `d` under the bar
  fling(b, d, thrown) { const v = b.w * (TZ.L + d) * TZ.boost, s = Math.sign(b.w); return [v * Math.cos(b.th) + s * TZ.kick, -v * Math.sin(b.th) - TZ.hop - (thrown ? 40 : 0)]; },
  // where does a flight end? { d: how far it misses (tx, ty: which way), t, ok }. r = the flyer, b = the bar they leave, d = as above
  aim(st, r, b, d, thrown) {
    let [x, y] = this.hands(b, d), [vx, vy] = this.fling(b, d, thrown); return this.fly(st, r, b, x, y, vx, vy);
  },
  fly(st, r, b, x, y, vx, vy) {
    const n = st.bars[b.i + 1], h = 1 / 60, o = st.R[1 - r.id], best = { d: 1e9, t: 0, ok: false, tx: 0 };
    const near = n && n.up === b.up && n.lift < 0.1, mate = near && n.by === o.id && !n.held, free = near && n.by === null;
    if (near && (mate || free)) {
      let th = n.th, w = n.w; const hold = mate && this.reaching(st, n), q0 = G.players[o.id].input, mv = (q0.right ? 1 : 0) - (q0.left ? 1 : 0), D = mate ? TZ.HK : 0, R = mate ? TZ.catchR - 16 : TZ.grabR - 4;
      for (let t = 0; t < 1.9; t += h) { w += (hold ? this.lean(n, th, w, mv) : -TZ.w2 * Math.sin(th)) * h; th += w * h; x += vx * h; vy += TZ.gF * h; y += vy * h; const tx = n.x + (TZ.L + D) * Math.sin(th), ty = n.y + (TZ.L + D) * Math.cos(th), q = Math.hypot(tx - x, ty - (y - 24)); if (q < best.d) { best.d = q; best.t = t; best.tx = tx - x; best.ty = ty - (y - 24); } }
      best.ok = best.d < R; best.mate = mate; return best;
    }
    const dk = near ? null : this.deckAfter(st, b); if (!dk) return best;
    for (let t = 0; t < 2.2; t += h) { x += vx * h; vy += TZ.gF * h; y += vy * h; if (y + 13 >= dk.y && vy > 0) { best.t = t; best.tx = clamp(x, dk.x0 + 26, dk.x1 - 26) - x; best.d = Math.abs(best.tx); best.ok = best.d < 4; break; } } return best;
  },
  deckAfter(st, b) { if (b.i === st.bars.length - 1) return { x0: st.deck.x, x1: st.deck.x + st.deck.w, y: st.deck.y }; const q = TZ.decks.find(([x0]) => !b.up && x0 > b.x && x0 - b.x < 400); return q ? { x0: q[0], x1: q[1], y: TZ.deckY } : null; },
  gap(st, b) { const n = st.bars[b.i + 1]; return n && n.up === b.up ? Math.abs(n.x0 + n.slide - b.x0 - b.slide) : 0; },
  // is the friend (o) already past this bar, on a later one or on the platform behind it?
  past(st, b, o) { const x = G.players[o.id].x + 11, y = G.players[o.id].y; return o.b ? o.b.i > b.i : o.s === 'foot' && (b.up ? y < 30 * T && x < b.x0 : x > b.x0); },
  // Two bars too far apart, and the friend who should do the catching has gone on: then the stagehands run the next hoist
  // over to whoever is left behind, and back again with them on it.
  slide(st, b, dt) {
    const a = st.bars[b.i - 1]; let to = 0; if (a && a.up === b.up && b.by === null && a.by !== null && a.held === null) { const g = Math.abs(b.x0 - a.x0), r = st.R[a.by]; if (g > 700 && r.t > 2.5 && this.past(st, b, st.R[1 - r.id])) to = -b.dir * (g - 460); }
    if (to && !b.slide) Sfx.play('tzDrum'); b.slide = approach(b.slide, to, dt * (b.by === null ? 240 : 120));
  },

  // reaching for a friend: the catcher leans out towards them and hangs calm there (left and right reach further or back)
  reaching(st, b) { if (b.by === null || b.held !== null) return false; const r = st.R[b.by]; return r.act && this.ahead(st, r); },
  lean(b, th, w, f) { return -TZ.w2 * Math.sin(th - (-b.dir * 0.26 + f * 0.24)) - w * 1.7; },
  barStep(st, b, dt) {
    const t = G.time; this.slide(st, b, dt); b.x = b.x0 + b.slide + (b.sway && st.part >= 4 ? Math.sin(t * 0.8 + b.i) * b.sway : 0); b.cd = Math.max(0, b.cd - dt);
    b.y = b.y0 - 330 * b.lift; const p = b.by === null ? null : G.players[b.by], q = b.held === null ? null : G.players[b.held], mv = k => (k.input.right ? 1 : 0) - (k.input.left ? 1 : 0); let a = -TZ.w2 * Math.sin(b.th);
    if (this.reaching(st, b)) a = this.lean(b, b.th, b.w, mv(p));
    else if (p) { let f = mv(p); if (st.R[b.by].t > 6 && !b.late) a += clamp(b.w * 9, -1, 1) * 0.9;   // (whoever hangs there for long is swung along a little)
       if (q) f = clamp(f + mv(q) * 0.7, -1, 1); a += f * TZ.P; a -= b.w * (f ? 0.1 : 0.28); if (Math.abs(b.w) < 0.05 && Math.abs(b.th) < 0.05 && !f) b.w += dt * 0.2; }
    else { const m = this.amp(b); a += m > 0.24 ? -b.w * 0.9 : Math.sign(b.w || 1) * 0.12; }
    b.w += a * dt; const m = this.amp(b); if (m > 1.02) b.w *= 1 - Math.min(1, (m - 1.02) * 14 * dt); b.th = clamp(b.th + b.w * dt, -1.25, 1.25);
  },
  press(st, p) { const r = st.R[p.id], j = p.pendingJump, down = !!p.input.act, was = r.act; r.act = down; if (r.s !== 'foot') { p.pendingJump = false; p.jumpBuf = 0; }
    if (st.crown) { p.pendingJump = false; p.jumpBuf = p.dropT = 0; p.downLatch = true; } // (the show is over: nobody hops or drops off the sinking chandelier)
    p.pendingAct = false; return { jump: j, act: down && !was, off: !down && was }; },
  pre(dt) {
    const st = G.mst; for (const b of st.bars) this.barStep(st, b, dt);
    for (const p of G.players) {
      const r = st.R[p.id], k = this.press(st, p); r.t += dt; r.cd = Math.max(0, r.cd - dt); r.hot = Math.max(0, r.hot - dt); r.px = p.x + 11; r.wait = r.s === 'foot' ? (r.wait || 0) + dt : 0; const live = !st.bow;
      if (r.s === 'bar') {
        const b = r.b, o = b.held === null ? null : st.R[b.held];
        if (o) { if (live && o.t > 0.3 && (k.off || (k.act && !r.holdOn) || k.jump)) r.want = o.t > 6 ? TZ.swing : 1.4; if (r.act) r.holdOn = true; }
        else if (live && r.t > 0.18 && (k.jump || (k.act && !this.ahead(st, r)))) r.want = r.t > 8 ? TZ.swing : 0.32 + 0.6 * this.help(r); // (whoever has missed the moment for long gets the next one, a whole swing later)
        if (r.want > 0 && live) this.letGo(st, o || r, b, r, !!o, dt);
      } else if (r.s === 'held' && live) { if (r.t > 0.3 && k.jump) r.want = r.t > 6 ? TZ.swing : 0.9; if (r.want > 0) this.letGo(st, r, r.b, r, true, dt); } else { r.want = 0; if (r.s === 'foot' && !p.grounded && !(r.cd > 0)) this.leap(st, p, r, dt); }
      if (r.s === 'air') {
        const f = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), S = r.up ? 230 : TZ.steer; r.vx = approach(r.vx, r.vx0 + (r.past ? 0 : f * S), 420 * dt); if (r.hot > 0.7) r.vx *= 1 - dt * 0.9;
        p.vx = r.vx; p.carryVx = r.vx; p.vy = r.vy - (PHYS.g - TZ.gF) * dt; p.jumping = false; p.coyote = 0; p.grounded = false; p.dropT = p.input.down && r.vy < 0 ? 0.05 : p.dropT;
        const tuck = p.input.down && !r.up; if (tuck) r.spin += dt * 13.4; else { const u = r.spin % 6.2832; if (u > 0.01) r.spin = u < 1 ? Math.max(r.spin - u, r.spin - dt * 13) : Math.min(r.spin - u + 6.2832, r.spin + dt * 16); }
        r.tuck = (r.spin % 6.2832) > 0.5 && (r.spin % 6.2832) < 5.8; const n = Math.floor((r.spin + 0.2) / 6.2832); if (n > r.flips) { r.flips = n; st.n.flip++; Sfx.play('tzFlip', n); FX.word(n === 1 ? 'Flip!' : n + ' flips!', p.x + 11, p.y - 18, '#fff3c4', 18); }
      } else if (r.s !== 'foot') { p.vx = p.vy = 0; p.jumping = false; p.coyote = 0; p.grounded = false; }
    }
  },
  // is r further on than the friend, so that r does the catching?
  ahead(st, r) { const o = st.R[1 - r.id]; if (r.b && o.s === 'foot' && this.past(st, r.b, o)) return false; return r.b && ((o.b && o.b.i < r.b.i) || (o.s !== 'bar' && o.s !== 'held' && o.last && o.last.i !== undefined && o.last.i < r.b.i) || (this.gap(st, r.b) > 700 && !(o.b && o.b.i > r.b.i))); },
  // the free bar in front of the platform someone stands on
  nextBar(st, p) { const up = p.y < 30 * T ? 1 : 0, x = p.x + 11; return st.bars.find(b => b.up === up && b.by === null && b.lift < 0.1 && (b.x - x) * b.dir > 0 && Math.abs(b.x - x) < 800 && (!up || x > TZ.top.x)); },
  // off a platform at a bar: a short tap on the key jumps as high as a long one, and the last bit is bent towards the bar
  leap(st, p, r, dt) {
    let b = null, d = 200; for (const q of st.bars) if (q.by === null && q.lift < 0.1 && q.cd <= 0) { const [x, y] = this.hands(q), e = Math.abs(x - p.x - 11); if (e < d && y - p.y > -150 && y - p.y < 60) { d = e; b = x; } } if (b === null) return;
    // (after two falls in a row at the same edge, running over it is a jump too)
    if (this.help(r) >= 0.5 && p.vy >= 0 && p.vy < 160 && r.last && r.last.deck && (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0) === Math.sign(b - p.x - 11)) { p.vy = -520; Sfx.play('jump'); }
    if (p.vy < 0) p.jumping = false; const e = b - p.x - 11, f = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0); if (d < 130 && f * e >= 0 && p.vy > -300) p.vx = approach(p.vx, clamp(e * 7, -270, 270), (500 + 900 * this.help(r)) * dt);
  },
  // Nobody lets go on the very frame the bar glows. A press a little too early waits for the glow, one a little too late still counts
  // (the flight is bent towards where it should go: airStep). Without a glow a single flyer drops into the net, but not on the way
  // back and not after a few falls; and nobody drops a friend.
  letGo(st, r, b, who, thrown, dt) {
    who.want -= dt; if (b.ok || b.late > 0 && b.w * b.dir > 0) { who.want = 0; this.release(st, r, b, thrown ? TZ.HL : 26, thrown); }
    else if (who.want <= 0 && !thrown && who.t < 8 && b.w * b.dir > 0.3 && this.help(who) < 0.7) this.release(st, r, b, 26, false);
  },
  // 0 .. 1: grows with every fall at the same place, over when one gets on; whoever falls a lot keeps a part of it
  help(r) { return Math.min(1, (r.fails || 0) / 4 + Math.min(0.45, Math.max(0, (r.falls || 0) - 3) * 0.045)); },
  release(st, r, b, d, thrown) {
    const p = G.players[r.id], q = G.players[b.by], a = this.aim(st, r, b, d, thrown), [vx, vy] = this.fling(b, d, thrown); if (thrown) { b.held = null; const c = st.R[b.by]; c.holdOn = false; c.t = 0; c.ox = q.x; c.oy = q.y; } else { b.by = null; b.held = null; }
    Object.assign(r, { s: 'air', b: null, from: b, t: 0, vx, vx0: vx, vy, spin: 0, flips: 0, cd: 0.45, cdBar: b, up: false, thrown, aimed: a, hoops: 0, want: 0, mag: 0, past: false }); p.vx = vx; p.vy = vy; p.face = Math.sign(vx) || p.face; b.cd = 0.5;
    Sfx.play('tzGo'); FX.dust(p.x + 11, p.y + 13, -Math.sign(vx), 4, 'rgba(255,250,230,0.8)'); if (a.ok) FX.ring(p.x + 11, p.y + 6, 34, '#ffe08a', 4, 0.3);
  },
  grab(st, r, b) { const p = G.players[r.id]; if (b !== r.last) r.fails = 0; Object.assign(r, { s: 'bar', want: 0, b, t: 0, last: b, up: false, holdOn: false, ox: p.x, oy: p.y }); b.by = r.id; b.w = clamp(b.w + (r.vxIn || 0) / (TZ.L + 26) * 0.62, -2.3, 2.3); p.vx = p.vy = 0; Sfx.play('tzGrab'); FX.sparks(...this.hands(b), 6, '#ffe08a', null, 0, 160); if (r.flips) this.clap(st, r.flips * 40, p.x + 11, p.y - 30); r.flips = 0; rumble(r.id, 0.1, 0.25, 70); },
  clap(st, n, x, y, w) { st.cheers += n; st.cheer = Math.min(1, st.cheer + 0.3 + n / 300); FX.word((w ? w + ' ' : '') + '+' + n, x, y, '#ffd86e', w ? 24 : 17); if (n >= 60) Sfx.play('tzCheer', Math.min(1.4, n / 130)); },
  step(dt) {
    const st = G.mst, ps = G.players; st.cheer = Math.max(st.crown || st.bow ? 0.9 : 0, st.cheer - dt * 0.35); P26.cheer = st.cheer; const took = Pickups.step(); if (took.length) st.cheers += took.length * 10;
    for (const h of st.hoops) { h.y = h.y0 + (h.amp ? Math.sin(G.time * 1.15 + h.i) * h.amp : 0); h.t += dt; }
    // bars first, then who hangs on whom
    for (const p of ps) { const r = st.R[p.id]; if (r.s === 'bar') this.place(p, r, r.b, this.ahead(st, r) || r.act ? 15 : 26, dt); }
    for (const p of ps) {
      const r = st.R[p.id], o = st.R[1 - p.id];
      if (r.s === 'held') this.place(p, r, r.b, TZ.HL, dt);
      else if (r.s === 'air') this.airStep(st, p, r, o, dt);
      else if (r.s === 'boing') this.boingStep(st, p, r, dt);
      else if (r.s === 'foot') {
        p.rot = 0; if (p.grounded && p.y < 56 * T) { if (!r.last || !r.last.deck || Math.abs(r.last.x - p.x) > 700) r.fails = r.last && !r.last.deck && Math.abs(r.last.x - p.x) < 300 ? r.fails : 0; r.last = { x: this.firm(p.x), y: p.y, deck: true }; } r.vxIn = p.vx; this.tryGrab(st, p, r); if (r.s === 'foot' && !p.grounded && p.vy > 0) this.fallCheck(st, p, r);
      }
      // faces
      p.mood = r.s === 'air' ? (r.up ? 'wow' : r.tuck ? 'fierce' : r.vy > 260 ? 'scared' : 'happy') : r.s === 'boing' ? 'wow' : r.s === 'bar' && r.act ? 'fierce' : null;
    }
    this.shine(st, dt); this.story(st, dt);
  },
  // the glow: does letting go right now arrive?
  shine(st, dt) {
    for (const b of st.bars) { let ok = false; if (b.by !== null && b.w * b.dir > 0 && b.th * b.dir > 0.1) { const r = st.R[b.held === null ? b.by : b.held]; ok = this.aim(st, r, b, b.held === null ? 26 : TZ.HL, b.held !== null).ok && !(b.held === null && this.ahead(st, r)); } b.late = ok ? 0.16 : Math.max(0, (b.late || 0) - dt); b.ok = ok; b.glow = approach(b.glow, ok ? 1 : 0, dt * (ok ? 14 : 6)); }
  },
  // hang p from the bar: d = how far their middle is under it. Small d: by the knees, upside down
  place(p, r, b, d, dt) {
    const knees = d < 20; r.turn = approach(r.turn, knees ? 1 : 0, dt * 6); const D = r.s === 'held' ? d : 26 - 11 * r.turn, e = Math.max(0, 1 - r.t * 7), lag = -b.w * (r.s === 'held' ? 0.12 : 0.07); r.lag += (lag - r.lag) * Math.min(1, dt * 9);
    const x = b.x + (TZ.L + D) * Math.sin(b.th) - 11, y = b.y + (TZ.L + D) * Math.cos(b.th) - 13; p.x = x + (r.ox - x) * e * e; p.y = y + (r.oy - y) * e * e; p.pose = 'hang'; p.rot = -b.th + r.lag + r.turn * 3.1416 + 0.0001; p.face = b.dir; p.vx = p.vy = 0; p.gaze = r.turn > 0.5 ? [-0.8, 0] : null;
  },
  airStep(st, p, r, o, dt) {
    const oq = G.players[o.id]; r.vy += TZ.gF * dt;
    if (p.grounded) { r.s = 'foot'; p.rot = 0; p.pose = null; p.gaze = null; p.vx = clamp(r.vx, -220, 220); if (r.flips) this.clap(st, r.flips * 40, p.x + 11, p.y - 30); if (r.thrown) this.clap(st, 60, p.x + 11, p.y + (p.y < TZ.topY ? 84 : -40), 'Landed!'); r.flips = 0; return; }
    if (Math.abs(p.vy - r.vy) > 260 && r.vy < 0) r.vy = 0; else p.vy = r.vy; if (Math.abs(r.vx) > 40 && Math.abs(p.x + 11 - r.px) < 0.01) r.vx = r.vx0 = 0;
    p.pose = r.tuck ? 'crouch' : 'carry'; p.gaze = null; p.rot = r.spin * Math.sign(r.vx || 1) + clamp(r.vx * 0.0006, -0.3, 0.3) + 0.0001; r.vxIn = r.vx;
    if (!r.up && r.from) this.bend(st, p, r, dt); if (Math.random() < dt * 40) FX.trail(p); if (r.hot > 0 && Math.random() < dt * 60) FX.smoke(p.x + 11, p.y + 13, 1, 'rgba(255,150,60,0.8)', 7);
    // burning hoops
    for (const h of st.hoops) { const x = p.x + 11; if ((r.px - h.x) * (x - h.x) > 0 || r.px === x) continue; const d = Math.abs(p.y + 13 - h.y); if (d < h.r - 13) { h.t = 0; r.hoops++; st.n.hoop++; Sfx.play('tzFire'); FX.ring(h.x, h.y, h.r + 26, '#ffb347', 7, 0.4); FX.sparks(h.x, h.y, 22, '#ffb347', null, 0, 340); this.clap(st, 60, h.x, h.y - h.r - 18, 'Whoosh!'); } else if (d < h.r + 17) { h.t = 0; r.hot = 1.2; r.vx *= 0.8; r.vx0 *= 0.8; Sfx.play('tzFire'); FX.sparks(x, p.y + 13, 16, '#ff8a3c', null, 0, 260); FX.word('Hot hot hot!', x, p.y - 22, '#ff9a4a', 20); } }
    // a friend's hands
    if (o.s === 'bar' && o.b.held === null && r.from !== o.b && !r.up) {
      const [hx, hy] = this.hands(o.b, TZ.HK), d = Math.hypot(hx - p.x - 11, hy - p.y + 11);
      if (d < TZ.catchR + 40 * this.help(r) && o.act && !r.tuck) { const perfect = d < 34, n = 80 + r.flips * 60 + (perfect ? 40 : 0); o.b.held = r.id; o.b.w = clamp(o.b.w * 0.8 + r.vx / 420, -2.4, 2.4); o.holdOn = true; Object.assign(r, { s: 'held', b: o.b, t: 0, ox: p.x, oy: p.y, flips: 0, lag: r.vx * 0.001, turn: 0 }); st.n.catch++; hitStop(0.05); Sfx.play('tzCatch'); FX.flash(hx, hy, 44, '#fff3c4'); FX.sparks(hx, hy, 18, '#ffe08a', null, 0, 280); Cam.punch(0.05); this.clap(st, n, hx, hy - 60, perfect ? 'Perfect catch!' : 'Caught!'); rumble(0, 0.2, 0.5, 120); rumble(1, 0.2, 0.5, 120); return; }
      if (d < TZ.catchR && !r.missed) { r.missed = true; FX.word(r.tuck ? 'Open up!' : 'Reach!', hx, hy - 40, '#ffe7a8', 20); }
    } else r.missed = false;
    if (r.up && r.vy < -200) return; this.tryGrab(st, p, r); if (r.s === 'air') this.fallCheck(st, p, r);
  },
  // a flight that would just miss is bent towards the bar, the hands or the platform it was meant for: a little at first, more after falls.
  // Whoever simply holds the key of the way they fly wants to get there, not past it (r.past)
  bend(st, p, r, dt) {
    const f = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), a = this.fly(st, r, r.from, p.x + 11, p.y + 13, r.vx, r.vy), k = this.help(r), M = 70 + 230 * k; let m = 0; r.past = !r.thrown && f * r.vx0 > 0 && f * a.tx < -5 && a.d < 1e8; if (a.t > 0.03 && a.d < 170 + 260 * k && Math.abs(a.tx) > 5 && (r.past || f * a.tx >= 0 || k >= 1)) m = clamp(a.tx / Math.max(0.16, a.t), -M, M); r.mag = m; r.vx = approach(r.vx, r.vx + m, (260 + 900 * k) * dt);
    if (a.d > 30 && k > 0.4 && a.t > 0.1) { if (a.ty > 30) r.vy += 420 * k * dt; else if (r.vy > 0) r.vy -= 420 * k * dt; } // (too high over the hands: down a little; too low: it falls more slowly)
  },
  tryGrab(st, p, r) { if (st.crown || p.grounded || r.tuck || (r.s === 'foot' && p.input.down)) return; for (const b of st.bars) if (b.by === null && b.cd <= 0 && b.lift < 0.1 && !(r.cd > 0 && r.cdBar === b) && Math.abs(b.x - p.x) < 260) { const [x, y] = this.hands(b), R = (r.s === 'foot' ? 42 : TZ.grabR) + 34 * this.help(r); if (Math.hypot(x - p.x - 11, y - p.y + 8) < R) { this.grab(st, r, b); return; } } },
  // too low: the net throws you back, or (no net) an emergency bunch of balloons carries you up
  fallCheck(st, p, r) {
    if (st.crown) return;
    const high = r.last && (r.last.up || (r.last.deck && r.last.y < 30 * T)), y = high ? TZ.topY + 330 : TZ.netY; if (p.y + 20 < y || !r.last || (!high && p.x > 7262)) return;
    G.falls++; r.fails = (r.fails || 0) + 1; r.falls = (r.falls || 0) + 1; Object.assign(r, { s: 'boing', want: 0, t: 0, x0: p.x, y0: p.y, bal: high, spin: 0, tuck: false, vx: r.vx || p.vx }); p.vx = p.vy = 0; p.gaze = null;
    if (high) { Sfx.play('tzPop'); FX.smoke(p.x + 11, p.y, 10, 'rgba(255,255,255,0.85)', 14); FX.word('Phew!', p.x + 11, p.y - 60, '#fff3c4', 20); } else { Sfx.play('tzBoing'); st.dent = { x: p.x + 11, t: 0 }; FX.word('Boing!', p.x + 11, p.y - 30, '#fff3c4', 22); FX.dust(p.x + 11, TZ.netY, 0, 8, 'rgba(255,250,230,0.8)'); }
  },
  boingStep(st, p, r, dt) {
    const a = r.last, bar = a.i !== undefined, T0 = r.bal ? 0.35 : 0.26, T1 = r.bal ? 1.25 : 1.0, u = clamp((r.t - T0) / T1, 0, 1); let tx = a.x, ty = a.y; if (bar) { const [hx, hy] = this.hands(a, 26); tx = hx - 11; ty = hy - 13; }
    if (r.t < T0) { const k = r.t / T0; p.x = r.x0; p.y = r.y0 + Math.sin(k * Math.PI) * 34; p.pose = r.bal ? 'hang' : 'crouch'; p.rot = 0.0001; }
    else { // (onto a platform: up past its edge first, then over)
      const S = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); }, over = !bar, e = r.bal ? S(over ? u / 0.62 : u) : u, v = !over ? e : r.bal ? S((u - 0.45) / 0.55) : clamp((u - 0.36) / 0.64, 0, 1);
      p.x = r.x0 + (tx - r.x0) * v; p.y = r.y0 + (ty - r.y0) * e - Math.sin(u * 3.1416) * (r.bal ? over ? 36 : 20 : over ? 250 : 150); p.pose = r.bal ? 'hang' : 'cheer'; p.rot = r.bal ? Math.sin(r.t * 5) * 0.16 : u * 6.283 * Math.sign(tx - r.x0 || 1); }
    p.vx = p.vy = 0; if (u < 1) return; if (r.bal) { Sfx.play('tzPop'); FX.shards(p.x + 11, p.y - 50, 14, ['#d8393c', '#f2b63c', '#2f9aa6', '#4a90d9'], 240); }
    if (bar && a.by === null) { r.vxIn = 0; this.grab(st, r, a); } else { r.s = 'foot'; if (bar) { const d = this.home(st, a); p.x = d[0]; p.y = d[1]; } else { p.x = a.x; p.y = a.y; } p.rot = 0; p.pose = null; r.cd = 0; }
  },
  // coming back to a platform: never right at its edge, or whoever holds a key runs off again at once
  firm(x) { for (const [a, b] of [...TZ.decks, [TZ.top.x, TZ.top.x + TZ.top.w]]) if (x + 22 > a && x < b) return clamp(x, a + 60, b - 120); return x; },
  home(st, b) { if (b.up) return [TZ.top.x + 40, TZ.topY - PH]; const q = TZ.decks.filter(d => d[1] < b.x + 40).pop() || TZ.decks[0]; return [q[1] - 90, TZ.deckY - PH]; },

  // ---------- the show
  story(st, dt) {
    const ps = G.players, X = p => p.x + 11, far = Math.max(...ps.map(X)), all = f => ps.every(f), F = TZ.floor; st.curtain = approach(st.curtain, G.time > 0.5 ? 1 : 0, dt * 0.9); if (st.dent) { st.dent.t += dt; if (st.dent.t > 1.2) st.dent = null; }
    const names = [['Curtain Up!', 'Swing, and let go at the top'], ['The Catch', 'Too far to jump alone'], ['Ring of Fire', 'Straight through the middle'], ['Peanut', 'Both on the see-saw'], ['No Net!', 'Whatever you do, do not look down'], ['Ta-daa!', '']], to = k => { if (st.part < k) { st.part = k; HUD.chapter(...names[k]); if (k) st.cheer = 1; Sfx.play(k === 4 ? 'tzDrum' : 'tzCheer'); } };
    if (st.curtain > 0.3) to(0); if (all(p => X(p) > 1530 && X(p) < 1790 && p.grounded)) to(1); if (all(p => X(p) > 4290)) to(2); if (all(p => X(p) > 7060 && st.R[p.id].s === 'foot')) to(3);
    if (st.part === 3 && all(p => p.y < 30 * T && st.R[p.id].s !== 'air')) { to(4); G.spawnPts = [{ x: 7560, y: TZ.topY - PH }, { x: 7600, y: TZ.topY - PH }]; }
    if (st.part >= 4) { st.dark = approach(st.dark, st.crown > 0.4 ? 0 : 1, dt * (st.crown ? 0.45 : 0.7)); st.net[2] = approach(st.net[2], 0, dt * 0.45); st.drum -= dt; if (st.drum <= 0 && !st.crown) { st.drum = 0.44; Sfx.play('tzDrum', 0.35); } }
    // the first far bar is let down once both are there
    const far0 = st.bars[2]; if (st.part >= 1 && far0.lift > 0) { if (far0.lift === 1) Sfx.play('tzDrum'); far0.lift = approach(far0.lift, 0, dt * 0.9); if (!far0.lift) { Sfx.play('tzGrab'); FX.ring(...this.hands(far0), 50, '#ffe08a', 4, 0.4); } }
    // the elephant
    const S = TZ.saw, D0 = st.deck; if (!st.saw && st.part === 3 && all(p => p.grounded && X(p) > S.plate[0] && X(p) < S.plate[1] && p.y > 58 * T)) { st.saw = 0.001; Sfx.play('tzPeanut'); FX.word('Paaarp!', S.drum - 70, F - 300, '#fff3c4', 26); }
    if (st.saw > 0 && st.saw < 9) { const was = st.saw; st.saw += dt; if (was < 1.5 && st.saw >= 1.5) { st.tilt = 1; Sfx.play('tzSlam'); fxShake(0.7); hitStop(0.08); Cam.kick(0, 18); FX.dust(S.x + 110, F, 0, 26, 'rgba(240,205,150,0.9)'); FX.dust(S.x - 110, F, 0, 16, 'rgba(240,205,150,0.9)'); FX.ring(S.x + 110, F - 10, 90, '#fff3c4', 8, 0.4); this.clap(st, 100, S.x - 60, F - 130, 'Lift-off!'); for (const p of ps) { const r = st.R[p.id], vx = ((p.id ? 7628 : 7500) - X(p)) / 1.7; Object.assign(r, { s: 'air', up: true, t: 0, vx, vx0: vx, vy: -1570 - (p.id ? 14 : 0), spin: 0, flips: 0, from: null, cd: 0, last: { x: 7500 + p.id * 110, y: TZ.topY - PH, deck: true } }); p.vx = vx; p.vy = r.vy; p.y -= 3; p.grounded = false; rumble(p.id, 0.8, 0.8, 300); } } }
    Cam.lead = st.part === 3 && st.saw < 1.7 ? { x: S.drum + 70, y: F - 210 } : st.crown > 0.4 && D0.y > 40 * T ? { x: 4190, y: D0.y } : null;
    if (ps.some(p => st.R[p.id].up && st.R[p.id].s === 'air')) Cam.cy += Math.min(...ps.map(p => st.R[p.id].s === 'air' ? st.R[p.id].vy : 0)) * dt * 0.93;
    for (const p of ps) p.x = Math.min(p.x, p.y < 30 * T && st.R[p.id].s === 'foot' && p.x > TZ.top.x ? TZ.top.x + TZ.top.w - 40 : 8190); // (the way on is to the left: a railing at the right end)
    // on the way up: whoever drifts off the platform is nudged over it
    for (const p of ps) { const r = st.R[p.id]; if (r.s === 'air' && r.up) { if (r.vy > -300) { const c = clamp(X(p), TZ.top.x + 30, TZ.top.x + TZ.top.w - 30); r.vx0 = approach(r.vx0, (c - X(p)) * 3, 900 * dt); } if (Math.random() < dt * 50) FX.sparks(X(p), p.y + 26, 1, '#ffe08a', 1.57, 0.4, 120); if (p.grounded) r.up = false; } }
    // the chandelier
    const D = st.deck; if (!st.crown && D.on[0] && D.on[1] && all(p => st.R[p.id].s === 'foot')) { /* (not while balloons carry one of them past it) */ st.crown = 0.001; to(5); Sfx.play('tzTada'); G.shake = 0; }
    if (st.crown) { st.crown += dt; const end = F - 24, v = Math.min(420, st.crown * 260) * clamp((end - D.y) / 160, 0.12, 1); if (D.y < end) Movers.to(D, D.x, Math.min(end, D.y + v * dt)); else if (!st.bow) { st.bow = 0.001; Sfx.play('tzTada'); Sfx.play('tzCheer', 1.6); fxShake(0.2); }
      if (Math.random() < dt * 26) confetti(D.x + Math.random() * D.w, D.y - 160 - Math.random() * 200); for (const p of ps) { p.x = clamp(p.x, D.x + 20, D.x + D.w - 42); if (st.crown > 0.5) p.pose = 'cheer'; } }
    if (st.bow) { st.bow += dt; for (const p of ps) { p.vx = 0; p.pose = st.bow % 1.1 < 0.5 ? 'crouch' : 'cheer'; } if (Math.random() < dt * 60) confetti(D.x - 200 + Math.random() * 700, F - 300 - Math.random() * 160); if (st.bow > 2.3 && !st.done) { st.done = true; P26.cheer = 1; G.level.goal = { x: D.x + 150, y: D.y - 60 }; levelClear(); } }
  },

  // ---------- drawing (the pictures themselves: trapeze-art.js)
  backdrop() { Backdrop.draw('w26top'); const d = G.mst.dark || 0; if (d) { ctx.fillStyle = `rgba(16,10,34,${0.3 * d})`; ctx.fillRect(0, 0, W, H); this.torches(d); } return true; },
  back() {
    const st = G.mst, d = st.dark; const mx = (G.players[0].x + G.players[1].x) / 2, r2 = clamp((mx - 1760) / 300, 0, 1) * (1 - clamp((mx - 4300) / 300, 0, 1)), r3 = clamp((mx - 4300) / 300, 0, 1) * (1 - clamp((mx - 6900) / 250, 0, 1)), k = 1 - d; Lumen.look({ day: 0.94 - 0.27 * d - 0.03 * k * r2 - 0.08 * k * r3, dayCol: Brush.mix(Brush.mix(Brush.mix('#fff0e2', '#b4d2ff', r2 * k), '#ffc490', r3 * k), '#a9a4f0', d), rays: 0.12, sunOff: true, vignette: 0.34 + 0.16 * d }); 
    // a pool of cool light on the canvas behind the two of them, so they stand out from the crowd
    if (d < 1) { const a = G.players[0], b = G.players[1], x = (a.x + b.x) / 2 + 11, y = (a.y + b.y) / 2, r = clamp(Math.hypot(a.x - b.x, a.y - b.y) * 0.5 + 250, 280, 560), g = ctx.createRadialGradient(x, y, 20, x, y, r), c = Brush.mix(Brush.mix('#8fc4ff', '#7fb0ff', r2), '#ffb676', r3); g.addColorStop(0, Brush.a(c, 0.42 * k)); g.addColorStop(0.55, Brush.a(c, 0.2 * k)); g.addColorStop(1, Brush.a(c, 0)); ctx.fillStyle = g; circle(x, y, r); ctx.fill(); }
    Props.draw('back'); this.dance(st);
    this.hoists(st); this.actors(st);
    this.net(st);
    // the follow spots (where the two meet, each gives half: twice the light washes their faces out)
    const nr = 1 - 0.5 * (1 - clamp((Math.hypot(G.players[0].x - G.players[1].x, G.players[0].y - G.players[1].y) - 40) / 110, 0, 1));
    for (const p of G.players) if (p.alive) { const x = p.x + 11, y = p.y + 13, x0 = x + (p.id ? 260 : -260), y0 = y - 760, a = (0.17 + 0.03 * d) * nr, nx = (y - y0) / 800, ny = -(x - x0) / 800, g = ctx.createLinearGradient(x0, y0, x, y); g.addColorStop(0, `rgba(255,244,214,0)`); g.addColorStop(0.5, `rgba(255,244,214,${a * 0.6})`); g.addColorStop(1, `rgba(255,244,214,${a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - nx * 8, y0 - ny * 8); ctx.lineTo(x - nx * 58, y - ny * 58); ctx.arc(x, y, 58, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); ctx.lineTo(x0 + nx * 8, y0 + ny * 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = `rgba(255,246,220,${a * 0.8})`; circle(x, y, 58); ctx.fill(); Lumen.lamp(x, y, 170 + 60 * d, '#fff0cc', (0.5 + 0.6 * d) * nr); }
  },
  hud() {
    const st = G.mst, ps = G.players; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); HUD.count(1, c => { c.fillStyle = '#ffd86e'; for (const [x, h] of [[-7, 7], [-2.5, 12], [2, 9], [6.5, 14]]) { rrOn(c, x - 1.7, 7 - h, 3.4, h, 1.6); c.fill(); } }, st.cheers); if (G.mode !== 'play' || st.crown) return; const n = st.told, once = (k, id, f) => { const q = k + id; if ((n[q] || 0) < 260 || st.R[id].t > 3.5) { n[q] = (n[q] || 0) + 1; f(); } };
    for (const p of ps) { const r = st.R[p.id], o = st.R[1 - p.id];
      if (r.s === 'bar') { const b = r.b; if (b.held !== null) { if (b.glow > 0.4) once('throw', p.id, () => HUD.prompt(p.id, 'act', 'Let go!')); } else if (this.ahead(st, r) && (o.s === 'bar' || o.s === 'air')) { if (!r.act) once('reach', p.id, () => HUD.prompt(p.id, 'act', 'Hold to catch')); } else if (b.glow > 0.4) once('go', p.id, () => HUD.prompt(p.id, 'jump', 'Let go!')); else if (this.amp(b) < 0.6) once('swing', p.id, () => HUD.prompt(p.id, ['left', 'right'], 'Swing')); }
      if (r.s === 'air' && !r.up && !r.tuck && r.aimed && r.aimed.ok && r.t < 0.35 && !st.n.flip) once('flip', p.id, () => HUD.prompt(p.id, 'down', 'Flip')); }
    // still on a platform: which way, and when
    for (const p of ps) { const r = st.R[p.id], b = !(cpuSolo() && cpuOn(p.id)) && r.s === 'foot' && p.grounded && p.y < 56 * T && this.nextBar(st, p); if (!b) continue; const [hx, hy] = this.hands(b), d = Math.abs(b.x - p.x - 11); if (r.wait > 5) HUD.point(hx, hy - 24, { id: p.id, col: PCOL[p.id] }); if (d < 210 && (hx - p.x - 11) * b.dir < 130) once('hop', p.id, () => HUD.prompt(p.id, 'jump', 'Jump!')); }
    if (st.part === 3 && !st.saw) HUD.point(7564, TZ.floor - 60, {});
  },
  test: { TZ },
};
