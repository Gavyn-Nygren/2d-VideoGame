#!/usr/bin/env node
// One name, one picture. A kept picture is found again by its name (the key of artSprite), so when two painters use the same
// name, the one that comes second gets the other one's picture, or an empty one. That only shows in a whole run, where both
// places are visited: a test that starts in the middle of the level looks fine (the posts of the last hill in 10-1).
//   node tools/quill/names.js <codes> [secs, 240]      the computer plays; prints every name asked for in two sizes
'use strict';
const path = require('path'), { chromium } = require('playwright');
const [codes, secs = '240'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const code of codes.split(',')) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo);
    const r = await p.evaluate(({ code, secs }) => {
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      const P = window.__pipbo, G = P.G, names = new Map(), real = window.artSprite, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code);
      window.artSprite = function (key, w, h, ox, oy) { if (!names.has(key)) names.set(key, new Set()); names.get(key).add([w, h, ox, oy].map(v => Math.round(v * 100) / 100).join(' x ')); return real.apply(this, arguments); };
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0;
      for (let k = 0; k < secs * 120 && G.mode === 'play'; k++) { P.step(P.DT); if (k % 30 === 0) P.render(0.25); }
      return { n: names.size, mode: G.mode, t: Math.round(G.time), two: [...names].filter(q => q[1].size > 1).map(q => q[0] + ': ' + [...q[1]].slice(0, 4).join('  and  ')) };
    }, { code, secs: +secs });
    console.log(`${code}  ${r.n} names in ${r.t} s (${r.mode}), ${r.two.length} used for two pictures`); for (const l of [...r.two, ...errs]) console.log('     ' + l); bad += r.two.length + errs.length; await p.close();
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
