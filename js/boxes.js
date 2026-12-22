/* Pip & Bo - Boxes: things that stack, lean, slide and fall over by themselves (Dec 2026).

   A small physics engine for boxes that may turn (sequential impulses with warm starting), for forts, loads and piles.
     const W = BOXES.world([BOXES.fixed(x, y, hw, hh)])       a world: floors and walls that never move, then the pieces
     W.b.push(BOXES.body(hw, hh, { d: 1, fr: 0.6 }, x, y, a))    a piece: half its size, how heavy, how rough
     BOXES.solve(W, dt, gx, gy, thump)                         one step, 120 a second
     BOXES.push(b, x, y, jx, jy)                               a shove at the point x, y
   A piece is { x, y, a (angle), vx, vy, w (spin), hw, hh, im (1 / mass; 0 = never moves), ii, fr, t (its age), sq (how much it
   was squashed just now, 0..1) }; give it any fields of your own. A fixed one may be moved by hand: set its x, y, a and also
   vx, vy, w, so that what stands on it goes along. Up to 64 bodies in one world. Used by 24-4 (forts) and 23-1 (the load). */
'use strict';

const BOXES = {
  world(b) { return { b, c: new Map(), live: 0 }; },
  body(hw, hh, o, x, y, a = 0) { const m = hw * hh * 4 * (o.d || 1) / 1000; return { x, y, a, vx: 0, vy: 0, w: 0, hw, hh, im: 1 / m, ii: 3 / (m * (hw * hw + hh * hh)), fr: o.fr || 0.6, t: 0, sq: 0 }; },
  fixed(x, y, hw, hh, fr = 0.9) { return { kind: 'fixed', x, y, a: 0, vx: 0, vy: 0, w: 0, hw, hh, im: 0, ii: 0, fr }; },
  push(b, x, y, jx, jy) { b.vx += jx * b.im; b.vy += jy * b.im; b.w += ((x - b.x) * jy - (y - b.y) * jx) * b.ii; b.sq = 1; },
  // where two boxes touch: [x, y, how deep] points and the way out of the first box (null: they don't)
  touch(A, B) {
    const ca = Math.cos(A.a), sa = Math.sin(A.a), cb = Math.cos(B.a), sb = Math.sin(B.a), dx = B.x - A.x, dy = B.y - A.y, ax = ca * dx + sa * dy, ay = -sa * dx + ca * dy, bx = cb * dx + sb * dy, by = -sb * dx + cb * dy, C = Math.abs(ca * cb + sa * sb), S = Math.abs(sa * cb - ca * sb);
    const fax = Math.abs(ax) - A.hw - C * B.hw - S * B.hh, fay = Math.abs(ay) - A.hh - S * B.hw - C * B.hh, fbx = Math.abs(bx) - B.hw - C * A.hw - S * A.hh, fby = Math.abs(by) - B.hh - S * A.hw - C * A.hh; if (fax > 0 || fay > 0 || fbx > 0 || fby > 0) return null;
    let n, s = fax, face = 0; n = ax > 0 ? [ca, sa] : [-ca, -sa]; if (fay > 0.95 * s + 0.01 * A.hh) { s = fay; face = 1; n = ay > 0 ? [-sa, ca] : [sa, -ca]; } if (fbx > 0.95 * s + 0.01 * B.hw) { s = fbx; face = 2; n = bx > 0 ? [cb, sb] : [-cb, -sb]; } if (fby > 0.95 * s + 0.01 * B.hh) { face = 3; n = by > 0 ? [-sb, cb] : [sb, -cb]; }
    const own = face < 2, P = own ? A : B, Q = own ? B : A, f = own ? n : [-n[0], -n[1]], cp = own ? ca : cb, sp = own ? sa : sb, cq = own ? cb : ca, sq = own ? sb : sa, xs = face % 2 === 0, front = P.x * f[0] + P.y * f[1] + (xs ? P.hw : P.hh), t = xs ? [-sp, cp] : [cp, sp], half = xs ? P.hh : P.hw, mid = P.x * t[0] + P.y * t[1];
    // the edge of the other box that faces us, cut to our width
    const u = -(cq * f[0] + sq * f[1]), v = -(-sq * f[0] + cq * f[1]); let e = Math.abs(u) > Math.abs(v) ? (u > 0 ? [[Q.hw, -Q.hh], [Q.hw, Q.hh]] : [[-Q.hw, Q.hh], [-Q.hw, -Q.hh]]) : (v > 0 ? [[Q.hw, Q.hh], [-Q.hw, Q.hh]] : [[-Q.hw, -Q.hh], [Q.hw, -Q.hh]]); e = e.map(([X, Y]) => [Q.x + cq * X - sq * Y, Q.y + sq * X + cq * Y]);
    const cut = (E, N, off) => { const d0 = N[0] * E[0][0] + N[1] * E[0][1] - off, d1 = N[0] * E[1][0] + N[1] * E[1][1] - off, o = []; if (d0 <= 0) o.push(E[0]); if (d1 <= 0) o.push(E[1]); if (d0 * d1 < 0) { const k = d0 / (d0 - d1); o.push([E[0][0] + k * (E[1][0] - E[0][0]), E[0][1] + k * (E[1][1] - E[0][1])]); } return o; };
    e = cut(e, [-t[0], -t[1]], half - mid); if (e.length < 2) return null; e = cut(e, t, half + mid); if (e.length < 2) return null;
    const pts = []; for (const q of e) { const d = f[0] * q[0] + f[1] * q[1] - front; if (d <= 0) pts.push([q[0] - (own ? d * f[0] : 0), q[1] - (own ? d * f[1] : 0), d]); } return pts.length ? { n, pts } : null;
  },
  // one step: gravity (gx, gy); thump(k, x, y): something landed, k 0..1 = how hard (at most every 0.07 s)
  solve(W, dt, gx, gy, thump) {
    const B = W.b, old = W.c, C = W.c = new Map(), idt = 1 / dt; for (const b of B) if (b.im) { b.vx += gx * dt; b.vy += gy * dt; const f = 1 - 0.22 * dt; b.vx *= f; b.vy *= f; b.w *= 1 - 0.6 * dt; }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (!a.im && !b.im) continue; const r = a.hw + a.hh + b.hw + b.hh; if (Math.abs(a.x - b.x) > r || Math.abs(a.y - b.y) > r) continue; const t = this.touch(a, b); if (!t) continue; const id = i * 64 + j, o = old.get(id), [nx, ny] = t.n, fr = Math.sqrt(a.fr * b.fr);
      const L = t.pts.map(([x, y, d]) => { const q = { x, y, pn: 0, pt: 0 }; if (o) for (const p of o.p) if (Math.abs(p.x - x) < 7 && Math.abs(p.y - y) < 7) { q.pn = p.pn; q.pt = p.pt; break; } const r1x = q.r1x = x - a.x, r1y = q.r1y = y - a.y, r2x = q.r2x = x - b.x, r2y = q.r2y = y - b.y, n1 = r1x * ny - r1y * nx, n2 = r2x * ny - r2y * nx, t1 = r1x * -nx - r1y * ny, t2 = r2x * -nx - r2y * ny, im = a.im + b.im; q.mn = 1 / (im + a.ii * n1 * n1 + b.ii * n2 * n2); q.mt = 1 / (im + a.ii * t1 * t1 + b.ii * t2 * t2); q.bias = -0.18 * idt * Math.min(0, d + 0.5); return q; });
      C.set(id, { a, b, nx, ny, fr, p: L, fresh: !o });
    }
    const push = (a, b, q, X, Y) => { a.vx -= X * a.im; a.vy -= Y * a.im; a.w -= a.ii * (q.r1x * Y - q.r1y * X); b.vx += X * b.im; b.vy += Y * b.im; b.w += b.ii * (q.r2x * Y - q.r2y * X); };
    for (const c of C.values()) { c.v0 = c.fresh ? Math.hypot(c.b.vx - c.a.vx, c.b.vy - c.a.vy) : 0; for (const q of c.p) push(c.a, c.b, q, c.nx * q.pn - c.ny * q.pt, c.ny * q.pn + c.nx * q.pt); }
    for (let it = 0; it < 10; it++) for (const { a, b, nx, ny, fr, p } of C.values()) for (const q of p) {
      let vx = b.vx - b.w * q.r2y - a.vx + a.w * q.r1y, vy = b.vy + b.w * q.r2x - a.vy - a.w * q.r1x; const pn0 = q.pn; q.pn = Math.max(0, pn0 + q.mn * (-(vx * nx + vy * ny) + q.bias)); let d = q.pn - pn0; push(a, b, q, d * nx, d * ny);
      vx = b.vx - b.w * q.r2y - a.vx + a.w * q.r1y; vy = b.vy + b.w * q.r2x - a.vy - a.w * q.r1x; const m = fr * q.pn, pt0 = q.pt; q.pt = clamp(pt0 - q.mt * (-vx * ny + vy * nx), -m, m); d = q.pt - pt0; push(a, b, q, -d * ny, d * nx);
    }
    // what barely moves stands still, so a tower that is left alone never creeps
    for (const b of B) { if (!b.im) continue; if (!W.live && Math.abs(b.vx) < 2.2 && Math.abs(b.vy) < 2.2 && Math.abs(b.w) < 0.02) b.vx = b.vy = b.w = 0; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.t += dt; b.sq = Math.max(0, b.sq - dt * 3.4); }
    for (const c of C.values()) if (c.v0 > 90) { const k = Math.min(1, c.v0 / 600); for (const b of [c.a, c.b]) b.sq = Math.max(b.sq || 0, k * 0.7); if (k > 0.24 && !(W.th > 0)) { W.th = 0.07; if (thump) thump(k, c.p[0].x, c.p[0].y); } }
    W.th = Math.max(0, (W.th || 0) - dt);
  },
};
