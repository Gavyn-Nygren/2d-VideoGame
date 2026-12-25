/* Pip & Bo - 26-4 Stilt Race (rebuilt Dec 2026; versus, best of 5): stilts that grow and shrink.
   Both run on telescope stilts, on the same road, one a little behind the other in the picture.
     ▲ held: the stilts grow. Tall means longer steps, so tall is FAST, but tall also wobbles longer.
     ▼ held: they shrink. Short fits under things.
     ▶ leans into it (full speed, but a trip then nearly throws you), ◀ leans back (slow down, and a way to save a fall).
     Action: a swipe with the balancing pole. It knocks the other one off balance if they are near AND about as tall.
   So the race is a line to draw through the course with your own height: step over what stands in the road, duck under
   what hangs over it, and burst the paper hoops in between (each one a push).
   Too much lean and you topple; leaning the other way in time saves it ("Phew!"). A topple costs about two seconds.
   Five rounds, five courses, each with something of its own:
     1 The Grand Parade     floats and elephants walk along the road
     2 Hippo Lake           deep and shallow water, hippos that come up, crocodiles that jump
     3 The High Wires       a rope over a gorge: tall wobbles, cable cars come the other way
     4 Tent Storm           gusts (the taller, the harder they push), flying things, poles that crash down
     5 Giants!              magic cakes: they grow until they step over tents, a train and a castle; the finish is the moon
   The rules know nothing of chance or of the camera. Heights are px above c.base (`up`); D.h is the length of the stilts.
   Every top-level name begins with SR / sr, every sound with sr. */
'use strict';

const SR = {
  base: 2100, rows: 86, cols: 640, x0: 420, body: 52, min: 70, max: 360, grow: 330, shrink: 470,
  v0: 235, vh: 0.62, ease: 0.7, acc: 620, brake: 900, cd: 2.3, reach: 190, tip: 0.55, over: 1.2, fallT: 1.25, upT: 0.45, tow: 1250, roundTime: 60,
};
const SR_STAGES = [
  { name: 'The Grand Parade', hint: 'Tall is fast! Step over, duck under', scene: 'w26parade', look: 'parade', build(q) {
    q.go(700).block('crates', 0, 104, 92).go(520).bar('flags', 0, 236).go(520).block('stall', 0, 150, 128).go(330).hoop(0, 360).go(430).block('float', 0, 200, 230, { vx: 55, v: 0 }).go(620).bar('arch', 0, 206).go(470);
    for (let i = 0; i < 3; i++) q.block('elephant', i * 250, 190, 170, { vx: 62, v: i }); q.go(1080).hoop(0, 230).go(330).hoop(0, 400).go(400).bar('flags', 0, 188).go(430).block('fountain', 0, 176, 190).go(430).bar('line', 0, 300).go(360).block('castle', 0, 232, 300).go(470).hoop(0, 410).go(430).bar('arch', 0, 196).go(300).bar('flags', 0, 176).go(420).block('float', 0, 216, 250, { vx: 60, v: 1 }).go(560).hoop(0, 330).go(330).block('crates', 0, 120, 92).go(260).bar('flags', 0, 270).go(330).block('stall', 0, 160, 128).go(330).bar('line', 0, 224).go(420);
    q.block('elephant', 0, 200, 170, { vx: 62, v: 3 }).block('elephant', 260, 132, 120, { vx: 62, v: 4 }).go(720).hoop(0, 390).go(560);
  } },
  { name: 'Hippo Lake', hint: 'Keep your trousers dry!', scene: 'w26lake', look: 'lake', water: 6, build(q) {
    const d = (w, k) => q.go(w, SR.base + Math.round(k * 0.76) - q.y); q.go(520); d(320, 90); q.block('swan', 120, 62, 170, { vx: 40, v: 0 }); d(420, 120); q.bar('willow', 60, 166); d(380, 200); q.hippo(120, 0).hippo(380, 1.2); d(560, 215); q.hoop(0, 130); d(330, 180); q.bar('bridge', 40, 98, 150); d(380, 90); q.hoop(20, 210); d(330, 160); q.croc(100, 0.4); d(330, 225); q.croc(60, 1.6); d(330, 250); q.bar('willow', 0, 122); d(330, 180); q.block('swan', 40, 66, 170, { vx: 40, v: 1 }); d(380, 150); q.hoop(0, 220); d(300, 200); q.hippo(60, 0.6).hippo(300, 1.9); d(580, 90); q.hoop(0, 260); d(300, 170); q.bar('bridge', 60, 118, 150); d(360, 230); q.croc(40, 0.2).croc(330, 1.1); d(600, 200); q.hoop(0, 96); d(300, 120); q.bar('willow', 0, 172); d(330, 210); q.hippo(80, 2).hoop(330, 150); d(520, 170); q.block('swan', 0, 70, 170, { vx: 40, v: 2 }); d(360, 200); q.bar('willow', 40, 128); d(340, 100); d(320, 0); q.hoop(0, 300); q.go(540);
  } },
  { name: 'The High Wires', hint: 'Short is steady on a rope', scene: 'w26gorge', look: 'gorge', build(q) {
    q.go(860).bar('lantern', 0, 220).go(380).rope(1150, [['hoop', 330, 150], ['cable', 760, 150]]).go(360).block('pillar', 0, 150, 110).go(330).hoop(0, 380).go(330).bar('lantern', 0, 190).go(300).rope(1500, [['cable', 420, 170], ['hoop', 760, 240], ['cable', 1130, 140]]).go(300).block('pillar', 0, 190, 110).go(280).bar('lantern', 0, 300).go(280).block('pillar', 0, 220, 110).go(360).rope(900, [['hoop', 280, 110], ['hoop', 600, 200]]).go(300, -60).hoop(0, 400).go(330).bar('lantern', 0, 170).go(280).block('pillar', 0, 140, 110).go(330).rope(1500, [['cable', 380, 150], ['cable', 800, 180], ['hoop', 1150, 160]]).go(320, 60).block('pillar', 0, 170, 110).go(330).hoop(0, 350).go(420);
  } },
  { name: 'Tent Storm', hint: 'Get small when the wind blows', scene: 'w26storm', look: 'storm', gust: [4.5, 6.2, 1.9], build(q) {
    q.go(700).block('crates', 0, 110, 92).go(420).fly('brolly', 0, 150).go(420).pole(0).go(560).bar('cable', 0, 230).go(380).fly('cow', 0, 260).go(300).fly('brolly', 0, 120).go(400).block('wreck', 0, 160, 210).go(420).hoop(0, 380).go(320).pole(0).go(520).pole(0).go(420).bar('cable', 0, 186).go(420).fly('roof', 0, 300).go(420).block('stall', 0, 150, 128).go(360).fly('tub', 0, 190).go(380).hoop(0, 220).go(340).bar('cable', 0, 250).go(330).pole(0).go(560).fly('cow', 0, 180).go(260).fly('brolly', 0, 330).go(420).block('wreck', 0, 180, 210).go(420).pole(0).go(480).hoop(0, 360).go(520);
  } },
  { name: 'Giants!', hint: 'Eat the cake!', scene: 'w26giant', look: 'giant', build(q) {
    q.go(620).cake(0, 520).go(520).block('tent', 0, 190, 260).go(420).bar('birds', 0, 420, 26, { vx: -60 }).go(480).block('house', 0, 260, 200).block('house', 210, 230, 190, { v: 1 }).go(720).hoop(0, 560).go(520).block('church', 0, 370, 150).go(420).cake(0, 690).go(560).bar('cloud', 0, 520, 420).go(760).block('mill', 0, 330, 150).go(620).hoop(0, 740).go(560).block('viaduct', 450, 420, 900).go(1500).bar('birds', 0, 560, 26, { vx: -60 }).go(560).cake(0, 740).go(500, -40).block('light', 160, 480, 130).go(700, 40).hoop(0, 740).go(640).bar('cloud', 0, 600, 480).go(900).block('fort', 260, 560, 520).go(1100).bar('birds', 0, 700, 26, { vx: -60 }).go(560).hoop(0, 700).go(560).bar('cloud', 0, 680, 460).go(860).block('bigtop', 380, 470, 760).go(1300);
  } },
];

