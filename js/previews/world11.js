/* Pip & Bo - Level previews for World 11 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* ---------- 11-1 Synchro Diving ---------- */
// three dives out of the level itself: the stadium at sunset, the night over the harbour, and Moon Cliffs
definePreview('Synchro Diving', {
  blurb: 'Leap off ever higher boards side by side, through your own rings, all the way to Moon Cliffs.',
  loop: 7.8, still: 6.1,
  draw(v, t) {
    const n = Math.min(2, Math.floor(t / 2.6)), u = t - n * 2.6, [k, y0, sp, pts] = [[0, 480, 300, [[480, 390, 810], [750, 480, 720], [1040, 560, 640], [1270, 570, 630]]], [2, 1010, 395, [[1010, 415, 785], [1185, 580, 620], [1340, 700, 500], [1670, 780, 420], [1920, 640, 560], [2300, 570, 630]]], [4, 1990, 425, [[1960, 470, 740], [2180, 330, 560], [2400, 412, 468], [2560, 700, 640], [2650, 760, 690], [2940, 640, 820], [3200, 480, 400]]]][n];
    const at = (id, y) => { let i = 0; while (i < pts.length - 2 && y > pts[i + 1][0]) i++; return v.lerp(pts[i][1 + id], pts[i + 1][1 + id], v.ease.inOut(v.seg(y, pts[i][0], pts[i + 1][0]))); }, y = y0 + u * sp, F = [1040, 1920, 1960][n], f = v.seg(y, F - 60, F + 150);
    pw9Stage(v, 'Synchro Diving', { x: 600 + ((at(0, y) + at(1, y)) / 2 - 600) * 0.45, y: y + 34, z: 1.9 }, st => {
      if (st.k !== k) MODES.dive.begin(st, k); Object.assign(st, { T: 20 + t, t: 1 + u, ph: 'fall', streak: n === 2 ? 4 : 1, moon: 0, look: k, wave: 0 });
      st.h.forEach((h, id) => { const x = at(id, y), vx = (at(id, y + 8) - at(id, y - 8)) / 16 * sp; Object.assign(h, { x, y, vx, vy: sp, face: vx < -20 ? -1 : vx > 20 ? 1 : h.face, flip: f > 0 && f < 1 ? f : 0, tuck: 0, wet: 0, bonk: 0, rot: f > 0 && f < 1 ? (id ? -1 : 1) * 6.283 * (1 - Math.pow(1 - f, 1.7)) : clamp(vx * 0.0011, -0.4, 0.4), tail: Array.from({ length: 26 }, (_, i) => { const Y = y - (25 - i) * 0.034 * sp; return [at(id, Y), Y - 13]; }) }); });
      for (const q of st.items) { const d = y - q.y, on = d > 0 ? st.T - d / sp : null; q.done = d > 0; q.t = [on, on]; if (q.k === 'star') q.by = d > -10 && st.h.some(h => Math.abs(h.x - q.x) < 60); if (q.ok) q.ok = [on, on]; if (q.k === 'bats') q.x = 640 + Math.sin(t * 1.5) * 90; }
    }); pw9Cut(v, u, 2.6);
  },
});

