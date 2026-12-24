/* Pip & Bo - 11-4 Javelin Throw (rebuilt Dec 2026, versus, best of 5): throw it, hang on, and fly it further than the other.
   Run-up: ▶ runs, ▲ on the gold strip throws; the run and the timing make the launch speed. Then each rides their own
   javelin: ▲ noses up (height for speed), ▼ noses down (speed for height), like a glider; left alone its tip sinks. Gold rings and balloons give
   speed, warm air and twisters lift, wind streams push, tucking in behind the other pulls you along. Feathers (up to three)
   are gusts: the action button spends one to shoot ahead and blow the other back. Shallow and fast touches skip off the
   ground, a steep or slow one sticks. Into a wall it climbs over the top if that is near, else it sticks there. The longer flight wins; the golden target at the far end stops everybody.
   Every round flies over another place: 1 the stadium and the park, 2-4 (shuffled) rooftops, harbour, storm, 5 the canyon.
   Behind by a round or more: one more feather to start with. Own step on games-kit.js. The canyon has rocks with a gallery washed out of
   them: through it, or over the top. Drawn by hand (Dec 2026): javelin-throw-art.js and javelin-throw-view.js.
   Rule randomness: MODES.javelin.rand. */
'use strict';

const JV = {
  G: 1560, X0: 900, M: 40, goal: 10400, len: 12000, // ground line, foul line (px), px in a metre, the target (px from the line), map length
  g: 420, drag: 0.00042, turn: 2.0, vmax: 900, skip: 300, stall: 270, climb: 230, run: [170, 345], back: 560, butts: [157, 490, 823],   // (butts: how high the three targets on the tower are)
};
(() => {
  const LV = LEVELS.find(l => l.name === 'Javelin Throw');
  Object.assign(LV, {
    big: true, drawn: true, cam: { zoom: 1.2, min: 0.5, leash: false }, map: GAMES.field(400, 60), noTiles: true, loadScene: 'summergames', recordName: 'Javelin Throw 2', match: { bestOf: 5, roundTime: 48 }, act: { label: 'gust' },
    theme: { look: { rays: 0.2, vignette: 0.28 } },
    tip: 'Throw it, hang on, and fly your javelin further than the other one!',
    howTo: ['Diving makes speed, speed makes height. Too slow, and it drops.', 'Feathers are gusts: shoot ahead and blow the other back.', 'Touch down flat and fast to skip off the ground.'],
    legend: { pip: '<kbd>D</kbd> run <kbd>W</kbd> throw, nose up <kbd>S</kbd> nose down', bo: '<kbd>→</kbd> run <kbd>↑</kbd> throw, nose up <kbd>↓</kbd> nose down' },
  });
})();
Object.assign(Sfx.extra, {
  jvThrow(k) { this.noise(0.4, { f: 500, to: 3200, vol: 0.12 }); this.tone(220 + 160 * (k || 0), 0.3, 'triangle', 0.08, 720); },
  jvRing(p) { const k = 1 + Math.min(7, p || 0) * 0.09; this.tone(620 * k, 0.12, 'triangle', 0.06); this.tone(930 * k, 0.22, 'sine', 0.05, null, 0.05); this.noise(0.25, { f: 900, to: 3000, vol: 0.05 }); },
  jvGust() { this.noise(0.5, { f: 300, to: 2600, vol: 0.13 }); this.tone(300, 0.25, 'sine', 0.06, 900); },
  jvSkip(w) { this.noise(0.2, { f: w ? 1700 : 700, to: 300, vol: 0.12 }); this.tone(w ? 420 : 180, 0.12, 'triangle', 0.07, 90); },
  jvStick() { this.tone(110, 0.25, 'square', 0.07, 60); this.tone(330, 0.5, 'triangle', 0.05, 280); this.tone(345, 0.5, 'triangle', 0.04, 300); this.noise(0.12, { f: 500, to: 120, vol: 0.14 }); },
  jvStall() { this.tone(330, 0.4, 'triangle', 0.045, 170); this.noise(0.35, { f: 700, to: 220, vol: 0.05 }); },
  jvBonk() { this.tone(200, 0.2, 'square', 0.05, 85); this.noise(0.14, { f: 900, to: 260, vol: 0.1 }); },
  jvZap() { this.noise(0.5, { f: 5200, to: 160, vol: 0.18 }); this.tone(60, 0.5, 'sawtooth', 0.07, 34); },
  jvBoing() { this.tone(260, 0.24, 'triangle', 0.08, 620); },
});

