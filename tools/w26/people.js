#!/usr/bin/env node
// World 26 next to a simulated person: 1-player mode with the computer as partner (26-1 to 26-3) or opponent (26-4) and
// somebody human-like at the other controls. It looks for stalls, soft locks, errors and a partner that stands about.
//
// Usage: node tools/w26/people.js <26-1|26-2|26-3|26-4> [--styles=good,slow,...|all] [--as=0,1] [--seeds=1,2 or 1-20] [--max=420]
//                                 [--skill=easy|normal|hard|mix]  (the opponent in 26-4)  [--trace=2] [--shots=dir] [--jobs=4]
//                                 [--quick]  many runs on one page, nothing drawn (for hunting; the counted runs are without it)
//                                 [--from="js"]  run first (G, P, st), to start further on     [--v]  a line for every run, not only the bad ones
// Without --quick the level is drawn once a simulated second (so an error in the drawing counts too); --shots also saves a
// sheet of small pictures per run.
//
// Everybody but the masher knows the level as the computer does, but plays it like a person: presses come late, and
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
// (90 s beside somebody who is away, stays behind or only follows the hints). "turned" is how often the computer went the other way (5 px or more) within 4 s: more
// than about 8 looks like trembling.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), ALL = 'good,slow,waiter,wander,rusher,mixed,reader,away,holder,chaos,tail,front,masher,idle,kright,kleft,kjump,kact,kdown,krj,kra', quick = args.includes('--quick'), loud = args.includes('--v') || !quick, opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', '');
if (!code) { console.log('usage: people.js <level code> [--styles=] [--as=] [--seeds=] [--max=] [--skill=] [--trace=] [--shots=]'); process.exit(1); }
const runs = opt('runs', ''), list = []; // --runs=good0s1,slow1s2 picks runs one by one
if (runs) for (const r of runs.split(',')) { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else { const S = opt('styles', 'good,slow,waiter,wander,rusher,mixed'), seeds = opt('seeds', '1').split(',').flatMap(q => { const [a, b] = q.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, k) => a + k) : [a]; }); for (const s of seeds) for (const st of (S === 'all' ? ALL : S).split(',')) for (const as of opt('as', '0,1').split(',')) list.push([st, +as, +s]); }

