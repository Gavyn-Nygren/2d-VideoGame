// 27-3 Magnet Crane Crew: can the magnet come to rest where nothing goes on any more? Lets it down on every spot on and beside the thing that is
// needed next (alone, and close beside a stack), with the cab a little to the left or right of it, empty and with Bo on board, and says
// where the computer in the cab has not brought the magnet right over that thing within 8 s, for a Bo who only waits and then presses.   node tools/w27/edge.js [step=3] [only: car, ball, battery or gas] [wait=0]
// With wait=20 Bo's player looks away for 20 s first: then the magnet has to hang where a press still grabs.
// --hang turns it round: Pip's player lets the magnet hang still, 0 to 24 px above the thing, as soon as the hint says "Grab". Does the computer
// on the magnet grab, wherever the hint says so?
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2).filter(a => a !== '--hang'), hang = args.length < process.argv.length - 2, step = +args[0] || 3, only = args[1], wait = +args[2] || 0, cases = [];
// what is needed, where its middle stands (car on the ground; the battery also right against either side of a stack; the drum under its pipe)
for (const [job, at] of [['car', [626]], ['ball', [1757]], ['battery', [3061, 3762, 3774, 3790, 3966, 3982]], ['gas', [8965]]]) for (const x of at) for (let dx = -126; dx <= 126; dx += step) for (const cab of hang ? [0, 4, 8, 12, 16, 20, 21.5, 22.5, 23.5] : [-45, -35, -25, -15, 0, 15, 25, 35, 45]) if (!only || only === job) cases.push([job, x, dx, cab, wait, hang]);

// runs in the page: one case
function edge([job, x, dx, cab, wait, hang]) {
  const P = window.__pipbo, G = P.G, DT = P.DT; window.requestAnimationFrame = () => 0; P.K3D.noRender = true; G.manual = true;
  CPU.cfg.players = 1; CPU.cfg.human = hang ? 0 : 1; G.cpuOn = [!hang, hang]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '27-3'));
  const S = G.mst, m = MODES.magcrane, MC = m.test.MC, bo = G.players[1], steps = n => { while (n--) { cpuApply(G.players[hang ? 0 : 1], {}); P.step(DT); G.clock += DT; } }; steps(60);
  const go = job === 'car' ? [] : job === 'ball' ? ['g1'] : ['g1', 'w0', 'w1', 'w2'].concat(job === 'gas' ? ['l0', 'l1', 'l2', 'g2', 's0', 's1', 's2', 's3'] : []); if (go.length) S.g1 = true; for (const q of S.B) if (go.includes(q.id)) m.clearBlock(S, q);
  if (job === 'gas') { S.power = 99; S.ring = 3; S.part = 4; S.boss = { x: MC.maw, v: 0, jaw: 0, t: 9, hurt: 0, eat: 0, open: 1, cyc: 0 }; for (const z of S.T) if (z.kind !== 'bale') { z.dead = true; z.m.off = true; } m.thing(S, 'gas', 8800, 300, {}); }
  if (S.held) m.drop(S, true); S.fly = null; const q = S.T.find(z => z.kind === job && !z.dead); if (job === 'battery') { S.ring = 1; S.part = 2; S.T.find(z => z.kind === 'ball').x = 2700; }
  Object.assign(q, { x: x - q.w / 2, y: MC.F - q.h, vx: 0, vy: 0, rest: true }); if (m.tiles(q.x, q.y, q.w, q.h - 1)) return null;
  // right on whatever is under it there
  const X = x + dx, box = Y => m.tiles(X - MC.MW / 2, Y, MC.MW, MC.MH) || m.over(q, X - MC.MW / 2, Y, MC.MW, MC.MH); let Y = 180; if (box(Y)) return null; while (!box(Y + 2) && Y < MC.F - MC.MH) Y += 2;
  if (hang) {
    Y = MC.F - q.h - MC.MH - cab; Object.assign(S.C, { x: X, v: 0, L: Y - MC.RY }); Object.assign(S.M, { x: X, y: Y, vx: 0, vy: 0 }); for (let k = 0; k < 2; k++) Movers.to(S.mm, X - MC.MW / 2, Y); Object.assign(bo, { x: X - 11, y: Y - 26, vx: 0, vy: 0, onMover: S.mm }); CPU.st = [{}, {}];
    if (m.tiles(X - MC.MW / 2, Y, MC.MW, MC.MH) || m.reach(S) !== q) return null; for (let n = 0; n < 4 / DT; n++) { steps(1); if (S.held === q) return { ok: true, t: n * DT }; }
    return { end: `magnet ${Math.round(S.M.x)},${S.M.y.toFixed(1)}, Bo ${Math.round(bo.x)},${Math.round(bo.y)}, ${job} ${Math.round(q.x)},${Math.round(q.y)}` };
  }
  Object.assign(S.C, { x: X + cab, v: 0, L: Math.hypot(cab, Y - MC.RY) }); Object.assign(S.M, { x: X, y: Y, vx: 0, vy: 0 }); for (let k = 0; k < 2; k++) Movers.to(S.mm, X - MC.MW / 2, Y); Object.assign(bo, { x: X - 11, y: Y - 26, vx: 0, vy: 0, onMover: S.mm }); CPU.st = [{}, {}];
  for (let n = 0, over = 0; n < (8 + wait) / DT; n++) { steps(1); if (n * DT < wait) continue; over = m.reach(S) === q ? over + DT : 0; if (over > 0.4) return { ok: true, t: n * DT }; }
  return { end: `magnet ${Math.round(S.M.x)},${Math.round(S.M.y)} crane ${Math.round(S.C.x)}, Bo ${Math.round(bo.x)},${Math.round(bo.y)}, ${job} ${Math.round(q.x)},${Math.round(q.y)}` };
}

(async () => {
  const browser = await chromium.launch(), out = [];
  await Promise.all([0, 1, 2, 3].map(async k => {
    const page = await browser.newPage(); page.on('pageerror', e => console.log('error:', String(e).slice(0, 300)));
    await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    for (let i = k; i < cases.length; i += 4) { const r = await page.evaluate(edge, cases[i]); if (r) out.push(Object.assign(r, { at: cases[i] })); }
  }));
  const ok = out.filter(r => r.ok), bad = out.filter(r => !r.ok);
  console.log(`done in ${ok.length} of ${out.length} cases, after ${(ok.reduce((n, r) => n + r.t, 0) / ok.length).toFixed(1)} s on average, ${Math.max(...ok.map(r => r.t)).toFixed(1)} s at most`);
  for (const r of bad) console.log(`  not: ${r.at[0]} at ${r.at[1]}, magnet ${r.at[2]} beside it, ${hang ? r.at[3] + ' above it' : 'cab ' + r.at[3] + ' beside that'}: ${r.end}`);
  await browser.close();
})();
