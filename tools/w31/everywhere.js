#!/usr/bin/env node
// World 31's team levels, begun at every spot of the way: the pair is put down at x, side by side, or one of them as far ahead or
// behind as the level allows; the person stands still for a moment and then plays on (a moment late). Within --for (24) seconds the pair must get on
// by 260 px, or reach the next part. Prints the spots where it does not.
// Usage: node tools/w31/everywhere.js [mowrun,antheist,birddash] [--every=240] [--for=24] [--side=0,1] [--gaps=0,380,-380] [--jobs=4] [--from=0 --to=40000]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const modes = (args.find(a => !a.startsWith('--')) || 'mowrun,antheist,birddash').split(','), every = +opt('every', 240), LEN = { mowrun: [600, 28800], antheist: [420, 18900], birddash: [500, 27600] }, sides = opt('side', '0,1').split(',').map(Number), gaps = opt('gaps', '0,380,-380').split(',').map(Number), T = +opt('for', 24);
const jobs = modes.flatMap(mode => { const out = []; for (let x = Math.max(+opt('from', 0), LEN[mode][0]); x <= Math.min(+opt('to', 1e6), LEN[mode][1]); x += every) for (const gap of mode === 'antheist' ? [0] : gaps) for (const side of sides) out.push({ mode, x, gap, side }); return out; });

async function play(list, T) {
  const P = window.__pipbo, G = P.G, DT = P.DT, R = Math.random, KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], res = [];
  for (const { mode, x, gap, side } of list) {
    const i = P.LEVELS.findIndex(l => l.mode === mode), M = P.MODES[mode], B = P.CPU.brains[mode]; window.__seed(x * 7 + gap + side * 31); G.manual = true; G.cpuOn = [side !== 0, side !== 1]; P.CPU.skillOf = [side ? 'normal' : null, side ? null : 'normal']; P.CPU.errs.clear(); M.testX = x; P.loadLevel(i); M.testX = undefined; G.introT = 0;
    const st = G.mst, own = {}, queue = [], pos = () => Math.min(...G.players.map(p => p.x)), key = () => (st.state || '') + (st.part || 0) + (st.state === 'nest' ? st.stats.fed : ''), lag = 0.15 + R() * 0.3, still = 1 + R() * 3;
    if (gap && st.h && ['go', 'run'].includes(st.state)) { const h = st.h[side]; h.x = Math.max(480, h.x + gap); const g = st.c.gates && st.c.gates.find(q => !q.done); if (g) h.x = Math.min(h.x, g.x - 40); if (M.test && M.test.F) h.y = M.test.F(h.x); else h.y -= 200, h.air = true; }
    const x0 = pos(), s0 = key(); let ok = false, n = 0; if (B.reset) B.reset(own, G.players[side], cpuInfo(G.players[side]));
    for (; n < T / DT && !ok; n++) {
      const p = G.players[side], info = Object.assign(cpuInfo(p), { partnerCpu: true }); queue.push(n * DT < still ? {} : B.think(own, p, G.players[1 - side], DT, info) || {}); let k = {}; if (queue.length > lag / DT) k = queue.shift(); if (st.waiting) k = { right: Math.floor(n / 40) % 2 === 0 }; cpuApply(p, k); P.step(DT); if (n % 6 === 0) updateParticles(DT * 6);
      if (G.mode !== 'play' || pos() > x0 + 260 || key() !== s0) ok = true; if (!G.players.every(p => Number.isFinite(p.x + p.y))) { ok = false; break; }
    }
    if (!ok || P.CPU.errs.size) res.push(`${mode} x ${x} gap ${gap} person ${side ? 'Bo' : 'Pip'}: ${[...P.CPU.errs].join() || 'no way on'}, at ${G.players.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' | ')} ${key()} (began at ${Math.round(x0)} ${s0})`);
    await new Promise(q => setTimeout(q, 0));
  }
  return res;
}

(async () => {
  const browser = await chromium.launch(), total = jobs.length; let bad = 0;
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('pageerror', e => { bad++; console.log('ERR ' + String(e.stack || e).slice(0, 300)); });
    await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let r = gen(1); window.__seed = n => { r = gen(n >>> 0 || 1); }; Math.random = () => r(); window.requestAnimationFrame = () => 0; });
    await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    while (jobs.length) { const list = jobs.splice(0, 12); for (const l of await page.evaluate(`(${play})(${JSON.stringify(list)}, ${T})`)) { bad++; console.log(l); } }
    await page.close();
  };
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, work)); await browser.close(); console.log(`--- ${total - bad} of ${total} spots have a way on`); process.exitCode = bad ? 1 : 0;
})();
