#!/usr/bin/env node
// World 27 next to a simulated person: 1-player mode with the computer as partner (27-1 to 27-3) or opponent (27-4) and
// somebody human-like at the other controls. It looks for stalls, soft locks, errors, falls that hit again and again at the
// same place, and a partner that stands about or trembles.
//
// Usage: node tools/w27/people.js <27-1|27-2|27-3|27-4> [--styles=good,slow,...] [--as=0,1] [--seeds=1,2] [--max=420] [--jobs=4]
//                                 [--skill=easy|normal|hard]  (the opponent in 27-4)  [--trace=2] [--shots=dir] [--quiet] [--fast]
//        node tools/w27/people.js 27-3 --runs=good0s1,slow1s2      picks runs one by one
//        node tools/w27/people.js 27-3 --heap --styles=reader,slow [--step=30] [--only=ball:bale:-30]   each run begins at one job of the crane, with
//            something else lying on the thing it needs (or on the scale, or on the socket) or right beside it, in every way; it ends as that job is done (90 s at most)
// --fast keeps one page for all runs of a worker: three times as quick, for hundreds of runs with many seeds. Play a bad one again without it.
// --two[=style] puts a second person (else: as slow as the first) in place of the computer: does everything still work for two people at one keyboard?
// --back sets one of the two (the suit, a runner, Bo) back on a place where they stood before, again and again, whenever they have got somewhere since
// --shots draws the level (light and all) four times a simulated second, so that an error in the drawing counts too, and
// saves a sheet of small pictures per run. Without it nothing is drawn and a run takes a second or two.
//
// Everybody but the reader and the masher knows the level as the computer does, but plays it like a person: presses come late, and
//   good    is quick enough and rarely looks away          slow    reacts after a third of a second and thinks for a while
//   waiter  now and then puts the hands in the lap         wander  strolls off the wrong way and hops about
//   rusher  pushes ahead, jumps and hits all the time      mixed   is somebody else every 10 to 25 s
//   reader  has never seen the level: presses only what the hints on the screen say, and otherwise walks on to the right
//   away    puts the controls down for 25 to 50 s, wherever that is, and then comes back
//   holder  keeps one or two keys down for 3 to 9 s at a time        chaos   presses anything about half of the time
//   tail    likes to stay far behind the other one          front   keeps standing right where the other one wants to go
//   idle    never touches a key; kright, kleft, kjump, kact, kdown, krj (right and jump), kra (right and button) hold theirs down
//           from beginning to end (those needn't finish a level that takes two, and headway is only watched for the others)
//   masher  presses anything (it needn't finish, but nothing may break)
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place, or makes no headway for 40 s
// (90 s beside somebody who is away or stays behind). "turned" is how often the computer went the other way (5 px or more)
// within 4 s: more than about 8 looks like trembling.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', ''), quiet = args.includes('--quiet');
if (!/^27-[1-4]$/.test(code || '')) { console.log('usage: people.js <27-1|27-2|27-3|27-4> [--styles=] [--as=] [--seeds=] [--runs=] [--max=] [--skill=] [--jobs=] [--trace=] [--shots=] [--heap]'); process.exit(1); }
const list = [], picked = opt('runs', '');
if (picked) for (const r of picked.split(',')) { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else for (const s of opt('seeds', '1').split(',')) for (const st of opt('styles', 'good,slow,waiter,wander,rusher,mixed').split(',')) for (const as of opt('as', '0,1').split(',')) list.push([st, +as, +s]);

const fast = args.includes('--fast'), heaped = args.includes('--heap'); if (heaped) for (const r of list.splice(0)) for (const [need, other] of [['car', 'bale'], ['car', 'ball'], ['ball', 'bale'], ['ball', 'car'], ['battery', 'bale'], ['battery', 'ball'], ['battery', 'car'], ['gas', 'bale'], ['scale', 'bale'], ['scale', 'ball'], ['socket', 'bale'], ['socket', 'ball'], ['socket', 'car']]) for (let dx = -120; dx <= 120; dx += +opt('step', 30)) if (!opt('only', '') || opt('only', '').split(',').includes([need, other, dx].join(':'))) list.push([...r, [need, other, dx]]);

// runs in the page: one game from beginning to end
async function play({ code, style, as, seed, maxT, skill, trace, shots, heap, back, two }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random, versus = P.LEVELS[i].kind === 'versus';
  window.requestAnimationFrame = () => 0; __seed(seed * 7919 + as * 131 + style.length * 17 + style.charCodeAt(0)); __step = true; P.K3D.noRender = true; document.getElementById('overlay').style.display = 'none';
  G.manual = true; CPU.errs.clear(); CPU.st = [{}, {}]; CPU.last = [{}, {}]; CPU.filter = null; CPU.skillOf = [null, null]; if (versus) CPU.skillOf[1 - as] = skill; CPU.cfg.players = two ? 2 : 1; CPU.cfg.human = as; G.cpuOn = two ? [false, false] : as ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i);
  const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), M = G.lmode, st = () => G.mst;
  // where somebody is: at 27-1 both sit in the suit, at 27-3 Pip in the crane's cab
  const job = heap && lay(heap);
  // the crane at one of its jobs, with `other` let down dx beside the middle of what it needs; says when that job is done
  function lay([to, other, dx]) {
    const S = G.mst, MC = M.test.MC, need = { scale: 'car', socket: 'battery' }[to] || to, spot = MC[to], open = { car: [], ball: ['g1'], battery: ['g1', 'w0', 'w1', 'w2'], gas: ['g1', 'w0', 'w1', 'w2', 'l0', 'l1', 'l2', 'g2', 's0', 's1', 's2', 's3'] }[need]; for (let k = 0; k < 60; k++) { P.step(DT); G.clock += DT; }
    if (S.held) M.drop(S, true); S.fly = null; if (open.length) S.g1 = true; for (const b of S.B) if (open.includes(b.id)) M.clearBlock(S, b);
    if (need === 'gas') { S.power = 99; S.ring = 3; S.part = 4; S.boss = { x: MC.maw, v: 0, jaw: 0, t: 9, hurt: 0, eat: 0, open: 1, cyc: 0 }; for (const z of S.T) if (z.kind !== 'bale') { z.dead = true; z.m.off = true; } M.thing(S, 'gas', 8800, MC.F, {}); }
    const thing = S.T.find(z => z.kind === need && !z.dead && !z.food), mid = spot ? (to === 'scale' ? 960 : spot) : thing.x + thing.w / 2, z = S.T.find(b => b.kind === other && !b.dead && !b.food && b !== thing) || M.thing(S, other, mid, MC.F, { col: '#4a7472' });
    const put = () => { Object.assign(z, { x: mid + dx - z.w / 2, y: spot ? MC.F - z.h : thing.y - z.h - 2, vx: 0, vy: 0, rest: false }); }; put(); if (other === 'car') z.food = false; if (M.tiles(z.x, z.y, z.w, z.h)) return () => true; // (no room for it there)
    const x = to === 'scale' ? 400 : mid + (need === 'gas' ? 260 : -260), y = to === 'socket' ? 180 : 300; Object.assign(S.C, { x, v: 0, L: y - MC.RY }); Object.assign(S.M, { x, y, vx: 0, vy: 0 }); Object.assign(G.players[1], { x: x - 11, y: y - 27, vx: 0, vy: 0 }); CPU.st = [{}, {}]; if (to === 'socket') { S.ring = 3; Object.assign(thing, { x: x - thing.w / 2, y: y + MC.MH }); M.hold(S, thing); }
    return { car: () => S.g1, ball: () => S.B.find(b => b.id === 'w0').gone, battery: () => (to === 'socket' ? S.power : S.ring) > 0, gas: () => S.fed > 0 }[need];
  }
  const place = p => ({ '27-1': () => st().M.x, '27-2': () => st().H[p.id].x, '27-3': () => (p.id ? p.x + p.w / 2 : st().C.x), '27-4': () => st().R[p.id].x })[code]();
  // what the hints say, for the reader
  let hints = []; const was = HUD.prompt; HUD.prompt = function (k, key, text) { hints.push([key, text, k]); return was.apply(this, arguments); };
  const wasP = HUD.point; HUD.point = function (x, y, o = {}) { hints.push(['>', x, y, o.col]); return wasP.apply(this, arguments); };
  // how a person fights in 27-4 (the brain's own numbers, see SK there), whatever the computer's skill is made of; LAG comes on top
  const FIGHTER = { see: 0.62, miss: 0.14, rate: 2.7, lag: 0.17, duck: 0.4, big: 0.6, idle: 0.07, part: 0.9 };
  const LAG = { good: 0.1, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.15, holder: 0.15, chaos: 0.15, tail: 0.15, front: 0.15 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' };
  const EVERY = { good: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8], tail: [15, 0.8], front: [15, 0.8] }; // [seconds between two breaks, seconds of a break]
  // one person at the controls of hero `as`: what they press now, frame by frame
  function human(as, style) {
  const me = G.players[as], pal = G.players[1 - as], mine = {}, q = { late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, snext: 4 + R() * 6, rush: 0, rnext: 3 + R() * 4, tap: 0, held: 0, kind: style, knext: 0, pace: 0.6 + R() * 0.8, taps: 0.12 + R() * 0.1 };
  function reader() {
    q.tap += DT; if (q.tap > q.taps) { q.tap = 0; q.beat = !q.beat; hints = []; const n0 = HUD.pts.length; try { if (M.hud) M.hud(); } catch (e) { console.error('hud', e); } HUD.pts.length = n0; q.seen = hints.filter(h => (h[0] === '>' ? h[3] !== PCOL[1 - as] : h[2] === as)); const x = place(me); q.still = Math.abs(x - q.x0) < 4 ? (q.still || 0) + 0.16 : 0; q.x0 = x; }
    const o = {}, keys = (q.seen || []).filter(h => h[0] !== '>'), goal = (q.seen || []).filter(h => h[0] === '>').sort((a, b) => Math.abs(a[1] - q.x0) - Math.abs(b[1] - q.x0))[0], arrow = goal && goal[1] - q.x0;
    for (const [key, text] of keys) { if (code === '27-1' && /^let go/i.test(text)) continue; const x = [].concat(key).pop(), n = x === 'hop' ? 'jump' : x; o[n] = n === 'act' || n === 'jump' ? /hold/i.test(text) || q.beat : true; }
    if (code === '27-3' && as && !st().fly && st().mm.on[1] && !keys.length) return {}; // (rides along)
    if (!o.left && !o.right) { if (arrow !== undefined) { if (Math.abs(arrow) > 22) o[arrow > 0 ? 'right' : 'left'] = true; } else if (!keys.length || q.still > 1.5 || keys.every(k => k[0] === 'down')) o.right = Math.sin(G.time * q.pace) > -0.6; }
    if ((o.left || o.right) && q.still > 0.5) { o.jump = q.beat || me.vy < 0; if (q.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = q.beat; } return o; // (at a wall one jumps, and in the end tries the button)
  }
  const fits = { // spells of doing something else; null = back to playing
    wander() { return { left: q.dir < 0, right: q.dir > 0, jump: Math.sin(q.stray * 5) > 0.8 }; },
    rusher() { return { right: true, jump: Math.sin(q.stray * 9) > 0.2, act: Math.sin(q.stray * 13) > 0.5 }; },
    holder() { return q.out; }, chaos() { return q.out; }, tail() { return place(me) > place(pal) - 520 ? {} : null; },
    front() { const d = place(pal) + q.dir * 24 - place(me); return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0, jump: Math.abs(d) > 60 && Math.sin(q.stray * 6) > 0.6 }; } };
  const SPELL = { wander: [1.2, 2.6, 5, 7], rusher: [1.5, 3, 3, 5], holder: [3, 6, 3, 5], chaos: [1.5, 4, 3, 5], tail: [8, 14, 6, 8], front: [5, 9, 5, 8] }; // [shortest, more, pause after it, more]
  // at the crane a second press undoes the first: nobody presses again before they have seen what came of it
  const once = on => { if (code !== '27-3') return on; q.wait = (q.wait || 0) - DT; if (on && q.wait <= 0) { q.wait = LAG[q.kind] + 0.45; q.press = 0.08; } q.press = (q.press || 0) - DT; return q.press > 0; };
  function person() {
    if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher'][Math.floor(R() * 5)]; } } const k = q.kind;
    if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
    if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, up: R() < 0.25, down: R() < 0.25, jump: R() < 0.35, act: R() < 0.5 }; } return q.out; }
    if (k === 'reader') return reader();
    const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: 0.7, partnerCpu: true, sk: versus ? FIGHTER : null })]) || {}, want = {}; for (const n of ['jump', 'act', 'down', 'up']) want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
    q.late.push(want); const L = q.late.length > LAG[k] / DT ? q.late.shift() : {}; while (q.late.length > LAG[k] / DT) q.late.shift(); const out = { left: !!o.left, right: !!o.right, jump: L.jump, act: once(L.act), down: L.down, up: L.up };
    if (out.jump && !q.jump0) q.held = 0.1 + R() * 0.28; q.jump0 = out.jump; q.held -= DT; if (q.held > 0) out.jump = true; // (nobody lets go of a key the moment it is down)
    const [every, len] = EVERY[k]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
    if (SPELL[k]) {
      const [a, b, c, d] = SPELL[k]; q.snext -= DT; if (q.snext <= 0) { q.stray = (a + R() * b) * (code === '27-3' && !as && k === 'rusher' ? 0.5 : 1); q.dir = R() < (k === 'wander' ? 0.35 : 0.7) ? 1 : -1; q.snext = q.stray + c + R() * d; q.tap = 0; }
      if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const s = R(); q.out = { left: s < 0.35, right: s > 0.55, up: R() < 0.2, down: R() < 0.2, jump: R() < 0.35, act: R() < 0.45 }; } const f = fits[k](); if (f) return f; }
    }
    return out;
  }
  return person;
  }
  const person = human(as, style), second = two ? human(1 - as, two) : null;
  // how far they are, as one string per level: when nothing new has come for long, nobody gets anywhere
  const sum = (L, f) => L.reduce((n, x) => n + f(x), 0), far = { '27-1': s => [Math.floor(s.M.x / 70), s.B ? [s.B.ph, s.B.hp, s.B.m === 'show'].join('/') : '', s.fin ? 1 : 0].join(), '27-2': s => [Math.floor(Math.max(s.H[0].x, s.H[1].x) / 70), Math.floor(Math.min(s.H[0].x, s.H[1].x) / 70), s.R.parts, s.R.m].join(), '27-3': s => [s.part, sum(s.B, b => (b.gone ? 0 : 1 + Math.max(0, Math.round((b.hp || 0) / 10)))), sum(s.T, x => (x.dead ? 0 : 1)), s.ring, s.fed, s.power ? 1 : 0, s.plate ? 1 : 0, Math.floor(s.M.x / 300), s.win > 0].join(), '27-4': s => [G.match.round, G.match.wins, s.stat.hits, s.A.look].join() }[code];
  const where = () => code === '27-4' ? JSON.stringify(st().R.map(B => [B.m, Math.round(B.x), Math.round(B.y), B.hp])) : code === '27-3' ? `crane ${Math.round(st().C.x)} magnet ${Math.round(st().M.x)},${Math.round(st().M.y)} Bo ${Math.round(pal.id ? pal.x : me.x)},${Math.round(pal.id ? pal.y : me.y)}` : code === '27-1' ? `suit ${st().M.m} ${Math.round(st().M.x)},${Math.round(st().M.y)}${st().B ? ' BRUTE ' + st().B.m + ' hp ' + st().B.hp : ''}` : JSON.stringify(st().H.map(z => [z.m, Math.round(z.x), Math.round(z.y)]));
  // --back: as soon as they have got somewhere, one of them (or the suit, or the crane) is set back on a place where they stood before, near or
  // far, and has to find the way again: people turn round, look for a bolt they missed and drop down holes
  const been = [[], []], ago = { t: 4 + R() * 4, n: 0, log: [], key: '' };
  function setBack() {
    const s = st(), pick = L => L.length && L[Math.floor((R() < 0.5 ? 0.75 + R() * 0.25 : R()) * L.length)];
    if (code === '27-1') { const M1 = s.M, zone = x => (s.sun ? 1 : 0) + (x > 11100 ? 1 : 0); // (nobody gets back down the shaft or over the cable)
      if (n % 24 === 0 && M1.m === 'go' && M1.on && !s.lock) been[0].push([M1.x, M1.y, zone(M1.x)]); if ((ago.t -= DT) > 0 || M1.m !== 'go' || !M1.on || s.lock || s.fin || s.B) return; const q = pick(been[0].filter(z => z[2] === zone(M1.x) && Math.abs(z[0] - M1.x) > 60)); if (!q || !M.floorAt(s, q[0], q[1] - 10, q[1] + 10)) return; ago.log.push([Math.round(M1.x), '>', Math.round(q[0])]); Object.assign(M1, { x: q[0], y: q[1] - 4, vx: 0, vy: 0, on: null, leap: false }); }
    else if (code === '27-2') { for (const z of s.H) if (n % 24 === 0 && z.m === 'run' && z.on && (z.on.who === z.who || z.on.who === 2) && !z.on.f && !['pad', 'lift', 'ingot', 'crumb', 'drum'].includes(z.on.kind)) been[z.who].push([z.x, z.y, z.on]); const z = s.H[ago.n % 2 ? as : 1 - as]; if ((ago.t -= DT) > 0 || s.scene || z.m !== 'run' || !z.on || z.on.f) return; const q = pick(been[z.who].filter(e => e[0] > Math.max(s.fall + 60, z.x - 900) && !e[2].gone && !e[2].off && Math.abs(e[0] - z.x) > 40 && e[0] < z.x + 40)); if (!q) return; ago.log.push([z.who ? 'Bo' : 'Pip', Math.round(z.x), '>', Math.round(q[0])]); Object.assign(z, { x: q[0], y: q[2].y, vx: 0, vy: 0, u: 0, on: q[2] }); }
    else if (code === '27-3') { const b = G.players[1]; if (n % 24 === 0) { if (b.grounded && !s.fly) been[1].push([b.x, b.y]); been[0].push([s.C.x]); } if ((ago.t -= DT) > 0 || s.fly || s.fling || s.win || s.boss || s.zapT > 0) return; const q = pick(been[1]); if (!q || M.tiles(q[0], q[1], 22, 26) || s.T.some(o => !o.dead && M.over(o, q[0], q[1], 22, 26))) return; ago.log.push(['Bo', Math.round(b.x), '>', Math.round(q[0]) + ',' + Math.round(q[1])]); Object.assign(b, { x: q[0], y: q[1] - 2, vx: 0, vy: 0, grounded: false, onMover: null }); }
    ago.n++; ago.t = 5 + R() * 9; ago.key = far(s); ago.wait = 1;
  }
  const best = new Set(), turns = [], lines = [], falls = {}, steps = Math.round(maxT / DT), pics = shots ? Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }) : null, pc = pics && pics.getContext('2d');
  let n = 0, since = 0, stall = 0, stuck = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0, shot = 0, fell = 0, next = 2 + seed % 3;
  const watch = () => {
    const key = far(st()), l = CPU.last[1 - as], X = place(pal), d = Math.abs(X - turn) < 5 ? 0 : Math.sign(X - turn); if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; stuck = key + ' ' + where(); }
    if (l.left || l.right || l.jump || l.act || l.down || l.up) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
    if (d) { turn = X; if (d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; } }
    if (G.falls > fell) { fell = G.falls; const z = Math.round(place(code === '27-3' ? G.players[1] : me) / 200) * 200; falls[z] = (falls[z] || 0) + 1; }
    for (const p of G.players) if (!isFinite(p.x + p.y + place(p)) || Math.abs(p.x) > 1e5 || Math.abs(p.y) > 1e5) odd = odd || `${p.id ? 'Bo' : 'Pip'} at ${p.x},${p.y} after ${(n * DT).toFixed(1)}s`;
    if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + where() + ' ' + [0, 1].map(k => Object.keys(G.players[k].input).filter(x => G.players[k].input[x]).join('+') || '-').join(' | '));
  };
  while (n < steps && G.mode === 'play' && !(job && job())) {
    for (let k = 0; k < 120 && n < steps && G.mode === 'play'; k++, n++) {
      cpuApply(me, person() || {}); if (second) cpuApply(pal, second() || {}); P.step(DT); G.clock += DT; watch(); if (back) { if (!ago.wait || !best.size || far(st()) !== ago.key && best.size > (ago.size || 0)) { if (ago.wait) { ago.wait = 0; ago.size = 0; } setBack(); if (ago.wait) ago.size = best.size; } }
      if (shots && n % 4 === 3) { __step = false; P.updateParticles(DT * 4); for (const h of [HUD.line, HUD.title]) if (h) h.t += DT * 4; if (n % 32 === 31) P.render(DT * 32); if (n * DT > next && shot < 36) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; next += shots; } __step = true; }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  if (shots) { __step = false; for (let k = 0; k < 3; k++) P.render(1 / 30); } HUD.prompt = was; HUD.point = wasP; __step = false; const res = G.results[i];
  return { ok: !!res || !!(job && job()), t: Math.round(n * DT), medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: res && !versus && res.medal && res.medal.values, versus: res && versus ? (res.winner === as ? 'person' : res.winner < 0 ? 'nobody' : 'computer') + ' ' + (res.rounds || []).join('-') : '', stall: Math.round(stall), stuck, idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), odd, falls, back: ago.n, last: ago.log.slice(-2).map(z => z.join(' ')).join('; '), errs: [...CPU.errs], end: far(st()) + ' ' + where(), lines, pic: shots ? pics.toDataURL('image/jpeg', 0.86) : '' };
}

