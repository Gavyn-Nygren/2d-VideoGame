#!/usr/bin/env node
// World 34 next to a simulated person: 1-player mode with the computer as partner (34-1 to 34-3) or opponent (34-4) and
// somebody human-like at the other controls. It looks for stalls, soft locks, errors and a partner that stands about.
//
// Usage: node tools/w34/people.js <34-1|34-2|34-3|34-4> [--styles=good,slow,...] [--as=0,1] [--seeds=1,2] [--max=420]
//                                 [--skill=easy|normal|hard]  (the opponent in 34-4)  [--trace=2] [--shots=dir]
//                                 [--fast]  (all runs on one page, several times as fast: to hunt for rare faults)
// --shots draws the level once a simulated second (so an error in the drawing counts too) and saves a sheet of small
// pictures per run. Without it nothing is drawn and a run takes a few seconds.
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
// (90 s beside somebody who is away or stays behind). "turned" is how often the computer went the other way (5 px or more) within 4 s: more
// than about 8 looks like trembling. "out of the picture" adds up how long each hero was outside of it, and "on one spot" how long
// the two stood so close that one hid the other (34-2 and 34-3); neither makes a run bad.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), shots = opt('shots', ''), fast = args.includes('--fast');
if (!code) { console.log('usage: people.js <level code> [--styles=] [--as=] [--seeds=] [--max=] [--skill=] [--trace=] [--shots=]'); process.exit(1); }
const runs = opt('runs', ''), list = []; // --runs=good0s1,slow1s2 picks runs one by one
if (runs) for (const r of runs.split(',')) { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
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
  let bad = 0, opened = false;
  for (const [style, as, seed] of list) {
    // a new page for every run: nothing is left over from the one before, so a run repeats exactly (not with --fast)
    errors.length = 0; const t0 = Date.now(); if (!fast || !opened) await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0));
    await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); opened = true;
    const r = await page.evaluate(async ({ code, style, as, seed, maxT, skill, trace, shots }) => {
      const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random;
      window.requestAnimationFrame = () => 0; __seed(seed * 7919 + as * 131 + style.length * 17); __step = true; P.K3D.noRender = true; document.getElementById('overlay').style.display = 'none';
      G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (P.LEVELS[i].kind === 'versus') CPU.skillOf[1 - as] = skill; CPU.cfg.players = 1; CPU.cfg.human = as; G.cpuOn = as ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i);
      const me = G.players[as], pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), mine = {}, M = G.lmode; if (brain.reset) cpuCall(brain, 'reset', [mine]);
      // what the hints say, for the reader
      let hints = []; const was = HUD.prompt; HUD.prompt = function (k, key, text, o) { if (k === as) hints.push([key, text]); return was.apply(this, arguments); };
      const wasP = HUD.point, mineX = () => at(as)[0]; HUD.point = function (x, y, o = {}) { if (o.id === undefined ? o.col !== PCOL[1 - as] : o.id === as) hints.push(['>', x, y, o.text]); return wasP.apply(this, arguments); };
      const LAG = { good: 0.1, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.15, holder: 0.15, chaos: 0.15, tail: 0.15, front: 0.15 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' }, q = { late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, snext: 4 + R() * 6, rush: 0, rnext: 3 + R() * 4, tap: 0, kind: style, knext: 0 };
      // where a hero is: [x, y or z] in the level's own way of counting
      const mode = G.level.def.mode, at = id => (mode === 'meadhall' ? [st.pl[id].x, st.pl[id].z * 200 - st.pl[id].h] : mode === 'serpentchase' ? (id ? M.boAt(st) : [st.b.x, st.b.y]) : mode === 'longshiprace' ? [st.P[id].x, st.P[id].y] : [G.players[id].x + G.players[id].w / 2, G.players[id].y]);
      function person() {
        if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher'][Math.floor(R() * 5)]; } } const k = q.kind;
        if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
        if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, up: R() < 0.25, down: R() < 0.25, jump: R() < 0.35, act: R() < 0.5 }; } return q.out; }
        if (k === 'reader') {
          q.tap += DT; if (q.tap > 0.16) { q.tap = 0; q.beat = !q.beat; hints = []; const n0 = HUD.pts.length; try { if (M.hud) M.hud(); } catch (e) { console.error('hud', e); } HUD.pts.length = n0; q.seen = hints; const x = mineX(); q.still = Math.abs(x - q.x0) < 4 ? (q.still || 0) + 0.16 : 0; q.x0 = x; }
          const o = {}, keys = (q.seen || []).filter(h => h[0] !== '>'), goal = (q.seen || []).filter(h => h[0] === '>').sort((a, b) => (/^Lift/.test(b[3]) ? 1 : 0) - (/^Lift/.test(a[3]) ? 1 : 0) || Math.abs(a[1] - q.x0) - Math.abs(b[1] - q.x0))[0], arrow = goal && goal[1] - q.x0;
          for (const [key, text] of keys) { const x = [].concat(key).pop(), n = x === 'hop' ? 'jump' : x; o[n] = n === 'act' || n === 'jump' ? /hold/i.test(text) || q.beat : true; }
          if (!o.left && !o.right) { if (arrow !== undefined) { if (Math.abs(arrow) > 22) o[arrow > 0 ? 'right' : 'left'] = true; } else if (!keys.length || q.still > 1.5) o.right = Math.sin(G.time * 0.9) > -0.6; }
          if (goal && mode === 'icefort' && goal[2] < me.y - 40 && Math.abs(arrow) < 190) o.jump = q.beat || me.vy < 0;
          if (goal && mode === 'meadhall') { const dy = (goal[3] === 'Lift it together!' ? MH.Y(st.dish.z) - 60 : goal[2]) - (MH.Y(st.pl[as].z) - 60); if (Math.abs(arrow) < 200 && Math.abs(dy) > (goal[3] === 'Lift it together!' ? 14 : 60)) o[dy > 0 ? 'down' : 'up'] = true; }
          if ((o.left || o.right) && q.still > 0.5) { o.jump = q.beat || me.vy < 0; if (q.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = q.beat; } // (at a wall one jumps, and in the end tries the button)
          q.rj = (q.rj || 0) - DT; if (q.rj > 0) o.jump = true; else if (q.rj < -0.12 && o.jump) q.rj = 0.3; else o.jump = false; return o; // (and holds the jump for a moment)
        }
        const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: code === '34-4' ? (k === 'slow' || k === 'wander' ? 0.3 : 0.6) : 0.7, partnerCpu: true })]) || {}, want = {}; for (const n of ['jump', 'act', 'down', 'up']) want[n] = o[n] === 'tap' ? !CPU.last[as][n] : !!o[n];
        q.late.push(want); const L = q.late.length > LAG[k] / DT ? q.late.shift() : {}; while (q.late.length > LAG[k] / DT) q.late.shift(); if (mode === 'longshiprace') L.act = want.act; // (the drum is hit to a rhythm: people miss it by a little, early or late, as the brain does, not always late)
        let out = { left: !!o.left, right: !!o.right, jump: L.jump, act: L.act, down: L.down, up: L.up };
        // (a person who jumps holds the key for a moment: a short tap would only be a small hop, and nobody could get up a step)
        if (q.jOn) { q.jt += DT; if (!(L.jump || q.jt < 0.2) || (me.grounded && q.jt > 0.32)) { q.jOn = false; q.jr = 0.07; } } else if (L.jump && (q.jr = (q.jr || 0) - DT) <= 0) { q.jOn = true; q.jt = 0; } if (!L.jump && !q.jOn) q.jr = 0; out.jump = !!q.jOn;
        const [every, len] = { good: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8], tail: [15, 0.8], front: [15, 0.8] }[k]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
        if (k === 'wander') { q.snext -= DT; if (q.snext <= 0) { q.stray = 1.2 + R() * 2.6; q.dir = R() < 0.65 ? -1 : 1; q.snext = q.stray + 5 + R() * 7; } if (q.stray > 0) { q.stray -= DT; return { left: q.dir < 0, right: q.dir > 0, jump: Math.sin(q.stray * 5) > 0.8, up: mode === 'meadhall' && q.stray % 2 > 1.4, down: mode === 'meadhall' && q.stray % 2 < 0.6 }; } }
        if (k === 'rusher') { q.rnext -= DT; if (q.rnext <= 0) { q.rush = 1.5 + R() * 3; q.rnext = q.rush + 3 + R() * 5; } if (q.rush > 0) { q.rush -= DT; return { right: true, jump: Math.sin(q.rush * 9) > 0.2, act: Math.sin(q.rush * 13) > 0.5 }; } }
        if (k === 'holder' || k === 'chaos') {
          q.snext -= DT; if (q.snext <= 0) { q.stray = k === 'holder' ? 3 + R() * 6 : 1.5 + R() * 4; q.snext = q.stray + 3 + R() * 5; q.tap = 0; }
          if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const d = R(); q.out = { left: d < 0.35, right: d > 0.55, up: R() < 0.2, down: R() < 0.2, jump: R() < 0.35, act: R() < 0.45 }; } return q.out; }
        }
        const place = p => at(p.id)[0];
        if (k === 'tail') { q.snext -= DT; if (q.snext <= 0) { q.stray = 8 + R() * 14; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; if (place(me) > place(pal) - 520) return {}; } }
        if (k === 'front') { q.snext -= DT; if (q.snext <= 0) { q.stray = 5 + R() * 9; q.snext = q.stray + 5 + R() * 8; q.dir = R() < 0.7 ? 1 : -1; } if (q.stray > 0) { q.stray -= DT; const d = place(pal) + q.dir * 24 - place(me); return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0, jump: Math.abs(d) > 60 && Math.sin(q.stray * 6) > 0.6 }; } }
        return out;
      }
      // how far they are, as one string per level: when it hasn't changed for long, nobody gets anywhere
      const st = G.mst, far = {
        serpentchase: () => [Math.floor(st.b.x / 200), st.haul ? Math.floor((st.haul.n || 0) + (st.haul.k || 0) * 10) : '', st.gulp ? 1 : 0, st.win ? 1 : 0].join(),
        icefort: () => [st.part, Math.floor(Math.max(...G.players.map(p => p.x)) / 80), Math.floor(Math.min(...G.players.map(p => p.x)) / 80), Math.floor(Math.min(...G.players.map(p => p.y)) / 80), Math.floor(Math.max(...G.players.map(p => p.y)) / 80), st.gi.cuts, st.gi.n, Math.floor(st.ram.d / 80), st.blocks.reduce((n, q) => n + q.hp, 0), st.steps.filter(q => !q.off).length, st.win ? 1 : 0].join(),
        meadhall: () => [st.flow, st.a, st.wave, st.fed, Math.floor((st.rx || 0) / 200), st.tr ? st.tr.ph + ':' + st.tr.food : '', st.win ? 1 : 0].join(),
        longshiprace: () => [G.match.round, G.match.wins, Math.floor(st.P[0].x / 200), Math.floor(st.P[1].x / 200), Math.floor((st.t || 0) / 10)].join() }[mode];
      const best = new Set(); let n = 0, since = 0, stall = 0, where = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0; const turns = []; const lines = [], steps = Math.round(maxT / DT), pics = shots ? Object.assign(document.createElement('canvas'), { width: 320 * 6, height: 180 * 6 }) : null, pc = pics && pics.getContext('2d'); let shot = 0;
      // where they are on the picture: px from its left and upper edge
      const spot = id => { const V = Cam.view(), [x, y] = mode === 'meadhall' ? [st.pl[id].x, MH.Y(st.pl[id].z) - st.pl[id].h - 40] : mode === 'longshiprace' ? [st.P[id].x, st.P[id].y - 60] : mode === 'serpentchase' && !id ? [st.b.x - 90, st.b.y - 40] : [at(id)[0], at(id)[1] + 13]; return [(x - V.x) * Cam.z, (y - V.y) * Cam.z]; }, out = [0, 0], outAt = [0, 0], outIn = {}; let near = 0, nearT = 0;
      while (n < steps && G.mode === 'play') {
        for (let k = 0; k < 120 && n < steps && G.mode === 'play'; k++, n++) {
          cpuApply(me, person() || {}); P.step(DT); G.clock += DT; if (shots && n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
          const key = far(); if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = key; }
          const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
          const X = mode === 'serpentchase' ? (as ? 0 : st.o.rx) : mode === 'longshiprace' ? 0 : at(1 - as)[0], d = Math.abs(X - turn) < 5 ? 0 : Math.sign(X - turn); if (d) turn = X; if (d && d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; }
          for (const p of G.players) if (!isFinite(p.x + p.y) || Math.abs(p.x) > 1e5 || Math.abs(p.y) > 1e5) odd = odd || `${p.id ? 'Bo' : 'Pip'} at ${p.x},${p.y} after ${(n * DT).toFixed(1)}s`;
          for (const id of [0, 1]) { const [x, y] = spot(id); if (x < -8 || y < -8 || x > W + 8 || y > H + 8) { out[id] += DT; outAt[id] = outAt[id] || n * DT; const w = mode === 'icefort' ? st.part : mode === 'meadhall' ? st.a : -1; if (w >= 0) outIn[w] = (outIn[w] || 0) + DT; } } if (mode === 'icefort' || mode === 'meadhall') { const [a, b] = [spot(0), spot(1)]; if (Math.abs(a[0] - b[0]) < 14 && Math.abs(a[1] - b[1]) < (mode === 'meadhall' ? 24 : 10)) { nearT += DT; if (nearT > near) near = nearT; } else nearT = 0; }
          if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + JSON.stringify([0, 1].map(k => at(k).map(Math.round))) + ' in the picture ' + JSON.stringify([0, 1].map(k => spot(k).map(Math.round))) + (mode === 'meadhall' ? ' ' + st.pl.map(z => z.act + '/' + (z.k || '')).join(' ') : ''));
        }
        if (shots) { __step = false; for (const h of [HUD.line, HUD.title]) if (h) h.t += 1; P.render(1 / 30); __step = true; // (what is written stays as long as in play)
          const sec = Math.round(n * DT); if (sec % shots.every === shots.off && shot < 36) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; } }
        await new Promise(r => setTimeout(r, 0));
      }
      if (shots) for (let k = 0; k < 60; k++) if (k % 20 === 0) P.render(1 / 30); HUD.prompt = was; HUD.point = wasP; __step = false; const res = G.results[i];
      return { ok: !!res, t: Math.round(n * DT), falls: res && res.falls, medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: G.lmode.medalValues && G.lmode.medalValues(), versus: res && res.kind === 'versus' ? ['Pip', 'Bo'][res.winner] + ' ' + (res.rounds || []).join('-') : '', stall: Math.round(stall), where, idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), odd, errs: [...CPU.errs], end: far() + ' ' + JSON.stringify([0, 1].map(k => at(k).map(Math.round))), lines, out: out.map((v, id) => (v > 0.5 ? `${id ? 'Bo' : 'Pip'} out of the picture ${v.toFixed(1)}s (from ${outAt[id].toFixed(0)}s)` : '')).filter(Boolean).join(', ') + (Object.keys(outIn).length ? ' part ' + Object.entries(outIn).map(e => e[0] + ':' + e[1].toFixed(1)).join(' ') : ''), near: Math.round(near), pic: shots ? pics.toDataURL('image/jpeg', 0.86) : '' };
    }, { code, style, as, seed, maxT: +opt('max', 420), skill: opt('skill', 'normal'), trace: +opt('trace', 0), shots: shots ? { every: +opt('every', 5), off: seed % Math.min(3, +opt('every', 5)) } : null });
    if (r.lines.length) console.log(r.lines.join('\n'));
    if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = /^(masher|idle|k[a-z]+)$/.test(style), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (style === 'away' || style === 'tail' ? 90 : 40) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++;
    console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? (r.versus ? 'over ' + r.versus : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.stats ? JSON.stringify(r.stats).replace(/(\.\d)\d+/g, '$1') : ''} | no headway ${r.stall}s, computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x in 4 s (at ${r.shakeAt}s)${r.out ? ', ' + r.out : ''}${r.near > 1 ? `, on one spot ${r.near}s` : ''} | ${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  }
  console.log(`${code}: ${list.length - bad} of ${list.length} runs without a fault`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
