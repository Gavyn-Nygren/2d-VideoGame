#!/usr/bin/env node
// World 13 played from start to end by a simulated person next to the computer partner (13-4: against the computer).
//
//   node tools/w13/people.js 13-1 [--runs=10] [--seed=1] [--who=pip|bo|both] [--styles=good,slow,...] [--skill=easy|normal|hard]
//                            [--max=900] [--giveup=120: stop a run after this many seconds without anything happening] [--trace=2] [--shots=<folder>] [--every=6] [--from="js that starts further on"]
//
// Every run is another person: the seat, the style and all the dice change with the seed. Styles:
//   good     plays well, a moment late                          slow     sees everything late, stops to look
//   wander   strolls off the wrong way and tries the buttons    rush     never waits: runs on and presses early
//   away     puts the pad down for 5 to 14 s now and then       kid      misses every fifth press and presses the wrong thing
//   chaos    presses anything for some seconds, then plays again     lost   runs about, a long way in either direction
//   tail     goes and stands where the computer is                   lead   runs ahead, then stands there and waits
//   mash     plays, but hammers on both buttons all the time    hold     plays, but keeps one more key down for 11 s at a time
//   post     walks up to the computer and stands there like a post for 10 to 25 s        late   sees everything 0.5 to 0.75 s late
//   key      leans on one single key for 6 to 16 s and does nothing else
//   reader   knows nothing and does only what the button prompts on the screen say (13-1, 13-3)
// A run is good when the level ends, no script error is logged, the level gets on within --quiet seconds (25; key and reader 40:
// two long presses in a row alone take 30) while the person is playing, and the computer never runs against a wall for 4 s or turns round more than 5 times a second for 2 s,
// and the person's hero is never out of the picture for longer than 1.2 s (13-2: 2.5 s,
// because the giant picks up whoever wanders off while he gets up).
// With --shots the light and the drawing run too, and pictures are kept every --every seconds of play. --words=<folder> reads
// along instead, twice a second, and calls words that nobody can read for 1.5 s a fault (see tools/words-check.js).
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = process.argv.slice(2).find(a => !a.startsWith('--')) || '13-1', runs = +opt('runs', 10), seed0 = +opt('seed', 1), who = opt('who', 'both'), shots = opt('shots', ''), every = +opt('every', 6), words = opt('words', '');
const ALL = code === '13-1' || code === '13-3' ? ['good', 'slow', 'wander', 'rush', 'away', 'kid', 'chaos', 'lost', 'tail', 'lead', 'mash', 'hold', 'post', 'late', 'key', 'reader'] : ['good', 'slow', 'wander', 'rush', 'away', 'kid', 'chaos', 'lost', 'tail', 'lead', 'mash', 'hold', 'post', 'late', 'key'], styles = opt('styles', ALL.join()).split(',');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = []; let bad = 0;
  p.on('pageerror', e => errs.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\/js\//g, ''))); p.on('console', m => { const t = m.text(); if (m.type() === 'error' || /Lighting is off|painter:/.test(t)) errs.push(t.slice(0, 260)); });
  await p.addInitScript(() => { let s = 1; const other = Math.random; window.__seed = n => { s = (n >>> 0) || 1; }; window.__in = false; Math.random = () => { if (!window.__in) return other(); s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; });
  if (words) await p.addInitScript(require('../words-check.js').listen);
  await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html?lumen=' + (shots ? 1 : 0)); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
  for (let n = 0; n < runs; n++) {
    const seed = seed0 + n, H = who === 'pip' ? 0 : who === 'bo' ? 1 : seed % 2 ? 0 : 1, style = styles[(seed - 1) % styles.length], dir = shots && path.join(shots, code + '-s' + seed + '-' + style); if (dir) fs.mkdirSync(dir, { recursive: true }); errs.length = 0;
    await p.evaluate(({ code, seed, H, style, skill, from }) => {
      const P = window.__pipbo, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), R = window.R = { i, H, style, t: 0, quiet: 0, worst: 0, worstAt: '', wall: 0, turns: [], said: {}, fell: {}, prompts: [], lag: [], notes: [], log: [], S: {}, best: -1e9 };
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; window.__seed(seed * 7919 + 13); window.__in = true; G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.cfg.skill = skill; CPU.skillOf = [null, null]; G.cpuOn = [H === 1, H === 0]; delete G.results[i]; P.loadLevel(i); if (from) new Function('st', 'G', from)(G.mst, G);
      const d = (a, b) => a + (b - a) * Math.random(), sets = { good: [0.05, 0.12, 0.04], slow: [0.24, 0.4, 0.12], wander: [0.1, 0.22, 0.1], rush: [0.04, 0.1, 0.06], away: [0.1, 0.2, 0.06], kid: [0.12, 0.3, 0.22], late: [0.5, 0.75, 0.08], reader: [0.2, 0.36, 0.04] }[style] || [0.08, 0.2, 0.06];
      R.late = d(sets[0], sets[1]); R.miss = sets[2]; R.pauseIn = d(4, 12); R.pause = 0; R.strollIn = d(3, 9); R.stroll = 0; R.pair = Math.random() < 0.5; R.press = { jump: 0, act: 0 }; R.drop = {}; R.want = {}; R.foolIn = d(2, 8); R.fool = 0;
      const brain = cpuBrainFor(G.level.def); if (brain.reset) brain.reset(R.S, G.players[H], cpuInfo(G.players[H]));
      // the prompts on the screen, for the one who reads them
      if (!HUD._w13) { HUD._w13 = HUD.prompt; HUD.prompt = function (id, what, s, o) { const r = window.R; if (r && id === r.H) r.now = { what: [].concat(what), s, at: r.t }; return HUD._w13.call(HUD, id, what, s, o); }; }
      R.where = () => { const st = G.mst; return code === '13-1' ? Math.round(st.x || 0) : code === '13-3' ? st.h ? Math.round((Math.max(...st.h.map(h => h.i || 0)) + Math.min(...st.h.map(h => h.i || 0))) * 500 + (st.boss ? 500 + (st.boss.n || 0) * 1000 + (st.boss.tug || 0) * 100 + (st.race ? 5000 : 0) : 0) + (st.found || 0) * 40 + (st.key || 0) * 500) : 0 : code === '13-4' ? Math.round((G.match ? G.match.round * 1e5 : 0) + (st.R && st.R[0] ? Math.max(st.R[0].x, st.R[1].x) : 0)) : Math.round(Math.min(...G.players.map(q => q.x)) + (st.digs ? st.digs.filter(d => d.done).length * 40 : 0) + (st.bell ? st.bell.hits * 40 : 0) + (st.show ? st.show.hits * 40 : 0) + (st.bars || 0) * 40); };
      R.play = dt => {
        const p = G.players[H], o = G.players[1 - H], info = Object.assign(cpuInfo(p), { partnerCpu: R.pair, person: true, skill: style === 'good' || style === 'rush' ? 1 : 0.7 }), th = brain.think(R.S, p, o, dt, info) || {}; let w = {};
        if (style === 'reader') { const q = R.now && R.t - R.now.at < 0.12 ? R.now : null; if (q) for (const k of q.what) w[k] = true; else if (code === '13-1' && H === 0 || code === '13-3') w.right = true; if (code === '13-1' && H === 0 && !w.left) w.right = true; if (w.act || w.jump) { const k = w.act ? 'act' : 'jump'; if (code === '13-3' && k === 'act' && H === 0) { w.act = true; } else w[k] = /hold/i.test(q && q.s || '') ? R.t % 2.6 < 2.3 : R.t % 0.42 < 0.12; } if (code === '13-3' && !q) { const h = G.mst.h && G.mst.h[H]; if (h && h.on && Math.random() < dt * 1.6) R.hop = 0.45; if ((R.hop = (R.hop || 0) - dt) > 0) w.jump = true; } }
        else { for (const k in th) w[k] = th[k] === 'tap' ? !(CPU.last[H] || {})[k] : th[k]; }
        CPU.last[H] = { left: !!w.left, right: !!w.right, jump: !!w.jump, down: !!w.down, up: !!w.up, act: !!w.act };
        R.lag.push([R.t, w]); while (R.lag.length > 1 && R.lag[1][0] <= R.t - R.late) R.lag.shift(); let out = Object.assign({}, R.lag[0][1]);
        // (on their own feet, 13-2 and 13-3, people steer by eye and see an edge coming: only starting, stopping and the buttons are late)
        if (code === '13-2' || code === '13-3' && style !== 'reader') {
          const old = out, dir = w.right && !w.left ? 1 : w.left && !w.right ? -1 : 0, i0 = p.input; out = Object.assign({}, w, { act: old.act, jump: false, left: false, right: false });
          const feet = code === '13-3' ? !!(G.mst.h && G.mst.h[H].on) : p.grounded; if (w.jump && !R.wj && R.jumpIn == null && feet) R.jumpIn = Math.max(R.late * 0.22, dir && !R.dirNow ? R.late * 0.6 : 0); R.wj = !!w.jump;
          if (dir && !feet) { R.dirNow = dir; R.startT = R.stopT = 0; } else if (dir && !R.dirNow) { if ((R.startT = (R.startT || 0) + dt) >= R.late * 0.6) { R.dirNow = dir; R.startT = 0; } } else if (dir) { R.dirNow = dir; R.stopT = 0; } else if (R.dirNow && (R.stopT = (R.stopT || 0) + dt) >= (code === '13-2' && G.mst.hush && G.mst.hush.on && G.mst.hush.ph !== 'away' ? R.late : 0)) R.dirNow = R.stopT = R.startT = 0;
          if (R.jumpIn != null && (R.jumpIn -= dt) <= 0) { R.jumpIn = null; R.hold = 0.09; } if ((R.hold = (R.hold || 0) - dt) > 0 || w.jump && (i0.jump || code === '13-3' && H === 1 && !feet)) out.jump = true;
          out.left = R.dirNow < 0; out.right = R.dirNow > 0; if (code === '13-3' && old.act && H === 0) for (const k of ['left', 'right', 'up', 'down']) out[k] = old[k];
        }
        const calm = R.quiet > 10;   // (somebody who gets nowhere for ten seconds stops fooling about)
        // looks away, puts the pad down
        if ((R.pauseIn -= dt) <= 0) { R.pause = { slow: d(1, 4), away: d(5, 14), kid: d(0.5, 2), wander: d(0.5, 2), good: d(0.4, 1.2), rush: 0, reader: d(0.5, 2) }[style] || 0; R.pauseIn = R.pause + { slow: d(5, 11), away: d(12, 26), kid: d(5, 12), wander: d(8, 14), good: d(12, 30), rush: 99, reader: d(12, 24) }[style] || 99; } if (R.pause > 0) { R.pause -= dt; out = {}; }
        // strolls off, tries the buttons
        else if ((R.strollIn -= dt) <= 0 && (style === 'wander' || style === 'kid') && !calm) { R.stroll = d(0.5, style === 'kid' ? 1.4 : 3); R.sdir = Math.random() < 0.65 ? 'left' : 'right'; R.strollIn = R.stroll + d(4, 10); } if (R.stroll > 0 && R.pause <= 0) { R.stroll -= dt; out = { [R.sdir]: true, jump: Math.random() < dt * 40 ? true : undefined, act: Math.random() < dt * 25 }; }
        if (style === 'rush' && !calm && !out.left && R.pause <= 0 && !th.down) { out.right = true; if (Math.random() < dt * 0.5) out.jump = true; }
        if (style === 'kid' && !calm && Math.random() < dt * 1.2) out[Math.random() < 0.5 ? 'jump' : 'act'] = true;
        // the ones who fool about: some seconds of it, then they play again
        if (['chaos', 'lost', 'tail', 'lead', 'post', 'key'].includes(style) && (!calm || R.fool > 0 && style === 'key')) {
          if ((R.foolIn -= dt) <= 0) { R.fool = R.foolT = style === 'key' ? d(6, 16) : style === 'post' ? d(1, 2.5) : d(3, 9); R.foolIn = R.fool + d(3, 8); R.dice = 0; R.only = ['right', 'left', 'jump', 'act', 'down', 'right'][Math.floor(Math.random() * 6)]; if (style === 'post') R.postIn = R.fool; }
          if (R.fool > 0) {
            R.fool -= dt; const at = q => { const st = G.mst; return code === '13-3' && st.h ? st.h[q.id] : code === '13-4' && st.R && st.R[q.id] ? st.R[q.id] : q; }, me = at(p), it = at(o), y = Math.random();
            if (style === 'key') out = { [R.only]: true };
            else if (style === 'tail' || style === 'post') out = { left: it.x < me.x - 5, right: it.x > me.x + 5, up: it.y < me.y - 8, down: it.y > me.y + 8, jump: it.y < me.y - 26 && y < dt * 30 || !!p.input.jump && y < 0.96, act: y > 1 - dt };
            else if (style === 'lead') out = R.fool > R.foolT * 0.45 ? { right: true, jump: y < dt * 2 || !!p.input.jump && y < 0.94 } : {};
            else { if ((R.dice -= dt) <= 0) { const q = () => Math.random(), one = q() < 0.5; R.dice = style === 'lost' ? d(0.8, 3.5) : d(0.12, 1.1); R.throw = style === 'lost' ? { left: one, right: !one } : { left: q() < 0.35, right: q() < 0.45, up: q() < 0.2, down: q() < 0.2, jump: q() < 0.4, act: q() < 0.4 }; } out = Object.assign({}, R.throw); if (style === 'lost') out.jump = y < dt * 2 || !!p.input.jump && y < 0.94; }
          }
        }
        if (R.postIn > 0 && (R.postIn -= dt) <= 0) { R.pause = d(10, 25); R.pauseIn = 999; R.foolIn = R.pause + d(3, 8); }
        if (style === 'hold' && !calm && R.t % 14 > 3) out[['jump', 'act', 'right', 'down'][Math.floor(R.t / 14 + seed) % 4]] = true;
        if (style === 'mash' && !calm) { const u = (R.t * 4.3) % 2; if (u < 0.5) out.jump = true; else if (u > 1 && u < 1.5) out.act = true; }
        // a person presses a button at most four or five times a second, and misses now and then
        // the game takes a break when nobody touches anything for a while: press something. And twelve seconds without anything to do is a fault
        if (G.mst && G.mst.waiting && (R.brk = (R.brk || 0) + dt) > 1) { R.brk = 0; out[H ? 'left' : 'right'] = true; } if (Object.keys(out).some(k => out[k]) || R.pause > 0 || info.frozen || info.intro || G.mst && G.mst.waiting) R.idle = 0; else if ((R.idle = (R.idle || 0) + dt) > 11 && R.idle - dt <= 11) R.notes.push('the person had nothing to do for 11 s at ' + R.where() + ', ' + Math.round(R.t) + ' s');
        if (code === '13-2' && out.jump && p.grounded && (R.held = (R.held || 0) + dt) > 0.4) { out.jump = false; if (R.held > 0.5) R.held = 0; } else if (!p.grounded) R.held = 0;   // (who stands there with the button down lets go and presses again)
        const i = p.input; for (const k of ['jump', 'act']) { const on = !!out[k], was = !!i[k]; R.press[k] -= dt; if (on && !was && !R.drop[k]) { if (R.press[k] > 0) out[k] = false; else if (Math.random() < R.miss * (calm ? 0.4 : 1)) { R.drop[k] = 0.25; out[k] = false; } else R.press[k] = 0.21; } if (R.drop[k]) { R.drop[k] -= dt; if (R.drop[k] <= 0) R.drop[k] = 0; else out[k] = false; } }
        i.left = !!out.left && !out.right; i.right = !!out.right && !out.left; i.up = !!out.up; i.down = !!out.down; i.ax = i.ay = 0; if (out.jump && !i.jump) p.pendingJump = true; if (out.act && !i.act && G.level.def.act) { p.pendingAct = true; p.actAge = 0; } i.jump = !!out.jump; i.act = !!out.act;
      };
      R.go = (secs, draw) => {
        const c = G.players[1 - H]; for (let n = 0; n < secs / P.DT && G.mode === 'play'; n++) {
          window.__in = true; R.t += P.DT; if (style === 'reader' && n % 5 === 0 && G.lmode && G.lmode.hud) { window.__in = false; G.clock += 1e-4; ctx.save(); G.lmode.hud(); ctx.restore(); window.__in = true; } R.play(P.DT); G.clock += P.DT; P.step(P.DT); window.__in = false;
          const w = R.where(), busy = G.introT > 0 || matchFrozen() || G.mst && (G.mst.waiting || ['splat', 'moon', 'end', 'start', 'boss'].includes(G.mst.state)); if (w > R.best + 30 || w < R.best - 4000) { R.best = w; R.quiet = 0; } else if (!busy && R.pause <= 0) { R.quiet += P.DT; if (R.quiet > R.worst) { R.worst = R.quiet; R.worstAt = w + ' at ' + Math.round(R.t) + ' s'; } }
          { // the person's own hero stays in the picture (13-1: both ride one pumpkin)
            const st = G.mst, h = G.players[H]; let q = null; if (code === '13-3' && st.h) q = [Lens.sx(st.h[H].x), Lens.sy(st.h[H].y - 30)]; else if (code === '13-4' && st.R && st.R[H]) q = [Cam.sx(st.R[H].x), Cam.sy(st.R[H].y)]; else if (code === '13-2' && h.alive && h.grounded) q = [Cam.sx(h.x + h.w / 2), Cam.sy(h.y + h.h / 2)];
            R.off = q && !busy && (q[0] < 0 || q[0] > 960 || q[1] < 0 || q[1] > 540) ? (R.off || 0) + P.DT : 0; const far = code === '13-2' ? 2.5 : 1.2; if (R.off > far && R.off - P.DT <= far) R.notes.push('the person was out of the picture at ' + w + ', ' + Math.round(R.t) + ' s: ' + q.map(Math.round) + (st.h ? ' of ' + st.h.map(k => [k.x | 0, k.y | 0, k.boo > 0 ? 'Boo' : '']).join(' / ') + ', the picture at ' + [Lens.x | 0, Lens.y | 0, Lens.zz.toFixed(2)] : ''));
          }
          const l = c.input, dir = (l.right ? 1 : 0) - (l.left ? 1 : 0); if (dir && dir !== R.dir) { const g = code === '13-2' ? c.grounded : true; R.dir = dir; if (g || (R.airT = (R.airT || 0) + 1) % 2) R.turns.push([R.t, c.x]); }   // (steering in the air to land on something small counts half)
          while (R.turns.length && R.turns[0][0] < R.t - 2) R.turns.shift(); if (R.turns.length > 10 && !(R.noteT > R.t)) { R.noteT = R.t + 5; R.notes.push('turned ' + R.turns.length + ' times in 2 s at ' + w + ', ' + Math.round(R.t) + ' s: ' + R.turns.map(q => (q[0] % 100).toFixed(2) + '@' + Math.round(q[1])).join(' ')); }
          if (code === '13-2') { if (dir && Math.abs(c.vx) < 8 && c.alive && !busy) R.wall += P.DT; else R.wall = 0; if (R.wall > 4 && R.wall - P.DT <= 4) R.notes.push('ran against something for 4 s at ' + Math.round(c.x) + ',' + Math.round(c.y) + ', ' + Math.round(R.t) + ' s'); }
          G.players.forEach((q, k) => { const up = code === '13-3' && G.mst.h ? !(G.mst.h[k].boo > 0) : q.alive; if (!up && R['up' + k] !== false) { const key = (k === H ? 'person ' : 'computer ') + (code === '13-3' && G.mst.h ? 'way ' + G.mst.h[k].i : Math.round(q.x / P.T / 5) * 5); R.fell[key] = (R.fell[key] || 0) + 1; } R['up' + k] = up; });
          if (draw && n % 2) { const d2 = P.DT * 2; updateParticles(d2); G.shake = Math.max(0, G.shake - d2); for (const q of G.players) { q.sx += (1 - q.sx) * d2 * 12; q.sy += (1 - q.sy) * d2 * 12; } }   // (what the game's own frame does beside the steps)
          if (draw && n % 180 === 179) { P.render(0.25); P.render(0.25); }
          const s = CPU.bubbles[1 - H]; if (s && s.t > 0) R.said[s.text] = (R.said[s.text] || 0) + P.DT;
        }
        return G.mode;
      };
      window.__in = false;
    }, { code, seed, H, style, skill: opt('skill', 'normal'), from: opt('from', '') });
    let t = 0, mode = 'play'; const max = +opt('max', 900), step = words ? 0.5 : shots ? every : +opt('trace', 20), t0 = Date.now(), seen = {};
    while (t < max && mode === 'play' && await p.evaluate(() => R.worst) < +opt('giveup', 120)) { mode = await p.evaluate(([s, d]) => R.go(s, d), [step, !!shots || !!words]); t += step; if (words) for (const f of new Set(await p.evaluate(() => { __words.length = 0; __pipbo.render(0.5); return G.mode === 'play' ? __faults() : []; }))) { if (/><\s+\+\d/.test(f)) continue; const k = f.replace(/\d+/g, '#'), q = seen[k] || (seen[k] = { n: 0, t, f }); if (q.bad) continue; if (t - q.last > step * 1.5) Object.assign(q, { n: 0, t, f }); q.last = t; if (++q.n === 3) { q.bad = true; fs.mkdirSync(words, { recursive: true }); await p.screenshot({ path: path.join(words, code + '-s' + seed + '-' + Math.round(t) + '.jpg'), type: 'jpeg', quality: 80 }); } }
      if (dir) await p.screenshot({ path: path.join(dir, String(t).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 80 }); if (process.argv.some(a => a.startsWith('--trace'))) console.log(await p.evaluate(show => Math.round(R.t) + ' s  where ' + R.where() + (show ? '  ' + JSON.stringify(new Function('st', 'G', 'return ' + show)(G.mst, G)) : '') + '  ' + CPU.bubbles.map(b => (b && b.t > 0 ? '"' + b.text + '"' : '')).join(''), opt('show', ''))); }
    const r = await p.evaluate(() => { const q = G.results[R.i], m = G.match; return { mode: G.mode, t: Math.round(R.t), late: R.late.toFixed(2), worst: Math.round(R.worst), worstAt: R.worstAt, notes: R.notes, fell: Object.entries(R.fell).map(e => e.join(' x')).join(', '), said: Object.entries(R.said).map(([k, v]) => k + ' ' + v.toFixed(0) + 's'), cpu: [...CPU.errs], end: q ? (q.kind === 'versus' ? 'match ' + (q.rounds || []).join('-') + (q.winner === R.H ? ', the person wins' : q.winner < 0 ? ', a draw' : ', the computer wins') : 'cleared, falls ' + q.falls + (q.medal ? ', ' + ['no medal', 'Bronze', 'Silver', 'Gold'][q.medal.tier] + ' ' + JSON.stringify(q.medal.vals) : '')) : 'NOT FINISHED at ' + R.where() + (m ? ' round ' + m.round : '') }; });
    const why = [r.end.startsWith('NOT') && 'not finished', errs.length && errs[0], r.cpu.length && 'brain error ' + r.cpu, r.worst > +opt('quiet', style === 'reader' || style === 'key' ? 40 : 25) && 'nothing happened for ' + r.worst + ' s (' + r.worstAt + ')', ...r.notes].filter(Boolean); for (const q of Object.values(seen)) if (q.bad) why.push('words ' + q.f.slice(0, 170) + ', from ' + q.t.toFixed(1) + ' s'); if (why.length) bad++;
    console.log(`${why.length ? 'BAD ' : 'ok  '} ${code} s${seed} person ${['Pip', 'Bo '][H]} ${style.padEnd(6)} late ${r.late}  ${r.end}  ${r.t} s, longest quiet ${r.worst} s  [${((Date.now() - t0) / 1000).toFixed(0)} s]${why.length ? '\n     ' + why.join('\n     ') : ''}${process.argv.includes('--fell') && r.fell ? '\n     fell at tile: ' + r.fell : ''}${process.argv.includes('--said') ? '\n     says: ' + r.said.join(' | ') : ''}`);
  }
  console.log(bad ? bad + ' of ' + runs + ' runs with a fault' : 'all ' + runs + ' runs without a fault'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
