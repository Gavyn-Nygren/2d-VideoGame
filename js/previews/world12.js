/* Pip & Bo - Level previews for World 12 (see js/previews/preview-core.js for how to write one).
   All four show the level itself: a moment of it is made up (who is where, what is already collected) and the level's own
   drawing hooks draw it, on the card instead of the screen. */
'use strict';

/* ---------- shared bits for World 12 (every top-level name starts with pw12) ---------- */
// the level's own picture of st, seen by a camera at (x, y) with zoom z, t seconds into it. On the menus its pictures are painted
// a few at a time (Quill.later): until one is there it is left out, and the card is drawn again (PV.busy)
const PW12_WEAR = { curling: 'curlers', bobsled: 'sledders', skijump: 'skijumpers', hockey: 'hockey' };
function pw12Show(v, mode, st, cam, t) {
  const c = v.ctx, M = MODES[mode], was = { on: Cam.on, x: Cam.x, y: Cam.y, z: Cam.z, cx: Cam.cx, cy: Cam.cy }, keep = [G.mst, G.mode, G.match, G.clock, Lumen.lamp, Lumen.look, Lumen.mark, Quill.opens, Quill._until, Quill._made, Quill._wait, G.level], own = Object.getOwnPropertyDescriptor(GAMES, 'pic').value;
  c.save(); c.imageSmoothingQuality = 'high'; c.scale(v.W / W, v.W / W); v.game(() => {
    try {
      st.outfit = PW12_WEAR[mode]; G.level = G.level || { def: {} }; G.mst = st; G.mode = 'preview'; G.match = null; G.clock = t; Lumen.lamp = Lumen.look = Lumen.mark = () => {}; if (cam) Object.assign(Cam, { on: true, x: cam[0] - W / 2 / cam[2], y: cam[1] - H / 2 / cam[2], z: cam[2], cx: cam[0], cy: cam[1] });
      GAMES.pic = (key, w, h, res, paint) => own.call(GAMES, 'pv' + key, w, h, res * 0.45, paint); /* (a card is small: so are its big paintings) */ Quill.opens = !!PV.paced; Quill._until = PV.until; Quill._made = 2; Quill._wait = 0; M.backdrop();
      if (cam) { ctx.save(); ctx.scale(cam[2], cam[2]); ctx.translate(-Cam.x, -Cam.y); } M.draw(); if (M.drawTop) M.drawTop(); if (cam) ctx.restore();
      if (Quill._wait) PV.busy = true;
    } finally { [G.mst, G.mode, G.match, G.clock, Lumen.lamp, Lumen.look, Lumen.mark, Quill.opens, Quill._until, Quill._made, Quill._wait, G.level] = keep; GAMES.pic = own; Object.assign(Cam, was); }
  }); c.restore();
}
// several short pieces one after another, a puff of snow over each cut: fn(n, seconds into piece n)
function pw12Cuts(v, t, each, n, fn) { const i = Math.min(n - 1, Math.floor(t / each)), u = t - i * each, k = Math.max(0, 1 - u / 0.28, 1 - (each - u) / 0.14); fn(i, u); if (k > 0) { v.ctx.fillStyle = `rgba(244,243,234,${k * 0.92})`; v.ctx.fillRect(0, 0, v.W, v.H); } }
// a smooth way through points [x, y] (sorted by x): its y at x
function pw12Way(L, x) { let a = L[0], b = L[L.length - 1]; if (x <= a[0]) return a[1]; if (x >= b[0]) return b[1]; for (let i = 1; i < L.length; i++) if (L[i][0] >= x) { a = L[i - 1]; b = L[i]; break; } const u = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }

