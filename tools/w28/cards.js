#!/usr/bin/env node
// The cards of 28-2 to 28-4 (js/previews/world28.js) play real moments of the level from the keys the two pressed. This tool lets
// the computer pair play from the place a card's `begin` sets up and writes the keys down as a line for PW28_CLIPS.
//   node tools/w28/cards.js "Camel Race" '[0,3000,420]' 420 --seeds=1,2,3     at, ticks; one line for each seed, with what happened in it
// After a change to the rules of these levels: look at the cards (tools/preview-shots.js 28) and record again what went wrong.
'use strict';
const path = require('path'), { chromium } = require('playwright'), [name, at, n] = process.argv.slice(2), o = process.argv.find(a => a.startsWith('--seeds=')), seeds = (o ? o.slice(8) : '1').split(',').map(Number);
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 640, height: 360 } }); page.on('pageerror', e => { console.log('page error:', e.stack || e.message); process.exitCode = 1; });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.loadLevel);
  for (const seed of seeds) {
    const r = await page.evaluate(({ name, at, n, seed }) => {
      window.requestAnimationFrame = () => 0; const P = window.__pipbo, G = P.G, bits = p => PW28_K.reduce((a, k, i) => a | (p.input[k] ? 1 << i : 0), 0) | (p.pendingAct ? 64 : 0) | (p.pendingJump ? 128 : 0);
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex(l => l.name === name)); G.introT = 0; const M = MODES[G.level.def.mode], rnd = Math.random, rng = pw28Rng(seed), out = [], said = [], word = FX.word; Math.random = pw28Rng(seed * 7919 + 1);
      PW28_SHOW[name].begin(M, G.mst, { at }); let t = 0; const real = M.step; FX.word = function (s, ...a) { said.push((t * P.DT).toFixed(2) + ' ' + s); return word.call(this, s, ...a); };
      const note = go => { const k = G.players.map(p => bits(p).toString(36)).join('.'), q = out[out.length - 1], own = Math.random; t++; if (q && q[1] === k) q[0]++; else out.push([1, k]); Math.random = rng; try { go(); } finally { Math.random = own; } for (const w of G.mst.words || []) if (!w.told) { w.told = 1; said.push((t * P.DT).toFixed(2) + ' ' + w.s); } };
      // (a level that runs on the engine: the keys of a whole tick, right after the computer has pressed them)
      if (PW28_SHOW[name].engine) { const press = cpuTick; cpuTick = () => {}; try { for (; t < n;) { press(P.DT); note(() => P.step(P.DT)); } } finally { cpuTick = press; FX.word = word; Math.random = rnd; } }
      else { M.step = function (dt) { note(() => real.call(this, dt)); }; try { for (let i = 0; t < n && i < n * 3; i++) P.step(P.DT); } finally { M.step = real; FX.word = word; Math.random = rnd; } }
      return { keys: out.map(q => q.join('.')).join(' '), said, t };
    }, { name, at: JSON.parse(at), n: +n, seed });
    console.log(`    { at: ${at}, seed: ${seed}, n: ${r.t}, keys: '${r.keys}' },\n      // ${r.said.join(' | ')}`);
  }
  await browser.close();
})();