/* ---------- the places. x and h (height) in px from the foul line and the ground ---------- */
const JV_PLACES = {
  stadium: { title: 'The Long Field', sub: 'Out of the stadium and over the park', make(c) {
    c.ring(820, 520); c.ring(1160, 440); c.gem(1500, 330); c.bal(1720, 420); c.gull(2050, 330, 70, 1.6); c.ring(2300, 260); c.solid(2760, 250, 330, 'score'); c.therm(2480, 190, 720); c.ring(3140, 640); c.globe(3560, 470); c.gem(3700, 300); c.ring(3960, 200); c.solid(4300, 200, 210, 'limes'); c.jet(4500, 900, 470, 590, 170); c.bal(4700, 360); c.solid(5200, 220, 250, 'palmhouse'); c.gem(5440, 520);
    c.ring(5750, 330); c.therm(6050, 200, 820); c.globe(6420, 430); c.globe(6760, 690); c.ring(6640, 560); c.ring(7100, 420); c.gull(7450, 300, 90, 1.9); c.gem(7600, 200); c.solid(7950, 240, 260, 'marquee'); c.bal(8250, 380); c.ring(8500, 250); c.therm(8820, 190, 760); c.solid(9150, 220, 240, 'limes'); c.ring(9480, 460); c.bal(9800, 300);
  } },
  roofs: { title: 'Rooftop Row', sub: 'Chimneys are warm. Washing lines are bouncy', up: 300, make(c) {
    const H = [230, 330, 270, 420, 300, 210, 360, 480, 300, 250, 400, 320, 240, 360]; let x = 640; H.forEach((h, i) => { const w = [420, 360, 460, 340][i % 4]; c.solid(x, w, h, 'house' + i); if (i % 3 === 1) c.therm(x + w * 0.62 - 20, 130, h + 470, h + 116); if (i % 3 === 2) c.line(x + w - 10, 250, h - 20); x += w + (i % 3 === 2 ? 240 : 270); });
    c.ring(560, 680); c.ring(1150, 600); c.gem(1510, 440); c.gull(2050, 520, 80, 1.7); c.ring(2370, 380); c.bal(2700, 610); c.ring(3080, 640); c.gem(3480, 410); c.ring(3850, 460); c.gull(4300, 420, 90, 1.5); c.ring(4720, 460); c.gem(4900, 620); c.jet(5000, 900, 700, 820, 170); c.bal(5450, 640); c.ring(6050, 620); c.gull(6400, 560, 90, 2); c.gem(6700, 300); c.ring(7000, 460); c.ring(7600, 560); c.bal(8050, 540); c.gull(8350, 480, 100, 1.8); c.gem(8640, 340); c.ring(8900, 480); c.ring(9500, 520); c.bal(9900, 420);
  } },
  harbour: { title: 'Kite Harbour', sub: 'Skim the water like a stone', water: true, skip: 215, climb: 300, up: 60, make(c) {
    c.ring(760, 540); c.ring(1120, 420); c.kite(1500, 400, 120); c.gem(1650, 160); c.solid(1950, 330, 150, 'tug'); c.ring(2440, 90); c.therm(2560, 150, 700); c.ring(2820, 560); c.kite(3080, 420, 150); c.solid(3350, 530, 260, 'cargo', 620, -50); c.gem(3600, 440); c.bal(4050, 330); c.ring(4260, 100); c.gull(4500, 260, 90, 1.7); c.ring(4800, 330); c.solid(5140, 70, 480, 'light', 110, -20); c.ring(5170, 620); c.therm(5480, 160, 760);
    c.kite(5850, 500, 150); c.kite(6100, 300, 130); c.gem(6250, 120); c.ring(6500, 90); c.solid(6780, 330, 170, 'tug'); c.jet(6900, 900, 430, 560, 180); c.bal(7250, 320); c.gull(7600, 330, 110, 2); c.ring(7850, 110); c.therm(8150, 150, 740); c.ring(8450, 540); c.solid(8700, 470, 230, 'cargo', 560, -50); c.gem(8900, 420); c.kite(9560, 340, 140); c.ring(9550, 100); c.ring(9950, 240);
  } },
  storm: { title: 'Thunder Fields', sub: 'Twisters lift. Lightning does not', dark: true, make(c) {
    c.ring(760, 560); c.jet(900, 800, 380, 520, 190); c.bolt(1500, 640, 0); c.gem(1750, 240); c.ring(1980, 330); c.twist(2350, 150); c.ring(2750, 620); c.bolt(3080, 700, 1.1); c.solid(3325, 120, 300, 'mill', 170, -25); c.ring(3650, 260); c.gem(3850, 480); c.jet(3950, 800, 520, 660, 190); c.bolt(4300, 760, 0.4); c.bolt(4620, 600, 1.7); c.ring(4900, 300); c.solid(5200, 300, 190, 'barn'); c.twist(5650, 170); c.ring(6050, 640); c.gem(6250, 380); c.bolt(6450, 720, 0.8);
    c.solid(6725, 120, 320, 'mill', 170, -25); c.ring(7000, 250); c.jet(7150, 850, 400, 540, 200); c.bolt(7450, 700, 0.2); c.bolt(7800, 700, 1.4); c.gem(8000, 200); c.twist(8300, 160); c.ring(8700, 560); c.solid(8950, 300, 200, 'barn'); c.bolt(9250, 720, 0.9); c.ring(9500, 330); c.ring(9950, 260);
  } },
  canyon: { title: 'Eagle Canyon', sub: 'The last one: through the rocks', up: 320, make(c) {
    c.ring(600, 700); c.ring(1060, 610); c.solid(1450, 260, 300, 'mesa'); c.gem(1560, 470); c.gate(2120, 260, 210, 480, 740); c.ring(2240, 345); c.therm(2560, 170, 820); c.ring(2900, 660); c.gull(3200, 480, 120, 1.6); c.solid(3400, 340, 380, 'mesa'); c.ring(3950, 300); c.gem(4100, 160); c.gate(4470, 280, 180, 430, 690); c.ring(4600, 300); c.jet(4850, 800, 480, 620, 180); c.bal(5100, 380); c.solid(5600, 300, 330, 'mesa'); c.therm(6000, 170, 860);
    c.ring(6350, 620); c.gull(6600, 420, 130, 1.9); c.gem(6750, 260); c.gate(7020, 280, 240, 500, 760); c.ring(7150, 370); c.bal(7500, 300); c.ring(7800, 230); c.solid(8150, 340, 400, 'mesa'); c.gem(8300, 560); c.gull(8650, 420, 120, 1.7); c.therm(8850, 160, 760); c.ring(9200, 480); c.gate(9420, 260, 200, 470, 720); c.ring(9540, 335); c.ring(9950, 300);
  } },
};
const jvBuild = P => {
  const it = [], X = JV.X0, G = JV.G, add = o => it.push(Object.assign({ got: [0, 0] }, o));
  P.make({
    ring: (x, h) => add({ k: 'ring', x: X + x, y: G - h, r: 44 }), gem: (x, h) => add({ k: 'gem', x: X + x, y: G - h, r: 26 }), bal: (x, h) => add({ k: 'bal', x: X + x, y: G - h, r: 32 }),
    gull: (x, h, a, w) => add({ k: 'gull', x: X + x, y: G - h, y0: G - h, a, w, r: 24 }), kite: (x, h, a) => add({ k: 'kite', x: X + x, y: G - h, x0: X + x, y0: G - h, a, r: 28 }), globe: (x, h) => add({ k: 'globe', x: X + x, y: G - h, y0: G - h, r: 74 }),
    therm: (x, w, h, h0) => add({ k: 'therm', x: X + x, w, y: G - h, h0 }),   // (h0: how high over the ground it begins to rise, only for the picture)
    jet: (x, w, h0, h1, f) => add({ k: 'jet', x: X + x, w, y0: G - h1, y1: G - h0, f }), twist: (x, w) => add({ k: 'twist', x: X + x, x0: X + x, w }),
    bolt: (x, h, ph) => add({ k: 'bolt', x: X + x, y: G - h, ph, r: 46 }), solid: (x, w, h, art, pw, dx) => add({ k: 'solid', x: X + x, w, y: G - h, art, pw, dx }),   // (pw, dx: the picture is that wide and begins that much further left)
    gate: (x, w, h0, h1, h) => add({ k: 'gate', x: X + x, w, y: G - h, a: G - h1, b: G - h0, art: 'gate' }), line: (x, w, h) => add({ k: 'line', x: X + x, w, y: G - h }),
  });
  return it.sort((a, b) => a.x - b.x);
};
// a storm cloud: 0..1.6 s quiet, then 0.8 s of warning, then the flash
const jvBolt = (q, t) => { const u = (t + q.ph) % 2.7; return u < 1.6 ? 0 : u < 2.4 ? (u - 1.6) / 0.8 : u < 2.62 ? 2 : 0; };

