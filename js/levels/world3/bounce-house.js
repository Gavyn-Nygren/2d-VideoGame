/* Pip & Bo - Level 3-2 Bounce House: six holes through a fair where everything is blown up, from the afternoon until the
   lights and the fireworks at night. Bo swings, Pip is the ball in a beach-ball suit. Bo's machine is the air pump: one
   button pops the cushions up under Pip, fires the cannons and kicks the pinball flippers. Pip's own move is a dive: the
   harder they come down on a cushion, the higher it throws them. The golf itself is js/levels/world3/links.js. */
'use strict';

const BHW = { w: 13250, h: 1620, sea: 1300, pond: [2090, 3236], moat: [5262, 5698] };
const bhSea = (x, t) => (x > BHW.pond[0] && x < BHW.pond[1] || x > BHW.moat[0] && x < BHW.moat[1] ? BHW.sea + Math.sin(x / 60 + t * 1.7) * 2 + Math.sin(x / 27 - t * 2.2) * 1.1 : 1e6);
LK_SURF.soft = { roll: 60, e: 0.55, grip: 0.04 }; LK_SURF.slide = { roll: 30, e: 0.22, grip: 0.02 }; LK_SURF.bump = { roll: 100, e: 0.9, grip: 0 };
// air cushions: where they stand (their foot), half their width, height, and how far they lean (they throw the ball that way)
const BH_PADS = [
  [530, 1250, 60, 46, 0.06], [690, 1250, 62, 50, 0.06], [860, 1250, 64, 56, 0.05], [1190, 1250, 60, 44, 0.1],
  [3288, 1236, 44, 34, 0.1],
  [5765, 1238, 54, 42, 0.12],
  [7080, 1250, 58, 48, 0.08], [7480, 1262, 62, 54, 0.08], [7880, 1262, 62, 54, 0.08], [8270, 1256, 66, 62, 0.1],
  [11650, 1250, 58, 46, 0.12], [11800, 1250, 66, 60, 0.13], [11962, 1076, 54, 50, 0.14], [12128, 908, 54, 50, 0.14],
].map(([x, y, w, h, a], i) => ({ i, x, y, w, h, a, c: Math.cos(a), s: Math.sin(a) }));
// blow-up ducks on the pond (and a crocodile in the moat): x, how far and how fast they swim, start, size
const BH_DUCKS = [[2290, 46, 0.5, 0, 1], [2590, 60, 0.42, 1.7, 1.1], [2880, 52, 0.55, 3.4, 1], [3110, 24, 0.6, 5, 0.86], [5490, 70, 0.6, 1, 1.15]].map(([x, d, w, p, s], i) => ({ i, x, d, w, p, s, croc: i === 4 }));
const bhDuck = (q, w) => { const u = w.t * q.w + q.p, vx = Math.cos(u) * q.d * q.w; return { x: q.x + Math.sin(u) * q.d, y: BHW.sea + Math.sin(w.t * 1.6 + q.p) * 3, vx, face: vx >= 0 ? 1 : -1, k: q.s * (1 + 0.16 * w.v[0]) }; };
// the cannons: they swing between two angles by themselves; the pump fires them. to: where the shot should pass
const BH_GUNS = [
  { x: 6960, y: 1010, a0: -1.45, a1: -0.25, om: 1.3, v: 980, foot: 1250, to: [7440, 752, 34], col: '#e8483a' },
  { x: 7440, y: 760, a0: -1.5, a1: -0.15, om: 1.5, v: 1000, foot: 1262, to: [7930, 592, 34], col: '#f2b632' },
  { x: 7930, y: 600, a0: -1.25, a1: 0.3, om: 1.7, v: 1020, foot: 1262, to: [8650, 868, 60], col: '#3fae78' },
].map((q, i) => Object.assign(q, { i }));
const bhAim = (q, t) => q.a0 + (q.a1 - q.a0) * (0.5 - 0.5 * Math.cos(t * q.om + q.i * 1.3)), BH_MUZ = 46;
// the pinball palace: its walls, a way in with a fringe (in only, and only when it is the palace's turn), a door that opens after so many bumps, a popper under
// the flippers for a ball that falls through; five bumpers and two flippers (pivot, side)
const BHP = { x0: 9720, x1: 10460, top: 440, floor: 1250, inn: [790, 990], out: [540, 700], door: 1000, need: 8, cx: 10090, pop: [10090, 1246, 82, 40] };
const BH_BUMPS = [[9925, 742, 40], [10090, 612, 42], [10255, 742, 40], [10010, 900, 34], [10170, 900, 34]].map(([x, y, r], i) => ({ i, x, y, r }));
const BH_FLIPS = [[9922, 1104, 1], [10258, 1104, -1]].map(([x, y, d], i) => ({ i, x, y, d, len: 112 }));
const bhFlipA = (q, f) => { const a = 0.36 - 0.92 * f; return q.d > 0 ? a : Math.PI - a; };
// the birthday cake: three tiers (x0, x1, top)
const BH_CAKE = [[11890, 12910, 1076], [12055, 12745, 908], [12220, 12580, 750]];
const BH_TILES = 120, bhBins = [];  // what moves, by where it is
const bhCap = (C, w, b, ev, S, name, x0, y0, x1, y1, r, u0x, u0y, u1x, u1y) => { if (!lkCap(b, x0, y0, x1, y1, r, S, name, ev, u0x, u0y, u1x, u1y)) return false; b.ground = false; const v = Math.hypot(b.vx, b.vy); if (v > 1190) { b.vx *= 1190 / v; b.vy *= 1190 / v; } return true; };
{
  const put = (x0, x1, o) => { for (let i = Math.floor((x0 - 20) / BH_TILES); i <= (x1 + 20) / BH_TILES; i++) (bhBins[i] = bhBins[i] || []).push(o); }, AIR = LK_SURF.air, CLOTH = LK_SURF.cloth;
  for (const q of BH_PADS) put(q.x - q.w, q.x + q.w, (C, w, b, ev) => { // a cushion: a soft dome, higher when it is pumped
    if (b.y < q.y - q.h * 1.6 - 60) return; const P = w.v[0], H = q.h * (0.74 + 0.5 * P), U = -q.h * 0.5 * w.v[1], at = (x, y) => [q.x + x * q.c - y * q.s, q.y + x * q.s + y * q.c], p = [at(-q.w, -8), at(-q.w * 0.66, -H + 14), at(0, -H + 8), at(q.w * 0.66, -H + 14), at(q.w, -8)], ux = -U * q.s, uy = U * q.c;
    for (const i of [1, 2, 0, 3]) { const m = i === 1 || i === 2; if (bhCap(C, w, b, ev, m ? AIR : CLOTH, 'air', p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 8, i ? ux : 0, i ? uy : 0, i < 3 ? ux : 0, i < 3 ? uy : 0)) { b.pad = q.i; break; } }
  });
  for (const q of BH_DUCKS) put(q.x - q.d - 100, q.x + q.d + 100, (C, w, b, ev) => {
    if (b.y < BHW.sea - 170) return; const o = bhDuck(q, w), k = o.k, f = o.face, up = -40 * q.s * 0.16 * w.v[1] - 26 * w.v[1] * 0.4, X = x => o.x + x * k * f, Y = y => o.y + y * k;
    const hit = bhCap(C, w, b, ev, AIR, 'air', X(-46), Y(-34), X(4), Y(-24), 14 * k, o.vx, up, o.vx, up) || bhCap(C, w, b, ev, CLOTH, 'air', X(-62), Y(-46), X(-46), Y(-34), 8 * k, o.vx, 0, o.vx, up) || (q.croc ? bhCap(C, w, b, ev, CLOTH, 'air', X(30), Y(-30), X(84), Y(-20), 13 * k, o.vx, 0, o.vx, 0) : bhCap(C, w, b, ev, CLOTH, 'air', X(34), Y(-70), X(34), Y(-70), 24 * k, o.vx, 0, o.vx, 0) || bhCap(C, w, b, ev, CLOTH, 'air', X(20), Y(-30), X(40), Y(-22), 16 * k, o.vx, 0, o.vx, 0)); if (hit) b.duck = q.i;
  });
  for (const q of BH_BUMPS) put(q.x - q.r, q.x + q.r, (C, w, b, ev) => { // a bumper kicks back, however softly it is touched
    const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 1; if (d >= q.r + LK.r) return; const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny, out = Math.max(430, Math.min(620, -vn * 0.85 + 180)); b.x = q.x + nx * (q.r + LK.r); b.y = q.y + ny * (q.r + LK.r); b.vx += nx * (out - vn); b.vy += ny * (out - vn); b.bump = q.i; w.v[4]++; if (ev) ev.bounce(b, nx, ny, out, 'bump');
  });
  for (const q of BH_FLIPS) put(q.x - q.len, q.x + q.len, (C, w, b, ev) => { const a = bhFlipA(q, w.v[2]), om = -0.92 * w.v[3] * q.d, x1 = q.x + Math.cos(a) * q.len, y1 = q.y + Math.sin(a) * q.len; lkCap(b, q.x, q.y, x1, y1, 11, LK_SURF.slide, 'air', ev, 0, 0, -om * (y1 - q.y), om * (x1 - q.x)); });
  put(BHP.x0 - 30, BHP.x0 + 60, (C, w, b, ev) => { if (w.hole < 4 || b.vx < 0 && b.x > BHP.x0 - 2) lkCap(b, BHP.x0, BHP.inn[0], BHP.x0, BHP.inn[1], 12, LK_SURF.soft, 'cloth', ev); });
  put(BHP.x1 - 40, BHP.x1 + 40, (C, w, b, ev) => { if (w.v[4] < BHP.need) lkCap(b, BHP.x1, BHP.out[1], BHP.x1, BHP.door, 14, LK_SURF.cloth, 'cloth', ev); });
  put(BHP.pop[0] - BHP.pop[2], BHP.pop[0] + BHP.pop[2], (C, w, b, ev) => { // the popper: a cushion that shoots Pip back up between the flippers
    const [x, y, r, h] = BHP.pop, H = h * (0.8 + 0.5 * w.v[0]); if (b.y < y - h * 1.4 - 40) return;
    const X = Math.abs(b.x - x), lid = y - H + 12 + Math.max(0, X - 12) / (r - 12) * (H - 18); if (X < r - 6 && b.y > lid - 4) { b.y = lid - 8 - LK.r; b.vy = Math.min(0, b.vy); } // (blown up fast it could close over Pip, who was then shut in)
    const on = bhCap(C, w, b, null, LK_SURF.soft, 'air', x - r, y - 6, x - 12, y - H + 12, 8, 0, 0, 0, 0) || bhCap(C, w, b, null, LK_SURF.soft, 'air', x - 12, y - H + 12, x + 12, y - H + 12, 8, 0, 0, 0, 0) || bhCap(C, w, b, null, LK_SURF.soft, 'air', x + 12, y - H + 12, x + r, y - 6, 8, 0, 0, 0, 0); if (Math.abs(b.x - x) < 14 && Math.abs(b.vx) < 160) b.vx *= 0.96;
    if (on && w.v[1] > 0 && b.vy > -400 && Math.abs(b.x - x) < 46) { w.v[4]++; b.vy = -1130; b.vx = clamp((b.x - x) * 2.4 + b.vx * 0.3, -70, 70); if (ev) { ev.bounce(b, 0, -1, 700, 'pop'); } }
  });
}

