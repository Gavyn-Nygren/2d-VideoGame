#!/usr/bin/env node
// 35-1 Moonwick Academy: do both ever stand still for good, each waiting for the other? A computer pair plays a class; every few
// seconds the game is copied, and from that moment on it is played again and again with the two set down a little to the left or
// right of where they were (a person stops a step early or late). Whoever stands still then for `--wait` s, with nothing going on,
// is in a trap: it is printed with both places. (It found the bank behind the ice bridge, where both stood one pixel short.)
//   node tools/w35/pairs.js [class,class | all] [--every=4 (s between two copies)] [--tries=16 (pairs of places for each)]
//        [--far=70 (px to each side)] [--wait=30] [--seeds=1] [--jobs=4] [--at=g3 (exam)] [--from=0 --to=400 (s of the class)]
//        [--root=<another copy>] [--say]
//        [--spots [--limit=60]: one of them or both set down on earlier spots of the same hero instead, inside the picture (somebody
//         walks back). Printed is who gets no further than before within the limit: animals in the mud of a garden they had passed]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ORDER = ['broom', 'lift', 'cauldron', 'glow', 'morph', 'size', 'frostflame', 'shield', 'portal', 'beast', 'exam', 'duel'], first = args.find(a => !a.startsWith('--')) || 'all', what = first === 'all' ? ORDER : first.split(',');
const root = path.resolve(opt('root', path.join(__dirname, '..', '..'))), O = { every: +opt('every', 4), tries: +opt('tries', 16), far: +opt('far', 70), wait: +opt('wait', 30), at: opt('at', ''), from: +opt('from', 0), most: +opt('to', 400), spots: args.includes('--spots'), limit: +opt('limit', 60), say: args.includes('--say') };