function srStage(i) {
  const S = SR_STAGES[i], c = { S, i, N: [[-1600, SR.base], [0, SR.base]], T: [], ropes: [], len: 0, seg: 0 }; let x = 0, y = SR.base, id = 0; const put = (o, dx) => { const t = Object.assign({ id: id++, x: x + dx, t: 0, x0: x + dx }, o); c.T.push(t); return q; };
  const q = {
    get x() { return x; }, get y() { return y; }, go(w, dy = 0) { x += w; y += dy; c.N.push([x, y]); return q; },
    block: (kind, dx, up, w, o = {}) => put(Object.assign({ type: 'block', kind, up, w, v: 0 }, o), dx), bar: (kind, dx, up, w = 26, o = {}) => put(Object.assign({ type: 'bar', kind, up, w, v: 0 }, o), dx), hoop: (dx, up) => put({ type: 'hoop', kind: 'hoop', up, got: 0 }, dx),
    hippo: (dx, ph) => put({ type: 'block', kind: 'hippo', up: -60, w: 150, ph, v: 0 }, dx), croc: (dx, ph) => put({ type: 'block', kind: 'croc', up: -80, w: 74, ph, v: 0 }, dx),
    fly: (kind, dx, up) => put({ type: 'fly', kind, up, w: { cow: 130, roof: 210, tub: 110, brolly: 84 }[kind], th: { cow: 84, roof: 70, tub: 66, brolly: 60 }[kind] }, dx), pole: dx => put({ type: 'pole', kind: 'pole', up: 0, w: 40 }, dx), cake: (dx, max) => put({ type: 'cake', kind: 'cake', max, up: 40, got: 0 }, dx),
    rope(w, L) { const x0 = x; c.ropes.push([x0, x0 + w]); for (const [k, d, up] of L) if (k === 'hoop') q.hoop(d, up); else put({ type: 'bar', kind: 'cable', up, w: 150, vx: -70, v: 0 }, d + 60); return q.go(w); },
  };
  S.build(q); c.len = x; q.go(1900); c.end = x; for (const t of c.T) if (t.type === 'cake') t.g = srG(c, t.x); return c;
}
// the road's height, and the rope's (it hangs a little)
function srG(c, x) {
  const N = c.N; let i = c.seg; while (i > 0 && x < N[i][0]) i--; while (i < N.length - 2 && x >= N[i + 1][0]) i++; c.seg = i; const [x0, y0] = N[i], [x1, y1] = N[i + 1], u = clamp((x - x0) / (x1 - x0), 0, 1); let y = y0 + (y1 - y0) * (1 - Math.cos(Math.PI * u)) / 2; for (const [a, b] of c.ropes) if (x > a && x < b) y += Math.sin((x - a) / (b - a) * Math.PI) * 46; return y;
}
const srRope = (c, x) => { for (const r of c.ropes) if (x > r[0] && x < r[1]) return r; return null; };
const srBig = h => 1 + clamp((h - 400) / 460, 0, 1) * 0.95;              // giants get a bigger body too
const srRacer = k => ({ k, x: SR.x0, v: 0, h: 150, max: SR.max, a: 0, av: 0, m: 'run', t: 0, step: k * 0.5, dir: 0, cd: 0, sw: 0, safe: 0, push: 0, y: 0, up: 0, over: new Set(), got: new Set(), wet: 0, help: 0, warn: 0 });

/* One racer, one moment. inp = {left, right, up, down}, or null (over the line: stroll on). ev(what, thing) tells the mode
   what happened. The computer's brain asks the same questions about what is ahead: srNeed(). */
