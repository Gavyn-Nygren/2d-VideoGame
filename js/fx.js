/* Pip & Bo - Effects: dust, sparks, smoke, splinters, splashes, shock rings, floating words, and the punch behind a hit
   (Dec 2026). They live in G.particles, move once per drawn frame (updateParticles) and never touch the rules.

     FX.hit(x, y, { k: 1, col, dir })     the works for something landing hard: flash, ring, sparks, smoke, a jolt of the
                                          camera and a tiny pause. k: 0.4 a tap .. 1 a punch .. 2 an explosion. dir: which
                                          way it flies (radians)
     FX.boom(x, y, k)                     an explosion: fireball, smoke, embers, light
     FX.dust(x, y, dir, n)                kicked-up ground dust (dir -1 / 1: which way it drifts, 0 both)
     FX.smoke(x, y, n, col, size)  FX.sparks(x, y, n, col, ang, spread, speed)  FX.shards(x, y, n, cols, speed)
     FX.ring(x, y, r, col, width, secs)   FX.splash(x, y, k, col)   FX.leaves(x, y, n, cols)   FX.bubbles(x, y, n)
     FX.word('+1', x, y, col, size)       a word that pops up and floats off (points, "Nice!")
     FX.glint(x, y, col)                  a four-point twinkle (a coin, a gem)      FX.trail(p, col)  a fading ghost streak
     hitStop(secs)                        the game holds its breath (0.04 .. 0.12). Live play only: never in bot tests
     G.slow = 0.4                         slow motion while set (set it back to 1)
   puff(), burst() and confetti() are the old names and still work; they now look like this too.
   A mode with softOf(q, u) draws the soft puffs of its level itself (q: the particle, u: 1 to 0), in its own style (10-1).
   A particle: { x, y, vx, vy, life, max, col, size, grav, kind, drag, rot, vr, grow }. kinds: dot conf soft spark shard
   ring star word leaf drop flash bub. */
'use strict';

const _fxR = (a, b) => a + (b - a) * Math.random();
function fxAdd(o) { o.max = o.life; G.particles.push(o); return o; }
function hitStop(s) { if (!G.manual && !reduceMotion) G.freeze = Math.max(G.freeze || 0, s); }
const fxShake = s => { if (!reduceMotion) G.shake = Math.max(G.shake, s); };

// where a new word goes when others were just made at the same place (words: [{ s, x, y, size, t: age }]): above them, or below
// them where the picture ends. Counting ones, '+1', may pile up on each other.
function wordRoom(words, s, x, y, size) {
  const V = Cam.view(), top = Cam.roll || y > V.y + V.h ? -Infinity : V.y + size * 0.62, plus = s[0] === '+';
  const over = () => words.find(q => q.t < 1.1 && !(plus && q.s[0] === '+') && Math.abs(q.y - y) < (q.size + size) * 0.5 && Math.abs(q.x - x) < (q.s.length * q.size + s.length * size) * 0.26);
  let dir = -1; for (let i = 0, q; i < 3 && (q = over()); i++) { const gap = (q.size + size) * 0.52; if (dir < 0 && q.y - gap < top) dir = 1; y = q.y + dir * gap; }
  return y;
}

