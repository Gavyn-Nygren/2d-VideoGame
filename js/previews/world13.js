/* Pip & Bo - Level previews for World 13 Spooky Hollow (Halloween, silly-spooky). See js/previews/preview-core.js.
   Top-level helpers are prefixed pw13. Each level's preview sits between its own BEGIN/END lines. */
'use strict';

/* ----- BEGIN 13-1 Pumpkin Patch Roll ----- */
// side-on: Pip pushes the giant pumpkin up the hill while Bo rides on top leaning forward; on the crest Pip leapfrogs
// over to the front and holds it back down the steep slope and over the pond bridge; then Pip leapfrogs back behind it
// and both of them get it up the ramp onto the hayride wagon (Pip pushing, Bo leaning), where it gets its carved grin
const pw13PumpkinR = 24, pw13PumpkinL = 6.5;
// the rolling surface: hill, crest, steep drop, the bridge (y 150), a plank ramp and the wagon bed (y 128)
function pw13PumpkinGY(x) {
  const ss = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  if (x < 30) return 150;
  if (x < 122) return 150 - 32 * ss((x - 30) / 92);
  if (x < 136) return 118;
  if (x < 176) return 118 + 32 * ss((x - 136) / 40);
  if (x < 238) return 150;
  if (x < 254) return 150 - 22 * (x - 238) / 16;
  return 128;
}
// the pumpkin's centre over x: the lowest spot where a circle of radius R still rests on the surface
function pw13PumpkinCY(x) {
  const R = pw13PumpkinR;
  let y = Infinity;
  for (let d = -R; d <= R; d += 4) y = Math.min(y, pw13PumpkinGY(x + d) - Math.sqrt(R * R - d * d));
  return y;
}
// the giant pumpkin (like the level's), centre (x, y), turned by ang; face 0..1 pops in the carved grin
function pw13PumpkinBall(v, x, y, ang, face) {
  const ctx = v.ctx, R = pw13PumpkinR, TAU = Math.PI * 2, fl = 0.85 + 0.15 * Math.sin(v.t * 9);
  if (face > 0) { v.fillCircle(x, y, R * 1.9, 'rgba(255,200,90,' + (0.28 * face * fl).toFixed(3) + ')'); v.fillCircle(x, y, R * 1.4, 'rgba(255,210,110,' + (0.22 * face).toFixed(3) + ')'); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  v.fillCircle(0, 0, R, '#f07a1e');
  ctx.fillStyle = '#ff9233'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.72, R * 0.98, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffa547'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.36, R * 0.96, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#c4581a'; ctx.lineWidth = 1.8;
  for (const k of [0.36, 0.72]) { ctx.beginPath(); ctx.ellipse(0, 0, R * k, R * 0.98, 0, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = '#a8460f'; ctx.lineWidth = 2.4; v.circle(0, 0, R - 1); ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,170,0.45)'; ctx.beginPath(); ctx.ellipse(-R * 0.5, -R * 0.35, R * 0.12, R * 0.3, 0.4, 0, TAU); ctx.fill();
  // the stem, a leaf and a curly vine
  ctx.fillStyle = '#6b7a2a'; ctx.beginPath(); ctx.moveTo(-3.5, -R + 3); ctx.lineTo(-2.5, -R - 7); ctx.quadraticCurveTo(1, -R - 10, 5, -R - 8); ctx.lineTo(3.5, -R + 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5f9a4c'; ctx.beginPath(); ctx.ellipse(-7, -R - 3, 5.5, 2.8, -0.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5f9a4c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -R - 5); ctx.quadraticCurveTo(11, -R - 9, 10, -R - 2); ctx.arc(7.5, -R - 2, 2.5, 0, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  if (face <= 0) return;
  // the carved face, always facing you: triangle eyes, a nose and a big goofy grin with one tooth
  ctx.save(); ctx.translate(x, y); const s = (R / 46) * v.ease.back(Math.min(1, face)); ctx.scale(s, s);
  const path = () => {
    ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(-15, -24); ctx.lineTo(-5, -6); ctx.closePath();
    ctx.moveTo(5, -6); ctx.lineTo(15, -24); ctx.lineTo(26, -6); ctx.closePath();
    ctx.moveTo(-4, 2); ctx.lineTo(0, -5); ctx.lineTo(4, 2); ctx.closePath();
    ctx.moveTo(-30, 8); ctx.quadraticCurveTo(0, 44, 30, 8); ctx.quadraticCurveTo(14, 18, 6, 16); ctx.lineTo(6, 24); ctx.lineTo(-2, 24); ctx.lineTo(-2, 17); ctx.quadraticCurveTo(-16, 18, -30, 8); ctx.closePath();
  };
  ctx.fillStyle = '#5a2208'; path(); ctx.fill();
  ctx.translate(0, 2); ctx.scale(0.9, 0.88); ctx.fillStyle = 'rgba(255,226,120,' + fl.toFixed(3) + ')'; path(); ctx.fill();
  ctx.restore();
}
// a little patch pumpkin sitting at (x, y)
function pw13PumpkinMini(v, x, y, r) {
  const ctx = v.ctx;
  ctx.fillStyle = '#e8741c'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.8, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,55,10,0.65)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y - r * 0.8, r * 0.4, r * 0.78, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5b7a2a'; ctx.fillRect(x - 1, y - r * 1.75, 2, r * 0.4);
}
// a friendly bat, wings flapping by f (-1..1)
function pw13PumpkinBat(v, x, y, s, f) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#2a1d44';
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 12, -10 - f * 12, sd * 24, -4 - f * 14);
    ctx.quadraticCurveTo(sd * 18, 0, sd * 16, 4); ctx.quadraticCurveTo(sd * 10, 2, sd * 7, 6); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(0, 1, 7, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(-3, -11); ctx.lineTo(-1, -6); ctx.moveTo(5, -5); ctx.lineTo(3, -11); ctx.lineTo(1, -6); ctx.fill();
  v.fillCircle(-2.5, -1, 1.8, '#ffe08a'); v.fillCircle(2.5, -1, 1.8, '#ffe08a');
  ctx.restore();
}
// the backdrop, the same at both ends of the loop: night sky, moon, far farm, the patch, the pond and the hayride
function pw13PumpkinBack(v, t) {
  const ctx = v.ctx, L = pw13PumpkinL, TAU = Math.PI * 2, gy = pw13PumpkinGY;
  const sky = ctx.createLinearGradient(0, 0, 0, v.H);
  sky.addColorStop(0, '#241b4d'); sky.addColorStop(0.45, '#5a3a86'); sky.addColorStop(0.75, '#c46a7a'); sky.addColorStop(1, '#f0915a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, v.W, v.H);
  ctx.fillStyle = '#fff4d8';
  for (let i = 0; i < 16; i++) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(TAU * t / L * (1 + i % 3) + i * 1.7); v.circle(8 + v.rand(i * 3 + 1) * 304, 6 + v.rand(i * 5 + 2) * 60, 0.8 + v.rand(i + 9) * 0.8); ctx.fill(); }
  ctx.globalAlpha = 1;
  // the big harvest moon
  const mx = 52, my = 40;
  v.fillCircle(mx, my, 34, 'rgba(255,170,90,0.16)'); v.fillCircle(mx, my, 26, 'rgba(255,186,100,0.28)'); v.fillCircle(mx, my, 20, '#ffc86e');
  for (const [dx, dy, r] of [[-7, -5, 4], [6, 4, 3], [-2, 9, 2.2], [9, -8, 2]]) v.fillCircle(mx + dx, my + dy, r, '#f5b357');
  // a bat flaps across early in the loop (off screen at both ends, so out of the way of the leapfrog and the payoff)
  const bu = v.seg(t, 0, 2.1); if (bu > 0 && bu < 1) pw13PumpkinBat(v, -24 + bu * 368, 24 + Math.sin(bu * TAU) * 8, 0.55, Math.sin(t * 22) * 0.8);
  // far hills with a barn (lit window) and a windmill
  const hy = x => 112 + Math.sin(x * 0.02 + 1) * 7 + Math.sin(x * 0.047) * 3;
  ctx.fillStyle = '#5a3f78'; ctx.beginPath(); ctx.moveTo(0, v.H); for (let x = 0; x <= v.W; x += 10) ctx.lineTo(x, hy(x)); ctx.lineTo(v.W, v.H); ctx.fill();
  ctx.fillStyle = '#3f2c5a';
  const bx = 112, by = hy(112) + 3;
  ctx.beginPath(); ctx.moveTo(bx - 15, by); ctx.lineTo(bx - 15, by - 15); ctx.lineTo(bx - 9, by - 23); ctx.lineTo(bx + 9, by - 23); ctx.lineTo(bx + 15, by - 15); ctx.lineTo(bx + 15, by); ctx.fill();
  v.fillCircle(bx, by - 16, 7, 'rgba(255,207,110,0.25)'); ctx.fillStyle = '#ffcf6e'; ctx.fillRect(bx - 3, by - 19, 6, 5);
  ctx.fillStyle = '#3f2c5a'; const wx = 196, wy = hy(196) + 3; ctx.fillRect(wx - 1.5, wy - 30, 3, 30);
  ctx.save(); ctx.translate(wx, wy - 30); ctx.rotate(TAU * t / L);
  for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-1, 0, 2, 13); ctx.fillRect(-3, 4, 6, 8); }
  ctx.restore();
  // the soil, cut away into a pond under the bridge
  const basin = x => (x > 178 && x < 238 ? 26 * Math.pow(Math.sin(Math.PI * (x - 178) / 60), 0.6) : 0);
  ctx.fillStyle = '#2b4a80'; ctx.fillRect(178, 157, 60, 30);
  ctx.fillStyle = 'rgba(255,200,120,0.4)';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(208 + Math.sin(TAU * t / L * 2 + k) * 2, 161 + k * 5, 11 - k * 3, 1.3, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#4f9a54'; ctx.beginPath(); ctx.ellipse(190, 159, 6, 2, 0, 0.3, TAU - 0.1); ctx.lineTo(190, 159); ctx.fill();
  v.fillCircle(192, 157.5, 1.8, '#ffb3d1');
  ctx.fillStyle = '#4a2f2a'; ctx.beginPath(); ctx.moveTo(0, v.H);
  for (let x = 0; x <= v.W; x += 4) ctx.lineTo(x, (x < 238 ? gy(x) : 150) + basin(x));
  ctx.lineTo(v.W, v.H); ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,20,0.4)'; ctx.lineWidth = 6; ctx.beginPath();
  for (let x = 0; x <= v.W; x += 8) { const y = (x < 238 ? gy(x) : 150) + 18 + basin(x) * 0.5; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  ctx.strokeStyle = v.c.grass; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
  for (const [a, b] of [[0, 180], [236, 320]]) { ctx.beginPath(); for (let x = a; x <= b; x += 4) { const y = (x < 238 ? gy(x) : 150) + 1; if (x === a) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  // patch pumpkins and vines along the way
  ctx.strokeStyle = '#3f7a3c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(4, 152); ctx.quadraticCurveTo(14, 148, 22, 152); ctx.moveTo(60, gy(60) + 2); ctx.quadraticCurveTo(70, gy(70) - 2, 80, gy(80) + 2); ctx.stroke();
  pw13PumpkinMini(v, 10, 152, 6); pw13PumpkinMini(v, 74, gy(74) + 2, 5); pw13PumpkinMini(v, 150, gy(150) + 2, 4.5);
  // the hayride: ramp, posts with a string of glowing jack-o'-lanterns, hay bale at the back
  ctx.fillStyle = '#b87b4c'; ctx.strokeStyle = '#7a4c2c'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(236, 151); ctx.lineTo(255, 128); ctx.lineTo(255, 133); ctx.lineTo(240, 151); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b4630'; ctx.fillRect(254, 34, 4, 94); ctx.fillRect(314, 34, 4, 94);
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(256, 37); ctx.quadraticCurveTo(286, 54, 316, 37); ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const u = (k + 0.5) / 4, px = 256 + 60 * u, py = 37 + 17 * 4 * u * (1 - u) * 0.85 + 6, f = 0.75 + 0.25 * Math.sin(TAU * t / L * 5 + k);
    v.fillCircle(px, py, 7, 'rgba(255,190,90,' + (0.25 * f).toFixed(3) + ')');
    v.fillCircle(px, py, 4, '#ff8a1f'); ctx.fillStyle = 'rgba(255,236,140,' + f.toFixed(3) + ')'; ctx.fillRect(px - 2.2, py - 1.5, 1.6, 1.6); ctx.fillRect(px + 0.6, py - 1.5, 1.6, 1.6); ctx.fillRect(px - 2, py + 1, 4, 1.1);
  }
  ctx.fillStyle = '#d9a63a'; v.rr(302, 110, 22, 18, 4); ctx.fill(); ctx.fillStyle = '#e8bd55'; v.rr(302, 110, 22, 6, 3); ctx.fill();
  ctx.strokeStyle = '#a8761e'; ctx.lineWidth = 1; for (let k = 306; k < 320; k += 4) { ctx.beginPath(); ctx.moveTo(k, 113); ctx.lineTo(k + 1.5, 127); ctx.stroke(); }
  // the wagon's red side boards and wheels
  ctx.fillStyle = '#b8423a'; v.rr(252, 128, 70, 12, 3); ctx.fill(); ctx.fillStyle = '#d65a4a'; ctx.fillRect(252, 130, 70, 3);
  for (const wx2 of [266, 306]) {
    v.fillCircle(wx2, 141, 9, '#3a2a40'); v.fillCircle(wx2, 141, 3.5, '#e8c36a');
    ctx.strokeStyle = '#e8c36a'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.moveTo(wx2 + Math.cos(a) * 3, 141 + Math.sin(a) * 3); ctx.lineTo(wx2 + Math.cos(a) * 8, 141 + Math.sin(a) * 8); ctx.moveTo(wx2 - Math.cos(a) * 3, 141 - Math.sin(a) * 3); ctx.lineTo(wx2 - Math.cos(a) * 8, 141 - Math.sin(a) * 8); }
    ctx.stroke();
  }
}
// the bridge over the pond, sagging by sag where the pumpkin is (at px)
function pw13PumpkinBridge(v, px, sag) {
  const ctx = v.ctx;
  ctx.fillStyle = '#6b4630'; ctx.fillRect(186, 150, 3, 20); ctx.fillRect(228, 150, 3, 20);
  for (let x = 178; x < 238; x += 6) {
    const d = sag * Math.max(0, 1 - Math.abs(x + 3 - px) / 34);
    ctx.fillStyle = x % 12 ? v.c.plank : '#b5743f'; v.rr(x, 150 + d, 5.6, 5, 1.5); ctx.fill();
  }
}
// where everyone is at time t (s): the pumpkin's x, Pip, Bo's lean and the carve
function pw13PumpkinPose(v, t) {
  const R = pw13PumpkinR, e = v.ease;
  let px;
  if (t < 2.0) px = v.lerp(50, 126, e.inOut(v.seg(t, 0.25, 2.0)));
  else if (t < 2.6) px = v.lerp(126, 132, v.seg(t, 2.0, 2.6));
  else if (t < 3.7) px = v.lerp(132, 206, e.inOut(v.seg(t, 2.6, 3.7)));
  else px = v.lerp(206, 270, e.inOut(v.seg(t, 4.15, 4.9)));
  const s = { px, py: pw13PumpkinCY(px), ang: (px - 50) / R, sag: 0, carve: v.seg(t, 5.0, 5.35), sparkle: v.seg(t, 4.85, 5.15) };
  if (px > 180 && px < 236) s.sag = 2.5 * Math.sin(Math.PI * (px - 180) / 56);
  if (px > 180 && px < 236) s.py += s.sag;
  // Bo on top: phi is where on the top Bo stands (+ forward), lean tips the body
  const joy = t > 5.0;
  s.bo = t < 2.0 ? { phi: 0.14, lean: 0.28, mood: 'grit' } : t < 2.6 ? { phi: 0.05, lean: 0, mood: 'wow' } : t < 3.7 ? { phi: -0.14, lean: -0.32, mood: 'grit' }
    : t < 4.15 ? { phi: 0, lean: 0, mood: 'wow' } : t < 4.9 ? { phi: 0.16, lean: 0.3, mood: 'grit' } : { phi: 0, lean: 0, mood: joy ? 'joy' : 'happy' };
  // Pip: pushes from behind, leapfrogs over (a flip over Bo's head), holds it back from the front, leapfrogs back,
  // pushes it up the wagon ramp (a climb takes both of them), then steps back and cheers
  const front = px + R + 6, back = px - R - 7;
  if (t < 2.0) s.pip = { x: back, y: pw13PumpkinGY(back), rot: 0.3, face: 1, mood: 'grit', step: 1 };
  else if (t < 2.6) {
    const u = v.seg(t, 2.0, 2.6), x = v.lerp(back, front, e.inOut(u));
    s.pip = { x, y: v.lerp(pw13PumpkinGY(back), pw13PumpkinGY(front), u) + v.hop(u, 100), rot: e.inOut(v.seg(u, 0.15, 0.85)) * Math.PI * 2, face: 1, mood: 'joy', air: 1 };
  } else if (t < 3.7) s.pip = { x: front, y: pw13PumpkinGY(front) + (front > 180 && front < 236 ? s.sag * 0.4 : 0), rot: -0.3, face: -1, mood: 'grit', step: 1 };
  else if (t < 4.15) {
    const u = v.seg(t, 3.7, 4.15), x = v.lerp(front, back, e.inOut(u));
    s.pip = { x, y: 150 + v.hop(u, 100), rot: -e.inOut(v.seg(u, 0.15, 0.85)) * Math.PI * 2, face: -1, mood: 'joy', air: 1 };
  } else if (t < 4.9) s.pip = { x: back, y: pw13PumpkinGY(back) + (back > 180 && back < 236 ? s.sag * 0.4 : 0), rot: 0.3, face: 1, mood: 'grit', step: 1 };
  else {
    const u = e.inOut(v.seg(t, 4.9, 5.15)), x = v.lerp(back, 226, u);
    s.pip = { x, y: pw13PumpkinGY(x), rot: 0, face: 1, mood: joy ? 'joy' : 'happy', cheer: joy };
  }
  return s;
}
definePreview('Pumpkin Patch Roll', {
  blurb: 'One pushes a giant pumpkin, one rides on top and leans. Roll it to the hayride!',
  loop: pw13PumpkinL, still: 2.3,
  draw(v, t) {
    const L = pw13PumpkinL, ctx = v.ctx, from = L - 0.5;
    pw13PumpkinBack(v, t);
    if (t <= from) { this.scene(v, t); return; }
    const a = v.ease.inOut(v.seg(t, from, L));
    ctx.save(); ctx.globalAlpha *= 1 - a; this.scene(v, t); ctx.restore();
    ctx.save(); ctx.globalAlpha *= a; this.scene(v, 0); ctx.restore();
  },
  scene(v, t) {
    const s = pw13PumpkinPose(v, t), R = pw13PumpkinR, p = s.pip, b = s.bo;
    pw13PumpkinBridge(v, s.px, s.sag);
    pw13PumpkinBall(v, s.px, s.py, s.ang, s.carve);
    if (s.sparkle > 0) for (let i = 0; i < 4; i++) v.star(s.px + Math.cos(t * 20 + i * 1.6) * R * 0.6, s.py + Math.sin(t * 17 + i) * R * 0.4, 5 * (1 - s.sparkle) + 1, '#fff', t * 5);
    // Bo on top, stepping to keep the balance (hops for joy at the end)
    const bx = s.px + Math.sin(b.phi) * R, by = s.py - Math.cos(b.phi) * R + 1;
    const bHop = t > 5.0 ? v.hop(v.phase(t, 0.5), 9) : v.hop(v.phase(t, 0.36), 1.6);
    v.hero(1, bx, by + bHop, { s: 0.9, face: 1, rot: b.lean, mood: b.mood, shadow: false });
    // Pip
    const pHop = p.cheer ? v.hop(v.phase(t, 0.5, 0.25), 9) : p.step ? v.hop(v.phase(t, 0.4), 2) : 0;
    v.hero(0, p.x, p.y + pHop, { s: 0.9, face: p.face, rot: p.rot, mood: p.mood, shadow: !p.air, sq: p.step ? 0.08 : 0 });
    if (p.step && t > 0.3) v.puff(p.x - 6 * p.face, p.y, v.phase(t, 0.4));
    // the beats, big and short
    if (t > 0.35 && t < 1.9) v.label('PUSH!', Math.max(30, p.x - 6), p.y - 38, 15, v.c.gold);
    if (t > 2.0 && t < 2.65) v.label('LEAPFROG!', 214, 52, 15, '#bfe8ff');
    if (t > 2.75 && t < 3.65) v.label('SLOW...', 200, 44, 15, '#bfe8ff');
    if (t > 3.7 && t < 4.15) v.label('LEAPFROG!', 112, 60, 15, '#bfe8ff');
    if (t > 4.2 && t < 4.9) v.label('PUSH!', 190, 112, 15, v.c.gold);
    if (t > 5.05) {
      const pop = v.ease.back(v.seg(t, 5.05, 5.35));
      v.label('HAYRIDE!', 196, 30, 18 * pop, v.c.gold);
      v.confetti(s.px, s.py - R, v.seg(t, 5.05, 6.2));
    }
  },
});
/* ----- END 13-1 Pumpkin Patch Roll ----- */

