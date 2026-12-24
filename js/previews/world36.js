/* Pip & Bo - Level previews for World 36 Movie Studio. Each level's preview sits between
   its own BEGIN/END lines.
   All four show the levels themselves: short pieces of a real run, played by the two computers from a place in the level
   that is said here, unheard and in a game of its own, and drawn by the level's own painters (at 0.6 of their size). */
'use strict';

// PW36.show(v, mode, takes, t): takes = [[seconds, start(st, M), ahead, versus], ...], one after the other with a hard cut between them (a card may have to stand still there, so nothing fades to black). start puts
// the level where the take begins; ahead: seconds that are played before it is seen.
const PW36 = {
  films: new Map(), DT: 1 / 120, off: () => {},
  // the ground of the tram ride and the chase: pieces of their own, small and a few in a frame. (The game keeps 26 of them, as sharp
  // as the screen: the films would paint theirs again in every round.)
  land: wipeable(new Map()),
  piece(q, i, sharp, later) { if (later) return null; if (PV.paced && performance.now() > PV.until && !this.map.has((G.level ? G.level.def.name : '') + '|' + q.id + '|' + i)) { PV.busy = true; return null; } return PW36.dig.call(this, q, i, 0.6); }, dig: Slope.piece,
  // everything the level may touch while it plays or is drawn, taken away and brought back
  borrow(f, fn) {
    const no = this.off, keep = [G, Cam, HUD, CPU].map(q => [q, Object.assign({}, q)]), own = [[Sfx, 'play'], [Lumen, 'lamp'], [Lumen, 'look'], [Lumen, 'flash'], [Lumen, 'mark'], [Slope, 'map'], [Slope, 'max'], [Slope, 'piece']].map(([q, k]) => [q, k, Object.getOwnPropertyDescriptor(q, k)]), chance = Math.random;
    try {
      for (const [q, k] of own) q[k] = no; Object.assign(Slope, { map: this.land, max: 60, piece: this.piece }); Math.random = () => { f.dice = (f.dice * 16807) % 2147483647; return f.dice / 2147483647; }; Object.assign(G, f.G); Object.assign(Cam, f.cam); Object.assign(CPU, f.cpu); return fn();
    } finally {
      for (const k in f.G) f.G[k] = G[k]; for (const k in f.cam) f.cam[k] = Cam[k]; for (const k in f.cpu) f.cpu[k] = CPU[k]; Math.random = chance; for (const [q, k, d] of own) if (d) Object.defineProperty(q, k, d); else delete q[k]; for (const [q, was] of keep) { for (const k in q) if (!(k in was)) delete q[k]; for (const k in was) if (q[k] !== was[k]) q[k] = was[k]; }
    }
  },
  film(v, mode, n, take) {
    const def = LEVELS.indexOf(v.level) >= 0 ? v.level : LEVELS.find(l => l.mode === mode), M = MODES[mode], rows = def.map.length, cols = def.map[0].length, players = [0, 1].map(i => Object.assign(makePlayer(i), { anim: heroState(), outfit: OUTFITS[outfitNameFor(def)] || null, input: {} }));
    const f = { u: 0, dice: 77 + n * 131, M, take, cam: { on: true, x: 0, y: 0, z: 1, _z: 1, cx: 0, cy: 0, lx: 0, kx: 0, ky: 0, roll: 0, shot: null, box: null, _p: 0, cfg: Object.assign({}, CAM_BASE, def.cam) }, cpu: { st: [{}, {}], last: [{}, {}], idle: [0, 0], bubbles: [null, null], quiet: [{}, {}], clock: 0 } };
    f.G = { level: { cols, rows, def, grid: Array.from({ length: rows }, () => []), plates: [] }, players, mode: 'play', lmode: M, mst: {}, match: take[3] ? { phase: 'live', timeLeft: 90, wins: [0, 0], round: 1 } : null, cpuOn: [true, true], falls: 0, slow: 1, time: 10, clock: 0, introT: 0, particles: [], golf: null, build: null, tickN: 0 };
    this.borrow(f, () => { const st = G.mst, B = cpuBrainFor(def); if (B && B.reset) players.forEach((p, i) => B.reset(CPU.st[i], p, cpuInfo(p))); M.setup(st, G.level); Cam.reset(); take[1](st, M); this.play(f, take[2] || 0); }); f.u = 0; return f;
  },
  play(f, secs) { let left = secs; while (left > 1e-6) { const d = Math.min(left, this.DT / clamp(G.slow || 1, 0.2, 1)); G.time += this.DT; G.clock += this.DT; Cam.step(this.DT); cpuTick(this.DT); f.M.step(this.DT); updateParticles(this.DT); for (const p of G.players) p.pendingAct = p.pendingJump = false; left -= d; } },
  show(v, mode, takes, t) {
    let n = 0, u = t; while (n < takes.length - 1 && u >= takes[n][0]) u -= takes[n++][0]; const key = mode + n; let f = this.films.get(key); if (!f || u < f.u - 1e-3) { f = this.film(v, mode, n, takes[n]); this.films.set(key, f); } while (this.films.size > 6) this.films.delete(this.films.keys().next().value);
    const c = v.ctx, M = f.M, paint = Backdrop.draw, small = FILM.small; c.save();
    try {
      this.borrow(f, () => { this.play(f, u - f.u); f.u = u; v.t = G.clock; v.game(() => {
        ctx.scale(v.W / W, v.W / W); FILM.small = 0.6; Backdrop.draw = name => { ctx.save(); ctx.scale(W / v.W, W / v.W); v.scene(name, Cam.x * Cam.z * v.W / W, { y: Backdrop.spot(0.3, 1e6).oy * v.W / W }); ctx.restore(); }; M.backdrop(); ctx.save(); ctx.scale(Cam.z, Cam.z); ctx.translate(-Cam.x, -Cam.y); M.draw(); drawParticles(); if (M.drawTop) M.drawTop(); ctx.restore();
      }); });
    } finally { Backdrop.draw = paint; FILM.small = small; v.t = t; c.restore(); }
  },
  // On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the film stands still and
  // the card shows the last whole picture (first of all a turning reel), never cars without a street. (Like pw37Whole of World 37.)
  card(name, spec) {
    const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
    definePreview(name, Object.assign(spec, { draw: (v, t) => {
      const c = v.ctx, cv = c.canvas, now = performance.now(); if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
      const h = v.pw36 && v.pw36.name === name ? v.pw36 : (v.pw36 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 }); if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
      if (h.at >= 0 || !h.last) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries)); // (every waiting card has its turn in each frame, a longer one each time)
      const u = v.t = h.at >= 0 ? h.at : mod(t - h.lag), was = PV.busy; PV.busy = false; draw(v, u); const missing = PV.busy; PV.busy = was || missing;
      if (!missing) {
        h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; } if (h.done) return; // (once round without a gap: no copies any more)
        if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
        const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
      }
      h.at = u; h.from = now; h.tries++; h.done = false; c.save(); c.globalAlpha = 1;
      if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
      else { const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#4a3a34'); g.addColorStop(1, '#261d1c'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); PV.paced = false; v.pic('reel', [-26, -26, 26, 26], this.reel, v.W / 2, v.H / 2, 1.1, { rot: now / 900 }); PV.paced = true; }
      c.restore();
    } }));
  },
  reel(c) { const K = FPEN; K.body(c, K.ell(0, 0, 23, 23), '#b98a4a', { w: 1.8 }); K.flat(c, K.ell(0, 0, 18.6, 18.6), '#a5783e', 1); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; K.body(c, K.ell(Math.cos(a) * 11.6, Math.sin(a) * 11.6, 4.7, 4.7), '#2c211f', { w: 1.2 }); } K.body(c, K.ell(0, 0, 3.6, 3.6), '#e2c07a', { w: 1.2 }); },
};

