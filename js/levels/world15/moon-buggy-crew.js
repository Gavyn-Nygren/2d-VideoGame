/* Pip & Bo - 15-3 Moon Buggy Crew (mode 'buggy', team). Rebuilt Dec 2026 as one long drive across a moon.
   The escape pod of 15-2 has crashed on a moon. The last rocket home leaves from the far side of it.

   Pip drives (left / right; in the air they tip the buggy; jump: hop; act: a burst from the rockets).
   Bo works the claw (four ways; hold act: grab, let go: throw).
   The claw fills the rocket tanks with crystals, so good grabbing makes long jumps, and it does what wheels can't:
     hooks over canyons   the buggy swings from its own arm; Pip pumps, Bo lets go
     the plug             Bo holds its chain, Pip backs up
     the cable            the buggy hangs under a trolley; Bo reels it up and down past the stone teeth
     the worm             eats moon cheese, and buggies. Three cheeses make a friend, who carries them over the dust sea
     the rocket           has a ring on its side, and it is not going to land again
   There is no way to lose for good: a fall puts the buggy back at the last flag, the worm spits it out.

   The buggy is one stiff body on two sprung wheels, against land with any outline (Crag). MODES.buggy.body() is all of its
   physics and touches nothing but the buggy it is given: the computer driver (js/cpu/levels/world15/moon-buggy-crew.js) looks
   ahead with it. The course is laid by mbugCourse(), like a pen that only goes on: go, bump, lip, gap.
   Pictures, light, scenes and music: moon-buggy-art.js. */
'use strict';

const mbugMix = (a, b, k) => a + (b - a) * k;

const MBUG = {
  G: 560, R: 18, WX: 37, WY: 15, I: 1500, K: 52, K2: 620, SAG: 12,       // moon gravity; the wheels: size, place, springs
  ACC: 620, VMAX: 372, REV: 200, BRK: 900, HOP: 305,
  BURN: 0.85, BACC: 1000, BMAX: 570, TANK: 3, FILL: 6,                     // the rockets: secs a burst, push, top speed; bursts, secs for the first one to come back
  PV: [-41, -36], LMIN: 52, LMAX: 196, CLAW: 620, GRAB: 42, REEL: 150,     // the arm's shoulder on the buggy, its reach, how fast the claw goes, how near is near enough
  SEA: 150, WORM: 78, FULL: 4,
};

function mbugCourse() {
  const F = [], Q = [], way = [], C = { F, Q, way, cr: [], hooks: [], rocks: [], moons: [], flags: [], mush: [], walls: [], cheese: [], ribs: [], parts: [], lips: [], at: {} };
  let P, x, y; const ss = u => u * u * (3 - 2 * u), put = () => { P.push([x, y]); way.push([x, y]); };
  const start = (X, Y, cl) => { x = X; y = Y; P = cl ? [[X + 26, Y + 640], [X - 2, Y + 240], [X - 12, Y + 60], [X - 8, Y + 13]] : []; put(); F.push(P); };
  const run = (len, f) => { const n = Math.max(2, Math.round(len / 60)), X = x, Y = y; for (let i = 1; i <= n; i++) { x = X + len * i / n; y = Y + f(i / n); put(); } };
  const go = (len, dy = 0) => run(len, u => dy * ss(u)), bump = (len, h) => run(len, u => -h * Math.pow(Math.sin(Math.PI * u), 2)), lip = (len, h) => run(len, u => -h * u * u);
  const cliff = () => { P.push([x + 8, y + 13], [x + 12, y + 60], [x + 2, y + 240], [x - 26, y + 640]); }, gap = (w, dy = 0) => { cliff(); start(x + w, y + dy, true); C.lips.push({ x, y }); };
  const arc = (n, dx0, dy0, dx1, dy1, up = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; C.cr.push([x + dx0 + (dx1 - dx0) * u, y + dy0 + (dy1 - dy0) * u - Math.sin(u * Math.PI) * up]); } };
  const flag = (dx = 0) => C.flags.push({ x: x + dx, y }), moon = (dx, dy = 0, on = '') => C.moons.push({ x: x + dx, y: y + dy, on }), rock = (dx, r = 27) => C.rocks.push({ x: x + dx, y: y - r, r }), hook = (dx, dy, o) => C.hooks.push(Object.assign({ x: x + dx, y: y + dy }, o)), part = (name, sub, dx = 0) => C.parts.push({ x: x + dx, name, sub }), mark = n => { C.at[n] = { x, y }; };

  // ---------- 1. Touchdown: the crash site
  start(-700, 1500); go(900); flag(20); mark('pod'); go(330, -14); arc(5, 60, -118, 330, -118, 30); bump(420, -58); arc(4, 40, -96, 260, -96, 26); bump(400, 58); moon(-170, -60); go(170, 10);
  arc(6, 180, -130, 560, -120, 90); lip(330, 84); gap(250, 26); go(420, 20); flag(0);
  // ---------- 2. the Crater Sea: jumps, stones, the first hook, falling stars
  part('The Crater Sea', 'Low gravity. Big jumps.', -120); go(160); arc(6, 60, -90, 470, 130, 0); go(500, 230); go(170); arc(7, 420, -210, 1130, -300, 130); lip(620, 250); gap(350, 40); go(420, 30); moon(140, 0); go(260); rock(80); rock(230, 31); arc(4, 60, -150, 330, -150, 20); go(560, -20); bump(420, 52);
  arc(4, -260, -110, -20, -150); flag(-60); go(140); mark('canA'); hook(415, -200); arc(6, 170, -60, 700, -80, -50); gap(880, 0); go(330, 20); moon(60, -150, 'post'); go(120); mark('met0'); go(420); arc(3, 0, -140, 190, -140, 20); bump(380, 60); go(300); arc(3, -60, -140, 160, -140, 20); bump(420, -60); mark('met1'); go(240);
  flag(-250); hook(400, -200); hook(930, -226); arc(5, 190, -50, 590, -60, -50); arc(5, 740, -80, 1130, -70, -40); mark('canB'); gap(1310, 20); go(430);
  // ---------- 3. the caves
  go(300); mark('mouth'); part('The Crystal Caves', 'Pull the plug!', -420); flag(-330); go(260); const cave0 = x; arc(8, 160, 40, 900, 590, 0); go(1280, 770); arc(4, -120, -110, 150, -110, 20); go(330); flag(-250);
  // glowing caps over a pit of crystals
  mark('mush'); for (const d of [420, 890, 1340]) C.mush.push({ x: x + d, y: y + 26, r: 92 }); C.mush.forEach((m, i, L) => { m.to = i < L.length - 1 ? L[i + 1].x : x + 1770; }); arc(4, 70, -120, 360, -90, 70); arc(5, 500, -120, 810, -120, 130); arc(5, 970, -120, 1270, -120, 130); gap(1640, 0); go(300); moon(-90, 0); go(260);
  // the lake, under the cable
  flag(-160); mark('lake'); const L0 = x, LY = y; C.zip = { x0: x - 40, x1: x + 1980, y0: y - 236, y1: y - 206 }; C.teeth = [[x + 560, 1], [x + 980, -1], [x + 1390, 1], [x + 1700, -1]]; arc(4, 150, -20, 420, -10, 0); arc(3, 520, 8, 620, 8, 0); arc(4, 880, -130, 1090, -130, 24); arc(3, 1340, 14, 1450, 14, 0); arc(3, 1640, -126, 1770, -126, 10); gap(1960, 0); mark('shore');
  go(420); flag(-200); C.walls.push({ x: x + 220, y }); arc(4, 20, -70, 180, -70); go(560); moon(-110, 0); arc(4, 150, -70, 330, -70); C.walls.push({ x: x + 420, y }); go(700, 30); mark('vent'); const gx = x + 190, gy = y; go(330);
  // up the shaft, back to the light
  const top = 1450; P.push([x + 26, y - 30], [x + 36, y - 200], [x + 24, y - 520], [x + 38, y - 800]); x += 22; y = top; P.push([x + 4, y + 60], [x + 8, y + 12]); x += 30; put(); C.gey = { x: gx, w: 168, y: gy, top: top - 60 }; for (let i = 0; i < 9; i++) C.cr.push([gx + Math.sin(i * 1.1) * 70, gy - 210 - i * 96]);
  const g0 = x; go(560, 30); flag(60);
  // ---------- 4. the dunes, and what lives in them
  part('The Bone Dunes', 'What was that?', 40); C.scene4 = x - 420; go(330, -20); C.ribs.push([x - 260, 1], [x + 120, 0.8]); bump(560, 74); arc(4, -420, -190, -140, -190, 30); mark('worm'); go(200); const cheese = dx => C.cheese.push({ x: x + dx, y }); cheese(330); go(280, 24); bump(520, 82); cheese(80); arc(5, 160, -130, 420, -130, 40); go(420, 10); rock(-60, 26); cheese(240); bump(480, 66); lip(260, 62); flag(-300); arc(5, 20, -90, 300, -90, 70); gap(270, 30); go(360, 10); cheese(-90); C.ribs.push([x + 60, 1.1], [x + 330, 1.2], [x + 610, 0.9]); bump(620, 84); cheese(-300); flag(60); go(280); cheese(40); rock(180, 30); moon(330, 0); go(520, -14); lip(300, 74); arc(6, 10, -110, 330, -110, 90); gap(280, 20); flag(120); go(380); cheese(-140); bump(560, 90); cheese(-270); go(300, 16); cheese(0); bump(460, 60); go(360); mark('pier'); flag(-330); C.stock = [[x - 330, y - 22], [x - 262, y - 22], [x - 296, y - 60]];
  // ---------- 5. the dust sea, on somebody's back
  const px = x, py = y; C.sea = { x0: px, x1: px + 3900, y: py + MBUG.SEA }; for (let i = 0; i < 6; i++) arc(4, 620 + i * 500, -120 - (i % 3) * 50, 900 + i * 500, -120 - (i % 3) * 50, 40); gap(3900, -30);
  // ---------- 6. the launch valley
  mark('base'); part('Launch Valley', 'The rocket won’t wait', 60); go(420); flag(-60); go(200, 10); C.steam = [[x + 180, 0], [x + 520, 1.3]]; arc(3, 110, -170, 250, -170, 20); arc(3, 450, -190, 590, -190, 20); go(800); moon(-110, -150, 'post'); flag(-212); mark('crane'); hook(200, -205, { gx: x + 200, amp: 330, w: 1.05, crane: 1 }); arc(5, 180, -60, 760, -60, -40); gap(960, -20); go(400); flag(-100); mark('barrel');
  go(1150, -230); arc(4, -700, -180, -420, -220); arc(3, -260, -170, -90, -180); go(420); flag(-140); mark('ramp'); arc(6, 220, -100, 860, -330, -30); moon(120, 0); go(260); lip(860, 330); mark('lip'); C.rocket = { x: x + 560, y: y + 260 }; cliff(); start(x + 1500, y + 420, true); go(900);
  C.far = x; C.H = 3300;

  // the roof of the caves is one long lump of rock with hills on it
  const wy = X => { let i = 1; while (i < way.length - 1 && way[i][0] < X) i++; const a = way[i - 1], b = way[i], u = clamp((X - a[0]) / Math.max(1, b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * u; }; C.wy = wy;
  for (const f of C.flags) f.y = wy(f.x); for (const q of C.moons) if (!q.on && Math.abs(q.y - wy(q.x)) < 70) q.y = wy(q.x); for (const q of C.rocks) q.y = wy(q.x) - q.r; for (const q of C.cheese) q.y = wy(q.x) - 18;
  const m = C.at.mouth, roof = [], hill = []; for (let X = m.x + 90; X < gx - 100; X += 110) { const inL = X > L0 - 200 && X < L0 + 2160, inM = X > C.at.mush.x - 60 && X < C.at.mush.x + 1700; roof.push([X, wy(X) - (inM ? 440 : inL ? 400 : 312) + Math.sin(X * 0.013) * 26 + Math.sin(X * 0.031) * 14]); } for (let X = gx - 120; X > m.x + 60; X -= 150) hill.push([X, top - 470 + Math.sin(X * 0.0031) * 60 + Math.sin(X * 0.011) * 26 + 440 * ss(clamp((X - gx + 1200) / 1080, 0, 1))]);
  Q.push([[m.x - 12, m.y - 250], [m.x + 40, m.y - 236], ...roof, [gx - 92, gy - 330], [gx - 98, gy - 560], [gx - 90, gy - 860], [gx - 96, top - 10], ...hill, [m.x + 20, m.y - 540], [m.x - 34, m.y - 440], [m.x - 6, m.y - 330]]);
  // stone teeth over the lake (1: from the roof, -1: out of the water)
  C.lake = { x0: L0, x1: L0 + 1960, y: LY + 300 }; const cy = X => C.zip.y0 + (C.zip.y1 - C.zip.y0) * clamp((X - C.zip.x0) / (C.zip.x1 - C.zip.x0), 0, 1) + 26 * Math.sin(Math.PI * clamp((X - C.zip.x0) / (C.zip.x1 - C.zip.x0), 0, 1)); C.zy = cy;
  for (const [X, s] of C.teeth) { const Y = s > 0 ? cy(X) + 124 : cy(X) + 176; if (s > 0) Q.push([[X - 92, wy(X) - 440], [X + 92, wy(X) - 440], [X + 44, Y - 150], [X + 24, Y - 40], [X + 11, Y - 4], [X - 11, Y - 4], [X - 24, Y - 40], [X - 48, Y - 150]]); else Q.push([[X - 13, Y + 3], [X + 13, Y + 3], [X + 30, Y + 50], [X + 58, Y + 180], [X + 92, C.lake.y + 260], [X - 92, C.lake.y + 260], [X - 54, Y + 180], [X - 28, Y + 50]]); }
  // the caps stand on stalks: the wheels only ever feel their tops
  return C;
}

(() => {
  const LV = LEVELS.find(l => l.name === 'Moon Buggy Crew'); for (const k of ['rooms', 'ownHUD', 'signs', 'switches', 'legend', 'medals', 'map', 'jobs', 'jobOf', 'jobSwap']) delete LV[k];
  Object.assign(LV, Land.make(1310, 110, m => { m.put(6, 48, '1'); m.put(8, 48, '2'); }), {
    big: true, ownStep: true, noFalls: true, noTiles: true, recordName: 'Moon Buggy Crew 2', act: { label: 'boost', labels: ['boost', 'grab'] }, scenes: ['mooncamp', 'mooncave', 'moondune', 'moonport', 'moonhome'],
    drawn: true,
    cam: { zoom: 1.15, min: 0.5, look: 0, pad: [200, 130], y: 0.5, leash: false },
    theme: { scene: 'mooncamp', terrain: 'metal', skyTop: '#081420', skyBot: '#274a5c', sun: 'rgba(0,0,0,0)', look: { day: 0.94, dayCol: '#f2f7ff', sun: [250, 40], sunCol: '#fff2d8', sunOff: true, rays: 0, haze: 0, shadow: 0.34, soft: 0.2, rim: 0.45, bloom: 0.2, vignette: 0.34, shadowTint: '#0c1c34', lightTint: '#fff6e6', sat: 1.02, contrast: 1.04 } },
    tip: 'Crystals fill the rockets, and only the claw can reach most of them. Low gravity: tip the buggy level before it lands.',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> drive, tip in the air <kbd>W</kbd> hop <kbd>F</kbd> rocket boost', bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> move the claw <kbd>/</kbd> grab, let go to throw' },
    signs: [], switches: {},
  });
})();

