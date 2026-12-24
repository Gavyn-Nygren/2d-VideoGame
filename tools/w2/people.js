#!/usr/bin/env node
// World 2 beside a simulated person: every run is another person, who plays from start to end with the computer as partner
// (2-4: against it). The people see late, stand a little off, rest, wander, rush or fool about; they play Pip and Bo in turn.
// Three more kinds are no players at all: none (never touches a key), mash (any keys, all the time), hold-left (or right, up, down, jump:
// that key, all level long). A team level doesn't end with them, so for them only faults count; --max=120 is enough. In 2-4 look at who wins.
//   node tools/w2/people.js <2-2|2-3|2-4> [--runs=10] [--from=1] [--kind=good,slow,kid,rush,wander] [--opp=easy|normal|hard] [--log] [--shots=dir] [--max=600] [--no-light] [--why="js"] (prints that with every fault)
// A run is clean when the level was finished, nothing threw or was written to the console as an error, no position went wrong,
// the light stayed on, no picture came out blank, and the partner never left the person waiting (see `watch` of each level).
// Prints a line for every run and at the end how many clean runs there were in a row.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), runs = +opt('runs', 10), from = +opt('from', 1), kinds = opt('kind', 'good,slow,kid,rush,wander').split(','), max = +opt('max', 600), shots = opt('shots', ''), light = !args.includes('--no-light');

// in the page: who the person is, what they do, and what must not happen
function setup({ code, seed, kind, seat, opp }) {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; let s0 = (seed * 7919) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  const P = window.__pipbo, G = P.G, R = Math.random, r = (a, b) => a + (b - a) * R();
  const K = { good: { lag: r(0.16, 0.24), err: 5, tol: 13, rest: 0.02, silly: 0 }, slow: { lag: r(0.34, 0.5), err: 9, tol: 15, rest: 0.16, silly: 0 }, kid: { lag: r(0.28, 0.4), err: 15, tol: 22, rest: 0.05, silly: 0.22 }, rush: { lag: r(0.16, 0.24), err: 9, tol: 34, rest: 0, silly: 0.03, rush: true }, wander: { lag: r(0.22, 0.32), err: 8, tol: 15, rest: 0.05, silly: 0.05, wander: true } }[kind] || { lag: 0.2, err: 9, tol: 15, rest: 0, silly: 0, keys: kind === 'none' ? () => ({}) : kind === 'mash' ? (() => { let t = 0, o = {}; return dt => { if ((t -= dt) <= 0) { t = r(0.06, 0.5); o = {}; for (const k of ['left', 'right', 'up', 'down', 'jump']) o[k] = R() < 0.35; } return o; }; })() : () => ({ [kind.slice(5)]: true, jump: /up|jump/.test(kind) }) };
  const M = { seen: [], rest: 0, odd: 0, was: false }, S = window.__S = { bad: [], note: {}, words: {} }, bad = s => { if (K.keys && /^(no new storey|nothing changed|the partner (was off|let three)|the crown lay)/.test(s)) return; if (S.bad.length < 8 && !S.bad.includes(s)) { S.bad.push(s); if (window.__why) S.bad.push('why: ' + JSON.stringify((0, eval)(window.__why))); } }, L = window.__people[code]({ P, G, R, r, K, M, S, bad, seat });
  G.manual = true; if (opp) CPU.cfg.skill = opp; G.cpuOn = [seat !== 0, seat !== 1]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0; if (G.interstitial) G.interstitial = null;
  const press = dt => {
    const p = G.players[seat], i = p.input; let o = {}; M.seen.push(L.see(p)); while (M.seen.length > K.lag * 120) M.seen.shift();
    if (K.keys) o = K.keys(dt); else if (M.rest > 0) { M.rest -= dt; if (L.wake && L.wake(p, M.seen[0])) M.rest = 0; } else if (M.odd > 0) { M.odd -= dt; o = M.oddO; } else { if (R() < K.rest * dt) M.rest = r(0.8, 3); if (R() < K.silly * dt) { M.odd = r(0.2, 0.7); M.oddO = { left: R() < 0.4, right: R() < 0.4, jump: R() < 0.5, down: R() < 0.12 }; } o = L.act(p, M.seen[0], dt) || {}; }
    for (const k of ['left', 'right', 'up', 'down', 'jump', 'act']) if (k in i || o[k]) i[k] = !!o[k]; if (i.left && i.right) i.right = false; if (i.jump && !p.prevJump) p.pendingJump = true; p.prevJump = i.jump;
  };
  window.__go = until => {
    while (G.time < until && (G.mode === 'play' || G.mode === 'round')) { press(P.DT); const m0 = G.mode; P.step(P.DT); G.clock += P.DT; if (G.tickN % 4 === 0) P.updateParticles(P.DT * 4); if (L.watch) L.watch(P.DT); for (const p of G.players) if (![p.x, p.y, p.vx, p.vy].every(Number.isFinite)) bad('a position went wrong'); if (![Cam.x, Cam.y, Cam.z].every(Number.isFinite)) bad('the camera went wrong'); if (S.bad.some(b => /wrong/.test(b))) break; if (m0 !== G.mode && G.mode !== 'play') break; }
    return { mode: G.mode, t: G.time, at: L.at(), falls: G.falls };
  };
  window.__draw = () => { for (let i = 0; i < 2; i++) { for (const q of G.players) if (q.alive) P.heroAnim(q); P.render(P.DT); } const c = document.createElement('canvas'); c.width = 32; c.height = 18; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data; let s = 0, v = 0; for (let i = 0; i < d.length; i += 4) { const q = d[i] + d[i + 1] + d[i + 2]; s += q; v += q * q; } s /= d.length / 4; v = v / (d.length / 4) - s * s; if (s < 18 || v < 60) bad('a blank picture at ' + G.time.toFixed(0) + ' s'); };
  window.__shot = () => canvas.toDataURL('image/jpeg', 0.88);
}

