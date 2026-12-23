/* Pip & Bo - Stage kit: things to stand on that move, pickups, water, props, and building big maps (Dec 2026).

   Movers (lifts, rafts, sails, falling logs): solid from above, open from below, like a plank that moves.
     const m = Movers.add({ x, y, w, h: 12, ...anything of yours })    in the mode's setup hook
     Movers.to(m, x, y)       move it there, in the mode's pre hook (every step). Whoever stands on it comes along
     m.on[0], m.on[1]         is Pip / Bo standing on it right now (as of the last step)      m.off = true  not there now
     p.onMover                the mover a player stands on, or null
     only: 0 | 1              holds only Pip (0) or only Bo (1); the other passes through it (-1 = both, for now)
   The mode draws them (draw hook).

   Pickups: Pickups.add(kind, x, y) in setup; Pickups.step() in the step hook -> the ones taken this step (with .by);
     Pickups.draw() in the draw hook; Pickups.got, Pickups.total. Kinds: PICKUP_ART below (apple, coin, gem, star ...);
     add('gem', x, y, { only: 0 }) can be taken by Pip only (1: Bo only);
     add your own with PICKUP_ART.name = (c, t) => paint it round 0, 0, about 18 px big.

   Pools (water, lava, mud): Pools.add({ x, y, w, h, kind: 'water' }) in setup; Pools.step() in the step hook: whoever falls
     in splashes and is out (o.onIn(p, pool) instead of that, if given); Pools.draw() in the draw hook, after what stands
     in them. The surface moves, and heroes and G.particles near it ripple it (Pools.wave(x, k)).

   Props: Props.add(layer, x, y, box, key, paint) in setup: scenery that stands in the level. box [left, top, right, bottom]
     round (x, y) is how far the painting reaches; paint(c) paints it at 0, 0 once, sharp enough for the closest zoom;
     Props.draw('back') in the mode's back hook (it then counts as backdrop), Props.draw('mid') in draw, 'front' in drawTop.

   Land.make(cols, rows, m => { ... }) -> { map, back } for a level's def (big: true). x, y are tiles from the top left:
     m.ground(x0, x1, y)      solid from row y down to the bottom, columns x0..x1      m.fill(x, y, w, h, '#')  a block
     m.clear(x, y, w, h)      open it up again      m.put(x, y, 'a')  one letter       m.text(x, y, '..==..')   a row
     m.wall(x, y, w, h, 'r')  back wall (js/terrain.js TERRAIN_BACKS)
     m.open(x, y, w, h)       a hole in the back wall (a window) */
'use strict';

const Movers = {
  list: [],
  reset() { this.list = []; for (const p of G.players) p.onMover = null; },
  add(o) { const m = Object.assign({ x: 0, y: 0, w: 60, h: 12, vx: 0, vy: 0, on: [false, false], off: false }, o); this.list.push(m); return m; },
  under(p, m) { return !m.off && !(m.only >= 0 && m.only !== p.id) && p.x < m.x + m.w - 1 && p.x + p.w > m.x + 1; },
  // the mover p would land on when falling from feet height y0 to y1
  land(p, y0, y1) { let best = null; if (p.dropT > 0 && !this.list.length) return null; for (const m of this.list) if (this.under(p, m) && y0 <= m.y + 1.5 && y1 >= m.y && !(p.dropT > 0 && m.thin) && (!best || m.y < best.y)) best = m; return best; },
  at(p) { const by = p.y + p.h; for (const m of this.list) if (this.under(p, m) && Math.abs(by - m.y) <= 1.6 && p.vy >= -1 && !(p.dropT > 0 && m.thin)) return m; return null; },
  to(m, x, y) {
    const dx = x - m.x, dy = y - m.y; m.vx = dx / DT; m.vy = dy / DT;
    const riders = m.off ? [] : G.players.filter(p => p.alive && p.onMover === m && p.offT <= 0);
    m.x = x; m.y = y;
    for (const p of riders) {
      const o = other(p), top = o.alive && o.onPartner && !o.tileGround && !o.onMover && Math.abs(o.y + o.h - p.y) < 3;
      if (dx) { moveX(p, dx, true); if (top) moveX(o, dx, true); }
      if (dy) { const was = p.y; p.vy = 0; if (dy < 0) this.raise(p, m); else p.y = m.y - p.h; if (top) o.y += p.y - was; }
    }
  },
  // lifts a rider; one who stands half under a ledge is slid in under the open part instead of being scraped off
  raise(p, m) {
    const up = () => { moveY(p, m.y - p.h - p.y, true); return p.y + p.h - m.y < 0.5; }, x0 = p.x, dir = m.x + m.w / 2 > p.x + p.w / 2 ? 3 : -3;
    for (let k = 0; !up(); k++) { if (k * 3 > p.w) { moveX(p, x0 - p.x, true); return; } moveX(p, dir, true); }
  },
  mark() { for (const m of this.list) for (const p of G.players) m.on[p.id] = p.alive && p.onMover === m; },
};

