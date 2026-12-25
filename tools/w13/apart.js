#!/usr/bin/env node
// 13-2: tears the pair apart. A pair plays up to second T, then one of them is put down 8 to 38 columns back and they play on:
// one as the computer partner, the other as a person who first stands still for --wait seconds. Does the pair still get to the
// end? One line for every try that fails.
//   node tools/w13/apart.js [part parts] [--wait=6] [--late=150] [--from=4 --to=136 --step=4]     e.g. in four processes at once: 0 4, 1 4, 2 4, 3 4
'use strict';
const path = require('path'), { chromium } = require('playwright'), [w = 0, n = 1] = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? +a.slice(k.length + 3) : d; };

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => console.log('ERROR ' + e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  let tries = 0, bad = 0, j = 0; for (let t0 = opt('from', 4); t0 < opt('to', 136); t0 += opt('step', 4)) for (const back of [8, 16, 26, 38]) for (const who of [0, 1]) for (const human of [0, 1]) {
    if (j++ % n !== +w) continue; const line = await page.evaluate(([t0, back, who, human, wait, late]) => {
      window.requestAnimationFrame = () => 0; const P = window.__pipbo, lv = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '13-2'), go = (secs, fn) => { for (let k = 0; k < secs / P.DT && G.mode === 'play'; k++) { if (fn) fn(); G.clock += P.DT; P.step(P.DT); if (fn && fn.done && fn.done()) return; } };
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(lv); G.introT = 0; go(t0); if (G.mode !== 'play') return null; const q = G.players[who], o = G.players[1 - who], solid = (c, r) => '#%='.includes(tile(c, r)), r0 = cpuFeet(q) / P.T;
      const c = Math.floor(cpuCx(o) / P.T) - back; let r = null; for (let k = 3; k < 46; k++) if (solid(c, k) && !solid(c, k - 1) && !solid(c, k - 2) && (r === null || Math.abs(k - r0) < Math.abs(r - r0))) r = k; if (c < 2 || r === null || !o.alive || c > 221 && c < 253 && r < 26) return null;   // (nobody gets into the closed yard over the crypt: its wall is higher than any leap)
      q.x = c * P.T + 4; q.y = r * P.T - q.h; q.vx = q.vy = 0; const at = G.mst.ph + ' ' + Math.round(cpuCx(o) / P.T) + ' / ' + c + ',' + r;
      G.cpuOn = [human === 1, human === 0]; const H = G.players[human], brain = CPU.brains[cpuBrainKey(G.level.def)], mem = {}; let t = 0; go(late + 150, () => { t += P.DT; H.input.left = H.input.right = H.input.jump = H.input.act = H.input.down = false; if (t > wait) cpuApply(H, brain.think(mem, H, G.players[1 - human], P.DT, Object.assign(cpuInfo(H), { partnerCpu: true, person: true })) || {}); else if (t % 5 < 0.1) H.input.right = true; });
      return G.mode === 'play' ? 'BAD  from ' + t0 + ' s, ' + ['Pip', 'Bo'][who] + ' ' + back + ' columns back (' + at + '), the person is ' + ['Pip', 'Bo'][human] + ': not at the end ' + Math.round(t) + ' s later, now ' + G.mst.ph + ' ' + G.players.map(p => (cpuCx(p) / P.T).toFixed(1) + ',' + (cpuFeet(p) / P.T).toFixed(1)).join(' / ') + ' falls ' + G.falls : t > late + 156 - t0 ? 'slow from ' + t0 + ' s, ' + ['Pip', 'Bo'][who] + ' ' + back + ' back (' + at + '), the person is ' + ['Pip', 'Bo'][human] + ': ' + Math.round(t) + ' s' : '';
    }, [t0, back, who, human, opt('wait', 6), opt('late', 150)]); if (line === null) continue; tries++; if (line) { console.log(line); if (line.startsWith('BAD')) bad++; }
  }
  console.log(tries + ' tries, ' + bad + ' bad'); await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
