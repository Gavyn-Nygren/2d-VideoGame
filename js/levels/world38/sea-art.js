/* Pip & Bo - World 38 Operation Midnight: the way out over the water, seen over the stern of a speedboat (38-4). Rebuilt and drawn by
   hand Dec 2026. Loads after spy-things.js. This file: the painter's 3D and the water. The skies and the walls beside the water are
   in sea-land.js, what stands on it in sea-things.js, boats and people in sea-boats.js; all of them belong to SPY.sea (short: S).

   A spot is [d, X, y] = how far along the course, how far to the side, how high over the water (px at the boat). S.V is the camera:
   V.d, V.x, V.H (height), V.D (how far behind), V.hor (the horizon on the screen), V.yaw (how much the way ahead leans to the side),
   V.back(z) (how far the way behind V.d, between the boat and the eye, bends to the side; without it, it goes straight on).
     S.s(z), S.x(X, z), S.y(y, z)    a spot z = d - V.d ahead on the screen, and its size there
     S.begin()                       empties the list of things to draw
     S.add(d, fn(z), pen)            a thing at d (drawn far to near). pen: draws with the pen on (heroes), the rest is bare
     S.put(key, box, paint, d, X, y, o)   a kept picture standing at that spot, facing us. o: k (size), rot, flip, res, a
     S.at(z, X, y, fn, k)            live drawing at a spot, in px of the boat
     S.lay(key, box, paint, o)       a kept picture lying down, its foot nearest to us. o: a, b (from d to d), X(d), y(d), w(d), res, al
     S.quad(pts, fill, line, w)      a flat shape through spots [X, y, d]
     S.scene(o)                      water, walls and the things. o: w(d) half width, c(d) the middle, walls [{ off, h, tex(i, side) }]
                                     (a wall is painted in pieces S.SEG long; half(d): its own distance from the middle,
                                     from, to: where it begins and ends, land { y, w, col, lines }: what lies behind it), sea [[place, how much], ...], wave(X, d) (null = flat
                                     water), foam (how high a wave breaks), moon [x, k, colour]
     S.ask(key, box, paint, res)     asks for a picture    S.waters() asks for the water's pictures (for the level's pictures() hook) */
'use strict';

