/* Pip & Bo - 13-4 Broomstick Race (rebuilt Dec 2026; versus, best of 5): five different broom races through one night.
   The brooms fly on by themselves. Climb and dive; a dive gives speed, a climb costs some. Fast or slow with left / right.
     Rings give a burst. A near miss ("Close!") gives a small one. Behind the other broom there is a slipstream.
     Potions hold one spell; the action casts it: comet (a huge burst), pumpkin (turns the other into a slow, heavy pumpkin),
     ghost (fly through everything), swap (change places; only for the one behind).
   Rounds: 1 Lantern Village (windmills, a bell in its tower), 2 Whispering Wood (hollow logs, owls, webs), 3 Castle Ruins
   (windows, bells, a gate that goes up and down), 4 Thunderhead (lightning, winds up and down), 5 The Witching Hour (the
   great clock and everything else, home to the giant pumpkin). A sudden death is the last stretch of the fifth.
   BROOM holds the rules and the courses (heights are given above the ground at 0), MODES.broom the race. The paintings:
   broom-art.js (BROOMart), the skies: broom-skies.js, houses, pumpkins, ghosts: SPOOK. Brain: js/cpu/levels/world13/. */
'use strict';

const BROOM = {
  G: 1170, r: 13, x0: 260, top: 330,                                     // the ground, a rider's size, the start, how far above the path the air is thin
  cruise: 305, fast: 352, slow: 185, vy0: 350, vyK: 0.33,                // speeds; how fast it climbs falls with speed
  ringIn: 33, ringOut: 50, ring: 88, maxBurst: 250, close: 26, tow: 1060,
  comet: 1.25, cometV: 340, ghost: 3, pump: 2.3, spin: 0.55, photo: 0.02,
  // how far a point is from a shape's edge (less than 0: inside), and the way out: [d, nx, ny]
  far(p, x, y) {
    if (p.k === 'c') { const dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy) || 1; return [l - p.r, dx / l, dy / l]; }
    if (p.k === 'l') { const ex = p.x1 - p.x0, ey = p.y1 - p.y0, u = clamp(((x - p.x0) * ex + (y - p.y0) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = x - p.x0 - ex * u, dy = y - p.y0 - ey * u, l = Math.hypot(dx, dy) || 1; return [l - p.r, dx / l, dy / l]; }
    let best = 1e9, bx = 0, by = 0, inside = false; const P = p.p, n = P.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [ax, ay] = P[j], [cx, cy] = P[i], ex = cx - ax, ey = cy - ay, u = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = x - ax - ex * u, dy = y - ay - ey * u, l = Math.hypot(dx, dy);
      if (l < best) { best = l; bx = dx; by = dy; } if ((cy > y) !== (ay > y) && x < (ax - cx) * (y - cy) / (ay - cy) + cx) inside = !inside;
    }
    const l = best || 1; return inside ? [-best, -bx / l, -by / l] : [best, bx / l, by / l];
  },
  // the nearest thing you can bump into at time t near x, y: { d, nx, ny, it }
  near(c, x, y, t, hard) {
    let b = null; for (const it of c.items) { if (it.x0 > x + 90) break; if (it.x1 < x - 90 || it.soft || (hard && it.soft)) continue; for (const p of it.shapes(t)) { const q = BROOM.far(p, x, y); if (!b || q[0] < b.d) b = { d: q[0], nx: q[1], ny: q[2], it }; } }
    return b;
  },
  hold: { comet: ['Comet', '#ffd35e'], pumpkin: ['Pumpkin', '#f0994a'], ghost: ['Ghost', '#dbe6dc'], swap: ['Swap', '#bcd68e'] },
  brew: ['#dc8a3c', '#93b068', '#b8705a', '#7fa8b4'],
};

