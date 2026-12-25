/* Pip & Bo - World 14's own pen, part 4 (Dec 2026): the ground one walks, flies and runs along, drawn by hand.

   - Tiles and slopes (14-1, 14-3) wear it through their terrain: { body: 'earth', rock: 'dino' } has World 14's rock under the
     soil, { body: 'rock', cut: 'dino' } is rock right up to the top. { hill: 'dinoSand' | 'dinoSnow' | 'dinoMoss' | 'dinoCrust' }
     is what lies on a slope that has no grass (js/slope.js).
   - Free land (js/crag.js, 14-2 and 14-4):  DPEN.ground(land, (x, y) => name in DPEN.LOOKS).  What one bumps into stays what it
     was; only the pictures are others. They are asked of the painters under a key that starts with 'L|', like a slope's, and
     every bed of rock runs on from piece to piece.
   A look: { col, deep, stone, body: 'soil' (turf and layers of earth, rock at the bottom) or 'rock', top: a turf or cover,
   B, W, big, tints, moss, much: as in DPEN.wall, dark: how dark it gets deep inside } */
'use strict';

// the rock of World 14 for js/quill-rock.js and js/quill-land.js
QRock.dino = function* (c, t, x0, y0, x1, y1, o = {}) {
  const key = [o.B2 || 62, o.W2 || 40, o.big || 190, o.seed || 4].join(), L = (DPEN._beds || (DPEN._beds = new Map())).get(key) || DPEN.beds({ B: o.B2 || 62, W: o.W2 || 40, big: o.big || 190, bev: 4, fold: 0.22, seed: o.seed || 4 }); DPEN._beds.set(key, L);
  for (let y = y0; y < y1; y += 240) { DPEN.wall(c, [x0, y, x1 - x0, Math.min(240, y1 - y)], L, t.col, { n: 0.9, seed: (Math.round(x0) & 63) + (Math.round(y) & 63) + 1, tints: o.tints, moss: o.mossy, much: o.much, contrast: 1.2, lift: o.lift }); yield; }
};

