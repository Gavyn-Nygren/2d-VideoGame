#!/usr/bin/env node
// 5-2 Pizza Delivery with person-like players: they see the tray with a delay, correct it in presses that are a bit too
// long or too short, and notice low things, dogs and hats now and then too late.
//   good    sees after 0.22 s, presses about right, misses one thing in twelve
//   slow    sees after 0.4 s, waits longer between presses, misses one in five
//   rush    never stops walking for a sliding stack; dawdle  stands about, walks back, lets go of everything now and then
//   kid     sees after 0.32 s, presses often far too long, misses one in three, now and then just walks on
// A person plays with a second person of the same kind (default) or with the computer (--cpu: the person is Pip, or Bo with --as=1).
// Prints the time of every part, the pizzas dropped in each, tips and medal.
// Usage: node tools/w5/pizza-people.js [good,slow,kid] [--seeds=1,2] [--cpu] [--as=1] [--max=900] [--log] [--watch: draws it and reports every bug, see watch.js]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), watch = args.includes('--watch') && require('./watch');
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const kinds = (args.find(a => !a.startsWith('--')) || 'good,slow,kid').split(','), seeds = opt('seeds', '1,2').split(',').map(Number), cpu = args.includes('--cpu'), as = +opt('as', 0), max = +opt('max', 900);
(async () => {
  const browser = await chromium.launch();
  const run = async (kind, seed) => {
    const page = await browser.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); if (watch) await watch.on(page);
    const r = await page.evaluate(({ kind, seed, cpu, max, as }) => {
      let s0 = (seed * 7919) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
      const P = window.__pipbo, G = P.G, K = { good: { lag: 0.22, err: 0.25, wait: 0.28, miss: 0.08, tol: 11 }, slow: { lag: 0.4, err: 0.35, wait: 0.5, miss: 0.2, tol: 14 }, kid: { lag: 0.32, err: 0.7, wait: 0.35, miss: 0.33, tol: 16 }, rush: { lag: 0.28, err: 0.5, wait: 0.4, miss: 0.5, tol: 18 }, dawdle: { lag: 0.36, err: 0.45, wait: 0.5, miss: 0.25, tol: 14 } }[kind], log = [];
      G.manual = true; G.cpuOn = [true, true]; MODES.pizza.rand = Math.random;
      const Z = PIZ, mind = [0, 1].map(() => ({ seen: [], press: 0, dir: 0, rest: 0, skip: new Map(), stop: 0 }));
      const person = (p, out, dt) => {
        if (cpu && p.id !== as) return out; const m = G.mst, R = m.R, M = mind[p.id], o = {}, me = m.pc[p.id]; M.seen.push({ tilt: m.tilt * 90, s: m.s, sv: m.sv, X: m.X, V: m.V, th: m.lift ? m.lift.th : 0 }); while (M.seen.length > K.lag * 120) M.seen.shift(); const v = M.seen[0], side = p.id ? 1 : -1;
        if (m.phase !== 'play') return o; const skip = k => { if (!M.skip.has(k)) M.skip.set(k, Math.random() < K.miss); return M.skip.get(k); };
        M.stuck = Math.abs(m.V) < 5 ? (M.stuck || 0) + dt : 0; if (M.stuck > 1.5) for (const k of M.skip.keys()) M.skip.set(k, false);   // (stopped by something: now they see it)
        // what is coming up
        const ride = m.tram && m.tram.on, far = ride ? 330 : 170; let want = 0, top = MODES.pizza.stackTop(MODES.pizza.hand(m.pc[0]), MODES.pizza.hand(m.pc[1]), m.n);
        for (const a of R.low) if (a.x1 > m.X - 20 && a.x0 - m.X < far && !skip(a) && top < a.y + 5) want = 1;
        for (const b of m.balls) if (b.fly && b.vy === null && b.x > m.X && !skip(b) && b.y + Z.ball.r > top) want = 1;
        const under = R.low.some(a => a.x1 > m.X - 26 && a.x0 < m.X + 40) && !!want;   // (first out from under the lanterns, then up over the hats)
        for (const d of m.dogs) if (!under && Math.abs(d.x - m.X - 40) < 110 && !skip(d)) want = me.lift > -23 ? -1 : 0;
        for (const c of R.crowd) if (!under && Math.abs(c.x - m.X - 40) < 90 && !skip(Math.floor(c.k / 3) + 'c')) want = me.lift > -19 ? -1 : 0;
        if (m.bird && m.bird.state === 'sit' && (m.bird.side > 0) === (p.id === 1) && m.bird.t > 0.7) want = Math.sin(G.time * 9) > 0 ? -1 : 1;
        if (M.press > 0) { M.press -= dt; if (M.dir < 0) o.jump = true; else o.down = true; }
        else if (M.rest > 0) M.rest -= dt;
        else { // level it: my half of the way, a bit too much or too little
          const aim = Math.abs(v.s) > 0.3 ? -Math.sign(v.s) * 14 : 0, e = v.tilt - aim; if (Math.abs(e) > K.tol) { M.dir = (e > 0) === (side > 0) ? -1 : 1; M.press = Math.abs(e) * (0.6 + (Math.random() * 2 - 1) * K.err) / Z.liftRate; M.rest = K.wait * (0.7 + Math.random() * 0.6); if (me.lift <= Z.liftMin + 1 && M.dir < 0 || me.lift >= Z.liftMax - 1 && M.dir > 0) M.press = 0; }
          else if (want) { M.dir = want; M.press = 0.09; }
        }
        // walk
        const q = R.stops[m.stop], F = m.lift, goal = F && !F.done && F.xc > m.X - 60 && (!q || F.xc < q.cx) ? F.xc : q ? q.cx : 1e9; if (ride) return o;
        if (F && F.on) { let to = 0; const w = F.gust, wet = F.spouts.find(s => s.on && R.lift.y0 - F.y < s.h - 40 && !skip(s)); if (w) to = -w * 40; if (wet) to = wet.side > 0 ? Math.min(to, -14) : Math.max(to, 14); const e = to - (v.X - F.xc) - v.V * 0.12; if (Math.abs(e) > 18) { o.right = e > 0; o.left = e < 0; } return o; }
        if (kind === 'dawdle' && !(F && F.on)) { M.next = (M.next === undefined ? 4 : M.next) - dt; if (M.next < 0) { M.idle = 1 + Math.random() * 5; M.back = Math.random() < 0.4; M.next = M.idle + 3 + Math.random() * 6; } if (M.idle > 0) { M.idle -= dt; return M.back && M.idle < 1.2 ? { left: true } : {}; } } if (kind !== 'rush' && Math.abs(v.s) > (kind === 'kid' ? 0.85 : 0.6) && v.s * v.sv > 0) M.stop = 0.5 + Math.random() * 0.4; if (M.stop > 0) { M.stop -= dt; return o; }
        const e = goal - v.X - v.V * (K.lag + 0.12); if (Math.abs(e) > 24) { o.right = e > 0; o.left = e < 0; } return o;
      };
      P.CPU.filter = person; P.loadLevel(P.LEVELS.findIndex(l => l.name === 'Pizza Delivery')); let d = 0;
      for (let n = 0; n < max * 120 && G.mode === 'play'; n++) { P.step(P.DT); const st = G.mst; if (st.dropped > d) { d = st.dropped; log.push(G.time.toFixed(0) + 's X' + st.X.toFixed(0) + ' ' + st.R.parts[st.part].key); } }
      const end = G.time; for (let n = 0; n < 480 && G.mode !== 'play'; n++) P.step(P.DT);
      const st = G.mst; return { mode: G.mode, t: end, parts: st.partT.map(x => Math.round(x)), drops: Array.from({ length: 6 }, (_, i) => st.partDrops[i] || 0), tips: st.tips, all: Pickups.total, dropped: st.dropped, bonks: st.bonks, soaked: st.soaked, X: st.X, log };
    }, { kind, seed, cpu, max, as });
    const bugs = watch ? await watch.take(page) : []; if (watch) console.log(`${r.mode === 'clear' && !bugs.length ? 'CLEAN' : 'BUG  '} 5-2 ${bugs.long} ${bugs.join(' | ')}`);
    console.log(`${kind.padEnd(5)} seed ${seed}${cpu ? ' + computer (person: ' + ['Pip', 'Bo'][as] + ')' : ''}: ${r.mode === 'clear' ? 'cleared' : 'NOT DONE (' + r.mode + ' X ' + Math.round(r.X) + ')'} ${r.t.toFixed(0)} s, parts ${r.parts.join('/')}, dropped ${r.dropped} (${r.drops.join(' ')}), tips ${r.tips} of ${r.all}, bumps ${r.bonks}, wet ${r.soaked}`);
    if (args.includes('--log')) console.log('   ' + r.log.join(' | ')); if (errs.length) console.log('   ERR ' + errs[0]); await page.close();
  };
  const jobs = kinds.flatMap(k => seeds.map(s => [k, s])); const work = async () => { while (jobs.length) await run(...jobs.shift()); };
  await Promise.all([work(), work(), work(), work()]); await browser.close();
})();