/* ----- BEGIN 13-2 Graveyard Bone Hunt ----- */
// Big Bert strides through the valley of crosses with Pip and Bo on his head and his shoulder; Old Hush sends sleepy
// stars, Bo swats two, the third makes Bert nod off, Pip drums him awake; the whole band marches along in front
definePreview('Graveyard Bone Hunt', {
  blurb: 'Dig up a skeleton band, sneak past a very grumpy ghost, wake a giant, and play a concert on a flying ghost train!',
  loop: 8, still: 2.12,
  draw(v, t) {
    const ctx = v.ctx, TAU = Math.PI * 2, fade = v.seg(t, 7.2, 8), step = t / 8 * TAU * 6, X = 196, Y = 62 + Math.abs(Math.sin(step)) * -3, nap = v.seg(t, 4.5, 5) * (1 - v.seg(t, 6.1, 6.3));
    v.scene('gbvalley', 560 + t * 26); if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; v.scene('gbvalley', 560 + (t - 8) * 26); ctx.restore(); }
    const swat = q => v.seg(t, q - 0.12, q + 0.16), star = [[2.1, 262, 74], [3.35, 258, 70], [4.5, 214, 86]];
    v.game(() => {
      // Old Hush, far too cross to look where he floats
      ctx.save(); ctx.translate(46 + Math.sin(t / 8 * TAU) * 6, 62 + Math.sin(t / 8 * TAU * 3) * 4); ctx.scale(-0.44, 0.44); GBHart.hush({ look: 0.6, shh: 1, s: 1 }); ctx.restore();
      ctx.save(); ctx.translate(X, Y); ctx.scale(0.5, 0.5); GBHart.bert({ k: 1, step, sleepy: nap * 3 + v.seg(t, 4, 4.5) * 0.5 * (1 - nap) * (t < 5 ? 1 : 0), nap: nap > 0.95, yawn: v.seg(t, 4.5, 4.8) * (1 - v.seg(t, 5, 5.3)) }); ctx.restore();
      star.forEach(([q, sx, sy], i) => { const u = v.seg(t, q - 1.5, q); if (u <= 0 || (u >= 1 && i === 2)) return; const k = v.seg(t, q, q + 0.7); if (k >= 1) return; const x = u < 1 ? v.lerp(344, sx, u) : sx + k * 90, y = u < 1 ? v.lerp(38 + i * 14, sy, u) + Math.sin(u * 9) * 5 : sy - k * 70; v.glow(x, y, 20, '#bfe0ff', 0.5 * (1 - k)); ctx.globalAlpha = 1 - k; pw13Put(v, 'gbz', 60, 60, 30, 30, x, y, u < 1 ? Math.sin(u * 8) * 0.25 : k * 9, c => { const P = r => { c.beginPath(); for (let n = 0; n < 10; n++) { const a = -1.5708 + n * 0.6283, l = n & 1 ? r * 0.56 : r; c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.closePath(); }; c.lineJoin = 'round'; P(21); c.fillStyle = c.strokeStyle = '#1c2a54'; c.lineWidth = 6; c.stroke(); c.fill(); const g = c.createRadialGradient(4, -5, 2, 0, 0, 22); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8fc0f8'); P(20); c.fillStyle = c.strokeStyle = g; c.lineWidth = 2; c.stroke(); c.fill(); c.strokeStyle = '#1c2a54'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const e of [-6, 6]) { c.beginPath(); c.arc(e, -2, 3.4, 0.3, 2.84); c.stroke(); } }, 0.5); ctx.globalAlpha = 1; });
    });
    // the two of them
    const drum = v.seg(t, 5.2, 5.3) * (1 - v.seg(t, 6.2, 6.3)), by = Y + 47, bang = Math.abs(Math.sin(t * 16)) * drum, sw = Math.max(...star.slice(0, 2).map(q => { const k = swat(q[0]); return k > 0 && k < 1 ? k : 0; })), hopB = v.seg(t, 1.8, 2.4), hopC = v.seg(t, 3.05, 3.65), air = (hopB > 0 && hopB < 1) || (hopC > 0 && hopC < 1), yB = by + v.hop(hopB, 22) + v.hop(hopC, 24);
    v.hero(0, X - 8, Y + 1, { s: 0.92, face: 1, sq: bang * 0.24, mood: nap > 0.2 ? (drum ? 'fierce' : 'wow') : 'joy', shadow: false, vx: 0, air: false });
    v.hero(1, X + 50, yB, { s: 0.92, face: 1, mood: sw ? 'fierce' : nap > 0.2 ? 'wow' : 'happy', shadow: false, vx: 0, air });
    v.game(() => {
      if (sw) { ctx.save(); ctx.translate(X + 54, yB - 13); ctx.strokeStyle = '#5aa0ff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = 0.7 * (1 - sw); ctx.beginPath(); ctx.arc(0, 0, 25, -2.6 + sw * 2, -1.5 + sw * 2.4); ctx.stroke(); ctx.globalAlpha = 1; ctx.rotate(-0.8 + sw * 2.4); ctx.translate(0, -17); ctx.rotate(1.57); PICKUP_ART.gbbone(ctx, 0.36); ctx.restore(); }
      // the hill in front, and the band on it
      const hy = x => 163 + Math.sin(x * 0.016 + 0.6) * 4; pw13Put(v, 'gbhill', 324, 40, 2, 22, 0, 163, 0, c => { const top = x => Math.sin(x * 0.016 + 0.6) * 4, g = c.createLinearGradient(0, -6, 0, 18); g.addColorStop(0, '#3a6a58'); g.addColorStop(0.3, '#24384a'); g.addColorStop(1, '#141a30'); c.beginPath(); c.moveTo(-2, 18); for (let x = -2; x <= 322; x += 6) c.lineTo(x, top(x)); c.lineTo(322, 18); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#8fd8a0'; c.lineWidth = 1.6; c.beginPath(); for (let x = -2; x <= 322; x += 6) c.lineTo(x, top(x)); c.stroke(); });
      for (let i = 0; i < 46; i++) { const x = ((i * 23 - t * 46 * 2.875) % 368 + 368) % 368 - 20, y = hy(x); ctx.strokeStyle = i % 3 ? '#6fbf8a' : '#a8e0a0'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const q of [-2, 0, 2]) { ctx.moveTo(x, y + 1); ctx.lineTo(x + q, y - 4 - (i * 7 % 4)); } ctx.stroke(); }
      ['horn', 'xylo', 'bones', 'drum'].forEach((who, i) => { const x = 34 + i * 34; ctx.save(); ctx.translate(x, hy(x) + 2); ctx.scale(0.66, 0.66); GBHart.skel({ who, b: t * 2, walk: step * 1.5 + i * 1.6, play: 1 }); ctx.restore(); });
      ctx.save(); ctx.translate(278, hy(278) + 2); ctx.scale(0.66, 0.66); GBHart.dog({ run: step * 2, wag: 1 }); ctx.restore();
      for (let i = 0; i < 8; i++) { const u = v.phase(t, 2, i / 4), x = 40 + (i % 4) * 34 - u * 16 + Math.sin(u * 7 + i) * 4; GBHset.note(x, 122 - u * 34, 0.5, i % 2, ['#ffd070', '#ffb0c0', '#a8f0d8', '#c8dcff'][i % 4], Math.sin(u * Math.PI)); }
    });
    for (const [q, x, y] of star.slice(0, 2)) if (t > q && t < q + 0.5) { v.sparkle(x, y, v.seg(t, q, q + 0.5)); v.label('Swat!', x + 14, y - 22 - v.seg(t, q, q + 0.5) * 8, 13, '#cfe6ff'); }
    if (nap > 0.4 && !drum) for (let i = 0; i < 3; i++) { const u = v.phase(t, 1.2, i / 3); ctx.globalAlpha = Math.sin(u * Math.PI); v.label('z', X + 40 + u * 14, Y + 18 - u * 26, 9 + u * 7, '#dbe8ff'); ctx.globalAlpha = 1; }
    if (drum) v.label('Wake up!', X - 8, Y - 38, 15, '#ffb070');
    if (t > 6.3 && t < 7.1) v.sparkle(X + 12, Y + 22, v.seg(t, 6.3, 7.1));
  },
});
/* ----- END 13-2 Graveyard Bone Hunt ----- */

/* ----- BEGIN 13-3 Haunted Mansion ----- */
// side-on, one dim mansion room: Pip holds the flashlight, Bo hops. The light lands on Bo first ("Eep!", frozen), then
// Pip lifts it over Bo's head and the two sleepy ghosts wake up minty; light off, Bo hops up them to the balcony, where
// a haunted portrait swaps Pip and Bo in purple smoke. Now Pip leans over the edge and shines down, the ghosts wake
// again, Bo hops up, and the door opens for both. The ghosts doze off as the loop wraps, so it starts over seamlessly.
const pw13MansionL = 7.2, pw13MansionFloor = 160, pw13MansionLedge = 64, pw13MansionEdge = 222;
// the two sleepy ghost platforms: left x, top y, width, and the times they wake and doze (twice per loop)
const pw13MansionGhosts = [
  { x: 136, y: 124, w: 38, wake: [1.12, 4.12], doze: [3.2, 6.85], ph: 0.4 },
  { x: 180, y: 94, w: 38, wake: [1.26, 4.0], doze: [3.2, 6.85], ph: 1.9 },
];
// how awake ghost g is at time t: 0 asleep, 1 awake (with a pop just after waking and a flicker before dozing off)
function pw13MansionAwake(g, t) {
  for (let i = 0; i < 2; i++) {
    if (t >= g.wake[i] && t < g.doze[i]) {
      const left = g.doze[i] - t, since = t - g.wake[i];
      return { a: left < 0.35 ? (Math.sin(t * 40) > 0 ? 1 : 0.35) : 1, pop: since < 0.25 ? since / 0.25 : 1 };
    }
  }
  return { a: 0, pop: 1 };
}
// a sheet-ghost platform: lying flat, scalloped hem; asleep it is a faint dotted outline with closed eyes and a "z"
function pw13MansionGhost(v, g, t) {
  const ctx = v.ctx, st = pw13MansionAwake(g, t), w = g.w, h = 11;
  const bob = Math.sin(t * Math.PI * 2 / 1.8 + g.ph) * 1.2, x = g.x, y = g.y + bob;
  const path = () => {
    ctx.beginPath(); ctx.moveTo(x + 2, y + h); ctx.lineTo(x + 2, y + 5); ctx.quadraticCurveTo(x + 2, y, x + 8, y);
    ctx.lineTo(x + w - 8, y); ctx.quadraticCurveTo(x + w - 2, y, x + w - 2, y + 5); ctx.lineTo(x + w - 2, y + h);
    const n = 4, sw = (w - 4) / n;
    for (let k = n - 1; k >= 0; k--) ctx.quadraticCurveTo(x + 2 + sw * (k + 0.5), y + h + 5, x + 2 + sw * k, y + h);
    ctx.closePath();
  };
  const cx = x + w / 2;
  ctx.save();
  const a0 = ctx.globalAlpha;
  if (st.a <= 0) {
    ctx.globalAlpha = a0 * (0.62 + 0.12 * Math.sin(t * 3 + g.ph));
    ctx.fillStyle = 'rgba(215,247,255,0.16)'; path(); ctx.fill();
    ctx.strokeStyle = '#d7f7ff'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); path(); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (const ex of [cx - 6, cx + 6]) { ctx.beginPath(); ctx.arc(ex, y + 4.5, 2.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    const zp = v.phase(t, 1.8, g.ph / 3) * 1.8;
    if (zp < 1.2) { ctx.globalAlpha = a0 * 0.85 * Math.sin(zp / 1.2 * Math.PI); v.text('z', x + w - 4 + zp * 5, y - 5 - zp * 8, 10, '#d7f7ff', 'center', true); }
  } else {
    const s = v.ease.back(st.pop);
    ctx.globalAlpha = a0 * st.a;
    ctx.translate(cx, y + h / 2); ctx.scale(0.7 + 0.3 * s, 0.7 + 0.3 * s); ctx.translate(-cx, -(y + h / 2));
    ctx.fillStyle = 'rgba(140,255,215,0.2)'; ctx.beginPath(); ctx.ellipse(cx, y + 7, w * 0.68, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8fff0'; path(); ctx.fill();
    ctx.strokeStyle = '#3fbf96'; ctx.lineWidth = 1.6; path(); ctx.stroke();
    ctx.fillStyle = v.c.ink;
    for (const ex of [cx - 6, cx + 6]) { ctx.beginPath(); ctx.ellipse(ex, y + 4.5, 1.9, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    v.fillCircle(cx - 11, y + 7.5, 1.8, 'rgba(255,140,170,0.7)'); v.fillCircle(cx + 11, y + 7.5, 1.8, 'rgba(255,140,170,0.7)');
    ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, y + 6.5, 2.4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  }
  ctx.restore();
  if (st.a > 0 && st.pop < 1) v.sparkle(x + w + 2, y - 4, st.pop, '#c8fff0', 6);
}
// the room, the same at both ends of the loop: wallpaper, the moon window, a candle, the floor, the pit and the balcony
function pw13MansionBack(v, t) {
  const ctx = v.ctx, F = pw13MansionFloor, Lg = pw13MansionLedge, E = pw13MansionEdge;
  const gr = ctx.createLinearGradient(0, 0, 0, v.H); gr.addColorStop(0, '#45306c'); gr.addColorStop(1, '#2c1f4a');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, v.W, v.H);
  ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.beginPath(); for (let x = 6; x < v.W; x += 22) ctx.rect(x, 0, 7, v.H); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.08)'; ctx.beginPath();
  for (let y = 12; y < v.H; y += 20) for (let x = (y / 20) % 2 > 0.5 ? 11 : 0; x < v.W; x += 22) { ctx.moveTo(x, y - 3); ctx.lineTo(x + 2.5, y); ctx.lineTo(x, y + 3); ctx.lineTo(x - 2.5, y); ctx.closePath(); }
  ctx.fill();
  // the arched window with the big orange moon and a tiny bat
  const wx = 66, wy = 18, ww = 40, wh = 64;
  ctx.fillStyle = '#1b1430'; ctx.beginPath(); ctx.moveTo(wx - ww / 2 - 4, wy + wh + 3); ctx.lineTo(wx - ww / 2 - 4, wy + ww / 2); ctx.arc(wx, wy + ww / 2, ww / 2 + 4, Math.PI, 0); ctx.lineTo(wx + ww / 2 + 4, wy + wh + 3); ctx.closePath(); ctx.fill();
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, '#2b2155'); sky.addColorStop(1, '#b05e7c');
  ctx.fillStyle = sky; ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx - ww / 2, wy + ww / 2); ctx.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww / 2, wy + wh); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  v.fillCircle(wx + 5, wy + 24, 17, 'rgba(255,160,80,0.35)'); v.fillCircle(wx + 5, wy + 24, 11, '#ffb867'); v.fillCircle(wx + 2, wy + 21, 2.5, 'rgba(200,110,50,0.45)');
  const bx = wx - 26 + v.phase(t, pw13MansionL) * 52, by = wy + 44 + Math.sin(t * 3) * 3, fl = Math.sin(t * 18) * 3;
  ctx.fillStyle = '#1b1430'; ctx.beginPath(); ctx.moveTo(bx - 7, by - fl); ctx.quadraticCurveTo(bx - 3, by - 2, bx, by + 1); ctx.quadraticCurveTo(bx + 3, by - 2, bx + 7, by - fl); ctx.quadraticCurveTo(bx + 3, by + 3, bx, by + 3); ctx.quadraticCurveTo(bx - 3, by + 3, bx - 7, by - fl); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1b1430'; ctx.fillRect(wx - 1.5, wy + 2, 3, wh); ctx.fillRect(wx - ww / 2, wy + wh * 0.58, ww, 3);
  // cobweb in the corner
  ctx.strokeStyle = 'rgba(230,225,255,0.3)'; ctx.lineWidth = 0.9; ctx.beginPath();
  for (let k = 0; k < 4; k++) { const a = k / 3 * Math.PI / 2; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); }
  for (const r of [10, 18, 26]) { ctx.moveTo(r, 0); for (let k = 1; k <= 3; k++) { const a = k / 3 * Math.PI / 2, q = r * (k % 2 ? 0.85 : 1); ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }
  ctx.stroke();
  // the pit: a dark drop between the floor and the balcony
  const pit = ctx.createLinearGradient(0, 110, 0, v.H); pit.addColorStop(0, 'rgba(14,8,28,0)'); pit.addColorStop(1, 'rgba(14,8,28,0.85)');
  ctx.fillStyle = pit; ctx.fillRect(128, 110, E - 128, v.H - 110);
  // the floor (left) and the balcony wall (right): plum stone with a wooden floorboard top
  const slab = (x, y, w, h) => {
    ctx.fillStyle = '#4a3352'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); for (let ty = y + 12; ty < y + h; ty += 16) for (let tx = x + ((ty - y) / 16 % 2 ? 4 : 12); tx < x + w - 4; tx += 18) ctx.rect(tx, ty, 14, 11); ctx.fill();
    ctx.fillStyle = '#6b4127'; ctx.fillRect(x, y, w, 7); ctx.fillStyle = '#9b6a40'; ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = 'rgba(255,230,180,0.28)'; ctx.fillRect(x, y, w, 1.2);
    ctx.fillStyle = 'rgba(60,30,15,0.5)'; for (let tx = x + 10; tx < x + w; tx += 26) ctx.fillRect(tx, y + 1, 1.5, 4);
  };
  slab(0, F, 128, v.H - F); slab(E, Lg, v.W - E, v.H - Lg);
  // a red carpet runner on the balcony and a balcony rail
  ctx.fillStyle = '#7a2238'; ctx.fillRect(E + 6, Lg - 2, v.W - E - 6, 2);
  // a candle stand by the window (with a warm glow)
  const cx = 18, fy = F, fk = Math.sin(t * 9) * 0.8;
  v.fillCircle(cx, fy - 36, 22, 'rgba(255,170,80,0.12)');
  ctx.fillStyle = '#8a6a2a'; ctx.fillRect(cx - 6, fy - 3, 12, 3); ctx.fillRect(cx - 1.5, fy - 24, 3, 22); ctx.fillRect(cx - 8, fy - 26, 16, 2.5);
  for (const dx of [-6, 0, 6]) {
    ctx.fillStyle = '#f4ead2'; ctx.fillRect(cx + dx - 1.5, fy - 34, 3, 8);
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(cx + dx, fy - 37.5 + fk * 0.3, 1.9, 3.6 + fk * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  }
  // dim the whole room: only the candle, the moon and the flashlight light it
  ctx.fillStyle = 'rgba(10,6,24,0.3)'; ctx.fillRect(0, 0, v.W, v.H);
}
// the haunted portrait (a ghost with a moustache whose eyes follow lookX); glow 0..1 lights it up purple
function pw13MansionPortrait(v, x, y, glow, lookX, t) {
  const ctx = v.ctx, w = 24, h = 28, look = v.clamp((lookX - x) / 80, -1, 1) * 1.8;
  v.fillCircle(x, y + h / 2, 26, 'rgba(185,120,255,' + (0.16 + 0.06 * Math.sin(t * 3) + glow * 0.45).toFixed(3) + ')');
  ctx.fillStyle = '#7a5a1a'; v.rr(x - w / 2 - 4, y - 4, w + 8, h + 8, 3); ctx.fill();
  ctx.fillStyle = '#e0b85a'; v.rr(x - w / 2 - 2.5, y - 2.5, w + 5, h + 5, 2); ctx.fill();
  ctx.fillStyle = '#5a3a8a'; ctx.fillRect(x - w / 2, y, w, h);
  ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.arc(x, y + 12, 7.5, Math.PI, 0); ctx.lineTo(x + 7.5, y + h - 2); ctx.lineTo(x - 7.5, y + h - 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = v.c.ink; v.circle(x - 2.6 + look, y + 11, 1.4); ctx.fill(); v.circle(x + 2.6 + look, y + 11, 1.4); ctx.fill();
  ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 6, y + 13.5); ctx.quadraticCurveTo(x - 4, y + 17.5, x, y + 15); ctx.quadraticCurveTo(x + 4, y + 17.5, x + 6, y + 13.5); ctx.stroke();
  if (glow > 0) {
    ctx.save(); ctx.globalAlpha *= glow; ctx.strokeStyle = '#d6b8ff'; ctx.lineWidth = 1.8;
    for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(x, y + h / 2, 20 + k * 6, t * 6 + k * 2, t * 6 + k * 2 + 3.6); ctx.stroke(); }
    ctx.restore();
  }
}
// the arched door with a jack-o'-lantern knocker; open 0..1 makes it glow
function pw13MansionDoor(v, x, y, open) {
  const ctx = v.ctx, w = 24, h = 34, top = y - h;
  const arch = (dx, r) => { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r, top + 12 + dx); ctx.arc(x, top + 12 + dx, r, Math.PI, 0); ctx.lineTo(x + r, y); ctx.closePath(); };
  ctx.fillStyle = '#2a1a14'; arch(-2, w / 2 + 3); ctx.fill();
  ctx.fillStyle = '#7a4a2a'; arch(0, w / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - 4, top + 4); ctx.lineTo(x - 4, y); ctx.moveTo(x + 4, top + 4); ctx.lineTo(x + 4, y); ctx.stroke();
  v.fillCircle(x, top + 18, 4.5, '#ff8a2a');
  ctx.fillStyle = '#ffe36a'; ctx.fillRect(x - 2.5, top + 16.5, 1.8, 1.8); ctx.fillRect(x + 0.8, top + 16.5, 1.8, 1.8); ctx.fillRect(x - 2, top + 19.5, 4, 1);
  if (open > 0) {
    ctx.save(); const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * open;
    const g = ctx.createLinearGradient(0, top, 0, y); g.addColorStop(0, '#fff2c4'); g.addColorStop(1, v.c.glow);
    ctx.fillStyle = g; arch(0, w / 2); ctx.fill();
    ctx.globalAlpha = a0 * open * 0.4; v.fillCircle(x, y - 16, 30, v.c.glow);
    ctx.restore();
  }
}
// the flashlight's warm cone from (ox, oy) along angle a, cut off by the stone (and at len)
function pw13MansionBeam(v, ox, oy, a, half, len, on) {
  if (on <= 0) return;
  const ctx = v.ctx;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, pw13MansionEdge, pw13MansionFloor); ctx.rect(128, pw13MansionFloor, pw13MansionEdge - 128, v.H); ctx.rect(pw13MansionEdge, 0, v.W, pw13MansionLedge); ctx.clip();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= on;
  const g = ctx.createRadialGradient(ox, oy, 3, ox, oy, len);
  g.addColorStop(0, 'rgba(255,236,150,0.6)'); g.addColorStop(0.65, 'rgba(255,220,120,0.3)'); g.addColorStop(1, 'rgba(255,210,110,0.08)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, len, a - half, a + half); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// the flashlight itself, lens at (x, y) pointing along a; the holder's arm reaches to it from (sx, sy)
function pw13MansionLamp(v, sx, sy, x, y, a, on) {
  const ctx = v.ctx;
  v.line(sx, sy, x - Math.cos(a) * 7, y - Math.sin(a) * 7, v.c.pipDark, 4.5);
  v.line(sx, sy, x - Math.cos(a) * 7, y - Math.sin(a) * 7, v.c.pip, 2.6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#5a5a72'; v.rr(-10, -2.8, 10, 5.6, 1.5); ctx.fill();
  ctx.fillStyle = '#8a8aa8'; v.rr(-2, -4, 4.5, 8, 1.5); ctx.fill();
  ctx.fillStyle = on > 0.5 ? '#fff4b0' : '#3a3a4a'; ctx.fillRect(2, -3.2, 2, 6.4);
  ctx.restore();
}
// purple smoke puffing up at (x, y), k = 0..1
function pw13MansionSmoke(v, x, y, k) {
  if (k <= 0 || k >= 1) return;
  const ctx = v.ctx;
  ctx.save(); ctx.globalAlpha *= Math.sin(k * Math.PI);
  for (let q = 0; q < 7; q++) {
    const a = q / 7 * Math.PI * 2 + k * 2, r = 6 + k * 12;
    v.fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 7 + 4 * k, q % 2 ? '#b98cff' : '#d6b8ff');
  }
  v.fillCircle(x, y, 10 + 4 * k, '#c9a6ff');
  ctx.restore();
}
// a hop from (x0, y0) to (x1, y1) over k = 0..1, clearing the higher end by `over` px
function pw13MansionHop(v, k, x0, y0, x1, y1, over = 10) {
  const h = Math.max(0, (y0 - y1) / 2) + over;
  return [v.lerp(x0, x1, k), v.lerp(y0, y1, k) + v.hop(k, h)];
}
definePreview('Haunted Mansion', {
  blurb: 'One shines the light to wake sleepy ghosts, the other hops up on them!',
  loop: pw13MansionL, still: 1.42,
  draw(v, t) {
    const L = pw13MansionL, k = t / L, from = 0.952, ctx = v.ctx;
    pw13MansionBack(v, t);
    if (k <= from) { this.scene(v, t, 3); return; }
    // the crossfade back to the start: the props that never move are drawn once at full strength (the ghosts are
    // asleep and bob on a 1.8 s beat that fits the loop; the portrait's eyes swing back to Bo, the door's glow dims),
    // and only Pip, Bo and the cheering fade between the two passes
    const a = v.ease.inOut(v.seg(k, from, 1));
    this.props(v, t, v.lerp(250, 108, a), 0, 1 - a);
    ctx.save(); ctx.globalAlpha *= 1 - a; this.scene(v, t, 2); ctx.restore();
    ctx.save(); ctx.globalAlpha *= a; this.scene(v, 0, 2); ctx.restore();
  },
  // the ghosts, the portrait (eyes on lookX, glow pg) and the door (open 0..1)
  props(v, t, lookX, pg, open) {
    for (const g of pw13MansionGhosts) pw13MansionGhost(v, g, t);
    pw13MansionPortrait(v, 200, 12, pg, lookX, t);
    pw13MansionDoor(v, 302, pw13MansionLedge, open);
  },
  // parts: 1 the props, 2 Pip, Bo, the light and the effects, 3 both
  scene(v, t, parts) {
    const ctx = v.ctx, F = pw13MansionFloor, Lg = pw13MansionLedge, E = pw13MansionEdge, Gs = pw13MansionGhosts;
    const G1 = Gs[0], G2 = Gs[1], bob = g => Math.sin(t * Math.PI * 2 / 1.8 + g.ph) * 1.2;
    const top1 = G1.y + bob(G1), top2 = G2.y + bob(G2), c1 = G1.x + G1.w / 2, c2 = G2.x + G2.w / 2;
    const SWAP = 242;   // where Bo stands under the portrait when it swaps him with Pip
    // ----- Bo (the mover): where his feet are
    const hop = (a, b, x0, y0, x1, y1) => { const kk = v.ease.inOut(v.seg(t, a, b)); return pw13MansionHop(v, kk, x0, y0, x1, y1); };
    let bx, by, bAir = false, bLand = -9, bFace = 1;
    if (t < 1.55) { bx = 108; by = F; }
    else if (t < 1.95) { [bx, by] = hop(1.55, 1.95, 108, F, c1, top1); bAir = true; }
    else if (t < 2.05) { bx = c1; by = top1; bLand = 1.95; }
    else if (t < 2.42) { [bx, by] = hop(2.05, 2.42, c1, top1, c2, top2); bAir = true; }
    else if (t < 2.5) { bx = c2; by = top2; bLand = 2.42; }
    else if (t < 2.88) { [bx, by] = hop(2.5, 2.88, c2, top2, 238, Lg); bAir = true; }
    else if (t < 3.24) { bx = v.lerp(238, SWAP, v.ease.out(v.seg(t, 2.88, 3.0))); by = Lg; bLand = 2.88; }
    else if (t < 4.5) { bx = 92; by = F; }
    else if (t < 4.88) { [bx, by] = hop(4.5, 4.88, 92, F, c1, top1); bAir = true; }
    else if (t < 4.98) { bx = c1; by = top1; bLand = 4.88; }
    else if (t < 5.34) { [bx, by] = hop(4.98, 5.34, c1, top1, c2, top2); bAir = true; }
    else if (t < 5.42) { bx = c2; by = top2; bLand = 5.34; }
    else if (t < 5.8) { [bx, by] = hop(5.42, 5.8, c2, top2, 240, Lg); bAir = true; }
    else { bx = v.lerp(240, 250, v.ease.inOut(v.seg(t, 5.8, 6.0))); by = Lg; bLand = 5.8; }
    if (t > 2.95 && t < 3.24) bFace = -1;   // turns to the portrait... and to Pip
    // ----- Pip (the holder): where Pip is and what the light does
    let px, py, pFace = 1, pRot = 0, light = 0, lx, ly, la, len, sx, sy, half = 0.19;
    if (t < 3.24) {
      px = t < 1.6 ? 46 : v.lerp(46, 92, v.ease.inOut(v.seg(t, 1.6, 2.6))); py = F;
      const lift = v.ease.inOut(v.seg(t, 0.98, 1.3)) * (1 - v.ease.inOut(v.seg(t, 1.6, 1.85)));
      sx = px + 7; sy = py - 13;
      lx = px + 13 + lift * 0; ly = py - 13 - lift * 20;
      la = -0.19 * lift; len = v.lerp(bx - 9 - lx, 175, lift);
      light = v.seg(t, 0.34, 0.4) * (1 - v.seg(t, 1.5, 1.58));
    } else {
      // after the swap: Pip is on the balcony, walks to the edge, leans over and shines down
      const walk = v.ease.inOut(v.seg(t, 3.45, 3.78)), go = v.ease.inOut(v.seg(t, 4.5, 5.3));
      px = go > 0 ? v.lerp(230, 276, go) : v.lerp(SWAP, 230, walk); py = Lg;
      pFace = go > 0 ? 1 : -1;
      const lean = v.ease.out(v.seg(t, 3.78, 3.92)) * (1 - v.ease.inOut(v.seg(t, 4.4, 4.55)));
      pRot = -0.32 * lean;
      sx = px - 6; sy = py - 14;
      lx = px - 8 - lean * 10; ly = py - 10 + lean * 6;
      la = Math.PI - 0.95 * lean - 0.05; len = 104; half = 0.21;
      light = v.seg(t, 3.9, 3.96) * (1 - v.seg(t, 4.36, 4.44));
      if (go > 0) { sx = px + 6; lx = px + 10; ly = py - 10; la = 0; }
    }
    const eep = t > 0.38 && t < 1.2;
    // ----- the light, the ghosts, the portrait and the door
    if (parts & 2) pw13MansionBeam(v, lx, ly, la, half, len, light);
    if (parts & 1) this.props(v, t, bx, v.seg(t, 2.95, 3.12) * (1 - v.seg(t, 3.4, 3.6)), v.ease.out(v.seg(t, 6.0, 6.25)));
    if (!(parts & 2)) return;
    // ----- the swap: both vanish in purple smoke and come back in each other's place
    const sw = v.seg(t, 3.12, 3.62), gone = t > 3.2 && t < 3.3;
    const fadeOut = 1 - v.seg(t, 3.12, 3.22), fadeIn = v.seg(t, 3.28, 3.4);
    const heroA = t < 3.24 ? fadeOut : fadeIn;
    // ----- Pip
    const pHop = t > 6.1 ? v.hop(v.phase(t - 6.1, 0.5), 9) : 0;
    const pMood = t > 6.05 ? 'joy' : eep ? 'wow' : t > 3.9 && t < 4.4 ? 'grit' : 'happy';
    if (!gone) {
      v.hero(0, px, py + pHop, { face: pFace, rot: pRot, mood: pMood, alpha: heroA });
      if (t < 4.5 || light > 0) { ctx.save(); ctx.globalAlpha *= heroA; pw13MansionLamp(v, sx, sy + pHop, lx, ly + pHop, la, light); ctx.restore(); }
    }
    // ----- Bo
    const jit = eep ? Math.sin(t * 70) * 1.1 : 0, land = v.seg(t, bLand, bLand + 0.12);
    const bSq = bAir ? -0.12 : land > 0 && land < 1 ? 0.25 * (1 - land) : eep ? -0.15 : 0;
    const bHop = t > 6.15 ? v.hop(v.phase(t - 6.15, 0.5, 0.25), 9) : 0;
    const bMood = eep ? 'wow' : t > 6.05 ? 'joy' : 'happy';
    if (!gone) v.hero(1, bx + jit, by + bHop, { face: bFace, sq: bSq, mood: bMood, alpha: heroA });
    if (eep) {
      // the spooked shiver: little lines on both sides and a sweat drop
      const j = Math.sin(t * 50) * 1.2;
      for (const d of [-1, 1]) for (let q = 0; q < 2; q++) v.line(bx + d * (15 + q * 4) + j, by - 20 + q * 7, bx + d * (18 + q * 4) + j, by - 15 + q * 7, 'rgba(255,255,255,0.9)', 1.6);
      ctx.fillStyle = '#8fd8ff'; ctx.beginPath(); ctx.moveTo(bx + 11, by - 30); ctx.quadraticCurveTo(bx + 14.5, by - 25, bx + 11, by - 23.5); ctx.quadraticCurveTo(bx + 7.5, by - 25, bx + 11, by - 30); ctx.fill();
      const pop = v.ease.back(v.seg(t, 0.4, 0.55));
      v.label('Eep!', bx + 2, by - 44, 17 * pop, '#fff');
    }
    pw13MansionSmoke(v, 92, F - 12, sw); pw13MansionSmoke(v, SWAP, Lg - 12, sw);
    if (sw > 0 && sw < 1) {
      // two sparks cross over on a purple arc: Pip's goes up, Bo's comes down
      const u = v.ease.inOut(v.seg(t, 3.18, 3.36));
      const arc = (q) => [v.lerp(92, SWAP, q), v.lerp(F - 14, Lg - 14, q) - Math.sin(q * Math.PI) * 40];
      if (u > 0 && u < 1) { const [ax, ay] = arc(u), [cx2, cy2] = arc(1 - u); v.fillCircle(ax, ay, 5, v.c.pip); v.fillCircle(cx2, cy2, 5, v.c.bo); v.star(ax, ay, 3, '#fff'); v.star(cx2, cy2, 3, '#fff'); }
      v.label('Swap!', 150, 34, 15 * v.ease.back(v.seg(t, 3.15, 3.3)), '#d6b8ff');
    }
    if (t > 2.95 && t < 3.16) v.pill('⇄', 236, 20, { size: 11, col: v.c.gold });
    // ----- the payoff: the door glows open, hearts and confetti
    if (t > 6.0) {
      v.heart(263, 30 - v.seg(t, 6.1, 6.9) * 6, 5 * v.ease.back(v.seg(t, 6.05, 6.25)));
      v.confetti(302, 36, v.seg(t, 6.05, 6.95), 18);
      v.label('Hooray!', 262, 13, 17 * v.ease.back(v.seg(t, 6.05, 6.25)), v.c.gold);
    }
  },
});
/* ----- END 13-3 Haunted Mansion ----- */

/* ----- BEGIN 13-4 Broomstick Race ----- */
// Pictures for the previews of Worlds 13 to 15: anything painted once and copied, and a level's own backdrop at card size
const pw13Pics = {};
function pw13Pic(key, w, h, ox, oy, fn, k = 2) { let cv = pw13Pics[key]; if (!cv) { cv = pw13Pics[key] = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(ox, oy); fn(c); } return cv; }
// put a painted picture at x, y (its own 0,0 there), turned by a and scaled by s
function pw13Put(v, key, w, h, ox, oy, x, y, a, fn, s = 1) { const ctx = v.ctx; ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1) ctx.scale(s, s); ctx.drawImage(pw13Pic(key, w, h, ox, oy, fn), -ox, -oy, w, h); ctx.restore(); }
// the backdrop of a level (js/backdrop.js scene), a third of its size: camX in card px, camY moves the layers up and down
function pw13Scene(v, name, camX = 0, camY = 0) {
  const ctx = v.ctx, S = SCENES[name], W = 960, H = 540, k = 2 / 3; if (!S) return;
  ctx.drawImage(pw13Pic('sc' + name, W, H, 0, 0, c => S.sky(c, W, H, Brush.rng(7)), k), 0, 0, 320, 180);
  S.layers.forEach((L, i) => { const w = Math.round(W * (L.w || 1.5)), up = L.tall || 0, cv = pw13Pic('sc' + name + i, w, H + up, 0, up, c => L.paint(c, w, H, Brush.rng(101 + i * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)), k), dw = w / 3; let x = -((camX * L.par) % dw + dw) % dw; for (; x < 320; x += dw) ctx.drawImage(cv, x, -up / 3 - camY * L.par, dw, (H + up) / 3); });
}
definePreview('Broomstick Race', {
  blurb: 'Race witch brooms over five haunted courses. Chain the rings, brew a spell and turn your rival into a pumpkin!',
  loop: 7, still: 3.1,
  draw(v, t) {
    const ctx = v.ctx, cam = 60 + t * 168 + Math.max(0, t - 5.1) * -168, X = wx => wx - cam, home = 1130;
    pw13Scene(v, 'spooktown', cam * 1.4);
    // roofs and the bell tower they fly past
    for (const [wx, w, h, q] of [[190, 82, 92, 3], [330, 64, 70, 8], [505, 90, 104, 5], [742, 74, 84, 11], [900, 84, 96, 2]]) { const x = X(wx); if (x > -90 && x < 410) pw13Put(v, 'bh' + q, 130, 150, 65, 140, x, 184, 0, c => SPOOK.house(c, 0, 0, w, h, { seed: q })); }
    // where everyone is: Bo casts at 2.6, Pip is a pumpkin from 2.9 to 3.8, then a comet from 4.1 and home first
    const T = (a, b) => v.ease.inOut(v.seg(t, a, b)), pump = t > 2.9 && t < 3.8, comet = t > 4.1 && t < 5.2;
    const pw = 60 + 88 + t * 168 - T(2.9, 3.8) * 58 + T(4.1, 5) * 122 + T(5.1, 5.8) * 26 - Math.max(0, t - 5.2) * 168, bw = 60 + 100 + t * 168 + T(1.4, 2.4) * 44 + T(4.4, 5.2) * -44 + T(5.3, 6.1) * 40 - Math.max(0, t - 5.6) * 168;
    const py = 92 + Math.sin(t * 1.9) * 26 - 8 * T(4.6, 5.2) + (pump ? Math.sin(v.seg(t, 2.9, 3.8) * Math.PI) * 26 : 0) + (92 - (92 + Math.sin(t * 1.9) * 26)) * T(4.4, 5), by = 74 + Math.sin(t * 1.9 + 0.9) * 26 + (112 - (74 + Math.sin(t * 1.9 + 0.9) * 26)) * T(5, 5.6);
    const hx = X(home); if (hx < 480) pw13Put(v, 'home0', 380, 280, 190, 140, hx, 92, 0, c => BROOMart.home(c, -1), 0.4);
    const rings = [[330, 98], [420, 84], [760, 66], [820, 76]]; const ring = (part) => { for (const [i, [wx, y]] of rings.entries()) { const x = X(wx); if (x < -20 || x > 340) continue; pw13Put(v, 'ring' + part, 44, 124, 22, 62, x, y, 0, c => BROOMart.ring(c, part, '#ffd35c'), 0.62); } };
    ring(-1);
    // potions, and the one Bo grabs at 1.9
    for (const [wx, y, col, off] of [[548, 62, '#8ff06a', 1.95], [548, 116, '#ffb347', 9], [712, 112, '#b48aff', 4.05]]) if (t < off) { const x = X(wx); if (x > -20 && x < 340) { ctx.globalAlpha = 0.4; v.fillCircle(x, y, 12, Brush.a(col, 0.4)); ctx.globalAlpha = 1; pw13Put(v, 'pot' + col, 50, 56, 25, 30, x, y + Math.sin(t * 3 + wx) * 2, Math.sin(t * 2) * 0.1, c => BROOMart.potion(c, col), 0.6); } }
    for (let i = 0; i < 3; i++) { const x = X(640 + i * 34) - Math.sin(t + i) * 12, y = 40 + i * 9 + Math.sin(t * 2.4 + i * 2) * 8; if (x > -20 && x < 340) SPOOK.bat(ctx, x, y, 11, t + i * 0.2); }
    const rider = (id, wx, y, o) => {
      const x = X(wx), col = id ? v.c.bo : v.c.pip, tilt = v.clamp(Math.cos(t * 1.9 + id * 0.9) * 0.22, -0.3, 0.3);
      if (o.comet) { for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.34 * (1 - i / 8); v.fillCircle(x - 8 - i * 9, y + Math.sin(t * 20 + i) * 2, 15 - i * 1.4, i < 2 ? '#fff0b4' : '#ffab3d'); } ctx.globalAlpha = 1; }
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const L = 12 + v.rand(Math.floor(t * 20) * 3 + i + id * 9) * 18; ctx.beginPath(); ctx.moveTo(x - 34, y - 8 + i * 8); ctx.lineTo(x - 34 - L, y - 8 + i * 8); ctx.stroke(); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.pump ? t * 9 : tilt);
      ctx.save(); ctx.scale(0.78, 0.78); ctx.drawImage(pw13Pic('broom', 128, 40, 66, 20, c => SPOOK.broom(c, 92)), -70, -10, 128, 40);
      if (!o.pump) { const sw = Math.sin(t * 11 + id) * 4; ctx.fillStyle = Brush.dark(col, 0.35); ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(-22, -14 + sw, -38, -6 + sw); ctx.lineTo(-34, 6 + sw * 0.6); ctx.quadraticCurveTo(-18, 2, -4, 6); ctx.fill(); }
      ctx.restore();
      if (o.pump) ctx.drawImage(pw13Pic('beP' + id, 76, 84, 38, 46, c => SPOOK.pumpkin(c, 0, 0, 24, { face: 5, seed: 2 })), -30, -40, 60, 66); else v.hero(id, 0, 9, { s: 0.8, face: 1, mood: o.mood || 'happy', shadow: false });
      ctx.save(); ctx.translate(0, o.pump ? -22 : -14); ctx.rotate(-0.1 + Math.sin(t * 6 + id) * 0.04); ctx.drawImage(pw13Pic('hat' + id, 60, 60, 30, 42, c => SPOOK.hat(c, 17, '#33264e', col)), -24, -34, 48, 48); ctx.restore();
      ctx.restore();
    };
    rider(1, bw, by, { mood: t > 2.5 && t < 3.6 ? 'joy' : t > 4.6 && t < 5.4 ? 'wow' : 'happy' }); rider(0, pw, py, { pump, comet, mood: comet || t > 5 ? 'joy' : t < 1.4 ? 'grit' : 'happy' });
    if (t > 2.6 && t < 2.92) { const k = v.seg(t, 2.6, 2.9), x = v.lerp(X(bw), X(pw), k), y = v.lerp(by, py, k); v.fillCircle(x, y, 13, 'rgba(156,255,122,0.4)'); pw13Put(v, 'hex', 44, 44, 22, 22, x, y, t * 9, c => SPOOK.pumpkin(c, 0, 0, 12, { face: 2, green: 1 }), 0.7); }
    v.sparkle(X(pw), py, v.seg(t, 2.9, 3.4), '#ffb04a', 20); v.sparkle(X(pw), py, v.seg(t, 3.8, 4.2), '#ffffff', 16);
    ring(1); for (const [wx, y, a] of [[330, 98, 1.02], [420, 84, 1.5], [760, 66, 3.3], [820, 76, 3.66]]) { const k = v.seg(t, a, a + 0.5); if (k > 0 && k < 1) { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X(wx), y, 9 + k * 16, 28 + k * 22, 0, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; } }
    if (hx < 520) pw13Put(v, 'home1', 720, 640, 360, 370, hx, 92, 0, c => BROOMart.home(c, 1), 0.4);
    const pop = (s, x, y, a, b, col, size) => { const k = v.seg(t, a, b); if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - v.seg(k, 0.75, 1); v.label(s, x, y - k * 8, size * (0.7 + 0.3 * v.ease.back(v.seg(k, 0, 0.25))), col); ctx.restore(); };
    pop('2 in a row!', X(420), 40, 1.5, 2.2, '#ffe9a0', 11); pop('PUMPKIN!', X(pw) + 6, 48, 2.95, 3.8, '#a6ff7a', 17); pop('WHOOSH!', Math.min(X(pw), 250), 58, 4.15, 4.9, '#ffd35c', 17);
    for (const [x, y, a, n] of [[70, 74, 5.3, 30], [130, 50, 5.6, 26], [40, 100, 5.9, 24]]) v.confetti(x, y, v.seg(t, a, a + 1.1), n);
    if (t > 5.2) { const k = v.ease.back(v.seg(t, 5.2, 5.5)); v.pill('Pip wins!', 66, 24, { size: 13 * k + 0.01, bg: v.c.pip, body: false }); }
    // an iris closes on the pumpkin's mouth and opens on the start
    const cl = v.seg(t, 6.45, 7), op = v.seg(t, 0, 0.45), r = cl > 0 ? 340 * (1 - v.ease.inOut(cl)) : op < 1 ? 340 * v.ease.inOut(op) : -1; if (r >= 0) { const cx = cl > 0 ? hx : 120, cy = 92; ctx.fillStyle = '#160d1c'; ctx.beginPath(); ctx.rect(0, 0, v.W, v.H); ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2, true); ctx.fill(); if (r > 1) { ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 3; v.circle(cx, cy, r); ctx.stroke(); } }
  },
});
/* ----- END 13-4 Broomstick Race ----- */

