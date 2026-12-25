/* Pip & Bo - Heroes: how Pip and Bo are drawn and animated in every 2D level (Dec 2026).

   They keep their shapes (Pip an orange block with a sprout, Bo a blue block with round ears) and now have hands, feet,
   faces with moods and a body that is shaded like something solid. Paint only: the hitbox stays 22 x 26, the feet stand
   on its bottom edge and the body rides a few px higher.

   drawPlayer(p) (js/render.js) calls heroDraw(p) for every player, so a level gets all of this for free. The pose comes
   from what the player is doing (standing, running, skidding, jumping, falling, landing, stunned, pushing a wall). A
   level can ask for more by setting fields on the player it draws (or on the copy it passes to drawPlayer):
     p.pose   'sit' (in a seat: no legs), 'hang' (both hands up on something), 'carry' (both hands overhead, palms up),
              'push' / 'pull' (hands out in front), 'crouch', 'cheer', 'swim', 'climb' (hand over hand), 'none' (no limbs)
     p.hands  [[x, y], [x, y]] exact hand spots in body units (feet middle = 0,0, up is negative): holding a wheel, a rope,
              a tool. null for a hand that keeps its own swing
     p.mood   'happy' | 'fierce' | 'scared' | 'sad' | 'wow' | 'sleepy' (otherwise it follows the action)
     p.tilt   radians the body leans by, on top of its own (hauling on a rope)
     p.gaze   [x, y] -1..1 where the eyes look (otherwise ahead, or at the partner when idle)
     p.noShade  true: no shadow at their feet (flying, falling, swimming)     p.hide  true: not drawn (the level does it)
     p.anim, p.outfit   the walk and the outfit of a hero that is not in the level (the previews' heroes)
     p.art    a level's own painter for the parts, with the functions of HeroArt (World 32's comic costumes), and behind(p, w, h): a cape, behind everything
     p.rot    turns the whole hero about the middle of the body, in radians (swinging, flipping, upside down); no ground shadow
   heroPose(id, pose) sets the pose on G.players[id] for this frame only. */
'use strict';

const HERO_LIMB = 4;                    // how much the legs lift the body
// Who paints the parts: the functions below, or in a hand-drawn level (js/quill.js) the ones of QHero in js/quill-hero.js
const heroArt = () => (Quill.on() ? QHero : HeroArt);
const heroState = () => ({ ph: 0, t: -1, lean: 0, sway: 0, swv: 0, vy: 0, land: 0, idle: 0, skid: 0, breath: 0, wasGround: true });
const _hero = [0, 1].map(heroState);
const HERO_SKIN = [
  { hi: '#ffbe8a', mid: '#ff7f48', lo: '#e8532b', edge: '#8a2f16', foot: '#a8431f', footHi: '#e07a48', belly: 'rgba(255,214,170,0.28)' },
  { hi: '#a6cbff', mid: '#639cff', lo: '#3a6fe0', edge: '#1f4396', foot: '#2f55ab', footHi: '#5d87e0', belly: 'rgba(214,232,255,0.34)' },
];
function heroPose(id, pose) { const p = G.players[id]; if (p) { p.pose = pose; p._poseT = G.clock; } }