/* ---------- the courses ---------- */
// a course is a list of things sorted by x: { x0, x1, shapes(t) -> [shape...], back(t), draw(t), top(t), soft }. c.deco: what one flies
// past, behind everything. c.lamps: [x, y, r, colour, how bright]. c.roof: how high above the path the leaves of the wood begin
function broomCourse(n) {
  const G = BROOM.G, C0 = BROOM_COURSES[n], c = { n, name: C0.name, hint: C0.hint, scene: C0.scene, len: C0.len, items: [], rings: [], pots: [], vents: [], bolts: [], lamps: [], deco: [], roof: C0.roof || 0, R: Brush.rng(n * 9 + 5) };
  const H = C0.path, step = 600; c.h = x => { const u = clamp(x / step, 0, H.length - 1.001), i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return H[i] + (H[i + 1] - H[i]) * s; }; c.path = x => G - c.h(x);
  const rid = Brush.ridge(n * 7 + 3, 4200, 0, 26, 5); c.f = x => G + rid(((x % 4200) + 4200) % 4200) * (C0.hills === undefined ? 1 : C0.hills);
  const art = BROOMart, add = o => { c.items.push(o); return o; }, deco = (x, w, draw) => c.deco.push({ x0: x - w, x1: x + w, draw }), box = (x0, y0, x1, y1) => ({ k: 'p', p: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] }), fix = L => () => L;
  const K = {
    c,
    ring: (x, h) => c.rings.push({ x, y: h === undefined ? c.path(x) : G - h, got: [0, 0], hit: 0 }),
    rings: (x, n2, dx, amp = 0, w = 1) => { for (let i = 0; i < n2; i++) K.ring(x + i * dx, c.h(x + i * dx) + Math.sin(i * w * 1.57) * amp); },
    pots: (x, ...hs) => hs.forEach(h => c.pots.push({ x, y: G - h, off: [0, 0], i: c.pots.length })),
    vent: (x, w, v) => c.vents.push({ x0: x, x1: x + w, v }),
    house(x, w, h, seed, o = {}) { const y = c.f(x) + 6, e = y - h * 0.54, l = (o.lean === undefined ? ((seed * 37) % 20 - 10) / 100 : o.lean) * w; const P = { k: 'p', p: [[x - w * 0.46, y + 40], [x - w * 0.5, e], [x - w * 0.6, e + h * 0.02], [x - w * 0.27 + l * 0.4, e - h * 0.11], [x + l, y - h], [x + w * 0.29 + l * 0.4, e - h * 0.11], [x + w * 0.6, e + h * 0.02], [x + w * 0.5, e], [x + w * 0.46, y + 40]] }; const cols = C0.town, it = add({ x0: x - w * 0.62, x1: x + w * 0.62, shapes: fix([P]), draw() { blitSprite(artSprite('brH' + n + '|' + seed + w + h, w * 1.6, h * 1.25, w * 0.8, h * 1.15, q => SPOOK.house(q, 0, 0, w, h, { seed, lean: l / w, wall: cols[0][seed % cols[0].length], roof: cols[1][seed % cols[1].length], jack: seed % 2, vane: seed % 3 === 0, chimney: 0, rim: null }), 1.24), x, y); } }); c.lamps.push([x, y - h * 0.3, w * 1.1, '#ffc070', 0.45]); return it; },
    // a wall of stone with openings: gaps [[low, high], ...]; o.gate: a gate that slides up and down in opening 0
    wall(x, w, top, gaps, o = {}) { const y = c.f(x) + 30, seg = []; let b = G - y; for (const [a, d] of gaps) { seg.push([b, a]); b = d; } seg.push([b, top]); const S = seg.map(([a, d]) => box(x - w / 2, G - d, x + w / 2, G - a)); const it = add({ x0: x - w / 2 - 8, x1: x + w / 2 + 8, shapes: fix(S), back(t) { gaps.forEach(([a, d]) => { blitSprite(artSprite('brW0|' + n + w + '|' + (d - a), w + 60, d - a + 40, w / 2 + 30, d - a + 20, q => art.opening(q, w, d - a, C0), 1.2), x, G - a); SPOOK.flame(ctx, x, G - a - (d - a) * 0.4 - 15, 15, t); }); }, draw() { seg.forEach(([a, d], i) => blitSprite(artSprite('brW|' + n + w + '|' + Math.round(d - a) + '|' + (i === seg.length - 1), w + 40, d - a + 60, w / 2 + 20, d - a + 50, q => art.wall(q, w, d - a, i === seg.length - 1, i, C0), 1.2), x, G - a)); } }); for (const [a, d] of gaps) c.lamps.push([x, G - a - (d - a) * 0.4 - 20, 120, '#ffc070', 0.55]); if (o.gate !== undefined) K.gate(x, gaps[0], o.gate); return it; },
    gate(x, [a, d], ph) { const h = d - a, at = t => { const u = 0.5 - 0.5 * Math.cos((t + ph) * 1.15); return clamp((u - 0.12) / 0.6, 0, 1); }; add({ x0: x - 14, x1: x + 14, moves: true, shapes(t) { const k = at(t), y0 = G - d, y1 = y0 + h * (0.08 + 0.84 * (1 - k)); return [box(x - 7, y0, x + 7, y1)]; }, draw(t) { const k = at(t), y1 = G - d + h * (0.08 + 0.84 * (1 - k)); ctx.save(); ctx.beginPath(); ctx.rect(x - 40, G - d, 80, h); ctx.clip(); blitSprite(artSprite('brGate' + Math.round(h), 40, h + 20, 20, h + 10, q => art.gate(q, h), 1.2), x, y1); ctx.restore(); } }); },
    // a tower with a bell swinging in its open top
    belfry(x, w, h0, h1, top, L, amp, om, ph = 0) {
      const y = c.f(x) + 20; add({ x0: x - w * 0.62, x1: x + w * 0.62, shapes: fix([box(x - w / 2, G - h0, x + w / 2, y + 20), { k: 'p', p: [[x - w * 0.6, G - h1], [x, G - top], [x + w * 0.6, G - h1]] }]), back() { blitSprite(artSprite('brB0|' + n + w + (h1 - h0), w * 1.4, h1 - h0 + 30, w * 0.7, h1 - h0 + 15, q => art.belfryBack(q, w, h1 - h0, C0), 1.2), x, G - h0); }, draw() { blitSprite(artSprite('brB1|' + n + w + Math.round(h0 - G + y), w * 1.4, h0 - G + y + 60, w * 0.7, h0 - G + y + 30, q => art.belfryLow(q, w, h0 - G + y, C0), 1.2), x, y); blitSprite(artSprite('brB2|' + n + w + (top - h1), w * 1.5, top - h1 + 70, w * 0.75, top - h1 + 50, q => art.belfryTop(q, w, top - h1, C0), 1.2), x, G - h1); } });
      K.bell(x, h1 - 10, L, amp, om, ph, 30, true); c.lamps.push([x, G - h0 + 60, 130, '#ffc070', 0.4]);
    },
    // (home: it hangs in a tower already. If not, it gets an arch of its own)
    bell(x, h, L, amp, om, ph, s, home) { if (!home) { const y = c.f(x) + 14, l = Math.round(h - G + y); deco(x, 170, () => blitSprite(artSprite('brArc' + n + '|' + l, 300, l + 50, 150, l + 40, q => art.arcade(q, 220, l, C0, 2), 1.2), x, y)); } const a = t => Math.sin(t * om + ph) * amp; add({ x0: x - L - s, x1: x + L + s, moves: true, bell: true, shapes(t) { const q = a(t); return [{ k: 'c', x: x + Math.sin(q) * (L + s * 0.5), y: G - h + Math.cos(q) * (L + s * 0.5), r: s * 0.6 }]; }, draw(t) { ctx.save(); ctx.translate(x, G - h); ctx.rotate(-a(t)); blitSprite(artSprite('brBell' + s + '|' + L, s * 2.2, L + s * 2.1, s * 1.1, 10, z => art.bellOn(z, L, s), 1.3), 0, 0); ctx.restore(); } }); },
    // turning arms: a windmill's sails, the hands of the clock
    arms(x, h, L, num, om, ph, kind) { const y = G - h; add({ x0: x - L - 8, x1: x + L + 8, moves: true, shapes(t) { const o = [{ k: 'c', x, y, r: 20 }]; for (let i = 0; i < num; i++) { const a = t * om + ph + i / num * 6.2832, l = kind === 'clock' ? (i ? L * 0.7 : L) : L; o.push({ k: 'l', x0: x + Math.cos(a) * 20, y0: y + Math.sin(a) * 20, x1: x + Math.cos(a) * l, y1: y + Math.sin(a) * l, r: kind === 'clock' ? 9 : 13 }); } return o; }, draw(t) { for (let i = 0; i < num; i++) { const l = kind === 'clock' ? (i ? L * 0.7 : L) : L; ctx.save(); ctx.translate(x, y); ctx.rotate(t * om + ph + i / num * 6.2832); blitSprite(artSprite('brArm' + kind + Math.round(l), l + 30, 74, 14, 37, q => art[kind === 'clock' ? 'hand' : 'sail'](q, l), 1.2), 0, 0); ctx.restore(); } blitSprite(artSprite('brHub' + kind, 60, 60, 30, 30, q => art.hub(q, kind === 'clock'), 1.3), x, y); } }); },
    mill(x, h, om, seed, L = 150) { const y = c.f(x) + 10, hh = h - G + y; add({ x0: x - 52, x1: x + 52, shapes: fix([{ k: 'p', p: [[x - 48, y + 20], [x - 30, G - h + 6], [x, G - h - 26], [x + 30, G - h + 6], [x + 48, y + 20]] }]), draw() { blitSprite(artSprite('brMill' + n + Math.round(hh), 150, hh + 76, 75, hh + 58, q => art.mill(q, hh, seed, C0), 1.2), x, y); } }); K.arms(x, h + 4, L, 4, om, seed, 'sail'); c.lamps.push([x, G - h * 0.6, 130, '#ffc070', 0.45]); },
    clock(x, h) { const y = c.f(x) + 10; c.deco.push({ x0: x - 260, x1: x + 260, draw() { blitSprite(artSprite('brClock' + Math.round(h), 520, h - G + y + 390, 260, h - G + y + 374, q => art.clock(q, h - G + y, C0), 1), x, y); } }); K.arms(x, h, 178, 2, 0.62, -1.1, 'clock'); c.lamps.push([x, G - h, 300, '#ffe0a0', 0.6]); },
    // a trunk standing up from the ground to height h, or hanging down from the leaves to it
    stump(x, w, h, seed) { const y = c.f(x) + 20, l = h - G + y; add({ x0: x - w * 0.7, x1: x + w * 0.7, shapes: fix([{ k: 'p', p: [[x - w * 0.62, y], [x - w * 0.42, G - h + 14], [x - w * 0.2, G - h], [x + w * 0.25, G - h + 4], [x + w * 0.42, G - h + 18], [x + w * 0.62, y]] }]), draw() { blitSprite(artSprite('brS' + n + seed + w + Math.round(l), w * 3.7, l + 60, w * 1.85, l + 26, q => art.stump(q, w, l, seed, C0), 1.2), x, y); } }); },
    bough(x, w, h, seed) { const y0 = c.path(x) - 520, l = G - h - y0; add({ x0: x - w * 0.7, x1: x + w * 0.7, shapes: fix([{ k: 'p', p: [[x - w * 0.5, y0], [x + w * 0.5, y0], [x + w * 0.3, G - h - 10], [x, G - h], [x - w * 0.34, G - h - 14]] }]), draw() { const y1 = c.path(x) - 440, k = Math.round(l - 80); blitSprite(artSprite('brD' + n + seed + w + k, w * 2.9, k + 60, w * 1.45, 34, q => art.bough(q, w, k, seed, C0), 1.2), x, y1); } }); },
    // a hollow log in the forks of two trees
    log(x, L, h) {
      const y = G - h, w = 60, legs = [0.2, 0.78].map(u => { const X = x + L * u, g = c.f(X) + 8; return [X, g, Math.round(g - y - w - 26)]; }), leg = front => legs.forEach(([X, g, l]) => blitSprite(artSprite('brLg' + front + l, 170, l + 290, 85, l + 270, q => art.crutch(q, l, C0, front), 1.2), X, g));
      add({ x0: x, x1: x + L, shapes: fix([{ k: 'l', x0: x + 14, y0: y - w - 12, x1: x + L - 14, y1: y - w - 12, r: 14 }, { k: 'l', x0: x + 14, y0: y + w + 12, x1: x + L - 14, y1: y + w + 12, r: 14 }]), back() { leg(false); blitSprite(artSprite('brL0' + L, L + 40, 230, 20, 115, q => art.logIn(q, L, w, C0), 1.2), x, y); }, draw() { blitSprite(artSprite('brL1' + L, L + 60, 310, 30, 150, q => art.logOut(q, L, w, C0), 1.2), x, y); leg(true); } }); for (let i = 0; i < 3; i++) c.lamps.push([x + L * (0.2 + i * 0.3), y + w - 6, 130, '#ffdc9c', 0.7]);
    },
    // a web in the fork of a dead tree
    web(x, h, r) { const y = c.f(x) + 10, l = Math.round(h - G + y); deco(x, r * 1.9, () => blitSprite(artSprite('brWt' + l + '|' + r, r * 3.6, l + r * 1.6, r * 1.8, l + r * 1.4, q => art.webTree(q, l, r, C0), 1.2), x, y)); add({ x0: x - r, x1: x + r, soft: 'web', x, y: G - h, r, torn: 0, shapes: fix([{ k: 'c', x, y: G - h, r }]), draw() { ctx.save(); ctx.globalAlpha = clamp(1 - this.torn * 2, 0, 1); ctx.translate(x, G - h); ctx.scale(1 + this.torn, 1 + this.torn); blitSprite(artSprite('brWeb' + r, r * 2.4, r * 2.4, r * 1.2, r * 1.2, q => art.web(q, r), 1.3), 0, 0); ctx.restore(); } }); },
    // a string of lanterns between two posts: it tugs at you, that is all
    string(x0, x1, h, sag = 60) {
      const y = G - h, at = u => [x0 + (x1 - x0) * u, y + sag * 4 * u * (1 - u)], m = Math.round((x1 - x0) / 74); for (let i = 1; i < m; i++) { const [X, Y] = at(i / m); c.lamps.push([X, Y + 20, 90, '#ffc470', 0.5]); }
      c.deco.push({ x0, x1, draw(t) {
        for (const X of [x0, x1]) { const g = c.f(X) + 6, l = Math.round(g - y + 14); blitSprite(artSprite('brPo' + l, 40, l + 30, 20, l + 16, q => art.lampPost(q, l), 1.2), X, g); } ctx.lineCap = 'round'; for (const [w, col] of [[4, GBHart.D], [2, '#a08a62']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 20; i++) ctx.lineTo(...at(i / 20)); ctx.stroke(); }
        for (let i = 1; i < m; i++) { const [X, Y] = at(i / m); ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(t * 1.7 + i) * 0.12); blitSprite(artSprite('brLan' + i % 3 + i % 5, 44, 60, 22, 6, q => art.hanging(q, i % 3, i % 5), 1.3), 0, 0); ctx.restore(); }
      } });
    },
    // things that move about: 'bat', 'owl', 'ghost', 'jack' (a pumpkin head on a spring in a box)
    flier(kind, x, h, ax, ay, om, ph, s) { const px = t => x + Math.sin(t * om * (kind === 'bat' ? 1 : 0.5) + ph) * ax, py = t => kind === 'jack' ? G - h + Math.cos(t * om + ph) * ay : G - h + Math.sin(t * om + ph * 1.7) * ay; add({ x0: x - ax - s, x1: x + ax + s, moves: true, kind, shapes(t) { return [{ k: 'c', x: px(t), y: py(t), r: s * 0.62 }]; }, hitT: 0,
      back(t) { if (kind !== 'jack') return; const g = c.f(x) + 6, Y = py(t) + s * 0.9, y1 = g - 62, m = 13, d = (y1 - Y) / m, at = i => x + Math.sin(t * 9 + i * 0.6) * (this.hitT > 0 ? 6 : 1.2); blitSprite(artSprite('brJb', 130, 130, 62, 116, q => art.jackBox(q), 1.3), x, g);
        // (one turn of the spring, stretched to the next one)
        for (const front of [0, 1]) for (let i = 0; i < m; i++) { ctx.save(); ctx.transform(1, 0, (at(i + 1) - at(i)) / 24, d / 24, at(i), Y + d * i); blitSprite(artSprite('brCo' + front, 50, 44, 25, 10, q => art.coil(q, front), 1.6), 0, 0); ctx.restore(); } },
      draw(t) {
        const X = px(t), Y = py(t) - (this.hitT > 0 && kind !== 'jack' ? Math.sin(this.hitT * 3) * 60 : 0); if (kind === 'bat') SPOOK.patch.bat(X, Y, s, t + ph); else if (kind === 'ghost') { SPOOK.manor.ghost(X, Y, s * 1.35, t + ph, { mood: 'boo', look: -1 }); Lumen.lamp(X, Y, 110, '#e0e8dc', 0.45); } else if (kind === 'owl') { const f = Math.floor((t * 1.1 + ph) * 8 % 8 + 8) % 8; blitSprite(artSprite('brOwl' + s + f, s * 4.4, s * 3.6, s * 2.2, s * 2, q => art.owl(q, s, f), 1.3), X, Y); }
        else { const f = Math.round(ph) % 5; ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(t * 2 + ph) * 0.14); blitSprite(artSprite('brFj' + s + f, s * 3, s * 3.2, s * 1.5, s * 1.6, q => art.jack(q, s, f), 1.3), 0, 0); ctx.restore(); Lumen.lamp(X, Y, 120, '#ffc060', 0.6); }
      } }); },
    bats(x, h, m, dx = 74) { for (let i = 0; i < m; i++) K.flier('bat', x + i * dx, h + (i % 3 - 1) * 46, 26, 40, 2.1 + i % 3 * 0.3, i * 1.9, 21); },
    cloud(x, h, w, seed) { add({ x0: x - w * 0.55, x1: x + w * 0.55, soft: 'cloud', shapes: fix([{ k: 'l', x0: x - w * 0.3, y0: G - h, x1: x + w * 0.3, y1: G - h, r: w * 0.16 }]), top(t) { ctx.globalAlpha = 0.94; blitSprite(artSprite('brC' + seed % 3 + w, w * 1.3, w * 0.9, w * 0.65, w * 0.62, q => { q.scale(1, 1.25); Brush.cloud(q, 0, w * 0.17, w, { lite: '#b4a89c', mid: '#625a58', dark: '#2a272c' }, 4 + seed % 3); }, 1), x + Math.sin(t * 0.4 + seed) * 10, G - h); ctx.globalAlpha = 1; } }); },
    bolt: (x, h0, h1, ph, per = 3.1) => c.bolts.push({ x, y0: G - h1, y1: G - h0, ph, per, seed: x }),
    tree(x, s, seed) { c.deco.push({ x0: x - s * 0.7, x1: x + s * 0.7, draw() { blitSprite(artSprite('brT' + n + seed + s, s * 1.5, s * 1.2, s * 0.75, s * 1.14, q => SPOOK.tree(q, 0, 0, s, seed, { col: C0.tree[0], leaf: C0.tree[1], face: seed % 4 === 0 ? 2 : 0 }), 1.2), x, c.f(x) + 6); } }); },
  };
  C0.build(K); if (C0.land) { const y = c.f(c.len) + 16, h = Math.round(Math.max(30, y - c.path(c.len) - 176)); deco(c.len, 480, () => blitSprite(artSprite('brKn' + n + '|' + h, 920, h + 200, 460, h + 130, q => art.knoll(q, h), 1), c.len, y)); }
  // what a hoop hangs on: a rope, if there is something solid a little above it, or else two bats carry it
  for (const g of c.rings) { for (let d = 58; d < 170 && g.rope === undefined; d += 4) for (const it of c.items) if (!it.moves && !it.soft && it.x0 < g.x && it.x1 > g.x && it.shapes(0).some(p => BROOM.far(p, g.x, g.y - d)[0] < 0)) { g.rope = g.y - d + 2; break; } }
  c.items.sort((a, b) => a.x0 - b.x0); c.rings.sort((a, b) => a.x - b.x); c.pots.sort((a, b) => a.x - b.x); return c;
}
const BROOM_COURSES = [null,
  { name: 'Lantern Village', hint: 'Dive for speed, grab rings and potions', scene: 'spooktown', len: 9000,
    town: [['#c2a07a', '#b08a68', '#cfb48c', '#a8927c'], ['#6e4c3e', '#585452', '#7c523f', '#4f5048']], stone: '#8f857a', tree: ['#54443a', '#b0682e'],
    land: { base: 'forest', col: '#6a563f', col2: '#4e3f31', deep: '#1d1613', grass: '#98803e', grass2: '#5c5030', flowers: ['#e0a45a', '#e8cc90'] }, look: { day: 0.96, dayCol: '#ffeed8', sunCol: '#ffdca8', sun: [740, 120], rays: 0.14, haze: 0.05, hazeCol: '#d0945e', shadowTint: '#2a2026', rim: 0.7, vignette: 0.3 },
    path: [330, 350, 400, 380, 300, 260, 420, 540, 440, 300, 380, 520, 430, 330, 360, 420, 300, 238, 238], build(K) {
      K.tree(420, 250, 4); K.house(780, 150, 250, 1); K.rings(700, 3, 190, 18); K.house(1130, 130, 320, 2); K.house(1390, 190, 240, 5); K.pots(1500, 330, 440); K.house(1760, 150, 330, 7); K.ring(1880, 420); K.tree(2010, 210, 3);
      K.belfry(2380, 120, 250, 430, 640, 60, 0.95, 1.9); K.ring(2380, 330); K.house(2700, 170, 220, 9); K.house(2920, 130, 250, 3); K.rings(2660, 2, 200, 0); K.mill(3520, 340, 0.62, 2); K.ring(3400, 520); K.ring(3640, 250); K.pots(3860, 340, 450, 560);
      K.house(3900, 150, 290, 11); K.house(4120, 160, 350, 4); K.string(4330, 4960, 470); K.rings(4430, 3, 180, 0); K.house(4680, 180, 230, 6); K.bats(5160, 330, 5); K.house(5320, 140, 210, 8); K.tree(5640, 230, 6);
      K.belfry(5900, 130, 300, 490, 720, 66, 1, -1.7, 1); K.ring(5900, 390); K.house(6220, 170, 340, 10); K.pots(6420, 440, 560); K.mill(6880, 400, -0.8, 1, 164); K.ring(6760, 610); K.ring(6990, 270); K.house(7280, 160, 300, 12); K.house(7480, 130, 230, 13); K.rings(7240, 3, 180, 34);
      K.string(7700, 8300, 520, 50); K.jacks = 0; K.house(7900, 150, 250, 14); K.house(8120, 190, 300, 15); K.pots(8250, 330, 420); K.bats(8420, 400, 4); } },
  { name: 'Whispering Wood', hint: 'Fly through the logs. Webs hold you back', scene: 'spookwood', len: 9000, hills: 1.3, roof: 356,
    town: [['#8a7a60'], ['#4e4a3e']], stone: '#7c7c6a', tree: ['#40382e', null], bark: ['#5e4a39', '#74803f'],
    land: { base: 'forest', col: '#54503a', col2: '#3e3a2b', deep: '#15150f', grass: '#76863e', grass2: '#414c28', flowers: ['#e6dcb0', '#c89a5a'] }, look: { day: 0.92, dayCol: '#fafae4', sunCol: '#f4f0c8', sun: [700, 150], rays: 0.3, haze: 0.07, hazeCol: '#8c966a', shadowTint: '#1a2018', rim: 0.8, mist: 0.25, mistCol: '#c4cca0', mistY: 400, vignette: 0.46 },
    path: [330, 340, 380, 420, 300, 300, 420, 500, 380, 280, 300, 440, 540, 420, 320, 380, 300, 238, 238], build(K) {
      K.ring(700); K.stump(960, 70, 280, 1); K.bough(1180, 60, 470, 2); K.ring(1080, 380); K.stump(1420, 80, 340, 3); K.pots(1440, 470); K.bough(1680, 66, 440, 4); K.ring(1700, 350); K.flier('owl', 1960, 400, 30, 70, 1.5, 0, 26); K.web(2190, 400, 52); K.stump(2200, 64, 270, 5);
      K.log(2480, 460, 300); K.rings(2600, 3, 120, 0); K.bough(3120, 70, 400, 6); K.stump(3330, 76, 250, 7); K.pots(3360, 330, 440); K.stump(3620, 90, 390, 8); K.bough(3640, 64, 590, 9); K.ring(3630, 490); K.flier('owl', 3930, 500, 40, 80, 1.7, 1, 26); K.web(4180, 560, 48); K.stump(4210, 72, 420, 10); K.web(4400, 420, 50);
      K.bough(4660, 80, 420, 11); K.ring(4660, 320); K.log(4980, 560, 270); K.rings(5100, 4, 120, 0); K.pots(5760, 270, 380); K.bough(5900, 60, 390, 12); K.stump(6120, 74, 290, 13); K.ring(6130, 400); K.bough(6370, 70, 560, 14); K.stump(6560, 90, 400, 15); K.flier('owl', 6820, 540, 50, 90, 1.8, 2, 28); K.ring(6980, 560); K.stump(7180, 80, 460, 16); K.bough(7200, 66, 660, 17); K.web(7420, 520, 54); K.pots(7560, 380, 500);
      K.bough(7760, 76, 440, 18); K.ring(7780, 340); K.stump(8020, 70, 250, 19); K.flier('owl', 8240, 400, 40, 90, 1.9, 0.6, 26); K.rings(8380, 2, 170, 20); } },
  { name: 'Castle Ruins', hint: 'Pick a window, mind the gates and bells', scene: 'spookcastle', len: 9200, hills: 0.6,
    town: [['#98917f'], ['#4e565a']], stone: '#8c8a82', tree: ['#403c38', null],
    land: { base: 'forest', col: '#5b5a50', col2: '#44443d', deep: '#171819', grass: '#74814f', grass2: '#434e34', flowers: ['#ece6d0', '#c8b48a'] }, look: { day: 0.94, dayCol: '#f4f4ec', sunCol: '#f6f2de', sun: [240, 120], rays: 0.22, haze: 0.06, hazeCol: '#93a0a2', shadowTint: '#1a2029', rim: 0.8, mist: 0.18, mistCol: '#c8cec4', mistY: 420, vignette: 0.42 },
    path: [330, 340, 360, 420, 480, 380, 300, 360, 500, 560, 420, 320, 400, 520, 440, 380, 300, 238, 238], build(K) {
      K.ring(680); K.wall(1000, 60, 520, [[270, 430]]); K.ring(1000, 350); K.pots(1250, 340, 450); K.wall(1560, 64, 640, [[180, 300], [410, 520]]); K.ring(1560, 240); K.ring(1560, 465); K.bell(1960, 640, 120, 1, 1.7, 0, 34); K.ring(2080, 440);
      K.wall(2420, 70, 660, [[380, 560]], { gate: 0 }); K.ring(2300, 470); K.flier('ghost', 2760, 430, 40, 80, 1.5, 0, 26); K.pots(2920, 330, 440); K.wall(3260, 60, 560, [[210, 380]]); K.wall(3480, 60, 640, [[270, 430]]); K.rings(3260, 2, 220, 0); K.bell(3840, 570, 110, 1.05, -1.9, 1, 34); K.bell(4060, 570, 110, 1.05, 1.9, 0, 34); K.pots(4200, 300);
      K.wall(4560, 70, 760, [[300, 420], [540, 680]], { gate: 1.4 }); K.ring(4560, 610); K.flier('ghost', 4880, 560, 50, 90, 1.7, 1, 26); K.wall(5220, 60, 780, [[500, 670]]); K.ring(5220, 585); K.pots(5460, 440, 560); K.wall(5780, 74, 700, [[330, 510]], { gate: 2.4 }); K.ring(5660, 420); K.belfry(6260, 140, 210, 420, 690, 70, 1, 1.8); K.ring(6260, 310);
      K.flier('ghost', 6580, 380, 60, 70, 1.6, 2, 26); K.pots(6720, 340, 460); K.wall(7060, 60, 620, [[230, 350], [430, 560]]); K.ring(7060, 495); K.bell(7360, 680, 130, 1, 2, 0.6, 36); K.wall(7680, 70, 760, [[430, 610]], { gate: 0.6 }); K.ring(7560, 520); K.pots(7880, 420, 520); K.wall(8160, 60, 620, [[300, 460]]); K.wall(8330, 60, 660, [[330, 490]]); K.rings(8160, 2, 170, 0); K.bats(8520, 400, 3); } },
  { name: 'Thunderhead', hint: 'A crackle is lightning! Ride the winds', scene: 'spookstorm', len: 9200, hills: 0, storm: true,
    town: [['#8a8478'], ['#4a4a4c']], stone: '#807c78', tree: ['#3a3634', null],
    land: null, look: { day: 0.86, dayCol: '#fff0e0', sunCol: '#ffcf7a', sun: [480, 520], rays: 0, haze: 0.06, hazeCol: '#c88e60', shadowTint: '#16141a', rim: 0.9, vignette: 0.46 },
    path: [330, 360, 460, 560, 420, 340, 480, 640, 700, 560, 420, 360, 500, 620, 500, 420, 300, 238, 238], build(K) {
      K.ring(700); K.cloud(960, 250, 260, 1); K.cloud(1200, 560, 300, 2); K.rings(1100, 3, 150, 0); K.bolt(1620, 120, 640, 0); K.pots(1800, 470, 590); K.vent(1980, 260, -170); K.ring(2230, 640); K.cloud(2100, 330, 280, 3); K.bolt(2480, 200, 760, 1.2); K.bolt(2660, 200, 700, 1.9); K.ring(2760, 390);
      K.vent(2940, 280, 170); K.cloud(3060, 620, 320, 4); K.rings(3150, 2, 170, 0); K.bats(3420, 420, 5); K.pots(3860, 420, 540); K.bolt(4040, 200, 800, 0.4, 2.7); K.vent(4180, 300, -200); K.cloud(4300, 420, 280, 5); K.rings(4460, 3, 160, 24); K.bolt(4960, 380, 960, 0, 2.7); K.bolt(5120, 380, 960, 0.9, 2.7); K.bolt(5280, 380, 960, 1.8, 2.7); K.pots(5420, 560, 680);
      K.vent(5560, 320, 200); K.cloud(5700, 700, 340, 6); K.ring(5820, 460); K.flier('bat', 6060, 420, 40, 90, 1.8, 0, 26); K.flier('bat', 6180, 380, 40, 90, 1.8, 2, 26); K.rings(6320, 2, 180, 0); K.cloud(6660, 300, 300, 7); K.bolt(6820, 200, 760, 0.6); K.vent(7000, 280, -180); K.pots(7240, 500, 620); K.ring(7420, 640); K.bolt(7600, 300, 860, 1.4, 2.6); K.bolt(7780, 300, 860, 0.2, 2.6);
      K.vent(7950, 280, 180); K.cloud(8080, 600, 300, 8); K.rings(8280, 3, 150, 0); K.bats(8480, 330, 3); } },
  { name: 'The Witching Hour', hint: 'Midnight! Home to the giant pumpkin', scene: 'spookmoon', len: 9800,
    town: [['#b09c7c', '#98907e', '#a8926e', '#8c8678'], ['#4c4e52', '#64483c', '#424c50', '#5a4c40']], stone: '#8a8278', tree: ['#463c34', '#a85e2e'],
    land: { base: 'forest', col: '#5c5040', col2: '#443b31', deep: '#191514', grass: '#94803f', grass2: '#544c2e', flowers: ['#ecd49a', '#dca45a'] }, look: { day: 0.94, dayCol: '#fff4e0', sunCol: '#ffecc0', sun: [560, 235], rays: 0.24, haze: 0.05, hazeCol: '#c0a67c', shadowTint: '#1c202a', rim: 0.9, vignette: 0.4 },
    path: [620, 640, 560, 400, 300, 380, 520, 560, 420, 340, 460, 560, 420, 300, 360, 460, 420, 300, 238, 238], build(K) {
      K.rings(680, 4, 170, 0); K.bats(1160, 640, 4); K.house(1500, 160, 330, 1); K.pots(1700, 440, 550); K.house(1800, 190, 260, 5); K.vent(1980, 220, 160); K.belfry(2380, 130, 210, 400, 640, 66, 1, 1.9); K.ring(2380, 300); K.flier('jack', 2720, 300, 0, 130, 2, 0, 24); K.house(2900, 150, 200, 7); K.flier('jack', 3060, 330, 0, 130, 2, 2, 24); K.ring(2890, 420);
      K.clock(3700, 480); K.pots(3420, 420, 560); K.ring(3700, 760); K.ring(3860, 300); K.wall(4260, 66, 700, [[270, 400], [500, 640]], { gate: 0.5 }); K.ring(4260, 570); K.bats(4520, 440, 4); K.house(4960, 170, 280, 9); K.mill(5380, 330, 0.85, 3, 156); K.ring(5260, 520); K.ring(5500, 240); K.pots(5700, 380, 500); K.flier('ghost', 5900, 480, 50, 90, 1.7, 0, 26);
      K.belfry(6300, 130, 330, 520, 760, 64, 1.05, -2.1, 0.5); K.ring(6300, 420); K.string(6560, 7060, 560); K.house(6700, 160, 330, 11); K.house(6920, 140, 260, 12); K.rings(6800, 2, 180, 0); K.pots(7240, 420, 530); K.flier('jack', 7460, 330, 0, 140, 2.1, 0, 26); K.flier('jack', 7620, 330, 0, 140, 2.1, 1.6, 26); K.flier('jack', 7780, 330, 0, 140, 2.1, 3.2, 26); K.ring(7960, 300);
      K.mill(8240, 360, -0.95, 1, 160); K.ring(8120, 560); K.pots(8480, 340, 450); K.bats(8640, 420, 4); K.house(8900, 170, 280, 15); K.rings(8960, 4, 150, 0); } },
];