Object.assign(DPEN, {
  LOOKS: {
    // 14-4's five courses, and 14-2's way from the lake home
    valley: { body: 'soil', top: 'grass', col: '#7b5c41', col2: '#5e432f', deep: '#2a1f22', stone: '#948a76', grass: '#7a9a48', grass2: '#3f5f34', flowers: ['#f3e6c0', '#e2a45c', '#d98a6a'] },
    wood: { body: 'soil', top: 'grass', col: '#63503a', col2: '#493a2c', deep: '#1c1a1a', stone: '#7f7a66', grass: '#688a42', grass2: '#345032', flowers: ['#e9d8a0', '#c97a50', '#f1ead0'] },
    canyon: { body: 'rock', top: 'dinoSand', col: '#a4603f', deep: '#3a1c1c', stone: '#c98a5c', grass: '#e0b276', grass2: '#a8683f', B: 58, W: 42, big: 210, tints: ['#b8754a', '#8d4a38', '#c99566'] },
    frost: { body: 'rock', top: 'dinoSnow', col: '#71869a', deep: '#1c2a3c', stone: '#a9bccb', grass: '#f3f4ee', grass2: '#a8c0d2', B: 54, W: 40, big: 200, moss: '#eef1ee', much: 0.2, tints: ['#8397a8', '#5f7388', '#93a4ac'], cool: '#101a2c' },
    ember: { body: 'rock', top: 'dinoCrust', col: '#57393c', deep: '#1a0e12', stone: '#8a5a50', grass: '#7a4a40', grass2: '#33201f', B: 56, W: 38, big: 180, tints: ['#6a4240', '#432c34', '#75503f'], warm: '#ffb070', glow: '#ff8a3a' },
    lake: { base: 'valley' },
    // 14-1: tiles of land as slopes (js/slope.js)
    fernhill: { base: 'valley' }, fernhigh: { base: 'valley', col: '#85684c', col2: '#664c37' }, nightvalley: { base: 'valley', col: '#5a4d4a', col2: '#423a3e', deep: '#17161f', stone: '#7d7d80', grass: '#5f8258', grass2: '#2f4c42', flowers: ['#e8e2d0', '#b9a8c8'] },
    drygrass: { base: 'valley', col: '#8f5f40', col2: '#6d4632', deep: '#2f1c1e', stone: '#a5836a', grass: '#b8924e', grass2: '#7a5a34', flowers: ['#f1e2b0', '#d9774a'] },
    cave: { body: 'rock', top: 'dinoMoss', col: '#3f5a68', deep: '#0e1824', stone: '#6f929c', grass: '#4d8a74', grass2: '#1f463f', B: 66, W: 38, big: 170, tints: ['#4b6a72', '#364c62', '#56716a'], warm: '#a8d8cc', cool: '#0c1420' },
    storm: { body: 'rock', top: 'grass', col: '#6a706f', deep: '#1e2329', stone: '#9aa09a', grass: '#64805a', grass2: '#33493a', flowers: ['#dfe3d0', '#b9a8c0'], B: 64, W: 36, big: 170, tints: ['#7b7f78', '#5c6670', '#858474'], moss: '#5f7a52', much: 0.12 },
    red: { base: 'canyon', col: '#985a42' },
    fire: { base: 'ember', top: 'dinoCrust', col: '#744339', deep: '#3a1d1c', dark: 0.56, tints: ['#87513f', '#5a3532', '#94633f'] },
    home: { base: 'valley', col: '#7a5f56', col2: '#58454a', deep: '#2a2030', grass: '#86a050', grass2: '#46603c', flowers: ['#f6e6c4', '#e89a7a', '#f4c878'] },
  },
  lookOf(n) { const m = this._looks || (this._looks = {}); if (m[n]) return m[n]; const q = this.LOOKS[n], b = q.base ? this.lookOf(q.base) : null, t = Object.assign({ under: '', flowers: [], pure: true }, b, q, { name: n, base: undefined }); if (!t.col2) t.col2 = hexOf(qMix(t.col, t.deep, 0.35)); if (t.body === 'soil') { t.rock = 'dino'; t.body = 'earth'; } else { t.cut = 'dino'; t.cutting = { tints: t.tints, B2: t.B, W2: t.W, big: t.big, seed: 7, mossy: t.moss, much: t.much }; } if (t.top !== 'grass') t.hill = t.top; return (m[n] = t); },
  ground(land, at) { return Object.assign(land, { looks: at, draw: DPEN._landDraw, piece2: DPEN._landPiece }); },
  pieces: new Map(),
  // every piece there is, for the painters' list (they can't know which race comes next)
  scout(land, sharp) { const CH = 480, E = land.edge; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const e of E) { x0 = Math.min(x0, e.x); x1 = Math.max(x1, e.x); y0 = Math.min(y0, e.y); y1 = Math.max(y1, e.y); } for (let y = Math.floor(y0 / CH) - 1; y <= Math.floor(y1 / CH) + 1; y++) for (let x = Math.floor(x0 / CH) - 1; x <= Math.floor(x1 / CH) + 1; x++) land.piece2(x, y, sharp, true); },
  landSharp(land) { return Math.ceil(Math.min(Pictures.room > 1 ? 4 : 2.6, Math.max(1, canvas.width / W * (land.o.zoom || (Cam.on ? Math.max(1, Cam.art()) : 1)))) * 4) / 4; },
  _landDraw(o = {}) {
    if (!Quill.on()) return CragLand.draw.call(this, o); const V = o.view || Cam.view(), CH = Crag.CH, sharp = DPEN.landSharp(this), x0 = Math.floor(V.x / CH), x1 = Math.floor((V.x + V.w) / CH), y0 = Math.floor(V.y / CH), y1 = Math.floor((V.y + V.h) / CH);
    if (Quill.scouting) { if (!this._scouted) { this._scouted = true; DPEN.scout(this, sharp); } }
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = this.piece2(x, y, sharp); if (q && q.cv) ctx.drawImage(q.cv, x * CH - 1, y * CH - 1, CH + 2, CH + 2); } ctx.imageSmoothingEnabled = sm;
    // what comes into the picture next: two rows ahead the way it is going, one all round
    const w = this.was || (this.was = { x: V.x, y: V.y, dx: 0, dy: 0 }); w.dx += (clamp(V.x - w.x, -40, 40) - w.dx) * 0.2; w.dy += (clamp(V.y - w.y, -40, 40) - w.dy) * 0.2; w.x = V.x; w.y = V.y; if (!Painters.on) return;
    const l = w.dx < -0.6 ? 2 : 1, r = w.dx > 0.6 ? 3 : 1, u = w.dy < -0.6 ? 2 : 1, d = w.dy > 0.6 ? 2 : 1; for (let y = y0 - u; y <= y1 + d; y++) for (let x = x0 - l; x <= x1 + r; x++) if (x < x0 || x > x1 || y < y0 || y > y1) this.piece2(x, y, sharp, true);
  },
  _landPiece(x, y, sharp, later) {
    const id = this.key + '|' + x + ',' + y + '|' + sharp, M = DPEN.pieces, CH = Crag.CH; let q = M.get(id); if (q) { M.delete(id); M.set(id, q); return q; }
    if (!DPEN.inLand(this, x * CH, y * CH, CH)) { M.set(id, q = {}); return q; }
    const make = () => { const n = Math.round((CH + 2) * sharp), cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, -(x * CH - 1) * sharp, -(y * CH - 1) * sharp); const p = Quill.pure, a = Quill.air; Quill.pure = true; Quill.air = 0; try { DPEN.paintLand(c, this, x * CH - 1, y * CH - 1, CH + 2); } finally { Quill.pure = p; Quill.air = a; } return cv; };
    const far = Quill._whole ? false : Painters.ask('L|dino|' + id, make, null, later); if (far === true) return null; if (!far && (later || Quill.scouting && Quill.later())) return null;   // (without painters: ahead of the picture one piece at a time, Quill.ahead)
    let n = 0; for (const v of M.values()) if (v.cv) n++; if (!Pictures.more(n, 26)) { if (Loading.unseen) return null; for (const [k, v] of M) if (v.cv && v.at !== Pictures.frame) { Pictures.free(v.cv); M.delete(k); break; } }
    M.set(id, q = { cv: Pictures.still(far || make()), at: Pictures.frame }); return q;
  },
  // a boulder of the rock around it, sunk a little into the ground
  boulder(c, x, y, s, col, seed = 1, moss) { QB.rock(c, x, y + s * 0.08, s, { mid: col, moss }, seed); },
  // a dead tree, burnt or bleached
  snag(c, x, y, s, col, seed = 1) {
    const R = Brush.rng(seed * 3 + 2), lean = R(-0.12, 0.12), at = v => [x + lean * s * v * v + Math.sin(v * 4 + seed) * s * 0.02, y - s * v]; QB.shadow(c, x, y, s * 0.12, 0.25);
    for (let i = 0; i < 6; i++) { const v = 0.34 + i * 0.115, [a, b] = at(v), d = (i + seed) & 1 ? 1 : -1, l = s * (0.36 - v * 0.2) * R(0.7, 1.2); QB.limb(c, [a, b, a + d * l * 0.5, b - l * 0.24, a + d * l * 0.9, b - l * R(0.5, 0.9)], s * 0.026, s * 0.006, col, seed + i); if (i % 2) QB.limb(c, [a + d * l * 0.5, b - l * 0.24, a + d * l * 0.74, b - l * 0.1, a + d * l * 1.02, b - l * 0.2], s * 0.014, s * 0.004, col, seed + i + 9); }
    const q = []; for (let i = 0; i <= 5; i++) q.push(...at(i / 5)); QB.limb(c, q, s * 0.075, s * 0.018, col, seed); for (const d of [-1, 1]) QB.limb(c, [x + d * s * 0.02, y - s * 0.05, x + d * s * 0.06, y - s * 0.01, x + d * s * 0.11, y + 3], s * 0.035, s * 0.01, col, seed + 20 + d);
  },
  // is there any land in this square, or something that grows into it?
  inLand(land, X, Y, S) { for (const e of land.edge) if (e.x > X - 40 && e.x < X + S + 40 && e.y > Y - 40 && e.y < Y + S + 40) return true; if (land.grow().some(g => g.x > X - g.b && g.x < X + S + g.b && g.y > Y - g.b && g.y < Y + S + g.b)) return true; const t = DPEN._probe || (DPEN._probe = document.createElement('canvas').getContext('2d')); return t.isPointInPath(land.path(), X + S / 2, Y + S / 2); },
  // the outline as one sees it: chipped where it is rock. It is the same all along the land, so pieces join
  outline(land) {
    if (land._vis) return land._vis; const n1 = Quill.n1.bind(Quill), P = new Path2D(), runs = [];
    land.lines.forEach((l, li) => { const E = l.e, q = []; let s = li * 977; const n = E.length; for (let i = 0; i < n; i++) { const a = E[i], p = E[(i + n - 1) % n], m = 3; for (let j = 0; j < m; j++) { const u = j / m, x = a.x0 + (a.x1 - a.x0) * u, y = a.y0 + (a.y1 - a.y0) * u, k = land.looks(x, y), t = DPEN.lookOf(k), flat = clamp((-a.ny - 0.5) * 3, 0, 1), soft = t.body === 'earth' ? 0.5 : 1, r = soft * (1 - flat * (t.top ? 0.85 : 0.2)), z = s + a.l * u, d = r * (n1(li, z * 0.05) * 3.4 + n1(li + 9, z * 0.19) * 2.2 + (Math.round(z / 5.33) & 1 ? 0.5 : -0.5)), nx = j ? a.nx : (a.nx + p.nx) / 2, ny = j ? a.ny : (a.ny + p.ny) / 2; q.push([x + nx * d, y + ny * d, a.nx, a.ny, z]); } s += a.l; } if (!l.closed) { const z = E[n - 1]; q.push([z.x1, z.y1, z.nx, z.ny, s]); } q.forEach((p, i) => (i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]))); for (const t of l.tail) P.lineTo(t[0], t[1]); P.closePath(); runs.push({ q, closed: l.closed, tail: l.tail }); });
    return (land._vis = { P, runs });
  },
  paintLand(c, land, X, Y, S) {
    const V = this.outline(land), near = (x, y, m) => x > X - m && x < X + S + m && y > Y - m && y < Y + S + m, box = [X, Y, S, S], cx = X + S / 2, cy = Y + S / 2, sharp = c.getTransform().a, sheet = (k = sharp) => { const v = document.createElement('canvas'); v.width = v.height = Math.ceil(S * k); const g = v.getContext('2d'); g.setTransform(k, 0, 0, k, -X * k, -Y * k); return g; };
    c = Quill.raw(c); c.lineCap = 'round'; c.lineJoin = 'round';
    // which kinds of ground meet here
    const kinds = new Map(); for (let j = 0; j <= 6; j++) for (let i = 0; i <= 6; i++) { const k = land.looks(X - 60 + (S + 120) * i / 6, Y - 60 + (S + 120) * j / 6); kinds.set(k, (kinds.get(k) || 0) + 1); } const names = [...kinds.keys()].sort((a, b) => kinds.get(b) - kinds.get(a)), all = this.edgesNear(V, X, Y, S, 170);
    // how deep inside: 0 at the edge, 1 far in
    const D = this.depthOf(all, X, Y, S), H = {};
    names.forEach((k, i) => { const t = this.lookOf(k); if (!i) { H[k] = this.bodyOf(c, land, t, X, Y, S, D); return; } const g = sheet(); H[k] = this.bodyOf(g, land, t, X, Y, S, D);
      const n = 1 / 6, w = Math.ceil(S * n) + 1, m = document.createElement('canvas'); m.width = m.height = w; const e = m.getContext('2d'), im = e.createImageData(w, w), A = new Float32Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const wx = X + x / n, wy = Y + y / n; A[y * w + x] = land.looks(wx + (QForm.n2(wx * 0.013, wy * 0.013) - 0.5) * 130, wy + (QForm.n2(wx * 0.013 + 9, wy * 0.013) - 0.5) * 130) === k ? 1 : 0; } QForm.blur(A, w, w, 3); for (let q = 0; q < A.length; q++) im.data[q * 4 + 3] = clamp((A[q] - 0.5) * 2.4 + 0.5, 0, 1) * 255; e.putImageData(im, 0, 0);
      g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(m, X, Y, w / n, w / n); c.drawImage(g.canvas, X, Y, S, S); });
    const t0 = this.lookOf(names[0]); if (land.o.under) { c.save(); land.o.under(c, X, Y, S, D); c.restore(); }
    // the edges: light on what faces it, shade and hatching under what hangs over
    const HA = [], ink = hexOf(Quill.inkOf(hexOf(qMix(t0.col, t0.deep, 0.5)))); for (const R of all) for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], lit = b[2] * 0.42 - b[3] * 0.9, t = this.lookOf(land.looks(a[0], a[1])); if (lit > 0.25) { c.strokeStyle = rgbaOf(hexOf(qMix(t.stone, t.warm || '#fff2d2', 0.55)), 0.14 * lit); for (const w of [16, 7]) { c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } else if (lit < 0) { c.strokeStyle = rgbaOf(hexOf(t.deep), 0.2); for (const w of [40, 24, 12]) { c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } const h = hash(Math.round(b[4]), 7); if (h % 5) { const l = 9 + h % 13; HA.push([b[0], b[1], b[0] - b[2] * l * 0.5 + 2, b[1] - b[3] * l * 0.5 - 1, b[0] - b[2] * l + 5, b[1] - b[3] * l - 3]); } } }
    Quill.lines(c, HA, 1, rgbaOf(ink, 0.6), { wob: 0.3, seed: 4, a: 0, b: 0.7 });
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.fill(V.P); c.globalCompositeOperation = 'source-over';
    // the pen goes round it: thin where the light falls, thick below
    c.fillStyle = ink; c.beginPath(); for (const R of all) { const L = [], M = []; for (const p of R) { const w = (1 + 0.9 * clamp(-(p[2] * 0.42 - p[3] * 0.9), -0.3, 1)) * (0.75 + 0.45 * Quill.n1(31, p[4] * 0.045)); L.push([p[0] + p[2] * w * 0.6, p[1] + p[3] * w * 0.6]); M.push([p[0] - p[2] * w * 0.8, p[1] - p[3] * w * 0.8]); } L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); M.reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); } c.fill();
    // turf, sand, snow or moss on what faces up
    const things = land.grow().filter(g => near(g.x, g.y, g.b)), back = things.filter(g => g.g.behind), front = things.filter(g => !g.g.behind), put = (g, q = c) => { q.save(); q.translate(g.x, g.y); q.rotate(g.a); g.g.paint(q, g.s, Brush.rng(g.seed), g); q.restore(); }; if (back.length) { const g = sheet(); back.forEach(q => put(q, g)); c.globalCompositeOperation = 'destination-over'; c.drawImage(g.canvas, X, Y, g.canvas.width / sharp, g.canvas.height / sharp); c.globalCompositeOperation = 'source-over'; }
    for (const R of all) { let run = []; const flush = (z, end) => { if (run.length > 3) { const Q = run, t = this.lookOf(land.looks(Q[Q.length >> 1][0], Q[Q.length >> 1][1])), f = x => CragLand.at(Q, x); if (t.top) QLand[t.top === 'grass' ? 'hillGrass' : t.top](c, f, t, Q[0][0], Q[Q.length - 1][0], Q.open, end); } run = []; };
      let k0 = ''; for (let i = 0; i < R.length; i++) { const p = R[i], up = -p[3] > 0.45 && (!run.length || p[0] > run[run.length - 1][0] + 0.4), k = land.looks(p[0], p[1]); if (up && (!run.length || k === k0)) { if (!run.length) { run.open = i > 0; k0 = k; } run.push(p); } else if (run.length) { if (k !== k0 && up) { run.push(p); flush(p, false); run.open = false; run.push(p); k0 = k; } else flush(p, true); } } flush(null, false); }
    front.forEach(q => put(q));
  },
  // the stretches of outline that matter for a piece. A stretch only ends where the land's own outline does, or well outside
  edgesNear(V, X, Y, S, m) { const o = []; for (const { q, closed } of V.runs) { let run = []; const n = q.length, seen = p => p[0] > X - m && p[0] < X + S + m && p[1] > Y - m && p[1] < Y + S + m; for (let i = 0; i < (closed ? n + 1 : n); i++) { const p = q[i % n]; if (seen(p)) run.push(p); else { if (run.length > 1) o.push(run); run = []; } } if (run.length > 1) o.push(run); } return o; },
  depthOf(all, X, Y, S) {
    const n = 1 / 5, w = Math.ceil(S * n) + 24, cv = document.createElement('canvas'); cv.width = cv.height = w; const e = cv.getContext('2d', { willReadFrequently: true }); e.setTransform(n, 0, 0, n, -(X - 12 / n) * n, -(Y - 12 / n) * n); e.fillStyle = '#000'; e.fillRect(X - 80, Y - 80, S + 200, S + 200); e.globalCompositeOperation = 'destination-out'; e.lineCap = e.lineJoin = 'round';
    for (const [lw, al] of [[330, 0.14], [280, 0.16], [230, 0.2], [184, 0.24], [140, 0.3], [100, 0.38], [62, 0.5], [30, 0.6]]) { e.strokeStyle = `rgba(0,0,0,${al})`; e.lineWidth = lw; for (const R of all) { e.beginPath(); R.forEach((p, i) => (i ? e.lineTo(p[0], p[1]) : e.moveTo(p[0], p[1]))); e.stroke(); } }
    const d = e.getImageData(0, 0, w, w).data; return { cv, at: (x, y) => { const i = Math.round((x - X) * n + 12), j = Math.round((y - Y) * n + 12); return i < 0 || j < 0 || i >= w || j >= w ? 1 : d[(j * w + i) * 4 + 3] / 255; }, on(c, col, a) { const v = document.createElement('canvas'); v.width = v.height = w; const g = v.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, w); c.save(); c.globalAlpha = a; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(v, X - 12 / n, Y - 12 / n, w / n, w / n); c.restore(); } };
  },
  bodyOf(c, land, t, X, Y, S, D) {
    let H = null; const ink = hexOf(Quill.inkOf(hexOf(qMix(t.col, t.deep, 0.5))));
    if (t.body === 'earth') { const f = x => { const y = land.y(x); return isFinite(y) ? y : 0; }; for (const _ of QRock.earth(c, t, Math.floor(X / T) - 1, Math.floor(Y / T) - 1, Math.ceil((X + S) / T) + 1, Math.ceil((Y + S) / T) + 1, () => true, f)); }
    else { const M = this._beds || (this._beds = new Map()), k = t.name; let L = M.get(k); if (!L) M.set(k, L = this.beds({ B: t.B, W: t.W, big: t.big, bev: 4.4, seed: 7, fold: t.fold || 0.22 })); H = this.wall(c, [X, Y, S, S], L, t.col, { n: 1, seed: (hash(Math.round(X), Math.round(Y)) & 63) + 1, tints: t.tints, moss: t.moss, much: t.much, warm: t.warm, cool: t.cool, contrast: 1.25 }); }
    if (t.glow) this.veins(c, t, X, Y, S, D);
    D.on(c, hexOf(t.deep), t.dark || 0.86); const g = 5.4; Quill.hatch(c, [X, Y, S, S], { ang: -0.95, gap: g, len: 17, w: 1.2, col: ink, a: 0.5, dens: (x, y) => clamp((D.at(x, y) - 0.12) * 1.1, 0, 0.8), seed: 3 }); return H;
  },
  // fire that still runs in the cracks
  veins(c, t, X, Y, S, D) {
    const L = [], W2 = []; QLand.each(X / T, Y / T, (X + S) / T, (Y + S) / T, 7, 5, (x, y, h) => { if (h % 5 > 1) return; const R = Brush.rng(h & 0xffff); let a = x + R(20, 190), b = y + R(10, 120), d = R(0.9, 2.2); const go = (a, b, d, n, w) => { const q = [a, b]; for (let i = 0; i < n; i++) { d += R(-0.7, 0.7); a += Math.cos(d) * R(9, 17); b += Math.sin(d) * R(9, 17); q.push(a, b); if (n > 4 && i > 0 && R() < 0.34) go(a, b, d + R.pick([-0.9, 0.9]), 3, w * 0.6); } L.push(q); W2.push(w); }; if (D.at(a, b) < 0.75) go(a, b, d, 5 + h % 4, R(1.6, 3)); });
    for (const [k, col, al] of [[4.4, t.glow, 0.13], [2.2, '#d8431e', 0.5], [1.15, t.glow, 0.95], [0.5, '#ffe2a0', 0.9]]) Quill.lines(c, L, i => W2[i] * k, rgbaOf(col, al), { wob: 0.4, seed: 8, a: 0.3, b: 0.8 });
  },
});
// what grows on it, for Crag.make({ grow }). g(...) = one entry; everything stands upright however steep the ground is
DPEN.GROW = (() => {
  const S = R => R.int(1, 99), fern = cols => (c, s, R) => QB.fern(c, 0, 3, s, { leaf: R.pick(cols) }, S(R)), g = (every, box, s, paint, o) => Object.assign({ every, up: 0.68, box, s, stand: true, paint }, o), rock = (col, moss) => (c, s, R) => DPEN.boulder(c, 0, 4, s, col, S(R), moss);
  return {
    valley: [g(46, 62, [18, 32], fern(['#66853c', '#7a9444', '#55763c'])), g(330, 330, [150, 250], (c, s, R) => { const k = R(); if (k < 0.4) QB.tree(c, 0, 8, s, { leaf: R.pick(['#6d8a42', '#7f9648']), trunk: '#7a6048' }, S(R), 'palm'); else if (k < 0.62) DPEN.cycad(c, 0, 7, s * 0.55, { leaf: '#66803e' }, S(R)); else if (k < 0.82) DPEN.horsetail(c, 0, 6, s * 0.62, {}, S(R)); else DPEN.umbrella(c, 0, 8, s * 0.9, { leaf: '#66803e', trunk: '#75604c' }, S(R)); }, { behind: true }), g(260, 60, [16, 34], rock('#8f8672', '#7d9150'))],
    wood: [g(44, 62, [18, 34], fern(['#5a7a3a', '#6d8a40', '#45693a'])), g(150, 130, [40, 76], (c, s, R) => { const k = R(); if (k < 0.45) DPEN.shroom(c, 0, 4, s * 0.72, { cap: R.pick(['#a8683c', '#8d5a3c', '#b98a4a']) }, S(R)); else if (k < 0.72) DPEN.cycad(c, 0, 6, s * 1.2, { leaf: '#5c7a3c' }, S(R)); else DPEN.boulder(c, 0, 5, s * 0.6, '#77775f', S(R), '#6d8a42'); })],
    canyon: [g(74, 60, [15, 26], fern(['#8a8a48', '#a09a50', '#7d7a40'])), g(180, 130, [40, 78], (c, s, R) => (R() < 0.55 ? DPEN.boulder(c, 0, 5, s * R(0.5, 0.95), '#a8684a', S(R)) : DPEN.cycad(c, 0, 6, s * 1.05, { leaf: '#8d8f4a' }, S(R))))],
    frost: [g(210, 330, [130, 260], (c, s, R) => DPEN.fir(c, 0, 9, s, R.pick(['#3f5f5a', '#486a5c', '#37545a']), S(R)), { behind: true }), g(130, 80, [22, 44], (c, s, R) => (R() < 0.45 ? DPEN.berg(c, 0, 6, s, s * 1.2, '#8fb8cc', S(R)) : DPEN.boulder(c, 0, 5, s * 0.8, '#7c8c98', S(R), '#f1f2ec')))],
    ember: [g(160, 300, [90, 200], (c, s, R) => { const k = R(); if (k < 0.35) DPEN.spire0(c, 0, 9, -s * 0.62, s * 0.34, '#6b4642', S(R), { warm: '#ffb070' }); else if (k < 0.72) DPEN.snag(c, 0, 8, s * 0.95, '#3a2826', S(R)); else DPEN.boulder(c, 0, 5, s * 0.3, '#6a4844', S(R)); }, { behind: true }), g(64, 56, [14, 24], fern(['#7a4a38', '#8f5f3c', '#5f3a34']))],
    lake: [g(40, 62, [16, 32], (c, s, R) => (R() < 0.66 ? QB.fern(c, 0, 3, s, { leaf: R.pick(['#66853c', '#7a9444', '#55763c']) }, S(R)) : QB.flowers(c, -9, 9, () => 1, ['#f3e6c0', '#e2a45c', '#d98a6a'], S(R), 7, 1)))],
    cave: [g(76, 70, [22, 46], (c, s, R) => (R() < 0.5 ? DPEN.shroom(c, 0, 3, s, { cap: R.pick(['#5f8f8a', '#8a6f8f', '#b08a5c']), stem: '#b9c4b0', glow: R.pick(['#8ff0d8', '#ffd08a', '#a8c8ff']) }, S(R)) : QB.fern(c, 0, 3, s * 0.8, { leaf: '#4a8574' }, S(R)))), g(190, 90, [24, 62], (c, s, R) => DPEN.drip(c, 0, 8, -s, s * 0.8, '#4f6d78', S(R), { cool: '#0c1420', warm: '#a8d8cc' }))],
    drips: [g(88, 190, [50, 130], (c, s, R) => { for (const [i, k] of [[-1, 0.5], [1, 0.62], [0, 1]]) DPEN.drip(c, i * s * R(0.22, 0.3), -9, s * k, s * 0.42 * (0.5 + k * 0.5), '#45626e', S(R), { cool: '#0c1420', warm: '#a8d8cc', root: true, haze: ['#0b1624', s * k * 0.42, -4, 0.96] }); }, { up: -0.94 })],
    storm: [g(50, 120, [30, 84], (c, s, R) => { const k = R(); if (k < 0.36) QB.tree(c, 0, 7, s, { leaf: '#4f6a56', trunk: '#4a423c' }, S(R), 'pine'); else if (k < 0.66) QB.fern(c, 0, 3, s * 0.46, { leaf: '#5f7f58' }, S(R)); else DPEN.boulder(c, 0, 5, s * 0.42, '#7d827d', S(R), '#6d8560'); })],
    red: [g(64, 110, [26, 66], (c, s, R) => { const k = R(); if (k < 0.4) DPEN.boulder(c, 0, 5, s * 0.6, '#a0644c', S(R)); else if (k < 0.7) QB.fern(c, 0, 3, s * 0.5, { leaf: '#95904a' }, S(R)); else DPEN.cycad(c, 0, 5, s * 1.1, { leaf: '#87894a' }, S(R)); })],
    teeth: [g(90, 130, [40, 86], (c, s, R) => { for (const [i, k] of [[1, 0.55], [0, 1]]) DPEN.drip(c, i * s * 0.36, -8, s * k, s * 0.5 * (0.4 + k * 0.6), '#6a423a', S(R), { cool: '#1a0c10', warm: '#ffb070', root: true, haze: ['#2a1214', s * k * 0.42, -4, 0.96] }); }, { up: -0.94 })],
    home: [g(92, 240, [90, 190], (c, s, R) => (R() < 0.45 ? QB.tree(c, 0, 8, s, { leaf: R.pick(['#6f8a48', '#83964e']), trunk: '#6e5648' }, S(R), 'palm') : QB.fern(c, 0, 3, s * 0.28, { leaf: '#6f8f46' }, S(R))))],
  };
})();
KEPT.push(() => { for (const q of DPEN.pieces.values()) if (q.cv) Pictures.free(q.cv); DPEN.pieces.clear(); });
Pictures.stores.push(() => { let n = 0; for (const q of DPEN.pieces.values()) if (q.cv) n += q.cv.width * q.cv.height; return n; });

