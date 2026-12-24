/* Pip & Bo - Level previews for World 36 Movie Studio. Each level's preview sits between
   its own BEGIN/END lines.
   All four show the levels themselves: short pieces of a real run, played by the two computers from a place in the level
   that is said here, unheard and in a game of its own, and drawn by the level's own painters (at 0.6 of their size). */
'use strict';

// PW36.show(v, mode, takes, t): takes = [[seconds, start(st, M), ahead, versus], ...], one after the other, with a cut between them. start puts
// the level where the take begins; ahead: seconds that are played before it is seen.
const PW36 = {
  films: new Map(), DT: 1 / 120, off: () => {},
  // everything the level may touch while it plays or is drawn, taken away and brought back
  borrow(f, fn) {
    const no = this.off, keep = [G, Cam, HUD, CPU].map(q => [q, Object.assign({}, q)]), own = [[Sfx, 'play'], [Lumen, 'lamp'], [Lumen, 'look'], [Lumen, 'flash'], [Lumen, 'mark']].map(([q, k]) => [q, k, Object.getOwnPropertyDescriptor(q, k)]), chance = Math.random;
    try {
      for (const [q, k] of own) q[k] = no; Math.random = () => { f.dice = (f.dice * 16807) % 2147483647; return f.dice / 2147483647; }; Object.assign(G, f.G); Object.assign(Cam, f.cam); Object.assign(CPU, f.cpu); return fn();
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
    // the cut from one take to the next
    const k = Math.max(1 - u / 0.12, 1 - (takes[n][0] - u) / 0.1); if (k > 0) { c.fillStyle = `rgba(24,16,20,${Math.min(1, k).toFixed(3)})`; c.fillRect(0, 0, v.W, v.H); }
  },
};

// ----- BEGIN 36-1 Car Chase, Take One -----
// Two cars after the magpies' laundry van: through the painted street and out of the studio, over the hills, through a store and over the roofs.
{
  const at = (cp, far) => (st, M) => { st.cp = cp; M.rewind(st); st.veil = 0; st.v = 700; if (far) st.far = far; };
  definePreview('Car Chase, Take One', {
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
  definePreview('Backlot Tram Runaway', {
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
  definePreview('Stunt Double Fall', {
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
  definePreview('Stunt Show Showdown', {
    blurb: 'Five acts, three judges: bikes over buses, a high dive, an air show, a giant trampoline and a finale that blows up.',
    loop: 11.6, still: 1.5,
    draw(v, t) { PW36.show(v, 'stuntshow', [[3.2, act(1), 2.4, 1], [2.8, act(2), 1.6, 1], [2.8, act(3), 3, 1], [2.8, act(4), 5, 1]], t); },
  });
}
// ----- END 36-4 Stunt Show Showdown -----
