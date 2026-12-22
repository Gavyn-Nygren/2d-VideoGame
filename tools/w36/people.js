#!/usr/bin/env node
// The computer partner next to "people" who do the wrong thing (not just slow or late ones, which stuck.js covers), in any
// team level. No script knows the level: each one changes what a good player would press.
//   node tools/w36/people.js [mode:case,mode,...] [--human-is=0,1] [--seed=1] [--max=330] [--log=T0:T1:EVERY] [--expr="js using st, P, G"]
//   mash     presses random buttons a third of the time          right   often holds right (and hops) for no reason
//   away     plays well, walks off for 20 s after 25 s and again after 80 s, and comes back
//   noact    never finds the action button for the first 40 s     hold    never lets go of a button in less than 0.3 s, and needs a moment between two presses (not on foot)
// Prints how it ended and the falls. "away", "right", "noact" and "hold" should always end CLEARED, "mash" nearly always.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const CASES = ['mash', 'right', 'away', 'noact', 'hold'], list = (args.find(a => !a.startsWith('--')) || 'takeone,tramrun,stuntfall').split(',').flatMap(s => { const [m, c] = s.split(':'); return (c ? [c] : CASES).map(q => [m, q]); });
const who = opt('human-is', '0,1').split(',').map(Number), seed = +opt('seed', 1), maxT = +opt('max', 330), log = opt('log', '').split(':').map(Number), expr = opt('expr', '0');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1100, height: 640 } }), errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let r = gen(1); window.__seed = n => { r = gen((n >>> 0) || 1); }; Math.random = () => r(); });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  for (const [mode, kind] of list) for (const hid of who) {
    errs.length = 0; if (kind === 'hold' && !(await page.evaluate(m => window.__pipbo.LEVELS.find(l => l.mode === m).ownStep, mode))) continue;
    const r = await page.evaluate(async ({ mode, kind, hid, seed, maxT, log, expr }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.mode === mode), KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], R = Math.random; window.__seed(seed * 104729);
      G.manual = true; G.cpuOn = [true, true]; P.CPU.skillOf = ['normal', 'normal']; let t = 0, next = 0, wild = null; const held = {}, out = [], at = () => G.players.map((p, k) => Math.round(p.x) + ',' + Math.round(p.y) + (p.alive ? '' : ' out') + ' ' + (P.CPU.last[k] ? Object.keys(P.CPU.last[k]).filter(q => P.CPU.last[k][q]).join('+') : '')).join(' | ');
      P.CPU.filter = (p, out, dt) => {
        if (p.id !== hid) return out; t += dt;
        if (kind === 'away') return (t > 25 && t < 45) || (t > 80 && t < 100) ? {} : out;
        if (kind === 'noact') return t < 40 ? Object.assign({}, out, { act: false }) : out;
        if (kind === 'hold') {
          const o = {};
          for (const k of KEYS) { const h = held[k] || (held[k] = { on: 0, gap: 0 }); h.gap -= dt; if (out[k] && (h.on > 0 || h.gap <= 0) && !(out[k] === 'tap' && h.on > 0)) h.on = out[k] === 'tap' ? 0.12 : k === 'act' || k === 'jump' ? 0.3 : 0.07; else if (h.on > 0 && (h.on -= dt) <= 0) h.gap = 0.12; o[k] = h.on > 0; }
          if (o.left && o.right) o[out.left ? 'right' : 'left'] = false; return o;
        }
        if (t > next) { next = t + 0.25 + R() * 0.5; wild = R() < 0.33 ? (kind === 'mash' ? Object.fromEntries(KEYS.map(k => [k, R() < 0.35])) : { right: true, jump: R() < 0.3 }) : null; }
        return wild || out;
      };
      const B = P.CPU.brains[mode], think = B.think; B.think = function (s, p, o, dt, info) { return think.call(this, s, p, o, dt, p.id === hid ? info : Object.assign({}, info, { partnerCpu: false })); };
      delete G.results[i]; P.loadLevel(i); let n = 0; const steps = Math.round(maxT / P.DT);
      while (n < steps && G.mode === 'play') { for (let k = 0; k < 240 && G.mode === 'play'; k++, n++) { P.step(P.DT); const T = n * P.DT; if (T >= log[0] && T <= log[1] && n % Math.round(log[2] / P.DT) === 0) { const st = G.mst; void st; out.push(T.toFixed(2) + ' ' + at() + ' ' + JSON.stringify(eval(expr))); } } await new Promise(q => setTimeout(q, 0)); }
      P.CPU.filter = null; B.think = think; const res = G.results[i]; return { time: res ? Math.round(res.time) : 0, falls: G.falls, out, at: at() };
    }, { mode, kind, hid, seed, maxT, log, expr });
    console.log(mode.padEnd(12) + kind.padEnd(7) + ['Pip', 'Bo'][hid].padEnd(4) + (r.time ? 'CLEARED ' + r.time + ' s' : 'NOT DONE, at the end ' + r.at) + ', falls ' + r.falls + (errs.length ? '  ERR ' + errs[0].slice(0, 160) : '')); for (const l of r.out) console.log('   ' + l);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