// the height of the nearest straw target, not further than r from its middle
const jvButt = (y, r) => { const h = JV.G - y, b = JV.butts.reduce((a, q) => (Math.abs(q - h) < Math.abs(a - h) ? q : a)); return JV.G - clamp(h, b - r, b + r); };

// one step of a javelin in the air. The same numbers for the game and for the computer's look ahead (dry: nothing happens)
function jvAir(f, up, down, st, dt, t) {
  // (nobody steers: it glides for a moment, then its heavy tip sinks, so who only hangs on comes down early)
  const lift = clamp(f.v / 340, 0, 1), s = (up ? 1 : 0) - (down ? 1 : 0); f.rest = s ? 0 : (f.rest || 0) + dt; const tip = clamp((f.rest - 1.2) / 1.2, 0, 1);
  f.a += (s ? s * JV.turn * (s > 0 ? 0.35 + 0.65 * lift : 1) : (-0.19 - 0.8 * tip - f.a) * (0.6 + 0.6 * tip)) * dt; if (lift < 1) f.a -= (1 - lift) * 3.4 * dt;
  f.a = clamp(f.a, -1.45, 1.35); f.v += (-JV.g * Math.sin(f.a) - JV.drag * f.v * f.v - (s ? 26 : 0)) * dt;
  for (const q of st.zones) {
    if (f.x < q.x - 120 || f.x > q.x + q.w + 40) continue;
    if (q.k === 'therm') { if (f.x > q.x && f.x < q.x + q.w && f.y > q.y) { f.y -= 215 * dt; f.a += (0.5 - f.a) * 1.1 * dt; f.v += 40 * dt; } }
    else if (q.k === 'jet') { if (f.x > q.x && f.x < q.x + q.w && f.y > q.y0 && f.y < q.y1) f.v += q.f * dt; }
    else if (q.k === 'twist') { const c = q.x0 + Math.sin(t * 0.8 + q.x0) * 90; if (Math.abs(f.x - c) < q.w * 0.5) { f.y -= 330 * dt; f.a += (0.6 - f.a) * 1.6 * dt; f.v += 70 * dt; f.spin = 0.3; } }
  }
  // the wind in front of the tower carries it to the nearest of the three straw targets
  const near = (f.x - JV.X0 - JV.goal + 640) / 600; if (near > 0) { f.y += (jvButt(f.y, 60) - f.y) * Math.min(1, dt * 12 * near); f.a -= f.a * Math.min(1, dt * 6 * near); }
  if (f.y < JV.G - 1120) f.a -= 2.6 * dt; f.v = clamp(f.v, 90, JV.vmax); f.x += Math.cos(f.a) * f.v * dt; f.y -= Math.sin(f.a) * f.v * dt;
  // (too slow, and the air doesn't carry it any more: it drops until the nose goes down for speed. Without this, holding ▲ all the time hovers further than any real flight)
  if (f.v < JV.stall) f.y += 260 * Math.min(1, (JV.stall - f.v) / 180) * dt;
}

