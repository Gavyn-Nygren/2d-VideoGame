/* Pip & Bo - 15-1 Tethered Spacewalk (rebuilt Dec 2026): the station has lost its power, and the tether between Pip and Bo is a
   power cable. One holds a live socket, the other holds a dead one: ZAP, and the thing on the far end wakes up.
   Nothing walks here. Hold the action to hold on to a handle. While you hold on, your direction keys swing your friend
   (hard, for free); while you float, they fire your own jets (a small tank that fills up again when somebody holds on).
   1 Blackout            out of the airlock, light the station, ride its crane arm over the gap.
   2 The Golden Wing     power unfolds a solar wing 900 px long; hold its tip and it takes you along.
   3 Sleepy Satellites   pass the power from one turning satellite to the next; the last one is a tug and takes both along.
   4 Meteor Shower       hop from shield to shield between the showers. A hit knocks you loose: your friend holds on for two.
   5 Comet!              a harpoon ties you to a comet. Spread out to sweep up crystals with the tether, tuck in for the rocks.
   6 Dawn                the last two sockets sit on a turning ring as far apart as the tether is long. The sun comes up.
   SPWALK holds the places and rules, SPWALKart (tethered-spacewalk-art.js) the paintings. */
'use strict';

const SPWALK = {
  TL: 176, reach: 36, y0: 60, y1: 1020,
  crane: { x: 1330, y: 760, L: 330, a0: -2.53, a1: -0.61, secs: 3.2 },
  wing: { x: 2130, y: 545, n: 14, seg: 64, secs: 4.4 },
  sats: [{ x: 3250, y: 500, a: 0.4, w: 0.62, kind: 0 }, { x: 3585, y: 570, a: 0.3, w: -0.55, kind: 2 }, { x: 3915, y: 480, a: 0.5, w: 0.3, kind: 1 }], arm: 118,
  tug: { x1: 4790, y1: 470, secs: 5.4 },
  plates: [[5040, 430], [5400, 520], [5730, 430], [6060, 530]], hail: { per: 8.6, warn: 4.8, on: 5.9 }, dir: [-0.8, 0.6],
  gun: { x: 6330, y: 610 },
  comet: { x0: 6560, x1: 15300, v: 450, r: 62 }, path: x => 540 + Math.sin((x - 6560) / 760) * 70 * clamp((x - 6560) / 900, 0, 1),
  ring: { x: 16060, y: 520, r: 83 },
  // what comes towards the comet, x and y off its path: r a rock, i a rock of ice (the comet eats those in its way), c crystals
  course: (() => {
    const L = [], R = (x, y, r) => L.push({ k: 'r', x, y, r }), I = (x, y, r) => L.push({ k: 'i', x, y, r }), C = (x, y, n = 5) => { for (let i = 0; i < n; i++) L.push({ k: 'c', x: x + Math.abs(i - (n - 1) / 2) * 10, y: y + (i - (n - 1) / 2) * 27 }); };
    let x = 7500; C(x, 0); C(x + 180, -30); x += 620; I(x, 0, 34); R(x + 40, 190, 44); C(x + 260, -60); x += 700; R(x, -170, 52); R(x + 30, 170, 52); I(x + 170, 10, 30); x += 520; C(x, 40, 6); C(x + 170, -40, 6); x += 540; R(x, 130, 60); C(x + 60, -110, 4); x += 560; R(x, -140, 60); C(x + 60, 110, 4); x += 600; I(x, -30, 36); I(x + 110, 40, 30); R(x + 60, -210, 50); R(x + 80, 215, 48); x += 560; C(x, 0, 7); C(x + 160, 0, 7); C(x + 320, 0, 7); x += 760; R(x, -120, 46); R(x + 260, 130, 50); R(x + 520, -130, 50); C(x + 260, -80, 3); C(x + 520, 80, 3); x += 1000; I(x, 0, 40); R(x, -190, 56); R(x, 190, 56); C(x + 240, 0, 6); C(x + 420, 0, 6);
    return L;
  })(),
};

(() => {
  const LV = LEVELS.find(l => l.name === 'Tethered Spacewalk');
  for (const k of ['rooms', 'ownHUD', 'signs', 'switches', 'legend', 'medals', 'map']) delete LV[k];
  Object.assign(LV, Land.make(560, 36, m => { m.put(8, 17, '1'); m.put(11, 17, '2'); }), {
    big: true, drawn: true, ownStep: true, noFalls: true, recordName: 'Tethered Spacewalk 2', act: { label: 'hold' },
    cam: { zoom: 1.3, min: 0.74, look: 100, pad: [230, 170], y: 0.5, leash: false },
    theme: { scene: 'orbit', terrain: 'metal', skyTop: '#0a0e1a', skyBot: '#234058', sun: 'rgba(0,0,0,0)', look: { day: 0.86, dayCol: '#e6e9ee', sun: [830, 330], sunCol: '#ffd9a0', sunOff: false, rays: 0, haze: 0, shadow: 0.2, soft: 0.2, rim: 0.45, bloom: 0.2, vignette: 0.34, shadowTint: '#141626', lightTint: '#fff0d8', sat: 1.02, contrast: 1.04 } },
    tip: 'Your tether is a power cable. One holds the live socket, the other the dead one: ZAP!',
    legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> fly, swing your friend <kbd>F</kbd> hold on', bo: '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> fly, swing your friend <kbd>/</kbd> hold on' },
    signs: [], switches: {},
  });
})();

Object.assign(Sfx.extra, {
  swHold() { this.noise(0.05, { f: 2600, to: 900, vol: 0.06 }); this.tone(520, 0.08, 'triangle', 0.05, 380); this.tone(1300, 0.05, 'sine', 0.025); },
  swGo() { this.tone(300, 0.12, 'sine', 0.045, 520); },
  swJet() { this.noise(0.1, { f: 900, to: 500, vol: 0.022 }); },
  swZap() { this.noise(0.14, { f: 3800, to: 1500, vol: 0.05 }); this.tone(110 + Math.random() * 40, 0.12, 'sawtooth', 0.03, 180); },
  swPower() { this.tone(98, 0.7, 'sawtooth', 0.045, 392); this.tone(392, 0.5, 'triangle', 0.05, 784, 0.35); this.tone(1176, 0.5, 'sine', 0.035, 1176, 0.6); },
  swMotor() { this.tone(74, 0.24, 'sawtooth', 0.02, 80); },
  swSiren() { this.tone(660, 0.2, 'square', 0.022, 880); this.tone(660, 0.2, 'square', 0.022, 880, 0.26); },
  swHail() { this.noise(0.22, { f: 700, to: 160, vol: 0.07 }); },
  swBonk() { this.tone(170, 0.2, 'triangle', 0.1, 70); this.noise(0.12, { f: 1200, to: 300, vol: 0.09 }); },
  swShoot() { this.noise(0.3, { f: 2400, to: 300, vol: 0.13 }); this.tone(210, 0.3, 'sawtooth', 0.06, 60); },
  swWhoosh() { this.noise(0.9, { f: 300, to: 1400, vol: 0.09 }); },
  swTow() { this.tone(660, 0.1, 'square', 0.025, 880); this.tone(880, 0.12, 'square', 0.025, 1175, 0.12); },
});

const SPWALKu = {
  sp: (k, w, h, ox, oy, f, z = 1.3) => artSprite('sw' + k, w, h, ox, oy, f, z),
  put(s, x, y, a = 0, sx = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1) ctx.scale(sx, sx); blitSprite(s, 0, 0); ctx.restore(); },
  d: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  along(p, u) { const l = []; let n = 0; for (let i = 1; i < p.length; i++) n += l[i - 1] = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); let d = u * n; for (let i = 0; i < l.length; i++) { if (d <= l[i]) { const k = d / l[i]; return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]; } d -= l[i]; } return p[p.length - 1]; },
};

