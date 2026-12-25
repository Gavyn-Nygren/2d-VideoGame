#!/usr/bin/env node
// World 32 next to a simulated person: 1-player mode with the computer as partner (32-1 to 32-3) or opponent (32-4) and somebody
// human-like at the other controls. It looks for stalls, soft locks, errors, a partner that stands about or trembles, and hints that
// make no sense.
//
//   node tools/w32/people.js <32-1|32-2|32-3|32-4> [--styles=good,slow,…] [--as=0,1] [--seeds=1,2 or 1-20] [--runs=good0s1,slow1s2]
//        [--max=420] [--skill=easy|normal|hard (the opponent in 32-4)] [--jobs=3 (pages side by side)] [--trace=2] [--words] [--shots=dir] [--events=dir] [--throw=8 (32-2, 32-3)] [--real --pace=2 (over http with loading screen, painters, light and its own clock)]
// --events=dir takes two pictures (0.2 and 0.7 s after) of everything that is called out for the first time in a run (falls, bonks, zaps,
// gold help, breaks, power-ups...), three to a row, for looking at rare moments.
// --shots draws the level (so an error in the drawing counts too) and saves a sheet of small pictures per run; without it nothing is
// drawn and a run takes about a second. With --trace, --plan adds what the level's plan() tells the two to do. --words lists what was written on the screen, --quiet prints only the runs with a fault.
//
// Everybody but the masher knows the level as the computer does, but plays it like a person: presses come late, and
//   good    is quick enough and rarely looks away          slow    reacts after a third of a second and thinks for a while
//   waiter  now and then puts the hands in the lap         wander  strolls off the wrong way and hops about
//   rusher  pushes ahead, jumps and hits all the time      mixed   is somebody else every 10 to 25 s
//   reader  has never seen the level: presses only what the hints on the screen say, and otherwise walks on to the right
//   away    puts the controls down for 25 to 50 s, wherever that is, and then comes back
//   holder  keeps one or two keys down for 3 to 9 s at a time        chaos   presses anything about half of the time
//   tail    likes to stay far behind the other one          front   keeps standing right where the other one wants to go
//   ahead   runs on alone and never looks back (past the lever or the bus too: like away, tail and holder it may take 90 s without headway)
//   idle    never touches a key; kright, kleft, kjump, kact, kdown, krj (right and jump), kra (right and button) hold theirs down
//           from beginning to end (those needn't finish a level that takes two, and headway is only watched for the others)
//   masher  presses anything (it needn't finish, but nothing may break)      hammer  (32-4) runs at the other one and never stops punching
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place, or makes no headway for 40 s (90 s beside a holder, or
// somebody who is away, stays behind or runs on ahead; the break the level takes while nobody presses anything doesn't count). "turned" is how often the
// computer went the other way (5 px or more) within 4 s: more than about 8 looks like trembling. "out of the picture" is the longest time that
// somebody couldn't be seen.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, has = k => args.includes('--' + k);
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', '');
if (!code) { console.log('usage: people.js <level code> [--styles=] [--as=] [--seeds=] [--runs=] [--max=] [--skill=] [--jobs=] [--trace=] [--words] [--shots=]'); process.exit(1); }
const list = [], span = s => s.split(',').flatMap(q => { const m = /^(\d+)-(\d+)$/.exec(q); return m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => +m[1] + i) : [+q]; });
if (opt('runs', '')) for (const r of opt('runs', '').split(',')) { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else for (const s of span(opt('seeds', '1'))) for (const st of opt('styles', 'good,slow,waiter,wander,rusher,mixed').split(',')) for (const as of opt('as', '0,1').split(',')) list.push([st, +as, s]);

const play = async ({ code, style, as, seed, maxT, skill, trace, plan, shots, words, thrown, real, events }) => {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random, versus = P.LEVELS[i].kind === 'versus';
  const raf = window.requestAnimationFrame.bind(window); let fast = 1; window.requestAnimationFrame = real ? f => raf(t => f(t * fast)) : () => 0; __seed(seed * 7919 + as * 131 + style.length * 17 + style.charCodeAt(0)); __step = !real; P.K3D.noRender = true; if (!real) document.getElementById('overlay').style.display = 'none';
  G.manual = !real; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (versus) CPU.skillOf[1 - as] = skill; CPU.cfg.players = 1; CPU.cfg.human = as; G.cpuOn = as ? [true, false] : [false, true]; delete G.results[i];
  // --real: the finished game over http: loading screen, ready card, background painters, light, its own clock (--pace=2: twice as fast)
  let opened = 0; if (real) { const t = performance.now(); if (typeof cpuApplyCfg === 'function') cpuApplyCfg(); Loading.open(i); while ((G.mode !== 'ready' || Loading.on) && performance.now() - t < 60000) await new Promise(r => setTimeout(r, 50)); opened = Math.round(performance.now() - t) / 1000; await new Promise(r => setTimeout(r, 400)); window.pollInput = () => 0; readyGo(); } else P.loadLevel(i);
  const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), mine = {}, M = G.lmode, st = G.mst, K = HEROCITY, them = () => st.run || st.f || [], at = id => (them()[id] ? them()[id].x : G.players[id].x), up = id => (them()[id] ? them()[id].y : G.players[id].y);
  if (brain.reset) brain.reset(mine);
  // what the hints say (the balloons of HEROCITY.prompter), for the reader; and every line on the screen, for --words
  let hints = []; const said = new Map(), keyWas = K.key, prompterWas = K.prompter, note = s => { if (s) said.set(s, (said.get(s) || 0) + 1); };
  K.key = (id, w) => '<' + w + '>'; K.prompter = s => { const q = prompterWas(s); return { say(id, str, x, y, col, pulse, tx) { if (str) { note((id ? 'Bo: ' : 'Pip: ') + str); if (id === as) hints.push(str); } return q.say(id, str, x, y, col, pulse, tx); } }; };
  const read = () => { hints = []; const c = ctx, page = K.page, book = K.book.draw; ctx = Quill.none.getContext('2d'); K.book.draw = () => 0; try { M.hud(); } catch (e) { console.error('hud', e.stack); } finally { ctx = c; K.book.draw = book; K.page = page; } if (st.msg) note('- ' + (st.msg.text || st.msg)); return hints; };
  const LAG = { good: 0.1, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.15, holder: 0.15, chaos: 0.15, tail: 0.15, front: 0.15, ahead: 0.14, hammer: 0.1 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' };
  const PAUSE = { good: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], ahead: [20, 1] }, q = { late: [], pause: 0, next: 3 + R() * 6, kind: style, knext: 0, tap: 0, out: {}, snext: 4 + R() * 5, stray: 0, rnext: 3 + R() * 4, rush: 0, x0: 0, still: 0, eye: 0.5 };
  // in 32-4 a person fights as people do: walks up, hits a few times, jumps about, guards now and then, and sees everything late
  const fight = { seen: [], tap: 0, jt: 0, hold: 0, dir: 0, guard: 0, bold: 0.4 + R() * 0.6, want: false, orb: null, hz: null, duck: false, dmg: 0 };
  function brawl(k) {
    const f = fight, A = st.f[as], B = st.f[1 - as], ar = st.ar, lag = LAG[k] + 0.1, sloppy = k === 'slow' ? 1.8 : k === 'good' ? 1 : 1.3, o = {};
    f.seen.push([B.x, B.y, B.out]); const s = f.seen.length > lag / DT ? f.seen.shift() : f.seen[0]; while (f.seen.length > lag / DT) f.seen.shift();
    f.tap -= DT; f.jt -= DT; f.hold -= DT; if (A.dmg > f.dmg) { f.dmg = A.dmg; if (R() < 0.25) f.guard = 0.3 + R() * 0.5; } f.dmg = A.dmg;
    if (A.x < ar.L || A.x > ar.R) { o[A.x < ar.L ? 'right' : 'left'] = true; if (!A.grounded && A.vy > 60 && f.jt <= 0) { f.jt = 0.25 + R() * 0.2 * sloppy; o.jump = true; } if (f.jt > 0.2) o.jump = true; return o; }
    if (st.orb !== f.orb) { f.orb = st.orb; f.want = R() < 0.6; } if (st.hz !== f.hz) { f.hz = st.hz; f.duck = R() < 0.65 / sloppy + 0.2; }
    if (st.hz && st.hz.kind === 'ball' && f.duck && st.hz.warn <= 0 && Math.abs(st.hz.x - A.x) < 200) return { down: true };
    if (f.guard > 0) { f.guard -= DT; return { down: true }; }
    const goal = f.want && st.orb && Math.abs(st.orb.x - A.x) < 330 ? [st.orb.x, st.orb.y + 14, 0] : [s[0], s[1], 34], dx = goal[0] - A.x, dy = goal[1] - A.y, close = !s[2] && Math.abs(s[0] - A.x) < reachP(A) && Math.abs(s[1] - A.y) < 44;
    if (f.hold <= 0) { f.hold = (0.12 + R() * 0.16) * sloppy; f.dir = Math.abs(dx) > goal[2] ? Math.sign(dx) : Math.sign(s[0] - A.x) !== A.face ? Math.sign(s[0] - A.x) : 0; if (s[2]) f.dir = 0; }
    if (f.dir > 0) o.right = true; if (f.dir < 0) o.left = true;
    if (f.jt <= 0 && (dy < -50 && Math.abs(dx) < 130 || R() < DT * 0.25)) { f.jt = 0.3 + R() * 0.3; } if (f.jt > 0.24) o.jump = true;
    if (close && f.tap <= 0) f.tap = (0.2 + R() * 0.24) * sloppy; if (f.tap > 0.12 * sloppy) o.act = true;
    return o;
  }
  const reachP = A => (A.pow === 'giant' ? 96 : 66);
  function person() {
    if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher', 'tail', 'chaos'][Math.floor(R() * 7)]; } } const k = q.kind;
    if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
    if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, down: R() < 0.25, jump: R() < 0.35, act: R() < 0.5 }; } return q.out; }
    if (k === 'reader') {
      q.tap += DT; if (q.tap > 0.16) { q.tap = 0; q.beat = !q.beat; const old = (q.seen || []).join(); q.seen = read().slice(); if (q.seen.join() !== old) q.beat = true; const x = at(as); q.still = Math.abs(x - q.x0) < 4 ? q.still + 0.16 : 0; q.x0 = x; }
      if (st.waiting) return { act: true }; const o = {}, line = (q.seen || []).join(' '), keys = [...line.matchAll(/<(\w+)>/g)].map(m => m[1]);
      for (const n of keys) { const w = n === 'up' && !/fly|steer/i.test(line) ? 'jump' : n === 'lr' ? 'right' : n, hold = /hold|keep|walk|to the|over|under|next|steer|duck/i.test(line) && !/tap/i.test(line); if (n === 'up') { o.jump = q.beat; o.up = true; } else o[w] = w === 'act' ? hold || q.beat : w === 'jump' ? q.beat : true; }
      if (/keep|hold it|holding|hold on|hold still/i.test(line) && !keys.length) o.act = true;                      // ("Keep pulling!", "Hold it up!")
      if (!line && (q.still < 6 || Math.sin(G.time) > 0.6)) o.right = true; if (o.right && q.still > 0.6) o.jump = q.beat; const r = them()[as]; if (r && r.st === 'run' && (r.grounded === false || keys.length && keys.every(n => n === 'up'))) { o.left = q.airL; o.right = q.airR; } else { q.airL = o.left; q.airR = o.right; } return o; // (nobody lets go of the arrow for a jump)
      // (nothing written: on to the right; at a wall one jumps)
    }
    const held = q.pause > 0 || q.stray > 0 && k === 'tail'; if (st.waiting && !held) return { act: true };   // ("Taking a break... press anything to go on")
    if (st.f && k === 'hammer') { // straight at the other one, hitting the key as fast as it goes; back when off the roof
      const A = st.f[as], B = st.f[1 - as], ar = st.ar, off = A.x < ar.L + 14 ? 'right' : A.x > ar.R - 14 ? 'left' : ''; q.tap -= DT; if (q.tap <= 0) q.tap = 0.13 + R() * 0.05; q.snext -= DT; if (q.snext <= 0) q.snext = 0.45 + R() * 0.5;
      const o = { act: q.tap > 0.08, jump: q.snext < 0.12 && (off ? !A.grounded || A.y > ar.GY : B.y < A.y - 50) }; if (off) o[off] = true; else if (Math.abs(B.x - A.x) > 26) o[B.x > A.x ? 'right' : 'left'] = true; return o;
    }
    if (st.f && !['rusher', 'holder', 'chaos', 'tail'].includes(k)) { const w = { good: 1, slow: 1, wander: 1, waiter: 1 }[k] ? brawl(k) : brawl('good'), [ev, ln] = PAUSE[k] || [15, 0.8]; q.next -= DT; if (q.next <= 0) { q.pause = ln * (0.5 + R()); q.next = q.pause + ev * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; } return w; }
    const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: versus ? 0.6 : 0.7, partnerCpu: true })]) || {}, want = {}; for (const n of ['jump', 'act', 'down', 'up']) want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
    q.late.push(want); const L = q.late.length > LAG[k] / DT ? q.late.shift() : {}; while (q.late.length > LAG[k] / DT) q.late.shift(); const out = { left: !!o.left, right: !!o.right, jump: L.jump, act: L.act, down: L.down, up: L.up };
    // (a person sees a gap, a wall or a crate coming and jumps about in time, give or take: not the lag's length too late)
    const seesIt = 275 * (LAG[k] || 0.15) * (0.7 + 0.6 * q.eye), dirn = out.right ? 1 : out.left ? -1 : 0, r = them()[as];
    if (st.c && st.c.gaps && dirn && r.grounded) for (const [a, b, top] of st.c.gaps.filter(g => !g.wide).map(g => [g.a, g.b, 1e9]).concat(st.box.filter(b => b.top < r.y - 2 && b.bot > r.y - 20).map(b => [b.x0 - 11, b.x1 + 11, b.top]))) { const d = dirn > 0 ? a - r.x : r.x - b; if (d > -4 && d < 14 + seesIt * 0.6) { q.tapped = 0.1; q.eye = R(); } }
    if (o.jump === 'tap' && L.jump) q.tapped = 0.1; if (q.tapped > 0) { q.tapped -= DT; out.jump = true; }
    const [every, len] = PAUSE[k] || [15, 0.8]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
    if (k === 'wander') { q.snext -= DT; if (q.snext <= 0) { q.stray = 1.2 + R() * 2.6; q.dir = R() < 0.65 ? -1 : 1; q.snext = q.stray + 5 + R() * 7; } if (q.stray > 0) { q.stray -= DT; return { left: q.dir < 0, right: q.dir > 0, jump: Math.sin(q.stray * 5) > 0.8 }; } }
    if (k === 'rusher') { q.rnext -= DT; if (q.rnext <= 0) { q.rush = 1.5 + R() * 3; q.rnext = q.rush + 3 + R() * 5; } if (q.rush > 0) { q.rush -= DT; return { right: true, jump: Math.sin(q.rush * 9) > 0.2, act: Math.sin(q.rush * 13) > 0.5 }; } }
    if (k === 'holder' || k === 'chaos') {
      q.snext -= DT; if (q.snext <= 0) { q.stray = k === 'holder' ? 3 + R() * 6 : 1.5 + R() * 4; q.snext = q.stray + 3 + R() * 5; q.tap = 0; }
      if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const d = R(); q.out = { left: d < 0.35, right: d > 0.55, down: R() < 0.2, jump: R() < 0.35, act: R() < 0.45 }; } return q.out; }
    }
    if (k === 'tail') { q.snext -= DT; if (q.snext <= 0) { q.stray = 8 + R() * 14; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; if (at(as) > at(1 - as) - 420) return {}; } }
    if (k === 'ahead') { q.snext -= DT; if (q.snext <= 0) { q.stray = 6 + R() * 8; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; return { right: true, jump: Math.sin(q.stray * 6) > 0.5 }; } }
    if (k === 'front') { q.snext -= DT; if (q.snext <= 0) { q.stray = 5 + R() * 9; q.snext = q.stray + 5 + R() * 8; q.dir = R() < 0.7 ? 1 : -1; } if (q.stray > 0) { q.stray -= DT; const d = at(1 - as) + q.dir * 24 - at(as); return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0 }; } }
    return out;
  }
  // how far they are, as one string per level: when it hasn't changed for long, nobody gets anywhere
  const X = () => them().map(r => Math.floor(r.x / 60)), far = {
    subway: () => [st.k, st.state, st.levers.filter(l => l.done).length, Math.floor(st.levers.reduce((n, l) => n + l.p, 0) * 6), Math.floor(st.left / 20), st.state === 'leap' ? Math.floor(st.lt) : 0, K.book.busy() ? 1 : 0].join(),
    bridge: () => [st.k, st.state, Math.floor(st.bus.x / 50), st.sl ? st.sl.ph + Math.floor(st.sl.t) + Math.floor(st.sl.pull * 5) : '', Math.floor(st.endT), K.book.busy() ? 1 : 0].join(),
    roofchase: () => [st.k, st.state, Math.max(...X()), Math.min(...X()), st.air ? st.air.ph + Math.floor(st.air.pull * 10) + Math.floor(st.air.tall / 6) : '', Math.floor(st.endT), K.book.busy() ? 1 : 0].join(),
    punchout: () => { if (q.phase !== G.match.phase) { q.phase = G.match.phase; q.phases = (q.phases || 0) + 1; } return [q.phases, G.match.phase, Math.floor(st.t / 5)].join(); }, // (a tied round is played again under the same number)
  }[P.LEVELS[i].mode];
  // --throw=S: every S seconds somebody (or the bus) is put down on some place they have already been to: the traps of a whole level in a few runs
  const toss = () => {
    if (st.state !== 'go' && st.state !== 'run' || K.book.busy() || !st.run || st.run.some(r => r.st !== 'run' || r.onSpan)) return; if (q.tk !== st.k) { q.tk = st.k; q.tn = 0; q.tx = [0, 0]; } if (++q.tn > 6) return;
    const roof = !!st.c.b, put = (r, x) => { const R = roof && M.roofAt(st.c, x); r.x = x; if (R) r.y = R.top; r.vx = r.vy = 0; r.grounded = true; }, top = Math.max(...st.run.map(r => r.x)), from = roof ? st.c.b[0].x0 + 30 : Math.max(30, st.front + 60), x = () => { for (let k = 0; k < 50; k++) { const v = from + R() * (top + 40 - from); if (roof ? M.roofAt(st.c, v) : st.c.segs.some(g => !g.gone && v > g.x0 && v < g.x1)) return v; } return top; };
    const w = Math.floor(R() * 4), a = x(), b = Math.max(from, Math.min(top + 40, a + (R() - 0.5) * 1000)), ok = v => (roof ? M.roofAt(st.c, v) : st.c.segs.some(g => !g.gone && v > g.x0 && v < g.x1));
    if (!roof && st.bus.held && R() < 0.75) { st.bus.held = false; st.bus.y = st.run[0].y; }
    if (!roof && st.bus.held) { if (w < 2) { const y = st.run[st.str]; if (Math.abs(a - st.bus.x) < M.S.leash) put(y, a); } }
    else if (w > 1 && !roof) { const h = M.S.busW / 2 - 16; for (let k = 0; k < 80; k++) { const v = x(); if (ok(v - h) && ok(v + h)) { st.bus.x = v; break; } } if (R() < 0.5) for (const g of st.c.segs) if (g.crack && !g.gone && g.x0 < top) g.t = Math.max(g.t, 0.01); }
    else if (w > 1) { put(st.run[0], a); if (ok(b)) put(st.run[1], b); }
    else { const o = st.run[1 - w]; put(st.run[w], roof || Math.abs(o.x - a) < M.S.leash ? a : Math.max(from, o.x - R() * M.S.leash)); if (!ok(st.run[w].x)) st.run[w].grounded = false; }
    best.clear(); q.tlog = (q.tlog || []).concat((n * DT).toFixed(0) + 's k' + st.k + ' ' + st.run.map(r => Math.round(r.x)) + (roof ? '' : ' bus ' + Math.round(st.bus.x)));
  };
  // --events: whatever the level calls out (sound words, pops, messages) for the first time gets two pictures
  const heard = new Set(), due = [], sheets = []; let msgWas = null, cell = 0;
  const hear = s => { const w = String(s || '').toUpperCase().replace(/\d+/g, '#'); if (w && !heard.has(w)) { heard.add(w); due.push([n + 24, w], [n + 84, w]); } };
  if (events) for (const f of ['pop', 'sound']) { const own = K[f]; K[f] = (...a) => { hear(a[3]); return own(...a); }; }
  function snap() {
    if (st.msg && st.msg !== msgWas) { msgWas = st.msg; hear(st.msg.text); } if (st.waiting) hear('(break)'); due.sort((a, b) => a[0] - b[0]);
    if (due.length && (n % 8 === 0 || due[0][0] <= n)) { __step = false; P.render(1 / 15); __step = true; }
    while (due.length && due[0][0] <= n) { if (cell % 15 === 0) { const c = document.createElement('canvas'); c.width = 1920; c.height = 1800; sheets.push(c); } const c = sheets[sheets.length - 1].getContext('2d'), x = cell % 3 * 640, y = Math.floor(cell % 15 / 3) * 360; c.drawImage(canvas, x, y, 640, 360); c.fillStyle = '#000'; c.fillRect(x, y + 342, 640, 18); c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.textAlign = 'left'; const at = due[0][0], names = []; while (due.length && due[0][0] === at) names.push(due.shift()[1]); c.fillText((n * DT).toFixed(1) + ' s  ' + names.join(' + ').slice(0, 80), x + 6, y + 356); cell++; }
  }
  const best = new Set(), parts = []; let n = 0, since = 0, stall = 0, where = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0, part = -1, breaks = 0; const turns = [], lines = [], steps = Math.round(maxT / DT);
  function photo() { const sec = Math.round(n * DT); if (sec !== photo.at && sec % shots.every === shots.off && shot < 36) { photo.at = sec; pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; } }
  const pics = shots ? Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }) : null, pc = pics && pics.getContext('2d'); let shot = 0, after = 0; // (after: the end is watched for four seconds, too)
  const on = () => n < steps && (G.mode === 'play' || G.mode === 'clear' && after < 480);
  let halts = 0, longest = 0; const gone = [0, 0], away = { t: 0, text: '' };
  if (real) {                                                                       // the game's own loop runs; the person's keys go in before each of its steps
    const own = window.step, draw = window.render; let was = 0;
    window.step = d => { __step = true; if (G.mode === 'play') cpuApply(me, person() || {}); own(d); n++; if (G.mode === 'play') watch(); __step = false; };
    window.render = d => { const t = performance.now(); if (was && G.mode === 'play' && t - was > 150) { halts++; longest = Math.max(longest, Math.round(t - was)); } was = t; draw(d); };
    fast = real.pace; const t0 = performance.now(); while (n < steps && G.mode === 'play' && performance.now() - t0 < 2e6) { await new Promise(r => setTimeout(r, 80)); if (shots) photo(); } await new Promise(r => setTimeout(r, 3000 / fast));
  } else while (on()) {
    for (let k = 0; k < 120 && on(); k++, n++) {
      cpuApply(me, G.mode === 'play' ? person() || {} : {}); G.freeze = Math.max(0, (G.freeze || 0) - DT); P.step(DT); G.clock += DT; if (shots && n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
      if (events) snap(); if (G.mode !== 'play') { after++; continue; } watch();
    }
    if (shots) { __step = false; P.render(1 / 30); __step = true; photo(); }
    await new Promise(r => setTimeout(r, 0));
  }
  function watch() {
      if (thrown && n % Math.round(thrown / DT) === 0) toss();
      if (st.waiting) { since++; breaks += DT; } const key = far(); if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = key; }
      if (st.k !== undefined && st.k !== part) { part = st.k; parts.push(Math.round(n * DT)); }
      const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up || st.waiting) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
      const x = at(1 - as), d = versus ? (l.right ? 1 : 0) - (l.left ? 1 : 0) : Math.abs(x - turn) < 5 ? 0 : Math.sign(x - turn); // (in a fight the punches throw it about: there its keys count)
       if (d) turn = x; if (d && d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; }
      for (const id of [0, 1]) if (!isFinite(at(id) + up(id)) || Math.abs(at(id)) > 1e5 || Math.abs(up(id)) > 1e4) odd = odd || `${id ? 'Bo' : 'Pip'} at ${at(id)},${up(id)} after ${(n * DT).toFixed(1)}s`;
      if (words && n % 30 === 0) read();
      if (!versus) them().forEach((r, id) => { // how long a hero is out of the picture (the zoom is left out of it, it would only show more)
        const X = r.x - st.cam.x, off = X < -24 || X > W + 24 || r.y > H + 40 || r.y < -60;
        gone[id] = off && !st.waiting ? gone[id] + DT : 0; if (gone[id] > away.t) Object.assign(away, { t: gone[id], text: `${gone[id].toFixed(1)}s (${id ? 'Bo' : 'Pip'}, ${r.st || ''}, till ${Math.round(n * DT)}s)` });
      });
      if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + JSON.stringify(them().map(z => [z.st || z.pow || '', Math.round(z.x), Math.round(z.y)])) + ' ' + JSON.stringify(read()) + ' ' + JSON.stringify(CPU.bubbles.filter(b => b && b.t > 0).map(b => b.text)) + ' me ' + Object.keys(CPU.last[as]).filter(w => CPU.last[as][w]) + ' pc ' + Object.keys(l).filter(w => l[w]) + (plan && M.plan && !versus ? ' plan ' + JSON.stringify(M.plan(st), (k, v) => (k === 'O' || k === 'G' || k === 'L' || k === 'plats' ? undefined : typeof v === 'number' ? Math.round(v) : v)) : ''));
    }
  if (shots && !real) for (let k = 0; k < 60; k++) if (k % 20 === 0) P.render(1 / 30); K.key = keyWas; K.prompter = prompterWas; __step = false; const res = G.results[i];
  return { real: real && `opened after ${opened.toFixed(1)} s, frames over 150 ms ${halts}${halts ? ' (longest ' + longest + ')' : ''}, painters ${Painters.on ? 'on' : 'off'}${Painters.broken ? ' BROKEN' : ''}`, ok: !!res, t: Math.round((n - after) * DT), parts, breaks: Math.round(breaks), medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: res && !versus && res.medal && res.medal.values, versus: res && versus ? ['Pip', 'Bo'][res.winner] + ' ' + (res.rounds || []).join('-') : '', won: res && versus ? res.winner === as : null,
    stall: Math.round(stall), where, idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), odd, away: away.t > 0.6 ? away.text : '', errs: [...CPU.errs], tossed: q.tlog && q.tlog.length + 'x, last ' + q.tlog[q.tlog.length - 1], end: far() + ' ' + JSON.stringify(them().map(z => [z.st, Math.round(z.x), Math.round(z.y || 0)])), lines, said: words ? [...said] : [], pic: shots ? pics.toDataURL('image/jpeg', 0.86) : '', sheets: sheets.map(c => c.toDataURL('image/jpeg', 0.88)) };
};

