/* Pip & Bo - World page previews: World 30 Time Chase (30-1 The Time Thief). See js/previews/preview-core.js. */
'use strict';

/* 30-1 The Time Thief: a chase through time in five quick eras, all of it from the level's own painters: its places, the Thief
   and his machine, the portals, the longship, Leonardo's machine. He jets along with a stolen thing in his claw, a portal
   opens, he zooms in, Pip and Bo go in after him, and the chase is somewhere else in history:
     0.0 - 1.6  dinosaurs (the asteroid is on its way): he has the T. rex egg, Pip and Bo run after him
     1.6 - 3.2  Vikings, 1000 AD: he has the sunstone, Pip and Bo row a longship under the northern lights
     3.2 - 4.8  Leonardo, 1490s: he has the plans, Pip and Bo flap Leonardo's flying machine over Florence
     4.8 - 6.4  the End of Time: from wheel to wheel of the great clock, the ages far below in the clouds
     6.4 - 8.8  the Moon, 1969: one giant leap, Bo grabs the flag out of the claw and plants it; the Thief sulks
   Every helper starts with pw30. */
const PW30_P = Math.PI * 2, PW30_PX = 284, PW30_PY = 88;   // where the portal opens
const PW30_ERAS = [
  { t0: 0, len: 1.6, loot: 'egg', when: '66 million years ago', ty: 108, sky: 'ttxJungle', y: 6 },
  { t0: 1.6, len: 1.6, loot: 'sunstone', when: 'Vikings, 1000 AD', ty: 92, sky: 'ttxNorth', y: 14 },
  { t0: 3.2, len: 1.6, loot: 'plans', when: 'Leonardo, 1490s', ty: 88, sky: 'ttxFirenze', y: 4 },
  { t0: 4.8, len: 1.6, loot: 'horse', when: 'The End of Time', ty: 84, sky: 'ttxEndA', y: 6 },
  { t0: 6.4, len: 2.4, loot: 'flag', when: 'The Moon, 1969', ty: 88, sky: 'ttxTranq', y: -4 },
];
const pw30Loot = (v, kind, x, y, s, t) => v.game(() => tthDrawLoot(kind, x, y, s, t));
// fn draws in the game's own px round (x, y), k card px each
const pw30At = (v, x, y, k, fn, rot = 0) => { const c = v.ctx; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k); try { v.game(fn); } finally { c.restore(); } };
// the Thief himself, his machine's underside at (x, y); gives back where his claw holds its loot
function pw30Thief(v, x, y, s, o) { const c = Object.assign(tthNewThief(), { x, y, s, face: 1, t: v.t, jet: true, claw: 0.25, mood: 'happy', baseMood: 'happy' }, o); v.game(() => tthDrawThief(c)); return { x: x + 16 * s * c.face, y: y + (4 + 46 * c.claw + 8) * s }; }
const pw30Ground = (v, deco, x, y, k = 0.62) => v.game(() => TTHRC.strip(deco, x, y, k, v.W));
const pw30Sky = (v, era, x) => v.scene(era.sky, x, { y: era.y });

