#!/usr/bin/env node
// World 5 with the partners nobody plans for. The computer plays one character; the other one is a stranger with real keys, who
// knows the level (the computer's own brain tells them what to do) but plays in a way of their own:
//   late     does everything 0.45 to 0.7 s after they should             holder   lets go of every key 0.2 to 0.9 s too late
//   chaos    mashes the keys nearly half of the time                     tired    lets go of everything for a moment again and again
//   away     leaves the controls for 8 to 45 s, over and over            sleeper  does nothing at all for 45 s whenever a new part begins
//   left right jump down act   holds that one key for the first 40 s, and for 10 s now and then
//   tail     plays well and puts the keys down for good near the end (they come back after 60 s)
//   back     turns round and walks back for 1 to 4 s every now and then      friend   just plays well
// Usage: node tools/w5/strangers.js <car|pizza|ice|lava> [late,chaos,...] [--as=0,1] [--seeds=1,2] [--max=1200] [--fast] [--trace=2]
// With --fast nothing is drawn. Prints CLEAN or BUG a game (see watch.js), how long it took, the longest time without progress and
// how often the computer changed its keys in its busiest second.
'use strict';
const path = require('path'), { chromium } = require('playwright'), watch = require('./watch'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const [mode, list] = args.filter(a => !a.startsWith('--')), ALL = ['late', 'holder', 'chaos', 'tired', 'away', 'sleeper', 'left', 'right', 'jump', 'down', 'act', 'back', 'tail', 'friend'], styles = (list && list !== 'all' ? list : ALL.join()).split(',');
const seeds = opt('seeds', '1').split(',').map(Number), as = opt('as', '0,1').split(',').map(Number), max = +opt('max', 1200), trace = +opt('trace', 0), hands = +opt('hands', 4);
const MORE = { away: 50, sleeper: 50, tail: 65, left: 45, right: 45, jump: 45, down: 45, act: 45, back: 25, chaos: 20, tired: 15, late: 10, holder: 15 };

(async () => {
  const browser = await chromium.launch(), jobs = styles.flatMap(s => seeds.flatMap(k => as.map(a => [s, k, a])));
  const run = async (style, seed, me) => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); await page.goto('file://' + path.resolve(__dirname, '../..') + '/index.html?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    const g = MORE[style] || 0; await watch.on(page, { gap: { car: 45 + g, pizza: 45 + g, ice: 150 + g, lava: 60 + g } });
    const r = await page.evaluate(async ({ mode, style, seed, me, max, trace }) => {
      const P = window.__pipbo, G = P.G, DT = P.DT; window.requestAnimationFrame = () => 0; let q = seed * 7919 + me * 131 + 13; const rnd = Math.random = () => { q = (q + 0x6d2b79f5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, R = (a, b) => a + (b - a) * rnd();
      G.manual = true; G.cpuOn = me ? [true, false] : [false, true]; P.CPU.filter = null; P.CPU.errs.clear(); const lv = P.LEVELS.findIndex(l => l.mode === mode); delete G.results[lv]; P.loadLevel(lv);
      const B = P.CPU.brains[mode], KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], p = G.players[me], o = G.players[1 - me], mind = {}, S = { until: 0, on: false, q: [], keep: {}, part: -1, end: 0 }; let t = 0, flips = 0, flipAt = 0, win = [], last = '', log = [];
      const part = () => { const m = G.mst; return mode === 'car' ? m.part : mode === 'pizza' ? m.part : mode === 'ice' ? m.k * 2 + (m.mode === 'ride' ? 1 : 0) : m.sec; };
      const nearEnd = () => { const m = G.mst; return mode === 'car' ? m.car.s > tripS('camp', -500) : mode === 'pizza' ? m.lift.on : mode === 'ice' ? m.k === 3 && m.mode === 'ride' && p.x > ICE_RIDES[3].x1 - 2500 : m.sec === 4; };
      const only = k => { const w = {}; if (k === 'jump') w.jump = w.up = true; else w[k] = true; return w; };
      const person = () => {
        // (in a cave of 5-3 somebody late looks, and then thinks: with every key sent on later they would press everything twice)
        const cave = mode === 'ice' && G.mst.mode === 'room', still = cave && B.model.iceStill(p) && B.model.iceStill(o); S.still = still ? (S.still || 0) + DT : 0; if (style === 'late' && cave && !mind.act && S.still < (S.lag || 0.6)) return {};
        let out = B.think(mind, p, o, DT, Object.assign(cpuInfo(p), { partnerCpu: true, skill: 1 })) || {}; if (out.up) out.jump = out.jump || (mode !== 'car' && out.up); if (out.jump && mode === 'pizza') out.up = true;
        const flip = (a, b, c, d) => { if (t >= S.until) { S.on = !S.on; S.until = t + (S.on ? R(a, b) : R(c, d)); S.what = rnd(); S.keys = Object.fromEntries(KEYS.map(k => [k, rnd() < 0.3])); } return S.on; };
        switch (style) {
          case 'late': { if (S.lag === undefined) S.lag = R(0.45, 0.7); if (cave) return out;
            // (up the volcano nobody steers a jump half a second late: they stand, look for the next step, and then go)
            if (mode === 'lava') { const mv = mind.nav && mind.nav.cur || mind.job; if (p.grounded && (mv !== S.mv || (S.mv && S.mv.kind !== 'walk' && S.seen && t - S.seen > 6))) { if (!(mv && S.mv && mv.kind === 'walk' && S.mv.kind === 'walk')) S.seen = t; S.mv = mv; } return p.grounded && t - (S.seen || 0) < S.lag ? {} : out; }
            S.q.push(out); return S.q.length > S.lag / DT ? S.q.shift() : {}; }
          case 'holder': { const w = {}; for (const k of KEYS) { if (out[k]) S.keep[k] = t + (S.keep[k] > t ? 0 : 0); if (out[k]) { S.keep[k] = -1; w[k] = out[k]; } else if (S.keep[k] === -1) { S.keep[k] = t + R(0.2, 0.9); w[k] = true; } else if (S.keep[k] > t) w[k] = true; } if (out.left && w.right && !out.right) w.right = false; if (out.right && w.left && !out.left) w.left = false; return w; }
          case 'chaos': return flip(0.2, 1.4, 0.3, 2.2) ? S.keys : out;
          case 'tired': return flip(0.4, 2.5, 1, 5) ? {} : out;
          case 'away': return flip(8, 45, 8, 30) ? {} : out;
          case 'sleeper': if (part() !== S.part) { S.part = part(); S.until = t + 45; } return t < S.until ? {} : out;
          case 'tail': if (!S.end && nearEnd()) S.end = t + 60; return t < S.end ? {} : out;
          case 'back': return flip(1, 4, 5, 12) ? (S.what < 0.2 ? only('right') : only('left')) : out;
          case 'friend': return out;
          default: if (t < 40) return only(style); return flip(6, 12, 20, 50) ? only(style) : out;
        }
      };
      while (t < max && G.mode === 'play') {
        for (let i = 0; i < 600 && G.mode === 'play'; i++) {
          cpuApply(p, person()); P.step(DT); t += DT; const k = ['left', 'right', 'jump', 'down', 'up', 'act'].map(k => (o.input[k] ? 1 : 0)).join(''); if (k !== last) { last = k; win.push(t); } while (win.length && win[0] < t - 1) win.shift(); if (win.length > flips) { flips = win.length; flipAt = Math.round(t); }
          if (trace && Math.floor(t / trace) !== Math.floor((t - DT) / trace)) log.push(`${t.toFixed(0)} part ${part()} person ${Math.round(p.x)},${Math.round(p.y)} [${KEYS.filter(k => p.input[k])}] computer ${Math.round(o.x)},${Math.round(o.y)} [${KEYS.filter(k => o.input[k])}] ${mode === 'car' ? `s ${Math.round(G.mst.car.s)} l ${Math.round(G.mst.car.l)} v ${Math.round(G.mst.car.v)}` : mode === 'lava' ? 'lava ' + Math.round(G.mst.lavaY) + ' ' + G.mst.phase + ' wants ' + [mind, P.CPU.st && P.CPU.st[o.id] || {}].map(m => m.job ? m.job.kind + ' ' + (m.job.h ? JSON.stringify(m.job.h) : m.job.c + ',' + m.job.r) : '-').join(' | ') : ''} ${o.cpuSay || CPU.bubbles[o.id] && CPU.bubbles[o.id].t > 0 && '"' + CPU.bubbles[o.id].text + '"' || ''}`);
        }
        await new Promise(res => setTimeout(res, 0));
      }
      const t1 = t, m1 = G.mode, where = part(); for (let i = 0; i < 480 && G.mode !== 'play'; i++) P.step(DT); return { ok: m1 !== 'play', t: Math.round(t1), where, flips, flipAt, falls: G.falls, medal: (G.results[lv] && G.results[lv].medal && G.results[lv].medal.tier) || 0, log };
    }, { mode, style, seed, me, max, trace });
    const bugs = await watch.take(page); if (!r.ok) bugs.push(`not finished, part ${r.where + 1}`); console.log(`${bugs.length ? 'BUG  ' : 'CLEAN'} ${mode} ${style.padEnd(7)} s${seed} ${['Pip', 'Bo'][me]} ${r.t} s, falls ${r.falls}, medal ${r.medal}, ${bugs.long}, keys ${r.flips}/s at ${r.flipAt}${bugs.length ? ' | ' + bugs.join(' | ') : ''}`); if (trace) console.log(r.log.join('\n')); await page.close();
  };
  await Promise.all(Array.from({ length: hands }, async () => { while (jobs.length) await run(...jobs.shift()); })); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