linksCourse('Bounce House', {
  golfer: 1, w: BHW.w, h: BHW.h, sea: bhSea, cart: 'bumper', suit: 'beach', spinFrom: 2, golferSays: 'Pump time!',
  mach: { word: 'pump', tank: 1, fill: 0.8, col: '#ffd23f', icon(c, on) { const s = on ? 4 : 0; c.fillStyle = '#ffd23f'; rrOn(c, -9, 5, 18, 4, 2); c.fill(); rrOn(c, -9, -9 + s, 18, 4, 2); c.fill(); c.strokeStyle = '#fff1b8'; c.lineWidth = 2; c.beginPath(); for (const x of [-6, 0, 6]) { c.moveTo(x, -5 + s); c.lineTo(x + (x ? 0 : 2), 5); } c.stroke(); } },
  trick: { word: 'dive' },
  mats: {
    lawn: { lip: 17 },
    vinyl: { lip: 15 },
    cake: { lip: 15 },
  },
  build(C) {
    C.land({ mat: 'lawn', pts: [[0, 1180], [90, 1232], [200, 1248], [900, 1250], [1300, 1250], [1780, 1250], [2040, 1246], [2092, 1262]], surf: [[195, 335, 'tee'], [560, 660, 'rough'], [1300, 1360, 'rough'], [1390, 1700, 'green'], [1880, 2020, 'tee']] });
    C.land({ mat: 'vinyl', side: 'cloth', base: 'cloth', wall: 1, rough: 0, bot: 1254, pts: [[985, 912], [1085, 912]] });
    C.land({ mat: 'lawn', pts: [[3234, 1268], [3262, 1240], [3340, 1214], [3420, 1206], [3700, 1206], [3982, 1206]], surf: [[3380, 3660, 'green'], [3720, 3780, 'rough']] });
    // the slide: down from the castle, over a hump, up a kicker and out over the moat
    C.land({ mat: 'vinyl', side: 'cloth', base: 'slide', slide: 1, rough: 0, pts: [[3980, 604], [4290, 604], [4370, 624], [4470, 700], [4600, 830], [4700, 880], [4790, 872], [4870, 898], [4960, 980], [5060, 1072], [5150, 1112], [5210, 1108], [5262, 1084]], surf: [[4100, 4240, 'tee']] });
    C.land({ mat: 'lawn', pts: [[5698, 1268], [5722, 1240], [5800, 1238], [5860, 1236], [6360, 1236], [6700, 1240], [6900, 1250], [7300, 1262], [8000, 1262], [8424, 1254]], surf: [[5840, 5900, 'rough'], [5930, 6240, 'green'], [6500, 6640, 'tee'], [7180, 7330, 'rough'], [7600, 7760, 'rough'], [8030, 8130, 'rough']] });
    C.land({ mat: 'lawn', pts: [[8420, 880], [8500, 874], [8900, 874], [8960, 890], [9060, 1010], [9160, 1170], [9250, 1240], [9330, 1250], [9720, 1250], [10460, 1250], [11200, 1250], [11892, 1250]], surf: [[8420, 8470, 'rough'], [8500, 8850, 'green'], [8960, 9200, 'rough'], [9370, 9500, 'tee'], [9720, 10460, 'cloth'], [10640, 10930, 'green'], [11260, 11400, 'tee'], [11480, 11570, 'rough']] });
    BH_CAKE.forEach(([x0, x1, y], i) => C.land({ mat: 'cake', side: 'cloth', base: i < 2 ? 'cloth' : 'fair', tier: i, rough: 0, bot: i ? BH_CAKE[i - 1][2] + 4 : 1254, pts: [[x0, y], [x1, y]], surf: i === 2 ? [[12262, 12560, 'green']] : [] })); C.land({ mat: 'lawn', pts: [[11886, 1252], [12908, 1252]], base: 'cloth' }); C.land({ mat: 'lawn', pts: [[12908, 1252], [13090, 1246], [13170, 1222], [13250, 1166]] });
    C.hole({ name: 'The Air Lawn', sub: 'Dive onto the cushions', par: 3, tee: 265, cup: 1540, y: 1250, drop: [1330] });
    C.hole({ name: 'Duck Pond', sub: 'Bounce on their backs', par: 3, tee: 1955, cup: 3520, y: 1246, cy: 1206, drop: [3390], ride: [[3650, 1206], [3890, 1206], [3892, 1190], [3904, 640], [3930, 604], [4076, 604]] });
    C.hole({ name: 'The Big Slide', sub: 'Down, and over the moat', par: 3, tee: 4170, cup: 6090, y: 604, cy: 1236, drop: [5820] });
    C.hole({ name: 'Cannon Row', sub: 'Drop in, then fire', par: 3, tee: 6575, cup: 8680, y: 1240, cy: 874, drop: [8230] });
    C.hole({ name: 'Pinball Palace', sub: 'Eight lamps open the door', par: 3, tee: 9440, cup: 10790, y: 1250, drop: [10640] });
    C.hole({ name: 'The Birthday Cake', sub: 'All the way to the top', par: 3, tee: 11330, cup: 12410, y: 1250, cy: BH_CAKE[2][2], drop: [11700] });
    // the palace's walls, its slopes, and the awning by the way out
    const P = BHP; C.wall([[P.x0, P.floor], [P.x0, P.inn[1]]], 'cloth', 14); C.wall([[P.x0, P.inn[0]], [P.x0, P.top], [P.x1, P.top], [P.x1, P.out[0]]], 'cloth', 14); C.wall([[P.x1, P.door], [P.x1, P.floor]], 'cloth', 14); C.wall([[P.x0 + 8, 1000], [BH_FLIPS[0].x, BH_FLIPS[0].y]], 'soft', 11); C.wall([[P.x1 - 8, 1000], [BH_FLIPS[1].x, BH_FLIPS[1].y]], 'soft', 11); C.wall([[P.x1 + 4, P.door], [10580, 1040]], 'soft', 8); C.wall([[P.x0, 1176], [P.pop[0] - 70, 1246]], 'soft', 6); C.wall([[P.x1, 1176], [P.pop[0] + 70, 1246]], 'soft', 6);
    // stars
    C.stars(420, 1080, 640, 1090, 3, 60); C.stars(700, 1060, 860, 1010, 3, 60); C.stars(900, 880, 1190, 880, 7, 110); C.stars(1230, 1030, 1420, 1090, 3, 60);
    C.stars(2080, 1010, 2260, 1060, 3, 60); C.stars(2330, 1110, 2560, 1110, 5, 110); C.stars(2640, 1110, 2850, 1110, 5, 110); C.stars(2930, 1110, 3100, 1130, 4, 80);
    C.stars(4400, 610, 4700, 820, 5, 20); C.stars(4860, 850, 5100, 1050, 4, -10); C.stars(5270, 1010, 5700, 1090, 8, 120);
    C.stars(6660, 990, 6900, 960, 4, 60); C.stars(7060, 830, 7350, 740, 5, 50); C.stars(7540, 640, 7840, 570, 5, 50); C.stars(8040, 510, 8486, 640, 8, 90); C.stars(7480, 1080, 7480, 960, 3); C.stars(7880, 1080, 7880, 960, 3); C.stars(8270, 1050, 8270, 850, 4);
    C.stars(9840, 560, 9980, 520, 3, 20); C.stars(10200, 520, 10340, 560, 3, 20); C.stars(9830, 880, 9830, 960, 2); C.stars(10350, 880, 10350, 960, 2); C.stars(10090, 720, 10090, 820, 3); C.stars(10520, 700, 10720, 1060, 5, 30);
    C.stars(11520, 1090, 11780, 1060, 4, 50); C.stars(11830, 1010, 11940, 940, 3, 20); C.stars(11990, 842, 12110, 780, 3, 20); C.stars(12150, 690, 12330, 670, 4, 60); C.stars(12600, 850, 12860, 1016, 3, 20);
    C.bodies.push({ near: (w, b) => !!bhBins[Math.floor(b.x / BH_TILES)], touch(C, w, b, dt, ev) { for (const f of bhBins[Math.floor(b.x / BH_TILES)]) f(C, w, b, ev); } });
  },
  // v: how full the cushions are, how fast they fill, the flippers (0 down, 1 up), how fast they turn, bumps in the palace
  start() { return { v: [0, 0, 0, 0, 0] }; },
  world(C, w, dt) {
    const v = w.v, d = w.on && v[0] < 1 ? 12 : !w.on && v[0] > 0 ? -3 : 0, f = w.on && v[2] < 1 ? 9.5 : !w.on && v[2] > 0 ? -6 : 0; v[1] = d; v[0] = clamp(v[0] + d * dt, 0, 1); v[3] = f; v[2] = clamp(v[2] + f * dt, 0, 1);
  },
  air(C, w, b, dt, c, ev) {
    b.gcd = Math.max(0, (b.gcd || 0) - dt);
    if (b.gun) { // sitting in a cannon, looking out
      const q = BH_GUNS[b.gun - 1], a = bhAim(q, w.t), k = Math.min(1, dt * 16); b.gt += dt; b.fly -= dt; b.x += (q.x + Math.cos(a) * BH_MUZ - b.x) * k; b.y += (q.y + Math.sin(a) * BH_MUZ - b.y) * k; b.vx = b.vy = 0; b.fuel = 1; b.ground = false; b.top = 0; b.dive = 0;
      if (b.gt < 0.3 || !(w.on && w.tap < 0.05) && b.gt < 7) return true;
      b.x = q.x + Math.cos(a) * BH_MUZ; b.y = q.y + Math.sin(a) * BH_MUZ; b.vx = Math.cos(a) * q.v; b.vy = Math.sin(a) * q.v; b.dir = b.vx < 0 ? -1 : 1; b.shot = b.gun; b.gun = 0; b.gcd = 0.7; if (ev) C.onFire(b, q, a); return 1;
    }
    if (b.x > 6880 && b.x < 8010 && b.gcd <= 0) for (const q of BH_GUNS) if (Math.abs(b.x - q.x) < 62 && Math.abs(b.y - q.y + 6) < 62) { b.gun = q.i + 1; b.gt = 0; b.fly = Math.min(b.fly, 6); if (ev) C.onLoad(b, q); return true; }
    if (w.hole < 4 && b.x > BHP.x0 + 30) return 'out'; // (over the palace, before its turn)
    if (b.x > BHP.x0 && b.x < BHP.x1 && b.y > BHP.top) { // in the palace nobody counts the seconds, and a dive would only spoil the flippers' work
      b.fly = Math.min(b.fly, 8); b.rest = b.still = 0;
      if (b.y > 1145 && b.vy > -400) b.vx += (clamp((BHP.cx - b.x) * 60, -900, 900) - b.vx * (Math.abs(BHP.cx - b.x) < 90 ? 13 : 2)) * dt; // under the flippers all goes to the popper and lies still on it, so that somebody slow finds it there as well
      else if (w.v[4] >= BHP.need) { b.pull = (b.pull || 0) + dt; if (b.y < BHP.door + 40) b.vx += Math.min(1400, 330 + b.pull * 200) * dt; } // the open door draws it out, harder and harder
    }
    b.dive = c.trick && !b.ground && b.fly > 0.1 && !(b.x > BHP.x0 && b.x < BHP.x1) ? 1 : 0; return b.dive ? 2.4 : 1;
  },
  // how the computer works the pump and the dive. 0: pop at the landing, dive onto the cushions; 1: pop, no diving;
  // 2: hands off. In the palace 0 and 1 flip early or late, for a shot to either side
  modes: [0, 1, 2],
  auto(c, b, w, H, mode) {
    if (b.gun) { c.mach = !w.was && b.gt > 0.3 && bhGood(BH_GUNS[b.gun - 1], w.t); return; } const pin = b.x > BHP.x0 && b.x < BHP.x1; if (pin && b.y > 1176 && Math.abs(b.x - BHP.cx) < 60) { c.mach = !w.was || w.on && w.tap < 0.16; return; } if (mode === 2) return;
    if (pin) { for (const q of BH_FLIPS) { const u = (b.x - q.x) * q.d, a = bhFlipA(q, 0), y = q.y + u * Math.tan(0.36); if (u > (mode ? 78 : 48) && u < 128 && b.y > y - 50 && b.y < y + 6 && b.vy > -60) c.mach = true; } if (w.on && w.tap < 0.16) c.mach = true; return; }
    if (w.on && w.tap < 0.2) c.mach = true;
    for (const q of BH_PADS) { const dx = b.x + b.vx * 0.06 - q.x; if (Math.abs(b.x - q.x) > 200 || b.y > q.y) continue; const gap = q.y - q.h * 0.74 - LK.r - b.y; if (Math.abs(dx) < q.w * 0.8) { if (b.vy > 0 && gap < b.vy * 0.055 + 3 || Math.abs(gap) < 12) c.mach = true; if (mode === 0 && b.vy > -40 && gap > 6) c.trick = true; } }
    if (b.x > 2090 && b.x < 5700) for (const q of BH_DUCKS) { const o = bhDuck(q, w), dx = b.x + b.vx * 0.06 - o.x + 18 * o.face; if (Math.abs(dx) < 48) { const gap = o.y - 46 * o.k - LK.r - b.y; if (b.vy > 0 && gap < b.vy * 0.055 + 3) c.mach = true; if (mode === 0 && b.vy > -20 && gap > 10) c.trick = true; } }
  },
  value(H, x, y) { // how much is left from here, in hits
    if (H.i === 0 && x < 1090) return 2.2 - (x - 265) / 1600; if (H.i === 2 && x < 5300) return 2.4 - (x - 4170) / 1800; if (H.i === 3 && x < 8420) return 2.5 - (x - 6575) / 2600; if (H.i === 4 && x < BHP.x1) return x < BHP.x0 ? 3 : 2; if (H.i === 5) return x > 12600 ? 2.4 : y > BH_CAKE[0][2] ? 2.6 - clamp((x - 11330) / 900, 0, 0.5) : y > BH_CAKE[1][2] ? 2 : y > BH_CAKE[2][2] ? 1.6 : undefined;
  },
  onLoad(b, q) { const st = lkS(); Sfx.play('bhLoad'); FX.smoke(q.x, q.y, 5); rumble(0, 0.5, 0.4, 120); st.gunT = st.t; st.loads = (st.loads || 0) + 1; },
  onFire(b, q, a) { Sfx.play('bhCannon'); const st = lkS(); st.fireT = st.t; st.fired = q.i; Cam.punch(0.09); fxShake(0.12); rumble(0, 0.7, 0.8, 200); rumble(1, 0.5, 0.5, 140); FX.flash(b.x, b.y, 90, '#fff0c0', 0.12); for (let i = 0; i < 18; i++) { const u = a + _fxR(-0.5, 0.5), v = _fxR(80, 420); fxAdd({ kind: 'soft', x: b.x, y: b.y, vx: Math.cos(u) * v, vy: Math.sin(u) * v, life: _fxR(0.3, 0.8), col: i % 3 ? 'rgba(255,255,255,0.85)' : 'rgba(255,214,120,0.9)', size: 7, grow: 26, grav: -40, drag: 3.4 }); } for (let k = 0; k < 14; k++) confetti(b.x, b.y); FX.word('BOOM!', q.x, q.y - 80, '#ffffff', 30); },
  cam(st, x, y, z) {
    const b = st.b; if (b.gun) { const q = BH_GUNS[b.gun - 1]; return [q.x + 250, q.y + 10, 0.82, 3]; } if (st.hole === 3 && b.y < 1100) return [x + 60, y, Math.min(z, 0.86), 5];
    if (st.hole === 4 && b.x > BHP.x0 && b.x < BHP.x1 + 20) return [BHP.cx, 772, 0.56, 3]; if (st.hole === 5 && b.x > 11600) return [x * 0.6 + 12330 * 0.4, y, Math.min(z, 0.8), 4]; if (st.hole === 2 && b.x < 5900 && b.x > 4300) return [x + 40, y, Math.min(z, 0.88), 6];
  },
  setup(st) { if (typeof bhScenery !== 'undefined') bhScenery(st.C); },
  live(st, dt) { if (typeof bhLive !== 'undefined') bhLive(st, dt); },
  onBounce(st, b, nx, ny, v, name) { bhBounce(st, b, nx, ny, v, name); },
  hud(st, at) {
    const b = st.b, go = { at: [st.golfer.x, st.golfer.y - 46] }; if (st.phase !== 'fly') return;
    if (b.gun) { if (b.gt > 0.3) HUD.prompt(1, 'act', 'Fire!', { at: [BH_GUNS[b.gun - 1].x, BH_GUNS[b.gun - 1].y - 96] }); return; }
    if (b.x > BHP.x0 && b.x < BHP.x1) { if (b.y > 1170) HUD.prompt(1, 'act', 'Pump!', { at: [BHP.cx, 1160] }); else if (st.flips === undefined || st.flips < 4) HUD.prompt(1, 'act', 'Flip!', { at: [BHP.cx, 1160] }); return; }
    if (st.hole > 1) return; const q = BH_PADS.find(q => Math.abs(b.x + b.vx * 0.2 - q.x) < q.w + 20 && b.vy > 0); if (q) { HUD.prompt(1, 'act', 'Pump as Pip lands!', { at: [q.x, q.y + 34] }); HUD.prompt(0, 'act', 'Hold: dive', at); }
  },
});
// would a shot now pass through the right spot? (air drag and all)
function bhGood(q, t) {
  const a = bhAim(q, t), vx = Math.cos(a) * q.v, vy = Math.sin(a) * q.v, k = 0.07, dx = q.to[0] - q.x - Math.cos(a) * BH_MUZ, u = 1 - k * dx / vx; if (vx < 60 || u <= 0) return false; const T1 = -Math.log(u) / k, y = q.y + Math.sin(a) * BH_MUZ + (vy + LK.g / k) * (1 - Math.exp(-k * T1)) / k - LK.g * T1 / k; return Math.abs(y - q.to[1]) < q.to[2];
}
// a bounce seen and heard: cushions, ducks and bumpers wobble
function bhBounce(st, b, nx, ny, v, name) {
  if (!st.bh) st.bh = { pad: {}, duck: {}, bump: {} }; const B = st.bh;
  if (name === 'bump') { B.bump[b.bump] = st.t; st.bumps = (st.bumps || 0) + 1; Sfx.play('bhBump', b.bump); FX.ring(b.x, b.y, 50, '#fff2b8', 5, 0.3); FX.sparks(b.x, b.y, 6, ['#ff7a5c', '#ffd23f', '#6ee08a', '#ffffff'][b.bump % 4]); rumble(0, 0.4, 0.5, 60); return; }
  if (name === 'pop') { Sfx.play('bhSuper'); FX.word('Pop!', b.x, b.y - 40, '#ffffff', 22); B.pop = st.t; rumble(0, 0.5, 0.6, 120); return; }
  if (name !== 'air' || v < 200) return; const pop = st.w.v[1] > 0, dv = b.dive, big = pop && dv ? 3 : pop || dv ? 2 : 1;
  const near = BH_PADS.find(q => Math.abs(q.x - b.x) < q.w + 26 && Math.abs(b.y - q.y + q.h) < 70), dk = near ? null : BH_DUCKS.find(q => Math.abs(bhDuck(q, st.w).x - b.x) < 100 && b.y > BHW.sea - 200 && b.x > 2090 && b.x < 5700); if (near) B.pad[near.i] = st.t; else if (dk) { B.duck[dk.i] = st.t; Sfx.play('bhSqueak', v / 900); } else return;
  if (big > 1) { FX.word(big === 3 ? 'SUPER BOING!' : 'Boing!', b.x, b.y - 40, big === 3 ? LK_GOLD : '#ffffff', big === 3 ? 32 : 20); if (big === 3) { st.supers = (st.supers || 0) + 1; Cam.punch(0.07); Sfx.play('bhSuper'); FX.ring(b.x, b.y + 10, 90, '#ffe28a', 7, 0.45); rumble(0, 0.6, 0.7, 160); rumble(1, 0.5, 0.5, 120); } } FX.dust(b.x, b.y + 12, 0, 6 + big * 3, 'rgba(255,255,255,0.8)');
}
Object.assign(Sfx.extra, {
  bhPump() { this.noise(0.16, { f: 500, to: 1800, vol: 0.1 }); this.tone(130, 0.12, 'triangle', 0.08, 210); }, bhSuper() { this.tone(180, 0.4, 'sine', 0.09, 900); this.tone(360, 0.3, 'triangle', 0.04, 1500, 0.05); },
  bhSqueak(v) { this.tone(900, 0.09, 'triangle', 0.05, 1500 + 300 * v); this.tone(1400, 0.12, 'triangle', 0.045, 800, 0.09); },
  bhLoad() { this.tone(240, 0.12, 'triangle', 0.08, 110); this.noise(0.1, { f: 900, to: 300, vol: 0.09 }); }, bhCannon() { this.noise(0.5, { f: 1500, to: 90, vol: 0.24 }); this.tone(110, 0.35, 'sine', 0.16, 46); this.tone(700, 0.4, 'triangle', 0.03, 1700, 0.05); },
  bhBump(k) { const f = [523, 659, 784, 880, 1047][k % 5]; this.tone(f, 0.12, 'square', 0.028); this.tone(f * 2, 0.16, 'triangle', 0.045); this.noise(0.04, { f: 2400, to: 900, vol: 0.06 }); }, bhFlip() { this.noise(0.04, { f: 1600, to: 500, vol: 0.11 }); this.tone(210, 0.06, 'triangle', 0.07, 330); },
  bhRocket() { this.noise(0.8, { f: 700, to: 3000, vol: 0.035 }); this.tone(500, 0.8, 'sine', 0.014, 1400); }, bhBurst(k) { this.noise(0.9, { f: 1600, to: 160, vol: 0.05 + 0.05 * k }); this.tone(90, 0.3, 'sine', 0.07, 50); this.noise(0.6, { f: 5200, to: 3200, vol: 0.02, delay: 0.25 }); },
});
{
  const LV = LEVELS.find(l => l.name === 'Bounce House');
  Object.assign(LV, {
    mode: 'links', drawn: true, ownStep: true, big: true, switches: {}, signs: [], cam: { zoom: 1.2, min: 0.5, leash: false }, recordName: 'Bounce House 2', map: lkMap(BHW.w, BHW.h),
    act: { label: 'swing', labels: ['dive', 'swing, pump'] }, tip: 'Pip dives, Bo pumps, and the cushions do the rest. All through the fair to the top of the cake!',
    jobs: {
      golfer: { title: 'Golfer', act: 'swing, pump', legend: '<kbd>A</kbd><kbd>D</kbd> aim <kbd>F</kbd> hold, let go to swing <kbd>S</kbd> stop the swing', howTo: ['While Pip flies, the same button is the air pump: press it just as Pip lands on a cushion.', 'It also fires the cannons and flips the flippers.'] },
      ball: { title: 'The ball', act: 'dive', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> puff: steer in the air <kbd>F</kbd> hold: dive', howTo: ['Dive onto a cushion to bounce higher.', 'Press the button just as the club hits: Perfect!'] },
    },
    job: ['ball', 'golfer'], legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer', bo: '<kbd>←</kbd><kbd>→</kbd> aim' },
    medals: { bronze: 'Reach the top of the cake', goals: [{ key: 'strokes', gold: 18, silver: 26, word: 'hit' }, { key: 'stars', gold: 32, silver: 18, more: true, word: 'star' }] },
    theme: { grass: '#6fc04c', grassDark: '#3a8a42', skyTop: '#6fb2e6', skyBot: '#ffe2b8', life: '' },
  });
}
