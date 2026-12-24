#!/usr/bin/env node
// 40-1 The Iron Colossus next to a simulated person: 1-player mode with the computer as partner (and as opponent in the
// Thumb War, Part 8) and somebody human-like at the other controls. It looks for stalls, soft locks, errors and a partner that
// stands about.
//
// Usage: node tools/w40/people.js [--part=chase|leg|fists|boiler|heart|brain|fall|thumbs[,...]] [--styles=good,slow,...] [--as=0,1]
//                                 [--seeds=1,2] [--max=1500] [--skill=easy|normal|hard]  (the opponent in Part 8)  [--trace=2]
//                                 [--runs=good0s1,slow1s2,good+wander0s3] [--shots=dir] [--every=8] [--words] [--peek="ph.car"]
//                                 [--toss=20] [--stick]
// Without --part the whole adventure is played from the first page to the results; with it only that part (a run ends when its
// page turns). --words lists what was written over the person's head, --peek shows something of the level (with --trace all the way).
// --toss=S puts one of the two back about every S seconds to a place where they stood 3 to 20 s before, as a fall or a Clang can.
// --shots draws the level once a simulated second (so an error in the drawing counts too) and saves a sheet of small
// pictures per run. Without it nothing is drawn and a run takes a few seconds.
//
// Everybody but the masher knows the level as the computer does, but plays it like a person: presses come late, and
//   good    is quick enough and rarely looks away          slow    reacts after a third of a second and thinks for a while
//   waiter  now and then puts the hands in the lap         wander  strolls off the wrong way and hops about
//   rusher  pushes ahead, jumps and hits all the time      mixed   is somebody else every 10 to 25 s
//   reader  has never seen the level: presses only what the hints on the screen say, and otherwise walks on to the right
//   novice  the same, but every press and every letting go comes 0.15 to 0.55 s late
//   away    puts the controls down for 25 to 50 s, wherever that is, and then comes back
//   holder  keeps one or two keys down for 3 to 9 s at a time        chaos   presses anything about half of the time
//   tail    likes to stay far behind the other one          front   keeps standing right where the other one wants to go
//   idle    never touches a key; kright, kleft, kjump, kact, kdown, krj (right and jump), kra (right and button) hold theirs down
//           from beginning to end (those needn't finish a level that takes two, and headway is only watched for the others)
//   hammer  presses the action button as fast as it can and nothing else (Part 8)
//   masher  presses anything (it needn't finish, but nothing may break)
// a+b (good+wander0s3) are two people without the computer, the first of them Pip (0) or Bo (1).
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place, or makes no headway for 40 s
// (more beside somebody who is away, stays behind, stands in the way or walks off with a key held down). "turned" is how often the computer went the other way (5 px or more) within 4 s: more
// than about 8 looks like trembling.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const shots = opt('shots', ''), parts = opt('part', '').split(',');
const runs = opt('runs', ''), list = []; // --runs=good0s1,slow1s2 picks runs one by one
if (runs) for (const r of runs.split(',')) { const m = /^([a-z]+(?:\+[a-z]+)?)([01])s(\d+)$/.exec(r); list.push([m[1], +m[2], +m[3]]); }
else for (const st of opt('styles', 'good,slow,waiter,wander,rusher,mixed').split(',')) for (const as of opt('as', '0,1').split(',')) for (const s of opt('seeds', '1').split(',')) list.push([st, +as, +s]);
const jobs = parts.flatMap(part => list.map(r => [part, ...r]));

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
  for (const [part, style, as, seed] of jobs) {
    // a new page for every run: nothing is left over from the one before, so a run repeats exactly
    errors.length = 0; const t0 = Date.now(); await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=' + (shots ? 1 : 0), { timeout: 90000 });
    await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    const r = await page.evaluate(async ({ part, style, as, seed, maxT, skill, trace, shots, words, peek, toss, stick }) => {
      const P = window.__pipbo, G = P.G, DT = P.DT, T = P.MODES.colossus.test, i = T.index(), R = Math.random;
      window.requestAnimationFrame = () => 0; __seed(seed * 7919 + as * 131 + style.length * 17); __step = true; P.K3D.noRender = true; document.getElementById('overlay').style.display = 'none';
      G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; CPU.cfg.skill = skill; const [styleA, styleB] = style.split('+'), seats = styleB ? [false, false] : as ? [true, false] : [false, true]; CPU.cfg.players = styleB ? 2 : 1; CPU.cfg.human = as; G.cpuOn = seats.slice(); delete G.results[i]; T.jump(part || 0, { intro: !part }); G.cpuOn = seats.slice();
      const pal = G.players[1 - as], brain = cpuBrainFor(G.level.def), M = G.lmode;
      // what the hints on the screen say, per hero (for whoever only follows those)
      const hints = [[], []], was = HUD.prompt; HUD.prompt = function (k, key, text, o) { if (hints[k]) hints[k].push([key, text]); if (k === as && words) { const w = [].concat(key).join('+') + ' ' + text; said[w] = (said[w] || 0) + 1; } return was.apply(this, arguments); };
      // whose Clangs they are: kind -> [the person's, the computer's]
      const hits = {}, wasC = ironClang; window.ironClang = ironClang = function (st2, p, o = {}) { const r = wasC.apply(this, arguments); if (r) (hits[o.kind || 'clang'] = hits[o.kind || 'clang'] || [0, 0])[p.id === as ? 0 : 1]++; return r; };
      const said = {}, wasP = HUD.point; HUD.point = function (x, y, o = {}) { for (const k of [0, 1]) if (o.id === undefined || o.id === k) hints[k].push(['>', x, y, o.text || '']); return wasP.apply(this, arguments); };
      const wasI = IS.point; IS.point = function (x, y, o = {}) { const n = hints.map(l => l.length); wasI.apply(this, arguments); hints.forEach((l, k) => { if (l.length > n[k]) l[n[k]] = ['>', x, y, o.text || '']; }); }; // (where it is for the hero's own feet, also on the swinging leg)
      const LAG = { good: 0.1, slow: 0.34, waiter: 0.18, wander: 0.2, rusher: 0.14, away: 0.15, holder: 0.15, chaos: 0.15, tail: 0.15, front: 0.15 }, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' }, START = () => ({ late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, snext: 4 + R() * 6, rush: 0, rnext: 3 + R() * 4, tap: 0, knext: 0, lag: 0.3 });
      function someone(who, style) { // one simulated person: a function that says which keys are down right now
       const me = G.players[who], pal = G.players[1 - who], mine = {}, q = START(); q.kind = style;
       // the Thumb War the way people play it: they see what the other thumb does after `see` s, juke some of the wind-ups they
       // see, go for a thumb that lies flat, slam now and then, and tap near the beats of a pin (not always near enough)
       function thumb(k) {
         const H = { good: { see: 0.24, juke: 0.65, every: 1.3, tap: 0.9, err: 0.07, open: 0.85 }, slow: { see: 0.4, juke: 0.5, every: 2.1, tap: 0.7, err: 0.1, open: 0.6 } }[k] || { see: 0.31, juke: 0.5, every: 1.6, tap: 0.8, err: 0.085, open: 0.7 };
         const ph = st.ph, h = ph.th[who], o = ph.th[1 - who], out = {}, P = ph.pin, tk = q.tk = q.tk || { seen: [], next: 1 }; if (tk.ph !== ph.th) { tk.ph = ph.th; tk.seen = [[o.s, ph.t]]; tk.next = ph.t + H.every * (0.5 + R()); }
         if (tk.seen[tk.seen.length - 1][0] !== o.s) tk.seen.push([o.s, ph.t]); const was = tk.seen.filter(z => z[1] <= ph.t - H.see).pop();
         if (P) { if (P.b !== who) return out; if (tk.P !== P) { tk.P = P; tk.taps = P.beats.filter(() => R() < H.tap).map(b => b + (R() + R() - 1) * H.err * 2); } if (tk.taps.length && P.t >= tk.taps[0]) { tk.taps.shift(); out.act = true; } return out; }
         if (h.s !== 'up') return out;
         if (was && tk.did !== was) {
           if (was[0] === 'rear') { tk.did = was; if (R() < H.juke) { out.jump = true; return out; } }
           else if (was[0] === 'flat' || was[0] === 'cramp') { tk.did = was; if (R() < H.open) { out.act = true; tk.next = ph.t + H.every; return out; } }
         }
         if (h.lean < 6) out[who ? 'left' : 'right'] = true;
         if (ph.t > tk.next) { tk.next = ph.t + H.every * (0.6 + R() * 0.8); out.act = true; } return out;
       }
       return function () {
        if (st.idle && !HOLD[style] && !(style === 'away' && q.pause > 0) && (q.nudge = (q.nudge || 0) + DT) > 2.5) { if (q.nudge > 2.8) q.nudge = 0; return { left: true }; } // (they read what it says)
        if (style === 'mixed') { q.knext -= DT; if (q.knext <= 0) { q.knext = 10 + R() * 15; q.kind = ['good', 'slow', 'waiter', 'wander', 'rusher'][Math.floor(R() * 5)]; } } const k = q.kind;
        if (k === 'hammer') { q.tap = (q.tap || 0) + DT; return { act: q.tap % 0.16 < 0.08 }; }
        if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
        if (k === 'masher') { q.tap -= DT; if (q.tap <= 0) { q.tap = 0.08 + R() * 0.4; q.out = { left: R() < 0.35, right: R() < 0.45, up: R() < 0.25, down: R() < 0.25, jump: R() < 0.35, act: R() < 0.5 }; } return q.out; }
        if (st.phase === 'thumbs' && st.ph.pin && (k === 'reader' || k === 'novice')) return thumb(k); // (the rings show when to tap)
        if (k === 'reader' || k === 'novice') {
          q.tap += DT; q.now = (q.now || 0) + DT; if (q.tap > (q.pace = q.pace || 0.13 + R() * 0.07)) { q.tap = 0; q.beat = !q.beat; hints[0].length = hints[1].length = 0; const n0 = HUD.pts.length; try { IS.hud(G.mst); } catch (e) { console.error('hud', e); } HUD.pts.length = n0; const said = hints[who].slice(); if (said.length || me.grounded || (q.mind = (q.mind || 0) + 0.16) > 1.2) { q.seen = said; q.mind = 0; } else q.seen = (q.seen || []).filter(h => h[0] === '>'); const x = me.x + me.w / 2; q.still = Math.abs(x - q.x0) < 4 ? (q.still || 0) + 0.16 : 0; q.x0 = x;
            q.eyes = (q.eyes || []).concat([[q.now, (q.seen || []).filter(h => h[0] !== '>')]]).slice(-8); if (R() < 0.1) q.lag = 0.15 + R() * 0.4; }
          const o = {}, keys = k === 'novice' ? ((q.eyes || []).filter(e => q.now - e[0] >= q.lag).pop() || [0, []])[1] : (q.seen || []).filter(h => h[0] !== '>'), goal = (q.seen || []).filter(h => h[0] === '>').sort((a, b) => Math.abs(a[1] - q.x0) - Math.abs(b[1] - q.x0))[0], arrow = goal && goal[1] - q.x0;
          for (const [key, text] of keys) { const many = Array.isArray(key); for (const x of [].concat(key)) { const n = x === 'hop' ? 'jump' : x; o[n] = many ? n === 'act' || q.beat : n === 'jump' && /hold/i.test(text) ? G.time % 0.6 < 0.42 : n === 'act' || n === 'jump' ? /hold/i.test(text) || q.beat : true; } }
          if (!o.left && !o.right && st.phase !== 'thumbs') { if (arrow !== undefined) { if (Math.abs(arrow) > 22) o[arrow > 0 ? 'right' : 'left'] = true; } else if (!keys.length && !(q.seen || []).length || q.still > 1.5 && !keys.some(h => /hold/i.test(h[1]))) o.right = Math.sin(G.time * 0.9) > -0.6; }
          if (goal && goal[2] < me.y - 60 && Math.abs(arrow) < 150 && !(/stay|wait/i.test(goal[3]) && Math.abs(arrow) < 30)) { o.jump = me.grounded ? q.beat : me.vy < 0; if (!me.grounded && Math.abs(arrow) > 8) o[arrow > 0 ? 'right' : 'left'] = true; }
          // (anyone jumps a gap they are about to walk into)
          const dir = o.right ? 1 : o.left ? -1 : 0, S = st.ph.solids, fx = me.x + me.w / 2 + dir * 26, fy = me.y + me.h, floor = (x, up, down) => S.some(r => !r.off && x > r.x0 && x < r.x1 && (r.slope ? Math.min(r.ya, r.yb) : r.y0) > fy - up && (r.slope ? Math.min(r.ya, r.yb) : r.y0) < fy + down);
          if (dir && me.grounded && S && !floor(fx, 30, 60) && (floor(fx + dir * 60, 70, 130) || floor(fx + dir * 110, 70, 130))) q.leap = 0.35;
          if ((q.leap -= DT) > 0) o.jump = true;
          if ((o.left || o.right) && q.still > 0.5 && !keys.some(h => /hold/i.test(h[1]))) { o.jump = q.beat || me.vy < 0; if (q.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = q.beat; } return o; // (at a wall one jumps, and in the end tries the button)
        }
        if (st.phase === 'thumbs' && st.ph.mode === 'fight') return thumb(k);
        const o = cpuCall(brain, 'think', [mine, me, pal, DT, Object.assign(cpuInfo(me), { skill: 0.7, partnerCpu: true, first: who === 0 })]) || {}, want = {}; for (const n of ['jump', 'act', 'down', 'up']) want[n] = o[n] === 'tap' ? !CPU.last[who][n] : !!o[n];
        q.late.push(want); const L = q.late.length > LAG[k] / DT ? q.late.shift() : {}; while (q.late.length > LAG[k] / DT) q.late.shift(); let out = { left: !!o.left, right: !!o.right, jump: L.jump, act: L.act, down: L.down, up: L.up };
        const [every, len] = { good: [16, 0.8], slow: [5, 1.8], waiter: [15, 10], wander: [14, 1], rusher: [18, 0.6], away: [30, 37], holder: [15, 0.8], chaos: [15, 0.8], tail: [15, 0.8], front: [15, 0.8] }[k]; q.next -= DT; if (q.next <= 0) { q.pause = len * (0.5 + R()); q.next = q.pause + every * (0.6 + R() * 0.8); } if (q.pause > 0) { q.pause -= DT; return {}; }
        if (k === 'wander') { q.snext -= DT; if (q.snext <= 0) { q.stray = 1.2 + R() * 2.6; q.dir = R() < 0.65 ? -1 : 1; q.snext = q.stray + 5 + R() * 7; } if (q.stray > 0) { q.stray -= DT; return { left: q.dir < 0, right: q.dir > 0, jump: Math.sin(q.stray * 5) > 0.8 }; } }
        if (k === 'rusher') { q.rnext -= DT; if (q.rnext <= 0) { q.rush = 1.5 + R() * 3; q.rnext = q.rush + 3 + R() * 5; } if (q.rush > 0) { q.rush -= DT; return { right: true, jump: Math.sin(q.rush * 9) > 0.2, act: Math.sin(q.rush * 13) > 0.5 }; } }
        if (k === 'holder' || k === 'chaos') {
          q.snext -= DT; if (q.snext <= 0) { q.stray = k === 'holder' ? 3 + R() * 6 : 1.5 + R() * 4; q.snext = q.stray + 3 + R() * 5; q.tap = 0; }
          if (q.stray > 0) { q.stray -= DT; q.tap -= DT; if (q.tap <= 0) { q.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; const d = R(); q.out = { left: d < 0.35, right: d > 0.55, up: R() < 0.2, down: R() < 0.2, jump: R() < 0.35, act: R() < 0.45 }; } return q.out; }
        }
        const up = st.phase === 'leg' || st.phase === 'heart' || st.phase === 'brain', place = p => (up ? -p.y : p.x + p.w / 2);
        if (k === 'tail') { q.snext -= DT; if (q.snext <= 0) { q.stray = 8 + R() * 14; q.snext = q.stray + 6 + R() * 8; } if (q.stray > 0) { q.stray -= DT; if (place(me) > place(pal) - 520) return {}; } }
        if (k === 'front') { q.snext -= DT; if (q.snext <= 0) { q.stray = 5 + R() * 9; q.snext = q.stray + 5 + R() * 8; q.dir = R() < 0.7 ? 1 : -1; } if (q.stray > 0) { q.stray -= DT; const d = pal.x + q.dir * 24 - me.x; return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0, jump: Math.abs(d) > 60 && Math.sin(q.stray * 6) > 0.6 }; } }
        return out;
       };
      }
      // people press real keys, read by the game's own pollInput (js/input.js): on a keyboard up and jump are one key, which a
      // press written straight into p.input once hid. --stick: a controller, whose stick has an up of its own
      const NAMED = ['left', 'right', 'down', 'jump', 'act'], press = (id, o) => { if (stick) { cpuApply(G.players[id], o); return; } const w = Object.assign({}, o, { jump: o.jump || o.up }); for (const n of NAMED) { const key = BIND[id][n][0]; if (w[n]) keys.add(key); else keys.delete(key); } CPU.last[id] = w; };
      const person = someone(as, styleA), person2 = styleB ? someone(1 - as, styleB) : null;
      // how far they are, as one string per level: when it hasn't changed for long, nobody gets anywhere (strides and ticks
      // that count on by themselves are left out: they once hid a stop of three minutes)
      const st = G.mst, no0 = st.phaseNo, ints = ph => Object.keys(ph).filter(k => !/^(pat|next|strides|theta|tickN)$/.test(k) && Number.isInteger(ph[k]) && ph[k] >= 0 && ph[k] < 100).map(k => ph[k]).join('.'), cracks = ph => (ph.locks ? ph.locks.map(l => l.cracks + (l.done ? 'd' : '')).join('') : ph.wins ? ph.wins.join('-') + ph.mode : '');
      const look = () => { try { return JSON.stringify(new Function('st', 'ph', 'return ' + peek)(st, st.ph)); } catch (e) { return ''; } }; // (at the end the next part's things are there)
      const far = () => [st.phaseNo, st.cores, ints(st.ph), cracks(st.ph), ...G.players.map(p => Math.floor(p.x / 160) + ':' + Math.floor(p.y / 120)), st.cut ? st.cut.kind + Math.floor(st.cut.t) : ''].join(' ');
      // (--toss) where the two stood, once a second, and now and then one of them is back there
      const stood = [[], []]; let nextToss = toss * (0.5 + R()), tossed = 0, nextNote = 0;
      function putBack() {
        const now = n * DT, S = st.ph.solids || []; if (stood.no !== st.phaseNo) { stood[0].length = stood[1].length = 0; stood.no = st.phaseNo; }
        if (now > nextNote) { nextNote = now + 1; for (const p of G.players) if (p.alive && p.grounded && p.ground && !p.stun && S.includes(p.ground)) { stood[p.id].push({ x: p.x, up: p.y - (p.ground.y0 || 0), g: p.ground, t: now }); if (stood[p.id].length > 20) stood[p.id].shift(); } }
        if (now < nextToss || st.cut || st.part.versus) return;
        const p = G.players[R() < 0.5 ? 0 : 1], old = stood[p.id].filter(z => now - z.t > 3 && now - z.t < 20 && S.includes(z.g) && !z.g.off && z.x + p.w / 2 > (z.g.x0 === undefined ? -1e9 : z.g.x0));
        if (!old.length || !p.alive || !p.grounded || p.hide || !S.includes(p.ground) || st.ph.aboard && st.ph.aboard[p.id]) return; // (nobody gets off a moving carriage)
        const z = old[Math.floor(R() * old.length)]; p.x = z.x; p.y = (z.g.y0 || 0) + z.up - 2; p.vx = p.vy = 0; p.grounded = false; p.ground = null; tossed++; nextToss = now + toss * (0.6 + R() * 0.8);
        if (trace) lines.push(now.toFixed(1) + ' ' + (p.id ? 'Bo' : 'Pip') + ' is put back to ' + Math.round(p.x) + ',' + Math.round(p.y));
      }
      // the longest time that each of them was outside the picture: [seconds, when it began, in which part]
      const gone = [[0, 0, 0], [0, 0, 0]], away = [0, 0];
      function seen() {
        if (st.cut || st.part.versus) return;
        for (const p of G.players) {
          const [x, y] = IS.at(p.x + p.w / 2, p.y + p.h / 2), X = (x - Cam.x) * Cam.z, Y = (y - Cam.y) * Cam.z; if (!p.alive || X > 0 && X < W && Y > 0 && Y < H) { away[p.id] = 0; continue; }
          away[p.id] += DT; if (away[p.id] > gone[p.id][0]) gone[p.id] = [away[p.id], n * DT - away[p.id], st.phaseNo + 1];
        }
      }
      const best = new Set(); let n = 0, since = 0, stall = 0, stallAt = 0, where = '', idle = 0, idleMax = 0, idleAt = 0, odd = '', dir = 0, shake = 0, shakeAt = 0, turn = 0; let wound = 0, wasIdle = false; const turns = []; const lines = [], steps = Math.round(maxT / DT), pics = shots ? Object.assign(document.createElement('canvas'), { width: 320 * 6, height: 180 * 12 }) : null, pc = pics && pics.getContext('2d'); let shot = 0;
      const sheet = () => { const c = Object.assign(document.createElement('canvas'), { width: pics.width, height: 180 * Math.max(1, Math.ceil(shot / 6)) }); c.getContext('2d').drawImage(pics, 0, 0); return c; }; // (only the rows in use)
      while (n < steps && G.mode === 'play' && !(part && st.phaseNo !== no0)) {
        for (let k = 0; k < 120 && n < steps && G.mode === 'play' && !(part && st.phaseNo !== no0); k++, n++) {
          if (toss) putBack();
          { const a = person() || {}, b2 = person2 && (person2() || {}); press(as, a); if (b2) press(1 - as, b2); if (!stick) pollInput(DT); } P.step(DT); seen(); G.clock += DT; if (shots && n % 4 === 3) { __step = false; P.updateParticles(1 / 30); __step = true; }
          const key = far(); if (!best.has(key) || st.part.versus) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; stallAt = n * DT; where = key; }
          if (st.idle && !wasIdle) wound++; wasIdle = st.idle; const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up) idle = 0; else { idle += DT; if (idle > idleMax) { idleMax = idle; idleAt = n * DT; } }
          const X = pal.x, d = Math.abs(X - turn) < 5 ? 0 : Math.sign(X - turn); if (d) turn = X; if (d && d !== dir) { if (dir) { turns.push(n * DT); while (turns[0] < n * DT - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = n * DT; } } dir = d; }
          for (const p of G.players) if (!isFinite(p.x + p.y) || Math.abs(p.x) > 1e5 || Math.abs(p.y) > 1e5) odd = odd || `${p.id ? 'Bo' : 'Pip'} at ${p.x},${p.y} after ${(n * DT).toFixed(1)}s`;
          if (trace && n % Math.round(trace / DT) === 0) lines.push((n * DT).toFixed(1) + ' ' + key + ' ' + JSON.stringify(G.players.map(z => [Math.round(z.x), Math.round(z.y)])) + (peek ? ' ' + look() : ''));
        }
        if (shots) { __step = false; for (const h of [HUD.line, HUD.title]) if (h) h.t += 1; P.render(1 / 30); __step = true; // (what is written stays as long as in play)
          const sec = Math.round(n * DT); if (sec % shots.every === shots.off && shot < 72) { pc.drawImage(canvas, (shot % 6) * 320, Math.floor(shot / 6) * 180, 320, 180); shot++; } }
        await new Promise(r => setTimeout(r, 0));
      }
      HUD.prompt = was; HUD.point = wasP; IS.point = wasI; window.ironClang = ironClang = wasC; __step = false; const res = G.results[i], m = MODES.colossus.medalValues(), s = st.stats;
      return { ok: !!res || !!part && st.phaseNo !== no0, t: Math.round(n * DT), medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], stats: `${Math.round(m.time)}s ${m.clangs} Clangs${part ? '' : ' (' + s.phaseT.map(Math.round).join(' ') + ')'} ${s.thumbs && s.thumbs.champ != null && (!part || part === 'thumbs') ? 'champ ' + s.thumbs.champ : ''}`, kinds: Object.entries(s.kinds).map(([k, v]) => k + ' ' + v + (hits[k] ? ' (' + hits[k].join('/') + ')' : '')).join(', '), wound, said, stall: Math.round(stall), stallAt: Math.round(stallAt), where, idleMax: Math.round(idleMax), shake, shakeAt: Math.round(shakeAt), idleAt: Math.round(idleAt), gone, odd, errs: [...CPU.errs], end: far() + ' ' + JSON.stringify(G.players.map(z => [Math.round(z.x), Math.round(z.y)])), peek: peek && look(), lines, pic: shots ? sheet().toDataURL('image/jpeg', 0.86) : '' };
    }, { part, style, as, seed, maxT: +opt('max', part ? 420 : 2000), skill: opt('skill', 'normal'), trace: +opt('trace', 0), stick: args.includes('--stick'), words: args.includes('--words'), peek: opt('peek', ''), toss: +opt('toss', 0), shots: shots ? { every: +opt('every', part ? 5 : 16), off: seed % Math.min(3, +opt('every', part ? 5 : 16)) } : null });
    if (r.lines.length) console.log(r.lines.join('\n'));
    if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${part || 'all'}-${style}${as}s${seed}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); }
    const free = style.split('+').some(z => /^(masher|hammer|idle|k[a-z]+)$/.test(z)), any = re => style.split('+').some(z => re.test(z)), fault = !r.ok && !free ? 'NOT FINISHED at ' + r.end : r.stall > (any(/^(away|tail|rusher|holder)$/) ? 90 : any(/^(front|mixed|slow|waiter|novice)$/) ? 65 : 40) && !free ? 'STALL at ' + r.where : '', wrong = fault || r.odd || errors.length || r.errs.length; if (wrong) bad++;
    console.log(`${part || 'all'} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed}  ${r.ok ? 'done' : 'open'} ${r.t}s ${r.medal || ''} ${r.stats} [${r.kinds}] | wound down ${r.wound}x, no headway ${r.stall}s (at ${r.stallAt}s), computer still ${r.idleMax}s (at ${r.idleAt}s), turned ${r.shake}x (at ${r.shakeAt}s), out of the picture ${[as, 1 - as].map((id, k) => (k ? 'computer' : 'person') + ' ' + r.gone[id][0].toFixed(1) + 's (at ' + Math.round(r.gone[id][1]) + 's, part ' + r.gone[id][2] + ')').join(', ')} | ${wrong ? 'BAD ' + [fault, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean).join(' | ').slice(0, 500) : 'ok'}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
    if (r.peek) console.log('   ' + r.peek);
    if (args.includes('--words')) console.log('   ' + Object.entries(r.said).map(([w, n]) => `${w} (${n})`).join(', '));
  }
  console.log(`${jobs.length - bad} of ${jobs.length} runs without a fault`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