const PICKUP_ART = {
  apple(c) { c.fillStyle = '#a82a2a'; c.beginPath(); c.arc(-3, 0.6, 6.6, 0, 6.3); c.arc(3, 0.6, 6.6, 0, 6.3); c.fill(); c.fillStyle = '#e8473c'; c.beginPath(); c.arc(-2.7, 0, 5.8, 0, 6.3); c.arc(2.7, 0, 5.8, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-4.4, -2.6, 1.8, 1.1, -0.6, 0, 6.3); c.fill(); c.strokeStyle = '#6b4630'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -4.4); c.quadraticCurveTo(0.4, -7, 1.8, -8.6); c.stroke(); Brush.leaf(c, 0.8, -7, 7.5, -0.35, '#6fce62'); },
  coin(c, t) { const k = Math.cos(t * 3); c.save(); c.scale(Math.max(0.16, Math.abs(k)), 1); c.fillStyle = '#b9780f'; c.beginPath(); c.arc(0, 0.8, 8.6, 0, 6.3); c.fill(); c.fillStyle = '#ffc53d'; c.beginPath(); c.arc(0, 0, 8.2, 0, 6.3); c.fill(); c.strokeStyle = '#fff0b0'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 5.8, 0, 6.3); c.stroke(); c.fillStyle = '#e59a1f'; c.fillRect(-1.3, -3.6, 2.6, 7.2); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-3.4, -4, 2.2, 1.1, -0.7, 0, 6.3); c.fill(); c.restore(); },
  gem(c) { for (const [p, col] of [[[-8, -2, -4, -7, 4, -7, 8, -2, 0, 8], '#2f9fd8'], [[-8, -2, -4, -7, -2, -2], '#8fe4ff'], [[-4, -7, 4, -7, 2, -2, -2, -2], '#c8f5ff'], [[4, -7, 8, -2, 2, -2], '#5cc6f2'], [[-2, -2, 2, -2, 0, 8], '#6fd4fa']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); } },
  star(c, t) { c.save(); c.rotate(Math.sin(t * 2) * 0.18); for (const [r, col, dy] of [[9.6, '#b9780f', 0.8], [9, '#ffc53d', 0]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, q = i & 1 ? r * 0.5 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q + dy); } c.closePath(); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-2, -3, 2, 1.2, -0.6, 0, 6.3); c.fill(); c.restore(); },
};
const Pickups = {
  list: [], got: 0, total: 0,
  reset() { this.list = []; this.got = 0; this.total = 0; },
  add(kind, x, y, o) { this.list.push(Object.assign({ kind, x, y, r: 15 }, o)); this.total++; },
  // a row or an arc of them: n pieces from (x0, y0) to (x1, y1), rising `up` px in the middle
  line(kind, n, x0, y0, x1, y1, up = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; this.add(kind, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * up); } },
  step() {
    const took = [];
    for (const q of this.list) if (!q.by) { const p = G.players.find(p => p.alive && !(q.only >= 0 && q.only !== p.id) && Math.abs(p.x + p.w / 2 - q.x) < q.r + p.w / 2 && Math.abs(p.y + p.h / 2 - q.y) < q.r + p.h / 2); if (p) { q.by = p; this.got++; took.push(q); FX.glint(q.x, q.y); FX.sparks(q.x, q.y, 6, '#ffe08a', null, 0, 190); FX.word('+1', q.x, q.y - 14, C.gold, 14); this._c = this._t && G.time - this._t < 1.2 ? Math.min(8, this._c + 1) : 0; this._t = G.time; Sfx.play('coin'); } }
    return took;
  },
  draw() {
    const t = G.clock; for (const q of this.list) if (!q.by && Cam.see(q.x, q.y, 40)) { const bob = reduceMotion ? 0 : Math.sin(t * 2.6 + q.x * 0.03) * 2.5; ctx.fillStyle = 'rgba(20,16,40,0.14)'; ctx.save(); ctx.translate(q.x, q.y + bob); ctx.globalAlpha = 0.3; ctx.drawImage(softPuff('#fff2b8'), -17, -17, 34, 34); ctx.globalAlpha = 1; PICKUP_ART[q.kind](ctx, t + q.x * 0.01); ctx.restore(); }
  },
};