/* ---------- 11-2 Tandem Velodrome ---------- */
// three pieces of the evening: past two teams down the town street, over the melon stairs, across the open bridge
definePreview('Tandem Velodrome', {
  blurb: 'One bike, two seats: one steers, one pedals on the beat. Out of the hall, through the old town and over the open bridge.',
  loop: 7.8, still: 6.85,
  draw(v, t) {
    const n = Math.min(2, Math.floor(t / 2.6)), u = t - n * 2.6, S = [500, 520, 660][n], X0 = [12250, 30760, 47640][n], x = X0 + u * S, sl = tdmSlope(x);
    // z, how high the bike is: a hop over a cone, over the first melon, and the great jump from the edge of the bridge
    const g = TDM.gap, j = [[1.56, 0.6, 80], [0.5, 0.66, 84], [(g[0] - X0) / S, (g[1] - g[0] + 60) / S, 230]][n], h = clamp((u - j[0]) / j[1], 0, 1), z = h > 0 && h < 1 ? 4 * j[2] * h * (1 - h) : 0, vz = z ? (0.5 - h) * 900 : 0, d = [0.62, 0.55, 0.5][n], turbo = n === 2 ? 1 : 0;
    pw9Stage(v, 'Tandem Velodrome', { x: x + 90, y: tdmHill(x + 90) - (n === 2 ? 60 + z * 0.4 : 30), z: n === 2 ? 1.05 : 1.45 }, st => {
      Object.assign(st, { T: 40 + t, curl: 0, end: 0, whale: null, hens: n === 1 ? 1 : 0, slow: 0 }); Object.assign(st.b, { x, d, vd: 0, v: S, z, a: Math.atan(z ? sl * 0.4 - vz / 1500 : sl), air: z ? 1 : 0, turbo, fuel: turbo ? 0.34 : 0.67, crash: 0, safe: 0, slip: 0, fall: 0, tuck: 0, draft: 0, rail: 0, jolt: 0, cr: x * 0.0135, wh: x / 24, y: tdmY(x, d) }); Object.assign(st.p, { ph: 40 + t * 2 });
      st.riv.forEach((r, i) => { const a = n === 0 && i < 1 ? 190 + i * 260 - u * (170 + i * 40) : n === 2 && i === 3 ? 250 - u * 60 : -4000, X = x + a, G0 = clamp((X - g[0]) / (g[1] - g[0]), 0, 1); Object.assign(r, { x: X, d: [0.3, 0.86, 0.5, 0.2, 0.5][i], z: n === 2 && G0 > 0 && G0 < 1 ? 780 * G0 * (1 - G0) : 0, v: 400, spin: 0, boost: 0, cr: X * 0.0135, wh: X / 24, a: Math.atan(tdmSlope(X)) }); r.y = tdmY(r.x, r.d); });
      for (const q of st.items) { q.got = 0; q.gone = q.k === 'taxi' ? 1 : 0; if (q.k === 'star') q.got = q.x < x && q.x > X0 - 80 && Math.abs(q.d - d) < 0.2 ? 1 : 0; if (n === 0 && q.k === 'hole' && q.x > 13000 && q.x < 13400) q.d = d; if (q.k === 'melon') { if (q.v0 === undefined) { q.v0 = q.vd; q.d0 = q.d; } q.on = 1; q.t0 = 38; q.d = q.d0 + q.v0 * clamp((780 + x - q.x) / S, 0, 2.4); } if (q.drop) { q.on = 1; q.land = 1; q.t0 = 30; } }
    }); pw9Cut(v, u, 2.6);
  },
});

/* ---------- 11-3 Hurdle Dash ---------- */
// three pieces out of real races: the stadium, the rooftops in the rain, the roof of the express. Each is run once by the
// level's own rules (dshRun) with two runners who jump and slide in time, written down, and then played back
const PW11_RUN = [['stadium', 7, 1300], ['roofs', 38, 2300], ['train', 4, 1700]], pw11Runs = [];
function pw11Race(n) {
  if (pw11Runs[n]) return pw11Runs[n]; const [id, seed, X0] = PW11_RUN[n]; let s = seed; const C = dshCourse(id, () => (s = (s * 16807) % 2147483647) / 2147483647), log = [[], []], told = [], r = [0, 1].map(k => ({ id: k, x: X0 - k * 34, y: 0, vx: 400, vy: 0, on: true, sl: 0, stun: 0, bt: 0, push: 0, safe: 0, co: 0, buf: 0, fall: 0, ch: 0.6 + k * 0.6, wind: 0, done: 0, perf: null, trail: [], ph: 0 })); for (const q of r) q.y = dshG(C, q.x);
  let far = 0; for (const q of C.items) if (q.mv) { q.x1 = X0 + 600 + q.mv * 1.5 + far; q.t0 = 0; far += 1e5; } // (one signal on the train)
  for (let i = 0; i < 2.7 * 120; i++) { const t = i / 120; r.forEach((q, k) => {
    let hop = false, down = false; for (const o of C.items) { const d = dshX(o, t) - q.x; if (o.k === 'star' || d < -30 || d > 200) continue; if (o.k === 'hur' && d < 84 - k * 12 && d > 40 || o.k === 'ball' && d < 100 && d > 30) hop = q.on; if (o.k === 'bar' && d < 130) down = true; } if (dshG(C, q.x + 46) === null) hop = q.on;
    dshRun(q, { right: true, jump: true, down: down && !hop, hop, dash: k === 1 && n === 1 && Math.abs(t - 1.9) < 0.005 }, 1 / 120, C, t, (w, o) => { if (o && o.k) told.push([t, o, k, w]); });
    if (q.bt > 0 || q.push > 0) { q.trail.push([q.x, q.y]); if (q.trail.length > 14) q.trail.shift(); } else if (q.trail.length) q.trail.shift(); q.ph += q.vx / 120 * 0.06;
    log[k].push({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, on: q.on, sl: q.sl, bt: q.bt, push: q.push, stun: q.stun, fall: q.fall, out: q.out, fx: q.fx, ch: q.ch, ph: q.ph, trail: q.trail.slice() }); }); }
  return (pw11Runs[n] = { id, C, log, told });
}
definePreview('Hurdle Dash', {
  blurb: 'Five races in five places! Jump off the gold, slide under signals and dash for the line.',
  loop: 7.8, still: 7.15,
  draw(v, t) {
    const n = Math.min(2, Math.floor(t / 2.6)), u = t - n * 2.6, R = pw11Race(n), at = R.log.map(l => l[Math.min(l.length - 1, Math.floor(u * 120))]), x = (at[0].x + at[1].x) / 2, z = 1.5;
    pw9Stage(v, 'Hurdle Dash', { x: x + 70, y: DSH.G - 74, z }, st => {
      Object.assign(st, { id: R.id, C: R.C, T: 20 + t, t: u, won: -1, over: 0, photo: 0 }); st.r.forEach((r, i) => Object.assign(r, at[i], { done: 0, wind: 0, safe: 0 }));
      for (const q of R.C.items) { q.hit = [0, 0]; q.gone = q.wob = 0; } for (const [w, q, k, what] of R.told) if (w <= u) { q.hit[k] = w || 0.01; if (what === 'smash') { q.gone = 20 + n * 2.6 + w; q.hit = [1, 1]; } if (what === 'trip') q.wob = 20 + n * 2.6 + w; }
    }); pw9Cut(v, u, 2.6);
  },
});

