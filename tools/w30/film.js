#!/usr/bin/env node
// Pictures of one era of 30-1 while the computer plays both heroes, with the light on.
//   node tools/w30/film.js <era[,era...]> <seconds[,seconds...]> <out folder> [--root=<another checkout>] [--seed=1] [--dpr=1] [--sheet]
//                          [--who=pair|idle] [--eval="js in the page before every picture"] [--w=1280]
//   --sheet  also puts the pictures of an era on one sheet, <era>-sheet.jpg (three in a row)
// Only the pictures are drawn, so it is quick. Smoke and sparks get two seconds to spread before each picture.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--'));
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
(async () => {
  const [eras, secs = '5', out = 'build/w30'] = pos, root = path.resolve(opt('root', path.join(__dirname, '..', '..')));
  fs.mkdirSync(out, { recursive: true });
  const w = +opt('w', 1280), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: w, height: w * 9 / 16 }, deviceScaleFactor: +opt('dpr', 1) })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/ReadPixels/.test(m.text())) console.log(m.type(), m.text()); });
  await page.addInitScript(() => {
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let seeded = gen(1); const other = gen(12345); window.__inStep = false; window.__seed = n => { seeded = gen((n >>> 0) || 1); };
    Math.random = () => (window.__inStep ? seeded() : other());
  });
  await page.goto('file://' + path.join(root, 'index.html') + '?lumen=1');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(120);
  for (const era of eras.split(',')) {
    const t0 = Date.now(), names = [];
    await page.evaluate(({ era, who, seed }) => {
      const P = window.__pipbo, G = P.G, T = P.MODES.timethief.test;
      window.__seed(seed * 7919); document.getElementById('overlay').style.display = 'none'; G.manual = true;
      G.cpuOn = who === 'idle' ? [false, false] : [true, true]; T.jump(T.TTH_ORDER.indexOf(era)); G.cpuOn = who === 'idle' ? [false, false] : [true, true]; G.introT = 0; window.__t = 0;
    }, { era, who: opt('who', 'pair'), seed: +opt('seed', 1) });
    for (const s of secs.split(',').map(Number)) {
      const info = await page.evaluate(({ s, ev, last }) => {
        const P = window.__pipbo, G = P.G, n = Math.round((s - window.__t) / P.DT), r0 = G.room; let k = 0;
        for (; k < n && G.mode === 'play' && G.room === r0; k++) {
          window.__inStep = true; P.step(P.DT); window.__inStep = false; G.clock += P.DT;
          if (k > n - 40 && k % 2) for (const p of G.players) p.alive && P.heroAnim && P.heroAnim(p);
          if (k > n - 260 && k % 2) P.updateParticles && P.updateParticles(P.DT * 2);
        }
        window.__t = s; if (G.mode !== 'play' || G.room !== r0) return { over: true, k: +(k * P.DT).toFixed(1) };
        if (ev) (0, eval)(ev);
        for (let r = 0; r < 4; r++) P.render(r === 3 ? 1 / 60 : 1 / 15);
        return { t: s };
      }, { s, ev: opt('eval', '') });
      if (info.over) { console.log(era, 'over before', s, 's', info.k); break; }
      const f = path.join(out, `${era}-${String(s).padStart(3, '0')}s.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 90 }); names.push(f);
    }
    console.log(era, names.length, 'pictures', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
    if (args.includes('--sheet') && names.length) {
      const b64 = names.map(f => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64')), sp = await browser.newPage({ viewport: { width: 1920, height: 360 * Math.ceil(names.length / 3) } });
      await sp.setContent('<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(3,640px)">' + b64.map(b => `<img src="${b}" style="width:640px;height:360px">`).join(''));
      await sp.waitForTimeout(150); await sp.screenshot({ path: path.join(out, era + '-sheet.jpg'), type: 'jpeg', quality: 88 }); await sp.close();
    }
  }
  await browser.close();
})();
