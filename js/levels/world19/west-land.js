/* Pip & Bo - World 19, the land of Tumbleweed Gulch as a pen and a brush draw it (Dec 2026): skies, mesas, canyons, the
   layered rock under the rails and the walls of its tunnels. Everything that stands on it is in west-kit.js.

     WestVista.draw(a, b, e, camX, up, live)   the far land. a, b = [set, look]: from a to b as e goes 0 -> 1 (a level that never
                       changes passes b = null). camX = level px, up = px the camera is up. live(i, at, look): draw into strip i;
                       at(x, y) -> { x, y, s, on } where a spot of that strip is on the screen
        sets           'west' the desert with its mesas, 'gulch' a deep canyon, 'silver' Silver Town up its hill
        looks          dawn, noon, gold, dusk, dust, night (WEST_LIGHT: the same names for Lumen.look)
     WestVista.soon(list)     the painters in the background should get these ready too: [[set, look], ...]. Call it from a
                       level's back() hook: the next one or two, and all of the level's while WestVista.listing()
     WestLand.*        painters, all with the bare pen and with colours taken as they are:
        butte, arch, wall (a canyon's side that repeats), plain, strata (the layers of the ground, a generator, placed by the hash
        of its spot in the level, so pieces of it join), rock (a hewn wall, the same)
     WestLand.crag(land)      a Crag land (js/crag.js) gets this ground: layers, sand on top, ink round it
     WestLand.cave(a, b, top, bot, V)   the far wall of a tunnel between a and b, open at both ends */
'use strict';

const WEST_LIGHT = {
  dawn: { day: 1, dayCol: '#fff0dc', sun: [716, 316], sunCol: '#ffd49a', rays: 0.26, mist: 0, haze: 0.02, hazeCol: '#f0c8a0', shadowTint: '#3a2838', vignette: 0.26, caustics: 0 },
  noon: { day: 1, dayCol: '#fffaf0', sun: [690, 96], sunCol: '#fff0c0', rays: 0.16, mist: 0, haze: 0.015, hazeCol: '#f4dcb8', shadowTint: '#3a2a34', vignette: 0.22, caustics: 0 },
  gold: { day: 1, dayCol: '#ffecd4', sun: [640, 250], sunCol: '#ffc878', rays: 0.26, mist: 0, haze: 0.02, hazeCol: '#eab478', shadowTint: '#3a2434', vignette: 0.28, caustics: 0 },
  dusk: { day: 0.9, dayCol: '#f2c8c4', sun: [560, 330], sunCol: '#ff9a60', rays: 0.22, mist: 0, haze: 0.02, hazeCol: '#d8785e', shadowTint: '#2a1a38', vignette: 0.34, caustics: 0 },
  dust: { day: 0.96, dayCol: '#ffe4c0', sun: [690, 130], sunCol: '#ffd8a0', rays: 0.2, mist: 0.03, mistCol: '#d8a878', haze: 0.05, hazeCol: '#d8a878', shadowTint: '#4a2c34', vignette: 0.32, caustics: 0 },
  night: { day: 0.88, dayCol: '#bcc6ec', sun: [240, 110], sunCol: '#cdd8ff', rays: 0.05, mist: 0.02, mistCol: '#4a5890', haze: 0.015, hazeCol: '#2a3468', shadowTint: '#10142e', vignette: 0.4, caustics: 0 },
};

// the land's colours, for the pal of a Crag
const WEST_ROCK = { col: '#b4603f', deep: '#43262a', stone: '#d99a68', rim: '#ffe0aa', top: '#e2b67e', top2: '#b97c50', cover: 9 };

