#!/usr/bin/env node
// World 22 next to a simulated person: 1-player mode with the computer as partner (22-1 to 22-3) or opponent (22-4) and somebody
// human-like at the other controls. It looks for stalls, soft locks, errors, heroes inside rock and a partner that stands about.
//
// Usage: node tools/w22/people.js <22-1|22-2|22-3|22-4> [--styles=good,slow,...] [--as=0,1] [--seeds=1,2 or 1-20] [--max=480]
//                                 [--eval=js] [--watch=js]  (what it says about st at the end of a run, or on every line of the trace, is printed)
//                                 [--back]  (every 15 to 30 s one or both find themselves on an earlier spot)
//                                 [--skill=easy|normal|hard]  (the opponent in 22-4)  [--trace=2] [--words] [--shots=dir] [--runs=good0s1,slow1s2]
// --shots draws the level once a simulated second (so an error in the drawing counts too) and saves a sheet of small pictures
// per run. Without it nothing is drawn and a run takes a second or two. --words lists what was written and said on the way.
//
// --catch="hug: st.hugT; eel: st.eels.some(e => e.st === 'out')" (with --shots) draws rare moments instead: each one 0.1, 0.5, 1 and 1.8 s
// after it first came true, one row for each (--at=0.1,0.5 for other times). What never came true is listed.
//
// Everybody but the masher and the reader knows the level as the computer does, but plays it like a person: every key comes late, and
//   good    is quick enough and rarely looks away          slow    reacts after a third of a second and thinks for a while
//   keen    (for the race) plays well, but misses a quarter of what there is
//   waiter  now and then puts the hands in the lap         wander  strolls off the wrong way for a while
//   rusher  pushes ahead and hits the button all the time  mixed   is somebody else every 10 to 25 s
//   reader  has never seen the level: follows the arrows, presses what the hints say, looks for a way on, and otherwise stays by the partner
//   away    puts the controls down for 25 to 50 s, wherever that is, and then comes back
//   holder  keeps one or two keys down for 3 to 9 s at a time        chaos   presses anything about half of the time
//   tail    likes to do nothing until the other one is far away      front   keeps swimming right where the other one is
//   nobtn   steers well, but only finds the button after 20 s, every time it is wanted
//   idle    never touches a key; kright, kleft, kup, kdown, kact hold theirs down from beginning to end (those needn't finish)
//   masher  presses anything (it needn't finish, but nothing may break)
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place or in rock, or makes no headway for 45 s
// (90 s beside somebody who is away or stays behind, 75 s where a holder steers the submarine or the bell back and forth). "turned" is how often the computer went the other way (8 px or more) within 4 s,
// "out of the picture" the longest time that one of the heroes was not to be seen.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', ''), words = args.includes('--words');
if (!code) { console.log('usage: people.js <level code> [--styles=] [--as=] [--seeds=] [--max=] [--skill=] [--trace=] [--words] [--shots=] [--runs=]'); process.exit(1); }
const runs = opt('runs', ''), list = [], many = s => { const m = /^(\d+)-(\d+)$/.exec(s); return m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => +m[1] + i) : s.split(',').map(Number); };
if (runs) for (const r of runs.split(',')) { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else for (const s of many(opt('seeds', '1'))) for (const st of opt('styles', 'good,slow,waiter,wander,rusher,mixed').split(',')) for (const as of opt('as', '0,1').split(',')) list.push([st, +as, s]);

// plays one run in the page
async function play({ code, style, as, seed, maxT, skill, trace, words, shots, ask, watch, back, rare }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random;
  window.requestAnimationFrame = () => 0; __seed(seed * 7919 + as * 131 + style.length * 17 + style.charCodeAt(0)); __step = true; P.K3D.noRender = true; document.getElementById('overlay').style.display = 'none';
  G.manual = true; G.time = 0; G.clock = 0; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (P.LEVELS[i].kind === 'versus') CPU.skillOf[1 - as] = skill; CPU.cfg.players = 1; CPU.cfg.human = as; G.cpuOn = as ? [true, false] : [false, true]; delete G.results[i];
  P.loadLevel(i); G.introT = 0; if (G.mode === 'ready') G.mode = 'play'; __step = true;
  const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), mine = {}, M = G.lmode, st = G.mst, mode = G.level.def.mode;
  if (brain.reset) brain.reset(mine);
  // who is where: the thing each of the two moves
  const body = { subduo: k => (k ? st.claw : st.sub), diverope: k => (k ? st.bell : st.pip), shipwreck: k => st.h[k], dolphinrace: k => st.pl[k] }[mode], race = mode === 'dolphinrace';
  const LAG = { good: 0.12, keen: 0.14, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.16, holder: 0.16, chaos: 0.16, tail: 0.16, front: 0.16, nobtn: 0.18, reader: 0.22 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kup: 'up jump', kact: 'act', kdown: 'down' };
  const SK = { good: 0.95, keen: 0.85, slow: 0.4, waiter: 0.7, wander: 0.7, rusher: 0.7 };
  // in the race the good and the keen one don't play with the opponent's own strengths (js/cpu/levels/world22/dolphin-race.js), or
  // a change to those would change the person as well. good: sees everything, 2.5 s ahead, as nobody quite does; keen: a practised player
  const ME = { good: { react: 0.1, hz: 2.5, see: 1, lapse: 0, wait: 1e9, flip: 1, stars: 1.6, zoom: 5, start: 0.08, rush: 1500 }, keen: { react: 0.22, hz: 1.8, see: 0.75, lapse: 0.05, wait: 1e9, flip: 1, stars: 2, zoom: 1.6, start: 0.2, rush: 1000 } };
  const q = { kind: style === 'mixed' ? 'good' : style, late: [], next: 6 + R() * 10, pause: 0, snext: 4 + R() * 6, stray: 0, rnext: 2, rush: 0, knext: 8, tap: 0, out: {}, btn: 0, beat: false, rt: 0, seen: [] };
  // what the hints say, for the reader and for the list of words
  let hints = []; const was = HUD.prompt, wasP = HUD.point, said = {}, note = s => { if (words && !said[s]) said[s] = +G.time.toFixed(0); };
  HUD.prompt = function (k, key, text, o) { note((k ? 'Bo' : 'Pip') + ' [' + [].concat(key).join('+') + '] ' + text); if (k === as) hints.push([key, text]); return was.apply(this, arguments); }; HUD.point = function (x, y, o = {}) { if (o.id === undefined || o.id === as) hints.push(['>', x, y]); return wasP.apply(this, arguments); };
  const wasSay = window.cpuSay; window.cpuSay = function (p, s) { note((p.id ? 'Bo' : 'Pip') + ' says ' + s); return wasSay && wasSay.apply(this, arguments); };
  const look = () => { hints = []; const n0 = HUD.pts.length, a = ctx.globalAlpha; ctx.save(); try { if (mode === 'subduo') SUBDraw.top(st); else if (mode === 'diverope') ROPDraw.top(st); else if (mode === 'shipwreck') WRECKdraw.words(st); else DOLDraw.top(st); } catch (e) { console.error('hints: ' + e.message); } ctx.restore(); ctx.globalAlpha = a; HUD.pts.length = n0; return hints; };
  // steer the way a person does: towards a spot, letting go near it
  const toward = (x, y, o, tol = 26) => { const b = body(as), v = 0.28, dx = x - b.x - (b.vx || 0) * v, dy = y - b.y - (b.vy || 0) * v; if (Math.abs(dx) > tol) o[dx > 0 ? 'right' : 'left'] = true; if (Math.abs(dy) > tol) o[dy > 0 ? 'down' : 'up'] = true; return o; };
  function reader() { // (against a wall one tries another way for a moment)
    const o = readerGoes(), b = body(as); if (race) return o; if (q.jig > 0) { q.jig -= DT; return Object.assign({ act: o.act }, q.jd); }
    q.blk = (o.left || o.right || o.up || o.down) && Math.hypot(b.x - (q.bx || 0), b.y - (q.by || 0)) < 0.35 ? (q.blk || 0) + DT : 0; q.bx = b.x; q.by = b.y; if (q.blk > 0.8) { q.blk = 0; q.jig = 0.7; const d = Math.floor(R() * 4); q.jd = { left: d === 0, right: d === 1, up: d === 2, down: d === 3 }; } return o;
  }
  function readerGoes() {
    q.rt -= DT; if (q.rt <= 0) { q.rt = 0.16; q.beat = !q.beat; q.seen = look(); } const o = {}, keys = q.seen.filter(h => h[0] !== '>'), b = body(as), goal = q.seen.filter(h => h[0] === '>').sort((a, c) => Math.hypot(a[1] - b.x, a[2] - b.y) - Math.hypot(c[1] - b.x, c[2] - b.y))[0];
    for (const [key, text] of keys) for (const n of [].concat(key).slice(-1)) o[n] = n === 'act' ? /hold(:|ing)/i.test(text) || q.beat : true;
    if (mode === 'shipwreck' && as) { const g = WRECK.can(st); q.know = q.know || {}; if (g && o.act) q.know[g.kind] = 1; if (g && q.know[g.kind]) o.act = !!g.hold || q.beat; if (st.claw.on) o.act = true; } // (what one has done once one does again without being told)
    if (o.left || o.right || o.up || o.down) return o; if (goal) { toward(goal[1], goal[2] + (mode === 'subduo' && !as ? -70 : 26), o); return o; }
    // no arrow: where the way goes on, as one sees it
    if (mode === 'subduo') { const p = SUBD.plan(st); if (!as) { if (p.sx !== undefined) toward(p.sx, p.sy, o, 40); } else { const c = st.pearls.filter(z => !z.got).sort((a, d) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(d.x - b.x, d.y - b.y))[0]; if (c && Math.hypot(c.x - st.sub.x, c.y - st.sub.y) < 260) toward(c.x, c.y, o, 12); } }
    else if (mode === 'diverope') { const p = ROPD.plan(st); if (as) { if (p.bell) toward(p.bell[0], p.bell[1], o, 40); } else { const c = st.coins.filter(z => !z.got && Math.hypot(z.x - st.bell.x, z.y - st.bell.y) < 260).sort((a, d) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(d.x - b.x, d.y - b.y))[0]; if (c) toward(c.x, c.y, o, 12); else toward(st.bell.x, st.bell.y + 110, o, 40); } }
    else if (mode === 'shipwreck') { const p = WRECK.plan(st)[as ? 'bo' : 'pip'], other = st.h[1 - as]; if (/go|clear|duck|done|wait/.test(p.why)) toward(p.x, p.y, o, 8); else if (as) { const j = st.jars.filter(z => !z.open && Math.hypot(z.x - b.x, z.y - b.y) < 420)[0]; if (j) toward(j.x, j.y - 40, o); else toward(p.x, p.y, o, 60); } else toward(other.x + 50, other.y - 40, o, 60); }
    else { const z = Math.sin(G.time * 2.2); if (z > 0.35) o.down = true; else if (z < -0.2) o.jump = o.up = true; o.act = q.beat && G.time % 7 < 0.4; }
    return o;
  }
  function person() {
    if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher'][Math.floor(R() * 5)]; } } const k = q.kind;
    if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
    if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, up: R() < 0.3, down: R() < 0.3, jump: R() < 0.3, act: R() < 0.5 }; } return q.out; }
    let o, want = {}; if (k === 'reader') o = reader(); else o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: SK[k] || 0.75, sk: ME[k], partnerCpu: true })]) || {};
    for (const n of ['left', 'right', 'up', 'down', 'jump', 'act']) want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
    // (who takes hold of something that has to be held keeps the button down; the computer taps first and then holds)
    if (mode === 'shipwreck' && as) { const g = o.act === 'tap' && WRECK.can(st); if (g && g.hold) q.keep = 0.9; if (q.keep > 0) { q.keep -= DT; want.act = true; } }
    // buttons come late; steering less so, since one sees ahead where one is going
    q.late.push(want); q.way = q.way || []; q.way.push(want); let out = {}, way = {}; const lag = LAG[k] * (race ? 0.6 : 1) / DT; // (in a race one sees what is coming)
     if (q.late.length > lag) out = q.late.shift(); if (q.way.length > lag * (race ? 1 : 0.4)) way = q.way.shift(); out = { left: way.left, right: way.right, up: way.up, down: way.down, jump: race ? way.jump : out.jump, act: out.act };
    const [every, len] = { good: [16, 0.8], keen: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8], tail: [15, 0.8], front: [15, 0.8], reader: [12, 1.2], nobtn: [15, 0.8] }[k]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
    if (k === 'wander') { q.snext -= DT; if (q.snext <= 0) { q.stray = 1.2 + R() * 2.6; q.dir = Math.floor(R() * 8); q.snext = q.stray + 5 + R() * 7; } if (q.stray > 0) { q.stray -= DT; const d = q.dir; return { left: d >= 3 && d <= 5, right: d < 2 || d === 7, down: d >= 1 && d <= 3, up: d >= 5, jump: d >= 5 }; } }
    if (k === 'rusher') { q.rnext -= DT; if (q.rnext <= 0) { q.rush = 1.5 + R() * 3; q.rnext = q.rush + 3 + R() * 5; } if (q.rush > 0) { q.rush -= DT; out.act = Math.sin(q.rush * 13) > 0.3; if (race) out.jump = Math.sin(q.rush * 4) > 0; return out; } }
    if (k === 'holder' || k === 'chaos') { q.snext -= DT; if (q.snext <= 0) { q.stray = k === 'holder' ? 3 + R() * 6 : 1.5 + R() * 4; q.snext = q.stray + 3 + R() * 5; q.tap = 0; } if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const d = R(), e = R(); q.out = { left: d < 0.35, right: d > 0.6, up: e < 0.3, jump: e < 0.3, down: e > 0.7, act: R() < 0.45 }; } return q.out; } }
    const a = body(as), b = body(1 - as), dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (k === 'tail') { q.snext -= DT; if (q.snext <= 0) { q.stray = 8 + R() * 14; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; if (dist < 420) return {}; } }
    if (k === 'front' && mode !== 'subduo') { q.snext -= DT; if (q.snext <= 0) { q.stray = 5 + R() * 9; q.snext = q.stray + 5 + R() * 8; } if (q.stray > 0 && !race) { q.stray -= DT; return toward(b.x, b.y, {}, 8); } }
    if (k === 'nobtn') { if (want.act) q.last = G.time; if (G.time - (q.last || -9) < 3) q.btn += DT; else q.btn = Math.max(0, q.btn - DT * 4); if (q.btn < 20) out.act = false; else if (q.btn > 32) q.btn = 0; }
    return out;
  }
  // how far they are, as one string: when it hasn't been a new one for long, nobody gets anywhere
  const f = (v, n) => Math.floor(v / n), far = { subduo: () => [st.k, st.plug.done ? 1 : 0, st.knots.filter(z => z.done).length, st.walls.filter(z => z.broken).length, st.sub.y > 2990 ? f(st.sub.x, 200) : '', st.sq.mode === 'sleep' ? '' : /chase|ram|wake/.test(st.sq.mode) ? 'c' : st.sq.mode, st.anchor.done ? 1 : 0, st.wreck.clipped, st.wreck.lift].join(),
    diverope: () => [st.phase, st.part, st.lid.n, st.key.st, st.chest.n, st.crust.n, f(st.bell.y, 250)].join(), shipwreck: () => [st.stage, st.got, st.pile.gone ? 1 : 0, st.puffer.st === 'sleep' ? 0 : 1, f(st.winch.k, 0.2), st.gun.ball ? 1 : 0, st.gun.done ? 1 : 0, f(st.chand.k, 0.15), st.chand.lit, st.sn.b.length, f(st.sn.s, 300), f(st.tug, 0.25), st.ink.filter(z => z.going).length, st.grates.map(z => f(z.k, 0.34)).join(''), f(st.lens.k, 0.2), f(st.lens.fill, 0.34)].join(),
    dolphinrace: () => [G.match.round, G.match.wins, f(Math.max(st.pl[0].x, st.pl[1].x), 500), f(st.pl[as].x, 700)].join() }[mode];
  // somebody inside rock or outside the level
  const inRock = { subduo: () => { const h = SUBD.land.hit(st.sub.x, st.sub.y, 4); return h && 'the sub'; }, diverope: () => (st.phase === 'dock' || st.phase === 'drop' || st.phase === 'home' ? '' : ROPD.land.hit(st.bell.x, st.bell.y, 4) ? 'the bell' : ROPD.land.hit(st.pip.x, st.pip.y, 2) ? 'Pip' : ''), shipwreck: () => { for (const h of st.h) for (const L of WRECK.solids(st)) for (const b of L) if (h.x > b[0] + 5 && h.x < b[2] - 5 && h.y > b[1] + 5 && h.y < b[3] - 5) return 'a hero (' + b.map(Math.round) + ')'; return ''; }, dolphinrace: () => (st.pl.some(D => !D.tw && st.C.crag.hit(D.x, D.y, 1)) ? 'a dolphin' : '') }[mode];
  // --back: every 15 to 30 s they find themselves on a spot where they were up to 25 s ago. Do they find the way again?
  const been = []; let backAt = 15; const copy = v => JSON.parse(JSON.stringify(v)), putBack = () => {
    const T = n * DT, busy = { subduo: () => st.phase !== 'go' || st.claw.hold || st.sub.air || /chase|wake|ram/.test(st.sq.mode) || st.sq.arm.st === 'hold' || st.wreck.lift, diverope: () => !/go|chase/.test(st.phase) || st.eel.mode === 'wake' || st.pip.hold, shipwreck: () => st.claw.on || /theft|finale|out/.test(st.stage) || st.arms.some(a => a.st === 'bo'), dolphinrace: () => true }[mode](); if (busy) return;
    if (n % 60 === 0) been.push({ subduo: () => ({ sub: { x: st.sub.x, y: st.sub.y } }), diverope: () => copy({ bell: { x: st.bell.x, y: st.bell.y }, pip: { x: st.pip.x, y: st.pip.y }, rope: st.rope }), shipwreck: () => copy({ h: st.h.map(h => ({ x: h.x, y: h.y })) }) }[mode]());
    if (T < backAt || been.length < 12) return; backAt = T + 15 + R() * 15; const q = been[Math.max(0, been.length - 4 - Math.floor(R() * 46))]; if (mode === 'subduo' && st.sq.mode === 'stuck' && q.sub.x < SUBD.gap[0]) return; // (nobody gets past the squid in the gap)
   
    if (mode === 'subduo') Object.assign(st.sub, q.sub, { vx: 0, vy: 0 }); else if (mode === 'diverope') { Object.assign(st.bell, q.bell, { vx: 0, vy: 0 }); Object.assign(st.pip, q.pip, { vx: 0, vy: 0 }); st.rope.forEach((o, i) => Object.assign(o, copy(q.rope[i]))); } else { const w = R() * 3; q.h.forEach((o, i) => { if (Math.floor(w) !== i) Object.assign(st.h[i], o, { vx: 0, vy: 0 }); }); }
    if (inRock()) backAt = T; else jumps.push(T.toFixed(0)); // (a door has shut there since: another spot)
  }, jumps = [];
  const watching = watch && new Function('st', 'P', 'return ' + watch);
  const events = rare ? rare.what.split(';').filter(e => e.trim()).map(e => { const k = e.indexOf(':'); return { name: e.slice(0, k).trim(), is: new Function('st', 'P', 'G', 'return ' + e.slice(k + 1)), at: -1, n: 0 }; }) : [];
  const best = new Set(); const gone = [0, 0]; let goneMax = 0, goneAt = '', away = 0; let n = 0, since = 0, stall = 0, where = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0, rock = 0, rockMax = 0, rockAt = ''; const turns = [], lines = [], steps = Math.round(maxT / DT), pics = shots ? Object.assign(document.createElement('canvas'), rare ? { width: 480 * rare.at.length, height: 270 * events.length } : { width: 320 * 6, height: 180 * 7 }) : null, pc = pics && pics.getContext('2d'); let shot = 0;
  while (n < steps && G.mode === 'play') {
    for (let k = 0; k < 120 && n < steps && G.mode === 'play'; k++, n++) {
      if (back) putBack(); cpuApply(me, person() || {}); P.step(DT); G.clock += DT; if (n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
      const key = far(); if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = key; }
      const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
      if (!race) { const X = body(1 - as).x, d = Math.abs(X - turn) < 8 ? 0 : Math.sign(X - turn); if (d) turn = X; if (d && d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; } }
      for (const c of [0, 1]) { const z = body(c); if (!isFinite(z.x + z.y) || Math.abs(z.x) > 1e5 || Math.abs(z.y) > 1e5) odd = odd || `${c ? 'Bo' : 'Pip'} at ${z.x},${z.y} after ${(n * DT).toFixed(1)}s`; }
      if (n % 12 === 0) for (const c of [0, 1]) { const z = body(c); if (Cam.see(z.x, z.y, 4)) gone[c] = 0; else { gone[c] += 0.1; away += 0.1; if (gone[c] > goneMax) { goneMax = gone[c]; goneAt = (c ? 'Bo' : 'Pip') + ' at ' + (n * DT).toFixed(0) + 's ' + Math.round(z.x) + ',' + Math.round(z.y); } } }
      if (n % 12 === 0) { const w = inRock(); if (w) { rock += 0.1; if (rock > rockMax) { rockMax = rock; rockAt = w + ' in rock at ' + (n * DT).toFixed(0) + 's ' + [0, 1].map(c => Math.round(body(c).x) + ',' + Math.round(body(c).y)).join(' / '); } } else rock = 0; if (words) look(); }
      for (const [row, e] of events.entries()) { if (e.at < 0 && e.is(st, P, G)) e.at = n; if (e.at < 0 || e.n >= rare.at.length || (n - e.at) * DT < rare.at[e.n]) continue;
        __step = false; for (let r = 0; r < 3; r++) P.render(r < 2 ? 1 / 15 : 1 / 60); __step = true; pc.drawImage(canvas, e.n * 480, row * 270, 480, 270); pc.font = 'bold 15px sans-serif'; pc.fillStyle = '#ff0'; pc.fillText(e.name + ' +' + rare.at[e.n] + ' (' + (n * DT).toFixed(0) + 's)', e.n * 480 + 8, row * 270 + 262); e.n++; }
      if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + JSON.stringify([0, 1].map(c => [Math.round(body(c).x), Math.round(body(c).y)])) + ' ' + JSON.stringify([0, 1].map(c => Object.keys(CPU.last[c]).filter(z => CPU.last[c][z]).join('+'))) + (watch ? ' ' + JSON.stringify(watching(st, P)) : ''));
    }
    if (shots && !rare) { __step = false; for (const h of [HUD.line, HUD.title]) if (h) h.t += 1; P.render(1 / 30); __step = true; const sec = Math.round(n * DT); if (sec % shots.every === shots.off && shot < 42) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; } } // (what is written stays as long as in play)
    await new Promise(r => setTimeout(r, 0));
  }
  if (rare) lines.push('never: ' + events.filter(e => e.at < 0).map(e => e.name).join(', '));
  if (shots) for (let k = 0; k < 60; k++) if (k % 20 === 0) P.render(1 / 30); if (ask) lines.push(JSON.stringify(new Function('st', 'P', 'return ' + ask)(st, P))); HUD.prompt = was; HUD.point = wasP; if (wasSay) window.cpuSay = wasSay; __step = false; const res = G.results[i];
  return { ok: !!res, t: Math.round(n * DT), falls: res && res.falls, medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: res && res.kind !== 'versus' && res.medal && res.medal.values, versus: res && res.kind === 'versus' ? ['Pip', 'Bo'][res.winner] + ' ' + (res.rounds || []).join('-') : '', won: res && res.kind === 'versus' ? res.winner === as : null, jumps: jumps.length, stall: Math.round(stall), where, out: +goneMax.toFixed(1), outAt: goneAt, outAll: +away.toFixed(1), idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), odd: odd || (rockMax > 1.5 ? rockAt : ''), errs: [...CPU.errs], end: far() + ' ' + JSON.stringify([0, 1].map(c => [Math.round(body(c).x), Math.round(body(c).y)])), lines, said, pic: shots ? pics.toDataURL('image/jpeg', 0.86) : '' };
}