Object.assign(Sfx.extra, {
  mbPutt(p, id) { const k = MODES.buggy._rev || 0; this.tone(52 + k * 62, 0.1, 'sawtooth', 0.016 + k * 0.012, 46 + k * 50); this.noise(0.05, { f: 260 + k * 500, vol: 0.012 }); },
  mbHop() { this.tone(200, 0.2, 'triangle', 0.07, 470); this.noise(0.2, { f: 1800, to: 500, vol: 0.05 }); },
  mbLand() { this.tone(95, 0.12, 'triangle', 0.1, 46); this.noise(0.1, { f: 500, to: 160, vol: 0.08 }); this.tone(320, 0.05, 'square', 0.02, 210, 0.05); },
  mbBurn() { this.noise(0.8, { f: 600, to: 2600, vol: 0.12 }); this.tone(110, 0.7, 'sawtooth', 0.06, 390); this.tone(660, 0.2, 'triangle', 0.04, 1320); },
  mbEmpty() { this.tone(170, 0.08, 'square', 0.03, 120); this.noise(0.08, { f: 900, vol: 0.03, delay: 0.05 }); },
  mbFlip() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.055, null, i * 0.055)); },
  mbClaw() { this.tone(880, 0.04, 'square', 0.022, 520); this.noise(0.04, { f: 3200, vol: 0.04 }); },
  mbGrab() { this.tone(240, 0.09, 'square', 0.055, 130); this.noise(0.07, { f: 2200, to: 800, vol: 0.08 }); this.tone(1200, 0.1, 'triangle', 0.035, 900, 0.02); },
  mbLet() { this.tone(420, 0.12, 'triangle', 0.05, 760); this.noise(0.12, { f: 900, to: 2200, vol: 0.05 }); },
  mbThud() { this.tone(120, 0.12, 'square', 0.06, 60); this.noise(0.12, { f: 700, to: 200, vol: 0.09 }); },
  mbBoing() { this.tone(150, 0.36, 'sine', 0.12, 620); this.tone(300, 0.3, 'triangle', 0.05, 1200, 0.03); },
  mbSmash() { this.noise(0.4, { f: 5200, to: 1800, vol: 0.13 }); [1760, 2217, 2637, 3136].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.03, f * 0.7, i * 0.03)); this.tone(120, 0.16, 'square', 0.07, 60); },
  mbCreak() { this.tone(180, 0.3, 'sawtooth', 0.045, 120); this.noise(0.18, { f: 700, to: 1300, vol: 0.05 }); },
  mbPop() { this.tone(120, 0.24, 'sine', 0.16, 700); this.noise(0.5, { f: 400, to: 1800, vol: 0.14 }); },
  mbVent() { this.noise(1.7, { f: 500, to: 3000, vol: 0.13 }); this.tone(70, 1.4, 'sawtooth', 0.06, 210); },
  mbRumble() { this.tone(44, 1.1, 'sawtooth', 0.09, 34); this.noise(1.1, { f: 160, to: 90, vol: 0.12 }); },
  mbRoar() { this.tone(92, 0.95, 'sawtooth', 0.13, 58); this.tone(139, 0.8, 'square', 0.05, 74, 0.04); this.noise(0.95, { f: 420, to: 140, vol: 0.15 }); },
  mbChomp() { this.noise(0.1, { f: 900, vol: 0.15 }); this.tone(160, 0.12, 'square', 0.1, 60); this.tone(90, 0.16, 'square', 0.08, 50, 0.12); },
  mbYum() { this.tone(196, 0.16, 'triangle', 0.09, 262); this.tone(262, 0.3, 'triangle', 0.1, 392, 0.17); },
  mbPtui() { this.noise(0.22, { f: 700, to: 2600, vol: 0.12 }); this.tone(190, 0.26, 'sine', 0.12, 760); },
  mbStar() { this.tone(1900, 0.6, 'sine', 0.03, 500); this.noise(0.3, { f: 700, to: 120, vol: 0.15, delay: 0.6 }); this.tone(80, 0.3, 'triangle', 0.1, 40, 0.6); },
  mbAboard(p, id) { this.tone(784, 0.07, 'triangle', 0.05, 1047); this.tone(1175, 0.14, 'triangle', 0.05, 1568, 0.08); },
  mbFlag() { this.tone(587, 0.09, 'triangle', 0.045); this.tone(880, 0.18, 'triangle', 0.045, null, 0.08); },
  mbOops() { this.tone(420, 0.5, 'triangle', 0.08, 90); this.noise(0.3, { f: 900, to: 200, vol: 0.05, delay: 0.1 }); },
  mbLift() { this.noise(2.6, { f: 200, to: 1600, vol: 0.17 }); this.tone(55, 2.4, 'sawtooth', 0.09, 190); },
});

