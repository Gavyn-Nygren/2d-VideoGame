/* Pip & Bo - 15-4 Planet Hop Race: puts the pictures in place and moves them, and holds the drawing hooks of MODES.planethop
   (redrawn by hand, Dec 2026). The rules are in planet-hop-race.js, the worlds in planet-worlds.js, what stands on them and flies
   between them in planet-things.js, the skies and the songs in planet-sky.js.
     PHOPart.enter(st)        a round begins: its sky and its light
     PHOPart.world(q, k)      the picture of world q in system k: painted in the background, null until it is there
     PHOPart.dust / jet / shatter   puffs, flames, splinters */
'use strict';

const PHOPart = {
  ink: '#1c1a20', FIRE: ['#b93a1d', '#ee9a3e', '#fff0bd'], COLD: ['#3d6f8a', '#9fcad0', '#fbf6e2'], GLOW: ['#ffb85a', '#9fcad0'],
  SYS: [null,
    { scene: 'phsprout', glow: '#cfe3b4', song: 'phophop', dust: 'rgba(196,204,150,0.8)', beast: 1 },
    { scene: 'phember', glow: '#f0b98a', song: 'phopgear', dust: 'rgba(196,150,120,0.7)', beast: 1 },
    { scene: 'phfrost', glow: '#cfe4ea', song: 'phopstar', dust: 'rgba(240,246,244,0.9)', beast: 1 },
    { scene: 'phreef', glow: '#e8d3b0', song: 'phophop', dust: 'rgba(236,218,176,0.9)', beast: 4 },
    { scene: 'phclock', glow: '#e4cd96', song: 'phopgear', dust: 'rgba(226,212,180,0.8)', beast: 5 },
    { scene: 'phdash', glow: '#d3dcea', song: 'phopstar', dust: 'rgba(226,226,230,0.85)', beast: 1 }],
  LOOK: [null,
    { day: 1, dayCol: '#fffaf0', sun: [800, 70], sunCol: '#fff2c8', bloom: 0.18, vignette: 0.28, shadowTint: '#12262a', lightTint: '#fff6e0', sat: 1.02, contrast: 1.05 },
    { day: 0.92, dayCol: '#ffeede', sun: [820, 90], sunCol: '#ffb070', bloom: 0.24, vignette: 0.36, shadowTint: '#1c1018', lightTint: '#ffe6c4', sat: 1.02, contrast: 1.06 },
    { day: 0.97, dayCol: '#f4f8fa', sun: [760, 60], sunCol: '#eef4f6', bloom: 0.2, vignette: 0.3, shadowTint: '#121e30', lightTint: '#fbfaf2', sat: 1.02, contrast: 1.05 },
    { day: 1, dayCol: '#fff8f0', sun: [780, 80], sunCol: '#fff0dc', bloom: 0.18, vignette: 0.24, shadowTint: '#2a1c26', lightTint: '#fff4e2', sat: 1.02, contrast: 1.04 },
    { day: 0.97, dayCol: '#fff6e6', sun: [800, 80], sunCol: '#ffe4b0', bloom: 0.22, vignette: 0.34, shadowTint: '#141c22', lightTint: '#fff0d2', sat: 1.02, contrast: 1.06 },
    { day: 0.98, dayCol: '#fafaf8', sun: [820, 90], sunCol: '#fff8ea', bloom: 0.22, vignette: 0.34, shadowTint: '#141a2a', lightTint: '#fff8ea', sat: 1.02, contrast: 1.06 }],
  enter(st) { const S = this.SYS[st.k]; this.asked.clear(); C.scene = S.scene; Lumen.look(Object.assign({ rays: 0, haze: 0, shadow: 0.2, soft: 0.2, rim: 0.4, bevel: 0.16, deep: 0.16, sunOff: true }, this.LOOK[st.k])); const keep = new Set(st.c.pl.map(q => this.id(q, st.k))); for (const [id, p] of this.worlds) if (!keep.has(id)) { this.worlds.delete(id); Pictures.free(p.cv); } },

  // ---------- small pictures: a thing of PHOPpen by its name, what it wants to know, the box round its 0, 0
  sp(n, a, w, h, ox, oy, z = 1.3) { return artSprite('ph' + n + (a ? a.join('_') : ''), w, h, ox, oy, c => PHOPpen[n](c, ...(a || [])), z); },
  spring(k) { return this.sp('spring', [k], 80, 58, 40, 44, 1.5); },
  beast(k, f, flat) { return this.sp('beast', [k, f, flat], 84, 50, 42, 36, 1.5); },
  rocket() { return this.sp('rocket', null, 84, 146, 42, 136, 1.4); },
  fish(i) { return artSprite('phfish' + i, 32, 24, 16, 12, c => PHOPpen.F.fish(c, i), 1.4); },
  put(s, x, y, a = 0, sx = 1, sy = sx) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  glow(x, y, r, col, k = 1) { GRAVlive.glow(x, y, r, col, k); },
  // every picture a match can need, for the painters who look through the level before it starts
  all() { for (let k = 1; k < 6; k++) this.spring(k); for (const k of [1, 4, 5]) for (const f of [0, 1]) for (const s of [0, 1]) this.beast(k, f, s); for (let i = 0; i < 4; i++) this.fish(i); for (const i of [0, 1, 2]) this.hand(i); for (const d of [1, -1]) this.turn(d); for (let k = 1; k < 7; k++) this.reach(k); this.tail(0); this.tail(1); for (const n of ['rocket', 'flask', 'tug', 'cone', 'shot', 'gloss', 'balance', 'whirl', 'hole', 'head', 'arm', 'start', 'pad', 'bird']) n === 'rocket' ? this.rocket() : this.one(n); },
  BOX: { flask: [34, 42, 17, 23, 1.6], tug: [108, 62, 54, 34, 1.4], cone: [76, 48, 38, 34, 1.5], shot: [56, 56, 28, 28, 1.4], gloss: [168, 168, 84, 84, 1.4], balance: [72, 72, 36, 36, 1.5], whirl: [310, 310, 155, 155, 1], hole: [124, 124, 62, 62, 1.4], head: [96, 96, 48, 48, 1.4], arm: [104, 14, 2, 7, 1.4], start: [230, 200, 115, 134, 1.2], pad: [236, 270, 116, 186, 1.2], bird: [26, 20, 13, 10, 1.6], birdUp: [26, 20, 13, 10, 1.6] },
  one(n) { const b = this.BOX[n], f = n === 'birdUp' ? ['bird', [1]] : n === 'head' ? ['head', [PHOP.comet.r]] : n === 'start' ? [n, [92]] : n === 'pad' ? [n, [104]] : [n, n === 'bird' ? [0] : null]; return this.sp(f[0], f[1], ...b); },
  hand(i) { return this.sp('hand', [i], 100, 20, 20, 10, 1.5); },
  turn(d) { return this.sp('turn', [d], 206, 206, 103, 103, 1); },
  reach(k) { return this.sp('reach', [this.SYS[k].glow], 210, 210, 105, 105, 2); },
  tail(i) { return this.sp('tail', [i], 330, 120, 316, 60, 1); },

  // ---------- the worlds: a picture each, painted by the helpers in the background (js/painters.js) as they come near
  worlds: new Map(), made: 0, bare: 0, asked: new Map(), helped: 0,
  half: q => (q.kind === 'gear' ? q.r + 8 : q.kind === 'crumb' || q.kind === 'moon' ? q.r + 24 : q.r + PHOPpen.PAD),
  id: (q, sys) => ['phw', sys, q.kind, q.i, q.ci, q.seed, Math.round(q.r * 10), Math.round(Pictures.scale(0.95) * 100)].join('|'),
  order(a) { const m = a.m, cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(m * 2 * a.k); const c = cv.getContext('2d'); c.scale(a.k, a.k); c.translate(m, m); Quill.whole(() => PHOPpen.world(c, a.q, a.sys)); cv.m = m; return cv; },
  world(q, sys, later) {
    const id = this.id(q, sys), p = this.worlds.get(id); if (p) return p.cv; if (Quill.scouting) return null; if (!this.worlds.has(id)) this.bare++; const at = L => L.map(e => ({ a: e.a, w: e.w, hot: e.hot })), args = { phop: 1, sys, k: Pictures.scale(0.95), m: this.half(q), q: { kind: q.kind, r: q.r, ci: q.ci, seed: q.seed, spin: q.spin, pads: at(q.pads), vents: at(q.vents), goo: at(q.goo) } }; let cv = Painters.ask(id, null, args, later); const now = performance.now();
    // (the painters are far behind: rather a jerk than a world without a face)
    if (cv === true) { if (later) return null; const t = this.asked.get(id); if (!t) this.asked.set(id, now); if (!t || now - t < 2500 || now - this.helped < 800) return null; this.helped = now; cv = null; }
    if (!cv) { if (this.made++ && later) return null; cv = this.order(args); } cv.m = args.m; this.worlds.set(id, { cv: Pictures.still(cv), ci: q.ci }); return cv;
  },

  // ---------- light things, drawn as they move
  // the first moments of a flight, in dots, from angle a of world i with speed v
  dots(c, i, a, v, col, n, t, w = 3, gap = 0.055) {
    const q = c.pl[i], b = { x: q.cx + Math.cos(a) * (q.r + PHOP.R), y: q.cy + Math.sin(a) * (q.r + PHOP.R), vx: v.vx, vy: v.vy, from: i, well: -1, dizzy: 0 }, L = c.near[i] || c.stat, h = 1 / 60, ga = ctx.globalAlpha, o = (t * 1.6 % 1) * gap; let k = 0, next = o;
    for (let s = 0; s < n * gap; s += h) { const u = s / (n * gap); if (s >= next) { ctx.globalAlpha = ga * clamp(k / 2 + 0.2, 0, 1) * (1 - u); const r = w * (1 - 0.4 * u); ctx.fillStyle = 'rgba(28,26,32,0.7)'; circle(b.x, b.y, r + 1.2); ctx.fill(); ctx.fillStyle = col; circle(b.x, b.y, r); ctx.fill(); next += gap; k++; } const hit = phopAir(c, b, null, h, L); if (hit === 'hole' || hit >= 0) { ctx.globalAlpha = ga * 0.8 * (1 - u); ctx.strokeStyle = col; ctx.lineWidth = 2; circle(b.x, b.y, 7); ctx.stroke(); break; } } ctx.globalAlpha = ga;
  },
  // the black hole: a drop of ink, the light bent round it, and what it has pulled apart circling it
  hole(H, t, r) {
    const x = H.x, y = H.y, k = r ? 1 : 0, D = this.one('whirl'), half = (y0, h) => { ctx.save(); ctx.scale(1, 0.36); ctx.beginPath(); ctx.rect(-160, y0, 320, h); ctx.clip(); ctx.rotate(t * (1.1 + k)); blitSprite(D, 0, 0); ctx.restore(); }; ctx.save(); ctx.translate(x, y); const g = ctx.createRadialGradient(0, 0, 24, 0, 0, 150); g.addColorStop(0, 'rgba(14,10,18,0.85)'); g.addColorStop(0.5, 'rgba(20,14,24,0.36)'); g.addColorStop(1, 'rgba(20,14,24,0)'); ctx.fillStyle = g; circle(0, 0, 150); ctx.fill(); this.glow(0, 0, 160, '#ee9a3e', 0.24 + k * 0.2); ctx.rotate(-0.28); half(-160, 160); this.put(this.one('hole'), 0, 0, Math.sin(t) * 0.05, 1.32); half(0, 160); ctx.restore();
    const L = []; for (let i = 0; i < 18; i++) { const u = (t * 0.42 + i / 18) % 1, a = i * 2.4 + u * 4.4, d = 186 * (1 - u) + 40, q = []; for (let j = 0; j < 4; j++) { const e = a + j * 0.13, f = d - j * 6; q.push(x + Math.cos(e) * f, y + Math.sin(e) * f * 0.84); } L.push(q); } Quill.lines(ctx, L, 1.7, 'rgba(240,214,160,0.55)', { a: 0.8, b: 0.05, wob: 0, smooth: true });
    // the ring that closes in: press while it is in the bright band
    if (r) { const u = r.hole.t / PHOP.hole.T, w0 = PHOP.hole.w0, w1 = PHOP.hole.w1, on = u >= w0 && u <= w1, f = z => 118 - 70 * z, ring = (d, w, col) => { ctx.strokeStyle = 'rgba(28,26,32,0.75)'; ctx.lineWidth = w + 2.6; circle(x, y, d); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; circle(x, y, d); ctx.stroke(); }; ctx.lineWidth = f(w0) - f(w1); ctx.strokeStyle = on ? 'rgba(191,233,214,0.4)' : 'rgba(191,233,214,0.24)'; circle(x, y, (f(w0) + f(w1)) / 2); ctx.stroke(); ring(f(u), on ? 6 : 4, r.hole.press > 0 ? '#bfe9d6' : r.hole.press < 0 ? '#8f897d' : on ? '#fff8e4' : PCOL[r.id]); }
    Lumen.lamp(x, y, 330, '#ffa860', 0.7);
  },
  comet(c, q, t) {
    const a = Math.atan2(q.vy, q.vx); for (const i of [0, 1]) { ctx.save(); ctx.translate(q.cx, q.cy); ctx.rotate(a + Math.sin(t * 2.6 + i * 2) * 0.035); ctx.globalAlpha = 0.95 - i * 0.25; ctx.scale(1.15 + i * 0.2 + Math.sin(t * 7 + i) * 0.03, 1.12 - i * 0.2); blitSprite(this.tail(i), 0, 0); ctx.restore(); }
    for (let i = 0; i < 16; i++) { const u = (t * 1.1 + i * 0.137) % 1, d = u * 330, o = Math.sin(i * 7.3) * (28 + u * 14); ctx.fillStyle = `rgba(250,250,232,${0.9 * (1 - u)})`; circle(q.cx - Math.cos(a) * d - Math.sin(a) * o, q.cy - Math.sin(a) * d + Math.cos(a) * o, 1.2 + (i % 3) * 0.6); ctx.fill(); }
    this.glow(q.cx, q.cy, 78, '#bfe0dc', 0.5); this.put(this.one('head'), q.cx, q.cy, t * 0.7); Lumen.lamp(q.cx, q.cy, 280, '#cfe8e6', 0.8);
  },

  // ---------- puffs, flames, splinters
  dust(q, x, y, nx, ny, n) { const st = G.mst, col = q.path ? 'rgba(214,236,234,0.9)' : q.kind === 'gear' || q.kind === 'moon' ? 'rgba(226,212,180,0.8)' : q.kind === 'jelly' ? 'rgba(190,226,214,0.85)' : this.SYS[st.k].dust; for (let i = 0; i < n; i++) { const s = i & 1 ? 1 : -1, v = _fxR(20, 95); fxAdd({ kind: 'soft', x: x + nx * 2, y: y + ny * 2, vx: -ny * s * v + nx * _fxR(6, 40) + q.vx, vy: nx * s * v + ny * _fxR(6, 40) + q.vy, life: _fxR(0.28, 0.55), col, size: _fxR(3, 6), grow: 8, grav: 0, drag: 2.4 }); } if (q.path) FX.sparks(x, y, 5, '#e8f4ee', Math.atan2(ny, nx), 1, 170); },
  jet(r, ux, uy) { FX.sparks(r.x - ux * 14, r.y - uy * 14, 10, this.GLOW[r.id], Math.atan2(-uy, -ux), 0.5, 380); for (let i = 0; i < 7; i++) fxAdd({ kind: 'soft', x: r.x - ux * 16, y: r.y - uy * 16, vx: -ux * _fxR(60, 220) + _fxR(-40, 40), vy: -uy * _fxR(60, 220) + _fxR(-40, 40), life: _fxR(0.3, 0.6), col: 'rgba(232,226,212,0.7)', size: _fxR(5, 9), grow: 16, grav: 0, drag: 3 }); },
  shatter(q) { FX.shards(q.cx, q.cy, 20, ['#e8eef0', '#b9c9cc', '#8aa4ae', '#fffdf4'], 330); SPACE.smoke(q.cx, q.cy, 7, 'steam', 17); },
};
KEPT.push(PHOPart.worlds); Pictures.stores.push(() => { let n = 0; for (const p of PHOPart.worlds.values()) n += p.cv.width * p.cv.height; return n; });
// (a painter in the background gets its orders through Terra.order: js/painter-worker.js)
{ const was = Terra.order; Terra.order = function (a) { return a.phop ? PHOPart.order(a) : was.call(this, a); }; }