const WestLand = {
  // ----- the desert's own stone. P: { col, lite, dark, foot }
  ROCK: { col: '#b4603f', lite: '#dc9a68', dark: '#6e3a40', foot: '#c98c5e' },
  far(P, k, haze) { const o = {}; for (const n in P) o[n] = qMix(P[n], haze, k); return o; },

  // a butte: a sheer cap of rock in tall columns on its skirt of fallen stone. x = middle, base = where it meets the plain,
  // w = width of the skirt, h = height. o: { cap: how much of it is cliff, P }
  butte(c, x, base, w, h, seed, o = {}) {
    const R = Brush.rng(seed * 7 + 3), P = o.P || this.ROCK, ink = hexOf(QB.ink(P.col)), top = base - h, hc = h * (o.cap || R(0.46, 0.6)), yc = top + hc, ht = w * 0.5 * (o.top || R(0.56, 0.68)), lw = clamp(h * 0.008, 0.7, 1.6), hw = w * 0.5, y2 = yc + h * 0.05, foot = u => x + Math.sign(u) * hw * Math.pow(Math.abs(u), 0.8), flare = (v, d) => x + d * (ht * (1.07 + 0.12 * v) + (hw * 1.1 - ht * 1.19) * Math.pow(v, 1.7)), sun = hexOf(qMix(P.lite, '#fff2d6', 0.5));
    // the cliff is a row of buttresses, each of a few columns; those at the ends have broken off lower down
    const X = [], Y = [], O = [], nb = clamp(Math.round(ht * 2 / (h * 0.24 + 8)), 2, 9); let bx = -1; for (let i = 0; i < nb; i++) { const e = i === nb - 1 ? 1 : -1 + 2 * (i + 1 + R(-0.28, 0.28)) / nb, u = (bx + e) / 2, yy = top + h * (nb < 3 ? R(0, 0.03) : Math.pow(Math.abs(u), 3) * R(0.1, 0.34) + R(0, 0.035)), n = Math.max(2, Math.round((e - bx) * ht / (h * 0.05 + 3))), out = R(); for (let j = 0; j < n; j++) { X.push(bx + (e - bx) * (j + (j ? R(-0.3, 0.3) : 0)) / n); Y.push(yy + h * (j && j < n - 1 ? R(0, 0.012) : R(0.01, 0.05))); O.push(j ? clamp(out + R(-0.25, 0.25), 0, 1) : 0.05); } bx = e; } X.push(1); const n = Y.length, px = (u, v) => x + u * ht * (0.97 + 0.07 * v), low = i => yc + h * 0.016 * Quill.n1(seed, i * 0.7);
    const m = Math.round(clamp(n * 1.5, 7, 46)), G = [], H1 = [], S = Quill.path(g => { g.moveTo(px(-1, 1) - 1, yc - 3); for (let v = 0; v <= 1.001; v += 0.125) g.lineTo(flare(v, -1) + Quill.n1(seed, v * 9) * h * 0.012, y2 + (base + 3 - y2) * v); for (let v = 1; v >= -0.001; v -= 0.125) g.lineTo(flare(v, 1) + Quill.n1(seed + 4, v * 9) * h * 0.012, y2 + (base + 3 - y2) * v); g.lineTo(px(1, 1) + 1, yc - 3); g.closePath(); });
    // the skirt: fans of rubble under every column
    const g0 = c.createLinearGradient(0, yc, 0, base); g0.addColorStop(0, P.col); g0.addColorStop(0.5, qMix(P.col, P.foot, 0.6)); g0.addColorStop(1, P.foot); Quill.fill(c, S, g0); let d = Quill.cut(c, S);
    Quill.dabs(d, [x - hw, y2, hw * 2, base - y2], [qMix(P.foot, P.lite, 0.4), qMix(P.foot, P.dark, 0.3)], Math.round(w / 6), { size: [h * 0.06, h * 0.24], ang: (a, b) => 1.57 - (a - x) / hw * 0.7, turn: 0.2, a: 0.4, seed });
    for (let i = 0; i < m; i++) { const a = -1 + 2 * (i + R(0.2, 0.8)) / m, b = a + R(0.4, 0.9) * 2 / m, x0 = x + a * ht * 1.08, x1 = x + b * ht * 1.08, xa = foot(a), xb = foot(b), v = R(0.4, 1), yb = y2 + (base - y2) * v, dk = R() < 0.55 - a * 0.3; d.fillStyle = rgbaOf(hexOf(dk ? P.dark : P.lite), dk ? 0.3 : 0.42); d.beginPath(); d.moveTo(x0, y2 - 2); d.lineTo((x0 + x1) / 2 + 2, y2 - 2); d.quadraticCurveTo((x1 + xb) / 2, y2 + (yb - y2) * 0.6, x1 + (xb - x1) * v, yb + 3); d.lineTo(x0 + (xa - x0) * v, yb); d.quadraticCurveTo((x0 * 1.4 + xa * 0.6) / 2, y2 + (yb - y2) * 0.6, x0, y2 - 2); d.fill(); if (R() < 0.75) G.push([x0, y2 + R(0, 4), (x0 * 1.3 + xa * 0.7) / 2, y2 + (yb - y2) * 0.5, x0 + (xa - x0) * v, yb]); }
    // a harder bed sticks out of it halfway down, in broken pieces
    if (h > 50) for (const v0 of h > 130 ? [0.3, 0.6] : [0.42]) for (let i = 0; i < m; i++) { const a = -1 + 2 * (i + R(0, 0.5)) / m, v = v0 + 0.03 * Math.sin(i * 1.3 + seed), yy = y2 + (base - y2) * v, xx = (x + a * ht * 1.08) * (1 - v) + foot(a) * v, l = R(0.5, 1.1) * 2 / m * (ht + (hw - ht) * v), hh = h * R(0.018, 0.04); if (R() < 0.4) continue; d.fillStyle = hexOf(qMix(P.col, P.dark, 0.16 + (a < -0.1 ? 0.34 : 0))); d.beginPath(); d.moveTo(xx, yy + hh); d.lineTo(xx + 1, yy + hh * 0.2); d.lineTo(xx + l * 0.5, yy); d.lineTo(xx + l, yy + hh * 0.3); d.lineTo(xx + l + 1, yy + hh); d.fill(); d.fillStyle = rgbaOf(sun, 0.55); d.fillRect(xx + l * 0.3, yy + hh * 0.05, l * 0.66, Math.max(0.8, hh * 0.22)); G.push([xx - 1, yy + hh, xx + l + 1, yy + hh * 0.95]); for (let k = 0; k < l / (4 + h * 0.01); k++) H1.push([xx + k * (4 + h * 0.01), yy + hh * 0.2, xx + k * (4 + h * 0.01) + R(-1, 1), yy + hh]); }
    Quill.hatch(d, [x - hw * 1.1, yc, hw * 2.2, base - yc], { ang: -1.0, gap: clamp(h * 0.022, 2.2, 4.4), len: clamp(h * 0.07, 5, 15), w: lw * 0.6, col: ink, a: 0.5, dens: (a, b) => clamp((x - a) / hw * 0.9 + 0.12 - (b - y2) / (base - y2) * 0.5 + (b < y2 + h * 0.03 ? 0.4 : 0), 0, 0.9), seed }); Quill.lines(d, G, lw * 0.8, rgbaOf(ink, 0.6), { smooth: true, wob: 0.4, seed, b: 0.6 }); Quill.lines(d, H1, lw * 0.6, rgbaOf(ink, 0.55), { seed, wob: 0.2 });
    // blocks that have rolled down it, bushes between them
    for (let i = 0; i < w / 7; i++) { const a = R(-1, 1), v = Math.pow(R(), 0.55), xx = (x + a * ht) * (1 - v) + foot(a) * v, yy = y2 + (base - y2) * v, r = h * R(0.005, 0.014) + 0.5; if (i % 3) { d.fillStyle = hexOf(qMix(P.col, P.dark, 0.6)); d.fillRect(xx - r, yy - r, r * 2.2, r * 1.7); d.fillStyle = hexOf(P.lite); d.beginPath(); d.moveTo(xx - r * 0.4, yy - r); d.lineTo(xx + r * 1.2, yy - r); d.lineTo(xx + r * 1.2, yy + r * 0.3); d.fill(); } else { d.fillStyle = hexOf(qMix(P.foot, '#5f6848', 0.75)); d.beginPath(); d.ellipse(xx, yy, r * 1.3, r * 0.8, 0, 0, 6.3); d.fill(); } } Quill.glue(d);
    Quill.lines(c, [-1, 1].map(s => { const q = []; for (let v = 0; v <= 1; v += 0.125) q.push(flare(v, s) + Quill.n1(s < 0 ? seed : seed + 4, v * 9) * h * 0.012, y2 + (base - y2) * v); return q; }), i => lw * (i ? 0.7 : 1.1), rgbaOf(ink, 0.8), { smooth: true, seed, b: 0.6 });
    // the cliff: column by column, each with a face in the light and one in the shade
    const Q = Quill.path(g => { g.moveTo(px(-1, 1), yc + 2); for (let i = 0; i < n; i++) { const a = X[i], b = X[i + 1]; if (!i) g.lineTo(px(a, 0.5) - R(0, 0.02) * h, (Y[0] + yc) / 2); g.lineTo(px(a, 0), Y[i] + h * 0.008); g.lineTo(px(a * 0.7 + b * 0.3, 0), Y[i]); g.lineTo(px(b, 0), Y[i] + h * 0.005); } g.lineTo(px(1, 0.5) + R(0, 0.02) * h, (Y[n - 1] + yc) / 2); g.lineTo(px(1, 1), yc + 2); g.closePath(); }); Quill.fill(c, Q, P.col); d = Quill.cut(c, Q);
    const K = [], K2 = [], K3 = [], LT = [], bands = [R(0.16, 0.26), R(0.5, 0.6), R(0.78, 0.86)]; for (let i = 0; i < n; i++) {
      const a = X[i], b = X[i + 1], ya = Y[i], out = O[i], u = (a + b) / 2, a0 = px(a, 0), a1 = px(a, 1), b0 = px(b, 0), b1 = px(b, 1), wd = b0 - a0, f = R(0.28, 0.6), zb = low(i), m1 = out < 0.25 ? qMix(P.col, P.dark, 0.5 - out) : qMix(P.col, P.lite, 0.3 * out), poly = (q, col) => { d.fillStyle = col; d.beginPath(); for (let z = 0; z < q.length; z += 2) d.lineTo(q[z], q[z + 1]); d.fill(); };
      poly([a0 - 1, ya, b0 + 1, ya, b1 + 1, zb + 3, a1 - 1, zb + 3], hexOf(m1)); poly([a0, ya, a0 + wd * f, ya + 2, a0 + wd * (f + R(-0.15, 0.15)), (ya + zb) / 2, a1 + wd * (f + R(-0.2, 0.1)), zb + 3, a1, zb + 3], rgbaOf(hexOf(P.dark), clamp(0.46 - u * 0.36, 0.14, 0.82))); if (out > 0.25) poly([b0, ya, b0 - wd * 0.3, ya, b0 - wd * R(0.16, 0.36), (ya + zb) / 2, b1 - wd * R(0.08, 0.3), zb, b1, zb], rgbaOf(hexOf(P.lite), clamp(0.55 + u * 0.4, 0.12, 0.95)));
      (out < 0.1 ? K : K3).push([a0, ya, px(a, 0.5) + R(-1.5, 1.5), (ya + zb) / 2, a1, zb]); if (R() < 0.5) K2.push([a0 + wd * f, ya + h * R(0.01, 0.1), a0 + wd * f + R(-2, 2), ya + (zb - ya) * R(0.3, 0.8)]); LT.push([a0 + 1, ya + h * 0.01, b0, ya + h * 0.008]);
      for (const v of bands) { const yy = yc - hc * (1 - v) + (Quill.n1(seed + 8, i * 0.6) + R(-0.4, 0.4)) * h * 0.012; if (yy < ya + 4 || R() < 0.2) continue; const l0 = px(a, v), l1 = px(b, v); K2.push([l0, yy, l1, yy + R(-1, 1)]); d.fillStyle = rgbaOf(hexOf(P.dark), 0.42); d.fillRect(l0, yy, l1 - l0, h * R(0.01, 0.022)); d.fillStyle = rgbaOf(hexOf(P.lite), 0.6); d.fillRect(l0 + (l1 - l0) * 0.3, yy - h * 0.012, (l1 - l0) * 0.7, h * 0.012); }
    }
    d.fillStyle = rgbaOf(hexOf(qMix(P.lite, '#fff0d2', 0.5)), 0.24); d.fillRect(x - w, top + hc * 0.3, w * 2, h * 0.035); const ST = []; for (let i = 0; i < n * 1.2; i++) { const xx = px(R(-1, 1), 0.3), yy = top + hc * R(0.12, 0.5); ST.push([xx, yy, xx + R(-1.5, 1.5), yy + hc * R(0.14, 0.4)]); } Quill.lines(d, ST, clamp(h * 0.014, 1, 3), rgbaOf(hexOf(P.dark), 0.24), { a: 0.05, b: 0.9, seed });
    d.fillStyle = rgbaOf(hexOf(P.dark), 0.34); d.fillRect(x - w, yc - h * 0.025, w * 2, h * 0.05); Quill.hatch(d, [x - ht * 1.1, top, ht * 2.2, hc], { ang: -1.05, gap: clamp(h * 0.02, 2.2, 4), len: clamp(h * 0.09, 5, 18), w: lw * 0.6, col: ink, a: 0.55, dens: (a, b) => clamp((x - a) / ht * 0.8 + 0.1, 0, 0.85), seed: seed + 2 });
    Quill.lines(d, LT, clamp(h * 0.018, 1.2, 3.4), rgbaOf(sun, 0.9), { a: 0.1, b: 0.1, seed }); Quill.lines(d, K2, lw * 0.65, rgbaOf(ink, 0.5), { wob: 0.3, seed: seed + 1 }); Quill.lines(d, K3, lw * 0.7, rgbaOf(ink, 0.6), { wob: 0.6, seed, b: 0.6 }); Quill.lines(d, K, lw * 1.25, rgbaOf(ink, 0.85), { wob: 0.6, seed, b: 0.3 }); Quill.glue(d); Quill.ink(c, Q, lw * 1.25, ink, { seed, wob: 0.4 }); Quill.line(c, [px(-1, 1) - 2, yc + 1, x, yc + 2, px(1, 1) + 2, yc + 1], lw, rgbaOf(ink, 0.8), { wob: 1, seed });
  },
  // a rock with a window worn through it, big enough to ride under
  arch(c, x, base, w, h, seed, o = {}) {
    const R = Brush.rng(seed), P = o.P || this.ROCK, ink = hexOf(QB.ink(P.col)), lw = clamp(h * 0.01, 0.8, 1.8), t = base - h, S = Quill.path(g => { const q = Quill.curve([x - w * 0.62, base + 4, x - w * 0.47, base - h * 0.3, x - w * 0.49, base - h * 0.62, x - w * 0.34, base - h * 0.9, x - w * 0.04, t, x + w * 0.26, base - h * 0.93, x + w * 0.42, base - h * 0.66, x + w * 0.36, base - h * 0.34, x + w * 0.5, base + 4]); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g._add(q[i] + R(-0.6, 0.6), q[i + 1] + R(-0.6, 0.6), 0); g.closePath(); const z = Quill.curve([x + w * 0.2, base + 5, x + w * 0.17, base - h * 0.3, x + w * 0.1, base - h * 0.56, x - w * 0.06, base - h * 0.66, x - w * 0.2, base - h * 0.5, x - w * 0.24, base - h * 0.22, x - w * 0.28, base + 5]); g.moveTo(z[0], z[1]); for (let i = 2; i < z.length; i += 2) g._add(z[i], z[i + 1], 0); g.closePath(); });
    Quill.fill(c, S, P.col); const o2 = Quill.cut(c, S), cx = x - w * 0.04, L = []; Quill.dabs(o2, [x - w * 0.6, t, w * 1.2, h], [qMix(P.col, P.lite, 0.6), qMix(P.col, P.dark, 0.5), P.col], Math.round(w * h / 160), { size: [h * 0.06, h * 0.24], ang: 0.05, turn: 0.2, a: 0.45, seed });
    // its beds lie level; the light comes over its right shoulder and into the window
    for (let i = 0; i < 13; i++) { const y = t + h * (i + R(0, 0.6)) / 13, q = []; for (let k = 0; k <= 10; k++) q.push(x - w * 0.62 + w * 1.24 * k / 10, y + Math.sin(k * 0.9 + i) * h * 0.008); L.push(q); if (i % 3 === 1) { o2.fillStyle = rgbaOf(hexOf(P.lite), 0.4); o2.fillRect(x - w, y - h * 0.03, w * 2, h * 0.03); } } Quill.lines(o2, L, lw * 0.7, rgbaOf(ink, 0.45), { smooth: true, wob: 0.6, seed });
    o2.fillStyle = rgbaOf(hexOf(P.dark), 0.5); o2.beginPath(); o2.moveTo(x - w * 0.7, base + 9); o2.lineTo(x - w * 0.7, t); o2.lineTo(cx - w * 0.22, t); o2.quadraticCurveTo(x - w * 0.4, base - h * 0.6, x - w * 0.36, base + 9); o2.fill(); o2.beginPath(); o2.moveTo(x + w * 0.04, base - h * 0.61); o2.quadraticCurveTo(x + w * 0.21, base - h * 0.52, x + w * 0.24, base + 9); o2.lineTo(x + w * 0.14, base + 9); o2.lineTo(x + w * 0.06, base - h * 0.5); o2.fill(); { const lit = Quill.path(g => { g.moveTo(cx - w * 0.16, t - 4); g.quadraticCurveTo(x + w * 0.36, base - h * 1.0, x + w * 0.54, base - h * 0.62); g.lineTo(x + w * 0.56, base + 6); g.lineTo(x + w * 0.42, base + 6); g.lineTo(x + w * 0.31, base - h * 0.36); g.lineTo(x + w * 0.35, base - h * 0.62); g.lineTo(x + w * 0.2, base - h * 0.85); g.closePath(); }), cL = hexOf(qMix(P.lite, '#fff0d2', 0.3)); Quill.fill(o2, lit, rgbaOf(cL, 0.3)); const nb = lit.box(); Quill.dabs(o2, [nb[0] - 6, nb[1], nb[2] + 6, nb[3]], [cL, hexOf(P.lite)], Math.round(w * h / 420), { size: [h * 0.06, h * 0.2], ang: (a, b) => clamp((a - cx) / w * 2.6, 0, 1.5), turn: 0.3, a: 0.6, seed: seed + 4, keep: (a, b) => { const u = (a - x) / w, v = (base - b) / h; return u > 0.3 || v > 1.02 - Math.max(0, u + 0.2) * 0.62; } }); }
    const V = []; for (let i = 0; i < 22; i++) { const xx = x + R(-0.5, 0.46) * w, yy = base - h * R(0.1, 0.9); V.push([xx, yy, xx + R(-2, 2), yy + h * R(0.05, 0.2)]); } Quill.lines(o2, V, lw * 0.8, rgbaOf(ink, 0.6), { wob: 0.4, seed, b: 0.7 }); Quill.hatch(o2, [x - w * 0.62, t, w * 1.2, h], { ang: -1, gap: clamp(h * 0.024, 2.4, 4.4), len: clamp(h * 0.09, 6, 16), w: lw * 0.6, col: ink, a: 0.5, dens: (a, b) => clamp((cx - a) / w * 1.7 - 0.05 + (a > x && a < x + w * 0.24 && b > base - h * 0.62 ? 0.9 : 0), 0, 0.9), seed }); Quill.glue(o2); Quill.ink(c, S, lw * 1.3, ink, { seed, wob: 0.5 });
    for (let i = 0; i < 9; i++) QB.rock(c, x + R(-0.62, 0.55) * w, base + R(0, 5), h * R(0.04, 0.09), { mid: hexOf(qMix(P.col, P.dark, 0.2)) }, i + seed);
  },
  // the side of a canyon, w wide (it repeats). f = its upper edge, tiers = [[how high, 'cliff' | 'slope' | 'shelf'], ...] downwards.
  // It comes forward and falls back (spurs); what turns to the right is in the light. o: { P, seed, pines, spur: px they swing }
  wall(c, w, f, tiers, o = {}) {
    const P = o.P || this.ROCK, sd = o.seed || 1, R = Brush.rng(sd * 11 + 2), ink = hexOf(QB.ink(P.col)), lw = o.lw || 1.1, k = 6.283185 / w, ph = [R(0, 6), R(0, 6), R(0, 6), R(0, 6)], N = o.n || 3, sp = x => Math.sin(x * k * N + ph[0]) * 0.9 + Math.sin(x * k * (N * 2 + 1) + ph[1]) * 0.55 + Math.sin(x * k * (N * 5 + 2) + ph[2]) * 0.24 + Math.sin(x * k * (N * 11 + 3) + ph[3]) * 0.11, nrm = k * Math.sqrt((0.81 * N * N + 0.3 * (2 * N + 1) ** 2 + 0.058 * (5 * N + 2) ** 2 + 0.012 * (11 * N + 3) ** 2) / 2), lean = x => (sp(x + 2) - sp(x - 2)) / 4 / nrm, amp = o.spur || 10;
    let y0 = f; tiers.forEach(([hh, kind], j) => {
      const yy = y0, last = j === tiers.length - 1, q = R(0, 6), y1 = last ? () => H + 40 : x => yy(x) + hh * (1 + 0.16 * Math.sin(x * k * 2 + q)) + sp(x) * amp * 0.24, T3 = kind === 'cliff' ? [qMix(P.dark, P.col, 0.4), qMix(P.dark, P.col, 0.72), P.col, qMix(P.col, P.lite, 0.42), qMix(P.col, P.lite, 0.8)] : [qMix(P.dark, P.foot, 0.4), qMix(P.dark, P.foot, 0.66), qMix(P.col, P.foot, 0.6), P.foot, qMix(P.foot, P.lite, 0.6)], st = 4, idx = x => clamp(Math.floor(2.6 - lean(x) * 1.25 + Quill.n1(sd + j, ((x % w) + w) % w * 0.09) * 0.5), 0, 4);
      c.fillStyle = hexOf(T3[2]); c.beginPath(); for (let x = -8; x <= w + 8; x += st) c.lineTo(x, yy(x)); for (let x = w + 8; x >= -8; x -= st) c.lineTo(x, y1(x) + 1); c.fill();
      // the same tone from here to there: one patch of paint, its edge a crease in the rock
      let a = -8, i0 = idx(-8); const E = [], D = []; for (let x = -8 + st; x <= w + 8 + st; x += st) { const i1 = x > w + 8 ? -1 : idx(x); if (i1 === i0) continue; c.fillStyle = hexOf(T3[i0]); c.beginPath(); for (let u = a; u <= x; u += st) c.lineTo(u, yy(u) - 0.5); for (let v = 1; v <= 5; v++) c.lineTo(x + (kind === 'cliff' ? Quill.n1(sd + j * 7, v + x) * 3 : hh * 0.1 * v + Quill.n1(sd, v + x) * 4), yy(x) + (y1(x) - yy(x)) * v / 5); for (let u = x; u >= a; u -= st) c.lineTo(u, y1(u) + 1); c.fill(); if (i1 >= 0 && Math.abs(i1 - i0) > 0) { const L = [x, yy(x)]; for (let v = 1; v <= 5; v++) L.push(x + (kind === 'cliff' ? Quill.n1(sd + j * 7, v + x) * 3 : hh * 0.1 * v), yy(x) + (y1(x) - yy(x)) * (v / 5) * R(0.93, 1)); E.push(L); } if (i0 < 2) D.push([a, x]); a = x; i0 = i1; }
      if (kind === 'cliff' && hh > 24) for (const [v, t, col, al] of [[0.1, 0.09, P.dark, 0.2], [0.3, 0.13, P.lite, 0.3], [0.56, 0.08, P.dark, 0.26], [0.66, 0.05, hexOf(qMix(P.lite, '#fff0d0', 0.4)), 0.4], [0.86, 0.1, P.dark, 0.2]]) { c.fillStyle = rgbaOf(hexOf(col), al); c.beginPath(); const e = (x, z) => yy(x) + (y1(x) - yy(x)) * z + Quill.n1(sd + j * 3, (((x % w) + w) % w) * 0.045 + v * 9) * hh * 0.025; for (let x = -8; x <= w + 8; x += 6) c.lineTo(x, e(x, v)); for (let x = w + 8; x >= -8; x -= 6) c.lineTo(x, e(x, v + t)); c.fill(); }
      const box = [0, 1e9, w, 0]; for (let x = 0; x < w; x += 24) { box[1] = Math.min(box[1], yy(x)); box[3] = Math.max(box[3], y1(x)); } box[3] -= box[1]; const inn = (x, y) => y > yy(x) + 2 && y < y1(x) - 1, low = kind === 'cliff' ? Math.min(24, hh * 0.4) : 5;
      Quill.dabs(c, box, [qMix(P.col, P.lite, 0.5), qMix(P.col, P.dark, 0.4)], Math.round(w * hh / 900), { size: [12, 44], ang: kind === 'cliff' ? 1.57 : 0.1, turn: 0.2, a: 0.24, seed: sd + j, keep: (x, y) => inn(x, y - low) });
      const F = [], B2 = [], LT = []; if (kind === 'cliff') { for (let x = R(0, 9); x < w; x += R(5, 15) * (hh / 60 + 0.5)) { const v = R(0.3, 1), y = yy(x), z = y1(x); if (R() < 0.75) F.push([x, y + R(0, 3), x + R(-1.6, 1.6), y + (z - y) * v * 0.5, x + R(-2.4, 2.4), y + (z - y) * v]); } for (const v of [0.22, 0.5, 0.76]) if (hh > 26) for (let x = 0; x < w; x += R(16, 46)) { const l = R(12, 40), q2 = []; for (let u = x; u <= x + l; u += 6) q2.push(u, yy(u) + (y1(u) - yy(u)) * v + Quill.n1(j + sd, u * 0.06) * 1.6); if (q2.length > 3 && R() < 0.7) B2.push(q2); } }
      else for (let x = R(0, 9); x < w; x += R(8, 20)) { const y = yy(x), z = y1(x), l = R(0.3, 0.9), s = lean(x) > 0 ? -1 : 1; if (R() < 0.7) F.push([x, y + 2, x + s * hh * 0.12 * l, y + (z - y) * 0.5 * l, x + s * hh * 0.34 * l, y + (z - y) * l]); }
      Quill.hatch(c, box, { ang: kind === 'cliff' ? -1.05 : -0.8, gap: 3.4, len: 11, w: lw * 0.6, col: ink, a: 0.5, dens: (x, y) => (inn(x, y) ? clamp(lean(x) * 0.5 - 0.1 + (kind === 'cliff' && y > y1(x) - hh * 0.2 ? 0.2 : 0), 0, 0.8) : 0), seed: sd + j });
      Quill.lines(c, B2, lw * 0.7, rgbaOf(ink, 0.4), { smooth: true, wob: 0.3, seed: sd }); Quill.lines(c, F, i => lw * (0.6 + (i % 4) * 0.12), rgbaOf(ink, kind === 'cliff' ? 0.62 : 0.4), { smooth: true, wob: 0.4, seed: sd + j, b: 0.6 }); Quill.lines(c, E, lw * 0.9, rgbaOf(ink, 0.66), { smooth: true, wob: 0.4, seed: sd + 3, b: 0.4 });
      // its lip: lit, with the shadow of the bed above where that stands out
      const lip = []; for (let x = -8; x <= w + 8; x += 5) lip.push(x, yy(x) + Quill.n1(sd + 5 + j, (((x % w) + w) % w) * 0.2) * 1.4); if (kind === 'cliff') { for (let i = 0; i + 13 < lip.length; i += 12) if (R() < 0.86) LT.push(lip.slice(i, i + 14).map((v, z) => v + (z & 1 ? 2.2 : 0))); Quill.lines(c, LT, clamp(hh * 0.05, 1.6, 3.4), rgbaOf(hexOf(qMix(P.lite, '#fff2d6', 0.55)), 0.75), { seed: sd, a: 0.1, b: 0.1 }); } else if (j) { c.fillStyle = rgbaOf(hexOf(P.dark), 0.3); c.beginPath(); for (let i = 0; i < lip.length; i += 2) c.lineTo(lip[i], lip[i + 1]); for (let i = lip.length - 2; i >= 0; i -= 2) c.lineTo(lip[i], lip[i + 1] + Math.min(7, hh * 0.16)); c.fill(); }
      Quill.line(c, lip, lw * (j ? 0.9 : 1.4), rgbaOf(ink, j ? 0.75 : 1), { a: 0, b: 0, wob: 0.3, seed: sd + j });
      if (kind !== 'cliff' && o.pines) for (let i = 0; i < w / 26 * o.pines; i++) { const x = R(0, w), v = R(0.05, 0.8), s = (o.tree || 12) * R(0.7, 1.4), sd2 = R.int(1, 99); Brush.wrap(w, x, s, X => QB.tree(c, X, yy(x) + (y1(x) - yy(x)) * v + 2, s, { leaf: o.leaf || '#66704a', trunk: '#5d4636' }, sd2, i % 4 ? 'pine' : 'oak')); }
      y0 = y1;
    });
  },
  // the desert floor under the line f: worn by the wind, a dry stream bed here and there, brush in clumps
  plain(c, w, h, f, o) {
    const R = Brush.rng(o.seed || 4), top = o.top, bot = o.bot, ink = hexOf(QB.ink(bot)), near = o.near || 1; let y0 = 1e9; for (let x = 0; x < w; x += 20) y0 = Math.min(y0, f(x)); const g = c.createLinearGradient(0, y0, 0, y0 + 120 * near); g.addColorStop(0, top); g.addColorStop(1, bot); const P = Quill.path(q => { q.moveTo(-6, h + 6); for (let x = -6; x <= w + 6; x += 6) q.lineTo(x, f(x)); q.lineTo(w + 6, h + 6); q.closePath(); }); P.on(c); c.fillStyle = g; c.fill(); const inn = (x, y) => y > f(x) + 1;
    Quill.dabs(c, [-40, y0, w + 80, h - y0], [qMix(top, '#fff2d0', 0.4), qMix(bot, '#5a3034', 0.3), top, bot], Math.round(w * (h - y0) / 1100), { size: [34, 130], ang: 0, turn: 0.05, a: 0.34, seed: 3, keep: inn });
    // the wind's lines, the shadows of its swells
    const L = [], H1 = []; for (let i = 0; i < w / 8; i++) { const x = R(0, w), d = Math.pow(R(), 1.5) * (h - y0) * 0.8 + 3, y = f(x) + d, l = R(14, 60) * (0.5 + d / 70), q = []; for (let u = 0; u <= l; u += 9) q.push(x + u, f(((x + u) % w + w) % w) + d + Math.sin((x + u) * 0.05 + d) * (0.6 + d * 0.012)); if (q.length > 3) L.push(q); if (i % 5 === 0) for (let k = 0; k < l / 4; k++) H1.push([x + k * 4, y + 1, x + k * 4 - 5, y + 4 + d * 0.03]); } Quill.lines(c, L, 0.8 * near, rgbaOf(ink, 0.36), { smooth: true, wob: 0.3, seed: 2 }); Quill.lines(c, H1, 0.7 * near, rgbaOf(ink, 0.32), { seed: 3 });
    // brush: darker the nearer
    if (o.brush) for (let i = 0; i < w / 14 * o.brush; i++) { const x = R(0, w), d = Math.pow(R(), 1.7) * 90 * near + 2, s = (1.6 + d * 0.07) * R(0.7, 1.4) * near, y = f(x) + d, col = R.pick(o.sage || ['#8b8a58', '#a49a62', '#76794c']), sd = R.int(1, 999); Brush.wrap(w, x, 20, X => { c.fillStyle = rgbaOf(ink, 0.3); c.beginPath(); c.ellipse(X - s * 0.6, y + 0.4, s * 1.7, s * 0.32, 0, 0, 6.3); c.fill(); if (s < 3.4) { c.fillStyle = hexOf(qMix(col, '#3c3a30', 0.3)); c.beginPath(); c.ellipse(X, y - s * 0.4, s * 1.2, s * 0.8, 0, 0, 6.3); c.fill(); c.fillStyle = hexOf(qMix(col, '#f0dc9a', 0.25)); c.beginPath(); c.ellipse(X + s * 0.3, y - s * 0.7, s * 0.8, s * 0.45, 0, 0, 6.3); c.fill(); } else West.sage(c, X, y, s * 2.6, col, sd); }); }
    const e = []; for (let x = -6; x <= w + 6; x += 8) e.push(x, f(x)); Quill.line(c, e, 1.1 * near, rgbaOf(ink, 0.75), { a: 0, b: 0, wob: 0.4, seed: 5 }); Quill.line(c, e.map((v, i) => v + (i & 1 ? 2.4 : 0)), 2.4 * near, rgbaOf(hexOf(qMix(top, '#fff4d4', 0.7)), 0.6), { a: 0, b: 0, wob: 0.5, seed: 6 });
  },

  // ----- the ground from the side: old sea floors and dunes on top of each other, gently folded. pal(x) -> { col, deep, stone }
  // tint: how much the beds take of the desert's own colours (1).
  // Kinds of bed: 0 sandstone in blocks, 1 dunes (sweeping lines), 2 thin slates, 3 pebbles, 4 clay
  B: 46, TINT: ['#c98c5e', '#8d4a3c', '#dcb588', '#70454a', '#b4603f', '#a8785a', '#c77a4c'],
  h: (a, b, n) => (hash(a * 13 + 7, b * 17 + n) % 1000) / 999,
  bed(k, X) { const B = this.B; return k * B + (this.h(k, 3, 11) - 0.5) * B * 0.7 + Math.sin(X * 0.0016 + 0.5) * 36 + Math.sin(X * 0.0043 + 2) * 13 + Quill.n1(k * 3 + 5, X * 0.021) * 3.4; },
  *strata(c, pal, x0, y0, x1, y1) {
    const B = this.B, W2 = 120, h = this.h, ink = '#33201c', LN = [], LT = [], TH = [], CR = [], HA = [], TOP = [], CX = [], V = Quill.sight(c), j0 = Math.floor(x0 / W2) - 1, j1 = Math.ceil(x1 / W2), br = Quill.brush(c), peb = [];
    for (let k = Math.floor((y0 - 60) / B) - 1; k <= Math.ceil((y1 + 60) / B); k++) {
      const q = h(k, 1, 5), kind = q < 0.28 ? 0 : q < 0.5 ? 1 : q < 0.68 ? 2 : q < 0.84 ? 3 : 4, tint = this.TINT[Math.floor(h(k, 2, 9) * 6.99)], kt = kind === 2 ? 0.62 : 0.42;
      for (let j = j0; j <= j1; j++) {
        const xa = j * W2, xb = xa + W2, R = Brush.rng(hash(j * 7 + 3, k * 11 + 1) + 1), t = pal(xa + 60), m = qMix(qMix(hexOf(t.col), tint, kt * (t.tint === undefined ? 1 : t.tint)), kind === 2 ? hexOf(t.deep) : hexOf(t.stone), kind === 2 ? 0.26 : 0.12), dk = hexOf(qMix(m, hexOf(t.deep), 0.6)), lt = hexOf(qMix(m, hexOf(t.rim || '#ffe2b0'), 0.42)), P = [], Q = []; for (let i = 0; i <= 8; i++) { const x = xa + i * W2 / 8; P.push(x, this.bed(k, x)); Q.push(x, this.bed(k + 1, x)); }
        if (Math.max(...Q.filter((v, i) => i & 1)) < V[1] - 30 || Math.min(...P.filter((v, i) => i & 1)) > V[3] + 30) continue; const at = (x, v) => { const a = this.bed(k, x), b = this.bed(k + 1, x); return a + (b - a) * v; }, th = Q[9] - P[9], sl = Math.atan2(P[17] - P[1], W2);
        c.fillStyle = hexOf(m); c.beginPath(); for (let i = 0; i < P.length; i += 2) c.lineTo(P[i] + (i === 16 ? 1 : 0), P[i + 1] - 1); for (let i = Q.length - 2; i >= 0; i -= 2) c.lineTo(Q[i] + (i === 16 ? 1 : 0), Q[i + 1] + 1); c.fill();
        for (let i = 0; i < 12; i++) { const x = xa + R(0, W2), v = R(0.12, 0.9); br.dab(x, at(x, v), sl + R(-0.05, 0.05), R(24, 74), R(0.1, 0.2), i % 3 ? (i & 1 ? lt : dk) : hexOf(m), R.int(1, 4), R(0.16, 0.4)); } br.done();
        if (kind === 0) { // blocks: joints, a lit and a shaded side, a chipped top
          for (let i = 0; i < 2; i++) { const x = xa + (i + R(0.1, 0.8)) * 60, w = R(4, 12), a = at(x, 0), b = at(x, 1), z = R(-5, 5); CR.push([x, a, x + z * 0.5 + R(-2, 2), (a + b) / 2, x + z, b]); c.fillStyle = rgbaOf(dk, 0.42); c.beginPath(); c.moveTo(x, a + 1); c.lineTo(x + w, a + 1); c.lineTo(x + z + w * 0.5, b); c.lineTo(x + z, b); c.fill(); c.fillStyle = rgbaOf(lt, 0.5); c.beginPath(); c.moveTo(x - 1, a + 1); c.lineTo(x - w * 0.8, a + 1); c.lineTo(x + z - w * 0.5, b); c.lineTo(x + z - 1, b); c.fill(); for (let n = 0; n < 5; n++) { const v = (n + 0.7) / 5.4; HA.push([x + z * v + 1, a + (b - a) * v + 4, x + z * v + w * R(0.8, 1.4), a + (b - a) * v - 3]); } } for (const v of [0.36, 0.7]) if (R() < 0.7) { const a = xa + R(0, 50), l = R(30, 80); LN.push([a, at(a, v), a + l / 2, at(a + l / 2, v) + R(-1, 1), a + l, at(a + l, v)]); }
        } else if (kind === 1) { for (let i = 0; i < 9; i++) { const x = xa + i * 13.3 + R(-2, 2), l = th * R(1, 1.6); CX.push([x + l, at(x + l, 0.06), x + l * 0.62, at(x + l * 0.62, 0.42), x + l * 0.28, at(x + l * 0.28, 0.76), x - l * 0.2, at(x - l * 0.2, 0.96)]); }
        } else if (kind === 2) { for (let i = 1; i < 6; i++) { const v = i / 6, a = xa + R(-8, 30), l = R(50, 110), y = z => at(z, v) + Quill.n1(k + i, z * 0.05) * 1.3; TH.push([a, y(a), a + l * 0.33, y(a + l * 0.33), a + l * 0.66, y(a + l * 0.66), a + l, y(a + l)]); if (i & 1) LT.push([a + 10, y(a + 10) + 1.6, a + l * 0.8, y(a + l * 0.8) + 1.6]); }
        } else if (kind === 3) { for (let i = 0; i < 11; i++) { const x = xa + (i + R(0, 0.9)) * W2 / 11, r = R(2.6, 8) * clamp(th / 44, 0.6, 1.2), v = R(0.24, 0.8); peb.push([x, at(x, v), r, R(-0.3, 0.3), hexOf(qMix(R.pick(['#a8988a', '#c9a888', '#8f7468', '#d9c3a0', '#9c5a48']), m, 0.25)), dk, R.int(1, 99)]); }
        } else for (let i = 0; i < 2; i++) { const x = xa + R(10, 110), v = R(0.1, 0.4), l = R(9, 20); if (R() < 0.7) CR.push([x, at(x, v), x + R(-6, 6), at(x, v) + l * 0.5, x + R(-9, 9), at(x, v) + l]); if (R() < 0.6) HA.push([x + 14, at(x, 0.7), x + 34, at(x + 20, 0.7)]); }
        // the bed above lies over this one: a dark seam, a lit lip under it
        c.fillStyle = rgbaOf(hexOf(t.deep), 0.4); c.beginPath(); for (let i = 0; i < P.length; i += 2) c.lineTo(P[i], P[i + 1] - 1); for (let i = P.length - 2; i >= 0; i -= 2) c.lineTo(P[i], P[i + 1] + 3.6 + 2.6 * Quill.n1(k + 40, P[i] * 0.05)); c.fill(); TOP.push(P); if (kind !== 2) LT.push(P.slice(2, 14).map((v, i) => v + (i & 1 ? 6.5 : 0)));
      } if (!(k & 1)) yield;
    }
    for (const [x, y, r, a, col, dk, sd] of peb) { if (x + r < V[0] || x - r > V[2] || y + r < V[1] || y - r > V[3]) continue; const q = []; for (let i = 0; i < 8; i++) { const u = i / 8 * 6.283, z = r * (0.86 + 0.16 * Quill.n1(sd, i * 1.7)); q.push(x + Math.cos(u) * z * 1.2 * Math.cos(a) - Math.sin(u) * z * 0.8 * Math.sin(a), y + Math.cos(u) * z * 1.2 * Math.sin(a) + Math.sin(u) * z * 0.8 * Math.cos(a)); } const P = Quill.path(g => { const e = Quill.curve(q, true); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }); c.fillStyle = rgbaOf(dk, 0.6); c.beginPath(); c.ellipse(x - 0.6, y + r * 0.35, r * 1.25, r * 0.8, a, 0, 6.3); c.fill(); Quill.fill(c, P, col); c.fillStyle = 'rgba(255,240,210,0.4)'; c.beginPath(); c.ellipse(x + r * 0.3, y - r * 0.3, r * 0.6, r * 0.24, a, 0, 6.3); c.fill(); c.fillStyle = rgbaOf(dk, 0.4); c.beginPath(); c.ellipse(x - r * 0.35, y + r * 0.3, r * 0.7, r * 0.3, a, 0, 6.3); c.fill(); Quill.ink(c, P, 0.95, rgbaOf(ink, 0.8), { seed: sd, wob: 0.15 }); } yield;
    Quill.lines(c, LT, 1.4, 'rgba(255,232,190,0.42)', { smooth: true, wob: 0.5, seed: 3 }); Quill.lines(c, TH, 0.95, rgbaOf(ink, 0.55), { smooth: true, wob: 0.4, seed: 5 }); Quill.lines(c, CX, 0.85, rgbaOf(ink, 0.42), { smooth: true, wob: 0.3, seed: 6, b: 0.6 }); yield;
    Quill.lines(c, LN, 0.85, rgbaOf(ink, 0.5), { smooth: true, wob: 0.5, seed: 7 }); Quill.lines(c, HA, 0.8, rgbaOf(ink, 0.45), { seed: 8 }); Quill.lines(c, CR, 1.25, rgbaOf(ink, 0.78), { wob: 0.6, seed: 9, b: 0.6 }); Quill.lines(c, TOP, 1.3, rgbaOf(ink, 0.8), { wob: 0.5, seed: 4, a: 0.03, b: 0.03 }); yield;
  },
  // ----- a Crag land made of it
  crag(L) {
    return Object.assign(L, {
      // (pieces are pictures, and pictures are painted in the background: js/painters.js)
      piece(cx, cy, sharp) {
        const id = this.id(cx, cy, sharp), M = Crag.cache, CH = Crag.CH, old = M.get(id); if (old) { M.delete(id); M.set(id, old); return old; }
        const make = () => { const cv = document.createElement('canvas'), n = Math.round((CH + 2) * sharp); cv.width = cv.height = n; const c = cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, -(cx * CH - 1) * sharp, -(cy * CH - 1) * sharp); cv.none = this.paint(c, cx * CH - 1, cy * CH - 1, CH + 2, sharp) ? 0 : 1; return cv; };
        const V = Cam.view(), later = cx * CH > V.x + V.w || (cx + 1) * CH < V.x || cy * CH > V.y + V.h || (cy + 1) * CH < V.y; let cv = Quill._whole ? false : Painters.ask('L|crag|' + id, make, null, later); if (cv === true || !cv && Quill.later()) return { cv: Quill.none, empty: true }; if (!cv) { cv = make(); } const q = { cv, fresh: true, empty: !!cv.none };
        Pictures.still(cv); if (!Pictures.more(M.size, 40)) M.delete(M.keys().next().value); M.set(id, q); return q;
      },
      paint(c, X, Y, S, sharp) {
        const near = (x, y, m) => x > X - m && x < X + S + m && y > Y - m && y < Y + S + m, P = this.path(), t = c.getTransform(), lines = this.lines.map(l => l.e.filter(s => near((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, 130))), any = lines.some(l => l.length), things = this.grow().filter(g => near(g.x, g.y, g.b));
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let full = false; if (!any) for (let i = 0; i < 25 && !full; i++) full = c.isPointInPath(P, X + S * (0.02 + 0.24 * (i % 5)), Y + S * (0.02 + 0.24 * Math.floor(i / 5))); c.restore(); if (!any && !full && !things.length) return false;
        if (any || full) {
          const cv = document.createElement('canvas'); cv.width = c.canvas.width; cv.height = c.canvas.height; const g = cv.getContext('2d'); g.setTransform(t); for (const z of WestLand.strata(g, x => this.pal(x, Y + S / 2), X, Y, X + S, Y + S)) void z;
          if (this.o.under) { g.save(); this.o.under(g, X, Y, S); g.restore(); }
          // deep inside it is dark
          const d = 5, m = Math.ceil((S + 80) / d), T0 = document.createElement('canvas'); T0.width = T0.height = m; const e = T0.getContext('2d'), a = this.pal(X, Y), b = this.pal(X + S, Y), dk = this.o.dark === undefined ? 0.7 : this.o.dark; e.setTransform(1 / d, 0, 0, 1 / d, -(X - 40) / d, -(Y - 40) / d); const G = e.createLinearGradient(X, 0, X + S, 0); G.addColorStop(0, rgbaOf(hexOf(qMix(a.deep, '#1c1216', 0.45)), dk)); G.addColorStop(1, rgbaOf(hexOf(qMix(b.deep, '#1c1216', 0.45)), dk)); e.fillStyle = G; e.fillRect(X - 40, Y - 40, S + 80, S + 80); e.globalCompositeOperation = 'destination-out'; e.lineCap = e.lineJoin = 'round';
          if (any) for (let i = 0; i < 18; i++) { const w = 340 - i * 18.4, al = 0.035 + i * 0.011; e.strokeStyle = `rgba(0,0,0,${al})`; e.lineWidth = w; for (const l of lines) { e.beginPath(); let px, py; for (const s of l) { if (s.x0 !== px || s.y0 !== py) e.moveTo(s.x0, s.y0); e.lineTo(s.x1, s.y1); px = s.x1; py = s.y1; } e.stroke(); } }
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(T0, X - 40, Y - 40, m * d, m * d);
          // hatching where the rock turns away from the light
          const H1 = []; for (const l of lines) for (const s of l) { const lit = s.nx * 0.53 - s.ny * 0.85; if (lit > 0.25) continue; const n = Math.round(s.l / 4); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = s.x0 + s.tx * s.l * u, y = s.y0 + s.ty * s.l * u, q = (hash(Math.round(x * 3), Math.round(y * 3)) % 100) / 100, r = 8 + 16 * q; H1.push([x, y, x - s.nx * r + s.tx * r * 0.5, y - s.ny * r + s.ty * r * 0.5]); } } Quill.lines(g, H1, 0.9, 'rgba(38,22,20,0.55)', { a: 0, b: 0.8, seed: 3 });
          g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.fill(P); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, 0, 0); c.restore();
        }
        const runs = []; for (const l of lines) { let r = []; for (const s of l) { if (r.length && (r[r.length - 1].x1 !== s.x0 || r[r.length - 1].y1 !== s.y0)) { runs.push(r); r = []; } r.push(s); } if (r.length) runs.push(r); }
        for (const r of runs) { const q = [r[0].x0, r[0].y0]; for (const s of r) q.push(s.x1, s.y1); Quill.line(c, q, 1.9, '#2f1f1b', { a: 0, b: 0, wob: 0.5, seed: 5 }); }
        for (const l of lines) { let run = []; const flush = () => { if (run.length > 1) this.cover(c, run); run = []; }; for (const s of l) { if (-s.ny > 0.42) { if (run.length && (run[run.length - 1].x1 !== s.x0 || run[run.length - 1].y1 !== s.y0)) flush(); run.push(s); } else flush(); } flush(); }
        for (const q of things) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); q.g.paint(c, q.s, Brush.rng(q.seed), q); c.restore(); }
        c.setTransform(t); return true;
      },
      // sand that has blown over it: it hangs down over the rock in tongues, stones lie in it, a little grass holds it
      cover(c, run) {
        const z = run[run.length - 1], p0 = this.pal(run[0].x0, run[0].y0); if (!p0.top) return; const top = hexOf(p0.top), low = hexOf(p0.top2), deep = hexOf(p0.deep), C0 = p0.cover || 9, ink = '#33211a', pts = run.map(s => [s.x0, s.y0, s.nx, s.ny]); pts.push([z.x1, z.y1, z.nx, z.ny]);
        const n = pts.length, wide = C0 > 20, D = p => (wide ? C0 + 4 * Quill.n1(3, p[0] * 0.021) + 2.2 * Quill.n1(7, p[0] * 0.11) : C0 * (0.9 + 0.5 * Quill.n1(3, p[0] * 0.043) + 0.35 * Quill.n1(7, p[0] * 0.13))) * clamp((-p[3] - 0.3) * 2, 0.3, 1), P = Quill.path(g => { pts.forEach((p, i) => (i ? g._add(p[0] + p[2] * 2, p[1] + p[3] * 2, 0) : g.moveTo(p[0] + p[2] * 2, p[1] + p[3] * 2))); for (let i = n - 1; i >= 0; i--) { const p = pts[i], d = D(p); g._add(p[0] - p[2] * d, p[1] - p[3] * d, 0); } g.closePath(); }), sh = Quill.path(g => { pts.forEach((p, i) => (i ? g._add(p[0], p[1], 0) : g.moveTo(p[0], p[1]))); for (let i = n - 1; i >= 0; i--) { const p = pts[i], d = D(p) + 5; g._add(p[0] - p[2] * d - 1.5, p[1] - p[3] * d, 0); } g.closePath(); });
        Quill.fill(c, sh, rgbaOf(deep, 0.42)); Quill.fill(c, P, low); const E = [], T1 = [], HL = [], ST = [], GR = [], up = (p, d) => [p[0] - p[2] * d, p[1] - p[3] * d]; pts.forEach((p, i) => { if (!i) return; const o = pts[i - 1]; T1.push([...up(o, -1), ...up(p, -1)]); });
        c.fillStyle = top; c.beginPath(); pts.forEach(p => c.lineTo(p[0] + p[2] * 2, p[1] + p[3] * 2)); for (let i = n - 1; i >= 0; i--) { const q = up(pts[i], D(pts[i]) * (wide ? 0.8 : 0.55)); c.lineTo(q[0], q[1]); } c.fill(); if (wide) { const b = P.box(), L = []; c.save(); P.on(c); c.clip(); Quill.dabs(c, b, [hexOf(qMix(top, '#fff2d0', 0.5)), low, hexOf(qMix(low, deep, 0.24))], Math.min(160, Math.round(b[2] * C0 / 260)), { size: [16, 70], ang: 0, turn: 0.08, a: 0.36, seed: Math.round(pts[0][0]) & 255 }); c.restore(); for (let i = 0; i < n - 6; i += 5) { const d = C0 * (0.12 + 0.62 * ((hash(i, 23) % 100) / 100)), q = []; for (let k = 0; k < 6; k++) q.push(...up(pts[i + k], d)); L.push(q); } Quill.lines(c, L, 0.8, rgbaOf(hexOf(qMix(low, deep, 0.6)), 0.4), { smooth: true, seed: 9 }); }
        for (const s of run) for (let i = Math.ceil(s.x0 / 7); i * 7 < s.x1; i++) { const x = i * 7, u = (x - s.x0) / Math.max(0.01, s.x1 - s.x0), y = s.y0 + (s.y1 - s.y0) * u, q = hash(i, 41), a = q % 100 / 100, b = (q >>> 8) % 100 / 100, d = D([x, y, s.nx, s.ny]); if (a < 0.5) HL.push([x, y + d * (0.2 + 0.6 * b), x + 6 + 9 * a, y + d * (0.2 + 0.6 * b) + 0.6]); if (a > 0.82) ST.push([x, y + d * (wide ? 0.95 : 0.35) * b - 0.5, 1.4 + 3.4 * b, q]); if ((q >>> 14) % 100 < 9) GR.push([x, y, q]); }
        c.fillStyle = rgbaOf(hexOf(qMix(top, '#fff6dc', 0.7)), 0.8); c.beginPath(); pts.forEach(p => c.lineTo(p[0] + p[2] * 2.4, p[1] + p[3] * 2.4)); for (let i = n - 1; i >= 0; i--) { const q = up(pts[i], 0.2); c.lineTo(q[0], q[1]); } c.fill();
        Quill.lines(c, HL, 0.8, rgbaOf(hexOf(qMix(low, deep, 0.6)), 0.6), { seed: 5 }); for (const p of pts) { const q = up(p, D(p)); E.push(q[0], q[1]); } Quill.line(c, E, 1.1, rgbaOf(ink, 0.7), { a: 0, b: 0, wob: 0.5, seed: 6 }); const O = []; for (const p of pts) O.push(p[0] + p[2] * 2, p[1] + p[3] * 2); Quill.line(c, O, 1.3, rgbaOf(ink, 0.85), { a: 0, b: 0, wob: 0.35, seed: 7 });
        for (const [x, y, r, q] of ST) { const S1 = Quill.path(g => { g.moveTo(x - r, y + r * 0.4); g.lineTo(x - r * 0.7, y - r * 0.4); g.lineTo(x + r * 0.1, y - r * 0.7); g.lineTo(x + r, y - r * 0.1); g.lineTo(x + r * 0.9, y + r * 0.5); g.closePath(); }); Quill.fill(c, S1, ['#a08672', '#b89a7c', '#8a6a5c'][q % 3]); c.fillStyle = 'rgba(255,242,214,0.5)'; c.fillRect(x - r * 0.1, y - r * 0.6, r * 0.8, r * 0.4); Quill.ink(c, S1, 0.8, ink, { seed: q & 63, wob: 0.1 }); }
        for (const [x, y, q] of GR) { const R = Brush.rng(q & 0xffff), L = R(5, 12), cols = p0.grass || ['#77713f', '#a08f4c', '#c4b06a']; cols.forEach((col, k) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 6 - k; i++) QB.leafTo(c, x + R(-3, 3), y + 1, L * R(0.6, 1.1), -1.57 + R(-0.75, 0.75), 0.13); c.fill(); }); Quill.lines(c, [[x, y + 1, x + R(-3, 3), y - L * 0.8]], 0.7, rgbaOf(ink, 0.7), { b: 0.8 }); }
      },
    });
  },
};