/* ---------- 12-1 Curling ---------- */
// through the village with two brooms ahead of the stone, then down the frozen falls with everybody on it
const pw12Curl = {
  items: null, kept: {},
  moment(n, u) {
    const I = this.items || (this.items = cuBuild()), x0 = n ? 18760 : 1440, sp = n ? 470 : 250, x = x0 + sp * u, L = I.filter(q => q.k === 'pen' && q.x > x0 - 900 && q.x < x0 + 2600).map(q => [q.x, q.y]); if (!n) L.push([2020, cuMid(2020) - 84], [2850, cuMid(2850) + 26]); L.push([x0 - 60, cuMid(x0 - 60)]); L.sort((a, b) => a[0] - b[0]);
    const way = X => pw12Way(L, X), y = way(x), vy = (way(x + 12) - way(x - 12)) / 24 * sp, st = this.kept[n] || (this.kept[n] = { stop: '', decal: [], set: {}, strikes: 0, hold: 0, party: 0, pushK: 0, crack: -1, safe: 700, end: 0 }), fly = []; let got = n ? 21 : 4;
    const items = I.map(q => { if (q.x > x + 40 || q.k !== 'pen' && q.k !== 'pin' && q.k !== 'star') return q; if (q.k === 'pin') { const T = u - (q.x - 34 - x0) / sp; if (T < 0) return q; if (T < 0.9) fly.push({ hat: q.hat, x: q.x, y: q.y, vx: 90 + q.x % 7 * 24, vy: (q.y - y) * 3, t: T }); return Object.assign({}, q, { dead: 1 }); } if (q.x < x0) return Object.assign({}, q, { dead: 1 }); got++; const T = (x + 40 - q.x) / sp; if (T < 0.5 && q.k === 'pen') { fly.push({ x: q.x, y: q.y, t: T, i: got, col: q.col }); } return Object.assign({}, q, { dead: 1 }); }), trail = []; for (let X = x - 700; X < x; X += 14) trail.push([X, way(X), 0]);
    return Object.assign(st, { T: 3 + u, t: 3 + u, ph: n ? 'ride' : 'slide', part: n ? 6 : 1, items, n: got, trail, fly, tl: n ? 0.085 : 0, s: { x, y, vx: sp, vy, z: 0, vz: 0, rot: u * 0.7, wob: 0, gone: 0 },
      h: [0, 1].map(i => (n ? { id: i, x: x + (i ? 20 : -20), y, z: 48, hop: 1, vx: 0, vy: 0, face: 1, sweep: 0, arm: 1, tired: 0, down: 0, ph: 0, sw: 0, on: false, lean: clamp(vy / 160, -1, 1) } : { id: i, x: x + 74 + i * 16, y: way(x + 80) + (i ? 30 : -30), z: 0, vx: sp, vy: 0, face: 1, sweep: 1, arm: 1, tired: 0, down: 0, ph: u * 24 + i * 2, sw: 0, on: false, lean: 0 })) });
  },
};
definePreview('Curling', {
  blurb: 'Sweep the ice in front of a giant stone, steer it down a frozen river and fill it with penguins.',
  loop: 6.4, still: 1.7,
  draw(v, t) { pw12Cuts(v, t, 3.2, 2, (n, u) => { const st = pw12Curl.moment(n, u); pw12Show(v, 'curling', st, [st.s.x + (n ? 120 : 110), (st.s.y + cuMid(st.s.x + 110)) / 2 - (n ? 70 : 78), n ? 1.45 : 1.6], t); }); },
});

/* ---------- 12-2 Bobsled ---------- */
// four short pieces of the real run, drawn by the level itself (js/levels/world12/bobsled.js) from a made-up moment
const pw12Sled = {
  shots: [[652, 33], [1518, 34], [2392, 31], [4056, 38]], deco: null,
  // the line through the crystals: the angle on the wall at z
  line(T, z) { let a = 0, p = null; for (const q of T.items) { if (q.k !== 'gem') continue; if (q.z >= z) { if (!p || q.z - p.z > 60) return clamp(1 - (q.z - z) / 40, 0, 1) * q.a; const u = (z - p.z) / (q.z - p.z); return p.a + (q.a - p.a) * u; } p = q; a = q.a; } return a; },
  moment(v, n, u) {
    const T = SLD_ALL.get(), [z0, sp] = this.shots[n], z = z0 + sp * u, a = this.line(T, z) * (n === 1 ? 1 : 0.8), da = this.line(T, z + 5) - this.line(T, z - 5), air = n === 3 && z > 4096 ? 1.66 - (z - 4096) / sp : 0, hop = n === 0 && z > 716 ? (z - 716) / sp : 9, ln = clamp(da * 2, -1, 1);
    const st = { T: u + 5, tr: T, deco: this.deco || (this.deco = sldDeco(T)), items: T.items.map(q => (q.k === 'gem' && q.z < z + 1 ? Object.assign({}, q, { hit: 1 }) : q)), gems: 0, balls: [], loose: [], fails: {}, push: [[0, 0], [0, 0]], ph: 'ride', shake: 0, yeti: null,
      b: { z, v: sp, a, w: da, hop: [hop, hop - 0.05], duck: [0, 0], dizzy: [0, 0], look: [0, 0], cd: 0, boost: n === 3 ? 0.4 : 0, ch: 0, drift: n === 1 ? 1 : 0, air: Math.max(0, air), air0: 1.66, crash: 0, in: [1, 1], lean: [ln, ln], tilt: ln * 0.12, kick: 0 } };
    if (n === 2) { const w = (u % 0.9) / 0.9; st.yeti = { z: z + 13.5, a: Math.sin(u * 1.4) * 0.45, hp: 8 - Math.floor(u / 0.9) * 2, t: 9, on: 1, wind: w > 0.5 ? 1 : 0, hurt: w < 0.3 && u > 0.9 ? 0.3 : 0 }; if (w > 0.6) { const k = (w - 0.6) / 0.4; st.balls.push({ z: z + 1.5 + k * 12, a: a + (st.yeti.a - a) * k, h: 1.6 + Math.sin(k * 3) * 0.7 }); st.b.thr = st.T - (w - 0.55) * 0.9; } }
    return st;
  },
};
definePreview('Bobsled', {
  blurb: 'One long ice run down the mountain. Lean the same way, leap together, and mind the Yeti!',
  loop: 8.8, still: 5.4,
  draw(v, t) {
    const keep = [SV.sp, SLD.N]; pw12Cuts(v, t, 2.2, 4, (n, u) => { try { SLD.N = 56; SV.st = null; SV.sp = []; SV.yaw = n * 2; pw12Show(v, 'bobsled', pw12Sled.moment(v, n, u), null, t); v.ctx.save(); v.ctx.globalCompositeOperation = 'multiply'; v.ctx.fillStyle = '#d3dee8'; v.ctx.fillRect(0, 0, v.W, v.H); v.ctx.restore(); /* (a card has no evening light) */ } finally { [SV.sp, SLD.N] = keep; SV.st = null; } });
  },
});

