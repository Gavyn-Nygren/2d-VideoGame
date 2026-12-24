#!/usr/bin/env node
// World 37 next to a simulated person: 1-player mode with the computer as partner (37-1 to 37-3) or opponent (37-4) and
// somebody human-like at the other controls. It looks for stalls, soft locks, errors and a partner that trembles.
//
// Usage: node tools/w37/people.js <37-1|37-2|37-3|37-4> [--styles=good,slow,...] [--as=0,1] [--seeds=1,2] [--max=600]
//                                 [--skill=easy|normal|hard]  (the opponent in 37-4)  [--trace=2] [--shots=dir [--every=5]]
//                                 [--runs=good0s1,slow1s2] [--quiet]  (prints only the bad runs and the sum)
//                                 [--fast]  (all runs on one page, four times as fast: to hunt for rare faults)
// --shots draws the level once a simulated second (so an error in the drawing counts too) and saves a sheet of small
// pictures per run. Without it nothing is drawn and a run takes one or two seconds.
//
// Most of them know the level as the computer does, but play it like a person: presses come late, and
//   good    is quick enough and rarely looks away          slow    reacts after a third of a second and thinks for a while
//   waiter  now and then puts the hands in the lap         wander  goes the wrong way and hops about
//   rusher  runs ahead, jumps and hits all the time        kid     late, and every third press never comes
//   mixed   is somebody else every 10 to 25 s              away    puts the controls down for 25 to 50 s, then comes back
//   reader  has never seen the level: presses only what the hints on the screen say
//   late    like slow, but starts to react only at the last good moment, so nearly every jump comes too late
//   holder  keeps one or two keys down for 3 to 9 s        chaos   presses anything about half of the time
//   idle    never touches a key; kright, kleft, kjump, kact, kdown, kup, krj (right and jump), kra (right and button) hold
//           theirs down from beginning to end; masher presses anything (these needn't finish, but nothing may break)
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place, or makes no headway for 40 s
// (60 s beside somebody who does as they please for seconds on end, 90 s beside somebody who is away). "flips" is how often the computer changed its direction in 2 s: more than about 8
// looks like trembling.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', ''), quiet = args.includes('--quiet'), fast = args.includes('--fast');
if (!code) { console.log('usage: people.js <level code> [--styles=] [--as=] [--seeds=] [--max=] [--skill=] [--trace=] [--shots=] [--runs=] [--quiet]'); process.exit(1); }
const list = [], runs = opt('runs', '');
if (runs) for (const r of runs.split(',')) { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else for (const s of opt('seeds', '1').split(',')) for (const st of opt('styles', 'good,slow,late,waiter,wander,rusher,kid,mixed,reader').split(',')) for (const as of opt('as', '0,1').split(',')) list.push([st, +as, +s]);

/* runs in the page */
async function play({ code, style, as, seed, maxT, skill, trace, shots }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random;
  window.requestAnimationFrame = () => 0;
  __seed(seed * 7919 + as * 131 + style.length * 17 + style.charCodeAt(1));
  __step = true;
  document.getElementById('overlay').style.display = 'none';
  G.manual = false; // (so that the slow motion before a blow counts: see RT)
  CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null];
  if (P.LEVELS[i].kind === 'versus') CPU.skillOf[1 - as] = skill;
  CPU.cfg.players = 1; CPU.cfg.human = as;
  G.cpuOn = as ? [true, false] : [false, true];
  delete G.results[i];
  P.loadLevel(i);
  const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), mine = {}, M = G.lmode;
  if (brain.reset) brain.reset(mine, me, cpuInfo(me));

  const st = G.mst;
  let n = 0, since = 0, stall = 0, where = '', odd = '', dir = 0, dirAt = 0, shake = 0, shakeAt = 0, shot = 0, waits = 0, clock = 0;

  // what the hints say, for the reader
  let hints = [];
  const was = HUD.prompt;
  HUD.prompt = function (k, key, text) { if (k === as) hints.push([key, text || '']); return was.apply(this, arguments); };
  const look = () => { hints = []; const cam = [G.mst.camX, G.mst.camY]; try { M.hud(); } catch (e) { console.error('hud', e); } [G.mst.camX, G.mst.camY] = cam; return hints; };

  // ---- the person. RT: how long a step of the game takes on the clock (longer in slow motion)
  let RT = DT;
  const LAG = { good: 0.1, slow: 0.34, late: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, kid: 0.3, away: 0.15, holder: 0.15, chaos: 0.15 };
  const RATE = { good: 6, slow: 4, late: 4, waiter: 5, wander: 5, rusher: 6.3, kid: 4.3 };
  const PAUSE = { good: [16, 0.8], slow: [5, 1.8], late: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], kid: [9, 1.4], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8] };
  const HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', kup: 'up', krj: 'right jump', kra: 'right act' };
  const q = { late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, snext: 4 + R() * 6, tap: 0, kind: style, knext: 0, beat: false, none: 0, miss: {} };
  const any = p => ({ left: R() < p, right: R() < p + 0.1, up: R() < p * 0.7, down: R() < p * 0.7, jump: R() < p, act: R() < p + 0.15 });
  function person() {
    if (style === 'mixed' && (q.knext -= RT) <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher', 'kid'][Math.floor(R() * 6)]; }
    const k = q.kind;
    if (st.waiting && k !== 'idle' && (q.wake = (q.wake || 0) + RT) > 1.5) { q.wake = 0; return { act: true }; } // ("press anything to go on")
    if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
    if (k === 'masher') { q.tap -= RT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = any(0.35); } return q.out; }
    if (k === 'reader') {
      q.tap += RT;
      if (q.tap > (q.eye || 0.12)) { // (0.25 to 0.45 s from the hint to the finger)
        q.tap = 0; q.eye = 0.1 + R() * 0.08; q.beat = !q.beat;
        // (what the eye saw a quarter of a second ago)
        q.late.push(look()); q.seen = q.late.length > 1 ? q.late.shift() : [];
        q.none = q.seen.length ? 0 : q.none + 0.12;
      }
      const o = {};
      for (const [key, text] of q.seen || []) for (const x of [].concat(key)) { const n = x === 'hop' ? 'jump' : x; o[n] = n === 'act' || n === 'jump' ? /hold|far|up!/i.test(text) || q.beat : true; }
      if (q.none > 2 && code === '37-3') o.right = true; // (nothing said: on to the right)
      return o;
    }
    // (37-4, lances locked: everybody hammers the key as fast as they can)
    if (st.phase === 'lock') {
      if (!q.push) { q.push = 1; q.tap = 0.25 + LAG[k] * 0.8 + R() * 0.12; q.rate = (RATE[k] || 5) * (0.9 + R() * 0.2); }
      q.tap -= RT; if (q.tap < -0.05) q.tap = 1 / q.rate - 0.05;
      q.late = []; return { act: q.tap <= 0 };
    }
    q.push = 0;
    const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: 0.6, partnerCpu: true })]) || {}, want = {};
    for (const n of ['jump', 'act', 'down', 'up']) {
      want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
      if (k === 'kid') { if (want[n] && !(clock < q.miss[n + 'to'])) { q.miss[n] = R() < 0.33; q.miss[n + 'to'] = clock + 0.4 + R() * 0.6; } if (q.miss[n]) want[n] = false; }
    }
    /* Pip on the road (37-1, 37-2): somebody who sees a fence coming, or the hint above his head, presses a moment after it. (The brain
       says "jump" at the last good moment; a person who only starts to react then, style `late`, hits every one.) */
    if (as === 0 && k !== 'late' && (code === '37-1' || code === '37-2') && M.plan) {
      const p = M.plan(st).p, coming = p.why === 'jump' && p.soon;
      if (!coming) q.saw = 0; else if (!q.saw) { q.saw = 1; q.press = clock + 0.1 + LAG[k] * 0.8 + R() * 0.16; if (k === 'kid' && R() < 0.2) q.press = 1e9; }
      want.jump = coming && clock > q.press && clock < q.press + (p.hold ? 0.3 : 0.12); if (p.low) want.down = true;
    }
    if (as === 1 && k !== 'late' && code === '37-2' && st.state === 'go') { // (Bo: "Thrust!", and a moment later the lance goes out)
      const o2 = M.plan(st).o; if (o2.why === 'hit') { want.act = false; if (!o2.soon) q.thr = 0; else if (!q.thr) q.thr = clock + 0.08 + R() * 0.1; else if (clock > q.thr) { want.act = true; if (clock > q.thr + 0.1) q.thr = clock + 0.3; } }
    }
    q.late.push(want);
    const lag = Math.round(LAG[k] / RT), L = q.late.length > lag ? q.late.shift() : {};
    while (q.late.length > lag) q.late.shift();
    const out = { left: !!o.left, right: !!o.right, jump: as === 0 && k !== 'late' && /37-[12]/.test(code) ? want.jump : L.jump, act: L.act, down: L.down, up: L.up }, [every, len] = PAUSE[k];
    q.next -= RT;
    if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); }
    if (q.pause > 0) { q.pause -= RT; return {}; }
    // spells of something else
    const spell = { wander: [1.2, 3.8, 5, 12], rusher: [1.5, 4.5, 3, 8], holder: [3, 9, 3, 8], chaos: [1.5, 5.5, 3, 8] }[k];
    if (spell) {
      q.snext -= RT;
      if (q.snext <= 0) { q.stray = spell[0] + R() * (spell[1] - spell[0]); q.snext = q.stray + spell[2] + R() * (spell[3] - spell[2]); q.dir = R() < 0.65 ? -1 : 1; q.tap = 0; }
      if (q.stray > 0) {
        q.stray -= RT;
        if (k === 'wander') return { left: q.dir < 0, right: q.dir > 0, up: q.dir > 0, down: q.dir < 0, jump: Math.sin(q.stray * 5) > 0.8 };
        if (k === 'rusher') return { right: true, up: Math.sin(q.stray * 3) > 0.4, jump: Math.sin(q.stray * 9) > 0.2, act: Math.sin(q.stray * 13) > 0.5 };
        q.tap -= RT;
        if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; q.out = any(0.3); }
        return q.out;
      }
    }
    return out;
  }

  // ---- how far they are, as one string per level: when nothing new has come for long, nobody gets anywhere
  const far = {
    '37-1': () => [Math.floor(st.x / 200), st.state === 'tip' ? '' : st.state].join(),
    '37-2': () => [Math.floor(st.x / 200), st.state === 'smash' ? '' : st.state, st.du ? [st.du.hp, st.du.n || 0].join(':') : ''].join(),
    '37-3': () => [st.state === 'smash' ? '' : st.state, Math.floor(st.tx / 60), Math.floor((st.dash ? Math.min(st.dash.r[0].x, st.dash.r[1].x) : 0) / 60), st.items.reduce((n, it) => n + (it.hp || 0), 0)].join(),
    '37-4': () => [G.match.round, G.match.phase, st.pass, st.r && Math.round(st.r[0].hp * 2) + ':' + Math.round(st.r[1].hp * 2)].join(),
  }[code];
  const place = () => (code === '37-1' ? [st.x, st.bo.x, st.crowns] : code === '37-2' ? [st.x, st.alt, st.aim] : code === '37-3' ? [st.tx, st.he.x, st.he.lvl, st.tilt, st.he.knock > 0 ? 1 : 0, st.fires.length, st.roof] : st.r ? [st.r[0].x, st.r[1].x, st.r[0].aim, st.r[1].aim] : [0]);
  const best = new Set(), steps = Math.round(maxT / DT), lines = [], flips = [], pics = shots ? Object.assign(document.createElement('canvas'), { width: 320 * 6, height: 180 * 6 }) : null, pc = pics && pics.getContext('2d');
  while (n < steps && G.mode === 'play') {
    for (let k = 0; k < 120 && n < steps && G.mode === 'play'; k++, n++) {
      RT = DT / Math.max(0.1, G.slow || 1); clock += RT; cpuApply(me, person() || {});
      P.step(DT); G.clock += DT;
      if (shots && n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
      if (st.waiting) waits += DT;
      const key = far();
      if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = key; }
      const l = CPU.last[1 - as], d = l.left ? -1 : l.right ? 1 : l.up ? 2 : l.down ? -2 : 0;
      if (d) { if (d === -dir && n - dirAt < 40) { flips.push(n * DT); while (flips[0] < n * DT - 2) flips.shift(); if (flips.length > shake) { shake = flips.length; shakeAt = n * DT; } } dir = d; dirAt = n; }
      for (const v of place()) if (!isFinite(v) || Math.abs(v) > 1e6) odd = odd || `a place of ${place()} after ${(n * DT).toFixed(1)}s`;
      if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + place().map(v => Math.round(v * 100) / 100).join(' ') + '  person ' + JSON.stringify(CPU.last[as]) + ' computer ' + JSON.stringify(l));
    }
    if (shots) { // (what is written stays as long as in play)
      __step = false; for (const h of [HUD.line, HUD.title]) if (h) h.t += 1; P.render(1 / 30); __step = true;
      if (Math.round(n * DT) % shots.every === shots.off && shot < 36) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; }
    }
    if (shots || n % 1200 === 0) await new Promise(r => setTimeout(r, 0));
  }
  if (shots) { __step = false; for (let k = 0; k < 3; k++) P.render(1 / 30); }
  HUD.prompt = was; __step = false;
  const res = G.results[i];
  return {
    ok: !!res, t: Math.round(clock), medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], values: res && res.kind !== 'versus' && G.lmode.medalValues && G.lmode.medalValues(),
    versus: res && res.kind === 'versus' ? ['Pip', 'Bo'][res.winner] + ' ' + (res.rounds || []).join('-') : '', stats: JSON.stringify(st.stat || st.stats), waits: Math.round(waits),
    stall: Math.round(stall), where, shake, shakeAt: Math.round(shakeAt), odd, errs: [...CPU.errs], end: far() + ' ' + JSON.stringify(place()), lines, pic: pics && pics.toDataURL('image/jpeg', 0.8),
  };
}