// ---------- the people of each level: see (what they look at), act (the keys), watch (what must not happen), at (where they are)
const LEVELS_OF = {
  '2-2': ({ P, G, R, r, K, M, S, bad, seat }) => {
    const m = () => MODES.skytower, mid = p => p.x + p.w / 2; let alone = 0, since = 0, n0 = 0, n0w = 0, partnerOff = 0;
    const go = (o, p, x, tol) => { const d = x - mid(p) - p.vx * 0.09; if (Math.abs(d) > tol) o[d > 0 ? 'right' : 'left'] = true; return Math.abs(x - mid(p)) <= tol + 6; };
    return {
      see: p => { const st = G.mst, L = st.load; return { L: L && { x: m().cordX(st, seat), v: L.v, up: L.up }, mode: st.mode, cloud: st.cloud && { mode: st.cloud.mode, x: m().tx(st) + (st.cloud.tx || 0) }, sats: st.sats.map(s => ({ x: s.x, d: s.d, low: s.dy > -40 })), ape: st.ape && { mode: st.ape.mode, t: st.ape.t, own: st.ape.hits % 2, x: m().tx(st) + st.ape.paws[st.ape.hits % 2].x, y: st.ape.paws[st.ape.hits % 2].y, sw: m().tx(st) + st.ape.paws[st.ape.sw || 0].x, dir: st.ape.dir } }; },
      act(p, s, dt) {
        const st = G.mst, o = {}, top = m().tx(st), x = mid(p), hop = () => { if (p.grounded && !M.was) { o.jump = true; M.hold = r(0.16, 0.34); } }; if (!p.alive) return o; if (!p.grounded) { M.hold -= dt; o.jump = M.hold > 0 || (/fan|bounce/.test(m().roofOf(st)) && !st.ape); } M.was = p.input.jump && p.grounded;
        if (st.held[seat]) { if (K.err < 14 && s.L && st.mode === 'swing' && !st.held[1 - seat]) { const u = (top - s.L.x + m().sideOf(st, seat) * SK.mark) * 2 - s.L.v; if (Math.abs(u) > 60) o[u > 0 ? 'right' : 'left'] = true; } return o; }
        const a = s.ape; if (a && a.mode !== 'dizzy' && a.mode !== 'hat') {
          if (a.mode === 'aim' || a.mode === 'slam') { if (seat !== a.own) { if (a.y < -150) go(o, p, a.x > top ? a.x - 100 : a.x + 100, 8); else if (K.wander || K.rush) go(o, p, top + Math.sin(G.time * 1.7) * 90, 12); } else go(o, p, a.x > top ? a.x - 92 : a.x + 92, 10); return o; }
          if (a.mode === 'stuck' && seat === a.own) { const d = a.x - x; if (!p.grounded) { if (Math.abs(d) > 8) o[d > 0 ? 'right' : 'left'] = true; o.jump = p.vy < 0; return o; } if (Math.abs(d) < 52) { o[d > 0 ? 'left' : 'right'] = true; return o; } o[d > 0 ? 'right' : 'left'] = true; if (Math.abs(d) < 100) { hop(); M.hold = 0.4; } return o; }
          if (a.mode === 'sweep') { const d = (x - a.sw) * a.dir; if (d > 0 && d < 118) { hop(); M.hold = 0.4; } return o; } go(o, p, top + (seat ? 36 : -36), 14); return o;
        }
        if (s.cloud && s.cloud.mode === 'aim' && Math.abs(s.cloud.x - x) < 40 && !K.silly) { const d = x > s.cloud.x ? 1 : -1; if (Math.abs(x + d * 50 - top) < 112) o[d > 0 ? 'right' : 'left'] = true; else o[d > 0 ? 'left' : 'right'] = true; return o; }
        for (const q of s.sats) { const d = (x - q.x) * q.d; if (q.low && d > 0 && d < 120 && p.grounded) { hop(); M.hold = 0.4; return o; } if (!q.low && d > -20 && d < 130 && K.err < 14) return o; }
        if (n0 !== st.n || M.err === undefined) { M.err = r(-K.err, K.err); n0 = st.n; } const home = top + (s.L ? m().sideOf(st, seat) : seat ? 1 : -1) * SK.mark + M.err;
        if (K.wander) { M.wt = (M.wt || 0) - dt; if (M.wt <= 0) { M.wt = r(1, 4); M.wx = R() < 0.55 ? null : top + r(-100, 100); } if (M.wx) { go(o, p, M.wx, 10); return o; } }
        if (!p.grounded) { if (s.L && Math.abs(s.L.x - x) < 60 && Math.abs(s.L.x - x) > 7) o[s.L.x > x ? 'right' : 'left'] = true; return o; }
        const there = go(o, p, home, 7); if (s.mode === 'swing' && s.L && s.L.up > -30 && there) { const X = s.L.x + s.L.v * (K.lag * 0.75 + 0.2); if (Math.abs(X - x) < K.tol) hop(); } return o;
      },
      watch(dt) {
        const st = G.mst, q = G.players[1 - seat]; if (st.n !== n0w) { n0w = st.n; since = 0; } since += dt; S.note.slowest = Math.round(Math.max(S.note.slowest || 0, since)); if (since > 75) bad('no new storey for 75 s at ' + st.n);
        if (st.mode === 'swing' && st.held[seat] && !st.held[1 - seat]) alone += dt; else alone = 0; S.note.alone = Math.round(10 * Math.max(S.note.alone || 0, alone)) / 10; if (alone > 14) bad('the person hung alone for 14 s at storey ' + st.n);
        if (st.mode === 'swing' && !st.held[1 - seat] && q.alive && q.stun <= 0 && Math.abs(mid(q) - m().tx(st) - m().sideOf(st, 1 - seat) * SK.mark) > 60 && !st.ape && !st.cloud) partnerOff += dt; else partnerOff = 0; if (partnerOff > 5) bad('the partner was off its mark for 5 s at storey ' + st.n);
      },
      at: () => 'storey ' + G.mst.n, end: () => ({}),
    };
  },
  '2-3': ({ P, G, R, r, K, M, S, bad, seat }) => {
    const m = () => MODES.robopong, bell = () => (R() + R() + R() - 1.5) / 1.5; let since = 0, was = '', left = 0, idle = 0, lostP = 0, lostC = 0, ours = 5, last = null, gave = 0, st0 = null; S.note.lost = [0, 0];
    return {
      see: p => { const st = G.mst, q = st.pads[seat], fx = RP.face + RP.r, M3 = st.mega, run = st.runs[st.c], X = st.hx + RP.face - RP.cart; return { ph: st.ph, mega: M3 && M3.ph, by: M3 && M3.by, balls: st.balls.filter(b => b.vx < 0).map(b => ({ id: b.id, a: m().crosses(b, fx), at: G.time, sp: Math.hypot(b.vx, b.vy) })), rock: M3 ? M3.rock.filter(k => !k.back).map(k => ({ y: k.y, t: (k.x - fx) / Math.max(60, -k.vx), k: k.k })) : [], wall: st.ph === 'chase' && run && run.walls.filter(w => w.hp > 0 && w.k === seat && w.d > 0.15 && w.x + w.w + 30 > X).map(w => ({ w, solid: w.solid, x: w.x, y: w.y, h: w.h }))[0], bolt: st.ph === 'chase' && run && run.bolts.filter(b => !b.got && b.k === seat && b.x > X).map(b => ({ x: b.x, y: b.y }))[0] }; },
      act(p, s, dt) {
        const st = G.mst, o = {}, q = st.pads[seat], lane = seat ? RP.mid : RP.top; if (!s) return o; let to = null, swing = false;
        if (s.ph === 'chase' && st.ph === 'chase') { const X = st.hx + RP.face - RP.cart; if (s.bolt) to = s.bolt.y; if (s.wall) { const d = s.wall.x - X; if (s.wall.solid) { if (d < 40 + st.v * (0.1 + K.lag * 0.25)) swing = R() < 0.35; } else if (d < 360) to = s.wall.y === lane ? lane + 180 : lane + 52; } }
        else if (s.mega === 'push' || s.mega === 'open') { to = s.by + (seat ? 30 : -30); swing = R() < dt * (K.lag < 0.3 ? 9 : 6); }
        else {
          const B = s.balls.filter(b => seat ? b.a.y > RP.mid - 34 : b.a.y < RP.mid + 34).map(b => ({ id: b.id, y: b.a.y, t: b.a.t - (G.time - b.at), n: b.a.n, sp: b.sp })).concat(s.rock.filter(k => k.k === seat).map(k => ({ id: 'r', y: k.y, t: k.t, n: 0, sp: 300 }))).sort((a, b) => a.t - b.t)[0];
          if (B && B.t > -0.3) { if (M.id !== B.id) { M.id = B.id; M.off = bell() * (K.err * 2.6 + K.lag * 60 * (1 + B.n) * Math.max(0.7, B.sp / 600)); M.sw = R() < (K.silly ? 0.35 : 0.6); M.late = bell() * K.lag * 0.35; } to = B.y + M.off * clamp(B.t * 1.4 + 0.35, 0.35, 1); if (M.sw && B.t + M.late < 0.1 && Math.abs(B.y - q.y) < 70) swing = true; }
          else if (K.wander) { M.wt = (M.wt || 0) - dt; if (M.wt <= 0) { M.wt = r(0.5, 2); M.wy = lane + r(40, 190); } to = M.wy; } else if (K.rush && R() < dt * 2) swing = true;
        }
        if (to !== null) { const d = to - q.y, stop = q.vy * q.vy / (2 * RP.padA); if (d > 7 + K.err * 0.6 && !(q.vy > 0 && stop > d)) o.down = true; else if (d < -7 - K.err * 0.6 && !(q.vy < 0 && stop > -d)) o.up = true; } if (swing && !M.sp) o.right = true; M.sp = !!o.right; return o;
      },
      watch(dt) {
        const st = G.mst, key = [st.c, st.his, st.ph === 'mega' ? st.mega.ph + st.mega.hands.map(h => h.hp).join() : '', st.ph === 'chase' || st.ph === 'end'].join(); if (key !== was) { was = key; since = 0; } since += dt; S.note.slowest = Math.round(Math.max(S.note.slowest || 0, since)); if (since > 150) bad('nothing changed for 150 s at court ' + (st.c + 1) + ', lamps ' + st.his + ' ' + st.ph);
        if ((st.ph === 'play' || (st.ph === 'mega' && st.mega.ph === 'fight')) && !st.balls.length && !(st.mega && st.mega.rock.length)) idle += dt; else idle = 0; if (idle > 4) bad('no ball for 4 s at court ' + (st.c + 1));
        for (const b of st.balls) { if (![b.x, b.y, b.vx, b.vy].every(Number.isFinite)) bad('a ball position went wrong'); if (b.y < RP.top - 4 || b.y > RP.bot + 4) bad('a ball left the court at court ' + (st.c + 1)); if (b.vx < 0) last = { y: b.y, x: b.x, v: b.vx }; } if (st.ours < ours && last) { const k = last.y > RP.mid ? 1 : 0; S.note.lost[k === seat ? 0 : 1]++; } ours = st.ours;
        // the partner is asleep: a plain ball comes down in the middle of its half and its bat is nowhere near, three times running
        const c = 1 - seat, q = st.pads[c]; for (const b of st.balls) if (b.vx < 0 && b.x < RP.face + 14 && b.x > RP.face - 2 && !b._seen) { b._seen = 1; const mine = c ? b.y > RP.mid + 40 : b.y < RP.mid - 40; if (mine) { gave = Math.abs(b.y - q.y) > 110 ? gave + 1 : 0; if (gave > 2) bad('the partner let three balls go by at court ' + (st.c + 1)); } }
        if (q.y !== undefined && !Number.isFinite(q.y)) bad('a bat position went wrong');
      },
      at: () => 'court ' + (G.mst.c + 1) + ', his lamps ' + G.mst.his + ', ' + G.mst.ph, end: () => ({}),
    };
  },
  '2-4': ({ P, G, R, r, K, M, S, bad, seat }) => {
    // the person knows their way about the planks (the path finder's), but sees late, jumps a little off and loses heart now and then
    const N = {}, spots = () => { const g = G.level.grid, L = []; for (let y = 2; y < CROWN.rows - 1; y++) for (let x = 0; x < CROWN.cols; x++) if (g[y][x] === '.' && g[y - 1][x] === '.' && (g[y + 1][x] === '#' || g[y + 1][x] === '=')) L.push({ x: x * 30 + 15, f: (y + 1) * 30 }); return L; }, mid = p => p.x + p.w / 2, feet = p => p.y + p.h;
    let still = 0, sx = 0, sy = 0, lone = 0, lx = 0, ly = 0, round = 0, rT = 0, box = null; S.note.rounds = ''; S.note.still = 0; S.note.about = 0;
    return {
      see: () => { const st = G.mst, o = G.players[1 - seat], c = st.cr; return { c: { x: c.x, y: c.y, vx: c.vx, by: c.by, fly: c.fly }, o: { x: mid(o), f: feet(o), vx: o.vx, g: o.grounded }, z: st.zones.map(z => ({ ...z })), slime: st.cellar ? st.cellar.warn || st.cellar.up > 0 : 0 }; },
      act(p, s, dt) {
        const st = G.mst, o = {}; if (!s || !p.alive || p.stun > 0 || G.match.phase !== 'live') return o; const x = mid(p), f = feet(p), k = st.room.crown, mine = st.cr.by === seat, y1 = s.slime ? 425 : 582; CPU.last[seat] = { jump: !!M.was }; const done = q => { M.was = !!q.jump; return q; };
        const opt = { tol: 6 + K.err * 0.4, c0: 0, c1: 39, r0: 0, r1: 21, run: mine ? k.run : 1, jump: mine ? k.jump : 1 }; if (st.r === 0) opt.pads = this.pads || (this.pads = new Map(CROWN.rooms[0].pads.map(([a, b, v]) => [b * 40 + a, v]))); if (st.cellar) { opt.avoid = (tx, ty) => (ty + 1) * 30 > y1; opt.key = 'p' + y1; }
        const nav = (X, F) => { if (p.onMover && !p.tileGround) { const q = {}; if (F > f + 40 && p.onMover.thin) q.down = true; else { if (Math.abs(X - x) > 5) q[X > x ? 'right' : 'left'] = true; if (F < f - 30 || Math.abs(X - x) > 40) q.jump = !M.was; } return q; } return cpuNav(N, p, X, F, opt); };
        if (K.wander) { M.wt = (M.wt || 0) - dt; if (M.wt <= 0) { M.wt = r(1.5, 5); M.ws = R() < 0.5 ? null : spots()[(R() * spots().length) | 0]; } if (M.ws && !mine) return done(nav(M.ws.x, M.ws.f)); }
        // out of the way of trouble, when it is seen in time
        for (const z of s.z) { if (!(x > z.x0 - 14 && x < z.x1 + 14 && f > z.y0 + 2 && f < z.y1 + 24)) continue; const id = st.r + '|' + z.x0 + '|' + z.t0 + '|' + z.y0; if (M.zi !== id) { M.zi = id; M.zok = R() < (K.silly > 0.1 ? 0.3 : K.rush ? 0.5 : 0.75); } if (!M.zok) continue; if (z.x1 - z.x0 < 300) { o[x < (z.x0 + z.x1) / 2 ? 'left' : 'right'] = true; return done(o); } if (k.kind === 'frog' && mine) break; const q = spots().filter(q => !(q.f > z.y0 + 2 && q.f < z.y1 + 24)).sort((a, b) => Math.abs(a.x - x) + Math.abs(a.f - f) * 1.4 - Math.abs(b.x - x) - Math.abs(b.f - f) * 1.4)[0]; if (q) return done(nav(q.x, q.f)); }
        if (s.c.by === null) { const X = s.c.fly ? 600 : s.c.x; if (Math.abs(X - x) < 34 && s.c.y < f - 40 && s.c.y > f - 130 && p.grounded) { o.jump = !M.was; return done(o); } if (!p.grounded && Math.abs(X - x) < 90) { if (Math.abs(X - x) > 6) o[X > x ? 'right' : 'left'] = true; o.jump = p.vy < 0; return done(o); } return done(nav(clamp(X, 40, 1160), MODES.crownkeep.under(clamp(X, 40, 1160), Math.max(s.c.y, 90)))); }
        if (mine) { M.pt = (M.pt || 0) - dt; if (!M.ps || M.pt <= 0) { M.pt = r(0.7, 2) + (K.rest > 0.1 ? 1 : 0); const L = spots().filter(q => !(q.f > y1)); let b = -1e9; for (let i = 0; i < 12; i++) { const q = L[(R() * L.length) | 0], v = Math.min(500, Math.hypot(q.x - s.o.x, q.f - s.o.f)) - 0.4 * Math.hypot(q.x - x, q.f - f) + r(0, 200); if (v > b) { b = v; M.ps = q; } } } const q = nav(M.ps.x, M.ps.f); if (k.kind === 'feather' && p.vy > 0 && !p.grounded && R() < 0.98) q.jump = true; if (k.kind === 'rocket' && !p.grounded && p.vy > 0 && st.boost[seat] && R() < dt * 4) q.jump = !M.was; return done(q); }
        // after the wearer: level with them, over them, down
        const dx = s.o.x - x, dy = s.o.f - f; if (!p.grounded) { if (M.fly) { if (Math.abs(dx + M.off) > 8) o[dx + M.off > 0 ? 'right' : 'left'] = true; o.jump = p.vy < 0; if (dy > 40 && dy < 320 && Math.abs(dx) < K.tol + 6 && p.vy > -160 && !st.slam[seat]) o.down = R() < 0.4; return done(o); } return done(nav(s.o.x, s.o.f)); } M.fly = false;
        const F = s.o.g ? s.o.f : MODES.crownkeep.under(clamp(s.o.x, 20, 1180), s.o.f); if (Math.abs(F - f) > 45 || Math.abs(dx) > 150) return done(nav(s.o.x, F)); o[dx > 0 ? 'right' : 'left'] = true; if (Math.abs(dx) < 90) { o.jump = !M.was; if (o.jump) { M.fly = true; M.off = r(-1, 1) * K.err * 1.6; } } return done(o);
      },
      watch(dt) {
        const st = G.mst, m = G.match, c = st.cr, q = G.players[1 - seat]; if (m.history.length !== round) { round = m.history.length; S.note.rounds += (round > 1 ? ' ' : '') + (m.history[round - 1].winner === seat ? 'person' : m.history[round - 1].winner < 0 ? 'nobody' : 'computer') + ' ' + Math.round(rT) + 's'; rT = 0; } if (m.phase !== 'live') { still = lone = 0; box = null; return; } rT += dt; if (rT > 66) bad('a round went on for ' + Math.round(rT) + ' s in ' + st.room.name);
        // the computer asleep on its feet, or hanging about in one place far from the crown
        if (Math.abs(q.x - sx) > 5 || Math.abs(q.y - sy) > 5 || q.stun > 0 || !q.alive) { sx = q.x; sy = q.y; still = 0; } still += dt; S.note.still = Math.round(10 * Math.max(S.note.still, still)) / 10; if (still > 3.5 && still - dt <= 3.5) bad('the computer stood still for 3.5 s in ' + st.room.name + ' at ' + Math.round(q.x) + ',' + Math.round(q.y) + (c.by === q.id ? ', wearing the crown' : ', the crown at ' + Math.round(c.x) + ',' + Math.round(c.y) + (c.by === null ? ' loose' : '')) + ', the person at ' + Math.round(G.players[seat].x) + ',' + Math.round(G.players[seat].y));
        const far = c.by !== q.id && Math.hypot(c.x - q.x, c.y - q.y) > 170; if (!box || !far || Math.abs(q.x - box.x) > 110 || Math.abs(q.y - box.y) > 110) box = { x: q.x, y: q.y, t: 0 }; box.t += dt; S.note.about = Math.round(10 * Math.max(S.note.about, box.t)) / 10; if (box.t > 8 && box.t - dt <= 8) bad('the computer hung about for 8 s in ' + st.room.name + ' at ' + Math.round(q.x) + ',' + Math.round(q.y) + ', the crown at ' + Math.round(c.x) + ',' + Math.round(c.y));
        // a crown nobody can get, or anybody out of the room
        if (c.by !== null || c.fly || Math.abs(c.x - lx) > 6 || Math.abs(c.y - ly) > 6) { lx = c.x; ly = c.y; lone = 0; } lone += dt; if (lone > 14) bad('the crown lay about for 14 s in ' + st.room.name + ' at ' + Math.round(c.x) + ',' + Math.round(c.y));
        for (const p of G.players) if (p.alive && (p.x < -60 || p.x > 1260 || p.y > 740 || p.y < -500)) bad('somebody left the room ' + st.room.name + ' at ' + Math.round(p.x) + ',' + Math.round(p.y)); if (!st.room.open) for (const p of G.players) if (p.alive && (p.x < 26 || p.x + p.w > 1174)) bad('somebody stood in the wall of ' + st.room.name); if (![c.x, c.y].every(Number.isFinite)) bad('the crown position went wrong');
      },
      at: () => 'round ' + (G.match.history.length + 1) + ', ' + G.mst.score.map(v => v.toFixed(1)).join(' to '), end: () => ({}),
    };
  },
};

