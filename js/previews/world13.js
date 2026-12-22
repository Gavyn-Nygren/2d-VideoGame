/* Pip & Bo - Level previews for World 13 Spooky Hollow (Halloween, silly-spooky). See js/previews/preview-core.js.
   Top-level helpers are prefixed pw13. Each level's preview sits between its own BEGIN/END lines. */
'use strict';

/* ----- BEGIN 13-1 Pumpkin Patch Roll ----- */
// Great Jack rolls through the corn with the harvester behind him: Pip pushes, Bo rides, crates burst, a plough is leapt and a crow is swatted
definePreview('Pumpkin Patch Roll', {
  blurb: 'Pip pushes Great Jack, Bo rides him: all the way to the Midnight Parade.',
  loop: 5, still: 3.12,
  draw(v, t) {
    const A = SPOOK.patch, T = A.things, TAU = Math.PI * 2, R = 78, u = v.phase(t, 5) * 5, V = 320, L = V * 5, G0 = 432, X = u * V, JX = 470, E = q => q * q * (3 - 2 * q), S = q => Math.min(1, Math.max(0, q));
    v.game(() => {
      ctx.save(); ctx.scale(v.W / 960, v.W / 960); ctx.beginPath(); ctx.rect(0, 0, 960, 540); ctx.clip(); const put = (k, x, y, b, fn, q) => A.put('pv' + k, x, y, b, fn, q || 0.7), at = A.at;
      put('sky', 0, -20, [-60, -60, 1020, 640], c => A.sky(c, 1), 0.5); for (let i = 0; i < 3; i++) at(((i * 420 + 90 - u * 16) % 1300 + 1300) % 1300 - 160, 100 + i * 46, () => put('cl', 0, 0, [-200, -200, 200, 60], c => A.cloud(c, 1)), 0, 0.7 + i * 0.12);
      const g0 = () => G0; for (let i = -1; i < 4; i++) { const x = i * 400 - X % 400; put('corn', x, 0, [0, G0 - 330, 400.8, G0 + 40], c => { c.save(); c.beginPath(); c.rect(0, 0, 401, 600); c.clip(); A.back(c, 0, 400, g0, 1); c.restore(); }); }
      for (let i = -1; i < 4; i++) { const x = i * 400 - X % 400; put('gr', x, 0, [0, G0 - 20, 404, 560], c => { c.fillStyle = A.lg(c, 0, G0, 0, 560, '#7a5638', '#3a2430'); c.fillRect(0, G0, 404, 140); const r = Brush.rng(5); for (let k = 0; k < 26; k++) A.el(c, r(10, 390), G0 + r(24, 104), r(3, 9), r(2, 6), 0, r(0, 1) > 0.5 ? 'rgba(200,160,130,0.35)' : 'rgba(30,16,30,0.4)'); c.fillStyle = '#8f6a34'; c.fillRect(0, G0 - 1, 404, 12); c.fillStyle = '#d9a84a'; c.fillRect(0, G0 - 2, 404, 7); for (let k = 0; k < 66; k++) A.line(c, [[k * 6.1, G0 + 2], [k * 6.1 + r(-4, 4), G0 - r(4, 13)]], ['#e8c070', '#b8843f', '#ffe08a'][k % 3], 2); }); }
      const at0 = x => JX + ((x - X + L / 2) % L + L) % L - L / 2;   // a thing at x on the way, seen from Jack
      const cr = at0(430), pl = at0(1010), hopT = (u * V - 1010) / V + 0.373, hop = hopT > 0 && hopT < 0.747 ? 560 * hopT - 750 * hopT * hopT : 0, since = X - 430 + 60;
      if (since < 0) at(cr, G0 + 5, () => put('crate', 0, 0, [-66, -140, 66, 12], c => T.crates(c), 0.8));
      at(pl, G0 + 6, () => put('plough', 0, 0, [-98, -86, 62, 12], c => T.plough(c), 0.8)); A.shine(pl - 78, G0 - 60, 44, '255,80,50', 0.6);
      for (let i = 0; i < 3; i++) if (X < 1010 + (i - 1) * 60 - 20) at(at0(1010 + (i - 1) * 60), G0 - (i === 1 ? 292 : 270), () => put('sweet', 0, 0, [-20, -18, 20, 18], c => T.candy(c), 1), Math.sin(t * 2 + i) * 0.2, 1.4);
      // the harvester
      const hx = 96 + Math.sin(u * TAU / 5) * 26, jig = Math.sin(t * 38) * 1.5; ctx.save(); ctx.translate(hx, G0 + jig); const b = ctx.createLinearGradient(40, 0, 560, 0); b.addColorStop(0, 'rgba(255,240,170,0.4)'); b.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(30, -276); ctx.lineTo(560, -390); ctx.lineTo(560, -30); ctx.lineTo(30, -256); ctx.fill();
      put('harv', 0, 0, [-350, -362, 204, 12], c => T.harvester(c), 0.8); at(150, -72, () => put('reel', 0, 0, [-108, -108, 108, 108], c => T.reel(c, 78), 0.8), t * 9); at(-40, -48, () => put('hw', 0, 0, [-54, -54, 54, 54], c => T.wheel(c, 50), 0.8), t * 7); ctx.restore();
      // the crates in bits
      if (since > 0 && since < 330) { const q = since / V; for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.16, w = 260 + (i * 97 % 200); at(JX + 40 + Math.cos(a) * w * q + 120 * q, G0 - 70 + Math.sin(a) * w * q + 620 * q * q, () => { ctx.fillStyle = ['#c98a54', '#8a5a3c', '#ff8a2a'][i % 3]; ctx.strokeStyle = '#17101f'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.rect(-11, -6, 22, 12); ctx.fill(); ctx.stroke(); }, i + q * 12); } }
      // Jack, Bo on top of him, the vine and Pip
      const sq = hopT > 0.747 && hopT < 1 ? Math.sin((hopT - 0.747) / 0.253 * Math.PI) * 0.1 : since > 0 && since < 60 ? 0.06 : 0, jy = G0 - R - hop, px = JX - R - 26, py = G0;
      ctx.fillStyle = 'rgba(14,4,22,0.4)'; ctx.beginPath(); ctx.ellipse(JX, G0 + 5, 62 - hop * 0.12, 8, 0, 0, TAU); ctx.fill(); A.shine(JX, jy, 220, '255,160,60', 0.4);
      const by = jy - R * (1 - sq) - Math.max(0, hop > 0 ? 16 : 0), sw = S((u - 4.05) / 0.28), swing = u > 4.05 && u < 4.36, ba = swing ? -2.4 + 3 * E(sw) : -0.5;
      ctx.save(); ctx.translate(JX, jy + R); ctx.scale(1 + sq * 0.7, 1 - sq); ctx.translate(0, -R); ctx.save(); ctx.rotate(X / R); put('stem', 0, 0, [-60, -128, 60, -40], c => A.stem(c, R), 1); put('jack', 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A.jack(c, R), 1); ctx.restore(); put('shade', 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A.shade(c, R), 1); ctx.restore();
      ctx.lineCap = 'round'; for (const [w, col] of [[9, '#17101f'], [5.4, '#5f8a3a'], [2, '#a8cc6a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px + 10, py - 24); ctx.quadraticCurveTo((px + JX) / 2 - 10, (py + jy) / 2 + 10, JX - R * 0.8, jy + R * 0.3); ctx.stroke(); }
      at(JX + (swing ? Math.cos(ba) * 50 : 20), by - (swing ? 40 - Math.sin(ba) * 46 : 48), () => put('broom', 0, 0, [-66, -22, 54, 22], c => SPOOK.broom(c, 92), 1), swing ? ba + Math.PI : ba); v.hero(1, JX, by + 2, { s: 1.7, face: 1, vx: hop > 0 ? 0 : 230, air: hop > 0, mood: hop > 0 ? 'joy' : swing ? 'fierce' : '', shadow: false });
      const cu = S((u - 3) / 1.15), off = u > 4.2; if (u > 3) { const q = u - 4.2; at(off ? JX + 60 + q * 330 : 1000 - (1000 - JX - 70) * E(cu), off ? by - 40 - q * 300 + 240 * q * q : 60 + (by - 100) * E(cu), () => A.crow(0, 0, { t, seed: 2, s: 1.4, pose: 'fly', face: off ? 1 : -1 }), off ? q * 7 : 0); }
      at(px - 6, py - 30, () => put('spade', 0, 0, [-14, -12, 84, 12], c => { A.rod(c, [[-8, 0], [44, 0]], '#c9925a', 5, 2); A.poly(c, [[42, -9], [62, -10], [80, 0], [62, 10], [42, 9]], A.lg(c, 0, -10, 0, 10, '#eef4ff', '#8a96b0'), 2.6); }, 1), 2.4); v.hero(0, px, py + 1, { s: 1.7, face: 1, vx: 300, rot: 0.3, mood: 'fierce', shadow: false, hands: [[17, -26], [17, -18]] });
      ctx.restore();
    });
  },
});
/* ----- END 13-1 Pumpkin Patch Roll ----- */

/* ----- BEGIN 13-2 Graveyard Bone Hunt ----- */
// Pip and Bo dig up a big bone, carry it together on their heads and toss it over the open grave to Mr. Bones (a skull
// sitting on his hips), it snaps in as his backbone, he stretches up tall and tips back over the grave as a bridge (head
// on the near bank, toes on the far one, like the real level), and they hop across him to cheer.
const PW13BH_BONE = '#f6f0de', PW13BH_EDGE = '#7d6f96', PW13BH_INK = '#2a1f45', PW13BH_L = 7;
// a cartoon bone from (x1, y1) to (x2, y2), w thick, with knobby ends
function pw13BhBone(v, x1, y1, x2, y2, w) {
  const ctx = v.ctx, len = Math.hypot(x2 - x1, y2 - y1), r = w * 0.48;
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
  ctx.beginPath(); ctx.rect(0, -w * 0.3, len, w * 0.6);
  for (const ex of [0, len]) for (const ey of [-r * 0.75, r * 0.75]) { ctx.moveTo(ex + r, ey); ctx.arc(ex, ey, r, 0, Math.PI * 2); }
  ctx.strokeStyle = PW13BH_EDGE; ctx.lineWidth = Math.max(2, w * 0.3); ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = PW13BH_BONE; ctx.fill();
  ctx.restore();
}
// Mr. Bones' round grinning skull with big friendly eyes (look -1..1 shifts the eyes)
function pw13BhSkull(v, x, y, r, look, blink, happy) {
  const ctx = v.ctx;
  ctx.fillStyle = PW13BH_BONE; ctx.strokeStyle = PW13BH_EDGE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(x + r * 0.62, y + r * 0.95); ctx.quadraticCurveTo(x, y + r * 1.15, x - r * 0.62, y + r * 0.95); ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (const ex of [-0.4, 0.4]) {
    const cx = x + ex * r + look * r * 0.12, cy = y - r * 0.05;
    ctx.fillStyle = PW13BH_INK;
    if (blink) { ctx.fillRect(cx - r * 0.26, cy - 1, r * 0.52, 2.4); continue; }
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.27, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    v.fillCircle(cx + r * 0.08 + look * r * 0.06, cy - r * 0.1, r * 0.11, '#fff');
  }
  v.fillCircle(x - r * 0.62, y + r * 0.35, r * 0.17, 'rgba(255,140,170,0.5)'); v.fillCircle(x + r * 0.62, y + r * 0.35, r * 0.17, 'rgba(255,140,170,0.5)');
  ctx.fillStyle = PW13BH_INK;
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.22); ctx.lineTo(x - r * 0.1, y + r * 0.4); ctx.lineTo(x + r * 0.1, y + r * 0.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PW13BH_INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + r * 0.42, r * (0.42 + happy * 0.08), 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.lineWidth = 1;
  for (const tx of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.moveTo(x + tx * r, y + r * 0.7); ctx.lineTo(x + tx * r, y + r * (0.83 + happy * 0.04)); ctx.stroke(); }
}
// Mr. Bones, feet at (x, feet): grow 0..1 is his new backbone (with ribs and arms), tip 0..1 lays him down to the left
function pw13BhMr(v, x, feet, grow, tip, t, look) {
  const ctx = v.ctx, sp = 28 * grow, rot = -tip * Math.PI / 2, hipY = -27;
  ctx.save(); ctx.translate(x, feet); ctx.rotate(rot);
  ctx.lineCap = 'round';
  // arms: up and waving once he's tall, folded along his sides as he lies down
  if (grow > 0.05) for (const d of [-1, 1]) {
    const sx = d * 8, sy = hipY - sp + 5, wave = Math.sin(t * Math.PI * 2 * 10 / PW13BH_L + d) * 0.35 * (1 - tip);
    const a = v.lerp(-Math.PI / 2 + d * 0.75 + wave, Math.PI / 2 - d * 0.12, tip), al = 15 * Math.min(1, grow);
    pw13BhBone(v, sx, sy, sx + Math.cos(a) * al, sy + Math.sin(a) * al, 4.6);
  }
  for (const d of [-1, 1]) {
    pw13BhBone(v, d * 5, hipY + 2, d * 6, -4, 5.5);
    ctx.fillStyle = PW13BH_BONE; ctx.strokeStyle = PW13BH_EDGE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(d * 6 + d * 3, -2.5, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = PW13BH_BONE; ctx.strokeStyle = PW13BH_EDGE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, hipY, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (grow > 0.02) {
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const vy = hipY - 4 - k * (sp - 4) / 4.2; v.rr(-3.8, vy - 2.3, 7.6, 4.6, 1.8); ctx.fill(); ctx.stroke(); }
    ctx.save(); ctx.globalAlpha *= Math.min(1, grow);
    for (const [lw, col] of [[4.8, PW13BH_EDGE], [2.8, PW13BH_BONE]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, hipY - sp + 7 + k * 5.5, 10.5 - k, 3.8, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke(); }
    }
    ctx.restore();
  }
  // the head stays upright, even lying down
  ctx.translate(0, hipY - sp - 12); ctx.rotate(-rot * 0.85);
  pw13BhSkull(v, 0, 0, 13, look, v.phase(t, 3.5) > 0.94, grow);
  ctx.restore(); ctx.lineCap = 'butt';
}
// a shovel held at hand (hx, hy) with its blade at (bx, by), s scales the blade and grip
function pw13BhShovel(v, hx, hy, bx, by, s) {
  const ctx = v.ctx, a = Math.atan2(by - hy, bx - hx);
  v.line(hx, hy, bx, by, '#3a2418', 3.4 * s + 1.6); v.line(hx, hy, bx, by, '#b07a4c', 3.4 * s);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); v.line(0, -3.5 * s, 0, 3.5 * s, '#3a2418', 2.6 * s); ctx.restore();
  ctx.save(); ctx.translate(bx, by); ctx.rotate(a); ctx.scale(s, s);
  ctx.fillStyle = '#dcd6ee'; ctx.strokeStyle = '#3f3560'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-2, -4.5); ctx.lineTo(5, -4); ctx.quadraticCurveTo(10, 0, 5, 4); ctx.lineTo(-2, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// a friendly bat (ph flaps the wings)
function pw13BhBat(v, x, y, s, ph) {
  const ctx = v.ctx, f = Math.sin(ph);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#1b1233';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 4, 0); ctx.quadraticCurveTo(d * 12, -8 - f * 6, d * 20, -2 - f * 8); ctx.quadraticCurveTo(d * 15, 0, d * 13, 3); ctx.quadraticCurveTo(d * 9, 1, d * 4, 4); ctx.fill(); }
  v.circle(0, 1, 5.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(-3, -8); ctx.lineTo(-1, -4); ctx.moveTo(4, -3); ctx.lineTo(3, -8); ctx.lineTo(1, -4); ctx.fill();
  v.fillCircle(-2, 0, 1.3, '#ffd77a'); v.fillCircle(2, 0, 1.3, '#ffd77a');
  ctx.restore();
}
// a little jack-o'-lantern (glow 0..1)
function pw13BhLantern(v, x, y, r, glow) {
  const ctx = v.ctx;
  v.fillCircle(x, y, r * 2.2, 'rgba(255,170,70,' + (0.12 + 0.18 * glow).toFixed(3) + ')');
  ctx.fillStyle = '#e8792c'; ctx.strokeStyle = '#9a4316'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(x - r * 0.4, y, r * 0.65, r * 0.85, 0, 0, Math.PI * 2); ctx.ellipse(x + r * 0.4, y, r * 0.65, r * 0.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.6, r * 0.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4f7a35'; ctx.fillRect(x - 1.5, y - r * 0.9 - 4, 3, 5);
  ctx.fillStyle = 'rgba(255,230,130,' + (0.7 + 0.3 * glow).toFixed(3) + ')';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * r * 0.45, y - r * 0.15); ctx.lineTo(x + d * r * 0.2, y - r * 0.42); ctx.lineTo(x + d * r * 0.08, y - r * 0.1); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.15); ctx.quadraticCurveTo(x, y + r * 0.75, x + r * 0.5, y + r * 0.15); ctx.quadraticCurveTo(x, y + r * 0.4, x - r * 0.5, y + r * 0.15); ctx.fill();
}
// one hero's trip over Mr. Bones the bridge (u 0..1): walk to the edge, hop over his head onto his ribs, walk across,
// hop down off his toes
function pw13BhCross(v, x0, x1, u, gy) {
  const top = gy - 16;
  if (u < 0.3) { const s = v.seg(u, 0, 0.3); return { x: v.lerp(x0, 140, s), y: gy + v.hop(v.phase(s, 0.5), 3) }; }
  if (u < 0.5) { const s = v.seg(u, 0.3, 0.5); return { x: v.lerp(140, 180, s), y: v.lerp(gy, top, s) + v.hop(s, 22) }; }
  if (u < 0.72) { const s = v.seg(u, 0.5, 0.72); return { x: v.lerp(180, 214, s), y: top + v.hop(v.phase(s, 0.5), 3) }; }
  const s = v.seg(u, 0.72, 1); return { x: v.lerp(214, x1, s), y: v.lerp(top, gy, s) + v.hop(s, 16) };
}
function pw13BhScene(v, t) {
  const ctx = v.ctx, gy = 146, L = PW13BH_L, mrX = 230, g0 = 168, g1 = 218, mx = 58;
  const w1 = Math.PI * 2 / L;
  // the night sky: deep purple down to a pumpkin-orange glow, stars and a big friendly harvest moon
  const sky = ctx.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, '#231a4a'); sky.addColorStop(0.5, '#4a2f72'); sky.addColorStop(0.85, '#a2557a'); sky.addColorStop(1, '#f0915a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, v.W, v.H);
  for (let i = 0; i < 16; i++) {
    const tw = 0.45 + 0.5 * Math.abs(Math.sin(t * w1 * (1 + (i % 3)) + i));
    ctx.fillStyle = 'rgba(255,245,220,' + tw.toFixed(3) + ')';
    ctx.fillRect(v.rand(i * 3 + 1) * v.W, 4 + v.rand(i * 3 + 2) * 80, 1.8, 1.8);
  }
  const ox = 284, oy = 38;
  v.fillCircle(ox, oy, 34, 'rgba(255,170,90,0.14)'); v.fillCircle(ox, oy, 26, 'rgba(255,170,90,0.2)'); v.fillCircle(ox, oy, 20, '#ffb867');
  v.fillCircle(ox - 8, oy - 8, 4, '#f7a352'); v.fillCircle(ox + 10, oy + 8, 3, '#f7a352');
  ctx.strokeStyle = 'rgba(150,80,40,0.6)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(ox + d * 6, oy, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(ox, oy + 6, 4, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.lineCap = 'butt';
  pw13BhBat(v, 120 + Math.sin(t * w1) * 16, 34 + Math.sin(t * w1 * 2) * 6, 0.7, t * w1 * 18);
  pw13BhBat(v, 214 + Math.sin(t * w1 + 2) * 12, 22 + Math.sin(t * w1 * 3 + 1) * 4, 0.55, t * w1 * 21 + 1);
  // far hills with a little chapel, then a near hill
  ctx.fillStyle = '#3d2a62'; ctx.beginPath(); ctx.moveTo(0, v.H);
  for (let x = 0; x <= v.W; x += 8) ctx.lineTo(x, 108 + Math.sin(x * 0.02 + 1.1) * 8 + Math.sin(x * 0.05) * 3);
  ctx.lineTo(v.W, v.H); ctx.fill();
  ctx.fillRect(96, 92, 22, 18); ctx.beginPath(); ctx.moveTo(93, 93); ctx.lineTo(107, 82); ctx.lineTo(121, 93); ctx.fill();
  ctx.fillRect(112, 76, 7, 20); ctx.beginPath(); ctx.moveTo(110, 77); ctx.lineTo(115.5, 68); ctx.lineTo(121, 77); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,110,0.8)'; ctx.fillRect(100, 97, 4, 5); ctx.fillRect(108, 97, 4, 5);
  ctx.fillStyle = '#2f2150'; ctx.beginPath(); ctx.moveTo(0, v.H);
  for (let x = 0; x <= v.W; x += 8) ctx.lineTo(x, 128 + Math.sin(x * 0.035 + 3.4) * 5);
  ctx.lineTo(v.W, v.H); ctx.fill();
  // a crooked old tree and two headstones
  ctx.strokeStyle = '#1d1433'; ctx.lineCap = 'round';
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(14, gy); ctx.quadraticCurveTo(10, 100, 18, 62); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(16, 82); ctx.quadraticCurveTo(30, 70, 44, 72); ctx.quadraticCurveTo(48, 72, 47, 64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(15, 94); ctx.quadraticCurveTo(2, 86, -2, 72); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(18, 64); ctx.quadraticCurveTo(26, 52, 20, 44); ctx.stroke(); ctx.lineCap = 'butt';
  for (const [x, h, tilt] of [[128, 24, -0.06]]) {
    ctx.save(); ctx.translate(x, gy + 2); ctx.rotate(tilt);
    ctx.fillStyle = '#6f6790'; ctx.strokeStyle = '#3f365e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-10, -h + 10); ctx.arc(0, -h + 10, 10, Math.PI, 0); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    v.text('RIP', 0, -h + 11, 7, '#2a2145', 'center', true);
    ctx.restore();
  }
  // the ground: dark earth with a mossy top, and an open grave with a springy mattress
  for (const [x0, x1] of [[0, g0], [g1, v.W]]) {
    ctx.fillStyle = '#3b2c47'; ctx.fillRect(x0, gy, x1 - x0, v.H - gy);
    ctx.fillStyle = '#41734a'; ctx.fillRect(x0, gy, x1 - x0, 7);
    ctx.fillStyle = '#5f9a52'; ctx.fillRect(x0, gy, x1 - x0, 4);
    for (let x = x0 + 3; x < x1 - 6; x += 11) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + 3, gy - 3 - (x % 3)); ctx.lineTo(x + 6, gy); ctx.fill(); }
  }
  ctx.fillStyle = '#4a3958'; for (const [x, y] of [[40, 162], [100, 170], [150, 160], [290, 168]]) { ctx.beginPath(); ctx.ellipse(x, y, 4, 2.6, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#160f29'; ctx.fillRect(g0, gy, g1 - g0, v.H - gy);
  ctx.fillStyle = '#2a1f3a'; ctx.fillRect(g0, gy, 4, v.H - gy); ctx.fillRect(g1 - 4, gy, 4, v.H - gy);
  const boing = v.seg(t, 4.15, 4.6), mb = Math.sin(boing * Math.PI * 3) * (1 - boing) * 2.5;
  ctx.fillStyle = '#ff8fb1'; v.rr(g0 + 6, 165 + mb, g1 - g0 - 12, 11, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let x = g0 + 12; x < g1 - 10; x += 9) ctx.fillRect(x, 166 + mb, 3, 9);
  pw13BhLantern(v, 128, gy - 29, 8, 0.5 + 0.5 * Math.sin(t * w1 * 6) * (t > 5.5 ? 1 : 0.3));   // sat on the headstone

  // ---- the story ----
  const popT = 1.1, carry0 = 1.6, carry1 = 2.6, inT = 2.85, tip0 = 3.75, tip1 = 4.15;
  const grow = t < inT ? 0 : v.ease.back(v.seg(t, inT, inT + 0.45));
  const tipK = v.ease.in(v.seg(t, tip0, tip1)) - Math.sin(v.seg(t, tip1, tip1 + 0.22) * Math.PI) * 0.07;
  // the dig mound: shrinks as they dig, then a ring of loose dirt with the two shovels stuck in it
  const dug = v.seg(t, 0, popT), ms = 1 - dug * 0.45;
  ctx.fillStyle = '#7a5440'; ctx.strokeStyle = '#3e2a1e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(mx, gy + 1, 26 * ms + 4, 17 * ms, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#946a50'; ctx.beginPath(); ctx.ellipse(mx - 6 * ms, gy - 9 * ms, 9 * ms, 3.5 * ms, -0.2, 0, Math.PI * 2); ctx.fill();
  if (t < popT) pw13BhBone(v, mx - 6, gy - 13 * ms + 2, mx + 10, gy - 18 * ms + 2, 8);
  else { ctx.fillStyle = '#2a1d30'; ctx.beginPath(); ctx.ellipse(mx, gy - 4, 9, 3, 0, 0, Math.PI * 2); ctx.fill(); }
  // Mr. Bones (behind the heroes: they walk over him once he's a bridge)
  const lookAt = t < tip0 ? -0.8 : t < 5.1 ? -0.6 : 0.7;
  pw13BhMr(v, mrX, gy - 7 * v.ease.out(v.seg(t, tip0, tip1)), Math.max(0, grow), tipK, t, lookAt);
  // the heroes
  const gather = v.ease.inOut(v.seg(t, popT, 1.5));   // step in from the dig spots to stand under the bone
  let pip = { x: v.lerp(20, 36, gather), y: gy, face: 1, sq: 0, mood: 'happy' }, bo = { x: v.lerp(96, 80, gather), y: gy, face: -1, sq: 0, mood: 'happy' };
  const digs = [];
  if (t < popT + 0.05) {
    for (const [h, off] of [[pip, 0], [bo, 0.22]]) {
      const u = v.phase(t + 0.44 - off, 0.44), down = u < 0.45 ? v.ease.out(u / 0.45) : 1 - v.ease.inOut(v.seg(u, 0.45, 1));
      h.sq = down * 0.18; h.mood = down > 0.6 ? 'blink' : 'happy';
      digs.push({ h, down, u });
    }
  } else if (t < carry0) {
    const land = v.seg(t, 1.42, 1.6);
    if (land > 0 && land < 1) { pip.sq = bo.sq = Math.sin(land * Math.PI) * 0.3; }
    pip.mood = bo.mood = t < 1.42 ? 'wow' : 'joy';
  } else if (t < tip1 + 0.15) {
    const d = 60 * v.ease.inOut(v.seg(t, carry0, carry1)), bob = t < carry1 ? v.hop(v.phase(t - carry0, 0.3), 4) : 0;
    pip = { x: 36 + d, y: gy + bob, face: 1, sq: 0, mood: 'happy' };
    bo = { x: 80 + d, y: gy + bob, face: 1, sq: 0, mood: 'happy' };
    if (t > inT) { pip.mood = bo.mood = t < tip0 ? 'joy' : 'wow'; pip.y = bo.y = gy + v.hop(v.seg(t, inT + 0.05, inT + 0.4), 9); }
  } else {
    const ub = v.seg(t, 4.35, 5.35), up = v.seg(t, 4.54, 5.54);
    const b = pw13BhCross(v, 140, 288, ub, gy), p = pw13BhCross(v, 96, 254, up, gy);
    bo = { x: b.x, y: b.y, face: 1, sq: 0, mood: ub > 0.7 && ub < 1 ? 'joy' : 'happy' };
    pip = { x: p.x, y: p.y, face: 1, sq: 0, mood: up > 0.7 && up < 1 ? 'joy' : 'happy' };
    if (t > 5.55) {   // made it! hop and cheer
      for (const [h, off, f] of [[pip, 0, 1], [bo, 0.25, -1]]) { h.y = gy + v.hop(v.phase(t - 5.55 + off, 0.5), 10); h.mood = 'joy'; h.face = f; }
    }
  }
  // the big bone: pops out of the mound, lands across both heads, rides along, then flies into Mr. Bones
  const headY = gy - 30;
  if (t >= popT && t < inT) {
    let bx = mx, by = headY, ang = 0, len = 50;
    if (t < 1.5) { const u = v.seg(t, popT, 1.5); by = v.lerp(gy - 10, headY, u) + v.hop(u, 40); ang = (1 - v.ease.out(u)) * Math.PI * 2; }
    else if (t < carry1) { bx = (pip.x + bo.x) / 2; by = (pip.y + bo.y) / 2 - 30; }
    else { const u = v.ease.inOut(v.seg(t, carry1, inT)); bx = v.lerp((pip.x + bo.x) / 2, mrX, u); by = v.lerp(headY, gy - 42, u); ang = u * Math.PI / 2; len = v.lerp(50, 28, u); }
    const cx = Math.cos(ang) * len / 2, cy = Math.sin(ang) * len / 2;
    pw13BhBone(v, bx - cx, by - cy, bx + cx, by + cy, 10);
  }
  if (t >= popT + 0.05) { pw13BhShovel(v, mx - 15, gy - 28, mx - 6, gy - 5, 1.2); pw13BhShovel(v, mx + 16, gy - 27, mx + 7, gy - 5, 1.2); }
  v.hero(0, pip.x, pip.y, { s: 1.1, face: pip.face, sq: pip.sq, mood: pip.mood });
  v.hero(1, bo.x, bo.y, { s: 1.1, face: bo.face, sq: bo.sq, mood: bo.mood });
  for (const d of digs) {   // big shovels in hand while digging, drawn over the heroes so they always show
    const h = d.h, f = h.face;
    pw13BhShovel(v, h.x + f * 4, h.y - 30 + d.down * 8, mx - f * (24 - d.down * 10), gy - 18 + d.down * 13, 1.5);
  }
  // flung dirt: each dig tosses clods back over the digger's head
  for (const d of digs) {
    for (let q = 0; q < 2; q++) {
      const u = v.seg(d.u, 0.4 + q * 0.1, 0.95);
      if (u <= 0 || u >= 1) continue;
      const f = d.h.face, x = mx - f * (8 + u * (30 + q * 14)), y = v.lerp(gy - 10, gy - 2, u) + v.hop(u, 26 + q * 8);
      v.fillCircle(x, y, 4 - q * 0.8, '#946a50');
    }
  }
  // words and sparkles
  if (t < popT) { const pulse = 1 + Math.sin(t * Math.PI * 2 / 0.44) * 0.06; ctx.save(); ctx.translate(mx, 92); ctx.scale(pulse, pulse); v.label('Dig dig!', 0, 0, 16, v.c.gold); ctx.restore(); }
  v.sparkle(mx - 10, gy - 30, v.seg(t, popT, popT + 0.4), v.c.gold, 9); v.sparkle(mx + 12, gy - 40, v.seg(t, popT + 0.1, popT + 0.5), '#fff', 8);
  if (t > inT && t < inT + 0.5) {
    const f = v.seg(t, inT, inT + 0.5);
    ctx.save(); ctx.globalAlpha *= (1 - f) * 0.7; v.fillCircle(mrX, gy - 48, 16 + f * 26, '#fff6c8'); ctx.restore();
  }
  if (t > 0.15 && t < carry1) {   // Mr. Bones dreams of his missing backbone
    const a = Math.min(v.seg(t, 0.15, 0.4), 1 - v.seg(t, carry1 - 0.25, carry1)), bob = Math.sin(t * w1 * 4) * 2;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(255,255,255,0.95)';
    v.circle(mrX - 9, gy - 56, 2.5); ctx.fill(); v.circle(mrX - 14, gy - 63, 3.5); ctx.fill();
    ctx.beginPath(); ctx.ellipse(mrX - 30, gy - 80 + bob, 21, 13, 0, 0, Math.PI * 2); ctx.fill();
    pw13BhBone(v, mrX - 40, gy - 75 + bob, mrX - 20, gy - 85 + bob, 7);
    ctx.restore();
  }
  if (t > inT && t < inT + 0.6) { const f = v.seg(t, inT, inT + 0.6); v.label('Clack!', mrX - 52, gy - 78 - f * 8, 15, '#fff'); }
  if (t > 3.05 && t < 3.75) v.bubble('My backbone!', mrX - 22, gy - 90, { size: 11 });
  if (t > tip1 && t < 4.7) {
    const f = v.ease.back(v.seg(t, tip1, tip1 + 0.25));
    ctx.save(); ctx.translate((g0 + g1) / 2, 86); ctx.scale(f, f); v.label('BRIDGE!', 0, 0, 20, v.c.gold); ctx.restore();
  }
  v.puff(g0 - 6, gy - 4, v.seg(t, tip1 - 0.05, tip1 + 0.4));
  if (t > 5.5) {
    v.confetti(271, gy - 36, v.seg(t, 5.5, 6.6), 18);
    for (let q = 0; q < 2; q++) { const f = v.seg(t, 5.6 + q * 0.35, 6.4 + q * 0.3); if (f > 0 && f < 1) { ctx.save(); ctx.globalAlpha *= 1 - f; v.heart(258 + q * 14, gy - 26 - f * 30, 5); ctx.restore(); } }
  }
}
definePreview('Graveyard Bone Hunt', {
  blurb: 'Dig up Mr. Bones’ lost bones: each one makes him a better helper!',
  loop: PW13BH_L, still: 5.04,
  draw(v, t) {
    pw13BhScene(v, t);
    const f = v.seg(t, PW13BH_L - 0.45, PW13BH_L);   // fade the opening frame in over the end: no seam
    if (f > 0) { v.ctx.save(); v.ctx.globalAlpha *= v.ease.inOut(f); pw13BhScene(v, 0); v.ctx.restore(); }
  },
});
/* ----- END 13-2 Graveyard Bone Hunt ----- */

/* ----- BEGIN 13-3 Haunted Mansion ----- */
// the dark ballroom: two eyes in the air, Pip's light finds the Big Boo, he tumbles down dazed, Bo pulls the curtain off him, and there is another sheet underneath
definePreview('Haunted Mansion', {
  blurb: 'Pip’s light finds the ghosts, Bo’s sack takes them. All the way up to the midnight bell.',
  loop: 5, still: 1.95,
  draw(v, t) {
    const M = SPOOK.manor, A = SPOOK.patch, TAU = Math.PI * 2, u = v.phase(t, 5) * 5, FY = -1465, X0 = 7960, L = q => Math.min(1, Math.max(0, q)), E = q => q * q * (3 - 2 * q), mix = (a, b, q) => a + (b - a) * q;
    v.game(() => {
      ctx.save(); ctx.scale(v.W / 1200, v.W / 1200); ctx.beginPath(); ctx.rect(0, 0, 1200, 675); ctx.clip(); ctx.translate(-X0, 575 - FY); const put = (k, x, y, b, fn, q) => A.put('pv' + k, x, y, b, fn, q || 0.62);
      put('mbsky', X0, FY, [0, -600, 1200, 0], c => { c.fillStyle = A.lg(c, 0, -600, 0, 0, '#0a0c22', '#2a2c62', '#7a5a92'); c.fillRect(0, -600, 1200, 600); A.el(c, 330, -400, 60, 60, 0, '#e6e0ff'); }, 0.4);
      put('mbwall', 0, 0, [X0, FY - 580, X0 + 1200, FY + 3], c => M.wall(c, X0, X0 + 1200, M.ROOMS.find(r => r.k === 'ball'))); put('mbfl', 0, 0, [X0, FY - 6, X0 + 1200, FY + 110], c => M.floor(c, X0 - 20, X0 + 1220, FY, 'ball', 120));
      // 0 hidden, 1.3 found, 2.2 he falls, 2.7 to 3.9 four pulls, 3.95 the curtain is off, 4.5 gone again
      const off = u > 3.95, found = L((u - 1.25) / 0.2), gone = L((u - 4.55) / 0.4), n = off ? 1 : 0, s = n ? 262 : 300, a = off ? 1 - gone : mix(0.04, 1, found), dz = u > 2.15 && !off, fall = E(L((u - 2.15) / 0.3)), up = off ? E(L((u - 3.95) / 0.35)) : 0, bx = X0 + 760 + (u < 1.3 || off && gone > 0 ? Math.sin(u * 1.26) * 0 : 0), hi = FY - 330 + Math.sin(t * TAU / 2.5) * 10, by = off ? mix(FY - s * 0.42, hi, up) : mix(hi, FY - s * 0.42, fall), tug = u > 2.7 && u < 3.95 ? L(1 - ((u - 2.7) % 0.31) / 0.2) : 0, pull = u > 2.7 && u < 3.95;
      ctx.fillStyle = 'rgba(8,6,32,' + (0.62 - 0.2 * found * (1 - gone)).toFixed(3) + ')'; ctx.fillRect(X0, FY - 600, 1200, 720);
      const px = X0 + 300, py = FY, on = u > 0.45 && u < 4, aim = u < 1.25 ? mix(-1.25, -0.62, E(L((u - 0.45) / 0.8))) : mix(-0.62, -0.2, fall), lx = px + 16, ly = py - 52; if (on || off) A.shine(bx, by, 330, off ? '255,210,200' : '255,120,180', 0.2 * a);
      ctx.save(); ctx.globalAlpha = Math.max(0.04, a); M.boo(bx - tug * 16, by, s, t, { stage: n, mood: dz ? 'daze' : 'angry', roar: dz ? 0.2 : found, arms: dz ? -0.8 : 1 + Math.sin(t * TAU * 2 / 2.5) * 0.4, look: -1, sx: 1 + tug * 0.12, sy: dz && fall >= 1 ? 0.9 : 1, rot: -tug * 0.06 }); ctx.restore();
      if (a < 0.5) for (const e of [-1, 1]) { const X = bx + e * s * 0.19, Y = by - s * 0.2; A.el(ctx, X, Y, s * 0.05, u > 0.7 && u < 0.8 ? 2 : s * 0.075, 0, '#ffe86a'); A.shine(X, Y, 40, '255,230,110', 0.7); }
      if (dz && fall >= 1) for (let i = 0; i < 5; i++) { const q = t * TAU / 2.5 + i * TAU / 5; A.poly(ctx, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const r = k % 2 ? 6 : 14, w = k * Math.PI / 5; return [bx + Math.cos(q) * 124 + Math.sin(w) * r, by - 176 + Math.sin(q) * 26 - Math.cos(w) * r]; }), '#ffe07a', 2.4); }
      if (off) { const q = u - 3.95; ctx.globalAlpha = 1 - L((u - 4.6) / 0.35); A.at(bx - 90 - q * 520, by - 40 - q * 460 + q * q * 620, () => put('mbsheet', 0, 0, [-134, -84, 134, 94], c => { c.beginPath(); c.moveTo(-120, -30); c.bezierCurveTo(-60, -90, 0, 10, 60, -60); c.bezierCurveTo(140, -70, 120, 40, 100, 60); c.bezierCurveTo(40, 20, 0, 90, -50, 50); c.bezierCurveTo(-90, 30, -110, 80, -120, -30); c.closePath(); c.fillStyle = '#a83a70'; c.fill(); c.strokeStyle = M.INK; c.lineWidth = 4; c.stroke(); }, 0.8), -q * 3, 1.25); ctx.globalAlpha = 1; }
      // the light
      if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(lx + Math.cos(aim) * 30, ly + Math.sin(aim) * 30); ctx.rotate(aim); const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 760); g.addColorStop(0, 'rgba(255,246,200,0.55)'); g.addColorStop(0.5, 'rgba(255,238,170,0.2)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; for (const k of [1, 0.62]) { const h = 0.25 * k; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(Math.cos(h) * 760, -Math.sin(h) * 760); ctx.lineTo(Math.cos(h) * 760, Math.sin(h) * 760); ctx.lineTo(0, 9); ctx.fill(); } ctx.restore(); }
      for (const [x, id] of [[px, 0], [0, 1]]) if (!id) { const c = Math.cos(aim), q = Math.sin(aim); A.shine(x, py - 46, 110, '255,190,150', 0.3); v.hero(0, x, py, { s: 2.35, face: 1, mood: on ? 'fierce' : '', hands: [[c * 17, -26 + q * 14], [c * 10, -21 + q * 8]], shadow: false }); A.at(x + c * 46, py - 58 + q * 40, () => put('mbtorch', 0, 0, [-26, -22, 60, 22], k => { k.scale(1.7, 1.7); A.box(k, -10, -5, 24, 10, 3, '#5a6a9a', 2.4); A.poly(k, [[12, -5], [24, -9.6], [24, 9.6], [12, 5]], '#8a96c0', 2.4); A.el(k, 24, 0, 3.4, 9, 0, '#fffbe0', 1.8); }, 0.9), aim); }
        else { const run = E(L((u - 2.05) / 0.6)), back = E(L((u - 4.3) / 0.65)), X = mix(mix(X0 + 150, bx - 176, run), X0 + 150, back), go = u > 2.05 && u < 2.65 || u > 4.3 && u < 4.95, hop = off && u < 4.3 ? Math.sin(L((u - 3.95) / 0.35) * Math.PI) * 34 : 0; A.shine(X, FY - 46, 110, '150,190,255', 0.3); const sk = pull ? -0.5 + tug * 1.1 : -0.3; A.at(X + (pull ? 62 - tug * 30 : -40), FY - 50 - hop - (pull ? 26 : 0), () => put('mbsack', 0, 0, [-34, -40, 34, 34], k => { A.poly(k, [[-9, -19], [9, -19], [7, -30], [-7, -30]], '#8a6ab8', 2.6); A.el(k, 0, 4, 28, 26, 0, A.rg(k, 8, -8, 2, 34, '#c8a8f0', '#7a56b0'), 3); A.line(k, [[-10, -19], [10, -19]], '#ffd770', 4.4); A.box(k, 4, 6, 12, 11, 2, '#e0a05a', 2); }, 1), sk); v.hero(1, X, FY - hop, { s: 2.35, face: u > 4.3 ? -1 : 1, vx: go ? 260 : 0, air: hop > 2, mood: off ? 'joy' : pull ? 'fierce' : u < 1.3 ? 'scared' : '', hands: pull ? [[18 - tug * 8, -24], [16 - tug * 8, -20]] : undefined, rot: pull ? -0.1 - tug * 0.22 : 0, shadow: false }); }
      ctx.restore();
    });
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