(async () => {
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), sum = {}, places = {}; let bad = 0, done = 0; const total = list.length;
  // a new page for every run: nothing is left over from the one before, so a run repeats exactly (the many short ones of --heap and those with --fast share a page)
  const one = async ([style, as, seed, heap], worker) => {
    const errors = [], t0 = Date.now(), keep = heap || fast, old = keep && worker.page, page = old || await browser.newPage({ viewport: { width: 960, height: 540 } }); if (keep) { worker.page = page; page.removeAllListeners('console'); page.removeAllListeners('pageerror'); }
    page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: /.test(m.text())) errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
    if (!old) await page.addInitScript(() => { // a repeatable Math.random for the game's steps, another one for whatever is drawn
      const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
      let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__step ? a() : b());
    });
    if (!old) await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0)); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    const r = await page.evaluate(play, { code, style, as, seed, maxT: +opt('max', heap ? 90 : 420), heap, skill: opt('skill', 'normal'), trace: +opt('trace', 0), back: args.includes('--back'), two: args.includes('--two') ? style : opt('two', ''), shots: shots ? +opt('every', 5) : 0 }); if (!keep) await page.close();
    if (r.lines.length) console.log(r.lines.join('\n')); if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = /^(masher|idle|k[a-z]+)$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (/away|tail/.test(style) || args.some(a => a.startsWith('--two')) ? 90 : code === '27-3' && !as && /rusher|holder|chaos/.test(style) ? 150 : style === 'holder' ? 60 : 40) && !free ? 'STALL at ' + r.stuck : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++; done++;
    for (const k in r.falls) places[k] = (places[k] || 0) + r.falls[k]; const key = style + (r.versus ? '' : as); (sum[key] = sum[key] || []).push(r.versus ? r.versus.split(' ')[0] : r.t);
    if (!quiet || wrong) console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${heap ? `${heap[1]} at the ${heap[0]} ${heap[2]}: ` : ''}${r.ok ? (r.versus ? 'over: ' + r.versus : heap ? 'done' : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.stats ? JSON.stringify(r.stats).replace(/(\.\d)\d+/g, '$1') : ''} falls ${JSON.stringify(r.falls)} | ${args.includes('--back') ? `set back ${r.back}x (${r.last}), ` : ''} no headway ${r.stall}s, computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x in 4 s (at ${r.shakeAt}s) | ${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  };
  await Promise.all(Array.from({ length: +opt('jobs', shots ? 2 : 4) }, async () => { const worker = {}; while (list.length) await one(list.shift(), worker); }));
  for (const k in sum) console.log(' ', k.padEnd(9), typeof sum[k][0] === 'string' ? ['person', 'computer', 'nobody', ''].map(w => [w || 'open', sum[k].filter(x => x === w).length]).filter(x => x[1]).map(x => x.join(' ')).join(', ') : sum[k].join(' ') + ' s');
  if (Object.keys(places).length) console.log('  falls by place:', Object.entries(places).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k}: ${n}`).join(', '));
  console.log(`${code}: ${done - bad} of ${total} runs without a fault`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
