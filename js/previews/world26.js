/* Pip & Bo - Level previews for World 26 Circus Big Top (see js/previews/preview-core.js for how to write one).
   Every preview is three short pieces of the real level, really played: the level's own rules run from the start of the piece
   to the moment that is shown, with the computer's brains at the keys (pw26Play). pw9Pieces and pw9Cut (js/previews/world9.js)
   paint the pieces a few pictures at a time and cut from one to the next. */
'use strict';

const pw26Plays = {};
LOST.push(() => { for (const k in pw26Plays) delete pw26Plays[k]; });
/* v, the level's name, which piece (n), how far into it (u seconds) and
     start(st, ps)   puts everything where the piece begins, after the level's own setup
     move(p, st, dt) moves a hero, for a level that leaves that to the game's own physics
     cam(st, ps)     { x, y, z } the middle of the picture and how near
     keys(st, p)     the keys, instead of the computer's: { left, right, jump, down, act }
     under(st)       drawn before the level's things, in the level's own px
   Sounds, words, rumbling and shaking stay off, and the game is left exactly as it was. */
function pw26Play(v, name, n, u, o) {
  const def = LEVELS.find(l => l.name === name), M = MODES[def.mode], brain = CPU.brains[def.mode], DT = 1 / 60, kits = [Movers, Pools, Props, Pickups], S = pw26Plays[name + n] || (pw26Plays[name + n] = { u: 9e9, L: null }), c = v.ctx;
  const was = { G: Object.assign({}, G), Cam: Object.assign({}, Cam), lists: kits.map(k => k.list), got: [Pickups.got, Pickups.total], CPU: Object.assign({}, CPU), random: Math.random, rumble }, off = [], mute = (obj, names) => { for (const k of names) if (typeof obj[k] === 'function') { off.push([obj, k, Object.prototype.hasOwnProperty.call(obj, k), obj[k]]); obj[k] = () => {}; } };
  c.save(); c.scale(v.W / W, v.W / W);
  v.game(() => { try {
    mute(Sfx, ['play']); mute(FX, Object.keys(FX)); mute(HUD, ['chapter', 'say', 'prompt', 'point', 'count', 'meter']); mute(Lumen, ['lamp', 'look', 'flash']); mute(W4, ['hold']); rumble = () => {};
    const fresh = u < S.u - 1e-4 || !S.L; if (fresh) { let s = 77 + n * 31; Object.assign(S, { u: 0, L: { def, grid: def.map.map(r => r.split('')), cols: def.map[0].length, rows: def.map.length, sw: {}, plates: [] }, st: {}, ps: [makePlayer(0), makePlayer(1)], lists: kits.map(() => []), brains: [{}, {}], last: [{}, {}], time: 0, random: () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, match: { phase: 'live', round: 1, wins: [0, 0], best: 3 } }); }
    Object.assign(G, { mode: 'preview', level: S.L, mst: S.st, lmode: M, players: S.ps, match: S.match, particles: [], falls: 0, time: S.time }); kits.forEach((k, i) => { k.list = S.lists[i]; }); CPU.last = S.last; Cam.on = true; Cam.cfg = Object.assign({}, def.cam);
    mute(Cam, ['reset', 'kick', 'punch', 'lock', 'show']); Math.random = S.random; if (fresh) { M.setup(S.st, S.L); o.start(S.st, S.ps, M); }
    while (S.u < u - 1e-4) {
      for (const p of S.ps) {
        const q = o.keys ? o.keys(S.st, p, S.u) : brain.think(S.brains[p.id], p, S.ps[1 - p.id], DT, { L: S.L, def, mst: S.st, room: 0, skill: 1, partnerCpu: true, first: !p.id, partnerIdle: 0, frozen: false, intro: false, time: G.time }) || {}, l = S.last[p.id], on = k => (q[k] === 'tap' ? !l[k] : !!q[k]), j = on('jump'), a = on('act');
        if (j && !l.jump) p.pendingJump = true; if (a && !l.act) p.pendingAct = true; Object.assign(p.input, { left: !!q.left && !q.right, right: !!q.right && !q.left, down: !!q.down, up: !!q.up, jump: j, act: a }); Object.assign(l, { jump: j, act: a });
      }
      G.time += DT; if (M.pre) M.pre(DT); if (o.move) for (const p of S.ps) o.move(p, S.st, DT); M.step(DT); S.u += DT;
    }
    S.time = G.time; Math.random = was.random; const q = o.cam(S.st, S.ps); Object.assign(Cam, { z: q.z, x: q.x - W / q.z / 2, y: q.y - H / q.z / 2, cx: q.x, cy: q.y, _art: 1 });
    c.save(); M.backdrop(); c.restore(); c.save(); c.scale(q.z, q.z); c.translate(-Cam.x, -Cam.y); if (M.back) M.back(); if (o.under) o.under(S.st); M.draw(); for (const p of S.ps) if (!p.hide) drawPlayer(p); if (M.drawTop) { c.save(); M.drawTop(); c.restore(); } c.restore();
  } finally {
    Math.random = was.random; rumble = was.rumble; for (const [obj, k, own, f] of off) if (own) obj[k] = f; else delete obj[k];
    Object.assign(G, was.G); for (const k in Cam) if (!(k in was.Cam)) delete Cam[k]; Object.assign(Cam, was.Cam); Object.assign(CPU, was.CPU); kits.forEach((k, i) => { k.list = was.lists[i]; }); [Pickups.got, Pickups.total] = was.got;
  } });
  c.restore();
}

