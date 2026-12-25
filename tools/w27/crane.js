// 27-3 Magnet Crane Crew: does the computer's crane get to Bo from everywhere? Puts Bo on foot at every spot of the yard
// (before and after the three walls are gone), the magnet left and right of them, empty or with a load, and says how long it
// takes until the magnet hangs still within Bo's reach.   node tools/w27/crane.js [how many failures to list]
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const show = +process.argv[2] || 20, cases = [];
for (const part of [0, 2]) for (const held of part ? ['', 'battery', 'ball'] : ['', 'car']) for (let x = part ? 2820 : 100; x < (part ? 4540 : 1100); x += 70) for (const off of [-450, 260]) cases.push([part, held, x, off]);

// runs in the page: one case. null = Bo or the magnet would start inside something
function fetch([part, held, x, off]) {
  const P = window.__pipbo, G = P.G, DT = P.DT; window.requestAnimationFrame = () => 0; P.K3D.noRender = true; G.manual = true;
  CPU.cfg.players = 1; CPU.cfg.human = 1; G.cpuOn = [true, false]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '27-3'));
  const S = G.mst, m = MODES.magcrane, MC = m.test.MC, bo = G.players[1], steps = n => { while (n--) { cpuApply(bo, {}); P.step(DT); } }; steps(60);
  if (part) { S.g1 = true; for (const q of S.B) if (['g1', 'w0', 'w1', 'w2'].includes(q.id)) m.clearBlock(S, q); S.C.x = x; steps(20); }
  if (S.held) m.drop(S, true); S.fly = null; if (x + off > (part ? 4500 : 1080) || m.tiles(x - 14, MC.F - 60, 28, 50)) return null;
  Object.assign(S.C, { x: Math.max(120, x + off), v: 0, L: 200 }); Object.assign(S.M, { x: S.C.x, y: 200 + MC.RY, vx: 0, vy: 0 });
  if (held) { const q = S.T.find(z => z.kind === held); q.x = S.M.x - q.w / 2; q.y = S.M.y + MC.MH; m.hold(S, q); }
  const w = S.held ? Math.max(S.held.w, MC.MW) : MC.MW; if (m.tiles(S.M.x - w / 2, S.M.y, w, MC.MH + (S.held ? S.held.h : 0))) return null;
  Object.assign(bo, { x: x - 11, y: MC.F - 27, vx: 0, vy: 0, onMover: null }); CPU.st = [{}, {}];
  for (let n = 0, still = 0; n < 12 / DT; n++) {
    steps(1); G.clock += DT; const M = S.M, feet = bo.y + 26;
    still = Math.abs(M.vx) < 60 && Math.abs(M.x - x) < 122 && M.y > feet - 104 && M.y < feet + 60 ? still + DT : 0; if (still > 0.4) return { ok: true, t: n * DT };
  }
  return { t: 12, end: `magnet ${Math.round(S.M.x)},${Math.round(S.M.y)} crane ${Math.round(S.C.x)}` };
}

(async () => {
  const browser = await chromium.launch(), out = [];
  await Promise.all([0, 1, 2, 3].map(async k => {
    const page = await browser.newPage(); page.on('pageerror', e => console.log('error:', String(e).slice(0, 300)));
    await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    for (let i = k; i < cases.length; i += 4) { const r = await page.evaluate(fetch, cases[i]); if (r) out.push(Object.assign(r, { at: cases[i] })); }
  }));
  const ok = out.filter(r => r.ok), bad = out.filter(r => !r.ok);
  console.log(`in reach in ${ok.length} of ${out.length} cases, after ${(ok.reduce((n, r) => n + r.t, 0) / ok.length).toFixed(1)} s on average, ${Math.max(...ok.map(r => r.t)).toFixed(1)} s at most`);
  for (const r of bad.slice(0, show)) console.log(`  not: part ${r.at[0]}, ${r.at[1] || 'empty'}, Bo at ${r.at[2]}, magnet from ${r.at[2] + r.at[3]}: ${r.end}`);
  await browser.close();
})();
