/* Pip & Bo - World 3 Fairway Fun: cliffs, headlands and sea stacks behind the golf courses, drawn by hand (Dec 2026).

     LKC.rock(c, P, t, o)              a shape of rock: broken blocks in beds (js/quill-rock.js), light on its right, hatching on its left.
                                       t: { col, col2, deep, stone, grass, grass2 }, o: { B, W: how big the blocks are, seed, dim: 0..1 }
     LKC.mass(f, x0, x1, base, o)      the outline of a headland under the line f(x) that breaks off in cliffs at both ends
     LKC.cap(c, f, x0, x1, t)          the turf on it, hanging over the edge
     LKC.veil(c, box, col, a)          air in front of what is painted already
   All painters take the plain context and colours as given (Quill.pens). */
'use strict';

const LKC = Quill.pens({
  mass(f, x0, x1, base, o = {}) {
    const n = Quill.n1, sd = o.seed || 1, lean = o.lean === undefined ? 0.16 : o.lean, side = (x, s, ya) => { const q = [], h = base - ya; for (let y = ya; y < base; y += Math.max(4, h / 22)) { const u = (y - ya) / h, step = Math.floor(u * (o.steps || 5) + 0.3) / (o.steps || 5); q.push([x + s * (h * lean * (u * 0.45 + step * 0.55) + n(sd + (s > 0 ? 3 : 7), y * 0.13) * h * 0.03 * Math.min(1, u * 5)), y]); } q.push([x + s * h * lean * 1.05, base]); return q; };
    return Quill.path(g => { const L = side(x0, -1, f(x0)), R = side(x1, 1, f(x1)); L.reverse().forEach((q, i) => (i ? g._add(q[0], q[1], 0) : g.moveTo(q[0], q[1]))); for (let x = x0; x <= x1; x += 4) g._add(x, f(x), 0); R.forEach(q => g._add(q[0], q[1], 0)); g.closePath(); });
  },
  rock(c, P, t, o = {}) {
    const [x, y, w, h] = P.box(), g = Quill.cut(c, P), T0 = Object.assign({ body: 'rock', top: 'none', flowers: [] }, t), ink = hexOf(QLand.ink(T0)); for (const _ of QRock.cliff(g, T0, x - 4, y - 4, x + w + 4, y + h + 4, Object.assign({ B: 40, W: 24, seed: 3, tuft: null }, o)));
    const l = g.createLinearGradient(x, 0, x + w, 0), dim = o.dim === undefined ? 0.5 : o.dim; l.addColorStop(0, rgbaOf(hexOf(t.deep), dim)); l.addColorStop(0.45, rgbaOf(hexOf(t.deep), dim * 0.2)); l.addColorStop(0.7, 'rgba(255,238,200,0.08)'); l.addColorStop(1, 'rgba(255,238,200,0.26)'); g.fillStyle = l; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    Quill.hatch(g, [x, y, w * 0.6, h], { ang: -0.95, gap: clamp(h * 0.022, 2.6, 5), len: clamp(h * 0.08, 7, 22), w: 0.9, col: ink, a: 0.4, dens: X => clamp(1 - (X - x) / (w * 0.6), 0, 0.85), seed: 5 }); if (o.inside) o.inside(g, ink); Quill.glue(g); Quill.ink(c, P, o.line || clamp(h * 0.011, 1.1, 2.6), ink, { seed: 3, wob: 0.5 });
  },
  cap(c, f, x0, x1, t, s = 1) { const T0 = Object.assign({ flowers: [] }, t); if (s === 1) return QLand.hillGrass(c, f, T0, x0, x1, true, true); c.save(); c.scale(s, s); QLand.hillGrass(c, x => f(x * s) / s, T0, x0 / s, x1 / s, true, true); c.restore(); },
  veil(c, [x, y, w, h], col, a) { c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, y, 0, y + h), q = hexOf(col); g.addColorStop(0, rgbaOf(q, a * 0.8)); g.addColorStop(1, rgbaOf(q, a)); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); },
  // a house small and far away: a lit wall, a shaded one, a roof, windows like pin pricks
  cot(c, x, y, s, wall, roof, seed = 1) {
    const R = Brush.rng(seed), w = s * R(0.8, 1.15), h = s * R(0.62, 0.85), ink = hexOf(Quill.inkOf(wall, Quill.air)), W0 = Quill.path(g => g.rect(x - w / 2, y - h, w, h + 1)), r = s * R(0.42, 0.58), Q = Quill.path(g => { g.moveTo(x - w * 0.6, y - h + 1); g.lineTo(x - w * 0.28, y - h - r); g.lineTo(x + w * 0.42, y - h - r); g.lineTo(x + w * 0.62, y - h + 1); g.closePath(); }); Quill.fill(c, W0, wall); c.fillStyle = rgbaOf(ink, 0.26); c.fillRect(x - w / 2, y - h, w * 0.3, h + 1); c.fillStyle = 'rgba(255,240,205,0.4)'; c.fillRect(x + w * 0.24, y - h, w * 0.26, h); Quill.ink(c, W0, clamp(s * 0.05, 0.6, 1.2), ink, { seed }); Quill.fill(c, Q, roof); c.fillStyle = rgbaOf(ink, 0.25); c.beginPath(); c.moveTo(x - w * 0.6, y - h + 1); c.lineTo(x - w * 0.28, y - h - r); c.lineTo(x - w * 0.02, y - h - r); c.lineTo(x - w * 0.2, y - h + 1); c.fill(); const L = []; for (let i = 1; i < 4; i++) L.push([x - w * (0.6 - i * 0.08), y - h + 1 - r * i / 4, x + w * (0.62 - i * 0.05), y - h + 1 - r * i / 4]); Quill.lines(c, L, 0.5, rgbaOf(ink, 0.5), {}); Quill.ink(c, Q, clamp(s * 0.06, 0.7, 1.4), ink, { seed: seed + 1 }); if (seed % 3) { c.fillStyle = hexOf(qMix(roof, ink, 0.3)); c.fillRect(x + w * 0.12, y - h - r - s * 0.2, s * 0.12, s * 0.26); } c.fillStyle = rgbaOf(ink, 0.8); for (const [a, b] of [[-0.22, 0.7], [0.12, 0.7], [0.3, 0.7], [-0.22, 0.3]]) c.fillRect(x + w * a, y - h * b, s * 0.1, s * 0.15); c.fillRect(x + w * 0.1, y - h * 0.42, s * 0.14, h * 0.42);
  },
}, ['rock', 'cap', 'veil', 'cot']);
