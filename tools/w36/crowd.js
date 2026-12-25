#!/usr/bin/env node
// World 36 played by a simulated person beside the computer (1-player mode; in 36-4 against it), from the start of a level
// to its end, again and again. The person has the sense of the level's brain and spoils it in their own way:
//
//   good    plays well, a slip now and then            prompts  steers, but presses all else only when told  
//   slow    sees everything late, stops to think       held     keeps one button down all the time (another one every run)
//   wait    does nothing for 5 to 12 s now and then    mash     presses all buttons, just in case
//   wander  steers the wrong way for a while           new      misses most cues at first, learns slowly
//   rush    presses early and always wants forward     chaos    6 to 16 s of anything at all, then plays on
//   block   steers to where the computer is            alone    never takes hands, never waits, looks after itself only
//   idle    does nothing at all (the level must not break; it need not be won)
//
// In a run with an odd number the person sits at a keyboard, with an even one they hold a controller.
//
// A run is clean when the level came to its end, nothing threw, nobody left the world, nobody was out of the picture for
// long, no word was cut off or lay on another one, and things moved on all the time (`--stuck` seconds of play without
// getting any further is a fault).
//
//   node tools/w36/crowd.js <36-1,36-2,...> [--runs=13] [--first=1] [--styles=slow,rush] [--person=0|1] [--skill=easy|normal|hard]
//        [--blind=1] (does not draw: for hundreds of quick runs) [--fps=3] (pictures a second whose words are read) [--film=folder] [--every=6] [--stuck=70] [--max=420] [--trace=2] [--expr="st.P[0].on"] (goes with --trace)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const codes = (args.find(a => !a.startsWith('--')) || '36-1,36-2,36-3,36-4').split(','), runs = +opt('runs', 13), first = +opt('first', 1), blind = !!+opt('blind', 0), film = opt('film', ''), every = +opt('every', 6), stuck = +opt('stuck', 70), maxT = +opt('max', 420), trace = +opt('trace', 0), only = opt('person', ''), skill = opt('skill', '');
const fps = +opt('fps', 3), turn = (t, n, s) => Math.floor(t / n + 1e-6) > Math.floor((t - s) / n + 1e-6), { listen } = require('../words-check.js');
const styles = opt('styles', 'good,slow,rush,wait,mash,new,wander,prompts,chaos,block,held,alone,idle').split(',');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\/js\//g, ''))); p.on('console', m => { if (m.type() === 'error' || /Lighting is off|^Light of|is not defined/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  if (!blind) await p.addInitScript(listen); await p.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let a = gen(1); const o = gen(12345); window.__in = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__in ? a() : o()); });
  await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html?lumen=' + (blind || opt('light', '1') === '0' ? 0 : 1)); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); if (film) fs.mkdirSync(film, { recursive: true });
  for (const code of codes) {
    let row = 0, best = 0, clean = 0; const sum = {};
    for (let r = first; r < first + runs; r++) {
      const style = styles[(r - 1) % styles.length], human = only !== '' ? +only : (r + Math.floor((r - 1) / styles.length)) % 2, sk = skill || ['normal', 'easy', 'hard'][(r - 1) % 3]; errs.length = 0;
      await p.evaluate(({ code, style, human, seed, sk, stuck, stick }) => {
        const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
        window.__seed(seed * 7919 + human * 31 + style.length * 101 + style.charCodeAt(0) * 17); window.__in = true; G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; CPU.cfg.skill = sk; G.cpuOn = human ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i); G.introT = 0;
        const H = G.players[human], A = G.players[1 - human], R = Math.random, S = {}, M = G.lmode, brain = CPU.brains[G.level.def.mode], duel = code === '36-4', KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], me = { t: 0, next: 2 + R() * 4, stop: 0, q: [], seen: {}, slip: 0, tap: 0, key: KEYS[(seed * 5 + human) % 6], turn: 4 }, info = () => Object.assign(cpuInfo(H), { partnerCpu: false, skill: duel ? { good: 0.8, rush: 0.7 }[style] || 0.45 : 1 });
        if (brain.reset) brain.reset(S, H, info()); const seen = []; if (!HUD._ask) HUD._ask = HUD.prompt; HUD.prompt = function (id, what, str, o) { if (id === human) seen.push(what); return HUD._ask.call(this, id, what, str, o); };
        const far = () => { const st = G.mst; if (duel) return G.match ? G.match.round * 1000 + (G.match.phase === 'live' ? 100 + st.t : 0) : 0; if (code === '36-1') return st.X + (st.flow !== 'drive' ? 9e4 + st.end * 100 : 0); if (code === '36-2') return M.at(st, st.S)[0] + (st.flow === 'whirl' ? st.end * 100 : 0) + (st.over || 0) * 200; return { fall: 0, slope: 40000, fly: 60000, land: 80000 }[st.flow] + (st.flow === 'fall' ? M.mid(st)[1] : st.flow === 'slope' ? (st.P[0].u + st.P[1].u) / 2 : st.flow === 'fly' ? st.crash * 100 : st.end * 100); };
        const think = dt => {
          me.t += dt; let out = brain.think(S, H, A, dt, info()) || {}; const st = G.mst;
          if (style === 'idle') return {}; if (style === 'held') return me.t % 9 < 7.5 ? Object.assign({}, me.t > 40 ? out : {}, { [me.key]: true }) : {};
          if (style === 'prompts') { const o = {}; for (const w of me.ask || []) for (const k of [].concat(w).join(' ').split(/[ ,+]+/)) if (KEYS.includes(k)) o[k] = true; if (!o.left && !o.right) { o.left = out.left; o.right = out.right; } if (o.left && o.right) o.left = false; me.late = (me.late || []); me.late.push(o); return me.late.length > 24 ? me.late.shift() : {}; }
          if (style === 'chaos') { if ((me.turn -= dt) <= 0) { me.wild = !me.wild; me.turn = me.wild ? 6 + R() * 10 : 12 + R() * 12; } if (me.wild) { if ((me.tap -= dt) <= 0) { me.tap = 0.1 + R(); me.mix = Object.fromEntries(KEYS.map(k => [k, R() < 0.3])); } return me.mix; } }
          if (style === 'mash') { if ((me.tap -= dt) <= 0) { me.tap = 0.1 + R() * 0.3; me.mix = R() < 0.4 ? Object.fromEntries(KEYS.map(k => [k, R() < 0.35])) : null; } if (me.mix) return Object.assign({}, out, me.mix); }
          if (style === 'rush') { out = Object.assign({}, out); if (code !== '36-4') out.right = !out.left; if (R() < dt * 2) out.jump = 'tap'; if (R() < dt * 2) out.act = 'tap'; }
          if (style === 'alone' && !duel) { out = Object.assign({}, out); if (code === '36-3') { if (run.n * P.DT - run.at < 5) out.act = false; } else if (R() < dt * 0.5) out.act = 'tap'; if (code !== '36-3') out.right = true; }
          if (style === 'block' && !duel) { const [a, c] = st.P ? [st.P[human], st.P[1 - human]] : [H, A]; out = Object.assign({}, out); if (me.t % 6 < 3) { const d = (c.x || 0) - (a.x || 0), z = (c.z || 0) - (a.z || 0); if (Math.abs(d) > 14) { out.left = d < 0; out.right = d > 0; } if (code === '36-1' && Math.abs(z) > 0.03) { out.up = z < 0; out.down = z > 0; } } }
          const odd = { slow: 1, wait: 1, wander: 1 }[style]; if (odd) { me.next -= dt; if (me.next <= 0 && me.stop <= 0) { me.next = style === 'slow' ? 1.5 + R() * 3 : style === 'wait' ? 12 + R() * 14 : 5 + R() * 6; me.stop = style === 'slow' ? 0.4 + R() * 0.9 : style === 'wait' ? 5 + R() * 7 : 0.8 + R() * 1.8; me.dir = KEYS[(R() * 4) | 0]; } if (me.stop > 0) { me.stop -= dt; return style === 'wander' ? { [me.dir]: true, act: R() < 0.3 } : {}; } }
          if (style === 'new') { out = Object.assign({}, out); for (const k of KEYS) if (out[k]) { const id = k + Math.floor(me.t / 2.5); if (me.seen[id] === undefined) me.seen[id] = R() < Math.min(0.95, 0.3 + me.t * 0.007); if (!me.seen[id]) out[k] = false; } }
          if (style === 'slow' || style === 'new') { me.q.push(out); out = me.q.length > 26 ? me.q.shift() : {}; }
          if (R() < dt * 0.06) me.slip = 0.15 + R() * 0.3; if (me.slip > 0) { me.slip -= dt; out = me.last || {}; } me.last = out; return out;
        };
        const hands = o => (stick || !o.up ? o : Object.assign({}, o, { up: false, jump: true })); // (at a keyboard up and jump are one key, input.up comes only from a controller's stick)
        const run = window.__run = { n: 0, best: -1e9, at: 0, worst: 0, worstAt: '', bad: '', out: [0, 0], outMax: [0, 0], outAt: ['', ''], flips: 0, fl: [], dir: 0, dirT: -9, dirU: -9 }; window.__in = false;
        window.__go = steps => {
          for (let q = 0; q < steps && G.mode === 'play'; q++, run.n++) {
            window.__in = true; if (style === 'prompts' && run.n % 6 === 0) { seen.length = 0; const n = HUD.pts.length; M.hud(); HUD.pts.length = n; me.ask = seen.slice(); } if (!(G.introT > 0)) cpuApply(H, hands(think(P.DT))); P.step(P.DT); G.clock += P.DT; window.__in = false; for (const w of [HUD.title, HUD.line]) if (w) w.t += P.DT; if (run.n % 2 === 0 && P.updateParticles) P.updateParticles(P.DT * 2);
            const t = run.n * P.DT, f = far(); if (f > run.best + 5) { run.best = f; run.at = t; } else if (t - run.at > run.worst) { run.worst = t - run.at; const st = G.mst; run.worstAt = `${Math.round(run.at)}s far ${Math.round(run.best)} flow ${st.flow || (st.act && st.act.key)} cuts ${G.falls}`; }
            const d = Math.sign(A.input.right - A.input.left); if (d && d !== run.dir) { if (run.dir && t - run.dirT < 0.2 && t - run.dirU < 0.36) { run.flips++; if (run.fl.length < 24) run.fl.push(t.toFixed(1) + ' ' + (G.mst.b ? Math.round(G.mst.b.d) + ' ' + M.plan(G.mst, A.id).k : G.mst.act ? G.mst.act.key || G.mst.flow : G.mst.flow) + ' ' + Math.round(A.x) + ',' + Math.round(A.y)); } run.dir = d; run.dirU = run.dirT; run.dirT = t; }
            if (run.n % 12 === 0) { const V = Cam.view(); for (const z of G.players) { const g = duel && G.match.phase === 'live' && !G.mst.end && M.tagSpot(z.id), o = duel ? g && (g.x + 16 < V.x || g.x + 16 > V.x + V.w || g.y + 50 < V.y || g.y + 50 > V.y + V.h) : z.x + z.w < V.x - 10 || z.x > V.x + V.w + 10 || z.y + z.h < V.y - 10 || z.y > V.y + V.h + 10; if (o && G.mst.flow !== 'show') { run.out[z.id] += 0.1; if (run.out[z.id] > run.outMax[z.id]) { run.outMax[z.id] = run.out[z.id]; run.outAt[z.id] = duel ? `${Math.round(t)}s ${G.mst.act.key} ${Math.round(g.x + 16)},${Math.round(g.y + 50)} beside ${Math.round(V.x)}..${Math.round(V.x + V.w)}, ${Math.round(V.y)}..${Math.round(V.y + V.h)}` : Math.round(t) + 's ' + Math.round(z.x) + ',' + Math.round(z.y); } } else run.out[z.id] = 0; if (!isFinite(z.x + z.y + z.vx + z.vy)) run.bad = 'no number: ' + z.name; } }
            if (duel && G.mst.end && run.rs !== G.mst.a) { run.rs = G.mst.a; (run.acts = run.acts || []).push(G.mst.act.key + ' ' + G.mst.P[human].pts + ':' + G.mst.P[1 - human].pts); } // (points of the person : of the computer)
            if (run.bad || t - run.at > stuck) { run.bad = run.bad || 'STUCK since ' + run.worstAt; return true; }
          }
          return G.mode !== 'play';
        };
        window.__i = i;
      }, { code, style, human, seed: r, sk, stuck, stick: r % 2 === 0 });
      let done = false, t = 0; const s = trace && blind ? trace : blind ? 20 : 1 / fps, lines = [], seen = new Map(); while (!done && t < maxT) {
        const [d, f] = await p.evaluate(({ s, blind }) => { const P = window.__pipbo, d = window.__go(Math.round(s / P.DT)); if (blind) return [d, []]; __words.length = 0; P.render(s); return [d, __faults()]; }, { s, blind }); done = d; t += s;
        for (const q of new Set(f)) { if (/: \d+  ><|>< {2}\d+$/.test(q)) continue; /* (the number of a storey behind the clock) */ const k = q.replace(/\d+/g, '#'), w = seen.get(k) || { n: 0, t, f: q }; w.n++; seen.set(k, w); }
        if (trace && turn(t, trace, s)) lines.push(await p.evaluate(({ t, expr }) => { const st = G.mst, P = st.P; return t.toFixed(1) + 's ' + (st.flow || '') + ' ' + (st.P || G.players).map(q => [q.x, q.y, q.u, q.z].map(z => (z === undefined ? '' : Math.round(z * 100) / 100)).join(',')).join('  ') + ' in ' + G.players.map(q => Object.keys(q.input).filter(k => q.input[k]).join('+')).join(' | ') + ' cuts ' + G.falls + (expr ? ' ' + JSON.stringify(new Function('st', 'P', 'return ' + expr)(st, P)) : ''); }, { t, expr: opt('expr', '') }));
        if (film && !blind && turn(t, every, s)) fs.writeFileSync(path.join(film, `${code}-${String(r).padStart(2, '0')}-${style}-${(every < 1 ? t.toFixed(1).padStart(5, '0') : String(Math.round(t)).padStart(3, '0'))}.jpg`), Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.8))).split(',')[1], 'base64'));
      }
      const q = await p.evaluate(() => { const r = G.results[window.__i], u = window.__run; return { mode: G.mode, winner: r && r.winner, medal: r && r.medal && ['none', 'bronze', 'silver', 'gold'][r.medal.tier], vals: r && G.lmode.medalValues && G.mst ? JSON.stringify(G.lmode.medalValues()) : '', time: Math.round(u.n * window.__pipbo.DT), acts: (u.acts || []).join(', '), cuts: G.falls, worst: Math.round(u.worst), worstAt: u.worstAt, bad: u.bad, outMax: u.outMax, outAt: u.outAt, flips: u.flips, fl: u.fl, cpu: [...CPU.errs].slice(0, 2).map(String) }; });
      const faults = [...errs.slice(0, 2), ...q.cpu]; if (q.bad && style !== 'idle') faults.push(q.bad); else if (q.mode === 'play' && style !== 'idle') faults.push('not done in ' + maxT + ' s, ' + q.worstAt); q.outMax.forEach((o, i) => { if (o > (code === '36-4' ? 0.45 : 4)) faults.push(['Pip', 'Bo'][i] + ' out of the picture for ' + o.toFixed(1) + ' s at ' + q.outAt[i]); }); faults.push(...[...seen.values()].filter(w => w.n > 1).slice(0, 5).map(w => w.f.slice(0, 130) + ' x' + w.n + ' from ' + w.t.toFixed(1) + ' s')); if (q.flips > 12) faults.push('computer trembles: ' + q.flips + ' times, such as ' + q.fl.join(' | '));
      const won = code === '36-4' ? (q.winner === undefined || q.winner === null ? '-' : q.winner === human ? 'person' : q.winner === 1 - human ? 'computer' : 'tie') : q.medal || '-'; sum[won] = (sum[won] || 0) + 1; if (faults.length) { row = 0; } else { row++; clean++; best = Math.max(best, row); }
      console.log(`${code} #${String(r).padEnd(3)} ${style.padEnd(8)} ${human ? 'Bo ' : 'Pip'} ${sk.padEnd(6)} ${faults.length ? 'FAULT' : 'clean'} ${String(q.time).padStart(3)} s ${q.mode === 'play' ? 'not done' : ''} ${won} ${q.vals} cuts ${q.cuts}, longest stop ${q.worst} s, flips ${q.flips}${q.acts ? `, ${q.acts}` : ""}${faults.length ? '\n    ' + faults.join('\n    ') : ''}`); if (trace && (faults.length || trace < 2)) console.log(lines.slice(-40).join('\n'));
    }
    console.log(`${code}: ${clean} of ${runs} clean, ${best} in a row (now ${row}); ` + JSON.stringify(sum));
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
