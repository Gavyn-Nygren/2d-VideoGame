#!/usr/bin/env node
// 5-3 Ice Slide: person-like players through the whole trip, caves and rides.
//   good    thinks for a second before a move in a cave; on a ride presses at about the right moment
//   slow    thinks for 2.5 s, now and then slides the wrong way; on a ride often late, sometimes forgets
//   kid     thinks for 1.5 s, a third of the moves are random; on a ride jumps early or late and misses one thing in four
//   nap     as good, but every 15 to 30 s puts the keys down for 6 to 12 s
// Prints the time of every cave and ride, the tumbles in each, fish and medal. A person plays with the computer (default)
// or with a second person (--two). The person is Pip, or Bo with --as=1.
// Usage: node tools/w5/ice-people.js [good,slow,kid,nap] [--seeds=1,2] [--as=1] [--two] [--log] [--watch: draws it and reports every bug, see watch.js]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const kinds = (args.find(a => !a.startsWith('--')) || 'good,slow,kid').split(','), seeds = opt('seeds', '1,2').split(',').map(Number), two = args.includes('--two'), as = +opt('as', 0), watch = args.includes('--watch') && require('./watch');
(async () => {
  const browser = await chromium.launch();
  const run = async (kind, seed) => {
    const page = await browser.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); if (watch) await watch.on(page);
    const r = await page.evaluate(({ kind, seed, two, as }) => {
      let s0 = (seed * 7919 + 77) >>> 0; const rnd = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; }; Math.random = rnd; const nor = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.7;
      const P = window.__pipbo, G = P.G, m = P.CPU.brains.ice.model, K = { good: { think: 1, wrong: 0.05, late: 0.05, miss: 0.04 }, slow: { think: 2.5, wrong: 0.12, late: 0.08, miss: 0.1 }, kid: { think: 1.5, wrong: 0.33, late: 0.11, miss: 0.25 }, nap: { think: 1, wrong: 0.05, late: 0.05, miss: 0.04, nap: true } }[kind];
      const level = P.LEVELS.findIndex(l => l.name === 'Ice Slide'), log = [], parts = []; G.manual = true; G.cpuOn = [0, 1].map(i => !two && i !== as); P.loadLevel(level);
      const who = (two ? [0, 1] : [as]).map(id => ({ id, still: 0, hold: 0, keys: {}, seen: new Map(), press: 0, turn: 0 })); let last = '', t0 = 0, f0 = 0, t = 0;
      const cave = (q, p, o, dt) => { // looks, thinks, presses
        if (q.hold > 0) { q.hold--; return q.keys; } if (!(m.iceStill(p) && m.iceStill(o))) { q.still = 0; return {}; } q.still += dt; if (q.still < q.wait) return {};
        const M = m.iceMap(), n = M && m.iceNode(M, m.icePosOf(G.players)); if (M && !M.dist) m.iceGrow(M, 200); if (!n || !n.edges || !M.dist) return {}; if (two && p.id === 1 && n.edges.some(e => e.k === 0 && e.to.d < n.d - 0.6)) { const a = n.edges.filter(e => e.k === 0).sort((x, y) => x.to.d - y.to.d)[0], b = n.edges.filter(e => e.k === 1).sort((x, y) => x.to.d - y.to.d)[0]; if (!b || a.to.d <= b.to.d) { q.still = 0; return {}; } } /* (two people talk about who goes) */ const es = n.edges.filter(e => e.k === p.id && e.to.d < Infinity), best = es.filter(e => e.to.d < n.d).sort((a, b) => a.to.d - b.to.d)[0]; const theirs = n.edges.some(e => e.k !== p.id && e.to.d < n.d);
        let mv = best ? best.m : null; if (rnd() < K.wrong && (best || !theirs || kind === 'kid')) mv = 'LRU'[Math.floor(rnd() * 3)]; q.wait = K.think * (0.6 + 0.8 * rnd()); if (!mv) { q.still = 0; return {}; }
        const snow = G.mst.ps[p.id].mode === 'free'; q.keys = { L: { left: true }, R: { right: true }, U: { jump: true }, D: { down: true }, B: { down: true } }[mv]; q.hold = mv === 'B' ? 140 : mv === 'U' && snow ? 54 : 4; q.still = 0; return {};
      };
      const ride = (q, p, dt) => { // sees something coming and presses about when it should
        const st = G.mst, r = st.rd[p.id], R = st.ride, out = { right: true }; if (!p.alive) return out; const v = Math.max(200, r.v), plan = (k, base) => { let a = q.seen.get(k); if (a === undefined) q.seen.set(k, a = rnd() < K.miss ? -9 : base + nor() * K.late); return a; };
        const list = R.things.filter(a => !a.gone && (a.lane === undefined || a.lane === p.id) && a.x > r.x - 40 && a.x < r.x + 500).map(a => ({ k: a, t: a.t === 'ice' ? (a.solid || a.fall > 0 ? 'log' : '') : a.t, x: a.x, w: a.w || 30, who: a.who })).concat(st.balls.filter(b => b.d - b.t < 0.5).map(b => ({ k: b, t: 'log', x: b.x1, w: 30 })));
        q.press -= dt; let jump = q.press > 0;
        for (const a of list) { const e = (a.x - r.x - a.w / 2) / v; if (a.t === 'log' || a.t === 'lump' || a.t === 'gap' || (a.t === 'bell' && a.who === p.id)) { const b = plan(a.k, a.t === 'gap' ? 0.12 : a.t === 'bell' ? 0.26 : 0.24); if (!r.air && b > -5 && e < b && e > -0.02 && q.press < -0.05) { q.press = a.t === 'gap' ? 0.8 : 0.45; q.fire = true; } } else if (a.t === 'bar') { const b = plan(a.k, 0.3); if (b > -5 && e < b && a.x + a.w / 2 + 18 > r.x) out.down = true; } }
        for (const w of st.waves) { const b = plan(w, 0.14); if (b > -5 && w.x < r.x && (r.x - w.x) / Math.max(60, w.v - r.v) < b && !r.air && q.press < -0.05) q.press = 0.4; } jump = jump || q.press > 0; if (jump) out.jump = true; return out;
      };
      for (let i = 0; i < 900 * 120; i++) {
        if (G.introT <= 0) for (const q of who) { const p = G.players[q.id], o = G.players[1 - q.id]; if (q.wait === undefined) { q.wait = K.think; q.awake = 15; } if (K.nap && (q.awake -= P.DT) < -9) q.awake = 15 + rnd() * 15; const k = G.mode !== 'play' || q.awake < 0 ? {} : G.mst.mode === 'ride' ? ride(q, p, P.DT) : cave(q, p, o, P.DT); for (const a in p.input) p.input[a] = !!k[a]; if (p.input.jump && !q.prev) p.pendingJump = true; q.prev = p.input.jump; }
        P.step(P.DT); t += P.DT; const st = G.mst, key = (st.mode === 'ride' ? 'ride ' : 'cave ') + (st.k + 1); if (key !== last || G.mode !== 'play') { if (last) parts.push([last, Math.round(t - t0), G.falls - f0]); last = key; t0 = t; f0 = G.falls; } if (G.mode !== 'play') break;
      }
      for (let i = 0; i < 480 && G.mode !== 'play'; i++) P.step(P.DT);
      const res = G.results[level]; return { clear: G.mode, t: Math.round(t), parts, fish: G.mst.stats && G.mst.stats.fish, falls: G.falls, caught: G.mst.stats && G.mst.stats.caught, medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], cpu: [...P.CPU.errs] };
    }, { kind, seed, two, as });
    const bugs = watch ? await watch.take(page) : []; if (watch) console.log(`${r.clear !== 'play' && !bugs.length ? 'CLEAN' : 'BUG  '} 5-3 ${bugs.long} ${bugs.join(' | ')}`);
    console.log(kind.padEnd(5), 's' + seed, two ? 'two people' : `with the computer (person: ${['Pip', 'Bo'][as]})`, r.clear === 'play' ? 'NOT FINISHED' : 'done in ' + r.t + ' s', r.medal || '', 'fish', r.fish, 'falls', r.falls, 'caught', (r.caught || []).join('/'), ' ' + r.parts.map(p => p[0] + ': ' + p[1] + ' s' + (p[2] ? ' (' + p[2] + ' falls)' : '')).join(', '), r.cpu.concat(errs).join(' ').slice(0, 300)); await page.close();
  };
  const jobs = kinds.flatMap(k => seeds.map(s => [k, s])); await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await run(...jobs.shift()); })); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
