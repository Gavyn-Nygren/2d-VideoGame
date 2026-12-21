#!/usr/bin/env node
// Real-time keyboard check for World 29's levels: node tools/w29/input.js [mode,mode]
// Loads each level with two people (no computer), presses real keys and checks the level saw them.
'use strict';
const path = require('path'), { chromium } = require('playwright'), only = (process.argv[2] || '').split(',').filter(Boolean);
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [], out = {}; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '../../index.html')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  const load = async mode => { await page.evaluate(m => { const P = window.__pipbo; P.G.cpuOn = [false, false]; P.loadLevel(P.LEVELS.findIndex(l => l.mode === m)); P.G.introT = 0; }, mode); await page.waitForTimeout(400); }, ev = (f, a) => page.evaluate(f, a), hold = async (ms, ...k) => { for (const q of k) await page.keyboard.down(q); await page.waitForTimeout(ms); for (const q of k) await page.keyboard.up(q); };
  const CHECK = {
    async shadowsneak() {
      const x = () => ev(() => G.mst.h.map(h => h.x)), a = await x(); await hold(900, 'KeyD', 'ArrowRight'); const b = await x(); await hold(700, 'KeyF'); await page.waitForTimeout(150); const peb = await ev(() => G.mst.stats.pebbles); await hold(120, 'Slash'); const meow = await ev(() => G.mst.stats.meows);
      await hold(120, 'KeyW', 'ArrowUp'); const hops = await ev(() => G.mst.stats.hops); await page.waitForTimeout(900); await page.keyboard.down('KeyS'); await page.waitForTimeout(200); const duck = await ev(() => G.mst.h[0].duck); await page.keyboard.up('KeyS'); return { walk: b[0] > a[0] + 60 && b[1] > a[1] + 60, pebble: peb === 1, meow: meow === 1, hops: hops === 2, duck };
    },
  };
  for (const m of only.length ? only : Object.keys(CHECK)) { await load(m); out[m] = await CHECK[m](); } console.log(JSON.stringify(out), errs.length ? errs : 'no page errors'); await browser.close();
})();
