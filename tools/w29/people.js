#!/usr/bin/env node
// World 29 next to a simulated person: 1-player mode with the computer as partner (29-1 to 29-3) or opponent (29-4) and
// somebody human-like at the other controls. It looks for stalls, soft locks, errors and a partner that stands about.
//
// Usage: node tools/w29/people.js <29-1|29-2|29-3|29-4> [--styles=good,slow,...] [--as=0,1] [--seeds=1,2] [--max=420]
//                                 [--skill=easy|normal|hard]  (the opponent in 29-4)  [--trace=2] [--shots=dir] [--fast]
// --fast keeps one page for all runs (about five times as fast: to hunt for rare faults; what one run leaves behind shows too).
// --shots draws the level once a simulated second (so an error in the drawing counts too) and saves a sheet of small
// pictures per run. Without it nothing is drawn and a run takes a few seconds.
//
// Everybody but the masher knows the level as the computer does, but plays it like a person: presses come late, and
//   good    is quick enough and rarely looks away          slow    reacts after a third of a second and thinks for a while
//   waiter  now and then puts the hands in the lap         wander  strolls off the wrong way and hops about
//   rusher  pushes ahead, jumps and hits all the time      mixed   is somebody else every 10 to 25 s
//   reader  has never seen the level: presses only what the hints on the screen say, stays put when a hint names no button, and otherwise walks on to the right
//   away    puts the controls down for 25 to 50 s, wherever that is, and then comes back
//   holder  keeps one or two keys down for 3 to 9 s at a time        chaos   presses anything about half of the time
//   tail    likes to stay far behind the other one          front   keeps standing right where the other one wants to go
//   lead    runs on to the right (on the way back: to the left) and never waits for the other one
//   idle    never touches a key; kright, kleft, kjump, kact, kdown, krj (right and jump), kra (right and button) hold theirs down
//           from beginning to end (those needn't finish a level that takes two, and headway is only watched for the others)
//   masher  presses anything (it needn't finish, but nothing may break)
// good+slow is two people and no computer: the first is the one --as names, the other plays the second kind.
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place, or makes no headway for 40 s (90 s beside somebody who leaves the controls or only follows, 120 s in the duel, where whole rounds can pass without a bonk)
// (90 s beside somebody who is away or stays behind). "turned" is how often the computer went the other way (5 px or more) within 4 s: more
// than about 8 looks like trembling.
// OUT OF SIGHT lists every time a hero was outside the picture for more than 1.5 s.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', ''), fast = args.includes('--fast');
if (!code) { console.log('usage: people.js <level code> [--styles=] [--as=] [--seeds=] [--max=] [--skill=] [--trace=] [--shots=]'); process.exit(1); }
const runs = opt('runs', ''), list = []; // --runs=good0s1,slow1s2 picks runs one by one
if (runs) for (const r of runs.split(',')) { const m = /^([a-z+]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else for (const st of opt('styles', 'good,slow,waiter,wander,rusher,mixed').split(',')) for (const as of opt('as', '0,1').split(',')) for (const s of opt('seeds', '1').split(',')) list.push([st, +as, +s]);

(async () => {
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {});
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: /.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
  await page.addInitScript(() => { // a repeatable Math.random for the game's steps, another one for whatever is drawn
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__step ? a() : b());
  });
  let bad = 0;
  for (const [style, as, seed] of list) {
    // a new page for every run: nothing is left over from the one before, so a run repeats exactly (--fast: one page for all)
    errors.length = 0; const t0 = Date.now(), first = !fast || !page.opened; page.opened = true; if (first) await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0));
    await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    const r = await page.evaluate(async ({ code, style, two, as, seed, maxT, skill, trace, shots }) => {
      const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random;
      window.requestAnimationFrame = () => 0; __seed(seed * 7919 + as * 131 + style.length * 17); __step = true; P.K3D.noRender = true; document.getElementById('overlay').style.display = 'none';
      G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (P.LEVELS[i].kind === 'versus') CPU.skillOf[1 - as] = skill; CPU.cfg.players = two ? 2 : 1; CPU.cfg.human = as; G.cpuOn = two ? [false, false] : as ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i);
      const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), M = G.lmode;
      // what the hints say, for the reader
      const hints = [[], []]; let breaks = 0; const was = HUD.prompt; HUD.prompt = function (k, key, text, o) { if (hints[k]) hints[k].push([key, text]); return was.apply(this, arguments); };
      const wasP = HUD.point, spot = k => (code === '29-3' ? (k ? st.camX : st.x) || 0 : st.h ? st.h[k].x : st.pl ? st.pl[k].x : G.players[k].x); HUD.point = function (x, y, o = {}) { for (const k of [0, 1]) if (o.col !== PCOL[1 - k]) hints[k].push(['>', x, y]); return wasP.apply(this, arguments); };
      // 29-4: how well a person duels, in the numbers of the computer's brain (ways() there), but its own: they stay when the computer is retuned
      const WAYS = { slow: { lag: 0.42, blunder: 0.34, parry: 0.06, aim: 0.2, pace: 1.6, spread: 1.6, tricks: 0 }, usual: { lag: 0.36, blunder: 0.2, parry: 0.19, aim: 0.177, pace: 1.26, spread: 1.21, tricks: 0.2 }, good: { lag: 0.31, blunder: 0.15, parry: 0.31, aim: 0.156, pace: 1.14, spread: 1.08, tricks: 0.385 } };
      const LAG = { good: 0.1, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.15, holder: 0.15, chaos: 0.15, tail: 0.15, front: 0.15, lead: 0.12 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' };
      const st = G.mst;
      const makePerson = (as, style) => { const me = G.players[as], pal = G.players[1 - as], mine = {}, mineX = () => spot(as), q = { late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, snext: 4 + R() * 6, rush: 0, rnext: 3 + R() * 4, tap: 0, kind: style, knext: 0 }; cpuCall(brain, 'reset', [mine, me, pal]); return function person() {
        if (st.waiting && style === 'away' && (q.pause -= DT) > 0) return {};
        if (st.waiting && HOLD[style] === undefined) { q.brk = (q.brk || 0) + DT; if (q.brk > 1.5) { q.brk = 0; breaks++; return { left: true }; } return {}; } // ("press anything to go on")
        if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher'][Math.floor(R() * 5)]; } } const k = q.kind;
        if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
        if (k === 'hammer') { q.tap = (q.tap + DT) % 0.2; return { act: q.tap < 0.08 }; }
        if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, up: R() < 0.25, down: R() < 0.25, jump: R() < 0.35, act: R() < 0.5 }; } return q.out; }
        if (k === 'reader') {
          q.tap += DT; if (q.tap > 0.16) { q.tap = 0; q.beat = !q.beat; hints[0].length = hints[1].length = 0; const n0 = HUD.pts.length; try { if (M.hud) M.hud(); } catch (e) { console.error('hud', e); } HUD.pts.length = n0; q.seen = hints[as].slice(); const x = mineX(); q.still = Math.abs(x - q.x0) < 4 ? (q.still || 0) + 0.16 : 0; q.x0 = x; }
          const o = {}, keys = (q.seen || []).filter(h => h[0] !== '>'), goal = (q.seen || []).filter(h => h[0] === '>').sort((a, b) => Math.abs(a[1] - q.x0) - Math.abs(b[1] - q.x0))[0], arrow = goal && goal[1] - q.x0;
          for (const [key, text] of keys) { const x = [].concat(key).pop(), n = x === 'hop' ? 'jump' : x; if (!n) return {}; o[n] = n === 'act' || n === 'jump' ? /hold/i.test(text) || q.beat : true; }
          if (!o.left && !o.right) { if (arrow !== undefined) { if (Math.abs(arrow) > 22) o[arrow > 0 ? 'right' : 'left'] = true; } else if (code !== '29-3' && code !== '29-4' && (!keys.length || q.still > 1.5)) o[st.state === 'run' ? 'left' : 'right'] = Math.sin(G.time * 0.9) > -0.6; }
          if (code !== '29-3' && code !== '29-4' && (o.left || o.right) && q.still > 0.5) { o.jump = q.beat || me.vy < 0; if (q.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = q.beat; } return o; // (at a wall one jumps, and in the end tries the button)
        }
        // 29-4: people know how late their own fingers are and press that much earlier, only never quite right (up to 0.09 s off, a slow one 0.14 s)
        const duel = code === '29-4', T = duel && M.test, tti = duel && T.tti; if (duel) { q.off = q.off || {}; T.tti = (s, P) => tti(s, P) - LAG[k] + (q.off[s.id + ':' + s.bounces] ??= (R() + R() - 1) * (k === 'slow' ? 0.14 : 0.09)); }
        const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: 0.7, ways: duel && WAYS[k === 'good' || k === 'slow' ? k : 'usual'], partnerCpu: true })]) || {}, want = {}; if (duel) T.tti = tti; for (const n of ['jump', 'act', 'down', 'up']) want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
        q.late.push(want); const L = q.late.length > LAG[k] / DT ? q.late.shift() : {}; while (q.late.length > LAG[k] / DT) q.late.shift(); let out = { left: !!o.left, right: !!o.right, jump: L.jump, act: L.act, down: L.down, up: L.up };
        const [every, len] = { good: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8], tail: [15, 0.8], front: [15, 0.8], lead: [40, 0.4] }[k]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
        if (k === 'wander') { q.snext -= DT; if (q.snext <= 0) { q.stray = 1.2 + R() * 2.6; q.dir = R() < 0.65 ? -1 : 1; q.snext = q.stray + 5 + R() * 7; } if (q.stray > 0) { q.stray -= DT; return { left: q.dir < 0, right: q.dir > 0, jump: Math.sin(q.stray * 5) > 0.8 }; } }
        if (k === 'rusher') { q.rnext -= DT; if (q.rnext <= 0) { q.rush = 1.5 + R() * 3; q.rnext = q.rush + 3 + R() * 5; } if (q.rush > 0) { q.rush -= DT; return { right: true, jump: Math.sin(q.rush * 9) > 0.2, act: Math.sin(q.rush * 13) > 0.5 }; } }
        if (k === 'holder' || k === 'chaos') {
          q.snext -= DT; if (q.snext <= 0) { q.stray = k === 'holder' ? 3 + R() * 6 : 1.5 + R() * 4; q.snext = q.stray + 3 + R() * 5; q.tap = 0; }
          if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const d = R(); q.out = { left: d < 0.35, right: d > 0.55, up: R() < 0.2, down: R() < 0.2, jump: R() < 0.35, act: R() < 0.45 }; } return q.out; }
        }
        const place = p => spot(p.id);
        if (k === 'lead' && st.h && !st.fly && st.state !== 'tower') { const back = code === '29-2' && st.state === 'run'; if (code !== '29-2' || back || (st.state === 'go' && spot(as) < 4600)) return Object.assign(out, { left: back, right: !back }); }
        if (k === 'tail') { q.snext -= DT; if (q.snext <= 0) { q.stray = 8 + R() * 14; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; if (place(me) > place(pal) - 520) return {}; } }
        if (k === 'front') { q.snext -= DT; if (q.snext <= 0) { q.stray = 5 + R() * 9; q.snext = q.stray + 5 + R() * 8; q.dir = R() < 0.7 ? 1 : -1; } if (q.stray > 0) { q.stray -= DT; const d = place(pal) + q.dir * 24 - place(me); return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0, jump: Math.abs(d) > 60 && Math.sin(q.stray * 6) > 0.6 }; } }
        return out;
      }; }, person = makePerson(as, style), second = two ? makePerson(1 - as, two) : null;
      // how far they are, as one string per level: when it hasn't changed for long, nobody gets anywhere
      const xs = () => [Math.floor(Math.max(st.h[0].x, st.h[1].x) / 60), Math.floor(Math.min(st.h[0].x, st.h[1].x) / 60)], far = {
        roofrun: () => [st.part, st.state, ...xs(), st.state === 'tower' ? Math.floor(Math.min(st.h[0].y, st.h[1].y) / 60) + ',' + Math.floor(Math.max(st.h[0].y, st.h[1].y) / 60) : '', st.state === 'bell' ? Math.floor((st.t || 0) / 3) : ''].join(),
        shadowsneak: () => [st.state, ...xs(), Math.floor((st.gate || 0) * 4), Math.floor((st.lift || 0) * 4), st.mon ? 1 : 0, st.guards.filter(g => g.basket).length].join(),
        rickshaw: () => [st.state, st.place, Math.floor(st.z / 500), st.boss ? st.boss.hits || 0 : ''].join(), starduel: () => [G.match.round, G.match.wins, st.stat.bonks, st.stat.deflects].join() }[G.level.def.mode];
      const best = new Set(); let n = 0, since = 0, stall = 0, where = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0; const gone = [0, 0], goneAll = [0, 0], lost = []; const turns = []; const lines = [], steps = Math.round(maxT / DT), pics = shots ? Object.assign(document.createElement('canvas'), { width: 320 * 6, height: 180 * 6 }) : null, pc = pics && pics.getContext('2d'); let shot = 0;
      while (n < steps && G.mode === 'play') {
        for (let k = 0; k < 120 && n < steps && G.mode === 'play'; k++, n++) {
          cpuApply(me, person() || {}); if (second) cpuApply(pal, second() || {}); P.step(DT); G.clock += DT; if (shots && n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
          const key = far(); if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = key; }
          const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
          const X = spot(1 - as), d = Math.abs(X - turn) < 5 ? 0 : Math.sign(X - turn); if (d) turn = X; if (d && d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; }
          for (const p of st.h || G.players) if (!isFinite(p.x + p.y) || Math.abs(p.x) > 1e5 || Math.abs(p.y) > 1e5) odd = odd || `${p.id ? 'Bo' : 'Pip'} at ${p.x},${p.y} after ${(n * DT).toFixed(1)}s`;
          if (Cam.on && G.introT <= 0 && !G.freeze) for (const p of st.h || G.players) { const id = p.id, x = st.h ? p.x : p.x + PW / 2, y = st.h ? p.y - 30 : p.y + PH / 2; if (Cam.see(x, y, 6)) { if (gone[id] > 1.5) lost.push(['Pip', 'Bo'][id] + ' ' + gone[id].toFixed(1) + 's to ' + (n * DT).toFixed(0) + 's at ' + Math.round(x) + ',' + Math.round(y)); gone[id] = 0; } else { gone[id] += DT; if (gone[id] > 1.5) goneAll[id] += gone[id] - DT <= 1.5 ? 1.5 : DT; } }
          if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + JSON.stringify((st.h || st.pl || G.players).map(z => [Math.round(z.x), Math.round(z.y || 0)])) + (st.guards ? " " + st.guards.filter(g => !g.basket).slice(0, 2).map(g => [g.n, Math.round(g.x), g.face, g.state].join(":")).join(" ") : "") + (M.plan ? ' ' + [0, 1].map(k => { const w = M.plan(st, k); return JSON.stringify(Object.assign({}, w, { g: w.g && w.g.n, m: w.m && w.m.k, s: w.s && w.s.x, star: undefined, post: undefined })); }).join(' ') : ''));
        }
        if (shots) { __step = false; for (const h of [HUD.line, HUD.title]) if (h) h.t += 1; P.render(1 / 30); __step = true; // (what is written stays as long as in play)
          const sec = Math.round(n * DT); if (sec % shots.every === shots.off && shot < 36) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; } }
        await new Promise(r => setTimeout(r, 0));
      }
      if (shots) for (let k = 0; k < 60; k++) if (k % 20 === 0) P.render(1 / 30); HUD.prompt = was; HUD.point = wasP; __step = false; const res = G.results[i];
      return { ok: !!res, t: Math.round(n * DT), falls: res && res.falls, medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: res && res.kind !== 'versus' && res.medal && res.medal.values, versus: res && res.kind === 'versus' ? ['Pip', 'Bo'][res.winner] + ' ' + (res.rounds || []).join('-') : '', stall: Math.round(stall), where, idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), breaks, odd, gone: goneAll.map(t => Math.round(t)), lost: lost.slice(0, 6).join('; '), errs: [...CPU.errs], end: far() + ' ' + JSON.stringify((st.h || st.pl || G.players).map(z => [Math.round(z.x), Math.round(z.y || 0)])), lines, pic: shots ? pics.toDataURL('image/jpeg', 0.86) : '' };
    }, { code, style: style.split('+')[0], two: style.split('+')[1] || '', as, seed, maxT: +opt('max', 420), skill: opt('skill', 'normal'), trace: +opt('trace', 0), shots: shots ? { every: +opt('every', 5), off: seed % Math.min(3, +opt('every', 5)) } : null });
    if (r.lines.length) console.log(r.lines.join('\n'));
    if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = /^(masher|idle|k[a-z]+)$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (r.versus ? 120 : /away|tail/.test(style) ? 90 : 40) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++;
    console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? (r.versus ? 'over ' + r.versus : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.stats ? JSON.stringify(r.stats).replace(/(\.\d)\d+/g, '$1') : ''} | no headway ${r.stall}s, computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x in 4 s (at ${r.shakeAt}s) ${r.breaks ? '| ' + r.breaks + ' breaks ' : ''}${r.lost ? '| OUT OF SIGHT ' + r.lost + ' ' : ''}| ${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  }
  console.log(`${code}: ${list.length - bad} of ${list.length} runs without a fault`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