/* ---------- 26-1 Trapeze Catch ---------- */
// through the ring of fire into Bo's hands; the elephant sends them up to the roof; and without a net to the chandelier
definePreview('Trapeze Catch', {
  blurb: 'Swing, let go, fly, get caught, and catch your friend in return.',
  loop: 8.4, still: 1.9,
  draw: pw9Pieces(2.8, 0, (v, t) => {
    const n = Math.min(2, Math.floor(t / 2.8)), u = t - n * 2.8, bar = (st, M, id, i, th, w, held) => { const b = st.bars[i], r = st.R[id]; Object.assign(b, { th, w, lift: 0 }); if (held) b.held = id; else b.by = id; Object.assign(r, { s: held ? 'held' : 'bar', b, last: b, t: 9, turn: held ? 0 : i === 7 ? 0 : 1, act: !held }); }, move = (p, st, dt) => {
      const r = st.R[p.id]; if (r.s === 'air') { p.vy += PHYS.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.grounded = false; const D = [st.deck, st.top].find(q => p.x + 22 > q.x && p.x < q.x + q.w); if (D && p.vy > 0 && p.y + 26 >= D.y && p.y + 26 < D.y + 60) { p.y = D.y - 26; p.vy = 0; p.grounded = true; } } else if (r.s === 'foot') p.vx = 0;
    };
    if (n === 0) pw26Play(v, 'Trapeze Catch', 0, u, { move, start(st, ps, M) { Object.assign(st, { part: 2, curtain: 1, cheer: 0.6 }); bar(st, M, 0, 7, -0.95, 0.6); bar(st, M, 1, 8, -0.1, 0.3); }, cam: (st, ps) => ({ x: clamp((ps[0].x + 5945) / 2, 5480, 5800), y: 1080, z: 1.12 }) });
    else if (n === 1) pw26Play(v, 'Trapeze Catch', 1, u, { move, start(st, ps) { Object.assign(st, { part: 3, curtain: 1, saw: 0.5 }); ps.forEach((p, i) => { p.x = [7566, 7604][i] - 11; p.y = TZ.floor - 26 - [22, 14][i]; p.face = 1; p.grounded = true; st.R[i].s = 'foot'; }); }, keys: () => ({}), cam: (st, ps) => ({ x: 7730, y: Math.min(TZ.floor - 215, (ps[0].y + ps[1].y) / 2 + 40), z: 1 }),
      under() { const c = ctx, y = TZ.floor; Quill.bare(() => { c.fillStyle = '#b8935c'; c.fillRect(6900, y - 2, 1700, 90); Quill.line(c, [6900, y - 2, 8600, y - 2], 2.2, '#3a2a22', { wob: 0 }); }); } });
    else pw26Play(v, 'Trapeze Catch', 2, u, { move, start(st, ps, M) { Object.assign(st, { part: 4, curtain: 1, dark: 1, net: [1, 1, 0], saw: 9 }); bar(st, M, 1, 14, 0.8, -1.9); bar(st, M, 0, 14, 0.8, -1.9, true); st.R[1].holdOn = true; }, cam: st => ({ x: 4030, y: st.deck.y - 90, z: 1.05 }) });
    if (n === 0 && u > 1.95 && u < 2.7) v.label('Caught!', 150, 40, 18, '#ffd86e'); if (n === 1 && u > 0.95 && u < 1.7) v.label('Lift-off!', 214, 52, 18, '#ffd86e');
    pw9Cut(v, u, 2.8);
  }),
});