(async () => {
  if (!LEVELS_OF[code]) { console.log('no people for ' + code + '. There are: ' + Object.keys(LEVELS_OF).join(', ')); process.exit(1); }
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), out = [];
  const run = async i => {
    const seed = i * 31 + 7, kind = kinds[(i - 1) % kinds.length], seat = (i >> 1) + (i & 1) & 1 ? 0 : 1, page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = [];
    page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260))); page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /Lighting is off|is not defined|^Light of/.test(t)) errs.push(t.slice(0, 260)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (light ? '?lumen=1' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); await page.evaluate(`window.__people = { '${code}': ${LEVELS_OF[code].toString()} }`); await page.evaluate(w => { window.__why = w; }, opt('why', '')); await page.evaluate(setup, { code, seed, kind, seat, opp: opt('opp', '') });
    let q; for (let s = 4; s <= max; s += 4) { q = await page.evaluate(s => { const q = window.__go(s); window.__draw(); return q; }, s); if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${String(i).padStart(2, '0')}-${String(s).padStart(3, '0')}.jpg`), Buffer.from((await page.evaluate(() => window.__shot())).split(',')[1], 'base64')); } if (q.mode !== 'play' && q.mode !== 'round') break; if (errs.length) break; }
    const S = await page.evaluate(() => window.__S), bad = [...S.bad, ...errs]; if ((q.mode === 'play' || q.mode === 'round') && kind in { good: 1, slow: 1, kid: 1, rush: 1, wander: 1 }) bad.push('not finished: ' + q.at); out[i - from] = !bad.length;
    console.log(`${code} run ${String(i).padStart(2)} ${kind.padEnd(6)} plays ${seat ? 'Bo ' : 'Pip'} ${bad.length ? 'FAULT' : 'clean'} ${q.mode} ${q.t.toFixed(0)} s, falls ${q.falls}, ${JSON.stringify(S.note)}${bad.length ? '\n    ' + bad.join('\n    ') : ''}`); await page.close();
  };
  const list = Array.from({ length: runs }, (_, k) => from + k), work = async () => { while (list.length) await run(list.shift()); }; await Promise.all([work(), work(), work()]); await browser.close();
  let row = 0, best = 0; for (const ok of out) { row = ok ? row + 1 : 0; best = Math.max(best, row); } console.log(`${code}: ${out.filter(Boolean).length} of ${out.length} runs clean, ${best} in a row`);
})();