function heroAnim(p) {
  const a = p.anim || _hero[p.id], now = G.clock, dt = a.t < 0 || now < a.t || now - a.t > 0.3 ? 0 : now - a.t;
  a.t = now;
  if (!dt) return a;
  const sp = Math.abs(p.vx), k = r => 1 - Math.exp(-dt * r);
  const was = Math.floor(a.ph / Math.PI);
  a.ph += p.vx * dt * 0.165;
  // running feet kick up a little ground (only the players themselves, not a copy drawn in a car or a portrait)
  if (p === G.players[p.id] && p.tileGround && !p.pose && G.mode === 'play') {
    if (sp > 150 && Math.floor(a.ph / Math.PI) !== was) FX.dust(p.x + p.w / 2 - Math.sign(p.vx) * 6, p.y + p.h, -Math.sign(p.vx), 1);
    if (a.skid > 0.4 && Math.random() < dt * 30) FX.dust(p.x + p.w / 2 + Math.sign(p.vx) * 8, p.y + p.h, Math.sign(p.vx), 2);
  }
  a.lean += (clamp(p.vx / 220, -1.2, 1.2) * (p.grounded ? 0.12 : 0.17) - a.lean) * k(12);
  // the sprout and the ears trail behind the movement, on a little spring
  a.swv += ((-clamp(p.vx, -400, 400) * 0.0016 - a.sway) * 130 - a.swv * 9) * dt; a.sway = clamp(a.sway + a.swv * dt, -0.9, 0.9);
  if (p.grounded && !a.wasGround) a.land = clamp(a.vy / 700, 0.25, 1);
  a.wasGround = p.grounded; if (!p.grounded) a.vy = Math.max(0, p.vy);
  a.land = Math.max(0, a.land - dt * 4.5);
  a.skid += ((p.grounded && sp > 60 && Math.sign(p.vx) !== p.face ? 1 : 0) - a.skid) * k(18);
  a.idle = sp < 8 && p.grounded ? a.idle + dt : 0;
  a.breath += dt;
  return a;
}