/* ---------- the far land ---------- */
const WestVista = {
  // sky: its colours from the top down. wash = what the light does to the land (multiplied), haze and fog = the air in front of it
  LOOK: {
    dawn: { sky: [[0, '#5f8197'], [0.32, '#a7b7ad'], [0.56, '#ecd3a8'], [0.78, '#eeb584'], [1, '#d98f6c']], sun: [716, 316, 34, '#f4bf78'], cloud: { lite: '#fff0d6', mid: '#ecc9ac', dark: '#a48792' }, wash: '#f3dccb', haze: '#ecc4a0', fog: 0.34 },
    noon: { sky: [[0, '#4d8699'], [0.34, '#82b0b4'], [0.62, '#c9d6bf'], [0.84, '#f0dfb6'], [1, '#eccb9c']], sun: [690, 96, 28, '#f6d58a'], cloud: { lite: '#fffaea', mid: '#e9e0d4', dark: '#ab9f9e' }, haze: '#e6d8b6', fog: 0.3 },
    gold: { sky: [[0, '#5b8294'], [0.3, '#a3b09c'], [0.54, '#e8cc92'], [0.78, '#e5a566'], [1, '#d08056']], sun: [640, 250, 40, '#f5c264'], cloud: { lite: '#fff0cc', mid: '#ecca9c', dark: '#a97f7c' }, wash: '#f6dfc0', haze: '#e6b482', fog: 0.34 },
    dusk: { sky: [[0, '#34365a'], [0.28, '#694f72'], [0.52, '#b4666a'], [0.76, '#e0925c'], [1, '#eeb76c']], sun: [560, 330, 50, '#f0a052'], cloud: { lite: '#f2b98c', mid: '#b9777a', dark: '#5d4668' }, stars: 40, wash: '#b98590', haze: '#d08466', fog: 0.34, lit: 0.8 },
    dust: { sky: [[0, '#a69a7e'], [0.4, '#c8ae84'], [0.72, '#d6b07c'], [1, '#c08e5e']], sun: [690, 130, 26, '#f0dba8'], cloud: null, wash: '#e8cda6', haze: '#cfa777', fog: 0.72 },
    night: { sky: [[0, '#131c38'], [0.36, '#25386a'], [0.62, '#4f6096'], [0.82, '#8583a8'], [1, '#a894a4']], moon: [240, 110, 30, '#e9e2cc'], cloud: { lite: '#7d86a8', mid: '#4d5680', dark: '#29315a' }, stars: 170, wash: '#8d9acb', haze: '#5a679c', fog: 0.42, tint: 0.08, lit: 1 },
  },
  sets: {}, kept: new Map(), EX: 60,
  // one picture: the sky (i = -1), the clouds (i = -2), the sun or the moon (i = -3) or a strip of the land in this light
  // (its key starts with 'L|': the painters know it, but paint it only when somebody asks, js/painters.js)
  pic(set, look, i, later = false) {
    const sc = Math.max(1, Math.min(2.5, canvas.width / W)), key = ['L|WV', i < -1 ? '' : i < 0 ? '' : set, look, i, sc].join('|'), M = this.kept; let cv = M.get(key); if (cv) { M.delete(key); M.set(key, cv); cv.at = Pictures.frame; return cv; }
    const K = this.LOOK[look], L = this.sets[set][i], O = i === -3 && 16 * (K.sun || K.moon)[2], S = O ? [O, O] : i < 0 ? [i < -1 ? W * 1.8 : W, H] : [Math.round(W * (L.w || 1.6)), H + this.EX], res = O ? Math.min(sc, 1.6) : i < -1 ? sc * 0.8 : i < 0 ? Math.min(sc, 2) : sc * (L.res || 1);
    const make = () => { const q = document.createElement('canvas'); q.width = Math.ceil(S[0] * res); q.height = Math.ceil(S[1] * res); const c = q.getContext('2d'); c.scale(res, res); const a = Quill.air, u = Quill.pure; Quill.pure = true; Quill.air = i < 0 ? 0 : L.air || 0; try { Quill.whole(() => (O ? this.orb(c, K, O / 2) : i < -1 ? this.clouds(c, S[0], K) : i < 0 ? this.sky(c, K, true) : this.land(c, S, L, K, i, this.sets[set].length))); } finally { Quill.air = a; Quill.pure = u; } q.w = S[0]; q.h = S[1]; return q; };
    if (!Quill._whole) { cv = Painters.ask(key, make, null, later, 2e6); if (cv === true) return null; } if (!cv) { if (Quill.later() || later && !Quill.scouting) return null; cv = make(); } cv.at = Pictures.frame; Pictures.still(cv);
    for (const [k, q] of M) { if (Pictures.more(M.size, 18)) break; if (q.at < cv.at - 90) { M.delete(k); Pictures.free(q); } } M.set(key, cv); return cv; // (let go only of what has not been on the screen for a while)
  },
  // bare: without its sun or moon, which is a picture of its own (it travels while one light turns into the next)
  sky(c, K, bare) { QB.sky(c, W, H, K.sky, { sun: bare ? null : K.sun, moon: bare ? null : K.moon, stars: K.stars, seed: 5 }); },
  orb(c, K, m) { const q = K.sun || K.moon; QB.orb(c, m, m, q[2], q[3], !K.sun); },
  clouds(c, w, K) {
    const R = Brush.rng(19); // long thin ones high up, then the great white ones with their flat feet
    for (let i = 0; i < 9; i++) { const x = R(0, w), y = R(24, 210), l = R(120, 330); Brush.wrap(w, x, l * 0.8, X => { const Q = Brush.rng(i + 5); for (let k = 0; k < 15; k++) { const u = Q(-0.5, 0.5); c.save(); c.translate(X + u * l, y + Q(-9, 9) * (1 - Math.abs(u))); c.rotate(-0.05 + Q(-0.05, 0.05)); c.globalAlpha = Q(0.14, 0.4); const z = l * Q(0.2, 0.5); c.drawImage(Quill.stamp(hexOf(k % 3 ? K.cloud.lite : K.cloud.mid), 1 + k % 4), -z / 2, -z * 0.05, z, z * 0.1); c.restore(); } }); } c.globalAlpha = 1;
    for (const [u, y, s, k] of [[0.06, 210, 210, 3], [0.2, 136, 300, 8], [0.36, 236, 170, 12], [0.5, 160, 340, 5], [0.68, 96, 190, 7], [0.8, 222, 260, 14], [0.94, 140, 150, 9]]) Brush.wrap(w, u * w, s * 0.7, X => QB.cloud(c, X, y, s, K.cloud, k));
  },
  land(c, [w, h], L, K, i, n) {
    const R = Brush.rng(301 + i * 41), p = (x, half, fn) => Brush.wrap(w, x, half, fn, R); L.paint(c, w, h, R, p, K); if (L.raw) return;
    const r = Quill.raw(c), px = r.canvas.width, py = r.canvas.height, far = 1 - i / Math.max(1, n), f = K.fog * far * (L.fog === undefined ? 1 : L.fog); r.save(); r.setTransform(1, 0, 0, 1, 0, 0);
    if (K.wash) { const m = document.createElement('canvas'); m.width = px; m.height = py; m.getContext('2d').drawImage(r.canvas, 0, 0); r.globalCompositeOperation = 'multiply'; r.fillStyle = K.wash; r.fillRect(0, 0, px, py); r.globalCompositeOperation = 'destination-in'; r.drawImage(m, 0, 0); }
    r.globalCompositeOperation = 'source-atop'; const g = r.createLinearGradient(0, py * 0.3, 0, py); g.addColorStop(0, rgbaOf(K.haze, f * 0.7 + (K.tint || 0))); g.addColorStop(1, rgbaOf(K.haze, Math.min(1, f * 1.15 + (K.tint || 0)))); r.fillStyle = g; r.fillRect(0, 0, px, py); r.restore();
    if (L.lit && K.lit) L.lit(c, w, h, Brush.rng(301 + i * 41), (x, half, fn) => Brush.wrap(w, x, half, fn), K.lit);
  },
  soon(list) { if (!Quill.scouting && !Painters.on) return; for (const [set, look] of list) { this.pic(set, look, -1, true); if (this.LOOK[look].sun || this.LOOK[look].moon) this.pic(set, look, -3, true); if (this.LOOK[look].cloud) this.pic(set, look, -2, true); this.sets[set].forEach((L, i) => this.pic(set, look, i, true)); } },
  // A painter in the background is making its list of the level's pictures. It sees the level as it stands at the start, so
  // whatever comes only later (the other skies, a tunnel, the town at the end) a level has to ask for once while this is true;
  // what is not on the list the page has to paint itself, and that stops the game for up to a second.
  listing: () => Quill.scouting && Painters.on,
  // From one light to the next the sky, the clouds and the land melt into each other and the sun travels; between sun and moon
  // one goes down behind the land and the other comes up. One land follows another by rising in front of it; then what still looks over its rim sinks away.
  draw(a, b, e, camX, up = 0, live) {
    if (!b || e <= 0 || a[0] === b[0] && a[1] === b[1]) { b = null; e = 0; } else if (e >= 1) { a = b; b = null; e = 0; }
    const A = this.LOOK[a[1]], B = b && this.LOOK[b[1]], t = reduceMotion ? 0 : G.clock, z0 = Cam.on ? Cam.z - 1 : 0, ga = ctx.globalAlpha, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, al = k => { ctx.globalAlpha = ga * clamp(k, 0, 1); };
    const row = (cv, off, dy, z) => { const w = cv.w * z, y = H - H * z + dy; let x = W / 2 + (-((off % cv.w + cv.w) % cv.w) - W / 2) * z; while (x > -20) x -= w; for (; x < W + 20; x += w) if (x + w > -20) ctx.drawImage(cv, x, y, w + 0.5, cv.h * z); };
    ctx.save(); ctx.imageSmoothingEnabled = true;
    const sky = (q, k, K) => { const cv = this.pic(q[0], q[1], -1); al(k); if (cv) ctx.drawImage(cv, -14, -14, W + 28, H + 28); else { const g = ctx.createLinearGradient(0, 0, 0, H); for (const [u, col] of K.sky) g.addColorStop(u, col); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40); } };
    sky(a, 1, A); if (b) sky(b, e, B);
    const orb = (q, k, x, y) => { const cv = k > 0.01 && this.pic(q[0], q[1], -3); if (cv) { al(k); ctx.drawImage(cv, x - cv.w / 2, y - cv.h / 2, cv.w, cv.h); } }, p = A.sun || A.moon, q = b && (B.sun || B.moon);
    if (!b) { if (p) orb(a, 1, p[0], p[1]); } else if (p && q && !A.sun === !B.sun) { const x = p[0] + (q[0] - p[0]) * e, y = p[1] + (q[1] - p[1]) * e; orb(a, Math.min(1, 2 - 2 * e), x, y); orb(b, e, x, y); } else { if (p) orb(a, 1 - ease(e * 2 - 0.8), p[0], p[1] + 260 * e); if (q) orb(b, ease(e * 2 - 0.9), q[0], q[1] + 180 * (1 - e)); }
    const clouds = (u, k, K) => { const cv = K.cloud && this.pic(u[0], u[1], -2); if (cv) { al(k); row(cv, camX * 0.015 + t * 4, up * 0.02, 1); } }; clouds(a, b && !B.cloud ? 1 - e : 1, A); if (b) clouds(b, e, B);
    const strip = ([set, look], i, k, sink, on) => {
      const L = this.sets[set][i]; if (!L) return; const cv = this.pic(set, look, i), z = 1 + z0 * Math.min(1, L.par) * 0.7, dy = up * (L.up === undefined ? L.par : L.up) + sink, w = Math.round(W * (L.w || 1.6)); al(k); if (cv && H - H * z + dy < H) row(cv, camX * L.par, dy, z);
      if (live && on) { ctx.save(); al(1); live(i, (X, Y) => { const ox = -(((camX * L.par) % w + w) % w); let x = W / 2 + (((X + ox) % w + w) % w - W / 2) * z; if (x > W + 200) x -= w * z; return { x, y: H + (Y - H) * z + dy, s: z, on: x > -200 && x < W + 200 }; }, look); ctx.restore(); }
    };
    if (!b) this.sets[a[0]].forEach((L, i) => strip(a, i, 1, 0, true)); else if (a[0] === b[0]) this.sets[a[0]].forEach((L, i) => { strip(a, i, 1, 0, e <= 0.5); strip(b, i, e, 0, e > 0.5); });
    else { this.sets[a[0]].forEach((L, i) => strip(a, i, 1, ease(e * 2 - 1) * 330, e <= 0.5)); this.sets[b[0]].forEach((L, i) => strip(b, i, 1, ease((1 - e) / 0.85) * 360, e > 0.5)); }
    ctx.restore();
  },
};
KEPT.push(WestVista.kept); Pictures.stores.push(() => { let n = 0; for (const q of WestVista.kept.values()) n += q.width * q.height; return n; });