const FX = {
  smoke(x, y, n, col = 'rgba(255,255,255,0.8)', size = 9) { for (let i = 0; i < n; i++) fxAdd({ kind: 'soft', x: x + _fxR(-4, 4), y: y + _fxR(-3, 3), vx: _fxR(-46, 46), vy: _fxR(-50, 6), life: _fxR(0.4, 0.9), col, size: size * _fxR(0.6, 1.2), grow: size * 1.4, grav: -26, drag: 2.6, rot: _fxR(0, 6), vr: _fxR(-1.5, 1.5) }); },
  dust(x, y, dir = 0, n = 5, col) {
    const t = Terra.zone(Terra.look(), Math.floor(x / T / Terra.CW)), c = col || rgbaOf(tTint(t.top === 'none' ? t.col : tMix(t.col, t.grass2, 0.25), 0.55), 0.75);
    for (let i = 0; i < n; i++) { const s = dir || (i & 1 ? 1 : -1); fxAdd({ kind: 'soft', x: x + _fxR(-3, 3), y: y - _fxR(1, 4), vx: s * _fxR(22, 96), vy: -_fxR(6, 42), life: _fxR(0.28, 0.55), col: c, size: _fxR(3, 6), grow: 7, grav: -10, drag: 4.5 }); }
    for (let i = 0; i < n / 2; i++) fxAdd({ kind: 'dot', x, y: y - 2, vx: (dir || _fxR(-1, 1)) * _fxR(40, 120), vy: -_fxR(60, 150), life: _fxR(0.25, 0.45), col: t.col, size: _fxR(1, 2), grav: 700 });
  },
  sparks(x, y, n, col = '#ffd76a', ang = null, spread = 0.7, speed = 330) { for (let i = 0; i < n; i++) { const a = ang === null ? _fxR(0, 6.283) : ang + _fxR(-spread, spread), s = speed * _fxR(0.3, 1.1); fxAdd({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: _fxR(0.18, 0.5), col: Array.isArray(col) ? col[i % col.length] : col, size: _fxR(1.2, 2.6), grav: 520, drag: 1.8 }); } },
  shards(x, y, n, cols, speed = 260) { cols = Array.isArray(cols) ? cols : [cols]; for (let i = 0; i < n; i++) { const a = _fxR(-3.1, 0), s = speed * _fxR(0.35, 1.15); fxAdd({ kind: 'shard', x: x + _fxR(-6, 6), y: y + _fxR(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: _fxR(0.5, 1), col: cols[i % cols.length], size: _fxR(2.5, 6.5), grav: 950, rot: _fxR(0, 6), vr: _fxR(-14, 14), a: _fxR(0.4, 1), b: _fxR(0.4, 1) }); } },
  ring(x, y, r = 46, col = '#ffffff', width = 5, secs = 0.34) { fxAdd({ kind: 'ring', x, y, vx: 0, vy: 0, life: secs, col, size: r, width, grav: 0 }); },
  flash(x, y, r = 40, col = '#fff6d8', secs = 0.13) { fxAdd({ kind: 'flash', x, y, vx: 0, vy: 0, life: secs, col, size: r, grav: 0 }); },
  splash(x, y, k = 1, col = '#bfe9ff') { for (let i = 0; i < 16 * k; i++) { const a = -1.5708 + _fxR(-0.75, 0.75), s = _fxR(120, 360) * Math.sqrt(k); fxAdd({ kind: 'drop', x: x + _fxR(-9, 9) * k, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: _fxR(0.4, 0.8), col, size: _fxR(1.6, 3.8), grav: 1100 }); } fxAdd({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.55, col, size: 34 * k, width: 3, grav: 0, flat: 0.22 }); const dark = /^#[0-7]/.test(col) && /^#..[0-6]/.test(col); FX.smoke(x, y - 4, Math.round(4 * k), dark ? rgbaOf(col, 0.4) : 'rgba(235,250,255,0.6)', 8 * k); }, // (tar and mud throw no white spray)
  leaves(x, y, n, cols = ['#7cc94e', '#4f9f45', '#b8d957']) { for (let i = 0; i < n; i++) fxAdd({ kind: 'leaf', x: x + _fxR(-10, 10), y: y + _fxR(-6, 6), vx: _fxR(-110, 110), vy: _fxR(-150, -20), life: _fxR(0.9, 1.8), col: cols[i % cols.length], size: _fxR(3, 5.5), grav: 120, drag: 1.6, rot: _fxR(0, 6), vr: _fxR(-5, 5), sway: _fxR(0, 6) }); },
  bubbles(x, y, n) { for (let i = 0; i < n; i++) fxAdd({ kind: 'bub', x: x + _fxR(-8, 8), y: y + _fxR(-6, 6), vx: _fxR(-24, 24), vy: _fxR(-60, -20), life: _fxR(0.6, 1.4), col: '#ffffff', size: _fxR(1.5, 4), grav: -60, drag: 1 }); },
  word(str, x, y, col = '#ffc53d', size = 20) {
    str = String(str); y = wordRoom(G.particles.filter(q => q.kind === 'word').map(q => ({ s: q.str, x: q.x, y: q.y, size: q.size, t: q.max - q.life })), str, x, y, size);
    fxAdd({ kind: 'word', str, x, y, vx: 0, vy: -58, life: 0.95, col, size, grav: 40, drag: 1.4 });
  },
  glint(x, y, col = '#fff6c8', size = 9) { fxAdd({ kind: 'star', x, y, vx: 0, vy: 0, life: 0.34, col, size, grav: 0, rot: _fxR(-0.3, 0.3), vr: 1.4 }); },
  trail(p, col) { fxAdd({ kind: 'soft', x: p.x + p.w / 2, y: p.y + p.h / 2, vx: 0, vy: 0, life: 0.26, col: col || rgbaOf(PCOL[p.id], 0.5), size: 9, grow: -5, grav: 0 }); },
  hit(x, y, o = {}) {
    const k = o.k === undefined ? 1 : o.k, col = o.col || '#ffe9b0', d = o.dir;
    FX.flash(x, y, 34 * k + 12, '#fffdf2', 0.09 + 0.03 * k); FX.ring(x, y, 30 + 30 * k, col, 3 + 3 * k, 0.26 + 0.08 * k);
    FX.sparks(x, y, Math.round(6 + 9 * k), col, d === undefined ? null : d, 0.75, 260 + 150 * k); FX.smoke(x, y, Math.round(2 + 4 * k), 'rgba(255,255,255,0.7)', 7 + 4 * k);
    fxShake(0.07 + 0.11 * k); hitStop(0.028 + 0.034 * k); Cam.punch(0.02 + 0.03 * k); if (d !== undefined) Cam.kick(Math.cos(d) * 7 * k, Math.sin(d) * 7 * k);
  },
  boom(x, y, k = 1) {
    FX.flash(x, y, 95 * k, '#fff2c4', 0.2); FX.ring(x, y, 110 * k, '#ffd98a', 9 * k, 0.42); FX.ring(x, y, 70 * k, '#ffffff', 5 * k, 0.28);
    for (let i = 0; i < 12 * k; i++) { const a = _fxR(0, 6.283), s = _fxR(40, 190) * k; fxAdd({ kind: 'soft', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: _fxR(0.3, 0.6), col: ['rgba(255,214,110,0.95)', 'rgba(255,140,60,0.9)', 'rgba(230,80,50,0.85)'][i % 3], size: _fxR(10, 20) * k, grow: 12 * k, grav: -60, drag: 3.4 }); }
    for (let i = 0; i < 12 * k; i++) { const a = _fxR(0, 6.283), s = _fxR(20, 120) * k; fxAdd({ kind: 'soft', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: _fxR(0.7, 1.4), col: i & 1 ? 'rgba(70,62,78,0.7)' : 'rgba(110,100,112,0.65)', size: _fxR(12, 22) * k, grow: 26 * k, grav: -70, drag: 2.4, late: 0.12 }); }
    FX.sparks(x, y, Math.round(26 * k), '#ffcf5a', null, 0, 520 * Math.sqrt(k)); Lumen.flash('#ffe2a8', 0.34 * k); fxShake(0.26 + 0.14 * k); hitStop(0.07); Cam.punch(0.08 * k);
  },
};

function puff(x, y, n, col) { // (a little cloud at the feet)
  for (let i = 0; i < n; i++) fxAdd({ kind: 'soft', x: x + _fxR(-4, 4), y: y - 2, vx: _fxR(-70, 70), vy: -_fxR(4, 46), life: _fxR(0.25, 0.48), col, size: _fxR(3, 6), grow: 6, grav: -14, drag: 4 });
}
function burst(x, y, col, n) {
  FX.ring(x, y, 20 + n * 1.3, col, 3.5, 0.3); FX.flash(x, y, 14 + n, tintAny(col, 0.6), 0.1);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 240;
    if (i % 3) fxAdd({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 70, life: _fxR(0.3, 0.65), col, size: _fxR(1.6, 3.2), grav: 480, drag: 1 });
    else fxAdd({ kind: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.6, col, size: _fxR(2, 4.6), grav: 500 });
  }
}
const tintAny = (c, t) => (hexRgb(c) ? tint(c, t) : '#ffffff');
function confetti(x, y) {
  const cols = [C.pip, C.bo, C.gold, C.grass, '#ff8fc7'], a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, s = 180 + Math.random() * 320;
  fxAdd({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.6 + Math.random(), col: cols[(Math.random() * cols.length) | 0], size: 4 + Math.random() * 4, grav: 420, kind: 'conf', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, sway: Math.random() * 6 });
}
function updateParticles(dt) {
  const arr = G.particles;
  if (G.freeze > 0) dt *= 0.25;
  for (let i = arr.length - 1; i >= 0; i--) {
    const q = arr[i];
    q.life -= dt;
    if (q.life <= 0) { arr.splice(i, 1); continue; }
    if (q.drag) { const k = Math.exp(-q.drag * dt); q.vx *= k; q.vy *= k; }
    q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.vr) q.rot += q.vr * dt;
    if (q.kind === 'conf') { q.vx *= 0.985; if (q.vy > 120) q.vy = 120 + (q.vy - 120) * 0.9; q.x += Math.sin(q.life * 7 + (q.sway || 0)) * 22 * dt; }
    if (q.kind === 'leaf') q.x += Math.sin(q.life * 5 + q.sway) * 34 * dt;
    if (q.grow) q.size = Math.max(0.5, q.size + q.grow * dt);
  }
  if (arr.length > 900) arr.splice(0, arr.length - 900);
}
// one soft round puff per colour, painted once
const _softs = new Map();
LOST.push(() => _softs.clear());
function softPuff(col) {
  let s = _softs.get(col); if (s) return s;
  if (_softs.size > 60) _softs.clear();
  s = document.createElement('canvas'); s.width = s.height = 48; const c = s.getContext('2d'), rgba = a => { const m = /rgba?\(([^)]+)\)/.exec(col), p = m ? m[1].split(',').map(Number) : [...(hexRgb(col) || [255, 255, 255]), 1]; return `rgba(${p[0]},${p[1]},${p[2]},${(p[3] === undefined ? 1 : p[3]) * a})`; };
  const g = c.createRadialGradient(21, 19, 2, 24, 24, 23); g.addColorStop(0, rgba(1)); g.addColorStop(0.55, rgba(0.72)); g.addColorStop(0.85, rgba(0.2)); g.addColorStop(1, rgba(0)); c.fillStyle = g; c.fillRect(0, 0, 48, 48);
  _softs.set(col, Pictures.still(s)); return s;
}
// a word whose place is in the picture, or just outside it, stays in the picture as a whole (ctx.font is set); once its place is
// more than half a word outside, it slides out
function fxInside(q, V) {
  const w = ctx.measureText(q.str).width / 2 + 6; if (Math.abs(Cam.roll) > 0.2 || w * 2 > V.w) return q.x;
  const l = Math.max(0, V.x - q.x - w) * 2, r = Math.max(0, q.x - V.x - V.w - w) * 2; return clamp(q.x, V.x + w - l, V.x + V.w - w + r);
}
// ... below the picture's top edge (also a word made just above it), the match pill (js/render.js), a part's title and the
// counters (js/hud.js), and above the heroes' button tags, which are all drawn over it. A level with bars of its own at the top
// names them in G.mst.wordsUnder: [{ x0, x1, y0, y1 }] in picture px
function fxBelow(q, V, x) {
  const z = V.w / W; if (Math.abs(Cam.roll) > 0.2 || q.y < V.y - 150 * z || q.y > V.y + V.h) return q.y;
  const w = ctx.measureText(q.str).width / 2, half = q.size * 0.62, top = V.y + half + 4 * z, meets = (b, y) => x + w > V.x + (b.x0 - 6) * z && x - w < V.x + (b.x1 + 6) * z && y - half < V.y + (b.y1 + 4) * z && y + half > V.y + b.y0 * z;
  let y = Math.max(q.y, top); const box = G.match && G.matchHudBox;
  const fixed = [box && { x0: box.x0, x1: box.x1, y0: 0, y1: box.y1 }, box && box.clock, HUD.title && HUD.title.box, { x0: W - 170, x1: W, y0: 0, y1: Math.max(40, HUD.low) }, ...(G.mst && G.mst.wordsUnder || [])].filter(Boolean);
  for (const b of fixed) if (meets(b, y)) y = V.y + (b.y1 + 4) * z + half;
  const free = up => up > top && !fixed.some(b => meets(b, up)); // (never back up into a title it has just made room for)
  for (const b of HUD.tags) if (meets(b, y)) { const up = V.y + (b.y0 - 3) * z - half; if (free(up)) y = up; }
  // (words of this picture that were placed before it, in picture px)
  const plus = q.str[0] === '+';
  for (const b of HUD.words) if (!(plus && b.plus) && meets(b, y)) { const up = V.y + (b.y0 - 2) * z - half; y = free(up) ? up : V.y + (b.y1 + 2) * z + half; }
  HUD.words.push({ plus, x0: (x - w - V.x) / z, x1: (x + w - V.x) / z, y0: (y - half - V.y) / z, y1: (y + half - V.y) / z });
  const d = y - q.y; q.low = q.low === undefined ? d : q.low + (d - q.low) * 0.25; return q.y + q.low;
}
// where a level's own pop-up word is drawn so that it can be read, like FX.word: [x, y]. q: the level's note of the word (this
// keeps q.low there); x and y in level px, or in picture px with V = PICTURE
const PICTURE = { x: 0, y: 0, w: W, h: H };
function wordAt(q, str, x0, y, size, V = Cam.view()) {
  ctx.font = size + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif'; const p = { str: String(str), x: x0, y, size, low: q.low }, x = fxInside(p, V), Y = fxBelow(p, V, x); q.low = p.low; return [x, Y];
}
// draws such a word (q: s, x, y, size, col and its age t): it rises and fades
function wordPop(q, secs = 1.4, rise = 30, punch = 0.25, quick = 0.15) {
  const at = wordAt(q, q.s, q.x, q.y - q.t * rise, q.size);
  ctx.save(); ctx.globalAlpha = clamp((secs - q.t) / 0.3, 0, 1); bigText(q.s, at[0], at[1], q.size, q.col, 1 + punch * Math.max(0, 1 - q.t / quick)); ctx.restore();
}
function drawParticles() {
  if (artPlain()) { if (G.lmode && G.lmode.motes) { drawHook('motes'); return; } return drawParticlesPlain(); } // (motes(): a level that draws G.particles in its own style)
  const V = Cam.view();
  ctx.save(); ctx.lineCap = 'round';
  for (const q of G.particles) {
    const u = clamp(q.life / q.max, 0, 1), k = q.kind;
    if (k === 'soft') { if (q.late && q.max - q.life < q.late) continue; ctx.globalAlpha = Math.min(1, u * 1.6); const r = q.size; if (G.lmode && G.lmode.softOf) { G.lmode.softOf(q, u); continue; } ctx.drawImage(softPuff(q.col), q.x - r, q.y - r, r * 2, r * 2); continue; }
    ctx.globalAlpha = u; ctx.fillStyle = q.col;
    if (k === 'spark') { const v = Math.hypot(q.vx, q.vy) || 1, l = Math.min(15, v * 0.034) * (0.4 + 0.6 * u); ctx.globalAlpha = Math.min(1, u * 2.2); ctx.strokeStyle = q.col; ctx.lineWidth = q.size * (0.4 + 0.6 * u); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx / v * l, q.y - q.vy / v * l); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(q.x, q.y, q.size * 0.42 * u + 0.2); ctx.fill(); }
    else if (k === 'ring') { const e = 1 - u * u * u; ctx.globalAlpha = u * 0.9; ctx.strokeStyle = q.col; ctx.lineWidth = Math.max(0.4, q.width * u); ctx.beginPath(); ctx.ellipse(q.x, q.y, q.size * e, q.size * e * (q.flat || 1), 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (k === 'flash') { const r = q.size * (0.7 + 0.5 * (1 - u)); ctx.globalAlpha = u; ctx.drawImage(softPuff(q.col), q.x - r, q.y - r, r * 2, r * 2); }
    else if (k === 'shard') { ctx.globalAlpha = Math.min(1, u * 2.5); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); const s = q.size; ctx.beginPath(); ctx.moveTo(-s, -s * q.a * 0.6); ctx.lineTo(s * q.b, -s * 0.7); ctx.lineTo(s, s * q.a * 0.6); ctx.lineTo(-s * q.a * 0.5, s * 0.7); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(-s, -s * q.a * 0.6); ctx.lineTo(s * q.b, -s * 0.7); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    else if (k === 'star') { const r = q.size * Math.sin(u * Math.PI); ctx.globalAlpha = 1; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill(); ctx.restore(); }
    else if (k === 'word') { const a = 1 - u, s = a < 0.16 ? 0.5 + a / 0.16 * 0.72 : Math.max(1, 1.22 - (a - 0.16) * 2.4); ctx.globalAlpha = Math.min(1, u * 3); ctx.save(); ctx.font = q.size + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif'; const X = fxInside(q, V); ctx.translate(X, fxBelow(q, V, X)); if (Cam.roll) ctx.rotate(-Cam.roll); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = q.size * (Quill.on() ? 0.19 : 0.24); ctx.strokeStyle = Quill.on() ? '#241916' : C.ink; ctx.strokeText(q.str, 0, 0); ctx.fillText(q.str, 0, 0); ctx.restore(); }
    else if (k === 'leaf') { ctx.globalAlpha = Math.min(1, u * 2.5); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(q.life * 6 + q.sway))); ctx.beginPath(); ctx.moveTo(-q.size, 0); ctx.quadraticCurveTo(0, -q.size * 0.8, q.size, 0); ctx.quadraticCurveTo(0, q.size * 0.8, -q.size, 0); ctx.fill(); ctx.restore(); }
    else if (k === 'drop') { ctx.globalAlpha = Math.min(1, u * 2); const v = Math.hypot(q.vx, q.vy) || 1, l = Math.min(9, v * 0.02); ctx.strokeStyle = q.col; ctx.lineWidth = q.size; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx / v * l, q.y - q.vy / v * l); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(q.x - q.size * 0.2, q.y - q.size * 0.2, q.size * 0.25); ctx.fill(); }
    else if (k === 'bub') { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; circle(q.x, q.y, q.size); ctx.stroke(); circle(q.x - q.size * 0.3, q.y - q.size * 0.3, q.size * 0.25); ctx.fill(); }
    else if (k === 'conf') { ctx.globalAlpha = Math.min(1, u * 3); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(1, Math.cos(q.life * 9 + (q.sway || 0))); ctx.fillRect(-q.size / 2, -q.size / 3, q.size, q.size * 0.66); ctx.restore(); }
    else { circle(q.x, q.y, q.size * (0.5 + 0.5 * u)); ctx.fill(); }
  }
  ctx.restore();
}
