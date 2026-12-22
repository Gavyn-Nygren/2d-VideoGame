/* Pip & Bo - World page previews: World 30 Time Chase (30-1 The Time Thief). See js/previews/preview-core.js. */
'use strict';

/* 30-1 The Time Thief: a chase through time in five quick eras, painted with the level's own backdrops, Thief, portals and
   loot. He jets along with a stolen thing in his claw, a portal opens, he zooms in, Pip and Bo dive in after him, and the
   chase is somewhere else in history:
     0.0 - 1.6  dinosaurs (the asteroid is on its way): he has the T. rex egg, Pip and Bo run after him
     1.6 - 3.2  Vikings, 1000 AD: he has the sunstone, Pip and Bo ride a longship under the northern lights
     3.2 - 4.8  Leonardo, 1490s: he has the plans, Pip and Bo flap Leonardo's flying machine over Florence
     4.8 - 6.4  the End of Time: gear to gear past floating pieces of history
     6.4 - 8.8  the Moon, 1969: one giant leap, Bo grabs the flag out of the claw and plants it; the Thief sulks
   Every helper starts with pw30. */
const PW30_P = Math.PI * 2, PW30_PX = 284, PW30_PY = 88;   // where the portal opens
const PW30_ERAS = [
  { t0: 0, len: 1.6, loot: 'egg', when: '66 million years ago', ty: 108, sky: 'ttxJungle', y: -14 },
  { t0: 1.6, len: 1.6, loot: 'sunstone', when: 'Vikings, 1000 AD', ty: 96, sky: 'ttxNorth', y: 26 },
  { t0: 3.2, len: 1.6, loot: 'plans', when: 'Leonardo, 1490s', ty: 92, sky: 'ttxFirenze', y: -4 },
  { t0: 4.8, len: 1.6, loot: 'horse', when: 'The End of Time', ty: 84, sky: 'ttxEndA', y: 0 },
  { t0: 6.4, len: 2.4, loot: 'flag', when: 'The Moon, 1969', ty: 88, sky: 'ttxTranq', y: -8 },
];
const pw30Wrap = (x, span) => ((x % span) + span) % span;
const pw30Loot = (v, kind, x, y, s, t) => v.game(() => tthDrawLoot(kind, x, y, s, t));
// the Thief himself, his machine's underside at (x, y); gives back where his claw holds its loot
function pw30Thief(v, x, y, s, o) { const c = Object.assign(tthNewThief(), { x, y, s, face: 1, t: v.t, jet: true, claw: 0.25, mood: 'happy', baseMood: 'happy' }, o); v.game(() => tthDrawThief(c)); return { x: x + 16 * s * c.face, y: y + (4 + 46 * c.claw + 8) * s }; }
const pw30Ground = (v, deco, x, y) => v.game(() => TTHRC.strip(deco, x, y, 0.72, v.W));
const pw30Sky = (v, era, x) => v.scene(era.sky, x, { y: era.y });

