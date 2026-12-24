#!/usr/bin/env node
// Puts the computer on every open or diggable spot of all five places of 39-4 (the other digger stands still at the edge) and sees
// whether it gets a gem, or at least gets about, in the seconds after. The cells round it are left as they are, only its own is dug out.
// Usage: node tools/w39/rush-everywhere.js [--skill=normal] [--step=2 (every other cell)] [--hands=4] [--seed=5] [--only=place,row,col/place,row,col]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const skill = opt('skill', 'normal'), step = +opt('step', '2'), hands = +opt('hands', '4'), seed = +opt('seed', '5');
function setup() {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
  const P = window.__pipbo, G = P.G, DT = P.DT; let s = 5; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  window.__try = ({ k, r, c, skill, seed }) => {
    s = (seed * 7919 + k * 131 + r * 17 + c) >>> 0 || 1; G.manual = true; P.cpuSetCfg('players', 1); P.cpuSetCfg('human', 1); P.cpuSetCfg('skill', skill);
    const D = MODES.gemrush, C = D.GR.cell; D.testRound = k; P.loadLevel(P.LEVELS.findIndex((l, n) => P.levelCode(n) === '39-4')); G.introT = 0; G.interstitial = null; G.cpuOn = [true, false];
    const run = (sec, f) => { for (let t = 0; t < sec; t += DT) { P.step(DT); if (f(t)) return t; } return -1; };
    run(20, () => G.match && G.match.phase === 'live'); run(0.4, () => false); const st = G.mst, K = D.cellAt(st, r, c);
    if (K !== D.kinds.E && !D.diggable(K) || K === D.kinds.TNT) return 'no';
    st.g[r][c] = D.kinds.E; const a = st.pl[0], o = st.pl[1]; Object.assign(a, { x: (c + 0.5) * C, y: (r + 1) * C - 0.5, vx: 0, vy: 0, dig: null, lift: 0, buried: 0 }); st.cam = Math.max(0, Math.min(D.GR.rows * C - 540, a.y - 260)); st.camV = 0;
    const g0 = st.stat.gems[0]; let dug = 0; const cells = new Set(), L = [], n0 = st.round; const way = []; let still = 0, was = ''; const T = run(skill === 'easy' ? 18 : 9, () => {
      if (st.round !== n0 || G.match.phase !== 'live') return true; const h = D.cellOf(a), key = h.r + ':' + h.c; cells.add(key); if (key !== was || a.lift > 0 || st.stat.dug[0] !== dug) { dug = st.stat.dug[0]; if (key !== was) way.push(key + '@' + st.t.toFixed(1)); was = key; still = 0; } else still += DT; const g = (P.CPU.st[0] || {}).plan; if (g && g.goal.plate && !g.path.length) still = 0; // (waiting on its plate)
     
      return st.stat.gems[0] > g0 || still > 5; });
    if (T >= 0 && still <= 5) return T; if (T < 0 && way.length < cells.size * 1.8 && cells.size > (st.k === 4 ? 3 : 7)) return 99; const h = D.cellOf(a); let grid = '';
    for (let y = h.r - 3; y <= h.r + 3; y++) { grid += '\n      '; for (let x = h.c - 5; x <= h.c + 5; x++) grid += y === h.r && x === h.c ? '@' : ({ [D.kinds.E]: '.', [D.kinds.SOFT]: 's', [D.kinds.PACK]: 'p', [D.kinds.ROCK]: '#', [D.kinds.CRUM]: 'c', [D.kinds.GAS]: 'g', [D.kinds.WAT]: 'w', [D.kinds.PIL]: 'I', [D.kinds.BOUL]: 'O', [D.kinds.TNT]: 'T' })[D.cellAt(st, y, x)] || '?'; }
    const S = P.CPU.st[0] || {}; return `STUCK place ${k} from ${r},${c}: now ${h.r},${h.c}, ${cells.size} cells in ${way.length} steps (${way.slice(-14).join(' ')}), still ${still.toFixed(1)} s, ${st.t.toFixed(1)} s into the round, gems left in view ${st.gems.filter(q => !q.got && q.y > st.cam).map(q => q.r + ',' + q.c + (q.star ? '*' : '')).join(' ')}, plan ${JSON.stringify(S.plan && { g: [S.plan.goal.r, S.plan.goal.c, S.plan.goal.sab], p: S.plan.path.slice(0, 2) })}${grid}`;
  };
}
(async () => {
  const browser = await chromium.launch(), t0 = Date.now(), open = async () => { const p = await browser.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERROR ' + String(e.stack || e).slice(0, 400))); await p.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G); await p.evaluate(setup); return p; };
  const pages = await Promise.all(Array.from({ length: hands }, open)), size = await pages[0].evaluate(() => [MODES.gemrush.GR.rows, MODES.gemrush.GR.cols]), jobs = []; for (let k = 0; k < 5; k++) for (let r = 1; r < size[0] - 2; r += step) for (let c = 1 + (r >> 1) % step; c < size[1] - 1; c += step) jobs.push({ k, r, c, skill, seed });
  if (opt('only', '')) { jobs.length = 0; for (const q of opt('only', '').split('/')) { const [k, r, c] = q.split(',').map(Number); jobs.push({ k, r, c, skill, seed }); } }
  let n = 0, bad = 0, got = 0, sum = 0; await Promise.all(pages.map(async p => { while (jobs.length) { const L = jobs.splice(0, 8); for (const r of await p.evaluate(L => L.map(j => window.__try(j)), L)) { if (r === 'no') continue; n++; if (typeof r === 'string') { bad++; console.log(r); } else if (r < 90) { got++; sum += r; } } } }));
  console.log(`${n} spots, ${bad} stuck, a gem from ${got} of them after ${(sum / got).toFixed(1)} s on average, ${((Date.now() - t0) / 1000).toFixed(0)} s`); await browser.close(); process.exitCode = bad ? 1 : 0;
})();
