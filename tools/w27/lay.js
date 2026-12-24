// 27-3 Magnet Crane Crew: is a load ever lost for good? Drops the car, the iron ball, the battery and the gas drum on every spot of the yard
// (into the acid, onto the stacks, beside the gates and onto the magnet itself) and lets two computers go on from there. Says
// where they did not finish that job within 75 s.   node tools/w27/lay.js [step=70]
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const step = +process.argv[2] || 70, cases = [];
for (const [job, x0, x1] of [['car', 100, 1090], ['ball', 100, 1990], ['battery', 100, 4510], ['full', 2900, 4510], ['gas', 8480, 9130]]) for (let x = x0; x < x1; x += step) for (const low of job === 'car' || job === 'gas' ? [0, 1] : [0, 1, 2, 3]) cases.push([job, x, low]);

// runs in the page: one case. low = 1: the magnet hangs low, right where the load comes down; 2 and 3: high up, a little to the right or left of it (above a stack, say)
function lay([job, x, low]) {
  const P = window.__pipbo, G = P.G, DT = P.DT; window.requestAnimationFrame = () => 0; P.K3D.noRender = true; G.manual = true;
  CPU.cfg.players = 2; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '27-3'));
  const S = G.mst, m = MODES.magcrane, MC = m.test.MC, kind = job === 'full' ? 'battery' : job, steps = n => { while (n--) { P.step(DT); G.clock += DT; } }; steps(60);
  const go = kind === 'car' ? [] : kind === 'ball' ? ['g1'] : ['g1', 'w0', 'w1', 'w2'].concat(job === 'gas' ? ['l0', 'l1', 'l2', 'g2', 's0', 's1', 's2', 's3'] : []); if (go.length) S.g1 = true; for (const q of S.B) if (go.includes(q.id)) m.clearBlock(S, q);
  if (job === 'gas') { S.power = 99; S.ring = 3; S.part = 4; S.boss = { x: MC.maw, v: 0, jaw: 0, t: 9, hurt: 0, eat: 0, open: 1, cyc: 0 }; for (const z of S.T) if (z.kind !== 'bale') { z.dead = true; z.m.off = true; } m.thing(S, 'gas', 8800, 300, {}); }
  const at = low > 1 ? x + (low === 2 ? 150 : -150) : low ? x : kind === 'car' ? 700 : kind === 'ball' ? 1700 : kind === 'gas' ? 8900 : 3100, q = S.T.find(z => z.kind === kind); if (S.held) m.drop(S, true); S.fly = null; if (kind === 'battery') S.T.find(z => z.kind === 'ball').x = 2700;
  const Y = low > 1 ? 225 : low ? MC.F - 40 : 300; if (m.tiles(at - MC.MW / 2, Y, MC.MW, MC.MH)) return null; Object.assign(S.C, { x: at, v: 0, L: Y - MC.RY }); Object.assign(S.M, { x: at, y: MC.RY + S.C.L, vx: 0, vy: 0 });
  Object.assign(G.players[1], { x: at - 11, y: S.M.y - 27, vx: 0, vy: 0 }); steps(20); if (job === 'full') S.ring = 3; Object.assign(q, { x: x - q.w / 2, y: 200, vx: 0, vy: 0, rest: false }); if (m.tiles(q.x, q.y, q.w, q.h)) return null; CPU.st = [{}, {}];
  const done = () => kind === 'car' ? S.g1 : kind === 'ball' ? S.B.find(b => b.id === 'w0').gone : job === 'full' ? S.power > 0 : job === 'gas' ? S.fed > 0 : S.ring > 0;
  for (let n = 0; n < 75 / DT; n++) { steps(1); if (done()) return { ok: true, t: n * DT }; }
  return { end: `magnet ${Math.round(S.M.x)},${Math.round(S.M.y)} crane ${Math.round(S.C.x)}, Bo ${Math.round(G.players[1].x)},${Math.round(G.players[1].y)}, load ${S.T.filter(z => z.kind === kind && !z.dead).map(z => Math.round(z.x) + ',' + Math.round(z.y)).join(' ')} part ${S.part}` };
}

(async () => {
  const browser = await chromium.launch(), out = [];
  await Promise.all([0, 1, 2, 3].map(async k => {
    const page = await browser.newPage(); page.on('pageerror', e => console.log('error:', String(e).slice(0, 300)));
    await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    for (let i = k; i < cases.length; i += 4) { const r = await page.evaluate(lay, cases[i]); if (r) out.push(Object.assign(r, { at: cases[i] })); }
  }));
  const ok = out.filter(r => r.ok), bad = out.filter(r => !r.ok);
  console.log(`done in ${ok.length} of ${out.length} cases, after ${(ok.reduce((n, r) => n + r.t, 0) / ok.length).toFixed(1)} s on average, ${Math.max(...ok.map(r => r.t)).toFixed(1)} s at most`);
  for (const r of bad) console.log(`  not: ${r.at[0]} at ${r.at[1]}${['', ' on the magnet', ', the magnet right of it', ', the magnet left of it'][r.at[2]]}: ${r.end}`);
  await browser.close();
})();
