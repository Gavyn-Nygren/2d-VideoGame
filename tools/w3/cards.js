#!/usr/bin/env node
// The cards of World 3 (js/previews/world3.js) play real shots: what the two players pressed, from half a second before the
// club goes up until the ball drops. This tool lets the computer pair play a level and writes such shots down, and it checks
// the ones that are in the file. After a change to the golf rules or to a course: --check, and record again what misses.
//   node tools/w3/cards.js --check                      do the shots on the cards still end in the cup?
//   node tools/w3/cards.js 3-3 --seeds=1,2,3            every shot of these rounds that ended in a cup: hole, hits, secs, stars
//   node tools/w3/cards.js 3-3 --seeds=1 --hole=4       ... and the line for PW3_SHOTS of the ones on that hole
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), hole = +opt('hole', 0), file = 'file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0';
(async () => {
  const browser = await chromium.launch(), open = async () => { const p = await browser.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => { console.log('page error:', e.message); process.exitCode = 1; }); await p.goto(file); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G); return p; };
  if (args.includes('--check')) {
    const p = await open(), out = await p.evaluate(() => Object.entries(PW3_SHOTS).flatMap(([name, L]) => L.map((S, k) => pw3Try(name, k)))); let bad = 0;
    for (const q of out) { if (!q.in) bad++; console.log((q.in ? 'ok    ' : 'MISSED'), q.name, 'hole', q.hole + 1, 'after', q.s.toFixed(2) + ' s,', q.stars, 'stars', q.in ? '' : '(ended: ' + q.end + ')'); }
    await browser.close(); if (bad) process.exitCode = 1; return;
  }
  if (!code) { console.log('Which level? (3-1, 3-2, 3-3, 3-4, or --check)'); await browser.close(); return; }
  const run = async seed => {
    const p = await open(), res = await p.evaluate(({ code, seed }) => {
      window.requestAnimationFrame = () => 0; const rng = q => () => { q ^= q << 13; q >>>= 0; q ^= q >> 17; q ^= q << 5; q >>>= 0; return q / 4294967296; }; Math.random = rng((seed * 7919) >>> 0 || 1);
      const P = window.__pipbo, G = P.G, K = ['left', 'right', 'up', 'down', 'act', 'jump'], bits = o => K.reduce((a, k, i) => a | (o[k] ? 1 << i : 0), 0), num = v => +v.toFixed(7), res = [], ring = [], real = lkStep; let cur = null;
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0;
      lkStep = (st, dt) => {
        const keys = [bits(G.players[st.C.golfer].input), bits(G.players[1 - st.C.golfer].input)], ph = st.phase, was = st.charging, stars = st.stars;
        if (ph === 'aim' && !was) { ring.push({ t: num(st.w.t), v: st.w.v.map(num), taps: st.w.taps, aim: num(st.aim), held: num(st.held), lean: st.lean, x: num(st.b.x), y: num(st.b.y), keys }); if (ring.length > 60) ring.shift(); } else if (cur) cur.keys.push(keys);
        real(st, dt);
        if (ph === 'aim' && !was && st.charging) { const s = ring[0]; cur = { hole: st.hole, n: st.strokes[st.hole] + 1, s, keys: ring.map(r => r.keys), stars }; } if (ph !== 'aim') ring.length = 0;
        if (ph === 'fly' && st.phase !== 'fly') { if (st.phase === 'sunk' && cur && st.verdict !== 'On we go!') res.push({ hole: cur.hole, n: cur.n, secs: cur.keys.length * dt, stars: st.stars - cur.stars, perfect: !!st.perfect, s: cur.s, keys: cur.keys }); cur = null; }
      };
      while (G.time < 400 && G.mode === 'play') { P.step(P.DT); G.clock += P.DT; } return res;
    }, { code, seed }); await p.close();
    for (const q of res) {
      console.log(code, 'seed', seed, 'hole', q.hole + 1, q.n === 1 ? 'in one' : 'hit ' + q.n, q.secs.toFixed(2) + ' s,', q.stars, 'stars', q.perfect ? 'perfect' : ''); if (q.hole + 1 !== hole) continue;
      const runs = []; for (const [a, b] of q.keys) { const l = runs[runs.length - 1]; if (l && l[1] === a && l[2] === b) l[0]++; else runs.push([1, a, b]); }
      const { keys, ...s } = q.s; console.log('    ' + JSON.stringify({ hole: q.hole, n: q.n, ...s, keys: runs.map(r => r.join('.')).join(' ') }).replace(/"(\w+)":/g, ' $1: ').replace(/"/g, "'"));
    }
  };
  await Promise.all(opt('seeds', '1,2').split(',').map(s => run(+s))); await browser.close();
})();
