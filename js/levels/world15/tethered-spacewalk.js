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
   SPWALK holds the places and rules, SPWALKart the paintings (parts from js/levels/world15/space-kit.js). */
'use strict';

const SPWALK = {
  TL: 176, reach: 36, y0: 60, y1: 1020,
  crane: { x: 1330, y: 760, L: 330, a0: -2.53, a1: -0.61, secs: 3.2 },
  wing: { x: 2130, y: 545, n: 14, seg: 64, secs: 4.4 },
  sats: [{ x: 3250, y: 500, a: 0.4, w: 0.62, kind: 0 }, { x: 3585, y: 570, a: 0.3, w: -0.55, kind: 2 }, { x: 3915, y: 480, a: 0.5, w: 0.3, kind: 1 }], arm: 118,
  tug: { x1: 4790, y1: 470, secs: 5.4 },
  plates: [[5040, 430], [5400, 520], [5730, 430], [6060, 530]], hail: { per: 7.2, warn: 3.6, on: 4.7 }, dir: [-0.8, 0.6],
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
    big: true, ownStep: true, noFalls: true, recordName: 'Tethered Spacewalk 2', act: { label: 'hold' },
    cam: { zoom: 1.3, min: 0.74, look: 100, pad: [230, 170], y: 0.5, leash: false },
    theme: { scene: 'orbit', terrain: 'metal', skyTop: '#050914', skyBot: '#10284a', sun: 'rgba(0,0,0,0)', look: { day: 0.8, dayCol: '#dfe9ff', sun: [830, 330], sunCol: '#ffd9a0', sunOff: false, rays: 0, haze: 0, shadow: 0.2, soft: 0.2, rim: 0.7, bloom: 0.34, vignette: 0.4, shadowTint: '#0a1434', lightTint: '#fff0d8', sat: 1.12, contrast: 1.08 } },
    tip: 'Your tether is a power cable. One holds the live socket, the other the dead one: ZAP!',
    legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> fly, swing your friend <kbd>F</kbd> hold on', bo: '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> fly, swing your friend <kbd>/</kbd> hold on' },
    signs: [], switches: {},
  });
})();

PICKUP_ART.spark = (c, t) => { c.save(); c.rotate(t * 0.8); for (const [r, col] of [[11, 'rgba(120,235,255,0.25)'], [8.4, '#2fb6dc'], [7, '#a8f4ff'], [3.4, '#ffffff']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854, q = i & 1 ? r * 0.36 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); } c.restore(); };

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

