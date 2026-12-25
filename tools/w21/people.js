#!/usr/bin/env node
// World 21 played by a simulated person beside the computer (1-player mode), from the start of a level to its end, again
// and again. The person knows the rules (it borrows the level's brain) but plays like somebody: every run another way, as Pip
// and as Bo.
//
//   good     plays well, a slip now and then                 rush     runs ahead, presses on, does not look back
//   slow     stops and thinks between two moves              mash     presses the button all the time, just in case
//   wait     stands still for 6 to 12 s now and then         new      does not know what half of the things are at first
//   wander   walks off the wrong way, hops about             still    does nothing at all for 25 to 40 s, twice or more
//   chaos    6 to 16 s of anything at all, then plays on: finds places nobody gets out of again
//   lead     only ever runs right and jumps, uses the button when it feels like it; after 20 s without getting on it thinks
//   hold     keeps one key pressed for 5 to 12 s, whatever happens
//   mute     hardly ever does the job that helps the friend (burner, kite, clouds): the friend has to ask for it
//
// A run is clean when the level came to its end, nothing threw, the light stayed on, nobody left the world and nothing
// stood still for `--stuck` seconds. The picture is drawn as well (every `--draw` s), so faults of the painting count too.
//
//   node tools/w21/people.js <21-1|21-2|21-3|21-4> [--runs=12] [--first=1] [--styles=slow,rush] [--person=0|1] [--draw=1, 0 = never]
//                            [--stuck=60 (110 in 21-4)] [--skill=easy|normal|hard] [--film=folder] [--trace=1] [--words] [--log=a,b]
// "out of sight" adds up how long a hero was outside the picture, "under the boxes" how long behind the clock and the names at the top.
// --words prints what the computer said and the messages of the level; --log=60,75 prints both every 0.1 s between those seconds.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const code = process.argv[2], opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const runs = +opt('runs', 12), first = +opt('first', 1), draw = +opt('draw', 1), trace = +opt('trace', 0), film = opt('film', ''), stuckT = +opt('stuck', code === '21-4' ? 110 : 60), words = process.argv.includes('--words'), log = opt('log', '');
const STYLES = 'good,slow,rush,wander,wait,mash,new,chaos,lead,still,hold,mute' + (code === '21-1' ? ',burn,steer' : ''), styles = opt('styles', STYLES).split(','), only = opt('person', ''), skill = opt('skill', '');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\/js\//g, '')));
  p.on('console', m => { if (m.type() === 'error' || /Lighting is off|^Light of|is not defined|^painter:/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let a = gen(1); const o = gen(12345); window.__in = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__in ? a() : o()); });
  await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html' + (draw ? '?lumen=1' : ''));
  await p.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
  if (film) fs.mkdirSync(film, { recursive: true });
  let clean = 0, best = 0, bad = 0;
  for (let r = first; r < first + runs; r++) {
    const style = styles[(r - 1) % styles.length], human = only !== '' ? +only : (r + Math.floor((r - 1) / Math.max(2, styles.length))) % 2, sk = skill || ['normal', 'easy', 'hard'][(r - 1) % 3], t0 = Date.now(); errs.length = 0;
    await p.evaluate(({ code, style, human, seed, sk, log }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      window.__seed(seed * 7919 + human * 31 + style.length * 101); window.__in = true; G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; CPU.cfg.skill = sk; G.cpuOn = human ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i); G.introT = 0;
      const H = G.players[human], A = G.players[1 - human], R = Math.random, S = {}, brain = CPU.brains[G.level.def.mode], me = { t: 0, stop: 0, next: 2 + R() * 4, slip: 0, seen: {}, tap: 0, lost: 0, far: -1e9 }, duel = code === '21-4', cloud = code === '21-3', kite = code === '21-2', bal = code === '21-1';
      const info = () => Object.assign(cpuInfo(H), { partnerCpu: false, skill: duel ? (style === 'good' || style === 'rush' ? 0.7 : 0.4) : 1 }); if (brain.reset) brain.reset(S, H, info());
      // where they are: one number that grows as long as things go on
      const far = () => {
        const st = G.mst; if (duel) return (G.match ? G.match.round * 1000 : 0) + Math.min(990, st.rt || 0);
        if (bal) return (st.alt || 0) + ({ rip: 5000 + (2 - st.tears.length) * 500 - st.alt, boost: 5000, dock: 9000, moored: 12000 }[st.phase] || (st.ripped ? 6000 : 0)) + (st.phase === 'dock' ? st.pull[0] * 200 + st.pull[1] * 200 : 0) + (st.phase === 'moored' ? 5000 - Math.max(...G.players.map(q => Math.abs(q.x - G.level.door.x))) : 0) + st.patches.length * 60;
        if (kite) { const q = st.run || H; return q.x + (st.dr && st.dr.st === 'ride' ? st.dr.x * 0.2 : 0) + (st.tied || 0) * 3000 + (st.phase === 'won' ? 2e4 - Math.abs(q.x - G.level.door.x) : 0); }
        const at = q => { const x = q.x, tw = CB.tower; return x > tw.x0 - 4 && x < tw.x1 + 50 && !st.rung ? tw.x0 + (22 * T - Math.min(q.y, q.y)) * 1.5 : x; }; return Math.min(at(H), at(A)) + (st.whale && st.whale.st === 'ride' ? 0 : 0) + (st.rung ? 1500 : 0) + (st.done ? 5000 : 0);
      };
      const helps = out => { if (cloud) out.act = false; else if (bal) out.act = false; else if (kite && G.mst.run !== H) { out.left = out.right = out.up = out.down = out.act = false; } };
      // what a person does now: the sense of the level's brain, spoiled by the way they play
      const think = dt => {
        me.t += dt; const st = G.mst;
        // in the balloon most people pick a job and stay with it for a while: 0 burns, 1 steers, 2 does what the other one leaves
        if (bal) { me.keep = (me.keep || 0) - dt; if (me.keep <= 0) { me.keep = 12 + R() * 40; me.job = Math.floor(R() * 3); } if (style === 'burn') me.job = 0; if (style === 'steer') me.job = 1; if (me.job < 2) { S.burn = !me.job; S.pat = S.go = 99; S.oa = 0; } else if (S.pat > 50) S.pat = S.go = 0.8; }
        let out = brain.think(S, H, A, dt, info()) || {}; const k = human, said = CPU.bubbles[1 - k] && CPU.bubbles[1 - k].t > 0 ? CPU.bubbles[1 - k].text : '';
        const f = far(); if (f > me.far + 30) { me.far = f; me.lost = 0; } else me.lost += dt; const wise = me.lost > 20 && me.lost % 26 > 10; // (after a while everybody tries it another way)
        if (style === 'chaos') {
          me.turn = (me.turn ?? 5) - dt; if (me.turn <= 0) { me.wild = !me.wild; me.turn = me.wild ? 6 + R() * 10 : 14 + R() * 12; }
          if (me.wild) { me.tap -= dt; if (me.tap <= 0) { me.tap = 0.12 + R() * 1.1; const d = R(); me.mix = { left: d < 0.36, right: d > 0.5, jump: R() < 0.4 && 'tap', down: R() < 0.2, up: R() < 0.3, act: R() < 0.35 && 'tap' }; me.held = R() < 0.4; } out = Object.assign({}, me.mix); if (me.mix.jump === 'tap') me.mix.jump = true; if (me.mix.act === 'tap') me.mix.act = me.held; return out; }
        }
        if (style === 'lead' && !wise && !duel) {
          me.tap -= dt; if (bal || (kite && st.run !== H)) { if (me.tap <= 0) { me.tap = 0.5 + R() * 2.5; const d = R(); me.mix = { left: d < 0.3, right: d > 0.45, up: R() < 0.35, down: R() < 0.2, act: R() < 0.5 }; } return Object.assign({}, me.mix); }
          out = { right: true, act: R() < dt * 0.7 ? 'tap' : kite && !H.grounded }; if (H.grounded && me.tap <= 0 && (R() < dt * 1.4 || Math.abs(H.vx) < 20 || !M2(H))) { me.tap = 0.4; me.long = 0.3; out.jump = 'tap'; } if (me.long > 0) { me.long -= dt; out.jump = out.jump || true; } return out;
        }
        if (style === 'hold') { me.next -= dt; if (me.next <= 0) { if (me.key) { me.key = ''; me.next = 5 + R() * 8; } else { me.key = ['left', 'right', 'jump', 'act', 'down', 'up'][Math.floor(R() * 6)]; me.next = 5 + R() * 7; } } if (me.key) { out[me.key] = true; if (me.key === 'left') out.right = false; if (me.key === 'right') out.left = false; } return out; }
        if (style === 'mute' && !(said && !/run|great|good/i.test(said)) && !wise && !duel) helps(out);
        // stop and look; stand about; walk off; press things
        const odd = { slow: 1, wait: 1, wander: 1, still: 1 }[style] || 0;
        if (odd) { me.next -= dt; if (me.next <= 0 && !(me.stop > 0) && !(kite && G.mst.hang && G.mst.run === H)) { me.next = style === 'slow' ? 0.8 + R() * 1.8 : style === 'wait' ? 14 + R() * 14 : style === 'still' ? 45 + R() * 30 : 4 + R() * 5; me.stop = style === 'slow' ? 0.6 + R() * 1.6 : style === 'wait' ? 6 + R() * 6 : style === 'still' ? 25 + R() * 15 : 0.7 + R() * 1.6; me.next += me.stop; me.dir = R() < 0.6 ? -1 : 1; me.hops = R() < 0.5; me.ud = R(); } }
        if (me.stop > 0) { me.stop -= dt; return style === 'wander' ? { left: me.dir < 0, right: me.dir > 0, jump: me.hops && me.stop % 0.7 < 0.1, up: me.ud < 0.3, down: me.ud > 0.8 } : {}; }
        if (style === 'mash') { me.tap -= dt; if (me.tap <= 0) { me.tap = 0.12 + R() * 0.3; if (R() < 0.8) out.act = 'tap'; if (R() < 0.12) out.jump = 'tap'; } }
        if (style === 'rush') { if (R() < dt * 2) out.act = 'tap'; if (!duel && !bal && R() < 0.5 && !out.left && H.grounded && (me.dash = (me.dash || 0) + dt) % 6 < 2.2) out.right = true; }
        if (style === 'new') for (const q of ['down', 'jump', 'right', 'left', 'up', 'act']) if (out[q]) { const id = q + Math.floor(me.t / 2.5); if (me.seen[id] === undefined) me.seen[id] = R() < Math.min(0.95, 0.35 + me.t * 0.006); if (!me.seen[id]) out[q] = false; }
        if (R() < dt * ({ slow: 0.08, wander: 0.1, rush: 0.12, mash: 0.08, new: 0.14 }[style] || 0.05)) me.slip = 0.15 + R() * 0.3; if (me.slip > 0) { me.slip -= dt; out = me.last || {}; if (out.act === 'tap' || out.jump === 'tap') out = Object.assign({}, out, { act: false, jump: false }); }
        me.last = out; return out;
      };
      const M2 = q => { const r = Math.floor((q.y + q.h + 4) / T); return '%#=^~'.includes(tile(Math.floor((q.x + q.w + 14) / T), r)) || Movers.list.some(m => !m.off && q.x + q.w + 10 > m.x && q.x + q.w < m.x + m.w && Math.abs(m.y - q.y - q.h) < 10); };
      const H0 = 540, run = window.__run = { n: 0, best: -1e9, at: 0, worst: 0, worstAt: '', turn: 0, turns: 0, turnAt: {}, bad: '', said: {}, msgs: {}, falls: {}, out: {}, box: 0, log: [] }; window.__in = false; let was = [true, true];
      window.__go = (steps, stuck) => {
        const P = window.__pipbo; for (let q = 0; q < steps && G.mode === 'play'; q++, run.n++) {
          window.__in = true; if (!(G.introT > 0)) cpuApply(H, think(P.DT)); P.step(P.DT); G.clock += P.DT; window.__in = false; if (typeof HUD !== 'undefined') for (const w of [HUD.title, HUD.line]) if (w) w.t += P.DT;
          const t = run.n * P.DT, f = far(), st = G.mst, pos = q => `${(q.x / T).toFixed(1)},${((q.y + q.h) / T).toFixed(1)}${q.grounded ? 'g' : 'a'}${q.alive ? '' : 'X'}`; if (f > run.best + 8) { run.best = f; run.at = t; } else if (t - run.at > run.worst) { run.worst = t - run.at; run.worstAt = `${Math.round(run.at)}s ${st.phase || st.ph || ''}${st.whale ? ' whale ' + st.whale.st : ''}${st.dr ? ' dragon ' + st.dr.st : ''} person ${pos(H)} computer ${pos(A)}`; }
          const bub = CPU.bubbles[1 - human]; if (bub && bub.t > 0) run.said[bub.text] = (run.said[bub.text] || 0) + P.DT; const l = HUD.line && HUD.line.t < 2.5 && (HUD.line.text || HUD.line.str); if (l) run.msgs[l] = (run.msgs[l] || 0) + P.DT;
          if (!duel && A.alive && A.grounded) { const d = Math.sign((A.input.right ? 1 : 0) - (A.input.left ? 1 : 0)); if (d && d !== run.turn) { if (run.turn && t - (run.turnT || 0) < 0.25) { run.turns++; const c = bal ? st.phase + Math.floor(st.alt / 1000) : Math.round(A.x / T / 4) * 4; run.turnAt[c] = (run.turnAt[c] || 0) + 1; } run.turn = d; run.turnT = t; } }
          [H, A].forEach((q, j) => { if (was[j] && !q.alive && !duel) { const w = (j ? 'computer ' : 'person ') + Math.round(q.x / T); run.falls[w] = (run.falls[w] || 0) + 1; } was[j] = q.alive; });
          if (kite && !!st.haul !== !!run.haul) { run.haul = !!st.haul; if (run.haul && st.haul.s !== undefined) { const w = 'back to ' + Math.round((st.haul.s || st.haul.m || { x: 0 }).x / T); run.falls[w] = (run.falls[w] || 0) + 1; } }
          if (log && run.n % (log[2] || 6) === 0 && t > log[0] && t < log[1]) run.log.push(`  ${t.toFixed(1)} P ${pos(H)} v${Math.round(H.vx)},${Math.round(H.vy)} ${Object.keys(H.input).filter(k => H.input[k]).join('+')} | C ${pos(A)} v${Math.round(A.vx)},${Math.round(A.vy)} ${Object.keys(A.input).filter(k => A.input[k]).join('+')} | ${st.phase || st.ph || ''} ${st.alt ? 'alt ' + Math.round(st.alt) + ' heat ' + st.heat.toFixed(2) + ' x ' + Math.round(st.x) + ' lane ' + Math.round(MODES.balloon.laneX(st.alt + 70)) + ' vx ' + Math.round(st.vx) + (st.bolt ? ' bolt ' + Math.round(st.bolt.x) : '') + ' geese ' + st.geese.length + ' tears ' + st.tears.length : ''}${st.fly && st.fly.x ? ' kite ' + (st.fly.x / T).toFixed(1) + ',' + (st.fly.y / T).toFixed(1) + ' lift ' + (st.lift || 0).toFixed(1) + ' tan ' + (st.tan || 0).toFixed(1) : ''}${said()}`);
          { const V = Cam.view(); for (const z of G.players) { if (!z.alive && !duel) continue; const w = duel ? st.pl[z.id] : { x: z.x + 11, y: z.y + 13 }, sx = (w.x - V.x) * Cam.z, sy = (w.y - V.y) * Cam.z; if (w.phase === 'done') continue; if (sx < -8 || sy < -8 || sx > W + 8 || sy > H0 + 8) { const c = (z === H ? 'person' : 'computer') + (sy < -8 ? ' above ' : sy > H0 + 8 ? ' below ' : ' beside ') + (duel ? st.c.key : bal ? st.phase : Math.round(w.x / T / 12) * 12); run.out[c] = (run.out[c] || 0) + P.DT; } else if (duel ? sy < 100 && Math.abs(sx - W / 2) < 205 && !(sy > 46 && sy < 74 && Math.abs(sx - W / 2) > 40) : sy < 40 && sx < 170 || sy < 74 && sx > W - 175) run.box += P.DT; } }
          for (const z of G.players) if (!duel && (!isFinite(z.x + z.y + z.vx + z.vy) || z.y > 20000 || z.x < -3000)) run.bad = 'left the world: ' + (z === H ? 'person ' : 'computer ') + z.x + ',' + z.y;
          if (duel && st.pl && st.pl.some(q => !isFinite(q.x + q.y + q.sp + q.ang))) run.bad = 'a plane is nowhere';
          if (t - run.at > stuck) { run.bad = 'STUCK since ' + run.worstAt; return true; }
        }
        return G.mode !== 'play';
      };
      const said = () => CPU.bubbles.map(b => (b && b.t > 0 ? ' "' + b.text + '"' : '')).join(''); window.__i = i;
    }, { code, style, human, seed: r, sk, log: log ? log.split(',').map(Number) : null });
    let done = false, t = 0; const lines = [];
    while (!done && t < (style === 'mute' ? 1800 : 900)) {
      done = await p.evaluate(({ s, stuck, draw }) => { const P = window.__pipbo, d = window.__go(Math.round(s / P.DT), stuck); if (draw) { if (P.updateParticles) P.updateParticles(1 / 60); P.render(1 / 60); } return d; }, { s: draw || 10, stuck: stuckT, draw }); t += draw || 10;
      if (trace && Math.round(t / (draw || 10)) % trace === 0) lines.push(await p.evaluate(({ t }) => { const st = G.mst; return t + 's ' + G.players.map(q => `${(q.x / T).toFixed(1)},${((q.y + q.h) / T).toFixed(1)}${q.grounded ? 'g' : 'a'}${q.alive ? '' : 'X'}`).join('  ') + ' ' + (st.phase || st.ph || '') + (st.alt ? ' alt ' + Math.round(st.alt) : '') + CPU.bubbles.map(b => (b && b.t > 0 ? ' "' + b.text + '"' : '')).join(''); }, { t }));
      if (film && Math.round(t) % 6 === 0) fs.writeFileSync(path.join(film, `${code}-${String(r).padStart(2, '0')}-${style}-${String(Math.round(t)).padStart(3, '0')}.jpg`), Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.8))).split(',')[1], 'base64'));
    }
    const q = await p.evaluate(() => { const r = G.results[window.__i], u = window.__run, S = o => Object.entries(o).map(([k, v]) => k + ' ' + (v % 1 ? v.toFixed(0) + 's' : v)).join(', '); return { mode: G.mode, res: r && { kind: r.kind, winner: r.winner, rounds: r.rounds, falls: r.falls, time: Math.round(r.time), medal: r.medal && ['none', 'bronze', 'silver', 'gold'][r.medal.tier] }, simT: Math.round(u.n * window.__pipbo.DT), worst: Math.round(u.worst), worstAt: u.worstAt, bad: u.bad, turns: u.turns, turnAt: Object.entries(u.turnAt).filter(e => e[1] > 7).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => ` (${n} near ${c})`).join(''), falls: S(u.falls), out: S(Object.fromEntries(Object.entries(u.out).filter(e => e[1] > 0.7))), box: Math.round(u.box), said: S(u.said), msgs: S(u.msgs), cpu: [...CPU.errs], log: u.log }; });
    const fault = q.bad || (!q.res ? 'NOT FINISHED' : '') || (q.cpu.length ? 'computer: ' + q.cpu.join(',') : '') || (errs.length ? 'error: ' + [...new Set(errs)].join(' | ').slice(0, 500) : ''); if (fault) { clean = 0; bad++; } else best = Math.max(best, ++clean);
    if (lines.length) console.log(lines.join('\n')); if (q.log.length) console.log(q.log.join('\n'));
    console.log(`${code} run ${String(r).padStart(3)} ${style.padEnd(6)} as ${['Pip', 'Bo '][human]}${code === '21-4' ? ' vs ' + sk.padEnd(6) : ''} ${fault ? 'FAULT ' + fault : 'clean'}  ${q.res ? (q.res.kind === 'versus' ? `won by ${q.res.winner < 0 ? 'nobody' : q.res.winner === human ? 'the person' : 'the computer'} ${(q.res.rounds || []).join('-')}` : `${q.res.time}s, falls ${q.res.falls}, ${q.res.medal}`) : ''} [longest halt ${q.worst}s: ${q.worstAt}]${q.falls ? ' fell: ' + q.falls : ''}${q.out ? ' OUT OF SIGHT: ' + q.out : ''}${q.box > 2 ? ' under the boxes ' + q.box + 's' : ''}${q.turns > 5 ? ' dithers ' + q.turns + q.turnAt : ''}${words && q.said ? ' says: ' + q.said : ''}${words && q.msgs ? ' lines: ' + q.msgs : ''}  (${q.simT}s in ${Math.round((Date.now() - t0) / 1000)}s)`);
  }
  console.log(`${code}: ${clean} clean runs in a row at the end, ${best} at best, ${bad} faults in ${runs}`);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