(async () => {
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {});
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: /.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
  await page.addInitScript(() => { // a repeatable Math.random for the game's steps, another one for whatever is drawn
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__step ? a() : b());
  });
  const open = async () => { await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0)); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); };
  let bad = 0, wins = 0; const said = {};
  for (const [j, [style, as, seed]] of list.entries()) {
    errors.length = 0; const t0 = Date.now(); if (shots || j % 20 === 0) await open();
    const r = await page.evaluate(play, { code, style, as, seed, maxT: +opt('max', 480), skill: opt('skill', 'normal'), trace: +opt('trace', 0), words, ask: opt('eval', ''), watch: opt('watch', ''), back: args.includes('--back'), rare: opt('catch', '') ? { what: opt('catch', ''), at: opt('at', '0.1,0.5,1,1.8').split(',').map(Number) } : null, shots: shots ? { every: +opt('every', 4), off: seed % Math.min(3, +opt('every', 4)) } : null });
    if (r.lines.length) console.log(r.lines.join('\n')); for (const s in r.said) (said[s] = said[s] || []).push(style + as + '@' + r.said[s]);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = /^(masher|idle|k[a-z]+)$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (style === 'holder' && (code === '22-1' || code === '22-2' && as) ? 75 : /away|tail|nobtn/.test(style) ? 90 : 45) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++; if (r.won) wins++;
    if (!args.includes('--brief') || wrong) console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? (r.versus ? 'over ' + r.versus : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.stats ? JSON.stringify(r.stats).replace(/(\.\d)\d+/g, '$1') : ''} | no headway ${r.stall}s (${r.where.slice(0, 40)}), computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x in 4 s (at ${r.shakeAt}s)${r.out ? `, out of the picture ${r.out}s (${r.outAt}), ${r.outAll}s in all` : ''}${r.jumps ? `, put back ${r.jumps}x` : ''} | ${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  }
  if (words) for (const s of Object.keys(said).sort()) console.log(`  ${s}   ${said[s].slice(0, 6).join(' ')}`);
  console.log(`${code}: ${list.length - bad} of ${list.length} runs without a fault${code === '22-4' ? `, the person won ${wins}` : ''}`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