/* ---------- 12-3 Ski Jump ---------- */
// Pip flies through the rings on the wind of the fan, Bo drives it along below: over the town, then over the owls' forest
const pw12Ski = {
  items: null, kept: {},
  moment(n, u) {
    const I = this.items || (this.items = sjBuild()), x0 = n ? 8290 : 1960, sp = 330, x = x0 + sp * u, L = I.filter(q => (q.k === 'ring' || q.k === 'star') && q.x > x0 - 700 && q.x < x0 + 2200).map(q => [q.x, q.y + 20]), way = X => pw12Way(L, X), y = way(x), vy = (way(x + 14) - way(x - 14)) / 28 * sp, st = this.kept[n] || (this.kept[n] = { flips: 0, best: 0, combo: 0, dist: 0, av: -1, end: 0, fanA: 0 });
    const bx = x + 24, hop = q => { const d = Math.abs(bx - q.x) / 120; return d < 1 ? 74 * (1 - d * d) : 0; }, up = Math.max(0, ...I.filter(q => (q.k === 'ice' || q.k === 'log' || q.k === 'bear') && Math.abs(q.x - bx) < 200).map(hop)), blow = clamp(0.5 - vy / 160, 0.25, 1), items = I.map(q => (q.x < x - 4 && (q.k === 'star' || q.k === 'ring') ? Object.assign({}, q, q.k === 'ring' ? { got: 3 + (q.x - x0) / sp } : { got: 1 }) : q));
    return Object.assign(st, { T: 3 + u, t: 3 + u, part: n, items, pts: 0, rings: 0, track: [[], [bx - 700, bx - 20]], blow: up > 4 ? 0 : blow, p: { x, y, vx: sp, vy, ph: 'fly', a: clamp(vy * 0.0016, -0.35, 0.4), flip: 0, spin: 0, air: 1, ball: 0, lean: 0, safe: 0 }, b: { x: bx, y: sjG(bx) - up, vx: sp, vy: 0, air: up > 4, heat: 0.2, lock: 0, stun: 0, a: Math.atan((sjG(bx + 24) - sjG(bx - 24)) / 48), safe: 0, fall: 0, wh: 0 } });
  },
};
definePreview('Ski Jump', {
  blurb: 'One skis off the ramps and glides, the other drives a fan cart underneath and blows them up through the rings.',
  loop: 7, still: 2.3,
  draw(v, t) { pw12Cuts(v, t, 3.5, 2, (n, u) => { const st = pw12Ski.moment(n, u), g = sjG(st.p.x + 60); pw12Show(v, 'skijump', st, [st.p.x + 96, g - 166, 1.24], t); }); },
});

