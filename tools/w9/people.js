#!/usr/bin/env node
// World 9 in 1-player mode: a person-like player beside the computer partner, from start to finish.
// The person knows the way (it borrows the level's own brain for that) but plays like people do:
//   good     sees after a moment, now and then lets go of the keys
//   slow     stops for 1 to 4 s again and again, walks in short bits
//   wander   turns round and walks back, jumps for nothing
//   rush     never waits for the partner, always presses on (after a fall it is patient for a moment)
//   away     puts the controller down for 8 to 14 s, a few times in a level (and at the start)
//   masher   presses jump and the action all the time
//   lost     does nothing at a place for two, until a speech bubble has said for a while what to do
//   chaos    plays on, but every few seconds presses anything at all for a while: a small child has the controller
//   tail     hangs back: lets the other one go a good way ahead before it follows
//   hold     keeps the key to the right down all the time, whatever happens (lets go only for a job)
//   quit     puts the controller down for good when the last part begins
//   keys     again and again leans on a single key for 6 to 35 s, or on none, and then plays on (such a run may take 2.5 times as long)
//   still    walks up to the computer now and then and stands in its way for 6 to 25 s
//   idle     goes away for 35 to 50 s, a few times (longer than the computer waits for somebody who presses nothing)
//   new      knows nothing: uses the action only where the screen has just told it to (a prompt), and tries the key by itself only after 3 s without one
// Which of two jobs the person takes (hold or cross, high or low road) is thrown for every few seconds.
// One line per run: time, falls of the person and of the computer, and what looked wrong:
//   STUCK    neither came any further for a long time although the person was playing       LEFT  far apart for long
//   JITTER   the computer turned round again and again on the spot                          ERROR anything the page threw
//   NOT TOLD (new) the way on needs the action and nothing on the screen says so for 3 s
// Usage: node tools/w9/people.js 9-1[,9-2...] [--styles=good,slow] [--seeds=1,2,3] [--as=0,1] [--max=400] [--draw [--flat] [--pace=S]] [--log=S] [--show="E"] [--shots=dir]
//        --as: the person is Pip (0) or Bo (1). --draw paints a frame twice a second (--pace=1: once a second), with the light on (slower; finds faults in the art); --flat leaves the light out (much quicker without a graphics chip).
//        --shots saves a picture every 9 s as well, to look through: what does the level look like when somebody plays it like this?
//        --log prints where both are every S seconds, --show prints that expression too (st = G.mst, H the person, A the computer)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const codes = (args.find(a => !a.startsWith('--')) || '9-1,9-2,9-3,9-4').split(','), styles = opt('styles', 'good,slow,wander,rush,away,masher,lost,chaos,tail,hold,quit').split(','), seeds = opt('seeds', '1').split(',').map(Number), as = opt('as', '0,1').split(',').map(Number);
const max = +opt('max', 400), shots = opt('shots', ''), draw = args.includes('--draw') || !!shots, log = +opt('log', 0), show = opt('show', ''), pace = Math.round(120 * +opt('pace', 0.5));

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0, n = 0;
  for (const code of codes) for (const style of styles) for (const human of as) for (const seed of seeds) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = [];
    page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error' || /^Light|Lighting is off/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (draw && !args.includes('--flat') ? '?lumen=1' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    const r = await page.evaluate(async ({ code, style, human, seed, max, draw, log, show, shots, pace }) => {
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      let s0 = (seed * 7919 + human * 101 + style.length * 13) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
      const P = window.__pipbo, G = P.G, R = (a, b) => a + (b - a) * Math.random(), lv = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); G.manual = true; P.CPU.errs.clear(); G.cpuOn = [human === 1, human === 0]; delete G.results[lv]; P.loadLevel(lv); G.introT = 0;
      const H = G.players[human], A = G.players[1 - human], brain = CPU.brains[cpuBrainKey(G.level.def)], dt = P.DT, mem = {}, K = { good: { lag: 0.06, rest: 0.05, len: [0.4, 1.2] }, slow: { lag: 0.12, rest: 0.2, len: [1, 4], bits: 1 }, wander: { lag: 0.08, rest: 0.08, len: [0.5, 2], odd: 0.14 }, rush: { lag: 0.05, rest: 0, len: [0, 0] }, away: { lag: 0.08, rest: 0.03, len: [8, 14] }, masher: { lag: 0.06, rest: 0.03, len: [0.5, 1.5], mash: 1 }, lost: { lag: 0.1, rest: 0.08, len: [0.5, 1.5], lost: 1 }, chaos: { lag: 0.08, rest: 0.04, len: [0.5, 2], wild: 0.16 }, tail: { lag: 0.08, rest: 0.04, len: [0.4, 1.2] }, hold: { lag: 0.05, rest: 0, len: [0, 0] }, quit: { lag: 0.08, rest: 0.04, len: [0.4, 1.2] }, keys: { lag: 0.06, rest: 0.03, len: [0.4, 1.2] }, still: { lag: 0.08, rest: 0.03, len: [0.4, 1.2] }, idle: { lag: 0.08, rest: 0.014, len: [35, 50] }, new: { lag: 0.1, rest: 0.06, len: [0.5, 1.5] } }[style];
      const said = window.SAID = [-9, -9]; if (style === 'new') { const nil = () => {}; HUD.prompt = (id, what) => { if ([].concat(what).includes('act')) said[id] = G.time; }; HUD.count = HUD.meter = nil; }
      const M = { rest: style === 'away' ? 9 : 0.6, odd: 0, dir: 1, q: [], first: Math.random() < 0.5, flip: R(12, 30), mem, last: {}, still: 0, go: 0, told: 0 };
      const pos = p => { const h = G.mst.h && G.mst.h[p.id]; return h ? { x: h.x, y: h.y, out: !!(h.out || h.hang) } : { x: p.x + 11, y: p.y + p.h, out: !p.alive }; };
      const person = () => {
        M.flip = M.last.act ? Math.max(3, M.flip) : M.flip - dt; if (M.flip < 0) { // (nobody lets go of a rope to change jobs)
          M.flip = R(12, 30); M.first = Math.random() < 0.5; }
        const real = CPU.last[human]; CPU.last[human] = M.last; const was = CPU.bubbles.slice(); let o = brain.think(mem, H, A, dt, Object.assign(cpuInfo(H), { partnerCpu: true, first: M.first })) || {}; CPU.last[human] = real; CPU.bubbles[human] = was[human]; o = Object.assign({}, o);
        const calm = H.grounded || G.mst.surf, idle = !o.left && !o.right && !o.act && !o.jump && !o.down; M.busy = true;
        if (M.rest > 0) { M.rest -= dt; M.busy = false; o = {}; } else if (calm && Math.random() < K.rest * dt) M.rest = R(...K.len);
        else if (M.odd > 0) { M.odd -= dt; M.busy = false; o = { left: M.dir < 0, right: M.dir > 0, jump: M.oj && M.odd % 0.8 < 0.3 }; } else if (K.odd && calm && Math.random() < K.odd * dt) { M.odd = R(0.4, 2.2); M.dir = Math.random() < 0.7 ? -1 : 1; M.oj = Math.random() < 0.5; }
        if (K.wild) { if (M.wild > 0) { M.wild -= dt; M.busy = false; M.wn = (M.wn || 0) - dt; if (M.wn < 0) { M.wn = R(0.1, 0.9); const q = Math.random; M.wo = { left: q() < 0.4, right: q() < 0.4, up: q() < 0.2, down: q() < 0.25, jump: q() < 0.45, act: q() < 0.4 }; } o = Object.assign({}, M.wo); } else if (Math.random() < K.wild * dt) M.wild = R(1, 5); }
        if (style === 'tail') { const gap = pos(A).x - pos(H).x; M.tl = gap > 60 && gap < 340 && calm && !o.act ? (M.tl || 0) + dt : 0; if (M.tl > 0 && M.tl < 3.5) { M.busy = false; o = {}; } }
        if (style === 'hold' && !o.act && !o.left) { o.right = true; if (code === '9-4' && G.mst.h && !G.mst.surf) { const h = G.mst.h[human]; if (!h.g) M.edge = R(16, 80); else { const gone = r => MODES.ash.top(G.mst, h.x + r, h.y - 90)[0] > h.y + 170; if (gone(M.edge || 44) && !(gone(130) && gone(180) && gone(230))) o.jump = !M.last.jump; } } } // (sees an edge coming and jumps)
        if (style === 'keys') { M.kt = (M.kt === undefined ? R(1, 8) : M.kt) - dt; if (M.kt < 0) { M.key = M.key === undefined ? ['left', 'right', 'jump', 'act', 'down', 'none'][Math.floor(R(0, 6))] : undefined; M.kt = M.key ? R(6, 35) : R(4, 14); } if (M.key) { M.busy = false; o = { [M.key]: true }; } }
        if (style === 'still') { M.kt = (M.kt === undefined ? R(1, 8) : M.kt) - dt; if (M.kt < 0) { M.st = !M.st; M.kt = M.st ? R(6, 25) : R(4, 14); } if (M.st) { M.busy = false; const d = pos(A).x - pos(H).x; if (Math.abs(d) < 200) o = Math.abs(d) > 14 && M.kt > 4 && calm ? { right: d > 0, left: d < 0 } : {}; else M.busy = true; } }
        if (style === 'new') { const b = CPU.bubbles[1 - human]; if (b && b.t > 0 && /^(Go|Come)\b/.test(b.text)) { M.first = true; M.flip = Math.max(M.flip, 6); } if (Math.random() < 0.1) { MODES[G.level.def.mode].hud(); } if (o.act && G.time - said[human] > 5 && !M.last.act) { M.miss = (M.miss || 0) + dt; if (M.miss > 3) { said[human] = G.time; M.miss = 0; (out.dark = out.dark || []).push(t.toFixed(0) + 's ' + where(H)); } else o = { left: o.left, right: o.right }; } else M.miss = Math.max(0, (M.miss || 0) - dt * 0.5); }
        if (style === 'quit' && (M.quit = M.quit || { '9-1': () => H.x > 415 * T && H.grounded, '9-2': () => G.mst.car.go > 1, '9-3': () => G.mst.part === 'whale', '9-4': () => G.mst.surf }[code]())) { M.busy = false; o = {}; }
        if (K.bits && calm && G.time % 3 > 2.4) { delete o.left; delete o.right; } // (walks in short bits)
        if (style === 'rush') { const q = pos(H); if (q.out) M.calm = 5; M.calm = (M.calm || 0) - dt; M.still = idle && M.calm < 0 ? M.still + dt : 0;  if (M.still > 0.5) M.go = 0.9; if (M.go > 0) { M.go -= dt; o.right = true; delete o.left; if (Math.abs(H.vx) < 20 && G.time % 0.5 < 0.25) o.jump = true; } }
        if (K.mash) { M.mj = (M.mj || 0) - dt; if (M.mj < -0.12) M.mj = R(0.4, 1.8); if (M.mj < 0 && H.grounded) o.jump = !o.jump; M.ma = (M.ma || 0) - dt; if (M.ma < -0.15) M.ma = R(0.3, 1.1); if (M.ma < 0) o.act = true; }
        if (K.lost && o.act && !M.told) { const b = CPU.bubbles[1 - human]; M.wait = (M.wait || 0) + dt; if (b && b.t > 0 && b.up > 0.9 || M.wait > 12) { M.told = 4; M.wait = 0; } else { o.act = o.jump = o.up = false; M.busy = false; } } M.told = o.act && M.told ? 4 : Math.max(0, M.told - dt);
        if (o.jump && !M.last.jump && H.grounded) M.hold = R(0.24, 0.36); if (M.hold > 0) { M.hold -= dt; o.jump = true; } // (a finger stays on the key for a moment)
        M.last = { left: !!o.left, right: !!o.right, jump: !!o.jump, act: !!o.act, down: !!o.down, up: !!o.up };
        M.q.push(o); return M.q.length > K.lag * 120 ? M.q.shift() : {};
      };
      // how far they are: along, and up or down where the way goes there
      const far = p => { const q = pos(p), st = G.mst; if (st.surf) return st.surf.X + st.surf.s; if (code === '9-1') return q.x + (q.x > 40 * T && q.x < 60 * T || q.x > 172 * T && q.x < 190 * T ? Math.max(0, (code && 28 * T - q.y)) : 0); if (code === '9-2') return q.x < 3650 ? q.x : st.fall ? 5000 + q.x : 3650 + Math.max(0, 900 - q.y) * 1.2; if (code === '9-3') return st.part === 'fall' ? q.x + q.y : st.part === 'whale' ? q.x + 9000 : q.x; return q.x + Math.max(0, code === '9-4' && q.x > 5200 && q.x < 5600 ? (560 - q.y) : 0); };
      const long = 'good,rush'.includes(style) ? 14 : 'masher,chaos,new,keys'.includes(style) ? 45 : 24, out = { pics: [], log: [], stuck: [], left: 0, jit: 0, falls: [0, 0], say: {} }; let best = -1e9, since = 0, t = 0, apart = 0, wasOut = [false, false], turns = [], lastD = 0, bub = null, next = 0;
      const steps = Math.round(max * (style === 'keys' ? 2.5 : 1) / dt), more = show ? new Function('st', 'H', 'A', 'M', 'return ' + show) : null, where = p => { const q = pos(p); return Math.round(q.x) + ',' + Math.round(q.y) + (p.grounded ? 'g' : 'a') + (q.out ? 'X' : ''); };
      try {
        for (let i = 0; i < steps && G.mode === 'play'; i++) {
          cpuApply(H, G.mode === 'play' ? person() : {}); P.step(dt); G.clock += dt; t += dt; if (draw) P.updateParticles(dt);
          const a = pos(A), h = pos(H), m = Math.min(far(H), far(A)); if (m > best + 12) { if (since > long) out.stuck.push([Math.round(t), Math.round(since), out.at]); best = m; since = 0; } else if (M.busy && !G.mst.end && !G.mst.away) { since += dt; if (since < 0.1) out.at = where(H) + ' / ' + where(A); if (since > 60) { out.stuck.push([Math.round(t), 60, out.at + ' now ' + where(H) + ' / ' + where(A)]); break; } }
          const gap = Math.hypot(a.x - h.x, a.y - h.y); if (M.busy) apart = gap > 760 && !a.out && !h.out ? apart + dt : 0; if (apart > out.left) { out.left = apart; out.leftAt = where(H) + ' / ' + where(A); }
          [H, A].forEach((p, k) => { const q = pos(p); if (q.out && !wasOut[k]) { out.falls[k]++; if (log) out.log.push(t.toFixed(1) + 's ' + ['person', 'COMPUTER'][k] + ' falls at ' + where(p)); } wasOut[k] = q.out; if (!Number.isFinite(q.x + q.y + p.vx + p.vy) && !out.nan) out.nan = 'position is not a number at ' + t.toFixed(1) + 's, ' + ['person', 'computer'][k]; });
          const d = (A.input.right ? 1 : 0) - (A.input.left ? 1 : 0); if (d && d !== lastD) { if (lastD) turns.push([t, a.x]); lastD = d; } while (turns.length && turns[0][0] < t - 3) turns.shift(); if (turns.length > out.jit && Math.max(...turns.map(q => q[1])) - Math.min(...turns.map(q => q[1])) < 60) { out.jit = turns.length; out.jitAt = t.toFixed(1) + 's ' + where(H) + ' / ' + where(A); }
          const b = CPU.bubbles[1 - human]; if (b && b.t > 0 && b !== bub) { bub = b; out.say[b.text] = (out.say[b.text] || 0) + 1; if (log) out.log.push(t.toFixed(1) + 's says "' + b.text + '"'); }
          if (log && t >= next) { next += log; out.log.push(t.toFixed(1) + 's  person ' + where(H) + '  computer ' + where(A) + (M.busy ? '' : ' (rests)') + (more ? '  ' + JSON.stringify(more(G.mst, H, A, M)) : '')); }
          if (draw && i % pace === 0) P.render(1 / 60); if (shots && i % 1080 === 540) { P.render(1 / 60); out.pics.push([Math.round(t), document.getElementById('game').toDataURL('image/jpeg', 0.8)]); }
        }
      } catch (e) { out.err = String(e.stack || e).slice(0, 400); }
      const res = G.results[lv]; Object.assign(out, { t: Math.round(t), done: !!res, medal: res && res.medal ? ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier] + ' ' + JSON.stringify(res.medal.vals) : '', cpu: [...P.CPU.errs] }); if (since > long && !res) out.stuck.push([Math.round(t), Math.round(since), out.at]); return out;
    }, { code, style, human, seed, max, draw, log, show, pace, shots: !!shots });
    if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const [t, u] of r.pics) fs.writeFileSync(path.join(shots, `${code}-${style}-${human}-${seed}-${String(t).padStart(3, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
    for (const l of r.log) console.log('   ' + l); const all = [...errs, ...(r.nan ? [r.nan] : []), ...(r.err ? [r.err] : []), ...r.cpu], w = []; if (!r.done) w.push('NOT FINISHED'); for (const [t, s, at] of r.stuck) w.push(`STUCK ${s}s at ${t}s (${at})`); if (r.left > 9) w.push(`LEFT ${Math.round(r.left)}s (${r.leftAt})`); if (r.jit > 11) w.push(`JITTER ${r.jit} (${r.jitAt})`); if (all.length) w.push('ERROR ' + all[0]); 
    n++; if (w.length) bad++; if (r.dark) w.push('NOT TOLD ' + r.dark.join('; ')); // (a hint for the reader, not a fault: some things are optional)
    console.log(`${code} ${style.padEnd(7)} as ${['Pip', 'Bo '][human]} s${seed} ${r.done ? 'done' : '----'} ${String(r.t).padStart(3)}s falls ${r.falls[0]} (computer ${r.falls[1]}) ${r.medal}${w.length ? '  ! ' + w.join('  ! ') : ''}`); await page.close();
  }
  console.log(`${n} runs, ${bad} with something to look at`); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
