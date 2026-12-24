#!/usr/bin/env node
// World 8 in 1-player mode: a person-like player beside the computer (8-1 and 8-3) or against it (8-2 and 8-4), whole runs from
// the first card to the result. The person plays with the level's own know-how, but like a person:
//   good    sees and presses 0.1 s late, misjudges a jump now and then (all of them do)
//   slow    0.28 s late, stops to look for 1 to 3 s every now and then
//   wait    puts the controller down for 4 to 9 s now and then
//   wander  goes the wrong way for a moment, jumps and presses for nothing
//   lost    like that, but for 2 to 5 s at a time and mostly back the way they came
//   rush    never waits for the other one and forgets about the brake half of the time
// Usage: node tools/w8/palace-people.js <levels> [--kinds=good,slow,wait,wander,lost,rush] [--seats=0,1] [--seeds=1] [--skills=easy,normal,hard]
//        [--max=600] [--shots=dir [--every=12]] (a picture every so many seconds) [--jobs=3] [--trace='st => ...' [--tick=1]]
// A run counts as bug free when it comes to its end without an error, nobody is ever stuck, and no number goes wrong. Reported:
//   stall   the longest time without any step forward (the person's own rests left out, and the time a lost
//           one walks back and needs to be there again), and where that was
//   let go  how often the computer let go of its brake while the person still stood on a part that it held (8-3)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, list = (k, d) => opt(k, d).split(',');
const levels = (args.find(a => !a.startsWith('--')) || '8-1,8-2,8-3,8-4').split(','), kinds = list('kinds', 'good,slow,wait,wander,lost,rush'), seats = list('seats', '0,1').map(Number), seeds = list('seeds', '1').map(Number), skills = list('skills', 'normal'), max = +opt('max', 600), shots = opt('shots', ''), every = +opt('every', 12), trace = opt('trace', ''), tick = +opt('tick', 1);
const STALL = { '8-1': 30, '8-2': 40, '8-3': 30, '8-4': 60 };
(async () => {
  const browser = await chromium.launch(), all = [];
  const run = async ({ code, kind, seat, seed, skill }) => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = [], t0 = Date.now(); page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => { const s = m.text(); if (s.startsWith('T ')) console.log(s); else if (/error|warning/.test(m.type()) && !/willReadFrequently/.test(s)) errs.push(s.slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (shots ? '' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    await page.evaluate(({ code, kind, seat, seed, skill, trace, tick }) => {
      window.requestAnimationFrame = () => 0; let s0 = (seed * 7919 + seat * 31 + kind.length * 977) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
      const P = window.__pipbo, G = P.G, R = Math.random, me = seat, pc = 1 - seat, K = { good: { lag: 0.1, skill: 0.8, flub: 0.02 }, slow: { lag: 0.28, skill: 0.35, flub: 0.05, every: 7, rest: [1, 3] }, wait: { lag: 0.15, skill: 0.6, flub: 0.04, every: 13, rest: [4, 9] }, wander: { lag: 0.15, skill: 0.5, flub: 0.08, odd: 5 }, lost: { lag: 0.18, skill: 0.5, flub: 0.06, odd: 11, far: true }, rush: { lag: 0.08, skill: 0.7, flub: 0.08, rush: true } }[kind]; if (/8-[24]/.test(code)) K.skill = Math.max(0.6, K.skill); // (against the computer the slowness is in the late keys and the rests)
     
      const i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), L = window.__L = { t: 0, stall: 0, stallAt: '', since: 0, letgo: 0, bad: '', notes: [], rest: 0, said: {} }; G.manual = true; G.cpuOn = [me !== 0, me !== 1]; CPU.cfg.players = 1; CPU.cfg.human = me; CPU.cfg.skill = skill;
      const own = {}, Q = [], M = { rest: 0, next: K.every ? K.every * (0.5 + R()) : 1e9, odd: 0, oddNext: K.odd ? K.odd * (0.5 + R()) : 1e9, dir: 0, jump: 0, act: 0, noBrake: 0, nbNext: 2 }, last = CPU.last;
      const person = dt => {
        const p = G.players[me], brain = cpuBrainFor(G.level.def), out = brain.think(own, p, G.players[pc], dt, Object.assign(cpuInfo(p), { skill: K.skill, partnerCpu: !!K.rush })) || {}; let o = out; if (code !== '8-3') { Q.push(out); o = Q.length > K.lag * 120 ? Q.shift() : {}; } else { // (on ledges a late press is a fall: here a person looks before the jump, and misjudges one now and then)
          const own1 = p.grounded && !p.onMover; if (own1 && out.jump && M.look === undefined) M.look = K.lag * (1 + R() * 2.5); if (M.look > 0) { M.look -= dt; o = { act: out.act }; } else if (M.look !== undefined && !p.grounded) { M.look = undefined; M.cut = R() < K.flub ? 0.1 + R() * 0.2 : 0; } if (M.cut > 0) { M.cut -= dt; o = Object.assign({}, o, { jump: false, right: false, left: false }); }
          // the three sevens: the press comes up to 1.4 times the lag late, so on a fast reel it often stops the picture after it
          const jk = G.mst.jack; if (jk && jk.state === 'spin') { if (!jk.reels[me * 2].on) { if (out.act && M.late === undefined) M.late = K.lag * R() * 1.4; o = { act: M.late <= 0 }; if (M.late !== undefined && (M.late -= dt) < -0.2) M.late = undefined; } else M.late = undefined; }
        }
        M.next -= dt; if (M.next <= 0 && M.rest <= 0) { M.rest = K.rest[0] + R() * (K.rest[1] - K.rest[0]); M.next = M.rest + K.every * (0.6 + R() * 0.8); } if (M.back > 0) M.back -= dt; if (M.rest > 0) { M.rest -= dt; L.rest = 1; o = {}; } else L.rest = M.back > 0 ? 1 : 0;
        M.oddNext -= dt; if (M.oddNext <= 0) { M.odd = K.far ? 2 + R() * 3 : 0.4 + R() * 1.1; M.oddNext = M.odd + K.odd * (0.6 + R()); if (K.far) M.back = M.odd * 2; M.dir = R() < (K.far ? 0.8 : 0.5) ? -1 : 1; } if (M.odd > 0) { M.odd -= dt; o = { left: M.dir < 0, right: M.dir > 0, jump: R() < 0.02 || o.jump === true, act: o.act === true && R() < 0.98 }; } else if (K.odd && R() < 0.3 * dt) o = Object.assign({}, o, { jump: true }); else if (K.odd && R() < 0.2 * dt) o = Object.assign({}, o, { act: 'tap' });
        if (K.rush && code === '8-3') { M.nbNext -= dt; if (M.nbNext <= 0) { M.noBrake = R() < 0.5; M.nbNext = 1 + R() * 2; } const st = G.mst; if (M.noBrake && !st.ride && st.jack.state !== 'spin') o = Object.assign({}, o, { act: false }); }
        if (o.jump === true && p.prevJump && p.grounded) { if ((M.stand = (M.stand || 0) + dt) > 0.12) { o = Object.assign({}, o, { jump: false }); M.stand = 0; } } else M.stand = 0; // (still on the ground: lets go and presses again)
        cpuApply(p, o);
      };
      // what counts as a step forward
      const mark = () => { const st = G.mst, ps = G.players; if (code === '8-1') { const b = st.b; return [st.part, st.n.kicks, st.n.letters, st.hall.lit, st.passed, st.hits, b.state === 'cup' ? 1 : 0, st.n.hatches, Math.floor(Math.max(L.my = Math.max(L.my || 0, b.y), 0) / 200)].join(); }
        if (code === '8-3') { L.mx = Math.max(L.mx || 0, Math.min(...ps.map(p => p.x))); L.fx = Math.max(L.fx || 0, Math.max(...ps.map(p => p.x))); return [st.part, Math.floor(L.mx / 60), Math.floor(L.fx / 60), st.jack.state, !!st.ride].join(); } return G.match ? [G.match.round, G.match.phase, G.match.wins, code === '8-2' ? st.pl.map(p => p.chips) : ''].join() : ''; };
      let was = '', held = null, tk = 0; const fn = trace ? (0, eval)(trace) : null; P.loadLevel(i);
      window.__go = until => {
        for (; L.t < until && (G.mode === 'play' || G.mode === 'ready');) {
          const dt = P.DT; if (G.mode === 'ready') { document.getElementById('overlay').innerHTML = ''; readyGo(); } person(dt); P.step(dt); P.updateParticles(dt); G.clock += dt; L.t += dt; const m = mark(), st = G.mst; if (m !== was) { was = m; L.since = 0; } else if (!L.rest) L.since += dt; if (L.since > L.stall) { L.stall = L.since; L.stallAt = `${L.t.toFixed(0)}s: ${m} ${G.players.map(p => (p.x / T).toFixed(1) + ',' + (p.y / T).toFixed(1)).join(' / ')}`; }
          for (const p of G.players) if (!isFinite(p.x + p.y + p.vx + p.vy)) L.bad = 'a number went wrong'; const b = CPU.bubbles[pc]; if (b && b.t > 0) L.said[b.text] = 1;
          if (code === '8-3') { const q = G.players[me].onMover, part = q && q.part, B = st.brk[pc]; if (part && part.who === pc && held === part && !B.on && !B.hot && G.players[pc].alive) L.letgo++; held = part && part.who === pc && B.on ? part : null; }
          if (fn && (tk -= dt) <= 0) { tk = tick; const s = fn(st, L); if (s) console.log('T ' + L.t.toFixed(1) + ' ' + s); }
        }
        return { mode: G.mode, t: L.t };
      };
      window.__draw = () => { for (let n = 0; n < 2; n++) render(P.DT); return canvas.toDataURL('image/jpeg', 0.85); };
      window.__res = () => { const r = G.results[i]; return r ? { winner: r.winner, time: r.time && Math.round(r.time), falls: r.falls, medal: r.medal && ['none', 'Bronze', 'Silver', 'Gold'][r.medal.tier], hist: r.history && r.history.map(h => 'PB-'[h.winner === 0 || h.winner === 1 ? h.winner : 2]).join('') } : null; };
    }, { code, kind, seat, seed, skill, trace, tick });
    const name = `${code}-${kind}-${seat}-s${seed}`; let r, step = shots ? every : 10; if (shots) fs.mkdirSync(shots, { recursive: true });
    for (let s = step; s <= max; s += step) { r = await page.evaluate(s => window.__go(s), s); if (shots) fs.writeFileSync(path.join(shots, `${name}-${String(Math.round(r.t)).padStart(3, '0')}.jpg`), Buffer.from((await page.evaluate(() => window.__draw())).split(',')[1], 'base64')); if (r.mode !== 'play') break; }
    const { L, res, cerr } = await page.evaluate(() => ({ L: window.__L, res: window.__res(), cerr: [...CPU.errs].map(String) })); errs.push(...cerr); await page.close();
    const bad = []; if (!res) bad.push('NOT DONE'); if (L.stall > STALL[code]) bad.push('STUCK'); if (errs.length) bad.push('ERROR ' + errs[0]); if (L.bad) bad.push(L.bad); all.push({ code, ok: !bad.length });
    console.log(`${bad.length ? 'BUG' : 'ok '} ${code} ${kind.padEnd(6)} as ${seat ? 'Bo ' : 'Pip'} s${seed}${skills.length > 1 || /8-[24]/.test(code) ? ' ' + skill.padEnd(6) : ''} ${Math.round(L.t)} s ${res ? (res.hist ? (res.winner === seat ? 'person wins ' : 'computer wins ') + res.hist : `${res.medal}, ${res.falls} falls`) : ''} | stall ${L.stall.toFixed(0)} s (${L.stallAt})${code === '8-3' ? ' | let go ' + L.letgo : ''} | said ${Object.keys(L.said).join(' / ') || '-'} | ${((Date.now() - t0) / 1000).toFixed(0)} s${bad.length ? ' | ' + bad.join(', ') : ''}`);
  };
  const jobs = []; for (const code of levels) for (const seed of seeds) for (const kind of kinds) for (const seat of seats) for (const skill of /8-[24]/.test(code) ? skills : ['hard']) jobs.push({ code, kind, seat, seed, skill });
  const work = async () => { while (jobs.length) await run(jobs.shift()); }; await Promise.all(Array.from({ length: +opt('jobs', 3) }, work)); await browser.close();
  for (const code of levels) { const q = all.filter(a => a.code === code); console.log(`--- ${code}: ${q.filter(a => a.ok).length} of ${q.length} runs bug free`); }
})();