/* ---------- 11-4 Javelin Throw ---------- */
// thrown, they hang on and fly: Bo dives for speed, Pip climbs through the gold ring, both race for the target
// three flights out of the level itself: past the scoreboard, low over the harbour, through an arch of the canyon
definePreview('Javelin Throw', {
  blurb: 'Throw your javelin, hang on, and fly it further than the other one: rings, warm air and sky-high dives.',
  loop: 7.8, still: 6.75,
  draw(v, t) { // the paths: [how far from the line, Pip's height, Bo's height]
    const n = Math.min(2, Math.floor(t / 2.6)), u = t - n * 2.6, [id, x0, sp, pts] = [['stadium', 560, 480, [[300, 300, 220], [560, 440, 330], [820, 520, 430], [1160, 440, 330], [1500, 470, 330], [1720, 420, 250], [2100, 330, 380]]], ['harbour', 3960, 480, [[3700, 260, 440], [3960, 190, 420], [4260, 100, 330], [4440, 52, 300], [4800, 330, 220], [5170, 600, 420], [5500, 560, 380]]], ['canyon', 4080, 460, [[3800, 380, 250], [4100, 330, 170], [4600, 300, 380], [4960, 540, 330], [5100, 560, 380], [5500, 460, 520]]]][n];
    const h = (k, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const p = j => pts[clamp(j, 0, pts.length - 1)][1 + k], q = clamp((x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]), 0, 1), [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return b + 0.5 * q * (c - a + q * (2 * a - 5 * b + 4 * c - d + q * (3 * (b - c) + d - a))); };
    const X = [x0 + u * sp, x0 + u * sp - 70 + Math.sin(t * 1.4) * 40], mid = (h(0, X[0]) + h(1, X[1])) / 2, z = 1.3, y = JV.G - Math.max(mid, 270 / z - 50);
    pw9Stage(v, 'Javelin Throw', { x: JV.X0 + x0 + u * sp + 70, y, z }, st => {
      if (st.id !== id) { MODES.javelin.place(st, id, [0, 0]); st.look = id; } st.T = 30 + t; st.cheer = 0.6;
      st.f.forEach((f, k) => { const x = X[k], s = (h(k, x + 6) - h(k, x - 6)) / 12, a = Math.atan(s); Object.assign(f, { ph: 'fly', x: JV.X0 + x, y: JV.G - h(k, x), a, v: s > 0.5 ? 480 : 560, gems: 1, spin: 0, bonk: 0, gust: 0, dr: 0, tail: Array.from({ length: 34 }, (_, i) => { const Q = x - (33 - i) * 0.03 * sp; return [JV.X0 + Q - 54, JV.G - h(k, Q) + 54 * s]; }) }); });
      for (const q of st.items) { const d = (k, r) => st.f[k].x > q.x - 8 && Math.abs(JV.G - h(k, q.x - JV.X0) - q.y) < r; if (q.k === 'ring' || q.k === 'gem') q.got = [0, 1].map(k => (d(k, q.r + 16) ? st.T - (st.f[k].x - q.x) / sp : 0)); if (q.k === 'bal') q.pop = d(0, 60) || d(1, 60) ? 1 : 0; if (q.k === 'kite') { q.x = q.x0 + Math.sin(st.T * 1.1 + q.y0) * q.a; } }
    }); pw9Cut(v, u, 2.6);
  },
});