// the rolling wave in front of the ship
function pw30VikingWave(v, t, sc) {
  const ctx = v.ctx;
  for (let r = 0; r < 2; r++) {
    const y0 = 147 + r * 15, sp = 0.8 + r * 0.5;
    ctx.fillStyle = r ? '#1f547e' : '#27659a'; ctx.beginPath(); ctx.moveTo(0, v.H);
    for (let x = 0; x <= 324; x += 6) ctx.lineTo(x, y0 + Math.sin((x + sc * sp) / 15 + r * 2) * 4);
    ctx.lineTo(324, v.H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= 324; x += 6) ctx.lineTo(x, y0 + Math.sin((x + sc * sp) / 15 + r * 2) * 4);
    ctx.stroke();
  }
}
// a Viking longship, its waterline at (cx, cy); the deck Pip and Bo stand on is at cy - 9
function pw30Ship(v, cx, cy, t) {
  const ctx = v.ctx, ink = v.c.ink;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#6b4424'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx - 2, cy - 6); ctx.lineTo(cx - 2, cy - 70); ctx.stroke();
  const bl = 4 + Math.sin(t * 5) * 1.5;   // the striped sail, full of wind
  for (let k = 0; k < 5; k++) {
    const x0 = cx - 26 + k * 10;
    ctx.fillStyle = k % 2 ? '#fff4d6' : '#e8554a'; ctx.beginPath();
    ctx.moveTo(x0, cy - 67); ctx.lineTo(x0 + 10.5, cy - 67); ctx.quadraticCurveTo(x0 + 10.5 + bl, cy - 52, x0 + 10.5, cy - 37); ctx.lineTo(x0, cy - 37); ctx.quadraticCurveTo(x0 + bl, cy - 52, x0, cy - 67); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 26, cy - 67); ctx.lineTo(cx + 24.5, cy - 67); ctx.quadraticCurveTo(cx + 24.5 + bl, cy - 52, cx + 24.5, cy - 37); ctx.lineTo(cx - 26, cy - 37); ctx.quadraticCurveTo(cx - 26 + bl, cy - 52, cx - 26, cy - 67); ctx.closePath(); ctx.stroke();
  // the dragon prow and the curled stern
  ctx.strokeStyle = ink; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(cx + 38, cy - 6); ctx.quadraticCurveTo(cx + 50, cy - 14, cx + 49, cy - 30); ctx.moveTo(cx - 40, cy - 6); ctx.quadraticCurveTo(cx - 52, cy - 14, cx - 49, cy - 26); ctx.stroke();
  ctx.strokeStyle = '#9a6634'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + 38, cy - 6); ctx.quadraticCurveTo(cx + 50, cy - 14, cx + 49, cy - 30); ctx.moveTo(cx - 40, cy - 6); ctx.quadraticCurveTo(cx - 52, cy - 14, cx - 49, cy - 26); ctx.stroke();
  ctx.fillStyle = '#9a6634'; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(cx + 53, cy - 32, 7, 4.5, -0.2, 0, PW30_P); ctx.fill(); ctx.stroke();
  v.fillCircle(cx + 53, cy - 33.5, 1.4, '#fff'); v.fillCircle(cx - 48, cy - 27, 3.2, '#9a6634');
  ctx.fillStyle = '#e8554a'; ctx.beginPath(); ctx.moveTo(cx + 46, cy - 35); ctx.lineTo(cx + 43, cy - 41); ctx.lineTo(cx + 50, cy - 36); ctx.closePath(); ctx.fill();
  // the hull and its row of shields
  ctx.fillStyle = '#9a6634'; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(cx - 46, cy - 10); ctx.lineTo(cx + 44, cy - 10); ctx.quadraticCurveTo(cx + 36, cy + 8, cx + 20, cy + 8); ctx.lineTo(cx - 22, cy + 8); ctx.quadraticCurveTo(cx - 38, cy + 8, cx - 46, cy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6b4424'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 40, cy - 2); ctx.lineTo(cx + 39, cy - 2); ctx.stroke();
  for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#f2c84b' : '#5fb0e8'; ctx.strokeStyle = ink; ctx.lineWidth = 1.4; v.circle(cx - 30 + k * 15, cy - 4, 5); ctx.fill(); ctx.stroke(); v.fillCircle(cx - 30 + k * 15, cy - 4, 1.5, '#fff4d6'); }
}
// Leonardo's flying machine: a wooden frame with two big flapping canvas wings; the seat bar is at cy
function pw30Flyer(v, cx, cy, t) {
  const ctx = v.ctx, ink = v.c.ink;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const wing = (ox, f, fill) => {
    const rx = cx + ox, ry = cy - 5, a = -1.75 + f, c = Math.cos(a), s = Math.sin(a);
    const P = (u, w) => [rx + c * u - s * w, ry + s * u + c * w];   // u along the wing, w toward its trailing edge
    const tip = P(58, 0), m1 = P(46, 17), m2 = P(30, 22), m3 = P(13, 20), b1 = P(52, 9), b2 = P(38, 15), b3 = P(22, 15);
    ctx.fillStyle = fill; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(tip[0], tip[1]);
    ctx.quadraticCurveTo(b1[0], b1[1], m1[0], m1[1]); ctx.quadraticCurveTo(b2[0], b2[1], m2[0], m2[1]); ctx.quadraticCurveTo(b3[0], b3[1], m3[0], m3[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); for (const m of [m1, m2, m3]) { ctx.moveTo(rx, ry); ctx.lineTo(m[0], m[1]); } ctx.stroke();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
  };
  const f = Math.sin(t * 10) * 0.42;
  wing(12, -f * 0.8 - 0.1, '#d9c08a'); wing(-6, f, '#f4e4b8');
  // the tail fan, the keel and the seat bar
  ctx.fillStyle = '#f4e4b8'; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 30, cy + 2); ctx.lineTo(cx - 54, cy - 12); ctx.lineTo(cx - 52, cy + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(cx - 34, cy + 2.5); ctx.lineTo(cx + 36, cy + 2.5); ctx.stroke();
  ctx.strokeStyle = '#a8703a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 34, cy + 2.5); ctx.lineTo(cx + 36, cy + 2.5); ctx.stroke();
  ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(cx - 26, cy + 5); ctx.quadraticCurveTo(cx, cy + 20, cx + 30, cy + 5); ctx.moveTo(cx - 6, cy + 5); ctx.lineTo(cx - 6, cy + 12); ctx.moveTo(cx + 12, cy + 5); ctx.lineTo(cx + 12, cy + 12); ctx.stroke();
}
// Pip and Bo leaping from gear to gear: gear n turns at x = n * 74, and each hop lasts 0.4 s
const pw30Gear = n => 128 - (n & 1) * 16 + ((n * 7) % 3) * 5;
function pw30Gears(v, e, sc) {
  const c = v.ctx; v.game(() => { for (let n = 0; n < 8; n++) TTX.put(TTHFNL.isle(n % 8), pw30Wrap(n * 97 + 20 - sc * 0.35, 640) - 60, 44 + (n * 37) % 46 + Math.sin(v.t * 1.4 + n) * 3, 0.42, Math.sin(v.t + n) * 0.08); });
  for (let n = 0; n < 9; n++) { const x = n * 74 - sc; if (x < -60 || x > v.W + 60) continue; const y = pw30Gear(n), r = 32; v.game(() => { TTX.put(TTX.gear(44, 12, n & 1 ? '#5a7ac8' : '#e0a83c', 6), x, y + r, r / 44, (n & 1 ? -1 : 1) * v.t * 1.4); }); c.fillStyle = 'rgba(255,240,190,0.9)'; v.circle(x, y + r, 3); c.fill(); }
}
function pw30Chase(v, ei, e, t) {
  const c = v.ctx, E = v.ease, era = PW30_ERAS[ei], sc = e * 170 + ei * 260, dive = E.in(v.seg(e, 0.86, 1.36)), mood = e < 0.9 ? 'grit' : 'wow';
  pw30Sky(v, era, sc * 1.4);
  if (ei === 0) { const u = e / 1.6, x = v.lerp(40, 120, u), y = v.lerp(10, 44, u); for (let i = 7; i >= 0; i--) v.glow(x - i * 9, y - i * 5, 17 - i * 1.6, i > 2 ? '#ff8a3a' : '#ffd27a', 0.8 - i * 0.08); v.fillCircle(x, y, 7, '#7a4a3a'); v.fillCircle(x + 1.5, y + 1.5, 4, '#ffd27a'); pw30Ground(v, 'grass', sc / 0.72, 152); }
  if (ei === 2) pw30Ground(v, 'tiles', sc / 0.72, 160);
  if (ei === 3) pw30Gears(v, e, sc - 780);
  // the portal opens ahead, the Thief zooms into it, and they go in after him
  const open = E.back(v.seg(e, 0.62, 0.86)), tin = E.in(v.seg(e, 0.8, 1.1)), px = PW30_PX, py = PW30_PY; if (open > 0) v.game(() => tthDrawPortal(px, py, 46, t, { open: Math.min(1, open), col: '#8fd8ff' }));
  if (tin < 1) { const x = v.lerp(v.lerp(176, 218, v.seg(e, 0, 0.7)) + Math.sin(t * 2.3) * 4, px, tin), y = v.lerp(era.ty + 12 + Math.sin(t * 3.1) * 5, py + 12, tin), s = 0.44 * (1 - tin * 0.85), at = pw30Thief(v, x, y, s, { tilt: -0.08, pose: e < 0.5 ? 'laugh' : 'idle', flame: 1.3 }); pw30Loot(v, era.loot, at.x, at.y + 3, 0.62 * (1 - tin * 0.85), t); }
  c.save(); if (dive > 0) { c.globalAlpha = 1 - v.seg(dive, 0.75, 1); c.translate(px, py); c.scale(1 - dive * 0.8, 1 - dive * 0.8); c.rotate(dive * 0.7); c.translate(-px, -py); c.translate(dive * 150, -dive * 20); }
  if (ei === 0) for (const id of [1, 0]) v.hero(id, 58 + id * 34, 152 + v.hop(v.phase(t, 0.42, id * 0.2), 11), { face: 1, mood, rot: 0.1 });
  else if (ei === 1) { const cy = 142 + Math.sin(t * 5) * 2.5; c.translate(92, cy); c.rotate(Math.sin(t * 5 + 1) * 0.045); c.translate(-92, -cy); pw30Ship(v, 92, cy, t); v.hero(1, 68, cy - 9, { face: 1, mood, shadow: false }); v.hero(0, 112, cy - 9 + v.hop(v.phase(t, 0.8), 4), { face: 1, mood, shadow: false, rot: 0.1 }); }
  else if (ei === 2) { const cy = 112 + Math.sin(t * 10 + 1.2) * 3; pw30Flyer(v, 90, cy, t); v.hero(1, 72, cy, { face: 1, mood, shadow: false, rot: 0.08 }); v.hero(0, 106, cy, { face: 1, mood, shadow: false, rot: 0.12 }); }
  else for (const id of [1, 0]) { const u = (e * 170 + 58 + id * 40 - 0) / 74, n = Math.floor(u), f = u - n, y = v.lerp(pw30Gear(n), pw30Gear(n + 1), f); v.hero(id, 58 + id * 40, y + 1 - Math.sin(f * Math.PI) * 24, { face: 1, mood, shadow: false, rot: f * 0.5 - 0.2 }); }
  c.restore();
  if (ei === 1) pw30VikingWave(v, t, sc);
  if (ei === 0 && e > 0.22 && e < 0.84) v.bubble('Stop, thief!', 96, 112, { size: 9 });
  if (ei === 1 && e > 0.25 && e < 0.84) v.bubble('Hee hee!', 218, 34, { size: 9 });
}
/* ---------- the Moon: one giant leap for Bo, up to the claw; the flag is planted and the Thief sulks ---------- */
function pw30Moon(v, m, t) {
  const E = v.ease, GY = 150, era = PW30_ERAS[4], sc = E.out(v.seg(m, 0, 0.7)) * 90; pw30Sky(v, era, 300 + sc); v.game(() => TTX.put(TTHMN.earth(), 272, 34, 0.11, t * 0.02)); pw30Ground(v, 'moon', 60 + sc, GY);
  const got = m >= 1.0, joy = m >= 1.55, down = E.inOut(v.seg(m, 1.3, 1.8)), tx = v.lerp(214 + Math.sin(t * 2.3) * 3, 262, down), ty = v.lerp(98, 148, down), cl = pw30Thief(v, tx, ty, 0.44, { face: m > 1.4 ? -1 : 1, pose: m < 1.0 ? 'laugh' : m < 1.45 ? 'shock' : 'sulk', mood: got ? 'sad' : 'happy', flame: m < 1.0 ? 1 : (1 - down) * 0.6, claw: 0.25 * (1 - down), tilt: got ? Math.sin(t * 30) * 0.03 * (1 - down) - down * 0.07 : -0.05 });
  const px = v.lerp(60, 138, E.out(v.seg(m, 0, 0.6))), k = v.seg(m, 0.45, 1.45), bx = v.lerp(v.lerp(30, 96, E.out(v.seg(m, 0, 0.45))), 192, k), by = GY - Math.sin(k * Math.PI) * 58 * (k > 0 && k < 1 ? 1 : 0), jh = id => (joy ? v.hop(v.phase(m - 1.5, 0.7, id * 0.35), 15) : 0), plant = E.out(v.seg(m, 1.45, 1.62)), fx = got ? v.lerp(bx + 13, 170, plant) : cl.x, fy = got ? v.lerp(by - 17, GY - 16, plant) : cl.y + 3;
  v.shadow(px, GY, 16); v.shadow(bx, GY, 16 - Math.min(10, (GY - by) * 0.2)); if (!got) pw30Loot(v, 'flag', fx, fy, 0.66, t);
  v.hero(0, px, GY + jh(0) - (m < 0.5 ? Math.abs(Math.sin(m * 9)) * 9 : 0), { face: 1, mood: joy ? 'joy' : m >= 0.6 ? 'wow' : 'grit', shadow: false }); if (got) pw30Loot(v, 'flag', fx, fy, 0.66 + 0.3 * plant, t);
  v.hero(1, bx, by + jh(1), { face: joy ? -1 : 1, mood: joy ? 'joy' : got ? 'happy' : 'grit', shadow: false, rot: k > 0 && k < 1 ? k * 6.283 : 0 });
  v.sparkle(212, 108, v.seg(m, 0.97, 1.3), '#fff', 13); v.puff(bx, GY, v.seg(m, 1.45, 1.8), 'rgba(255,240,220,0.9)'); v.confetti(170, GY - 34, v.seg(m, 1.55, 2.4), 18);
  if (joy) { const lk = v.seg(m, 1.55, 1.77); v.label('Got it back!', 128, 62 - E.out(lk) * 6, 16 * (0.6 + 0.4 * E.back(lk)), v.c.gold); }
  if (m > 1.8 && m < 2.35) v.bubble('Hmph!', tx - 6, ty - 72, { size: 9 });
}

definePreview('The Time Thief', {
  blurb: 'Chase the Time Thief through history and win back everything he stole!',
  loop: 8.8, still: 0.7,
  draw(v, t) {
    const c = v.ctx, ei = t < 6.4 ? Math.min(3, Math.floor(t / 1.6)) : 4, era = PW30_ERAS[ei], e = t - era.t0; c.save(); c.beginPath(); c.rect(0, 0, v.W, v.H); c.clip(); if (ei < 4) pw30Chase(v, ei, e, t); else pw30Moon(v, e, t);
    // when are we? a dark-glass tag with a turning clock (bottom left: the menus put their badges on the top corners)
    const tw = 16 + era.when.length * 4.9; c.fillStyle = 'rgba(14,18,28,0.82)'; v.rr(6, 159, tw + 8, 16, 8); c.fill(); v.game(() => TTX.clock(15, 167, 5.4, t, 4, 1)); v.text(era.when, 24, 167.5, 9, '#fff', 'left', true);
    // through time: a swirl and tumbling clocks between the eras (and round the loop's seam)
    const a = Math.min(1, Math.max(1 - v.seg(e, 0, 0.2), v.seg(e, era.len - 0.17, era.len))); if (a > 0) { c.globalAlpha = a; c.fillStyle = '#17307a'; c.fillRect(0, 0, v.W, v.H); v.game(() => { TTX.put(TTHFNL.vortex(0), 160, 90, 1.4, -t * 3); TTX.put(TTHFNL.vortex(1), 160, 90, 0.9, -t * 5); for (let i = 0; i < 6; i++) { const q = t * 3 + i * 1.047, r = 56 + i * 9; TTX.clock(160 + Math.cos(q) * r * 1.5, 90 + Math.sin(q) * r * 0.8, 9 + i % 3 * 3, t + i, 12, i); } }); }
    c.restore();
  },
});
