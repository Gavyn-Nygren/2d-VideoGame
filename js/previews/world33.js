/* Pip & Bo - Level previews for World 33 Storm Chasers. Helpers are prefixed pw33. Each level's preview sits between
   its own BEGIN/END lines. All four levels are hand-drawn, so everything here is their own drawing (js/levels/world33/):
   the camera is lent to the card for a moment, and the pieces of the real way are put in front of it. */
'use strict';

// Draws in a level's own pixels: (x, y) is the upper left corner of the card, z the zoom as a level's camera has it.
// fn(pic) - pic(key, box, paint, X, Y) shows a painting that is made once, its origin at (X, Y)
const pw33World = (v, x, y, z, fn) => {
  const c = v.ctx, k = z / 3, cam = Object.assign({}, Cam), lamp = Lumen.lamp; Object.assign(Cam, { on: true, x, y, z, roll: 0 }); Lumen.lamp = () => {}; c.save(); c.scale(k, k); c.translate(-x, -y);
  try { v.game(() => fn((key, box, paint, X, Y) => { c.save(); c.translate(X, Y); c.scale(1 / k, 1 / k); v.pic(key, box, paint, 0, 0, k); c.restore(); })); } finally { c.restore(); Lumen.lamp = lamp; Object.assign(Cam, cam); }
};
// painted land (js/slope.js), 360 px at a time, from a to b
const pw33Land = (pic, q, a, b, deep) => {
  for (let i = Math.floor(a / 360); i * 360 < b; i++) { const X = i * 360; if (X + 360 < q.x0 || X > q.x1) continue; let lo = 1e9, hi = -1e9; for (let x = X; x <= X + 360; x += 8) { const y = q.f(clamp(x, q.x0, q.x1)); lo = Math.min(lo, y); hi = Math.max(hi, y); } lo = Math.floor(lo - 46); hi = Math.ceil(hi + deep); pic(q.id + '|' + i, [0, lo, 361, hi], c => { const r = Quill.raw(c); r.translate(-X, 0); Slope.paint(r, q, X - 24, X + 384, lo, hi); }, X, 0); }
};
const pw33Rain = (v, t, col = 'rgba(214,226,232,0.42)', n = 40) => { const L = []; for (let i = 0; i < n; i++) { const x = ((v.rand(i) * 380 - t * 120 * (1 + i % 3 * 0.3)) % 380 + 380) % 380 - 20, y = (v.rand(i + 9) * 210 + t * 330) % 210 - 15; L.push([x, y, x - 3, y + 9 + i % 3 * 2]); } v.game(() => FLOOD.lines(L, 0.7, col, { wob: 0, a: 0.4, b: 0.2 })); };
// The cut from the end of a loop to its beginning hides behind heads of dust, spray or snow: u 0 .. 1 .. (1 = all of the card)
const pw33Wipe = (v, u, K, col) => { if (u <= 0) return; const c = v.ctx; c.fillStyle = rgbaOf(col, clamp(u * 1.7 - 0.6, 0, 1)); c.fillRect(0, 0, v.W, v.H); v.game(() => { for (let i = 0; i < 28; i++) { const s = clamp(u * 1.9 - (i * 7 % 28) / 40, 0, 1); if (s > 0) GALE.put(GALE.puff(i % 5, K), (i % 7) * 52 + (i % 2) * 20 - 6, 52 + Math.floor(i / 7) * 46 + (i * 5 % 3) * 5, 1.15 * s, 0, (i & 1 ? 1.15 : -1.15) * s); } }); };
// a star of ink where something is hit
const pw33Hit = (x, y, u, r = 60) => { if (u <= 0 || u >= 1) return; const L = [], k = 1 - (1 - u) ** 2; for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, e = i & 1 ? 0.7 : 1; L.push([x + Math.cos(a) * r * k * 0.55, y + Math.sin(a) * r * k * 0.55, x + Math.cos(a) * r * (0.5 + k * 0.7) * e, y + Math.sin(a) * r * (0.5 + k * 0.7) * e]); } FLOOD.lines(L, 7 * (1 - u) + 1.5, '#3a2024', { wob: 0, a: 0.2, b: 0.8 }); FLOOD.lines(L, 4.6 * (1 - u) + 0.6, '#ffe9a8', { wob: 0, a: 0.2, b: 0.8 }); };

