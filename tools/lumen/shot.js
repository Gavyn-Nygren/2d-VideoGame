#!/usr/bin/env node
// A picture of any level with the light pass on, at any moment.
//   node tools/lumen/shot.js <level code> <simulated secs>[,secs...] <out folder> [--zoom=x,y,w,h] [--dpr=1] [--room=n]
//        [--flat] (light pass off, for a before / after)  [--root=<another checkout>]  [--eval="js in the page"]
//        [--who=pair|idle]
//        [--at=col,row;col,row...]  a tour of a big level instead: one picture with the heroes put down at each place
// The computer plays both seats; drawing happens only for the pictures, so it is quick.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--'));
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
(async () => {
  const [codes, secs = '4', out = 'build/lumen'] = pos, root = path.resolve(opt('root', path.join(__dirname, '..', '..')));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +opt('dpr', 1) })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/ReadPixels/.test(m.text())) console.log(m.type(), m.text()); });
  await page.goto('file://' + path.join(root, 'index.html') + (args.includes('--flat') ? '?lumen=0' : '?lumen=1'));
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(120); // stepped by hand from here
  for (const code of codes.split(',')) {
    const t0 = Date.now();
    await page.evaluate(({ code, room, who }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code);
      document.getElementById('overlay').style.display = 'none';
      G.manual = true; G.cpuOn = who === 'idle' ? [false, false] : [true, true]; P.loadLevel(i);
      if (room) { for (let k = 1; k < room; k++) P.nextRoom(); }
      G.introT = 0;
    }, { code, room: +opt('room', 0), who: opt('who', 'pair') });
    if (opt('at', '')) {
      let n = 0;
      for (const [c, r] of opt('at', '').split(';').map(a => a.split(',').map(Number))) {
        const err = await page.evaluate(({ c, r, ev }) => {
          const P = window.__pipbo, G = P.G; G.cpuOn = [false, false];
          G.players.forEach((p, k) => Object.assign(p, { x: (c + k * 1.6) * 30, y: (r + 1) * 30 - 26, vx: 0, vy: 0, alive: true, face: 1 }));
          for (let k = 0; k < 6; k++) P.step(P.DT); P.Cam.reset(); if (ev) (0, eval)(ev);
          for (let k = 0; k < 70; k++) { P.step(P.DT); G.clock += P.DT; if (k % 2) for (const p of G.players) p.alive && P.heroAnim(p); }
          P.HUD.title = null; for (let q = 0; q < 6; q++) P.render(1 / 60);
        }, { c, r, ev: opt('eval', '') });
        const f = path.join(out, `${code}-at${String(++n).padStart(2, '0')}.png`); await page.screenshot({ path: f }); console.log(f);
      }
      continue;
    }
    let was = 0;
    for (const s of secs.split(',').map(Number)) {
      const info = await page.evaluate(({ n, ev }) => {
        const P = window.__pipbo, G = P.G; let k = 0;
        for (; k < n && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; if (k > n - 40 && k % 2) for (const p of G.players) p.alive && P.heroAnim && P.heroAnim(p); if (k > n - 160 && k % 2) P.updateParticles && P.updateParticles(P.DT * 2); }
        if (ev) (0, eval)(ev);
        for (let r = 0; r < 4; r++) P.render(r === 3 ? 1 / 60 : 1 / 15); // (a few long ones: prompts fade in, flashes fade out)
        return { mode: G.mode, room: G.room, t: +(G.time || 0).toFixed(1) };
      }, { n: Math.round((s - was) * 120), ev: opt('eval', '') });
      was = s;
      const f = path.join(out, `${code}-${s}s.png`), z = opt('zoom', '');
      const clip = z ? (([x, y, width, height]) => ({ x, y, width, height }))(z.split(',').map(Number)) : undefined;
      await page.screenshot({ path: f, clip });
      console.log(code, s + 's', JSON.stringify(info));
      if (info.mode !== 'play') break;
    }
    if (args.includes('--time')) console.log(Date.now() - t0, 'ms');
  }
  await browser.close();
})();
