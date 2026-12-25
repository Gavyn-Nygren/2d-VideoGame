#!/usr/bin/env node
// 28-1 to 28-3 played by somebody who walks where they should, but presses jump, down and the action only when a hint on the screen
// names them: one tap, --late=<secs> after the hint showed up, and another every half a second while it stays. (Hints with "hold" or
// "wind" in them are held.) Says for each hint how often it came, how often the first tap was enough, and how it went in the end.
//
// Usage: node tools/w28/hints.js <28-1|28-2|28-3> [--late=0.05,0.3] [--as=0,1] [--seeds=1-3] [--list]   (--list: every tap that didn't work)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), code = args.find(a => !a.startsWith('--')) || '28-1', opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const seeds = opt('seeds', '1-3').split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const people = /function people\(\) \{[\s\S]*?\n\}\n/.exec(fs.readFileSync(path.join(__dirname, 'people.js'), 'utf8'))[0]; // (the simulated person of people.js, for the way)

function run({ code, late, as, seed }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); window.__seed(seed * 7919 + as * 131 + 5);
  document.getElementById('overlay').style.display = 'none'; G.manual = true; CPU.cfg.players = 1; CPU.cfg.human = as; CPU.errs.clear(); G.cpuOn = as ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i);
  const me = G.players[as], pal = G.players[1 - as], person = new W28Person('good', me, pal, seed), KEYS = ['jump', 'down', 'act'], hud = {}, on = {}, log = {}, misses = []; let n = 0, now = {};
  const prompt = HUD.prompt; HUD.prompt = function (id, key, text) { if (id === as && now) for (const k of [].concat(key)) if (KEYS.includes(k)) now[k + ' ' + text] = k; return prompt.apply(this, arguments); };
  for (; n < 420 / DT && G.mode === 'play'; n++) {
    if (n % 4 === 0) { now = {}; const pts = HUD.pts.length; if (G.lmode.hud) G.lmode.hud(); HUD.pts.length = pts; for (const h in now) if (!hud[h]) { hud[h] = { t: 0, tap: late, taps: 0, k: now[h] }; (log[h] = log[h] || { came: 0, first: 0, taps: 0 }).came++; }
      for (const h in hud) if (!(h in now)) { hud[h].off = (hud[h].off || 0) + 4 * DT; if (hud[h].off > 0.4) { if (hud[h].taps === 1) log[h].first++; else if (hud[h].taps > 1) misses.push(`${h}: ${hud[h].taps} taps, from ${hud[h].at}`); log[h].taps += hud[h].taps; delete hud[h]; } } else hud[h].off = 0; }
    const o = person.knows(DT), out = { left: o.left, right: o.right }; for (const k of KEYS) on[k] = Math.max(0, (on[k] || 0) - DT);
    for (const h in hud) { const q = hud[h]; if (q.off) continue; q.t += DT; if (/hold|wind/i.test(h)) { if (q.t > late) { out[q.k] = true; q.taps = 1; } } else if (q.t >= q.tap) { on[q.k] = 0.1; q.tap = q.t + 0.5; if (!q.taps++) q.at = `${(n * DT).toFixed(1)}s x ${Math.round(person.x(me))} y ${Math.round(me.y)}`; } }
    for (const k of KEYS) if (on[k] > 0) out[k] = true; if (G.freeze > 0) G.freeze -= DT; cpuApply(me, out); P.step(DT); G.clock += DT;
  }
  HUD.prompt = prompt; return { ok: !!G.results[i], t: Math.round(n * DT), falls: G.results[i] && G.results[i].falls, log, misses, errs: [...CPU.errs], at: person.x(me) };
}
(async () => {
  const browser = await chromium.launch(), sum = {}, misses = [], rows = []; const jobs = opt('late', '0.05,0.3').split(',').map(Number).flatMap(late => opt('as', '0,1').split(',').map(Number).flatMap(as => seeds.map(seed => ({ code, late, as, seed }))));
  await Promise.all([0, 1].map(async () => {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } }); page.setDefaultTimeout(0); page.on('pageerror', e => rows.push('ERROR ' + e));
    await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let a = gen(1); window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => a(); });
    await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__pipbo.K3D.noRender = true; }); await page.evaluate(`(${people})()`);
    for (let j; (j = jobs.shift());) { const r = await page.evaluate(run, j); rows.push(`${j.as ? 'Bo ' : 'Pip'} ${j.late}s late, seed ${j.seed}: ${r.ok ? 'cleared' : 'NOT FINISHED at ' + Math.round(r.at)} in ${r.t}s, falls ${r.falls} ${r.errs.join(' ')}`); for (const h in r.log) { const s = sum[h] = sum[h] || { came: 0, first: 0, taps: 0 }; for (const k in s) s[k] += r.log[h][k]; } misses.push(...r.misses.map(m => `${j.as ? 'Bo' : 'Pip'} ${j.late} s${j.seed} ${m}`)); }
  }));
  rows.sort().forEach(r => console.log(r)); for (const [h, s] of Object.entries(sum)) console.log(`${h.padEnd(26)} came ${String(s.came).padStart(4)}, first tap enough ${String(s.first).padStart(4)}, taps ${s.taps}`);
  if (args.includes('--list')) misses.sort().forEach(m => console.log('  ' + m)); await browser.close();
})();