function srMove(c, D, inp, dt, ev, w) {
  const L = !!(inp && inp.left), R = !!(inp && inp.right), s = srBig(D.h), rope = srRope(c, D.x), tall = clamp((D.h - SR.min) / 330, 0, 1.6);
  for (const q of ['sw', 'cd', 'safe', 'push']) D[q] = Math.max(0, D[q] - dt); D.t += dt;
  if (D.m === 'fall') { D.v = approach(D.v, 0, 900 * dt); D.x += D.v * dt; D.a += (Math.sign(D.a || 1) * 1.56 - D.a) * Math.min(1, dt * 7); D.h = Math.max(SR.min, D.h - D.h * 2.4 * dt); if (D.t > SR.fallT) { D.m = 'up'; D.t = 0; ev('up'); } }
  else if (D.m === 'up') { D.a *= Math.exp(-dt * 11); D.av = 0; D.h = approach(D.h, 110, 200 * dt); if (D.t > SR.upT) { D.m = 'run'; D.safe = 0.9; } }
  else {
    // the length of the stilts
    const g = inp ? (inp.up ? 1 : 0) - (inp.down ? 1 : 0) : 0, k = 1 + D.h / 900, h0 = D.h; D.h = clamp(D.h + (g > 0 ? SR.grow * k : g < 0 ? -SR.shrink * k : 0) * dt, SR.min, D.max); D.dir = D.h > h0 ? 1 : D.h < h0 ? -1 : 0;
    // the lean: a spring when it is small, and past SR.tip it goes over by itself
    const want = R ? 0.17 : L ? -0.2 : 0.06, stiff = 30 / (1 + tall * 1.9), damp = 3.4 - tall * 1.1; let f = -stiff * (D.a - want) - damp * D.av; if (Math.abs(D.a) > SR.tip) f = Math.sign(D.a) * (Math.abs(D.a) - SR.tip + 0.12) * 15 - 1.2 * D.av; if (inp) { const q = (R ? 1 : 0) - (L ? 1 : 0); f += q * (q * D.a < -0.25 ? 9.5 : 2); }
    if (rope) f += Math.sin(w.t * 2.6 + D.k * 2) * (0.6 + tall * 7.5); if (w.gust > 0) f -= w.gust * (1.2 + tall * 5.2);
    D.av += f * dt; D.a += D.av * dt; const A = Math.abs(D.a); if (A > SR.tip) { if (!D.warn) { D.warn = 1; ev('warn'); } } else if (D.warn && A < 0.34) { D.warn = 0; ev('phew'); } if (A > SR.over) { D.m = 'fall'; D.t = 0; D.warn = 0; D.av = 0; ev('topple'); return; }
    // the taller, the faster; leaning into it for full speed
    let top = (SR.v0 + D.h * SR.vh) * (R ? 1 : L ? 0.32 : SR.ease) + D.help; if (!inp) top = D.x < c.len + 460 + D.k * 130 ? 300 : 0; if (D.push > 0) top = top * 1.3 + 60; if (D.wet > 0.5) top *= 0.38; else if (D.sea) top *= 0.93; if (A > 0.42) top *= 0.8; if (w.gust > 0) top = Math.max(40, top - w.gust * (30 + D.h * 0.86)); D.v = approach(D.v, top, (D.v > top ? SR.brake : SR.acc) * dt);
    D.x += D.v * dt;
  }
  const g = srG(c, D.x); D.y = g - D.h; D.up = SR.base - D.y; D.sea = c.S.water !== undefined && g > SR.base + c.S.water + 8; const wet = D.sea && D.up < c.S.water * -1 + 8 && D.m === 'run'; if (wet && D.wet < 0.5) ev('splash'); D.wet = approach(D.wet, wet ? 1 : 0, dt * 5); D.step += Math.max(0, D.v) * dt / (58 + D.h * 0.44); if (D.m === 'tow' || !inp) return; const top = D.up + SR.body * s;
  for (const t of c.T) {
    if (t.x - (t.w || 0) / 2 > D.x + 60) continue; if (D.x > t.x + (t.w || 0) / 2 + 60) { if (D.over.has(t.id)) D.over.delete(t.id); continue; }
    const x0 = t.x - t.w / 2 - 12, x1 = t.x + t.w / 2;
    if (t.type === 'block' && t.up > -30) {
      if (D.x < x0 || D.x > x1) { D.over.delete(t.id); continue; }
      if (D.over.has(t.id)) { if (D.up < t.up) { const n = t.up - D.up; D.h += n; if (n > 0.8 && D.m === 'run') { D.h = Math.min(D.max + 60, D.h); if (!(t.lift > 0)) { t.lift = 0.5; D.av += D.k ? -1.5 : 1.5; ev('lift', t); } } } continue; }
      if (D.up >= t.up - 5 || D.m !== 'run') { D.over.add(t.id); if (D.m === 'run') ev('over', t); continue; }
      const hit = D.v - (t.vx || 0) > 150; D.x = x0; if (hit) { const low = clamp((t.up - D.up) / 90, 0, 1); D.av += D.safe > 0 ? 0.6 : 1.7 + low * 1.1; ev('trip', t); } D.v = Math.max(0, t.vx && t.on ? t.vx : 0);
    // (much too tall: flat on the back, or whoever simply holds "up" all the way would win)
    } else if (t.type === 'bar') { if (D.x < x0 || D.x > x1 || D.over.has(t.id)) continue; if (t.kind === 'cloud') { if (top > t.up && D.up < t.up + 210) { D.v = Math.min(D.v, (SR.v0 + D.h * SR.vh) * 0.55); if (!D.got.has(t.id)) { D.got.add(t.id); ev('cloud', t); } } continue; } if (top > t.up + 4 && D.up < t.up + (t.kind === 'birds' ? 60 : 400)) { D.over.add(t.id); D.v *= 0.35; D.av -= D.safe > 0 ? 0.8 : top - t.up > 95 ? 8 : 2.3 + clamp((top - t.up) / 160, 0, 0.7); ev('bonk', t); } else if (D.x > t.x) { D.over.add(t.id); ev('under', t); } }
    else if (t.type === 'hoop') { if (!D.got.has(t.id) && Math.abs(D.x - t.x) < 16 && Math.abs(D.up + SR.body * s * 0.5 - t.up) < 74 * Math.max(1, s * 0.8)) { D.got.add(t.id); D.push = 1.15; ev('hoop', t); } }
    else if (t.type === 'cake') { if (!D.got.has(t.id) && D.x > t.x - 10) { D.got.add(t.id); D.max = t.max; D.grown = 0.001; ev('cake', t); } }
    else if (t.type === 'fly') { if (t.t && !t.gone && !D.over.has(t.id) && Math.abs(D.x - t.x) < t.w * 0.42 && top > t.up && D.up < t.up + t.th) { D.over.add(t.id); D.v *= 0.4; D.av -= D.safe > 0 ? 0.8 : 2.5; ev('smack', t); } }
    else if (t.type === 'pole') { if (t.t && t.t < 1 && t.t > 0.55 && D.x > t.x - 330 && D.x < t.x + 10 && !D.over.has(t.id)) { const u = (D.x - t.x) / -330, a = srFall(t.t); if (top > Math.tan(Math.PI / 2 - a) * -(D.x - t.x)) { D.over.add(t.id); D.v *= 0.4; D.av -= 2.2; ev('smack', t); } } }
  }
}
// how far a crashing pole has come down (0 = upright, pi/2 = flat), by its clock (1 = down)
const srFall = u => Math.pow(clamp(u, 0, 1), 2.6) * 1.5708;
// the heights that fit through what is ahead: the most that is allowed and the least that is needed NOW, to be right in time
function srNeed(c, D, look, k, blind, gustSoon) {
  let lo = SR.min, hi = D.max; const v = Math.max(170, D.v), s = SR.body * srBig(D.h), g0 = srG(c, D.x), m = 14, gr = (SR.grow * (1 + D.h / 900)) * k, sh = (SR.shrink * (1 + D.h / 900)) * k; let hoop = null;
  for (const t of c.T) {
    if (t.x + (t.w || 0) / 2 < D.x - 6) continue; if (t.x - (t.w || 0) / 2 > D.x + look) continue; if (blind && blind.has(t.id)) continue; const g = srG(c, t.x) - SR.base, rel = Math.max(40, v - (t.vx || 0) * (t.on ? 1 : 0)), t0 = Math.max(0, (t.x - (t.w || 0) / 2 - 12 - D.x) / rel), at = up => up + g;
    if (t.type === 'block') { const up = t.kind === 'hippo' ? 96 : t.kind === 'croc' ? 150 : t.up; if (D.over.has(t.id) || t.up > -30 || t0 < 0.9) lo = Math.max(lo, at(up) + m - gr * t0); }
    else if (t.type === 'bar') { if (D.over.has(t.id)) continue; hi = Math.min(hi, at(t.up) - s - m + sh * t0); }
    else if (t.type === 'fly') { if (!t.t || t.gone || D.over.has(t.id)) continue; const t1 = Math.max(0, (t.x - D.x - t.w / 2) / (v + 430)); if (at(t.up) - s - m > SR.min + 6) hi = Math.min(hi, at(t.up) - s - m + sh * t1); else lo = Math.max(lo, at(t.up + t.th) + m - gr * t1); }
    else if (t.type === 'pole') { if (t.t >= 1) lo = Math.max(lo, at(64) + m - gr * t0); }
    else if (t.type === 'hoop' && !hoop && t0 < 1.4 && !D.got.has(t.id)) hoop = { at: at(t.up) - s / 2, t0 };
  }
  if (c.S.water !== undefined) for (let d = 0; d < 420; d += 60) { const g = srG(c, D.x + d) - SR.base; if (g > c.S.water) lo = Math.max(lo, g - c.S.water + 26 - gr * d / v); }
  return { lo: Math.min(lo, D.max), hi: Math.max(SR.min, hi), hoop };
}