(async () => {
  const jobs = Math.min(+opt('jobs', 4), list.length), browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}); let bad = 0, next = 0; const wins = {}, times = [];
  await Promise.all(Array.from({ length: jobs }, async () => {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: /.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
  await page.addInitScript(() => { // a repeatable Math.random for the game's steps, another one for whatever is drawn
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__step ? a() : b());
  });
  const open = async () => { await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0)); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); }; if (quick) await open();
  while (next < list.length) {
    // a new page for every run that counts: nothing is left over from the one before, so a run repeats exactly
    const [style, as, seed] = list[next++]; errors.length = 0; const t0 = Date.now(); if (!quick) await open(); const skill = opt('skill', 'mix') === 'mix' ? ['easy', 'normal', 'hard'][seed % 3] : opt('skill', 'mix');
    const r = await page.evaluate(async ({ code, style, as, seed, maxT, skill, trace, shots, quick, from }) => {
      const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random;
      window.requestAnimationFrame = () => 0; __seed(seed * 7919 + as * 131 + style.length * 17); __step = true; P.K3D.noRender = true; document.getElementById('overlay').style.display = 'none';
      G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (P.LEVELS[i].kind === 'versus') CPU.skillOf[1 - as] = skill; CPU.cfg.players = 1; CPU.cfg.human = as; G.cpuOn = as ? [true, false] : [false, true]; delete G.results[i]; G.mode = 'title'; P.loadLevel(i); if (from) new Function('G', 'P', 'st', from)(G, P, G.mst);
      const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), mine = {}, M = G.lmode;
      // what the hints say, for the reader
      let hints = []; const was = HUD.prompt; HUD.prompt = function (k, key, text, o) { if (k === as) hints.push([key, text]); return was.apply(this, arguments); };
      const wasP = HUD.point, mineX = () => me.x + me.w / 2; HUD.point = function (x, y, o = {}) { if (o.col !== PCOL[1 - as]) hints.push(['>', x, y]); return wasP.apply(this, arguments); };
      const LAG = { good: 0.1, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.15, holder: 0.15, chaos: 0.15, tail: 0.15, front: 0.15 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' }, q = { late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, snext: 4 + R() * 6, rush: 0, rnext: 3 + R() * 4, tap: 0, kind: style, knext: 0 };
      function person() {
        if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher'][Math.floor(R() * 5)]; } } const k = q.kind;
        if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
        if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, up: R() < 0.25, down: R() < 0.25, jump: R() < 0.35, act: R() < 0.5 }; } return q.out; }
        if (k === 'reader') {
          q.tap += DT; if (q.tap > (q.beat ? 0.14 : q.gap || 0.16)) { q.tap = 0; q.beat = !q.beat; q.gap = 0.1 + R() * 0.3; hints = []; const n0 = HUD.pts.length; try { if (M.hud) M.hud(); } catch (e) { console.error('hud', e); } HUD.pts.length = n0; q.seen = hints; const x = mineX(); q.still = Math.abs(x - q.x0) < 4 ? (q.still || 0) + 0.16 : 0; q.x0 = x; }
          const o = {}, keys = (q.seen || []).filter(h => h[0] !== '>'), goal = (q.seen || []).filter(h => h[0] === '>').sort((a, b) => Math.abs(a[1] - q.x0) - Math.abs(b[1] - q.x0))[0], arrow = goal && goal[1] - q.x0;
          if (Math.abs(me.x - (q.xx || 0)) > 1.5) { q.dd = me.x < q.xx ? 1 : 0; q.xx = me.x + (q.dd ? 1.4 : -1.4); }
          for (const [key, text] of keys) { const x = String(key) === 'left,right' ? (me.x < (q.xx || 0) ? 'left' : 'right') : [].concat(key).pop(), n = x === 'hop' ? 'jump' : x; o[n] = n !== 'jump' && /let go/i.test(text) ? false : n === 'act' || n === 'jump' ? /hold/i.test(text) || q.beat : true; }
          if (!o.left && !o.right && !(st.R && st.R[as] && st.R[as].s === 'air')) { if (arrow !== undefined) { if (Math.abs(arrow) > 22) o[arrow > 0 ? 'right' : 'left'] = true; } else if (!keys.length || q.still > 1.5) o.right = Math.sin(G.time * 0.9) > -0.6; }
          if ((o.left || o.right) && q.still > 0.5) { o.jump = q.beat || me.vy < 0; if (q.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = q.beat; } return o; // (at a wall one jumps, and in the end tries the button)
        }
        const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: 0.7, partnerCpu: true, as: { see: 680, k: 0.78, lag: 0.16, miss: 0.07, tall: 0.86, save: 0.75, whack: 0.9, hoop: 0.7 } })]) || {}, want = {}; for (const n of ['jump', 'act', 'down', 'up']) want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
        // (nobody is late by the same bit every time: a new delay, 0.3 to 1.7 times the usual, whenever the hands have been still for a moment)
        q.late.push(want); q.calm = want.jump || want.act || want.down || want.up ? 0 : (q.calm || 0) + DT; if (q.lag === undefined || q.calm > 0.5 && !q.fresh) { q.lag = LAG[k] * (0.3 + R() * 1.4); q.fresh = true; } if (q.calm === 0) q.fresh = false; const L = q.late[q.late.length - 1 - Math.round(q.lag / DT)] || {}; if (q.late.length > 200) q.late.shift(); let out = { left: !!o.left, right: !!o.right, jump: L.jump, act: L.act, down: L.down, up: L.up };
        const [every, len] = { good: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8], tail: [15, 0.8], front: [15, 0.8] }[k]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
        if (k === 'wander') { q.snext -= DT; if (q.snext <= 0) { q.stray = 1.2 + R() * 2.6; q.dir = R() < 0.65 ? -1 : 1; q.snext = q.stray + 5 + R() * 7; } if (q.stray > 0) { q.stray -= DT; return { left: q.dir < 0, right: q.dir > 0, jump: Math.sin(q.stray * 5) > 0.8 }; } }
        if (k === 'rusher') { q.rnext -= DT; if (q.rnext <= 0) { q.rush = 1.5 + R() * 3; q.rnext = q.rush + 3 + R() * 5; } if (q.rush > 0) { q.rush -= DT; return { right: true, jump: Math.sin(q.rush * 9) > 0.2, act: Math.sin(q.rush * 13) > 0.5 }; } }
        if (k === 'holder' || k === 'chaos') {
          q.snext -= DT; if (q.snext <= 0) { q.stray = k === 'holder' ? 3 + R() * 6 : 1.5 + R() * 4; q.snext = q.stray + 3 + R() * 5; q.tap = 0; }
          if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const d = R(); q.out = { left: d < 0.35, right: d > 0.55, up: R() < 0.2, down: R() < 0.2, jump: R() < 0.35, act: R() < 0.45 }; } return q.out; }
        }
        const place = p => p.x + p.w / 2;
        if (k === 'tail') { q.snext -= DT; if (q.snext <= 0) { q.stray = 8 + R() * 14; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; if (place(me) > place(pal) - 520) return {}; } }
        if (k === 'front') { q.snext -= DT; if (q.snext <= 0) { q.stray = 5 + R() * 9; q.snext = q.stray + 5 + R() * 8; q.dir = R() < 0.7 ? 1 : -1; } if (q.stray > 0) { q.stray -= DT; const d = place(pal) + q.dir * 24 - place(me); return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0, jump: Math.abs(d) > 60 && Math.sin(q.stray * 6) > 0.6 }; } }
        return out;
      }
      // how far they are, as one string per level: when it hasn't changed for long, nobody gets anywhere
      const st = G.mst, far = {
        trapeze: () => [st.part, st.bow ? 1 : 0, ...st.R.map((r, k) => (r.b ? 'b' + r.b.i : 'x' + Math.floor(G.players[k].x / 240) + '/' + Math.floor(G.players[k].y / 400)))].join(),
        clowncar: () => [Math.floor(st.D.x / 120), st.R ? 'ring' + st.K.hits : '', st.bow ? 1 : 0].join(), cannonball: () => [Math.floor(Math.max(st.P.x, st.T.x) / 200), Math.floor(st.T.x / 200), st.scene ? st.scene.k : '', st.bow ? 1 : 0].join(),
        stiltrace: () => [G.match.round, G.match.wins, G.match.phase, st.R ? Math.floor(Math.max(st.R[0].x, st.R[1].x) / 150) : 0].join() }[G.level.def.mode];
      const WHERE = () => JSON.stringify(G.players.map((z, k) => [Math.round(z.x), Math.round(z.y), st.R && st.R[k] ? (st.R[k].m || st.R[k].s) + (st.R[k].b ? st.R[k].b.i : '') : '', Object.keys(z.input).filter(n => z.input[n]).join('')]));
      // where somebody falls again and again: who (P the person, C the computer), and from which place
      const drops = {}; let fell = G.falls; const SPOT = () => (st.bars ? G.players.map((p, k) => (st.R[k].s === 'boing' && st.R[k].t < 0.03 ? (k === as ? 'P' : 'C') + (st.R[k].last && st.R[k].last.i !== undefined ? ' bar' + st.R[k].last.i : ' deck') : '')).join('') : st.D ? 'x' + Math.round(st.D.x / 100) * 100 : 'x' + Math.round(G.players[0].x / 200) * 200);
      const best = new Set(); let n = 0, since = 0, stall = 0, where = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0; const turns = []; const lines = [], steps = Math.round(maxT / DT), pics = shots ? Object.assign(document.createElement('canvas'), { width: 320 * 6, height: 180 * 6 }) : null, pc = pics && pics.getContext('2d'); let shot = 0;
      while (n < steps && G.mode === 'play') {
        for (let k = 0; k < (quick ? 1200 : 120) && n < steps && G.mode === 'play'; k++, n++) {
          { const w = person() || {}; cpuApply(me, w); if (Object.keys(w).some(z => w[z])) CPU.idle[as] = 0; } P.step(DT); G.clock += DT; if (shots && n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
          if (G.falls > fell) { fell = G.falls; const w = SPOT(); drops[w] = (drops[w] || 0) + 1; }
          const key = far(); if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = key; }
          const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
          const X = pal.x, d = Math.abs(X - turn) < 5 ? 0 : Math.sign(X - turn); if (d) turn = X; if (d && d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; }
          for (const p of G.players) if (!isFinite(p.x + p.y) || Math.abs(p.x) > 1e5 || Math.abs(p.y) > 1e5) odd = odd || `${p.id ? 'Bo' : 'Pip'} at ${p.x},${p.y} after ${(n * DT).toFixed(1)}s`;
          if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + WHERE());
        }
        if (!quick && !shots) { __step = false; P.render(1 / 30); __step = true; }
        if (shots) { __step = false; for (const h of [HUD.line, HUD.title]) if (h) h.t += 1; P.render(1 / 30); __step = true; // (what is written stays as long as in play)
          const sec = Math.round(n * DT); if (sec % shots.every === shots.off && shot < 36) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; } }
        await new Promise(r => setTimeout(r, 0));
      }
      if (!quick) for (let k = 0; k < 60; k++) if (k % 20 === 0) P.render(1 / 30); HUD.prompt = was; HUD.point = wasP; __step = false; const res = G.results[i];
      return { ok: !!res, t: Math.round(n * DT), falls: G.falls, drops: Object.entries(drops).filter(q => q[1] > 2).sort((a, b) => b[1] - a[1]).slice(0, 5).map(q => q[0] + ' ' + q[1] + 'x').join(', '), medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: res && res.kind !== 'versus' && M.medalValues ? M.medalValues() : null, versus: res && res.kind === 'versus' ? ['Pip', 'Bo'][res.winner] + ' ' + (res.rounds || []).join('-') : '', stall: Math.round(stall), where, idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), odd, errs: [...CPU.errs], end: far() + ' ' + WHERE(), lines, pic: shots ? pics.toDataURL('image/jpeg', 0.86) : '' };
    }, { code, style, as, seed, maxT: +opt('max', 420), skill, quick, from: opt('from', ''), trace: +opt('trace', 0), shots: shots ? { every: +opt('every', 5), off: seed % Math.min(3, +opt('every', 5)) } : null });
    if (r.lines.length) console.log(r.lines.join('\n'));
    if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = /^(masher|idle|k[a-z]+)$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (/^(away|tail|reader)$/.test(style) ? 90 : /^(holder|chaos|front)$/.test(style) ? 60 : 40) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++; if (r.ok) times.push(r.t); if (r.versus) { const w = (r.versus.startsWith('Pip') ? 0 : 1) === as ? 1 : 0, k = style + ' v ' + skill; (wins[k] = wins[k] || [0, 0])[1 - w]++; }
    if (loud || wrong) console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? (r.versus ? 'over ' + r.versus : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} falls ${r.falls} ${r.drops ? '(' + r.drops + ') ' : ''}${r.stats ? JSON.stringify(r.stats).replace(/(\.\d)\d+/g, '$1') : ''} | no headway ${r.stall}s, computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x in 4 s (at ${r.shakeAt}s) | ${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  } await page.close(); }));
  times.sort((a, b) => a - b); if (Object.keys(wins).length) console.log('the person won (of): ' + Object.entries(wins).map(([k, [a, b]]) => `${k} ${a}/${a + b}`).join(', '));
  console.log(`${code}: ${list.length - bad} of ${list.length} runs without a fault; finished ${times.length}, in ${times[0]} to ${times[times.length - 1]} s, half of them within ${times[times.length >> 1]} s`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