/* ---------- what lies on a slope that has no turf (js/slope.js, terrain.hill): placed by where it is, so pieces join ---------- */
Object.assign(QLand, {
  // a soft blanket: its lower hem in tongues, light on top, blue or brown shade at the hem
  blanket(c, f, L, R, oL, oR, o) {
    const n1 = Quill.n1.bind(Quill), a = L - (oL ? 3 : 0), b = R + (oR ? 3 : 0), end = x => Math.min(1, (oL ? 0.25 + Math.max(0, x - a) / 16 : 1), (oR ? 0.25 + Math.max(0, b - x) / 16 : 1)), hem = x => (o.th + n1(3, x * 0.021) * o.th * 0.5 + n1(5, x * 0.077) * o.th * 0.42 + Math.max(0, n1(8, x * 0.13)) * o.drip) * end(x), up = x => (o.up + n1(11, x * 0.045) * o.up * 0.6) * end(x);
    const band = (k0, k1, col) => { c.fillStyle = col; c.beginPath(); for (let x = a; x < b + 3; x += 3) { const X = Math.min(x, b); c.lineTo(X, f(X) - up(X) + (hem(X) + up(X)) * k0); } for (let x = b; x > a - 3; x -= 3) { const X = Math.max(x, a); c.lineTo(X, f(X) - up(X) + (hem(X) + up(X)) * k1); } c.closePath(); c.fill(); };
    c.fillStyle = rgbaOf(o.shadow, 0.4); c.beginPath(); for (let x = a; x < b + 3; x += 3) { const X = Math.min(x, b); c.lineTo(X, f(X)); } for (let x = b; x > a - 3; x -= 3) { const X = Math.max(x, a); c.lineTo(X, f(X) + hem(X) + 5); } c.closePath(); c.fill();
    o.cols.forEach((col, i) => band(0, 1 - i / o.cols.length * 0.86, col)); const top = [], low = [], step = 7; for (let k = Math.floor(a / 60); k * 60 < b; k++) { const q = [], p = [], h = hash(k, 61); for (let i = 0; i <= 9; i++) { const X = clamp(k * 60 + i * step - 1, a, b); q.push(X, f(X) + hem(X)); p.push(X, f(X) - up(X) + 0.4); } low.push(q); if (h % 5) top.push(p); }
    Quill.lines(c, low, 1.5, rgbaOf(o.ink, 0.85), { wob: 0.3, seed: 6, a: 0.05, b: 0.05 }); Quill.lines(c, top, 1.1, rgbaOf(o.ink, 0.6), { wob: 0.3, seed: 7, a: 0.1, b: 0.1 });
    return { hem, up, a, b, end, each: (st, fn, s = 0) => { for (let k = Math.ceil((a + 4) / st); k * st < b - 4; k++) { const h = hash(k, s + 41), x = k * st + (h % 10) / 10 * st * 0.8; if (x < b - 4) fn(x, h, k); } } };
  },
  dinoSand(c, f, t, L, R, oL, oR) {
    c = Quill.raw(c); const col = hexOf(t.grass), ink = hexOf(QLand.ink(t)), Z = QLand.blanket(c, f, L, R, oL, oR, { th: 8, drip: 9, up: 1.6, shadow: hexOf(t.deep), ink, cols: [hexOf(t.grass2), hexOf(qMix(t.grass2, col, 0.55)), col, hexOf(qMix(col, '#fff2d2', 0.4))] });
    const r1 = [], d = []; Z.each(26, (x, h) => { if (h % 3 === 0) return; const l = 10 + h % 18, q = []; for (let i = 0; i <= 3; i++) { const X = Math.min(Z.b, x + l * i / 3); q.push(X, f(X) + 2.6 + (h >>> 6) % 4); } r1.push(q); }); Quill.lines(c, r1, 0.8, rgbaOf(ink, 0.4), { wob: 0.3, seed: 3 }); Z.each(9, (x, h) => d.push([x, f(x) + 1 + (h >>> 5) % 7, 0.5 + (h >>> 9) % 3 * 0.35])); c.fillStyle = rgbaOf(ink, 0.45); c.beginPath(); for (const [x, y, r] of d) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill();
    // pebbles, and tufts of dry grass
    Z.each(74, (x, h) => { if (h % 4) QLand.stone(c, x, f(x) - 1, 2.6 + (h >>> 5) % 4, t.stone, h, t); }, 5); Z.each(47, (x, h) => { if (h % 3) QLand.tuft(c, x, f(x) + 1, 8 + (h >>> 6) % 9, ['#6f5a30', '#9a8244', '#c9ad66'], h); }, 9);
  },
  dinoSnow(c, f, t, L, R, oL, oR) {
    c = Quill.raw(c); const ink = hexOf(Quill.inkOf('#5d7a98')), Z = QLand.blanket(c, f, L, R, oL, oR, { th: 13, drip: 12, up: 4, shadow: hexOf(t.deep), ink, cols: ['#7f9ab4', '#a9c0d2', '#d3dfe6', '#f1f3ee', '#fffdf4'] }), h1 = [], h2 = [];
    Z.each(8, (x, h) => { if (h % 4 === 0) return; const y = f(x) + Z.hem(x) - 1.6, l = 4 + h % 5; h1.push([x - 2, y, x + 1, y - l * 0.5, x + 4, y - l]); }); Quill.lines(c, h1, 0.85, 'rgba(70,98,130,0.6)', { wob: 0.2, seed: 5, a: 0, b: 0.7 }); Z.each(40, (x, h) => { if (h % 3 === 0) return; const l = 12 + h % 22, q = []; for (let i = 0; i <= 3; i++) { const X = Math.min(Z.b, x + l * i / 3); q.push(X, f(X) + 1.5 + (h >>> 5) % 4 + Math.sin(i) * 0.8); } h2.push(q); }); Quill.lines(c, h2, 0.9, 'rgba(104,134,164,0.6)', { wob: 0.2, seed: 9 });
    // icicles where it hangs over, and dead grass that looks out of it
    Z.each(31, (x, h) => { if (h % 3) return; const n = 1 + h % 3; for (let i = 0; i < n; i++) { const X = x + i * 5, y = f(X) + Z.hem(X) - 1.5, l = 6 + (h >>> (i * 3 + 4)) % 13, P = Quill.path(g => { g.moveTo(X - 2.4, y); g.quadraticCurveTo(X - 0.9, y + l * 0.4, X, y + l); g.quadraticCurveTo(X + 1, y + l * 0.4, X + 2.4, y); g.closePath(); }); Quill.fill(c, P, '#cfe0e8'); Quill.ink(c, P, 0.8, rgbaOf(ink, 0.8), { seed: h & 63, wob: 0.1 }); } }, 3); Z.each(120, (x, h) => { if (h % 2) QLand.tuft(c, x, f(x) - 1, 10 + (h >>> 6) % 9, ['#5a4c3a', '#8a7650', '#b8a478'], h); }, 13);
  },
  dinoMoss(c, f, t, L, R, oL, oR) {
    c = Quill.raw(c); const G = QB.pal({ leaf: t.grass, dark: t.grass2 }), ink = hexOf(QLand.ink(t)), Z = QLand.blanket(c, f, L, R, oL, oR, { th: 6, drip: 12, up: 2.6, shadow: hexOf(t.deep), ink, cols: [hexOf(G.deep), hexOf(G.dark), hexOf(G.mid)] });
    for (const [col, st, y0, l, s] of [[G.dark, 3, 5, 5, 1], [G.mid, 3.2, 1.5, 5, 2], [G.lite, 4.4, -1.5, 4.4, 3]]) { c.fillStyle = hexOf(col); c.beginPath(); Z.each(st, (x, h) => { if (h % 7) QB.leafTo(c, x, f(x) + y0, l * (0.6 + (h >>> 5) % 50 / 60), (y0 > 3 ? 1.57 : -1.57) + ((h >>> 9) % 100 / 100 - 0.5) * 1.6, 0.36); }, s); c.fill(); }
    const s = []; Z.each(17, (x, h) => { if (h % 3) return; const l = 7 + h % 8; s.push([x, f(x), x + 1, f(x) - l * 0.6, x + (h >>> 5) % 5 - 2, f(x) - l]); }, 8); Quill.lines(c, s, 0.9, hexOf(G.lite), { smooth: true, wob: 0.1 }); c.fillStyle = '#c9e6b8'; c.beginPath(); for (const q of s) { c.moveTo(q[4] + 1.5, q[5]); c.ellipse(q[4], q[5], 1.5, 2, 0, 0, 6.3); } c.fill();
  },
  // a burnt crust: thin, cracked, its edge still warm
  dinoCrust(c, f, t, L, R, oL, oR) {
    c = Quill.raw(c); const ink = hexOf(QLand.ink(t)), col = hexOf(t.grass), Z = QLand.blanket(c, f, L, R, oL, oR, { th: 6, drip: 5, up: 1.2, shadow: hexOf(t.deep), ink, cols: [hexOf(t.grass2), hexOf(qMix(t.grass2, col, 0.6)), col, hexOf(qMix(col, '#ffb27a', 0.45))] }), k = [], e = []; Z.each(19, (x, h) => { if (h % 3) k.push([x, f(x) - 1, x + (h >>> 4) % 5 - 2, f(x) + 3, x + (h >>> 7) % 7 - 3, f(x) + 7]); if (h % 5 === 0) e.push([x + 6, f(x + 6) + 4, x + 11, f(x + 11) + 5.5, x + 17, f(Math.min(Z.b, x + 17)) + 4.4]); }); Quill.lines(c, k, 1, rgbaOf(ink, 0.8), { wob: 0.3, seed: 2, a: 0, b: 0.7 });
    if (t.glow) { Quill.lines(c, e, 2.6, rgbaOf(t.glow, 0.3), { wob: 0.2, seed: 5 }); Quill.lines(c, e, 1.1, '#ffc56a', { wob: 0.2, seed: 5 }); } Z.each(88, (x, h) => { if (h % 3) QLand.stone(c, x, f(x) - 1, 2.6 + (h >>> 5) % 5, t.stone, h, t); }, 5); Z.each(53, (x, h) => { if (h % 3) QLand.tuft(c, x, f(x) + 1, 8 + (h >>> 6) % 8, ['#2a1a1a', '#5a3a2c', '#8a5a3c'], h); }, 9);
  },
  tuft(c, x, y, l, cols, h) { const R = Brush.rng(h & 0xffff); for (let k = 0; k < 3; k++) { c.fillStyle = cols[k]; c.beginPath(); for (let i = 0; i < 4 - k; i++) QB.leafTo(c, x + R(-3, 3), y, l * R(0.7, 1.15), -1.57 + R(-0.6, 0.6), 0.09); c.fill(); } },
});