/* ---------- 12-4 Ice Hockey ---------- */
// Pip brings the puck in with Bo at their heels, winds up and shoots past the goalie: on the village pond, then on the roof
const pw12Hockey = {
  kept: {},
  moment(n, t) {
    const A = n ? 2 : 0, R = HOCKEY_RINK, P = Object.assign({}, HOCKEY, HOCKEY_ARENAS[A].P), sk = [0, 1].map(hockeyMakeSkater), st = this.kept[n] || (this.kept[n] = { arena: HOCKEY_ARENAS[A], ai: A, ot: false, otOn: false, marks: [], holes: [], tilt: 0, tiltT: 0, whale: null, seal: null, jolt: [0, 0], gold: [false, false], hopSide: -1, lit: A }), E = k => k * k * (3 - 2 * k), seg = (a, b) => clamp((t - a) / (b - a), 0, 1), goal = t > 2.12, f = n ? -1 : 1, X = q => (n ? R.cx * 2 - q : q);
    const u = E(seg(0, 1.5)), px = 380 + 250 * u, py = R.cy + 18 + Math.sin(u * 5) * 46, w = E(seg(0.1, 1.9)), wind = seg(1.35, 1.85) * (t < 1.92 ? 1 : 0), shot = seg(1.92, 2.12), way = k => [X(652 + (R.gl[1] + 14 - 652) * k), py + 6 + (R.cy - 14 - py - 6) * k], me = sk[n ? 1 : 0], you = sk[n ? 0 : 1], pk = Object.assign(hockeyMakePuck(0, 1), { x: X(px + 24), y: py + 5, carrier: t < 1.92 ? me.id : -1 }), bots = [0, 1].map(i => ({ id: i, x: R.gl[i] + (i ? -1 : 1) * P.botX, y: R.cy + Math.sin(t * 2.4 + i) * 15, vy: 0, r: P.botR, hist: [], happy: 0, clear: 0, dizzy: 0, out: 0 }));
    Object.assign(me, { x: X(px), y: py, vx: f * (t < 1.5 ? 170 : 0), a: n ? Math.PI - 0.05 : -0.05, charge: wind > 0 ? wind * 0.9 : -1, swing: t > 1.92 && t < 2.2 ? 1 - (t - 1.92) / 0.28 : 0, cheer: goal ? 1 : 0, push: t < 1.5 ? 1 : 0, stride: t * 7, puck: -1 }); Object.assign(you, { x: X(330 + 236 * w), y: R.cy + 104 - 26 * w, vx: f * (t < 1.9 ? 150 : 0), a: n ? Math.PI + 0.2 : -0.2, push: t < 1.9 ? 1 : 0, stride: t * 7 + 2, wob: 0 });
    if (t > 1.92) { [pk.x, pk.y] = way(shot); pk.fire = shot < 1; pk.vx = f * 800; pk.vy = -60; for (let i = 0; i < 9; i++) { const k = shot - (8 - i) * 0.05; if (k > 0 && shot < 1) pk.trail.push([...way(k), 0, 1]); } } const gb = bots[n ? 0 : 1]; if (goal) gb.dizzy = Math.max(0, 1.3 - (t - 2.12));
    HOCKEY_RINK.cr = HOCKEY_ARENAS[A].cr; const obs = P.bumpers ? [[330, 200], [630, 424], [330, 424], [630, 200]].map(([x, y], i) => ({ k: 'bump', i, x, y, r: 22, vx: 0, vy: 0, kick: true })) : [];
    return Object.assign(st, { P, sk, pucks: [pk], bots, obs, goals: [goal && !n ? 1 : 0, goal && n ? 1 : 0], phase: 'play', live: true, T: t, t, phaseT: t, shake: [goal && n ? Math.max(0, 0.6 - (t - 2.12)) : 0, goal && !n ? Math.max(0, 0.6 - (t - 2.12)) : 0], hop: goal ? 1 : 0, goalFx: goal ? { net: n ? 0 : 1, t: t - 2.12 } : null });
  },
};
definePreview('Ice Hockey', {
  blurb: 'One on one over five wild rinks: a village pond, thin ice, a neon rooftop, a tilting iceberg and the grand final.',
  loop: 7.2, still: 1.78,
  draw(v, t) { const cr = HOCKEY_RINK.cr; try { pw12Cuts(v, t, 3.6, 2, (n, u) => pw12Show(v, 'hockey', pw12Hockey.moment(n, u), [n ? 340 : 620, 540, 1.75], t)); } finally { HOCKEY_RINK.cr = cr; } },
});