// On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still
// and shows its last whole picture (first of all a little twister on a dark sky), never two heroes in the air without their bus.
// (The same as pw37Whole of World 37.)
const pw33Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now();
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw33 && v.pw33.name === name ? v.pw33 : (v.pw33 = { name, lag: mod(t - spec.still), at: -1, last: null, from: now, tries: 0 });
    if (h.at >= 0) h.lag = mod(t - h.at);   // (the clock stood still at h.at. It starts with the card's best moment, not with the splash at the seam of the loop)
    // (every waiting card has its turn in each frame, a longer one each time: where drawing alone takes these 5 ms, nothing would ever be painted.
    // But when one large picture has used up the frame, the other waiting cards leave theirs for the next, as in World 39)
    const waits = h.at >= 0 || !h.last && !h.done, full = waits && now > PV.until + 60; if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
    const u = v.t = mod(t - h.lag), was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; }   // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else {
      const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#1c2630'); g.addColorStop(1, '#46545c'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      c.strokeStyle = '#c6d0cc'; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const r = 24 - i * 3.1, a = now / 170 - i * 0.7; c.lineWidth = 3.2 - i * 0.25; c.beginPath(); c.ellipse(v.W / 2 + Math.sin(now / 420 + i * 0.7) * i * 0.8, v.H / 2 - 26 + i * 9, r, r * 0.26, 0, a, a + 4.6); c.stroke(); }
    }
    c.restore();
  } }));
};