// a line of flat tops with steep, broken steps between them: the rim of a tableland. n steps over w px
WestLand.steps = (seed, w, base, amp, n) => {
  const R = Brush.rng(seed), E = [], Y = []; for (let i = 0; i < n; i++) { E.push((i + R(-0.3, 0.3)) / n * w); Y.push(base - amp * R(0, 1)); } const L = []; for (let i = 0; i < n; i++) { const a = Y[(i + n - 1) % n], d = Y[i] - a, m = Math.max(1, Math.round(Math.abs(d) / 15)); let x = E[i], y = a; for (let k = 0; k < m; k++) { y += d / m * R(0.7, 1.3); if (k === m - 1) y = Y[i]; L.push([x, y]); x += R(9, 30) * (m > 1 ? 1 : 0); } } L.sort((p, q) => p[0] - q[0]);
  return x => { x = ((x % w) + w) % w; let y = L[L.length - 1][1]; for (const [e, v] of L) { if (x < e) break; y += (v - y) * clamp((x - e) / 4.5, 0, 1); } return y + Quill.n1(seed, x * 0.05) * 1.6 + (Quill.n1(seed + 3, x * 0.17) > 0.45 ? 2.4 : 0); };
};

Object.assign(WestVista.sets, {
  west: [
    { par: 0.035, up: 0.05, w: 1.6, air: 0.5, res: 0.8, paint(c, w, h, R, p) {
      const P = WestLand.far(WestLand.ROCK, 0.34, '#dcc3aa'), f = Brush.ridge(4, w, 418, 6, 3), g = WestLand.steps(8, w, 398, 20, 9); WestLand.wall(c, w, g, [[16, 'cliff'], [30, 'slope']], { P, seed: 6, n: 7, lw: 0.7 });
      for (const [x, W0, H0, s] of [[0.08, 150, 66, 3], [0.23, 60, 84, 8], [0.44, 190, 58, 5], [0.63, 110, 92, 11], [0.86, 170, 68, 6]]) p(x * w, W0, X => WestLand.butte(c, X, 422, W0, H0, s, { P })); WestLand.plain(c, w, h, f, { top: '#e2c096', bot: '#cf9f74', seed: 6, brush: 0.7, near: 0.7 });
    } },
    { par: 0.08, up: 0.12, w: 1.8, air: 0.2, paint(c, w, h, R, p) {
      const P = WestLand.far(WestLand.ROCK, 0.1, '#dcb090'), f = Brush.ridge(9, w, 454, 9, 3); for (const [x, W0, H0, s, k] of [[0.075, 270, 172, 21, 0], [0.235, 74, 158, 5, 1], [0.275, 60, 96, 15, 1], [0.41, 380, 126, 14, 0], [0.6, 200, 158, 17, 2], [0.725, 66, 122, 9, 1], [0.9, 320, 206, 26, 0]]) p(x * w, W0, X => (k === 2 ? WestLand.arch(c, X, 460, W0, H0, s, { P }) : WestLand.butte(c, X, 462, W0, H0, s, { P, cap: k ? 0.72 : undefined })));
      WestLand.plain(c, w, h, f, { top: '#dcae78', bot: '#c08355', seed: 9, brush: 1.1 });
    } },
    { par: 0.17, up: 0.26, w: 1.9, air: 0.04, paint(c, w, h, R, p) {
      const f = Brush.ridge(15, w, 490, 13, 4); WestLand.plain(c, w, h, f, { top: '#cf9560', bot: '#9c5b3e', seed: 15, brush: 1.6 }); for (const [x, s, n] of [[0.045, 52, 3], [0.1, 74, 5], [0.36, 58, 8], [0.52, 84, 2], [0.565, 46, 11], [0.73, 60, 6], [0.93, 70, 9]]) p(x * w, 60, X => { c.save(); c.translate(X, f(x * w) + 6); West.cactus(c, s, Brush.rng(n)); c.restore(); });
      p(0.22 * w, 190, X => WestVista.ranch(c, X, f(0.22 * w) + 14)); p(0.82 * w, 120, X => { const y = f(0.82 * w) + 16; for (const [d, s, k] of [[-60, 0.36, 1], [-22, 0.4, 0], [34, 0.38, 1]]) { c.save(); c.translate(X + d, y + d * 0.06); c.scale(d < 0 ? s : -s, s); West.cow(c, k); c.restore(); } });
      for (let i = 0; i < 14; i++) { const x = R(0, w); p(x, 30, X => QB.rock(c, X, f(x) + 8 + (i * 13) % 40, 10 + (i * 7) % 16, { mid: '#a8745a' }, i + 3)); }
    } },
  ],
  gulch: [
    { par: 0.04, up: 0.04, w: 1.7, air: 0.42, res: 0.85, paint(c, w, h, R, p) {
      const P = WestLand.far(WestLand.ROCK, 0.3, '#dcc0a8'); for (const [x, W0, H0, s] of [[0.13, 150, 70, 3], [0.47, 90, 96, 8], [0.78, 210, 60, 5]]) p(x * w, W0, X => WestLand.butte(c, X, 316, W0, H0, s, { P })); WestLand.wall(c, w, WestLand.steps(4, w, 322, 46, 6), [[44, 'cliff'], [22, 'slope'], [58, 'cliff'], [34, 'slope'], [40, 'cliff'], [60, 'slope']], { P, seed: 9, n: 4, lw: 0.8, pines: 0.35, tree: 8, leaf: '#7d8464' });
    } },
    { par: 0.1, up: 0.08, w: 1.9, air: 0.18, paint(c, w, h, R, p) {
      const P = WestLand.far(WestLand.ROCK, 0.08, '#d8a888'); for (const [x, W0, H0, s, k] of [[0.17, 96, 190, 5, 1], [0.215, 80, 120, 25, 1], [0.55, 230, 170, 17, 2], [0.86, 110, 220, 9, 1]]) p(x * w, W0, X => (k === 2 ? WestLand.arch(c, X, 420, W0, H0, s, { P }) : WestLand.butte(c, X, 420, W0, H0, s, { P, cap: 0.68 }))); WestLand.wall(c, w, WestLand.steps(14, w, 416, 70, 7), [[70, 'cliff'], [30, 'slope'], [60, 'cliff'], [60, 'slope']], { P, seed: 4, n: 3, pines: 0.5, tree: 13 });
    } },
    { par: 0.2, up: 0.16, w: 1.9, air: 0.03, paint(c, w) {
      const P = { col: '#9a4c36', lite: '#c9805a', dark: '#552d35', foot: '#a86c4a' }; WestLand.wall(c, w, WestLand.steps(23, w, 506, 60, 6), [[56, 'cliff'], [26, 'slope'], [80, 'cliff']], { P, seed: 13, n: 3, lw: 1.4, pines: 1, tree: 24, leaf: '#5c6644' });
    } },
  ],
  silver: [
    null,
    { par: 0.08, up: 0.12, w: 1.8, air: 0.2, paint(c, w, h, R, p) {
      const P = WestLand.far(WestLand.ROCK, 0.1, '#dcb090'), f = Brush.ridge(9, w, 384, 22, 3); for (const [x, W0, H0, s] of [[0.1, 330, 176, 21], [0.55, 400, 216, 14], [0.88, 260, 160, 26]]) p(x * w, W0, X => WestLand.butte(c, X, 402, W0, H0, s, { P })); WestLand.plain(c, w, h, f, { top: '#cf9d6c', bot: '#a8694a', seed: 9, brush: 0.8 }); West.houses(c, w, p, f, 0);
    }, lit(c, w, h, R, p, k) { West.houses(c, w, p, Brush.ridge(9, w, 384, 22, 3), k); } },
    { par: 0.18, up: 0.26, w: 1.9, air: 0.04, paint(c, w, h, R, p) { const f = Brush.ridge(15, w, 426, 12, 4); WestLand.plain(c, w, h, f, { top: '#b97e54', bot: '#80493a', seed: 5, brush: 1 }); West.houses(c, w, p, f, 0, 1.6, 34); },
      lit(c, w, h, R, p, k) { West.houses(c, w, p, Brush.ridge(15, w, 426, 12, 4), k, 1.6, 34); } },
  ],
});
WestVista.sets.silver[0] = WestVista.sets.west[0];
// a small ranch out on the plain. x = its middle; the wind pump's wheel stands still, it is far off
WestVista.ranch = (c, x, y) => {
  QB.fence(c, x - 150, x + 150, () => y + 14, 14, '#8a6446', 3); c.save(); c.translate(x - 74, y + 2); c.scale(0.5, 0.5); West.pump(c); West.wheel(c, 0, -196, 40, 0.3); c.restore(); QB.house(c, x, y + 2, 58, { wall: '#c9a27c', roof: '#7c4a3a', chimney: 0 }, 4); QB.boards(c, x + 44, y - 26, 58, 28, '#9a5a40', 6, { up: true, row: 6, nails: 0 }); const P = Quill.path(g => { g.moveTo(x + 38, y - 24); g.lineTo(x + 52, y - 42); g.lineTo(x + 96, y - 42); g.lineTo(x + 108, y - 24); g.closePath(); }); Quill.form(c, P, '#6d5044', { ang: 1.2 }); Quill.ink(c, Quill.path(g => g.rect(x + 44, y - 26, 58, 28)), 1, '#33211a', {}); c.fillStyle = '#3a2620'; c.fillRect(x + 62, y - 16, 16, 18); QB.barrel(c, x - 40, y + 4, 13, {}); QB.tree(c, x + 128, y + 6, 74, { leaf: '#8a8a52', trunk: '#6d523c' }, 8, 'oak'); for (const d of [-118, -100, 62]) West.sage(c, x + d, y + 20, 15, '#8b8a58', 5 + d);
};