/* ---------- the level ---------- */
(() => {
  const LV = LEVELS.find(l => l.name === 'Broomstick Race');
  for (const k of ['map', 'signs', 'switches', 'legend', 'tip']) delete LV[k];
  Object.assign(LV, Land.make(380, 46, m => { m.put(8, 26, '1'); m.put(8, 28, '2'); }), {
    big: true, ownStep: true, match: { bestOf: 5 }, act: { label: 'cast', padGlyph: 'a' },
    cam: { zoom: 1.04, min: 0.66, look: 150, pad: [230, 150], y: 0.4, leash: false },
    scenes: BROOM_COURSES.slice(1).map(c => c.scene),
    theme: { scene: 'spooktown', terrain: 'forest', skyTop: '#202c38', skyBot: '#f0c280', sun: 'rgba(0,0,0,0)', look: BROOM_COURSES[1].look },
    switches: {}, signs: [], tip: 'Dive for speed, fly through the rings, grab a potion and cast it. First into the giant pumpkin wins!',
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> fly up, down <kbd>A</kbd><kbd>D</kbd> slower, faster <kbd>F</kbd> cast the spell', bo: '<kbd>↑</kbd><kbd>↓</kbd> fly up, down <kbd>←</kbd><kbd>→</kbd> slower, faster <kbd>/</kbd> cast the spell', pad: 'stick: fly, <span data-glyph="a"></span> or' },
  });
})();

