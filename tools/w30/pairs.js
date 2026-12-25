#!/usr/bin/env node
// 30-1 The Time Thief: does the pair get on from every pair of places? For the eras where both walk about freely.
// A person who plays well (thinks with the era's own brain) plays beside the computer. Every --each seconds the whole game is noted,
// then the two are set down on every pair of places in the picture (and wherever they stood in the last 20 s), and the era must
// get on within --wait seconds. After each try the game is put back as it was, object by object.
// Usage: node tools/w30/pairs.js [dino,henge,finale] [--seeds=1,2] [--as=pip,bo] [--each=9] [--step=120] [--wait=45] [--jobs=4] [--two]
//        MORE='S => ...' adds a line of your own to each pair that gets nowhere
//        --two: nobody plays the computer; the second person thinks with the era's brain as well
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const eras = (args.find(a => !a.startsWith('--')) || 'dino,henge,finale').split(','), seeds = opt('seeds', '1').split(',').map(Number), seats = opt('as', 'pip,bo').split(',');
const each = +opt('each', 9), step = +opt('step', 120), wait = +opt('wait', 45), jobs = +opt('jobs', 4), only = opt('only', ''), two = args.includes('--two');

function setup({ era, seed, me, two }) {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
  let dice = seed * 7919 + 1; Math.random = () => { dice ^= dice << 13; dice >>>= 0; dice ^= dice >> 17; dice ^= dice << 5; dice >>>= 0; return dice / 4294967296; };
  const P = window.__pipbo, G = P.G, T = P.MODES.timethief.test, CPU = P.CPU, DT = P.DT; let brains = [{}, {}];
  G.manual = true; G.clock = 0; G.tickN = 0; CPU.clock = 0; CPU.cfg.skill = 'normal'; CPU.cfg.human = me; CPU.cfg.players = two ? 2 : 1; G.cpuOn = two ? [false, false] : [me !== 0, me !== 1];
  T.seed(seed * 1000 + me); T.jump(T.TTH_ORDER.indexOf(era), { intro: false }); let t = 0;
  const far = () => { const S = G.mst, D = T.TTH_PHASES[S.phase], g = D.progress ? D.progress(S) : null, h = D.hudText ? String(D.hudText(S)).replace(/\d+:\d\d(\.\d)?|\d+(\.\d+)? ?s\b/g, '') : ''; return [S.phase, g ? g.n : '', h, S.ph.stage || '', S.ph.stone ? Math.round(S.ph.stone.x / 25) : '', S.ph.i || '', S.phase === 'dino' ? Math.round(S.cam.x / 150) : ''].join('|'); };
  const step1 = () => {
    for (const k of two ? [0, 1] : [me]) { const p = G.players[k], o = G.players[1 - k]; let out = {}; if (!(G.introT > 0 || G.mst.cut)) out = CPU.brains.timethief.think(brains[k], p, o, DT, Object.assign(cpuInfo(p), { partnerCpu: true, partnerIdle: 0 })) || {}; cpuApply(p, out); }
    P.step(DT); G.clock += DT; t += DT; return G.mode === 'play' && G.mst.phase === era && !G.mst.cut;
  };
  // notes everything that hangs on the game, object by object, and can put it back
  const note = () => {
    const seen = new Map(), roots = [G, CPU, brains], todo = [...roots];
    while (todo.length) {
      const o = todo.pop(); if (!o || typeof o !== 'object' || seen.has(o) || o instanceof Node || o === window || (window.CanvasRenderingContext2D && o instanceof CanvasRenderingContext2D) || o instanceof CanvasGradient || o instanceof CanvasPattern || (window.AudioNode && o instanceof AudioNode) || (window.BaseAudioContext && o instanceof BaseAudioContext) || o instanceof Worker || ArrayBuffer.isView(o)) continue;
      if (o === P.LEVELS || o === P.WORLDS || o === P.MODES) continue;
      if (o instanceof Map) { seen.set(o, [...o]); for (const [k, v] of o) todo.push(k, v); continue; } if (o instanceof Set) { seen.set(o, [...o]); todo.push(...o); continue; }
      const c = Array.isArray(o) ? o.slice() : Object.assign({}, o); seen.set(o, c); for (const k of Object.keys(c)) if (c[k] && typeof c[k] === 'object') todo.push(c[k]);
    }
    const d0 = dice, t0 = t, b0 = brains;
    return () => { for (const [o, c] of seen) { if (o instanceof Map) { o.clear(); for (const [k, v] of c) o.set(k, v); } else if (o instanceof Set) { o.clear(); for (const v of c) o.add(v); } else if (Array.isArray(o)) { o.length = 0; for (const v of c) o.push(v); } else { for (const k of Object.keys(o)) if (!(k in c)) delete o[k]; for (const k of Object.keys(c)) if (o[k] !== c[k]) o[k] = c[k]; } } dice = d0; t = t0; brains = b0; };
  };
  const old = [[], []]; let noted = 0;
  window.__on = secs => { const end = t + secs; while (t < end) { if (!step1()) return { over: true, t }; if (t > noted) { noted = t + 1; for (const p of G.players) if (p.grounded) { old[p.id].push([p.x + G.mst.cam.x, p.y + G.mst.cam.y]); if (old[p.id].length > 20) old[p.id].shift(); } } } return { over: false, t, far: far() }; };
  let put = null, spots = null;
  // the places: where they stood, and one every `gap` px on whatever carries a hero there (found by dropping them)
  window.__spots = gap => {
    const S = G.mst; if (G.introT > 0 || S.celebT > 0 || S.idle || G.players.some(p => !p.alive || p.hide)) return null; put = note(); const list = [[], []];
    for (const k of [0, 1]) {
      const L = list[k]; for (const q of old[k].filter((_, i) => i % 5 === 0)) if (q[0] > S.cam.x + 14 && q[0] < S.cam.x + 910 && q[1] > S.cam.y && q[1] < S.cam.y + 480) L.push([q[0], q[1] - 2]);
      for (let x = 40; x < 920; x += gap) for (const y of [30, 250]) { const p = G.players[k]; p.x = x; p.y = y; p.vx = p.vy = 0; p.grounded = false; let ok = false; for (let i = 0; i < 240; i++) { cpuApply(G.players[0], {}); cpuApply(G.players[1], {}); P.step(DT); if (!p.alive || G.mst !== S || S.cut) break; if (p.grounded && i > 3) { ok = true; break; } } if (ok) L.push([p.x + S.cam.x, p.y + S.cam.y - 2]); put(); }
      // (the clock tower: whoever holds the brake never gets past the first step of the climb)
      const high = S.phase === 'finale' && S.ph.stage !== 'top' && S.ph.stage !== 'fin' && k === S.ph.holder ? S.ph.c.decks[S.ph.k].y - 140 : -Infinity;
      list[k] = L.filter((q, i) => q[1] + G.players[k].h > high && !L.slice(0, i).some(o => Math.abs(o[0] - q[0]) < gap * 0.4 && Math.abs(o[1] - q[1]) < 30));
    }
    spots = list; return list.map(l => l.length);
  };
  // the pair on places a and b: does the era get on?
  window.__try = (a, b, secs) => {
    const S = G.mst, end = t + secs; [a, b].forEach((n, k) => { const p = G.players[k], q = spots[k][n]; p.x = q[0] - S.cam.x; p.y = q[1] - S.cam.y; p.vx = p.vy = 0; p.grounded = false; }); brains = [{}, {}];
    for (let i = 0; i < 60 && step1(); i++); const f0 = far(); let ok = false; while (t < end) { if (!step1() || far() !== f0 || G.mst !== S) { ok = true; break; } }
    const more = !ok && window.__more ? ' ' + window.__more(S, brains) : '', at = G.players.map(p => Math.round(p.x + p.w / 2 + S.cam.x) + ',' + Math.round(p.y + p.h + S.cam.y)).join(' and ') + more, took = t; put(); return ok ? null : { from: spots[0][a].map(Math.round) + ' and ' + spots[1][b].map(Math.round), at, far: f0, t: t.toFixed(1), took: (took - t).toFixed(0) };
  };
  window.__back = () => put && put();
}
(async () => {
  const browser = await chromium.launch(), list = eras.flatMap(e => seeds.flatMap(s => seats.map(a => [e, s, a === 'bo' ? 1 : 0]))); let bad = 0, n = 0;
  const work = async () => {
    while (list.length) {
      const [era, seed, me] = list.shift(), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = []; page.on('pageerror', e => errs.push(e.message));
      await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0', { timeout: 180000 }); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G, null, { timeout: 180000 }); await page.evaluate(setup, { era, seed, me, two }); if (process.env.MORE) await page.evaluate(`window.__more = ${process.env.MORE}`);
      for (;;) {
        const r = await page.evaluate(s => window.__on(s), each); if (r.over || r.t > 400) break; if (only && !only.split(',').some(o => Math.abs(+o - r.t) < each / 2)) continue; const c = await page.evaluate(g => window.__spots(g), step); if (!c) continue; let here = 0, stuck = [];
        for (let a = 0; a < c[0]; a++) { const got = await page.evaluate(([a, n, w]) => { const out = []; for (let b = 0; b < n; b++) { const q = window.__try(a, b, w); if (q) out.push(q); } return out; }, [a, c[1], wait]); n += c[1]; here += c[1]; stuck.push(...got); }
        await page.evaluate(() => window.__back()); bad += stuck.length; console.log(`${era} seed ${seed} person ${me ? 'Bo' : 'Pip'} at ${r.t.toFixed(0)} s (${r.far}): ${here} pairs, ${stuck.length} get nowhere`); for (const q of stuck.slice(0, 6)) console.log('   from ' + q.from + '  now ' + q.at);
      }
      for (const e of [...new Set(errs)].slice(0, 3)) { console.log('ERROR ' + era + ' ' + e); bad++; } await page.close();
    }
  };
  await Promise.all(Array.from({ length: jobs }, work)); await browser.close(); console.log(`${n} pairs of places, ${bad} faults`); process.exitCode = bad ? 1 : 0;
})();