SPY.sea = (() => {
  const S = { SEG: 420 }, TAU = Math.PI * 2, A = SPY.art, N = NOIR, V = S.V = { d: 0, x: 0, H: 236, D: 520, hor: 196, yaw: 0 };
  S.s = z => V.D / Math.max(46, V.D + z); S.x = (X, z) => 480 + (X - V.x - (z < 0 && V.back ? V.back(z) : V.yaw * z)) * S.s(z); S.y = (y, z) => V.hor + (V.H - y) * S.s(z);
  const hash = S.hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, keep = (key, box, paint, res) => Lens._get('sea' + key, box, A.bare(paint), res), away = q => !q.n;

  /* ---------- the painter's 3D ---------- */
  let list = [];
  S.begin = () => { list = []; };
  S.add = (d, fn, pen) => { const z = d - V.d; if (z > -V.D + 150 && z < 6400) list.push({ z, fn, pen }); };
  S.put = (key, bx, paint, d, X, y, o = {}) => S.add(d, z => S.pic(key, bx, paint, z, X, y, o));
  S.pic = (key, bx, paint, z, X, y, o = {}) => { const s = S.s(z) * (o.k || 1), x = S.x(X, z), Y = S.y(y, z), r = Math.max(-bx[0], bx[2]) * s; if (x + r < -60 || x - r > 1020) return; ctx.save(); ctx.translate(x, Y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.flip ? -s : s, s); if (o.a !== undefined) ctx.globalAlpha *= o.a; A.pic('sea' + key, 0, 0, bx, paint, o.res || 1.2); ctx.restore(); };
  S.at = (z, X, y, fn, k = 1) => { const s = S.s(z) * k; ctx.save(); ctx.translate(S.x(X, z), S.y(y, z)); ctx.scale(s, s); fn(s); ctx.restore(); };
  S.quad = (pts, fill, line, w = 2) => { ctx.beginPath(); pts.forEach(([X, y, d], i) => { const z = Math.max(d - V.d, -V.D + 70), x = S.x(X, z), Y = S.y(y, z); if (i) ctx.lineTo(x, Y); else ctx.moveTo(x, Y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = w * S.s(pts[0][2] - V.d); ctx.lineJoin = 'round'; ctx.stroke(); } };
  // laid down in bands, each band in rows of a few px, each row as wide as it is at its own depth
  S.lay = (key, bx, paint, o) => {
    const { a, b } = o, L = b - a, n = Math.max(2, Math.ceil(L / 60)); for (let i = 0; i < n; i++) {
      const d0 = Math.max(a + L * i / n, V.d - V.D + 110), d1 = a + L * (i + 1) / n; if (d1 - d0 < 1 || d0 - V.d > 6000) continue;
      S.add(d1, () => { const p = keep(key, bx, paint, o.res || 1); if (away(p)) return; const H = p.cv.height, y = d => S.y(o.y ? o.y(d) : 0, d - V.d), Y0 = y(d0), Y1 = y(d1), m = clamp(Math.ceil(Math.abs(Y1 - Y0) / 3), 1, 60); let d = d1, ya = Y1; for (let j = 0; j < m; j++) { const s1 = 1 / S.s(d1 - V.d), s0 = 1 / S.s(d0 - V.d), e = j === m - 1 ? d0 : (1 / (1 / s1 + (1 / s0 - 1 / s1) * (j + 1) / m)) * V.D - V.D + V.d, yb = y(e), c = (d + e) / 2, s = S.s(c - V.d), w = o.w(c) * s, top = Math.min(ya, yb); ctx.drawImage(p.cv, 0, (b - d) / L * H, p.cv.width, Math.max(0.5, (d - e) / L * H), S.x(o.X(c), c - V.d) - w, top - 0.3, w * 2, Math.abs(yb - ya) + 0.6); d = e; ya = yb; } });
    }
  };
  const ZS = []; for (let z = -V.D + 128; z < 5600; z = (z + V.D) * 1.058 - V.D) ZS.push(z); ZS.reverse();
  // a piece of wall between two depths, cut out of its painting; `flat`: its picture in the water, broken by the ripples
  function slice(o, w, side, zF, zN, flat) {
    if (w.from !== undefined && V.d + zN < w.from) zN = w.from - V.d; if (w.to !== undefined && V.d + zF > w.to) zF = w.to - V.d; if (zF - zN < 0.02) return;
    // so many upright strips that the steps in their height stay small
    const gN = S.s(zN), gF = S.s(zF), n = clamp(Math.ceil((w.h + 16) * (gN - gF) / (flat ? 7 : 3.2)), 1, 24); let a = zF; for (let j = 1; j <= n; j++) { const b = j === n ? zN : V.D / (gF + (gN - gF) * j / n) - V.D; upright(o, w, side, a, b, flat); a = b; }
  }
  function upright(o, w, side, zF, zN, flat) {
    const half = w.half || o.w, dF = V.d + zF, dN = V.d + zN, i = Math.floor(dN / S.SEG); if (Math.floor(dF / S.SEG) !== i && dF % S.SEG > 1) { const m = (i + 1) * S.SEG - V.d; upright(o, w, side, zF, m, flat); if (m - zN > 0.02) upright(o, w, side, m - 0.01, zN, flat); return; }
    const t = w.tex(i, side); if (!t) return; const XF = o.c(dF) + side * (half(dF) + (w.off || 0)), XN = o.c(dN) + side * (half(dN) + (w.off || 0)), sF = S.s(zF), sN = S.s(zN), xF = S.x(XF, zF), xN = S.x(XN, zN), x0 = Math.min(xF, xN), x1 = Math.max(xF, xN); if (x1 < -70 || x0 > 1030 || (side < 0 ? xN > xF : xN < xF)) return;
    const H = w.h, q = keep(t.key, [0, -H, S.SEG, 16], t.paint, w.res || 1); if (away(q)) return; const k = q.cv.width / S.SEG, uN = dN - i * S.SEG, uF = Math.min(S.SEG, dF - i * S.SEG), u0 = side < 0 ? uN : S.SEG - uF, uw = Math.max(0.1, uF - uN);
    const L = side < 0 ? [sN, zN] : [sF, zF], R = side < 0 ? [sF, zF] : [sN, zN], hL = (H + 16) * L[0], hR = (H + 16) * R[0], hh = (hL + hR) / 2, base = w.y || 0;
    if (flat) { const mL = S.y(base, L[1]) + hL * 0.3, mR = S.y(base, R[1]) + hR * 0.3, wb = Math.sin(dN * 0.021 + G.clock * 3.1) * 3.4 * sN; ctx.save(); ctx.globalAlpha *= 0.34; ctx.transform(1, (mR - mL) / (x1 - x0), 0, -1, x0 + wb, mL); ctx.drawImage(q.cv, u0 * k, q.cv.height * 0.3, uw * k, q.cv.height * 0.7, 0, -hh * 0.3, x1 - x0 + 0.9, hh * 0.6); ctx.restore(); return; }
    const mL = S.y(H / 2 - 8 + base, L[1]), mR = S.y(H / 2 - 8 + base, R[1]); ctx.save(); ctx.transform(1, (mR - mL) / (x1 - x0), 0, 1, x0, mL); ctx.drawImage(q.cv, u0 * k, 0, uw * k, q.cv.height, 0, -hh / 2, x1 - x0 + 0.9, hh); ctx.restore();
  }

  // what lies behind a wall when one looks over it: roofs, a yard, a street (o.land: y = how high, w = how far it goes, col, line)
  function land(o, w, zF, zN) {
    const a = Math.max(V.d + zN, w.from), b = Math.min(V.d + zF, w.to), L = w.land; if (b - a < 1 || V.H < L.y) return; const at = (d, k) => (w.half || o.w)(d) + (w.off || 0) + k; for (const s of [-1, 1]) { const q = (k0, k1) => [[o.c(a) + s * at(a, k0), L.y, a], [o.c(a) + s * at(a, k1), L.y, a], [o.c(b) + s * at(b, k1), L.y, b + 2], [o.c(b) + s * at(b, k0), L.y, b + 2]]; S.quad(q(0, L.w), L.col); if (L.lines) for (let i = 1; i < 7; i++) { const k = L.w * i * i / 49; S.quad(q(k, k + 9), L.lines); } }
  }

  /* ---------- the water ---------- */
  // painted as it looks from the boat, in three sizes (near, middle, far), and laid down row by row. Each picture goes on for ever
  const SEA = S.SEA = {
    town: { far: '#4a6278', mid: '#1c3a54', near: '#0c1f36', ink: '#071222', crest: '#8fb4c4', glint: '#ffcf8a', haze: '#46627a', hz: 0.2 }, docks: { far: '#48686a', mid: '#1a4048', near: '#0a222c', ink: '#06141a', crest: '#9ccac4', glint: '#ffc27a', haze: '#48706e', hz: 0.24 },
    river: { far: '#566c84', mid: '#213c5c', near: '#0d1d3a', ink: '#070f22', crest: '#a4bcd2', glint: '#ffd392', haze: '#4d6680', hz: 0.2 }, storm: { far: '#5e8080', mid: '#24505a', near: '#0b2833', ink: '#05161d', crest: '#c2e4dc', glint: '#dcefe8', haze: '#567672', hz: 0.24 },
    dawn: { far: '#f2c78e', mid: '#b98a80', near: '#47587a', ink: '#33385a', crest: '#fff0c8', glint: '#ffe3a6', haze: '#f6cf9c', hz: 0.14 },
  }, TW = 640, TH = 240, SIZE = [[1, 0.62], [0.42, 0.25], [0.15, 0]].map(([s, lo], i) => ({ i, lo, a: TW / s, l: TH / (V.H / V.D * s * s) })), NAMES = Object.keys(SEA);
  const wrapped = (R, n, fn) => { for (let i = 0; i < n; i++) { const x = R(0, TW), y = R(0, TH), q = fn(x, y, i); for (const a of [-TW, 0, TW]) for (const b of [-TH, 0, TH]) if (x + a > -170 && x + a < TW + 170 && y + b > -30 && y + b < TH + 30) q(a, b); } };
  const water = (c, name, i) => {
    const q = SEA[name], R = Brush.rng(NAMES.indexOf(name) * 7 + i + 3), far = i === 2, day = name === 'dawn', by = { ink: [], crest: [], light: [], glint: [] };
    // broad strokes of darker and lighter water
    wrapped(R, 74, (x, y) => { const l = R(50, 160), h = R(3, 11), up = R() < 0.42, a = R(0.1, 0.26), bend = R(-5, 5); return (u, v) => { c.fillStyle = N.al(up ? q.crest : q.ink, up ? a * 0.55 : a * 1.5); c.beginPath(); c.moveTo(x + u - l / 2, y + v); c.quadraticCurveTo(x + u, y + v - h + bend, x + u + l / 2, y + v); c.quadraticCurveTo(x + u, y + v + h * 0.7 + bend, x + u - l / 2, y + v); c.fill(); }; });
    // wavelets: a line of ink, the light on the crest over it, now and then a glint of a lamp
    wrapped(R, far ? 200 : 170, (x, y, n) => { const l = R(14, far ? 60 : 92), h = R(1.4, 5), s = R(-1.6, 1.6), k = n % 7; return (u, v) => { const X = x + u, Y = y + v, P = [X - l / 2, Y + s, X - l * 0.16, Y - h, X + l * 0.2, Y - h * 0.7, X + l / 2, Y - s]; by.ink.push(P); if (k < 4) by.crest.push([X - l * 0.36, Y - h * 0.5 - 1.5, X - l * 0.05, Y - h - 1.9, X + l * 0.26, Y - h * 0.6 - 1.6]); if (k === 5) by.light.push([X - l * 0.2, Y + 2.6, X + l * 0.06, Y + 1.6, X + l * 0.3, Y + 2.8]); if (k === 6) by.glint.push([X - l * 0.24, Y - 1, X + l * 0.04, Y - 2.2, X + l * 0.26, Y - 0.6]); }; });
    const L = (P, w, col, seed) => Quill.lines(c, P, j => w * (0.6 + (j * 7 % 5) * 0.2), col, { smooth: true, a: 0.45, b: 0.45, seed }); L(by.ink, 1.7, N.al(q.ink, day ? 0.5 : 0.8), 2); L(by.crest, 1.25, N.al(q.crest, 0.62), 3); L(by.light, 0.9, N.al(q.crest, 0.4), 4); L(by.glint, 1.5, N.al(q.glint, day ? 0.8 : 0.55), 5);
  };
  const tile = (name, i) => keep('water' + name + i, [0, 0, TW, TH], c => water(c, name, i), i ? 0.8 : 1), foamPic = n => keep('foam' + n, [-120, -34, 120, 26], c => { // a torn heap of foam on a crest, thin at both ends, so that one runs into the next
    const R = Brush.rng(n * 13 + 9), B1 = [], up = x => Math.pow(Math.cos(x / 116 * Math.PI / 2), 0.8), P = Quill.path(g => { g.moveTo(-116, 2); let x = -116; while (x < 112) { const l = R(12, 24), e = Math.min(114, x + l); g.quadraticCurveTo((x + e) / 2, -5 - R(14, 26) * up((x + e) / 2), e, e >= 114 ? 2 : -R(9, 17) * up(e)); x = e; } while (x > -110) { const e = Math.max(-116, x - R(18, 34)), m = (x + e) / 2; g.quadraticCurveTo(m, 3 + R(5, 15) * up(m), e, e <= -116 ? 2 : 3 + R(0, 4) * up(e)); x = e; } g.closePath(); });
    Quill.fill(c, P, 'rgba(226,240,236,0.94)'); for (let i = 0; i < 22; i++) { const x = R(-90, 90), y = R(-13, 3) * up(x), r = R(2, 6); B1.push([x - r, y, x, y + r * 0.7, x + r, y - 1]); } Quill.lines(c, B1, 1, 'rgba(60,100,110,0.55)', { smooth: true, a: 0.3, b: 0.3 }); Quill.ink(c, P, 1, 'rgba(20,50,62,0.6)', { seed: n + 4 }); for (let i = 0; i < 18; i++) { const x = R(-100, 100); c.fillStyle = 'rgba(236,246,242,0.9)'; circleOn(c, x, -8 - R(8, 24) * up(x), R(0.8, 2.4)); c.fill(); }
  }, 1);
  S.ask = (key, bx, paint, res = 1.2) => { keep(key, bx, paint, res); }; S.waters = (names = NAMES) => { for (const q of names) for (let i = 0; i < 3; i++) tile(q, i); for (let n = 0; n < 4; n++) foamPic(n); };
  // which pictures a row at size s takes, and how much of each (they melt into each other)
  const sizes = s => { const out = []; for (const q of SIZE) { const hi = q.i ? SIZE[q.i - 1].lo : 99, a = Math.min(q.lo ? clamp((s / q.lo - 0.88) / 0.24, 0, 1) : 1, q.i ? clamp((1.12 - s / hi) / 0.24, 0, 1) : 1); if (a > 0.02) out.push([q, a]); } return out; };
  const mod = (a, b) => ((a % b) + b) % b;
  function band(o, zF, zN, y0, y1) { // a row of flat water
    const zm = (zF + zN) / 2, s = S.s(zm); for (const [q, k] of sizes(s)) for (const [name, part] of o.sea) {
      const p = tile(name, q.i); if (away(p)) continue; const H = p.cv.height, w = q.a * s, v = mod(V.d + zN, q.l), L = zF - zN, x0 = mod(S.x(0, zm), w) - w; ctx.globalAlpha = k * part;
      for (let u = 0; u < L;) { const f = Math.min(L - u, q.l - (v + u) % q.l), at = (v + u) % q.l, ya = y1 - (y1 - y0) * (u + f) / L, hh = (y1 - y0) * f / L; for (let x = x0; x < 1050; x += w) if (x + w > -90) ctx.drawImage(p.cv, 0, H * (1 - (at + f) / q.l), p.cv.width, Math.max(0.5, H * f / q.l), x, ya, w + 0.6, hh + 0.6); u += f; }
    } ctx.globalAlpha = 1;
  }
  const mixed = (o, k) => o.sea.reduce((a, [n, part], i) => (i ? qMix(a, SEA[n][k], part) : SEA[n][k]), '');
  function flatWater(o, t) {
    const y0 = V.hor, g = ctx.createLinearGradient(0, y0, 0, 540); g.addColorStop(0, o.far); g.addColorStop(0.2, o.mid); g.addColorStop(1, o.near); ctx.fillStyle = g; ctx.fillRect(-90, y0 - 1, 1140, 560 - y0);
    for (let k = 0; k < ZS.length - 1; k++) { const a = S.y(0, ZS[k]), b = S.y(0, ZS[k + 1]); if (a > 570) break; band(o, ZS[k], ZS[k + 1], a, b); } glints(o, t, 5200, -360);
    if (o.moon) { const [mx, k, col] = o.moon; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col; for (let i = 0; i < 52; i++) { const u = i / 52, y = y0 + 3 + u * u * (540 - y0), w = 9 + u * 96, a = hash(i, Math.floor(t * 5 + i * 0.37)), x = mx + Math.sin(t * 3 + i * 1.7) * (3 + u * 24), h = 0.8 + u * 3, l = w * (0.35 + a * 0.8); ctx.globalAlpha = k * (0.12 + 0.4 * a) * (1 - u * 0.55); ctx.beginPath(); ctx.moveTo(x - l, y); ctx.quadraticCurveTo(x - l * 0.2, y - h * 1.5, x + l, y - h * 0.3); ctx.quadraticCurveTo(x + l * 0.1, y + h * 1.4, x - l, y); ctx.fill(); } ctx.restore(); }
  }
  function glints(o, t, zF, zN) { // short strokes of light that rush past
    ctx.strokeStyle = o.glint; ctx.lineCap = 'round'; for (let b = 1; b < 4; b++) { const [za, zb, st] = [0, [2400, 1100, 170], [1100, 300, 96], [300, -360, 58]][b]; if (za < zN || zb > zF) continue; const m0 = Math.ceil((V.d + Math.max(zb, zN)) / st), m1 = Math.floor((V.d + Math.min(za, zF)) / st); ctx.globalAlpha = [0, 0.26, 0.26, 0.2][b]; ctx.lineWidth = [0, 1, 1.5, 2.1][b]; ctx.beginPath(); for (let m = m0; m <= m1; m++) { const d = m * st, z = d - V.d, s = S.s(z), cx = o.c(d); for (let i = 0; i < 7; i++) { const X = cx + (hash(m, i) - 0.5) * 2 * Math.min(1500, o.w(d) + 40), x = S.x(X, z); if (x < -30 || x > 990) continue; const y = S.y(o.wave ? o.wave(X, d) : Math.sin(t * 3 + m + i) * 3, z), l = (12 + hash(i, m) * 38) * s; ctx.moveTo(x - l, y); ctx.quadraticCurveTo(x, y - 2.4 * s, x + l, y); } } ctx.stroke(); } ctx.globalAlpha = 1;
  }
  // one wave of a rough sea: its face down to the next one, the picture of the water bent over it, foam where it breaks
  function swell(o, m, st) {
    const d = m * st, z = d - V.d, s = S.s(z), z1 = Math.max(z - st, -V.D + 70), s1 = S.s(z1), k = clamp((s - 0.09) / 1.1, 0, 1), col = N.dk(k < 0.3 ? qMix(o.far, o.mid, k / 0.3) : qMix(o.mid, o.near, (k - 0.3) / 0.7), m & 1 ? 0.12 : 0.02), top = x => { const X = (x - 480) / s + V.x + V.yaw * z; return S.y(o.wave(X, d), z); }, next = x => { const X = (x - 480) / s1 + V.x + V.yaw * z1; return S.y(o.wave(X, d - st), z1); };
    ctx.beginPath(); ctx.moveTo(-90, 620); for (let x = -90; x <= 1050; x += 38) ctx.lineTo(x, top(x)); ctx.lineTo(1050, 620); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    const col1 = (x, w, fn) => { const a = top(x), b = top(x + w); ctx.save(); ctx.transform(1, (b - a) / w, 0, 1, x, a); fn(a); ctx.restore(); };
    for (const [q, f] of sizes(s)) for (const [name, part] of o.sea) { const p = tile(name, q.i); if (away(p)) continue; const w = q.a * s / 8, H = p.cv.height, L = Math.min(st, q.l), v = mod(d - st, q.l), over = Math.max(0, v + L - q.l), cuts = over ? [[H * (1 - over / q.l), H * over / q.l, 0, over / L], [0, H * (L - over) / q.l, over / L, 1]] : [[H * (1 - (v + L) / q.l), H * L / q.l, 0, 1]], x0 = S.x(Math.floor(((-90 - 480) / s + V.x + V.yaw * z) / (q.a / 8)) * (q.a / 8), z); for (let x = x0, j = mod(Math.round((x0 - S.x(0, z)) / w), 8); x < 1050; x += w, j = (j + 1) % 8) { const h = next(x + w / 2) - top(x + w / 2) + 16 * s; if (h < 1.5) continue; ctx.globalAlpha = f * part * 0.9; col1(x, w, () => { for (const [sy, sh, a, b] of cuts) ctx.drawImage(p.cv, j * p.cv.width / 8, sy, p.cv.width / 8, Math.max(0.5, sh), 0, a * h, w + 0.6, (b - a) * h + 0.4); }); } }
    // the crest: a line of ink, a line of light, foam
    ctx.globalAlpha = 0.6; ctx.lineJoin = 'round'; for (const [dy, w, c] of [[0, 2.2, o.ink], [2.4, 1.5, o.crest]]) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.6, w * s); ctx.beginPath(); for (let x = -90; x <= 1050; x += 38) { const y = top(x) + dy * s; x < -80 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    const F = [0, 1, 2, 3].map(foamPic); if (!F.some(away)) for (let i = Math.floor(((-130 - 480) / s + V.x + V.yaw * z) / 96), x; (x = S.x(i * 96, z)) < 1060; i++) { const a = clamp((o.wave(i * 96, d) / o.foam - 0.4) * 2.2, 0, 1) * clamp(0.35 + 0.9 * Math.sin(i * 0.83 + m * 2.17) + 0.35 * hash(i, m), 0, 1); if (a < 0.1) continue; const e = 40 * s, k = (0.32 + 0.6 * a) * (0.8 + 0.4 * hash(i, m)); ctx.save(); ctx.globalAlpha = Math.min(0.94, a * 1.6); ctx.transform(1, (top(x + e) - top(x - e)) / (2 * e), 0, 1, x, top(x)); ctx.scale(s * (0.7 + 0.5 * a) * (hash(m, i) > 0.5 ? 1 : -1), s * k); ctx.drawImage(F[(i * 3 + m * 5 & 1023) % 4].cv, -120, -34, 240, 60); ctx.restore(); } ctx.globalAlpha = 1;
  }

  /* ---------- everything, far to near ---------- */
  S.scene = o => { const pen = ctx; Quill.bare(() => scene(o, it => { if (!it.pen) return it.fn(it.z); const raw = ctx; ctx = pen; try { it.fn(it.z); } finally { ctx = raw; } })); };
  function scene(o, show) {
    const t = G.clock, items = list.sort((a, b) => b.z - a.z), HZ = [4300, 3000, 2000, 1300, 800]; let i = 0, h = 0; for (const k of ['far', 'mid', 'near', 'ink', 'crest', 'glint', 'haze']) o[k] = mixed(o, k); const hz = o.sea.reduce((a, [n, part], q) => (q ? a + (SEA[n].hz - a) * part : SEA[n].hz), 0);
    if (!o.wave) { flatWater(o, t); for (const w of o.walls) if (w.mirror !== false) for (let k = 0; k < ZS.length - 1; k++) for (const s of [-1, 1]) slice(o, w, s, ZS[k], ZS[k + 1], true); glints(o, t, 1500, -360); } else { ctx.fillStyle = o.far; ctx.fillRect(-90, V.hor - 2, 1140, 420); }
    for (let k = 0; k < ZS.length - 1; k++) {
      const zF = ZS[k], zN = ZS[k + 1]; if (o.wave) { const st = zF > 2600 ? 400 : zF > 1100 ? 200 : 100; for (let m = Math.floor((V.d + zF) / st); m * st > V.d + zN; m--) swell(o, m, st); }
      while (h < HZ.length && zF < HZ[h]) { const g = ctx.createLinearGradient(0, V.hor - 260, 0, V.hor + 150); g.addColorStop(0, rgbaOf(hexOf(o.haze), 0)); g.addColorStop(0.6, rgbaOf(hexOf(o.haze), hz)); g.addColorStop(1, rgbaOf(hexOf(o.haze), 0)); ctx.fillStyle = g; ctx.fillRect(-90, V.hor - 260, 1140, 410); h++; }
      for (const w of o.walls) if (w.land) land(o, w, zF, zN); for (const w of o.walls) for (const s of [-1, 1]) slice(o, w, s, zF, zN, false);
      while (i < items.length && items[i].z > zN) show(items[i++]);
    }
    while (i < items.length) show(items[i++]);
  }
  return S;
})();
