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
  cam: { zoom: 1.24, min: 0.6, look: 40, pad: [210, 165], y: 0.52, leash: false },
  theme: { terrain: 'w26saw', scene: 'w26top', sun: 'rgba(255, 244, 200, 0)' },
  act: { label: 'catch' },
  tip: 'Swing, let go at the top, and catch each other. Hold down in the air to flip!',
  signs: [
    { x: 15.6 * T, y: 44 * T, text: 'Jump to the bar', post: true },
    { x: 56.4 * T, y: 44 * T, text: 'One reaches,\none flies', post: true, size: 16 },
    { x: 248 * T, y: 62 * T, text: 'Both on here!', post: true },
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
  medals: { bronze: 'Fly all the way to the chandelier', goals: [{ key: 'time', gold: 140, silver: 220 }, { key: 'cheers', gold: 1600, silver: 1000, more: true, word: 'cheer' }, { key: 'falls', gold: 4, silver: 10, word: 'fall' }] },
  medalValues() { return { cheers: G.mst.cheers }; },
  stats() { const s = G.mst; return [['Cheers', s.cheers], ['Catches', s.n.catch], ['Flips', s.n.flip], ['Hoops', s.n.hoop], ['Stars', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    Object.assign(st, { part: -1, cheers: 0, cheer: 0, n: { catch: 0, flip: 0, hoop: 0 }, curtain: 0, net: [1, 1, 1], dent: null, saw: 0, tilt: -1, dark: 0, crown: 0, bow: 0, told: {}, drum: 0, pops: [] });
    st.bars = TZ.bars.map(([x, up, sway], i) => ({ i, x, x0: x, y: (up ? TZ.topY : TZ.deckY) - 100 - TZ.L, up, sway: sway || 0, dir: up ? -1 : 1, th: 0.22 * (i & 1 ? 1 : -1), w: 0, by: null, held: null, glow: 0, cd: 0, lift: i === 2 ? 1 : 0 }));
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
  dress() {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'tz' + key, paint, o), F = TZ.floor;
    TZ.decks.forEach(([x0, x1], i) => P('back', x0, TZ.deckY, [-14, -60, x1 - x0 + 14, F - TZ.deckY + 6], 'deck' + i, c => P26.deck(c, x1 - x0, F - TZ.deckY)));
    // backstage: trunks, a mirror with bulbs, costumes
    P('back', 40, TZ.deckY, [-34, -130, 70, 6], 'mirror', c => { c.fillStyle = '#5a2c34'; rrOn(c, -26, -118, 86, 78, 8); c.fill(); c.fillStyle = '#c98f3a'; rrOn(c, -22, -114, 78, 70, 6); c.fill(); const g = c.createLinearGradient(-16, -108, 50, -50); g.addColorStop(0, '#cfe6f0'); g.addColorStop(0.5, '#8fb4cc'); g.addColorStop(1, '#e8f4f8'); c.fillStyle = g; c.fillRect(-15, -107, 64, 56); for (let i = 0; i < 6; i++) for (const x of [-19, 53]) { c.fillStyle = '#fff0b8'; circleOn(c, x, -104 + i * 10, 3); c.fill(); } Brush.boards(c, -30, -42, 94, 8, '#9a5c34', 3, {}); c.fillStyle = '#7a4426'; c.fillRect(-24, -34, 7, 34); c.fillRect(50, -34, 7, 34); for (const [x, q] of [[-8, '#d8393c'], [6, '#2f9aa6'], [22, '#f2b63c']]) { c.fillStyle = q; rrOn(c, x, -54, 9, 12, 2); c.fill(); } });
    P('back', 236, TZ.deckY, [-60, -150, 60, 6], 'rack', c => { c.strokeStyle = '#c9a060'; c.lineWidth = 5; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-50, -132); c.lineTo(50, -132); c.lineTo(50, 0); c.stroke(); ['#d8393c', '#4a90d9', '#f2b63c', '#5fb36a', '#a86bd0', '#fff0d4'].forEach((q, i) => { const x = -40 + i * 16; c.fillStyle = Brush.dark(q, 0.2); c.beginPath(); c.moveTo(x - 4, -128); c.lineTo(x + 5, -128); c.lineTo(x + 11, -52 + (i % 3) * 9); c.lineTo(x - 9, -52 + (i % 3) * 9); c.closePath(); c.fill(); c.fillStyle = q; c.beginPath(); c.moveTo(x - 2, -126); c.lineTo(x + 3, -126); c.lineTo(x + 6, -54 + (i % 3) * 9); c.lineTo(x - 7, -54 + (i % 3) * 9); c.closePath(); c.fill(); P26.star(c, x, -98, 4, '#fff3c4'); }); });
    P('mid', 292, TZ.deckY, [-34, -46, 34, 6], 'trunk', c => { Brush.boards(c, -28, -34, 56, 34, '#3f7f98', 5, {}); c.fillStyle = '#e0a83c'; for (const x of [-28, -4, 20]) c.fillRect(x, -35, 8, 35); c.fillStyle = '#f7e3bd'; rrOn(c, -30, -40, 60, 9, 4); c.fill(); P26.star(c, 0, -18, 8, '#fff3c4'); });
    // hoists in the roof and the far poles
    TZ.bars.forEach(([x, up], i) => { if (!TZ.bars[i][2]) P('back', x, (up ? TZ.topY : TZ.deckY) - 100 - TZ.L, [-70, -24, 70, 22], 'rig', c => P26.rig(c)); });
    for (const x of [1010, 2760, 3600, 4840, 5520, 6380]) { P('back', x, F, [-40, -1860, 40, 6], 'pole', c => P26.pole(c, 0, 0, 1840, 30)); }
    // the sawdust: curbs, drums, hay, a band
    for (let x = 150; x < 9000; x += 460) P('front', x, F + 40, [-236, -34, 236, 40], 'curb', c => { for (let i = 0; i < 8; i++) { c.fillStyle = i & 1 ? '#f3dcb4' : '#c42f3a'; c.fillRect(-230 + i * 57.5, -24, 58, 52); if (i & 1) P26.star(c, -201 + i * 57.5, 2, 13, '#c42f3a'); } c.fillStyle = '#d9a03c'; c.fillRect(-230, -30, 460, 9); c.fillStyle = '#fff0b8'; c.fillRect(-230, -29, 460, 2); const g = c.createLinearGradient(0, -24, 0, 30); g.addColorStop(0, 'rgba(40,8,30,0.05)'); g.addColorStop(1, 'rgba(40,8,30,0.6)'); c.fillStyle = g; c.fillRect(-230, -22, 460, 52); });
    P('back', 7150, F, [-50, -80, 50, 6], 'dr1', c => P26.drum(c, 0, 0, 80, 50, { a: '#2f9aa6' })); P('back', 7300, F, [-150, -190, 150, 6], 'wagon', c => this.wagon(c));
    P('mid', TZ.saw.drum, F, [-90, -120, 90, 8], 'dr2', c => P26.drum(c, 0, 0, 160, 86)); for (const [x, a, b, k] of [[8420, 72, 48, 1], [8560, 96, 60, 2]]) P('back', x, F, [-70, -110, 70, 6], 'side' + k, c => { P26.drum(c, 0, 0, a, b, { a: k > 1 ? '#f2b63c' : '#2f9aa6' }); P26.drum(c, 4, -b, a * 0.6, b * 0.6); });
    P('back', 8160, F, [-130, -400, 130, 8], 'exit', c => { c.fillStyle = '#3a1230'; c.fillRect(-90, -300, 180, 300); c.save(); c.translate(-96, -300); P26.drape(c, 96, 296); c.translate(98, 0); P26.drape(c, 96, 296); c.restore(); c.save(); c.translate(-110, -318); P26.valance(c, 222, 34); c.restore(); });
    for (const [x, s] of [[1250, 1], [3700, 2], [5520, 3]]) P('back', x, F, [-90, -110, 90, 6], 'pile' + s, c => { P26.drum(c, -36, 0, 74, 46); P26.drum(c, 40, 0, 60, 36, { a: '#2f9aa6' }); P26.drum(c, -34, -46, 46, 30, { a: '#f2b63c' }); });
  },
  // in the dark the whole audience holds up little lights
  torches(d) { const t = reduceMotion ? 0 : G.clock, cx = Cam.x * 0.13; for (let i = 0; i < 130; i++) { const h = hash(i, 77), x = ((h % 1200 - cx) % 1200 + 1200) % 1200 - 120, y = 330 + (h >>> 11) % 190, a = Math.sin(t * 1.4 + (h % 7)) * 5; ctx.fillStyle = ['rgba(255,226,150,', 'rgba(255,190,130,', 'rgba(170,220,255,'][h % 3] + 0.8 * d + ')'; circle(x + a, y, 1.7); ctx.fill(); ctx.fillStyle = 'rgba(255,220,160,' + 0.1 * d + ')'; circle(x + a, y, 6); ctx.fill(); } },
  // what hangs and turns behind the flight: a name in lamps, dancers on silk, a moon with someone asleep on it, a sun of fire
  dance(st) {
    const t = reduceMotion ? 1 : G.clock, S = (k, x, y, w, h, ox, oy, f, sway = 0) => { if (!Cam.see(x, y, Math.max(w, h))) return; ctx.save(); ctx.translate(x, y - oy); ctx.rotate(Math.sin(t * 0.9 + x) * sway); blitSprite(this.sp(k, w, h, ox, 0, c => { c.translate(0, 0); f(c); }), 0, 0); ctx.restore(); };
    S('name', 1040, 1100, 380, 230, 190, 150, c => { c.strokeStyle = '#c9a878'; c.lineWidth = 3; for (const x of [-150, 150]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 84); c.stroke(); } c.fillStyle = '#5a1626'; rrOn(c, -184, 78, 368, 124, 26); c.fill(); c.fillStyle = '#c42f3a'; rrOn(c, -178, 84, 356, 112, 22); c.fill(); c.strokeStyle = '#f2b63c'; c.lineWidth = 6; rrOn(c, -170, 92, 340, 96, 17); c.stroke(); c.font = "64px 'Lilita One', 'Arial Rounded MT Bold', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5a1626'; c.fillText('PIP & BO', 3, 145); c.fillStyle = '#ffe9b8'; c.fillText('PIP & BO', 0, 141); });
    if (Cam.see(1040, 1100, 260)) for (let i = 0; i < 38; i++) { const u = i / 38, per = 2 * (340 + 96), q = u * per, [x, y] = q < 340 ? [q - 170, 0] : q < 436 ? [170, q - 340] : q < 776 ? [170 - (q - 436), 96] : [-170, 96 - (q - 776)], on = (i + Math.floor(t * 5)) % 3; ctx.fillStyle = on ? '#fff0b4' : '#c98a3a'; circle(1040 + x, 1042 + y, 4); ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,220,130,0.2)'; circle(1040 + x, 1042 + y, 8); ctx.fill(); } }
    // silks: a dancer wound in cloth climbs, spins and slides
    for (const [x, col, id] of [[2115, '#e0457a', 0], [2620, '#2fb0b8', 1], [3400, '#f2a63c', 2], [3620, '#8a6be0', 3], [6900, '#e0574a', 4]]) if (Cam.see(x, 1180, 420)) {
      const y = 1190 + Math.sin(t * 0.45 + id * 2) * 110, sp = t * (1.6 + 0.3 * id) + id, dx = Math.cos(sp) * 26, dk = Brush.dark(col, 0.32), top = 700; for (const [o, c2, w] of [[-1, dk, 15], [1, col, 12]]) { ctx.strokeStyle = c2; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + o * 5, top); ctx.quadraticCurveTo(x + o * 7 + dx * 0.4, (top + y) / 2, x + dx * 0.8, y - 34); ctx.quadraticCurveTo(x + dx + o * 26 * Math.sin(sp), y + 10, x + dx * 0.5, y + 44); ctx.bezierCurveTo(x - dx * 0.8 + o * 30, y + 130, x + dx + o * 14, y + 190, x + Math.sin(t * 1.3 + o) * 34 + o * 16, y + 300); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3; ctx.stroke(); }
      const s = Math.cos(sp) > 0 ? 1 : -1; ctx.save(); ctx.translate(x + dx * 0.8, y); ctx.scale(s * 1.25, 1.25); ctx.rotate(Math.sin(t * 0.8 + id) * 0.4); ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle = '#e9b98c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(-8, -40); ctx.moveTo(4, -10); ctx.quadraticCurveTo(24, -16, 38, -26); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff0dc'; ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(-24, 30, -46, 22); ctx.moveTo(2, 14); ctx.quadraticCurveTo(14, 34, 4, 54); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 1, 9, 17, 0.1, 0, 6.3); ctx.fill(); ctx.fillStyle = '#f2c79c'; circle(4, -24, 9); ctx.fill(); ctx.fillStyle = '#4a2430'; ctx.beginPath(); ctx.arc(3, -27, 9.4, 2.7, 6.1); ctx.fill(); circle(-6, -34, 5); ctx.fill(); ctx.restore();
    }
    S('moon', 2985, 1120, 260, 420, 130, 250, c => { c.strokeStyle = '#c9b8d8'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 170); c.stroke(); const g = c.createRadialGradient(-40, 220, 10, 0, 270, 130); g.addColorStop(0, '#fff6d0'); g.addColorStop(0.7, '#f2cf7a'); g.addColorStop(1, '#c98f4a'); c.fillStyle = '#6a4030'; c.beginPath(); c.arc(0, 270, 104, 0.55, 5.35); c.arc(44, 246, 84, 5.0, 0.95, true); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(0, 270, 99, 0.6, 5.3); c.arc(44, 246, 84, 4.95, 1.0, true); c.closePath(); c.fill(); c.fillStyle = '#a8683a'; circleOn(c, -62, 250, 5); c.fill(); c.strokeStyle = '#a8683a'; c.lineWidth = 4; c.beginPath(); c.arc(-56, 292, 14, 0.4, 2.2); c.stroke(); c.fillStyle = 'rgba(240,130,90,0.4)'; circleOn(c, -72, 280, 11); c.fill(); for (const [x, y, q] of [[-20, 336, 10], [-80, 318, 7], [-46, 206, 8]]) { c.fillStyle = 'rgba(180,120,60,0.35)'; circleOn(c, x, y, q); c.fill(); } P26.star(c, -96, 110, 15, '#ffe08a'); P26.star(c, 92, 90, 11, '#ffe08a', 0.3); P26.star(c, 108, 330, 13, '#ffe08a', 0.2); c.strokeStyle = 'rgba(230,214,240,0.6)'; c.lineWidth = 1.6; for (const [x, y] of [[-96, 96], [92, 80], [108, 318]]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke(); }
      c.save(); c.translate(-6, 344); c.rotate(-0.12); c.fillStyle = '#3f8fd0'; c.beginPath(); c.ellipse(26, -8, 32, 14, -0.3, 0, 6.3); c.fill(); c.fillStyle = '#f2b63c'; for (const x of [12, 26, 40]) { circleOn(c, x, -14 - (x - 12) * 0.2, 4); c.fill(); } c.fillStyle = '#f7d9b8'; circleOn(c, -10, -12, 14); c.fill(); c.fillStyle = '#d8393c'; circleOn(c, -20, -13, 4.5); c.fill(); c.fillStyle = '#5fb36a'; circleOn(c, -4, -26, 8); c.fill(); circleOn(c, 4, -18, 8); c.fill(); c.strokeStyle = '#4a2430'; c.lineWidth = 2; c.beginPath(); c.arc(-12, -14, 4, 0.2, 2.9); c.stroke(); c.fillStyle = '#d8393c'; c.beginPath(); c.ellipse(62, -12, 16, 8, -0.7, 0, 6.3); c.fill(); c.restore(); }, 0.03);
    if (Cam.see(2985, 1120, 200)) { Lumen.lamp(2960, 1140, 200, '#ffe2a0', 0.5); for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14) * 0.8; ctx.fillStyle = '#e8dcff'; ctx.font = `${12 + u * 12}px 'Lilita One', sans-serif`; ctx.fillText('z', 2960 + u * 34 + Math.sin(u * 9) * 5, 1190 - u * 60); ctx.globalAlpha = 1; } }
    // the third ring: a sun mask with a crown of real flames, and fire jugglers on tall drums
    if (Cam.see(6150, 1140, 300)) { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 0.12, l = 46 + 14 * Math.sin(t * 7 + i * 2.1), X = 6150 + Math.cos(a) * 84, Y = 1130 + Math.sin(a) * 84; ctx.save(); ctx.translate(X, Y); ctx.rotate(a + 1.571); for (const [q, col] of [[1, 'rgba(214,66,26,0.9)'], [0.66, 'rgba(255,150,40,0.95)'], [0.34, '#fff0b0']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-15 * q, 6); ctx.quadraticCurveTo(-13 * q, -l * q * 0.6, Math.sin(t * 9 + i) * 6, -l * q); ctx.quadraticCurveTo(13 * q, -l * q * 0.6, 15 * q, 6); ctx.closePath(); ctx.fill(); } ctx.restore(); } Lumen.lamp(6150, 1130, 330, '#ffa040', 0.95); }
    S('sun', 6150, 1130, 220, 660, 110, 550, c => { c.strokeStyle = '#6a4030'; c.lineWidth = 4; for (const x of [-46, 46]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 480); c.stroke(); } const g = c.createRadialGradient(-26, 520, 10, 0, 550, 90); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.6, '#f2b03c'); g.addColorStop(1, '#b8601f'); c.fillStyle = '#5a2a1c'; circleOn(c, 0, 550, 88); c.fill(); c.fillStyle = g; circleOn(c, 0, 550, 82); c.fill(); c.strokeStyle = '#8a4a1c'; c.lineWidth = 5; c.beginPath(); c.arc(-30, 540, 13, 3.4, 6.0); c.moveTo(43, 536); c.arc(30, 540, 13, 3.4, 6.0); c.stroke(); c.fillStyle = '#5a2a1c'; circleOn(c, -30, 544, 6); c.fill(); circleOn(c, 30, 544, 6); c.fill(); c.lineWidth = 6; c.beginPath(); c.arc(0, 562, 34, 0.4, 2.74); c.stroke(); c.fillStyle = 'rgba(214,80,40,0.45)'; circleOn(c, -48, 566, 13); c.fill(); circleOn(c, 48, 566, 13); c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(0, 546); c.quadraticCurveTo(12, 562, -2, 564); c.stroke(); });
    for (const [x, s] of [[4900, 1], [6560, -1]]) if (Cam.see(x, 1400, 240)) { ctx.save(); ctx.translate(x, 1452); blitSprite(this.sp('podium', 120, 420, 60, 6, c => { for (const X of [-34, 30]) { c.fillStyle = '#5a2a30'; c.fillRect(X, 10, 7, 402); c.fillStyle = '#a8683a'; c.fillRect(X + 1, 10, 2, 402); } c.save(); c.translate(0, 56); P26.drum(c, 0, 0, 96, 54); c.restore(); }), 0, 0); ctx.scale(s, 1); const q = Math.sin(t * 5) * 3; ctx.fillStyle = '#2a2440'; rr(-11, -30, 9, 32, 4); ctx.fill(); rr(3, -30, 9, 32, 4); ctx.fill(); ctx.fillStyle = '#d8393c'; rr(-13, -62, 27, 36, 9); ctx.fill(); ctx.fillStyle = '#f2b63c'; ctx.fillRect(-13, -36, 27, 5); ctx.fillStyle = '#c98f62'; circle(1, -73, 12); ctx.fill(); ctx.fillStyle = '#2a1626'; ctx.beginPath(); ctx.arc(1, -76, 12, 3.0, 6.5); ctx.fill(); circle(6, -73, 1.8); ctx.fill(); ctx.strokeStyle = '#c98f62'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10, -56); ctx.lineTo(-27, -62 + q); ctx.moveTo(12, -56); ctx.lineTo(29, -62 - q); ctx.stroke(); for (let i = 0; i < 4; i++) { const v = (t * 0.9 + i / 4) % 1, X = -27 + 56 * v, Y = -70 - Math.sin(v * 3.14) * 130; ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 7 + i); ctx.fillStyle = '#6a3a24'; ctx.fillRect(-2, -4, 4, 22); ctx.restore(); for (const [k, col] of [[1, 'rgba(255,120,40,0.85)'], [0.55, '#ffe9a0']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(X, Y - 6, 8 * k, 13 * k + Math.sin(t * 20 + i) * 2, 0, 0, 6.3); ctx.fill(); } } ctx.restore(); Lumen.lamp(x, 1300, 190, '#ff9a4a', 0.7); }
    // up in the roof: paper lamps shaped like stars and moons
    for (let i = 0; i < 17; i++) { const x = 4360 + i * 178, h = hash(i, 5), y = 170 + h % 330; if (!Cam.see(x, y, 120) || Math.abs(y - 330) < 60) continue; const col = ['#ffcf6a', '#ff9a7a', '#8fd0e8', '#c9a0f0'][h % 4], a = Math.sin(t * 0.8 + i) * 0.08; ctx.save(); ctx.translate(x, 0); ctx.rotate(a * 0.3); ctx.strokeStyle = 'rgba(220,200,230,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, y); ctx.stroke(); P26.star(ctx, 0, y + 20, 25, Brush.dark(col, 0.35), a * 3); P26.star(ctx, 0, y + 20, 21, col, a * 3); P26.star(ctx, 0, y + 20, 11, '#fff6d8', a * 3); ctx.restore(); Lumen.lamp(x, y + 20, 130, col, 0.55); }
  },
  wagon(c) { // a painted circus wagon, foot in the middle
    c.fillStyle = '#7a1f2c'; rrOn(c, -112, -150, 224, 112, 10); c.fill(); c.fillStyle = '#c93640'; rrOn(c, -108, -148, 216, 104, 8); c.fill(); c.fillStyle = '#2a1230'; rrOn(c, -90, -132, 180, 72, 6); c.fill(); for (let i = 0; i < 12; i++) { c.fillStyle = '#f0c45a'; c.fillRect(-86 + i * 15.4, -132, 4, 72); } c.save(); c.translate(-118, -164); P26.valance(c, 236, 24); c.restore(); c.fillStyle = '#f2b63c'; rrOn(c, -120, -170, 240, 9, 4); c.fill(); for (const x of [-66, 66]) { c.fillStyle = '#5a2a1c'; circleOn(c, x, -28, 29); c.fill(); c.strokeStyle = '#f2b63c'; c.lineWidth = 6; circleOn(c, x, -28, 25); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -28); c.lineTo(x + Math.cos(a) * 24, -28 + Math.sin(a) * 24); c.stroke(); } c.fillStyle = '#d8393c'; circleOn(c, x, -28, 7); c.fill(); }
  },

  // ---------- the flight
  hands(b, d = 0) { return [b.x + (TZ.L + d) * Math.sin(b.th), b.y + (TZ.L + d) * Math.cos(b.th)]; },
  amp(b) { return Math.sqrt(b.th * b.th + b.w * b.w / TZ.w2); },
  // speed of someone who lets go now, their middle `d` under the bar
  fling(b, d, thrown) { const v = b.w * (TZ.L + d) * TZ.boost, s = Math.sign(b.w); return [v * Math.cos(b.th) + s * TZ.kick, -v * Math.sin(b.th) - TZ.hop - (thrown ? 40 : 0)]; },
  // where does a flight end? { d: how far it misses, t, ok }. r = the flyer, b = the bar they leave, d = as above
  aim(st, r, b, d, thrown) {
    let [x, y] = this.hands(b, d), [vx, vy] = this.fling(b, d, thrown); return this.fly(st, r, b, x, y, vx, vy);
  },
  fly(st, r, b, x, y, vx, vy) {
    const n = st.bars[b.i + 1], h = 1 / 60, o = st.R[1 - r.id], best = { d: 1e9, t: 0, ok: false, tx: 0 };
    const near = n && n.up === b.up && n.lift < 0.1, mate = near && n.by === o.id && !n.held, free = near && n.by === null;
    if (near && (mate || free)) {
      let th = n.th, w = n.w; const hold = mate && this.reaching(st, n), q0 = G.players[o.id].input, mv = (q0.right ? 1 : 0) - (q0.left ? 1 : 0), D = mate ? TZ.HK : 0, R = mate ? TZ.catchR - 16 : TZ.grabR - 4;
      for (let t = 0; t < 1.9; t += h) { w += (hold ? this.lean(n, th, w, mv) : -TZ.w2 * Math.sin(th)) * h; th += w * h; x += vx * h; vy += TZ.gF * h; y += vy * h; const tx = n.x + (TZ.L + D) * Math.sin(th), ty = n.y + (TZ.L + D) * Math.cos(th), q = Math.hypot(tx - x, ty - (y - 24)); if (q < best.d) { best.d = q; best.t = t; best.tx = tx - x; } }
      best.ok = best.d < R; best.mate = mate; return best;
    }
    const dk = near ? null : this.deckAfter(st, b); if (!dk) return best;
    for (let t = 0; t < 2.2; t += h) { x += vx * h; vy += TZ.gF * h; y += vy * h; if (y + 13 >= dk.y && vy > 0) { best.t = t; best.tx = clamp(x, dk.x0 + 26, dk.x1 - 26) - x; best.d = Math.abs(best.tx); best.ok = best.d < 4; break; } } return best;
  },
  deckAfter(st, b) { if (b.i === st.bars.length - 1) return { x0: st.deck.x, x1: st.deck.x + st.deck.w, y: st.deck.y }; const q = TZ.decks.find(([x0]) => !b.up && x0 > b.x && x0 - b.x < 400); return q ? { x0: q[0], x1: q[1], y: TZ.deckY } : null; },
  gap(st, b) { const n = st.bars[b.i + 1]; return n && n.up === b.up ? Math.abs(n.x0 - b.x0) : 0; },

  // reaching for a friend: the catcher leans out towards them and hangs calm there (left and right reach further or back)
  reaching(st, b) { if (b.by === null || b.held !== null) return false; const r = st.R[b.by]; return r.act && this.ahead(st, r); },
  lean(b, th, w, f) { return -TZ.w2 * Math.sin(th - (-b.dir * 0.26 + f * 0.24)) - w * 1.7; },
  barStep(st, b, dt) {
    const t = G.time; if (b.sway && st.part >= 4) b.x = b.x0 + Math.sin(t * 0.8 + b.i) * b.sway; b.cd = Math.max(0, b.cd - dt);
    b.y = b.y0 - 330 * b.lift; const p = b.by === null ? null : G.players[b.by], q = b.held === null ? null : G.players[b.held], mv = k => (k.input.right ? 1 : 0) - (k.input.left ? 1 : 0); let a = -TZ.w2 * Math.sin(b.th);
    if (this.reaching(st, b)) a = this.lean(b, b.th, b.w, mv(p));
    else if (p) { let f = mv(p); if (q) f = clamp(f + mv(q) * 0.7, -1, 1); a += f * TZ.P; a -= b.w * (f ? 0.1 : 0.28); if (Math.abs(b.w) < 0.05 && Math.abs(b.th) < 0.05 && !f) b.w += dt * 0.2; }
    else { const m = this.amp(b); a += m > 0.24 ? -b.w * 0.9 : Math.sign(b.w || 1) * 0.12; }
    b.w += a * dt; const m = this.amp(b); if (m > 1.02) b.w *= 1 - Math.min(1, (m - 1.02) * 14 * dt); b.th = clamp(b.th + b.w * dt, -1.25, 1.25);
  },
  press(st, p) { const r = st.R[p.id], j = p.pendingJump, down = !!p.input.act, was = r.act; r.act = down; if (r.s !== 'foot') { p.pendingJump = false; p.jumpBuf = 0; } p.pendingAct = false; return { jump: j, act: down && !was, off: !down && was }; },
  pre(dt) {
    const st = G.mst; for (const b of st.bars) this.barStep(st, b, dt);
    for (const p of G.players) {
      const r = st.R[p.id], k = this.press(st, p); r.t += dt; r.cd = Math.max(0, r.cd - dt); r.hot = Math.max(0, r.hot - dt); r.px = p.x + 11; const live = !st.bow;
      if (r.s === 'bar') {
        const b = r.b, o = b.held === null ? null : st.R[b.held];
        if (o) { if (live && o.t > 0.3 && (k.off || (k.act && !r.holdOn) || k.jump)) this.release(st, o, b, TZ.HL, true); if (r.act) r.holdOn = true; }
        else if (live && r.t > 0.18 && (k.jump || (k.act && !this.ahead(st, r)))) this.release(st, r, b, 26, false);
      } else if (r.s === 'held' && live && r.t > 0.3 && k.jump) this.release(st, r, r.b, TZ.HL, true);
      if (r.s === 'air') {
        const f = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), S = r.up ? 230 : TZ.steer; r.vx = approach(r.vx, r.vx0 + f * S, 420 * dt); if (r.hot > 0.7) r.vx *= 1 - dt * 0.9;
        p.vx = r.vx; p.carryVx = r.vx; p.vy = r.vy - (PHYS.g - TZ.gF) * dt; p.jumping = false; p.coyote = 0; p.grounded = false; p.dropT = p.input.down && r.vy < 0 ? 0.05 : p.dropT;
        const tuck = p.input.down && !r.up; if (tuck) r.spin += dt * 13.4; else { const u = r.spin % 6.2832; if (u > 0.01) r.spin = u < 1 ? Math.max(r.spin - u, r.spin - dt * 13) : Math.min(r.spin - u + 6.2832, r.spin + dt * 16); }
        r.tuck = (r.spin % 6.2832) > 0.5 && (r.spin % 6.2832) < 5.8; const n = Math.floor((r.spin + 0.2) / 6.2832); if (n > r.flips) { r.flips = n; st.n.flip++; Sfx.play('tzFlip', n); FX.word(n === 1 ? 'Flip!' : n + ' flips!', p.x + 11, p.y - 18, '#fff3c4', 18); }
      } else if (r.s !== 'foot') { p.vx = p.vy = 0; p.jumping = false; p.coyote = 0; p.grounded = false; }
    }
  },
  ahead(st, r) { const o = st.R[1 - r.id]; return r.b && ((o.b && o.b.i < r.b.i) || (o.s !== 'bar' && o.s !== 'held' && o.last && o.last.i !== undefined && o.last.i < r.b.i) || (this.gap(st, r.b) > 700 && !(o.b && o.b.i > r.b.i))); },
  release(st, r, b, d, thrown) {
    const p = G.players[r.id], a = this.aim(st, r, b, d, thrown), [vx, vy] = this.fling(b, d, thrown); if (thrown) { b.held = null; const c = st.R[b.by]; c.holdOn = false; c.t = 0; } else { b.by = null; b.held = null; }
    Object.assign(r, { s: 'air', b: null, from: b, t: 0, vx, vx0: vx, vy, spin: 0, flips: 0, cd: 0.45, cdBar: b, up: false, thrown, aimed: a, hoops: 0 }); p.vx = vx; p.vy = vy; p.face = Math.sign(vx) || p.face; b.cd = 0.5;
    Sfx.play('tzGo'); FX.dust(p.x + 11, p.y + 13, -Math.sign(vx), 4, 'rgba(255,250,230,0.8)'); if (a.ok) FX.ring(p.x + 11, p.y + 6, 34, '#ffe08a', 4, 0.3);
  },
  grab(st, r, b) { const p = G.players[r.id]; Object.assign(r, { s: 'bar', b, t: 0, last: b, up: false, holdOn: false, ox: p.x, oy: p.y }); b.by = r.id; b.w = clamp(b.w + (r.vxIn || 0) / (TZ.L + 26) * 0.62, -2.3, 2.3); p.vx = p.vy = 0; Sfx.play('tzGrab'); FX.sparks(...this.hands(b), 6, '#ffe08a', null, 0, 160); if (r.flips) this.clap(st, r.flips * 40, p.x + 11, p.y - 30); r.flips = 0; rumble(r.id, 0.1, 0.25, 70); },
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
        p.rot = 0; if (p.grounded && p.y < 56 * T) r.last = { x: p.x, y: p.y, deck: true }; r.vxIn = p.vx; this.tryGrab(st, p, r); if (r.s === 'foot' && !p.grounded && p.vy > 0) this.fallCheck(st, p, r);
      }
      // faces
      p.mood = r.s === 'air' ? (r.up ? 'wow' : r.tuck ? 'fierce' : r.vy > 260 ? 'scared' : 'happy') : r.s === 'boing' ? 'wow' : r.s === 'bar' && r.act ? 'fierce' : null;
    }
    this.shine(st, dt); this.story(st, dt);
  },
  // the glow: does letting go right now arrive?
  shine(st, dt) {
    for (const b of st.bars) { let ok = false; if (b.by !== null && b.w * b.dir > 0 && b.th * b.dir > 0.1) { const r = st.R[b.held === null ? b.by : b.held]; ok = this.aim(st, r, b, b.held === null ? 26 : TZ.HL, b.held !== null).ok && !(b.held === null && this.ahead(st, r)); } b.ok = ok; b.glow = approach(b.glow, ok ? 1 : 0, dt * (ok ? 14 : 6)); }
  },
  // hang p from the bar: d = how far their middle is under it. Small d: by the knees, upside down
  place(p, r, b, d, dt) {
    const knees = d < 20; r.turn = approach(r.turn, knees ? 1 : 0, dt * 6); const D = r.s === 'held' ? d : 26 - 11 * r.turn, e = Math.max(0, 1 - r.t * 7), lag = -b.w * (r.s === 'held' ? 0.12 : 0.07); r.lag += (lag - r.lag) * Math.min(1, dt * 9);
    const x = b.x + (TZ.L + D) * Math.sin(b.th) - 11, y = b.y + (TZ.L + D) * Math.cos(b.th) - 13; p.x = x + (r.ox - x) * e * e; p.y = y + (r.oy - y) * e * e; p.pose = 'hang'; p.rot = -b.th + r.lag + r.turn * 3.1416 + 0.0001; p.face = b.dir; p.vx = p.vy = 0; p.gaze = r.turn > 0.5 ? [-0.8, 0] : null;
  },
  airStep(st, p, r, o, dt) {
    const oq = G.players[o.id]; r.vy += TZ.gF * dt;
    if (p.grounded) { r.s = 'foot'; p.rot = 0; p.pose = null; p.gaze = null; p.vx = clamp(r.vx, -220, 220); if (r.flips) this.clap(st, r.flips * 40, p.x + 11, p.y - 30); if (r.thrown) this.clap(st, 60, p.x + 11, p.y - 40, 'Landed!'); r.flips = 0; return; }
    if (Math.abs(p.vy - r.vy) > 260 && r.vy < 0) r.vy = 0; else p.vy = r.vy; if (Math.abs(r.vx) > 40 && Math.abs(p.x + 11 - r.px) < 0.01) r.vx = r.vx0 = 0;
    p.pose = r.tuck ? 'crouch' : 'carry'; p.gaze = null; p.rot = r.spin * Math.sign(r.vx || 1) + clamp(r.vx * 0.0006, -0.3, 0.3) + 0.0001; r.vxIn = r.vx;
    if (Math.random() < dt * 40) FX.trail(p); if (r.hot > 0 && Math.random() < dt * 60) FX.smoke(p.x + 11, p.y + 13, 1, 'rgba(255,150,60,0.8)', 7);
    // burning hoops
    for (const h of st.hoops) { const x = p.x + 11; if ((r.px - h.x) * (x - h.x) > 0 || r.px === x) continue; const d = Math.abs(p.y + 13 - h.y); if (d < h.r - 13) { h.t = 0; r.hoops++; st.n.hoop++; Sfx.play('tzFire'); FX.ring(h.x, h.y, h.r + 26, '#ffb347', 7, 0.4); FX.sparks(h.x, h.y, 22, '#ffb347', null, 0, 340); this.clap(st, 60, h.x, h.y - h.r - 18, 'Whoosh!'); } else if (d < h.r + 17) { h.t = 0; r.hot = 1.2; r.vx *= 0.8; r.vx0 *= 0.8; Sfx.play('tzFire'); FX.sparks(x, p.y + 13, 16, '#ff8a3c', null, 0, 260); FX.word('Hot hot hot!', x, p.y - 22, '#ff9a4a', 20); } }
    // a friend's hands
    if (o.s === 'bar' && o.b.held === null && r.from !== o.b && !r.up) {
      const [hx, hy] = this.hands(o.b, TZ.HK), d = Math.hypot(hx - p.x - 11, hy - p.y + 11);
      if (d < TZ.catchR && o.act && !r.tuck) { const perfect = d < 34, n = 80 + r.flips * 60 + (perfect ? 40 : 0); o.b.held = r.id; o.b.w = clamp(o.b.w * 0.8 + r.vx / 420, -2.4, 2.4); o.holdOn = true; Object.assign(r, { s: 'held', b: o.b, t: 0, ox: p.x, oy: p.y, flips: 0, lag: r.vx * 0.001, turn: 0 }); st.n.catch++; hitStop(0.05); Sfx.play('tzCatch'); FX.flash(hx, hy, 44, '#fff3c4'); FX.sparks(hx, hy, 18, '#ffe08a', null, 0, 280); Cam.punch(0.05); this.clap(st, n, hx, hy - 60, perfect ? 'Perfect catch!' : 'Caught!'); rumble(0, 0.2, 0.5, 120); rumble(1, 0.2, 0.5, 120); return; }
      if (d < TZ.catchR && !r.missed) { r.missed = true; FX.word(r.tuck ? 'Open up!' : 'Reach!', hx, hy - 40, '#ffe7a8', 20); }
    } else r.missed = false;
    if (r.up && r.vy < -200) return; this.tryGrab(st, p, r); if (r.s === 'air') this.fallCheck(st, p, r);
  },
  tryGrab(st, p, r) { if (p.grounded || r.tuck || (r.s === 'foot' && p.input.down)) return; for (const b of st.bars) if (b.by === null && b.cd <= 0 && b.lift < 0.1 && !(r.cd > 0 && r.cdBar === b) && Math.abs(b.x - p.x) < 260) { const [x, y] = this.hands(b), R = r.s === 'foot' ? 34 : TZ.grabR; if (Math.hypot(x - p.x - 11, y - p.y + 8) < R) { this.grab(st, r, b); return; } } },
  // too low: the net throws you back, or (no net) an emergency bunch of balloons carries you up
  fallCheck(st, p, r) {
    const high = r.last && (r.last.up || (r.last.deck && r.last.y < 30 * T)), y = high ? TZ.topY + 330 : TZ.netY; if (p.y + 20 < y || !r.last || (!high && p.x > 7262)) return;
    G.falls++; Object.assign(r, { s: 'boing', t: 0, x0: p.x, y0: p.y, bal: high, spin: 0, tuck: false, vx: r.vx || p.vx }); p.vx = p.vy = 0; p.gaze = null;
    if (high) { Sfx.play('tzPop'); FX.smoke(p.x + 11, p.y, 10, 'rgba(255,255,255,0.85)', 14); FX.word('Phew!', p.x + 11, p.y - 60, '#fff3c4', 20); } else { Sfx.play('tzBoing'); st.dent = { x: p.x + 11, t: 0 }; FX.word('Boing!', p.x + 11, p.y - 30, '#fff3c4', 22); FX.dust(p.x + 11, TZ.netY, 0, 8, 'rgba(255,250,230,0.8)'); }
  },
  boingStep(st, p, r, dt) {
    const a = r.last, bar = a.i !== undefined, T0 = r.bal ? 0.35 : 0.26, T1 = r.bal ? 1.25 : 1.0, u = clamp((r.t - T0) / T1, 0, 1); let tx = a.x, ty = a.y; if (bar) { const [hx, hy] = this.hands(a, 26); tx = hx - 11; ty = hy - 13; }
    if (r.t < T0) { const k = r.t / T0; p.x = r.x0; p.y = r.y0 + Math.sin(k * Math.PI) * 34; p.pose = r.bal ? 'hang' : 'crouch'; p.rot = 0.0001; }
    else { const e = r.bal ? u * u * (3 - 2 * u) : u; p.x = r.x0 + (tx - r.x0) * e; p.y = r.y0 + (ty - r.y0) * e - (r.bal ? Math.sin(u * 3.1416) * 20 : Math.sin(u * 3.1416) * 150); p.pose = r.bal ? 'hang' : 'cheer'; p.rot = r.bal ? Math.sin(r.t * 5) * 0.16 : u * 6.283 * Math.sign(tx - r.x0 || 1); }
    p.vx = p.vy = 0; if (u < 1) return; if (r.bal) { Sfx.play('tzPop'); FX.shards(p.x + 11, p.y - 50, 14, ['#d8393c', '#f2b63c', '#2f9aa6', '#4a90d9'], 240); }
    if (bar && a.by === null) { r.vxIn = 0; this.grab(st, r, a); } else { r.s = 'foot'; if (bar) { const d = this.home(st, a); p.x = d[0]; p.y = d[1]; } else { p.x = a.x; p.y = a.y; } p.rot = 0; p.pose = null; r.cd = 0; }
  },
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
    for (const p of ps) p.x = Math.min(p.x, 8190);
    // on the way up: whoever drifts off the platform is nudged over it
    for (const p of ps) { const r = st.R[p.id]; if (r.s === 'air' && r.up) { if (r.vy > -300) { const c = clamp(X(p), TZ.top.x + 30, TZ.top.x + TZ.top.w - 30); r.vx0 = approach(r.vx0, (c - X(p)) * 3, 900 * dt); } if (Math.random() < dt * 50) FX.sparks(X(p), p.y + 26, 1, '#ffe08a', 1.57, 0.4, 120); if (p.grounded) r.up = false; } }
    // the chandelier
    const D = st.deck; if (!st.crown && D.on[0] && D.on[1]) { st.crown = 0.001; to(5); Sfx.play('tzTada'); G.shake = 0; }
    if (st.crown) { st.crown += dt; const end = F - 24, v = Math.min(420, st.crown * 260) * clamp((end - D.y) / 160, 0.12, 1); if (D.y < end) Movers.to(D, D.x, Math.min(end, D.y + v * dt)); else if (!st.bow) { st.bow = 0.001; Sfx.play('tzTada'); Sfx.play('tzCheer', 1.6); fxShake(0.2); }
      if (Math.random() < dt * 26) confetti(D.x + Math.random() * D.w, D.y - 160 - Math.random() * 200); for (const p of ps) { p.x = clamp(p.x, D.x + 20, D.x + D.w - 42); if (st.crown > 0.5) p.pose = 'cheer'; } }
    if (st.bow) { st.bow += dt; for (const p of ps) { p.vx = 0; p.pose = st.bow % 1.1 < 0.5 ? 'crouch' : 'cheer'; } if (Math.random() < dt * 60) confetti(D.x - 200 + Math.random() * 700, F - 300 - Math.random() * 160); if (st.bow > 2.3 && !st.done) { st.done = true; P26.cheer = 1; G.level.goal = { x: D.x + 150, y: D.y - 60 }; levelClear(); } }
  },

  // ---------- drawing
  backdrop() { Backdrop.draw('w26top'); const d = G.mst.dark || 0; if (d) { ctx.fillStyle = `rgba(16,6,40,${0.42 * d})`; ctx.fillRect(0, 0, W, H); this.torches(d); } return true; },
  sp(k, w, h, ox, oy, f) { return artSprite('tz2' + k, w, h, ox, oy, f, Math.max(1.01, Cam.cfg.zoom)); },
  back() {
    const st = G.mst, d = st.dark; const mx = (G.players[0].x + G.players[1].x) / 2, r2 = clamp((mx - 1760) / 300, 0, 1) * (1 - clamp((mx - 4300) / 300, 0, 1)), r3 = clamp((mx - 4300) / 300, 0, 1) * (1 - clamp((mx - 6900) / 250, 0, 1)), k = 1 - d; Lumen.look({ day: 0.94 - 0.38 * d - 0.03 * k * r2 - 0.08 * k * r3, dayCol: Brush.mix(Brush.mix(Brush.mix('#fff0e2', '#b4d2ff', r2 * k), '#ffc490', r3 * k), '#a9a4f0', d), rays: 0.12, sunOff: true, vignette: 0.34 + 0.16 * d }); 
    // a pool of cool light on the canvas behind the two of them, so they stand out from the crowd
    if (d < 1) { const a = G.players[0], b = G.players[1], x = (a.x + b.x) / 2 + 11, y = (a.y + b.y) / 2, r = clamp(Math.hypot(a.x - b.x, a.y - b.y) * 0.5 + 250, 280, 560), g = ctx.createRadialGradient(x, y, 20, x, y, r), c = Brush.mix(Brush.mix('#8fc4ff', '#7fb0ff', r2), '#ffb676', r3); g.addColorStop(0, Brush.a(c, 0.42 * k)); g.addColorStop(0.55, Brush.a(c, 0.2 * k)); g.addColorStop(1, Brush.a(c, 0)); ctx.fillStyle = g; circle(x, y, r); ctx.fill(); }
    Props.draw('back'); this.dance(st);
    for (const b of st.bars) if (b.sway && Cam.see(b.x, b.y, 90)) { ctx.fillStyle = '#3a1d34'; ctx.fillRect(b.x0 - 100, b.y - 26, 200, 6); ctx.fillStyle = '#8a6078'; ctx.fillRect(b.x0 - 100, b.y - 26, 200, 1.6); blitSprite(this.sp('rig', 140, 46, 70, 24, c => P26.rig(c)), b.x, b.y); }
    this.actors(st);
    this.net(st);
    // the follow spots
    for (const p of G.players) if (p.alive) { const x = p.x + 11, y = p.y + 13, x0 = x + (p.id ? 260 : -260), y0 = y - 760, a = 0.17 + 0.03 * d, nx = (y - y0) / 800, ny = -(x - x0) / 800, g = ctx.createLinearGradient(x0, y0, x, y); g.addColorStop(0, `rgba(255,244,214,0)`); g.addColorStop(0.5, `rgba(255,244,214,${a * 0.6})`); g.addColorStop(1, `rgba(255,244,214,${a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - nx * 8, y0 - ny * 8); ctx.lineTo(x - nx * 58, y - ny * 58); ctx.arc(x, y, 58, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); ctx.lineTo(x0 + nx * 8, y0 + ny * 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = `rgba(255,246,220,${a * 0.8})`; circle(x, y, 58); ctx.fill(); Lumen.lamp(x, y, 170 + 60 * d, '#fff0cc', 0.5 + 0.6 * d); }
  },
  // small acts that go on below and behind: a unicycle on a wire, a seal, the band
  actors(st) {
    const t = reduceMotion ? 0 : G.clock, wire = (x0, x1, y, sp, id) => { if (!Cam.see((x0 + x1) / 2, y - 40, (x1 - x0) / 2 + 80)) return; const u = (Math.sin(t * sp + id) + 1) / 2, x = x0 + 60 + (x1 - x0 - 120) * u, dir = Math.sign(Math.cos(t * sp + id)) || 1, sag = 14 * Math.sin(u * 3.14); ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y + sag); ctx.lineTo(x1, y); ctx.stroke(); ctx.save(); ctx.translate(x, y + sag); ctx.scale(dir * 0.9, 0.9); ctx.strokeStyle = '#2a1430'; ctx.lineWidth = 3.4; circle(0, -15, 14); ctx.stroke(); ctx.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i * 1.047 + x / 14 * dir; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(Math.cos(a) * 14, -15 + Math.sin(a) * 14); ctx.stroke(); } ctx.lineWidth = 3; ctx.strokeStyle = '#c9a060'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -44); ctx.stroke(); ctx.rotate(Math.sin(t * 3 + id) * 0.07); ctx.fillStyle = ['#2f9aa6', '#a86bd0'][id & 1]; rr(-10, -76, 20, 32, 8); ctx.fill(); ctx.fillStyle = '#f2b63c'; for (const q of [-68, -59, -50]) { circle(3, q, 2.4); ctx.fill(); } ctx.fillStyle = '#f7d9b8'; circle(2, -86, 11); ctx.fill(); ctx.fillStyle = '#e8573c'; circle(-7, -92, 6); ctx.fill(); circle(10, -93, 6); ctx.fill(); ctx.fillStyle = '#d8393c'; circle(11, -85, 3.6); ctx.fill(); ctx.fillStyle = '#2a1626'; circle(4, -89, 1.6); ctx.fill(); ctx.strokeStyle = '#f7d9b8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-8, -70); ctx.lineTo(-24, -78); ctx.moveTo(8, -70); ctx.lineTo(24, -78); ctx.stroke(); for (let i = 0; i < 4; i++) { const v = (t * 1.1 + i / 4) % 1; ctx.fillStyle = ['#d8393c', '#f2b63c', '#4a90d9', '#5fb36a'][i]; circle(-24 + 48 * v, -84 - Math.sin(v * 3.14) * 62, 5.4); ctx.fill(); } ctx.restore(); };
    wire(730, 1500, 1500, 0.32, 0); wire(4560, 5480, 1520, 0.27, 1); wire(6400, 7040, 1500, 0.35, 2);
    for (const [x, s] of [[2600, 1], [5000, -1], [3300, 1]]) if (Cam.see(x, TZ.floor - 60, 110)) { ctx.save(); ctx.translate(x, TZ.floor); ctx.scale(s, 1); ctx.fillStyle = '#3f4a68'; ctx.strokeStyle = '#1f2440'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-70, -16, -46, -14); ctx.quadraticCurveTo(-14, -20, 0, -62); ctx.quadraticCurveTo(4, -88, 24, -86); ctx.quadraticCurveTo(46, -80, 30, -68); ctx.quadraticCurveTo(30, -10, 4, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; circle(23, -78, 3.6); ctx.fill(); ctx.fillStyle = '#1a1626'; circle(24, -78, 2); ctx.fill(); const b = Math.abs(Math.sin(t * 2.4 + x)) * 44; ctx.save(); ctx.translate(38, -104 - b); ctx.rotate(t * 2); ctx.fillStyle = '#fff0d4'; circle(0, 0, 17); ctx.fill(); ctx.fillStyle = '#d8393c'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 17, i * 2.094, i * 2.094 + 1.047); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.restore(); }
  },
  net(st) {
    // a big net under each ring, on posts. It is wound back when the last part begins
    [[770, 1500], [1800, 4260], [4560, 7030]].forEach(([x0, x1], i) => {
      if (st.net[2] <= 0 || !Cam.see((x0 + x1) / 2, TZ.netY, (x1 - x0) / 2 + 40)) return; const X1 = x0 + (x1 - x0) * st.net[2], V = Cam.view(), a0 = Math.max(x0, V.x - 40), a1 = Math.min(X1, V.x + V.w + 40), y = TZ.netY, dn = st.dent, f = x => { let s = Math.sin((x - x0) / (x1 - x0) * 3.1416) * 16; if (dn) { const q = Math.abs(x - dn.x) / 150; if (q < 1) s += Math.cos(q * 1.5708) * 60 * Math.exp(-dn.t * 3.4) * Math.cos(dn.t * 13); } return y + s; };
      ctx.strokeStyle = 'rgba(255,240,214,0.6)'; ctx.lineWidth = 1.1; ctx.beginPath(); for (let k = Math.floor((a0 - x0) / 15); x0 + k * 15 < a1; k++) { const x = x0 + k * 15; if (x < x0) continue; ctx.moveTo(x, f(x)); ctx.lineTo(x + 15, f(x + 15) + 34); ctx.moveTo(x + 15, f(x + 15)); ctx.lineTo(x, f(x) + 34); } ctx.stroke();
      for (const [o, w, col] of [[0, 4, '#f6e2bd'], [34, 2.4, '#d8393c']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = a0; x <= a1; x += 14) ctx.lineTo(x, f(x) + o); ctx.stroke(); }
      for (let x = x0; x <= x1 + 1; x += (x1 - x0) / Math.round((x1 - x0) / 420)) if (Cam.see(x, y + 90, 120)) { ctx.fillStyle = '#7a3a3c'; ctx.fillRect(x - 4, y - 8, 8, TZ.floor - y + 8); ctx.fillStyle = '#c98f5a'; ctx.fillRect(x - 2, y - 8, 2.4, TZ.floor - y + 8); ctx.fillStyle = '#f2b63c'; circle(x, y - 10, 6); ctx.fill(); }
    });
  },
  hoop(h, front) {
    if (!Cam.see(h.x, h.y, 120)) return; const t = G.clock, k = Math.max(0, 1 - h.t * 2), rx = h.r * 0.3, ry = h.r + 6 + k * 4;
    if (!front) { ctx.strokeStyle = '#8a6078'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(h.x, h.y - ry); ctx.lineTo(h.x, h.y0 - 260); ctx.stroke(); }
    ctx.lineWidth = 8; ctx.strokeStyle = '#7a2a1c'; const a0 = front ? 1.5708 : -1.5708; ctx.beginPath(); ctx.ellipse(h.x, h.y, rx, ry, 0, a0, a0 + 3.1416); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#f2b63c'; ctx.stroke();
    for (let i = 0; i <= 15; i++) { const a = a0 + i / 15 * 3.1416, x = h.x + Math.cos(a) * rx, y = h.y + Math.sin(a) * ry, l = (15 + 7 * Math.sin(t * 15 + i * 2.3) + k * 16) * (0.75 + 0.35 * Math.abs(Math.sin(i * 1.9))); for (const [q, col] of [[1, 'rgba(232,82,32,0.85)'], [0.66, 'rgba(255,166,48,0.95)'], [0.34, '#fff0b0']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 6 * q, y + 2); ctx.quadraticCurveTo(x - 7 * q, y - l * q * 0.5, x + Math.sin(t * 11 + i) * 3, y - l * q); ctx.quadraticCurveTo(x + 7 * q, y - l * q * 0.5, x + 6 * q, y + 2); ctx.closePath(); ctx.fill(); } }
    if (front) { Lumen.lamp(h.x, h.y, 210, '#ff9a3c', 0.9 + 0.1 * Math.sin(t * 13)); Lumen.warp(h.x - 40, h.y - ry - 40, 80, 70, 1, 'heat'); }
  },
  // the whole company comes out for the bow
  company(st) {
    const k = clamp((st.crown - 1.2) / 1.6, 0, 1), t = G.clock, F = TZ.floor; if (!k || !Cam.see(3870, F, 700)) return; const e = 1 - Math.pow(1 - k, 2), hop = i => Math.abs(Math.sin(t * 5 + i)) * 10; ctx.save(); ctx.translate(4800 - 560 * e, F); P26.elephant(ctx, t, { trunk: 0.8 + 0.2 * Math.sin(t * 4), walk: k < 1 ? t * 6 : 0 }); ctx.restore();
    [[3420, '#2f9aa6'], [3500, '#e0457a'], [3585, '#f2a63c'], [4065, '#8a6be0'], [4120, '#5fb36a']].forEach(([x, col], i) => { const X = x + (x < 3800 ? -1 : 1) * 500 * (1 - e), y = F - hop(i); ctx.fillStyle = Brush.dark(col, 0.35); rr(X - 9, y - 26, 7, 26, 3); ctx.fill(); rr(X + 2, y - 26, 7, 26, 3); ctx.fill(); ctx.fillStyle = col; rr(X - 12, y - 58, 24, 36, 9); ctx.fill(); ctx.strokeStyle = ['#f2c79c', '#a86b45', '#d99f72'][i % 3]; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X + d * 10, y - 52); ctx.lineTo(X + d * 23, y - 78 - Math.sin(t * 9 + i) * 5); ctx.stroke(); } ctx.fillStyle = ['#f2c79c', '#a86b45', '#d99f72'][i % 3]; circle(X, y - 69, 12); ctx.fill(); ctx.fillStyle = i & 1 ? '#4a2430' : '#e8573c'; ctx.beginPath(); ctx.arc(X, y - 72, 12.4, 3.0, 6.4); ctx.fill(); ctx.fillStyle = '#2a1626'; circle(X - 4, y - 68, 1.7); ctx.fill(); circle(X + 4, y - 68, 1.7); ctx.fill(); ctx.beginPath(); ctx.arc(X, y - 65, 4.4, 0, 3.14); ctx.fill(); });
    if (st.bow) for (const x of [3330, 4430]) if (Math.random() < 0.7) FX.sparks(x, F - 20, 2, '#ffd86e', 1.571, 0.5, 420);
  },
  draw() {
    const st = G.mst, t = G.clock, F = TZ.floor; if (st.crown) this.company(st);
    Props.draw('mid'); for (const h of st.hoops) this.hoop(h, false);
    // the high platform and the chandelier
    if (Cam.see(TZ.top.x + 195, TZ.topY, 330)) blitSprite(this.sp('topdeck', TZ.top.w + 20, 70, 10, 16, c => { P26.valance(c, TZ.top.w, 30); c.fillStyle = '#c42f3a'; rrOn(c, -4, -2, TZ.top.w + 8, 9, 3); c.fill(); c.fillStyle = '#ee6a5c'; c.fillRect(0, -1.4, TZ.top.w, 2.4); c.fillStyle = '#f2b63c'; c.fillRect(-4, 6, TZ.top.w + 8, 3); }), TZ.top.x, TZ.topY), [TZ.top.x + 6, TZ.top.x + TZ.top.w - 6].forEach(x => { ctx.strokeStyle = '#c9a878'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, TZ.topY); ctx.lineTo(x, 0); ctx.stroke(); });
    this.chandelier(st);
    // the see-saw and Peanut
    const S = TZ.saw; if (Cam.see(S.x + 100, F - 100, 460)) {
      const k = st.saw, jump = clamp((k - 0.95) / 0.55, 0, 1), sq = k > 1.5 ? Math.max(0, 1 - (k - 1.5) * 2.4) : k > 0.5 && k < 0.95 ? (k - 0.5) * 1.6 : 0, ex = S.drum + (S.x + 112 - S.drum) * jump, ey = F - 86 + (86 - 16) * jump - Math.sin(jump * 3.14) * 150, ang = st.tilt * 0.2;
      ctx.save(); ctx.translate(S.x, F - 30); ctx.rotate(ang); blitSprite(this.sp('saw', 296, 26, 148, 10, c => { Brush.boards(c, -S.l - 10, -8, S.l * 2 + 20, 13, '#c4702f', 5, {}); c.fillStyle = '#f2b63c'; for (const x of [-S.l - 10, S.l - 22]) { rrOn(c, x, -9, 32, 15, 3); c.fill(); } c.fillStyle = '#d8393c'; P26.star(c, -S.l + 6, -1.5, 6, '#d8393c'); P26.star(c, S.l - 6, -1.5, 6, '#d8393c'); }), 0, 0); ctx.restore(); ctx.fillStyle = '#2f9aa6'; ctx.strokeStyle = '#1f4a58'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(S.x - 26, F); ctx.lineTo(S.x, F - 34); ctx.lineTo(S.x + 26, F); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(ex, ey); if (jump > 0 && jump < 1) ctx.rotate(-0.12 * Math.sin(jump * 3.14)); P26.elephant(ctx, t, { trunk: k ? (k < 1 ? Math.min(1, k * 2) : 1) : 0.15 + 0.15 * Math.sin(t * 1.3), sq, ear: jump > 0 && jump < 1 ? 0.5 : 0 }); ctx.restore();
      if (st.part === 3 && !k) { const g = 0.4 + 0.3 * Math.sin(t * 5); ctx.fillStyle = `rgba(255,220,120,${g * 0.5})`; ctx.fillRect(S.plate[0], F - 56, S.plate[1] - S.plate[0], 56); }
    }
    // ropes and bars
    for (const b of st.bars) if (Cam.see(b.x, b.y + 120, 260)) {
      const [x, y] = this.hands(b), nx = Math.cos(b.th) * 21, ny = -Math.sin(b.th) * 21, on = b.glow; ctx.strokeStyle = 'rgba(60,20,40,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x - 17, b.y + 2); ctx.lineTo(x - nx, y - ny); ctx.moveTo(b.x + 17, b.y + 2); ctx.lineTo(x + nx, y + ny); ctx.stroke(); ctx.strokeStyle = '#f3dcae'; ctx.lineWidth = 2.4; ctx.stroke();
      if (on > 0) { ctx.strokeStyle = `rgba(255,214,96,${0.4 * on})`; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - nx, y - ny); ctx.lineTo(x + nx, y + ny); ctx.stroke(); Lumen.lamp(x, y, 130, '#ffd86e', 0.8 * on); }
      ctx.lineCap = 'round'; ctx.strokeStyle = '#5a2430'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - nx * 1.2, y - ny * 1.2); ctx.lineTo(x + nx * 1.2, y + ny * 1.2); ctx.stroke(); ctx.strokeStyle = mixCol('#e8e2ea', '#ffe27a', on); ctx.lineWidth = 5.6; ctx.stroke(); ctx.fillStyle = '#f2b63c'; for (const s of [-1.2, 1.2]) { circle(x + nx * s, y + ny * s, 5); ctx.fill(); }
    }
    Pickups.draw();
    // emergency balloons
    for (const p of G.players) { const r = st.R[p.id]; if (r.s !== 'boing' || !r.bal) continue; const k = Math.min(1, r.t * 5), x = p.x + 11, y = p.y - 8; [[-20, -58, '#d8393c'], [20, -60, '#4a90d9'], [0, -76, '#f2b63c'], [-10, -44, '#5fb36a'], [12, -42, '#a86bd0']].forEach(([dx, dy, col], i) => { const X = x + dx * k + Math.sin(t * 4 + i) * 3, Y = y + dy * k; ctx.strokeStyle = 'rgba(255,250,230,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X, Y + 16 * k); ctx.stroke(); ctx.fillStyle = Brush.dark(col, 0.2); ctx.beginPath(); ctx.ellipse(X, Y, 14 * k, 17 * k, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(X - 1, Y - 1, 12.6 * k, 15.4 * k, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(X - 5 * k, Y - 7 * k, 3 * k, 4.6 * k, 0.5, 0, 6.3); ctx.fill(); }); }
  },
  chandelier(st) {
    const D = st.deck, t = G.clock; if (!Cam.see(D.x + 150, D.y - 60, 420)) return; const cx = D.x + D.w / 2; ctx.strokeStyle = '#c9a878'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 140, D.y); ctx.lineTo(cx, D.y - 230); ctx.stroke(); } ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, D.y - 230); ctx.lineTo(cx, 0); ctx.stroke();
    blitSprite(this.sp('chand', 340, 110, 170, 14, c => { c.fillStyle = '#7a4a1c'; c.beginPath(); c.moveTo(-150, 4); c.quadraticCurveTo(0, 96, 150, 4); c.closePath(); c.fill(); const g = c.createLinearGradient(-150, 0, 150, 60); g.addColorStop(0, '#c98a2e'); g.addColorStop(0.45, '#ffe08a'); g.addColorStop(1, '#b8781f'); c.fillStyle = g; c.beginPath(); c.moveTo(-144, 4); c.quadraticCurveTo(0, 82, 144, 4); c.closePath(); c.fill(); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, X = u * 126, Y = 12 + (1 - u * u) * 38; c.fillStyle = '#7fd8e8'; c.beginPath(); c.moveTo(X - 5, Y); c.lineTo(X + 5, Y); c.lineTo(X, Y + 20); c.closePath(); c.fill(); c.fillStyle = '#e8fbff'; c.beginPath(); c.moveTo(X - 5, Y); c.lineTo(X, Y); c.lineTo(X, Y + 20); c.closePath(); c.fill(); } c.fillStyle = '#c42f3a'; rrOn(c, -154, -3, 308, 10, 4); c.fill(); c.fillStyle = '#ffe08a'; c.fillRect(-154, 6, 308, 3); }), cx, D.y);
    for (let i = 0; i < 8; i++) { const u = i / 7 * 2 - 1, x = cx + u * 146, y = D.y - 14 - (1 - Math.abs(u)) * 4; if (Math.abs(u) < 0.8) continue; ctx.fillStyle = '#fff0c8'; ctx.fillRect(x - 3, y - 8, 6, 22); const f = Math.sin(t * 13 + i * 2) * 1.4; ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.ellipse(x, y - 15, 4, 8 + f, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.ellipse(x, y - 13, 2, 4.6, 0, 0, 6.3); ctx.fill(); }
    Lumen.lamp(cx, D.y - 30, 330, '#ffdf9a', 0.95);
  },
  drawTop() {
    const st = G.mst; for (const h of st.hoops) this.hoop(h, true);
    // hands round the bar, and the curtain at the start
    for (const p of G.players) { const r = st.R[p.id]; if (r.s !== 'bar' || r.turn > 0.5) continue; const [x, y] = this.hands(r.b), s = HERO_SKIN[p.id]; for (const d of [-1, 1]) { ctx.fillStyle = s.edge; circle(x + d * 6 * Math.cos(r.b.th), y - d * 6 * Math.sin(r.b.th), 4.6); ctx.fill(); ctx.fillStyle = s.mid; circle(x + d * 6 * Math.cos(r.b.th), y - d * 6 * Math.sin(r.b.th), 3.5); ctx.fill(); } }
    if (Cam.see(330, TZ.deckY - 200, 420)) { const k = 1 - 0.89 * (1 - Math.pow(1 - st.curtain, 2)), y = TZ.deckY - 440 - 520 * Math.pow(clamp((G.time - 2.2) / 1.6, 0, 1), 2); for (const s of [-1, 1]) { ctx.save(); ctx.translate(330 + s * 350, y); ctx.scale(-s * k, 1); blitSprite(this.sp('drape', 354, 446, 0, 0, c => P26.drape(c, 352, 432)), 0, 0); ctx.restore(); }
      blitSprite(this.sp('pelmet', 740, 70, 370, 10, c => { c.fillStyle = '#f2b63c'; rrOn(c, -366, -8, 732, 12, 5); c.fill(); c.save(); c.translate(-364, 0); P26.valance(c, 728, 46); c.restore(); }), 330, y); }
    Props.draw('front');
  },
  hud() {
    const st = G.mst, ps = G.players; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); HUD.count(1, c => { c.fillStyle = '#ffd86e'; for (const [x, h] of [[-7, 7], [-2.5, 12], [2, 9], [6.5, 14]]) { rrOn(c, x - 1.7, 7 - h, 3.4, h, 1.6); c.fill(); } }, st.cheers); if (G.mode !== 'play' || st.crown) return; const n = st.told, once = (k, id, f) => { const q = k + id; if ((n[q] || 0) < 260) { n[q] = (n[q] || 0) + 1; f(); } };
    for (const p of ps) { const r = st.R[p.id], o = st.R[1 - p.id];
      if (r.s === 'bar') { const b = r.b; if (b.held !== null) { if (b.glow > 0.4) once('throw', p.id, () => HUD.prompt(p.id, 'act', 'Let go!')); } else if (this.ahead(st, r) && (o.s === 'bar' || o.s === 'air')) { if (!r.act) once('reach', p.id, () => HUD.prompt(p.id, 'act', 'Hold to catch')); } else if (b.glow > 0.4) once('go', p.id, () => HUD.prompt(p.id, 'jump', 'Let go!')); else if (this.amp(b) < 0.6) once('swing', p.id, () => HUD.prompt(p.id, ['left', 'right'], 'Swing')); }
      if (r.s === 'air' && !r.up && !r.tuck && r.aimed && r.aimed.ok && r.t < 0.35 && !st.n.flip) once('flip', p.id, () => HUD.prompt(p.id, 'down', 'Flip')); }
    if (st.part === 3 && !st.saw) HUD.point(7564, TZ.floor - 60, {});
  },
  test: { TZ },
};