/* ---------- the hooks ---------- */
Object.assign(MODES.planethop, {
  // (everything here is painted with the bare pen: the wrapped one of the hooks would go over it a second time)
  bare(fn) { const g = ctx; ctx = Quill.raw(g); try { fn(); } finally { ctx = g; } },
  draw() { const st = G.mst; SPACE.scenes(PHOPart.bare > 0 && !st.next); PHOPart.bare = 0; if (Quill.scouting) PHOPart.all(); if (G.mst.c) this.bare(() => this.paintAll()); }, drawTop() { SPACE.puffs(); for (const p of G.players) p.alive = true; },
  paintAll() {
    const A = PHOPart, st = G.mst, c = st.c, t = st.t, V = Cam.view(); if (Lumen.mark) Lumen.mark(); const see = (x, y, m) => x > V.x - m && x < V.x + V.w + m && y > V.y - m && y < V.y + V.h + m; A.made = 0;
    // where each world's pull ends
    for (const q of c.pl) if (!q.gone && !q.path && see(q.cx, q.cy, q.r + q.well)) { ctx.save(); if (q.orb) ctx.globalAlpha = 0.5; const k = (q.r + q.well * 0.92) / 100; ctx.translate(q.cx, q.cy); ctx.rotate((q.i & 1 ? 1 : -1) * t * 0.04); ctx.scale(k, k); blitSprite(A.reach(st.k), 0, 0); ctx.restore(); }
    if (c.hole && see(c.hole.x, c.hole.y, 240)) A.hole(c.hole, t, st.R.find(r => r.mode === 'hole'));
    // the brass moons ride on an arm of the works
    for (const q of c.pl) if (q.orb) { const h = c.pl[q.host]; if (see(h.x, h.y, 260)) { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.atan2(q.cy - h.y, q.cx - h.x)); ctx.translate(h.r - 6, 0); ctx.scale((q.orb.d - h.r + 6) / 100, 1); blitSprite(A.one('arm'), 0, 0); ctx.restore(); } }
    const K = c.pl[c.comet.i]; if (!K.gone) A.comet(c, K, t);
    for (const q of c.pl) if (!q.path) { if (see(q.cx, q.cy, q.r + 110)) this.oneWorld(st, q, t); else if (Math.abs(q.cx - V.x - V.w / 2) < 2600) A.world(q, st.k, true); }
    if (st.next && st.next.c) for (const q of st.next.c.pl) if (!q.path && q.x < 2600) A.world(q, st.next.k, true);
    for (const s of c.stars) if (s.by < 0 && see(s.x, s.y, 40)) { const y = s.y + Math.sin(t * 2.4 + s.ph) * 4; A.glow(s.x, y + 4, 40, '#f2b046', 0.4); A.put(A.one('flask'), s.x, y, Math.sin(t * 1.7 + s.ph) * 0.22, 1.25); }
    for (const m of st.mets) this.meteor(m, t);
    const [a, b] = st.R[0].prog < st.R[1].prog ? [st.R[0], st.R[1]] : [st.R[1], st.R[0]]; for (const r of [a, b]) this.runnerDraw(st, r, t); for (const p of G.players) p.alive = false;   // (painted here, turned to their own ground)
  },
  oneWorld(st, q, t) {
    const A = PHOPart, p = A.world(q, st.k), n = q.wob > 0 ? Math.sin(q.wob * 30) * q.wob * 0.05 : 0;
    if (q.gone) { ctx.save(); ctx.globalAlpha = 0.3 + 0.1 * Math.sin(t * 5); ctx.strokeStyle = '#e8eef0'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 8]); circle(q.x, q.y, q.r); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); return; }
    const sh = q.crack > 0 ? Math.sin(t * 70) * q.crack * 1.8 : 0; ctx.save(); ctx.translate(q.cx + sh, q.cy); if (q.kind === 'jelly') { const w = n * 2.4 + Math.sin(t * 1.7 + q.i) * 0.006; ctx.scale(1 + w, 1 - w); } else if (n) ctx.scale(1 + n * 0.4, 1 - n * 0.4); if (q.spin) ctx.rotate(q.rot);
    if (p) ctx.drawImage(p, -p.m, -p.m, p.width * p.m * 2 / Math.ceil(p.width), p.width * p.m * 2 / Math.ceil(p.width)); else { ctx.fillStyle = ['', '#7a6a4c', '#5a3a34', '#9fb4bc', '#b8a27a', '#8a6a3c', '#8a8478'][st.k]; circle(0, 0, q.r); ctx.fill(); ctx.strokeStyle = A.ink; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore();
    if (q.spin) { const k = q.r / 80; A.put(A.one('gloss'), q.cx, q.cy, 0, k); A.put(A.turn(Math.sign(q.spin)), q.cx, q.cy, q.rot, q.r * 0.9 / 100); }
    if (q.kind === 'start') A.put(A.one('start'), q.x, q.y - q.r); if (q.kind === 'finish') this.finishLine(st, q, t); this.worldOver(st, q, t); this.life(st, q, t);
  },
  // everything on the ground of world q that is alive, over its picture
  worldOver(st, q, t) {
    const A = PHOPart, c = st.c, sys = st.k === 6 ? 1 : st.k;
    for (const p of q.pads) {
      const k = p.t < 0.8 ? Math.exp(-p.t * 6) * Math.cos(p.t * 28) * 0.55 : Math.sin(t * 3 + q.i) * 0.03, use = st.R.some(r => r.mode === 'ground' && r.pi === q.i), x = q.cx + Math.cos(p.a) * (q.r - 1), y = q.cy + Math.sin(p.a) * (q.r - 1), to = Math.atan2(p.dy, p.dx); ctx.save(); ctx.globalAlpha = use ? 0.95 : 0.45; A.dots(c, q.i, p.a, { vx: p.dx * PHOP.pad, vy: p.dy * PHOP.pad }, '#fff2d0', use ? 15 : 9, t, 3, 0.07); ctx.restore();
      if (sys === 3) { const big = p.t < 0.4 ? 1 : 0; ctx.save(); ctx.translate(x, y); ctx.rotate(to + Math.PI / 2); for (let i = 0; i < 11; i++) { const u = (t * (big ? 3 : 1.4) + i / 11) % 1, r = 2 + u * 5, X = Math.sin(i * 5 + t * 6) * (3 + u * 9), Y = -14 - u * (big ? 96 : 40); ctx.fillStyle = `rgba(110,150,166,${0.5 * (1 - u)})`; circle(X, Y, r + 1.1); ctx.fill(); ctx.fillStyle = `rgba(240,248,246,${0.9 * (1 - u)})`; circle(X, Y, r); ctx.fill(); } ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.a + Math.PI / 2 + phopWrap(to - p.a) * 0.5); ctx.scale(1 - k * 0.5, 1 + k); blitSprite(A.spring(sys), 0, 0); ctx.restore(); if (sys === 2) Lumen.lamp(x, y, 80, '#ff9a4a', 0.3);
    }
    for (const v of q.vents) this.vent(st, q, v, t);
    for (const g of q.goo) if (g.hot) { const x = q.cx + Math.cos(g.a) * q.r, y = q.cy + Math.sin(g.a) * q.r; Lumen.lamp(x, y, 90, '#ff8a3a', 0.6); ctx.save(); ctx.translate(x, y); ctx.rotate(g.a + Math.PI / 2); for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.27 + g.a) % 1, X = (i - 1.5) * g.w * q.r * 0.42, r = 1.2 + u * 2.4; if (u < 0.86) { ctx.fillStyle = '#b93a1d'; circle(X, 2 - u * 4, r + 1); ctx.fill(); ctx.fillStyle = '#ffd88a'; circle(X + r * 0.2, 2 - u * 4 - r * 0.2, r * 0.8); ctx.fill(); } else { ctx.strokeStyle = 'rgba(255,240,189,0.8)'; ctx.lineWidth = 1.2; circle(X, -2, r + (u - 0.86) * 30); ctx.stroke(); } } ctx.restore(); }
    if (q.crit) { const w = q.crit, flat = w.sq > 0.7 ? 1 : 0; ctx.save(); ctx.translate(q.cx + Math.cos(w.a) * (q.r + 0.5), q.cy + Math.sin(w.a) * (q.r + 0.5)); ctx.rotate(w.a + Math.PI / 2); ctx.scale(w.d, 1); blitSprite(A.beast(A.SYS[st.k].beast, flat ? 0 : Math.floor(t * 7 + w.n) & 1, flat), 0, 0); ctx.restore(); }
    if (q.crack > 0) { const u = q.crack / PHOP.crumb, R = Brush.rng(q.i + 3), L = []; for (let i = 0; i < 3 + u * 6; i++) { const a = R(0, 6.28), e = []; let d = q.r; e.push(q.cx + Math.cos(a) * d, q.cy + Math.sin(a) * d); for (let j = 1; j < 5; j++) { d -= q.r * u * R(0.1, 0.24); const b = a + R(-0.26, 0.26); e.push(q.cx + Math.cos(b) * d, q.cy + Math.sin(b) * d); } L.push(e); } Quill.lines(ctx, L, 1 + u * 2, 'rgba(34,52,70,0.9)', { a: 0, b: 0.7, wob: 0 }); }
  },
  // what else goes on there: birds, sparks, snow, fish, the works
  life(st, q, t) {
    const A = PHOPart, k = st.k === 6 ? (q.kind === 'moon' ? 5 : 1 + (q.ci * 2 + q.seed) % 5) : st.k, s = q.seed, at = (a, d) => [q.cx + Math.cos(a) * d, q.cy + Math.sin(a) * d];
    if (q.kind === 'jelly') { for (let i = 0; i < 5; i++) { const d = i & 1 ? 1 : -1, a = d * t * (0.34 + i * 0.07) + i * 1.9 + s, r = q.r * (0.52 + 0.24 * Math.sin(t * 0.6 + i * 2.2) * 0.5 + (i % 3) * 0.12), [x, y] = at(a, r); ctx.save(); ctx.translate(x, y); ctx.rotate(a + d * 1.5708); ctx.scale(0.8 + (i % 3) * 0.14, -d * (0.8 + (i % 3) * 0.14) * (1 + 0.06 * Math.sin(t * 11 + i))); blitSprite(A.fish((i + s) % 4), 0, 0); ctx.restore(); } for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1, [x, y] = at(i * 2.6 + s + Math.sin(t + i) * 0.1, q.r * (0.32 + u * 0.6)); ctx.strokeStyle = `rgba(236,250,240,${0.8 * (1 - u)})`; ctx.lineWidth = 1; circle(x, y, 1.4 + (i % 3) * 0.7); ctx.stroke(); } return; }
    if (q.orb || q.kind === 'crumb') return;
    if (k === 1 || k === 4) for (let i = 0; i < 2; i++) { const d = (s + i) & 1 ? 1 : -1, a = d * t * (0.16 + i * 0.05) + s + i * 2.4, [x, y] = at(a, q.r + 66 + i * 14 + Math.sin(t * 0.9 + i) * 7); ctx.save(); ctx.translate(x, y); ctx.rotate(a + 1.5708); ctx.scale(d, 1); blitSprite(A.one(Math.sin(t * 9 + i * 2 + s) > 0 ? 'bird' : 'birdUp'), 0, 0); ctx.restore(); }
    else if (k === 2) for (let i = 0; i < 6; i++) { const u = (t * 0.3 + i / 6 + s) % 1, [x, y] = at(i * 1.9 + s + Math.sin(t + i * 3) * 0.05, q.r + u * 90); ctx.fillStyle = `rgba(255,${190 - u * 90 | 0},90,${0.9 * (1 - u)})`; circle(x, y, 1.7 - u); ctx.fill(); }
    else if (k === 3) for (let i = 0; i < 9; i++) { const u = (t * 0.12 + i / 9 + s) % 1, [x, y] = at(i * 2.4 + s + u * 0.7, q.r + 88 * (1 - u)); ctx.fillStyle = `rgba(250,252,246,${0.85 * Math.min(1, u * 4)})`; circle(x, y, 1 + (i % 3) * 0.5); ctx.fill(); }
    else if (k === 5 && q.kind !== 'gear') { if (q.kind === 'rock' && (q.ci / 2 | 0) % 3 === 1) { const z = q.r / 100; A.put(A.hand(0), q.cx, q.cy, t * 0.12 + s, z); A.put(A.hand(1), q.cx, q.cy, t * 0.7 + s, z); A.put(A.hand(2), q.cx, q.cy, Math.floor(t * 2) * 0.21 + 0.03 * Math.exp(-(t * 2 % 1) * 9), z); } else A.put(A.one('balance'), q.cx, q.cy, Math.sin(t * 5 + s) * 2.1, q.r / 100); }
  },
  vent(st, q, v, t) {
    const A = PHOPart, u = (t + v.ph) % PHOP.vent, soon = u > PHOP.vent - 0.7; ctx.save(); ctx.translate(q.cx + Math.cos(v.a) * (q.r - 2), q.cy + Math.sin(v.a) * (q.r - 2)); ctx.rotate(v.a + Math.PI / 2); if (soon) ctx.translate(Math.sin(t * 60) * 1.4, 0);
    if (v.on) { const k = Math.min(1, u * 8) * Math.min(1, (PHOP.ventOn - u) * 5); SPACE.flame(ctx, 0, -22, -Math.PI / 2, 122 * k, 20, t, A.FIRE); for (let i = 0; i < 9; i++) { const z = (t * 2.2 + i / 9) % 1; ctx.fillStyle = i & 1 ? '#ffd88a' : '#d8582a'; circle(Math.sin(i * 9) * 32 * z, -22 - z * 134, 3 * (1 - z) + 0.6); ctx.fill(); } }
    else for (let i = 0; i < 4; i++) { const z = (t * 0.5 + i / 4) % 1; ctx.fillStyle = `rgba(150,132,126,${0.42 * (1 - z)})`; circle(Math.sin(z * 5 + i) * 7, -30 - z * 44, 3 + z * 8); ctx.fill(); }
    blitSprite(A.one('cone'), 0, 0); ctx.restore(); Lumen.lamp(q.cx + Math.cos(v.a) * (q.r + 40), q.cy + Math.sin(v.a) * (q.r + 40), v.on ? 240 : 70, '#ff8a3a', v.on ? 0.9 : soon ? 0.7 : 0.3);
  },
  // a stone that falls on a world: where it will hit, then the stone, then a burnt patch
  meteor(m, t) {
    const A = PHOPart, u = m.t / 1.15, nx = Math.cos(m.a), ny = Math.sin(m.a);
    if (u < 1) {
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a + Math.PI / 2); ctx.scale(1, 0.34); const r = 44 - 20 * u, a = 0.55 + 0.4 * Math.sin(t * 22); for (const [w, col] of [[7, `rgba(28,26,32,${a})`], [3.6, `rgba(255,176,90,${a})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w; circle(0, 0, r); ctx.stroke(); circle(0, 0, 9); ctx.stroke(); } ctx.restore();
      const d = (1 - u) * 720, x = m.x + (nx * 0.7 + 0.55) * d, y = m.y + (ny * 0.7 - 0.72) * d, a2 = Math.atan2(m.y - y, m.x - x); SPACE.flame(ctx, x - Math.cos(a2) * 4, y - Math.sin(a2) * 4, a2 + Math.PI, 130, 27, t, A.FIRE); A.put(A.one('shot'), x, y, t * 7, 1.1); Lumen.lamp(x, y, 170, '#ff9a4a', 0.8);
    } else { const k = 1 - (m.t - 1.15) / 1.25; ctx.save(); ctx.globalAlpha = clamp(k * 1.6, 0, 1); ctx.translate(m.x, m.y); ctx.rotate(m.a + Math.PI / 2); ctx.fillStyle = '#ee9a3e'; ctx.beginPath(); ctx.ellipse(0, 1, 25, 5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#2a1c1e'; ctx.beginPath(); ctx.ellipse(0, 1.4, 20, 3.8, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
  },
  finishLine(st, q, t) {
    const A = PHOPart, k = this.rocket(st.c), won = st.over && st.won !== undefined, u = won ? Math.max(0, st.cele - 0.35) : 0, y = u * u * 230; A.put(A.one('pad'), q.x, q.y - q.r); ctx.save(); ctx.translate(k.fx, k.fy);
    // everybody who came to watch
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, a = s * (1.12 + (i >> 1) * 0.16), h = Math.abs(Math.sin(t * (won ? 13 : 5) + i * 1.9)) * (won ? 13 : 2); ctx.save(); ctx.translate(0, q.r); ctx.rotate(a); ctx.translate(0, -q.r - h + 1); ctx.scale(0.8, 0.8); MBUGlive.moonling(i, 0, 0, 1, won ? 2 : 1, 1); ctx.restore(); }
    ctx.save(); ctx.translate(won && u < 0.3 ? Math.sin(t * 70) * 1.8 : 0, -y - 5); if (won && st.cele > 0.1) { SPACE.flame(ctx, 0, -4, Math.PI / 2, 74, 24, t, A.FIRE); if (Math.random() < 0.8) fxAdd({ kind: 'soft', x: k.fx + _fxR(-12, 12), y: k.fy - y + 10, vx: _fxR(-120, 120), vy: _fxR(20, 120), life: _fxR(0.6, 1.2), col: 'rgba(222,214,200,0.75)', size: _fxR(8, 15), grow: 20, grav: -10, drag: 1.6 }); }
    ctx.scale(0.94, 0.94); blitSprite(A.rocket(), 0, 0); if (won) { ctx.save(); ctx.beginPath(); ctx.arc(0, -58, 7.2, 0, 6.3); ctx.clip(); const p = G.players[st.won]; heroDraw(Object.assign({}, p, { x: -PW / 2, y: -48, alive: true, vx: 0, vy: 0, face: 1, grounded: true, noShade: true, sx: 0.8, sy: 0.8, rot: 0, outfit: null, pose: 'cheer', _poseT: undefined, mood: 'happy' })); ctx.restore(); } ctx.restore(); ctx.restore(); Lumen.lamp(k.fx + 10, k.fy - 60 - y, won ? 400 : 220, won ? '#ffb060' : '#ffe6b0', won ? 0.9 : 0.5);
    if (won && st.cele > 0.5 && Math.random() < 0.09) { const x = k.x + _fxR(-320, 320), Y = k.y + _fxR(-240, -20), col = ['#d9785a', '#e8c46a', '#8fc4bc', '#efe6cc'][Math.floor(Math.random() * 4)]; FX.sparks(x, Y, 24, col, null, 0, 300); Sfx.play('phPop2'); }
  },
  runnerDraw(st, r, t) {
    const A = PHOPart, c = st.c, p = G.players[r.id]; if (r.mode === 'fin' && st.over && st.won === r.id) return; const S = PHOP.S, g = r.mode === 'ground', q = c.pl[r.pi], nx = Math.cos(r.up), ny = Math.sin(r.up), top = r.up + Math.PI / 2, tow = r.mode === 'tow', lost = st.over && st.won === 1 - r.id;
    // where a jump from here would go, while it stands or runs
    if (g && !cpuOn(r.id) && !st.over && !(G.match && G.match.phase === 'end')) { const v = phopLaunch(q, r.a, r.s, r.stuck ? 0.8 : 1); A.dots(c, r.pi, r.a, v, r.id ? '#b9d0e6' : '#ffd2a0', 12, t, 3.2, 0.06); }
    if (r.mode === 'sling' || r.mode === 'air' && Math.hypot(r.vx, r.vy) > 560) { const a = Math.atan2(r.vy, r.vx), k = r.mode === 'sling' ? 1 : 0.55, L = [], ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i < 7; i++) { const o = (i - 3) * 6, l = (230 - Math.abs(i - 3) * 38) * k * (0.86 + 0.14 * Math.sin(t * 30 + i * 2)); L.push([r.x - sa * o, r.y + ca * o, r.x - ca * l * 0.5 - sa * o * 0.8, r.y - sa * l * 0.5 + ca * o * 0.8, r.x - ca * l - sa * o * 0.4, r.y - sa * l + ca * o * 0.4]); } Quill.lines(ctx, L, 5, r.id ? 'rgba(120,164,204,0.55)' : 'rgba(238,154,62,0.55)', { a: 0, b: 0.95, wob: 0 }); Quill.lines(ctx, L, 2, 'rgba(255,246,222,0.8)', { a: 0, b: 0.95, wob: 0 }); }
    if (r.jetT > 0) SPACE.flame(ctx, r.x - Math.cos(r.jetA) * 8, r.y - Math.sin(r.jetA) * 8, r.jetA + Math.PI, 26 + 34 * r.jetT / 0.38, 17, t, r.id ? A.COLD : A.FIRE);
    ctx.save(); ctx.translate(r.x - nx * (g ? 14 : 13), r.y - ny * (g ? 14 : 13)); ctx.rotate(top); const about = a => { ctx.translate(0, -14); ctx.rotate(a); ctx.translate(0, 14); }; if (r.mode === 'hole') { ctx.translate(0, -14); ctx.rotate(t * 13); ctx.scale(0.78, 0.78); ctx.translate(0, 14); } else if (r.mode === 'sling') about(r.sling.t * 16); else if (r.dizzy > 0 && !g) about(r.dizzy * 14);
    const ride = g && q.path; ctx.scale(S * (1 + r.sq * 0.4), S * (1 - r.sq * 0.55)); if (g) { ctx.fillStyle = 'rgba(20,16,24,0.32)'; ctx.beginPath(); ctx.ellipse(0, 0.6, 13, 3.2, 0, 0, 6.3); ctx.fill(); }
    heroDraw(Object.assign({}, p, { x: -PW / 2, y: -PH, alive: true, vx: g ? r.s * 0.95 : 0, vy: g ? 0 : clamp(-(r.vx * nx + r.vy * ny), -500, 500) || -1, face: r.face, grounded: g, noShade: true, sx: 1, sy: 1, rot: 0, stun: 0, outfit: OUTFITS.space, pose: tow ? 'hang' : ride && Math.abs(r.s) < 40 ? 'crouch' : lost && g ? 'cheer' : '', _poseT: undefined, mood: r.dizzy > 0 || r.mode === 'hole' ? 'dizzy' : r.mode === 'sling' || ride ? 'wow' : tow ? 'sad' : r.jetT > 0 ? 'fierce' : lost ? 'happy' : r.mode === 'air' ? 'wow' : 'happy', gaze: [0.8, 0] })); ctx.restore();
    if (r.hot > 0 && Math.random() < 0.5) fxAdd({ kind: 'soft', x: r.x, y: r.y, vx: _fxR(-20, 20), vy: _fxR(-50, -10), life: 0.5, col: 'rgba(110,98,100,0.6)', size: 5, grow: 12, grav: -20, drag: 1 });
    // what is left in the tank: a drop over the head for each jet
    if ((g || r.mode === 'air') && !st.over) for (let i = 0, n = Math.max(r.jetMax, r.jets); i < n; i++) { const a = r.up + (i - (n - 1) / 2) * 0.3, x = r.x + Math.cos(a) * 41, y = r.y + Math.sin(a) * 41, on = i < r.jets; ctx.fillStyle = A.ink; circle(x, y, 5); ctx.fill(); ctx.fillStyle = on ? A.GLOW[r.id] : 'rgba(255,246,222,0.2)'; circle(x, y, 3.5); ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,253,240,0.9)'; circle(x + 1, y - 1, 1.1); ctx.fill(); } }
    if (tow) { const x = r.x, y = r.y - 84 + Math.sin(t * 6) * 3, lean = Math.sin(t * 5) * 0.08; ctx.save(); ctx.globalAlpha = Math.min(1, r.tow.t * 5); Quill.lines(ctx, [[x, y + 14, x + Math.sin(t * 4) * 2, r.y - 46, x, r.y - 27]], 2.4, A.ink, { a: 0, b: 0, wob: 0, smooth: true }); ctx.strokeStyle = A.ink; ctx.lineWidth = 4.4; circle(x, r.y - 22, 6); ctx.stroke(); ctx.strokeStyle = '#d8b48a'; ctx.lineWidth = 2.2; circle(x, r.y - 22, 6); ctx.stroke(); for (const s of [-1, 1]) SPACE.flame(ctx, x + s * 47, y, s > 0 ? 0 : Math.PI, 20 + Math.sin(t * 31 + s) * 4, 10, t, A.COLD); A.put(A.one('tug'), x, y, lean); ctx.restore(); Lumen.lamp(x, y + 20, 150, '#ffe9a0', 0.6); }
    Lumen.lamp(r.x, r.y, r.jetT > 0 ? 210 : 120, r.jetT > 0 ? A.GLOW[r.id] : '#ffeeda', r.jetT > 0 ? 0.8 : 0.35);
  },
  // how far along the road everybody is
  hud() { this.bare(() => this.road()); if (!(G.match && G.match.phase === 'live')) return;
    const st = G.mst, c = st.c; if (c) for (const r of st.R) if (!cpuOn(r.id)) { const T = st.t - st.t0, g = r.mode === 'ground'; if (r.mode === 'hole') { const u = r.hole.t / PHOP.hole.T; if (!r.hole.press) HUD.prompt(r.id, 'jump', u >= PHOP.hole.w0 ? 'now!' : 'wait for the ring'); } else if (r.mode === 'air' && r.drift > 0.25 && r.jets > 0 && !st.told[r.id].jet) HUD.prompt(r.id, 'act', 'jet'); else if (g && r.reach === 0 && T > 1.2 && T % 5 < 3.4) HUD.prompt(r.id, 'jump', 'jump across'); else if (r.mode === 'air' && r.well >= 0 && c.pl[r.well].kind === 'jelly' && r.air > 1.6) HUD.prompt(r.id, 'down', 'stay down'); } },
  road() { // (makes room for a line of words)
    const A = PHOPart, st = G.mst, c = st.c; if (!c || !st.R.length) return; if (HUD.line) return; const w = 320, x0 = W / 2 - w / 2, y = H - 24, X = k => x0 + w * c.cum[k] / c.cum[c.n]; ctx.fillStyle = 'rgba(26,25,30,0.72)'; rr(x0 - 16, y - 13, w + 48, 26, 13); ctx.fill(); ctx.strokeStyle = 'rgba(232,222,196,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.fillStyle = A.SYS[st.k].glow; for (let k = 1; k < c.n; k++) { circle(X(k), y, 1.6 + c.byCi[k].r / 60); ctx.fill(); }
    if (c.hole) { const u = X(c.hole.k); ctx.strokeStyle = '#ee9a3e'; ctx.lineWidth = 1.8; ctx.fillStyle = '#0c0a10'; circle(u, y - 7, 3.4); ctx.fill(); ctx.stroke(); }
    { const K = c.pl[c.comet.i], a = X(c.comet.k), b = X(c.comet.e); ctx.strokeStyle = K.gone ? 'rgba(191,224,220,0.45)' : '#dff0ec'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(a, y + 7); ctx.lineTo(b, y + 7); ctx.stroke(); if (!K.gone) { ctx.fillStyle = '#f4faf2'; circle(clamp(x0 + w * phopProg(c, K.cx, K.cy) / c.cum[c.n], x0, x0 + w), y + 7, 3); ctx.fill(); } }
    A.put(A.rocket(), x0 + w + 16, y + 9, 0, 0.17); const at = st.R.map(r => x0 + w * clamp(r.prog / c.cum[c.n], 0, 1)), off = 4.5 * clamp(1 - Math.abs(at[0] - at[1]) / 13, 0, 1); for (const r of st.R) { const Y = y + (r.id ? off : -off); ctx.fillStyle = A.ink; circle(at[r.id], Y, 8); ctx.fill(); ctx.fillStyle = PCOL[r.id]; circle(at[r.id], Y, 6.2); ctx.fill(); } // (side by side, both are seen)
  },
});
Sfx.extra.phPop2 = function () { this.noise(0.35, { f: 1800, to: 500, vol: 0.05 }); this.tone(180, 0.2, 'sine', 0.06, 70); };