(async () => {
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {});
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: /.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
  await page.addInitScript(() => { // a repeatable Math.random for the game's steps, another one for whatever is drawn
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let a = gen(1); const b = gen(12345);
    window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__step ? a() : b());
  });
  const wins = [0, 0], times = []; let bad = 0, opened = false;
  for (const [style, as, seed] of list) {
    // a new page for every run: nothing is left over from the one before, so a run repeats exactly
    errors.length = 0; const t0 = Date.now();
    if (!fast || !opened) await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0));
    await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    opened = true;
    const r = await page.evaluate(play, { code, style, as, seed, maxT: +opt('max', 600), skill: opt('skill', 'normal'), trace: +opt('trace', 0), shots: shots ? { every: +opt('every', 5), off: seed % Math.min(3, +opt('every', 5)) } : null });
    if (r.lines.length) console.log(r.lines.join('\n'));
    if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = /^(masher|idle|k(right|left|jump|act|down|up|rj|ra))$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall - r.waits > (style === 'away' ? 90 : /holder|chaos|rusher/.test(style) ? 60 : 40) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length || r.shake > (code === '37-2' ? 14 : 10); // (the lance of 37-2 follows the rings up and down in short taps)
    if (wrong) bad++; if (r.versus) wins[r.versus.startsWith(as ? 'Bo' : 'Pip') ? 0 : 1]++; if (r.ok) times.push(r.t);
    if (!quiet || wrong) console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? (r.versus ? 'over ' + r.versus : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.values ? JSON.stringify(r.values).replace(/(\.\d)\d+/g, '$1') : ''}${args.includes('--stats') ? ' ' + r.stats : ''} | no headway ${r.stall}s, break ${r.waits}s, flips ${r.shake} (at ${r.shakeAt}s) | ${wrong ? 'BAD ' + [fault, r.odd, r.shake > 10 ? 'TREMBLES' : '', ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  }
  times.sort((a, b) => a - b);
  console.log(`${code}: ${list.length - bad} of ${list.length} runs without a fault${wins[0] + wins[1] ? `, the person won ${wins[0]}, the computer ${wins[1]}` : ''}, times ${times.length ? times[0] : '-'} / ${times[times.length >> 1]} / ${times[times.length - 1]} s`);
  await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