/* the End of Time: the wheels of the great clock on their iron stands; wheel n turns at x = n * 74, and each hop lasts 0.44 s */
const pw30Gear = n => 126 - (n & 1) * 14 + ((n * 7) % 3) * 5;
function pw30Wheels(v, sc) {
  const c = v.ctx;
  for (let n = 0; n < 12; n++) {
    const x = n * 74 - sc; if (x < -60 || x > v.W + 60) continue; const y = pw30Gear(n) + 30;
    pw30At(v, x, y, 0.62, () => { ctx.fillStyle = '#2c2a30'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(15, 100); ctx.lineTo(-15, 100); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5f5b5e'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(11, 100); ctx.lineTo(-11, 100); ctx.closePath(); ctx.fill(); TTX.put(TTX.gear(46, 14, n & 1 ? '#7b8288' : '#c1913f', 6), 0, 0, 1, (n & 1 ? -1 : 1) * v.t * 1.3); });
  }
  c.globalAlpha = 1; pw30Ground(v, 'brass', sc / 0.62, 172);
}
function pw30Chase(v, ei, e, t) {
  const c = v.ctx, E = v.ease, era = PW30_ERAS[ei], sc = e * 170 + ei * 260, dive = E.in(v.seg(e, 0.86, 1.36)), mood = e < 0.9 ? 'grit' : 'wow';
  pw30Sky(v, era, sc * 1.4);
  if (ei === 0) { const u = e / 1.6; pw30At(v, v.lerp(46, 104, u), v.lerp(26, 48, u), 0.36, () => TTHD.comet(0, 0, 24, t)); pw30Ground(v, 'grass', sc / 0.62, 152); }
  if (ei === 1) pw30At(v, 0, 0, 0.5, () => TTHV.card.sea(1, sc * 1.5 + 400, 272, v.W / 0.5, t + 2));   // (the waves behind the ship)
  if (ei === 2) pw30Ground(v, 'tiles', sc / 0.62, 164);
  if (ei === 3) pw30Wheels(v, sc - 780);
  // the portal opens ahead, the Thief zooms into it, and they go in after him
  const open = E.back(v.seg(e, 0.62, 0.86)), tin = E.in(v.seg(e, 0.8, 1.1)), px = PW30_PX, py = PW30_PY; if (open > 0) v.game(() => tthDrawPortal(px, py, 46, t, { open: Math.min(1, open) }));
  if (tin < 1) { const x = v.lerp(v.lerp(ei === 1 ? 190 : 176, 218, v.seg(e, 0, 0.7)) + Math.sin(t * 2.3) * 4, px, tin), y = v.lerp(era.ty + 12 + Math.sin(t * 3.1) * 5, py + 12, tin), s = 0.44 * (1 - tin * 0.85), at = pw30Thief(v, x, y, s, { tilt: -0.08, pose: e < 0.5 ? 'laugh' : 'idle', flame: 1.3 }); pw30Loot(v, era.loot, at.x, at.y + 3, 0.62 * (1 - tin * 0.85), t); }
  c.save(); if (dive > 0) { c.globalAlpha = 1 - v.seg(dive, 0.75, 1); c.translate(px, py); c.scale(1 - dive * 0.8, 1 - dive * 0.8); c.rotate(dive * 0.7); c.translate(-px, -py); c.translate(dive * 150, -dive * 20); }
  if (ei === 0) for (const id of [1, 0]) v.hero(id, 58 + id * 34, 152 + v.hop(v.phase(t, 0.42, id * 0.2), 11), { face: 1, mood, rot: 0.1 });
  else if (ei === 1) {
    const cy = 148 + Math.sin(t * 5) * 2, K = 0.42, x0 = 20, rot = Math.sin(t * 5 + 1) * 0.035; c.translate(90, cy); c.rotate(rot); c.translate(-90, -cy);
    c.save(); c.translate(x0, cy); c.scale(K, K); v.game(() => TTHV.card.ship(t, dy => { const back = 1 / K; ctx.save(); ctx.scale(back, back); v.hero(1, 45 * K * 1, (dy + 4) * K, { face: 1, mood, shadow: false, air: false }); v.hero(0, 186 * K, (dy + 4) * K, { face: 1, mood, shadow: false, air: false }); ctx.restore(); })); v.game(() => TTHV.card.oars(t)); v.game(() => TTHV.card.lamps(t)); c.restore();
  } else if (ei === 2) {
    const beat = 0.62, w = t % beat, cy = 118 + Math.sin((w / beat) * PW30_P + 2.4) * 3; pw30At(v, 92, cy, 0.56, () => TTHLEO.card(w, t, () => { ctx.save(); ctx.scale(1 / 0.56, 1 / 0.56); v.hero(1, -15, -3, { face: 1, mood, shadow: false, air: false }); v.hero(0, 17, -3, { face: 1, mood, shadow: false, air: false }); ctx.restore(); }), 0.04);
  } else for (const id of [1, 0]) { const u = (e * 170 + 58 + id * 40) / 74, n = Math.floor(u), f = u - n, y = v.lerp(pw30Gear(n), pw30Gear(n + 1), f); v.hero(id, 58 + id * 40, y + 1 - Math.sin(f * Math.PI) * 24, { face: 1, mood, shadow: false, rot: f * 0.5 - 0.2 }); }
  c.restore();
  if (ei === 1) pw30At(v, 0, 0, 0.5, () => { TTHV.card.sea(1, sc * 2, 304, v.W / 0.5, t); for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1; TTHV.card.spray(290 - u * 50 + (i & 1) * 12, 300 - Math.sin(u * Math.PI) * 16, 11 * (1 - u * 0.5), i, (1 - dive) * Math.min(1, (1 - u) * 2)); } });
  if (ei === 0 && e > 0.22 && e < 0.84) v.bubble('Stop, thief!', 96, 112, { size: 9 });
  if (ei === 1 && e > 0.25 && e < 0.84) v.bubble('Hee hee!', v.lerp(214, 243, v.seg(e, 0, 0.7)), 46, { size: 9 });
}
/* ---------- the Moon: one giant leap for Bo, up to the claw; the flag is planted and the Thief sulks ---------- */
function pw30Moon(v, m, t) {
  const E = v.ease, GY = 150, era = PW30_ERAS[4], sc = E.out(v.seg(m, 0, 0.7)) * 90; pw30Sky(v, era, 300 + sc); v.game(() => TTX.put(TTHMN.earth(), 272, 40, 0.12, t * 0.02)); pw30Ground(v, 'moon', 60 + sc, GY);
  const got = m >= 1.0, joy = m >= 1.55, down = E.inOut(v.seg(m, 1.3, 1.8)), tx = v.lerp(214 + Math.sin(t * 2.3) * 3, 262, down), ty = v.lerp(98, 148, down), cl = pw30Thief(v, tx, ty, 0.44, { face: m > 1.4 ? -1 : 1, pose: m < 1.0 ? 'laugh' : m < 1.45 ? 'shock' : 'sulk', mood: got ? 'sad' : 'happy', flame: m < 1.0 ? 1 : (1 - down) * 0.6, claw: 0.25 * (1 - down), tilt: got ? Math.sin(t * 30) * 0.03 * (1 - down) - down * 0.05 : -0.05 });
  const px = v.lerp(60, 138, E.out(v.seg(m, 0, 0.6))), k = v.seg(m, 0.45, 1.45), bx = v.lerp(v.lerp(30, 96, E.out(v.seg(m, 0, 0.45))), 192, k), by = GY - Math.sin(k * Math.PI) * 58 * (k > 0 && k < 1 ? 1 : 0), jh = id => (joy ? v.hop(v.phase(m - 1.5, 0.7, id * 0.35), 15) : 0), plant = E.out(v.seg(m, 1.45, 1.62)), fx = got ? v.lerp(bx + 13, 170, plant) : cl.x, fy = got ? v.lerp(by - 17, GY - 16, plant) : cl.y + 3;
  v.shadow(px, GY, 16); v.shadow(bx, GY, 16 - Math.min(10, (GY - by) * 0.2)); if (!got) pw30Loot(v, 'flag', fx, fy, 0.66, t);
  v.hero(0, px, GY + jh(0) - (m < 0.5 ? Math.abs(Math.sin(m * 9)) * 9 : 0), { face: 1, mood: joy ? 'joy' : m >= 0.6 ? 'wow' : 'grit', shadow: false }); if (got) pw30Loot(v, 'flag', fx, fy, 0.66 + 0.3 * plant, t);
  v.hero(1, bx, by + jh(1), { face: joy ? -1 : 1, mood: joy ? 'joy' : got ? 'happy' : 'grit', shadow: false, rot: k > 0 && k < 1 ? k * 6.283 : 0 });
  v.sparkle(212, 108, v.seg(m, 0.97, 1.3), '#f4ead0', 13); v.puff(bx, GY, v.seg(m, 1.45, 1.8), 'rgba(226,216,196,0.9)'); v.confetti(170, GY - 34, v.seg(m, 1.55, 2.4), 18);
  if (joy) { const lk = v.seg(m, 1.55, 1.77); v.label('Got it back!', 128, 62 - E.out(lk) * 6, 16 * (0.6 + 0.4 * E.back(lk)), v.c.gold); }
  if (m > 1.8 && m < 2.35) v.bubble('Hmph!', tx - 6, ty - 72, { size: 9 });
}

// On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still
// and shows its last whole picture (first of all a clock that turns), never heroes that fly without their machine.
// (The same as pw39Whole of World 39.)
const pw30Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now();
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw30 && v.pw30.name === name ? v.pw30 : (v.pw30 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
    if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
    const waits = h.at >= 0 || !h.last && !h.done, u = mod(t - h.lag), full = waits && now > PV.until + 60;
    if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries)); // (a longer turn each time: on a slow computer drawing alone takes these 5 ms)
    const was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; } // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas');
      if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else pw30Dial(c, v.W, v.H, now / 1000);
    c.restore();
  } }));
};
// a brass clock in the dark whose hands run, drawn with the plain pen: nothing has to be painted for it first
function pw30Dial(c, w, h, t) {
  const x = w / 2, y = h / 2, ring = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PW30_P); c.fill(); }, g = c.createRadialGradient(x, y, 10, x, y, w * 0.6); g.addColorStop(0, '#3b4650'); g.addColorStop(1, '#171b22'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  ring(35, '#201812'); ring(33, '#9a6b33'); ring(28.5, '#201812'); ring(27, '#efe4c6'); c.lineCap = 'round';
  const hand = (a, r0, r1, wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0); c.lineTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1); c.stroke(); };
  for (let i = 0; i < 12; i++) hand(i * PW30_P / 12, i % 3 ? 22.5 : 20, 24, i % 3 ? 1.3 : 2.4, '#3a2c20');
  hand(t * 0.5, -4, 12.5, 3.4, '#2a2019'); hand(t * 6, -5, 19, 2.2, '#2a2019'); ring(2.8, '#a8402c');
}