// ----- BEGIN 36-1 Car Chase, Take One -----
// Two cars after the magpies' laundry van: through the painted street and out of the studio, over the hills, through a store and over the roofs.
{
  const at = (cp, far) => (st, M) => { st.cp = cp; M.rewind(st); st.veil = 0; st.v = 700; if (far) st.far = far; };
  PW36.card('Car Chase, Take One', {
    blurb: 'Your own car each: chase the reel robbers out of the studio, through a store and over the roofs, and squeeze their van between you.',
    loop: 11.2, still: 1.4,
    draw(v, t) { PW36.show(v, 'takeone', [[2.8, at(1), 1], [2.8, at(5), 1], [2.8, at(8), 1], [2.8, at(11), 1]], t); },
  });
}
// ----- END 36-1 Car Chase, Take One -----

// ----- BEGIN 36-2 Backlot Tram Runaway -----
// Pip lays the track in front of the runaway tram, Bo hauls it up behind and throws it forward: the western, the moon, the jungle, the little town.
{
  const at = cp => (st, M) => { st.cp = cp; M.rewind(st); st.veil = 0; };
  PW36.card('Backlot Tram Runaway', {
    blurb: 'The studio tram has no brakes and no more rails! Pip lays the track in front, Bo hauls it up behind and throws it forward.',
    loop: 11.2, still: 1.4,
    draw(v, t) { PW36.show(v, 'tramrun', [[2.8, at(1), 1], [2.8, at(3), 1], [2.8, at(5), 1], [2.8, at(7), 1]], t); },
  });
}
// ----- END 36-2 Backlot Tram Runaway -----

// ----- BEGIN 36-3 Stunt Double Fall -----
// Hand in hand through the roof of the hotel and its floors of sugar glass, down the shaft with the lift on their heels, along the front of
// the toppling tower, and into the airbag in the middle of the set.
{
  const from = y => (st, M) => { st.act = 1; for (const h of st.P) Object.assign(h, { on: null, x: SF.C + (h.id ? 60 : -60), y, vy: 380, safe: 1 }); for (const r of st.rows) if (r.y <= y) { r.done = 3; if (r.name === 'hatch') { r.broke = 0.1; r.hole = [SF.C, 156]; } } void M; }, slope = cp => (st, M) => { st.act = 1; st.cp = cp; M.rewind(st); st.veil = 0; };
  PW36.card('Stunt Double Fall', {
    blurb: 'One long fall from an airship to an airbag: hold hands to smash the sugar glass, let go to slip through the steel.',
    loop: 12.6, still: 2.75,
    draw(v, t) { PW36.show(v, 'stuntfall', [[4, from(SF.ROOF - 900)], [2.6, slope(1), 0.6], [2.4, slope(6), 0.6], [3.6, slope(10), 4.3]], t); },
  });
}
// ----- END 36-3 Stunt Double Fall -----

// ----- BEGIN 36-4 Stunt Show Showdown -----
// Bikes over the buses, turns off the high board, two old planes and their ribbons, and the big trampoline at night.
{
  const act = n => (st, M) => { M.resetRound(n, { wins: [0, 0], round: n }); M.go(); };
  PW36.card('Stunt Show Showdown', {
    blurb: 'Five acts, three judges: bikes over buses, a high dive, an air show, a giant trampoline and a finale that blows up.',
    loop: 11.6, still: 1.5,
    draw(v, t) { PW36.show(v, 'stuntshow', [[3.2, act(1), 2.4, 1], [2.8, act(2), 1.6, 1], [2.8, act(3), 3, 1], [2.8, act(4), 5, 1]], t); },
  });
}
// ----- END 36-4 Stunt Show Showdown -----