/* ---------- 26-2 Clown Car Getaway ---------- */
// over the fair, picking up clowns; through the old town with the baker behind them; and past the full moon
definePreview('Clown Car Getaway', {
  blurb: 'A wobbling tower of clowns, a mad baker and one very small car.',
  loop: 8.4, still: 7.1,
  draw: pw9Pieces(2.8, 2, (v, t) => {
    const n = Math.min(2, Math.floor(t / 2.8)), u = t - n * 2.8, at = (st, x, v0, k) => { const D = st.D, c = st.c; Object.assign(D, { x, y: ccH(c, x), vx: v0, on: true, safe: x }); for (const q of c.T) if (q.x < x - 60) q.st = 1; st.L = Array.from({ length: k }, (_, i) => ({ v: i * 3 + 1, t: 9, pie: 0 })); st.t = 9; Object.assign(st.flags, { wall: 9 }); };
    if (n === 0) pw26Play(v, 'Clown Car Getaway', 0, u, { start(st) { at(st, st.c.sec[1].x + 330, 430, 4); st.part = 1; }, cam: st => ({ x: st.D.x + 130, y: ccH(st.c, st.D.x + 100) - 150, z: 1 }) });
    else if (n === 1) pw26Play(v, 'Clown Car Getaway', 1, u, { start(st) { const x = st.c.baker + 640; at(st, x, 440, 6); st.part = 2; st.flags.baker = 1; st.W.bags = 2; Object.assign(st.K, { on: true, x: x - 420, v: 440, t: 0.25 }); }, cam: st => ({ x: st.D.x - 90, y: ccH(st.c, st.D.x) - 180, z: 0.86 }) });
    else pw26Play(v, 'Clown Car Getaway', 2, u, { start(st) { at(st, st.c.moon - 260, 560, 7); Object.assign(st.flags, { wall: 9, baker: 1, van: 1, splash: 1 }); st.part = 4; }, cam: st => ({ x: st.D.x + 60, y: Math.min(ccH(st.c, Math.min(st.D.x, st.c.moon)) - 150, st.D.y - 70), z: 0.92 }) });
    if (n === 2 && u > 0.9 && u < 2.3) v.label('Wheee!', 72, 42, 18, '#fff0c4');
    pw9Cut(v, u, 2.8);
  }),
});