Object.assign(Sfx.extra, {
  srClomp(k = 0) { const f = 190 - k * 90; this.tone(f, 0.07, 'square', 0.03, f * 0.6); this.noise(0.04, { f: 1500 - k * 600, to: 400, vol: 0.07 }); },
  srGrow(k = 0) { this.tone(240 + k * 420, 0.09, 'triangle', 0.035, 300 + k * 460); }, srShrink(k = 0) { this.tone(300 + k * 460, 0.09, 'triangle', 0.035, 220 + k * 400); },
  srSwipe() { this.noise(0.18, { f: 700, to: 2600, vol: 0.12 }); }, srWhack() { this.tone(260, 0.16, 'square', 0.06, 90); this.noise(0.08, { f: 2000, to: 500, vol: 0.18 }); this.tone(680, 0.3, 'triangle', 0.05, 300, 0.03); },
  srBonk() { this.tone(330, 0.2, 'sine', 0.13, 120); this.noise(0.05, { f: 900, to: 300, vol: 0.12 }); this.tone(880, 0.3, 'triangle', 0.03, 620, 0.04); },
  srTrip() { this.noise(0.1, { f: 700, to: 200, vol: 0.14 }); this.tone(190, 0.14, 'square', 0.05, 110); }, srWarn() { for (let i = 0; i < 3; i++) this.tone(420 + i * 60, 0.09, 'triangle', 0.05, 360 + i * 60, i * 0.09); }, srPhew() { this.tone(520, 0.14, 'triangle', 0.06, 780); this.tone(780, 0.2, 'triangle', 0.05, 1040, 0.1); },
  srFall() { this.tone(980, 0.9, 'sine', 0.07, 130); this.noise(0.25, { f: 420, to: 120, vol: 0.2 }, 0.85); this.tone(90, 0.3, 'sine', 0.14, 50, 0.85); }, srUp() { this.tone(180, 0.26, 'sine', 0.1, 520); },
  srHoop(n = 0) { this.noise(0.22, { f: 3600, to: 900, vol: 0.15 }); const f = 520 * Math.pow(1.122, Math.min(n, 7)); this.tone(f, 0.12, 'triangle', 0.08, f * 1.5); this.tone(f * 2, 0.2, 'triangle', 0.04, null, 0.06); },
  srSplash() { this.noise(0.35, { f: 1500, to: 400, vol: 0.16 }); this.tone(220, 0.16, 'sine', 0.06, 120); }, srSnap() { this.noise(0.05, { f: 3200, vol: 0.16 }); this.tone(130, 0.14, 'square', 0.06, 70, 0.02); }, srHippo() { this.tone(82, 0.5, 'sawtooth', 0.05, 62); this.noise(0.3, { f: 500, to: 200, vol: 0.08 }); },
  srWind() { this.noise(2, { f: 420, to: 1300, vol: 0.13 }); this.tone(190, 1.8, 'sine', 0.03, 430); }, srThunder(k = 1) { this.noise(1.6, { f: 260, to: 50, vol: 0.22 * k }); this.tone(58, 1.2, 'sine', 0.14 * k, 34); this.noise(0.09, { f: 5200, to: 1800, vol: 0.12 * k }); },
  srCrack() { this.noise(0.16, { f: 2600, to: 400, vol: 0.18 }); this.tone(150, 0.5, 'sawtooth', 0.04, 60); }, srCrash() { this.noise(0.5, { f: 620, to: 70, vol: 0.24 }); this.tone(74, 0.4, 'sine', 0.18, 40); }, srMoo() { this.tone(176, 0.7, 'sawtooth', 0.045, 128); this.tone(179, 0.7, 'square', 0.016, 124); }, srTrumpet() { this.tone(330, 0.5, 'sawtooth', 0.045, 520); this.tone(415, 0.45, 'sawtooth', 0.03, 640, 0.05); },
  srCake() { [392, 494, 587, 784, 988].forEach((f, i) => { this.tone(f, 0.16, 'triangle', 0.08, f * 1.2, i * 0.08); this.tone(f / 2, 0.2, 'square', 0.02, f, i * 0.08); }); this.noise(0.8, { f: 300, to: 2600, vol: 0.06 }); },
  srGo() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'square', 0.035, null, i * 0.09)); this.noise(0.6, { f: 1200, to: 900, vol: 0.05 }); }, srWin() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => { this.tone(f, 0.2, 'square', 0.03, null, i * 0.1); this.tone(f / 2, 0.2, 'triangle', 0.06, null, i * 0.1); }); }, srCheer(k = 1) { for (let i = 0; i < 6; i++) this.noise(0.8 + i * 0.12, { f: 850 + i * 250, to: 700 + i * 190, vol: 0.02 * k }); },
});

