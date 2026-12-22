/* Pip & Bo - Level previews for World 4 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* World 4 props, drawn like the levels' own (js/levels/world4/), scaled to the preview. Every helper starts with pw4. */
// a level's own colours over the world theme (the level defs' theme in js/levels/level-list.js)
const PW4_THEME = {
  koth: { stone: '#6d5643', stoneLight: '#806650', stoneEdge: '#4e3d30', grass: '#8fe071', grassDark: '#52aa46' },
  snow: { skyTop: '#bcdcf2', skyBot: '#e6f0f9', hillFar: '#d5e5f2', hillNear: '#b9d0e4', stone: '#56688c', stoneLight: '#667aa0',
    stoneEdge: '#3b4a6c', grass: '#f8fcff', grassDark: '#c4d8ec', sun: 'rgba(255, 252, 238, 0.95)', sunGlow: 'rgba(255, 252, 238, 0.35)' },
  potato: { grass: '#f3d68f', grassDark: '#d9ae5c' },
  paint: { grass: '#f3ead8', grassDark: '#d6c8ad' },
};
const pw4Theme = (v, key) => { v.c = Object.assign({}, v.c, PW4_THEME[key]); };
const pw4Col = (v, id) => (id ? v.c.bo : v.c.pip);
const pw4Dark = (v, id) => (id ? v.c.boDark : v.c.pipDark);

// a 5-point star path (the levels' own star shape)
function pw4StarPath(v, x, y, r, ri) {
  const ctx = v.ctx;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath();
}
// the game's crown (js/render.js drawCrownShape)
function pw4Crown(v, x, y, s) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = v.c.gold; ctx.strokeStyle = v.c.goldDark; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, 7); ctx.lineTo(-13, -6); ctx.lineTo(-6, 0); ctx.lineTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(13, -6); ctx.lineTo(12, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  v.fillCircle(0, 2, 2.6, '#ff5f7e'); v.fillCircle(-7, 3, 2, '#7fd8ff'); v.fillCircle(7, 3, 2, '#7fd8ff');
  ctx.restore();
}
// a score bar at the top: Pip's from the left edge, Bo's from the right (f 0..1), with a little icon at the outer end
function pw4Bars(v, fp, fb, o = {}) {
  const ctx = v.ctx, w = o.w || 112, y = o.y || 9;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  for (const [id, x0, f] of [[0, 30, fp], [1, v.W - 30 - w, fb]]) {
    ctx.fillStyle = 'rgba(28,26,54,0.6)'; v.rr(x0, y, w, 12, 6); ctx.fill();
    const fw = (w - 4) * v.clamp(f, 0, 1);
    if (fw > 1) { ctx.fillStyle = f >= 1 ? v.c.gold : pw4Col(v, id); v.rr(id ? x0 + w - 2 - fw : x0 + 2, y + 2, fw, 8, 4); ctx.fill(); }
    const ix = id ? v.W - 16 : 16;
    v.fillCircle(ix, y + 6, 9, pw4Col(v, id));
    ctx.strokeStyle = pw4Dark(v, id); ctx.lineWidth = 2; v.circle(ix, y + 6, 9); ctx.stroke();
    if (o.icon) o.icon(ix, y + 6, id);
  }
  ctx.restore();
}