/* ---------- 26-3 Human Cannonball Tour ---------- */
// out of the cannon over the fair; along the rainbow above the clouds; and the rockets Bo lights at night
definePreview('Human Cannonball Tour', {
  blurb: 'One long flight, one fast truck and the biggest cannon in the world.',
  loop: 8.7, still: 7.3,
  draw: pw9Pieces(2.9, 2, (v, t) => {
    const n = Math.min(2, Math.floor(t / 2.9)), u = t - n * 2.9, at = (st, x, part) => { const c = st.c; for (const q of c.T) if (q.x < x - 200) { if (q.kind === 'gate') q.st = 2; else if (q.kind !== 'gun') q.st = 1; } Object.assign(st.T, { x, y: hcH(c, x), vx: 380, safe: x, on: true }); Object.assign(st, { part, t: 9 }); }, both = (st, up, z) => ({ x: (st.P.x + st.T.x) / 2 + 70, y: Math.min(hcH(st.c, st.T.x) - up, (st.P.y + st.T.y) / 2), z });
    if (n === 0) pw26Play(v, 'Human Cannonball Tour', 0, u, { start(st) { st.part = 0; st.t = 1.55; st.T.x = 760; st.P.t = 0.75; }, cam: st => ({ x: Math.max(610, (st.P.x + st.T.x) / 2 + 60), y: hcH(st.c, st.T.x) - 250, z: 0.78 }) });
    else if (n === 1) pw26Play(v, 'Human Cannonball Tour', 1, u, { start(st) { const q = st.c.T.find(k => k.kind === 'rainbow'); at(st, q.x - 40, 3); Object.assign(st.P, { m: 'fly', q: null, x: q.x - 110, y: q.y - 60, vx: 330, vy: 60, charge: 1 }); }, cam: st => both(st, 280, 0.7) });
    else pw26Play(v, 'Human Cannonball Tour', 2, u, { start(st) { const q = st.c.T.filter(k => k.look === 'fuse')[1]; at(st, q.x + 60, 4); q.st = 1; q.t = 1; for (const r of q.to) Object.assign(r, { fire: 1 + r.wait, st: 0, on: 1 }); Object.assign(st.P, { m: 'fly', q: null, x: q.x + 130, y: q.g - 330, vx: 330, vy: -160, charge: 1 }); }, cam: st => both(st, 240, 0.8) });
    if (n === 0 && u > 0.5 && u < 1.3) v.label('Boom!', 226, 40, 20, '#fff0c4');
    pw9Cut(v, u, 2.9);
  }),
});

/* ---------- 26-4 Stilt Race ---------- */
// over the elephants of the parade; poles that crash in the storm; and as giants through the paper moon
definePreview('Stilt Race', {
  blurb: 'Race on stilts that grow and shrink: step over elephants, duck under flags, become giants.',
  loop: 8.7, still: 1.6,
  draw: pw9Pieces(2.9, 0, (v, t) => {
    const n = Math.min(2, Math.floor(t / 2.9)), u = t - n * 2.9, go = (st, M, round, x, h, o = {}) => { M.resetRound(round, { wins: [0, 0] }); Object.assign(st, { go: 9, rt: 5, noHelp: true }); if (o.at) x = o.at(st.c); st.R.forEach((D, k) => { Object.assign(D, { F: null, x: x + (k ? -200 : 70), h: h * (k ? 0.86 : 1), v: 380, max: o.max || D.max }); D.y = srG(st.c, D.x) - D.h; D.up = SR.base - D.y; for (const q of st.c.T) if (q.x < D.x) { D.over.add(q.id); D.got.add(q.id); } }); M.feet(st, 0); }, mid = st => (st.R[0].x + st.R[1].x) / 2;
    if (n === 0) pw26Play(v, 'Stilt Race', 0, u, { start(st, ps, M) { go(st, M, 1, 0, 215, { at: c => c.T.find(q => q.kind === 'elephant').x - 230 }); }, cam: st => ({ x: mid(st) + 80, y: SR.base - 205, z: 1 }) });
    else if (n === 1) pw26Play(v, 'Stilt Race', 1, u, { start(st, ps, M) { go(st, M, 4, 0, 200, { at: c => c.T.find(q => q.kind === 'pole').x - 560 }); st.w.next = 9; }, cam: st => ({ x: mid(st) + 170, y: SR.base - 215, z: 0.95 }) });
    else pw26Play(v, 'Stilt Race', 2, u, { start(st, ps, M) { go(st, M, 5, 0, 690, { at: c => c.len - 900, max: 740 }); }, cam: st => ({ x: Math.min(mid(st) + 200, st.c.len - 40), y: SR.base - 470, z: 0.48 }) });
    pw9Cut(v, u, 2.9);
  }),
});