MODES.javelin = {
  rand: Math.random,
  setup(st) {
    const mid = ['roofs', 'harbour', 'storm']; for (let i = 2; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mid[i], mid[j]] = [mid[j], mid[i]]; } st.order = ['stadium', ...mid, 'canyon'];
    st.stat = { best: [0, 0], rings: [0, 0], skips: [0, 0], gusts: [0, 0] }; st.T = 0; this.place(st, 'stadium', [0, 0]);
  },
  place(st, id, wins) {
    const P = JV_PLACES[id]; Object.assign(st, { id, P, items: jvBuild(P), over: 0, look: null, wake: 0, cheer: 0 }); st.zones = st.items.filter(q => q.k === 'therm' || q.k === 'jet' || q.k === 'twist'); st.solids = st.items.filter(q => q.k === 'solid' || q.k === 'gate' || q.k === 'line');
    st.f = [0, 1].map(k => ({ id: k, ph: 'run', x: JV.X0 - JV.back, y: JV.G - (P.up || 0) + (k ? 10 : -58), v: JV.run[0], a: 0, gems: 1 + (wins[k] < wins[1 - k] ? 1 : 0), n: 0, bonk: 0, gust: 0, cd: 0, tail: [], d: 0, wob: 0, spin: 0, free: 0, dr: 0 })); GAMES.hide(); this.cam(st, Infinity);
  },
  resetRound(n, info) { const st = G.mst, id = info.suddenDeath ? 'canyon' : st.order[Math.min(n, 5) - 1]; if (!info.first || st.id !== id) this.place(st, id, info.wins); else GAMES.hide(); G.slow = 1; },
  roundLines() { const st = G.mst, w = G.match.wins, k = w[0] === w[1] ? -1 : w[0] < w[1] ? 0 : 1; return st.P ? [st.P.title, st.P.sub, k < 0 || !st.f ? '' : NAMES[k] + ' starts with two feathers', k] : null; },
  stats() { const s = G.mst.stat; return [{ label: 'Longest flight, m', values: s.best.map(v => v.toFixed(1)) }, { label: 'Gold rings', values: s.rings }, { label: 'Skips', values: s.skips }, { label: 'Gusts', values: s.gusts }]; },
  dist: f => Math.max(0, (f.x - JV.X0) / JV.M),
  timeUp() { const st = G.mst; return this.verdict(st); },
  verdict(st) { const [a, b] = st.f.map(f => (f.goal ? 1e6 - f.goal : f.d || this.dist(f))); return { winner: Math.abs(a - b) < 0.02 ? -1 : a > b ? 0 : 1, reason: st.f.some(f => f.goal) ? 'First into the golden target!' : 'The longer flight: ' + this.metres(st.f[a > b ? 0 : 1]) }; },
  tiebreak() { const s = G.mst.stat; return s.best[0] === s.best[1] ? -1 : { winner: s.best[0] > s.best[1] ? 0 : 1, reason: 'Longest flight of the match!' }; },
  metres: f => (f.d || Math.max(0, (f.x - JV.X0) / JV.M)).toFixed(1) + ' m',

  idle(dt) {
    const st = G.mst, end = G.match && G.match.phase === 'end'; if (!st.f) return; st.T += dt; st.cheer = end ? 1 : 0;
    for (const f of st.f) {
      // decided while one is still up there: they glide on and come down behind the card
      if (end && f.ph === 'fly') { jvAir(f, false, false, st, dt, st.T); f.x = Math.min(f.x, JV.X0 + JV.goal - 30); const y = this.foot(st, f.x) - 4; if (f.y > y + 30) f.y -= 420 * dt; else if (f.y > y) Object.assign(f, { ph: 'stuck', y, at: st.T, wob: 1.4, a: Math.min(-0.5, f.a) }); }
      f.wob = Math.max(0, f.wob - dt); GAMES.at(f.id, f.x, f.y);
    }
    this.cam(st, 4);
  },
  step(dt) {
    const st = G.mst; st.T += dt; st.cheer = Math.max(0, st.cheer - dt * 0.6);
    for (const q of st.items) { if (q.k === 'gull') q.y = q.y0 + Math.sin(st.T * q.w + q.x) * q.a; else if (q.k === 'kite') { q.x = q.x0 + Math.sin(st.T * 1.1 + q.y0) * q.a; q.y = q.y0 + Math.sin(st.T * 2.2 + q.y0) * q.a * 0.36; } else if (q.k === 'globe') q.y = q.y0 + Math.sin(st.T * 0.7 + q.x) * 26; else if (q.k === 'bolt') { const u = jvBolt(q, st.T); if (u === 2 && !q.on) { q.on = true; if (Math.abs(q.x - Cam.x - W / Cam.z / 2) < 900) { Sfx.play('jvZap'); Lumen.flash('#dfe6ff', 0.35); fxShake(0.12); } } else if (u !== 2) q.on = false; } }
    st.f.forEach((f, k) => { const p = G.players[k], o = st.f[1 - k]; f.wob = Math.max(0, f.wob - dt); if (f.ph === 'run') this.run(st, f, p, dt); else if (f.ph === 'fly') this.fly(st, f, o, p, dt); if (st.T % 0.03 < dt && f.ph === 'fly') { f.tail.push([f.x - Math.cos(f.a) * 54, f.y + Math.sin(f.a) * 54]); if (f.tail.length > 34) f.tail.shift(); } else if (f.ph === 'stuck' && f.tail.length) f.tail.shift(); GAMES.at(k, f.x, f.y); p.vx = p.vy = 0; p.pendingJump = p.pendingAct = false; });
    this.clash(st);
    // decided: both down, or the one still up has long passed the other's mark
    const [a, b] = st.f, up = st.f.find(f => f.ph === 'fly' || f.ph === 'run'), down = st.f.find(f => f.ph === 'stuck'); if (a.ph === 'stuck' && b.ph === 'stuck') st.over += dt; else if (up && down && (down.goal || this.dist(up) > down.d + 1)) { if (!st.said) { st.said = true; if (!down.goal) { FX.word('Further!', up.x, up.y - 60, PCOL[up.id], 26); st.cheer = 1; } } st.pass = (st.pass || 0) + dt; if (st.pass > (down.goal ? 0.9 : 2.6)) { up.d = this.dist(up); st.stat.best[up.id] = Math.max(st.stat.best[up.id], up.d); st.over = 1; } }
    if (st.over >= 0.9 && isLive()) { const r = this.verdict(st); matchRoundEnd(r.winner, r.reason); st.said = false; st.pass = 0; }
    this.cam(st, 5);
  },
  run(st, f, p, dt) {
    f.rt = (f.rt || 0) + dt; f.v = approach(f.v, p.input.right ? JV.run[1] : JV.run[0] + 40, dt * (p.input.right ? 230 : 160)); f.x += f.v * dt; const left = JV.X0 - f.x; f.y = JV.G - (st.P.up || 0) + (f.id ? 10 : -58);
    if ((p.pendingJump || p.pendingAct) && left < 175) { const q = clamp(1 - Math.abs(left - 34) / 120, 0, 1); this.launch(st, f, q); } else if ((p.pendingJump || p.pendingAct) && !f.early) { f.early = true; FX.word('On the gold strip!', f.x, f.y - 50, '#fff', 17); } else if (left < -6) this.launch(st, f, -1);
  },
  launch(st, f, q) {
    const run = clamp((f.v - JV.run[0]) / (JV.run[1] - JV.run[0]), 0, 1); f.ph = 'fly'; f.v = 560 + 130 * run + 160 * Math.max(0, q); f.a = 0.72; f.y = JV.G - (st.P.up || 0) - 46; f.free = 0.25; st.cheer = 1;
    FX.word(q > 0.86 ? 'Perfect throw!' : q > 0.5 ? 'Good throw!' : q >= 0 ? 'Early!' : 'Whoops!', f.x, f.y - 60, q > 0.5 ? '#ffe08a' : '#ffffff', q > 0.86 ? 28 : 22); FX.dust(f.x, JV.G - (st.P.up || 0), -1, 8); FX.ring(f.x, f.y, 70, PCOL[f.id], 6, 0.35); Sfx.play('jvThrow', Math.max(0, q)); rumble(f.id, 0.4, 0.7, 160); if (q > 0.86) Cam.punch(0.05);
  },
  fly(st, f, o, p, dt) {
    const i = p.input; f.bonk = Math.max(0, f.bonk - dt); f.gust = Math.max(0, f.gust - dt); f.cd = Math.max(0, f.cd - dt); f.free = Math.max(0, f.free - dt); f.spin = Math.max(0, f.spin - dt); f.wall = Math.max(0, (f.wall || 0) - dt);
    if (p.pendingAct && f.gems > 0 && f.cd <= 0) { f.gems--; f.cd = 0.5; f.gust = 0.5; f.v = Math.min(JV.vmax, f.v + 190); f.a = Math.max(f.a, -0.1) + 0.12; st.stat.gusts[f.id]++; Sfx.play('jvGust'); FX.ring(f.x - 30, f.y, 130, '#e6fbff', 9, 0.4); FX.smoke(f.x - 50, f.y, 10, 'rgba(230,250,255,0.7)', 12); Cam.punch(0.025); if (o.ph === 'fly' && Math.hypot(o.x - f.x, o.y - f.y) < 300) { o.v = Math.max(200, o.v - 130); o.a -= 0.25; o.spin = 0.5; FX.word('Whoosh!', o.x, o.y - 40, '#ffffff', 20); rumble(o.id, 0.4, 0.4, 200); } }
    // tucked in behind the other: pulled along
    const bx = o.x - f.x; f.dr = o.ph === 'fly' && bx > 60 && bx < 520 && Math.abs(o.y - f.y) < 90 ? Math.min(1, f.dr + dt * 3) : Math.max(0, f.dr - dt * 3); if (f.dr) f.v += 95 * f.dr * dt; if (o.ph === 'fly' && bx > 500) f.v += Math.min(70, (bx - 500) * 0.1) * dt;   // (far behind: the wind helps)
    jvAir(f, (i.up || i.jump) && !f.bonk, i.down && !f.bonk, st, dt, st.T); if (f.bonk) f.a += (0.2 - f.a) * dt;
    if (f.v > 235 || f.climb) f.slow = 0; else { const was = f.slow || 0; f.slow = was + dt; if (was < 0.25 && f.slow >= 0.25) { FX.word('Too slow!', f.x, f.y - 44, '#ffffff', 21); Sfx.play('jvStall'); } }
    for (const q of st.items) {
      if (q.x > f.x + 460) break; const dx = q.x - f.x, dy = q.y - f.y;
      if (q.k === 'ring') { if (!q.got[f.id] && f.x > q.x - 8 && dx > -60) { if (Math.abs(dy) < q.r + 14) { q.got[f.id] = st.T; f.v = Math.min(JV.vmax, f.v + 135); f.n++; st.stat.rings[f.id]++; FX.ring(q.x, q.y, 90, '#ffd76a', 7, 0.35); FX.sparks(q.x, q.y, 12, '#ffd76a', 0, 1.2, 320); Sfx.play('jvRing', f.n); rumble(f.id, 0.15, 0.3, 80); } else q.got[f.id] = -1; } }
      else if (q.k === 'gem') { if (!q.got[f.id] && Math.hypot(dx, dy) < q.r + 24) { q.got[f.id] = st.T; if (f.gems < 3) f.gems++; FX.glint(q.x, q.y); FX.word('Feather!', q.x, q.y - 26, PCOL[f.id], 18); Sfx.play('coin'); } }
      else if (q.k === 'bal') { if (!q.pop && Math.hypot(dx, dy) < q.r + 22) { q.pop = 1; f.v = Math.min(JV.vmax, f.v + 80); FX.shards(q.x, q.y, 14, ['#ff6b8a', '#ffd447', '#7fd0ff'], 260); FX.word('Pop!', q.x, q.y - 26, '#fff', 20); Sfx.play('pop'); } }
      else if ((q.k === 'gull' || q.k === 'kite') && !f.bonk && Math.hypot(dx, dy) < q.r + 16) this.bonk(st, f, 0.7, -0.25, q.k === 'kite' ? 'Tangled!' : 'Squawk!');
      else if (q.k === 'globe' && !f.wall && Math.hypot(dx, dy) < q.r + 12) { f.wall = 0.5; f.a = f.y < q.y ? 0.9 : -0.5; f.v = Math.max(360, f.v * 0.95); f.y += f.y < q.y ? -8 : 8; q.sq = st.T; FX.word('Boing!', f.x, f.y - 34, '#fff', 22); Sfx.play('jvBoing'); }
      else if (q.k === 'bolt' && !f.bonk && jvBolt(q, st.T) === 2 && Math.abs(dx) < 34 && f.y > q.y) { this.bonk(st, f, 0.55, -0.3, 'Zapped!'); FX.sparks(f.x, f.y, 26, '#bfe0ff', null, 0, 380); f.zap = st.T; }
    }
    for (const q of st.solids) {
      if (f.x < q.x - 40 || f.x > q.x + q.w + 20) continue; const inn = f.x > q.x - 10 && f.x < q.x + q.w;
      if (q.k === 'line') { if (inn && Math.abs(f.y - q.y) < 20 && f.a < 0 && !f.wall) { f.wall = 0.4; f.a = 0.85; f.v = Math.max(420, f.v * 1.02); q.sq = st.T; q.sx = f.x; FX.word('Boing!', f.x, f.y - 34, '#fff', 22); Sfx.play('jvBoing'); } }
      else if (inn) {
        // a gate is two rocks, one over the other: the lower one ends at its foot, the upper one at the roof of the gallery
        const up = q.k === 'gate' && f.y < q.a, top = q.k === 'gate' && !up ? q.b : q.y; if (f.y <= top - 4) continue;
        if (up && !f.climb && (f.x > q.x + 34 || f.y > q.a - 74)) { this.bonk(st, f, 0.8, 0, 'Bonk!'); f.y = q.a + 6; f.a = Math.min(f.a, -0.35); continue; }
        if (f.y < top + 34 + f.v * 0.06 && f.a <= 0.12 && !f.climb) this.touch(st, f, top, true);
        else if (!f.climb && q.k === 'solid' && f.y - top > (st.P.climb || JV.climb)) { const deep = clamp((f.v - 200) / 28, 0, 16) + f.y * 0.001; this.bonk(st, f, 0.62, 0, 'Thunk!'); f.x = q.x - 4 + deep; f.top = [q.x + 26, top]; this.stick(st, f, f.y); break; }   // (too far below the top: it stays in the wall, the faster the deeper)
        else { if (!f.climb) { this.bonk(st, f, 0.62, 0, 'Bonk!'); FX.shards(f.x, f.y, 10, ['#c9b8a0', '#8f7f78'], 240); } f.climb = true; f.a = 1.3; f.v = Math.max(f.v, 390); f.x = Math.min(f.x, q.x - 8); }
      }
    }
    if (f.climb && !st.solids.some(q => q.k !== 'line' && f.x > q.x - 34 && f.x < q.x + q.w && (q.k === 'gate' ? f.y > q.b - 26 || f.y > q.y - 26 && f.y < q.a : f.y > q.y - 26))) { f.climb = false; f.a = 0.55; f.v = Math.max(f.v, 330); }
    if (f.y > JV.G - 4 && f.free <= 0) this.touch(st, f, JV.G, false);
    if (f.ph === 'fly' && f.x > JV.X0 + JV.goal - 25) { f.x = JV.X0 + JV.goal + 45; f.a = clamp(f.a, -0.4, 0.3); f.y = jvButt(f.y, 80); if (o.goal && Math.abs(o.y - f.y) < 46) f.y = o.y + (o.y > jvButt(o.y, 0) ? -46 : 46); f.goal = st.T; f.at = st.T; f.ph = 'stuck'; f.d = JV.goal / JV.M; f.wob = 1.4; f.wallHit = true; st.stat.best[f.id] = Math.max(st.stat.best[f.id], f.d); FX.hit(f.x, f.y, { k: 1.6, col: '#ffd76a' }); FX.word('Bullseye!', f.x - 40, f.y - 60, '#ffe08a', 34); Sfx.play('jvStick'); for (let n = 0; n < 40; n++) confetti(f.x, f.y); st.cheer = 1; }
  },
  bonk(st, f, k, da, word) { if (f.bonk > 0) return; f.bonk = 0.55; f.v = Math.max(230, f.v * k); f.a += da; f.spin = 0.5; FX.hit(f.x, f.y, { k: 0.7, col: PCOL[f.id] }); FX.word(word, f.x, f.y - 40, '#ffffff', 21); Sfx.play('jvBonk'); rumble(f.id, 0.4, 0.6, 180); },
  // coming down: flat and fast skips, anything else sticks
  touch(st, f, y, roof) {
    const lim = !roof && st.P.skip ? st.P.skip : JV.skip, w = st.P.water && !roof; f.y = y - 4;
    if (f.v > lim && f.a > -0.72) { f.a = 0.24 + Math.abs(f.a) * 0.55; f.v *= w ? 0.82 : 0.78; f.free = 0.12; st.stat.skips[f.id]++; f.sk = (f.sk || 0) + 1; if (w) FX.splash(f.x, y, 1.4, '#d6f4ff'); else { FX.dust(f.x, y, -1, 8); FX.sparks(f.x, y, 10, '#ffe0a0', -0.6, 0.6, 300); } FX.word(f.sk > 2 ? 'Skip x' + f.sk + '!' : 'Skip!', f.x, y - 46, PCOL[f.id], 20); Sfx.play('jvSkip', w); rumble(f.id, 0.2, 0.4, 100); return; }
    this.stick(st, f, y, w);
  },
  stick(st, f, y, w) {
    f.ph = 'stuck'; f.climb = false; f.at = st.T; f.d = this.dist(f); f.wob = 1.4; f.a = Math.min(-0.5, f.a); f.gust = 0; st.stat.best[f.id] = Math.max(st.stat.best[f.id], f.d); FX.hit(f.x, y, { k: 1, col: PCOL[f.id] }); if (w) FX.splash(f.x, y, 3, '#d6f4ff'); else FX.dust(f.x, y, 0, 14); FX.word(f.d.toFixed(1) + ' m', f.x, y - 90, PCOL[f.id], 32); Sfx.play('jvStick'); rumble(f.id, 0.6, 0.6, 260);
  },
  clash(st) { const [a, b] = st.f; st.wake = Math.max(0, st.wake - DT); if (a.ph !== 'fly' || b.ph !== 'fly' || st.wake > 0 || Math.hypot(a.x - b.x, a.y - b.y) > 46 || a.x < JV.X0 + 500) return; const top = a.y < b.y ? a : b, low = top === a ? b : a; st.wake = 1; top.a = Math.max(top.a, 0.35); top.v = Math.min(JV.vmax, top.v + 50); low.a -= 0.45; low.v *= 0.86; low.spin = 0.5; low.bonk = 0.2; FX.hit((a.x + b.x) / 2, (a.y + b.y) / 2, { k: 0.8 }); FX.word('Bump!', (a.x + b.x) / 2, Math.min(a.y, b.y) - 40, PCOL[top.id], 24); Sfx.play('jvBonk'); rumble(0, 0.3, 0.5, 140); rumble(1, 0.3, 0.5, 140); },

  low: z => 74 + 44 / z,   // how much of the ground in front of the line is in the picture, px
  cam(st, k) {
    const [a, b] = st.f; const hit = st.f.filter(f => f.goal).sort((p, q) => p.goal - q.goal)[0]; let list = hit ? st.f.filter(f => f === hit || Math.abs(f.x - hit.x) < 700) : st.f.filter(f => f.ph !== 'stuck'); if (!list.length) list = [a.x > b.x ? a : b]; const e = G.match && G.match.phase === 'end' && G.match.end; if (e && e.winner >= 0) list = [st.f[e.winner]]; // too far apart for one picture: a person who plays against the computer always sees their own javelin, two people see the leader
    const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y), me = cpuHuman(); st.apart = list.length === 2 && !hit && (st.apart ? dx > 960 || dy > 560 : dx > 1160 || dy > 660); if (st.apart) list = [me !== null ? st.f[me] : a.x > b.x ? a : b];
    const x0 = Math.min(...list.map(f => f.x)), x1 = Math.max(...list.map(f => f.x)), y0 = Math.min(...list.map(f => f.y)), y1 = Math.max(...list.map(f => f.y)), fly = list.some(f => f.ph === 'fly');
    let z = clamp(Math.min(fly ? 1.08 : 1.3, 760 / (x1 - x0 + 420), 430 / (y1 - y0 + 220)), 0.5, 1.3); const lead = fly ? (190 - Math.min(130, (x1 - x0) * 0.2)) / z : 120; let x = (x0 + x1) / 2 + lead, y = (y0 + y1) / 2 - (fly ? 10 : 70); if (!fly && list[0].ph === 'stuck') { const two = list.length > 1; x = list[0].x - 60; if (!two) y = list[0].y - 40; z = two ? Math.min(z, 1.1) : 1.25; } y = Math.min(y, JV.G + this.low(z) - 270 / z); GAMES.look(x, y, z, k);
  },
};
