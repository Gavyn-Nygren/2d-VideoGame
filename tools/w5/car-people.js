#!/usr/bin/env node
// 5-1 Two-Seat Car: the computer in one seat, a simulated person in the other. Times each stretch, and says where a pair hangs.
//   at the wheel (Pip): good     steers along the lane, 0.3 s late        late     0.6 s late and only every half second
//                       wander   pulls the wheel a wrong way now and then nap      lets go for 7 s now and then
//                       wide     likes the grass beside the road          honker   good, honks all the time
//   on the pedals (Bo): floor    never lets go of the gas                 timid    short taps on the gas
//                       stopgo   stops for a while now and then           holds    holds the brake in place of pumping it
//                       back     reverses now and then                    noturbo  good, never uses the turbo
// Usage: node tools/w5/car-people.js [--styles=good,late] [--seeds=1,2] [--max=900] [--trace=1] [--watch: draws it and reports every bug, see watch.js]
'use strict';
const path = require('path'), { chromium } = require('playwright'), watch = process.argv.includes('--watch') && require('./watch');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const WHEEL = ['good', 'late', 'wander', 'nap', 'wide', 'honker'], PEDALS = ['floor', 'timid', 'stopgo', 'holds', 'back', 'noturbo'];
const styles = opt('styles', [...WHEEL, ...PEDALS].join()).split(','), seeds = opt('seeds', '1').split(',').map(Number), max = +opt('max', 900), trace = +opt('trace', 0);