/* ---------- paintings ---------- */
const SPWALKart = {
  // the station at the start: two modules, a tower with a garden dome, booms, dishes
  dusk(c) {
    const S = SPACE; S.truss(c, 380, 72, 1010, 72, 30); S.truss(c, -40, 80, -300, 80, 30); for (let i = 0; i < 4; i++) S.cell(c, -286 + i * 58, -46, 52, 104, i, false), S.cell(c, -286 + i * 58, 104, 52, 104, i + 6, false);
    S.foil(c, 30, 120, 90, 46, 2); S.hull(c, 40, 158, 70, 130, { up: true, seam: 40, win: 2, wr: 8 }); S.hull(c, 210, 128, 110, 96, { seam: 36, r: 20 }); c.save(); c.translate(340, 176); S.dish(c, 30, 1.2); c.restore();
    S.hull(c, 0, 0, 400, 132, { win: 5, wr: 13, stripe: '#e8703a', name: 'DUSK STATION', nameX: 26, nameY: 118, nameSize: 17, seam: 50, seed: 4 }); S.hull(c, -44, 22, 50, 92, { seam: 99, r: 10, col: '#9aa6bd' });
    // the garden dome on top
    c.fillStyle = '#141a2c'; c.beginPath(); c.arc(70, 2, 47, Math.PI, 0); c.fill(); const g = c.createLinearGradient(110, -40, 30, 0); g.addColorStop(0, '#bff0ea'); g.addColorStop(1, '#2e6a70'); c.fillStyle = g; c.beginPath(); c.arc(70, 1, 44, Math.PI, 0); c.fill(); c.save(); c.beginPath(); c.arc(70, 1, 43, Math.PI, 0); c.clip(); Brush.tree(c, 58, 0, 42, { leaf: '#4fae5c' }, 3, 'oak'); Brush.bush(c, 92, 0, 24, { leaf: '#7cc94e' }, 2); Brush.fern(c, 36, 0, 20, { leaf: '#4fae5c' }, 1); c.restore(); c.strokeStyle = 'rgba(230,250,255,0.7)'; c.lineWidth = 2; for (const a of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(70, 1, Math.abs(44 * Math.sin(a)) + 0.1, 44, 0, Math.PI, a <= 0 ? Math.PI * 1.5 : Math.PI * 1.5); if (a > 0) c.ellipse(70, 1, 44 * Math.sin(a), 44, 0, -Math.PI / 2, 0); c.stroke(); } c.beginPath(); c.arc(70, 1, 44, 3.3, 4.2); c.stroke(); c.fillStyle = '#9aa6bd'; rrOn(c, 20, -4, 100, 9, 3); c.fill();
    c.save(); c.translate(190, -8); S.dish(c, 26, -0.4); c.restore(); S.hull(c, 270, -26, 90, 28, { seam: 30, r: 6, col: '#aab8cf' }); c.strokeStyle = '#141a2c'; c.lineWidth = 4; for (const [x, l] of [[284, 60], [300, 42], [346, 74]]) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x, -26 - l); c.stroke(); } c.strokeStyle = '#c5cedd'; c.lineWidth = 2; for (const [x, l] of [[284, 60], [300, 42], [346, 74]]) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x, -26 - l); c.stroke(); }
    // the airlock at its right end, open
    S.hull(c, 392, 14, 34, 104, { seam: 99, r: 8, col: '#e2a34a' }); c.fillStyle = '#141a2c'; rrOn(c, 420, 30, 14, 72, 6); c.fill(); c.fillStyle = '#ffdf9a'; rrOn(c, 422, 34, 8, 64, 4); c.fill();
  },
  post: l => c => { SPACE.truss(c, 0, 0, 0, l, 16); SPACE.hull(c, -13, l - 8, 26, 18, { r: 4, seam: 99, col: '#8d98b0' }); }, // a mast that holds a handle or a socket up
  hub(c) { const S = SPACE; S.truss(c, -190, 60, 480, 60, 30); S.hull(c, 0, 0, 260, 126, { win: 3, wr: 12, stripe: '#3f9ad0', name: 'SUN WING', nameX: 26, nameY: 114, nameSize: 16, seam: 52, seed: 9 }); S.foil(c, 262, 18, 40, 90, 5); S.hull(c, 90, 122, 76, 120, { up: true, seam: 40 }); S.hull(c, 300, 30, 96, 70, { seam: 32, r: 16, col: '#e2a34a' }); c.save(); c.translate(60, -6); S.dish(c, 34, 0.5); c.restore(); S.hull(c, 150, -34, 70, 38, { r: 10, seam: 34 }); },
  craneBase(c) { const S = SPACE; S.truss(c, 0, 20, 0, 320, 36); S.hull(c, -44, -34, 88, 68, { r: 16, col: '#e8a93c', seam: 99 }); c.fillStyle = '#141a2c'; circleOn(c, 0, 0, 24); c.fill(); c.fillStyle = '#c7d0df'; circleOn(c, 0, 0, 21); c.fill(); c.fillStyle = '#5c6883'; circleOn(c, 0, 0, 9); c.fill(); c.fillStyle = '#141a2c'; for (let i = 0; i < 5; i++) { c.save(); c.translate(-36 + i * 18, 25); c.transform(1, 0, -0.6, 1, 0, 0); c.fillRect(0, 0, 8, 7); c.restore(); } },
  craneArm(c) { const S = SPACE; S.truss(c, 0, 0, 300, 0, 24, '#e8b85a'); S.hull(c, 286, -16, 40, 32, { r: 8, col: '#e8a93c', seam: 99 }); S.hull(c, -34, -20, 50, 40, { r: 10, col: '#8d98b0', seam: 99 }); },
  tug(c) { const S = SPACE; S.hull(c, -84, -58, 60, 30, { r: 9, seam: 99, col: '#8d98b0' }); S.hull(c, -84, 28, 60, 30, { r: 9, seam: 99, col: '#8d98b0' }); for (const y of [-43, 43]) { c.fillStyle = '#141a2c'; c.beginPath(); c.moveTo(-82, y - 8); c.lineTo(-104, y - 17); c.lineTo(-104, y + 17); c.lineTo(-82, y + 8); c.fill(); c.fillStyle = '#6b7690'; c.beginPath(); c.moveTo(-82, y - 6); c.lineTo(-101, y - 13); c.lineTo(-101, y + 13); c.lineTo(-82, y + 6); c.fill(); } },
  shield(c) { SPACE.plate(c, 196, 62, 3, '#93a3bd'); },
  gun(c) { const S = SPACE; S.truss(c, -260, 60, 200, 60, 28); S.hull(c, -110, 0, 220, 100, { win: 2, wr: 11, stripe: '#d9485a', seam: 44, seed: 12 }); S.hull(c, 96, 18, 60, 60, { r: 14, seam: 99, col: '#8d98b0' }); S.foil(c, -150, 20, 38, 60, 8); c.save(); c.translate(-70, -6); S.dish(c, 24, -0.5); c.restore(); },
  barrel(c) { SPACE.hull(c, -26, -19, 60, 38, { r: 9, seam: 99, col: '#d9485a' }); SPACE.hull(c, 28, -10, 78, 20, { r: 4, seam: 24, col: '#aab4c8' }); },
  harpoon(c) { c.fillStyle = '#141a2c'; c.beginPath(); c.moveTo(34, 0); c.lineTo(10, -13); c.lineTo(15, -4); c.lineTo(-20, -4); c.lineTo(-20, 4); c.lineTo(15, 4); c.lineTo(10, 13); c.fill(); c.fillStyle = '#e8edf6'; c.beginPath(); c.moveTo(30, 0); c.lineTo(14, -8); c.lineTo(18, -2); c.lineTo(-18, -2); c.lineTo(-18, 2); c.lineTo(18, 2); c.lineTo(14, 8); c.fill(); },
  // the big station at the end; its ring turns (drawn apart)
  dawn(c) {
    const S = SPACE; S.truss(c, -560, 10, 640, 10, 40); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s > 0 ? 300 + i * 66 : -360 - i * 66; S.cell(c, x, -190, 60, 170, i, true); S.cell(c, x, 42, 60, 170, i + 9, true); }
    S.hull(c, -40, -330, 80, 200, { up: true, seam: 44, win: 3, wr: 10, r: 26, lit: true }); S.hull(c, -40, 140, 80, 190, { up: true, seam: 44, win: 3, wr: 10, r: 26, lit: true }); S.hull(c, -200, -60, 90, 140, { up: true, seam: 40, win: 2, wr: 11, r: 22, lit: true, col: '#e8d2a8' }); S.hull(c, 110, -60, 90, 140, { up: true, seam: 40, win: 2, wr: 11, r: 22, lit: true, col: '#e8d2a8' }); S.hull(c, -62, -62, 124, 144, { r: 40, seam: 60, seed: 8 }); c.save(); c.translate(0, -336); S.dish(c, 40, -0.3); c.restore();
  },
  hab(c) { // the ring people live in
    const S = SPACE, r = 236; c.strokeStyle = '#141a2c'; c.lineWidth = 60; circleOn(c, 0, 0, r); c.stroke(); for (const [w, col] of [[54, '#7f8ba6'], [44, '#b9c4d6'], [30, '#dfe6f0'], [12, '#f6f9fd']]) { c.strokeStyle = col; c.lineWidth = w; circleOn(c, 0, 0, r); c.stroke(); } c.strokeStyle = '#e8a93c'; c.lineWidth = 5; circleOn(c, 0, 0, r + 21); c.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; c.save(); c.rotate(a); c.strokeStyle = 'rgba(24,32,60,0.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(r - 27, 0); c.lineTo(r + 27, 0); c.stroke(); c.rotate(0.13); S.window(c, r, 0, 9, true); c.restore(); } for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * 1.5708 + 0.4); S.truss(c, 80, 0, r - 26, 0, 24); c.restore(); }
  },
  duck(c) { c.fillStyle = '#141a2c'; circleOn(c, 0, 2, 11); c.fill(); circleOn(c, 7, -8, 8); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(0, 2, 9.6, 8, 0, 0, 6.3); c.fill(); circleOn(c, 7, -8, 6.4); c.fill(); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(12, -9); c.lineTo(20, -7); c.lineTo(12, -4.6); c.fill(); c.fillStyle = '#141a2c'; circleOn(c, 9, -10, 1.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-2, -1, 4, 2, -0.4, 0, 6.3); c.fill(); },
  tool(c) { c.rotate(0.6); c.strokeStyle = '#141a2c'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(9, 0); c.stroke(); c.strokeStyle = '#c7d0df'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#141a2c'; circleOn(c, 13, 0, 9); c.fill(); c.fillStyle = '#c7d0df'; circleOn(c, 13, 0, 7); c.fill(); c.fillStyle = '#141a2c'; c.fillRect(13, -3, 9, 6); },
  mug(c) { c.fillStyle = '#141a2c'; rrOn(c, -9, -10, 17, 20, 3); c.fill(); c.strokeStyle = '#141a2c'; c.lineWidth = 6; c.beginPath(); c.arc(9, 0, 5, -1.5, 1.5); c.stroke(); c.strokeStyle = '#e8edf6'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#e8edf6'; rrOn(c, -7.4, -8.4, 13.8, 16.8, 2); c.fill(); c.fillStyle = '#d9485a'; c.fillRect(-7.4, -2, 13.8, 4); c.fillStyle = '#6a3a22'; for (const [x, y, r] of [[2, -15, 3], [7, -20, 2], [-3, -19, 1.6]]) { circleOn(c, x, y, r); c.fill(); } },
};

const SPWALKu = {
  sp: (k, w, h, ox, oy, f, z = 1.3) => artSprite('sw' + k, w, h, ox, oy, f, z),
  put(s, x, y, a = 0, sx = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1) ctx.scale(sx, sx); blitSprite(s, 0, 0); ctx.restore(); },
  d: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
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
    g(4905, 520); SPWALK.plates.forEach(([x, y], i) => { g(x - 83, y + 6, { shade: i + 1 }); g(x - 29, y + 78, { shade: i + 1 }); const nx = SPWALK.plates[i + 1]; if (nx) g((x - 29 + nx[0] - 83) / 2, (y + 78 + nx[1] + 6) / 2, { rock: i }); });
    const a5 = g(6165, 532, { sock: true }), b5 = g(6322, 510, { sock: true, shade: 5 });
    // 6 home: a net to land in, the ring
    for (let i = 0; i < 6; i++) g(15560 + (i % 3) * 82, 455 + Math.floor(i / 3) * 110 + (i % 3) * 14, { net: true }); g(15838, 520); const a6 = g(0, 0, { host: 'ring', at: Math.PI, sock: true, live: true }), b6 = g(0, 0, { host: 'ring', at: 0, sock: true }); st.ring = { a: 0.5, w: 0.35 };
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
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'sw' + key, paint, o), art = SPWALKart, post = (x, y, foot) => { const l = Math.round(foot - y); P('back', x, y, [-18, -8, 18, l + 14], 'post' + l, art.post(l)); };
    P('back', 70, 556, [-320, -110, 1030, 300], 'dusk', art.dusk); for (const g of st.grips) if (!g.host && !g.net && g.rock === undefined && !g.shade && g.x > 420 && g.x < 1000) post(g.x, g.y + 6, 632);
    P('back', SPWALK.crane.x, SPWALK.crane.y, [-60, -40, 60, 330], 'craneB', art.craneBase);
    P('back', 1650, 620, [-210, -90, 500, 260], 'hub', art.hub); post(1700, 568, 624); post(1835, 492, 624); post(1960, 461, 648); post(2076, 574, 672);
    for (const [x, y, k, s] of [[3125, 560, 6, 26], [4905, 540, 7, 30], [6165, 552, 3, 34]]) P('mid', x, y + s * 0.6, [-s * 1.2, -s * 1.2, s * 1.2, s * 1.2], 'rk' + k + s, c => SPACE.rock(c, s, k));
    for (const g of st.grips) if (g.rock !== undefined) P('mid', g.x, g.y + 22, [-32, -32, 32, 32], 'rkm' + g.rock, c => SPACE.rock(c, 25, 20 + g.rock, { mid: '#8a7f7a' }));
    // the old ship the shields broke off
    P('back', 5230, 800, [-250, -130, 250, 130], 'wr1', c => { c.rotate(-0.16); SPACE.truss(c, -220, 0, 220, 0, 46); SPACE.plate(c, 330, 150, 6, '#7d8ba6'); for (const x of [-90, 0, 90]) SPACE.window(c, x, -30, 17, false); }); P('back', 5820, 260, [-190, -110, 190, 110], 'wr2', c => { c.rotate(0.3); SPACE.plate(c, 230, 110, 11, '#8a90a6'); SPACE.window(c, -20, -22, 14, false); }); P('back', 5570, 740, [-90, -80, 90, 80], 'wr3', c => { c.rotate(0.9); SPACE.hull(c, -60, -40, 120, 80, { r: 24, seam: 40, col: '#6f7c96' }); }); P('back', 4700, 760, [-110, -80, 110, 80], 'wr4', c => { c.rotate(-0.5); for (let i = 0; i < 3; i++) SPACE.cell(c, -80 + i * 54, -34, 48, 70, i, false); });
    P('back', SPWALK.gun.x, SPWALK.gun.y, [-270, -40, 220, 110], 'gun', art.gun); P('back', SPWALK.ring.x, SPWALK.ring.y, [-720, -400, 720, 340], 'dawn', art.dawn);
    // left-behind things that drift past
    const R = Brush.rng(9); [[520, 300, 'duck'], [1150, 560, 'tool'], [2350, 360, 'mug'], [3400, 360, 'tool'], [4350, 520, 'duck'], [15820, 330, 'duck']].forEach(([x, y, k], i) => P('back', x, y, [-26, -26, 26, 26], k, null, { live: true, paint: (c, t) => { c.translate(Math.sin(t * 0.3 + i) * 16, Math.cos(t * 0.24 + i * 2) * 12); c.rotate(t * 0.25 + i); SPWALKart[k](c); } }));
    for (let i = 0; i < 46; i++) { const x = R(2700, 6300), y = R(120, 980), s = R(5, 20); if (Math.abs(y - 520) < 190) continue; P('back', x, y, [-s * 1.2, -s * 1.2, s * 1.2, s * 1.2], 'deb' + i % 9, null, { live: true, paint: (c, t) => { const sp = SPWALKu.sp('deb' + i % 9, 50, 50, 25, 25, q => (i % 9 < 6 ? SPACE.rock(q, 20, i % 9 + 30) : SPACE.cell(q, -18, -11, 36, 22, i % 9, false))); c.scale(s / 20, s / 20); c.rotate(t * (0.1 + i % 5 * 0.06) + i); blitSprite(sp, 0, 0); } }); }
  },
  solidList(st) { return [{ x: 70, y: 560, w: 400, h: 124 }, { x: 1650, y: 624, w: 260, h: 118 }, ...st.sats.map(s => ({ s, r: 36 })), ...SPWALK.plates.map(([x, y]) => ({ plate: true, x, y })), { x: SPWALK.gun.x - 110, y: SPWALK.gun.y, w: 220, h: 100 }]; },

  // ---------- holding on
  grab(st, h, g, auto) { h.g = g; h.auto = !!auto; h.stun = 0; h.adrift = 0; if (!auto) { Sfx.play('swHold'); FX.sparks(g.x, g.y, 5, '#fff2c0', null, 0, 160); } },
  letGo(st, h, push = 150) { const g = h.g; if (!g) return; h.g = null; h.auto = false; h.last = g; h.cd = 0.35; h.vx = g.vx + h.inX * push; h.vy = g.vy + h.inY * push; Sfx.play('swGo'); },
  free: h => !h.g,
  near(st, h) { let b = null, bd = SPWALK.reach; for (const g of st.grips) { if (g.off || g === h.last && h.cd > 0 || g === st.H[1 - h.id].g) continue; const d = SPWALKu.d(h, g); if (d < bd) { bd = d; b = g; } } return b; },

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
      const held = taut && H.some(h => h.g.s === s), n = st.sats[s.i + 1], arm = H.find(h => h.g && h.g.s === s && h.g.sock); if (s.on && n && !n.on && arm) { const d = Math.atan2(n.y - s.y, n.x - s.x) - s.a - arm.g.at, e = Math.atan2(Math.sin(d), Math.cos(d)); s.spin = approach(s.spin, held && Math.abs(e) > 1.2 ? 0 : clamp(e * 3, -1.15, 1.15), dt * 4); if (Math.random() < dt * 3 && Math.abs(e) > 0.1) Sfx.play('swMotor'); }
      else s.spin = approach(s.spin, s.on && !held ? s.w : 0, dt * (held ? 9 : 0.7)); s.a += s.spin * dt;
    }
    if (st.tug && st.tug.t < 1) { const q = st.tug, s = st.sats[2]; const ok = H.every(h => h.g && h.g.s === s); if (!q.go) { q.t0 = (q.t0 || 0) + dt; if (ok && q.t0 > 0.8) { q.go = true; Sfx.play('swWhoosh'); fxShake(0.2); HUD.chapter('Hop a tug', 'Hold on tight, swing for the sparks'); } } else { q.t = Math.min(1, q.t + dt / SPWALK.tug.secs); const e = q.t < 0.5 ? 2 * q.t * q.t : 1 - 2 * (1 - q.t) * (1 - q.t); s.x = q.x + (SPWALK.tug.x1 - q.x) * e; s.y = q.y + (SPWALK.tug.y1 - q.y) * e + Math.sin(e * 9) * 26; if (Math.random() < dt * 40) FX.smoke(s.x - 104, s.y + (Math.random() < 0.5 ? -43 : 43), 1, 'rgba(150,220,255,0.6)', 7); if (q.t >= 1) { Sfx.play('close'); st.ck = st.grips.filter(g => g.s === s && g.sock); } } }
    const r = st.ring; if (st.phase === 'dawn') r.w = Math.min(1.1, r.w + dt * 0.3); if (!(taut && any('ring')) || st.phase === 'dawn') r.a += r.w * dt;
  },
  // is this handle that end of the circuit? (either arm of a satellite will do)
  same: (g, x) => !!g && g.sock && (g === x || (!!g.s && g.s === x.s)),
  closed(c, g, k) { return (this.same(g, c.a) && this.same(k, c.b)) || (this.same(k, c.a) && this.same(g, c.b)); },
  circuits(st, dt) {
    const H = st.H, c = st.circ.find(q => !q.done); st.zap = Math.max(0, (st.zap || 0) - dt * 3); if (!c) return; const g = [H[0].g, H[1].g], ok = c.a.live && this.closed(c, g[0], g[1]), b = this.same(g[0], c.b) ? g[0] : g[1], a = b === g[0] ? g[1] : g[0];
    if (!ok) { c.t = Math.max(0, c.t - dt * 2); return; } const was = c.t; c.t += dt; st.zap = 1; if (Math.floor(c.t * 9) !== Math.floor(was * 9)) { Sfx.play('swZap'); FX.sparks(b.x, b.y, 4, '#a8f4ff', null, 0, 240); FX.sparks(a.x, a.y, 2, '#a8f4ff', null, 0, 200); }
    if (c.t >= c.need) { c.done = true; c.b.live = true; st.ck = c.ck || [c.a, c.b]; Sfx.play('swPower'); hitStop(0.06); fxShake(0.25); Cam.punch(0.05); Lumen.flash('#a8f0ff', 0.35); FX.ring(c.b.x, c.b.y, 90, '#8ff7e6', 7, 0.5); FX.word(['Power!', 'Power!', 'Good morning!', 'Good morning!', 'Fire!', 'DAWN!'][st.circ.indexOf(c)], c.b.x, c.b.y - 40, '#8ff7e6', 28); c.fire(); }
  },

  // ---------- the meteors
  shaded(st, h) { if (h.x < 4900 || h.x > 6420) return true; for (const [x, y] of SPWALK.plates) { const dx = h.x - x, dy = h.y - y, al = dx * SPWALK.dir[0] + dy * SPWALK.dir[1], ac = dx * 0.6 + dy * 0.8; if (al > -14 && al < 330 && Math.abs(ac) < 94) return true; } return h.x > 6215; },
  hailStep(st, dt) {
    const H = st.H, in4 = H.some(h => h.x > 4880) && H.every(h => h.x < 6420) && st.phase === 'walk' && !st.circ[4].done; if (!in4) { st.hail = 0; st.met.length = 0; return; } const S = SPWALK.hail, was = st.hail; st.hail += dt; if (was < S.warn && st.hail >= S.warn) { Sfx.play('swSiren'); if (!st.told.hail) { st.told.hail = true; HUD.say('Meteors! Get behind a shield and hold on.', 4); } }
    if (st.hail >= S.per) st.hail = 0; const on = st.hail > S.on && st.hail < S.per - 0.3;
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
    if (s.t > 1.35 && !s.fired) { s.fired = true; Sfx.play('swShoot'); fxShake(0.35); FX.sparks(6440, 560, 26, '#ffd98a', -0.4, 0.6, 460); if (!G.manual && !reduceMotion) G.slow = 0.4; } if (s.fired) { const k = clamp((s.t - 1.35) / 0.55, 0, 1); s.x = 6440 + (cx - 6440) * k; s.y = 560 + (cy - 560) * k; if (k >= 1 && !s.hit) { s.hit = true; Sfx.play('stomp'); FX.word('GOT IT!', cx, cy - 90, '#8ff7e6', 34); FX.hit(cx, cy, { k: 1.4, col: '#bff2ff' }); hitStop(0.08); } }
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
      if (o.dead || Math.abs(o.x - c.x) > 700) continue; if (o.k === 'c') { if (o.x > c.x + 200) continue; const [p, q] = H, dx = q.x - p.x, dy = q.y - p.y, l2 = dx * dx + dy * dy || 1, u = clamp(((o.x - p.x) * dx + (o.y - p.y) * dy) / l2, 0, 1), d = Math.hypot(p.x + dx * u - o.x, p.y + dy * u - o.y); if (d < 22) { o.dead = true; st.cut++; st.zap = 1; FX.shards(o.x, o.y, 6, ['#bff2ff', '#6fd0f0', '#ffffff'], 260); FX.glint(o.x, o.y, '#a8f4ff', 13); if (st.cut % 2) Sfx.play('collect'); else Sfx.play('swZap'); } continue; }
      const cd = Math.hypot(o.x - c.x, o.y - c.y); if (cd < o.r + A.r - 4) { o.dead = true; fxShake(0.3); Sfx.play('stomp'); FX.shards(o.x, o.y, 20, o.k === 'i' ? ['#bff2ff', '#6fd0f0', '#ffffff'] : ['#8f8a94', '#c4bfca', '#5a5668'], 460); FX.ring(o.x, o.y, 80, '#ffffff', 6, 0.35); if (o.k === 'i') FX.word('CRUNCH!', o.x, o.y - 50, '#bff2ff', 26); continue; }
      for (const h of H) if (h.stun <= 0 && Math.hypot(o.x - h.x, o.y - h.y) < o.r + 12) { o.dead = true; this.knock(st, h, -300, (h.y < o.y ? -1 : 1) * 260, 'Bonk!'); FX.shards(o.x, o.y, 16, ['#8f8a94', '#c4bfca', '#5a5668'], 380); }
    }
    if (Math.random() < dt * 60) fxAdd({ kind: 'soft', x: c.x - 40 + Math.random() * 20, y: c.y + (Math.random() - 0.5) * 90, vx: c.v * 0.3 - 200 * Math.random(), vy: (Math.random() - 0.5) * 60, life: 0.9, size: 2 + Math.random() * 4, col: Math.random() < 0.5 ? 'rgba(190,242,255,0.8)' : 'rgba(255,255,255,0.8)', grav: 0 });
    if (Math.floor(c.t * 1.4) !== Math.floor((c.t - dt) * 1.4)) Sfx.play('swWhoosh'); Cam.lead = { x: c.x + 420, y: c.y };
    if (c.x >= A.x1) { st.phase = 'walk'; st.home = true; Cam.lead = null; Cam.cfg.pad = [230, 170]; st.gone = { x: c.x, y: c.y, t: 0 }; if (!G.manual && !reduceMotion) { G.slow = 0.35; st.slowT = 0.7; } Sfx.play('swGo'); FX.word('LET GO!', c.x, c.y - 100, '#ffd98a', 38); H.forEach(h => { h.vx = 300; h.vy = clamp((510 - h.y) * 0.9, -120, 120); h.stun = 0; h.fuel = 1; h.auto = false; }); st.ck = st.grips.filter(g => g.net).slice(0, 2); HUD.chapter('Dawn Station', 'Catch the net, then wake her up'); }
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
      const k = h.stun > 0 ? 0 : 1; if (o.g) { h.fuel = Math.min(1, h.fuel + dt * 0.7); h.vx += o.inX * 620 * dt; h.vy += o.inY * 620 * dt; }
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
      else if (s.plate) { const dx = h.x - s.x, dy = h.y - s.y, al = dx * 0.8 - dy * 0.6, ac = dx * 0.6 + dy * 0.8; if (Math.abs(ac) < 100 && Math.abs(al) < 34) { const k = Math.sign(al) || 1; hit(0.8 * k, -0.6 * k, 34 - Math.abs(al)); } }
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
    this.circuits(st, dt); this.hailStep(st, dt); if (st.gone) { st.gone.t += dt; st.gone.x += 420 * dt; st.gone.y -= (60 + st.gone.t * 130) * dt; if (st.gone.t > 6) st.gone = null; }
    for (const k in st.lit) st.lit[k] = Math.min(1, st.lit[k] + dt * 0.8); SPACE.sun = approach(SPACE.sun, st.sunTo, dt * (st.phase === 'dawn' ? 0.22 : 0.05)); if (Math.abs((st.dayAt || 0) - SPACE.sun) > 0.02) { st.dayAt = SPACE.sun; Lumen.look({ day: 0.8 + 0.24 * SPACE.sun, dayCol: Brush.mix('#dfe9ff', '#fff2e0', SPACE.sun), vignette: 0.4 - 0.12 * SPACE.sun }); }
    st.rope.sw *= Math.exp(-dt * 5);
    // where the game thinks they are
    for (const h of H) { const p = ps[h.id]; p.x = h.x - p.w / 2; p.y = h.y - p.h / 2; p.vx = st.phase === 'comet' ? 0 : h.vx * 0.8; p.vy = 0; p.grounded = true; if (Math.abs(h.vx) > 30 || h.inX) p.face = Math.sign(h.inX || h.vx); }
    for (const q of Pickups.step()) { if (Pickups.got % 5 === 0) FX.word('+' + 1, q.x, q.y - 12, '#a8f4ff', 16); }
    // new parts
    const x = Math.max(...H.map(h => h.x)), at = [0, 1560, 3040, 4850], names = [['Blackout', 'Your tether is a power cable'], ['The Sun Wing', 'Power it, then grab the tip'], ['Sleepy Satellites', 'Pass the power on'], ['Meteor Shower', 'From shield to shield']]; for (let i = st.part + 1; i < 4; i++) if (x >= at[i]) { st.part = i; HUD.chapter(...names[i]); }
    if (st.phase === 'dawn') { st.end += dt; if (Math.random() < dt * 5) { const a = Math.random() * 6.28; FX.glint(SPWALK.ring.x + Math.cos(a) * 250, SPWALK.ring.y + Math.sin(a) * 250, '#fff2c0', 16); } if (st.end > 1.6 && !st.party) { st.party = true; Sfx.play('roundWin'); FX.ring(SPWALK.ring.x, SPWALK.ring.y, 330, '#ffe9b0', 10, 0.9); } if (st.end > 5) levelClear(); }
  },

  // ---------- drawing
  lights(st, list, k, col = '#ffd98a') { if (!k) return; const V = Cam.view(); ctx.save(); ctx.globalAlpha = Math.min(1, k) * (k < 1 ? 0.5 + 0.5 * Math.sin(k * 60) : 1); for (const [x, y, r] of list) { if (x < V.x - 40 || x > V.x + V.w + 40) continue; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fff8dc'); g.addColorStop(0.65, '#ffd37a'); g.addColorStop(1, '#e8963c'); ctx.fillStyle = g; circle(x, y, r); ctx.fill(); Lumen.lamp(x, y, r * 9, col, 0.42 * k); } ctx.restore(); },
  back() {
    const st = G.mst; Props.draw('back'); const u = st.lit.dusk || 0; this.lights(st, [0, 1, 2, 3, 4].map(i => [70 + 400 * (i + 0.5) / 5, 556 + 132 * 0.36, 13]), u); this.lights(st, [[140, 540, 22]], u * 0.9, '#9affc0'); this.lights(st, [0, 1, 2].map(i => [1650 + 260 * (i + 0.5) / 3, 620 + 126 * 0.36, 12]), st.lit.hub || 0); this.lights(st, [0, 1].map(i => [SPWALK.gun.x - 110 + 220 * (i + 0.5) / 2, SPWALK.gun.y + 36, 11]), st.lit.gun || 0);
    const { sp, put } = SPWALKu, C = SPWALK.crane; if (Cam.see(C.x, C.y, 420)) { put(sp('arm', 380, 60, 44, 30, SPWALKart.craneArm), C.x, C.y, st.crane.a); if (st.crane.on) { const x = C.x + Math.cos(st.crane.a) * 332, y = C.y + Math.sin(st.crane.a) * 332; Lumen.lamp(x, y, 130, '#ffcf6a', 0.7); } }
    this.wingDraw(st);
    if (Cam.see(SPWALK.ring.x, SPWALK.ring.y, 700)) { const d = st.lit.dawn || 0; ctx.save(); ctx.translate(SPWALK.ring.x, SPWALK.ring.y); ctx.rotate(st.ring.a * 0.4); blitSprite(sp('hab', 560, 560, 280, 280, SPWALKart.hab, 1.1), 0, 0); if (d < 1) { ctx.globalAlpha = 1 - d; ctx.fillStyle = 'rgba(8,14,34,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 268, 0, 6.3); ctx.arc(0, 0, 204, 6.3, 0, true); ctx.fill(); } ctx.restore(); if (d >= 1) for (let i = 0; i < 6; i++) { const a = st.ring.a * 0.4 + i * 1.05; Lumen.lamp(SPWALK.ring.x + Math.cos(a) * 236, SPWALK.ring.y + Math.sin(a) * 236, 120, '#ffd98a', 0.6); } }
  },
  wingDraw(st) {
    const w = SPWALK.wing, u = st.wing.u, V = Cam.view(); if (V.x > w.x + 1000 || V.x + V.w < w.x - 30) return; const L = Math.max(0.055, u) * w.n * w.seg, sw = L / w.n, on = st.wing.on, y = w.y, sway = x => Math.sin(x / 160 + st.wing.t) * 5;
    for (const s of [-1, 1]) for (let i = 0; i < w.n; i++) { const x = w.x + 14 + i * sw, sp = SPWALKu.sp('cell' + (on ? 1 : 0) + i % 4, 70, 84, 4, 4, c => SPACE.cell(c, 0, 0, 60, 74, i % 4 + 2, on)); if (x > V.x + V.w || x + sw < V.x) continue; ctx.save(); ctx.translate(x, y + (s < 0 ? -80 : 6) + sway(x)); const f = 0.5 + 0.5 * Math.cos((1 - u) * 1.4); ctx.transform(sw / w.seg * (0.94 + f * 0.06), (i & 1 ? 1 : -1) * (1 - u) * 0.12, 0, 1, 0, 0); blitSprite(sp, 0, 0); if (on && st.lit.wing) { const k = (st.wing.t * 0.6 - i * 0.12) % 3; if (k > 0 && k < 0.5) { ctx.fillStyle = 'rgba(255,255,255,' + 0.5 * (1 - k * 2) + ')'; ctx.fillRect(0, 0, 60, 74); } } ctx.restore(); }
    ctx.lineCap = 'round'; for (const [lw, col] of [[9, '#141a2c'], [6, '#e8b85a'], [2, '#fff0c0']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const x = w.x + (L + 20) * k / 20; ctx.lineTo(x, y + sway(x) - (lw < 3 ? 2 : 0)); } ctx.stroke(); }
    const x = w.x + 20 + L; ctx.strokeStyle = '#141a2c'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y - 82 + sway(x)); ctx.lineTo(x, y + 84 + sway(x)); ctx.stroke(); ctx.strokeStyle = '#e8b85a'; ctx.lineWidth = 5; ctx.stroke(); if (on) { Lumen.lamp(x, y - 80, 90, '#ffcf6a', 0.6); ctx.fillStyle = Math.sin(G.clock * 6) > 0 ? '#ffde8a' : '#a8702a'; circle(x, y - 86 + sway(x), 5); ctx.fill(); }
  },
  draw() {
    const st = G.mst, { sp, put } = SPWALKu, t = G.clock, V = Cam.view(); Props.draw('mid');
    // the cables that wait for power, and the ones that have it
    const wires = [[[850, 445, 850, 640, 700, 640], st.circ[0], true], [[965, 566, 1000, 700, 1290, 740], st.circ[0]], [[2076, 587, 2104, 598, 2128, 560], st.circ[1]], [[6322, 530, 6340, 560, 6370, 590], st.circ[4]]]; for (const [q, c, src] of wires) { if (q[0] > V.x + V.w + 300 || q[0] < V.x - 400) continue; const on = src || c.done; for (const [lw, col] of [[6, '#141a2c'], [3, on ? '#5fe6d8' : '#5a4a48']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2], q[3], q[4], q[5]); ctx.stroke(); } if (on) { const u = t * 0.8 % 1, x = (1 - u) * (1 - u) * q[0] + 2 * u * (1 - u) * q[2] + u * u * q[4], y = (1 - u) * (1 - u) * q[1] + 2 * u * (1 - u) * q[3] + u * u * q[5]; ctx.fillStyle = '#ffffff'; circle(x, y, 3.4); ctx.fill(); } }
    for (const s of st.sats) if (Cam.see(s.x, s.y, 200)) { if (s.kind === 1 && st.tug) { put(sp('tug', 120, 130, 110, 65, SPWALKart.tug), s.x, s.y); if (st.tug.go && st.tug.t < 1) for (const y of [-43, 43]) { const l = 40 + Math.random() * 26, g = ctx.createLinearGradient(s.x - 104, 0, s.x - 104 - l, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#8fe0ff'); g.addColorStop(1, 'rgba(80,160,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s.x - 102, s.y + y - 12); ctx.quadraticCurveTo(s.x - 110 - l, s.y + y, s.x - 102, s.y + y + 12); ctx.fill(); Lumen.lamp(s.x - 120, s.y + y, 120, '#7fd4ff', 0.8); } } put(sp('sat' + s.kind + (s.on ? 1 : 0), 236, 150, 118, 80, c => SPACE.sat(c, s.kind, s.on)), s.x, s.y, s.a); if (s.on) Lumen.lamp(s.x, s.y, 120, '#8ff7e6', 0.4); }
    for (const [i, [x, y]] of SPWALK.plates.entries()) if (Cam.see(x, y, 160)) put(sp('shield' + i, 250, 110, 125, 55, c => SPACE.plate(c, 196, 58, 3 + i, ['#93a3bd', '#a89a96', '#8f9bb3', '#9aa89e'][i])), x, y, 0.927);
    if (Cam.see(SPWALK.gun.x + 60, SPWALK.gun.y - 30, 160)) put(sp('barrel', 150, 60, 36, 30, SPWALKart.barrel), SPWALK.gun.x + 60, SPWALK.gun.y - 30, -0.38);
    if (Cam.see(15650, 520, 260)) this.net(st);
    // the ring the last sockets sit on
    if (Cam.see(SPWALK.ring.x, SPWALK.ring.y, 160)) { const r = SPWALK.ring; for (const [lw, col] of [[15, '#141a2c'], [11, '#8d98b0'], [4, '#e8edf6']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; circle(r.x, r.y, r.r); ctx.stroke(); } const k = st.lit.dawn || 0, q = ctx.createRadialGradient(r.x, r.y, 2, r.x, r.y, 46); q.addColorStop(0, k ? '#ffffff' : '#3a4562'); q.addColorStop(0.5, k ? '#ffe08a' : '#222a42'); q.addColorStop(1, k ? 'rgba(255,190,90,0.2)' : '#141a2c'); ctx.fillStyle = q; circle(r.x, r.y, 46); ctx.fill(); ctx.strokeStyle = '#8d98b0'; ctx.lineWidth = 5; circle(r.x, r.y, 47); ctx.stroke(); if (k) Lumen.lamp(r.x, r.y, 420, '#ffd98a', 0.55 * k); }
    // handles
    const next = st.circ.find(c => !c.done); for (const g of st.grips) { if (g.off || g.net || !Cam.see(g.x, g.y, 40)) continue; if (g.sock) { put(sp('sock' + (g.live ? 1 : 0), 42, 42, 21, 21, c => SPACE.socket(c, g.live)), g.x, g.y, g.a); Lumen.lamp(g.x, g.y, 74, g.live ? '#6ff0dc' : '#ff8a4a', g.live ? 0.7 : 0.35 + 0.25 * Math.sin(t * 5)); if (next && (this.same(g, next.a) || this.same(g, next.b))) { ctx.strokeStyle = g.live ? '#8ff7e6' : '#ffb070'; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4); circle(g.x, g.y, 25 + Math.sin(t * 4) * 2); ctx.stroke(); ctx.globalAlpha = 1; } } else put(sp('grip', 40, 26, 20, 11, c => SPACE.grip(c)), g.x, g.y, g.a); }
    Pickups.draw(); this.cometDraw(st); this.meteors(st); this.tether(st); for (const h of st.H) this.hero(st, h);
    if (st.phase === 'dawn') for (let i = 0; i < 6; i++) { const a = t * 0.5 + i * 1.047, k = clamp(st.end * 0.8 - i * 0.15, 0, 1), r = 900 - 580 * k * (2 - k); ctx.save(); ctx.translate(SPWALK.ring.x + Math.cos(a) * r, SPWALK.ring.y + Math.sin(a) * r * 0.98); ctx.rotate(Math.sin(t * 4 + i) * 0.25); SPACE.bleep(ctx, t + i); ctx.restore(); }
    if (st.tow) { const h = st.H; ctx.save(); ctx.translate((h[0].x + h[1].x) / 2 + 34, Math.min(h[0].y, h[1].y) - 54); SPACE.bleep(ctx, t); ctx.restore(); }
  },
  net(st) { const f = (u, v) => [15530 + u * 230 + Math.sin(v * 3 + G.clock) * 5, 410 + v * 240 + u * 28 + Math.sin(u * 4 + G.clock * 1.3) * 6]; ctx.lineCap = 'round'; for (const [w, col] of [[5, '#141a2c'], [2.6, '#f2a92e']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 6; i++) for (let k = 0; k <= 10; k++) { const [x, y] = f(i / 6, k / 10); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } for (let i = 0; i <= 6; i++) for (let k = 0; k <= 10; k++) { const [x, y] = f(k / 10, i / 6); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } for (const g of st.grips) if (g.net) { ctx.fillStyle = '#141a2c'; circle(g.x, g.y, 8); ctx.fill(); ctx.fillStyle = '#ffd98a'; circle(g.x, g.y, 5.6); ctx.fill(); } },
  meteors(st) {
    const S = SPWALK.hail, on = st.hail; if (on > S.warn && on < S.on) { const k = (on - S.warn) / (S.on - S.warn), V = Cam.view(); ctx.save(); ctx.strokeStyle = 'rgba(255,170,110,' + 0.28 * (0.5 + 0.5 * Math.sin(k * 28)) + ')'; ctx.lineWidth = 3; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -G.clock * 260; for (let i = 0; i < 9; i++) { const x = V.x + V.w * (0.2 + i * 0.16); ctx.beginPath(); ctx.moveTo(x, V.y); ctx.lineTo(x - V.h * 1.333, V.y + V.h); ctx.stroke(); } ctx.restore(); }
    for (const m of st.met) { const l = 70 + m.r * 6, x2 = m.x - SPWALK.dir[0] * l, y2 = m.y - SPWALK.dir[1] * l, g = ctx.createLinearGradient(m.x, m.y, x2, y2); g.addColorStop(0, 'rgba(255,226,150,0.95)'); g.addColorStop(0.35, 'rgba(255,140,70,0.6)'); g.addColorStop(1, 'rgba(255,90,60,0)'); ctx.strokeStyle = g; ctx.lineWidth = m.r * 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(x2, y2); ctx.stroke(); SPWALKu.put(SPWALKu.sp('met', 40, 40, 20, 20, c => SPACE.rock(c, 16, 41, { mid: '#a0705a' })), m.x, m.y, m.t * 9, m.r / 14); if (m.r > 11) Lumen.lamp(m.x, m.y, 90, '#ff9a5a', 0.7); }
  },
  cometDraw(st) {
    const t = G.clock, { sp, put } = SPWALKu, head = (x, y, a, k = 1) => { const L = 620; for (const [w, col, al] of [[150, '#3f9ad8', 0.3], [96, '#7fd0f4', 0.42], [48, '#d8f6ff', 0.6]]) { const g = ctx.createLinearGradient(x + Math.cos(a) * w * 0.5, y + Math.sin(a) * w * 0.5, x - Math.cos(a) * L, y - Math.sin(a) * L); g.addColorStop(0, Brush.a(col, 0)); g.addColorStop(w * 0.5 / (L + w * 0.5), Brush.a(col, al * k)); g.addColorStop(1, Brush.a(col, 0)); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(10, w * 0.5); ctx.bezierCurveTo(10 + w * 0.62, w * 0.45, 10 + w * 0.62, -w * 0.45, 10, -w * 0.5); for (let i = 1; i <= 12; i++) ctx.lineTo(10 - i / 12 * L, -w * (0.5 + i / 24) + Math.sin(i * 1.3 - t * 14) * 5 * (i / 6)); for (let i = 12; i >= 0; i--) ctx.lineTo(10 - i / 12 * L, w * (0.5 + i / 24) + Math.sin(i * 1.7 - t * 12) * 5 * (i / 6)); ctx.closePath(); ctx.restore(); ctx.fill(); }
      ctx.strokeStyle = 'rgba(235,252,255,0.75)'; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { const u = (t * 1.7 + i * 0.137) % 1, q = ((i * 53) % 130) - 65, bx = x - Math.cos(a) * u * L + Math.sin(a) * -q, by = y - Math.sin(a) * u * L + Math.cos(a) * q; ctx.globalAlpha = (1 - u) * 0.8; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - Math.cos(a) * 46, by - Math.sin(a) * 46); ctx.stroke(); } ctx.globalAlpha = 1; put(sp('comet', 190, 190, 95, 95, c => SPACE.comet(c, 62)), x, y, Math.sin(t * 0.8) * 0.2 + t * 0.3); Lumen.lamp(x, y, 330, '#8fe4ff', 0.9); };
    if (st.phase === 'shoot') { const s = st.sh; head(s.cx, s.cy, 0.2); if (s.fired) { ctx.strokeStyle = '#141a2c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(6440, 560); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.strokeStyle = '#e8edf6'; ctx.lineWidth = 3; ctx.stroke(); put(sp('harp', 60, 30, 24, 15, SPWALKart.harpoon), s.x, s.y, Math.atan2(s.y - 560, s.x - 6440)); } }
    if (st.gone) head(st.gone.x, st.gone.y, -0.4 - Math.min(0.8, st.gone.t * 0.2)); if (st.phase !== 'comet') return; const c = st.comet;
    for (const o of st.course) { if (o.dead || !Cam.see(o.x, o.y, 90)) continue; if (o.k === 'c') { const s = 1 + Math.sin(t * 5 + o.x) * 0.1; put(sp('crys', 34, 40, 17, 20, q => { q.fillStyle = '#123a5a'; q.beginPath(); q.moveTo(0, -17); q.lineTo(10, -3); q.lineTo(5, 15); q.lineTo(-6, 15); q.lineTo(-10, -2); q.fill(); q.fillStyle = '#8fe8ff'; q.beginPath(); q.moveTo(0, -14.6); q.lineTo(-7.6, -2); q.lineTo(-4.4, 13); q.lineTo(0, 13); q.fill(); q.fillStyle = '#3fb4e0'; q.beginPath(); q.moveTo(0, -14.6); q.lineTo(7.6, -3); q.lineTo(3.8, 13); q.lineTo(0, 13); q.fill(); q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(-1, -11); q.lineTo(-5, -2); q.lineTo(-2, -2); q.fill(); }), o.x, o.y, Math.sin(t * 2 + o.y) * 0.15, s); if (o.y % 3 < 1) Lumen.lamp(o.x, o.y, 60, '#7fe4ff', 0.5); } else { const ice = o.k === 'i'; put(sp('rk' + (ice ? 'i' : 'r') + Math.round(o.x) % 4, 150, 150, 75, 75, q => SPACE.rock(q, 60, 50 + Math.round(o.x) % 4 + (ice ? 9 : 0), ice ? { mid: '#8ec4dc', ice: '#d8f8ff' } : { mid: ['#8f8a94', '#a08578', '#7f8898', '#94846f'][Math.round(o.x) % 4] })), o.x, o.y, o.a + t * o.w, o.r / 60); } }
    { const V = Cam.view(); ctx.strokeStyle = 'rgba(210,236,255,0.35)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < 26; i++) { const sp = 700 + i * 61 % 600, x = V.x + V.w - ((t * sp + i * 173) % (V.w + 200)), y = V.y + (i * 97 % 100) / 100 * V.h; ctx.moveTo(x, y); ctx.lineTo(x + sp * 0.07, y); } ctx.stroke(); }
    head(c.x, c.y, Math.atan2(SPWALK.path(c.x + 60) - SPWALK.path(c.x), 60)); for (const h of st.H) { const mx = (c.x + h.x) / 2, my = (c.y + h.y) / 2 + 10; for (const [w, col] of [[5, '#141a2c'], [2.4, '#e8edf6']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(c.x - 30, c.y + (h.ry > 0 ? 24 : -24)); ctx.quadraticCurveTo(mx, my, h.x, h.y); ctx.stroke(); } }
  },
  bend(st) { const [a, b] = st.H, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, L = st.phase === 'comet' ? 236 : SPWALK.TL, sl = Math.sqrt(Math.max(0, L * L - d * d)) * 0.42 + st.rope.sw * 10, nx = -dy / d, ny = dx / d, w = Math.sin(G.clock * 1.1) * 0.5 + 0.7; return u => { const s = Math.sin(u * Math.PI) * sl * w + Math.sin(u * 9 + G.clock * 3) * sl * 0.07 * Math.sin(u * Math.PI); return [a.x + dx * u + nx * s, a.y + dy * u + ny * s]; }; },
  tether(st) { const f = this.bend(st); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, col] of [[8, '#0e1426'], [5, st.taut ? '#ffd98a' : '#dfe6f0'], [1.6, st.taut ? '#ffffff' : '#8f9bb3']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const q = f(i / 18); ctx.lineTo(q[0], q[1]); } ctx.stroke(); } ctx.strokeStyle = '#ff7f48'; ctx.lineWidth = 2; ctx.setLineDash([5, 13]); ctx.beginPath(); for (let i = 0; i <= 18; i++) { const q = f(i / 18); ctx.lineTo(q[0], q[1]); } ctx.stroke(); ctx.setLineDash([]); if (st.zap > 0.05) { SPACE.zap(0, 0, st.H[1].x - st.H[0].x, st.H[1].y - st.H[0].y, st.zap, f); for (const u of [0.15, 0.5, 0.85]) { const q = f(u); Lumen.lamp(q[0], q[1], 130, '#8fe8ff', 0.8 * st.zap); } } else if (st.phase === 'comet') { const q = f(0.5); Lumen.lamp(q[0], q[1], 90, '#8fe8ff', 0.4); } },
  hero(st, h) {
    const p = G.players[h.id], g = h.g; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
    if (h.jet) { const a = Math.atan2(-h.inY, -h.inX) - h.a, l = 13 + Math.random() * 8; ctx.save(); ctx.rotate(a); const q = ctx.createLinearGradient(10, 0, 12 + l, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.4, '#9fe6ff'); q.addColorStop(1, 'rgba(90,170,255,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(10, -5); ctx.quadraticCurveTo(16 + l, 0, 10, 5); ctx.fill(); ctx.restore(); }
    drawPlayer(Object.assign({}, p, { alive: true, x: -p.w / 2, y: -p.h / 2, vx: 0, vy: 0, stun: h.stun > 0 ? h.stun : 0, grounded: false, pose: g ? 'hang' : h.stun > 0 ? null : 'swim', mood: h.stun > 0 ? null : st.phase === 'dawn' ? 'happy' : st.phase === 'comet' || st.phase === 'shoot' ? 'wow' : st.zap > 0.5 ? 'fierce' : st.hail > SPWALK.hail.warn && !this.shaded(st, h) ? 'scared' : null, sx: 1, sy: 1 })); ctx.restore();
    const f = Math.cos(h.a) * (p.face || 1) >= 0 ? 1 : -1; Lumen.lamp(h.x + f * 26, h.y - 6, 120, '#fff2d0', 0.5);
  },
  drawTop() { const st = G.mst; if (st.phase !== 'walk') return; for (const h of st.H) if (!h.g && h.fuel < 0.98) { ctx.strokeStyle = 'rgba(10,14,28,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(h.x, h.y, 25, -2.2, -0.94); ctx.stroke(); ctx.strokeStyle = h.fuel < 0.3 ? '#ff8a5a' : '#9fe6ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, 25, -2.2, -2.2 + 1.26 * h.fuel); ctx.stroke(); } },
  hud() {
    const st = G.mst, H = st.H; HUD.count(0, c => PICKUP_ART.spark(c, 0), Pickups.got + st.cut, Pickups.total + st.cutAll); if (G.mode !== 'play' || st.tow || st.phase !== 'walk') return; const c = st.circ.find(q => !q.done);
    for (const h of H) {
      const o = H[1 - h.id], id = h.id; if (h.g) { const pair = c && (this.same(h.g, c.a) || this.same(h.g, c.b)); if (pair && !(o.g && this.closed(c, h.g, o.g))) continue; if (!o.g && st.part < 1 && G.time < 26) HUD.prompt(id, ['left', 'right'], 'Swing ' + (id ? 'Pip' : 'Bo')); else if (h.auto && o.g && G.time > 1 && !pair && st.part < 1 && id === 0) HUD.prompt(id, 'act', 'Tap: let go'); }
      else { const g = this.near(st, h); if (g && !G.players[id].input.act) HUD.prompt(id, 'act', g.sock ? 'Hold: plug in!' : 'Hold on!'); }
    }
    if (c && c.a.live && Math.abs(H[0].x - c.a.x) < 520) for (const g of [c.a, c.b]) if (!H.some(h => this.same(h.g, g))) HUD.point(g.x, g.y - 30, { col: g.live ? '#8ff7e6' : '#ffb070', text: g.live ? 'Live' : 'Dead' });
    if (st.crane.on && !st.crane.dir && st.crane.u <= 0 && H.some(h => h.x < 1250)) { const g = st.grips.filter(q => q.host === 'crane').find(q => !H.some(h => h.g === q)); if (g) HUD.point(g.x, g.y - 24, { text: 'Hop on' }); }
    if (st.tug && !st.tug.go) for (const g of st.grips) if (g.s === st.sats[2] && g.sock && !H.some(h => h.g && h.g.s === g.s) && !H.some(h => h.g === g)) HUD.point(g.x, g.y - 26, { text: 'Hold on' });
  },
};

/* ---------- the music: a light, hopping tune for the station, a faster one in the same key for the comet ---------- */
{
  const TUNE = { A: ['4 - 6 8 - 6 4 -', '5 - 8 10 - 8 5 -', '7 - 9 11 - 9 7 -', '8 - 6 5 4 - - .'], B: ['11 - 10 9 - 7 - -', '10 - 8 7 - 5 - -', '9 - 7 6 - 4 - 6', '8 - 9 - 11 - - .'] };
  SONGS.spacewalk = {
    bpm: 112, vol: 0.27, root: 62, scale: 'lydian', form: ['A', 'A', 'B', 'A'],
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
