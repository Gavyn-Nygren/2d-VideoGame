#!/usr/bin/env node
// World 3 golf: is there a place where a ball stays for good? Throws balls from everywhere on every hole, at any speed,
// and plays each flight out in six ways: nobody helps, the computer works the machine, the computer works it while the
// ball steers for the cup, buttons at random, a person who holds the trick and leans on the stick, and one who presses 0.6 s late. Prints every flight
// that had not ended after 60 s, and every ball that a door threw into another hole. (In the pinball palace of 3-2 a ball that
// nobody pumps waits on the popper: that is right, so "nobody helps" is not counted there.)
// Usage: node tools/w3/stuck.js [3-1,3-2,3-3,3-4] [--n=300: balls a hole] [--seed=1]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const codes = (args.find(a => !a.startsWith('--')) || '3-1,3-2,3-3,3-4').split(','), n = +opt('n', 300), seed = +opt('seed', 1);
(async () => {
  const browser = await chromium.launch(); let bad = 0;
  await Promise.all(codes.map(async code => {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } }); page.on('pageerror', e => { bad++; console.log(code, 'page error:', e.message); });
    await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    const r = await page.evaluate(({ code, n, seed }) => {
      window.requestAnimationFrame = () => 0; const P = window.__pipbo, G = P.G; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0; P.step(P.DT);
      let q = seed * 7919 + 13; const R = () => { q ^= q << 13; q >>>= 0; q ^= q >> 17; q ^= q << 5; q >>>= 0; return q / 4294967296; }, U = (a, b) => a + R() * (b - a), HOW = ['nobody helps', 'computer', 'computer, ball steers', 'at random', 'person holds on', 'late person'];
      const st = G.mst, C = st.C, T = [], out = []; let runs = 0;
      C.holes.forEach((H, i) => {
        const palace = code === '3-2' && i === 4;
        for (let j = 0; j < n; j++) {
          const how = j % 6, mode = j % 3, x = palace && R() < 0.8 ? U(BHP.x0 + 40, BHP.x1 - 40) : U(Math.min(H.tee, H.cup), Math.max(H.tee, H.cup)), top = C.topAt(x, -2000); if (!isFinite(top) || palace && !how) continue;
          const y = palace ? U(BHP.top + 30, 1000) : top - LK.r - 1 - (R() < 0.4 ? 0 : U(0, 420)), v = U(0, 1000), a = U(0, Math.PI * 2), b = lkNewBall(x, y); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.dir = b.vx < 0 ? -1 : 1;
          const c = { ax: 0, ay: 0, trick: false, mach: false }, cpu = (b, w) => { c.ax = c.ay = 0; c.trick = c.mach = false; if (C.auto) C.auto(c, b, w, H, mode); }, to = b => H.cup > b.x ? 1 : -1; const seen = []; let hold = 0, at = x, astray = 0; st.w.hole = i;
          const plan = [null, (b, w) => (cpu(b, w), c), (b, w) => (cpu(b, w), c.ax = to(b), c), () => { if ((hold -= P.DT) < 0) { hold = U(0.1, 0.6); c.ax = Math.floor(R() * 3) - 1; c.ay = Math.floor(R() * 3) - 1; c.trick = R() < 0.4; c.mach = R() < 0.5; } return c; }, (b, w) => (cpu(b, w), c.ax = to(b), c.trick = true, c), (b, w) => { seen.push(Object.assign({}, b)); if (seen.length > 72) seen.shift(); cpu(seen[0], w); return c; }][how];
          const r = lkSim(C, st.w, b, { max: 60, plan, each: b => { if (i < 5 && Math.abs(b.x - at) > 1500) astray = 1; at = b.x; } }); runs++; T.push(r.t); if (r.k === 'air' || astray) out.push(`hole ${i + 1}, ${HOW[how]}: from ${Math.round(x)},${Math.round(y)} at ${Math.round(v)} px/s, ${r.k === 'air' ? 'still' : 'thrown into another hole,'} at ${Math.round(r.x)},${Math.round(r.y)}`);
        }
      });
      T.sort((a, b) => a - b); return { runs, out, mid: T[T.length >> 1], late: T[Math.floor(T.length * 0.99)], last: T[T.length - 1] };
    }, { code, n, seed });
    bad += r.out.length; console.log(`${code} ${r.runs} balls, seconds in the air: half ${r.mid.toFixed(1)}, 99 of 100 ${r.late.toFixed(1)}, longest ${r.last.toFixed(1)}. Never ended, or thrown into another hole: ${r.out.length}`); for (const s of r.out.slice(0, 12)) console.log('   ' + s);
  })); await browser.close(); process.exit(bad ? 1 : 0);
})();