Sfx.extra.coin = function () { const k = Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14][Pickups._c || 0] / 12); this.tone(880 * k, 0.05, 'triangle', 0.045); this.tone(1318 * k, 0.12, 'triangle', 0.04, null, 0.045); };

const POOL_KINDS = {
  water: { top: '#8fe0f2', mid: '#3fa9d8', deep: '#17548f', foam: '#f4feff', drop: '#c4f0ff', a: 0.8 },
  lava: { top: '#ffd45c', mid: '#f07a2a', deep: '#a02420', foam: '#fff3b8', drop: '#ffb347', a: 1, lamp: '#ff8a3c' },
  mud: { top: '#a57f58', mid: '#7a5838', deep: '#48301f', foam: '#c9a77c', drop: '#8a6642', a: 1 },
};
const Pools = {
  list: [],
  reset() { this.list = []; },
  add(o) { const n = Math.ceil(o.w / 12) + 1; const q = Object.assign({ kind: 'water', h: 200, H: new Float32Array(n), V: new Float32Array(n), n }, o); this.list.push(q); return q; },
  wave(x, k) { for (const q of this.list) { const i = Math.round((x - q.x) / 12); if (i >= 0 && i < q.n) { q.V[i] += k; if (i) q.V[i - 1] += k * 0.5; if (i < q.n - 1) q.V[i + 1] += k * 0.5; } } },
  at(x, y) { return this.list.find(q => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h) || null; },
  step(o = {}) {
    for (const q of this.list) {
      for (let i = 0; i < q.n; i++) { const l = i ? q.H[i - 1] : q.H[i], r = i < q.n - 1 ? q.H[i + 1] : q.H[i]; q.V[i] += ((l + r - 2 * q.H[i]) * 900 - q.H[i] * 60 - q.V[i] * 1.6) * DT; }
      for (let i = 0; i < q.n; i++) q.H[i] = clamp(q.H[i] + q.V[i] * DT, -16, 16);
      for (const p of G.players) {
        const cx = p.x + p.w / 2; if (!p.alive || cx < q.x || cx > q.x + q.w || p.y + p.h * 0.5 < q.y || p.y > q.y + q.h) continue;
        if (o.onIn) { o.onIn(p, q); continue; }
        this.splash(cx, q, 1.2); kill(p);
      }
    }
  },
  splash(x, q, k = 1) { FX.splash(x, q.y, k, POOL_KINDS[q.kind].drop); this.wave(x, 260 * k); Sfx.play(q.kind === 'lava' ? 'sizzle' : 'splash'); },
  draw() {
    if (Quill.on()) return QThings.water();
    const t = reduceMotion ? 0 : G.clock;
    for (const q of this.list) {
      const V = Cam.view(); if (q.x > V.x + V.w || q.x + q.w < V.x || q.y - 20 > V.y + V.h || q.y + q.h < V.y) continue;
      const K = POOL_KINDS[q.kind], X = i => q.x + Math.min(q.w, i * 12), Y = i => q.y + q.H[i] + Math.sin(i * 0.7 + t * 2.2) * 1.5 + Math.sin(i * 0.31 - t * 1.4) * 1.7, i0 = Math.max(0, Math.floor((V.x - q.x) / 12) - 1), i1 = Math.min(q.n - 1, Math.ceil((V.x + V.w - q.x) / 12) + 1);
      const line = (d, back) => { if (back) for (let i = i1; i >= i0; i--) ctx.lineTo(X(i), Y(i) + d); else for (let i = i0; i <= i1; i++) ctx.lineTo(X(i), Y(i) + d); };
      ctx.save();
      const g = ctx.createLinearGradient(0, q.y, 0, q.y + Math.min(q.h, 190)); g.addColorStop(0, rgbaOf(K.mid, K.a * 0.8)); g.addColorStop(0.35, rgbaOf(K.mid, Math.min(1, K.a * 1.05))); g.addColorStop(1, rgbaOf(K.deep, 1));
      ctx.fillStyle = g; ctx.beginPath(); line(0); ctx.lineTo(X(i1), q.y + q.h); ctx.lineTo(X(i0), q.y + q.h); ctx.closePath(); ctx.fill(); ctx.save(); ctx.clip();
      // bands of light sliding under the surface
      for (let k = 0; k < 3; k++) { ctx.fillStyle = rgbaOf(K.top, 0.2 - k * 0.05); ctx.beginPath(); for (let i = i0; i <= i1; i++) ctx.lineTo(X(i), Y(i) + 9 + k * 15 + Math.sin(i * 0.9 + t * (1.3 - k * 0.3) + k * 2) * 3); for (let i = i1; i >= i0; i--) ctx.lineTo(X(i), Y(i) + 13 + k * 16 + Math.sin(i * 0.9 + t * (1.3 - k * 0.3) + k * 2 + 0.7) * 3.6); ctx.closePath(); ctx.fill(); }
      for (let k = 0; k < q.w / 34; k++) { const h = hash(k, 71), px = q.x + h % Math.max(1, Math.floor(q.w)), u = (t * (0.12 + (h >>> 9) % 10 * 0.012) + (h >>> 14) % 100 / 100) % 1; ctx.fillStyle = rgbaOf(K.foam, 0.4 * Math.sin(u * 3.14)); circle(px + Math.sin(t * 2 + k) * 3, q.y + Math.min(q.h, 120) * (1 - u) + 6, 1.2 + (h >>> 20) % 3 * 0.7); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = rgbaOf(K.top, 0.85); ctx.beginPath(); line(0); line(5.5, true); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = K.foam; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); line(0); ctx.stroke();
      for (let k = Math.floor(V.x / 46); k < (V.x + V.w) / 46; k++) { const x = k * 46 + Math.sin(t * 0.8 + k * 2) * 9; if (x < q.x + 6 || x > q.x + q.w - 24) continue; const i = clamp(Math.round((x - q.x) / 12), 0, q.n - 1); ctx.fillStyle = rgbaOf(K.foam, 0.5 + 0.3 * Math.sin(t * 2 + k)); rrOn(ctx, x, Y(i) + 7, 15, 1.7, 0.8); ctx.fill(); }
      ctx.restore();
      if (K.lamp) for (let x = q.x + 60; x < q.x + q.w; x += 170) Lumen.lamp(x, q.y - 4, 170, K.lamp, 0.75 + Math.sin(t * 5 + x) * 0.08);
      else if (q.kind === 'water') Lumen.warp(q.x, q.y + 3, q.w, Math.min(q.h, 240), 1, 'water');
    }
  },
};