(async () => {
  const b = await chromium.launch(), jobs = []; for (const s of styles) for (const k of seeds) jobs.push([s, k]);
  const run = async () => {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('E', e.message.slice(0, 200)));
    await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html?lumen=0'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G); if (watch) await watch.on(p);
    for (let j; (j = jobs.shift());) {
      const r = await p.evaluate(([style, seed, max, trace, wheel]) => {
        const P = window.__pipbo, G = P.G, DT = P.DT; window.requestAnimationFrame = () => 0; G.manual = true; let q = seed * 7919 + 13; const rnd = Math.random = () => { q = (q + 0x6d2b79f5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        G.cpuOn = wheel ? [false, true] : [true, false]; P.CPU.filter = null; P.CPU.errs.clear(); P.loadLevel(P.LEVELS.findIndex(l => l.mode === 'car')); G.introT = 0;
        const st = G.mst, me = G.players[wheel ? 0 : 1], inp = me.input, past = [], tags = ['zebra', 'farm', 'burger', 'hill', 'tunnel', 'snap', 'harbor', 'ferryOut', 'bridge', 'beach', 'camp'], split = [], log = [], said = {};
        let t = 0, next = 0, mood = 0, moodT = 3, last = 0, still = 0, hang = [], act = 0, pumpT = 0;
        const clear = () => { inp.left = inp.right = inp.up = inp.down = false; };
        const point = a => { clear(); const k = Math.round(a / (Math.PI / 4)), x = Math.round(Math.cos(k * Math.PI / 4)), y = Math.round(Math.sin(k * Math.PI / 4)); inp.left = x < 0; inp.right = x > 0; inp.up = y < 0; inp.down = y > 0; };
        while (t < max && G.mode === 'play' && !st.parked) {
          const c = st.car, F = st.ferry; past.push({ x: c.x, y: c.y, a: c.a, s: c.s, l: c.l, v: c.v }); const lag = style === 'late' ? 0.6 : 0.3; while (past.length > lag / DT) past.shift(); const o = past[0];
          moodT -= DT; if (moodT <= 0) { mood = !mood; moodT = mood ? ({ nap: 7, wander: 1.1, stopgo: 5, back: 2.2 }[style] || 2) : 5 + rnd() * 9; act = rnd() * 6.28; }
          if (t >= next) {
            if (wheel) {
              next = t + (style === 'late' ? 0.5 : 0.18); const l = style === 'wide' && still < 4 && F.state !== 'sail' && c.s < tripS('bridge', -300) ? 72 : 22; const inWay = st.cars.find(v => v.on && !v.gone && !v.cross && v.v < 20 && v.s > o.s && v.s - o.s < 170 && Math.abs(v.l - o.l) < 40), lane = inWay ? (inWay.l > 20 ? inWay.l - 50 : inWay.l + 50) : l; let to = tripPos(o.s + 90 + Math.abs(o.v) * 0.35, lane); if (F.state === 'sail' || (F.state === 'wait' && c.s > tripS('pier', 40))) to = { x: 8430, y: o.y + 100 }; if (c.s > tripS('camp', -240)) to = st.park; if (Math.abs(c.s - tripS('bridge')) < 460) to = tripPos(o.s + 140, 0);
              const ta = Math.atan2(to.y - o.y, to.x - o.x), d = tripWrap(ta - o.a); clear(); if (Math.abs(d) > 0.1 && Math.hypot(to.x - o.x, to.y - o.y) > 30) point(Math.abs(d) < 0.5 ? o.a + Math.sign(d) * 0.62 : ta);
              if (mood && style === 'nap') clear(); if (mood && style === 'wander') point(act); if (style === 'honker') inp.act = !inp.act, me.pendingAct = true; else if (st.mobs.some(m => m.go && !m.done && m.s > c.s && m.s - c.s < 150) && rnd() < 0.3) me.pendingAct = true;
            } else {
              next = t + 0.14; clear(); const say = tripAt(c.s + 120), bend = Math.abs(say.k) > 0.003, nose = Math.abs(tripWrap(o.a - tripAt(o.s + 20).a)), stop = st.stops.find(q => !q.done), d = stop ? stop.s - o.s : 1e9, car = still < 3 && st.cars.some(v => v.on && !v.gone && !v.cross && v.s > c.s && v.s - c.s < 100 && Math.abs(v.l - c.l) < 34);
              if (F.state === 'sail') { const dy = o.y - F.y; if (dy > 26) (Math.sin(c.a) > 0 ? inp.down = true : inp.up = true); else if (dy < -26) inp.up = true; else inp.down = Math.abs(c.v) > 8; if (style === 'floor' && t % 6 < 1) inp.up = true; }
              else if (F.state === 'wait' && c.s > tripS('pier', -120)) { const e = F.y - o.y; if (e > 60) inp.up = c.v < 90; else inp.down = c.v > 3; }
              else if (d < 170 && d > -60) { if (d < 26 + c.v * 0.3) inp.down = c.v > 2; else inp.up = c.v < 80; if (d < -34) { inp.up = false; inp.down = true; } }
              else if (c.s > tripS('camp', -300)) { const e = Math.hypot(st.park.x - o.x, st.park.y - o.y); if (e < 40) inp.down = c.v > 2; else inp.up = c.v < e * 0.9; }
              else if (st.brk === 'gone') { if (style === 'holds') inp.down = true; else { pumpT -= 0.14; if (c.v > 190 && pumpT <= 0) { inp.down = true; pumpT = 0.3; } } }
              else { inp.up = style === 'floor' || (!(bend && c.v > 190) && (nose < 0.9 || still > 3) && !car); if (car && style !== 'floor') inp.down = c.v > 60; if (style === 'timid') inp.up = inp.up && t % 0.9 < 0.4; }
              if (st.bell && !st.landed && style !== 'noturbo' && tripS('bridge') - c.s < 420 && c.s < tripS('bridge') && st.fuel > 0.3 && c.boost <= 0) me.pendingAct = true; if (st.bell && !st.landed && F.state !== 'sail' && c.s > tripS('bridge', -900)) inp.up = true;
              if (mood && style === 'stopgo' && F.state !== 'sail') { clear(); inp.down = c.v > 0; } if (mood && style === 'back' && F.state !== 'sail') { clear(); inp.down = true; }
            }
          }
          P.step(DT); t += DT; if (c.s > last + 30) { last = c.s; if (still > 14) hang.push(`${Math.round(still)} s at ${Math.round(last)}`); still = 0; } else still += DT;
          while (split.length < tags.length && c.s >= tripS(tags[split.length])) split.push(Math.round(t));
          for (const w of G.players) if (w.id !== me.id && w.cpuSay && w.cpuSay.str) said[w.cpuSay.str] = 1;
          if (trace && Math.floor(t / trace) !== Math.floor((t - DT) / trace)) log.push([t.toFixed(0), 's' + Math.round(c.s), 'l' + Math.round(c.l), 'v' + Math.round(c.v), 'a' + tripWrap(c.a - c.ra).toFixed(1), F.state, st.brk, st.cars.filter(v => v.on && !v.gone && Math.abs(v.s - c.s) < 160).map(v => `${v.kind}(${Math.round(v.s - c.s)},${Math.round(v.l)},v${Math.round(v.v)})`).join('')].join(' '));
        }
        for (let i = 0; i < 480 && st.parked; i++) P.step(DT);
        if (still > 14) hang.push(`${Math.round(still)} s at ${Math.round(last)} (end)`); clear();
        return { ok: !!st.parked, t: Math.round(t), dents: st.dents, falls: G.falls, tries: st.bridgeTries, got: st.got, split: split.map((s, i) => tags[i] + ' ' + s).join(', '), hang, errs: [...P.CPU.errs], log };
      }, [j[0], j[1], max, trace, WHEEL.includes(j[0])]);
      const bugs = watch ? await watch.take(p) : []; if (watch) console.log(`${r.ok && !bugs.length ? 'CLEAN' : 'BUG  '} 5-1 ${bugs.long} ${bugs.join(' | ')}`);
      console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${WHEEL.includes(j[0]) ? 'Pip' : 'Bo '} ${j[0].padEnd(8)} seed ${j[1]}: ${r.t} s, ${r.dents} dents, ${r.falls} splashes, ${r.got} snacks${r.hang.length ? ' | hangs: ' + r.hang.join('; ') : ''}${r.errs.length ? ' | ' + r.errs.join() : ''}\n       ${r.split}`); if (trace) console.log(r.log.join('\n'));
    }
    await p.close();
  };
  await Promise.all([run(), run(), run()]); await b.close();
})();