// (runs in the page)
function pairs({ cls, seed, every, tries, far, wait, at, from, most, spots, limit, say }) {
  window.requestAnimationFrame = () => 0; const P = window.__pipbo, G = P.G, DT = P.DT, T = P.MODES.wizschool.test; let s = seed * 7919 + 1; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; Math.random = R;
  T.jump(cls, { seed }); if (at && cls === 'exam') T.examAt(at); G.manual = true; G.cpuOn = [true, true]; P.CPU.skillOf = ['normal', 'normal'];
  // a copy of the whole state: plain objects, lists, maps and sets; the two heroes stay the same objects
  const copy = root => {
    const seen = new Map(G.players.map(p => [p, p])), go = v => {
      if (!v || typeof v !== 'object') return v; if (seen.has(v)) return seen.get(v); const pr = Object.getPrototypeOf(v);
      if (Array.isArray(v)) { const a = []; seen.set(v, a); for (let i = 0; i < v.length; i++) a[i] = go(v[i]); for (const k of Object.keys(v)) if (!(k in a)) a[k] = go(v[k]); return a; }
      if (v instanceof Map) { const m = new Map(); seen.set(v, m); for (const [k, q] of v) m.set(go(k), go(q)); return m; } if (v instanceof Set) { const m = new Set(); seen.set(v, m); for (const q of v) m.add(go(q)); return m; }
      if (pr !== Object.prototype && pr !== null || v !== root && v !== root.ph && Object.values(v).some(q => typeof q === 'function')) return v;   // (a thing with functions of its own is a fixed description, such as a kind of gate)
      const o = Object.create(pr); seen.set(v, o); for (const k of Object.keys(v)) o[k] = go(v[k]); return o; };
    return { st: go(root), men: G.players.map(p => { const o = {}; for (const k of Object.keys(p)) o[k] = go(p[k]); return o; }) };
  };
  const keep = () => { const c = copy(G.mst); c.G = {}; for (const k of Object.keys(G)) if (typeof G[k] !== 'object' && typeof G[k] !== 'function') c.G[k] = G[k]; return c; };   // (and the plain values of the game itself: clock, halts, shaking)
  const back = c => {
    G.mst = c.st; G.players.forEach((p, i) => Object.assign(p, c.men[i])); const d = copy(G.mst); G.mst = d.st; Object.assign(G, c.G);   // (a copy of the copy, so that it can be used again)
    G.players.forEach((p, i) => { for (const k of Object.keys(p)) if (!(k in d.men[i])) delete p[k]; Object.assign(p, d.men[i]); });
  };
  const X = p => p.x + p.w / 2 + G.mst.cam.x, Y = p => p.y + p.h + G.mst.cam.y, step = () => { P.step(DT); G.clock += DT; }, over = () => G.mode !== 'play' || G.mst.cut || G.mst.phase !== cls, bad = []; let n = 0;
  const quiet = () => { // both stand, and nobody presses anything but left or right (against a wall): for how long?
    let t = 0, x = G.players.map(X), y = G.players.map(Y); for (let i = 0; i < 120 * (wait + 8); i++) { step(); if (over()) return false; const k = P.CPU.last; const busy = G.players.some((p, j) => Math.abs(X(p) - x[j]) > 9 || Math.abs(Y(p) - y[j]) > 9) || [0, 1].some(j => k[j] && (k[j].jump || k[j].act || k[j].up || k[j].down)); if (busy) { t = 0; x = G.players.map(X); y = G.players.map(Y); if (i > 120 * 7) return false; } else if ((t += DT) > wait) return true; } return false; };
  // (--spots: neither gets further than they had been, and nothing is done, for `limit` s)
  const stood = [[], []]; let far1 = -1e9, high = -1e9;
  const state = () => { const st = G.mst, v = T.WIZ_PHASES[cls].progress; return JSON.stringify([v ? v(st) : 0, ...['pc', 'ob', 'gate', 'round', 'part', 'hall', 'mode'].map(k => st.ph[k])]); };
  const lost = () => { const s0 = state(); for (let i = 0; i < 120 * limit; i++) { step(); if (over() || i % 60 === 0 && (Math.min(...G.players.map(X)) > far1 + 40 || -Math.max(...G.players.map(Y)) > high + 40 || state() !== s0)) return false; } return true; };
  while (!over() && G.time < most) {
    for (let i = 0; i < 120 * every && !over(); i++) { step(); if (i % 30 === 0) { G.players.forEach((p, j) => { if (p.grounded) stood[j].push([X(p), Y(p)]); }); far1 = Math.max(far1, Math.min(...G.players.map(X))); high = Math.max(high, -Math.max(...G.players.map(Y))); } }
    if (over()) break; if (G.time < from) continue; const c = keep();
    for (let k = 0; k < tries; k++) {
      back(c); const d = G.players.map(() => (R() * 2 - 1) * far), who = Math.floor(R() * 3);
      G.players.forEach((p, i) => {
        if (!spots) { if (p.grounded) { p.x += d[i]; p.y -= 1; p.vx = 0; } return; }
        const l = who === 1 - i ? [] : stood[i].filter(q => q[0] > G.mst.cam.x + 10 && q[0] < G.mst.cam.x + 900 && Math.abs(q[1] - G.mst.cam.y - 270) < 260), q = l[Math.floor(R() * l.length)]; if (q) Object.assign(p, { x: q[0] - G.mst.cam.x - p.w / 2, y: q[1] - G.mst.cam.y - p.h - 2, vx: 0, vy: 0, grounded: false });
      }); const place = G.players.map(p => [Math.round(X(p)), Math.round(Y(p))]); n++;
      if (spots ? lost() : quiet()) { const st = G.mst, v = T.WIZ_PHASES[cls].progress; bad.push(`${cls} s${seed} at ${c.G.time.toFixed(0)} s: from ${place.join(' and ')} they stand at ${G.players.map(p => [Math.round(X(p)), Math.round(Y(p))]).join(' and ')} ${v ? JSON.stringify(v(st)) : ''}`); }
    }
    back(c); if (say) console.log(`${cls} ${G.time.toFixed(0)} s: ${G.players.map(p => [Math.round(X(p)), Math.round(Y(p))]).join(' and ')}, ${bad.length} traps`);
  }
  return { n, bad, t: G.time };
}

(async () => {
  const b = await chromium.launch(), jobs = opt('seeds', '1').split(',').flatMap(s => what.map(c => [c, +s])); let sum = 0, traps = 0;
  const work = async () => { while (jobs.length) { const [cls, seed] = jobs.shift(), p = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = []; if (O.say) p.on('console', m => console.log('   ' + m.text())); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); await p.goto('file://' + path.join(root, 'index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    const r = await p.evaluate(pairs, Object.assign({ cls, seed }, O)); await p.close(); sum += r.n; traps += r.bad.length; console.log(`${cls} s${seed}: ${r.n} pairs of places, ${r.bad.length} traps (class ${r.t.toFixed(0)} s)`); for (const q of [...errs.slice(0, 2), ...r.bad.slice(0, 8)]) console.log('   ' + q); } };
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, work)); await b.close(); console.log(`--- ${sum} pairs of places, ${traps} traps`); process.exitCode = traps ? 1 : 0;
})();