// ----- BEGIN 33-1 Tornado Alley Run -----
// The real road past the farm, with the tornado right behind the bus: a car batted away, the hop over the broken road, a
// cow caught in passing. Then the turbo is not enough: up they go, and out over the clouds.
{
  const V = 430, B0 = 6010, Z = 1.12, W0 = 960 / Z, GAP = [6900, 7130], UP = 4.7;
  let lands = null, side = null; const bus = t => B0 + t * V, mid = x => (AL.land(x - 260) + AL.land(x) + AL.land(x + 260)) / 3;
  pw33Whole('Tornado Alley Run', {
    blurb: 'Drive the storm bus, bat the wreckage away and rescue everyone who falls from the sky, with a tornado on your bumper.',
    loop: 7, still: 1.5,
    draw(v, t) {
      const c = v.ctx, up = t > UP, M = MODES[v.level.mode]; ALLEY.scenes();
      const ride = (x, y, rot, o = {}) => {
        ALLEY.bus(x, y, { rot, t, spin: t * 14, wind: 16, up: o.up || 0, drop: o.air ? 5 : 0, turbo: o.turbo || 0, ready: true, saved: ['pig', 'hen', 'sheep', 'dog'].concat(t > 3.15 ? ['cow'] : []), hero: v.hero, pip: { mood: up ? 'joy' : o.air ? 'wow' : 'fierce', hands: [[12, -14], [14, -19]], vx: 0, air: false, shadow: false } });
        const A = o.sw == null ? -0.5 : o.sw, on = o.sw != null; c.save(); c.translate(x, y); c.rotate(rot); const by = -AL.roof + (o.up || 0) - (o.bo || 0), bat = () => { c.save(); c.translate(-40 + (on ? Math.sin(A) * 12 : 15), by - 19); c.rotate(A); ALLEY.put('bat', 0, 0, { s: 1.24 }); c.restore(); };
        if (!up && !on) bat(); v.hero(1, -40, by, { s: 1.42, face: 1, vx: 0, air: !!o.bo, shadow: false, mood: up ? 'joy' : on ? 'fierce' : 'happy', pose: up ? 'cheer' : '', hands: up ? null : on ? [[Math.sin(A) * 9, -14 - Math.cos(A) * 6], [Math.sin(A) * 13, -15 - Math.cos(A) * 9]] : [[8, -10], [11, -14]] }); if (on) bat(); c.restore();
      };
      if (!up) {
        const b = bus(t), x0 = b - 420, y0 = mid(b) - 356; v.scene('w33farm', x0 * 0.3, { y: -6 });
        pw33World(v, x0, y0, Z, pic => {
          if (!lands) lands = [[4900, GAP[0]], [GAP[1], 8640]].map(([p, q]) => Slope.make({ f: x => AL.land(x), x0: p, x1: q, look: ALLEY.LOOK.farm.land, depth: 170, deco: ALLEY.road(p, q, 'farm'), id: 'road' + p })); if (!side) side = M.dress().filter(q => q.x > 5200 && q.x < 8900 && TAG.K[q.k]);
          M.water({}); for (const q of lands) pw33Land(pic, q, Math.max(q.x0, x0 - 20), Math.min(q.x1, x0 + W0 + 20), 170); M.banks({}, Cam.view());
          const tx = b - 440 + 26 * Math.sin(t * 1.4) + v.seg(t, 3.9, UP) ** 2 * 330; for (const q of side) if (q.x > tx + 130 && q.x < x0 + W0 + 200) TAG.draw(q.k, q.x, AL.land(q.x) + q.dy, { s: q.s, v: q.v % (TAG.K[q.k].v || 1), rot: Math.max(0, 1 - (q.x - tx - 130) / 260) * (Math.sin(t * 34 + q.x) * 0.05 - 0.08) });
          for (const [X, k] of [[6500, 'gap']]) if (X > tx + 60) ALLEY.put('sign-' + k, X, AL.land(X) - 3, { s: 1.12, rot: Math.sin(t * 6) * 0.03 });
          M.tornado({ part: 0, b: { x: 9000 }, t: 9, tx, land: [], die: 0 }, t);
          for (let i = 0; i < 5; i++) { const u = i / 4, X = 6780 + 470 * u, Y = AL.land(X) - 46 - Math.sin(u * Math.PI) * 120; if (X > b + 60) { c.save(); c.translate(X, Y + Math.sin(t * 2.6 + X) * 4); c.scale(1.35, 1.35); PICKUP_ART.sonde(c, t + X); c.restore(); } }
          // the bus: the hop, the turbo at the end, then off the ground
          const h = v.seg(b, GAP[0] - 120, GAP[1] + 120), air = h > 0 && h < 1, lift = v.seg(t, 4.2, UP) ** 2, y = AL.road(b) - (air ? Math.sin(h * Math.PI) * 92 : 0) - lift * 330, swing = at => { const u = v.seg(t, at, at + 0.3); return u > 0 && u < 1 ? -2.5 + (1 - (1 - u) ** 3) * 4.5 : null; };
          if (!air && !lift) { const K = GALE.dust(M.TOR.farm.dust); for (const [d, m] of [[-104, 1], [66, 0.55]]) for (let i = 0; i < 6; i++) { const u = (t * 2.1 + i / 6 + d) % 1, X = b + d - u * 140; c.globalAlpha = 0.8 * (1 - u); GALE.put(GALE.puff(i % 5, K), X, AL.road(X) + 3, (0.12 + u * 0.4) * m); } c.globalAlpha = 1; }
          ride(b, y, air ? -0.16 + h * 0.3 : Math.atan2(AL.land(b + 90) - AL.land(b - 90), 180) - lift * 0.5, { air: air || lift > 0, sw: swing(0.75) ?? swing(3.55), bo: Math.sin(v.seg(t, 2.7, 3.3) * Math.PI) * 62, turbo: v.seg(t, 3.7, 3.9) * (1 - lift), up: v.hop(v.seg(b, GAP[1] + 120, GAP[1] + 250), -5) });
          // a car comes at them and goes back faster, and so does a crate later on; the cow floats down under a brolly
          const thrown = (k, at, w, s) => { const a = v.seg(t, at - 0.75, at), e = v.seg(t, at, at + 0.8), HX = b - 14, HY = AL.land(b) - 170; if (a <= 0 || e >= 1) return; TAG.draw(k, e > 0 ? HX + e * 560 : v.lerp(x0 - 60, HX, a), e > 0 ? HY - e * 260 + e * e * 90 : v.lerp(y0 + 20, HY, a) - Math.sin(a * 3.14) * 40, { s, rot: e > 0 ? e * 14 : -a * 4, v: w }); pw33Hit(HX + 10, HY + 10, e * 2.6, 66); };
          thrown('car', 0.88, 1, 0.8); thrown('crate', 3.68, 0, 1.2);
          const f = v.seg(t, 1.75, 3); if (f > 0 && f < 1) { const X = v.lerp(b + 160, b - 70, f) + Math.sin(t * 4) * 14, Y = v.lerp(y0 - 60, AL.land(b) - 160, f); c.save(); c.translate(X, Y); c.rotate(Math.sin(t * 4) * 0.16); ALLEY.put('brolly', 0, -46, { s: 1.5 }); TAG.draw('cow', 0, 26, { s: 0.62, air: true }); c.restore(); }
        }); pw33Rain(v, t);
      } else {
        const u = v.seg(t, UP, 7), at = k => [v.lerp(-170, 1120, k), 392 - Math.sin(k * 2.9) * 190], [x, y] = at(u), [x2, y2] = at(u + 0.02); v.scene('w33above', t * 20, { y: 0 });
        pw33World(v, 0, 0, 1, () => {
          M.hole({ sky: { t: (t - UP) * 0.6 } }, t); for (const [k, X, Y, s, w] of [['house', 760, 110, 0.7, 0], ['cow', 170, 150, 0.8, 0], ['bath', 420, 76, 0.8, 0], ['car', 880, 300, 0.7, 0], ['sheep', 640, 330, 0.8, 0]]) TAG.draw(k, X - (t - UP) * 16, Y + Math.sin(t * 2 + X) * 6, { s, rot: Math.sin(t * 0.9 + X) * 0.5, v: w, air: true });
          for (let i = 0; i < 9; i++) { const k = 0.2 + i * 0.085, [X, Y] = at(k); if (k > u + 0.1) { c.save(); c.translate(X, Y - 66 + Math.sin(t * 3 + i) * 3); c.scale(1.35, 1.35); PICKUP_ART.sonde(c, t + i); c.restore(); } } ride(x, y, Math.atan2(y2 - y, x2 - x) * 0.7, { air: true });
        });
      }
      pw33Wipe(v, Math.max(v.seg(t, 4.35, UP) * (1 - v.seg(t, UP, 5.1)), v.seg(t, 6.72, 7), 1 - v.seg(t, 0, 0.35)), GALE.dust('#e2c4bc'), '#ecd8c4');
      if (t > 0.9 && t < 1.7) v.label('Home run!', 214, 40 - v.seg(t, 0.9, 1.7) * 8, 13, '#ffd86a'); if (t > 3.0 && t < 3.7) v.heart(140, 58 - v.seg(t, 3, 3.7) * 14, 6, '#e8708a');
    },
  });
}
// ----- END 33-1 Tornado Alley Run -----

