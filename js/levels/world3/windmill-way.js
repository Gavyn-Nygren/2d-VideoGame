/* Pip & Bo - Level 3-3 Windmill Way: six holes across the tulip country, with a storm on the way. Pip swings, Bo is the
   ball (in a cheese suit). Pip's machine is a horn that calls the wind: while it blows every sail and cog spins fast and
   the barges run. Bo's own move is to grab a sail (or a cog) and hang on: letting go flings him off, the faster it turns
   the farther. The golf itself is js/levels/world3/links.js; how it looks is windmill-way-view.js.

   The world's own numbers w.v: [0] the called wind 0..1, [1..n] the angle of every wheel, then how far each barge has run. */
'use strict';

const WMW = { sea: 1330, w: 11300, h: 1640, storm: [6350, 8250] };
const wmSea = (x, t) => WMW.sea + Math.sin(x / 64 + t * 1.5) * 2 + Math.sin(x / 29 - t * 2) * 1.2;
// every wheel: hub, length of its sails, how fast it turns by itself and with the wind (radians a second, + is clockwise).
// arms: a mill's sails; without them it is a cog, held anywhere on its rim. to: where a good fling goes (for the computer)
const WM_WHEELS = [
  { x: 800, y: 1000, R: 160, om: 0.7, fast: 2.7, arms: 4, kind: 0, foot: 1204, to: [1290, 1180, 60] },
  { x: 2140, y: 860, R: 200, om: 0.62, fast: 2.7, arms: 4, kind: 1, foot: 1204, to: [2570, 700, 90] },
  { x: 5420, y: 985, R: 128, om: 0.5, fast: 2.1, mesh: [4, -0.87] },
  { x: 5577, y: 797, R: 113, om: -0.57, fast: -2.38, mesh: [5, -2.18] },
  { x: 5451, y: 617, R: 104, om: 0.62, fast: 2.6, to: [6060, 1180, 80], out: [-2.05, -1.3] },
  { x: 6810, y: 900, R: 185, om: 1, fast: 2.75, arms: 4, kind: 3, foot: 1246, to: [7170, 775, 45] },
  { x: 7290, y: 900, R: 185, om: 1, fast: 2.75, arms: 4, kind: 3, foot: 1246, to: [7650, 775, 45] },
  { x: 7770, y: 900, R: 185, om: 1, fast: 2.75, arms: 4, kind: 3, foot: 1246, to: [8370, 1190, 70] },
  { x: 9330, y: 700, R: 380, om: 0.32, fast: 1.55, arms: 4, kind: 4, foot: 1200, to: [10640, 1190, 160] },
];
WM_WHEELS.forEach((q, i) => { q.i = i; });
const WM_BARGES = [[3900, 0], [4258, 1]], WM_RUN = 200, WM_FLING = 1.5, WM_HELP = 520;
const wmOm = (w, q) => q.om + (q.fast - q.om) * w.v[0];
const wmBarge = (w, k) => { const [x, s] = WM_BARGES[k], d = w.v[1 + WM_WHEELS.length + k]; return { x: x + d, y: WMW.sea + Math.sin(w.t * 1.3 + s * 2) * 2.5, rot: Math.sin(w.t * 1.1 + s) * 0.02 }; };
// the houses round the market square on the last hole: their roofs (x0, eaves; ridge; x1), bumped and rolled over
const WM_ROOFS = [[9990, 930, 10070, 800, 10150], [10150, 900, 10225, 760, 10300], [10300, 960, 10370, 840, 10440]];
// the inside of the old mill (hole 4): the wall's line on both sides, from its foot to its cap
const WM_MILL = { x: 5455, l: y => 5120 + (1180 - y) * 0.166, r: y => 5800 - (1180 - y) * 0.166, top: 400, y: 1180, win: [500, 772] };

