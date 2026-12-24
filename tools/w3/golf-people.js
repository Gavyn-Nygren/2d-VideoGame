#!/usr/bin/env node
// World 3 golf with a person-like player beside the computer partner (1-player mode). The person swings or is the ball,
// whichever is Pip's job in that level (--as=bo: the person plays Bo, so the jobs turn round).
//   good     judges where the ball is going and steers for that a moment late; aims with the dotted line, small mistakes, works the machine or the trick a moment late
//   new      swings within a few seconds at whatever power comes up, hardly touches the button in the air
//   slow     looks for 5 to 12 s before every swing or lean, reacts after 0.6 s
//   fidget   keeps leaning, turning, starting swings and stopping them, presses for nothing
//   idle     as the ball: never touches anything (as the golfer nobody could go on, so it swings like `new`)
//   steer    as the ball: holds the key towards the flag until it is over it, and the button whenever the ball falls (what most people do first); swings like `good`
//   away     flies and swings away from the flag; chaos: any keys, a new handful a few times a second; mash: hammers the button, in the air too
//   hold-left, hold-right, hold-up, hold-down, hold-act: that key is down all the time (the golfer also presses the button now and then)
// Prints for every run: how it ended, the seconds, hits and falls on each hole, holes that were picked up, and
//   wait     the longest the computer kept the person waiting for a swing (seconds between "the ball lies still" and the hit)
//   flips    how often the computer ball turned round from one puff to the opposite one, a flight (it should look calm)
// Usage: node tools/w3/golf-people.js [3-1,3-2,3-3,3-4] [good,new,slow,fidget,idle] [--as=pip|bo|both] [--seeds=1,2] [--max=600] [--log] [--shots: every swing: from, aim, power, lean, how it ended]
//   --draw[=1.5]: also draw a full picture, lit, every so many seconds of play, so that art that throws or a light that goes out shows up. --pics=<dir> keeps them (small)
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, pos = args.filter(a => !a.startsWith('--'));
const codes = (pos[0] || '3-1,3-2,3-3,3-4').split(','), kinds = (pos[1] || 'good,new,slow,fidget,idle').split(','), seeds = opt('seeds', '1,2').split(',').map(Number), as = opt('as', 'both') === 'both' ? [0, 1] : [opt('as') === 'bo' ? 1 : 0], max = +opt('max', 600), root = path.resolve(opt('root', path.join(__dirname, '..', '..')));
const draw = args.some(a => a.startsWith('--draw')) ? +opt('draw', 1.5) : 0, pics = opt('pics', '');
(async () => {
  if (pics) require('fs').mkdirSync(pics, { recursive: true });
  const browser = await chromium.launch(draw ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), all = [];
  const run = async (code, kind, me, seed) => {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => (m.type() === 'error' || m.type() === 'warning' && !/GPU stall|willReadFrequently/.test(m.text())) && !/ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 300)));
    await page.goto('file://' + path.join(root, 'index.html') + (draw ? '?lumen=1' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    await page.evaluate(({ code, kind, me, seed }) => {
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      const rng = q => () => { q ^= q << 13; q >>>= 0; q ^= q >> 17; q ^= q << 5; q >>>= 0; return q / 4294967296; }; Math.random = rng((seed * 7919) >>> 0 || 1); const R = rng((seed * 104729 + 17) >>> 0), U = (a, b) => a + R() * (b - a);
      const P = window.__pipbo, G = P.G, K = { good: { think: [1.5, 3], lag: 0.3, err: 3, pow: 0.05 }, new: { think: [0.6, 4], lag: 0.5, err: 14, pow: 0.3 }, slow: { think: [5, 12], lag: 0.6, err: 5, pow: 0.09 }, fidget: { think: [1, 5], lag: 0.4, err: 10, pow: 0.2 }, idle: { think: [2, 5], lag: 0.5, err: 14, pow: 0.3 } }[kind === 'steer' ? 'good' : kind] || { think: [1, 3], lag: 0.4, err: 10, pow: 0.2 };
      G.manual = true; G.cpuOn = me ? [true, false] : [false, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0;
      const M = { key: '', t: 0, seen: [] }, L = window.__log = { holes: [], wait: 0, waits: [], flips: 0, flights: 0, talk: {}, picks: [] };
      // people who play badly on purpose or don't know what they do
      const every = (dt, a, b, f) => { M.e = (M.e || 0) - dt; if (M.e <= 0) { M.e = U(a, b); f(); } }, taps = (o, dt) => { every(dt, 0.2, 1.3, () => { M.on = !M.on; }); o.act = !!M.on; };
      const WILD = {
        steer(st, o, dt, g) { if (g || st.phase !== 'fly') return false; const b = M.seen[0] || st.b, d = st.H.cup - b.x; if (Math.abs(d) > 40) o[d > 0 ? 'right' : 'left'] = true; o.act = b.vy > 60; },
        away(st, o, dt, g) { const s = st.H.cup >= st.b.x; if (!g) { o[s ? 'left' : 'right'] = true; o.act = st.phase === 'swing'; return; } if (st.phase !== 'aim') return; const d = (s ? 120 : 60) - st.aim; if (!st.charging && Math.abs(d) > 4) o[d > 0 ? 'left' : 'right'] = true; else taps(o, dt); },
        chaos(st, o, dt) { every(dt, 0.08, 0.7, () => { M.o = {}; for (const k of ['left', 'right', 'up', 'down', 'act']) if (R() < (k === 'act' ? 0.5 : 0.28)) M.o[k] = true; }); Object.assign(o, M.o); },
        mash(st, o, dt) { every(dt, 0.05, 0.16, () => { M.on = !M.on; }); o.act = !!M.on; },
        hold(st, o, dt, g) { const k = kind.slice(5); if (g && k !== 'act') taps(o, dt); if (g && k === 'act') { every(dt, 1, 9, () => { M.up = 0.05; }); M.up -= dt; o.act = M.up < 0; return; } o[k] = true; },
      }, wild = WILD[kind.split('-')[0]];
      const golfer = (st, o, dt) => {
        if (st.phase !== 'aim') { M.key = ''; if (st.phase === 'fly' && kind !== 'idle') { const b = M.seen[0] || st.b, C = st.C, c = { ax: 0, ay: 0, trick: false, mach: false }; if (kind === 'fidget') { if (R() < 0.02) M.hold = !M.hold; o.act = M.hold; } else if (kind === 'new') o.act = R() < 0.004 ? (M.hold = !M.hold) : M.hold; else { if (C.auto) C.auto(c, b, st.w, st.H, 0); o.act = c.mach; } } return; }
        const k = st.hole + '|' + st.strokes[st.hole] + '|' + st.miss; if (M.key !== k) {
          M.key = k; M.t = U(...K.think); M.no = kind === 'fidget' ? 1 + Math.floor(R() * 3) : 0; M.hold = false; const right = st.H.cup >= st.b.x; let best = null;
          // what a person finds out by turning the shot and looking at the dotted line: a rough search, then their own mistakes
          if (kind === 'good' || kind === 'slow' || kind === 'steer') for (let a = 15; a <= 80; a += 13) for (let p = 0.2; p <= 1; p += 0.16) { const r = lkSim(st.C, st.w, lkLaunch(st, right ? a : 180 - a, p, st.lean), { dt: 1 / 60, plan: st.C.auto ? (b, w) => { const c = { ax: 0, ay: 0, trick: false, mach: false }; st.C.auto(c, b, w, st.H, 0); return c; } : null }), v = r.k === 'cup' ? 0 : Math.abs(r.x - st.H.cup) + Math.max(0, r.y - st.H.cy) * 2 + (r.k === 'rest' ? 0 : 900); if (!best || v < best.v) best = { v, a: right ? a : 180 - a, p }; }
          else best = { a: right ? 45 : 135, p: U(0.35, 1) }; if (st.putt) best = { a: st.aim, p: clamp(Math.sqrt(Math.abs(st.H.cup - st.b.x)) / 26, 0.1, 0.9) }; M.a = clamp(best.a + (st.putt ? 0 : U(-K.err, K.err)), 4, 176); M.p = clamp(best.p + U(-K.pow, K.pow) * (st.putt ? 0.4 : 1), 0.06, 0.99);
        }
        M.t -= dt; const d = M.a - st.aim; if (!st.charging && Math.abs(d) > 2) { o[d > 0 ? 'left' : 'right'] = true; return; } if (M.t > 0) { if (kind === 'fidget' && R() < 0.3) o[R() < 0.5 ? 'left' : 'right'] = true; return; }
        if (st.charging && M.no && st.power > 0.3) { o.down = true; o.act = true; M.no--; M.t = U(0.6, 2); M.up = 0.2; return; } if (M.up > 0) { M.up -= dt; return; }
        o.act = !st.charging || st.power < M.p;
      };
      const ball = (st, o, dt) => {
        const b = M.seen[0] || st.b; if (kind === 'idle') return;
        if (st.phase === 'aim') { const k = st.hole + '|' + st.strokes[st.hole] + '|' + st.miss; if (M.key !== k) { M.key = k; M.t = U(...K.think); M.lean = kind === 'new' ? 0 : Math.floor(R() * 3) - 1; } M.t -= dt; if (kind === 'fidget') { M.w = (M.w || 0) - dt; if (M.w <= 0) { M.w = U(0.3, 1.6); M.d = R() < 0.5 ? 'left' : 'right'; } if (M.w < 0.15) o[M.d] = true; if (R() < 0.01) o.act = true; } else if (M.t <= 0 && st.lean !== M.lean && G.tickN % 30 < 10) o[(M.lean > st.lean) === (Math.cos(st.aim * Math.PI / 180) >= 0) ? 'right' : 'left'] = true; return; }
        if (st.phase === 'swing') { M.tk = st.pt > (kind === 'good' ? 0.08 : 0.16); o.act = M.tk && R() < 0.8; return; } if (st.phase !== 'fly') return;
        if (kind === 'fidget') { M.w = (M.w || 0) - dt; if (M.w <= 0) { M.w = U(0.2, 0.7); M.o = ['left', 'right', 'up', 'down', 'act', ''][Math.floor(R() * 6)]; } if (M.o) o[M.o] = true; return; }
        const dx = st.H.cup - b.x; if (kind === 'new') { if (st.pt > 0.7 && R() < 0.7) o[dx > 0 ? 'right' : 'left'] = true; if (code !== '3-3') { if (R() < 0.003) M.hold = !M.hold; o.act = M.hold; return; } }
        const c = { ax: 0, ay: 0, trick: false, mach: false }; if (st.C.auto) st.C.auto(c, b, st.w, st.H, code === '3-1' ? 1 : 0); if (code === '3-3' && !b.hold) c.trick = !!wmNear(b); /* (the hint over the ball says when) */ if (c.trick !== M.want) { M.want = c.trick; M.since = st.pt; M.late = K.lag * U(0.2, 1); } if (st.pt - M.since > M.late || st.pt < M.since) M.trick = c.trick; o.act = !!M.trick; if (kind === 'good') { if (M.look === undefined || st.pt - M.look > 0.25 || st.pt < M.look) { M.look = st.pt; const r = b.fuel > 0 ? lkSim(st.C, st.w, b, { dt: 1 / 60, max: 9, plan: (q, w) => { const c = { ax: 0, ay: 0, trick: false, mach: st.w.on }; if (st.C.auto) st.C.auto(c, q, w, st.H, code === '3-1' ? 1 : 0); return c; } }) : null; M.go = !r || r.k === 'cup' || Math.abs(r.x - st.H.cup) < 90 && r.k === 'rest' ? '' : r.x < st.H.cup ? 'right' : 'left'; } if (M.go) o[M.go] = true; return; } const land = b.x + b.vx * Math.max(0, (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2000 * Math.max(0, st.H.cy - b.y)))) / 1000); if (st.pt > 0.5 && Math.abs(land - st.H.cup) > 60) o[land < st.H.cup ? 'right' : 'left'] = true;
      };
      { const C = G.mst.C, g = C.onGrab, f = C.onFling, say = t => L.shot && L.shot.push(t); if (g) { C.onGrab = (b, q) => { say('grab' + q.i + '@' + G.mst.pt.toFixed(1)); g(b, q); }; C.onFling = (b, q) => { say('fling@' + G.mst.pt.toFixed(1) + ' ' + Math.round(b.vx) + ',' + Math.round(b.vy) + ' at ' + Math.round(b.x) + ',' + Math.round(b.y)); f(b, q); }; } }
      let ph = '', since = 0, lastD = 0, hole = -1, t0 = 0, falls0 = 0;
      window.__go = until => {
        for (; G.time < until && G.mode === 'play';) {
          const st = G.mst, p = G.players[me], o = {}; M.seen.push(Object.assign({}, st.b)); while (M.seen.length > K.lag * 120) M.seen.shift(); if (st.phase !== 'fly') M.seen.length = 0;
          const isG = p.id === st.C.golfer; if (!wild || wild(st, o, P.DT, isG) === false) (isG ? golfer : ball)(st, o, P.DT); for (const k of ['left', 'right', 'up', 'down', 'act']) p.input[k] = !!o[k]; p.input.jump = false;
          P.step(P.DT); G.clock += P.DT; if (st.phase === 'aim') since += P.DT; if (st.phase !== ph) { if (ph === 'fly') { const q = L.shot; q.push(st.phase, Math.round(st.b.x), Math.round(st.b.y)); (L.shots = L.shots || []).push(q.join(' ')); } if (st.phase === 'fly') { L.shot = ['h' + (st.hole + 1), Math.round(st.from.x) + ',' + Math.round(st.from.y), 'aim ' + Math.round(st.lastAim), 'pow ' + st.lastPow.toFixed(2), 'lean ' + st.lean, 'mode ' + st.cpuMode]; if (me !== st.C.golfer) { L.waits.push(+since.toFixed(1)); L.wait = Math.max(L.wait, since); } L.flights++; since = 0; lastD = 0; } if (st.phase === 'sunk' && st.verdict === 'On we go!') L.picks.push(st.hole + 1); if (st.phase === 'sunk') { L.holes[st.hole] = st.strokes[st.hole] + '/' + (G.falls - falls0) + ':' + Math.round(G.time - t0); t0 = G.time; falls0 = G.falls; } ph = st.phase; }
          if (st.phase === 'fly' && me === st.C.golfer) { const q = G.players[1 - me].input, d = (q.right ? 1 : 0) - (q.left ? 1 : 0); if (d && lastD && d !== lastD) L.flips++; if (d) lastD = d; }
          for (const w of P.CPU.bubbles || []) if (w && w.t > 0) L.talk[w.text] = 1;
        } const s = G.mst; return { mode: G.mode, t: G.time, hole: s.hole + 1, phase: s.phase, stars: s.stars, hits: s.strokes.reduce((a, v) => a + v, 0), falls: G.falls, perfects: s.perfects };
      };
    }, { code, kind, me, seed });
    let r, n = 0; for (let s = draw || 30; s <= max; s += draw || 30) {
      r = await page.evaluate(s => window.__go(s), s);
      if (draw) { // (a picture that is one colour all over is a fault as well)
        const q = await page.evaluate(keep => { const P = window.__pipbo, cv = document.getElementById('game'), o = document.createElement('canvas'), W = keep ? 640 : 64, H = keep ? 360 : 36; for (let i = 0; i < 15; i++) P.updateParticles(0.1); P.render(1 / 60); o.width = W; o.height = H; const g = o.getContext('2d'); g.drawImage(cv, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, seen = new Set(); for (let i = 0; i < d.length; i += 388) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return { seen: seen.size, lit: Lumen.on(), jpg: keep ? o.toDataURL('image/jpeg', 0.8).slice(23) : '' }; }, !!pics && n % 5 === 0);
        if (q.seen < 5) errs.push('an empty picture at ' + s + ' s'); if (!q.lit) errs.push('the light is off at ' + s + ' s'); if (q.jpg) require('fs').writeFileSync(path.join(pics, `${code}-${kind}-${me ? 'bo' : 'pip'}-${seed}-${String(n).padStart(3, '0')}.jpg`), Buffer.from(q.jpg, 'base64')); n++;
      }
      if (r.mode !== 'play') break;
    }
    const L = await page.evaluate(() => { const st = __pipbo.G.mst; return Object.assign(window.__log, { job: st.C.golfer }); }), job = L.job === me ? 'swings ' : 'is ball', a = { code, kind, me, seed, r, L, job }; all.push(a);
    console.log(`${code} ${kind.padEnd(6)} ${me ? 'Bo ' : 'Pip'} ${job} s${seed} ${r.mode === 'play' ? 'NOT DONE hole ' + r.hole + ' ' + r.phase : 'done'} ${r.t.toFixed(0)}s hits ${r.hits} falls ${r.falls} stars ${r.stars} perfect ${r.perfects} | ${L.holes.join(' ')}${L.picks.length ? ' | PICKED UP ' + L.picks : ''}${L.waits.length ? ' | wait max ' + L.wait.toFixed(1) + ' mean ' + (L.waits.reduce((a, v) => a + v, 0) / L.waits.length).toFixed(1) : ' | flips ' + (L.flips / L.flights).toFixed(1)}${args.includes('--log') ? ' | says ' + Object.keys(L.talk).join(' / ') : ''}${errs.length ? ' ERR ' + errs[0] : ''}${args.includes('--shots') ? '\n   ' + (L.shots || []).join('\n   ') : ''}`); await page.close();
  };
  const jobs = codes.flatMap(c => kinds.flatMap(k => as.flatMap(m => seeds.map(s => [c, k, m, s])))), work = async () => { while (jobs.length) await run(...jobs.shift()); }; await Promise.all([work(), work(), work(), work()]); await browser.close();
})();