// on a controller the stick climbs, so its A button casts (on keys and touch, up is up)
function broomPadJump(id) { try { const pd = padFor(padSlots(), id), s = pd && Pads.prev[pd.ix]; return !!(s && s.jump); } catch (e) { return false; } }

MODES.broom = {
  setup(st) { Object.assign(st, { stat: { rings: [0, 0], close: [0, 0], casts: [0, 0], bonks: [0, 0], best: [null, null], closest: null }, c: null, R: [], t: 0, words: [], zap: 0 }); SPOOK.flash = 0; },
  rider: (i, c) => ({ id: i, x: BROOM.x0, y: c.path(BROOM.x0) + (i ? 46 : -46), v: 0, vy: 0, base: BROOM.cruise, burst: 0, spin: 0, inv: 0, spell: null, held: 0, comet: 0, ghost: 0, pump: 0, draft: 0, drafted: false, stuck: 0, tow: 0, chain: 0, near: new Map(), kx: 0, tilt: 0, fin: null, web: 0, cloud: 0, puffT: 0, cheer: 0, look: 0, dx: 0, dy: 0 }),
  resetRound(n, info) {
    const st = G.mst, k = info.suddenDeath ? 5 : (this.testCourse || Math.min(5, n)); st.k = k; st.c = broomCourse(k); st.sd = info.suddenDeath; const c = st.c, from = st.sd ? 6400 : 0; st.R = [0, 1].map(i => this.rider(i, c)); st.R.forEach((r, i) => { r.x += from; r.y = c.path(r.x) + (i ? 46 : -46); });
    Object.assign(st, { t: 0, t0: 0, gone: false, bolts: [], swap: null, words: [], over: false, slow: 0, zap: 0, cele: 0 }); G.slow = 1; SPOOK.flash = 0; C.scene = c.scene; Lumen.look({ mist: 0, ...BROOM_COURSES[k].look });
    st.land = BROOM_COURSES[k].land ? this.ground(k, c) : null;
    this.put(st); Cam.reset();
  },
  roundLines() { const st = G.mst; return st.c ? st.sd ? ['Photo Finish', 'One last stretch decides it'] : [st.c.name, st.c.hint] : null; },
  ground(k, c) { return Slope.make({ f: c.f, look: BROOM_COURSES[k].land, id: 'broom' + k, depth: 300, deco: (q, x, y, h) => this.deco(q, x, y, h, k) }); },
  deco(c, x, y, h, k) { const A = BROOM_COURSES[k]; if (h % 9 === 0) SPOOK.pumpkin(c, x, y - 5, 7 + h % 5, { face: h % 5, seed: h % 11 }); else if (h % 9 === 1) SPOOK.stone(c, x, y + 1, 22 + h % 12, h % 4, { col: A.stone }); else if (h % 9 === 2) Brush.fern(c, x, y + 1, 15 + h % 9, { leaf: A.land.grass }, h % 7); else if (k === 2 && h % 9 === 3) Brush.mushroom(c, x, y + 1, 15 + h % 10, { cap: '#b0683a' }, h % 5); },
  put(st) { st.R.forEach((r, i) => { const p = G.players[i]; Object.assign(p, { x: r.x - PW / 2, y: r.y - PH / 2, vx: r.v, vy: r.vy, grounded: true, alive: true, face: 1, stun: 0 }); }); },
  go() { const st = G.mst; st.t0 = st.t; st.gone = true; Sfx.play('broomWhoosh'); st.R.forEach(r => { r.burst = 70; for (let i = 0; i < 10; i++) FX.smoke(r.x - 40, r.y + 6, 1, 'rgba(255,255,255,0.7)', 8); }); },

  /* ---------- flying ---------- */
  word(r, str, col, size = 19) { if (r.w && r.w.life > 0.1) r.w.life = 0.1; r.w = fxAdd({ kind: 'word', str, x: r.x + 20, y: r.y - 34, vx: r.v * 0.75, vy: -40, life: 0.8, col, size, grav: 30, drag: 1 }); },
  step(dt) { this.tick(G.mst, dt, true); },
  tick(st, dt, live) {
    const c = st.c, R = st.R; st.t += dt; SPOOK.flash = Math.max(0, SPOOK.flash - dt * 3); for (const it of c.items) { if (it.hitT > 0) it.hitT -= dt; if (it.torn) it.torn += dt; } for (const g of c.rings) g.hit = Math.max(0, g.hit - dt * 2); for (const q of c.pots) for (const i of [0, 1]) q.off[i] = Math.max(0, q.off[i] - dt);
    for (const r of G.tickN & 1 ? [R[1], R[0]] : R) {
      const p = G.players[r.id], i = p.input, up = i.up || (i.jump && !broomPadJump(r.id)), on = live && r.fin === null && r.spin <= 0; if (live && (p.pendingAct || (p.pendingJump && broomPadJump(r.id)))) this.cast(st, r); p.pendingAct = p.pendingJump = false;
      this.fly(st, r, on ? (i.down ? 1 : 0) - (up ? 1 : 0) : 0, on ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, dt, live); if (r.fin === null) { this.pick(st, r, live); if (live) this.danger(st, r); }
    }
    this.pair(st, dt, live); this.magic(st, dt); this.finish(st, dt, live); this.put(st);
  },
  fly(st, r, dy, dx, dt, live) {
    const B = BROOM, c = st.c, o = st.R[1 - r.id]; r.x0 = r.x; for (const k of ['inv', 'comet', 'pump', 'web', 'tow', 'cheer']) r[k] = Math.max(0, r[k] - dt); if (r.spin > 0) { r.spin -= dt; if (r.spin <= 0) r.look = 0; } if (r.spell) r.held += dt; r.dy = dy;
    if (r.ghost > 0) { r.ghost -= dt; if (r.ghost <= 0) { const q = B.near(c, r.x, r.y, st.t); if (q && q.d < B.r) r.ghost = 0.05; else Sfx.play('broomPop', r.id); } }
    if (r.fin !== null) { const tx = c.len + (r.id ? 66 : -30), ty = c.path(c.len) + 62 + Math.sin(st.t * 3 + r.id * 2) * 7; r.x += (tx - r.x) * Math.min(1, dt * 3.4); r.y += (ty - r.y) * Math.min(1, dt * 3.4); r.v = r.vy = 0; r.tilt *= 0.95; return; }
    // forward: lean, dive, bursts, the slipstream
    const want = dx > 0 ? B.fast : dx < 0 ? B.slow : B.cruise, gap = o.x - r.x, beh = gap > 60 && gap < 430 && Math.abs(o.y - r.y) < 42 && r.fin === null && live;
    r.base += clamp(want - r.base, -430 * dt, 330 * dt); r.burst *= Math.exp(-0.95 * dt); if (r.burst < 1) r.burst = 0; r.draft = clamp(r.draft + (beh ? 1.6 : -2.6) * dt, 0, 1); if (r.draft > 0.7 && !r.drafted) { r.drafted = true; this.word(r, 'Slipstream!', '#e6ecdc', 17); Sfx.play('broomTail', r.id); } if (r.draft <= 0) r.drafted = false;
    let v = r.base + r.burst + r.draft * 78 + clamp(r.vy, -200, 330) * 0.24 + (r.comet > 0 ? B.cometV * Math.min(1, r.comet * 4) : 0) + (live ? clamp((gap - 480) * 0.09, 0, 46) : 0);
    if (r.pump > 0) v *= 0.62; if (r.web > 0) v *= 0.5; if (r.cloud > 0) v *= 0.7; if (r.spin > 0) v *= 0.42; r.v = v; r.kx *= Math.exp(-7 * dt); r.cloud = Math.max(0, r.cloud - dt * 4);
    const vm = clamp(B.vy0 - B.vyK * (Math.min(v, 520) - 200), 190, B.vy0) * (r.pump > 0 ? 0.62 : 1), ty = dy * vm + (r.pump > 0 ? 70 : 0); r.vy += clamp(ty - r.vy, -1700 * dt, 1700 * dt);
    let wind = 0; for (const q of c.vents) if (r.x > q.x0 && r.x < q.x1) wind = q.v * Math.min(1, (r.x - q.x0) / 60, (q.x1 - r.x) / 60); r.wind = wind; r.x += (v + r.kx) * dt; r.y += (r.vy + wind) * dt;
    // the air is thin up there; the ground bounces
    const hi = c.path(r.x) - B.top, lo = c.f(r.x) - B.r - (c.n === 4 ? 40 : 4); if (r.y < hi) { r.y += (hi - r.y) * Math.min(1, dt * 9); r.vy = Math.max(r.vy, 0); }
    if (r.y > lo) { r.y = lo; if (r.vy > 60) { r.vy = -210; r.base *= 0.9; Sfx.play('broomBoing', r.id); FX.dust(r.x, r.y + 14, -1, 5); } else r.vy = Math.min(r.vy, 0); }
    // things to bump into
    for (const it of c.items) if (it.soft && it.x0 < r.x && it.x1 > r.x && r.ghost <= 0) { const d = Math.min(...it.shapes(st.t).map(p => B.far(p, r.x, r.y)[0])); if (it.soft === 'web' && d < 2 && !it.torn && r.comet <= 0) { it.torn = 0.01; r.web = 0.7; r.burst = 0; this.word(r, 'Rrrip!', '#efeadc', 18); Sfx.play('broomWeb', r.id); FX.shards(r.x, r.y, 14, ['#ffffff', '#d8d2c0']); } else if (it.soft === 'cloud' && d < 4 && r.comet <= 0) r.cloud = 1; }
    if (r.ghost <= 0) this.solid(st, r, dt, live);
    r.tilt += (clamp((r.vy + wind) / 560, -0.5, 0.5) - r.tilt) * Math.min(1, dt * 9); if (r.spin > 0) r.look += dt * 15;
    if ((r.puffT -= dt) <= 0) { r.puffT = r.comet > 0 ? 0.014 : 0.045; const g = r.comet > 0; fxAdd({ kind: g ? 'spark' : 'soft', x: r.x - 52, y: r.y + 8 + (Math.random() - 0.5) * 10, vx: -30, vy: (Math.random() - 0.5) * 40, life: g ? 0.5 : 0.42, col: g ? (Math.random() < 0.5 ? '#ffd35e' : '#fff4c8') : r.ghost > 0 ? 'rgba(222,230,214,0.5)' : r.draft > 0.5 ? 'rgba(230,238,222,0.7)' : rgbaOf(hexOf(PCOL[r.id]), 0.55), size: g ? 3.4 : 5, grow: g ? 0 : -6, grav: 0 }); }
  },
  solid(st, r, dt, live) {
    const B = BROOM, c = st.c; let block = false;
    for (const it of c.items) {
      if (it.x0 > r.x + 60) break; if (it.soft) continue;
      if (r.x > it.x1 + 16) { const d = r.near.get(it); if (d !== undefined) { r.near.delete(it); if (d < B.close && live && !r.spin) { r.burst = Math.min(B.maxBurst, r.burst + 38); st.stat.close[r.id]++; this.word(r, 'Close!', '#fff3b4', 18); Sfx.play('broomNear', r.id); FX.sparks(r.x, r.y, 7, '#fff3b4', Math.PI, 0.6, 200); } } continue; }
      if (it.x1 < r.x - 60 || it.hitT > 0) continue;
      for (const p of it.shapes(st.t)) {
        const [d, nx, ny] = B.far(p, r.x, r.y); if (d - B.r < 40 && r.near.get(it) !== -1) r.near.set(it, Math.min(r.near.has(it) ? r.near.get(it) : 99, d - B.r));
        if (d >= B.r) continue;
        if (it.moves && r.comet > 0) { it.hitT = 1; this.word(r, 'Wham!', '#ffd35e', 22); Sfx.play('broomBonk', r.id); FX.hit(r.x + 14, r.y, { k: 0.8, dir: 0 }); continue; }
        r.near.set(it, -1); r.x += nx * (B.r - d); r.y += ny * (B.r - d); const front = nx < -0.55; if (front) block = true;
        if (r.inv > 0 || !live) continue; const flyer = it.kind; r.inv = 0.5;
        if (front || it.moves) { r.spin = r.comet > 0 ? 0 : B.spin; r.burst = 0; r.base = Math.min(r.base, B.slow); r.kx = nx * (it.moves ? 170 : 130); r.vy = ny * 200 || (Math.random() < 0.5 ? -120 : 120); st.stat.bonks[r.id]++; r.chain = 0; if (flyer) it.hitT = 0.9; this.word(r, flyer === 'bat' ? 'Squeak!' : flyer === 'owl' ? 'Hoo!' : flyer === 'ghost' ? 'Boo!' : it.bell ? 'DONG!' : 'Bonk!', '#ffffff', it.bell ? 26 : 21); Sfx.play(it.bell ? 'broomBell' : flyer === 'bat' ? 'broomSqueak' : 'broomBonk', r.id); FX.hit(r.x - nx * 10, r.y - ny * 10, { k: 0.8, dir: Math.atan2(ny, nx) }); rumble(r.id, 0.4, 0.6, 140); }
        else { r.vy = ny * 170; r.base *= 0.93; Sfx.play('broomClink', r.id); FX.sparks(r.x - nx * 10, r.y - ny * 10, 5, '#ffd9a0', Math.PI, 0.7, 160); }
      }
    }
    // stuck against something: a moment as a ghost, and on
    r.stuck = block ? r.stuck + dt : Math.max(0, r.stuck - dt * 0.5); if (r.stuck > 0.75) { r.stuck = 0; r.ghost = 0.8; this.word(r, 'Poof!', '#e2ead8', 20); Sfx.play('broomGhost', r.id); FX.smoke(r.x, r.y, 10, 'rgba(226,230,212,0.8)', 12); }
  },
  pick(st, r, live) {
    const B = BROOM, c = st.c;
    for (const g of c.rings) { if (g.x <= r.x0) continue; if (g.x > r.x) break; if (g.got[r.id]) continue; const d = Math.abs(r.y - g.y); if (d < B.ringIn) { g.got[r.id] = 1; g.hit = 1; r.chain++; r.burst = Math.min(B.maxBurst, r.burst + B.ring + Math.min(4, r.chain - 1) * 9); if (live) st.stat.rings[r.id]++; Sfx.play('broomRing', r.id); if (r.chain > 2) this.word(r, r.chain + ' in a row!', '#ffe08a', 17); FX.ring(g.x, g.y, 58, '#ffe08a', 5, 0.35); FX.sparks(g.x, g.y, 12, r.id ? '#a6cbff' : '#ffbe8a', 0, 1.6, 240); } else if (d < B.ringOut) { g.got[r.id] = 1; r.chain = 0; r.base = Math.max(B.slow, r.base - 40); Sfx.play('broomClink', r.id); } else r.chain = 0; }
    if (!live) return;
    for (const q of c.pots) { if (q.x > r.x + 60) break; if (r.spell || q.off[r.id] > 0 || Math.hypot(q.x - r.x, q.y + Math.sin(st.t * 2.2 + q.i) * 7 - r.y) > 34) continue; q.off[0] = Math.max(q.off[0], r.id ? 1.1 : 99); q.off[1] = Math.max(q.off[1], r.id ? 99 : 1.1); r.spell = this.brew(st, r); r.held = 0; const [n, col] = B.hold[r.spell]; if (cpuSolo() && cpuOn(r.id)) this.word(r, n + '!', col, 20);   // (a person's own spell is on their button)
      Sfx.play('broomStar', r.id); FX.sparks(q.x, q.y, 14, col, null, 1, 200); }
  },
  // which spell: the one behind gets the strong ones
  brew(st, r) { const g = st.R[1 - r.id].x - r.x, L = g > 380 ? ['swap', 'comet', 'pumpkin', 'comet'] : g > 40 ? ['pumpkin', 'comet', 'ghost', 'pumpkin'] : ['ghost', 'pumpkin', 'comet', 'ghost']; return L[Math.floor(Math.random() * L.length)]; },
  cast(st, r) {
    if (!r.spell || r.fin !== null || r.spin > 0) { if (!r.spell) Sfx.play('broomNope', r.id); return; } const B = BROOM, o = st.R[1 - r.id], k = r.spell; if ((k === 'swap' && (o.x - r.x < 90 || st.swap || o.fin !== null)) || (k === 'pumpkin' && o.fin !== null)) { Sfx.play('broomNope', r.id); return; }
    r.spell = null; st.stat.casts[r.id]++; const [, col] = B.hold[k]; FX.ring(r.x, r.y, 46, col, 6, 0.3); rumble(r.id, 0.3, 0.5, 140);
    if (k === 'comet') { r.comet = B.comet; r.pump = 0; Sfx.play('broomZoom', r.id); this.word(r, 'WHOOSH!', col, 25); Cam.punch(0.05); FX.flash(r.x, r.y, 60, '#ffe9a0', 0.12); }
    else if (k === 'ghost') { r.ghost = B.ghost; r.pump = 0; Sfx.play('broomGhost', r.id); FX.smoke(r.x, r.y, 12, 'rgba(226,230,212,0.8)', 12); }
    else if (k === 'pumpkin') { st.bolts.push({ to: o.id, x: r.x + 24, y: r.y, t: 0 }); Sfx.play('broomCast', r.id); }
    else { st.swap = { t: 0, a: r, b: o }; Sfx.play('broomSwap', r.id); }
  },
  magic(st, dt) {
    for (const b of st.bolts) { const r = st.R[b.to], dx = r.x - b.x, dy = r.y - b.y, d = Math.hypot(dx, dy) || 1, v = 620 + b.t * 700; b.t += dt; b.x += dx / d * Math.min(d, v * dt) + 0; b.y += dy / d * Math.min(d, v * dt); if (Math.random() < dt * 70) fxAdd({ kind: 'spark', x: b.x, y: b.y, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, life: 0.4, col: Math.random() < 0.5 ? '#b8cc6a' : '#f0994a', size: 3, grav: 40 });
      if (d < 16) { b.off = true; if (r.ghost > 0 || r.fin !== null) { this.word(r, 'Missed!', '#e2ead8', 18); continue; } r.pump = BROOM.pump; r.comet = 0; r.burst = 0; r.chain = 0; this.word(r, 'Pumpkin!', '#f0994a', 25); Sfx.play('broomPoof', r.id); FX.smoke(r.x, r.y, 16, 'rgba(255,190,110,0.85)', 14); FX.hit(r.x, r.y, { k: 0.9, col: '#ffb04a' }); rumble(r.id, 0.5, 0.7, 200); } }
    st.bolts = st.bolts.filter(b => !b.off && b.t < 4);
    const s = st.swap; if (s) { s.t += dt; if (s.t >= 0.55) { const { a, b } = s; st.swap = null; if (b.fin === null && a.fin === null) { [a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y]; for (const r of [a, b]) { r.x0 = r.x; r.ghost = Math.max(r.ghost, 0.7); r.spin = 0; r.near.clear(); FX.ring(r.x, r.y, 70, '#bcd68e', 7, 0.4); FX.smoke(r.x, r.y, 12, 'rgba(200,220,150,0.8)', 12); } this.word(a, 'Swapped!', '#bcd68e', 24); Sfx.play('broomPop', a.id); hitStop(0.06); } } }
  },
  // lightning: 0.9 s of crackle, then the strike
  danger(st, r) { for (const b of st.c.bolts) { const u = (st.t + b.ph) % b.per; if (u < 0.95 || u > 1.17 || Math.abs(r.x - b.x) > 27 || r.y < b.y0 - 10 || r.y > b.y1 || r.inv > 0 || r.ghost > 0) continue; r.inv = 1.2; r.spin = 0.7; r.burst = 0; r.base = BROOM.slow; r.spell = null; r.chain = 0; st.stat.bonks[r.id]++; this.word(r, 'ZAP!', '#fff6a0', 28); Sfx.play('broomZap', r.id); FX.hit(r.x, r.y, { k: 1.2, col: '#fff6c0' }); rumble(r.id, 0.7, 0.8, 220); } },
  pair(st, dt, live) {
    const [A, B2] = st.R; if (A.fin !== null || B2.fin !== null) return; const dx = B2.x - A.x, dy = B2.y - A.y, d = Math.hypot(dx, dy); if (d < 30 && A.ghost <= 0 && B2.ghost <= 0) { const n = Math.abs(dy) < 6 ? (G.tickN & 1 ? 1 : -1) : Math.sign(dy), push = (30 - d) / 2; A.y -= n * push; B2.y += n * push; if (live && !(st.bumpT > st.t)) { st.bumpT = st.t + 0.4; const hard = [A, B2].map(r => (r.comet > 0 ? 330 : 170) + Math.abs(r.vy) * 0.3); A.vy = -n * hard[1]; B2.vy = n * hard[0]; Sfx.play('broomBonk'); FX.sparks((A.x + B2.x) / 2, (A.y + B2.y) / 2, 8, '#fff3b4', null, 1, 180); } }
    // the last one is never left out of the picture: a friendly ghost tows it along
    const [f, l] = A.x > B2.x ? [A, B2] : [B2, A]; if (f.x - l.x > BROOM.tow) { const x = f.x - BROOM.tow; if (l.tow <= 0 && live) { this.word(l, 'Boo tow!', '#e2ead8', 18); l.ghost = Math.max(l.ghost, 0.5); } l.tow = 0.5; if (l.ghost < 0.2) l.ghost = 0.2; l.x += Math.min(x - l.x, 900 * dt); }
  },
  finish(st, dt, live) {
    const c = st.c, R = st.R, lead = Math.max(R[0].x, R[1].x); for (const r of R) if (r.fin === null && r.x >= c.len) { r.fin = st.t - (r.x - c.len) / Math.max(1, r.v); r.ghost = r.pump = r.spin = 0; r.cheer = 9; const tm = r.fin - st.t0; if (!st.sd && (st.stat.best[r.id] === null || tm < st.stat.best[r.id])) st.stat.best[r.id] = tm; Sfx.play('broomGate', r.id); Cam.punch(0.08); fxShake(0.3); FX.flash(c.len, r.y, 150, '#fff2c0', 0.2); confetti(c.len, r.y); if (st.first === undefined || st.over !== r.id) st.over = st.over === false ? r.id : st.over; }
    // a close finish goes by slowly
    if (live && !G.manual && !reduceMotion) { const gap = Math.abs(R[0].x - R[1].x), near = c.len - lead < 330 && c.len - lead > 0 && gap < 130; G.slow = near ? 0.4 : 1; }
    if (!live) { st.cele += dt; if (Math.random() < dt * 5) this.firework(c.len + (Math.random() - 0.5) * 760, c.path(c.len) - 250 - Math.random() * 190); return; }
    const [a, b] = R; if (a.fin === null && b.fin === null) return; if (st.wait === undefined || st.wait === null) st.wait = 0.04; st.wait -= dt; if (st.wait > 0 && (a.fin === null || b.fin === null)) return; st.wait = null; G.slow = 1;
    if (a.fin !== null && b.fin !== null && Math.abs(a.fin - b.fin) <= BROOM.photo) { matchRoundEnd(-1, 'A dead heat!'); return; } const w = a.fin !== null && (b.fin === null || a.fin < b.fin) ? 0 : 1, l = R[1 - w], m = l.fin !== null ? l.fin - R[w].fin : (c.len - l.x) / Math.max(200, l.v); if (!st.stat.closest || m < st.stat.closest.m) st.stat.closest = { w, m }; matchRoundEnd(w, m < 0.3 ? 'By a broom bristle!' : m < 1.2 ? 'By ' + m.toFixed(1) + ' seconds!' : 'Home first by ' + m.toFixed(1) + ' seconds!');
  },
  firework(x, y) { const col = ['#ffb04a', '#c8dc94', '#a8c4d8', '#e8806a', '#ffe08a'][Math.floor(Math.random() * 5)]; FX.flash(x, y, 50, col, 0.14); FX.sparks(x, y, 26, col, null, 1, 300); FX.sparks(x, y, 10, '#ffffff', null, 1, 170); Sfx.play('broomFire'); },
  idle(dt) { const st = G.mst, m = G.match; if (!st.c) return; if (m.phase === 'end') { this.tick(st, dt, false); return; } st.t += dt; for (const r of st.R) { r.vy = 0; r.y = st.c.path(r.x) + (r.id ? 46 : -46) + Math.sin(st.t * 3 + r.id * 2) * 5; } this.put(st); },
  tiebreak() { const s = G.mst.stat.rings; return s[0] === s[1] ? -1 : { winner: s[0] > s[1] ? 0 : 1, reason: 'Most rings this match!' }; },
  stats() { const s = G.mst.stat, f = t => (t === null ? '–' : t.toFixed(1)); const o = [{ label: 'Rings', values: s.rings.slice() }, { label: 'Close calls', values: s.close.slice() }, { label: 'Spells cast', values: s.casts.slice() }, { label: 'Best round', values: [f(s.best[0]), f(s.best[1])] }]; if (s.closest) o.push('Closest finish: ' + NAMES[s.closest.w] + ' by ' + s.closest.m.toFixed(1) + ' s.'); return o; },

  /* ---------- drawing ---------- */
  sp: (k, w, h, ox, oy, f, q) => artSprite('br' + k, w, h, ox, oy, f, q || 1.24),
  vis(L, V, fn) { for (const it of L) if (it.x1 > V.x - 60 && it.x0 < V.x + V.w + 60) fn(it); },
  back() {
    const st = G.mst, c = st.c, V = Cam.view(); if (!c) return; if (!st.land) this.cloudSea(st, V, 0); this.vis(c.deco, V, it => it.draw(st.t)); if (st.land) st.land.draw();
    for (const q of c.vents) if (q.x1 > V.x && q.x0 < V.x + V.w) this.wind(st, q, V);
    this.vis(c.items, V, it => it.back && it.back(st.t)); if (V.x + V.w > c.len - 400) { const y = c.path(c.len); blitSprite(this.sp('home0', 380, 280, 190, 140, q => BROOMart.home(q, -1), 1), c.len, y); Lumen.lamp(c.len, y, 480, '#ffcf80', 0.7); }
  },
  draw() {
    const st = G.mst, c = st.c, V = Cam.view(), t = st.t; if (!c) return; this.vis(c.items, V, it => it.draw && it.draw(t)); if (c.roof) this.leaves(c, V); for (const [x, y, r, col, k] of c.lamps) if (x > V.x - r && x < V.x + V.w + r) Lumen.lamp(x, y, r, col, k);
    for (const g of c.rings) if (g.x > V.x - 60 && g.x < V.x + V.w + 60) this.ring(st, g, -1); for (const q of c.pots) if (q.x > V.x - 60 && q.x < V.x + V.w + 60) this.potion(st, q);
    if (V.x < BROOM.x0 + 300 && !(st.gone && st.t - st.t0 > 6)) this.startLine(st); if (st.swap) this.swapBeam(st);
    for (const r of G.tickN && st.R[0].y > st.R[1].y ? [st.R[1], st.R[0]] : st.R) this.riderDraw(st, r); for (const p of G.players) p.alive = false;   // (they sit on their brooms: painted above)
  },
  pictures() { // the background painters (js/painters.js) fly over all five courses once and write down what is to be seen there
    const st = G.mst, was = { ...st }, scene = C.scene, cam = [Cam.x, Cam.y, Cam.z], M = SPOOK.manor; if (!st.R.length || !Painters.on) return; M.reels(); for (let i = 0; i < 16; i++) M.ghost(0, 0, 30, (i % 8 + 0.5) / 7.4, { look: i < 8 ? 1 : -1 }); for (let t = 0; t < 1; t += 0.05) SPOOK.patch.bat(0, 0, 14, t);
    for (let k = 1; k <= 5; k++) { const c = st.c = broomCourse(k), w = W / Cam.cfg.min, h = H / Cam.cfg.min; st.k = k; C.scene = c.scene; Backdrop.draw(c.scene); Backdrop.soon(); st.land = BROOM_COURSES[k].land ? this.ground(k, c) : null; st.R = [0, 1].map(i => this.rider(i, c)); if (k < 5) for (const r of st.R) r[k === 1 ? 'pump' : k === 2 ? 'tow' : 'comet'] = 1; const spells = Object.keys(BROOM.hold);
      for (let x = 0; x < c.len + 500; x += w * 0.8) { Cam.z = Cam.cfg.min; Cam.x = x; Cam.y = clamp(c.path(x + w / 2) - h / 2, -900, 1e5); for (const r of st.R) { r.x = x + 300; r.y = Cam.y + 200 + r.id * 60; r.spell = spells[(Math.floor(x / w) + r.id) % 4]; } for (const f of ['back', 'draw', 'drawTop']) { ctx.save(); this[f](); ctx.restore(); } } }
    Object.assign(st, was); C.scene = scene; [Cam.x, Cam.y, Cam.z] = cam;
  },
  drawTop() {
    for (const p of G.players) p.alive = true; const st = G.mst, c = st.c, V = Cam.view(), t = st.t; if (!c) return; for (const g of c.rings) if (g.x > V.x - 60 && g.x < V.x + V.w + 60) this.ring(st, g, 1); this.vis(c.items, V, it => it.top && it.top(t));
    for (const b of c.bolts) if (b.x > V.x - 160 && b.x < V.x + V.w + 160) this.bolt(st, b); if (V.x + V.w > c.len - 500) blitSprite(this.sp('home1', 720, 700, 360, 430, q => BROOMart.home(q, 1), 1), c.len, c.path(c.len)); if (!st.land) this.cloudSea(st, V, 1);
    for (const b of st.bolts) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(t * 9); blitSprite(this.sp('hex', 44, 44, 22, 22, q => SPOOK.pumpkin(q, 0, 0, 12, { face: 2, green: 1 }), 1.3), 0, 0); ctx.restore(); Lumen.lamp(b.x, b.y, 150, '#b8cc6a', 0.9); }
    if (st.over !== false && st.over !== undefined && G.match && G.match.phase === 'live') return;
  },
  ring(st, g, part) {
    const k = 1 + g.hit * 0.25, all = g.got[0] && g.got[1], a = all ? 0.35 : 1, t = st.t, y = g.y + (g.rope === undefined ? Math.sin(t * 2.6 + g.x) * 2.5 : 0); ctx.save(); ctx.globalAlpha = a;
    if (part < 0) { // two bats carry it, or it hangs on a rope
      ctx.lineCap = 'round'; const cord = (x0, y0, x1, y1) => { for (const [w, col] of [[3, GBHart.D], [1.4, '#b89c68']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } };
      if (g.rope !== undefined) cord(g.x, g.rope, g.x, y - 56); else for (const e of [-1, 1]) { const X = g.x + e * 21 + Math.sin(t * 3 + e + g.x) * 2, Y = y - 88 - (e > 0 ? 7 : 0) + Math.sin(t * 5 + e * 2) * 2; cord(g.x, y - 56, X, Y + 6); SPOOK.patch.bat(X, Y, 14, t + g.x * 0.01 + e * 0.13, e); }
    }
    ctx.translate(g.x, y); ctx.scale(k, k); blitSprite(this.sp('ring' + part + st.k, 60, 136, 30, 70, q => BROOMart.ring(q, part, ['', '#f0a040', '#d8c878', '#c8ccb8', '#f0d078', '#f0b860'][st.k]), 1.3), 0, 0); ctx.restore(); if (part > 0 && !all) Lumen.lamp(g.x, y, 120, '#ffcf80', 0.5);
  },
  potion(st, q) { const off = q.off[0] > 0 && q.off[1] > 0, y = q.y + Math.sin(st.t * 2.2 + q.i) * 7; if (off) return; const col = BROOM.brew[q.i % 4]; ctx.save(); ctx.globalAlpha = q.off[0] > 0 || q.off[1] > 0 ? 0.45 : 1; ctx.translate(q.x, y); ctx.rotate(Math.sin(st.t * 1.6 + q.i) * 0.07); blitSprite(this.sp('pot' + q.i % 4, 72, 124, 36, 94, c => BROOMart.potion(c, col), 1.4), 0, 0); ctx.restore(); Lumen.lamp(q.x, y - 40, 130, '#ffd48c', 0.7); if (Math.random() < 0.05) fxAdd({ kind: 'bub', x: q.x + (Math.random() - 0.5) * 14, y: y - 14, vx: 0, vy: -20, life: 0.5, col, size: 2.2, grav: -20 }); },
  spellIcon(k, x, y, s) { const [, col] = BROOM.hold[k], t = G.clock; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(16,18,26,0.78)'; circle(0, 0, 14); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke(); if (k === 'pumpkin') blitSprite(this.sp('icP', 26, 28, 13, 15, c => SPOOK.pumpkin(c, 0, 1, 8, { face: 2 }), 1.6), 0, 0); else if (k === 'ghost') SPOOK.manor.ghost(0, 2, 13, t, {}); else if (k === 'comet') { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t, q = i % 2 ? 3.6 : 8.6; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; for (const e of [0, 3.1416]) { ctx.beginPath(); ctx.arc(0, 0, 7, e + t * 2, e + t * 2 + 2.2); ctx.stroke(); } } ctx.restore(); },
  riderDraw(st, r) {
    const t = st.t, p = G.players[r.id], gone = r.fin !== null, win = r.cheer > 0 && !st.over === false && st.over === r.id; ctx.save(); ctx.globalAlpha = r.ghost > 0 ? 0.5 + Math.sin(t * 20) * 0.1 : r.inv > 0 && r.spin <= 0 && Math.sin(t * 40) > 0 ? 0.6 : 1; ctx.translate(r.x, r.y + Math.sin(t * 5 + r.id * 2) * 2);
    // speed: the comet's fire, the slipstream's lines
    if (r.comet > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(30, 0, -190, 0); g.addColorStop(0, 'rgba(255,240,180,0.85)'); g.addColorStop(0.3, 'rgba(255,170,60,0.55)'); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(34, 0); ctx.quadraticCurveTo(20, -32, -30, -24); ctx.lineTo(-190 - Math.random() * 30, 0); ctx.lineTo(-30, 26); ctx.quadraticCurveTo(20, 34, 34, 0); ctx.fill(); ctx.restore(); }
    if (r.draft > 0.2) { ctx.strokeStyle = 'rgba(236,242,228,' + r.draft * 0.7 + ')'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = 60 - ((t * 420 + i * 37) % 170), y = -26 + i * 13; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 34, y); ctx.stroke(); } }
    ctx.rotate(r.tilt + (r.spin > 0 ? r.look : 0));
    if (r.pump > 0) { const w = Math.sin(t * 14) * 0.08; ctx.save(); ctx.rotate(w); ctx.save(); ctx.translate(-4, 10); blitSprite(this.sp('broom', 128, 40, 66, 20, c => SPOOK.broom(c, 92), 1.4), 0, 0); ctx.restore(); blitSprite(this.sp('beP' + r.id, 76, 84, 38, 46, c => SPOOK.pumpkin(c, 0, 0, 24, { face: 5, seed: 2 }), 1.4), 0, -4); ctx.translate(2, -26); blitSprite(this.sp('hat' + r.id, 60, 60, 30, 42, c => SPOOK.hat(c, 17, '#3a3034', PCOL[r.id]), 1.5), 0, 0); ctx.restore(); ctx.restore(); this.tags(st, r); return; }
    ctx.save(); ctx.translate(-4, 10); blitSprite(this.sp('broom', 128, 40, 66, 20, c => SPOOK.broom(c, 92), 1.4), 0, 0); ctx.restore();
    // cape, hero, hat
    const f = Math.sin(t * 11 + r.id) * 5, cp = r.id ? '#24458f' : '#8f2f24', cl = r.id ? '#4c7be0' : '#e8643c', L = clamp(r.v / 330, 0.2, 1.8) * 34; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.quadraticCurveTo(-18, -16 + f * 0.6, -12 - L, -9 + f); ctx.lineTo(-8 - L, 6 + f * 1.3); ctx.quadraticCurveTo(-18, 5 + f * 0.4, -7, 9); ctx.closePath(); ctx.fillStyle = cp; ctx.fill(); ctx.strokeStyle = GBHart.D; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(-4, -7); ctx.quadraticCurveTo(-18, -14 + f * 0.6, -11 - L, -7 + f); ctx.quadraticCurveTo(-18, -8 + f * 0.6, -5, -1); ctx.fill();
    const q = Object.assign({}, p, { x: -PW / 2, y: -PH / 2 - 1, alive: true, face: 1, vx: 0, vy: 0, grounded: true, sx: 1, sy: 1, pose: gone ? 'cheer' : 'sit', _poseT: undefined, hands: gone ? null : r.dy < 0 ? [[13, -10], [8, -5]] : r.dy > 0 ? [[15, -4], [10, -2]] : [[14, -6], [9, -3]], mood: r.spin > 0 ? 'scared' : gone ? 'happy' : r.comet > 0 ? 'wow' : r.v > 420 ? 'happy' : r.inv > 0 ? 'scared' : 'fierce', gaze: [0.9, clamp(r.dy, -0.7, 0.7)], stun: 0 }); heroDraw(q);
    ctx.save(); ctx.translate(0, -PH / 2 - 6); ctx.rotate(-0.06 + Math.sin(t * 6 + r.id) * 0.03 - clamp(r.v / 2600, 0, 0.2)); blitSprite(this.sp('hat' + r.id, 60, 60, 30, 42, c => SPOOK.hat(c, 17, '#3a3034', PCOL[r.id]), 1.5), 0, 0); ctx.restore(); ctx.restore(); this.tags(st, r);
  },
  tags(st, r) {
    const t = st.t; Lumen.lamp(r.x + 20, r.y, r.comet > 0 ? 330 : 210, r.comet > 0 ? '#ffc060' : r.id ? '#a8c8ff' : '#ffc898', r.comet > 0 ? 1.1 : 0.62); if (r.spin > 0) for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1; ctx.fillStyle = '#ffe08a'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const b = k / 10 * 6.283, q = k % 2 ? 2 : 4.6; ctx.lineTo(r.x + Math.cos(a) * 24 + Math.cos(b) * q, r.y - 34 + Math.sin(a) * 6 + Math.sin(b) * q); } ctx.fill(); }
    if (r.tow > 0) { const x = r.x + 74, y = r.y - 12; ctx.strokeStyle = 'rgba(238,240,226,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x + 38, r.y + 5); ctx.quadraticCurveTo(r.x + 56, r.y + 14, x - 8, y + 6); ctx.stroke(); SPOOK.manor.ghost(x, y, 30, t, { look: 1 }); }
    if (r.spell) this.spellIcon(r.spell, r.x - 50, r.y - 36 + Math.sin(t * 3 + r.id) * 3, Math.min(1.12, r.held * 5) + (r.held > 3 ? Math.sin(t * 9) * 0.07 : 0));
  },
  swapBeam(st) { const { a, b, t } = st.swap, u = clamp(t / 0.55, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (const [w, al] of [[13, 0.2], [5, 0.6], [2, 1]]) { ctx.strokeStyle = 'rgba(196,222,144,' + al * u + ')'; ctx.lineWidth = w; for (const s of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const k = i / 24; ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + Math.sin(k * 19 + st.t * 18) * s * 18 * Math.sin(k * 3.14)); } ctx.stroke(); } } ctx.restore(); for (const r of [a, b]) Lumen.lamp(r.x, r.y, 200, '#bcd68e', u); },
  bolt(st, b) {
    const u = (st.t + b.ph) % b.per, on = u > 0.95 && u < 1.17, warn = u < 0.95; const cl = (y, s) => { blitSprite(this.sp('bc' + s, 200, 120, 100, 78, q => BROOMart.thunder(q, s), 1.2), b.x, y); if (s === 3) { const g = clamp(u / 0.95, 0, 1) * (u < 1.17 ? 1 : 0), wink = Math.sin(st.t * 2.3 + b.seed) > 0.96; for (const e of [-1, 1]) { ctx.fillStyle = 'rgba(' + Math.round(200 + 55 * g) + ',' + Math.round(190 + 60 * g) + ',' + Math.round(200 - 60 * g) + ',1)'; ctx.beginPath(); ctx.ellipse(b.x + e * 17, y - 10, 7.4, wink ? 1.2 : 8.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#15131c'; circle(b.x + e * 15.6, y - 8, wink ? 0 : 3.4); ctx.fill(); ctx.strokeStyle = '#15131c'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x + e * 8, y - 17 + 5 * g); ctx.lineTo(b.x + e * 26, y - 23 - 3 * g); ctx.stroke(); } ctx.fillStyle = '#15131c'; ctx.beginPath(); ctx.ellipse(b.x, y + 9, 6 + 6 * g, 2.5 + 7 * g, 0, 0, 6.3); ctx.fill(); } };
    if (on && !b.was) { b.was = true; SPOOK.flash = 0.6; if (Cam.see(b.x, (b.y0 + b.y1) / 2, 40)) { Sfx.play('broomThunder'); fxShake(0.14); } } if (!on) b.was = false;
    const n = 15, L = b.y1 - b.y0, R = Brush.rng(b.seed + Math.floor(st.t * (on ? 26 : 9))), P = []; for (let i = 0; i <= n; i++) P.push([b.x + (i && i < n ? R(-17, 17) : 0), b.y0 + L * i / n]); // one jagged way down, for the glow and the core alike
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = ctx.lineCap = 'round'; const go = (q, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); q.forEach((a, i) => (i ? ctx.lineTo(...a) : ctx.moveTo(...a))); ctx.stroke(); };
    if (warn) { const k = u / 0.95, a = 0.26 * k * (0.7 + 0.3 * Math.sin(st.t * 44)), g = ctx.createLinearGradient(b.x - 36, 0, b.x + 36, 0); [0, 1, 1, 0].forEach((v, i) => g.addColorStop([0, 0.36, 0.64, 1][i], 'rgba(208,218,232,' + a * v + ')')); ctx.fillStyle = g; ctx.fillRect(b.x - 36, b.y0, 72, L); for (let i = Math.floor(st.t * 9) % 4; i < n; i += 4) for (const [w, c, m] of [[6, '160,182,220', 0.24], [2, '236,240,246', 0.9]]) go(P.slice(i, i + 3), w, 'rgba(' + c + ',' + m * (0.4 + 0.6 * k) + ')'); }
    if (on) { const twigs = [2, 5, 8, 11].map((i, m) => { const s = m % 2 ? 1 : -1, [x, y] = P[i]; return [[x, y], [x + s * R(8, 13), y + 24], [x + s * R(12, 18), y + 44], [x + s * R(20, 28), y + 70]]; }); for (const [w, col] of [[26, 'rgba(120,146,200,0.12)'], [14, 'rgba(150,172,214,0.26)'], [6, 'rgba(224,232,244,0.9)'], [2.6, '#ffffff']]) { go(P, w, col); for (const q of twigs) go(q, w * 0.42, col); } for (let i = 1; i < 5; i++) Lumen.lamp(b.x, b.y0 + L * i / 5, 210, '#dfe6ee', 0.5); }
    ctx.restore(); cl(b.y0 - 8, 3); cl(b.y1 + 26, 7); if (warn) Lumen.lamp(b.x, b.y0, 190 * u + 40, '#dfe6ee', u);
  },
  // the leaves that close the wood above the race: pieces laid along the way
  leaves(c, V) { const s = 290; for (let i = Math.floor((V.x - 300) / s); i * s < V.x + V.w + 300; i++) { const x = i * s, k = ((i % 3) + 3) % 3, a = Math.atan2(c.path(x + 60) - c.path(x - 60), 120); ctx.save(); ctx.translate(x, c.path(x) - c.roof); ctx.rotate(a); blitSprite(this.sp('leaf' + k, 500, 550, 250, 440, q => BROOMart.canopy(q, k + 1), 1), 0, 0); ctx.restore(); } },
  // a river of wind: streaks and leaves going up or down
  wind(st, q, V) { const n = 26, H0 = V.h + 80, up = q.v < 0; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const sp = 300 + (i * 53 % 160), u = ((st.t * sp + i * 97) % H0) / H0, y = up ? V.y + V.h + 40 - u * H0 : V.y - 40 + u * H0, x = q.x0 + ((i * 71) % 100) / 100 * (q.x1 - q.x0) + Math.sin(y * 0.012 + i) * 12, a = 0.5 * Math.min(1, u * 4, (1 - u) * 4); ctx.strokeStyle = 'rgba(238,240,226,' + a + ')'; ctx.lineWidth = 1.4 + i % 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 7, y + (up ? 26 : -26), x, y + (up ? 54 : -54)); ctx.stroke(); if (i % 4 === 0) this.blown(x + 14, y, st.t * 5 + i, ['#c8743a', '#dcae5a', '#a4542e'][i % 3]); } ctx.restore(); },
  blown(x, y, a, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.strokeStyle = GBHart.D; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -5, 7, 0); ctx.quadraticCurveTo(0, 5, -6, 0); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(5, 0); ctx.stroke(); ctx.restore(); },
  cloudSea(st, V, part) { const y = BROOM.G - 26 + (part ? 46 : 0), par = part ? 1 : 0.9; for (let i = Math.floor((V.x - 300) / 190); i * 190 < V.x + V.w + 300; i++) { const h = hash(i, part + 3), s = 300 + h % 130; blitSprite(this.sp('sea' + part + h % 4 + s, s * 1.3, s * 0.8, s * 0.65, s * 0.5, q => Brush.cloud(q, 0, s * 0.18, s, part ? { lite: '#756a68', mid: '#3a363a', dark: '#1a1a20' } : { lite: '#b4957c', mid: '#645450', dark: '#2b2629' }, 4 + h % 3), 1), i * 190 + Math.sin(st.t * 0.3 + i) * 14, y + h % 26); } ctx.fillStyle = part ? '#201f25' : '#3a3336'; ctx.fillRect(V.x, y + 90, V.w, 700); },
  // two ghosts hold a chequered cloth across the way. On "go" the lower one lets go, and the other one whisks it away
  startLine(st) {
    const c = st.c, x = BROOM.x0 + 62, t = st.t, u = st.gone ? t - st.t0 : 0, y = c.path(x), a = -2.1 * (1 - Math.exp(-u * 2.4)) + Math.sin(u * 7) * 0.24 * Math.exp(-u), top = y - 112 - Math.max(0, u - 0.7) * 90 + Math.sin(t * 2) * 4, B = 9, L = 188;
    ctx.save(); ctx.translate(x, top + 22); ctx.rotate(a); const X = v => Math.sin(v * 5 + t * 4) * 4 * (0.4 + v); ctx.lineJoin = 'round';
    const side = (k, f) => { for (let i = 0; i <= B; i++) { const v = i / B; ctx[f && !i ? 'moveTo' : 'lineTo'](X(v) + k, L * v); } }, back = k => { for (let i = B; i >= 0; i--) { const v = i / B; ctx.lineTo(X(v) + k, L * v); } }; ctx.beginPath(); side(-12, true); back(12); ctx.closePath(); ctx.fillStyle = '#efe4c8'; ctx.fill(); ctx.strokeStyle = GBHart.D; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#33272a'; for (let k = 0; k < 2; k++) for (let i = 0; i < B; i++) if ((i + k) % 2) { const v = i / B, w = (i + 1) / B, o = k * 12 - 12; ctx.beginPath(); ctx.moveTo(X(v) + o, L * v); ctx.lineTo(X(v) + o + 12, L * v); ctx.lineTo(X(w) + o + 12, L * w); ctx.lineTo(X(w) + o, L * w); ctx.fill(); }
    ctx.beginPath(); side(0, true); ctx.strokeStyle = 'rgba(35,26,28,0.3)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    const G = SPOOK.manor.ghost; G(x, top, 34, t, { look: -1, mood: 'happy' }); G(x + Math.min(1, u * 2) * 26, y + 112 + Math.min(1, u * 2) * 40 + Math.sin(t * 2 + 1) * 4, 34, t + 1, { look: -1, mood: 'happy' }); Lumen.lamp(x, y, 200, '#ffe6bc', 0.4);
  },
  hud() {
    const st = G.mst, c = st.c; if (!c || !st.R.length) return; const live = G.match && G.match.phase === 'live';
    // how far home: two hats on a line under the score
    const w = 300, x0 = W / 2 - w / 2, y = H - 24; ctx.fillStyle = 'rgba(16,18,26,0.62)'; rr(x0 - 16, y - 13, w + 46, 26, 13); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); blitSprite(this.sp('goal', 30, 32, 15, 17, q => SPOOK.pumpkin(q, 0, 1, 10, { face: 0 }), 1), x0 + w + 14, y); for (const r of st.R) { const u = clamp((r.x - BROOM.x0) / (c.len - BROOM.x0), 0, 1); ctx.fillStyle = '#14101e'; circle(x0 + w * u, y, 8); ctx.fill(); ctx.fillStyle = PCOL[r.id]; circle(x0 + w * u, y, 6.2); ctx.fill(); }
    if (!live) return; for (const r of st.R) if (r.spell && r.held > 0.25 && !cpuSolo() || (r.spell && !cpuOn(r.id))) { if (r.held < 4 || r.held % 6 < 2) HUD.prompt(r.id, 'act', BROOM.hold[r.spell][0]); }
    const f = Math.abs(st.R[0].x - st.R[1].x); if (f < 0) return;
  },
};

