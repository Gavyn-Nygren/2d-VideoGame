#!/usr/bin/env node
// Any moment of World 23's levels, frame by frame, with the light on: plays without a picture until it comes, then films it on one sheet.
// Usage: node tools/w23/stage.js <haytractor|pigherd|hotdog|pieeat> <out.jpg> --until='<js that sees st>' [--first='<js on st, once, before>']
//        [--then='<js on st, once, when it has come>'] [--after=<s to go on before the first picture>] [--n=8] [--every=0.25] [--cols=3] [--w=640]
//        [--keys='<js: the keys of both, sees st, id, o (what the computer would press), t>'] [--human=0|1|both] [--seed=1] [--max=400] [--full: one file per picture]
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const [mode, out] = args.filter(a => !a.startsWith('--')), w = +opt('w', 640), h = Math.round(w * 9 / 16), n = +opt('n', 8), every = +opt('every', 0.25), cols = +opt('cols', 3), full = args.includes('--full');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', e => console.log('ERR', String(e.stack || e).slice(0, 500))); page.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 300)));
  await page.addInitScript(s => { let r = s * 7919 + 1; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; window.requestAnimationFrame = () => 0; }, +opt('seed', 1));
  await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=1'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
  const got = await page.evaluate(({ mode, until, first, then, after, keys, human, max }) => {
    document.getElementById('overlay').style.display = 'none'; const q = document.getElementById('boot'); if (q) q.remove(); const P = __pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex(l => l.mode === mode); G.manual = true; CPU.cfg.players = human === 'both' ? 2 : 1; CPU.cfg.human = human === 'both' ? 0 : +human; G.cpuOn = [true, true];
    P.loadLevel(i); G.introT = 0; let t = 0; const st0 = () => G.mst, f = js => new Function('st', 't', js), done = f('return ' + until), K = keys ? new Function('st', 'id', 'o', 't', 'return ' + keys) : null; if (first) f(first)(st0(), 0); CPU.filter = K ? (p, o) => K(G.mst, p.id, o, t) || {} : null;
    window.__go = s => { for (let e = t + s - 1e-6; t < e;) { P.step(DT); G.clock += DT; t += DT; if (P.updateParticles) P.updateParticles(DT); } return G.mode; }; while (t < max && G.mode === 'play' && !done(st0(), t)) __go(DT); const ok = done(st0(), t); if (then) f(then)(st0(), t); if (after) __go(after); return (ok ? 'came at ' : 'NEVER CAME, stopped at ') + t.toFixed(1) + ' s, ' + G.mode;
  }, { mode, until: opt('until', 't > 1'), first: opt('first', ''), then: opt('then', ''), after: +opt('after', 0), keys: opt('keys', ''), human: opt('human', '0'), max: +opt('max', 400) });
  console.log(got); const pics = []; for (let i = 0; i < n; i++) { if (i) await page.evaluate(s => window.__go(s), every); await page.evaluate(k => { for (let j = 0; j < k; j++) __pipbo.render(1 / 60); }, i ? 2 : 5); const b = await page.screenshot({ type: 'jpeg', quality: 84 }); if (full) fs.writeFileSync(out.replace(/\.jpg$/, `-${i}.jpg`), b); else pics.push('data:image/jpeg;base64,' + b.toString('base64')); }
  if (!full) { const sheet = await browser.newPage({ viewport: { width: cols * w, height: Math.ceil(n / cols) * h } }); await sheet.setContent('<body style="margin:0;font-size:0">' + pics.map(p => `<img src="${p}" width=${w} height=${h}>`).join('')); await sheet.waitForTimeout(150); await sheet.screenshot({ path: out, type: 'jpeg', quality: 82 }); } await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
