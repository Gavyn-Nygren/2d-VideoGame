/* Pip & Bo - 7-1 Cannon Crew: walls that crumble stone by stone (Dec 2026). The rules only; siege-art.js paints them.
   A building is a pile of real stones. A ball knocks out the ones it meets, and then every stone asks: does anything still
   carry me? (straight up: always; sideways and hanging: a few stones far). What nothing carries comes down. A big piece
   comes down whole: it leans, tips over, breaks where it lands and takes along what it lands on.

     const b = RUIN.make({ x, y, seed, slim })     x: its left edge, y: the ground under it. slim: a push near the top tips it over
     RUIN.wall(b, x0, x1, up0, up1, { sw, sh, m, holes: [[x0, x1, up0, up1]] })   rows of stones; up = px over the ground
     RUIN.block(b, x, up, w, h, m)                 one stone (a beam, a roof piece)
     RUIN.done(b)                                  works out who carries whom
     RUIN.hit(ball)                                ball { x, y, vx, vy, r, e }: knocks out what it touches; e is what it can still break
     RUIN.boom(x, y, r)   RUIN.tip(b, dir, level)   RUIN.ram(x, v)
     RUIN.step(dt)                                 everything that falls. RUIN.on.* tells the level what happened */
'use strict';

const RUIN_HP = { stone: 1, wood: 0.7, roof: 0.45, block: 2, iron: 99 };
const RUIN = {
  g: 1500, cw: 8, list: [], chunks: [], bits: [], rests: [], H: [], on: {}, floor: () => 0, wet: () => false, n: 0,

  reset(cols, floor, wet) { this.list = []; this.chunks = []; this.bits = []; this.rests = []; this.H = new Float32Array(cols); this.floor = floor; this.wet = wet; this.on = {}; this.n = 0; },
  tell(k, ...a) { if (this.on[k]) this.on[k](...a); },
  rnd(a) { this.n++; return (hash(this.n, a) % 1000) / 1000; },

  /* ---------- building ---------- */
  make(o) { const b = Object.assign({ x: 0, y: 0, seed: 1, stones: [], ops: [], slim: false, hard: false, solid: true }, o); this.list.push(b); return b; },
  block(b, x, up, w, h, m = 'stone', o) { const s = Object.assign({ i: b.stones.length, x, y: -up - h, w, h, m, hp: RUIN_HP[m], on: true, base: up < 1, v: 0, dn: [], up: [], sd: [] }, o); b.stones.push(s); return s; },
  wall(b, x0, x1, up0, up1, o = {}) {
    const sh = o.sh || 14, sw = o.sw || 22, n = Math.max(1, Math.round((up1 - up0) / sh)), h = (up1 - up0) / n;
    for (let r = 0; r < n; r++) {
      const u = up0 + r * h, mid = u + h / 2, cut = (o.holes || []).filter(q => mid > q[2] && mid < q[3]).sort((a, c) => a[0] - c[0]); let from = x0; const runs = [];
      for (const q of cut) { if (q[0] > from + 2) runs.push([from, Math.min(x1, q[0])]); from = Math.max(from, q[1]); } if (from < x1 - 2) runs.push([from, x1]);
      for (const [a, c] of runs) {
        const odd = (r + (b.seed & 1)) & 1; let x = a, k = 0; while (x < c - 0.5) { let w = sw * (0.78 + (hash(b.seed + r * 7, k + 3) % 100) / 220) * (k === 0 && odd ? 0.55 : 1); if (c - x - w < sw * 0.45) w = c - x; this.block(b, x, u, w, h, o.m || 'stone'); x += w; k++; }
      }
    }
  },
  done(b) {
    const S = b.stones; b.w = Math.max(...S.map(s => s.x + s.w)); b.x0 = Math.min(...S.map(s => s.x)); b.h = -Math.min(...S.map(s => s.y)); b.left = S.length;
    for (const s of S) for (const q of S) {
      if (q === s) continue; const ox = Math.min(s.x + s.w, q.x + q.w) - Math.max(s.x, q.x), oy = Math.min(s.y + s.h, q.y + q.h) - Math.max(s.y, q.y);
      if (Math.abs(q.y - s.y - s.h) < 2 && ox > 2) { s.dn.push([q, ox]); q.up.push([s, ox]); } else if (oy > 3 && (Math.abs(q.x - s.x - s.w) < 2.5 || Math.abs(s.x - q.x - q.w) < 2.5)) s.sd.push(q);
    }
    b.levels = [...new Set(S.map(s => Math.round(-(s.y + s.h))))].sort((a, c) => a - c); this.settle(b); return b;
  },

  /* ---------- what carries what ---------- */
  weigh(b) {
    const S = b.stones; for (const s of S) s.v = 0;
    for (let k = 0, go = true; go && k < 24; k++) {
      go = false; for (const s of S) if (s.on) {
        let v = s.base ? 6 : 0, best = 0, sum = 0; for (const [q, ox] of s.dn) if (q.on && q.v > 0) { sum += ox; if (q.v > best) best = q.v; } if (best) v = Math.max(v, sum > s.w * 0.62 ? best : best - 0.7);
        for (const q of s.sd) if (q.on && q.v - 1.5 > v) v = q.v - 1.5; for (const [q] of s.up) if (q.on && q.v - 2.5 > v) v = q.v - 2.5; if (v > s.v + 0.01) { s.v = v; go = true; }
      }
    }
  },
  settle(b) {
    b.dirty = false; this.weigh(b); if (!b.fly && !b.hard) this.lean(b);   // (a keep with towers of different heights would count as leaning)
    const seen = new Set(); for (const s of b.stones) if (s.on && s.v <= 0 && !seen.has(s)) {
      const grp = [s]; seen.add(s); for (let i = 0; i < grp.length; i++) for (const q of grp[i].sd.concat(grp[i].dn.map(d => d[0]), grp[i].up.map(d => d[0]))) if (q.on && q.v <= 0 && !seen.has(q)) { seen.add(q); grp.push(q); }
      if (grp.length >= 9) this.chunk(b, grp, 0); else for (const q of grp) this.loose(b, q, 0, 0, 0.02 + this.rnd(5) * 0.3);
    }
  },
  // does what is left of a row still stand under the weight above it?
  lean(b) {
    const S = b.stones; for (const u of b.levels) {
      if (u > b.h * 0.66) return; const sup = S.filter(s => s.on && s.v > 0 && Math.abs(-(s.y + s.h) - u) < 2), up = S.filter(s => s.on && s.v > 0 && -(s.y + s.h) > u + 2); if (up.length < 8) return; if (!sup.length) continue;
      let xl = 1e9, xr = -1e9, m = 0, cx = 0, half = 0, wide = 0; for (const s of sup) { xl = Math.min(xl, s.x); xr = Math.max(xr, s.x + s.w); half += s.w; } for (const s of up) { m += s.w * s.h; cx += (s.x + s.w / 2) * s.w * s.h; } cx /= m;
      for (const s of S) if (Math.abs(-(s.y + s.h) - u) < 2) wide += s.w; const out = cx > xr - 3 ? 1 : cx < xl + 3 ? -1 : 0, thin = b.w < 130 && half < wide * 0.36; if (!out && !thin) continue;
      let d = out || (cx < (xl + xr) / 2 ? -1 : 1); if (d < 0 && b.noLeft) d = 1; const T = up.concat(sup.filter(s => s.y + s.h < -2)); this.chunk(b, T, d, b.x + (d > 0 ? xr : xl), b.y - u); this.weigh(b); return;
    }
  },
  // tips the whole thing over from a row up
  tip(b, d, u0 = 0) { const u = b.levels.find(u => u >= u0) || 0, up = b.stones.filter(s => s.on && -(s.y + s.h) >= u - 1); if (up.length < 5) { for (const s of up) this.loose(b, s, d * 90, -60); return; } let xl = 1e9, xr = -1e9; for (const s of up) if (-(s.y + s.h) < u + 16) { xl = Math.min(xl, s.x); xr = Math.max(xr, s.x + s.w); } this.chunk(b, up, d, b.x + (d > 0 ? xr : xl), b.y - u); b.dirty = true; },

  /* ---------- coming off ---------- */
  gone(b, s) { s.on = false; b.left--; b.dirty = true; },
  loose(b, s, vx, vy, wait = 0) { if (!s.on) return; this.gone(b, s); b.ops.push({ s }); this.bit(b, s, b.x + s.x + s.w / 2, b.y + s.y + s.h / 2, vx, vy, 0, wait); },
  bit(b, s, x, y, vx, vy, a, wait = 0) { if (this.bits.length > 460) this.bits.shift(); this.bits.push({ b, s, x, y, vx, vy, a, wa: (this.rnd(9) - 0.5) * 7 + vx * 0.012, t: 0, wait, hop: 0 }); },
  chunk(b, stones, dir, px, py) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const s of stones) { x0 = Math.min(x0, b.x + s.x); x1 = Math.max(x1, b.x + s.x + s.w); y0 = Math.min(y0, b.y + s.y); y1 = Math.max(y1, b.y + s.y + s.h); this.gone(b, s); }
    if (px === undefined) { px = (x0 + x1) / 2; py = y1; } const c = { b, stones, dir, ox: px, oy: py, x: px, y: py, vx: b.vx || 0, vy: 0, a: 0, w: dir * 0.12, x0: x0 - px, x1: x1 - px, y0: y0 - py, y1: y1 - py, t: 0, pic: null }; b.ops.push({ c }); this.chunks.push(c); this.tell('fall', c); return c;
  },
  at(c, lx, ly) { const k = Math.cos(c.a), n = Math.sin(c.a); return [c.x + lx * k - ly * n, c.y + lx * n + ly * k]; },
  burst(c, x, y) {
    c.dead = true; for (const s of c.stones) { const lx = c.b.x + s.x + s.w / 2 - c.ox, ly = c.b.y + s.y + s.h / 2 - c.oy, [X, Y] = this.at(c, lx, ly), rx = X - c.x, ry = Y - c.y; this.bit(c.b, s, X, Y, c.vx - ry * c.w * 0.8 + (this.rnd(3) - 0.5) * 90, c.vy * 0.3 + rx * c.w * 0.5 - this.rnd(4) * 110, c.a); }
    this.tell('burst', c, x, y);
  },

  /* ---------- blows ---------- */
  // the standing building (and its stone) at a spot
  find(x, y, not) { for (const b of this.list) if (b !== not && b.left > 0 && x > b.x + b.x0 && x < b.x + b.w && y < b.y && y > b.y - b.h) for (const s of b.stones) if (s.on && x > b.x + s.x && x < b.x + s.x + s.w && y > b.y + s.y && y < b.y + s.y + s.h) return { b, s }; return null; },
  // what a ball at (x, y) with radius r would touch first (aiming)
  touch(x, y, r) { for (const b of this.list) if (b.left > 0 && x > b.x + b.x0 - r && x < b.x + b.w + r && y < b.y + r && y > b.y - b.h - r) for (const s of b.stones) if (s.on) { const dx = x - clamp(x, b.x + s.x, b.x + s.x + s.w), dy = y - clamp(y, b.y + s.y, b.y + s.y + s.h); if (dx * dx + dy * dy < r * r) return { b, s }; } return null; },
  hit(q) {
    for (const b of this.list) {
      if (b.left <= 0 || q.x < b.x + b.x0 - q.r || q.x > b.x + b.w + q.r || q.y > b.y + q.r || q.y < b.y - b.h - q.r) continue;
      for (const s of b.stones) if (s.on && q.e > 0) {
        const nx = clamp(q.x, b.x + s.x, b.x + s.x + s.w), ny = clamp(q.y, b.y + s.y, b.y + s.y + s.h), dx = q.x - nx, dy = q.y - ny; if (dx * dx + dy * dy > q.r * q.r) continue;
        if (b.hard || s.m === 'iron') { q.e = 0; this.tell('clang', b, s, nx, ny, q); this.back(q, dx, dy); return b; }
        const first = q.met !== b; q.met = b; const need = s.hp, u = b.y - ny;
        if (first && b.slim && u > b.h * 0.45 && q.e >= 1) { this.loose(b, s, q.vx * 0.5, q.vy * 0.4 - 40); this.tell('out', b, s, nx, ny, q, true); this.tip(b, q.vx > 0 ? 1 : -1, b.h * 0.12); q.e -= need; q.vx *= 0.5; return b; }
        if (q.e >= need) { q.e -= need; const k = 0.42 + this.rnd(2) * 0.4; this.loose(b, s, q.vx * k + (this.rnd(1) - 0.5) * 80, q.vy * k - 60 - this.rnd(6) * 120); q.vx *= 0.9; q.vy *= 0.92; this.tell('out', b, s, nx, ny, q, first); }
        else { s.hp -= q.e; q.e = 0; this.tell('crack', b, s, nx, ny, q); }
        if (first && !q.pea) this.shock(b, nx, ny, q.r + 15, 0.4, q); if (q.e <= 0) { this.back(q, dx, dy); return b; }
      }
    }
    return null;
  },
  back(q, dx, dy) { const l = Math.hypot(dx, dy) || 1, nx = dx / l, ny = dy / l, d = q.vx * nx + q.vy * ny; if (d < 0) { q.vx -= 1.3 * d * nx; q.vy -= 1.3 * d * ny; } q.vx *= 0.35; q.vy *= 0.4; q.spent = true; },
  // the stones round a blow come loose a little
  shock(b, x, y, r, k, q) { for (const s of b.stones) if (s.on && !b.hard && s.m !== 'iron') { const d = Math.hypot(b.x + s.x + s.w / 2 - x, b.y + s.y + s.h / 2 - y); if (d < r) { s.hp -= k; if (s.hp <= 0) this.loose(b, s, (q ? q.vx * 0.25 : 0) + (this.rnd(1) - 0.5) * 90, -40 - this.rnd(8) * 90); } } },
  boom(x, y, r) {
    for (const b of this.list) if (b.left > 0 && !b.hard && x > b.x + b.x0 - r && x < b.x + b.w + r && y > b.y - b.h - r && y < b.y + r) for (const s of b.stones) if (s.on && s.m !== 'iron') {
      const sx = b.x + s.x + s.w / 2, sy = b.y + s.y + s.h / 2, d = Math.hypot(sx - x, sy - y); if (d > r) continue; const k = 1 - d / r; s.hp -= 0.4 + k * 3; if (s.hp <= 0) this.loose(b, s, (sx - x) / (d + 8) * (200 + 420 * k), (sy - y) / (d + 8) * (200 + 380 * k) - 130);
    }
    for (const q of this.bits) { const d = Math.hypot(q.x - x, q.y - y); if (d < r) { q.vx += (q.x - x) / (d + 8) * 300; q.vy += (q.y - y) / (d + 8) * 260 - 120; q.wait = 0; } }
  },
  // something huge walks through everything left of x
  ram(x, v = 160) { for (const b of this.list) if (b.left > 0 && b.solid && b.x + b.x0 < x) { let n = 0; for (const s of b.stones) if (s.on && b.x + s.x < x && b.y - (b.y + s.y) < 190) { this.loose(b, s, v * (0.7 + this.rnd(1)), -60 - this.rnd(2) * 200); n++; } if (n) this.tell('ram', b, x, n); } },
  // and flattens the rubble under its feet
  flatten(x0, x1) { const a = Math.max(0, Math.floor(x0 / this.cw)), c = Math.min(this.H.length - 1, Math.floor(x1 / this.cw)); for (let i = a; i <= c; i++) this.H[i] = Math.min(this.H[i], 5); },

  /* ---------- falling ---------- */
  top(x) { const i = clamp(Math.floor(x / this.cw), 0, this.H.length - 1); return this.floor(x) - this.H[i]; },
  pile(x, area) { const i = clamp(Math.floor(x / this.cw), 2, this.H.length - 3), h = area / this.cw * 0.5; for (const [d, k] of [[0, 0.34], [-1, 0.22], [1, 0.22], [-2, 0.11], [2, 0.11]]) this.H[i + d] = Math.min(64, this.H[i + d] + h * k); for (let k = 0; k < 2; k++) for (let j = Math.max(1, i - 9); j < Math.min(this.H.length - 1, i + 9); j++) { const d = this.H[j] - this.H[j + 1]; if (Math.abs(d) > 7) { const m = (Math.abs(d) - 7) / 2 * Math.sign(d); this.H[j] -= m; this.H[j + 1] += m; } } },
  step(dt) {
    for (const b of this.list) if (b.dirty) this.settle(b);
    for (const c of this.chunks) {
      c.t += dt; c.vy += (c.dir ? 0 : this.g * dt); c.y += c.vy * dt; c.x += c.vx * dt; const h = Math.max(60, -c.y0); if (c.dir) c.w += c.dir * 1.35 * this.g / h * Math.sin(Math.abs(c.a) + 0.07) * dt; else c.w += (c.x0 + c.x1) * 0.01 * dt; c.a += c.w * dt;
      const pts = c.dir ? [0.3, 0.5, 0.7, 0.85, 1].map(u => [c.dir > 0 ? c.x1 : c.x0, c.y0 * u]).concat([[(c.x0 + c.x1) / 2, c.y0]]) : [[c.x0 + 3, c.y1], [(c.x0 + c.x1) / 2, c.y1], [c.x1 - 3, c.y1]];
      for (const [lx, ly] of pts) {
        const [X, Y] = this.at(c, lx, ly), o = c.t > 0.12 ? this.find(X, Y, c.dir ? c.b : null) : null; if (o) { if (c.dir && Math.abs(c.w) > 0.4) this.bash(o.b, X, Y, c.dir); this.burst(c, X, Y); break; }
        if (Y > this.floor(X) - 2 || Y > this.top(X) + 6 && c.t > 0.3) { this.burst(c, X, Y); break; }
      }
      if (!c.dead && (Math.abs(c.a) > 1.55 || c.y > 1500)) this.burst(c, c.x, c.y);
    }
    if (this.chunks.some(c => c.dead)) this.chunks = this.chunks.filter(c => !c.dead);
    let n = 0; for (const q of this.bits) {
      if (q.wait > 0) { q.wait -= dt; this.bits[n++] = q; continue; } q.t += dt; q.vy += this.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.wa * dt; const r = q.s.h * 0.42;
      if (this.wet(q.x) && q.y > this.wet(q.x)) { this.tell('splash', q.x, this.wet(q.x), q); continue; }
      const f = this.top(q.x); if (q.y > f - r) { if (q.y > f + 60) continue; q.y = f - r; if (q.vy > 150 && q.hop < 3) { this.tell('land', q); q.vy *= -0.26 - this.rnd(7) * 0.12; q.vx = q.vx * 0.55 + (this.rnd(3) - 0.5) * 60; q.wa *= 0.5; q.hop++; } else { this.rest(q); continue; } }
      if (q.t > 7 || q.y > 1500) { continue; } this.bits[n++] = q;
    }
    this.bits.length = n;
  },
  rest(q) { this.pile(q.x, q.s.w * q.s.h); this.rests.push({ b: q.b, s: q.s, x: q.x, y: q.y + 2, a: Math.round(q.a / 3.1416) * 3.1416 + clamp(((q.a % 3.1416) + 3.1416) % 3.1416 - 1.57, -0.35, 0.35) }); if (this.rests.length > 3000) this.rests.splice(0, 1000); },
  // a falling piece lands on a building
  bash(b, x, y, d) { if (b.hard) return; if (b.slim) { this.tip(b, d, b.h * 0.12); return; } for (const s of b.stones) if (s.on) { const D = Math.hypot(b.x + s.x + s.w / 2 - x, b.y + s.y + s.h / 2 - y); if (D < 52) { s.hp -= 1.15 * (1 - D / 80); if (s.hp <= 0) this.loose(b, s, d * (90 + this.rnd(1) * 160), -30 - this.rnd(2) * 90); } } },
};
