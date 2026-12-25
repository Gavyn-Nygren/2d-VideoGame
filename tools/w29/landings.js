#!/usr/bin/env node
// 29-1: is there room to react where a jump comes down? The computer pair plays the level from end to end; for every cat, line of
// washing, fish, keg and beam this lists how far before it somebody landed (from a jump over a gap, off a hook, or over the thing
// before), and who of the two ran into something. Less than MIN px and nobody at full speed can duck or hop in time.
// Usage: node tools/w29/landings.js [seeds, 3]
'use strict';
const path = require('path'), { chromium } = require('playwright'), seeds = +(process.argv[2] || 3), MIN = 120;
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => { console.log('ERROR', String(e)); process.exitCode = 1; });
  await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const list = await page.evaluate(seeds => {
    const P = window.__pipbo, G = P.G; window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; G.manual = true; P.K3D.noRender = true;
    let s = 1; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; const all = new Map();
    for (let k = 1; k <= seeds; k++) {
      s = k * 7919; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex(l => l.mode === 'roofrun')); const st = G.mst; for (let n = 0; n < 220 / P.DT && G.mode === 'play'; n++) {
        const was = st.h.map(h => [h.land, h.trip]); P.step(P.DT); G.clock += P.DT;
        st.h.forEach((h, id) => { const near = st.c.obs.filter(q => q.r === h.on).sort((a, b) => a.x - b.x), who = ['Pip', 'Bo'][id], put = (q, what) => { const key = `${q.k} ${q.i} (${Math.round(q.x - q.r.x0)} px along a roof of ${q.r.w})`; if (!all.has(key)) all.set(key, new Set()); all.get(key).add(what); };
          if (h.land !== was[id][0] && !h.air) { const q = near.find(q => q.x > h.x - 60); if (q) put(q, `${who} ${Math.round(q.x - h.x)}`); }
          if (h.trip > 0 && was[id][1] <= 0 && near.length) put(near.reduce((a, q) => (Math.abs(q.x - h.x) < Math.abs(a.x - h.x) ? q : a)), who + ' BUMPED'); });
      }
    }
    return [...all].map(([k, v]) => [k, [...v]]);
  }, seeds);
  let bad = 0; for (const [k, v] of list) { const tight = v.some(x => /BUMPED/.test(x) || +x.split(' ')[1] < MIN); if (tight) bad++; console.log(`${tight ? 'TIGHT' : 'ok   '} ${k}: ${v.join(', ')}`); }
  console.log(bad ? `${bad} places leave no time to react` : 'room everywhere'); if (bad) process.exitCode = 1; await browser.close();
})();