// ----- BEGIN 33-2 Flash Flood Climb -----
// The Dry Wash: the two of them run up the canyon with a wall of water behind them that carries their own bus along. They
// hop over the steps in the rock, Bo kicks the road block to pieces, and at the end the wave has the whole card.
{
  const V = 285, Z = 1.4, W0 = 960 / Z, STEPS = [[330, 470], [1180, 1330]], GATE = 1000, F = x => 700 - STEPS.reduce((a, [p, q]) => a + 36 * clamp((x - p) / 9, 0, 1) * clamp((q - x) / 9, 0, 1), 0); let land = null;
  pw33Whole('Flash Flood Climb', {
    blurb: 'A wall of water is coming down the canyon! Hook, kick, climb and ride it all the way up to the dam.',
    loop: 6, still: 1.7,
    draw(v, t) {
      const c = v.ctx, x0 = t * V, y0 = 396; FLOOD.scenes(); if (!TERRAINS.canyon) FF.rock(); v.scene('w33canyon', x0 * 0.32, { y: -10 });
      pw33World(v, x0, y0, Z, pic => {
        if (!land) land = Slope.make({ f: F, x0: -900, x1: 4000, look: 'canyon', depth: 150, id: 'wash' }); const see = x => x > x0 - 120 && x < x0 + W0 + 120, put = (k, x) => { if (see(x)) FLOOD.put(k, x, F(x) + 1); };
        for (const [x, k] of [[60, 'cactus1705'], [420, 'cactus1204'], [820, 'cactus1807'], [1460, 'cactus1503'], [1900, 'cactus1309'], [2360, 'cactus1705'], [250, 'stones447'], [1620, 'stones409'], [2140, 'stones447']]) put(k, x); pw33Land(pic, land, x0 - 20, x0 + W0 + 20, 150);
        for (const [x, k] of [[150, 'agave262'], [560, 'agave284'], [900, 'agave225'], [1260, 'agave267'], [1530, 'agave246'], [2010, 'agave284'], [2260, 'agave262'], [700, 'shrub10'], [1090, 'shrub21'], [1720, 'shrub00'], [2450, 'shrub11'], [640, 'signWASH'], [1800, 'signWET?'], [210, 'barrel']]) put(k, x);
        const hop = x => STEPS.reduce((a, [p, q]) => a + v.hop(v.seg(x, p - 92, p + 40), 62) * 1, 0), bo = x0 + 448, pip = x0 + 360, d = GATE - bo, kick = d > 2 && d < 96, y = x => { const h = hop(x); return (h < -1 ? Math.min(F(x - 1), 700 + h) : F(x)) + (h < -1 ? 0 : -Math.abs(Math.sin(x * 0.03)) * 5); };
        // the road block, and what is left of it
        if (d > 34) put('gate', GATE); else if (d > -330) { const u = (34 - d) / 364; for (let i = 0; i < 12; i++) { const X = GATE + (i % 4 - 1) * 26 + u * (120 + (i * 53) % 190), Y = F(GATE) - 30 - (i % 5) * 26 - Math.sin(u * 2.4) * (60 + (i * 31) % 90) + u * u * 190; if (Y < 708) GALE.put(GALE.scrap(i % 3 ? 3 : 2), X, Y, 1.5, u * (9 + i % 4) + i); } pw33Hit(GATE - 6, F(GATE) - 66, u * 4, 70); }
        v.hero(0, pip, y(pip), { s: 1.12, face: 1, vx: 300, mood: t > 4.6 ? 'scared' : 'wow' }); v.hero(1, bo, y(bo), { s: 1.12, face: 1, vx: 300, mood: kick ? 'fierce' : 'wow' }); if (kick) FLOOD.put('boot', bo + 26 + 16 * Math.sin((96 - d) / 94 * 3.14), y(bo) - 22, { rot: -0.5 });
        // the flood: what it carries, its body, and the wall of water that breaks in front
        const K = FLOOD.K, X = x0 + 196 + Math.sin(t * 2.1) * 12 + v.seg(t, 5.2, 6) ** 2 * 760, top = x => 700 - 118 - Math.min(26, (X - x) * 0.05) + FLOOD.wave(x, t);
        ALLEY.bus(X - 236, top(X - 236) + 34 + Math.sin(t * 4) * 7, { rot: -0.1 + Math.sin(t * 2.1) * 0.16, spin: t * 5, hurt: 2, t }); for (const [k, e] of [['f-goat', 470], ['f-crate', 118], ['f-log', 620]]) if (X - e > x0 - 90) FLOOD.put(k, X - e, top(X - e) - 4 + Math.sin(t * 4 + e) * 6, { rot: Math.sin(t * 2.4 + e) * 0.2 });
        GALE.water(X - 1500, X - 60, top, 702, t, K, { flow: 150, foam: 27, size: 11 }); FLOOD.breaker(X, 704, 208, t);
      }); pw33Rain(v, t); pw33Wipe(v, Math.max(v.seg(t, 5.55, 6), 1 - v.seg(t, 0, 0.4)), GALE.dust('#e9f4ee'), '#dfeae2');
      if (t > 1.75 && t < 2.4) v.label('Kick!', 214, 52 - v.seg(t, 1.75, 2.4) * 8, 13, '#9ad0ff');
    },
  });
}
// ----- END 33-2 Flash Flood Climb -----