MODES.buggy = {
  medals: { bronze: 'Catch the rocket together', goals: [{ key: 'time', gold: 185, silver: 295 }, { key: 'gems', gold: 120, silver: 70, more: true, word: 'crystal', words: 'crystals' }, { key: 'moons', gold: 6, silver: 3, more: true, word: 'moonling', words: 'moonlings' }] },
  medalValues() { return { gems: Pickups.got, moons: G.mst.aboard.length }; },
  stats() { const st = G.mst; return [['Crystals', Pickups.got + ' of ' + Pickups.total], ['Moonlings aboard', st.aboard.length + ' of ' + st.C.moons.length], ['Flips', st.flips], ['Whoopsies', st.oops]]; },

  // ---------- the course as things in the world
  land(C) {
    if (this._land) return this._land;
    return (this._land = Crag.make({ key: 'mbug', floors: C.F, rocks: C.Q, step: 18, wob: 0, zoom: 1.12, seed: 31, soft: 11, pal: (x, y) => MOONland.pal(x, y, C), grow: MOONland.grows(C) }));
  },
  course() { return this._C || (this._C = mbugCourse()); },
  setup(st) {
    const C = this.course(); for (const f of C.flags) { f.on = false; f.t = f.fell = 0; } // (the course is kept between plays, its flags start down)
    Object.assign(st, { C, T: 0, phase: 'run', land: this.land(C), b: this.fresh(C.at.pod.x - 60, C.at.pod.y - 40), k: null, crate: null, far: 0, ck: C.flags[0], wipe: 0, oops: 0, flips: 0, bites: 0, hits: 0, aboard: [], flying: [], part: -1, told: {}, near: { solid: [], rock: [] }, eaten: 0, tug: 0, stars: [], starT: 1.2, vent: 0, ride: null, blow: null, rocket: null, idle: 0 });
    st.k = this.arm(st.b); st.b.boot = 0.75; st.b.tank = 1;
    for (const [x, y] of C.cr) Pickups.add('mooncrystal', x, y, { only: 9 });
    st.hooks = C.hooks.map((h, i) => ({ n: i, k: 'hook', x: h.x, y: h.y, vx: 0, vy: 0, h, x0: h.x, sw: 0 })); st.zip = { k: 'zip', x: C.zip.x0, y: C.zy(C.zip.x0), vx: 0, vy: 0, v: 0, on: false };
    const m = C.at.mouth; st.plug = { k: 'plug', x: m.x - 66, y: m.y - 92, vx: 0, vy: 0, done: false, u: 0, cx: m.x + 26, cy: m.y - 118, r: 122 };
    st.rocks = C.rocks.map((r, i) => ({ k: 'rock', n: i, x: r.x, y: r.y, x0: r.x, y0: r.y, r: r.r, vx: 0, vy: 0, a: i, w: 0, on: true, live: false })); st.cheese = C.cheese.map((c, i) => ({ k: 'cheese', n: i, x: c.x, y: c.y, x0: c.x, y0: c.y, r: 19, vx: 0, vy: 0, a: 0, w: 0, on: true })); st.stock = C.stock.map((c, i) => ({ k: 'cheese', n: 50 + i, x: c[0], y: c[1], x0: c[0], y0: c[1], r: 19, vx: 0, vy: 0, a: 0, w: 0, on: true, again: true, back: 0 }));
    st.moons = C.moons.map((m, i) => ({ k: 'moon', n: i, x: m.x, y: m.y - 11, on: true, post: m.on === 'post' })); st.walls = C.walls.map(w => ({ k: 'wall', x: w.x, y: w.y, on: true })); st.mush = C.mush.map(m => ({ ...m, q: 0, hitT: 9 }));
    st.worm = { m: 'sleep', x: C.at.worm.x - 600, y: C.at.worm.y + 200, v: 0, t: 0, fed: 0, jaw: 0, trail: [], lunge: 0, next: 3.4, a: 0 }; st.barrels = []; st.barT = 0; this.lists(st); this.sync(st); this.camera(st, 0, true);
  },
  fresh: (x, y) => ({ x, y, a: 0, vx: 0, vy: 0, w: 0, wh: [{ d: 0, on: 0, spin: 0 }, { d: 0, on: 0, spin: 0 }], on: 0, coy: 0, hopT: 0, burn: 0, tank: 1, air: 0, spun: 0, roof: 0, dir: 0, tip: false, tied: false, boot: 0, inv: 0, last: 0, ev: null, face: 1 }),
  arm: b => ({ ox: 86, oy: -76, vx: 0, vy: 0, hold: null, hungry: 0, held: false, L: 120, snap: 0, x: b.x, y: b.y }),
  pt(b, lx, ly) { const c = Math.cos(b.a), s = Math.sin(b.a); return { x: b.x + lx * c - ly * s, y: b.y + lx * s + ly * c }; },
  pivot(b) { return this.pt(b, MBUG.PV[0], MBUG.PV[1]); },

  // ---------- what is solid here: { nx, ny, d, vx, vy, o } the way out of it, how deep, how fast it moves, whose it is
  solid(st, b, x, y, r, T) {
    let h = st.land.hit(x, y, r), o = null; const N = st.near;
    for (const q of N.solid) { if (q.k === 'wall' && (b.burn > 0 || Math.abs(b.vx) > 455)) continue; const X = q.k === 'plug' ? q.cx : q.x, hw = q.k === 'plug' ? 96 : 13, Y0 = q.k === 'plug' ? q.cy - 140 : q.y - 330, Y1 = q.k === 'plug' ? q.cy + 130 : q.y + 6, px = clamp(x, X - hw, X + hw), py = clamp(y, Y0, Y1), dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d < r) { const e = d > 0.01 ? { nx: dx / d, ny: dy / d, d: r - d } : { nx: x < X ? -1 : 1, ny: 0, d: r + hw - Math.abs(x - X) }; if (!h || e.d > h.d) { h = e; o = q; } } }
    for (const q of N.rock) { const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy); if (d < r + q.r && d > 0.1 && (!h || r + q.r - d > h.d)) { h = { nx: dx / d, ny: dy / d, d: r + q.r - d, vx: q.vx, vy: q.vy }; o = q; } }
    const R = st.ride; if (R && R.up > 0.6 && R.end !== 2 && x > R.x - R.len - 40 && x < R.x) {
      const t = T - st.T, X = x - R.v * t, y0 = this.spine(R, X, T), y1 = this.spine(R, X + 6, T), l = Math.hypot(6, y1 - y0), nx = (y1 - y0) / l, ny = -6 / l, d = (y - y0) * -ny + r; if (d > 0 && d < 90 && (!h || d > h.d)) { h = { nx, ny, d, vx: R.v, vy: (this.spine(R, X, T + 0.03) - y0) / 0.03 }; o = R; }
      if (x > R.x - 150 - r && y > y0 - 240) { h = { nx: -1, ny: 0, d: x - (R.x - 150 - r), vx: R.v, vy: 0 }; o = R; }
    }
    if (h) h.o = o; return h;
  },
  // the worm's back while somebody rides it: a long low wave that travels to the tail, and leaps
  spine(R, x, T) { const u = (R.x - x) / R.len, t = T - u * 0.9; let y = R.y - 74 + (1 - R.up) * 260 - Math.sin(x * 0.0105 - T * 2.1) * 15 * clamp(u * 3, 0, 1); y += Math.pow(clamp((u - 0.8) / 0.2, 0, 1), 2) * 150; for (const [t0, h] of R.leaps) { const q = (t - t0) / 1.7; if (q > 0 && q < 1) y -= Math.sin(q * Math.PI) * h; } return y; },

  // ---------- the buggy, for one step. c: { dir, hop, burn, held }, tie: { x, y, vx, vy, L } when it hangs from its claw
  body(st, b, c, dt, T, tie) {
    const M = MBUG, co = Math.cos(b.a), si = Math.sin(b.a), ev = b.ev; if (b.hopT > 0) b.hopT -= dt; if (b.coy > 0) b.coy -= dt; if (b.on) b.tip = false; else if (c.dir !== b.dir) b.tip = c.dir !== 0; b.dir = c.dir;   // (a key held since the ground keeps driving; pressed afresh in the air it tips the buggy)
    if (c.burn && b.burn <= 0 && b.tank >= 1) { b.tank -= 1; b.burn = M.BURN; if (ev) ev.push(['burn']); } else if (c.burn && ev && b.tank < 1 && b.burn <= 0) ev.push(['empty']);
    const burning = b.burn > 0; if (burning) b.burn -= dt; if (b.tank < 1) b.tank = Math.min(1, b.tank + dt / M.FILL);
    let g = M.G * (c.held && b.vy < 0 && b.hopT > 0 ? 0.74 : 1); if (burning && !b.on) g *= 0.5; let ax = 0, ay = g, al = 0, on = 0; const cap = burning ? M.BMAX : M.VMAX;
    for (let i = 0; i < 2; i++) {
      const lx = i ? M.WX : -M.WX, rx = lx * co - M.WY * si, ry = lx * si + M.WY * co, h = this.solid(st, b, b.x + rx, b.y + ry, M.R, T), W = b.wh[i]; W.on = h ? 1 : 0; W.d = h ? Math.min(h.d, 17) : W.d * Math.exp(-dt * 14); if (!h) continue; on++; W.nx = h.nx; W.ny = h.ny;
      const vx = b.vx - b.w * ry - (h.vx || 0), vy = b.vy + b.w * rx - (h.vy || 0), vn = vx * h.nx + vy * h.ny, f = Math.max(0, M.K * Math.min(h.d, M.SAG) + Math.max(0, h.d - M.SAG) * M.K2 - vn * (vn < 0 ? 9.5 : 3.5)), F = Math.min(f, 9000);
      if (h.d > 20) { b.x += h.nx * (h.d - 20) * 0.7; b.y += h.ny * (h.d - 20) * 0.7; if (vn < 0) { b.vx -= h.nx * vn * 0.8; b.vy -= h.ny * vn * 0.8; } }
      ax += F * h.nx; ay += F * h.ny; al += (rx * h.ny - ry * h.nx) * F / M.I; if (h.o && h.o.k !== 'wall' && h.o.k !== 'plug' && ev) { h.o.vx -= h.nx * F * dt * 0.5; h.o.vy -= h.ny * F * dt * 0.3; }
      const tx = -h.ny, ty = h.nx, vt = vx * tx + vy * ty; let q; if (c.dir > 0) q = vt < -5 ? M.BRK : vt > cap ? -(vt - cap) * 2 : M.ACC * clamp((cap - vt) / 70, 0, 1); else if (c.dir < 0) q = vt > 5 ? -M.BRK * 0.8 : -M.ACC * 0.75 * clamp((M.REV + vt) / 60, 0, 1); else q = Math.abs(vt) < 34 ? -vt * 14 - g * ty : -Math.sign(vt) * 46 - vt * 0.18; q *= 0.56; ax += tx * q; ay += ty * q; if (ev) W.spin += vt / M.R * dt;
      if (ev && vn < -170 && b.air > 0.25) ev.push(['land', -vn]);
    }
    if (burning) { const v = b.vx * co + b.vy * si; if (v < M.BMAX) { ax += co * M.BACC; ay += si * M.BACC; } }
    if (on) { if (ev && b.air > 0.3 && Math.abs(b.spun) > 4.6) ev.push(['flip', Math.round(Math.abs(b.spun) / 6.283)]); b.coy = 0.1; b.air = 0; b.spun = 0; b.a = Math.atan2(si, co); al -= b.w * 4.4; }
    else {
      b.air += dt; if (!tie) { ax += c.dir * 90; b.spun += b.w * dt; } const wr = q => { q = (q + Math.PI) % 6.2832; return (q < 0 ? q + 6.2832 : q) - Math.PI; };
      if (tie) al -= wr(b.a - clamp((b.x - tie.x) * -0.0022, -0.4, 0.4)) * 34 + b.w * 8; else if (c.dir && b.tip && b.air > 0.1) al += clamp(c.dir * 5 - b.w, -1, 1) * 15; else { const t = clamp(Math.atan2(b.vy, Math.max(Math.abs(b.vx), 160)) * 0.5, -0.45, 0.5) * (b.vx < -30 ? -1 : 1), e = wr(b.a - t); al -= clamp(e, -1.2, 1.2) * 20 + b.w * 6.4; }
    }
    if (c.hop && (b.on || on || b.coy > 0) && b.hopT <= 0) { b.vx += si * M.HOP * 0.35; b.vy = Math.min(b.vy, 0) - M.HOP; b.hopT = 0.55; b.coy = 0; if (ev) ev.push(['hop']); }
    if (tie && c.dir) ax += c.dir * 270;
    // a cap throws it on to the next one, whichever way it was going (keys still steer in the air); the vent carries it up
    for (const m of st.mush) if (b.vy > 40 && Math.abs(b.x - m.x) < m.r + 34) { let hit = false; for (const s of [-1, 1]) { const wx = b.x + s * M.WX * co - M.WY * si, wy = b.y + s * M.WX * si + M.WY * co + M.R; if (Math.abs(wx - m.x) < m.r && wy > m.y - 6 && wy < m.y + 40) hit = true; } if (hit) { const T = 956 / M.G; b.vy = -478; b.vx = (m.to - b.x) / T - c.dir * 45 * T; b.w *= 0.2; ax = ay = al = 0; b.hopT = b.coy = 0; if (ev) ev.push(['boing', m]); } }
    const V = st.C.gey; if (st.vent > 1 && Math.abs(b.x - V.x) < V.w / 2 + 40 && b.y > V.top - 40 && b.y < V.y + 10) { ay += clamp((-760 - b.vy) * 7, -4200, 0); ax += (V.x - b.x) * 9 - b.vx * 2.6; if (b.y < V.top + 60) { b.vx = Math.max(b.vx, 236); } }
    b.vx += ax * dt; b.vy += ay * dt; b.w += al * dt; b.w = clamp(b.w, -7, 7); { let v = Math.hypot(b.vx, b.vy); if (v > 1300) { b.vx *= 1300 / v; b.vy *= 1300 / v; v = 1300; } // (wedged between stones the springs must not shoot it across the moon)
      if (v > 600) { const q = 1 - (v - 600) / v * Math.min(1, dt * 2.6); b.vx *= q; b.vy *= q; } if (!on && !burning && !tie && Math.abs(b.vx) > M.VMAX) b.vx -= Math.sign(b.vx) * (Math.abs(b.vx) - M.VMAX) * Math.min(1, dt * 0.55); } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.on = on;
    // the cage, nose and tail are hard
    let roof = false; if (!b.ghost) for (const [lx, ly] of [[52, -13], [-52, -18], [14, -50], [-30, -46]]) { const C2 = Math.cos(b.a), S2 = Math.sin(b.a), rx = lx * C2 - ly * S2, ry = lx * S2 + ly * C2, h = this.solid(st, b, b.x + rx, b.y + ry, 8, T); if (!h) continue; if (ly < -30) roof = true; b.x += h.nx * h.d * 0.8; b.y += h.ny * h.d * 0.8; const vx = b.vx - b.w * ry - (h.vx || 0), vy = b.vy + b.w * rx - (h.vy || 0), vn = vx * h.nx + vy * h.ny; if (vn < 0) { const rn = rx * h.ny - ry * h.nx, j = -1.18 * vn / (1 + rn * rn / M.I); b.vx += h.nx * j; b.vy += h.ny * j; b.w += rn * j / M.I; const tx = -h.ny, ty = h.nx, vt = vx * tx + vy * ty; b.vx -= tx * vt * 0.04; b.vy -= ty * vt * 0.04; if (h.o && h.o.r && ev) { h.o.vx -= h.nx * j * 0.8; h.o.vy -= h.ny * j * 0.8; } if (ev && vn < -130) ev.push(['bonk', -vn, b.x + rx, b.y + ry]); } }
    // on its back: the little side jets turn it over
    b.roof = roof && Math.cos(b.a) < 0.35 ? b.roof + dt : Math.max(0, b.roof - dt * 0.5); if (b.roof > 0.3) { b.roof = 0; b.vy = Math.min(b.vy, 0) - 250; b.w = -Math.sign(Math.sin(b.a) || 1) * 4.6; b.spun = -20; if (ev) ev.push(['right']); }
    if (tie) this.rope(b, tie, tie.L);
  },
  // off a hook on the way up: the arm throws the buggy on
  fling(b, x) { if (b.vx > 90 && b.x > x - 40 && b.vy < 160) { b.vx = clamp(b.vx * 1.15 + 60, 320, 570); b.vy = Math.min(b.vy * 1.06 - 24, -270); } else b.vy = Math.min(b.vy, b.vy * 1.06 - 24); },
  rope(b, A, L) {
    const P = this.pivot(b), dx = P.x - A.x, dy = P.y - A.y, d = Math.hypot(dx, dy); if (d <= L) return 0; const ux = dx / d, uy = dy / d, rx = P.x - b.x, ry = P.y - b.y, k = Math.min(d - L, 9); b.x -= ux * k; b.y -= uy * k;
    const vr = (b.vx - b.w * ry - A.vx) * ux + (b.vy + b.w * rx - A.vy) * uy; if (vr <= 0) return 0; const rn = rx * uy - ry * ux, j = vr / (1 + rn * rn / MBUG.I); b.vx -= ux * j; b.vy -= uy * j; b.w -= rn * j / MBUG.I * 0.4; return j;
  },
  // what the computer driver asks: where does this get me? plan: { dir, hop, burn, tilt } (secs from now, -1 never)
  sim(st, plan, secs, o = {}) {
    const b = Object.assign({}, st.b, { wh: st.b.wh.map(w => ({ ...w })), ev: null }), dt = 1 / 60, C = st.C, x0 = b.x; if (o.fling !== undefined) this.fling(b, o.fling); let t = 0, dead = 0, hook = 0, roof = 0, air = 0; const tie = o.tie || null;
    for (; t < secs; t += dt) {
      const c = { dir: tie && t < (o.free ?? 9) ? plan.dir : plan.tilt && !b.on && b.air > 0.2 ? plan.tilt : plan.dir, hop: plan.hop >= 0 && t >= plan.hop && t < plan.hop + dt * 1.5, burn: plan.burn >= 0 && t >= plan.burn && t < plan.burn + dt * 1.5, held: plan.hop >= 0 && t < plan.hop + 0.5 }; let q = null; if (tie && t < (o.free ?? 9)) { q = tie.fn(t); }
      this.body(st, b, c, dt, st.T + t, q); if (!b.on) air += dt; if (b.roof > 0.1) roof = 1; if (this.lost(st, b)) { dead = t + 0.001; break; }
      if (!tie && !hook) for (const h of st.hooks) if (h.x > x0 && Math.abs(b.x + 40 - h.x) < 150 && h.y > b.y - 235 && h.y < b.y - 30) hook = t + 0.001;
    }
    return { b, t, dead, hook, roof, air, gain: b.x - x0 };
  },
  // flown over the mouth of the caves, onto the mountain: there is no way on up there
  onTop(st, b) { const C = st.C; return b.x > C.at.mouth.x + 130 && b.x < C.gey.x - 130 && b.y < C.wy(b.x) - 500; },
  lost(st, b) {
    const C = st.C, L = C.lake, S = C.sea, V = C.gey; if (b.on && this.onTop(st, b)) return true;
    if (b.x > L.x0 && b.x < L.x1) return b.y > L.y - 6; if (b.x > S.x0 + 10 && b.x < S.x1 - 10) return b.y > S.y + 34; if (b.x > V.x - 160 && b.x < V.x + 420) return b.y > V.y + 200; if (b.x > C.at.lip.x + 10) return b.y > C.at.lip.y + 330; return b.y > C.wy(b.x) + 270;
  },

  // ---------- Bo's claw
  things(st) { const L = [...st.near.hook]; if (st.zip && Math.abs(st.zip.x - st.b.x) < 400) L.push(st.zip); if (!st.plug.done) L.push(st.plug); if (st.rocket && st.rocket.ring) L.push(st.rocket.ring); for (const q of st.cheese) if (q.on && !q.fly && Math.abs(q.x - st.b.x) < 420) L.push(q); for (const q of st.stock) if (q.on && !q.fly && Math.abs(q.x - st.b.x) < 420) L.push(q); for (const q of st.moons) if (q.on && Math.abs(q.x - st.b.x) < 420) L.push(q); for (const q of st.near.rock) L.push(q); return L; },
  claw(st, dt, inp) {
    const M = MBUG, b = st.b, k = st.k, P = this.pivot(b), H = k.hold, tied = H && this.fixed(H), dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), dy = (inp.down ? 1 : 0) - (inp.up || inp.jump ? 1 : 0) /* (on a keyboard the up key is the jump key, input.up is only a controller's stick) */, act = !!inp.act && !b.inv; if (act && !k.held) { k.hungry = 0.65; k.snap = 1; Sfx.play('mbClaw'); } if (!act) k.hungry = 0; k.held = act; if (k.hungry > 0) k.hungry -= dt; k.snap = Math.max(0, k.snap - dt * 5); k.offT = Math.max(0, (k.offT || 0) - dt);
    if (tied) {
      const end = H.k === 'zip' && H.x > st.C.zip.x1 - 6; if (H.k === 'hook' || end ? this.drops(st, H, act, dt) : !act && !(H.k === 'zip' && this.helps(st))) { this.letGo(st); } else {
        k.L = clamp(k.L + dy * M.REEL * dt, 58, M.LMAX + 4); k.ox = H.x - P.x; k.oy = H.y - P.y; k.vx = k.vy = 0;
      }
    } else {
      // (it slows down by what it could grab: easier to stop there)
      const l = Math.hypot(dx, dy) || 1, by = !H && this.things(st).some(q => q.k !== 'rock' && Math.hypot(q.x - P.x - k.ox, q.y - P.y - k.oy) < 74), sp = M.CLAW * (H ? 0.8 : by ? 0.55 : 1), e = Math.min(1, dt * (dx || dy ? 13 : 10)); k.vx += (dx / l * sp - k.vx) * e; k.vy += (dy / l * sp - k.vy) * e; k.ox += k.vx * dt; k.oy += k.vy * dt; let d = Math.hypot(k.ox, k.oy) || 1; if (d > M.LMAX) { k.ox *= M.LMAX / d; k.oy *= M.LMAX / d; } else if (d < M.LMIN) { k.ox *= M.LMIN / d; k.oy *= M.LMIN / d; }
      const h = st.land.hit(P.x + k.ox, P.y + k.oy, 10); if (h) { k.ox += h.nx * h.d; k.oy += h.ny * h.d; }
      // a claw wide open finds what is near it
      const own = this.helps(st) && !act && k.hungry <= 0; if (!H && (k.hungry > 0 || act || own)) { let best = null, bd = 1e9; for (const q of this.things(st)) { if (own && (q.k !== 'hook' && q.k !== 'zip' && q.k !== 'ring' || b.on && q.k !== 'zip')) continue; if (q.k === 'zip' && q.x > st.C.zip.x1 - 90 && (own || k.offT > 0)) continue; /* (the ride is over: it does not take the trolley back) */ const w = q.k === 'ring' ? 84 * Math.min(2, this.kind(st)) : q.k === 'hook' || q.k === 'zip' ? 62 * this.kind(st) : q.k === 'plug' ? 54 : q.k === 'moon' || q.k === 'cheese' ? 52 : q.r + 16, dd = Math.hypot(q.x - P.x - k.ox, q.y - P.y - k.oy) / w; if (q === k.off && q.k === 'hook' && k.offT > 0 || q.k === 'hook' && dd * w > 62 && Math.hypot(q.x - P.x, q.y - P.y) > M.LMAX + 60) continue; if (dd < bd && dd < (k.hungry > 0 || q.k === 'ring' ? 1 : 0.7) && (k.hungry > 0 || this.fixed(q) || q.k === 'cheese' || q.k === 'moon')) { bd = dd; best = q; } } if (best) this.grab(st, best); }
      else if (H && !act) this.letGo(st);
    }
    k.x = P.x + k.ox; k.y = P.y + k.oy; if (k.hold && !this.fixed(k.hold)) { const q = k.hold; q.x = k.x; q.y = k.y + q.r * 0.7; q.vx = b.vx + k.vx; q.vy = b.vy + k.vy; q.a += b.w * dt; }
    // whatever sparkles, it takes in passing; so does the buggy itself
    for (const q of st.near.gem) if (!q.by && (Math.hypot(q.x - k.x, q.y - k.y) < 33 || Math.abs(q.x - b.x) < 58 && q.y > b.y - 58 && q.y < b.y + 34)) this.gem(st, q);
  },
  // a crew that keeps falling at the same place finds it a little easier each time
  kind: st => 1 + 0.25 * Math.min(6, st.ck.fell || 0),
  helps: st => (st.ck.fell || 0) > 1, // (from the third try on the claw takes hold of a hook, the trolley and the ring by itself)
  // let go of a hook on the way back or down, and the claw hangs on until the swing goes forward again: or everybody falls into the canyon
  drops(st, H, act, dt) {
    const k = st.k, b = st.b; if (act && !(k.cling > 0)) return false; if (H.k === 'zip' && b.x > st.C.lake.x1 + 30 && b.vx > -80) return true; /* (over the shore already) */ if (b.on || !(k.cling > 0) && b.vx > 90 && b.x > H.x - 40 && b.vy < 160) return true;
    k.cling = (k.cling || 0) + dt; return k.cling > 3.2 || b.vx > (k.cling > 1.6 ? 50 : 110) && b.x > H.x + 15 && b.vy < 40;
  },
  fixed: q => q.k === 'hook' || q.k === 'zip' || q.k === 'plug' || q.k === 'ring',
  gem(st, q) { q.by = G.players[1]; Pickups.got++; FX.glint(q.x, q.y, '#d6fff6'); FX.sparks(q.x, q.y, 7, '#8ff7e6', null, 0, 190); Pickups._c = Pickups._t && G.time - Pickups._t < 1.2 ? Math.min(8, Pickups._c + 1) : 0; Pickups._t = G.time; Sfx.play('coin'); const b = st.b, was = Math.floor(b.tank); b.tank = Math.min(MBUG.TANK, b.tank + 0.17); if (Math.floor(b.tank) > was) { st.full = 1; } },
  grab(st, q) {
    const k = st.k, P = this.pivot(st.b); Sfx.play('mbGrab'); rumble && rumble(1, 0.4, 80); if (q.k === 'moon') { q.on = false; st.flying.push({ q, x: q.x, y: q.y, t: 0 }); k.hungry = 0; return; }
    k.hold = q; k.hungry = k.cling = 0; FX.sparks(q.x, q.y, 8, '#ffe08a', null, 0, 160); if (this.fixed(q)) { k.L = clamp(Math.hypot(q.x - P.x, q.y - P.y), 90, MBUG.LMAX); if (q.k === 'zip') { q.on = true; q.best = q.idle = 0; } if (q.k === 'ring') this.caught(st); } else { q.live = true; q.held = true; }
  },
  letGo(st) {
    const k = st.k, q = k.hold, b = st.b, W = st.worm; k.hold = null; if (!q) return; Sfx.play('mbLet'); k.off = q; k.offT = 0.8; if (q.k === 'zip') { q.on = false; return; } if (this.fixed(q)) { if (q.k === 'hook') { q.sw = 1; this.fling(b, q.x); } return; }
    q.held = false; q.vx = b.vx + k.vx * 1.15 + k.ox * 0.9; q.vy = b.vy + k.vy * 1.1 - 90; const side = Math.sign(W.x - b.x);
    if (q.k === 'cheese') { const open = (W.m === 'chase' || W.m === 'pier' && W.up > 0.5) && Math.abs(W.x - b.x) < 1000, to = side > 0 ? k.vx > 60 || k.ox > -20 : k.vx < -60 || k.ox < 70; if (open && to) q.fly = { t: 0, x: q.x, y: q.y, d: clamp(Math.abs(W.x - q.x) / 900, 0.4, 0.85) }; q.live = true; }
  },

  // ---------- one step of everything
  pre() {},
  step(dt) {
    const st = G.mst, C = st.C, [A, B] = G.players, b = st.b, IA = A.input, IB = B.input; st.T += dt; if (b.on) st.gx = b.x; const hop = A.pendingJump, burn = A.pendingAct; for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (st.wipe) { const w = st.wipe; st.wipe += dt; if (w < 0.5 && st.wipe >= 0.5) { this.restore(st); return; } if (st.wipe > 0.9) st.wipe = 0; if (st.wipe && st.wipe < 0.5) { b.x += b.vx * dt * 0.4; b.y += b.vy * dt * 0.4; this.sync(st); return; } }
    this.lists(st); this.world(st, dt); if (st.phase !== 'run') { this.flyAway(st, dt); this.sync(st); this.camera(st, dt); return; }
    if (b.boot > 0) { b.boot -= dt; if (b.boot <= 0) { b.vx = 250; b.vy = -270; b.y -= 26; b.w = 0.6; st.open = true; b.spun = -20; Sfx.play('mbPop'); fxShake(0.4); FX.hit(b.x + 60, b.y, { k: 1.1, col: '#ffb04a' }); SPACE.smoke(b.x + 30, b.y, 8, 'steam', 18); } this.claw(st, dt, { act: false }); this.sync(st); this.camera(st, dt); return; }
    if (st.eaten) { this.gulp(st, dt); this.sync(st); this.camera(st, dt); return; }
    if (st.climb || this.edge(st, IA)) { this.climb(st, dt); this.sync(st); this.camera(st, dt); return; }
    const k = st.k, H = k.hold && this.fixed(k.hold) ? k.hold : null, tie = H ? { x: H.x, y: H.k === 'plug' ? mbugMix(this.pivot(b).y, H.y, 0.15) : H.y, vx: H.vx, vy: H.vy, L: k.L } : null; // (the plug is pulled from the ground: level, or the wheels would come off it)
    b.ev = []; const c = { dir: (IA.right ? 1 : 0) - (IA.left ? 1 : 0), hop, burn, held: !!IA.jump || !!IA.up }; if (st.tossT > 0) { st.tossT -= dt; c.dir = 0; c.hop = c.burn = false; }
    const was = b.x; b.tied = !!tie; for (const w of st.near.solid) if (w.k === 'wall' && Math.abs(b.x + Math.sign(b.vx) * 40 - w.x) < 40 && (b.burn > 0 || Math.abs(b.vx) > 455)) this.shatter(st, w);
    this.body(st, b, c, dt, st.T, tie); if (H && H.k === 'plug') this.tugStep(st, dt, c, tie); this.claw(st, dt, IB); this.events(st, dt);
    if (b.inv > 0) b.inv = Math.max(0, b.inv - dt); st.far = Math.max(st.far, b.x); for (const f of C.flags) if (b.x > f.x && !(f.on)) { f.on = true; f.t = 0; if (f !== C.flags[0]) { Sfx.play('mbFlag'); } if (f.x >= st.ck.x) st.ck = f; }
    while (st.part < C.parts.length - 1 && b.x > C.parts[st.part + 1].x) { st.part++; const p = C.parts[st.part]; HUD.chapter(p.name, p.sub); this.partIn(st, st.part); }
    if (!st.plug.done && b.x > st.plug.cx + 260 && !this.onTop(st, b)) { st.plug.done = true; if (st.k.hold === st.plug) st.k.hold = null; st.near.t = 0; } // got past it some other way
    if (this.lost(st, b) && !st.wipe) this.oops(st); this.sync(st); this.camera(st, dt);
  },
  // a jump that is only just too short: the claw catches the edge of the far side and pulls the buggy up (further down, the more often they fell here)
  edge(st, inp) {
    const b = st.b; if (st.k.hold || b.on || b.inv || inp.left && !inp.right || b.vy < -60 || b.vx < -260) return false; const l = st.C.lips.find(q => q.x - b.x > -6 && q.x - b.x < 100), d = l ? b.y - (l.y - 44) : 0; if (d < 6 || d > 40 + 26 * Math.min(4, st.ck.fell || 0)) return false;
    st.climb = { t: 0, l, x: b.x, y: b.y, a: Math.atan2(Math.sin(b.a), Math.cos(b.a)), ox: st.k.ox, oy: st.k.oy }; Sfx.play('mbGrab'); FX.sparks(l.x + 14, l.y - 4, 9, '#ffe08a', null, 0, 180); FX.word('Got the edge!', l.x, l.y - 120, '#bff4ff', 26); return true;
  },
  climb(st, dt) {
    const q = st.climb, b = st.b, k = st.k, s = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }; q.t += dt / 0.7; b.x = q.x + (q.l.x + 66 - q.x) * s((q.t - 0.3) / 0.7); b.y = q.y + (q.l.y - 50 - q.y) * s(q.t * 1.5); b.a = q.a * (1 - s(q.t * 1.6)) - 0.3 * Math.sin(Math.PI * clamp(q.t, 0, 1)); b.vx = b.vy = b.w = 0; b.on = 0; b.air = b.spun = 0;
    const P = this.pivot(b), e = s(q.t * 5); k.ox = q.ox + (q.l.x + 18 - P.x - q.ox) * e; k.oy = q.oy + (q.l.y - 6 - P.y - q.oy) * e; k.x = P.x + k.ox; k.y = P.y + k.oy; k.vx = k.vy = k.hungry = 0; for (const w of b.wh) { w.on = 0; w.d *= 0.9; w.spin += dt * 9; }
    if (q.t >= 1) { st.climb = null; b.vx = 190; b.vy = -30; }
  },
  idle(dt) { const st = G.mst; if (st && st.b) { this.sync(st); this.camera(st, dt); } },
  partIn(st, n) { MBUGart.partIn(st, n); },
  // only what is near the buggy counts
  lists(st) { const b = st.b, x = b.x, N = st.near; if (N.t > 0 && Math.abs(N.x - x) < 60) { N.t--; } else { N.t = 8; N.x = x; N.gem = Pickups.list.filter(q => !q.by && Math.abs(q.x - x) < 420); N.solid = st.walls.filter(w => w.on && Math.abs(w.x - x) < 900); if (!st.plug.done) N.solid.push(st.plug); N.hook = st.hooks.filter(h => Math.abs(h.x - x) < 700); } N.rock = st.rocks.concat(st.barrels).filter(q => q.on && !q.held && Math.abs(q.x - x) < 700); },
  events(st, dt) {
    const b = st.b, [A] = G.players; for (const e of b.ev) {
      if (e[0] === 'hop') { Sfx.play('mbHop'); for (const s of [-1, 1]) { const p = this.pt(b, s * 30, 30); FX.dust(p.x, p.y, s, 5, 'rgba(226,232,244,0.75)'); } }
      else if (e[0] === 'burn') { Sfx.play('mbBurn'); Cam.kick(-6, 0); rumble && rumble(0, 0.5, 220); }
      else if (e[0] === 'empty') { Sfx.play('mbEmpty'); }
      else if (e[0] === 'land') { const p = this.pt(b, 0, 32); if (!(st.landT > 0)) { Sfx.play('mbLand'); st.landT = 0.2; st.squash = Math.min(1, e[1] / 480); if (e[1] > 330) { fxShake(0.12); rumble && rumble(0, 0.4, 90); } FX.dust(p.x, p.y, 0, 7 + e[1] / 50, MBUGart.dust(st)); } }
      else if (e[0] === 'flip') { st.flips += e[1]; b.tank = Math.min(MBUG.TANK, b.tank + e[1]); st.full = 1; FX.word(e[1] > 1 ? 'DOUBLE FLIP!' : 'FLIP!', b.x - 40, b.y - 176, '#8ff7e6', 30); Sfx.play('mbFlip'); }
      else if (e[0] === 'bonk') { if (!(st.bonkT > 0)) { Sfx.play('mbThud'); st.bonkT = 0.25; FX.sparks(e[2], e[3], 8, '#ffd08a', null, 0, 220); } }
      else if (e[0] === 'right') { Sfx.play('mbHop'); SPACE.smoke(b.x, b.y, 5, 'steam', 10); }
      else if (e[0] === 'boing') { e[1].hitT = 0; Sfx.play('mbBoing'); FX.ring(e[1].x, e[1].y, 90, '#ffd0f0', 5, 0.4); FX.sparks(e[1].x, e[1].y - 6, 12, '#ffc2ec', -1.57, 1.8, 260); }
    }
    for (const q of ['landT', 'bonkT', 'full', 'squash']) if (st[q] > 0) st[q] = Math.max(0, st[q] - dt * (q === 'squash' ? 4 : 1)); b.ev = null; const v = Math.abs(b.vx); this._rev = clamp(v / 420 + (b.dir && b.on ? 0.15 : 0), 0, 1); st.putt = (st.putt || 0) - dt; if (st.putt <= 0) { st.putt = b.dir ? 0.13 : 0.24; Sfx.play('mbPutt', 0); }
    if (b.burn > 0) { const p = this.pt(b, -62, -10); if (Math.random() < 0.26) SPACE.waft({ x: p.x, y: p.y, vx: b.vx * 0.3 - Math.cos(b.a) * 200, vy: b.vy * 0.3 - Math.sin(b.a) * 200 + (Math.random() - 0.5) * 60, life: 0.42, tone: Math.random() < 0.55 ? 'fire' : 'steam', size: 7, grow: 17, grav: 0, drag: 2 }); }
    else if (b.on && v > 120 && Math.random() < v / 5200) { const p = this.pt(b, -44, 32); FX.dust(p.x, p.y, -Math.sign(b.vx), 2, MBUGart.dust(st)); }
  },
  shatter(st, w) { w.on = false; st.near.t = 0; Sfx.play('mbSmash'); fxShake(0.4); hitStop(0.06); rumble && rumble(0, 0.8, 200); for (let i = 0; i < 7; i++) FX.shards(w.x, w.y - 30 - i * 42, 7, ['#ffd0f0', '#ff8ad0', '#ffffff', '#c86ae0'], 420); FX.ring(w.x, st.b.y, 150, '#ffd6f4', 6, 0.45); Lumen.flash('#ff9ae0', 0.4); },
  // the edge they last drove off and fell from: somebody who forgets the rockets is told to use them there
  short(st) { const q = st.slip, b = st.b; return !!q && b.on && b.tank >= 1 && b.burn <= 0 && b.x > q.x - 330 && b.x < q.x + 40 && !st.k.hold && (q.n > 1 || !st.near.hook.some(h => h.x > b.x - 200 && h.x - b.x < 700)); }, // (where there is a hook, the second time)
  oops(st) { if (st.wipe) return; st.oops++; { const x = st.gx || 0, q = st.slip; st.slip = { x, n: q && Math.abs(q.x - x) < 400 ? q.n + 1 : 1 }; } st.ck.fell = (st.ck.fell || 0) + 1; st.wipe = 0.001; Sfx.play('mbOops'); if (this.onTop(st, st.b)) FX.word('No way on up here!', st.b.x, st.b.y - 90, '#bff4ff', 26); if (st.k.hold && !this.fixed(st.k.hold)) st.k.hold.held = false; st.k.hold = null; st.zip.on = false; const b = st.b, L = st.C.lake; if (b.x > L.x0 && b.x < L.x1) { FX.splash(b.x, L.y, 2, '#9ff5ff'); Sfx.play('splash'); } },
  restore(st) {
    const C = st.C, f = st.ck, tank = st.b.tank, R = st.ride; let x = f.x, y = f.y - 44; const b = st.b = this.fresh(x, C.wy(x) - 44); b.tank = Math.max(1, tank); b.vy = 60; if (R && R.go && !R.end) { b.x = R.x - R.len * 0.45; b.y = this.spine(R, b.x, st.T) - 60; b.vx = R.v; b.vy = 0; } st.k = this.arm(b); st.zip.x = C.zip.x0; st.zip.v = 0; st.zip.on = false; st.stars = []; st.eaten = 0; b.ev = null;
    for (const q of st.rocks) if (q.x0 > b.x - 200) { Object.assign(q, { x: q.x0, y: q.y0, vx: 0, vy: 0, on: true, held: false, live: false }); } for (const q of st.cheese) if (q.x0 > b.x - 40 && !q.eaten) Object.assign(q, { x: q.x0, y: q.y0, vx: 0, vy: 0, on: true, held: false, live: false, fly: null }); st.barrels = []; st.barT = 1.4;
    if (this.helps(st) && !st.told.helps) { st.told.helps = true; HUD.say('The claw grabs by itself now', 3); } const W = st.worm; if (W.m === 'chase' || W.m === 'chew') { W.m = 'chase'; W.x = b.x - 900; W.v = 200; W.trail = []; W.next = 4; } if (W.m === 'rise') W.x = b.x - 700; st.near.t = 0; this.lists(st); this.sync(st); this.camera(st, 0, true);
  },

  // ---------- everything else that moves
  world(st, dt) {
    const C = st.C, b = st.b, T = st.T; for (const h of st.hooks) { if (h.h.crane) { const a = T * h.h.w, x = h.h.gx + h.h.amp * (1 - Math.cos(a)); h.vx = h.h.amp * h.h.w * Math.sin(a); h.x = x; } h.sw = Math.max(0, h.sw - dt * 0.7); }
    { const z = st.zip, Z = C.zip; if (z.on) { const P = this.pivot(b), lag = z.x - P.x; z.snag = z.x < Z.x1 - 4 && lag > 90 && Math.abs(b.vx) < 160 && z.v < 30 ? (z.snag || 0) + dt : 0; if (z.x > (z.best || 0) + 10 || b.x < C.lake.x0 + 90) { z.best = z.x; z.idle = 0; } else if (z.x < Z.x1 - 4) z.idle += dt; if (z.snag > 2.6 || z.idle > 3.4) { z.snag = z.idle = z.best = 0; HUD.say('Stuck on a tooth! Reel in and out to miss it', 2.4); this.oops(st); return; } // (wedged behind a tooth, or rattling to and fro between two: nothing to do but try again)
      z.v = approach(z.v, lag > 120 ? Math.max(0, b.vx) : lag > 70 ? 240 : 430, dt * (lag > 120 ? 1400 : 330)); } else z.v = approach(z.v, st.b.x < Z.x1 - 300 && z.x > Z.x0 + 1 ? (b.x > Z.x0 + 200 && b.x < Z.x1 - 200 ? 0 : -520) : 0, dt * 900); const was = z.x, wy = z.y; z.x = clamp(z.x + z.v * dt, Z.x0, Z.x1); if (z.x === Z.x1 || z.x === Z.x0) z.v = 0; z.y = C.zy(z.x); z.vx = dt ? (z.x - was) / dt : 0; z.vy = dt ? (z.y - wy) / dt : 0; if (z.x === Z.x1 && z.on && !st.told.off) { st.told.off = 1; HUD.say('Let go!', 1.6); } }
    // held up by a stone between the wheels: it cracks. Set down on a tooth in the lake: back to the cable
    b.pinT = b.on && !b.tied && Math.abs(b.vx) < 40 ? (b.pinT || 0) + dt : 0;
    if (b.pinT > 0.7) { const q = st.rocks.find(r => r.on && !r.held && Math.abs(r.x - b.x) < 46 && r.y > b.y - 24 && r.y < b.y + 60); if (q) { q.on = false; b.pinT = 0; Sfx.play('mbThud'); FX.shards(q.x, q.y, 14, ['#cfd8e6', '#93a2b8', '#6d7c94'], 300); FX.dust(q.x, q.y + 20, 0, 8, 'rgba(214,226,240,0.7)'); } }
    if (b.pinT > 2.4 && b.x > C.lake.x0 + 90 && b.x < C.lake.x1 - 90) { HUD.say('Back to the cable!', 1.8); this.oops(st); return; }
    for (const m of st.mush) m.hitT += dt; for (const f of C.flags) if (f.on) f.t = (f.t || 0) + dt;
    for (const q of [...st.rocks, ...st.barrels, ...st.cheese, ...st.stock]) this.lump(st, q, dt);
    for (let i = st.flying.length - 1; i >= 0; i--) { const f = st.flying[i]; f.t += dt / 0.55; if (f.t >= 1) { st.flying.splice(i, 1); st.aboard.push(f.q.n); Sfx.play('mbAboard'); FX.word(st.aboard.length + ' aboard!', b.x - 60, b.y - 136, '#c8ffd8', 22); } }
    // falling stars
    const M0 = C.at.met0.x, M1 = C.at.met1.x; if (b.x > M0 - 100 && b.x < M1 + 160 && st.phase === 'run') { st.starT -= dt; if (st.starT <= 0) { st.starT = 0.95; const x = clamp(b.x + b.vx * 1.15 + (((st.stars.n = (st.stars.n || 0) + 1) * 137) % 330) - 170, M0, M1 + 60); st.stars.push({ x, y: C.wy(x), t: 0 }); } }
    for (let i = st.stars.length - 1; i >= 0; i--) { const s = st.stars[i], was = s.t; s.t += dt; if (was < 1.25 && s.t >= 1.25) { Sfx.play('mbThud'); fxShake(0.22); SPACE.boom(s.x, s.y - 14, 0.75); const d = b.x - s.x; if (Math.abs(d) < 78 && b.y > s.y - 120 && !st.wipe) { st.hits++; b.vy = -270; b.vx = b.vx * 0.35 + Math.sign(d || -1) * 90; b.w += Math.sign(d) * 1.6; Sfx.play('mbBoing'); hitStop(0.05); } } if (was < 0.55 && s.t >= 0.55) Sfx.play('mbStar'); if (s.t > 2) st.stars.splice(i, 1); }
    // the vent under the shaft
    const V = C.gey; if (st.vent || Math.abs(b.x - V.x) < V.w / 2 && b.y > V.y - 90 && b.on) { const w = st.vent; st.vent += dt; if (!w) { Sfx.play('mbRumble'); } if (w < 1 && st.vent >= 1) { Sfx.play('mbVent'); fxShake(0.5); rumble && rumble(0, 0.7, 500); rumble && rumble(1, 0.7, 500); } if (st.vent > 1 && st.vent < 3.4) { st.shk = 1; if (Math.random() < 0.22) { const e = Math.random() < 0.5 ? -1 : 1; SPACE.waft({ x: V.x + e * V.w * (0.42 + Math.random() * 0.14), y: V.y - 10 - Math.random() * 300, vx: e * (10 + Math.random() * 40), vy: -760 - Math.random() * 200, life: 1.1, size: 11, grow: 26, grav: 0, drag: 0.4, thin: 0.6 }); }; } if (st.vent > 3.6 && !(Math.abs(b.x - V.x) < V.w && b.y > V.top)) st.vent = b.x > V.x + 160 ? 0 : 0; }
    // steam in the launch valley: a free lift for a crew that times it
    st.puffs = C.steam.map(([x, o]) => { const u = (T + o) % 2.6; return { x, y: C.wy(x), on: u > 1.5, u }; }); for (const s of st.puffs) if (s.on && Math.abs(b.x - s.x) < 58 && b.y > s.y - 230) b.vy = Math.max(-430, b.vy - 2300 * dt);
    // barrels come down the slope
    if (b.x > C.at.barrel.x - 60 && b.x < C.at.ramp.x - 500 && st.phase === 'run') { st.barT -= dt; if (st.barT <= 0 && st.barrels.length < 6) { st.barT = 2.3; const x = C.at.barrel.x + 1290; st.barrels.push({ k: 'rock', barrel: true, n: st.barrels.length + 90, x, y: C.wy(x) - 90, r: 23, vx: -150, vy: 0, a: 0, w: 0, on: true, live: true }); Sfx.play('mbThud'); } }
    this.wormStep(st, dt); if (st.ride) this.rideStep(st, dt); this.rocketStep(st, dt);
  },
  lump(st, q, dt) {
    if (q.again && !q.on) { q.back += dt; if (q.back > 1.6) { Object.assign(q, { on: true, back: 0, x: q.x0, y: q.y0, vx: 0, vy: 0, fly: null, live: false, held: false }); FX.glint(q.x, q.y); } return; } if (!q.on || q.held) return;
    // (a cheese of the stock that was thrown somewhere else: there is a new one soon, or they could run out of them)
    if (q.again && !q.fly) { const d = Math.abs(q.x - q.x0); q.off = d > 40 ? (q.off || 0) + dt : 0; if (q.off > 5 || d > 500) { if (Cam.see(q.x, q.y, 40)) FX.dust(q.x, q.y + 12, 0, 6, 'rgba(255,214,160,0.7)'); q.on = q.live = false; q.back = q.off = 0; return; } }
    if (q.fly) { const f = q.fly, W = st.worm; f.t += dt / f.d; const u = Math.min(1, f.t), [mx, my] = this.mouth(W); q.x = f.x + (mx - f.x) * u; q.y = f.y + (my - f.y) * u - Math.sin(u * Math.PI) * 120; q.a += dt * 9; if (u >= 1) this.feed(st, q); return; }
    if (!q.live && !(Math.abs(q.vx) + Math.abs(q.vy) > 6)) { q.vx = q.vy = 0; return; } if (Math.abs(q.x - st.b.x) > 1500) { q.on = q.k !== 'rock' || !q.barrel; return; }
    q.live = true; q.vy += MBUG.G * dt; q.x += q.vx * dt; q.y += q.vy * dt; const h = st.land.hit(q.x, q.y, q.r); if (h) { q.x += h.nx * h.d; q.y += h.ny * h.d; const vn = q.vx * h.nx + q.vy * h.ny; if (vn < 0) { q.vx -= h.nx * vn * 1.35; q.vy -= h.ny * vn * 1.35; if (vn < -160) Sfx.play('mbThud'); } q.vx *= Math.exp(-dt * (q.barrel ? 0.05 : 0.7)); q.w = q.vx / q.r; if (!q.barrel && Math.abs(q.vx) < 8 && Math.abs(q.vy) < 12 && h.ny < -0.97) { q.live = false; q.vx = q.vy = 0; } } q.a += q.w * dt; if (q.y > st.C.wy(q.x) + 500) { q.on = false; q.back = 0; }
  },
  tugStep(st, dt, c, tie) {
    const p = st.plug, b = st.b, P = this.pivot(b), d = Math.hypot(P.x - p.x, P.y - p.y), taut = d > tie.L - 16; const pull = taut && c.dir < 0; if (taut) b.w *= Math.exp(-dt * 9); if (pull) { const was = Math.floor(p.u * 3); p.u += dt / (b.burn > 0 ? 0.6 : 1.7); b.vx *= Math.exp(-dt * 5); st.shk = 0.4; if (Math.random() < 0.3) FX.dust(p.cx - 90, p.cy + 40 - Math.random() * 180, -1, 2, 'rgba(214,226,240,0.7)'); if (Math.floor(p.u * 3) > was) { Sfx.play('mbCreak'); fxShake(0.2); rumble && rumble(1, 0.5, 120); FX.shards(p.cx - 90, p.cy - 30, 8, ['#9fe8e0', '#dffaf6', '#5fb8b8'], 220); } }
    if (p.u >= 1) { p.done = true; st.k.hold = null; st.near.t = 0; st.popT = 0; Sfx.play('mbPop'); fxShake(0.6); hitStop(0.07); b.vx = -250; b.vy = -120; SPACE.smoke(p.cx - 60, p.cy, 9, 'steam', 22); FX.ring(p.cx, p.cy, 180, '#c8fff4', 7, 0.5); HUD.say('It is open!', 1.6); }
  },

  // ---------- the worm
  mouth(W) { return [W.x + Math.cos(W.a) * 52, W.y + Math.sin(W.a) * 52]; },
  feed(st, q) { const W = st.worm; q.on = false; q.fly = null; q.eaten = !q.again; q.back = 0; W.fed++; Sfx.play('mbChomp'); const [x, y] = this.mouth(W); FX.sparks(x, y, 14, '#ffd95a', null, 0, 260); FX.word(W.fed >= MBUG.FULL ? 'YUM!' : 'Gulp!', x, y - 90, '#ffe58a', 34); fxShake(0.2); W.jaw = 0; W.m2 = W.m; W.t = 0; if (W.m === 'chase') { W.m = 'chew'; W.lunge = 0; } if (W.fed === MBUG.FULL) { st.told.full = 1; HUD.say('It likes you!', 2.4); } W.yum = 1.4; },
  gulp(st, dt) { const b = st.b, W = st.worm, w = st.eaten; st.eaten += dt; b.x = W.x; b.y = W.y; b.vx = b.vy = b.w = 0; b.a = 0; if (w < 0.85 && st.eaten >= 0.85) { st.eaten = 0; Sfx.play('mbPtui'); b.x = W.x + 150; b.y = Math.min(W.y - 60, st.C.wy(W.x + 150) - 90); b.vx = 560; b.vy = -300; b.w = 2.2; b.inv = 2.4; b.spun = -20; st.k = this.arm(b); FX.splash(W.x + 90, W.y, 2, '#c8f7a0'); W.m = 'chew'; W.t = 0.6; W.jaw = 1; FX.word('PTUI!', W.x + 60, W.y - 120, '#d8ffb0', 34); } },
  wormStep(st, dt) {
    const W = st.worm, b = st.b, C = st.C, wy = X => C.wy(X), S = C.sea; W.t += dt; W.yum = Math.max(0, (W.yum || 0) - dt); const full = W.fed >= MBUG.FULL;
    if (W.m === 'sleep') { if (b.x > C.at.worm.x) { W.m = 'rise'; W.t = 0; W.x = b.x - 640; Sfx.play('mbRumble'); st.told.rise = 1; } return; }
    if (W.m === 'rise') { st.shk = 0.7; W.x += (b.x - 620 - W.x) * Math.min(1, dt * 2.4); const u = clamp((W.t - 1) / 0.8, 0, 1); W.y = wy(W.x) + 210 - u * (2 - u) * 330; W.a = -0.9 + u * 0.7; W.jaw = u; if (W.t - dt < 1 && W.t >= 1) { Sfx.play('mbRoar'); fxShake(0.7); SPACE.boom(W.x + 40, wy(W.x) - 10, 1); HUD.say('It’s hungry! Throw it some cheese', 3); } if (W.t > 2.1) { W.m = 'chase'; W.v = 330; W.t = 0; W.next = 3.6; } }
    else if (W.m === 'chase') {
      const g = b.x - W.x; W.v = approach(W.v, clamp(330 + (g - 560) * 0.7, 235, 470) - (b.on || b.tied ? 0 : 30), dt * 500); W.next -= dt * (g < 760 ? 1 : 0.3); let v = W.v; if (W.next < 0.8 && W.next > 0) { W.jaw = approach(W.jaw, 1, dt * 4); if (W.next + dt >= 0.8) { Sfx.play('mbRoar'); } } else if (W.next <= 0) { v += 500; W.jaw = 1; if (W.next < -0.5) { W.next = 3.8; Sfx.play('mbChomp'); W.snap = 0.3; } } else W.jaw = approach(W.jaw, W.snap > 0 ? 0 : 0.38 + 0.2 * Math.sin(st.T * 5), dt * 6); W.snap = Math.max(0, (W.snap || 0) - dt);
      W.x += v * dt; const ly = W.next <= 0 ? Math.sin(clamp(-W.next / 0.5, 0, 1) * Math.PI) * 50 : 0, y = wy(W.x) - 66 - ly + Math.sin(W.x * 0.011) * 26; W.a = mbugMix(W.a, clamp((y - W.y) / Math.max(1, v * dt) * 0.5, -0.5, 0.5) - 0.06, 0.12); W.y += (y - W.y) * Math.min(1, dt * 9); if (Math.random() < 0.5) FX.dust(W.x - 30 + Math.random() * 80, wy(W.x) - 4, 0, 2, 'rgba(255,214,160,0.7)');
      const [mx, my] = this.mouth(W); if (Math.abs(b.x - 20 - mx) < 74 && Math.abs(b.y - my) < 96 && !b.inv && !st.wipe && !st.eaten) { st.eaten = 0.001; st.bites++; st.oops++; W.jaw = 0; Sfx.play('mbChomp'); fxShake(0.5); if (st.k.hold && !this.fixed(st.k.hold)) st.k.hold.held = false; st.k.hold = null; } if (W.x > S.x0 - 520) this.toPier(st);
    } else if (W.m === 'chew') { W.jaw = st.eaten ? 0 : 0.12 + 0.12 * Math.sin(st.T * 22); W.v = approach(W.v, 90, dt * 700); W.x += W.v * dt; W.y += (wy(W.x) - 56 - W.y) * Math.min(1, dt * 6); W.a = mbugMix(W.a, -0.1, 0.08); if (W.t > (full ? 1.2 : 2)) { if (full) { W.m = 'play'; W.t = 0; W.p = { x0: W.x, t: 0 }; } else { W.m = 'chase'; W.next = 3.4; W.x = Math.max(W.x, b.x - 900); } } if (b.x > S.x0 - 520) this.toPier(st); }
    // a friend: over their heads and down again, like a dolphin
    else if (W.m === 'play') { const D = 2.7, u = W.t / D; if (W.t - dt <= 0.02) { W.x0 = b.x - 660; W.x1 = b.x + 1180; Sfx.play('mbRumble'); } if (u < 1) { const x = W.x0 + (W.x1 - W.x0) * u, y = wy(x) + 240 - Math.sin(u * Math.PI) * 640; W.a = mbugMix(W.a, Math.atan2(y - W.y, Math.max(1, x - W.x)), 0.2); W.x = x; W.y = y; W.jaw = 0.25 + 0.15 * Math.sin(st.T * 6); if (Math.random() < 0.4) fxAdd({ kind: 'dot', x: x - 60, y: y + 60, vx: 60, vy: 40, life: 1, col: '#ffd9a0', size: 2.4, grav: 300 }); } else if (W.t > D + 1.6) { W.t = 0; } if (b.x > S.x0 - 760 && (u >= 1 || W.t < 0.1)) this.toPier(st); }
    else if (W.m === 'pier') {
      if (full && W.t > 1.1 && W.yum <= 0.3) { W.m = 'dock'; W.t = 0; st.ride = { k: 'ride', x: S.x0 + 830, y: S.y, len: 900, v: 0, up: 0, go: false, leaps: [], t: 0 }; Sfx.play('mbRumble'); HUD.say('Drive on!', 2.4); return; } const c = 5.4, u = W.t % c, up = clamp(u < 1 ? 0 : u < 1.6 ? (u - 1) / 0.6 : u < 4.6 ? 1 : 1 - (u - 4.6) / 0.6, 0, 1); if (W.up < 0.1 && up >= 0.1) { Sfx.play('mbRoar'); SPACE.boom(W.x, S.y, 0.9); } W.up = up; W.x = S.x0 + 330 + 40 * Math.sin(W.t * 0.8); W.y = S.y + 240 - up * (2 - up) * 400 + Math.sin(W.t * 2.6) * 10; W.a = Math.PI + 0.12 + Math.sin(W.t * 1.7) * 0.08; W.jaw = W.yum > 0 ? 0.1 + 0.1 * Math.sin(st.T * 22) : up; W.trail = [];
    } else if (W.m === 'dock') { if (st.ride) W.x = st.ride.x; else if (b.x < S.x0 + 60) this.toPier(st); } // (they are back on this side: it comes again)
    // the way it came is where its body is
    if (W.m !== 'dock' && W.m !== 'pier') { const q = W.trail[0]; if (!q || Math.hypot(q[0] - W.x, q[1] - W.y) > 9) W.trail.unshift([W.x, W.y]); if (W.trail.length > 110) W.trail.pop(); }
  },
  toPier(st) { const W = st.worm; W.m = 'pier'; W.t = 0; W.up = 0; W.trail = []; if (W.fed < MBUG.FULL) { st.told.pier = 1; HUD.say('Feed it from here', 3); } },
  rideStep(st, dt) {
    const R = st.ride, b = st.b, C = st.C, S = C.sea; R.t += dt; R.up = approach(R.up, 1, dt / 1.3); if (R.up < 1) st.shk = 0.3; const on = b.x > R.x - R.len + 130 && b.x < R.x && b.y > this.spine(R, b.x, st.T) - 90; if (!R.go) { if (on && R.up >= 1 && b.on) { R.go = true; R.t = 0; Sfx.play('mbYum'); HUD.chapter('Worm Ride', 'Stay on!'); R.next = 3.2; st.told.ride = 1; } return; }
    const end = S.x1 - 170; if (!R.end) { R.v = approach(R.v, R.x > end - 330 ? 130 : 440, dt * 260); R.next -= dt; if (R.next <= 0 && R.x < end - 1300) { R.next = 4.1; R.leaps.push([st.T + 0.55, 150 + R.leaps.length * 26]); Sfx.play('mbRumble'); } } R.x += R.v * dt; st.worm.x = R.x;
    if (R.leaps.length) { const [t0, h] = R.leaps[R.leaps.length - 1], u = (st.T - t0) / 1.7; if (st.T - dt < t0 && st.T >= t0) { Sfx.play('mbRoar'); } if (u > 1 && u - dt / 1.7 <= 1) { FX.splash(R.x - 40, S.y, 3, '#ffd9a0'); fxShake(0.25); } }
    if (!R.end && R.x >= end) { R.end = 1; R.t = 0; R.v = 0; } if (R.end === 1) { R.v = 0; if (on && b.x > R.x - R.len * 0.75 || R.t > 6) { R.end = 2; R.t = 0; for (const f of C.flags) if (f.x <= S.x1 + 400) f.on = true; st.ck = C.flags.filter(f => f.on).pop(); const tx = S.x1 + 200, t = 1.75, ty = C.wy(tx) - 46; b.vx = (tx - b.x) / t; b.vy = (ty - b.y - 0.5 * MBUG.G * t * t) / t; b.y -= 12; b.on = 0; b.w = 0; st.tossT = 0.5; if (st.k.hold && !this.fixed(st.k.hold)) st.k.hold.held = false; st.k.hold = null; Sfx.play('mbPtui'); Sfx.play('mbYum'); fxShake(0.4); FX.word('WHEEE!', b.x, b.y - 80, '#ffe58a', 34); SPACE.boom(b.x, b.y + 40, 0.7); } }
    if (R.end === 2 && R.t > 7) { R.up = Math.max(0, R.up - dt); if (R.t > 8.4) st.ride = null; }
  },

  // ---------- the rocket
  rocketStep(st, dt) {
    const C = st.C, b = st.b, r = st.rocket; if (!r) { if (b.x > C.at.ramp.x - 300) st.rocket = { x: C.rocket.x, y: C.rocket.y, v: 0, t: 0, lit: false, ring: null, u: 0 }; return; } r.t += dt; if (!r.lit && b.x > C.at.ramp.x + 120) { r.lit = true; Sfx.play('mbLift'); fxShake(0.4); HUD.say('It’s leaving! Boost, jump, grab the ring!', 3); }
    if (st.phase !== 'run') return; if (r.lit) { st.shk = 0.25; const gone = b.x > C.at.lip.x - 40, want = gone ? clamp(b.y - 60, C.at.lip.y - 430, C.at.lip.y + 60) : C.at.lip.y - 90 + Math.sin(st.T * 1.1) * 50, y0 = r.y; r.y += clamp((want - r.y) * 2.4, gone ? -520 : -260, 320) * dt; r.v = dt ? (r.y - y0) / dt : 0; if (!r.ring) r.ring = { k: 'ring', x: r.x - 96, y: r.y, vx: 0, vy: 0 }; } if (r.ring) { r.ring.x = r.x - 96; r.ring.y = r.y; r.ring.vy = 0; }
  },
  caught(st) { st.phase = 'up'; st.upT = 0; Sfx.play('roundWin'); fxShake(0.3); hitStop(0.08); FX.word('GOT IT!', st.b.x, st.b.y - 110, '#ffe58a', 40); Sfx.play('mbLift'); rumble && rumble(0, 0.8, 400); rumble && rumble(1, 0.8, 400); },
  flyAway(st, dt) {
    const r = st.rocket, b = st.b, k = st.k; st.upT += dt; r.g = approach(r.g || 0, -900, dt * (st.upT < 0.6 ? 160 : 460)); r.v = r.g * clamp((r.y - 330) / 280, 0, 1) - 8 * Math.sin(st.upT * 2.4); r.y += r.v * dt; // (up and up; then it is the sky that flies by)
    r.ring.x = r.x - 96; r.ring.y = r.y; r.ring.vy = r.v; k.hold = r.ring; k.L = Math.max(70, k.L - dt * 40); b.ev = []; this.body(st, b, { dir: 0 }, dt, st.T, { x: r.ring.x, y: r.ring.y, vx: 0, vy: r.v, L: k.L }); b.vx *= Math.exp(-dt * 0.8); b.ev = null; const P = this.pivot(b); k.ox = r.ring.x - P.x; k.oy = r.ring.y - P.y; k.x = r.ring.x; k.y = r.ring.y; if (st.upT > 1.1 && st.upT - dt <= 1.1) { confetti(b.x - 80, b.y - 120); confetti(b.x + 160, b.y - 60); } if (st.upT > 4.6 && !st.won) { st.won = true; levelClear(); }
  },

  // ---------- where the picture looks
  camera(st, dt, cut) {
    const b = st.b, C = st.C, W1 = st.worm; let x = b.x, y = b.y, z, S = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }; if (st.eaten) { x = W1.x + 60; y = W1.y - 40; } const gy = C.wy(x), v = Math.abs(b.vx), high = Math.max(0, gy - y - 60), inCave = x > C.at.mouth.x && x < C.gey.x + 60 && y > C.at.vent.y - 900 && !(x > C.gey.x - 130 && y < C.gey.y - 420);
    z = 1.16 - 0.2 * S((v - 200) / 340) - 0.26 * S(high / 380); let lx = clamp(b.vx * 0.42, -110, 210), ly = -34 + clamp(b.vy * 0.12, -50, 60); if (inCave) z = clamp(z, 0.98, 1.1); const chase = W1.m === 'rise' || W1.m === 'chase' || W1.m === 'chew'; if (b.tied) { z = Math.min(z, st.zip.on ? 0.94 : 0.98); lx = st.zip.on ? 150 : 90; }
    if (chase) { z = 0.84; lx = -110; ly = -60; } else if (W1.m === 'play') { z = Math.min(z, 0.8); ly = -100; } else if (W1.m === 'pier' && b.x > C.sea.x0 - 700) { z = 0.84; lx = clamp(C.sea.x0 + 60 - b.x, 0, 260); ly = -50; } if (st.ride && b.x > C.sea.x0 - 120 && b.x < C.sea.x1) { z = 0.8; lx = 170; ly = -60; }
    const Lk = C.lake, wet = inCave ? S((b.x - Lk.x0 + 200) / 320) * S((Lk.x1 + 120 - b.x) / 320) : 0; z += (0.85 - z) * wet; // (over the lake one sees the cable and the water)
    if (st.vent > 0.2 && Math.abs(b.x - C.gey.x) < 200) { z = 0.92; lx = 40; ly = -120; } if (b.x > C.at.ramp.x - 200) { const u = S((b.x - C.at.ramp.x + 200) / 500); z += (0.68 - z) * u; lx += (290 - lx) * u; ly -= 60 * u; } if (b.boot > 0) { z = 1.3; lx = 30; } if (!st.look || cut) st.look = { x: lx, y: ly, z, gy }; const k = Math.min(1, dt * 1.9), L = st.look; L.x += (lx - L.x) * k; L.y += (ly - L.y) * k; L.z += (z - L.z) * Math.min(1, dt * 1.6); z = L.z;
    if (st.phase !== 'run') { const u = S(st.upT / 1.4); z = L.z = 0.68 + 0.14 * u; L.x += (110 - L.x) * k; L.y += (60 - L.y) * k; } const vh = 540 / z; let cx = x + L.x + b.vx * 0.15, cy = y + L.y + b.vy * 0.14; if (st.phase === 'run' && !st.vent && !inCave && !b.tied) { L.gy += (gy - L.gy) * Math.min(1, dt * 3); cy = Math.min(cy, L.gy + 96 - vh * 0.22); cy = Math.max(cy, Math.min(L.gy - vh * 0.24, y + vh * 0.24)); } if (wet) cy += (Math.max(cy, Lk.y + 60 - vh / 2) - cy) * wet;
    Cam.shot = { x: cx - W / z / 2, y: cy - vh / 2, w: W / z, h: vh, t: 9 }; if (st.shk > 0) { st.shk = Math.max(0, st.shk - dt * 3); if (!reduceMotion && G.shake < 0.12) G.shake = 0.12; } if (cut) { Cam.cx = cx; Cam.cy = cy; Cam._z = z; Cam.place(); }
  },
  // Pip sits in front, Bo behind, under the arm
  sync(st) { const b = st.b; for (const p of G.players) { const q = this.pt(b, p.id ? -17 : 17, p.id ? -29 : -22); p.x = q.x - PW / 2; p.y = q.y - PH / 2 - 8; p.vx = b.vx; p.vy = b.vy; p.grounded = !!b.on; p.alive = true; p.face = 1; } },
};