/* ---------- sounds ---------- */
Object.assign(Sfx.extra, {
  broomRing(p) { this.tone(880 * p, 0.07, 'triangle', 0.045, 1320 * p); this.tone(1320 * p, 0.1, 'triangle', 0.035, 1760 * p, 0.05); },
  broomClink(p) { this.tone(1500 * p, 0.05, 'square', 0.022, 1100 * p); this.noise(0.05, { f: 3000, vol: 0.017 }); },
  broomStar(p) { [1046, 1318, 1568].forEach((f, i) => this.tone(f * p, 0.08, 'triangle', 0.04, null, i * 0.045)); this.tone(420 * p, 0.12, 'sine', 0.05, 900 * p); },
  broomZoom(p) { this.tone(160 * p, 0.5, 'sawtooth', 0.05, 900 * p); this.tone(500 * p, 0.35, 'triangle', 0.045, 1700 * p, 0.05); this.noise(0.5, { f: 1400, vol: 0.032 }); },
  broomNope(p) { this.tone(260 * p, 0.08, 'triangle', 0.03, 200 * p); },
  broomSqueak(p) { this.tone(1700, 0.06, 'square', 0.03, 2300); this.tone(2100, 0.07, 'triangle', 0.03, 1500, 0.07); this.tone(300 * p, 0.2, 'triangle', 0.04, 140 * p, 0.03); },
  broomBoing(p) { this.tone(160 * p, 0.22, 'sine', 0.07, 480 * p); },
  broomBonk() { this.tone(220, 0.09, 'triangle', 0.08, 110); this.tone(620, 0.05, 'square', 0.02, 420); this.noise(0.07, { f: 900, vol: 0.028 }); },
  broomBell() { for (const [f, v] of [[196, 0.09], [392, 0.05], [588, 0.03], [823, 0.02]]) this.tone(f, 1.3, 'sine', v); this.tone(220, 0.08, 'triangle', 0.08, 110); },
  broomTail(p) { this.tone(400 * p, 0.3, 'sine', 0.03, 700 * p); this.noise(0.35, { f: 1800, vol: 0.017 }); },
  broomGate(p) { [392, 523, 659, 784].forEach((f, i) => this.tone(f * p, 0.2, 'triangle', 0.06, null, i * 0.08)); },
  broomWhoosh() { this.noise(0.6, { f: 900, vol: 0.035 }); this.tone(200, 0.5, 'sawtooth', 0.025, 800); },
  broomNear(p) { this.noise(0.14, { f: 2600, vol: 0.025 }); this.tone(1200 * p, 0.09, 'triangle', 0.03, 1800 * p); },
  broomWeb() { this.noise(0.28, { f: 3400, vol: 0.032 }); this.tone(300, 0.2, 'sawtooth', 0.02, 120); },
  broomGhost(p) { this.tone(500 * p, 0.6, 'sine', 0.05, 760 * p); this.tone(506 * p, 0.6, 'sine', 0.04, 700 * p, 0.04); },
  broomPop(p) { this.tone(520 * p, 0.07, 'triangle', 0.05, 1100 * p); this.noise(0.05, { f: 1600, vol: 0.021 }); },
  broomCast(p) { this.tone(300 * p, 0.3, 'square', 0.025, 900 * p); this.tone(900 * p, 0.3, 'triangle', 0.04, 400 * p, 0.05); },
  broomPoof() { this.noise(0.3, { f: 700, vol: 0.042 }); [330, 262, 196].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.05, null, i * 0.07)); },
  broomSwap(p) { this.tone(300 * p, 0.55, 'sine', 0.05, 1200 * p); this.tone(1200 * p, 0.55, 'sine', 0.04, 300 * p); },
  broomZap() { this.noise(0.25, { f: 3800, vol: 0.056 }); this.tone(1400, 0.22, 'sawtooth', 0.05, 90); },
  broomThunder() { this.noise(0.9, { f: 260, vol: 0.049 }); this.noise(0.12, { f: 3000, vol: 0.035 }); },
  broomFire() { this.noise(0.22, { f: 1300, vol: 0.025 }); this.tone(700, 0.2, 'triangle', 0.02, 200); },
});
{
  const drums = { k: 'x..x..x..x..', h: '..x..x..x..x', w: '...x.....x..' };
  SONGS.broomrace = { bpm: 172, vol: 0.33, beats: 3, root: 57, scale: 'harmonic', form: ['A', 'A2', 'B', 'A2'], inst: { lead: 'fiddle', bass: 'upright', comp: 'harpsi', arp: 'pizz', pad: 'strings' }, oct: { arp: 1 }, bass: '0 . 2 3 . 2', comp: '. x x . x x', arp: '0 1 2 3 2 1', drums: { k: 'x.....x.....', h: '..x.x...x.x.', w: '......x.....' },
    sec: { A: { ch: [0, 0, 3, 4], lead: ['0 2 4 7 4 2', '0 2 4 7 - 6', '5 3 5 7 5 3', '4 6 4 1 - .'] }, A2: { ch: [0, 5, 3, 4], lead: ['7 9 7 4 7 4', '5 7 9 7 5 .', '8 7 5 3 5 7', '6 4 6 7 - .'] }, B: { ch: [5, 3, 4, 4], lead: ['9 - 7 5 - 7', '10 - 9 7 5 .', '8 9 8 6 4 6', '11 - 8 6 4 6'], drums } } };
  MUSIC_BY_LEVEL['Broomstick Race'] = 'broomrace';
}