// ----- BEGIN 33-3 Blizzard Whiteout -----
// The real sled run, in front of the avalanche with the yeti riding on it: Bo's pick through the barrier of ice, Pip's flare
// through the frozen curtain, and the leap over a crack.
{
  const V = 430, D0 = 5640, Z = 1.22, W0 = 960 / Z, SX = 350, BAR = 6300, CUR = 7000, GAP = [7600, 7720]; let run = null, way = null;
  pw33Whole('Blizzard Whiteout', {
    blurb: 'Roped together through a blizzard: light the way, break the ice, outrun an avalanche on a sled.',
    loop: 6, still: 4.8,
    draw(v, t) {
      const c = v.ctx, X0 = BZ.x0, d = D0 + t * V, at = q => BZ.at(q), h = v.seg(d, GAP[0] - 60, GAP[1] + 90), hop = Math.sin(h * Math.PI) * 96, y = at(d) - hop, x0 = X0 + d - SX, y0 = at(d) - 312; BLIZ.scenes(); v.scene('w33peaks', d * 0.3, { y: 0 });
      pw33World(v, x0, y0, Z, pic => {
        if (!TERRAINS.peak) BLIZ.rock(); if (!run) run = BLIZ.run({}).land; if (!way) { way = []; const K = ['pine2303', 'pine1906', 'pine17011', 'pine2604', 'pine15044', 'pine22016', 'pine12046', 'pine18014']; for (let q = 5100, i = 0; q < 9300; q += 96 + (i * 47) % 90, i++) if (![BAR, CUR].some(e => Math.abs(q - e) < 120) && !(q > GAP[0] - 70 && q < GAP[1] + 70)) way.push([q, i % 5 === 4 ? ['rock444', 'rock603', 'bush44'][i % 3] : K[i % 8]]); }
        for (const [q, k] of way) if (X0 + q > x0 - 150 && X0 + q < x0 + W0 + 150) BLIZ.put(k, X0 + q, at(q) + 5); pw33Land(pic, run, x0 - 20, x0 + W0 + 20, 260);
        const see = q => X0 + q > x0 - 160 && X0 + q < x0 + W0 + 160, broken = v.seg(d, BAR - 74, BAR + 230), melted = v.seg(d, CUR - 250, CUR - 60);
        if (see(BAR) && !broken) BLIZ.put('bar', X0 + BAR, at(BAR) + 4, { rot: 0.13 }); else if (broken < 1) { for (let i = 0; i < 11; i++) BLIZ.put(i & 1 ? 'clod' + i % 3 : 'lump', X0 + BAR + broken * (90 + (i * 71) % 260) + (i % 3 - 1) * 24, at(BAR) - 30 - (i % 4) * 14 - Math.sin(broken * 2.8) * (50 + (i * 37) % 90) + broken * broken * 150, { s: 0.5 + i % 3 * 0.2, rot: broken * 8 + i }); pw33Hit(X0 + BAR - 6, at(BAR) - 40, broken * 3, 74); }
        if (see(CUR)) { BLIZ.put('arch', X0 + CUR, at(CUR) + 4); if (melted < 1) { c.save(); c.globalAlpha = 1 - melted; BLIZ.put('cur78x172', X0 + CUR, at(CUR) - 172, { sy: 1 - melted * 0.55 }); c.restore(); if (melted > 0) { const K = GALE.dust('#ffffff'); for (let i = 0; i < 6; i++) GALE.put(GALE.puff(i % 5, K), X0 + CUR + (i % 3 - 1) * 34, at(CUR) - 40 - melted * 90 - (i % 2) * 34, 0.7 * Math.sin(melted * 3.1), 0); } } }
        if (see(GAP[0])) BLIZ.put('hop0', X0 + GAP[0] - 300, at(GAP[0] - 300) + 3);
        // the sled and the two on it; the flare that flies ahead
        const a = Math.atan2(at(d + 50) - at(d - 50), 100) + (h > 0 && h < 1 ? -0.3 + h * 0.34 : 0), sw = v.seg(d, BAR - 170, BAR - 60), on = sw > 0 && sw < 1; c.save(); c.translate(X0 + d, y); c.rotate(a);
        v.hero(0, -16, -15, { s: 1.12, face: 1, pose: 'sit', vx: 0, air: false, shadow: false, mood: h > 0 && h < 1 ? 'joy' : t > 5.2 ? 'scared' : 'happy' }); v.hero(1, 22, -15, { s: 1.12, face: 1, pose: 'sit', vx: 0, air: false, shadow: false, mood: on ? 'fierce' : h > 0 && h < 1 ? 'joy' : 'happy', hands: [[9, -14], [13, -16]] }); BLIZ.put('pick', 38, -36, { rot: on ? -1.2 + sw * 3 : -0.5, s: 1.2 }); BLIZ.put('sled', 0, 1); BLIZ.put('sledlamp', 62, -30, { rot: Math.sin(t * 5) * 0.08 || 0.0001 }); c.restore();
        const f = v.seg(d, CUR - 480, CUR - 240); if (f > 0 && f < 1) { const X = v.lerp(X0 + d, X0 + CUR, f), Y = v.lerp(y - 50, at(CUR) - 110, f) - Math.sin(f * 3.14) * 46; BLIZ.put('flare', X, Y, { rot: 1.2 }); BLIZ.flame(X + 10, Y - 2, 0.8, t); }
        // what is right behind them
        const foot = x => at(x - X0), A = X0 + d - 222 + Math.sin(t * 2.1) * 12; BLIZ.avalanche(A, foot, 142, t, () => { const X = A - 44 + Math.sin(t * 1.3) * 8, Y = foot(X) - 124 + Math.sin(t * 4.2) * 7, r = 0.16 + Math.sin(t * 2.6) * 0.09; BLIZ.yeti(X, Y, { s: 0.4, hand: [[-168, -196 + Math.sin(t * 5) * 22], [170, -208 + Math.cos(t * 5) * 22]], look: 1, jaw: 0.5 + 0.4 * Math.sin(t * 6), rot: r, head: Math.sin(t * 3) * 5 }); BLIZ.put('icesurf', X, Y + 4, { rot: r, s: 0.8 }); });
      });
      const L = []; for (let i = 0; i < 46; i++) { const x = ((v.rand(i) * 400 - t * (150 + v.rand(i + 4) * 90)) % 400 + 400) % 400 - 40, Y = (v.rand(i + 9) * v.H + t * 40) % v.H; L.push([x, Y, x + 5 + i % 3 * 2, Y - 1.4]); } v.game(() => FLOOD.lines(L, i => 0.8 + i % 3 * 0.4, 'rgba(250,253,252,0.85)', { wob: 0, a: 0.5, b: 0.2 }));
      pw33Wipe(v, Math.max(v.seg(t, 5.6, 6), 1 - v.seg(t, 0, 0.4)), GALE.dust('#ffffff'), '#eef3f3');
    },
  });
}
// ----- END 33-3 Blizzard Whiteout -----

