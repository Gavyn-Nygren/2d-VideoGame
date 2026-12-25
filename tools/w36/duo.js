#!/usr/bin/env node
// World 36's team levels played by two people, both of them late and forgetful, without the computer; and by anybody whose
// take is wound back in the middle of play, again and again (heroes put down on earlier spots find traps that whole runs hide).
//   node tools/w36/duo.js <36-1|36-2|36-3> [--runs=10] [--first=1] [--late=0.18] seconds everybody is late, more or less (0: two computers)  [--toss=0] every so many seconds back to an earlier place
// Prints for each run the time, the retakes and the longest stop. It does not draw. A stop of more than 70 s is a fault.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? +a.slice(k.length + 3) : d; }, code = args.find(a => !a.startsWith('--')) || '36-1';
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo); let ok = 0; const runs = opt('runs', 10), first = opt('first', 1);
  for (let r = first; r < first + runs; r++) {
    errs.length = 0; const q = await p.evaluate(({ code, r, late, toss }) => {
      let a = (r * 7919 + 17) >>> 0; Math.random = () => { a ^= a << 13; a >>>= 0; a ^= a >> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; for (let i = 0; i < 9; i++) Math.random();
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = Math.random, me = [0, 1].map(() => ({ lag: late, lagT: 0, q: [], stop: 0, next: 2 + R() * 3, seen: {}, t: 0 })); window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; CPU.errs.clear(); CPU.skillOf = [null, null]; G.manual = true; G.cpuOn = [true, true];
      const keys = o => (r % 2 && o.up ? Object.assign({}, o, { up: false, jump: true }) : o); /* (odd runs: at a keyboard, where up and jump are one key) */ if (late > 0) CPU.filter = (h, out, dt) => {
        const m = me[h.id], o = {}; m.t += dt; for (const k in out) o[k] = out[k]; for (const k of ['left', 'right', 'up', 'down', 'jump', 'act']) if (o[k]) { const id = k + Math.floor(m.t / 2.5); if (m.seen[id] === undefined) m.seen[id] = R() < Math.min(0.94, 0.6 + m.t * 0.004); if (!m.seen[id]) o[k] = false; }
        if ((m.lagT -= dt) <= 0) { m.lagT = 1 + R() * 2; m.lag = late * (0.3 + R() * 1.4); } m.q.push(o); const z = m.q.length > m.lag * 120 ? m.q.shift() : {}; if (m.q.length > m.lag * 120 + 1) m.q.shift(); if ((m.next -= dt) <= 0 && m.stop <= 0) { m.next = 1.5 + R() * 4; m.stop = 0.3 + R() * 0.8; } if (m.stop > 0) { m.stop -= dt; return {}; } return keys(z);
      };
      P.loadLevel(i); G.introT = 0; const M = G.lmode, far = () => { const st = G.mst; return code === '36-1' ? st.X + (st.flow !== 'drive' ? 9e4 + (st.end || 0) * 100 : 0) : code === '36-2' ? M.at(st, st.S)[0] + (st.flow === 'whirl' ? st.end * 100 : 0) + (st.over || 0) * 200 : { fall: 0, slope: 40000, fly: 60000, land: 80000 }[st.flow] + (st.flow === 'fall' ? M.mid(st)[1] : st.flow === 'slope' ? (st.P[0].u + st.P[1].u) / 2 : st.flow === 'fly' ? st.crash * 100 : st.end * 100); };
      let best = -1e9, at = 0, worst = 0, w = '', n = 0, back = toss, tossed = 0, stuck = false; for (; n < 120 * 600 && G.mode === 'play'; n++) {
        P.step(P.DT); G.clock += P.DT; if (n % 6 === 0) G.particles.length = 0; const t = n / 120, f = far(), st = G.mst; if (f > best + 5) { best = f; at = t; } else if (t - at > worst) { worst = t - at; w = Math.round(at) + 's ' + Math.round(best) + ' ' + st.flow; } if (t - at > 70) { stuck = true; break; }
        if (toss && t > back && tossed < 12 && !st.cut && (st.flow === 'drive' || st.flow === 'fall' || st.flow === 'slope') && !st.boom) { back = t + toss * (0.6 + R() * 0.8); tossed++; st.cp = Math.max(0, st.cp - Math.floor(R() * 2.4)); (M.rewind || M.again || M.back).call(M, st); best = far(); at = t; }
      }
      CPU.filter = null; return { done: G.mode !== 'play', stuck, time: Math.round(n / 120), cuts: G.falls, worst: Math.round(worst), w, tossed, cpu: [...CPU.errs].slice(0, 2).map(String) };
    }, { code, r, late: opt('late', 0.18), toss: opt('toss', 0) });
    const bad = errs.length || q.cpu.length || !q.done; if (!bad) ok++; console.log(`${code} #${r} ${bad ? 'FAULT' : 'clean'} ${q.time} s, retakes ${q.cuts}, put back ${q.tossed}, longest stop ${q.worst} s (${q.w})`, errs[0] || '', q.cpu.join(' '), q.stuck ? 'STUCK' : '');
  }
  console.log(`${code}: ${ok} of ${runs} clean`); await b.close();
})();
