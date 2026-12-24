#!/usr/bin/env node
// The computer opponent of 17-4 Vine Swing against person-like players: whole matches, best of 5, from the first vine to the drum.
//   good   swings and lets go as it should        late   lets go 0.15 to 0.5 s after it should        early  lets go as soon as it can
//   wait   puts the controller down for 3 to 7 s now and then       mash   presses random buttons       back   steers left in the air, swings the wrong way now and then
//   dive   holds down now and then (dives past the vines)            idle   never touches the controller
// Usage: node tools/w17/vine-people.js [--styles=good,late] [--human-is=0,1] [--seeds=1] [--skill=normal] [--max=600] [--draw=0.5] [--twist=monkey] [--log=T0:T1:EVERY]
// Prints the score, how long the match took, what each did, and every fault: a hero that left the picture
// (but for the one who is left behind by the other's last leap) or went behind the words at the top,
// got no further for 12 s (easy: 20 s), a number that is not a number, a round without an end, an error (the level is also drawn every --draw seconds).
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.slice(2).find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const styles = opt('styles', 'good,late,early,wait,mash,back,dive,idle').split(','), who = opt('human-is', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').map(Number);
const skill = opt('skill', 'normal'), maxT = +opt('max', 600), draw = +opt('draw', 0.5), twist = opt('twist', ''), log = opt('log', '-1:-1:1').split(':').map(Number);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => (m.type() === 'error' || /Lighting is off/.test(m.text())) && errs.push(m.text()));
  await page.addInitScript(() => {
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let r = gen(1); const other = gen(777);
    window.__seed = n => { r = gen(n >>> 0 || 1); }; window.__play = true;
    Math.random = () => (window.__play ? r() : other());
    window.requestAnimationFrame = () => 0;
  });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html'));
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  let bad = 0;
  for (const style of styles) for (const hid of who) for (const seed of seeds) {
    errs.length = 0;
    const r = await page.evaluate(async ({ style, hid, seed, skill, maxT, draw, twist, log }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.mode === 'vine'), R = Math.random, DT = P.DT, Cam = P.Cam, KEYS = ['left', 'right', 'down', 'jump', 'act'];
      window.__seed(seed * 104729 + hid * 77 + style.length * 1301);
      G.manual = true; G.cpuOn = [true, true]; P.CPU.skillOf = [skill, skill]; if (style !== 'good') P.CPU.skillOf[hid] = 'normal'; P.CPU.errs.clear(); P.MODES.vine.testTwist = twist || null; P.MODES.vine.rand = R;
      let pause = 0, next = 3, wild = null, hop = -1, t = 0;
      P.CPU.filter = (p, o, dt) => {
        if (p.id !== hid) return o;
        t += dt; const q = G.mst.q && G.mst.q[hid]; if (!q || style === 'good') return o;
        if (style === 'idle') return {};
        if (style === 'late') { if (o.jump && hop < 0) hop = 0.15 + R() * 0.35; const k = Object.assign({}, o, { jump: false }); if (hop >= 0) { hop -= dt; if (hop < 0) k.jump = true; } return k; }
        if (style === 'early') return { right: q.mode === 'fly' || q.w >= 0, left: q.mode !== 'fly' && q.w < 0, jump: q.mode === 'swing' && Math.floor(t * 3) % 2 === 0 };
        if (style === 'wait') { if (pause > 0) { pause -= dt; return {}; } next -= dt; if (next <= 0) { pause = 3 + R() * 4; next = 4 + R() * 6; } return o; }
        next -= dt;
        if (next <= 0) { next = 0.25 + R() * 0.7; const k = R(); wild = style === 'mash' ? Object.fromEntries(KEYS.map(z => [z, R() < 0.35])) : k < 0.35 ? (style === 'dive' ? { down: true, right: true } : { left: true, jump: R() < 0.3 }) : null; }
        return wild || o;
      };
      delete G.results[i]; P.loadLevel(i); G.introT = 0;
      const slow = skill === 'easy' ? 20 : 12, trace = [], faults = [], say = m => { if (faults.length < 12) faults.push(m); }, far = [0, 0], since = [0, 0], out = [0, 0], high = [0, 0], rounds = [], was = [0, 0], modeT = [0, 0], modeX = [0, 0], mode = ['', ''], boing = [0, 0]; let n = 0, live = 0, lead = 0, last = 0, phase = '';
      for (; n < maxT / DT && G.mode === 'play'; n++) {
        P.step(DT); const now = n * DT, st = G.mst, m = G.match; if (!st.q) continue;
        if (m.phase !== phase) { phase = m.phase; if (phase === 'live') { live = 0; far.fill(0); since.fill(now); } if (phase === 'end') rounds.push(`${st.twist} ${live.toFixed(0)}s ${['Pip', 'Bo'][m.end.winner] || JSON.stringify(m.end.winner)}`); }
        if (phase === 'live') { live += DT; if (live > 150) { say(`${now.toFixed(0)} s: round ${st.n} has no end`); break; } }
        st.q.forEach((q, k) => {
          if (![q.x, q.y, q.vx, q.vy, q.a, q.w, q.r].every(Number.isFinite)) { say(`${now.toFixed(1)} s: ${k} not a number in ${q.mode}`); return; }
          if (q.mode !== mode[k] || st.stat.boing[k] !== boing[k]) { boing[k] = st.stat.boing[k]; mode[k] = q.mode; modeT[k] = 0; modeX[k] = q.x; } modeT[k] += DT; if (modeT[k] > 4 && Math.abs(q.x - modeX[k]) < 600 && !['swing', 'land'].includes(q.mode) && phase === 'live') { say(`${now.toFixed(1)} s: ${k} ${q.mode} for 4 s at ${q.x | 0},${q.y | 0}`); modeT[k] = -99; }
          const X = Cam.sx(q.x), Y = Cam.sy(q.y + 14), o = st.q[1 - k], leap = o.x > st.C.gold.x + 200 && o.x > q.x, off = !leap && X < 14 || X > 946 || Y < 10 || Y > 535, hud = Y < 58 && X > 300 && X < 660; if (phase !== 'live') return;
          out[k] = off ? out[k] + DT : 0; if (out[k] > 0.25) { say(`${now.toFixed(1)} s: ${k} out of the picture (${X | 0},${Y | 0}) ${q.mode}`); out[k] = -5; }
          high[k] = hud ? high[k] + DT : 0; if (high[k] > 0.5) { say(`${now.toFixed(1)} s: ${k} behind the score (${X | 0},${Y | 0}) ${q.mode}`); high[k] = -5; }
          if (q.x > far[k] + 60) { far[k] = q.x; since[k] = now; } if (now - since[k] > slow && k !== hid) { say(`${now.toFixed(1)} s: the computer got no further for ${slow} s at ${q.x | 0},${q.y | 0} ${q.mode}`); since[k] = now; }
        });
        if (now >= log[0] && now <= log[1] && n % Math.round(log[2] / DT) === 0) trace.push(now.toFixed(2) + ' ' + phase + ' zoom ' + Cam.z.toFixed(2) + st.q.map((q, k) => ` | ${q.mode} ${q.x | 0},${q.y | 0} v ${q.vx | 0},${q.vy | 0} on screen ${Cam.sx(q.x) | 0}${q.toss ? ' toss' : ''}`).join(''));
        if (draw && now - last >= draw) { last = now; window.__play = false; P.render(DT); window.__play = true; if (n % 240 < 60) await new Promise(q => setTimeout(q, 0)); }
      }
      const s = G.mst.stat, m = G.match; for (const e of P.CPU.errs) say('brain: ' + e); P.CPU.filter = null;
      return { over: m.phase === 'over', score: m.wins ? m.wins.join('-') : JSON.stringify(m.score), time: n * DT, rounds, faults, trace, s: { lets: s.lets, wet: s.wet, taxi: s.taxi, skips: s.skips, boing: s.boing, mail: s.mail } };
    }, { style, hid, seed, skill, maxT, draw, twist, log });
    const ok = r.over && !r.faults.length && !errs.length; if (!ok) bad++;
    console.log(`${ok ? 'ok ' : 'BAD'} ${style.padEnd(5)} person ${['Pip', 'Bo '][hid]} s${seed} ${r.over ? 'over' : 'NOT OVER'} ${r.score} in ${r.time.toFixed(0)} s: ${r.rounds.join(', ')} | ${JSON.stringify(r.s).replace(/"/g, '')}`);
    for (const l of r.trace) console.log('    ' + l);
    for (const f of [...r.faults, ...errs.slice(0, 3).map(e => 'ERR ' + e.slice(0, 300))]) console.log('    ' + f);
  }
  console.log(bad ? bad + ' with a fault' : 'no faults'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
