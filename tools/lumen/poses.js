#!/usr/bin/env node
// Every hero pose and mood (js/hero.js) on one sheet, big: node tools/lumen/poses.js <out.png> [--level=1-1] (its outfits)
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), out = args.find(a => !a.startsWith('--')) || 'build/poses.png', lv = (args.find(a => a.startsWith('--level=')) || '--level=1-1').slice(8);
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1440, height: 810 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(120); // the game's own loop stops here
  await page.evaluate(lv => {
    const P = window.__pipbo, G = P.G; document.getElementById('overlay').style.display = 'none'; G.manual = true;
    P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === lv)); P.render(0);
    const S = [['idle', {}], ['run 1', { vx: 200, ph: 0.3 }], ['run 2', { vx: 200, ph: 1.5 }], ['run 3', { vx: 200, ph: 2.7 }], ['skid', { vx: -160, face: 1, skid: 1 }], ['jump', { vy: -400, air: 1, vx: 120 }], ['fall', { vy: 480, air: 1 }], ['land', { land: 1 }],
      ['stun', { stun: 1 }], ['push', { pose: 'push' }], ['carry', { pose: 'carry' }], ['hang', { pose: 'hang' }], ['sit', { pose: 'sit' }], ['crouch', { pose: 'crouch' }], ['cheer', { pose: 'cheer' }], ['sad', { mood: 'sad' }], ['fierce', { mood: 'fierce' }], ['sleepy', { mood: 'sleepy' }], ['blink', { blink: 1 }], ['swim', { pose: 'swim' }]];
    ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.fillStyle = '#9fcfc0'; ctx.fillRect(0, 0, 960, 540); let n = 0;
    for (const [nm, o] of S) for (const id of [0, 1]) {
      const c = n % 10, r = (n / 10) | 0; n++;
      ctx.save(); ctx.translate(48 + c * 96, 112 + r * 132); ctx.scale(2.7, 2.7);
      const p = Object.assign({}, G.players[id], { x: -11, y: -26, vx: 0, vy: 0, grounded: !o.air, face: 1, stun: 0, blink: 0, sx: 1, sy: 1 }, o);
      const a = _hero[id]; G.clock += 1; Object.assign(a, { t: G.clock, ph: o.ph || 0, land: o.land || 0, skid: o.skid || 0, lean: clamp((o.vx || 0) / 220, -1, 1) * 0.13, sway: -(o.vx || 0) * 0.0016, idle: 0 });
      drawPlayer(p); ctx.restore(); ctx.fillStyle = '#123'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(nm, 48 + c * 96, 128 + r * 132);
    }
  }, lv);
  await page.locator('#game').screenshot({ path: out }); await browser.close();
})();