MODES.stiltrace = {
  setup(st) { st.stat = { wins: [0, 0], hoops: [0, 0], topples: [0, 0], saves: [0, 0], whacks: [0, 0], fast: [0, 0] }; st.noHelp = !!this.testNoHelp; st.t = 0; st.hideMarks = true; for (const p of G.players) p.hide = true; },
  resetRound(n, info) {
    const st = G.mst, i = this.testStage !== undefined ? this.testStage : (n - 1) % SR_STAGES.length; st.c = srStage(i); st.n = n; st.rt = 0; st.over = 0; st.winner = -1; st.front = (n - 1) % 2; st.told = {}; st.w = { t: 0, gust: 0, next: st.c.S.gust ? st.c.S.gust[0] : 1e9 }; st.bolt = 0; st.go = 0; st.chain = [0, 0]; G.particles.length = 0;
    st.R = [0, 1].map(k => { const D = srRacer(k); D.gold = !info.suddenDeath && !st.noHelp && info.wins[1 - k] > info.wins[k]; D.y = srG(st.c, D.x) - D.h; D.up = SR.base - D.y; return D; }); this.feet(st, 0); this.seat(st, 0); Cam.lead = null; Cam.reset(); this.lens(st, 0, true); Cam.reset();
  },
  roundLines() { const c = G.mst.c; return c ? [c.S.name, c.S.hint] : null; },
  go() { const st = G.mst; st.go = 0.001; for (const D of st.R) D.safe = 1.4; /* (nobody is knocked over on the starting line) */ Sfx.play('srGo'); Sfx.play('srCheer'); },
  idle(dt) { const st = G.mst, m = G.match; if (!st.c) return; W4.hold(dt); st.t += dt; if (m && (m.phase === 'end' || m.phase === 'over')) { this.run(st, dt, false); return; } for (const D of st.R) { D.a = Math.sin(st.t * 1.7 + D.k * 2) * 0.05; D.h = 150 + Math.sin(st.t * 1.3 + D.k) * 14; D.y = srG(st.c, D.x) - D.h; D.up = SR.base - D.y; } this.feet(st, dt); this.seat(st, dt); this.lens(st, dt); for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; } },
  step(dt) { const st = G.mst; st.t += dt; st.rt += dt; this.run(st, dt, true); },
  timeUp() { const [A, B] = G.mst.R, d = A.x - B.x; if (Math.abs(d) < 20) return { winner: -1, reason: 'Time! Toe to toe!' }; const w = d > 0 ? 0 : 1; this.won(G.mst, w); return { winner: w, reason: 'Time! Strode the farthest!' }; },
  tiebreak() { const b = G.mst.stat.topples; return b[0] === b[1] ? -1 : { winner: b[0] < b[1] ? 0 : 1, reason: 'Fewer topples this match!' }; },
  won(st, w) { st.over = 0.001; st.winner = w; if (w >= 0) { st.stat.wins[w]++; Sfx.play('srWin'); } Sfx.play('srCheer', 1.6); },

  run(st, dt, live) {
    const c = st.c, [A, B] = st.R, lead = A.x >= B.x ? A : B, last = lead === A ? B : A, gap = lead.x - last.x; if (st.over) st.over += dt; if (st.go) st.go += dt; this.weather(st, dt, live, lead); this.world(st, dt, live, lead);
    for (const D of st.R) {
      const p = G.players[D.k], i = p.input, inp = live && !st.over ? { left: i.left, right: i.right, up: i.jump || i.up, down: i.down } : null; p.pendingJump = false; const act = p.pendingAct; p.pendingAct = false; D.help = live && !st.noHelp && D === last ? clamp((gap - 220) * 0.16, 0, 105) : 0;
      if (D.m === 'tow') { this.tow(st, D, lead, dt); continue; } if (act && inp && D.m === 'run' && D.cd <= 0) this.swipe(st, D, D === A ? B : A);
      const h0 = D.h; srMove(c, D, inp, dt, (what, q) => this.tell(st, D, what, q), st.w); if (inp && D.dir && Math.floor(D.h / 34) !== Math.floor(h0 / 34)) Sfx.play(D.dir > 0 ? 'srGrow' : 'srShrink', clamp(D.h / 500, 0, 1.4)); if (D.grown) { D.grown += dt; if (D.grown < 1) D.h = Math.min(D.max, D.h + 260 * dt); else D.grown = 0; }
      if (live && !st.noHelp && D === last && gap > SR.tow && D.m === 'run') { D.m = 'tow'; D.t = 0; D.tx = D.x; D.ty = D.y; D.a = 0; D.av = 0; Sfx.play('srUp'); FX.word('Balloons!', D.x, D.y - 60, '#ffe7a8', 34); }
    }
    if (live && !st.over) { const f = st.R.filter(D => D.x >= c.len); if (f.length) { const w = f.length === 2 && Math.abs(A.x - B.x) < 0.5 ? -1 : lead.k; if (w >= 0 && !(st.stat.fast[w] && st.stat.fast[w] <= st.rt)) st.stat.fast[w] = st.rt; this.won(st, w); const y = lead.y - 40; for (let i = 0; i < 60; i++) confetti(c.len + 40 - Math.random() * 300, y - 120 - Math.random() * 160); if (c.i === 4) { FX.shards(c.len, y, 40, ['#fff6d8', '#ffe9a8', '#f2d890'], 600); FX.boom(c.len, y, 1.6); } hitStop(0.1); Cam.punch(0.08); matchRoundEnd(w, w < 0 ? 'Toe to toe!' : c.i === 4 ? 'Through the moon!' : 'First through the ribbon!'); } }
    this.feet(st, dt); this.seat(st, dt); this.lens(st, dt);
  },
  // the pole: near, and about as tall, and it lands
  swipe(st, D, O) {
    D.sw = 0.34; D.cd = D.gold ? 1.5 : SR.cd; Sfx.play('srSwipe'); const s = Math.max(srBig(D.h), srBig(O.h)), dx = O.x - D.x, dy = O.y - D.y; D.face = dx >= 0 ? 1 : -1; for (const q of st.c.T) if (q.type === 'fly' && q.t && !q.gone && Math.abs(q.x - D.x) < 230 && Math.abs(q.up + 30 - D.up - 20) < 130) { q.gone = 0.001; q.vy = -500; q.vx = 420; Sfx.play('srWhack'); FX.word('Swat!', q.x, SR.base - q.up - 60, '#fff0c4', 32); FX.hit(q.x, SR.base - q.up, { k: 0.8, col: '#fff0c4' }); }
    if (Math.abs(dx) > SR.reach * s || O.m !== 'run' || O.safe > 0) return; if (Math.abs(dy) > 84 * s) { D.miss = 0.6; return; }
    O.av += (dx >= 0 ? 1 : -1) * (dx >= 0 ? 3 : 2.7); O.v *= 0.62; O.h = Math.max(SR.min, O.h - 50 * s); O.safe = 1.7; O.hurt = 0.6; st.stat.whacks[D.k]++; Sfx.play('srWhack'); FX.hit(O.x - Math.sign(dx) * 18, O.y - 26 * s, { k: 0.9 * s, col: '#fff0c4' }); FX.word(['Whack!', 'Bop!', 'Pow!'][st.stat.whacks[D.k] % 3], O.x, O.y - 70 * s, '#ffe27a', 34 * s); hitStop(0.05); fxShake(0.25); rumble(O.k, 0.6, 0.5, 180);
  },
  tow(st, D, lead, dt) { D.t += dt; const u = clamp(D.t / 1.5, 0, 1), e = u * u * (3 - 2 * u), X = Math.max(D.tx, lead.x - 420), h = Math.max(150, Math.min(D.max, lead.h * 0.8)); D.h = approach(D.h, h, 400 * dt); D.x = D.tx + (X - D.tx) * e; D.y = D.ty + (srG(st.c, X) - h - D.ty) * e - Math.sin(u * 3.1416) * 260; D.up = SR.base - D.y; D.a = Math.sin(D.t * 6) * 0.12; D.max = Math.max(D.max, lead.max); D.v = lead.v; if (u >= 1) { D.m = 'run'; D.a = 0; D.av = 0; D.safe = 1; Sfx.play('srHoop', 0); FX.word('Pop!', D.x, D.y - 90, '#fff0c4', 28); FX.shards(D.x, D.y - 120, 14, ['#a8382e', '#d9ab54', '#3f6f6a', '#7d9450'], 300); } },

  // what happened to a racer: sound, picture, word
  tell(st, D, what, q) {
    const c = st.c, s = srBig(D.h), x = D.x, y = D.y, k = D.k, live = G.match && G.match.phase === 'live', say = (t, col = '#fff0c4', z = 28) => { if (st.said === t && G.clock - st.saidAt < 1.1) return; st.said = t; st.saidAt = G.clock; FX.word(t, x, y - 76 * s, col, z * (0.6 + 0.4 * s)); };
    if (what === 'over') { q.sq = 1; if (q.kind === 'elephant') { if (!q.st) { q.st = 1; Sfx.play('srTrumpet'); } } }
    else if (what === 'trip') { Sfx.play('srTrip'); say(q.kind === 'croc' ? 'Snap!' : q.kind === 'elephant' ? 'Excuse me!' : 'Oops!', '#ffd0a0'); if (q.kind === 'croc') Sfx.play('srSnap'); FX.hit(x + 20 * s, SR.base - Math.min(q.up, D.up) - 6, { k: 0.6 * s, col: '#ffe0b0' }); q.sq = 1; Cam.kick(-5, 0); rumble(k, 0.4, 0.4, 140); D.hurt = 0.4; }
    else if (what === 'lift') { const sea = c.S.water !== undefined; Sfx.play(q.kind === 'croc' ? 'srSnap' : q.kind === 'elephant' ? 'srTrumpet' : sea ? 'srHippo' : 'srTrip'); say('Whoops!', '#d6e8e6'); if (sea) FX.splash(x, SR.base, 1); else FX.dust(x, SR.base - q.up, 0, 9); }
    else if (what === 'bonk') { Sfx.play('srBonk'); say('Bonk!', '#ffd0a0', 32); q.hit = 1; q.sq = 1; FX.hit(x + 16 * s, y - 40 * s, { k: 0.7 * s, col: '#ffe0b0' }); Cam.kick(-6, 0); rumble(k, 0.5, 0.5, 160); D.hurt = 0.6; if (q.kind === 'birds') Sfx.play('hcGoose'); }
    else if (what === 'under') q.sq = 0.6;
    else if (what === 'hoop') { const n = ++st.chain[k]; if (live) st.stat.hoops[k]++; Sfx.play('srHoop', n - 1); if (!q.st) { q.st = 1; q.t = 0; FX.shards(q.x, SR.base - q.up, 22, ['#a8382e', '#fff6e6', PCOL[k]], 420); } FX.ring(q.x, SR.base - q.up, 80 * s, '#ffe27a', 6, 0.35); say(n > 1 ? 'Zoom x' + n : 'Zoom!', '#ffe27a', 30); }
    else if (what === 'warn') { Sfx.play('srWarn'); say(D.a > 0 ? 'Whoa-oa!' : 'Wo-ho-ho!', '#ffd0a0', 26); }
    else if (what === 'phew') { Sfx.play('srPhew'); say('Phew!', '#c8f0a0', 26); if (live) st.stat.saves[k]++; }
    else if (what === 'topple') { Sfx.play('srFall'); say('Timber!', '#ffb0a0', 40); if (live) st.stat.topples[k]++; st.chain[k] = 0; fxShake(0.2); rumble(k, 0.7, 0.6, 300); D.fell = [x, y, Math.sign(D.a)]; }
    else if (what === 'up') { Sfx.play('srUp'); FX.dust(x, SR.base - D.up + D.h, 0, 10); }
    else if (what === 'splash') { Sfx.play('srSplash'); FX.splash(x, SR.base + 6, 1.4); say('Brrr!', '#d6e8e6', 28); }
    else if (what === 'smack') { Sfx.play(q.kind === 'cow' ? 'srMoo' : 'srBonk'); say({ cow: 'Moo!', brolly: 'Poke!', roof: 'Flap!', tub: 'Dong!', pole: 'Ouch!' }[q.kind], '#ffd0a0', 34); FX.hit(x + 16 * s, y - 24, { k: 0.8, col: '#ffe0b0' }); if (q.type === 'fly') { q.gone = 0.001; q.vy = -420; q.vx = 160; } fxShake(0.25); D.hurt = 0.7; rumble(k, 0.6, 0.6, 200); }
    else if (what === 'cake') { q.got |= 1 << k; Sfx.play('srCake'); D.grown = 0.001; FX.word('Grow!', x, y - 120 * s, '#ffc9a0', 54 * s); FX.ring(x, y - 20, 160, '#ffdcae', 10, 0.6); FX.sparks(x, y, 40, '#ffe6b8', null, 0, 560); fxShake(0.3); rumble(k, 0.6, 0.7, 500); }
    else if (what === 'cloud') { say('Can\'t see!', '#e8f0ff', 30); Sfx.play('hcCape'); FX.smoke(x, y - 20, 10, 'rgba(255,255,255,0.8)', 30); }
  },

  // wind, thunder
  weather(st, dt, live, lead) {
    const w = st.w, S = st.c.S; w.t += dt; if (!S.gust) return; const [, every, len] = S.gust; if (live && st.rt > w.next) { w.next = st.rt + every; w.on = 0.001; Sfx.play('srWind'); }
    if (w.on) { w.on += dt; const u = w.on - 0.75; w.gust = u < 0 ? 0 : clamp(Math.min(u / 0.3, (len - u) / 0.4), 0, 1); if (u > len) { w.on = 0; w.gust = 0; } } else w.gust = 0; w.blow = approach(w.blow || 0, w.on ? 1 : 0.25, dt * 1.6);
    if (st.bolt > 0) st.bolt = Math.max(0, st.bolt - dt); if (live && Math.random() < dt * 0.16) { st.bolt = 0.5; st.boltX = Math.random(); Sfx.play('srThunder', 0.6); }
  },
  // everything that moves by itself
  world(st, dt, live, lead) {
    const c = st.c; for (const q of c.T) {
      if (q.sq) q.sq = Math.max(0, q.sq - dt * 2.2); if (q.lift) q.lift = Math.max(0, q.lift - dt); if (q.hit) q.hit = Math.max(0, q.hit - dt); if (q.st) q.t += dt; const near = q.x0 - lead.x;
      if (q.vx && q.type !== 'fly') { if (!q.on && live && near < 1500) q.on = 1; if (q.on) q.x += q.vx * dt; }
      if (q.kind === 'hippo') { const u = (st.w.t * 0.3 + q.ph * 0.31) % 1, a = Math.sin(clamp(u / 0.62, 0, 1) * 3.1416); q.up = -70 + 150 * Math.min(1, a * 1.5); if (Math.abs(q.x - lead.x) < 900 && u < 0.02 && !q.bub) { q.bub = 1; } if (u > 0.5) q.bub = 0; }
      else if (q.kind === 'croc') { const u = (st.w.t * 0.36 + q.ph * 0.37) % 1; q.u = u; const a = u < 0.4 ? Math.sin(u / 0.4 * 3.1416) : 0; const was = q.up; q.up = -90 + 232 * a; if (was < -20 && q.up >= -20 && Cam.see(q.x, SR.base, 200)) { FX.splash(q.x, SR.base + 6, 1.2); Sfx.play('srSplash', 0.5); } if (a > 0.96 && Cam.see(q.x, SR.base, 100) && !q.sn) { q.sn = 1; Sfx.play('srSnap', 0.7); } if (a === 0) q.sn = 0; }
      else if (q.type === 'fly') { if (!q.t && live && near < 520) { q.t = 0.001; q.x = lead.x + Math.max(760, near + 760); q.y0 = 0; if (q.kind === 'cow') Sfx.play('srMoo'); } if (q.t && !q.st) { q.t += dt; if (q.gone) { q.gone += dt; q.vy += 700 * dt; q.x += q.vx * dt; q.dy = (q.dy || 0) + q.vy * dt; } else q.x -= 430 * dt; q.spin = (q.spin || 0) + dt * (q.gone ? 9 : 2); } }
      else if (q.type === 'pole') { if (!q.t && live && near < 470) { q.t = 0.001; st.bolt = 0.5; st.boltAt = q; Sfx.play('srThunder', 1); Sfx.play('srCrack'); FX.word('Look out!', q.x - 60, SR.base - 430, '#ffe7a8', 40); } if (q.t && q.t < 1) { q.t += dt / 1.25; if (q.t >= 1) { Sfx.play('srCrash'); fxShake(0.6); Cam.kick(0, 10); for (let i = 0; i < 5; i++) FX.smoke(q.x - 60 - i * 64, SR.base - 8, 5, 'rgba(200,190,180,0.7)', 18); c.T.push({ id: 900 + q.id, type: 'block', kind: 'log', x: q.x - 165, x0: q.x - 165, w: 330, up: 62, t: 0, v: 0 }); q.type = 'done'; } } }
      if (q.kind === 'hoop' && !q.st) q.sway = Math.sin(st.w.t * 1.6 + q.id) * 4;
    }
    if (live && !st.over && c.S.water !== undefined) for (const D of st.R) if (D.sea && D.v > 80 && Math.random() < dt * 10) FX.splash(D.x + 20, SR.base + 6, 0.25);
  },

  // the feet: one stands, the other swings over to the next spot; on whatever is there
  feet(st, dt) {
    const c = st.c; for (const D of st.R) {
      const s = srBig(D.h), L = 58 + D.h * 0.44, F = D.F || (D.F = [{ x: D.x, y: 0 }, { x: D.x, y: 0 }]), on = X => { let y = srG(c, X); for (const t of c.T) if (t.type === 'block' && t.up > -30 && X > t.x - t.w / 2 && X < t.x + t.w / 2 && D.over.has(t.id)) { const g = srG(c, t.x), T = SR_TOP[t.kind === 'float' && t.v ? 'cake' : t.kind]; y = Math.min(y, g - (t.up + g - SR.base) * (T ? T((X - t.x) / t.w * 2) : 1)); } return y; };
      if (D.m === 'fall' || D.m === 'tow') { for (let i = 0; i < 2; i++) { const a = D.a + (i ? 0.16 : -0.1), l = D.h; F[i].x += (D.x - Math.sin(a) * l * (D.m === 'tow' ? 0.3 : 0.2) + (i ? 16 : -16) - F[i].x) * Math.min(1, dt * 8); F[i].y += ((D.m === 'tow' ? D.y + l : srG(c, F[i].x)) - F[i].y) * Math.min(1, dt * 12); F[i].lift = 0; } continue; }
      if (D.v < 12 && D.m === 'run') { for (let i = 0; i < 2; i++) { const f = F[i]; f.x += (D.x + (i ? 15 : -15) - f.x) * Math.min(1, dt * 9 || 1); f.px = f.x; f.sw = 0; f.lift = Math.max(0, (f.lift || 0) - 300 * dt); f.y = on(f.x); } continue; }
      for (let i = 0; i < 2; i++) { const ph = (((D.step + i) % 2) + 2) % 2, f = F[i]; if (ph < 1) { if (f.sw) { f.sw = 0; f.px = f.x; f.y = on(f.x); if (D.v > 60 && G.match && G.match.phase === 'live' && Cam.see(D.x, D.y, 300)) { Sfx.play('srClomp', clamp(D.h / 500, 0, 1.2)); if (D.sea) FX.splash(f.x, SR.base + 6, 0.35); else FX.dust(f.x, f.y, 0, 2); } } f.x = f.px === undefined ? D.x + (i ? 14 : -14) : f.px; if (Math.abs(f.x - D.x) > L * 0.9) f.px = f.x = D.x + Math.sign(f.x - D.x) * L * 0.9; f.y = on(f.x); f.lift = 0; } else { const u = ph - 1, e = u * u * (3 - 2 * u); if (!f.sw) { f.sw = 1; f.x0 = f.x; } const tx = D.x + L * (0.5 * (1 - u) + 0.5) * (D.v > 30 ? 1 : 0.2); f.x = f.x0 + (tx - f.x0) * e; f.lift = Math.sin(u * 3.1416) * (26 + D.h * 0.2) * s; f.y = on(f.x); } }
    }
  },
  // the engine's own bodies follow (for the camera, prompts, the computer)
  seat(st) { for (const p of G.players) { const D = st.R[p.id]; p.alive = true; p.hide = true; p.x = D.x - p.w / 2 + (st.front === p.id ? -28 : 28); p.y = D.y - SR.body * srBig(D.h) - 4; p.vx = D.v; p.vy = 0; p.grounded = true; p.face = 1; p.stun = 0; p.rot = 0; } },
  // both of them, from the road up to the tallest head, and what is ahead of the first (before the start they stand further
  // left in the picture, beside the round card and the GO!)
  lens(st, dt, snap) {
    const c = st.c, [A, B] = st.R, lead = A.x >= B.x ? A : B, last = lead === A ? B : A, k = clamp((lead.max - 360) / 500, 0, 1), end = c.len - lead.x; let x0 = Math.max(last.x, lead.x - SR.tow) - 190 - k * 80, x1 = lead.x + 470 + lead.v * 0.26 + k * 300; const top = Math.max(A.up + SR.body * srBig(A.h), B.up + SR.body * srBig(B.h), 330 + k * 250); st.top = st.top === undefined || snap ? top : st.top + (Math.max(top, 0) - st.top) * Math.min(1, dt * (top > st.top ? 4 : 0.9)); let deep = 0; if (c.S.water !== undefined) for (let d = -300; d < 760; d += 90) deep = Math.max(deep, srG(c, lead.x + d) - SR.base); st.deep = st.deep === undefined || snap ? deep : st.deep + (deep - st.deep) * Math.min(1, dt * 1.6); const low = SR.base + (c.S.water === undefined ? 74 : 46) + (c.S.water !== undefined ? Math.max(0, st.deep) : 0) + k * 30 + (srRope(c, lead.x) ? 60 : 0), g = Math.max(0, srG(c, lead.x) - SR.base);
    if (end < 500) x1 = Math.max(x1 - (500 - Math.max(-300, end)) * 0.4, c.len + 260); let w = x1 - x0, h = low + (c.S.water !== undefined ? 0 : g) - (SR.base - st.top - 98 - k * 50), y1 = low + (c.S.water !== undefined ? 0 : g); if (w < h * W / H) { x1 += (h * W / H - w) * 0.62; x0 = x1 - h * W / H; w = x1 - x0; } { const u = st.hush = snap ? 1 : approach(st.hush, st.go ? 0 : 1, dt * 0.7), d = 0.15 * w * u * u * (3 - 2 * u); x0 += d; x1 += d; } h = w * H / W; if (w > 1920) { w = 1920; x0 = Math.min(x0, x1 - w); h = 1080; } Cam.shot = { x: x0, y: y1 - h, w, h, t: 1 };
  },
  stats() { const s = G.mst.stat, f = s.fast, out = [{ label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() }, { label: 'Paper hoops', values: s.hoops.slice() }, { label: 'Topples', values: s.topples.slice() }, { label: 'Saved at the last moment', values: s.saves.slice() }, { label: 'Whacks', values: s.whacks.slice() }]; if (f[0] || f[1]) { const w = !f[1] || (f[0] && f[0] <= f[1]) ? 0 : 1; out.push('Fastest race: ' + NAMES[w] + ', ' + f[w].toFixed(1) + ' s'); } return out; },
  hud() {
    const st = G.mst, c = st.c; if (!c) return; const w = 330, x0 = W / 2 - w / 2, y = H - 20; ctx.fillStyle = 'rgba(28,24,32,0.62)'; rrOn(ctx, x0 - 14, y - 11, w + 28, 22, 11); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; rrOn(ctx, x0, y - 2, w, 4, 2); ctx.fill(); this.icon(ctx, c.i === 4 ? 'moon' : 'flag', x0 + w, y);
    for (const D of [st.R[1 - st.front], st.R[st.front]]) { const u = clamp((D.x - SR.x0) / (c.len - SR.x0), 0, 1), X = x0 + u * w; ctx.fillStyle = '#1c1820'; circle(X, y, 8.6); ctx.fill(); ctx.fillStyle = PCOL[D.k]; circle(X, y, 6.8); ctx.fill(); }
    for (const D of st.R) { const X = D.k ? W - 26 : 26, Y = H - 24, u = 1 - D.cd / (D.gold ? 1.5 : SR.cd); ctx.fillStyle = 'rgba(28,24,32,0.62)'; circle(X, Y, 17); ctx.fill(); ctx.strokeStyle = u >= 1 ? (D.gold ? '#ffd447' : PCOL[D.k]) : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, 15, -1.5708, -1.5708 + Math.max(0.01, u) * 6.2832); ctx.stroke(); ctx.save(); ctx.translate(X, Y); ctx.rotate(-0.7); ctx.globalAlpha = u >= 1 ? 1 : 0.45; ctx.fillStyle = '#fff0d4'; rrOn(ctx, -10, -1.8, 20, 3.6, 1.8); ctx.fill(); ctx.fillStyle = PCOL[D.k]; circle(-10, 0, 3.8); ctx.fill(); circle(10, 0, 3.8); ctx.fill(); ctx.restore(); }
    if (this.windSign) this.windSign(st, G.clock); if (G.mode !== 'play' || !G.match || G.match.phase !== 'live' || st.over) return; const once = (key, n, f) => { if ((st.told[key] || 0) < n) { st.told[key] = (st.told[key] || 0) + 1; f(); } }; for (const D of st.R) { if (D.m !== 'run' || typeof cpuOn === 'function' && cpuOn(D.k)) continue; if (Math.abs(D.a) > SR.tip * 0.85) { HUD.prompt(D.k, D.a > 0 ? 'left' : 'right', 'Lean back!'.replace('back', D.a > 0 ? 'back' : 'in')); continue; } if (st.n > 2) continue; const q = srNeed(c, D, 420, 0.9); if (q.hi < D.h - 12) once('dn' + D.k, 420, () => HUD.prompt(D.k, 'down', 'Shrink!')); else if (q.lo > D.h + 6) once('up' + D.k, 420, () => HUD.prompt(D.k, 'jump', 'Grow!')); }
  },
  test: { SR, stage: srStage, move: srMove, need: srNeed, G: srG, racer: srRacer },
};
const SR_DEF = Object.assign({
  name: 'Stilt Race', world: 25, kind: 'versus', mode: 'stiltrace', ownStep: true, big: true, tagLift: 26, recordName: 'Stilt Race 2', drawn: true,
  cam: { zoom: 1.05, min: 0.5, look: 0, pad: [190, 120], y: 0.5, leash: false }, theme: { terrain: 'w26verge', scene: 'w26parade', sun: 'rgba(255,240,200,0)' }, scenes: SR_STAGES.map(S => S.scene),
  match: { bestOf: 5, roundTime: SR.roundTime }, act: { label: 'whack' },
  legend: { pip: '<kbd>W</kbd> grow <kbd>S</kbd> shrink <kbd>A</kbd><kbd>D</kbd> lean', bo: '<kbd>↑</kbd> grow <kbd>↓</kbd> shrink <kbd>←</kbd><kbd>→</kbd> lean', pad: '▲ grows, ▼ shrinks, ◀ ▶ lean,' },
  tip: 'Tall stilts are fast, short ones fit under things. Lean ▶ for speed, and lean the other way to save a fall!', switches: {}, signs: [],
}, Land.make(SR.cols, SR.rows, m => { m.put(13, 68, '1'); m.put(16, 68, '2'); }));
