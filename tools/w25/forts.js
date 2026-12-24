// 25-1 Defend the Heart: forts built by hand, with nobody defending them. The zombies have to reach the heart in every one of
// them, or a wave would never end (pits all round the heart, a box of crystal, a wall on the edge of a pit ...).
//   node tools/w25/forts.js [--forts=pit,box] [--waves=3,5,10,15,20] [--jobs=4] [--max=240]
//     --alone: only the bosses come (waves 4, 8, 12 and 16), each of them has to get there by himself
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const FORTS = {
  plain: '', // the farm as it is
  pit: 'dig(15, 19, 14, 23)', // a pit down to the bedrock, right beside the old stones
  void: 'dig(1, 19, 14, 23)', // all the ground gone
  under: 'dig(6, 19, 15, 23)', // hollow below the surface
  moat: 'dig(10, 13, 14, 23)',
  box: 'put(20, 22, 11, 13); put(20, 23, 9, 11)', // the heart in crystal, three thick
  tower: 'put(19, 19, 2, 13)',
  edge: 'dig(14, 19, 14, 23); put(20, 21, 6, 13)', // a pit with a high wall standing on its inner edge
  lid: 'dig(14, 18, 14, 23); put(14, 22, 9, 9); put(19, 19, 9, 13)', // a roof out over the pit
  rims: 'dig(12, 18, 14, 23); put(11, 11, 5, 13); put(19, 19, 5, 13)',
  steps: 'for (let k = 0; k < 9; k++) dig(10 + k, 10 + k, 14, 14 + k)',
  deep: 'dig(2, 19, 17, 23); put(18, 18, 14, 16)',
};
async function run({ fort, wave, max, alone }) {
  const i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), K = ZFK, bugs = []; Object.assign(CPU.cfg, { players: 2 }); cpuApplyCfg(); G.manual = true; loadLevel(i); G.introT = 0; if (typeof readyGo === 'function') readyGo();
  const st = G.mst, both = (x0, x1, y0, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (const X of [x, 47 - x]) f(X, y); };
  const free = (x, y) => { const c = K.cellAt(x, y); return !(c && c.k === 'bed') && !K.inHeart(x, y); };
  const dig = (...a) => both(...a, (x, y) => free(x, y) && K.setCell(x, y, null)), put = (...a) => both(...a, (x, y) => free(x, y) && K.setCell(x, y, K.mk('crystal', 0)));
  new Function('dig', 'put', fort)(dig, put); st.wave = wave; st.buildT = 0.1; st.coins = 0;
  let t = 0, lost = 0, first = -1, h0 = st.heart; const seen = new Set();
  for (; t < max && G.mode === 'play'; t += 1 / 60) {
    if (alone) st.queue = st.queue.filter(q => ZF.zombies[q.kind].boss);
    // nobody is at home: the two sit high up, out of the way
    G.players.forEach((p, k) => { p.x = k ? 900 : 520; p.y = 20; p.vx = p.vy = 0; p.hp = 9; CPU.idle[p.id] = 0; }); step(DT); step(DT);
    for (const z of st.zs) { seen.add(z.kind); if (z.act && z.act.type === 'wait' && !ZF.zombies[z.kind].boss && st.fields.w[K.idx(z.cx, z.cy)] === Infinity) lost += 1 / 60; }
    if (st.phase !== 'wave' && t > 5) st.buildT = Math.min(st.buildT, 0.1); if (first < 0 && st.heart < h0) first = t; if (st.heart <= 0) break;
  }
  if (st.heart > 0 && G.mode === 'play') bugs.push(`the heart still stands at ${Math.round(st.heart)} after ${max} s: ${st.zs.map(z => `${z.kind}@${z.cx},${z.cy} ${z.act ? z.act.type : z.st}`).slice(0, 5).join(' ') || 'no zombies'}`); if (lost > 2) bugs.push(`zombies without a way for ${lost.toFixed(0)} s`);
  return { bugs, first, t, kinds: [...seen].join(' '), waves: st.wave };
}
(async () => {
  const alone = process.argv.includes('--alone'), jobs = []; for (const fort of opt('forts', Object.keys(FORTS).join()).split(',')) for (const wave of opt('waves', alone ? '4,8,12,16' : '3,5,7,10,15,20').split(',').map(Number)) jobs.push({ fort, wave });
  const b = await chromium.launch(); let bad = 0, n = 0;
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, async () => {
    const page = await b.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400))); page.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await page.goto('file://' + path.resolve(__dirname, '../..') + '/index.html?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G, null, { polling: 100 });
    for (let j; (j = jobs.shift());) { const r = await page.evaluate(run, { fort: FORTS[j.fort], wave: j.wave, max: +opt('max', 240), alone }); const l = r.bugs.concat(errs.splice(0)); n++; if (l.length) bad++; console.log(`${l.length ? 'BUG  ' : 'ok   '} ${j.fort.padEnd(6)} wave ${j.wave}: first hurt ${r.first.toFixed(0)} s, lost ${r.t.toFixed(0)} s  (${r.kinds})${l.map(s => '\n       ' + s).join('')}`); }
  }));
  await b.close(); console.log(`${n - bad} of ${n} forts fall`); process.exitCode = bad ? 1 : 0;
})();