// one limb: a short thick stroke with an outline and a round end
function heroLimb(x0, y0, x1, y1, s, w, end) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = s.edge; ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillStyle = s.edge; circle(x1, y1, end + 1); ctx.fill();
  ctx.strokeStyle = s.lo; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillStyle = s.mid; circle(x1, y1, end); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; circle(x1 - end * 0.3, y1 - end * 0.35, end * 0.42); ctx.fill();
}
function heroFoot(x, y, rot, s, f) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(f < 0 ? -1 : 1, 1);
  ctx.beginPath(); ctx.moveTo(-3.4, 0); ctx.quadraticCurveTo(-4, -4.6, -0.4, -4.7); ctx.quadraticCurveTo(5.4, -4.2, 5.6, -1.4); ctx.quadraticCurveTo(5.7, 0, 4.4, 0); ctx.closePath();
  ctx.fillStyle = s.foot; ctx.strokeStyle = s.edge; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = s.footHi; ctx.beginPath(); ctx.ellipse(1.4, -3.1, 2.6, 0.95, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// the body: the old rounded box, a touch fuller at the hips and rounder on top
function heroBodyPath(w, h) {
  const x = w / 2, b = Math.min(1.1, w * 0.05);
  ctx.beginPath(); ctx.moveTo(0, -h);
  ctx.bezierCurveTo(x * 0.72, -h, x - 0.2, -h * 0.9, x - 0.1, -h * 0.62);
  ctx.bezierCurveTo(x + b * 0.4, -h * 0.4, x + b, -h * 0.02, x * 0.62, 0);
  ctx.lineTo(-x * 0.62, 0);
  ctx.bezierCurveTo(-x - b, -h * 0.02, -x - b * 0.4, -h * 0.4, -x + 0.1, -h * 0.62);
  ctx.bezierCurveTo(-x + 0.2, -h * 0.9, -x * 0.72, -h, 0, -h); ctx.closePath();
}

// how each part is painted: HeroArt.part(...), drawn at the origin of the part on the game's ctx
const HeroArt = {
  skin: HERO_SKIN, limb: heroLimb, foot: heroFoot, cloth: c => c,
  shade(w) { ctx.fillStyle = 'rgba(20,16,40,0.10)'; ctx.beginPath(); ctx.ellipse(0, 0.6, w * 0.85, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(20,16,40,0.22)'; ctx.beginPath(); ctx.ellipse(0, 0.2, w * 0.56, 2.8, 0, 0, Math.PI * 2); ctx.fill(); },
  ear(s) {
    ctx.fillStyle = s.mid; ctx.strokeStyle = s.edge; ctx.lineWidth = 1.7; circle(0, -1.5, 5.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,196,214,0.75)'; circle(0, -1.3, 2.7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; circle(-1.7, -3.6, 1.2); ctx.fill();
  },
  body(id, w, h, fs, s) {
    // the body: lit from above on one side, warm bounce from the ground, a soft edge of its own colour
    heroBodyPath(w, h);
    const g = ctx.createRadialGradient(-w * 0.2, -h * 0.82, 1, 0, -h * 0.5, h * 0.82);
    g.addColorStop(0, s.hi); g.addColorStop(0.42, s.mid); g.addColorStop(1, s.lo);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = s.belly; ctx.beginPath(); ctx.ellipse(fs * 1.2, -h * 0.16, w * 0.32, h * 0.25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,200,0.34)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-w * 0.38, -1.5); ctx.quadraticCurveTo(0, 0.4, w * 0.38, -1.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.beginPath(); ctx.ellipse(-w * 0.26, -h * 0.83, w * 0.13, h * 0.065, -0.65, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.beginPath(); ctx.ellipse(-w * 0.3, -h * 0.6, w * 0.11, h * 0.2, 0.1, 0, Math.PI * 2); ctx.fill();
    if (id === 0) { ctx.fillStyle = 'rgba(150,50,20,0.25)'; for (const [u, v2] of [[-0.3, 0.2], [0.33, 0.3], [0.24, 0.12], [-0.14, 0.08], [0.36, 0.86]]) { circle(u * w, -h * v2, 0.6); ctx.fill(); } }
    ctx.restore();
    heroBodyPath(w, h); ctx.strokeStyle = s.edge; ctx.lineWidth = 1.9; ctx.stroke();
  },
  face: (...a) => heroFace(...a),
  sprout(a, t, still) {
    ctx.strokeStyle = '#2c6b42'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.6, -4, 0.8, -7.2); ctx.stroke();
    ctx.strokeStyle = '#4fae70'; ctx.lineWidth = 1.5; ctx.stroke();
    const leaf = (rot, L2, c1, c2) => { ctx.save(); ctx.translate(0.7, -7); ctx.rotate(rot + a.sway * 0.7 + Math.sin(t * 2.2) * 0.05 * still);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L2 * 0.4, -L2 * 0.48, L2, -0.6); ctx.quadraticCurveTo(L2 * 0.5, L2 * 0.36, 0, 0); ctx.closePath();
      ctx.fillStyle = c1; ctx.fill(); ctx.strokeStyle = '#2c6b42'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.strokeStyle = c2; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(1, -0.2); ctx.lineTo(L2 * 0.78, -0.6); ctx.stroke(); ctx.restore(); };
    leaf(-0.38, 11, '#66cf87', '#b9f0c6'); leaf(-2.55, 7, '#4fb873', '#96e0ab');
  },
};

function heroDraw(p) {
  if (ctx._c) { const g = ctx; ctx = g._c; try { heroDraw(p); } finally { ctx = g; } return; } // (called from inside Quill.live: the heroes have their own pen)
  const id = p.id, K = p.art || heroArt(), s = K.skin[id], a = heroAnim(p), t = G.clock, f = p.face === 0 ? 0 : p.face < 0 ? -1 : 1, fs = f || 1;
  const of = p.outfit === undefined ? outfitNow() : p.outfit, look0 = of && of.looks[id], oo = look0 && { face: p.face, t, vx: p.vx };
  const pose = p.pose && (p._poseT === undefined || t - p._poseT < 0.05) ? p.pose : '';
  const sp = Math.abs(p.vx), air = !p.grounded && !pose, run = p.grounded && sp > 14 && !pose, stun = p.stun > 0;
  const legs = pose !== 'sit' && pose !== 'none', still = reduceMotion ? 0 : 1;
  const bob = run ? Math.abs(Math.sin(a.ph)) * 1.7 : 0, breath = !run && !air ? Math.sin(a.breath * 2.6 + id * 1.7) * 0.35 * still : 0;
  const crouch = pose === 'crouch' ? 5 : a.land * 3.4;
  const w = p.w * p.sx + crouch * 0.35, h = p.h * p.sy - crouch * 0.6 + breath;
  const lift = legs ? Math.max(0.5, HERO_LIMB - crouch * 0.7) : 0;
  const oc = K.cloth(ctx); // (the outfit's own painter)
  ctx.save(); ctx.translate(p.x + p.w / 2, p.y + p.h); ctx.lineJoin = 'round'; if (p.rot) { ctx.translate(0, -p.h / 2); ctx.rotate(p.rot); ctx.translate(0, p.h / 2); }
  // the ground under them
  if ((!air || !legs) && !p.noShade && !p.rot) K.shade(w);
  const up = -lift - bob;
  // feet: a run cycle from the distance covered, tucked in the air, planted when still
  const foot = k => {
    const q = a.ph + k * Math.PI;
    if (pose === 'hang' || pose === 'climb' || pose === 'swim') { const d = Math.sin(t * (pose === 'swim' ? 9 : 5) + k * Math.PI) * 2.2 * still; return [(k ? 4 : -4) + d * 0.4, 1.5 + d, 0.35 * d * 0.4]; }
    if (run) return [Math.sin(q) * 6.2 * Math.sign(p.vx) * fs * fs, -Math.max(0, Math.cos(q)) * 4.2, -Math.sin(q) * 0.5 * fs];
    if (air) return p.vy < 0 ? [k ? 5.5 : -3.5, k ? -3.4 : 0.6, (k ? -0.25 : 0.5) * fs] : [k ? 6 : -6, -1 + Math.sin(t * 22 + k * 3) * 1.1 * still, (k ? -0.35 : 0.35)];
    return [k ? 5 : -5, 0, 0];
  };
  const F0 = foot(0), F1 = foot(1);
  // hands, in body units measured from the lifted body's feet
  const hand = k => {
    const side = k ? 1 : -1, fixed = p.hands && p.hands[k];
    if (fixed) return fixed;
    const x0 = side * (w / 2 + 2.2);
    if (stun) return [x0 + side * 1.5, -7 + Math.sin(t * 14 + k) * 1.5];
    if (pose === 'hang') return [side * 5, -h - 9];
    if (pose === 'climb') return [side * 5, -h - 4 + Math.sin(t * 9 + k * Math.PI) * 5 * still];
    if (pose === 'carry') return [side * (w / 2 - 1), -h - 5];
    if (pose === 'cheer') return [side * (w / 2 + 3), -h - 3 + Math.sin(t * 13 + k * 1.3) * 2.4 * still];
    if (pose === 'push' || pose === 'pull') return [fs * (w / 2 + (pose === 'push' ? 5 : 3.5)), -h * 0.46 + (k ? 4 : -2.5) + Math.sin(t * 10) * 0.5];
    if (pose === 'swim') return [side * (w / 2 + 4 + Math.sin(t * 6 + k) * 2), -h * 0.45 + Math.cos(t * 6 + k) * 4];
    if (pose === 'sit') return [side * (w / 2 + 1.4) + fs * 1.2, -5.5];
    if (pose === 'crouch') return [side * (w / 2 + 1.5), -5];
    if (run) return [side * (w * 0.4) + Math.sin(a.ph + (k ? 0 : Math.PI)) * 7 * Math.sign(p.vx), -7 - Math.abs(Math.sin(a.ph + (k ? 0 : Math.PI))) * 2.5];
    if (air) return p.vy < 0 ? [side * (w / 2 + 2.5), -h * 0.86] : [side * (w / 2 + 4.5), -h * 0.72 + Math.sin(t * 24 + k * 2) * 2.4 * still];
    return [x0 + side * 0.6, -5.4 + Math.sin(a.breath * 2.6 + k * 0.6) * 0.6 * still];
  };
  const tilt = (air || run || a.skid > 0.02 ? a.lean : 0) * still - a.skid * 0.16 * Math.sign(p.vx || 1) + (p.tilt || 0);
  const far = fs > 0 ? 0 : 1;
  const drawHand = k => { const q = hand(k), side = k ? 1 : -1; K.limb(side * (w / 2 - 1.2), -h * (q[1] < -h * 0.6 ? 0.4 : 0.32), q[0], q[1], s, 2.8, 2.9); };
  ctx.save();
  if (K.behind) { ctx.save(); ctx.translate(0, up); ctx.rotate(tilt); K.behind(p, w, h); ctx.restore(); }
  if (legs) { const q = far ? F1 : F0; K.foot(q[0], q[1], q[2], s, fs); }
  ctx.translate(0, up); ctx.rotate(tilt);
  if (look0) outfitLayer(oc, look0, 'back', id, 0, 0, w, h, oo);
  if (pose !== 'none') drawHand(far);
  // Bo's ears (over the hat when an outfit says so), Pip's sprout: both trail on a spring
  const hatLift = outfitLift(look0) * h / PH;
  const ears = () => { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * (w / 2 - 4), -h + 1.5); ctx.rotate(a.sway * 0.8 + clamp(-p.vy / 2600, -0.25, 0.25) * sd);
    K.ear(s, sd); ctx.restore(); } };
  if (id === 1 && !(look0 && look0.earsOver)) ears();
  K.body(id, w, h, fs, s, p);
  if (look0) outfitLayer(oc, look0, 'body', id, 0, 0, w, h, oo);
  K.face(p, a, w, h, fs, { stun, air, run, pose });
  if (look0) outfitLayer(oc, look0, 'head', id, 0, 0, w, h, oo);
  if (id === 0) {
    ctx.save(); ctx.translate(0, -h - hatLift + (hatLift ? 1 : 0.6)); ctx.rotate(a.sway + clamp(p.vy / 2400, -0.3, 0.3) * 0.6);
    K.sprout(a, t, still);
    ctx.restore();
  } else if (look0 && look0.earsOver) { ctx.save(); ctx.translate(0, -hatLift); ears(); ctx.restore(); }
  if (pose !== 'none') drawHand(1 - far);
  if (look0) outfitLayer(oc, look0, 'front', id, 0, 0, w, h, oo);
  ctx.restore();
  if (legs) { const q = far ? F0 : F1; K.foot(q[0], q[1], q[2], s, fs); }
  if (stun) { // dizzy stars, above any hat
    const sy = up - h - 9 - outfitLift(look0) * h / PH * 0.6;
    for (let i = 0; i < 3; i++) { const q = t * 7 + i * 2.1, z = Math.sin(q); ctx.globalAlpha = 0.65 + 0.35 * z; ctx.fillStyle = C.gold; flagStarPath(Math.cos(q) * 13, sy + z * 3.2, 3 + z * 0.7); ctx.fill(); ctx.strokeStyle = '#9a6a10'; ctx.lineWidth = 0.8; ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (p.stompSafe > 0 && !stun && isVersus()) { // just stomped: a blinking bubble shows you can't be stomped again yet
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 18); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, up - h / 2, w * 0.95, h * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// how they feel about what they do
function heroMood(p, a, st) {
  return p.mood || (st.stun ? 'dizzy' : st.pose === 'cheer' ? 'happy' : st.pose === 'push' || st.pose === 'pull' ? 'fierce' : st.air ? (p.vy > 380 ? 'scared' : p.vy < -120 ? 'wow' : '') : a.skid > 0.5 ? 'fierce' : st.run && Math.abs(p.vx) > 150 ? 'happy' : a.idle > 14 ? 'sleepy' : '');
}
// eyes look ahead; a hero with nothing to do looks at the partner now and then
function heroGaze(p, a) {
  if (p.gaze) return p.gaze;
  if (a.idle > 2 && Math.sin(G.clock * 0.7 + p.id * 2) > 0.1) {
    const o = G.players[1 - p.id]; if (o && o.alive !== false && o !== p) { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }
  }
  return [p.face * 0.9, clamp(p.vy / 500, -0.8, 0.8)];
}
function heroFace(p, a, w, h, fs, st) {
  const t = G.clock, id = p.id, s = HERO_SKIN[id];
  const mood = heroMood(p, a, st), [gx, gy] = heroGaze(p, a);
  const lx = p.face * 2.6, ey = -h * 0.6 + clamp(p.vy / 300, -1.4, 1.4), scared = mood === 'scared' || mood === 'wow';
  ctx.lineCap = 'round';
  // cheeks
  ctx.fillStyle = id ? 'rgba(255,150,190,0.5)' : 'rgba(255,200,150,0.55)';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 8 * w / 22 + lx * 0.55, ey + 6.2, 2.6, 1.7, 0, 0, Math.PI * 2); ctx.fill(); }
  if (st.stun) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8;
    for (const ex of [-5, 5]) { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const q = i * 0.75 + t * 9, r = i * 0.27; ctx.lineTo(ex + lx * 0.6 + Math.cos(q) * r, ey + Math.sin(q) * r); } ctx.stroke(); }
  } else {
    const lid = p.blink > 0 ? 1 : mood === 'sleepy' ? 0.6 : mood === 'fierce' ? 0.2 : 0, rx = scared ? 4.3 : 4, ry = scared ? 5.5 : 4.9;
    for (const sd of [-1, 1]) {
      const ex = sd * 4.7 * w / 22 + lx;
      if (lid >= 1) { ctx.strokeStyle = s.edge; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(ex - 3.2, ey); ctx.quadraticCurveTo(ex, ey + 2, ex + 3.2, ey); ctx.stroke(); continue; }
      ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = s.edge; ctx.lineWidth = 1.1; ctx.stroke(); ctx.clip();
      ctx.fillStyle = 'rgba(70,60,120,0.18)'; ctx.fillRect(ex - 5, ey - ry, 10, 2.4);
      const px = ex + gx * 1.5, py = ey + 0.5 + gy * 1.6, pr = scared ? 1.9 : 2.7;
      ctx.fillStyle = id ? '#1b2f63' : '#43200f'; circle(px, py, pr); ctx.fill();
      ctx.fillStyle = '#0f0d20'; circle(px, py, pr * 0.62); ctx.fill();
      ctx.fillStyle = '#ffffff'; circle(px - 0.95, py - 1.15, 0.95); ctx.fill(); ctx.globalAlpha *= 0.7; circle(px + 0.9, py + 0.95, 0.45); ctx.fill(); ctx.globalAlpha /= 0.7;
      if (lid) { ctx.fillStyle = s.mid; ctx.fillRect(ex - 6, ey - ry - 1, 12, ry * 2 * lid); ctx.strokeStyle = s.edge; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex - 5, ey - ry - 1 + ry * 2 * lid); ctx.lineTo(ex + 5, ey - ry - 1 + ry * 2 * lid); ctx.stroke(); }
      ctx.restore();
      // brows
      if (mood === 'fierce' || scared || mood === 'sad') {
        const q = mood === 'fierce' ? 1 : -1; ctx.strokeStyle = s.edge; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.moveTo(ex - sd * 3.2, ey - 6 + (q > 0 ? 1.7 : -1.2)); ctx.lineTo(ex + sd * 3.2, ey - 6 + (q > 0 ? -0.9 : 0.8)); ctx.stroke();
      }
    }
  }
  // the mouth
  const mx = lx * 1.05, my = ey + 7.2;
  ctx.strokeStyle = s.edge; ctx.lineWidth = 1.5; ctx.beginPath();
  if (mood === 'happy') { ctx.moveTo(mx - 3, my - 0.4); ctx.quadraticCurveTo(mx, my + 4.4, mx + 3, my - 0.4); ctx.closePath(); ctx.fillStyle = '#6b1c28'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8fa0'; ctx.beginPath(); ctx.ellipse(mx, my + 1.4, 1.3, 0.7, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (scared) { ctx.ellipse(mx, my + 1, mood === 'scared' ? 2 : 1.6, mood === 'scared' ? 2.6 : 1.9, 0, 0, Math.PI * 2); ctx.fillStyle = '#6b1c28'; ctx.fill(); ctx.stroke(); }
  else if (st.stun) { for (let i = 0; i <= 4; i++) ctx.lineTo(mx - 3 + i * 1.5, my + 0.6 + (i % 2 ? -0.9 : 0.9)); ctx.stroke(); }
  else if (mood === 'fierce') { ctx.moveTo(mx - 2.4, my + 0.8); ctx.lineTo(mx + 2.4, my + 0.4); ctx.stroke(); }
  else if (mood === 'sad') { ctx.moveTo(mx - 2.3, my + 1.4); ctx.quadraticCurveTo(mx, my - 0.8, mx + 2.3, my + 1.4); ctx.stroke(); }
  else { ctx.moveTo(mx - 2.3, my); ctx.quadraticCurveTo(mx, my + 2, mx + 2.3, my - 0.1); ctx.stroke(); }
}
