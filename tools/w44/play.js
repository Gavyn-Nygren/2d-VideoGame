#!/usr/bin/env node
// 44-4 Hydra Marsh: play the level with computer players (drawing off: K3D.noRender) and report how it went.
// Usage: node tools/w44/play.js [--who=pair|noisy|kid|idle0|idle1] [--clumsy=0|1] [--from=<part>] [--max=900] [--seeds=1,2] [--trace=5]
//   pair   the computer plays both                       must finish with few heads grown back and few bites
//   noisy  one side (--clumsy) is a distracted person: stops pressing now and then
//   kid    one side is the computer a whole second late on every button (0.3 s late steering)
//   idleN  player N presses nothing: the level must not finish
// Prints heads sealed, grown back, bites, globs cut, heads called, time per part, longest wait for each job, the medal.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const who = opt('who', 'pair'), maxT = +opt('max', 900), seeds = opt('seeds', '1').split(',').map(Number);
const clumsy = +opt('clumsy', 0), trace = +opt('trace', 0), from = +opt('from', 0);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => {
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let seeded = gen(1);
    window.__seed = n => { seeded = gen((n >>> 0) || 1); };
    Math.random = () => seeded();
  });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html'));
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  let fail = 0;
  for (const seed of seeds) {
    errors.length = 0;
    const r = await page.evaluate(async ({ who, maxT, seed, clumsy, trace, from }) => {
      const P = window.__pipbo, G = P.G, K3D = P.K3D;
      const i = P.LEVELS.findIndex(l => l.mode === 'olympushydra');
      window.__seed(seed * 7919);
      G.manual = true; K3D.noRender = true;
      P.CPU.errs.clear(); P.CPU.skillOf = [null, null];
      const idle = who === 'idle0' ? 0 : who === 'idle1' ? 1 : -1;
      G.cpuOn = [idle !== 0, idle !== 1];
      const nz = { pause: 0, next: 3 + Math.random() * 6 }, late = [];
      P.CPU.filter = (p, out, dt) => {
        if (p.id !== clumsy) return out;
        if (who === 'noisy') {
          if (nz.pause > 0) { nz.pause -= dt; return {}; }
          if ((nz.next -= dt) <= 0) { nz.pause = 0.5 + Math.random() * 1.5; nz.next = 5 + Math.random() * 8; }
          return out;
        }
        if (who === 'kid') {
          late.push({ t: G.mst.t, out });
          const pick = d => { let o = null; for (const x of late) if (x.t <= G.mst.t - d) o = x.out; return o || {}; };
          while (late.length && late[0].t < G.mst.t - 1.2) late.shift();
          const btn = pick(1.0), mv = pick(0.3);
          return { ax: mv.ax, ay: mv.ay, jump: btn.jump, act: btn.act };
        }
        return out;
      };
      G.olyhydraFrom = from;
      P.loadLevel(i);
      G.introT = 0;
      const st = G.mst;
      st.phaseT = 99; // skip the opening
      const parts = [], waits = [0, 0], idleT = [0, 0], tr = [];
      let lastPart = st.part, partT0 = 0, n = 0, maxSteps = Math.round(maxT / P.DT), lastTrace = 0;
      for (; n < maxSteps && G.mode === 'play'; n++) {
        P.step(P.DT);
        // the longest stretch each job spends with nothing to do (standing, no button, no shadow on it)
        for (const p of G.players) {
          const busy = Math.hypot(p.b3.vx, p.b3.vz) > 0.3 || p.input.act || st.hero[p.id].daze > 0;
          idleT[p.id] = busy ? 0 : idleT[p.id] + P.DT; waits[p.id] = Math.max(waits[p.id], idleT[p.id]);
        }
        if (st.part !== lastPart) { parts.push({ part: lastPart, t: +(st.t - partT0).toFixed(1) }); partT0 = st.t; lastPart = st.part; }
        if (trace && st.t - lastTrace >= trace) { lastTrace = st.t; tr.push(JSON.stringify({ t: +st.t.toFixed(1), part: st.part, arena: st.arena, P: [G.players[0].b3.x.toFixed(1), G.players[0].b3.z.toFixed(1)], B: [G.players[1].b3.x.toFixed(1), G.players[1].b3.z.toFixed(1)], heads: st.heads.map(h => h.kind[0] + ':' + h.state).join(' '), stumps: st.stumps.filter(s => s.state === 'fresh').length, sealed: st.sealed, grown: st.grown, bites: st.bitten, torch: st.torch })); }
        if (n % 3000 === 0) await new Promise(r => setTimeout(r, 0));
      }
      parts.push({ part: lastPart, t: +(st.t - partT0).toFixed(1) });
      const rec = G.results[i];
      return { tr, mode: G.mode, t: +st.t.toFixed(1), sealed: st.sealed, grown: st.grown, bites: st.bitten, globsCut: st.globsCut, called: st.called, help: st.helpN, parts, waits: waits.map(w => +w.toFixed(1)), medal: rec && rec.medal ? rec.medal.tier : null, at: G.players.map(p => p.b3.x.toFixed(1) + ',' + p.b3.z.toFixed(1)).join(' '), part: st.part, cpuErr: [...P.CPU.errs] };
    }, { who, maxT, seed, clumsy, trace, from });
    for (const l of r.tr) console.log('  ' + l); delete r.tr;
    const done = r.mode !== 'play';
    const ok = who.startsWith('idle') ? !done : done;
    if (!ok) fail++;
    console.log((ok ? 'ok  ' : 'FAIL') + ' seed ' + seed + ' ' + JSON.stringify(r) + (errors.length ? '\n  errors: ' + errors.slice(0, 5).join('\n  ') : ''));
  }
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