pw30Whole('The Time Thief', {
  blurb: 'Chase the Time Thief through history and win back everything he stole!',
  loop: 8.8, still: 0.7,
  draw(v, t) {
    const c = v.ctx, ei = t < 6.4 ? Math.min(3, Math.floor(t / 1.6)) : 4, era = PW30_ERAS[ei], e = t - era.t0; c.save(); c.beginPath(); c.rect(0, 0, v.W, v.H); c.clip(); if (ei < 4) pw30Chase(v, ei, e, t); else pw30Moon(v, e, t);
    // when are we? a dark tag with a turning clock (bottom left: the menus put their badges on the top corners)
    c.font = tthFont(9); const tw = c.measureText(era.when).width + 28; c.fillStyle = 'rgba(24,20,20,0.84)'; v.rr(6, 159, tw, 16, 4); c.fill(); v.game(() => TTX.clock(15, 167, 5.4, t, 4, 1)); v.text(era.when, 24, 167.5, 9, '#f6ecd4', 'left', true);
    // through time: the tunnel between the eras (and round the loop's seam): it opens from the middle, where they went in
    const a = Math.min(1, Math.max(1 - v.seg(e, 0, 0.24), v.seg(e, era.len - 0.2, era.len))); if (a > 0) { c.save(); c.scale(1 / 3, 1 / 3); v.game(() => TTX.warp(480, 270, a >= 1 ? 0 : 560 * (1 - a), t)); c.restore(); }
    c.restore();
  },
});
