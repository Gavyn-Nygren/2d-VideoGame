/* Pip & Bo - 25-1 Defend the Heart: the zombies and the four bosses, painted (ZFC).
   A zombie on foot is a puppet: head, jaw, chest, two-part arms and legs, each a kept picture, posed every frame from what
   it is doing (z.act, see zf-zombies.js). Feet are planted: a leg stands still on the ground while the body goes over it.
   Six walkers (farmer, office man, granny, trucker, bride, the old grave digger's skeleton) and one look per special kind.
   ghost(): the same puppet, limp, flying off and falling apart. Bosses: Old Tusk, the Grave Worm, the Behemoth, the Queen. */
'use strict';

const ZFC = (() => {
  const INK = '#17111d', TAU = 6.283, easeOut = u => 1 - (1 - u) * (1 - u);
  /* ---------- how a part is painted ---------- */
  const star = (x, y, r, col = '#ffe08a') => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.571, q = i % 2 ? r * 0.44 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
  const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  function trace(c, P, sharp) { c.beginPath(); if (sharp) { P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); } else { const n = P.length, s = mid2(P[n - 1], P[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const m = mid2(P[i], P[(i + 1) % n]); c.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); } } c.closePath(); }
  // a solid shape: an ink edge, the colour, shade low on the back side, light high on the front; inner(c) paints on it
  function solid(c, P, col, o = {}) {
    const sh = o.sharp; c.lineJoin = c.lineCap = 'round'; trace(c, P, sh); c.strokeStyle = o.ink || INK; c.lineWidth = o.lw || 2.2; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); trace(c, P, sh); c.clip(); if (o.inner) o.inner(c);
    const d = o.d || 1.5, inv = (dx, dy, f) => { c.save(); c.translate(dx, dy); trace(c, P, sh); c.rect(300, -300, -600, 600); c.fillStyle = f; c.fill('evenodd'); c.restore(); };
    inv(d, -d, `rgba(16,8,34,${o.shade || 0.34})`); inv(-d * 0.7, d * 0.7, `rgba(255,250,224,${o.light === undefined ? 0.3 : o.light})`); c.restore();
  }
  const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; circleOn(c, x, y, r); c.fill(); };
  const oval = (c, x, y, a, b, rot, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fill(); };
  function stitch(c, x0, y0, x1, y1, n) { line(c, '#3a1c26', 1, x0, y0, x1, y1); const a = Math.atan2(y1 - y0, x1 - x0) + 1.57; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; line(c, '#3a1c26', 0.8, x - Math.cos(a) * 1.5, y - Math.sin(a) * 1.5, x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5); } }
  const eye = (c, x, y, r, glow) => { oval(c, x, y, r * 1.5, r * 1.35, 0, '#1c1020'); const g = c.createRadialGradient(x, y, 0, x, y, r * 1.1); g.addColorStop(0, '#fffde8'); g.addColorStop(0.5, glow); g.addColorStop(1, Brush.a(glow, 0)); c.fillStyle = g; circleOn(c, x + 0.3, y, r * 1.1); c.fill(); dot(c, x + 0.6, y, r * 0.3, '#3a1420'); };
  const teeth = (c, x0, x1, y, h, n, up) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / n, w = (x1 - x0) / n * 0.78, k = h * (0.7 + ((i * 7) % 4) * 0.16); if ((i * 5 + n) % 6 === 4) continue; c.fillStyle = (i * 3) % 5 ? '#e6dcb8' : '#c3b184'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w * 0.8, y + (up ? k : -k)); c.lineTo(x + w * 0.15, y + (up ? k : -k)); c.closePath(); c.fill(); } };

  function solidTri(c, P, col) { trace(c, P, true); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(16,8,24,0.45)'; c.lineWidth = 0.7; c.stroke(); }

  /* ---------- the parts of a walker (acre-dead.js) ---------- */
  const LOOK = AP.dead.WHO, KIND = AP.dead.KIND, BARE = LOOK.map(L => Object.assign({}, L, { id: L.id + 'n', hat: undefined, hair: undefined })), lookOf = z => KIND[z.kind] || LOOK[(z.look || 0) % 6];
  // v: '' as painted, 'd' the far side (darker), 'w' a white hit
  const TINT = { d: 'rgba(22,16,34,0.4)', w: 'rgba(255,248,230,0.8)' }, tint = (fn, v) => c => { fn(c); if (!v) return; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = TINT[v]; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over'; };
  let tinted = new Map(); KEPT.push(() => { tinted = new Map(); });
  // the picture p, tinted; kept, for it is wanted in every frame
  function tone(p, v) { if (!v) return p.cv; const key = p.key + v; let q = tinted.get(key); if (!q || q.from !== p.cv) { const cv = document.createElement('canvas'); cv.width = p.cv.width; cv.height = p.cv.height; const c = cv.getContext('2d'); c.drawImage(p.cv, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = TINT[v]; c.fillRect(0, 0, cv.width, cv.height); q = { cv: Pictures.still(cv), from: p.cv }; tinted.set(key, q); } return q.cv; }
  const show = (p, v) => { if (p) ctx.drawImage(tone(p, v), p.x0, p.y0, p.w, p.h); };
  const put = (name, L, x, y, rot, v) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); show(AP.dead.part(name, L), v); ctx.restore(); };
  // two bones to a point: [angle of the first, angle of the second], measured from straight down; bend +1 or -1
  function ik(dx, dy, a, b, bend) { const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 0.1, a + b - 0.05), base = Math.atan2(-dx, dy), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), B = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); return [base - bend * A, base - bend * A + bend * (Math.PI - B)]; }
  function limb(n1, n2, L, x, y, tx, ty, a, b, bend, v) { const [p, q] = ik(tx - x, ty - y, a, b, bend); put(n2, L, x - Math.sin(p) * a, y + Math.cos(p) * a, q, v); put(n1, L, x, y, p, v); }

  /* ---------- a zombie on two legs, posed ---------- */
  const TH = 9.4, SH = 8.7, UP = 9.3, FO = 10.6, HIP = -17.2;   // thigh, shin, upper arm, forearm with half the hand, the hip over the ground
  // o: { x, y (feet), f (face), s (size), L (look), walk (phase), lean, bob, hands: [[x, y] x 2], head (nod), jaw, feet: [[x, y] x 2] | null, rot, flash, hat }
  function puppet(o) {
    const L = o.L, w = o.flash > 0 ? 'w' : '', dk = w || 'd', hip = HIP + (o.bob || 0), hx = o.hx || 0, hh = L.big ? 19 : 16.6, sw = L.big ? 8.4 : L.thin ? 3.4 : 5;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.f * o.s, o.s); if (o.rot) { ctx.translate(0, -18); ctx.rotate(o.rot * o.f); ctx.translate(0, 18); }
    const foot = k => { if (o.feet) return o.feet[k]; const u = (((o.walk + k * 0.5) % 1) + 1) % 1, st = o.step || 7; return u < 0.5 ? [st - u * 4 * st, 0] : [-st + (u - 0.5) * 4 * st, -Math.sin((u - 0.5) * TAU) * (k ? 1.4 : 3.6)]; };
    const F = [foot(0), foot(1)], c = Math.cos(o.lean || 0), s = Math.sin(o.lean || 0), at = (x, y) => [hx + x * c - y * s, hip + x * s + y * c], sh0 = at(-sw * 0.62, -hh + 2.6), sh1 = at(sw * 0.8, -hh + 2.8), nk = at(L.big ? 3.4 : 1.4, -hh - (L.huge ? 2.4 : L.big ? 0.8 : 0.2));
    const arm = (sh, H, v) => limb('upper', 'fore', L, sh[0], sh[1], H[0], H[1], UP, FO, 1, v);
    leg(L, hx + 1.4, hip, F[1], dk); arm(sh1, o.hands[1], dk); if (o.behind) o.behind();
    leg(L, hx - 1.4, hip, F[0], w); put('chest', L, hx, hip + 1, o.lean || 0, w);
    ctx.save(); ctx.translate(nk[0], nk[1]); ctx.rotate((o.lean || 0) * 0.45 + (o.head || 0)); if (L.big) ctx.scale(L.huge ? 0.92 : 1.06, L.huge ? 0.92 : 1.06); put('jaw', L, 0.25, -3, (o.jaw || 0) * 0.62, w); put('head', o.bare || L, 0, 0, 0, w); if (o.onHead) o.onHead(w); ctx.restore();
    if (o.front) o.front(); arm(sh0, o.hands[0], w); if (o.over) o.over();
    ctx.restore();
  }
  function leg(L, x, y, F, v) { const [p, q] = ik(F[0] - x, F[1] - 1.8 - y, TH, SH, 1), ax = x - Math.sin(p) * TH - Math.sin(q) * SH, ay = y + Math.cos(p) * TH + Math.cos(q) * SH; put('shoe', L, ax, ay, F[1] < -0.6 ? clamp(q * 0.34, -0.3, 0.34) : 0, v); put('thigh', L, x, y, p, v); put('shin', L, x - Math.sin(p) * TH, y + Math.cos(p) * TH, q, v); }

  const glowEye = (x, y, r, col, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; circle(x, y, r); ctx.fill(); ctx.restore(); };
  const lantern = c => { const g = Quill.raw(c); g.save(); g.translate(0, 11); AP.pumpkin(g, 11, 3, { face: 1, lit: true, air: true }); g.restore(); };
  function pumpkin(x, y, r, hot, t) { ctx.save(); ctx.translate(x, y); ctx.scale(r / 11, r / 11); blitSprite(artSprite('zfpump', 36, 36, 18, 20, lantern, 2), 0, 0); if (hot > 0) { ctx.globalAlpha = Math.min(1, hot); blitSprite(artSprite('zfpumpw', 36, 36, 18, 20, tint(lantern, 'w'), 2), 0, 0); ctx.globalAlpha = 1; } ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(3, -17, 7, -16); ctx.stroke(); ctx.restore(); if (Math.random() < 0.3) FX.sparks(x + r * 0.62, y - r * 1.45, 1, '#ffe08a'); glowEye(x + r * 0.62, y - r * 1.45, r * 0.7, '#ffcf6a', 0.7 + 0.3 * Math.sin(t * 40)); }

  // the pose from what it is doing
  function walker(z, t) {
    const L = lookOf(z), a = z.act, f = z.face, k = z.kind, s = k === 'brute' ? 1.16 : k === 'behemoth' ? 1.92 : k === 'spitter' ? 1.04 : 1.02 + (z.id % 5) * 0.025;
    const o = { x: z.px, y: z.py, f, s, L, flash: z.flash, walk: z.px * f / (28 * s), lean: 0.13 + Math.sin(z.t * 2.1 + z.id) * 0.05, bob: 0, head: Math.sin(z.t * 1.7 + z.id) * 0.13, jaw: 0.25 + 0.25 * Math.max(0, Math.sin(z.t * 1.3 + z.id * 2)), hands: null };
    // both arms out, or one of them dragging, or both hanging and swinging as it goes
    { const q = z.t * 2.4 + z.id, up = [[18.4 + Math.sin(q) * 1.6, -26 + Math.sin(z.t * 1.9) * 2.4], [17.4 + Math.cos(q) * 1.8, -21 + Math.cos(z.t * 1.6 + z.id) * 2.6]], sw = Math.sin(o.walk * TAU) * 4.4, low = [[5.4 + sw, -14 + Math.abs(sw) * 0.3], [9 - sw, -14.6 + Math.abs(sw) * 0.3]], m = z.id % 4; o.hands = m === 1 ? [low[0], up[1]] : m === 2 ? [up[0], low[1]] : m === 3 && k !== 'digger' ? low : up; if (m === 3) { o.lean += 0.08; o.head += 0.1; } }
    o.bob = -Math.abs(Math.sin(o.walk * TAU)) * 1.3 + 0.8; const still = [[4.4, 0], [-4.4, 0]];
    if (L.thin) { o.lean = 0.62; o.bob += 4.4; o.hx = -2; o.head = -0.5; o.hands = [[15 + Math.sin(z.t * 6) * 3, -9 + Math.cos(z.t * 6) * 3], [13 - Math.sin(z.t * 6) * 3, -7 - Math.cos(z.t * 6) * 3]]; o.step = 9; }
    if (L.big) { o.lean = 0.2; o.hands = [[13 + Math.sin(o.walk * TAU) * 4, -10], [12 - Math.sin(o.walk * TAU) * 4, -9]]; }
    const ty = a && a.type;
    if (ty === 'move' && a.kind === 'jump') { const u = a.t / a.dur; o.feet = u < 0.18 ? still : [[-3 - u * 4, -3 - u * 3], [5, -6]]; o.lean = L.thin ? 0.3 : 0.05; o.hands = [[9, -38], [13, -33]]; if (u < 0.18) o.bob += 4; }
    else if (ty === 'move' && a.kind === 'climb') { const q = Math.sin(z.t * 9); o.feet = [[5, -3 - q * 3], [4, -3 + q * 3]]; o.lean = 0.05; o.hands = [[9, -31 + q * 5], [9, -31 - q * 5]]; }
    else if (ty === 'move' && a.kind === 'fall') { o.feet = [[5, -4], [-5, -2]]; o.hands = [[12, -40], [-8, -38]]; o.jaw = 0.9; }
    else if (ty === 'air') { o.rot = z.spin; o.feet = [[7, -3], [-7, -2]]; o.hands = [[14, -30], [-12, -28]]; o.jaw = 1; o.y -= 0; }
    else if (ty === 'dig' || ty === 'chew') {
      const down = ty === 'dig' && a.ty > z.cy, up = ty === 'dig' && a.ty < z.cy, r = z.kind === 'digger' ? 15 : 9 + (z.id % 3), q = Math.sin(z.t * r), q2 = Math.sin(z.t * r + 2.6), y = down ? -3 : up ? -44 : -22;
      o.feet = still; o.lean = down ? 0.75 : up ? -0.1 : 0.22 + q * 0.05; o.hands = [[14 + q * 6, y + q * 6], [14 + q2 * 6, y + 2 + q2 * 6]]; o.head = down ? 0.2 : Math.sin(z.t * r * 0.5) * 0.16; o.jaw = 0.35 + 0.5 * Math.max(0, q2);
      if (L.big) { const h = Math.max(0, q); o.hands = [[14 + h * 5, -12 - h * 26], [12 + h * 5, -10 - h * 26]]; o.lean = 0.1 + (1 - h) * 0.24; }
    } else if (ty === 'wait') o.feet = still;
    if (k === 'bomber') { o.hands = [[12, -49], [-1, -49]]; o.lean = 0.02; const q = (z.fuse || 0) / 1.1; o.over = () => { ctx.scale(1, 1); pumpkin(5, -62 - q * 1, 11.4 + q * 2, q > 0 ? 0.5 + 0.5 * Math.sin(z.t * (18 + q * 30)) : 0, t); }; }
    if (k === 'spitter') { const q = ty === 'spit' ? a.t : 0; o.lean = -0.04; o.hands = [[10, -14], [8, -12]]; if (ty !== 'move') o.feet = still; if (q) { const u = clamp(q / 0.75, 0, 1); o.lean = q < 0.75 ? -0.28 * u : 0.3; o.head = q < 0.75 ? -0.5 * u : 0.24; o.jaw = q < 0.75 ? 0.4 * u : 1.3; o.s *= 1 + (q < 0.75 ? u * 0.07 : 0); o.hands = [[4, -11], [3, -9]]; } if (Math.random() < 0.03) FX.splash(z.px + f * 8, z.py - 26, 0.12, '#b8e04a'); }
    if (k === 'behemoth') {
      if (ty === 'dig') { const q = a.t < 0.85 ? easeOut(Math.min(1, a.t / 0.6)) : 1 - Math.min(1, (a.t - 0.85) / 0.08); o.feet = still; o.hands = [[14 - q * 10, -9 - q * 36], [13 - q * 12, -8 - q * 37]]; o.lean = 0.42 - q * 0.6; o.jaw = q; o.head = -0.1; }
      if (ty === 'throw') { const q = a.t; o.feet = still; const u = clamp(q / 0.6, 0, 1); o.hands = q < 0.9 ? [[-2, -10 - u * 35], [4, -10 - u * 35]] : [[17, -30], [16, -26]]; o.lean = q < 0.9 ? -0.2 * u : 0.36; o.jaw = q > 0.8 ? 1 : 0.3; if (q < 0.9 && q > 0.12) o.behind = () => { ctx.save(); ctx.translate(2, -48 - u * 3 + 30 * (1 - u)); ctx.scale(0.55, 0.55); ctx.rotate(1.5 + Math.sin(z.t * 12) * 0.2); ctx.translate(0, 18); const L2 = LOOK[(z.id + Math.floor(z.t / 9)) % 6]; puppetAt({ L: L2, walk: z.t * 2, lean: 0, head: 0.2, jaw: 0.8, hands: [[12, -30], [-9, -28]], flash: 0 }); ctx.restore(); }; }
    }
    if (z.stagger > 0 && ty !== 'air') { o.lean -= 0.34; o.head = -0.4; o.jaw = 0.9; o.hands = [[8, -30 + Math.sin(z.t * 30) * 2], [-8, -26]]; if (z.stagger > 0.4) { ctx.save(); for (let i = 0; i < 3; i++) { const q = t * 5 + i * 2.1; star(z.px + Math.cos(q) * 12, z.py - 46 * s + Math.sin(q) * 4, 3.4); } ctx.restore(); } }
    if (k === 'bucket' && z.arm > 0) { o.bare = BARE[(z.look || 0) % 6]; o.onHead = w => { show(AP.dead.part('bucket'), w); if (z.arm < z.max * 0.6) show(AP.dead.part('dent'), w); }; }
    if (k === 'digger') { const lx = z.px + f * 12, ly = z.py - 38; o.over = null; if (Lumen.lamp) Lumen.lamp(lx + f * 26, ly + 4, 70, '#ffeab0', 0.7); glowEye(lx, ly - 2, 13, '#fff0b8', 0.7); }
    o.x -= f * (z.rec || 0) * 0; o.lean += (z.rec || 0) * f * 0.6; o.x += (z.rec || 0) * 7;
    puppet(o);
  }
  function puppetAt(o) { const L = o.L; ctx.save(); const save = o; save.x = 0; save.y = 0; save.f = 1; save.s = 1; puppet(save); ctx.restore(); }

  /* ---------- crows ---------- */
  function bird(x, y, f, s, flap, flash, rot, open) {
    const w = flash > 0 ? 'w' : '', P = (n, v) => show(AP.dead.part(n), v), wing = (x, yy, a, v) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(a); ctx.scale(1, 0.5 + 0.5 * Math.abs(flap)); P('crowWing', v); ctx.restore(); }; ctx.save(); ctx.translate(x, y); ctx.scale(f * s, s); if (rot) ctx.rotate(rot * f);
    wing(-2, -4, flap > 0 ? flap * 0.5 + 0.35 : 3.14 + flap * 0.4, w || 'd'); P('crowBody', w); ctx.save(); ctx.translate(9, -5); ctx.rotate(open ? 0.5 : 0.05); P('crowHead', w); ctx.restore(); wing(1, -3, flap > 0 ? flap * 0.5 : 3.14 + flap * 0.5, w); ctx.restore();
  }

  /* ---------- Old Tusk ---------- */
  function tusk(z, t) {
    const w = z.flash > 0 ? 'w' : '', S = (n, v) => show(AP.dead.big('boar', n), v), run = z.st === 'charge', going = run || z.st === 'in' || z.st === 'back', daz = z.st === 'dazed', aim = z.st === 'aim', ph = z.px * 0.045 * z.face, bob = going ? Math.abs(Math.sin(ph * (run ? 1 : 1.6))) * (run ? 5 : 2) : 0;
    ctx.save(); ctx.translate(z.px, z.py); ctx.scale(z.face * 0.94, 0.94); const pitch = run ? Math.sin(ph * 2) * 0.07 : z.st === 'leap' ? -0.35 + z.s : daz ? 0.05 : aim ? 0.08 : 0; ctx.translate(0, -26 - bob); ctx.rotate(pitch); if (aim) ctx.translate(-4 - Math.sin(z.s * 20) * 0.8, 0);
    const lg = (x, k, v) => { const q = going ? Math.sin(ph * (run ? 2 : 3) + k * 1.7) * (run ? 0.85 : 0.45) : daz ? (k % 2 ? 0.3 : -0.3) : aim && k === 1 ? Math.sin(z.s * 14) * 0.6 - 0.2 : z.st === 'leap' ? (x > 0 ? -0.7 : 0.8) : 0; ctx.save(); ctx.translate(x, 3); ctx.rotate(q); S('leg', v); ctx.restore(); };
    lg(22, 0, w || 'd'); lg(-28, 2, w || 'd'); ctx.save(); ctx.scale(1, 1 + Math.sin(z.t * 3) * 0.012); S('body', w); ctx.restore(); lg(30, 1, w); lg(-36, 3, w);
    ctx.save(); ctx.translate(34, -14); ctx.rotate(run ? 0.34 : aim ? 0.42 : daz ? 0.5 + Math.sin(z.t * 4) * 0.12 : Math.sin(z.t * 2) * 0.05); S('head', w); if (aim && Math.random() < 0.3) FX.smoke(z.px + z.face * 74, z.py - 26, 1, 'rgba(240,240,255,0.5)', 5); ctx.restore();
    if (daz) { ctx.fillStyle = '#ffe08a'; for (let i = 0; i < 5; i++) { const q = t * 4 + i * 1.257; star(46 + Math.cos(q) * 24, -48 + Math.sin(q) * 7, 6); } }
    ctx.restore(); glowEye(z.px + z.face * 46, z.py - 40 - bob, 16, '#ff6a4a', run ? 0.8 : 0.45);
  }

  /* ---------- the Grave Worm ---------- */
  function worm(z, t) {
    const gy = ZFZ.groundY(z.px), x = z.px, w = z.flash > 0 ? 'w' : '';
    if (z.hid) { const s = z.st === 'warn' ? 1 + z.s * 0.5 : 0.9 + Math.sin(t * 9) * 0.05; ctx.save(); ctx.translate(x + (z.st === 'warn' ? Math.sin(t * 60) * 2 : 0), gy); ctx.scale(s, s); show(AP.dead.big('worm', 'mound')); ctx.restore(); return; }
    const u = z.st === 'out' ? easeOut(clamp(z.s / 0.34, 0, 1)) : z.st === 'sink' ? 1 - clamp(z.s / 0.55, 0, 1) : 1, H = 146 * u, bite = z.st === 'out' ? Math.max(0, 1 - Math.abs(z.s - 0.42) / 0.16) : 0; ctx.save(); ctx.beginPath(); ctx.rect(x - 130, gy - 300, 260, 302); ctx.clip();
    const at = q => { const k = q * q; return [x + Math.sin(t * 2.1 + q * 2.4) * 20 * k + bite * k * z.face * 34, gy + 18 - H * q * (1 - bite * 0.18 * q) - 0]; };
    for (let i = 0; i < 9; i++) { const q = i / 9.4, [a, b] = at(q), [a2, b2] = at(q + 0.05), k = 1.04 - q * 0.16 + Math.sin(t * 5 - i) * 0.03; ctx.save(); ctx.translate(a, b); ctx.rotate(Math.atan2(a2 - a, b - b2)); ctx.scale(k, k); show(AP.dead.big('worm', 'seg', i % 3), w); ctx.restore(); }
    const [a, b] = at(1); ctx.save(); ctx.translate(a, b); ctx.rotate(Math.sin(t * 2.1) * 0.16 + bite * z.face * 0.5); const m = 1 + bite * 0.2 + Math.sin(t * 6) * 0.03; ctx.scale(m, m); show(AP.dead.big('worm', 'maw'), w); ctx.restore(); ctx.restore();
    ctx.save(); ctx.translate(x, gy + 1); ctx.scale(1.05, 0.62); show(AP.dead.big('worm', 'mound')); ctx.restore();   // (the earth it has thrown up)
    glowEye(a, b - 8, 46, '#ff5a7a', 0.3);
  }

  /* ---------- the Crow Queen ---------- */
  function queen(z, t) {
    const w = z.flash > 0 ? 'w' : '', S = (n, v) => show(AP.dead.big('queen', n), v), sit = z.st === 'perch', fl = sit ? -0.15 + Math.sin(z.t * 2) * 0.04 : Math.sin(z.t * 6.5), y = z.py - 24 - (sit ? 6 : fl * 5), open = sit ? Math.max(0, Math.sin(z.s * 7)) : z.egg !== undefined && z.egg < 0.25 ? 0.8 : 0.1;
    ctx.save(); ctx.translate(z.px, y); ctx.scale(z.face, 1); ctx.rotate(sit ? -0.3 : 0.06);
    const wing = (x, yy, v, far) => { ctx.save(); ctx.translate(x, yy); if (sit) { ctx.rotate(-2.0 + (far ? 0.14 : 0)); ctx.scale(0.72, 0.72); } else { ctx.rotate((fl > 0 ? 0 : 3.14) + (far ? 0.4 : -0.35) + fl * 0.35 * (fl > 0 ? 1 : -1)); ctx.scale(fl > 0 ? 1 : -1, 0.35 + 0.65 * Math.abs(fl)); } S('wing', v); ctx.restore(); };
    wing(-2, -10, w || 'd', true); for (const x of [6, -6]) { ctx.save(); ctx.translate(x, 17); S('foot', x > 0 ? w || 'd' : w); ctx.restore(); } S('body', w);
    ctx.save(); ctx.translate(28, -14); ctx.rotate((sit ? 0.36 : 0) + Math.sin(z.t * 2.4) * 0.07); ctx.save(); ctx.translate(14, 5); ctx.rotate(open * 0.55); S('jaw', w); ctx.restore(); S('head', w); ctx.restore(); wing(-4, -6, w, false); ctx.restore();
    glowEye(z.px + z.face * 36, y - 20, 18, '#ff5a5a', 0.55); if (!sit && Math.random() < 0.05) FX.leaves(z.px, y, 1, ['#35304c', '#26223a']);
  }

  /* ---------- all of them ---------- */
  function draw(z, t) {
    if (z.kind === 'tusk') return tusk(z, t); if (z.kind === 'worm') return worm(z, t); if (z.kind === 'queen') return queen(z, t);
    if (z.kind === 'crow') { const dig = z.act && z.act.type; return bird(z.px, z.py - 8 + (z.rec || 0) * 0, z.face, 1.12, dig ? Math.sin(z.t * 26) * 0.7 : Math.sin(z.t * 13), z.flash, (z.rec || 0) * 0.6, dig && Math.sin(z.t * 14) > 0); }
    walker(z, t);
  }
  // those that fell: thrown back, loose, then dust
  function ghost(g, dt) {
    g.t += dt; const life = g.boss ? 2.6 : 1.9, half = 9;
    if (!g.rest) { g.vy += 1050 * dt; const nx = g.x + g.vx * dt; if (!ZFK.cellAt(Math.floor((nx + Math.sign(g.vx) * half) / T), Math.floor((g.y - 8) / T))) g.x = nx; else g.vx *= -0.3; g.y += g.vy * dt; g.rot += g.vr * dt; const r = Math.floor(g.y / T); if (g.vy > 0 && g.y < ZF.H && ZFK.cellAt(Math.floor(g.x / T), r)) { g.y = r * T; if (g.vy > 220) { FX.dust(g.x, g.y, 0, 5); g.vy *= -0.32; g.vx *= 0.5; g.vr *= 0.4; } else { g.rest = true; g.goal = (Math.round((g.rot - 1.57) / 3.1416) * 3.1416 + 1.57); } } }
    else { g.vx *= Math.exp(-dt * 8); g.rot += (g.goal - g.rot) * Math.min(1, dt * 12); }
    const u = clamp((g.t - life + 0.6) / 0.6, 0, 1); if (u > 0 && Math.random() < 0.5) FX.smoke(g.x + (Math.random() - 0.5) * 24, g.y - 8, 1, g.boss ? 'rgba(150,120,130,0.6)' : 'rgba(150,160,140,0.5)', 7);
    ctx.save(); ctx.globalAlpha = 1 - u; const L = KIND[g.kind] || LOOK[(g.look || 0) % 6], w = Math.sin(g.t * 14) * (g.rest ? 0.1 : 1), z = { kind: g.kind, px: g.x, py: g.y, face: g.face, t: g.t, id: g.id, look: g.look, flash: g.t < 0.07 ? 1 : 0, rec: 0 };
    if (g.kind === 'crow') bird(g.x, g.y - 6, g.face, 1.1, Math.sin(g.t * 20) * (g.rest ? 0.1 : 1), z.flash, g.rot * g.face, true);
    else if (g.kind === 'tusk' || g.kind === 'queen') { ctx.translate(g.x, g.y - 20); ctx.rotate(g.rest ? g.goal > 0 ? 3.14 : -3.14 : g.rot * 0.5); ctx.translate(-g.x, -g.y + 20); if (g.kind === 'tusk') tusk(Object.assign(z, { st: 'dazed', s: 0 }), g.t); else queen(Object.assign(z, { st: 'glide', s: 0 }), g.t); }
    else if (g.kind === 'worm') { worm(Object.assign(z, { st: 'sink', s: Math.min(0.54, g.t * 0.3), hid: false, px: g.x }), g.t * 4); }
    else { const s = g.kind === 'brute' ? 1.16 : g.kind === 'behemoth' ? 1.92 : 1.04, lift = g.rest ? 6 * s : 0; puppet({ x: g.x, y: g.y + lift + (g.rest ? (L.big ? 5 : 3) : 0) * s, f: g.face, s, L, rot: g.rot * g.face, flash: z.flash, walk: 0, lean: -0.1, head: g.rest ? 0.3 : w * 0.4, jaw: 0.8, hands: [[10 + w * 5, -30 - w * 6], [-10 - w * 4, -26 + w * 6]], feet: [[6 + w * 4, -2 + w * 2], [-6 - w * 3, -3]] }); }
    ctx.restore(); return g.t < life;
  }
  // every picture they are made of, for the painters
  function later() { for (const L of [...LOOK, ...Object.values(KIND)]) for (const n of ['head', 'jaw', 'chest', 'upper', 'fore', 'thigh', 'shin', 'shoe']) AP.dead.part(n, L); for (const L of BARE) AP.dead.part('head', L); for (const n of ['bucket', 'dent', 'crowBody', 'crowHead', 'crowWing']) AP.dead.part(n); for (const n of ['body', 'head', 'leg']) AP.dead.big('boar', n); for (const k of [0, 1, 2]) AP.dead.big('worm', 'seg', k); for (const n of ['maw', 'mound']) AP.dead.big('worm', n); for (const n of ['body', 'head', 'jaw', 'wing', 'foot']) AP.dead.big('queen', n); }
  return { draw, ghost, puppet, later, LOOK, KIND, bird, pumpkin, show, tone, solid, solidTri, line, dot, oval, tint, glowEye, INK, trace };
})();