Object.assign(WestLand, {
  // a hewn wall that repeats every w and h: rough blocks, the marks of picks, a glint of ore. P: { col, dark, deep, stone, ore }
  rock(c, w, h, P, seed = 3) {
    const m = 90, cv = document.createElement('canvas'), t = c.getTransform(), k = t.a; cv.width = Math.ceil((w + m) * k); cv.height = Math.ceil((h + m) * k); const g = cv.getContext('2d'); g.scale(k, k); for (const z of QRock.cliff(g, { col: P.col, col2: P.dark, deep: P.deep, stone: P.stone }, 0, 0, w + m, h + m, { B: P.B || 74, W: P.W || 58, seed })) void z;
    const R = Brush.rng(seed + 40), L = [], O = [], ink = '#1d1112'; for (let i = 0; i < w * h / 2100 * (P.picks === undefined ? 1 : P.picks); i++) { const x = R(0, w + m), y = R(0, h + m), n = R.int(2, 5), a = R(0.7, 1.2), l = R(9, 20); for (let j = 0; j < n; j++) L.push([x + j * R(5, 7), y + j * R(-2, 2), x + j * 6 + Math.cos(a) * l, y + Math.sin(a) * l]); } Quill.lines(g, L, 1.5, rgbaOf(ink, 0.4), { a: 0.1, b: 0.8, seed }); Quill.lines(g, L.map(q => q.map((v, i) => v + (i & 1 ? 0.6 : 1.5))), 0.8, rgbaOf(hexOf(P.stone), 0.5), { a: 0.1, b: 0.8, seed });
    for (let i = 0; P.ore.length && i < w * h / 26000; i++) { const x = R(0, w + m), y = R(0, h + m), n = R.int(3, 7); for (let j = 0; j < n; j++) { const s = R(1.6, 4.6), X = x + R(-20, 20), Y = y + R(-10, 10), Q = Quill.path(q => { q.moveTo(X - s, Y); q.lineTo(X - s * 0.2, Y - s); q.lineTo(X + s, Y - s * 0.3); q.lineTo(X + s * 0.5, Y + s * 0.8); q.lineTo(X - s * 0.6, Y + s * 0.7); q.closePath(); }); O.push(Q); Quill.fill(g, Q, P.ore[i % P.ore.length]); g.fillStyle = 'rgba(255,250,224,0.7)'; g.beginPath(); g.moveTo(X - s * 0.2, Y - s); g.lineTo(X + s, Y - s * 0.3); g.lineTo(X, Y); g.fill(); Quill.ink(g, Q, 0.8, ink, { wob: 0.1 }); } }
    // lay it down so that its edges meet: the piece that sticks out fades over the other side
    const strip = (sx, sy, sw, sh, dx, dy, up) => { const s = document.createElement('canvas'); s.width = Math.ceil(sw * k); s.height = Math.ceil(sh * k); const q = s.getContext('2d'); q.drawImage(cv, -sx * k, -sy * k); q.globalCompositeOperation = 'destination-in'; const G0 = up ? q.createLinearGradient(0, 0, 0, sh * k) : q.createLinearGradient(0, 0, sw * k, 0); G0.addColorStop(0, '#000'); G0.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = G0; q.fillRect(0, 0, s.width, s.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s, dx * k, dy * k); g.restore(); };
    strip(w, 0, m, h + m, 0, 0, false); strip(0, h, w + m, m, 0, 0, true); g.globalCompositeOperation = 'multiply'; g.fillStyle = P.dim || '#8f7468'; g.fillRect(0, 0, w + m, h + m); g.globalCompositeOperation = 'source-over'; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, t.e, t.f); c.restore();
  },
  CAVE: { col: '#7d5341', dark: '#4b2f2c', deep: '#261719', stone: '#a87a5a', ore: ['#c9952f', '#a8b8a8', '#b87a5a'] },
  // the far wall of a tunnel between a and b, open at both ends; top(x), bot(x) = where the rock begins. o: { pal, key }
  cave(a, b, top, bot, V, o = {}) {
    if (b < V.x - 100 || a > V.x + V.w + 100) return; const TW = 960, TH = 560, S = artSprite('weRock' + (o.key || ''), TW + 2, TH + 2, 1, 1, q => { const c = Quill.raw(q), u = Quill.pure; Quill.pure = true; WestLand.rock(c, TW, TH, o.pal || WestLand.CAVE, o.seed || 3); Quill.pure = u; }, 1);
    const jag = (x, s) => { const q = []; for (let k = 0; k <= 26; k++) { const y = V.y - 60 + (V.h + 120) * (s > 0 ? k : 26 - k) / 26, Y = Math.round(y / 22) * 22; q.push(x + Quill.n1(7, Y * 0.021) * 34 + Quill.n1(9, Y * 0.09) * 12, Y); } return q; }, A = jag(a, 1), B = jag(b, -1);
    Quill.bare(() => {
      ctx.save(); ctx.beginPath(); for (const q of [A, B]) for (let i = 0; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.clip(); ctx.beginPath(); const x0 = Math.max(a - 60, V.x - 40), x1 = Math.min(b + 60, V.x + V.w + 40); for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, top(x) - 40); for (let x = x1; x >= x0; x -= 40) ctx.lineTo(x, bot(x) + 60); ctx.closePath(); ctx.clip();
      for (let x = Math.floor(V.x / TW) * TW; x < V.x + V.w; x += TW) for (let y = Math.floor(V.y / TH) * TH; y < V.y + V.h; y += TH) blitSprite(S, x, y);
      // daylight reaches in a little way
      for (const [x, s] of [[a, 1], [b, -1]]) if (x > V.x - 260 && x < V.x + V.w + 260) { const g = ctx.createLinearGradient(x, 0, x + s * 240, 0); g.addColorStop(0, 'rgba(255,220,164,0.42)'); g.addColorStop(1, 'rgba(255,220,164,0)'); ctx.fillStyle = g; ctx.fillRect(s > 0 ? x - 50 : x - 240, V.y - 60, 290, V.h + 120); } ctx.restore();
      for (const [q, x] of [[A, a], [B, b]]) if (x > V.x - 60 && x < V.x + V.w + 60) { ctx.strokeStyle = 'rgba(38,24,22,0.9)'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < q.length; i += 2) { const y = q[i + 1]; if (y > top(q[i]) - 4 && y < bot(q[i]) + 20) ctx.lineTo(q[i], y); } ctx.stroke(); }
    });
  },
});

// the same land for the loading screen (loadScene in a level's definition) and the pictures on the menus, in the light of that level
WestVista.scene = (name, set, look) => {
  const K = WestVista.LOOK[look], S = WestVista.sets[set], as = (air, fn) => { const a = Quill.air, u = Quill.pure; Quill.pure = true; Quill.air = air; try { fn(); } finally { Quill.air = a; Quill.pure = u; } };
  Backdrop.scene(name, { sky: c => as(0, () => WestVista.sky(c, K)), clouds: K.cloud && { n: 6, y: [90, 240], w: [170, 330], pal: K.cloud, speed: 5 }, layers: S.map((L, i) => ({ par: L.par, w: L.w, paint: (c, w, h) => as(L.air || 0, () => WestVista.land(c, [w, h], L, K, i, S.length)) })) });
};
for (const look of ['dawn', 'noon', 'gold', 'dusk']) WestVista.scene('w19' + look, 'west', look);
