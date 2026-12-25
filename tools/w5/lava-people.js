#!/usr/bin/env node
// 5-4 Rising Lava with person-like partners: the computer plays one character and believes the other one is a person,
// who is played by the computer's own brain through a filter that makes it play like a person (as tools/w33/stuck.js).
//   node tools/w5/lava-people.js [--human=lag,eager,slow] [--seeds=1,2,3] [--max=900] [--human-is=0,1] [--watch: draws it and reports every bug, see watch.js]
//   lag    plays its role well, but reacts at the computer's Easy speed and stands still 0.2-0.6 s before each jump
//   eager  plays its role, but every 4-12 s often runs off to one side for 1-3 s, jumping now and then (an excited kid)
//   (--where also writes down the last 45 s when they get nowhere for that long)
//   --trace=2,75,120  writes down every 2 s from 75 to 120 s: where both are (column,row of the part), what each is about, the lava, which steps stand
//   nap    plays its role well, but puts the keys down for 7-14 s every 25 to 50 s
//   --where  also lists those stuck spots: when, where both stand, and what the computer stands on or waits for
//   slow   plays its role, but holds still for 2-5 s every 8-15 s and walks at about half speed (a younger player)
// Prints per run: cleared or not, the time, the ouches, each part's time, the closest the lava came, how many
// "stuck" spots (8 s or more where the computer's character moves less than 24 px), and the computer's busiest second
// of key changes (left/right/jump/down flips; a person can't read more than about 10 a second).
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2), watch = args.includes('--watch') && require('./watch');
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const humans = opt('human', 'lag,eager,slow').split(','), seeds = opt('seeds', '1,2,3').split(',').map(Number);
const maxT = +opt('max', 900), trace = opt('trace', ''), humanIs = opt('human-is', '0,1').split(',').map(Number);
(async () => {
  const browser = await chromium.launch();
  const jobs = humans.flatMap(hum => humanIs.flatMap(hid => seeds.map(seed => [hum, hid, seed])));
  const run = async () => {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => {
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let r = gen(1); window.__seed = n => { r = gen((n >>> 0) || 1); }; Math.random = () => r();
  });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); if (watch) await watch.on(page);
  while (jobs.length) {
    const [hum, hid, seed] = jobs.shift(); errs.length = 0;
    const r = await page.evaluate(async ({ hum, hid, seed, maxT, trace }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.name === 'Rising Lava');
      window.__seed(seed * 104729);
      G.manual = true; G.cpuOn = [true, true]; P.CPU.skillOf = ['normal', 'normal']; if (hum === 'lag') P.CPU.skillOf[hid] = 'easy';
      const h = { q: [], hold: 0, next: 8 + Math.random() * 7, run: 0, rdir: 1, rnext: 4 + Math.random() * 6, half: 0 };
      P.CPU.filter = (p, out, dt) => {
        if (p.id !== hid) return out;
        if (hum === 'lag') {
          // a careful person: thinks a moment before each new thing (Easy's reaction time) and stands still for 0.2-0.6 s
          // before each jump. (Delaying every key would be wrong: in the air people steer the jump they planned.)
          if (!out.jump || !p.grounded) { h.jt = 0; h.wait = 0.2 + Math.random() * 0.4; return out; }
          h.jt = (h.jt || 0) + dt;
          return h.jt < h.wait ? Object.assign({}, out, { jump: false, left: false, right: false }) : out;
        }
        if (hum === 'eager') {
          h.rnext -= dt;
          if (h.rnext <= 0) { h.rnext = 4 + Math.random() * 8; if (Math.random() < 0.6) { h.run = 1 + Math.random() * 2; h.rdir = Math.random() < 0.5 ? -1 : 1; } }
          if (h.run > 0) { h.run -= dt; return { left: h.rdir < 0, right: h.rdir > 0, jump: Math.random() < 0.6 * dt }; }
          return out;
        }
        if (hum === 'nap') { // puts the keys down for a while: what does the computer do meanwhile?
          h.next -= dt; if (h.next < 0) { h.hold = 7 + Math.random() * 7; h.next = h.hold + 25 + Math.random() * 25; }
          if (h.hold > 0) { h.hold -= dt; return {}; }
          return out;
        }
        if (hum === 'slow') {
          if (h.hold > 0) { h.hold -= dt; return {}; }
          h.next -= dt; if (h.next <= 0) { h.hold = 2 + Math.random() * 3; h.next = 8 + Math.random() * 7; }
          h.half = (h.half + dt) % 0.2;
          if (h.half > 0.1 && p.grounded && (out.left || out.right) && !out.down) return Object.assign({}, out, { left: false, right: false });
          return out;
        }
        return out;
      };
      // the computer under test must believe its partner is a person (as in 1-player mode)
      const B = P.CPU.brains.lava, think0 = B.think;
      let mind = null, mind2 = null; B.think = function (s, p, o, dt, info) { if (p.id !== hid) mind = s; else mind2 = s; return think0.call(this, s, p, o, dt, p.id === hid ? info : Object.assign({}, info, { partnerCpu: false })); };
      delete G.results[i];
      P.loadLevel(i);
      const cpu = G.players[1 - hid];
      const pos = () => ({ x: cpu.x, y: cpu.y });
      let anchor = Object.assign(pos(), { t: 0 }), n = 0, flagged = false, stuck = 0, spots = [], lately = [], far = -1e9, farT = 0, caught = false, flips = 0, at = '', win = [], last = null, close = 1e9;
      const steps = Math.round(maxT / P.DT);
      while (n < steps && G.mode === 'play') {
        for (let k = 0; k < 240 && G.mode === 'play'; k++, n++) {
          P.step(P.DT);
          const t = n * P.DT, st = G.mst;
          const q = pos();
          const all = trace[0] && t > (trace[1] || 0) && t < (trace[2] || 1e9) && n % Math.round(trace[0] / P.DT) === 0; if (all || n % 60 === 0) { const S = st.secs[st.sec], w = a => `${Math.round(a.x / 30) - 4},${Math.round(S.floorR - (a.y + a.h) / 30)}${a.grounded ? '' : '^'}`, J = a => (a && a.job ? `${a.job.kind} ${a.job.c === undefined ? '' : a.job.c - 4 + ',' + (S.floorR - a.job.r - 1)}` : '-'); (all ? spots : lately).push(`${t.toFixed(1)} computer ${w(cpu)} ${J(mind)}  person ${w(G.players[hid])} ${J(mind2)}  lava ${Math.round((st.lavaY - Math.max(...G.players.map(a => a.y + a.h))) / 30)} under, built ${Object.keys(st.groups).filter(g => st.groups[g].sec === st.sec && st.groups[g].state === 'on').join('')}`); }
          if (lately.length > 90) lately.shift(); const d = st.sec * 1e5 - Math.max(...G.players.map(a => a.y)); if (d > far + 12 || st.phase !== 'climb') { far = d; farT = t; } else if (t - farT > 45 && !caught) { caught = true; spots.push('no way up for 45 s:', ...lately); }
          if (Math.hypot(q.x - anchor.x, q.y - anchor.y) > 24) { anchor = Object.assign(q, { t }); flagged = false; }
          else if (t - anchor.t > 8 && !flagged) { flagged = true; stuck++; const hp = G.players[hid], S = st.secs[st.sec], row = q2 => Math.round(S.floorR - (q2.y + q2.h) / 30), on = st.buttons.find(b => b.owner === cpu.id && Math.abs(b.c * 30 + 15 - cpu.x - cpu.w / 2) < 30 && Math.abs((b.r + 1) * 30 - cpu.y - cpu.h) < 34); spots.push(`${Math.round(t)}s part ${st.sec + 1} ${st.phase}: computer (${mind && mind.job ? mind.job.kind : 'no job'}) col ${Math.round(cpu.x / 30)} row ${row(cpu)}${on ? ' at button ' + on.group + (on.hold ? ' (hold)' : '') + (on.latched || on.down ? ' down' : ' up') : ''}, person col ${Math.round(hp.x / 30)} row ${row(hp)}, lava ${Math.round((st.lavaY - cpu.y - cpu.h) / 30)} rows under`); }
          const key = cpu.input ? ['left', 'right', 'jump', 'down'].map(k2 => (cpu.input[k2] ? 1 : 0)).join('') : '';
          if (last != null && key !== last) win.push(t);
          last = key; while (win.length && win[0] < t - 1) win.shift(); if (win.length > flips) { flips = win.length; at = `part ${st.sec + 1} ${st.phase} at ${Math.round(t)} s`; }
          if (st.started && st.wait <= 0 && st.phase === 'climb' && G.mode === 'play') {
            const lf = Math.max(...G.players.map(p => (p.alive ? p.y + p.h : -1e9)));
            close = Math.min(close, st.lavaY - lf);
          }
        }
        await new Promise(res => setTimeout(res, 0));
      }
      for (let i = 0; i < 480 && G.mode !== 'play'; i++) P.step(P.DT);
      P.CPU.filter = null; B.think = think0;
      const res = G.results[i], st = G.mst;
      return { done: !!res, time: res ? Math.round(res.time) : null, room: st.sec, ouches: st.ouches, hooked: st.hooked || 0, towers: (st.partT || []).map(x => Math.round(x)), stuck, spots, flips, at, close: Math.round(close) };
    }, { hum, hid, seed, maxT, trace: trace.split(',').map(Number) });
    const bugs = watch ? await watch.take(page) : []; if (watch) console.log(`${r.done && !bugs.length ? 'CLEAN' : 'BUG  '} 5-4 ${bugs.long} ${bugs.join(' | ')}`);
    console.log(`${hum.padEnd(5)} person=${['Pip', 'Bo'][hid]} s${seed}: ${r.done ? 'CLEARED ' + r.time + 's' : 'NOT done, part ' + (r.room + 1)}  ouches ${r.ouches}  hooked plates ${r.hooked}  parts ${r.towers.join('/')}  closest ${r.close}px  stuck ${r.stuck}  key flips ${r.flips}/s (${r.at})${errs.length ? '  ERR ' + errs[0] : ''}`);
    if (args.includes('--where') || trace) for (const q of r.spots) console.log('      ' + q);
  }
  await page.close();
  };
  await Promise.all([run(), run(), run()]); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
