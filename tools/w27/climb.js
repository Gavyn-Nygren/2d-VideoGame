#!/usr/bin/env node
// 27-1 Mech Suit Duo: does the climb up the shaft go on from every hold, whenever somebody presses? Hangs the suit from each
// hold in turn; the legs leap early or late, with a direction held or not (after a fall to the floor or a ledge the computer
// walks and jumps for them), the arms press "Grab!" once at a certain moment of every jump, again and again, or keep the button
// down. Says who needs longer than 20 s for the next hold.
//   node tools/w27/climb.js [how many failures to list]
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const show = +process.argv[2] || 20, cases = [];
const arms = [...[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(t => ['once', t]), ...[0.16, 0.3, 0.5, 0.8, 1.3, 2.1].map(t => ['beat', t]), ['held', 0]];
for (let hold = 0; hold < 7; hold++) for (const arm of arms) for (const wait of [0.25, 1.2]) for (const dir of ['', 'left', 'right']) cases.push([hold, arm, wait, dir]);

// runs in the page: one case
function climb([hold, [how, when], wait, dir]) {
  const P = window.__pipbo, G = P.G, DT = P.DT; window.requestAnimationFrame = () => 0; P.K3D.noRender = true; G.manual = true; CPU.cfg.players = 1; CPU.cfg.human = 1; G.cpuOn = [false, false];
  P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '27-1')); const S = G.mst, M = S.M, h = S.c.H[hold], [pip, bo] = G.players; for (let n = 0; n < 200; n++) P.step(DT);
  Object.assign(M, { x: h.x - 28, y: h.y + 360, m: 'hang', held: M.arms[1], hold0: h, hx: h.x, hy: h.y, swing: 0, sw: 0, ht: 0, vx: 0, vy: 0, on: null, leap: false, last: null });
  for (let n = 0, up = 0, hung = 0; n < 20 / DT; n++) {
    if (M.m === 'hang') hung += DT; else hung = 0; up = M.on || M.m !== 'go' ? 0 : up + DT; G.cpuOn[0] = M.m !== 'hang' && !M.leap;
    const t = n * DT, act = how === 'held' || how === 'beat' && t % when < when / 2 || how === 'once' && M.m === 'go' && !M.on && up >= when && up < when + 0.08;
    if (!G.cpuOn[0]) cpuApply(pip, { jump: M.m === 'hang' && hung > wait && hung % 0.5 < 0.25, left: dir === 'left', right: dir === 'right' }); cpuApply(bo, { act }); P.step(DT); G.clock += DT;
    if (M.m === 'hang' && S.c.H.indexOf(M.hold0) > hold) return { ok: true, t, falls: G.falls };
  }
  return { t: 20, falls: G.falls, end: `${M.m} at ${Math.round(M.x)},${Math.round(M.y)}, hold ${S.c.H.indexOf(M.hold0)}` };
}

(async () => {
  const browser = await chromium.launch(), out = [];
  await Promise.all([0, 1, 2, 3].map(async k => {
    const page = await browser.newPage(); page.on('pageerror', e => console.log('error:', String(e).slice(0, 300)));
    await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    for (let i = k; i < cases.length; i += 4) out.push(Object.assign(await page.evaluate(climb, cases[i]), { at: cases[i] }));
  }));
  const ok = out.filter(r => r.ok), bad = out.filter(r => !r.ok), slow = Math.max(...ok.map(r => r.t));
  console.log(`up to the next hold in ${ok.length} of ${out.length} cases, after ${(ok.reduce((n, r) => n + r.t, 0) / ok.length).toFixed(1)} s on average, ${slow.toFixed(1)} s at most; without a fall in ${ok.filter(r => !r.falls).length}`);
  for (const r of bad.slice(0, show)) console.log(`  not: hold ${r.at[0]}, arms ${r.at[1].join(' ')}, legs after ${r.at[2]} s ${r.at[3]}: ${r.end}, ${r.falls} falls`);
  await browser.close(); process.exitCode = bad.length ? 1 : 0;
})();
