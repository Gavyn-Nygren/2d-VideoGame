/* Pip & Bo - does the computer get over the vines of 14-3 (Tar Pit Pull)? It stands at each of the two pits beside a
   person who does nothing, while the vine hangs still or swings wildly, and has to reach the other side without
   touching the tar. Prints how often it did, and the flight of the tries that failed (sideways from the bank, height /
   where the vine was).

   node tools/w14/vines.js [tries, default 16] */
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => console.log('page error:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '../..') + '/index.html');
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  const tries = await page.evaluate(N => {
    window.requestAnimationFrame = () => 0;
    const P = window.__pipbo, G = P.G, level = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '14-3');
    // the two pits: where the pair stands, the near edge, the far bank
    const PITS = [{ x: 480, y: 690, edge: 18 * T, far: 800 }, { x: 1047, y: 720, edge: 37 * T, far: 1640 }], res = [];
    const step = () => { P.step(P.DT); G.clock += P.DT; };
    G.manual = true;
    for (let k = 0; k < N; k++) for (const me of [0, 1]) for (const pit of [0, 1]) {
      const q = PITS[pit];
      G.cpuOn = [me === 0, me === 1];
      P.loadLevel(level);
      G.introT = 0;
      for (let i = 0; i < 5; i++) step();
      const a = G.players[me], h = G.players[1 - me], v = G.mst.vines[pit], wild = k % 2;
      Object.assign(a, { x: q.x, y: q.y, vx: 0 });
      Object.assign(h, { x: q.x - 40, y: q.y, vx: 0 });
      G.time += k * 0.237;
      v.th = Math.sin(k * 1.9) * (wild ? 1.1 : 0.2);
      v.om = Math.cos(k * 1.3) * (wild ? 2 : 0.5);
      let end = 'never got there', t = 0;
      const path = [];
      for (; t < 30; t += P.DT) {
        step();
        if (!a.grounded && path.length < 400) path.push(`${Math.round(a.x + a.w / 2 - q.edge)},${Math.round(a.y)}/${Math.round(v.hx - q.edge)}`);
        if (G.mst.s[me].m === 'tar') { end = 'tar'; break; }
        if (a.grounded && a.x > q.far) { end = 'over'; break; }
      }
      res.push({ pit, end, t, path: path.filter((s, i) => i % 6 === 0).join(' ') });
    }
    return res;
  }, +(process.argv[2] || 16));
  for (const pit of [0, 1]) {
    const all = tries.filter(r => r.pit === pit), over = all.filter(r => r.end === 'over');
    console.log(`pit ${pit + 1}: over in ${over.length} of ${all.length} tries, at most ${Math.max(0, ...over.map(r => r.t)).toFixed(1)} s`);
    for (const r of all) if (r.end !== 'over') console.log(`   ${r.end} after ${r.t.toFixed(1)} s: ${r.path}`);
  }
  await b.close();
  process.exitCode = tries.every(r => r.end === 'over') ? 0 : 1;
})();