const Props = {
  list: [],
  reset() { this.list = []; },
  add(layer, x, y, box, key, paint, o) { const q = Object.assign({ layer, x, y, box, key, paint }, o); this.list.push(q); return q; },
  draw(layer) {
    const V = Cam.view(), k = Cam.on ? Math.max(1.01, Cam.art()) : 1;
    for (const q of this.list) {
      if (q.layer !== layer || q.hide) continue; const [l, u, r, b] = q.box; if (q.x + r < V.x || q.x + l > V.x + V.w || q.y + b < V.y || q.y + u > V.y + V.h) continue;
      if (q.live) { ctx.save(); ctx.translate(q.x, q.y); q.paint(ctx, G.clock, q); ctx.restore(); continue; }
      const sp = artSprite('prop' + q.key, r - l, b - u, -l, -u, q.paint, k);
      if (q.sway) { ctx.save(); ctx.translate(q.x, q.y); ctx.transform(1, 0, reduceMotion ? 0 : Math.sin(G.clock * 0.9 + q.x * 0.01) * 0.012 * q.sway, 1, 0, 0); blitSprite(sp, 0, 0); ctx.restore(); } else blitSprite(sp, q.x, q.y);
    }
  },
};

const Land = {
  make(cols, rows, fn) {
    const g = Array.from({ length: rows }, () => new Array(cols).fill('.')), b = Array.from({ length: rows }, () => new Array(cols).fill('.')); let any = false;
    const box = (G2, x, y, w, h, ch) => { for (let j = Math.max(0, y); j < Math.min(rows, y + h); j++) for (let i = Math.max(0, x); i < Math.min(cols, x + w); i++) G2[j][i] = ch; };
    fn({ cols, rows, fill: (x, y, w, h, ch = '#') => box(g, x, y, w, h, ch), clear: (x, y, w, h) => box(g, x, y, w, h, '.'), ground: (x0, x1, y, ch = '#') => box(g, x0, y, x1 - x0 + 1, rows - y, ch), put: (x, y, ch) => box(g, x, y, 1, 1, ch), text: (x, y, s) => { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') box(g, x + i, y, 1, 1, s[i]); }, wall: (x, y, w, h, ch = 'r') => { any = true; box(b, x, y, w, h, ch); }, open: (x, y, w, h) => box(b, x, y, w, h, '.') });
    return { map: g.map(r => r.join('')), back: any ? b.map(r => r.join('')) : null };
  },
};
