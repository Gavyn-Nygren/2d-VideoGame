#!/usr/bin/env node
// Puts both heroes, played by the computer, on every spot of 39-2 and 39-3 and sees whether each finds its way on.
//   39-2: every edge in every part (climb, ride, heart, crown), five places along it, the other hero at the start of the part
//   39-3: every 170 px of the course, side by side and 400 px apart either way
// Usage: node tools/w39/everywhere.js [39-2,39-3] [--hands=4]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), codes = (args.find(a => !a.startsWith('--')) || '39-2,39-3').split(','), hands = +((args.find(a => a.startsWith('--hands=')) || '--hands=4').slice(8));
function setup() {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; const P = window.__pipbo, G = P.G, DT = P.DT; let s = 5; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const load = code => { G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0; if (G.interstitial) G.interstitial = null; return [G.lmode, G.mst]; }, run = (sec, until) => { for (let t = 0; t < sec && G.mode === 'play'; t += DT) { P.step(DT); G.clock += DT; if (until()) return t; } return -1; };
  window.__jobs = code => {
    const [D, st] = load(code), out = []; if (code === '39-2') for (const ph of ['climb', 'ride', 'heart', 'crown']) for (const n in D.SURF) for (const u of [0.03, 0.25, 0.5, 0.75, 0.97]) for (const id of [0, 1]) out.push({ code, ph, n, u, id });
    if (code === '39-3') { const e = D.course().marks.arena; for (let x = 600; x < e; x += 170) if (D.ground(x) !== null) for (const d of [0, 400, -400]) out.push({ code, x, d }); } return out;
  };
  window.__try = j => {
    const [D, st] = load(j.code);
    if (j.code === '39-2') {
      run(2, () => false); // (as the part begins)
      const k = ['climb', 'ride', 'heart', 'crown'].indexOf(j.ph); for (let i = 0; i < k; i++) { st.th[i].got = st.th[i].n; st.th[i].out = true; }
      if (k) { st.rise = 1; st.awake = 1; st.w1 = st.w2 = st.w3 = true; st.phase = j.ph; st.t = 3; st.k = k; st.ev = null; for (let i = 0; i < 2; i++) st.wr[i] = { x: st.want[i].x, y: st.want[i].y }; st.want = [{ x: -1120, y: -1700 }, { x: 640, y: -1300 }]; D.pose(st); for (const h of st.h) { h.st = 'run'; h.s = k === 1 ? 'sh1' : k === 2 ? 'room' : 'head'; h.lx = h.id ? 40 : -40; h.last = h.s; } run(1.5, () => false); }
      if (!D.SURF[j.n].on(st)) return 'off'; const s = D.SURF[j.n], a = s.pts[0][0], b = s.pts[s.pts.length - 1][0], h = st.h[j.id]; Object.assign(h, { st: 'run', s: j.n, lx: a + (b - a) * j.u, vx: 0, vy: 0, stun: 0, hold: 0, pull: 0 }); const q = D.thorn(st), n0 = st.th.filter(z => z.out).length;
      const t = run(40, () => st.phase !== j.ph || D.atThorn(h, q) || st.th.filter(z => z.out).length > n0); return t < 0 ? `STUCK ${j.ph} hero ${j.id} on ${j.n} at ${j.u}: now ${Math.round(h.x)},${Math.round(h.y)} ${h.s || h.st} plan ${JSON.stringify(D.plan(st, j.id))}` : t;
    }
    D.start(st, j.x); run(0.3, () => false); if (j.d) { const h = st.h[j.d > 0 ? 0 : 1]; const X = h.x + Math.abs(j.d) * (j.d > 0 ? 1 : -1); if (D.ground(X) !== null) { h.x = X; h.y = D.way(X); } }
    const x0 = Math.min(st.h[0].x, st.h[1].x), m = D.course().marks; let ph = st.phase; const t = run(45, () => Math.min(st.h[0].x, st.h[1].x) > x0 + 900 || st.phase !== ph || st.fin); return t < 0 ? `STUCK from ${j.x} (${j.d}): now ${st.h.map(h => Math.round(h.x) + ',' + Math.round(h.y) + ' ' + h.st).join(' | ')} plans ${JSON.stringify([D.plan(st, 0), D.plan(st, 1)])}` : t;
  };
}
(async () => {
  const browser = await chromium.launch(), t0 = Date.now(), open = async () => { const p = await browser.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERROR ' + String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('ERROR ' + m.text().slice(0, 300)); }); await p.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G); await p.evaluate(setup); return p; };
  const pages = await Promise.all(Array.from({ length: hands }, open)), jobs = []; for (const c of codes) jobs.push(...await pages[0].evaluate(c => window.__jobs(c), c)); let n = 0, bad = 0; const slow = [];
  await Promise.all(pages.map(async p => { while (jobs.length) { const L = jobs.splice(0, 8), R = await p.evaluate(L => L.map(j => window.__try(j)), L); R.forEach((r, i) => { if (r === 'off') return; n++; if (typeof r === 'string') { bad++; console.log(r); } else slow.push([r, L[i]]); }); } }));
  slow.sort((a, b) => b[0] - a[0]); console.log(`${n} places, ${bad} stuck, ${((Date.now() - t0) / 1000).toFixed(0)} s. Slowest: ` + slow.slice(0, 6).map(([t, j]) => t.toFixed(0) + ' s ' + JSON.stringify(j)).join(' ')); await browser.close(); process.exitCode = bad ? 1 : 0;
})();