/* ----- 4-1 King of the Hill ----- */
// the level's own hill, sun wheel and lava (js/levels/world4/king-of-the-hill-view.js), k = its size; the spot (cx, cy) of
// the map in the middle. o: what the match is at (round, state, meter, heroes for the eyes to follow); over(X, Y, k) then
// draws the heroes: X and Y turn map places into preview places
const PW4_ZONES = { classic: [600, 780, 420], mitts: [600, 780, 420], gold: [570, 750, 480], shrink: [600, 780, 360] };
function pw4Hill(v, n, arena, cx, cy, k, o, over) {
  const c = v.ctx, [x0, x1, top] = o.zone || PW4_ZONES[arena], X = x => 160 + (x - cx) * k, Y = y => 90 + (y - cy) * k, lavaY = o.lava || 584, pl = (o.at || [[x0, top], [x1, top]]).map(([x, y], id) => Object.assign(makePlayer(id), { id, x: x - PW / 2, y: y - PH, w: PW, h: PH, alive: true, grounded: true }));
  const st = Object.assign({ round: n, arena, twist: arena, zoneX0: x0, zoneX1: x1, sumTop: top, hx: (x0 + x1) / 2, zx: 0, meter: [0, 0], target: 10, state: -1, sites: arena === 'gold' ? [1, 2, 3] : [1], sunFly: 0, sunT: 0, fans: [0, 0], springs: [], bombs: [], falls: [], fallN: 0, lavaY, vent: { t: 9, on: 0 }, pl: [kothPl(), kothPl()] }, o.st);
  const m = G.mst, gm = G.match, gp = G.players, lamp = Lumen.lamp;
  const vx = cx / 3 + 60, vy = (430 - cy) * 0.16, off = (vx * 0.5) % 480; v.scene('koth' + n, vx, { y: vy });
  try {
    G.mst = st; G.match = { roundT: o.roundT || 0, phase: 'live' }; G.players = pl; Lumen.lamp = () => {};
    v.game(() => { kothFans(v.t, (x, y) => { let u = x / 3 - off; if (u < -40) u += 480; return { x: u, y: y / 3 + vy, s: 1 / 3, on: u < 360 }; }, KOTH_SKIES[n - 1]); c.save(); c.translate(160, 90); c.scale(k, k); c.translate(-cx, -cy); kothWheel(st); kothDrawHill(st); kothDrawZone(st); c.restore(); });
  } finally { G.mst = m; G.match = gm; G.players = gp; Lumen.lamp = lamp; }
  over(X, Y, k);
  for (const [a, b] of arena === 'shrink' ? [[-200, 1700]] : arena === 'mitts' ? [[40, 212], [598, 782], [1168, 1340]] : [[40, 212], [1168, 1340]]) {
    const l = X(a), r = X(b), y = Y(lavaY); if (r < 0 || l > v.W || y > v.H) continue; const g = c.createLinearGradient(0, y, 0, y + 60); g.addColorStop(0, '#ffb63c'); g.addColorStop(0.4, '#f2761f'); g.addColorStop(1, '#a8301c');
    c.fillStyle = g; c.beginPath(); c.moveTo(l, v.H + 2); for (let x = l; x < r; x += 5) c.lineTo(x, y + Math.sin(x * 0.09 + v.t * 3) * 1.4); c.lineTo(r, y + Math.sin(r * 0.09 + v.t * 3) * 1.4); c.lineTo(r, v.H + 2); c.fill(); c.strokeStyle = '#ffe58a'; c.lineWidth = 1.6; c.beginPath(); for (let x = l; x < r; x += 5) c.lineTo(x, y + Math.sin(x * 0.09 + v.t * 3) * 1.4); c.stroke();
  }
}
// a boxer: the hero and the level's glove. o: charge 0..1 (wound up behind the back), punch 0..1 (reach px), gold
function pw4Boxer(v, id, x, y, o = {}) {
  const c = v.ctx, f = o.face || 1, ch = o.charge || 0, pu = o.punch || 0, s = o.s || 0.86; v.hero(id, x, y, Object.assign({}, o, { s }));
  if (ch > 0) { c.lineWidth = 2.4; c.strokeStyle = 'rgba(28,26,54,0.35)'; v.circle(x, y - 11 * s, 17 * s); c.stroke(); c.strokeStyle = ch >= 1 ? v.c.gold : pw4Col(v, id); c.beginPath(); c.arc(x, y - 11 * s, 17 * s, -1.57, -1.57 + 6.283 * ch); c.stroke(); }
  const q = s * 0.86, big = q * (1 + 0.55 * Math.max(ch, o.gold ? pu : 0)), gx = ch > 0 ? x - f * (13 + 6 * ch) * s : x + f * (13 * s + (o.reach || 12) * pu), gy = y - (ch > 0 ? 14 : 10) * s, w = ch > 0 ? 0.09 * Math.sin(v.t * (10 + 14 * ch)) : 0;
  if (pu > 0.05) { const a = x + f * 8 * s; for (const [lw, col] of [[3.6, 'rgba(28,26,54,0.55)'], [1.8, '#e9e6f5']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(a + (gx - a) * i / 6, gy + (i % 6 ? (i & 1 ? 2.6 : -2.6) : 0)); c.stroke(); } if (o.gold) for (const d of [-6, 0, 6]) v.line(gx - f * 12, gy + d, gx - f * (24 + Math.abs(d)), gy + d, v.c.gold, 1.8); }
  v.game(() => kothDrawGlove(gx, gy, big, f, id, { gold: o.gold || ch >= 1, star: false, glow: ch >= 1 ? 0.4 : 0, white: 0, rot: o.rot || 0, sx: 1 + w + 0.2 * pu, sy: 1 - w - 0.1 * pu }));
}
// 4-1: Pip holds the hill at dawn; Bo's MEGA punch sends Pip into the lava, which spits Pip out again with smoking
// trousers; a scuffle on the rope bridge, a race after the sun by night, and the last stone of an erupting hill
const PW4_CUT = [0, 3.35, 4.45, 5.6];
function pw4KothScene(v, i, t) {
  const E = v.ease, c = v.ctx, pop = (str, x, y, a, size, col) => { const q = E.back(v.seg(t, a, a + 0.12)); if (t < a) return; c.save(); c.translate(x, y); c.rotate(-0.07); c.scale(q, q); v.label(str, 0, 0, size, col); c.restore(); };
  if (i === 0) {
    const hit = 1.35, fall = 2.0, up = 2.75, on = t > hit; let bx = 760, by = 420, px = 676, py = 420, rot = 0; const J = [[880, 480], [812, 450], [752, 420]];
    if (t < 0.62) { const s = Math.min(1.999, t / 0.31), j = Math.floor(s), u = s - j; bx = v.lerp(J[j][0], J[j + 1][0], u); by = v.lerp(J[j][1], J[j + 1][1], u) + v.hop(u, 26); } else bx = 752;
    if (on) { const u = v.seg(t, hit, fall); px = v.lerp(676, 160, u); py = v.lerp(420, 590, u) + v.hop(u, 130); rot = -u * 9; } if (t > fall) { const u = v.seg(t, fall, up); px = v.lerp(160, 268, u); py = v.lerp(590, 540, u) + v.hop(u, 190); rot = u * 6.28; }
    const cam = on ? E.inOut(v.seg(t, hit + 0.06, fall)) : 0, shake = t > hit && t < hit + 0.2 ? Math.sin(t * 90) * 5 : t > fall && t < fall + 0.2 ? Math.sin(t * 90) * 4 : 0;
    pw4Hill(v, 1, 'classic', v.lerp(690, 300, cam) + shake, v.lerp(372, 470, cam), 0.6, { at: [[px, py], [bx, by]], st: { state: t < 0.55 ? 0 : t < hit ? 2 : 1, meter: [3 + Math.min(t, 0.55) * 3, on ? (t - hit) * 2 : 0], fans: on ? [0.1, 0.65] : [0.5, 0.1] } }, (X, Y) => {
      const p = t - hit; pw4Boxer(v, 1, X(bx), Y(by), { face: -1, mood: on ? 'joy' : 'fierce', charge: t > 0.66 && !on ? E.out(v.seg(t, 0.66, 1.2)) : 0, punch: p > 0 && p < 0.26 ? 1 - v.seg(p, 0.1, 0.26) : 0, reach: 26, gold: p > 0 && p < 0.26 });
      if (t > fall) { for (let q = 0; q < 7; q++) { const u = v.seg(t, fall, fall + 0.5), a = -1.57 + (q - 3) * 0.32; if (u < 1) v.fillCircle(X(160) + Math.cos(a) * 40 * u, Y(584) + Math.sin(a) * 46 * u + 40 * u * u, 3.4 * (1 - u), q & 1 ? '#ffd45c' : '#ff8a3c'); } for (let q = 1; q < 6; q++) { const u = v.seg(t - q * 0.05, fall, up); v.fillCircle(X(v.lerp(160, 268, u)), Y(v.lerp(590, 540, u) + v.hop(u, 190)) - 4, 4.6 - q * 0.6, ['#ffd45c', '#ff9a3c', '#e8503a', '#7a4450', '#4a3a44'][q - 1]); } }
      pw4Boxer(v, 0, X(px), Y(py), { face: 1, mood: on ? (t > up ? 'dizzy' : 'wow') : t > 0.9 ? 'wow' : 'happy', rot, air: on && t < up, shadow: !on });
      if (t < hit + 0.7) pop('POW!', X(700), Y(330), hit, 26, v.c.gold); pop('HOT HOT HOT!', X(300), Y(372), fall + 0.12, 15, '#ffb04a');
    });
  } else if (i === 1) {
    const u = t - PW4_CUT[1], s = v.phase(u, 0.36), who = Math.floor(u / 0.36) & 1, h = v.hop(s, 5); pw4Hill(v, 2, 'mitts', 690, 400, 0.72, { at: [[654, 420], [726, 420]], st: { state: 2, meter: [4.2, 5.1], fans: [0.6, 0.6] } }, (X, Y) => {
      const back = q => (who === q ? 0 : 7 * Math.sin(s * 3.14)); pw4Boxer(v, 0, X(652) - back(0), Y(424) + (who ? h : 0), { face: 1, mood: 'fierce', punch: who ? 0 : Math.sin(s * 3.14), reach: 16 }); pw4Boxer(v, 1, X(728) + back(1), Y(424) + (who ? 0 : h), { face: -1, mood: 'fierce', punch: who ? Math.sin(s * 3.14) : 0, reach: 16 });
      if (s > 0.35) v.star(X(690), Y(404), 5 + 4 * Math.sin(s * 3.14), '#fff2b0');
    });
  } else if (i === 2) {
    const u = t - PW4_CUT[2], fly = v.seg(u, 0.1, 1.05), run = (a, d) => { const q = v.seg(u, a, a + d) * 3, P = [[690, 480], [785, 450], [845, 420], [935, 390]], j = Math.min(2, Math.floor(q)), w = q - j; return [v.lerp(P[j][0], P[j + 1][0], w), v.lerp(P[j][1], P[j + 1][1], w) + v.hop(w, 36)]; }, A = run(0.22, 0.85), B = run(0.1, 0.8);
    pw4Hill(v, 4, 'gold', v.lerp(740, 850, E.inOut(fly)), 390, 0.56, { zone: [870, 1050, 390], at: [A, B], st: { state: -1, meter: [6.4, 7], sunFly: (1 - fly) * KOTH_EV.sun.fly, sunAt: [660, 480, 960, 390], fans: [0.3, 0.3] } }, (X, Y) => { pw4Boxer(v, 0, X(A[0]), Y(A[1]), { face: 1, mood: 'happy' }); pw4Boxer(v, 1, X(B[0]), Y(B[1]), { face: 1, mood: 'grit' }); });
  } else {
    const u = t - PW4_CUT[3], hit = 0.62, win = 1.15, lava = v.lerp(570, 486, v.seg(u, 0, 1.6)), z = [660, 720, 360], f = v.seg(u, hit, 1.35); let bx = 716, by = 360, rot = 0; if (u > hit) { bx = v.lerp(716, 1010, f); by = v.lerp(360, 520, f) + v.hop(f, 90); rot = f * 8; }
    pw4Hill(v, 5, 'shrink', 700, 372, 0.62, { at: [[676, 360], [bx, by]], lava, roundT: 40, st: { state: u < hit ? 2 : 0, fallN: 2, zx: 60, meter: [v.lerp(9.2, 10, v.seg(u, hit, win)), 9.4], fans: u > hit ? [0.69, 0] : [0.3, 0.3] } }, (X, Y) => {
      const p = u - hit; pw4Boxer(v, 0, X(676), Y(360) + (u > win ? v.hop(v.phase(u - win, 0.42), 9) : 0), { face: 1, mood: u > hit ? 'joy' : 'fierce', charge: u < hit ? E.out(v.seg(u, 0, 0.5)) : 0, punch: p > 0 && p < 0.26 ? 1 - v.seg(p, 0.1, 0.26) : 0, reach: 24, gold: p > 0 && p < 0.26 });
      pw4Boxer(v, 1, X(bx), Y(by), { face: -1, mood: u > hit ? 'wow' : 'fierce', rot, air: u > hit, shadow: u < hit }); if (u < win + 0.1) pop('POW!', X(790), Y(300), PW4_CUT[3] + hit, 26, v.c.gold);
      if (u > win) { pw4Crown(v, X(676), Y(360) - 34, 0.8 * E.back(v.seg(u, win, win + 0.2))); v.confetti(X(676), Y(330), v.seg(u, win, win + 1)); }
    });
  }
}
definePreview('King of the Hill', {
  blurb: 'Stand alone on the volcano shrine to score. Punch your rival into the lava!',
  loop: 7.9, still: 1.42,
  draw(v, t) {
    let i = 3; while (t < PW4_CUT[i]) i--; const k = v.seg(t, PW4_CUT[i], PW4_CUT[i] + 0.2);
    if (k < 1 && (i || t > 0)) { pw4KothScene(v, i ? i - 1 : 3, i ? PW4_CUT[i] - 0.001 : 7.89); v.ctx.save(); v.circle(160, 90, 4 + 190 * k); v.ctx.clip(); pw4KothScene(v, i, t); v.ctx.restore(); v.ctx.strokeStyle = v.c.gold; v.ctx.lineWidth = 4 * (1 - k); v.circle(160, 90, 4 + 190 * k); v.ctx.stroke(); } else pw4KothScene(v, i, t);
  },
});

/* ----- 4-2 Snowball Fight ----- */
// a white snowball with a shade and an outline in the thrower's dark colour (snowBallShape)
function pw4Snowball(v, x, y, r, edge) {
  const ctx = v.ctx;
  v.fillCircle(x + 1.2, y + 1.6, r + 1, 'rgba(40,60,100,0.3)');
  v.fillCircle(x, y, r, '#d6e4f2');
  v.fillCircle(x - r * 0.2, y - r * 0.2, r * 0.8, '#ffffff');
  ctx.strokeStyle = edge; ctx.lineWidth = 1.8; v.circle(x, y, r); ctx.stroke();
}
// a round mitten in the player's colour with a white cuff (snowMitten)
function pw4Mitten(v, x, y, id, r = 3.6) {
  const ctx = v.ctx;
  ctx.fillStyle = pw4Col(v, id); ctx.strokeStyle = pw4Dark(v, id); ctx.lineWidth = 1.6;
  v.circle(x, y, r); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; v.rr(x - r * 0.85, y + r * 0.35, r * 1.7, r * 0.7, r * 0.3); ctx.fill();
}
// snow packed on a hero standing at (x, y): lay px up from the feet, a lump on the head when nearly full
function pw4SnowOn(v, x, y, lay) {
  if (lay <= 0) return;
  const ctx = v.ctx;
  ctx.save(); v.rr(x - 10, y - 24, 20, 24, 7); ctx.clip();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 12, y + 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(x - 12 + 24 * i / 6, y - lay + Math.sin(i * 2.1 + lay) * 1.5);
  ctx.lineTo(x + 12, y + 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c4d8ec'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  if (lay >= 18) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c4d8ec'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x + 2, y - 24, 7, 4, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
// a player turned snowman (snowDrawSnowman), feet at (x, y): Bo's ears or Pip's sprout poke out, scarf in their colour
function pw4Snowman(v, id, x, y, f, s, sq = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sq, s * (2 - sq));
  ctx.fillStyle = 'rgba(40,60,100,0.18)'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  const ball = (yy, r) => {
    v.fillCircle(0, yy, r, '#dbe7f4'); v.fillCircle(-r * 0.15, yy - r * 0.15, r * 0.84, '#ffffff');
    ctx.strokeStyle = '#97adca'; ctx.lineWidth = 2; v.circle(0, yy, r); ctx.stroke();
  };
  if (id === 1) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#97adca'; ctx.lineWidth = 2; for (const ex of [-8, 8]) { v.circle(ex, -48, 5.5); ctx.fill(); ctx.stroke(); } }
  ball(-16, 16); ball(-39, 11.5);
  if (id === 0) { v.line(0, -50, 1, -56, '#3f8f5c', 2); ctx.fillStyle = '#5cc27f'; ctx.beginPath(); ctx.ellipse(5, -58, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = pw4Col(v, id); v.rr(-11, -31, 22, 6, 3); ctx.fill();
  ctx.fillStyle = pw4Dark(v, id); v.rr(-f * 7 - 3, -28, 6, 13, 2.5); ctx.fill();
  ctx.fillStyle = v.c.ink; v.circle(0, -17, 1.8); ctx.fill(); v.circle(0, -10, 1.8); ctx.fill();
  for (const ex of [-4, 4]) { v.circle(ex + f * 1.5, -42, 2.1); ctx.fill(); }
  ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(f * 1.5, -37, 3, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(f * 2, -40); ctx.lineTo(f * 14, -37.5); ctx.lineTo(f * 2, -35.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,140,0.45)'; v.circle(-7 + f, -36, 2.2); ctx.fill(); v.circle(7 + f, -36, 2.2); ctx.fill();
  ctx.restore();
}
// a snow fort (snowDrawForts): a low wall of bricks from (x, top) down to y with snow-capped battlements, a flag in
// the owner's colour (id) at its back end (back: -1 left, 1 right); chip 0..1 shows a crack
function pw4Fort(v, x, top, w, y, chip, id, back) {
  const ctx = v.ctx, h = y - top;
  ctx.fillStyle = '#f4f9ff'; ctx.fillRect(x, top, w, h);
  ctx.fillStyle = 'rgba(120,150,190,0.22)'; ctx.fillRect(x + w - 3, top, 3, h);
  ctx.fillStyle = '#c3d3e7'; ctx.fillRect(x, top + h / 2, w, 1.6); ctx.fillRect(x + w / 2, top, 1.6, h / 2); ctx.fillRect(x + w / 4, top + h / 2, 1.6, h / 2); ctx.fillRect(x + w * 3 / 4, top + h / 2, 1.6, h / 2);
  ctx.strokeStyle = '#9fb6d3'; ctx.lineWidth = 1.4; ctx.strokeRect(x + 0.7, top + 0.7, w - 1.4, h - 1.4);
  if (chip > 0) { ctx.strokeStyle = '#7f97ba'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 6, top + 1); ctx.lineTo(x + 10, top + 6); ctx.lineTo(x + 7, top + 10); ctx.stroke(); }
  for (const bx of [x, x + w / 2 - 3, x + w - 6]) { // battlements
    ctx.fillStyle = '#f4f9ff'; ctx.fillRect(bx, top - 5, 6, 6); ctx.strokeStyle = '#9fb6d3'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, top - 4.5, 5, 5);
    ctx.fillStyle = '#ffffff'; v.rr(bx - 1, top - 7, 8, 3.5, 1.7); ctx.fill();
  }
  const px = back > 0 ? x + w - 3 : x + 3, d = -back; // the flag
  ctx.strokeStyle = '#6b4a35'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, top - 6); ctx.lineTo(px, top - 26); ctx.stroke();
  ctx.fillStyle = pw4Col(v, id); ctx.beginPath(); ctx.moveTo(px, top - 26); ctx.lineTo(px + d * 13, top - 22); ctx.lineTo(px, top - 18); ctx.closePath(); ctx.fill();
}
// a snowy pine (snowDrawDecor), feet at (x, y)
function pw4Pine(v, x, y, s) {
  const ctx = v.ctx;
  ctx.fillStyle = '#6b4a35'; ctx.fillRect(x - 3 * s, y - 12 * s, 6 * s, 12 * s);
  for (let i = 0; i < 3; i++) {
    const ty = y - 10 * s - i * 15 * s, hw = (22 - i * 5) * s;
    ctx.fillStyle = '#2f7a68'; ctx.beginPath(); ctx.moveTo(x - hw, ty); ctx.lineTo(x, ty - 24 * s); ctx.lineTo(x + hw, ty); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fcff'; ctx.beginPath(); ctx.moveTo(x - hw * 0.55, ty - 10 * s); ctx.lineTo(x, ty - 24 * s); ctx.lineTo(x + hw * 0.55, ty - 10 * s);
    ctx.quadraticCurveTo(x, ty - 6 * s, x - hw * 0.55, ty - 10 * s); ctx.fill();
  }
}

// 4-2: Bo throws and Pip ducks, then Pip lands four hits and Bo turns into a (smiling) snowman
definePreview('Snowball Fight', {
  blurb: 'Aim your snowballs, catch theirs, hide behind your fort! Four hits turn your rival into a snowman.',
  loop: 7.5, still: 6.6,
  draw(v, t) {
    pw4Theme(v, 'snow');
    const ctx = v.ctx, gy = 150, k = t / 7.5, pipX = 60, boX = 260;
    v.sky(); v.sun(); v.clouds(t); v.hills(gy - 30);
    pw4Pine(v, 20, gy, 0.8); pw4Pine(v, 302, gy, 0.8);
    v.ground(gy);
    // the snowy mound in the middle
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(160, gy, 34, 12, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#c4d8ec'; ctx.lineWidth = 1.5; ctx.stroke();
    const reset = k >= 0.96, alpha = k < 0.92 ? 1 : reset ? v.seg(k, 0.96, 1) : 1 - v.seg(k, 0.92, 0.96);
    // throws: [who, wind-up start, release, landing, target x, target y, arc height, hits Bo?]
    const throws = [
      [1, 0.04, 0.08, 0.2, 10, gy - 2, 28, false],        // Bo's throw comes in at head height and flies over ducking Pip
      [0, 0.21, 0.25, 0.34, boX, gy - 13, 40, true],       // Pip: hit 1
      [1, 0.35, 0.39, 0.48, 100, gy - 12, 30, false],      // Bo: thud into Pip's fort
      [0, 0.47, 0.51, 0.6, boX, gy - 13, 40, true],        // hit 2
      [0, 0.6, 0.63, 0.71, boX, gy - 13, 38, true],        // hit 3
      [0, 0.71, 0.74, 0.82, boX, gy - 13, 38, true],       // hit 4: snowman!
    ];
    let hits = 0, chip = 0;
    const hand = [{ s: 'hold', u: 0 }, { s: 'hold', u: 0 }];
    for (const [id, a, r, e, , , , hit] of throws) {
      if (k >= a && k < r) hand[id] = { s: 'wind', u: v.seg(k, a, r) };
      else if (k >= r && k < r + 0.04) hand[id] = { s: 'throw', u: v.seg(k, r, r + 0.04) };
      if (k >= e) { if (hit) hits++; else if (id === 1 && a > 0.3) chip = 1; }
    }
    if (reset) { hits = 0; chip = 0; }
    const frozen = hits >= 4, popK = v.seg(k, 0.82, 0.86);
    pw4Fort(v, 84, gy - 13, 34, gy, chip, 0, -1);
    pw4Fort(v, 202, gy - 13, 34, gy, 0, 1, 1);
    // Pip: ducks under Bo's first throw, cheers at the end
    const duck = v.ease.inOut(Math.min(v.seg(k, 0.09, 0.12), 1 - v.seg(k, 0.19, 0.22)));
    const pipWin = k > 0.84 && !reset;
    const pipY = gy + (pipWin ? v.hop(v.phase(t, 0.5), 9) : 0);
    const pipMood = pipWin ? 'joy' : duck > 0.3 ? 'wow' : hand[0].s !== 'hold' ? 'grit' : 'happy';
    const heroes = [[0, pipX, pipY, 1, duck, pipMood], [1, boX, gy, -1, 0, hits >= 3 ? 'wow' : hand[1].s !== 'hold' ? 'grit' : 'happy']];
    for (const [id, x, y, f, dk, mood] of heroes) {
      ctx.save(); ctx.globalAlpha *= alpha;
      if (id === 1 && frozen) { pw4Snowman(v, 1, x, y, f, 0.8, 1.3 - 0.3 * v.ease.out(popK)); ctx.restore(); continue; }
      v.hero(id, x, y, { face: f, mood, sq: dk * 0.9 });
      if (id === 1) pw4SnowOn(v, x, y, [0, 6, 11, 18][hits]);
      const hd = hand[id], top = y - 24 * (1 - dk * 0.27);
      pw4Mitten(v, x - f * 11, y - 10, id);
      let hx = x + f * 11, hy = y - 10, ball = true;
      if (dk > 0) { hx = x + f * 9; hy = y - 4; }
      if (hd.s === 'wind') { hx = x - f * (11 + 3 * hd.u); hy = top + 2 - 6 * hd.u; }
      if (hd.s === 'throw') { hx = x + f * (12 + 4 * hd.u); hy = top + 2; ball = false; }
      pw4Mitten(v, hx, hy, id);
      if (ball && !(id === 0 && pipWin) && dk === 0) pw4Snowball(v, hx + f * 1.5, hy - 6.5, 3.6, pw4Dark(v, id));
      ctx.restore();
    }
    // the snowballs in the air, and a puff where they land
    for (const [id, a, r, e, tx, ty, h, hit] of throws) {
      const f = id ? -1 : 1, x0 = (id ? boX : pipX) + f * 12, y0 = gy - 30;
      if (k >= r && k < e) { const s = v.seg(k, r, e); pw4Snowball(v, v.lerp(x0, tx, s), v.lerp(y0, ty, s) + v.hop(s, h), 5, pw4Dark(v, id)); }
      v.puff(tx - f * 4, ty + 4, v.seg(k, e, e + 0.06), '#ffffff');
      if (hit && e < 0.8 && k > e && k < e + 0.07) v.label('SPLAT!', tx, ty - 32 - v.seg(k, e, e + 0.07) * 8, 13, '#fff');
    }
    if (k > 0.1 && k < 0.22) v.label('DUCK!', pipX + 2, gy - 44, 14, '#fff');
    // the hit counters: four snowballs each, filled as hits land on that player
    const hitAt = throws.filter(q => q[7]).map(q => q[3]);
    for (const id of [0, 1]) {
      const n = id ? hits : 0, x0 = id ? v.W - 18 : 18;
      ctx.fillStyle = 'rgba(28,26,54,0.55)'; v.rr(id ? x0 - 72 : x0 - 2, 7, 74, 18, 9); ctx.fill();
      v.fillCircle(x0, 16, 9, pw4Col(v, id)); ctx.strokeStyle = pw4Dark(v, id); ctx.lineWidth = 2; v.circle(x0, 16, 9); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const cx = x0 + (id ? -1 : 1) * (20 + i * 13);
        if (i < n) { const pop = i === n - 1 ? 1 + 0.5 * Math.sin(Math.PI * v.seg(k, hitAt[i], hitAt[i] + 0.04)) : 1; pw4Snowball(v, cx, 16, 5 * pop, '#97adca'); }
        else { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6; v.circle(cx, 16, 4.5); ctx.stroke(); }
      }
    }
    if (frozen && !reset) {
      const s = v.ease.back(v.seg(k, 0.82, 0.86));
      ctx.save(); ctx.globalAlpha *= alpha;
      ctx.save(); ctx.translate(boX - 10, 56); ctx.scale(s, s); v.label('SNOWMAN!', 0, 0, 17, '#fff'); ctx.restore();
      v.confetti(pipX, gy - 30, v.seg(k, 0.84, 1));
      v.star(pipX, pipY - 44, 8 * v.ease.back(v.seg(k, 0.84, 0.88)));
      ctx.restore();
    }
  },
});

/* ----- 4-3 Hot Potato Volleyball ----- */
// a hex colour mix a -> b by k (potMix)
function pw4Mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => Math.round(((pa >> s) & 255) + ((((pb >> s) & 255) - ((pa >> s) & 255)) * k));
  return 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')';
}
// the potato bomb (potDrawPotato): a lumpy spud that reddens as the fuse burns (warm 0..1), a face, a wick of wick px with a spark
function pw4Potato(v, x, y, r, warm, spin, wick, t) {
  const ctx = v.ctx, hot = warm >= 0.85;
  if (hot) v.fillCircle(x, y, r + 5 + Math.sin(t * 28), 'rgba(255,90,60,' + (0.4 + 0.2 * Math.sin(t * 14)) + ')');
  else if (warm > 0) v.fillCircle(x, y, r + 4, 'rgba(255,140,80,' + 0.2 * warm + ')');
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.rotate(spin); ctx.beginPath();
  for (let i = 0; i <= 22; i++) {
    const a = i / 22 * Math.PI * 2, q = 1 + 0.06 * Math.sin(3 * a + 1) + 0.04 * Math.sin(5 * a + 2);
    ctx.lineTo(Math.cos(a) * r * 1.12 * q, Math.sin(a) * r * 0.95 * q);
  }
  ctx.closePath();
  ctx.fillStyle = pw4Mix('#c99a5b', '#ff5a3c', warm); ctx.fill();
  ctx.strokeStyle = pw4Mix('#7a5530', '#a8321e', warm); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = pw4Mix('#a07440', '#c83a22', warm);
  for (const [ex, ey] of [[-0.62, 0.42], [0.66, 0.3], [0.18, 0.66]]) { v.circle(ex * r, ey * r, 1.5 * r / 11); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.42, r * 0.32, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
  const s = r / 11;
  ctx.fillStyle = v.c.ink;
  for (const ex of [-3.6, 3.6]) { v.circle(ex * s, -1.2 * s, (hot ? 1.9 : 1.6) * s); ctx.fill(); }
  ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
  if (hot) { ctx.beginPath(); ctx.ellipse(0, 4 * s, 2 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, 2.2 * s, 2.8 * s, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.restore();
  // the wick and its spark
  const top = y - r * 0.95, tx = x + 3 + Math.sin(t * 3) * 1.2, ty = top - wick;
  ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, top + 2); ctx.quadraticCurveTo(x - 3, top - wick * 0.5, tx, ty); ctx.stroke();
  const fl = 3 + 0.8 * Math.sin(t * 37);
  v.fillCircle(tx, ty, fl + 3, warm > 0.5 ? 'rgba(255,120,60,0.45)' : 'rgba(255,200,90,0.4)');
  ctx.fillStyle = '#fff3a0'; pw4StarPath(v, tx, ty, fl + 1, fl * 0.45); ctx.fill();
  v.fillCircle(tx, ty, 1.2, '#ffffff');
}
// an oven mitt (potMitt) centred on (x, y), fingers along ang (0 = up)
function pw4OvenMitt(v, x, y, ang, id) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.lineWidth = 1.4; ctx.strokeStyle = v.c.ink; ctx.fillStyle = v.c.paper;
  v.rr(-4.5, -6.5, 9, 10, 4.5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-5, -0.5, 2.2, 3.2, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pw4Col(v, id); v.rr(-4.5, 2.5, 9, 3.5, 1.5); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// a sand castle with a flag in the player's colour (potDrawBeach), feet at (x, y)
function pw4Castle(v, x, y, id, t) {
  const ctx = v.ctx;
  ctx.fillStyle = '#e6bf74'; ctx.strokeStyle = '#b98a43'; ctx.lineWidth = 1.5;
  v.rr(x - 16, y - 13, 32, 13, 3); ctx.fill(); ctx.stroke();
  v.rr(x - 7, y - 25, 14, 13, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b98a43'; for (let i = 0; i < 3; i++) ctx.fillRect(x - 7 + i * 5.5, y - 28, 3, 3);
  ctx.fillStyle = '#7a5530'; v.rr(x - 2.5, y - 7, 5, 7, 2.5); ctx.fill();
  ctx.fillStyle = v.c.ink; ctx.fillRect(x - 0.75, y - 40, 1.5, 13);
  const wv = Math.sin(t * 5 + id) * 1.5;
  ctx.fillStyle = pw4Col(v, id); ctx.beginPath(); ctx.moveTo(x + 0.75, y - 40); ctx.lineTo(x + (id ? -10 : 10), y - 36 + wv); ctx.lineTo(x + 0.75, y - 32); ctx.closePath(); ctx.fill();
}

// 4-3: a rally over the net while the fuse burns down; red-hot, Bo spikes it onto Pip's sand: BOOM! Bo wins
// (in the game a red-hot potato that touches the sand goes BOOM at once)
definePreview('Hot Potato Volleyball', {
  blurb: 'Hit the potato over the net. Don’t let it go BOOM on your side!',
  loop: 7, still: 3.85,
  draw(v, t) {
    pw4Theme(v, 'potato');
    const ctx = v.ctx, gy = 150, k = t / 7, net = 160, nTop = 98;
    v.sky(); v.sun(); v.clouds(t); v.hills(gy - 30); v.ground(gy);
    // each half faintly in its player's colour
    ctx.fillStyle = 'rgba(255,107,74,0.07)'; ctx.fillRect(0, 0, net, gy);
    ctx.fillStyle = 'rgba(91,149,255,0.07)'; ctx.fillRect(net, 0, v.W - net, gy);
    pw4Castle(v, 22, gy, 0, t); pw4Castle(v, 298, gy, 1, t);
    for (const [x, id] of [[46, 0], [252, 1]]) for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#fff6e6' : pw4Col(v, id); ctx.fillRect(x + i * 6, gy - 2, 6, 3); }
    const reset = k >= 0.96, alpha = k < 0.92 ? 1 : reset ? v.seg(k, 0.96, 1) : 1 - v.seg(k, 0.92, 0.96);
    const boom = 0.6, gone = k >= boom && !reset;
    // the potato's path: serve, bump, bump, set to the net, SPIKE, lands on Pip's side
    const legs = [[0.05, 0.22, 92, 118, 228, 118, 60], [0.22, 0.38, 228, 118, 92, 118, 60], [0.38, 0.54, 92, 118, 176, 74, 40], [0.54, 0.6, 176, 74, 130, gy - 8, 0]];
    let px = 92, py = 104 + Math.sin(t * 3) * 3, spin = 0;
    for (const [a, b, x0, y0, x1, y1, h] of legs) if (k >= a) { const s = v.seg(k, a, b); px = v.lerp(x0, x1, s); py = v.lerp(y0, y1, s) + v.hop(s, h); spin += s * 5; }
    if (reset) { px = 92; py = 104; spin = 0; }
    // the fuse: 9 s down to 2 s at the BOOM; red-hot from 3 s, just before the spike
    const fuse = reset ? 9 : 9 - 7 * v.seg(k, 0, boom), fk = 1 - fuse / 9, warm = v.ease.in(v.clamp((9 - fuse) / 6, 0, 1)), wick = 3 + 17 * (1 - fk);
    // the net: tape, mesh and pole
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(net - 6, nTop, 12, gy - nTop);
    ctx.save(); ctx.beginPath(); ctx.rect(net - 6, nTop, 12, gy - nTop); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
    for (let y = nTop - 12; y < gy + 12; y += 7) { ctx.beginPath(); ctx.moveTo(net - 6, y); ctx.lineTo(net + 6, y + 12); ctx.moveTo(net + 6, y); ctx.lineTo(net - 6, y + 12); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = v.c.ink; ctx.fillRect(net - 1.5, nTop - 3, 3, gy - nTop + 3);
    ctx.fillStyle = v.c.paper; v.rr(net - 7, nTop - 4, 14, 5, 2); ctx.fill();
    // shadow under the potato
    if (!gone) { const hh = v.clamp((gy - py) / 120, 0, 1); ctx.fillStyle = 'rgba(20,16,40,' + (0.3 - 0.15 * hh) + ')'; ctx.beginPath(); ctx.ellipse(px, gy - 1, 9 * (1.1 - 0.5 * hh), 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    // red-hot: a red ring on the sand where it will come down (touching the sand now means BOOM)
    if (k > 0.54 && k < boom) { ctx.strokeStyle = 'rgba(255,70,50,' + (0.6 + 0.3 * Math.sin(t * 30)) + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(130, gy - 1, 13, 3.5, 0, 0, Math.PI * 2); ctx.stroke(); }
    // the players, and their swings
    const swing = hk => (k > hk - 0.03 && k < hk + 0.05 ? v.seg(k, hk - 0.03, hk + 0.03) : -1);
    const walk = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.3), 3) : 0);
    // Pip: bumps twice, dives for the spike and misses, then gets a sooty face
    let pipX = 84, pipY = gy, pipRot = 0, pipMood = 'grit', pipSw = Math.max(swing(0.05), swing(0.22 + 0.16));
    if (k > 0.54) { const s = v.seg(k, 0.54, 0.6); pipX = v.lerp(84, 102, v.ease.out(s)); pipY = gy + v.hop(s, 10); pipRot = 0.4 * s; pipMood = 'wow'; }
    if (k > boom) { const s = v.seg(k, boom, boom + 0.06); pipX = v.lerp(102, 82, s); pipY = gy + v.hop(s, 14); pipRot = 0; pipMood = 'dizzy'; }
    // Bo: bumps, runs to the net, jumps and SPIKES, then cheers
    let boX = 236, boY = gy, boMood = 'grit', boSw = Math.max(swing(0.22), swing(0.54));
    if (k > 0.4) { boX = v.lerp(236, 184, v.ease.inOut(v.seg(k, 0.4, 0.48))); boY = gy + walk(0.4, 0.48); }
    if (k > 0.48) boY = gy + v.hop(v.seg(k, 0.48, 0.6), 44);
    if (k > 0.62) { boX = v.lerp(184, 226, v.ease.inOut(v.seg(k, 0.62, 0.72))); boY = gy + walk(0.62, 0.72); }
    const win = k > boom + 0.02 && !reset;
    if (win) { boMood = 'joy'; boY = gy + v.hop(v.phase(t, 0.5), 8); }
    if (reset) { pipX = 84; pipY = gy; pipRot = 0; pipMood = 'grit'; boX = 236; boY = gy; pipSw = boSw = -1; }
    for (const [id, x, y, f, sw, mood, rot] of [[0, pipX, pipY, 1, pipSw, pipMood, pipRot], [1, boX, boY, -1, boSw, boMood, 0]]) {
      ctx.save(); ctx.globalAlpha *= alpha;
      v.hero(id, x, y, { face: f, mood, rot, shadow: y > gy - 2 });
      if (id === 0 && k > boom && !reset) { // a sooty face after the BOOM
        ctx.fillStyle = 'rgba(45,40,48,0.5)';
        for (const [ox, oy, r0] of [[-5, -3, 4.5], [4, -1, 4], [0, 3, 3.5], [6, 5, 2.5]]) { v.circle(x + ox, y - 13 + oy, r0); ctx.fill(); }
      }
      pw4OvenMitt(v, x - f * 13, y - 11, -0.2 * f, id);
      if (sw >= 0) { // the net-side mitt sweeps up over the head
        const a = 0.7 - 2.6 * Math.min(1, sw * 1.3), sx = x, sy = y - 16;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); if (f > 0) ctx.arc(sx, sy, 19, 0.7, a, true); else ctx.arc(sx, sy, 19, Math.PI - 0.7, Math.PI - a, false); ctx.stroke();
        pw4OvenMitt(v, sx + f * Math.cos(a) * 15, sy + Math.sin(a) * 15, f * (a + Math.PI / 2), id);
      } else pw4OvenMitt(v, x + f * 13, y - 11, 0.2 * f, id);
      ctx.restore();
    }
    // the potato (fades back in for the next serve)
    if (!gone) { ctx.save(); ctx.globalAlpha *= reset ? alpha : 1; pw4Potato(v, px, py, 10, warm, spin, wick, t); ctx.restore(); }
    if (k < 0.05 || reset) v.pill('serve!', 92, 76, { size: 10, col: v.c.pip });
    // red-hot: 3 · 2 · 1 over the potato, the same seconds as the fuse timer
    const secs = Math.ceil(fuse);
    if (!gone && secs <= 3) v.label(String(secs), px > 150 ? px - 22 : px, Math.max(40, py - 36), 18, v.c.gold);
    if (k > 0.54 && k < boom) { const s = v.ease.back(v.seg(k, 0.54, 0.57)); ctx.save(); ctx.translate(214, 56); ctx.scale(s, s); v.label('SPIKE!', 0, 0, 17, '#fff'); ctx.restore(); }
    // the BOOM: a flash, a ring, and the comic star
    if (gone) {
      const bt = (k - boom) * 7;
      if (bt < 0.12) v.fillCircle(132, gy - 8, 16 + bt * 160, 'rgba(255,255,240,' + 0.9 * (1 - bt / 0.12) + ')');
      if (bt < 0.5) { ctx.strokeStyle = 'rgba(255,150,60,' + 0.85 * (1 - bt / 0.5) + ')'; ctx.lineWidth = 5 * (1 - bt / 0.5) + 1; v.circle(132, gy - 8, 10 + bt * 90); ctx.stroke(); }
      if (bt < 1.1) {
        const a = bt < 0.8 ? 1 : 1 - (bt - 0.8) / 0.3, sc = bt < 0.12 ? 0.4 + 5 * bt : 1;
        ctx.save(); ctx.globalAlpha *= v.clamp(a, 0, 1); ctx.translate(132, gy - 64); ctx.scale(sc * 0.8, sc * 0.8); ctx.rotate(-0.08);
        ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#d0472a'; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, q = i % 2 ? 22 : 38; ctx.lineTo(Math.cos(an) * q * 1.35, Math.sin(an) * q * 0.85); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        v.label('BOOM!', 0, 1, 22, '#ff5a3c');
        ctx.restore();
      }
      v.puff(132, gy - 4, v.seg(k, boom, boom + 0.12), 'rgba(90,80,90,0.6)');
      if (win) { ctx.save(); ctx.globalAlpha *= alpha; pw4Crown(v, boX, boY - 40, 0.75 * v.ease.back(v.seg(k, boom + 0.04, boom + 0.08))); v.confetti(boX, boY - 30, v.seg(k, boom + 0.04, 1)); ctx.restore(); }
    }
    // the fuse timer: a burning rope and the seconds left
    ctx.fillStyle = 'rgba(28,26,54,0.75)'; v.rr(118, 6, 84, 20, 10); ctx.fill();
    if (!gone) { ctx.fillStyle = '#5a3d22'; ctx.fillRect(126, 15, 46 * (1 - fk), 3); }
    if (!gone) { ctx.fillStyle = '#fff3a0'; pw4StarPath(v, 126 + 46 * (1 - fk), 16.5, 4.5, 2); ctx.fill(); }
    if (gone) v.text('BOOM!', 196, 16.5, 13, '#ffe08a', 'right');
    else v.text(String(secs), 188, 16.5, 13, warm > 0.6 ? '#ff8a6a' : '#fff');
  },
});

/* ----- 4-4 Paint the Floor ----- */
// 4-4: both run about painting the floor; Bo paints over Pip's tiles, Pip splat-dives off a plank for a big splash
// and wins the most floor at the bell
definePreview('Paint the Floor', {
  blurb: 'Run to paint the floor your colour. Most paint at the bell wins!',
  loop: 7.5, still: 4.62,
  // paint strokes: [who, surface (0 floor, 1 plank), from x, to x, start k, end k, splash]; a splash paints its whole span at once
  strokes: [
    [0, 0, 16, 150, 0.03, 0.27], [0, 1, 160, 160, 0.33, 0.33], [0, 1, 160, 200, 0.33, 0.43],
    [1, 0, 304, 182, 0.03, 0.25], [1, 0, 182, 96, 0.29, 0.45],
    [0, 0, 68, 190, 0.6, 0.6, true], [0, 0, 128, 240, 0.62, 0.8], [1, 0, 76, 20, 0.66, 0.8],
  ],
  draw(v, t) {
    pw4Theme(v, 'paint');
    const ctx = v.ctx, gy = 154, k = t / 7.5, pl = 100, plX0 = 112, plX1 = 208, cw = 8;
    v.sky(); v.sun(); v.clouds(t); v.hills(gy - 30); v.ground(gy);
    v.plank(plX0, pl, plX1 - plX0);
    for (const px of [plX0 + 4, plX1 - 7]) { ctx.fillStyle = v.c.plankDark; ctx.fillRect(px, pl + 5, 3, 6); }
    const reset = k >= 0.96, fade = k < 0.92 ? 1 : reset ? v.seg(k, 0.96, 1) : 1 - v.seg(k, 0.92, 0.96);
    // who owns each cell: whoever's brush (feet, 8 px each side) or splash passed it last
    const owner = (srf, cx) => {
      let best = -1, who = -1;
      for (const [id, s, xa, xb, a, b, splash] of this.strokes) {
        if (s !== srf || k < a) continue;
        let tc;
        if (splash) { if (cx < xa || cx > xb) continue; tc = a; }
        else {
          const lo = Math.min(xa, xb) - 8, hi = Math.max(xa, xb) + 8;
          if (cx < lo || cx > hi) continue;
          const dir = xb >= xa ? 1 : -1, u = xb === xa ? 0 : v.clamp((cx - dir * 8 - xa) / (xb - xa), 0, 1);
          tc = a + u * (b - a);
          if (tc > k) continue;
        }
        if (tc >= best) { best = tc; who = id; }
      }
      return who;
    };
    // count the cells, then paint them in one path per colour (dark under-stripe, colour with drips, a gloss line)
    const count = [0, 0], cells = [];
    let total = 0;
    for (const [srf, x0, x1, y] of [[0, 0, v.W, gy], [1, plX0, plX1, pl]]) {
      for (let x = x0; x < x1; x += cw) {
        const o = owner(srf, x + cw / 2);
        total++;
        if (o >= 0) { count[o]++; cells.push([x, y, srf, o]); }
      }
    }
    if (!reset && cells.length) {
      ctx.save(); ctx.globalAlpha *= fade;
      for (const o of [0, 1]) {
        ctx.beginPath();
        for (const [x, y, srf, q] of cells) if (q === o) ctx.rect(x, y - 3, cw, srf ? 5 : 8);
        ctx.fillStyle = pw4Dark(v, o); ctx.fill();
        ctx.beginPath();
        for (const [x, y, srf, q] of cells) {
          if (q !== o) continue;
          ctx.rect(x, y - 3, cw, srf ? 3.5 : 6);
          if (!srf && v.rand(x * 3 + o) < 0.3) { ctx.moveTo(x + 2, y + 3); ctx.lineTo(x + 6, y + 3); ctx.lineTo(x + 6, y + 6); ctx.arc(x + 4, y + 6, 2, 0, Math.PI); ctx.closePath(); }
        }
        ctx.fillStyle = pw4Col(v, o); ctx.fill();
      }
      ctx.beginPath(); for (const [x, y] of cells) ctx.rect(x, y - 2, cw, 1.2);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
      ctx.restore();
    }
    const walk = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.3), 3) : 0);
    const run = (a, b, x0, x1) => v.lerp(x0, x1, v.seg(k, a, b));
    // Pip: runs, hops on the plank, paints it, jumps high and SPLATS down, then paints on to the right
    const pip = { x: run(0.03, 0.27, 16, 150), y: gy + walk(0.03, 0.27), face: 1, mood: 'happy', rot: 0, air: false, sq: 0 };
    if (k > 0.27) { const s = v.seg(k, 0.27, 0.33); pip.x = v.lerp(150, 160, s); pip.y = v.lerp(gy, pl, s) + v.hop(s, 22); pip.air = s < 1; }
    if (k > 0.33) { pip.x = run(0.33, 0.43, 160, 200); pip.y = pl + walk(0.33, 0.43); }
    if (k > 0.45) { const s = v.seg(k, 0.45, 0.53); pip.face = -1; pip.x = v.lerp(200, 132, v.ease.out(s)); pip.y = v.lerp(pl, 44, v.ease.out(s)); pip.air = true; pip.mood = 'grit'; pip.rot = -s * Math.PI * 2; }
    if (k > 0.53) { pip.rot = 0; pip.sq = -0.3; }
    if (k > 0.55) { const s = v.ease.in(v.seg(k, 0.55, 0.6)); pip.x = 132 - 4 * s; pip.y = v.lerp(44, gy, s); }
    if (k > 0.6) { pip.air = false; pip.sq = 0.4 * (1 - v.seg(k, 0.6, 0.63)); pip.mood = 'joy'; }
    if (k > 0.62) { pip.face = 1; pip.x = run(0.63, 0.8, 128, 240); pip.y = gy + walk(0.63, 0.8); pip.mood = 'happy'; }
    // Bo: runs in, paints back over Pip's floor, gets bounced by the splash, paints the far left
    const bo = { x: run(0.03, 0.25, 304, 182), y: gy + walk(0.03, 0.25), face: -1, mood: 'happy', air: false };
    if (k > 0.27) { bo.x = run(0.29, 0.45, 182, 96); bo.y = gy + walk(0.29, 0.45); bo.mood = k > 0.29 ? 'grit' : 'happy'; }
    if (k > 0.47) { bo.face = 1; bo.mood = 'wow'; }
    if (k > 0.6) { const s = v.seg(k, 0.6, 0.66); bo.x = v.lerp(96, 76, s); bo.y = gy + v.hop(s, 14); bo.mood = 'dizzy'; bo.air = s > 0 && s < 1; }
    if (k > 0.66) { bo.face = -1; bo.x = run(0.67, 0.8, 76, 20); bo.y = gy + walk(0.67, 0.8); bo.mood = 'grit'; }
    const win = k > 0.83 && !reset;
    if (win) { pip.mood = 'joy'; pip.face = -1; pip.y = gy + v.hop(v.phase(t, 0.5), 8); bo.mood = 'wow'; bo.face = 1; }
    if (reset) { Object.assign(pip, { x: 16, y: gy, face: 1, mood: 'happy', rot: 0, sq: 0, air: false }); Object.assign(bo, { x: 304, y: gy, face: -1, mood: 'happy', air: false }); }
    // the splash ring
    if (k > 0.6 && k < 0.66) { const u = v.seg(k, 0.6, 0.66); ctx.save(); ctx.globalAlpha *= 1 - u; ctx.strokeStyle = v.c.pip; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(129, gy - 1, 60 * (0.4 + 0.6 * u), 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    v.hero(1, bo.x, bo.y, { face: bo.face, mood: bo.mood, shadow: !bo.air, alpha: fade });
    v.hero(0, pip.x, pip.y, { face: pip.face, mood: pip.mood, rot: pip.rot, sq: pip.sq, shadow: !pip.air, alpha: fade });
    if (k > 0.53 && k < 0.6) v.arrow(pip.x + 20, 46, pip.x + 20, 72, '#fff', 2.5);
    if (k > 0.6 && k < 0.7) { const s = v.ease.back(v.seg(k, 0.6, 0.63)); ctx.save(); ctx.translate(150, 112); ctx.scale(s, s); v.label('SPLAT!', 0, 0, 18, v.c.pip); ctx.restore(); }
    if (k > 0.82 && k < 0.92) v.pill('TIME!', 160, 52, { size: 13, body: false, bg: v.c.gold, col: v.c.ink });
    // the paint bar: Pip's share from the left, Bo's from the right
    const bw = 200, bx = 60, fp = reset ? 0 : count[0] / total * fade, fb = reset ? 0 : count[1] / total * fade;
    ctx.fillStyle = 'rgba(28,26,54,0.6)'; v.rr(bx - 3, 6, bw + 6, 18, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; v.rr(bx, 9, bw, 12, 6); ctx.fill();
    if (fp > 0.01) { ctx.fillStyle = v.c.pip; v.rr(bx, 9, bw * fp, 12, 6); ctx.fill(); }
    if (fb > 0.01) { ctx.fillStyle = v.c.bo; v.rr(bx + bw * (1 - fb), 9, bw * fb, 12, 6); ctx.fill(); }
    v.label(Math.round(fp * 100) + '%', bx - 22, 15, 12, v.c.pip);
    v.label(Math.round(fb * 100) + '%', bx + bw + 22, 15, 12, v.c.bo);
    if (win) {
      ctx.save(); ctx.globalAlpha *= fade;
      pw4Crown(v, pip.x, pip.y - 40, 0.75 * v.ease.back(v.seg(k, 0.83, 0.87)));
      v.confetti(pip.x, pip.y - 30, v.seg(k, 0.83, 1));
      ctx.restore();
    }
  },
});
