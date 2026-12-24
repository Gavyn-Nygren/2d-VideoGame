#!/usr/bin/env node
// World 6 with a person-like player beside the computer (1-player mode), or against it in 6-2 Tug of War and 6-4 Sumo Bounce.
// A person presses a key a moment after they should and lets go of it in time, and throws and stops a little beside the mark.
//   good     0.2 s late, 25 px off
//   slow     0.45 s late, 45 px off, stops to look for 1 to 3 s now and then, and once in a while for 8 s
//   wander   0.3 s late, walks off somewhere for 2 to 5 s now and then, presses jump and the button for nothing
//   takes    0.3 s late; every 20 s it goes and does for 7 s what the computer does, in the same place
//   rush     never waits: runs as far ahead as it can whenever there is nothing in its hands (6 s of sense after the computer called)
//   sleepy   stands still for 12 s of every 25 s
//   mash     plays well, but hammers on the button and jumps for joy all the time
//   lost     runs about near the computer and does nothing useful; only when the computer calls it helps for 9 s
//   tail     always goes and stands where the computer is; only when the computer calls it helps for 9 s
//   mix      somebody else every 12 to 25 s (all of the above)
//   (6-2 and 6-4 know good, slow, wander, sleepy and mash; the numbers are then who won, the rounds, and the longest round)
// Usage: node tools/w6/people.js <6-1|6-2|6-3|6-4> [good,slow,...] [--skill=easy,normal,hard: the opponent's] [--as=0,1] [--seeds=1,2] [--max=600] [--log] [--part=N] [--shots=dir --at=20,31.5]
//        --as    whom the person plays: 0 Pip, 1 Bo       --part  6-1: starts at this stop (0 to 3)
//        TRACE='(st, G, P) => st.t' (with --every=1)  prints that every so many seconds of play
//        --draw=N  also draws a picture every N seconds of play, to find what goes wrong only there
//        --log   everything the computer says, and every stretch of 15 s without progress
// A run counts as clean (ok) when it came to its end with no error and no stretch of 90 s without progress.
// Prints how it ended, the numbers of the end card, the longest stretch without progress, how often the computer turned
// round in a second (above 2 it dithers) and how long it stood still while there was something to do.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, plain = args.filter(a => !a.startsWith('--'));
const code = plain[0] || '6-1', kinds = (plain[1] || (/^6-[24]$/.test(plain[0] || '') ? 'good,slow,wander,sleepy' : 'good,slow,wander,rush,takes,sleepy,mash,lost,tail,mix')).split(','), as = opt('as', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').map(Number), max = +opt('max', 600), part = opt('part', ''), shots = opt('shots', ''), at = opt('at', '').split(',').filter(Boolean).map(Number), many = +opt('jobs', 3);
(async () => {
  const browser = await chromium.launch(), all = [];
  const vs = code === '6-2' || code === '6-4', run = async (kind, who, seed, skill) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    await page.evaluate(({ code, kind, who, seed, part, vs, skill, draw }) => {
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      let s0 = (seed * 7919 + who * 104729) >>> 0 || 1; const rnd = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; }; Math.random = rnd;
      const P = window.__pipbo, G = P.G, R = rnd, DT = P.DT, train = code === '6-3', mode = { '6-1': 'monster', '6-2': 'tug', '6-3': 'train', '6-4': 'sumo' }[code];
      const KS = { good: { lag: 0.2, off: 25 }, slow: { lag: 0.45, off: 45, idle: 0.1, long: 0.02 }, wander: { lag: 0.3, off: 35, odd: 0.12, press: 0.25 }, rush: { lag: 0.2, off: 30, rush: 1 }, takes: { lag: 0.3, off: 30, takes: 1 }, sleepy: { lag: 0.3, off: 30, sleepy: 1 }, mash: { lag: 0.2, off: 30, mash: 1 }, lost: { lag: 0.3, off: 40, lost: 1, calls: 9 }, tail: { lag: 0.3, off: 40, takes: 2, calls: 9 } }, KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'];
      let K = KS[kind] || KS.good, turn = 0; const M = { want: {}, rest: 0, asked: 0, odd: 0, press: 0, pressT: 0 }, own = {}, log = window.__log = { say: {}, still: 0, turns: 0, turnT: 0, worst: 0, worstAt: 0, stuck: [], stack: [] };
      const at = p => (train ? [rlyHX(p), rlyHY(p)] : [p.x + p.w / 2, p.y + p.h]);
      // what a person does with what they know (auto: the level's own idea of a good move)
      const person = (p, auto) => {
        const st = G.mst, h = st.hero && st.hero[who], o = G.players[1 - who], [x, y] = at(p), [ox, oy] = at(o);
        if (kind === 'mix' && (turn -= DT) <= 0) { turn = 12 + R() * 13; const all = Object.keys(KS); K = KS[all[Math.floor(R() * all.length)]]; M.rest = M.odd = 0; }
        let out = {}; for (const k of KEYS) {
          const q = M.want[k] || (M.want[k] = { t: -1, hold: 0, was: false }), tap = k === 'jump' || k === 'act'; if (auto[k] && !q.was && q.t < 0) q.t = K.lag * (vs ? (k === 'act' ? 0.12 : 0.6) : k === 'jump' ? 0.25 : 1) * (0.7 + R() * 0.6); q.was = !!auto[k];
          if (q.t >= 0) { q.t -= DT; if (!auto[k] && !tap) q.t = -1; else if (q.t < 0) q.hold = tap ? 0.1 : 0; } q.hold -= DT; if (q.t < 0 && (auto[k] || q.hold > 0)) out[k] = true; }
        if (!train && own.aim !== undefined && own.aim !== M.aim) own.aim = M.aim = own.aim + (R() + R() + R() - 1.5) * 1.6 * K.off; // (nobody throws to the pixel)
        if (M.rest > 0) { M.rest -= DT; return {}; } if (K.idle && R() < K.idle * DT) M.rest = 1 + R() * 2; if (K.long && R() < K.long * DT) M.rest = 8; if (K.sleepy && G.time % 25 < 12 && G.time > 5) return {};
        if (M.odd > 0) { M.odd -= DT; out = {}; if (M.ox) out[M.ox > 0 ? 'right' : 'left'] = true; if (train && M.oy) out[M.oy > 0 ? 'down' : 'up'] = true; if (!train && p.grounded && R() < DT) out.jump = true; } else if (K.odd && R() < K.odd * DT) { M.odd = 2 + R() * 3; M.ox = Math.floor(R() * 3) - 1; M.oy = Math.floor(R() * 3) - 1; }
        if (K.press) { if (M.pressT > 0) { M.pressT -= DT; out.act = true; } else if (R() < K.press * DT) M.pressT = 0.1 + R() * 0.5; }
        if (K.mash) { if (R() < 7 * DT) M.hit = 0.06; M.hit = (M.hit || 0) - DT; if (M.hit > 0 && !(train ? h.hold : h.hold)) out.act = !out.act; if (R() < 0.8 * DT) M.hop = 0.2; M.hop = (M.hop || 0) - DT; if (M.hop > 0) out.jump = true; }
        if (vs) return out;
        const busy = train ? h.rails > 0 || h.hold : h.tray.length || h.hold || h.hand;
        const bub = P.CPU.bubbles[1 - who]; if (bub && bub.t > 0) M.asked = K.calls || 6; M.asked -= DT; if (K.rush && !busy && M.asked <= 0) { out = Object.assign({}, out); if (train) { const e = rlyCar(st.trains[0], 0); if (x < e.x + 560) { out.right = true; out.left = false; } } else if (st.phase === 'feed' || st.phase === 'full') {
          out.right = x < (st.stop === 1 ? st.mon[1].x - 110 : 1e9); out.left = false; if (st.stop === 1) { const q = st.pads.find(q => q.m.on[who]), edge = q ? q.m.x + q.m.w : 2730; out.jump = p.grounded ? out.right && edge - x < 26 && edge > x : p.vy < 0; if (p.vy > 60 && st.pads.some(q => Math.abs(x - q.x) < q.w / 2 - 12)) out.right = false; } // (from pad to pad, and down on the one below)
        } }
        if (K.lost && M.asked <= 0) { M.lostT = (M.lostT || 0) - DT; if (M.lostT <= 0) { M.lostT = 0.4 + R() * 1.6; M.ox = Math.floor(R() * 3) - 1; M.oy = Math.floor(R() * 3) - 1; if (Math.abs(ox - x) > 420) M.ox = Math.sign(ox - x); } out = {}; if (M.ox) out[M.ox > 0 ? 'right' : 'left'] = true; if (train && M.oy) out[M.oy > 0 ? 'down' : 'up'] = true; if (!train && R() < 0.5 * DT) M.hop = 0.3; M.hop = (M.hop || 0) - DT; if (M.hop > 0) out.jump = true; if (R() < 0.4 * DT) out.act = true; return out; }
        if (K.takes && (K.takes > 1 ? M.asked <= 0 : G.time % 20 > 13)) { const dx = ox - x, dy = oy - y; out = { act: !!o.input.act, jump: !!o.input.jump, down: false }; if (Math.abs(dx) > 10) out[dx > 0 ? 'right' : 'left'] = true; if (train && Math.abs(dy) > 10) out[dy > 0 ? 'down' : 'up'] = true; }
        return out;
      };
      // how far the level is (any rise counts as progress)
      const far = () => { const st = G.mst; if (vs) return G.match ? G.match.history.length + (G.match.phase === 'live' ? 0.5 : 0) : 0; if (train) return st.trains.reduce((a, t) => a + (t.odo || 0), 0) / 60 + (st.home ? st.home.length * 3 : 0) + st.n.laid * 0.2; const F = st.fin; return st.stop * 1000 + ({ feed: 0, full: 400, board: 500, ride: 600, fly: 700 }[st.phase] || 0) + st.mon[Math.min(st.stop, 3)].eaten * 20 + (st.phase === 'ride' ? st.wag.m.x / 100 : 0) + (F ? ['wake', 'dish', 'fly1', 'empty', 'push', 'aboard', 'fly', 'belly', 'burp', 'end'].indexOf(F.state) * 40 + F.dish * 300 + F.pile.length * 5 : 0); };
      G.manual = true; G.cpuOn = [who !== 0, who !== 1]; if (vs) { P.CPU.skillOf = [0, 1].map(k => (k === who ? 'normal' : skill)); } P.CPU.filter = null; let best = -1, since = 0, dir = 0;
      const press = () => {
        const p = G.players[who], i = p.input, auto = p.alive || vs ? P.CPU.brains[mode].think(own, p, G.players[1 - who], DT, { skill: vs ? ({ slow: 0.35, wander: 0.6, sleepy: 0.6 }[kind] || 0.7) : 1, partnerCpu: false, patience: 4, mst: G.mst }) || {} : {}, o = person(p, auto);
        for (const k of KEYS) i[k] = !!o[k]; if (i.left && i.right) i.right = false; P.CPU.last[who] = Object.assign({}, i); if (i.jump && !p.prevJump) p.pendingJump = true; p.prevJump = i.jump; if (i.act && !p.prevAct) p.pendingAct = true; p.prevAct = i.act;
      };
      if (part !== '' && mode === 'monster') MODES.monster.testStop = +part;
      P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0;
      window.__go = until => {
        for (; G.time < until && G.mode === 'play';) {
          press(); P.step(DT); G.clock += DT; const st = G.mst, c = G.players[1 - who]; if (!st || G.mode !== 'play') break;
          const f = far(); if (f > best + 0.01) { best = f; if (since > log.worst) { log.worst = since; log.worstAt = G.time; } if (since > 15) log.stuck.push(Math.round(G.time - since) + '-' + Math.round(G.time)); since = 0; } else since += DT;
          const d = c.input.left ? -1 : c.input.right ? 1 : 0; if (d) { if (dir && d !== dir) log.turns++; dir = d; } if (c.grounded !== false) { log.turnT += DT; if (!d && !c.input.up && !c.input.down && !c.input.act && !c.input.jump) log.still += DT; }
          if (window.__trace && G.time >= (window.__tn || 0)) { window.__tn = G.time + window.__te; window.__tl.push(G.time.toFixed(1) + ' ' + window.__trace(st, G, P)); }
          if (draw && G.time >= (window.__dn || 0)) { window.__dn = G.time + draw; P.render(DT); log.drawn = (log.drawn || 0) + 1; }
          const b = P.CPU.bubbles[1 - who]; if (b && b.t > 0 && b !== window.__b) { window.__b = b; log.say[b.text] = (log.say[b.text] || 0) + 1; }
        }
        if (since > log.worst) { log.worst = since; log.worstAt = G.time; }
        const m = G.match, v = vs ? (m && m.end ? (m.end.winner < 0 ? 'a draw' : m.end.winner === who ? 'the person won' : 'the computer won') : '-') + ', rounds ' + (m ? m.wins.join(':') + ' of ' + m.history.length : '') : G.lmode && G.lmode.stats && G.mst ? G.lmode.stats().map(q => q[1]).join(' / ') : ''; return { mode: G.mode, t: G.time, v, where: vs ? 'round ' + (m ? m.round + ' ' + m.phase : '') : G.mst ? (train ? Math.round(rlyCar(G.mst.trains[0], 0).x) + ' ' + G.mst.trains[0].state : 'stop ' + G.mst.stop + ' ' + G.mst.phase + ' ' + (G.mst.fin ? G.mst.fin.state : '')) : '', ps: G.players.map(p => at(p).map(Math.round).join(',')).join(' ') };
      };
      window.__draw = () => { for (let i = 0; i < 2; i++) P.render(DT); return canvas.toDataURL('image/jpeg', 0.88); };
    }, { code, kind, who, seed, part, vs, skill, draw: +opt('draw', 0) });
    if (process.env.TRACE) await page.evaluate(([js, e]) => { window.__trace = (0, eval)(js); window.__te = e; window.__tl = []; }, [process.env.TRACE, +opt('every', 1)]);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const s of at) { const d = await page.evaluate(s => { const r = window.__go(s); return { r, d: window.__draw() }; }, s); if (process.env.TRACE) (await page.evaluate(() => window.__tl.splice(0))).forEach(l => console.log('T', l)); fs.writeFileSync(path.join(shots, `${code}-${kind}-${who}-s${seed}-${s}.jpg`), Buffer.from(d.d.split(',')[1], 'base64')); console.log(s, JSON.stringify(d.r)); } await page.close(); return; }
    let r; for (let s = 20; s <= Math.max(20, max); s += 20) { r = await page.evaluate(s => window.__go(s), s); if (process.env.TRACE) { const L = await page.evaluate(() => window.__tl.splice(0)); L.forEach(l => console.log('T', l)); } if (r.mode !== 'play') break; }
    const log = await page.evaluate(() => window.__log); all.push({ kind, who, r, log, errs });
    const ok = r.mode !== 'play' && !errs.length && (vs || log.worst < 90); if (!ok) all[all.length - 1].bad = true; console.log(`${ok ? 'ok ' : 'BUG'} ${code} ${vs ? skill.padEnd(6) + ' ' : ''}${kind.padEnd(6)} as ${who ? 'Bo ' : 'Pip'} s${seed} ${r.mode === 'play' ? 'NOT DONE ' + r.where + ' at ' + r.ps : r.mode} ${r.t.toFixed(0)} s | ${r.v} | longest wait ${log.worst.toFixed(0)} s at ${log.worstAt.toFixed(0)} | ${log.drawn ? log.drawn + ' pictures | ' : ''}turns ${(log.turns / (log.turnT || 1)).toFixed(2)}/s, still ${(log.still / (log.turnT || 1) * 100).toFixed(0)}%${args.includes('--log') ? ' | ' + Object.entries(log.say).map(q => q.join(' x')).join(', ') + ' | waits ' + log.stuck.join(' ') : ''}${errs.length ? ' | ERRORS ' + errs.length + ': ' + errs[0] : ''}`); await page.close();
  };
  const jobs = kinds.flatMap(k => as.flatMap(w => seeds.flatMap(s => (vs ? opt('skill', 'easy,normal,hard').split(',') : ['hard']).map(q => [k, w, s, q])))), work = async () => { while (jobs.length) await run(...jobs.shift()); }; await Promise.all(Array.from({ length: many }, work)); await browser.close();
  if (!shots) console.log(`--- ${code}: ${all.filter(a => a.r.mode !== 'play').length} of ${all.length} done, errors in ${all.filter(a => a.errs.length).length}, ${all.filter(a => !a.bad).length} clean`);
})();