const serve = () => new Promise(done => {
  const root = path.resolve(__dirname, '../..'), type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const srv = require('http').createServer((q, r) => { const f = path.join(root, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1', () => done(srv));
});
(async () => {
  const real = has('real') ? { pace: +opt('pace', 1) } : null, server = real && await serve();
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}); let bad = 0, won = 0, over = 0; const todo = list.slice(), all = new Map(), tally = {};
  const lane = async () => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [];
    page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: /.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
    await page.addInitScript(() => { // a repeatable Math.random for the game's steps, another one for whatever is drawn
      const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
      let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); for (let i = 0; i < 9; i++) a(); }; Math.random = () => (window.__step ? a() : b());
    });
    while (todo.length) {
      const [style, as, seed] = todo.shift();
      // a new page for every run: nothing is left over from the one before, so a run repeats exactly
      errors.length = 0; const t0 = Date.now(); await page.goto((real ? `http://127.0.0.1:${server.address().port}/index.html` : 'file://' + path.resolve(__dirname, '../..', 'index.html')) + '?lumen=' + (shots || real ? 1 : 0));
      await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
      const r = await page.evaluate(play, { code, style, as, seed, maxT: +opt('max', 420), skill: opt('skill', 'normal'), trace: +opt('trace', 0), plan: has('plan'), words: has('words'), thrown: +opt('throw', 0), shots: shots ? { every: +opt('every', 5), off: seed % Math.min(3, +opt('every', 5)) } : null, real, events: !!opt('events', '') });
      if (r.lines.length) console.log(r.lines.join('\n')); for (const [s, k] of r.said) all.set(s, (all.get(s) || 0) + k); if (r.won !== null) { over++; won += r.won; }
      if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
      if (opt('events', '')) { fs.mkdirSync(opt('events', ''), { recursive: true }); r.sheets.forEach((u, k) => fs.writeFileSync(path.join(opt('events', ''), `${code}-${style}${as}s${seed}-${k + 1}.jpg`), Buffer.from(u.split(',')[1], 'base64'))); }
      const free = /^(masher|idle|k[a-z]+)$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (['away', 'tail', 'holder', 'ahead'].includes(style) ? 90 : 40) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++;
      const T = tally[style] || (tally[style] = { n: 0, t: 0, still: 0, turned: 0, stall: 0, medals: {} }); T.n++; T.t += r.t; T.still = Math.max(T.still, r.idleMax); T.turned = Math.max(T.turned, r.shake); T.stall = Math.max(T.stall, r.stall); T.medals[r.medal || r.versus.split(' ')[0] || 'open'] = (T.medals[r.medal || r.versus.split(' ')[0] || 'open'] || 0) + 1;
      if (wrong || !has('quiet')) console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? (r.versus ? 'over ' + r.versus : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.stats ? JSON.stringify(r.stats).replace(/(\.\d)\d+/g, '$1') : ''} parts at ${r.parts.join('/')} | no headway ${r.stall}s, computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x in 4 s (at ${r.shakeAt}s)${r.away ? ', out of the picture ' + r.away : ''}${r.breaks ? ', breaks ' + r.breaks + ' s' : ''} | ${r.real ? r.real + ' | ' : ''}${r.tossed ? 'thrown ' + r.tossed + ' ' : ''}${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(list.length, +opt('jobs', shots || real ? 1 : 3)) }, lane));
  if (list.length > 6) for (const s in tally) { const T = tally[s]; console.log('  ' + s.padEnd(7) + ` ${T.n} runs, ${Math.round(T.t / T.n)} s on average, most: no headway ${T.stall} s, computer still ${T.still} s, turned ${T.turned}x; ${JSON.stringify(T.medals)}`); }
  if (all.size) console.log([...all].sort((a, b) => b[1] - a[1]).map(([s, k]) => '  ' + String(k).padStart(5) + '  ' + s).join('\n'));
  console.log(`${code}: ${list.length - bad} of ${list.length} runs without a fault${over ? `; the person won ${won} of ${over}` : ''}`); await browser.close(); if (server) server.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