MODES.spacewalk = {
  medals: { bronze: 'Bring the light back to both stations', goals: [{ key: 'time', gold: 200, silver: 330 }, { key: 'sparks', gold: 70, silver: 40, more: true, word: 'star spark', words: 'star sparks' }, { key: 'tows', gold: 1, silver: 4, word: 'tow' }] },
  medalValues() { const st = G.mst; return { sparks: Pickups.got + st.cut, tows: st.tows }; },
  stats() { const st = G.mst; return [['Star sparks', Pickups.got + st.cut + ' of ' + (Pickups.total + st.cutAll)], ['Knocks', st.bonks], ['Tows home', st.tows]]; },

  setup(st) {
    SPACE.sun = 0;
    Object.assign(st, { phase: 'walk', part: -1, H: [0, 1].map(i => ({ id: i, x: 251 + i * 90, y: 520, vx: 0, vy: 0, a: 0, va: 0, g: null, auto: true, fuel: 1, cd: 0, last: null, stun: 0, jet: 0, jt: 0, inX: 0, inY: 0, adrift: 0, was: false })), grips: [], circ: [], lit: {}, tows: 0, bonks: 0, cut: 0, tow: null, sunTo: 0, ck: null, hail: 0, met: [], solids: [], sparkT: 0, comet: null, told: {}, rope: { sag: 0, sw: 0 } });
    st.course = SPWALK.course.map(o => ({ ...o, x: o.x, y: SPWALK.path(o.x) + o.y, a: o.x, w: (o.x % 7 - 3) * 0.2 })); st.cutAll = st.course.filter(o => o.k === 'c').length;
    let n = 0; const g = (x, y, o) => { const q = Object.assign({ n: n++, x, y, vx: 0, vy: 0, a: 0, sock: false, live: false, off: false, host: null }, o); st.grips.push(q); return q; };
    // 1 the station, its crane
    const s0 = g(250, 520), s1 = g(340, 520); g(452, 486); g(585, 420); g(720, 500); const a1 = g(850, 425, { sock: true, live: true }), b1 = g(960, 545, { sock: true });
    st.crane = { a: SPWALK.crane.a0, u: 0, dir: 0, wait: 0, on: false }; g(0, 0, { host: 'crane', at: 322 }); g(0, 0, { host: 'crane', at: 262 });
    // 2 the hub and its wing
    g(1700, 562); const h1 = g(1835, 486); const a2 = g(1960, 455, { sock: true, live: false }), b2 = g(2076, 568, { sock: true }); st.wing = { u: 0, on: false, t: 0 }; for (let i = 0; i <= 7; i++) g(0, 0, { host: 'wing', at: i ? i / 7 : 0.03 });
    // 3 satellites
    st.sats = SPWALK.sats.map((s, i) => ({ ...s, i, on: i === 0, spin: i === 0 ? s.w : 0 })); g(3125, 545); const sg = st.sats.map((s, i) => { g(0, 0, { host: 'sat', s, at: Math.PI / 2, mid: true }); return [g(0, 0, { host: 'sat', s, at: Math.PI, sock: true, live: i === 0 }), g(0, 0, { host: 'sat', s, at: 0, sock: true, live: i === 0 })]; });
    // 4 the shields
    g(4905, 520); SPWALK.plates.forEach(([x, y], i) => { g(x - 83, y + 6, { shade: i + 1, a: 4.069 }); g(x - 29, y + 78, { shade: i + 1, a: 4.069 }); const nx = SPWALK.plates[i + 1]; if (nx) g((x - 29 + nx[0] - 83) / 2, (y + 78 + nx[1] + 6) / 2, { rock: i }); });
    const a5 = g(6165, 532, { sock: true }), b5 = g(6322, 510, { sock: true, shade: 5 });
    // 6 home: a net to land in, the ring
    for (let i = 0; i < 6; i++) g(15560 + (i >> 1) * 82, 455 + (i % 2) * 110 + (i >> 1) * 14, { net: true }); g(15838, 506); const a6 = g(0, 0, { host: 'ring', at: Math.PI, sock: true, live: true }), b6 = g(0, 0, { host: 'ring', at: 0, sock: true }); st.ring = { a: 0.5, w: 0.35 };
    const C = (a, b, need, name, fire, ck) => { const q = { a, b, need, name, fire, ck, t: 0, done: false }; st.circ.push(q); return q; };
    C(a1, b1, 0.9, 'dusk', () => { st.lit.dusk = 0.01; st.crane.on = true; st.sunTo = 0.06; a2.live = true; });
    C(a2, b2, 0.9, 'hub', () => { st.lit.hub = 0.01; st.wing.on = true; st.sunTo = 0.2; });
    C(sg[0][1], sg[1][0], 0.9, 'sat1', () => { st.sats[1].on = true; sg[1][0].live = sg[1][1].live = true; st.sunTo = 0.28; }, [sg[1][0], sg[1][1]]);
    C(sg[1][1], sg[2][0], 0.9, 'sat2', () => { st.sats[2].on = true; sg[2][0].live = sg[2][1].live = true; st.tug = { t: 0, x: st.sats[2].x, y: st.sats[2].y }; st.sunTo = 0.36; a5.live = true; }, [sg[2][0], sg[2][1]]);
    C(a5, b5, 0.9, 'gun', () => { st.lit.gun = 0.01; this.harpoon(st); });
    C(a6, b6, 2, 'dawn', () => this.dawnUp(st));
    st.ck = [s0, s1]; this.hosts(st, 0); st.H.forEach((h, i) => this.grab(st, h, i ? s1 : s0, true)); st.solids = this.solidList(st);
    // star sparks: arcs that ask for a good swing
    const A = (n2, x0, y0, x1, y1, up) => Pickups.line('spark', n2, x0, y0, x1, y1, up);
    A(3, 480, 380, 640, 340, 30); A(2, 740, 590, 820, 560, 0); A(3, 1130, 400, 1530, 400, 90); A(3, 1720, 450, 1860, 380, 20); A(4, 2240, 420, 2600, 420, 26); A(4, 2620, 690, 2980, 690, -26); for (const s of SPWALK.sats) A(3, s.x - 90, s.y - 150, s.x + 90, s.y - 150, 34); A(2, 3410, 700, 3520, 720, 0); A(5, 4080, 340, 4620, 340, 24); A(4, 4100, 650, 4600, 650, -16); A(2, 5164, 620, 5210, 640, 0); A(2, 5490, 410, 5530, 400, 0); A(2, 5830, 640, 5880, 650, 0); A(3, 15560, 380, 15760, 380, 20); A(4, 15930, 380, 16190, 380, 40);
    this.dress(st);
  },

  dress(st) {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'sw' + key, paint, o), art = SPWALKart, post = (x, y, foot) => { const l = Math.round(foot - y); P('back', x, y, [-18, -8, 18, l + 14], 'post' + l, c => art.post(c, l)); };
    P('back', 70, 556, [-320, -110, 1040, 300], 'dusk', art.dusk); for (const g of st.grips) if (!g.host && !g.net && g.rock === undefined && !g.shade && g.x > 420 && g.x < 1000) post(g.x, g.y + 6, g.x < 470 ? 556 : 632);
    P('back', SPWALK.crane.x, SPWALK.crane.y, [-280, -160, 70, 60], 'craneB', art.craneBase);
    P('back', 1650, 620, [-210, -110, 512, 260], 'hub', art.hub); post(1700, 568, 624); post(1835, 492, 588); post(1960, 461, 652); post(2076, 574, 672);
    for (const [x, y, k, s] of [[3125, 560, 6, 26], [4905, 540, 7, 30], [6165, 552, 3, 34]]) P('mid', x, y + s * 0.6, [-s * 1.2, -s * 1.2, s * 1.2, s * 1.2], 'rk' + k + s, c => SPACE.rock(c, s, k));
    for (const g of st.grips) if (g.rock !== undefined) P('mid', g.x, g.y + 22, [-32, -32, 32, 32], 'rkm' + g.rock, c => SPACE.rock(c, 25, 20 + g.rock));
    // the old ship the shields broke off
    P('back', 5230, 800, [-250, -130, 250, 130], 'wr1', c => { c.rotate(-0.16); SPACE.truss(c, -220, 0, 220, 0, 46); SPACE.plate(c, 330, 150, 6, '#8d877b'); for (const x of [-90, 0, 90]) SPACE.window(c, x, -30, 17, false); }); P('back', 5820, 260, [-190, -110, 190, 110], 'wr2', c => { c.rotate(0.3); SPACE.plate(c, 230, 110, 11, '#8a8a86'); SPACE.window(c, -20, -22, 14, false); }); P('back', 5570, 740, [-90, -80, 90, 80], 'wr3', c => { c.rotate(0.9); SPACE.hull(c, -60, -40, 120, 80, { r: 24, seam: 40, col: '#8d877b' }); }); P('back', 4700, 760, [-110, -80, 110, 80], 'wr4', c => { c.rotate(-0.5); SPACE.truss(c, -92, 0, 92, 0, 14); for (let i = 0; i < 3; i++) SPACE.cell(c, -80 + i * 54, -34, 48, 70, i, false); });
    P('back', SPWALK.gun.x, SPWALK.gun.y, [-270, -40, 220, 110], 'gun', art.gun); post(6322, 516, 612); P('back', SPWALK.ring.x, SPWALK.ring.y, [-110, -400, 810, 340], 'dawn', art.dawn); P('mid', SPWALK.ring.x, SPWALK.ring.y, [-570, -150, -50, 200], 'bridge', art.bridge);
    // the cables, dead or with power in them
    art.WIRES.forEach(([k, src, p], i) => { const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), box = [-8, -8, Math.max(...X) - x0 + 8, Math.max(...Y) - y0 + 8]; P('mid', x0, y0, box, 'wire' + i, null, { live: true, paint: (c, t) => { const on = src || st.circ[k].done, pic = on => SPWALKu.sp('wire' + i + (on ? 1 : 0), box[2] + 8, box[3] + 8, 8, 8, q => { q.translate(-x0, -y0); art.wire(q, p, on); }); if (Quill.scouting) pic(1); blitSprite(pic(on), 0, 0); if (on) for (let n = 0; n < 2; n++) { const [x, y] = SPWALKu.along(p, (t * 0.35 + n * 0.5) % 1); c.fillStyle = 'rgba(244,255,240,0.9)'; circleOn(c, x - x0, y - y0, 2.6); c.fill(); } } }); });
    // left-behind things that drift past
    const R = Brush.rng(9); [[520, 300, 'glove'], [1150, 560, 'tool'], [2350, 360, 'mug'], [3400, 360, 'book'], [4350, 520, 'tool'], [15820, 330, 'mug']].forEach(([x, y, k], i) => P('back', x, y, [-26, -26, 26, 26], k, null, { live: true, paint: (c, t) => { c.translate(Math.sin(t * 0.3 + i) * 16, Math.cos(t * 0.24 + i * 2) * 12); c.rotate(t * 0.25 + i); blitSprite(SPWALKu.sp(k, 52, 52, 26, 26, q => art[k](q)), 0, 0); } }));
    for (let i = 0; i < 46; i++) { const x = R(2700, 6300), y = R(120, 980), s = R(5, 20); if (Math.abs(y - 520) < 190) continue; P('back', x, y, [-s * 1.2, -s * 1.2, s * 1.2, s * 1.2], 'deb' + i % 9, null, { live: true, paint: (c, t) => { const sp = SPWALKu.sp('deb' + i % 9, 50, 50, 25, 25, q => (i % 9 < 6 ? SPACE.rock(q, 20, i % 9 + 30) : SPACE.cell(q, -18, -11, 36, 22, i % 9, false))); c.scale(s / 20, s / 20); c.rotate(t * (0.1 + i % 5 * 0.06) + i); blitSprite(sp, 0, 0); } }); }
  },
  // (the shields stop stones, not people: they float past in front, or the tether would hold them on the wrong side)
  solidList(st) { return [{ x: 70, y: 560, w: 400, h: 124 }, { x: 1650, y: 624, w: 260, h: 118 }, ...st.sats.map(s => ({ s, r: 36 })), { x: SPWALK.gun.x - 110, y: SPWALK.gun.y, w: 220, h: 100 }]; },

  // ---------- holding on
  grab(st, h, g, auto) { h.g = g; h.auto = !!auto; h.stun = 0; h.adrift = 0; if (!auto) { Sfx.play('swHold'); FX.sparks(g.x, g.y, 5, '#fff2c0', null, 0, 160); } },
  letGo(st, h, push = 150) { const g = h.g; if (!g) return; h.g = null; h.auto = false; h.last = g; h.cd = 0.35; h.vx = g.vx + h.inX * push; h.vy = g.vy + h.inY * push; Sfx.play('swGo'); },
  free: h => !h.g,
  near(st, h) { let b = null, bd = SPWALK.reach; for (const g of st.grips) { if (g.off || g === h.last && h.cd > 0 || g === st.H[1 - h.id].g) continue; const d = SPWALKu.d(h, g); if (d < bd) { bd = d; b = g; } } return b; },

  // ---------- the way on (the rings on the handles show it, and the computer partner follows it)
  // past the socket the power has to go through next, or on the far arm of its satellite, where the tether never reaches
  // the live one: come back first
  past(c, g) { if (!c) return false; const L = SPWALK.TL - 7, d = SPWALKu.d; if (!this.same(g, c.b)) return g.n > c.b.n && !(c.b.s && g.s === c.b.s); return !!(c.b.s && c.a.s) && d(g, c.a.s) > L + d(c.a, c.a.s); },
  // who is further on: the one with the smaller number goes next
  rank(st, g) { const c = st.circ.find(q => !q.done); return this.past(c, g) ? -1 : (c && this.same(g, c.b) ? 1e6 : c && c.a.live && this.same(g, c.a) ? 1e5 : 0) + g.n; },
  // the best handle for somebody whose friend holds `g`: the furthest one along the way that the tether reaches
  next(st, g) {
    const c = st.circ.find(q => !q.done), L = SPWALK.TL - 7, d = SPWALKu.d, top = c ? c.b.n + (c.b.s ? 1 : 0) : 1e9, wait = st.hail > SPWALK.hail.warn - 1.2; let b = null;
    for (const q of st.grips) { const mate = q.host && q.host === g.host && (g.host === 'crane' || (g.s && g.s === q.s)); if (q.off || q === g || (q.n <= g.n && !mate) || q.n > top || this.past(c, q) || d(q, g) > L) continue; if (q.x > 4900 && q.x < 6400 && !q.shade && wait && st.circ[2].done && !st.circ[4].done) continue; if (!b || q.n > b.n) b = q; }
    if (c && this.same(g, c.b)) { b = null; for (const w of st.grips) if (this.same(w, c.a) && d(w, g) < L + 6 && (!b || d(w, g) < d(b, g))) b = w; }
    return b;
  },
  // both hold on: whose turn is it to let go? The one further back; if there is nothing for them, the one in front
  turn(st) {
    const [a, b] = st.H.map(h => h.g), c = st.circ.find(q => !q.done); if (!a || !b || c && this.closed(c, a, b)) return -1; const lo = this.rank(st, a) < this.rank(st, b) ? 0 : 1;
    for (const i of [lo, 1 - lo]) { const own = st.H[i].g, t = this.next(st, st.H[1 - i].g); if (t && t !== own && (i === lo || t.n > own.n)) return i; } return lo;
  },
  // a ring on the handle that somebody could go to now
  guide(st, dt) {
    const who = this.turn(st); for (const h of st.H) { const o = st.H[1 - h.id], m = h.mark || (h.mark = { g: null, k: 0 }), rides = h.g && o.g && h.g.host && h.g.host === o.g.host && (st.crane.dir || h.g.host === 'crane' && st.crane.u < 1 || h.g.host === 'wing' && st.wing.u < 1 || st.tug && st.tug.t < 1); let t = null; if (st.phase === 'walk' && !st.tow && o.g && !rides && (!h.g || who === h.id)) t = this.next(st, o.g); if (t === h.g) t = null; if (t !== m.g) { m.k = Math.max(0, m.k - dt * 5); if (m.k <= 0) m.g = t; } else m.k = t ? Math.min(1, m.k + dt * (h.g ? 1.2 : 4)) : 0; }
  },
  rings(st) {
    for (const h of st.H) { const m = h.mark; if (!m || !m.g || m.k <= 0 || m.g.sock || !Cam.see(m.g.x, m.g.y, 60)) continue; const t = G.clock, r = 23 + Math.sin(t * 4) * 2, g = Quill.raw(ctx), col = h.id ? '#f0a860' : '#a9d8e6'; for (let i = 0; i < 3; i++) { const q = [], a = i * 2.094 - t * 0.8; for (let k = 0; k <= 6; k++) q.push(m.g.x + Math.cos(a + k * 0.21) * r, m.g.y + Math.sin(a + k * 0.21) * r); ctx.globalAlpha = 0.75 * m.k; Quill.line(g, q, 4.4, SPACE.INK, { a: 0.3, b: 0.3, wob: 0.1 }); ctx.globalAlpha = m.k; Quill.line(g, q, 2.4, col, { a: 0.3, b: 0.3, wob: 0.1 }); } ctx.globalAlpha = 1; Lumen.lamp(m.g.x, m.g.y, 60, col, 0.3 * m.k); }
  },

  // where the handles are now (on the crane, the wing, the satellites, the ring)
  hosts(st, dt) {
    const c = SPWALK.crane, w = SPWALK.wing;
    for (const g of st.grips) {
      if (!g.host) continue; const ox = g.x, oy = g.y; if (g.host === 'crane') { g.x = c.x + Math.cos(st.crane.a) * g.at; g.y = c.y + Math.sin(st.crane.a) * g.at; g.off = !st.crane.on; g.a = st.crane.a + Math.PI / 2; }
      else if (g.host === 'wing') { g.x = w.x + 26 + g.at * (w.n * w.seg * st.wing.u); g.y = w.y + 74 + Math.sin(g.x / 160 + st.wing.t) * 5; g.a = Math.PI; g.off = !st.wing.on || (st.wing.u < 0.98 && g.at < 1); }
      else if (g.host === 'sat') { const s = g.s, r = g.mid ? 56 : SPWALK.arm + (s.kind === 1 ? 4 : 0), a = s.a + g.at; g.x = s.x + Math.cos(a) * r; g.y = s.y + Math.sin(a) * r; g.a = a + Math.PI / 2; }
      else if (g.host === 'ring') { const a = st.ring.a + g.at; g.x = SPWALK.ring.x + Math.cos(a) * SPWALK.ring.r; g.y = SPWALK.ring.y + Math.sin(a) * SPWALK.ring.r; g.a = a + Math.PI / 2; }
      if (dt) { g.vx = (g.x - ox) / dt; g.vy = (g.y - oy) / dt; }
    }
  },
  machines(st, dt) {
    const H = st.H, both = k => H.every(h => h.g && h.g.host === k), any = k => H.some(h => h.g && h.g.host === k), taut = H[0].g && H[1].g && SPWALKu.d(H[0], H[1]) > SPWALK.TL - 3;
    // the crane swings over when somebody holds it, and comes back for the next
    const c = st.crane, C = SPWALK.crane; if (c.on) { if (c.dir) { c.u = clamp(c.u + c.dir * dt / C.secs, 0, 1); if (Math.random() < dt * 5) Sfx.play('swMotor'); if (c.u >= 1 || c.u <= 0) { c.dir = 0; c.wait = 0; } } else { c.wait += dt; const all = both('crane'); if (c.u <= 0 && (all ? c.wait > 0.25 : any('crane') && c.wait > 1 && H.some(h => !h.g && h.x < 1300 && SPWALKu.d(h, H[1 - h.id]) < SPWALK.TL + 5 && c.wait > 3.5))) c.dir = 1; if (c.u <= 0 && !any('crane')) c.wait = 0; if (c.u >= 1 && !any('crane') && Math.min(...H.map(h => h.x)) < 1300 && c.wait > 1) c.dir = -1; } const e = c.u * c.u * (3 - 2 * c.u); c.a = C.a0 + (C.a1 - C.a0) * e; }
    const w = st.wing; w.t += dt; if (w.on && w.u < 1) { w.wait = (w.wait || 0) + dt; if (w.wait > 1.3) { const was = Math.floor(w.u * 14); w.u = Math.min(1, w.u + dt / SPWALK.wing.secs); if (Math.floor(w.u * 14) !== was) { Sfx.play('swMotor'); FX.glint(SPWALK.wing.x + w.u * 900, SPWALK.wing.y, '#fff2c0', 12); } if (w.u >= 1) { fxShake(0.15); Sfx.play('stomp'); FX.ring(SPWALK.wing.x + 900, SPWALK.wing.y, 90, '#bfe6ff', 6, 0.5); st.lit.wing = 0.01; } } }
    // satellites turn; hold one by an arm and it points that arm at its sleeping friend. A tight tether holds them still
    for (const s of st.sats) {
      const held = taut && H.some(h => h.g.s === s), n = st.sats[s.i + 1], arm = H.find(h => h.g && h.g.s === s && h.g.sock); if (s.on && n && arm && !(n.on && H.some(h => h.g && h.g.s === n || h.x > n.x))) { // (it holds the arm out until one of them is over there)
        const d = Math.atan2(n.y - s.y, n.x - s.x) - s.a - arm.g.at, e = Math.atan2(Math.sin(d), Math.cos(d)); s.spin = approach(s.spin, held && Math.abs(e) > 1.2 ? 0 : clamp(e * 3, -1.15, 1.15), dt * 4); if (Math.random() < dt * 3 && Math.abs(e) > 0.1) Sfx.play('swMotor'); }
      else s.spin = approach(s.spin, s.on && !held ? s.w : 0, dt * (held ? 9 : 0.7)); s.a += s.spin * dt;
    }
    if (st.tug && st.tug.t < 1) { const q = st.tug, s = st.sats[2]; const ok = H.every(h => h.g && h.g.s === s); if (!q.go) { q.t0 = (q.t0 || 0) + dt; if (ok && q.t0 > 0.8) { q.go = true; Sfx.play('swWhoosh'); fxShake(0.2); HUD.chapter('Hop a tug', 'Hold on tight, swing for the sparks'); } } else { q.t = Math.min(1, q.t + dt / SPWALK.tug.secs); const e = q.t < 0.5 ? 2 * q.t * q.t : 1 - 2 * (1 - q.t) * (1 - q.t); s.x = q.x + (SPWALK.tug.x1 - q.x) * e; s.y = q.y + (SPWALK.tug.y1 - q.y) * e + Math.sin(e * 9) * 26; if (Math.random() < dt * 22) SPACE.waft({ x: s.x - 112, y: s.y + (Math.random() < 0.5 ? -43 : 43), vx: -90 - Math.random() * 60, vy: (Math.random() - 0.5) * 20, life: 1, size: 9, grow: 13, grav: 0, thin: 0.8 }); if (q.t >= 1) { Sfx.play('close'); st.ck = st.grips.filter(g => g.s === s && g.sock); } } }
    const r = st.ring; if (st.phase === 'dawn') r.w = Math.min(1.1, r.w + dt * 0.3); if (!(taut && any('ring')) || st.phase === 'dawn') r.a += r.w * dt;
  },
  // is this handle that end of the circuit? (either arm of a satellite will do)
  same: (g, x) => !!g && g.sock && (g === x || (!!g.s && g.s === x.s)),
  closed(c, g, k) { return (this.same(g, c.a) && this.same(k, c.b)) || (this.same(k, c.a) && this.same(g, c.b)); },
  circuits(st, dt) {
    const H = st.H, c = st.circ.find(q => !q.done); st.zap = Math.max(0, (st.zap || 0) - dt * 3); if (!c) return; const g = [H[0].g, H[1].g], ok = c.a.live && this.closed(c, g[0], g[1]), b = this.same(g[0], c.b) ? g[0] : g[1], a = b === g[0] ? g[1] : g[0];
    if (!ok) { c.t = Math.max(0, c.t - dt * 2); return; } const was = c.t; c.t += dt; st.zap = 1; if (Math.floor(c.t * 9) !== Math.floor(was * 9)) { Sfx.play('swZap'); FX.sparks(b.x, b.y, 4, '#d6efe6', null, 0, 240); FX.sparks(a.x, a.y, 2, '#d6efe6', null, 0, 200); }
    if (c.t >= c.need) { c.done = true; c.b.live = true; st.ck = c.ck || [c.a, c.b]; Sfx.play('swPower'); hitStop(0.06); fxShake(0.25); Cam.punch(0.05); Lumen.flash('#e6f2e4', 0.35); FX.ring(c.b.x, c.b.y, 90, '#bfe9d6', 7, 0.5); FX.word(['Power!', 'Power!', 'Good morning!', 'Good morning!', 'Fire!', 'DAWN!'][st.circ.indexOf(c)], c.b.x, c.b.y - 40, '#bfe9d6', 28); c.fire(); }
  },

  // ---------- the meteors
  shaded(st, h) { if (h.x < 4900 || h.x > 6420) return true; for (const [x, y] of SPWALK.plates) { const dx = h.x - x, dy = h.y - y, al = dx * SPWALK.dir[0] + dy * SPWALK.dir[1], ac = dx * 0.6 + dy * 0.8; if (al > -14 && al < 330 && Math.abs(ac) < 94) return true; } return h.x > 6215; },
  hailStep(st, dt) {
    // (both behind shields: the tow robot brings them back to here from now on)
    { const [p, q] = st.H, n = p.g && q.g && Math.min(p.g.shade || 0, q.g.shade || 0); if (n && n < 5 && !st.circ[4].done && !(st.ck[0].shade >= n)) { st.ck = st.grips.filter(g => g.shade === n); for (const g of st.ck) FX.glint(g.x, g.y, '#bfe9d6'); Sfx.play('swHold'); } }
    const H = st.H, in4 = H.some(h => h.x > 4880) && H.every(h => h.x < 6420) && st.phase === 'walk' && !st.circ[4].done; if (!in4) { st.hail = 0; st.met.length = 0; return; } const S = SPWALK.hail, was = st.hail; st.hail += dt / (st.hail < S.warn ? 1 + 0.2 * Math.min(5, st.showers || 0) : 1); // (a crew that has been here for a while gets longer breaks)
    if (was < S.warn && st.hail >= S.warn) { Sfx.play('swSiren'); if (!st.told.hail) { st.told.hail = true; HUD.say('Meteors! Get behind a shield and hold on.', 4); } }
    if (st.hail >= S.per) { st.hail = 0; st.showers = (st.showers || 0) + 1; } const on = st.hail > S.on && st.hail < S.per - 0.3;
    if (on && Math.random() < dt * 34) { const V = Cam.view(), u = Math.random(); let x = V.x + V.w * (0.15 + u * 1.3), y = V.y - 60; st.met.push({ x, y, v: 900 + Math.random() * 260, r: 5 + Math.random() * 9, t: 0 }); }
    if (on) { fxShake(0.05); if (Math.random() < dt * 9) Sfx.play('swHail'); for (const h of H) { if (this.shaded(st, h) || h.stun > 0) { h.open = 0; continue; } h.open = (h.open || 0) + dt; if (h.open > 0.3) { h.open = -1.2; st.met.push({ x: h.x + 0.8 * 420, y: h.y - 0.6 * 420, v: 1100, r: 12, t: 0, at: h }); } } }
    for (const m of st.met) { m.t += dt; if (m.at) { m.x += (m.at.x + 0.8 * Math.max(0, 420 - m.t * 1100) - m.x) * Math.min(1, dt * 30); m.y += (m.at.y - 0.6 * Math.max(0, 420 - m.t * 1100) - m.y) * Math.min(1, dt * 30); if (m.t > 0.38) { m.dead = true; this.knock(st, m.at, -260, 190, 'Bonk!'); FX.shards(m.x, m.y, 10, ['#8a7f7a', '#ffb060', '#c9b8ae'], 320); } continue; } m.x += SPWALK.dir[0] * m.v * dt; m.y += SPWALK.dir[1] * m.v * dt;
      for (const [px, py] of SPWALK.plates) { const dx = m.x - px, dy = m.y - py, al = dx * SPWALK.dir[0] + dy * SPWALK.dir[1], ac = dx * 0.6 + dy * 0.8; if (al > -34 && al < 10 && Math.abs(ac) < 98) { m.dead = true; FX.sparks(m.x, m.y, 7, '#ffcf8a', -0.64, 0.9, 340); FX.shards(m.x, m.y, 3, ['#8a7f7a', '#c9b8ae'], 220); } } if (m.y > 1100 || m.t > 2.4) m.dead = true; }
    st.met = st.met.filter(m => !m.dead);
  },
  knock(st, h, vx, vy, word) { if (h.stun > 0) return; h.g = null; h.stun = 0.85; h.vx += vx; h.vy += vy; h.va = (Math.random() < 0.5 ? -1 : 1) * 9; h.cd = 0; h.last = null; st.bonks++; Sfx.play('swBonk'); fxShake(0.25); FX.hit(h.x, h.y, { k: 0.9 }); FX.word(word, h.x, h.y - 26, '#ffffff', 24); },

  // ---------- the comet
  harpoon(st) { st.phase = 'shoot'; st.sh = { t: 0, x: 6420, y: 560, cx: 5500, cy: 330 }; Sfx.play('swWhoosh'); st.H.forEach(h => (h.auto = true)); st.sunTo = 0.5; HUD.chapter('Comet!', 'Hold on. Here it comes'); Cam.lead = { x: 6700, y: 420 }; },
  shootStep(st, dt) {
    const s = st.sh, H = st.H; s.t += dt; const u = clamp(s.t / 2.3, 0, 1), cx = 5400 + u * 1160, cy = 250 + u * 230; s.cx = cx; s.cy = cy;
    if (s.t > 1.35 && !s.fired) { s.fired = true; Sfx.play('swShoot'); fxShake(0.35); FX.sparks(6440, 560, 26, '#ffd98a', -0.4, 0.6, 460); if (!G.manual && !reduceMotion) G.slow = 0.4; } if (s.fired) { const k = clamp((s.t - 1.35) / 0.55, 0, 1); s.x = 6440 + (cx - 6440) * k; s.y = 560 + (cy - 560) * k; if (k >= 1 && !s.hit) { s.hit = true; Sfx.play('stomp'); FX.word('GOT IT!', cx, cy - 90, '#bfe9d6', 34); FX.hit(cx, cy, { k: 1.4, col: '#d6ecea' }); hitStop(0.08); } }
    if (s.t >= 2.3) { G.slow = 1; st.phase = 'comet'; st.comet = { x: 6560, y: 480, v: 240, t: 0 }; fxShake(0.5); Sfx.play('swWhoosh'); H.forEach((h, i) => { h.g = null; h.auto = false; h.rx = h.x - 6560; h.ry = h.y - 480; h.vx = h.vy = 0; h.stun = 0; h.i = i; }); HUD.chapter('Hold the line!', 'Apart to sweep up crystals, together for the rocks'); Cam.cfg.pad = [250, 150]; }
  },
  cometStep(st, dt) {
    const c = st.comet, H = st.H, A = SPWALK.comet; c.t += dt; c.v = approach(c.v, A.v, dt * 160); c.x += c.v * dt; c.y += (SPWALK.path(c.x) - c.y) * Math.min(1, dt * 3); SPACE.sun = Math.max(SPACE.sun, 0.5); st.sunTo = 0.5 + 0.16 * clamp((c.x - A.x0) / (A.x1 - A.x0), 0, 1);
    for (const h of H) {
      h.stun -= dt; const k = h.stun > 0 ? 0 : 1; h.vx += (h.inX * 1500 * k - h.vx * 4.6 + (-150 - h.rx) * (h.inX ? 0.4 : 3.4)) * dt; h.vy += (h.inY * 1700 * k - h.vy * 4.6 + ((h.id ? 62 : -62) - h.ry) * (h.inY ? 0 : 3.4)) * dt; h.rx += h.vx * dt; h.ry += h.vy * dt; h.rx = clamp(h.rx, -330, 150); h.ry = clamp(h.ry, -215, 215);
      const d = Math.hypot(h.rx, h.ry), m = A.r + 18; if (d < m) { h.rx *= m / d; h.ry *= m / d; } h.x = c.x + h.rx; h.y = c.y + h.ry; h.a += (clamp(h.vx / 700, -0.5, 0.5) + 0.5 - h.a) * Math.min(1, dt * 8) + (h.stun > 0 ? dt * 14 : 0); h.fuel = 1;
    }
    this.cord(st, 236, true); for (const h of H) { h.rx = h.x - c.x; h.ry = h.y - c.y; }
    for (const o of st.course) {
      if (o.dead || Math.abs(o.x - c.x) > 700) continue; if (o.k === 'c') { if (o.x > c.x + 200) continue; const [p, q] = H, dx = q.x - p.x, dy = q.y - p.y, l2 = dx * dx + dy * dy || 1, u = clamp(((o.x - p.x) * dx + (o.y - p.y) * dy) / l2, 0, 1), d = Math.hypot(p.x + dx * u - o.x, p.y + dy * u - o.y); if (d < 22) { o.dead = true; st.cut++; st.zap = 1; FX.shards(o.x, o.y, 6, ['#c4e6e4', '#8fc0cf', '#f6faf0'], 260); FX.glint(o.x, o.y, '#d6efe6', 13); if (st.cut % 2) Sfx.play('collect'); else Sfx.play('swZap'); } continue; }
      const cd = Math.hypot(o.x - c.x, o.y - c.y); if (cd < o.r + A.r - 4) { o.dead = true; fxShake(0.3); Sfx.play('stomp'); FX.shards(o.x, o.y, 20, o.k === 'i' ? ['#c4e6e4', '#8fc0cf', '#f6faf0'] : ['#8f8a94', '#c4bfca', '#5a5668'], 460); FX.ring(o.x, o.y, 80, '#ffffff', 6, 0.35); if (o.k === 'i') FX.word('CRUNCH!', o.x, o.y - 50, '#d6ecea', 26); continue; }
      for (const h of H) if (h.stun <= 0 && Math.hypot(o.x - h.x, o.y - h.y) < o.r + 12) { o.dead = true; this.knock(st, h, -300, (h.y < o.y ? -1 : 1) * 260, 'Bonk!'); FX.shards(o.x, o.y, 16, ['#8f8a94', '#c4bfca', '#5a5668'], 380); }
    }
    if (Math.random() < dt * 60) fxAdd({ kind: 'soft', x: c.x - 40 + Math.random() * 20, y: c.y + (Math.random() - 0.5) * 90, vx: c.v * 0.3 - 200 * Math.random(), vy: (Math.random() - 0.5) * 60, life: 0.9, size: 2 + Math.random() * 4, col: Math.random() < 0.5 ? 'rgba(190,242,255,0.8)' : 'rgba(255,255,255,0.8)', grav: 0 });
    if (Math.floor(c.t * 1.4) !== Math.floor((c.t - dt) * 1.4)) Sfx.play('swWhoosh'); Cam.lead = { x: c.x + 420, y: c.y };
    if (c.x >= A.x1) { st.phase = 'walk'; st.home = true; Cam.lead = null; Cam.cfg.pad = [230, 170]; st.gone = { x: c.x, y: c.y, t: 0 }; if (!G.manual && !reduceMotion) { G.slow = 0.35; st.slowT = 0.7; } Sfx.play('swGo'); FX.word('LET GO!', c.x - 40, c.y + 130, '#ffd98a', 38); H.forEach(h => { h.vx = 300; h.vy = clamp((510 - h.y) * 0.9, -120, 120); h.stun = 0; h.fuel = 1; h.auto = false; }); st.ck = st.grips.filter(g => g.net).slice(0, 2); HUD.chapter('Dawn Station', 'Catch the net, then wake her up'); }
  },
  dawnUp(st) { st.phase = 'dawn'; st.end = 0; st.lit.dawn = 0.01; st.sunTo = 1; st.H.forEach(h => (h.auto = true)); HUD.chapter('Good morning!', 'Both stations are awake'); Cam.show(SPWALK.ring.x - 560, 110, 1120, 760, 9); },

  // ---------- the tether: never longer than it is
  cord(st, L, soft) {
    const [a, b] = st.H, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; st.taut = d > L - 2; if (d <= L) return; const nx = dx / d, ny = dy / d, ma = a.g ? 0 : 1, mb = b.g ? 0 : 1, s = ma + mb; if (!s) return; const e = d - L; a.x += nx * e * ma / s; a.y += ny * e * ma / s; b.x -= nx * e * mb / s; b.y -= ny * e * mb / s;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rel > 0) { const j = rel * (soft ? 0.7 : 1.04); a.vx += nx * j * ma / s; a.vy += ny * j * ma / s; b.vx -= nx * j * mb / s; b.vy -= ny * j * mb / s; if (rel > 150 && !soft) { st.rope.sw = 1; Sfx.play('swGo'); } }
  },
  walkStep(st, dt) {
    const H = st.H;
    for (const h of H) {
      const o = H[1 - h.id], p = G.players[h.id]; h.cd -= dt; h.stun -= dt; h.jt -= dt; h.jet = 0;
      if (h.g) { h.fuel = Math.min(1, h.fuel + dt * 2.4); h.vx = h.g.vx; h.vy = h.g.vy; h.va = 0; if (h.auto) { if (p.input.act && h.press) h.auto = false; } else if (!p.input.act) this.letGo(st, h); if (h.g) continue; }
      // floating: the friend who holds on swings you, your jets help
      const k = h.stun > 0 ? 0 : 1; if (o.g) { const u = (a, b) => (a * b < 0 ? 0.3 : 1) * 620 * dt; h.fuel = Math.min(1, h.fuel + dt * 0.7); h.vx += o.inX * u(o.inX, h.inX); h.vy += o.inY * u(o.inY, h.inY); } // (whoever flies has the last word on where to)
      if (k && (h.inX || h.inY) && h.fuel > 0) { h.fuel = Math.max(0, h.fuel - dt / 1.5); h.vx += h.inX * 440 * dt; h.vy += h.inY * 440 * dt; h.jet = 1; if (h.jt <= 0) { h.jt = 0.09; Sfx.play('swJet'); fxAdd({ kind: 'soft', x: h.x - h.inX * 14, y: h.y - h.inY * 14, vx: h.vx - h.inX * 170, vy: h.vy - h.inY * 170, life: 0.34, size: 4, grow: 9, col: 'rgba(214,238,255,0.6)', grav: 0 }); } }
      const pushed = h.inX || h.inY || (o.g && (o.inX || o.inY)), drag = Math.exp(-dt * (o.g ? (pushed ? 0.5 : 1.1) : 0.9)); h.vx *= drag; h.vy *= drag; const v = Math.hypot(h.vx, h.vy), M = 380; if (v > M) { h.vx *= M / v; h.vy *= M / v; } h.x += h.vx * dt; h.y += h.vy * dt;
      h.va *= Math.exp(-dt * 1.5); h.a += h.va * dt; if (h.stun <= 0) h.a += (clamp(h.vx / 420, -0.7, 0.7) - Math.atan2(Math.sin(h.a), Math.cos(h.a))) * Math.min(1, dt * 2.6);
      if (h.y < SPWALK.y0) { h.y = SPWALK.y0; h.vy = Math.abs(h.vy) * 0.5; } if (h.y > SPWALK.y1) { h.y = SPWALK.y1; h.vy = -Math.abs(h.vy) * 0.5; } if (h.x < 40) { h.x = 40; h.vx = 60; } this.bump(st, h);
      if (p.input.act && h.stun <= 0) { const g = this.near(st, h); if (g) this.grab(st, h, g); }
    }
    // both hold on and the tether is out of rope (one of them on something that moves off): the other comes along
    if (H[0].g && H[1].g && SPWALKu.d(H[0].g, H[1].g) > SPWALK.TL + 16) { const k = Math.hypot(H[0].g.vx, H[0].g.vy) > Math.hypot(H[1].g.vx, H[1].g.vy) ? 1 : 0, h = H[k]; if (Math.hypot(H[1 - k].g.vx, H[1 - k].g.vy) > 30 || !h.auto) { this.letGo(st, h, 0); h.cd = 0.8; h.va = 3; FX.word('Whoa!', h.x, h.y - 26, '#ffffff', 20); } }
    this.cord(st, SPWALK.TL); for (const h of H) if (h.g) this.hangAt(st, h);
    // both adrift with empty tanks (or far off): the tow robot brings them back
    const lost = H.every(h => !h.g) && H.every(h => h.fuel <= 0.02 || h.x > this.limit(st)); st.adrift = lost ? (st.adrift || 0) + dt : 0; if (st.adrift > 1.1 || H.some(h => h.x > this.limit(st) + 260)) this.towHome(st);
  },
  // how far power has been brought: nothing to hold on to past this
  limit(st) { const c = st.circ, d = i => c[i].done; return !d(0) ? 1200 : !d(1) ? 2300 : !d(3) ? 4200 : !d(4) ? 6600 : 16400; },
  hangAt(st, h) { const g = h.g, o = st.H[1 - h.id], t = Math.atan2(o.y - g.y, o.x - g.x); if (h.ha === undefined || isNaN(h.ha)) h.ha = t; h.ha += Math.atan2(Math.sin(t - h.ha), Math.cos(t - h.ha)) * 0.06; h.x = g.x + Math.cos(h.ha) * 17; h.y = g.y + Math.sin(h.ha) * 17; h.a += Math.atan2(Math.sin(h.ha - Math.PI / 2 - h.a), Math.cos(h.ha - Math.PI / 2 - h.a)) * 0.12; },
  bump(st, h) {
    const hit = (nx, ny, e) => { h.x += nx * e; h.y += ny * e; const v = h.vx * nx + h.vy * ny; if (v < 0) { h.vx -= nx * v * 1.55; h.vy -= ny * v * 1.55; if (v < -90) { Sfx.play('bump'); h.va += (Math.random() - 0.5) * 5; } } };
    for (const s of st.solids) {
      if (s.s) { const dx = h.x - s.s.x, dy = h.y - s.s.y, d = Math.hypot(dx, dy) || 1; if (d < s.r + 13) hit(dx / d, dy / d, s.r + 13 - d); }
      else { const qx = clamp(h.x, s.x, s.x + s.w), qy = clamp(h.y, s.y, s.y + s.h), dx = h.x - qx, dy = h.y - qy, d = Math.hypot(dx, dy); if (d < 13) { if (d > 0.01) hit(dx / d, dy / d, 13 - d); else hit(0, -1, 13 + h.y - s.y); } }
    }
  },
  towHome(st) { if (st.tow) return; st.tows++; st.adrift = 0; st.tow = { t: 0, from: st.H.map(h => [h.x, h.y]) }; Sfx.play('swTow'); FX.word('Tow!', st.H[0].x, st.H[0].y - 40, '#ffd06a', 26); st.H.forEach(h => { h.g = null; h.stun = 0; }); },
  towStep(st, dt) { const w = st.tow, u = Math.min(1, w.t += dt / 1.3), e = u * u * (3 - 2 * u); st.H.forEach((h, i) => { const g = st.ck[i]; h.x = w.from[i][0] + (g.x - w.from[i][0]) * e; h.y = w.from[i][1] + (g.y + 16 - w.from[i][1]) * e - Math.sin(u * 3.14) * 60; h.vx = h.vy = 0; h.a *= 0.9; if (u >= 1) { this.grab(st, h, g, true); h.fuel = 1; h.x = g.x; h.y = g.y + 16; } }); if (u >= 1) st.tow = null; },

  step(dt) {
    const st = G.mst, H = st.H, ps = G.players; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    for (const h of H) { const p = ps[h.id], i = p.input; h.press = p.pendingAct || (i.act && !h.was); h.was = i.act; h.inX = (i.right ? 1 : 0) - (i.left ? 1 : 0); h.inY = (i.down ? 1 : 0) - (i.jump ? 1 : 0); if (h.inX && h.inY) { h.inX *= 0.707; h.inY *= 0.707; } p.pendingAct = p.pendingJump = false; p.jumpBuf = 0; }
    this.machines(st, dt); this.hosts(st, dt);
    if (st.tow) this.towStep(st, dt); else if (st.phase === 'comet') this.cometStep(st, dt); else { this.walkStep(st, dt); if (st.phase === 'shoot') this.shootStep(st, dt); }
    this.guide(st, dt); this.circuits(st, dt); this.hailStep(st, dt); if (st.gone) { st.gone.t += dt; st.gone.x += 420 * dt; st.gone.y -= (60 + st.gone.t * 130) * dt; if (st.gone.t > 6) st.gone = null; }
    for (const k in st.lit) st.lit[k] = Math.min(1, st.lit[k] + dt * 0.8); SPACE.sun = approach(SPACE.sun, st.sunTo, dt * (st.phase === 'dawn' ? 0.22 : 0.05)); if (Math.abs((st.dayAt || 0) - SPACE.sun) > 0.02) { st.dayAt = SPACE.sun; Lumen.look({ day: 0.8 + 0.24 * SPACE.sun, dayCol: Brush.mix('#dfe9ff', '#fff2e0', SPACE.sun), vignette: 0.4 - 0.12 * SPACE.sun }); }
    st.rope.sw *= Math.exp(-dt * 5);
    // where the game thinks they are (drawn by hero() alone, turned the way they float: the game's own upright picture on top made two of each)
    for (const h of H) { const p = ps[h.id]; p.x = h.x - p.w / 2; p.y = h.y - p.h / 2; p.vx = st.phase === 'comet' ? 0 : h.vx * 0.8; p.vy = 0; p.grounded = p.hide = true; if (Math.abs(h.vx) > 30 || h.inX) p.face = Math.sign(h.inX || h.vx); }
    for (const q of Pickups.step()) { if (Pickups.got % 5 === 0) FX.word('+' + 1, q.x, q.y - 12, '#d6efe6', 16); }
    // new parts
    const x = Math.max(...H.map(h => h.x)), at = [0, 1560, 3040, 4850], names = [['Blackout', 'Your tether is a power cable'], ['The Sun Wing', 'Power it, then grab the tip'], ['Sleepy Satellites', 'Pass the power on'], ['Meteor Shower', 'From shield to shield']]; for (let i = st.part + 1; i < 4; i++) if (x >= at[i]) { st.part = i; HUD.chapter(...names[i]); }
    if (st.phase === 'dawn') { st.end += dt; if (Math.random() < dt * 5) { const a = Math.random() * 6.28; FX.glint(SPWALK.ring.x + Math.cos(a) * 250, SPWALK.ring.y + Math.sin(a) * 250, '#fff2c0', 16); } if (st.end > 1.6 && !st.party) { st.party = true; Sfx.play('roundWin'); FX.ring(SPWALK.ring.x, SPWALK.ring.y, 330, '#ffe9b0', 10, 0.9); } if (st.end > 5) levelClear(); }
  },

  // ---------- drawing
  // lamps going on behind portholes: [x, y, r] each, k 0..1 how far
  lights(st, list, k, col = '#ffd98a') { if (!k) return; ctx.save(); ctx.globalAlpha = Math.min(1, k) * (k < 1 ? 0.5 + 0.5 * Math.sin(k * 60) : 1); list.forEach(([x, y, r], i) => { if (!Cam.see(x, y, 40)) return; blitSprite(SPWALKu.sp('pane' + r + i % 5, r * 2 + 4, r * 2 + 4, r + 2, r + 2, c => SPACE.glass(c, r, 1, i % 5 + 3), 2), x, y); Lumen.lamp(x, y, r * 8, col, 0.3 * k); }); ctx.restore(); },
  back() {
    const st = G.mst; Props.draw('back'); const u = st.lit.dusk || 0; this.lights(st, [0, 1, 2, 3, 4].map(i => [70 + 400 * (i + 0.5) / 5, 556 + 132 * 0.36, 13]), u); if (u) Lumen.lamp(140, 536, 120, '#e8f0c0', 0.4 * u); this.lights(st, [0, 1, 2].map(i => [1650 + 260 * (i + 0.5) / 3, 620 + 126 * 0.36, 12]), st.lit.hub || 0); this.lights(st, [0, 1].map(i => [SPWALK.gun.x - 110 + 220 * (i + 0.5) / 2, SPWALK.gun.y + 36, 11]), st.lit.gun || 0);
    const { sp, put } = SPWALKu, C = SPWALK.crane; if (Cam.see(C.x, C.y, 420)) { put(sp('arm', 380, 60, 44, 30, c => SPWALKart.craneArm(c)), C.x, C.y, st.crane.a); if (st.crane.on) { const x = C.x + Math.cos(st.crane.a) * 332, y = C.y + Math.sin(st.crane.a) * 332; Lumen.lamp(x, y, 110, '#ffcf6a', 0.5); } }
    this.wingDraw(st);
    if (Cam.see(SPWALK.ring.x, SPWALK.ring.y, 700)) { const d = st.lit.dawn || 0; ctx.save(); ctx.translate(SPWALK.ring.x, SPWALK.ring.y); ctx.rotate(st.ring.a * 0.4); blitSprite(sp('hab', 560, 560, 280, 280, c => SPWALKart.hab(c)), 0, 0); if (d || Quill.scouting) { ctx.globalAlpha = Quill.scouting ? 1 : d; blitSprite(sp('habL', 560, 560, 280, 280, c => SPWALKart.habLit(c)), 0, 0); } ctx.restore(); if (d >= 1) for (let i = 0; i < 6; i++) { const a = st.ring.a * 0.4 + i * 1.05; Lumen.lamp(SPWALK.ring.x + Math.cos(a) * 236, SPWALK.ring.y + Math.sin(a) * 236, 110, '#ffd98a', 0.45); } }
  },
  wingDraw(st) {
    const w = SPWALK.wing, u = st.wing.u, V = Cam.view(); if (V.x > w.x + 1000 || V.x + V.w < w.x - 30) return; const L = Math.max(0.055, u) * w.n * w.seg, sw = L / w.n, on = st.wing.on, y = w.y, sway = x => Math.sin(x / 160 + st.wing.t) * 5;
    for (const s of [-1, 1]) for (let i = 0; i < w.n; i++) { const x = w.x + 14 + i * sw, sp = SPWALKu.sp('cell' + (on ? 1 : 0) + i % 4, 70, 84, 4, 4, c => SPACE.cell(c, 0, 0, 60, 74, i % 4 + 2, on)); if (x > V.x + V.w || x + sw < V.x) continue; ctx.save(); ctx.translate(x, y + (s < 0 ? -80 : 6) + sway(x)); const f = 0.5 + 0.5 * Math.cos((1 - u) * 1.4); ctx.transform(sw / w.seg * (0.94 + f * 0.06), (i & 1 ? 1 : -1) * (1 - u) * 0.12, 0, 1, 0, 0); blitSprite(sp, 0, 0); if (on && st.lit.wing) { const k = (st.wing.t * 0.6 - i * 0.12) % 3; if (k > 0 && k < 0.5) { ctx.fillStyle = 'rgba(255,255,255,' + 0.5 * (1 - k * 2) + ')'; ctx.fillRect(0, 0, 60, 74); } } ctx.restore(); }
    // its spar and the bar at its tip
    const q = []; for (let k = 0; k <= 20; k++) { const x = w.x + (L + 20) * k / 20; q.push(x, y + sway(x)); } const O = { a: 0, b: 0, wob: 0.1 }, g = Quill.raw(ctx); Quill.line(g, q, 9.4, SPACE.INK, O); Quill.line(g, q, 6, '#c9963f', O); Quill.line(g, q.map((v, i) => (i & 1 ? v - 1.6 : v)), 1.5, '#f0d69a', O);
    const x = w.x + 20 + L; SPWALKu.put(SPWALKu.sp('tip', 30, 196, 15, 98, c => { const k = Quill.pure; Quill.pure = true; const b = Quill.raw(c); SPACE.tubes(b, [[0, -84, 0, 86]], 6, '#c9963f', 3, 3); SPACE.hull(b, -7, -10, 14, 20, { r: 3, seam: 99, col: '#a49e92' }); Quill.pure = k; }), x, y + sway(x)); ctx.fillStyle = on && Math.sin(G.clock * 6) > 0 ? '#ffe3a0' : '#8a6238'; circle(x, y - 90 + sway(x), 4.6); ctx.fill(); ctx.strokeStyle = SPACE.INK; ctx.lineWidth = 1.4; ctx.stroke(); if (on) Lumen.lamp(x, y - 80, 90, '#ffcf6a', 0.45);
  },
  draw() {
    const st = G.mst, { sp, put } = SPWALKu, t = G.clock, V = Cam.view(); Props.draw('mid');
    for (const s of st.sats) if (Cam.see(s.x, s.y, 200)) { if (s.kind === 1 && (st.tug || Quill.scouting)) { const go = st.tug && st.tug.go && st.tug.t < 1; if (go) for (const y of [-43, 43]) { SPACE.flame(ctx, s.x - 100, s.y + y, Math.PI, 62, 26, t + y); Lumen.lamp(s.x - 120, s.y + y, 110, '#a9d4e6', 0.6); } put(sp('tug', 120, 130, 110, 65, c => SPWALKart.tug(c)), s.x, s.y); } for (const on of Quill.scouting ? [0, 1] : [s.on ? 1 : 0]) put(sp('sat' + s.kind + on, 250, 160, 125, 84, c => SPACE.sat(c, s.kind, on)), s.x, s.y, s.a); if (s.on) Lumen.lamp(s.x, s.y, 100, '#bfe6d4', 0.3); }
    for (const [i, [x, y]] of SPWALK.plates.entries()) if (Cam.see(x, y, 160)) put(sp('shield' + i, 260, 122, 130, 50, c => SPWALKart.shield(c, i)), x, y, 0.927);
    if (Cam.see(SPWALK.gun.x + 60, SPWALK.gun.y - 30, 160)) put(sp('barrel', 150, 60, 36, 30, c => SPWALKart.barrel(c)), SPWALK.gun.x + 60, SPWALK.gun.y - 30, -0.38);
    if (Cam.see(15650, 520, 260)) this.net(st);
    // the axle the last sockets sit on
    if (Cam.see(SPWALK.ring.x, SPWALK.ring.y, 160)) { const r = SPWALK.ring, k = st.lit.dawn || 0, on = k > 0 ? 1 : 0; for (const o of Quill.scouting ? [0, 1] : [on]) put(sp('dock' + o, 200, 200, 100, 100, c => SPWALKart.dock(c, o)), r.x, r.y, st.ring.a); if (k) Lumen.lamp(r.x, r.y, 380, '#ffd98a', 0.42 * k); }
    // handles
    const next = st.circ.find(c => !c.done); for (const g of st.grips) { if (g.off || g.net || !Cam.see(g.x, g.y, 40)) continue; if (g.sock) { put(sp('sock' + (g.live ? 1 : 0), 42, 42, 21, 21, c => SPACE.socket(c, g.live)), g.x, g.y, g.a); Lumen.lamp(g.x, g.y, 70, g.live ? '#9fdcc8' : '#e08a4a', g.live ? 0.5 : 0.28 + 0.2 * Math.sin(t * 5)); if (next && (this.same(g, next.a) || this.same(g, next.b))) { ctx.strokeStyle = g.live ? '#bfe9d6' : '#f0b070'; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4); const r = 25 + Math.sin(t * 4) * 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(g.x, g.y, r, t * 0.7 + i * 1.5708, t * 0.7 + i * 1.5708 + 1.05); ctx.stroke(); } ctx.globalAlpha = 1; } } else put(sp('grip', 40, 26, 20, 11, c => SPACE.grip(c)), g.x, g.y, g.a); }
    this.rings(st); Pickups.draw(); this.cometDraw(st); this.meteors(st); this.tether(st); for (const h of st.H) this.hero(st, h);
    if (st.phase === 'dawn') { const V = Cam.view(), k = SPACE.sun; Lumen.lamp(V.x + (800 - 206 * k * k) / W * V.w, V.y + (462 - k * 118 - 106 * k ** 4) / H * V.h, 300, '#ffdfa6', 1.1 * k); } // (the sun of the scene 'orbit' shines on what is near it)
    if (st.phase === 'dawn') for (let i = 0; i < 6; i++) { const a = t * 0.5 + i * 1.047, k = clamp(st.end * 0.8 - i * 0.15, 0, 1), r = 900 - 580 * k * (2 - k); ctx.save(); ctx.translate(SPWALK.ring.x + Math.cos(a) * r, SPWALK.ring.y + Math.sin(a) * r * 0.98); ctx.rotate(Math.sin(t * 4 + i) * 0.25); SPACE.bleep(ctx, t + i); ctx.restore(); }
    if (st.tow) { const h = st.H; ctx.save(); ctx.translate((h[0].x + h[1].x) / 2 + 34, Math.min(h[0].y, h[1].y) - 54); SPACE.bleep(ctx, t); ctx.restore(); }
  },
  // tied to the two masts at its sides
  net(st) { const f = (u, v) => [15528 + u * 234 + Math.sin(v * 3 + G.clock) * 5 * Math.sin(u * 3.14), 408 + v * 254 + Math.sin(u * 3.14) * 16 + Math.sin(u * 4 + G.clock * 1.3) * 5 * Math.sin(u * 3.14)], L = [], g = Quill.raw(ctx), O = { a: 0, b: 0, wob: 0.15 }; for (let i = 0; i <= 7; i++) { const q = []; for (let k = 0; k <= 10; k++) q.push(...f(k / 10, i / 7)); L.push(q); if (i && i < 7) { const p = []; for (let k = 0; k <= 10; k++) p.push(...f(i / 7, k / 10)); L.push(p); } } Quill.lines(g, L, 4.6, SPACE.INK, O); Quill.lines(g, L, 2.5, '#c98a3e', O); Quill.lines(g, L.map(q => q.map((v, i) => (i & 1 ? v - 0.7 : v))), 0.8, '#f0cf94', O); for (const q of st.grips) if (q.net) SPWALKu.put(SPWALKu.sp('knot', 24, 24, 12, 12, c => { const k = Quill.pure; Quill.pure = true; const b = Quill.raw(c), P = Quill.path(p => p.arc(0, 0, 8, 0, 6.2832)); Quill.form(b, P, '#e0a64e', { seed: 3, w: 1.8 }); Quill.lines(b, [[-5, -3, 5, 3], [-5, 3, 5, -3]], 1.6, SPACE.INK, {}); Quill.pure = k; }), q.x, q.y); },
  meteors(st) {
    const S = SPWALK.hail, on = st.hail; if (on > S.warn && on < S.on) { const k = (on - S.warn) / (S.on - S.warn), V = Cam.view(); ctx.save(); ctx.strokeStyle = 'rgba(236,170,110,' + 0.28 * (0.5 + 0.5 * Math.sin(k * 28)) + ')'; ctx.lineWidth = 3; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -G.clock * 260; for (let i = 0; i < 9; i++) { const x = V.x + V.w * (0.2 + i * 0.16); ctx.beginPath(); ctx.moveTo(x, V.y); ctx.lineTo(x - V.h * 1.333, V.y + V.h); ctx.stroke(); } ctx.restore(); }
    for (const m of st.met) { SPACE.flame(ctx, m.x, m.y, -0.6435, 70 + m.r * 6, m.r * 2, G.clock + m.r, ['#c4502b', '#ee9a3e', '#fff0bd'], 0.95, true); SPWALKu.put(SPWALKu.sp('met', 40, 40, 20, 20, c => SPACE.rock(c, 16, 41, { mid: '#94694f' })), m.x, m.y, m.t * 9, m.r / 14); if (m.r > 11) Lumen.lamp(m.x, m.y, 80, '#e8965a', 0.5); }
  },
  cometDraw(st) {
    const { sp, put } = SPWALKu, rk = (ice, k) => sp('rk' + (ice ? 'i' : 'r') + k, 150, 150, 75, 75, q => SPACE.rock(q, 60, 50 + k + (ice ? 9 : 0), ice ? { mid: '#7d97a0', ice: '#c4e0df' } : { mid: ['#8b8378', '#94745f', '#7c8082', '#8f8263'][k] }));
    if (Quill.scouting) { for (let k = 0; k < 8; k++) rk(k > 3, k % 4); sp('comet', 200, 200, 100, 100, c => SPACE.comet(c, 62)); }   // (what only comes late: the painters write it down)
    const t = G.clock, head = (x, y, a, k = 1) => { const L = 640; ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (const [w, l, col, al] of [[168, 1, '#3d7693', 0.62], [118, 0.86, '#7fb3c2', 0.66], [66, 0.7, '#e9f0e0', 0.85]]) { const g = ctx.createLinearGradient(w * 0.55, 0, -L * l, 0); g.addColorStop(0, Brush.a(col, al * k)); g.addColorStop(0.35, Brush.a(col, al * k * 0.86)); g.addColorStop(1, Brush.a(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(6, w * 0.5); ctx.bezierCurveTo(10 + w * 0.6, w * 0.45, 10 + w * 0.6, -w * 0.45, 6, -w * 0.5); // (a ragged brush: long tongues, one behind the other)
        for (let i = 1; i <= 9; i++) { const u = i / 9, e = -w * (0.5 + u * 0.32), f = Math.sin(i * 2.1 + t * 13) * 7 * u; ctx.lineTo(6 - u * L * l, e + f); ctx.lineTo(6 - (u - 0.05) * L * l, e + f + w * (0.09 + 0.07 * Math.sin(i * 3.7))); } for (let i = 9; i >= 1; i--) { const u = i / 9, e = w * (0.5 + u * 0.32), f = Math.sin(i * 1.7 - t * 12) * 7 * u; ctx.lineTo(6 - (u - 0.05) * L * l, e + f - w * (0.09 + 0.07 * Math.sin(i * 2.9))); ctx.lineTo(6 - u * L * l + 14, e + f); } ctx.closePath(); ctx.fill(); } ctx.restore();
      for (let i = 0; i < 22; i++) { const u = (t * 1.7 + i * 0.137) % 1, q = (((i * 53) % 130) - 65) * (1 + u * 0.7), bx = x - Math.cos(a) * u * L + Math.sin(a) * -q, by = y - Math.sin(a) * u * L + Math.cos(a) * q, m = 40 + i % 4 * 22; Quill.line(ctx, [bx, by, bx - Math.cos(a) * m, by - Math.sin(a) * m], 1.6 + i % 3 * 0.7, i % 4 ? 'rgba(244,246,232,' + (1 - u) * 0.75 + ')' : 'rgba(28,40,58,' + (1 - u) * 0.5 + ')', { a: 0.2, b: 0.8, wob: 0.1, seed: i }); } put(sp('comet', 200, 200, 100, 100, c => SPACE.comet(c, 62)), x, y, Math.sin(t * 0.8) * 0.2 + t * 0.3); Lumen.lamp(x, y, 300, '#bfe0e6', 0.6); };
    if (st.phase === 'shoot') { const s = st.sh; head(s.cx, s.cy, 0.2); if (s.fired) { ctx.strokeStyle = SPACE.INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(6440, 560); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.strokeStyle = '#e6dfce'; ctx.lineWidth = 3; ctx.stroke(); put(sp('harp', 64, 34, 25, 17, c => SPWALKart.harpoon(c)), s.x, s.y, Math.atan2(s.y - 560, s.x - 6440)); } }
    if (st.gone) head(st.gone.x, st.gone.y, -0.4 - Math.min(0.8, st.gone.t * 0.2)); if (st.phase !== 'comet') return; const c = st.comet;
    for (const o of st.course) { if (o.dead || !Cam.see(o.x, o.y, 90)) continue; if (o.k === 'c') { const s = 1 + Math.sin(t * 5 + o.x) * 0.1; put(sp('crys', 44, 48, 22, 26, q => SPWALKart.flower(q)), o.x, o.y, Math.sin(t * 2 + o.y) * 0.15, s); if (o.y % 3 < 1) Lumen.lamp(o.x, o.y, 56, '#bfe6e6', 0.35); } else { const ice = o.k === 'i'; put(rk(ice, Math.round(o.x) % 4), o.x, o.y, o.a + t * o.w, o.r / 60); } }
    { const V = Cam.view(); ctx.strokeStyle = 'rgba(236,236,220,0.3)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i < 26; i++) { const sp = 700 + i * 61 % 600, x = V.x + V.w - ((t * sp + i * 173) % (V.w + 200)), y = V.y + (i * 97 % 100) / 100 * V.h; ctx.moveTo(x, y); ctx.lineTo(x + sp * 0.07, y); } ctx.stroke(); }
    head(c.x, c.y, Math.atan2(SPWALK.path(c.x + 60) - SPWALK.path(c.x), 60)); for (const h of st.H) { const mx = (c.x + h.x) / 2, my = (c.y + h.y) / 2 + 10; for (const [w, col] of [[5, SPACE.INK], [2.4, '#e6dfce']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(c.x - 30, c.y + (h.ry > 0 ? 24 : -24)); ctx.quadraticCurveTo(mx, my, h.x, h.y); ctx.stroke(); } }
  },
  bend(st) { const [a, b] = st.H, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, L = st.phase === 'comet' ? 236 : SPWALK.TL, sl = Math.sqrt(Math.max(0, L * L - d * d)) * 0.42 + st.rope.sw * 10, nx = -dy / d, ny = dx / d, w = Math.sin(G.clock * 1.1) * 0.5 + 0.7, o = st.phase === 'comet' ? 0 : sl * 0.44 * clamp(1.25 - d / L * 1.4, 0, 1); return u => { // (slack it makes a round loop, not a fold: `o`)
    const s = Math.sin(u * Math.PI) * sl * w + Math.sin(u * 9 + G.clock * 3) * sl * 0.07 * Math.sin(u * Math.PI), v = -Math.sin(u * 6.2832) * o; return [a.x + dx * u + nx * s + ny * v, a.y + dy * u + ny * s - nx * v]; }; },
  tether(st) { const f = this.bend(st); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, col] of [[7.6, SPACE.INK], [4.8, st.taut ? '#f0cf8a' : '#d9d2c0'], [1.4, st.taut ? '#fffaf0' : '#958f82']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = f(i / 40); ctx.lineTo(q[0], q[1]); } ctx.stroke(); } ctx.strokeStyle = '#c4673a'; ctx.lineWidth = 2; ctx.setLineDash([5, 13]); ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = f(i / 40); ctx.lineTo(q[0], q[1]); } ctx.stroke(); ctx.setLineDash([]); if (st.zap > 0.05) { SPACE.zap(0, 0, st.H[1].x - st.H[0].x, st.H[1].y - st.H[0].y, st.zap, f); for (const u of [0.15, 0.5, 0.85]) { const q = f(u); Lumen.lamp(q[0], q[1], 120, '#bfe6ea', 0.6 * st.zap); } } else if (st.phase === 'comet') { const q = f(0.5); Lumen.lamp(q[0], q[1], 80, '#bfe6ea', 0.25); } },
  hero(st, h) {
    const p = G.players[h.id], g = h.g; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
    if (h.jet) { const a = Math.atan2(-h.inY, -h.inX) - h.a; SPACE.flame(ctx, Math.cos(a) * 9, Math.sin(a) * 9, a, 24, 11, G.clock + h.id); }
    drawPlayer(Object.assign({}, p, { alive: true, hide: false, noShade: true, x: -p.w / 2, y: -p.h / 2, vx: 0, vy: 0, stun: h.stun > 0 ? h.stun : 0, grounded: false, pose: g ? 'hang' : h.stun > 0 ? null : 'swim', hands: g ? [[-10, -p.h - 7], [10, -p.h - 7]] : null, mood: h.stun > 0 ? null : st.phase === 'dawn' ? 'happy' : st.phase === 'comet' || st.phase === 'shoot' ? 'wow' : st.zap > 0.5 ? 'fierce' : st.hail > SPWALK.hail.warn && !this.shaded(st, h) ? 'scared' : null, sx: 1, sy: 1 })); ctx.restore();
    const f = Math.cos(h.a) * (p.face || 1) >= 0 ? 1 : -1; Lumen.lamp(h.x + f * 26, h.y - 6, 120, '#fff2d0', 0.5);
  },
  drawTop() { const st = G.mst; SPACE.puffs(); if (st.phase !== 'walk') return; for (const h of st.H) if (!h.g && h.fuel < 0.98) { ctx.strokeStyle = 'rgba(10,14,28,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(h.x, h.y, 25, -2.2, -0.94); ctx.stroke(); ctx.strokeStyle = h.fuel < 0.3 ? '#ff8a5a' : '#9fe6ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, 25, -2.2, -2.2 + 1.26 * h.fuel); ctx.stroke(); } },
  hud() {
    const st = G.mst, H = st.H; HUD.count(0, c => PICKUP_ART.spark(c, 0), Pickups.got + st.cut, Pickups.total + st.cutAll); if (G.mode !== 'play' || st.tow || st.phase !== 'walk') return; const c = st.circ.find(q => !q.done);
    for (const h of H) {
      const o = H[1 - h.id], id = h.id; if (h.g) { const pair = c && (this.same(h.g, c.a) || this.same(h.g, c.b)); if (pair && !(o.g && this.closed(c, h.g, o.g))) continue; if (!o.g && st.part < 1 && G.time < 26) HUD.prompt(id, ['left', 'right'], 'Swing ' + (id ? 'Pip' : 'Bo')); else if (h.auto && o.g && G.time > 1 && !pair && st.part < 1 && id === 0) HUD.prompt(id, 'act', 'Tap: let go'); }
      else { const g = this.near(st, h); if (g && !G.players[id].input.act) HUD.prompt(id, 'act', g.sock ? 'Hold: plug in!' : 'Hold on!'); }
    }
    if (c && c.a.live && Math.abs(H[0].x - c.a.x) < 520) for (const g of [c.a, c.b]) if (!H.some(h => this.same(h.g, g)) && !(Cam.sx(g.x) > W - 200 && Cam.sy(g.y) < 170)) HUD.point(g.x, g.y - 30, { col: g.live ? '#bfe9d6' : '#f0b070', text: g.live ? 'Live' : 'Dead' });
    if (st.crane.on && !st.crane.dir && st.crane.u <= 0 && H.some(h => h.x < 1250)) { const g = st.grips.filter(q => q.host === 'crane').find(q => !H.some(h => h.g === q)); if (g) HUD.point(g.x, g.y - 24, { text: 'Hop on' }); }
    if (st.tug && !st.tug.go) for (const g of st.grips) if (g.s === st.sats[2] && g.sock && !H.some(h => h.g && h.g.s === g.s) && !H.some(h => h.g === g)) HUD.point(g.x, g.y - 26, { text: 'Hold on' });
  },
};

/* ---------- the music: a light, hopping tune for the station, a faster one in the same key for the comet ---------- */
{
  const TUNE = { A: ['4 - 6 8 - 6 4 -', '5 - 8 10 - 8 5 -', '7 - 9 11 - 9 7 -', '8 - 6 5 4 - - .'], B: ['11 - 10 9 - 7 - -', '10 - 8 7 - 5 - -', '9 - 7 6 - 4 - 6', '8 - 9 - 11 - - .'] };
  SONGS.spacewalk = {
    bpm: 112, vol: 0.26, root: 62, scale: 'lydian', form: ['A', 'A', 'B', 'A'],
    inst: { lead: 'vibes', bass: 'bass', arp: 'pluck', pad: 'softpad', comp: 'pizz' }, oct: { arp: 1 },
    bass: '0 . . 0 . 0 2 .', arp: '0 2 1 2 3 2 1 2', comp: '. . x . . . x .',
    drums: { k: 'x.....x...x.....', h: '..x...x...x...x.', w: '....x.......x..o' },
    sec: { A: { ch: [0, 1, 0, 4], lead: TUNE.A }, B: { ch: [5, 1, 4, 4], lead: TUNE.B } },
  };
  SONGS.spacecomet = {
    bpm: 156, vol: 0.37, root: 62, scale: 'lydian', form: ['A', 'B'],
    inst: { lead: 'brass', lead2: 'bell', bass: 'sawbass', arp: 'chiparp', pad: 'strings' }, oct: { arp: 1, lead2: 1 },
    bass: '0 0 3 0 0 3 0 3', arp: '0 1 2 3 2 1 0 1 2 3 2 1 0 1 2 3',
    drums: { k: 'x...x...x...x...', s: '....x.......x..o', h: 'x.xxx.xxx.xxx.xx', m: 'x...............' },
    sec: { A: { ch: [0, 1, 0, 4], lead: TUNE.A }, B: { ch: [5, 1, 4, 4], lead: TUNE.B, lead2: ['. . . . 11 . . .', '. . . . 10 . . .', '. . . . 9 . . .', '. . . . 11 . 13 .'] } },
  };
  MUSIC_BY_LEVEL['Tethered Spacewalk'] = 'spacewalk';
  MODES.spacewalk.music = () => ({ song: G.mst && (G.mst.phase === 'comet' || G.mst.phase === 'shoot') ? 'spacecomet' : 'spacewalk' });
}