// ----- BEGIN 33-4 Twister Tag -----
// Miller's farm under a golden storm. Bo in the bathtub is a small twister; Pip on the barn door grows from grade to grade
// as the hay, the cows and at last the whole barn go up, then swallows Bo, who comes out of the top.
{
  const Z = 1.02, X0 = 489, Y0 = 202, W0 = 960 / Z, H0 = 540 / Z, PATCH = [X0 - 4, 296, X0 + W0 + 4, Y0 + H0 + 4];
  const thing = [['hay', 742, 560, 0.5], ['cow', 830, 600, 0.8], ['pig', 800, 650, 1], ['cow', 930, 560, 1.25, 1], ['tractor', 1010, 630, 1.6], ['barn', 1070, 470, 2.15], ['silo', 1240, 450, 2.35], ['hay', 1290, 640, 9], ['cow', 560, 660, 9, 2], ['tree', 520, 440, 9, 1], ['windmill', 640, 420, 9], ['tree', 1390, 440, 9, 3], ['fence', 1330, 710, 9], ['fence', 1396, 710, 9], ['pumpkin', 600, 712, 9], ['hen', 690, 700, 9]];
  pw33Whole('Twister Tag', {
    blurb: 'You ARE the tornado! Pick up cows, tractors and whole barns to grow, then swallow the other twister.',
    loop: 6, still: 3.1,
    draw(v, t) {
      const c = v.ctx, e = v.ease, P = TAG.places[0];
      pw33World(v, X0, Y0, Z, pic => {
        TAG.sky(P, t + 20); pic('farm', PATCH, q => TAG.LAND[0](Quill.raw(q), Brush.rng(3), P), 0, 0);
        // where the two are: Pip sweeps in from the left and grows, Bo runs, turns, and is caught at 4 s
        const m = 6 + 26 * v.seg(t, 0.4, 1.4) + 60 * v.seg(t, 1.5, 2.3) + 150 * v.seg(t, 2.2, 3), g = Math.sqrt(m) * (1 - v.seg(t, 5.6, 6) * 0.6), ate = t > 4, px = v.lerp(620, 1140, e.inOut(v.seg(t, 0.2, 3.9))), py = 606 + 24 * Math.sin(t * 2), bx = 1290 + 60 * Math.sin(t * 1.7) + 50 * v.seg(t, 2, 3) - v.seg(t, 3.4, 4) ** 2 * 170, by = 620 + 18 * Math.cos(t * 2);
        const tw = (id, x, y, k) => ({ id, x, y, h: 140 + k * 13, o: { foot: 26 + k * 6, top: 84 + k * 12, lean: id ? -10 : 20, snake: 11, seed: id * 2, pal: ['pip', 'bo'][id], spin: 0.85 } }), A = tw(0, px, py, g), B = tw(1, bx, by, 3.4 * (1 - v.seg(t, 3.8, 4)));
        const list = []; for (const [k, x, y, at, w] of thing) {
          const u = v.seg(t, at, at + 0.7); if (u <= 0) { list.push([y, () => TAG.draw(k, x + (at < 9 && t > at - 0.4 ? Math.sin(t * 60) * 2 : 0), y, { v: w || 0 })]); continue; }
          const f = FUNNEL.at(0.2 + ((x * 7) % 10) / 16, A.x, A.y, A.h, t, A.o), a = t * 4.4 + x, R = f.r + 16, X = v.lerp(x, f.x + Math.cos(a) * R, u), Y = v.lerp(y, f.y + Math.sin(a) * R * 0.3, u); list.push([Math.sin(a) > 0 ? A.y + 1 : A.y - 1, () => TAG.draw(k, X, Y + 16, { v: w || 0, s: v.lerp(1, TAG.K[k].need > 2 ? 0.5 : 0.7, u), rot: a * 0.8, air: true })]);
        }
        const funnel = T => {
          const q = T.o, sk = { col: P.dust, n: 11 }, bits = { n: 16, kinds: P.scraps }; c.fillStyle = 'rgba(14,12,30,0.3)'; c.beginPath(); c.ellipse(T.x, T.y + 3, q.foot, q.foot * 0.38, 0, 0, 6.283); c.fill(); FUNNEL.skirt(T.x, T.y, q.foot, t, sk); FUNNEL.bits(T.x, T.y, T.h, t, Object.assign({ front: false }, q, bits)); FUNNEL.draw(T.x, T.y, T.h, t, Object.assign({ mouth: true }, q)); FUNNEL.skirt(T.x, T.y, q.foot, t, Object.assign({ front: true }, sk)); FUNNEL.bits(T.x, T.y, T.h, t, Object.assign({ front: true }, q, bits));
          const s = FUNNEL.at(1, T.x, T.y, T.h, t, q), k = T.id ? 1.7 * (1 - v.seg(t, 3.8, 4)) : 1.8; if (k > 0.05) { c.save(); c.translate(s.x, s.y + 4); c.scale(k, k); c.rotate(Math.sin(t * 3.4 + T.id) * 0.06); TAG.ride(T.id, t, { face: T.id ? -1 : 1, hero: (x, y, o) => v.hero(T.id, x, y, { s: 1, face: T.id ? -1 : 1, vx: 0, air: false, shadow: false, pose: o.pose || '', hands: o.hands, mood: T.id ? (t > 2.4 ? 'scared' : 'happy') : ate ? 'joy' : t > 2.6 ? 'fierce' : 'happy' }), cheer: ate && !T.id }); c.restore(); }
        };
        list.push([A.y, () => funnel(A)]); if (t < 4) list.push([B.y, () => funnel(B)]); list.sort((a, b) => a[0] - b[0]); for (const q of list) q[1]();
        // Bo comes out of the top and lands on his feet, more or less
        if (ate) { const u = v.seg(t, 4.05, 5.5), s = FUNNEL.at(1, A.x, A.y, A.h, t, A.o), X = v.lerp(s.x, 1340, u), Y = v.lerp(s.y, 650, u) - Math.sin(u * 3.14) * 170; c.save(); c.translate(X, Y - 20); c.rotate(u < 1 ? u * 12.6 : 0); v.hero(1, 0, 20, { s: 1.6, face: -1, vx: 0, air: u < 1, shadow: u >= 1, mood: 'dizzy' }); c.restore(); }
        const gr = Math.min(5, Math.floor(g / 2.9)); if (t < 5.5) bigText('F' + gr, A.x, A.y + A.o.foot * 0.5 + 26, 26 + gr * 2, '#ffb070', 1);
      });
      if (t > 4 && t < 4.8) v.label('Gulp!', 206, 40 - v.seg(t, 4, 4.8) * 8, 15, '#ffd86a'); pw33Wipe(v, Math.max(v.seg(t, 5.6, 6), 1 - v.seg(t, 0, 0.4)), GALE.dust(P.dust), '#cdb68c');
    },
  });
}
// ----- END 33-4 Twister Tag -----