linksCourse('Windmill Way', {
  golfer: 0, w: WMW.w, h: WMW.h, sea: wmSea, cart: 'tandem', suit: 'cheese', spinFrom: 1, golferSays: 'I call the wind, you hold on!',
  mach: { word: 'wind', tank: 3.6, fill: 2, col: '#dfeefc', icon(c, on) { c.strokeStyle = on ? '#ffffff' : '#c5dcf0'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const [y, l] of [[-5, 7], [0, 10], [5, 5]]) { c.beginPath(); c.moveTo(-9, y); c.lineTo(l - 5, y); c.arc(l - 5, y - 3, 3, 1.57, -1.8, true); c.stroke(); } } },
  trick: { word: 'grab' }, holds: true,
  mats: {
    polder: { lite: '#a87a52', mid: '#7d5640', dark: '#4c3536', deep: '#2f2230', seam: '#5e4038', blocks: 0.25, soil: '#5f4032', lip: 17, turf: { lite: '#a6da5a', mid: '#79bf47', dark: '#418a3c', green: '#62c468', greenLite: '#9be78c', sand: '#ecd79c', sandLite: '#fbefc4', flowers: ['#f0483a', '#ffcf3f', '#ff8fb8', '#ffffff'] },
      pen: { kind: 'earth', col: '#8d6848', col2: '#6b4d39', deep: '#2c2227', stone: '#a39a8b', sink: 0.7, hang: 'roots', tops: { fair: { leaf: '#8f9f4a', dark: '#52662f' }, green: { leaf: '#8aab54' }, rough: { leaf: '#829042', dark: '#47582b', h: 12, flowers: ['#f0e6cc', '#d9a83e', '#c9604f', '#cf7f92'] } } } },
    dyke: { lite: '#a9aebb', mid: '#7c8296', dark: '#4b4f68', deep: '#2f3048', seam: '#565b74', blocks: 1, bw: 62, bh: 38, soil: null, lip: 17, turf: { lite: '#a6da5a', mid: '#79bf47', dark: '#418a3c', green: '#62c468', greenLite: '#9be78c', sand: '#ecd79c', sandLite: '#fbefc4', flowers: ['#ffffff', '#ffcf3f'] },
      pen: { kind: 'masonry', col: '#938b7c', col2: '#736c66', deep: '#2f2c36', stone: '#b3aa98', cut: { row: 30, plain: true, weeds: 0.3 }, sink: 0.6, inside(c, m, x0, y0, S) { if (m.x0 > 2200 && m.x0 < 2400) WMF.dyke(c, x0, y0, S); }, tops: { fair: { leaf: '#8f9f4a', dark: '#52662f' }, green: { leaf: '#8aab54' }, rough: { leaf: '#829042', dark: '#47582b', h: 12, flowers: ['#f0e6cc', '#d9a83e', '#c9604f', '#cf7f92'] } } } },
    brick: { lite: '#cf7a5a', mid: '#a9543f', dark: '#6d3338', deep: '#45212f', seam: '#7c3a3a', blocks: 1, bw: 38, bh: 20, soil: null, lip: 17, turf: { lite: '#d9a386', mid: '#b97a62', dark: '#7d4a42', green: '#62c468', greenLite: '#9be78c', sand: '#ecd79c', sandLite: '#fbefc4' },
      pen: { kind: 'masonry', col: '#a5654c', col2: '#84493b', deep: '#3a2228', stone: '#c08a6c', cut: { row: 17, plain: true, weeds: 0.12, seed: 3 }, sink: 0.6, tops: { green: { leaf: '#8aab54' }, stone: { col: '#a9907a', dark: '#5c463e', w: 38, thick: 9 }, rough: { leaf: '#829042' } } } },
    floor: { lite: '#b98652', mid: '#8a5a38', dark: '#54352c', deep: '#34222a', seam: '#6a4430', blocks: 0.5, bw: 90, bh: 24, soil: null, lip: 17, turf: { lite: '#dcae72', mid: '#bd8650', dark: '#7e5434', green: '#dcae72', greenLite: '#efcb95', sand: '#f3ead6', sandLite: '#ffffff' },
      pen: { kind: 'masonry', col: '#9a604a', col2: '#7c473a', deep: '#33202a', stone: '#b98468', cut: { row: 17, plain: true, weeds: 0, seed: 5 }, sink: 0.6, wall: false, tops: { wood: { col: '#a57a4c', w: 40 } } } },
  },
  build(C) {
    C.wheels = WM_WHEELS; const kerb = 'stone';
    C.land({ mat: 'polder', pts: [[0, 1120], [120, 1170], [330, 1180], [620, 1198], [820, 1204], [1010, 1194], [1200, 1182], [1760, 1182], [1900, 1184]], surf: [[195, 335, 'tee'], [560, 700, 'rough'], [1080, 1170, 'sand'], [1220, 1500, 'green'], [1600, 1660, 'rough'], [1730, 1860, 'tee']] });
    C.land({ mat: 'polder', pts: [[2050, 1230], [2090, 1204], [2190, 1204], [2235, 1232]] });
    C.land({ mat: 'dyke', side: kerb, pts: [[2282, 1264], [2300, 1242], [2370, 1238]] });   // (the dyke's foot: what slides down its face lies here)
    C.land({ mat: 'dyke', side: kerb, pts: [[2370, 696], [2440, 690], [2560, 694], [2700, 780], [2880, 980], [3040, 1130], [3160, 1182], [3700, 1182]], surf: [[2370, 2450, 'rough'], [2720, 2800, 'rough'], [3190, 3460, 'green'], [3530, 3670, 'tee']] });
    C.land({ mat: 'brick', side: kerb, base: 'stone', rough: 0, pts: [[4606, 1186], [5121, 1184]], surf: [[4770, 5080, 'green']] });
    C.land({ mat: 'floor', base: 'wood', side: kerb, rough: 0, pts: [[5120, 1184], [5140, 1180], [5801, 1180]] });
    C.land({ mat: 'polder', pts: [[5800, 1180], [5900, 1186], [6000, 1182], [6330, 1182], [6560, 1190]], surf: [[5800, 5880, 'rough'], [5960, 6250, 'green'], [6400, 6520, 'tee']] });
    for (const x of [6810, 7290, 7770]) C.land({ mat: 'dyke', pts: [[x - 134, 1266], [x - 96, 1246], [x + 96, 1246], [x + 134, 1266]] });
    C.land({ mat: 'polder', pts: [[8210, 1240], [8280, 1192], [8600, 1190], [8860, 1190], [9100, 1202], [9330, 1206], [9620, 1196], [9900, 1190], [11300, 1190]], surf: [[8210, 8280, 'rough'], [8310, 8590, 'green'], [8720, 8850, 'tee'], [9120, 9240, 'rough'], [9440, 9560, 'sand'], [9900, 10480, 'stone'], [10530, 10920, 'green']] });
    C.land({ mat: 'brick', side: kerb, base: 'stone', rough: 0, pts: [[11156, 968], [11300, 968]] });   // (the old town wall: what rolls through the market stops here)
    C.hole({ name: 'Tulip Fields', sub: 'Grab a sail!', par: 3, tee: 265, cup: 1370, y: 1182 });
    C.hole({ name: 'Over the Dyke', sub: 'Too high to hit', par: 3, tee: 1795, cup: 3330, y: 1182, drop: [2140] });
    C.hole({ name: 'Cheese Barges', sub: 'Cheese is bouncy', par: 3, tee: 3600, cup: 4930, y: 1182, drop: [4700], cart: 84 });
    C.hole({ name: 'Inside the Old Mill', sub: 'Up the cogs and out', par: 4, tee: 5230, cup: 6110, y: 1180, drop: [5900] });
    C.hole({ name: 'Storm over the Lake', sub: 'Mill to mill to mill', par: 4, tee: 6460, cup: 8450, y: 1190, drop: [6810, 7290, 7770] });
    C.hole({ name: 'The Giant', sub: 'Over the roofs', par: 3, tee: 8785, cup: 10720, y: 1190, drop: [9330] });
    // round the sails, over the rows, up the cogs
    const round = (q, n, r, a0, a1) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); C.star(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } }, M = WM_WHEELS;
    round(M[0], 6, 158, -3, -0.7); C.stars(1010, 860, 1250, 1060, 4, 20); C.stars(420, 1000, 600, 880, 3, 10);
    round(M[1], 6, 198, -3.1, -1.7); C.stars(2300, 590, 2520, 620, 4, 24); C.stars(2700, 740, 3000, 1060, 4, 0);
    C.stars(3780, 1040, 4560, 1060, 9, 70); C.stars(3860, 1210, 4060, 1210, 3); C.stars(4300, 1210, 4480, 1210, 3);
    round(M[2], 5, 126, 3.0, 5.2); round(M[3], 5, 111, 2.1, -1.4); round(M[4], 5, 102, 2.6, 4.5); C.stars(5760, 640, 5990, 960, 4, 20);
    for (const k of [5, 6, 7]) round(M[k], 5, 183, -2.9, -1.9); C.stars(6960, 700, 7110, 720, 2, 0); C.stars(7440, 700, 7590, 720, 2, 0); C.stars(7950, 720, 8260, 1010, 5, 40);
    round(M[8], 9, 372, 2.6, 4.6); C.stars(9560, 330, 10300, 560, 8, 50); C.stars(10480, 940, 10620, 1080, 3, 0);
    // the old mill: its walls, with a window to fly out of
    const m = WM_MILL, side = (f, y0, y1, k = 'wood') => C.wall([[f(y0), y0], [f(y1), y1]], k, 5); side(m.l, 1060, m.top); side(m.r, 1180, m.win[1]); side(m.r, m.win[0], m.top); C.wall([[m.l(m.top), m.top], [5340, 330], [5455, 300], [5570, 330], [m.r(m.top), m.top]], 'wood', 5);
    // the roofs on the square, the last one down to an awning
    for (const [x0, e, xr, r, x1] of WM_ROOFS) { C.wall([[x0, e], [xr, r], [x1, e]], 'wood', 4); } C.wall([[9990, 930], [9990, 1190]], 'stone', 3); C.wall([[10440, 960], [10440, 1010]], 'stone', 3); C.wall([[10440, 1010], [10520, 1046]], 'cloth', 5);
    // what turns, and what floats
    for (const q of WM_WHEELS) C.bodies.push({
      near: (w, b) => { const d = q.R + 40; return Math.abs(b.x - q.x) < d && Math.abs(b.y - q.y) < d; },
      touch(C, w, b, dt, ev) {
        const a = w.v[1 + q.i], om = wmOm(w, q), at = (r, t) => [q.x + r * Math.cos(t), q.y + r * Math.sin(t)], sp = (r, t) => [-om * r * Math.sin(t), om * r * Math.cos(t)];
        if (!q.arms) { const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy); if (d < q.R + LK.r) { const t = Math.atan2(dy, dx), v = sp(q.R, t); lkCap(b, q.x, q.y, q.x, q.y, q.R, LK_SURF.wood, 'wood', ev, v[0], v[1], v[0], v[1]); b.ground = false; } return; }
        for (let k = 0; k < q.arms; k++) { const t = a + k * 6.2832 / q.arms, r0 = q.R * 0.24, p = at(r0, t), e = at(q.R, t), u = sp(r0, t), z = sp(q.R, t); if (lkCap(b, p[0], p[1], e[0], e[1], 6, LK_SURF.wood, 'wood', ev, u[0], u[1], z[0], z[1])) b.ground = false; }
      },
    });
    WM_BARGES.forEach((q, k) => C.bodies.push({
      near: (w, b) => b.y > WMW.sea - 150 && Math.abs(b.x - q[0] - WM_RUN / 2) < WM_RUN + 90,
      touch(C, w, b, dt, ev) { const o = wmBarge(w, k), u = w.v[0] > 0.3 && w.v[1 + WM_WHEELS.length + k] < WM_RUN ? 110 : 0, cap = (x0, y0, x1, y1, r, s) => lkCap(b, o.x + x0, o.y + y0, o.x + x1, o.y + y1, r, LK_SURF[s], s, ev, u, 0, u, 0); cap(-84, -14, 84, -14, 10, 'wood'); if (cap(-58, -34, 52, -34, 12, 'air')) { b.ground = false; if (b.y < o.y - 40 && b.boing < 5) { b.vy = Math.min(b.vy, -620 + 70 * b.boing); b.boing++; } } }, // (young cheese: the first bounces go high enough for the quay)
    }));
  },
  start(C) { return { v: [0, ...WM_WHEELS.map((q, i) => i * 0.7 + 0.3), 60, 100] }; },
  world(C, w, dt) {
    const v = w.v; v[0] += ((w.on ? 1 : 0) - v[0]) * Math.min(1, dt * (w.on ? 3.4 : 1.6)); for (const q of WM_WHEELS) { v[1 + q.i] += wmOm(w, q) * dt; if (v[1 + q.i] > 6.28319) v[1 + q.i] -= 6.28319; else if (v[1 + q.i] < 0) v[1 + q.i] += 6.28319; }
    for (let k = 0; k < 2; k++) { const i = 1 + WM_WHEELS.length + k; v[i] = clamp(v[i] + (v[0] > 0.3 ? 110 : -26) * dt, 0, WM_RUN); }
  },
  // hanging on: b.hold is the wheel, b.ha where on it (its angle on the wheel), b.hr how far out
  air(C, w, b, dt, c, ev) {
    b.hcd = Math.max(0, (b.hcd || 0) - dt);
    if (b.hold) {
      const q = WM_WHEELS[b.hold - 1], a = w.v[b.hold] + b.ha, om = wmOm(w, q), u = om * b.hr; b.ht += dt; b.fly -= dt; b.hr += ((q.arms ? q.R - 10 : q.R + 4) - b.hr) * Math.min(1, dt * 1.6); b.hx *= 1 - Math.min(1, dt * 14); b.hy *= 1 - Math.min(1, dt * 14);
      b.x = q.x + Math.cos(a) * b.hr + b.hx; b.y = q.y + Math.sin(a) * b.hr + b.hy; b.vx = -u * Math.sin(a); b.vy = u * Math.cos(a); b.rot = a; b.fuel = Math.min(1, b.fuel + dt * 0.8); b.ground = false;
      // who just holds on is handed over where two cogs meet
      if (c.trick && q.mesh && b.ht > 0.5 && Math.abs(lkNorm(Math.atan2(b.y - q.y, b.x - q.x) - q.mesh[1])) < 0.12) { const n = WM_WHEELS[q.mesh[0] - 1], t = Math.atan2(b.y - n.y, b.x - n.x), r = n.R + 4; b.last = b.hold; b.hold = q.mesh[0]; b.ha = t - w.v[b.hold]; b.hr = r; b.ht = 0; b.hx = b.x - n.x - Math.cos(t) * r; b.hy = b.y - n.y - Math.sin(t) * r; if (ev) C.onGrab(b, n); return true; }
      if (c.trick && b.ht < 9) return true; const top = C.topAt(b.x, b.y - 60); const v = wmFlung(b, q); b.vx = v[0]; b.vy = v[1]; if (b.y + LK.r > top) b.y = top - LK.r; b.last = b.hold; b.hold = null; b.hcd = 0.4; b.top = 0; b.dir = b.vx < 0 ? -1 : 1; if (ev) C.onFling(b, q); return 1;
    }
    if (c.trick) for (const q of WM_WHEELS) {
      if ((b.hcd > 0 && b.last === q.i + 1) || (b.last === 5 && q.mesh)) continue; const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy), wide = 58; if (d > q.R + wide || d < q.R * 0.3) continue; const t = Math.atan2(dy, dx), a = w.v[1 + q.i]; let ha = t - a, hr = d;
      if (q.arms) { let best = 1e9; for (let k = 0; k < q.arms; k++) { const s = lkNorm(t - a - k * 6.2832 / q.arms), off = Math.abs(d * Math.sin(s)); if (Math.cos(s) > 0 && off < best) { best = off; ha = k * 6.2832 / q.arms; hr = Math.min(q.R - 4, d * Math.cos(s)); } } if (best > 84) continue; } else if (Math.abs(d - q.R) > wide) continue; else hr = q.R + 4;
      b.hold = q.i + 1; b.ha = ha; b.hr = hr; b.ht = 0; b.hx = b.x - q.x - Math.cos(a + ha) * hr; b.hy = b.y - q.y - Math.sin(a + ha) * hr; if (ev) C.onGrab(b, q); return true;
    }
    return 1;
  },
  // how the computer rides. 0: grab what comes along (never a wheel it has had, it would go round for ever), call the wind, let go when the fling would land well; 1: just fly;
  // 2: just fly, with the wind called (the barges run, the sails turn out of the way)
  modes: [0, 1, 2],
  auto(c, b, w, H, mode) {
    if (b.hold) { c.mach = true; c.trick = mode === 0 && !wmGood(b, w, WM_WHEELS[b.hold - 1]); return; }
    if (mode === 1) return; if (mode === 2) { c.mach = true; return; }
    for (const q of WM_WHEELS) { const dx = b.x - q.x, d = Math.hypot(dx, b.y - q.y); if (d < q.R + 180 && !(b.last > q.i) && (H.cup - q.x) * (H.cup - b.x) > 0) { c.mach = d < q.R + 70; c.trick = d > q.R * 0.55 && d < q.R + 60; return; } }
  },
  backwards: st => st.hole === 3 && st.b.x > 5470 && st.b.x < 5800,   // (past the first cog, on the mill's floor)
  value(H, x, y) { // how much is left from here, in hits (the roofs and the dyke are no shortcut)
    if (H.i === 1 && x < 2371) return 3.4 - (x > 2050 ? 0.3 : 0); if (H.i === 3 && x < 5800) return 2.6 + clamp((x - 5420) / 380, 0, 1) * 0.4; if (H.i === 4 && x < 8200) return 3.2 - (x - 6400) / 1900; if (H.i === 5 && x < 9980) return 3 - clamp((x - 8785) / 1400, 0, 0.6) + (x > 9900 ? 0.5 : 0);
  },
  onGrab(b, q) { const st = lkS(); Sfx.play('wmGrab'); FX.ring(b.x, b.y, 34, '#fff2b8', 4, 0.3); rumble(1, 0.35, 0.5, 90); st.grabs = (st.grabs || 0) + 1; st.squash = 0.5; st.sqA = Math.atan2(b.y - q.y, b.x - q.x); },
  onFling(b, q) { const v = Math.hypot(b.vx, b.vy); Sfx.play('wmFling', clamp(v / 800, 0.2, 1)); for (let i = 0; i < 10; i++) fxAdd({ kind: 'soft', x: b.x, y: b.y, vx: -b.vx * _fxR(0.1, 0.5) + _fxR(-60, 60), vy: -b.vy * _fxR(0.1, 0.5) + _fxR(-60, 60), life: _fxR(0.25, 0.5), col: 'rgba(255,255,255,0.7)', size: 4, grow: 10, grav: 0, drag: 3 }); if (v > 420) { FX.word(v > 700 ? 'WHEEE!' : 'Whee!', b.x, b.y - 34, '#ffffff', v > 700 ? 28 : 20); Cam.punch(0.05); } rumble(1, 0.5, 0.6, 130); },
  cam(st, x, y, z) {
    const b = st.b; if (b.hold) { const q = WM_WHEELS[b.hold - 1], k = q.R > 300 ? 0.62 : q.R > 150 ? 0.92 : 1.1; return [q.x + (b.x - q.x) * 0.35 + (q.R > 300 ? 130 : 60), q.y + (b.y - q.y) * 0.4, k, 3.4]; }
    if (st.hole === 3 && b.x < 5800) return [x * 0.4 + 5455 * 0.6, y * 0.5 + 790 * 0.5, Math.min(z, 0.92), 3]; if (st.hole >= 4 && !b.ground) return [x, y, Math.min(z, 0.95), 5];
  },
  setup(st) { wmScenery(st.C); },
  live(st, dt) { wmLive(st, dt); },
  onBounce(st, b, nx, ny, v, name) { wmBounce(st, b, v, name); },
  backdrop: st => wmBackdrop(st), back: st => wmBack(st), behind: st => wmBehind(st), mid: st => wmMid(st), front: st => wmFront(st), ballOver: (st, b) => wmHold(st, b), remote: (st, d) => wmHorn(st, d),
  hud(st, at) {
    const b = st.b; if (st.phase !== 'fly') return; if (b.hold) { if (!st.w.on && b.ht > 0.3 && (st.hole < 2 || b.ht > 1.6)) HUD.prompt(0, 'act', 'Hold: wind!', { at: [st.golfer.x, st.golfer.y - 46] }); if (st.hole < 2 && b.ht > 0.9 || b.ht > 4) HUD.prompt(1, 'act', 'Let go!', at); return; }
    if (wmNear(b)) HUD.prompt(1, 'act', 'Hold: grab!', at);
  },
});
// the wheel that the ball is coming to (it may take hold of it any moment, so say so in good time)
const wmNear = b => WM_WHEELS.find(q => b.last !== q.i + 1 && !(b.last === 5 && q.mesh) && Math.hypot(b.x - q.x, b.y - q.y) < q.R + 240 && ((q.x - b.x) * b.vx > 0 || Math.hypot(b.x - q.x, b.y - q.y) < q.R + 58));
// how fast the ball leaves when it lets go now. Nobody lets go to the split second: a fling that goes roughly the right way is bent towards
// the nearest one that would come down where it should (by WM_HELP px/s at the most, so a wild one stays wild)
function wmFlung(b, q) {
  if (q.mesh && Math.abs(lkNorm(Math.atan2(b.y - q.y, b.x - q.x) - q.mesh[1])) < 1.3) { const n = WM_WHEELS[q.mesh[0] - 1]; return [(n.x - b.x) / 0.45, (n.y - b.y) / 0.45 - LK.g * 0.225]; }   // (over to the next cog)
  if (q.out && Math.hypot(b.vx, b.vy) > 130) { const a = Math.atan2(b.y - q.y, b.x - q.x); if (a > q.out[0] - 0.25 && a < q.out[1] + 1.5) return [330, -250]; }   // (out of the mill's window)
  const vx = b.vx * WM_FLING, vy = b.vy * WM_FLING; if (!q.to || q.out || vx * vx + vy * vy < 9e4) return [vx, vy]; const X = q.to[0] - b.x, Y = q.to[1] - b.y; let best = 1e9, dx = 0, dy = 0;
  for (let t = 0.45; t < 1.7; t += 0.08) { const ex = X / t - vx, ey = Y / t - LK.g * t / 2 - vy, d = Math.hypot(ex, ey); if (d < best) { best = d; dx = ex; dy = ey; } }
  const k = best < WM_HELP ? 1 : best < WM_HELP * 1.7 ? WM_HELP / best : 0; return [vx + dx * k, vy + dy * k];
}
// would letting go now land well? (for the computer: where the fling comes down, or whether the next cog is at hand)
function wmGood(b, w, q) {
  const om = wmOm(w, q); if (q.mesh) { if (Math.abs(om) < Math.abs(q.fast) * 0.55) return false; const a = Math.atan2(b.y - q.y, b.x - q.x); return Math.abs(lkNorm(a - q.mesh[1])) < 0.5; }
  if (b.ht < 0.3 || !q.to || Math.abs(om) < Math.abs(q.fast) * 0.8) return false; if (q.out) { const a = Math.atan2(b.y - q.y, b.x - q.x); return a > q.out[0] && a < q.out[1]; }
  const [vx, vy] = wmFlung(b, q), [X, Y, R] = q.to, d = vy * vy + 2 * LK.g * (Y - b.y); if (d < 0) return false; const t = (-vy + Math.sqrt(d)) / LK.g; return Math.abs(b.x + vx * t - X) < R;
}
Object.assign(Sfx.extra, {
  wmGrab() { this.tone(300, 0.08, 'triangle', 0.07, 520); this.noise(0.05, { f: 1800, to: 900, vol: 0.07 }); },
  wmFling(v) { this.noise(0.4, { f: 500, to: 2600, vol: 0.06 + 0.07 * v }); this.tone(320, 0.3, 'triangle', 0.05, 900 + 300 * v); },
  wmHorn() { this.tone(233, 0.5, 'sawtooth', 0.022, 262); this.tone(349, 0.5, 'triangle', 0.05, 392, 0.03); this.noise(1.3, { f: 300, to: 1200, vol: 0.05, delay: 0.1 }); },
  wmMoo() { this.tone(150, 0.5, 'sawtooth', 0.03, 118); this.tone(300, 0.4, 'triangle', 0.02, 240); }, wmQuack() { this.tone(520, 0.07, 'square', 0.03, 380); this.tone(500, 0.08, 'square', 0.03, 350, 0.1); },
  wmThunder(k) { this.noise(1.6, { f: 420, to: 60, vol: 0.1 + 0.12 * k }); this.noise(0.12, { f: 2600, to: 500, vol: 0.06 * k }); }, wmClog() { this.tone(640, 0.04, 'triangle', 0.05, 480); }, wmBell() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.04, null, i * 0.14)); },
});
{
  const LV = LEVELS.find(l => l.name === 'Windmill Way');
  Object.assign(LV, {
    mode: 'links', drawn: true, ownStep: true, big: true, switches: {}, signs: [], cam: { zoom: 1.2, min: 0.5, leash: false }, recordName: 'Windmill Way 2', map: lkMap(WMW.w, WMW.h),
    act: { label: 'swing', labels: ['swing, wind', 'grab'] }, tip: 'Bo grabs the sails, Pip calls the wind, and off they go. Mind the storm!',
    jobs: {
      golfer: { title: 'Golfer', act: 'swing, wind', legend: '<kbd>A</kbd><kbd>D</kbd> aim <kbd>F</kbd> hold, let go to swing <kbd>S</kbd> stop the swing', howTo: ['While Bo hangs on a sail, hold the same button: the wind spins it faster.'] },
      ball: { title: 'The ball', act: 'grab', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> puff: steer in the air <kbd>F</kbd> hold: grab a sail', howTo: ['Let go to be flung off. The white dots show where.', 'Press the button just as the club hits: Perfect!'] },
    },
    job: ['golfer', 'ball'], legend: { pip: '<kbd>A</kbd><kbd>D</kbd> aim', bo: '<kbd>←</kbd><kbd>→</kbd> steer' },
    medals: { bronze: 'Reach the market square', goals: [{ key: 'strokes', gold: 18, silver: 26, word: 'hit' }, { key: 'stars', gold: 48, silver: 26, more: true, word: 'star' }] },
    theme: { grass: '#79bf47', grassDark: '#418a3c', skyTop: '#6fb2e6', skyBot: '#f4ecd2', life: '' },
  });
}
