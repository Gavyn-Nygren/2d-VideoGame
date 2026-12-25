#!/usr/bin/env node
// World 19 played by a simulated person beside the computer (1-player mode), from the start of a level to its end, again
// and again. The person knows the rules but plays like somebody: every run another way, as Pip and as Bo.
//
//   good     looks, plays well, a slip now and then          rush     runs or pumps ahead without looking back
//   slow     stops and thinks between two moves              mash     presses the buttons all the time, just in case
//   wait     stands still for 6 to 12 s now and then         new      does not know what half of the things are at first
//   wander   walks off the wrong way, hops about             keep     (19-1) holds on to the sack as long as it can
//   chaos    6 to 16 s of anything at all (runs back, throws the gold away, leaves the friend), then plays on: finds places
//            nobody gets out of again                        lead     (19-1) runs ahead alone all the time and never looks back
//   toss     (19-1) throws the sack at the oddest moments
//
// A run is clean when the level came to its end, nothing threw, the light stayed on, nobody left the world and nothing
// stood still for `--stuck` seconds. The picture is drawn as well (every `--draw` s), so faults of the painting count too.
//
//   node tools/w19/people.js <19-1|19-2|19-3|19-4> [--runs=12] [--first=1] [--styles=slow,rush] [--person=0|1] [--draw=1]
//                            [--stuck=45 (90 in 19-4, where duellists stand still by rule)] [--skill=easy|normal|hard] [--film=folder] [--trace=1] [--from=chase] [--watch=58,64]
// --watch prints every sixth step of the computer while it is between those two columns (19-1).
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const code = process.argv[2], opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const runs = +opt('runs', 12), first = +opt('first', 1), draw = +opt('draw', 1), trace = +opt('trace', 0), film = opt('film', ''), stuckT = +opt('stuck', 0), from = opt('from', ''), watch = opt('watch', '');
const all = { '19-1': 'good,slow,rush,wander,wait,keep,mash,new,chaos,lead,toss', '19-2': 'good,slow,mash,wait,new,rush,wander,chaos', '19-3': 'good,new,slow,wait,mash,rush,wander,chaos', '19-4': 'good,slow,mash,new,rush,wait,wander,chaos' };
const styles = opt('styles', all[code] || '').split(','), only = opt('person', ''), skill = opt('skill', '');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\/js\//g, '')));
  p.on('console', m => { if (m.type() === 'error' || /Lighting is off|^Light of|is not defined/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let a = gen(1); const o = gen(12345); window.__in = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__in ? a() : o()); });
  await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html?lumen=1');
  await p.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
  if (film) fs.mkdirSync(film, { recursive: true });
  let clean = 0, best = 0;
  for (let r = first; r < first + runs; r++) {
    const style = styles[(r - 1) % styles.length], human = only !== '' ? +only : (r + Math.floor((r - 1) / Math.max(2, styles.length))) % 2, sk = skill || ['normal', 'easy', 'hard'][(r - 1) % 3], t0 = Date.now(); errs.length = 0;
    await p.evaluate(({ code, style, human, seed, sk, from }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      window.__seed(seed * 7919 + human * 31 + style.length * 101); window.__in = true; G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; CPU.cfg.skill = sk; G.cpuOn = human ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i); G.introT = 0;
      if (from && G.lmode.test) G.lmode.test(from);
      const H = G.players[human], A = G.players[1 - human], R = Math.random, S = {}, brain = CPU.brains[G.level.def.mode], me = { t: 0, stop: 0, next: 2 + R() * 4, go: 0, dir: 0, slip: 0, hold: {}, seen: {}, bored: 0, tap: 0, wait: 0 };
      const level = { easy: 0.35, normal: 0.7, hard: 1 }, info = () => Object.assign(cpuInfo(H), { partnerCpu: false, skill: G.level.def.kind === 'versus' ? level[style === 'good' || style === 'rush' ? 'normal' : 'easy'] : 1 });
      if (brain.reset) brain.reset(S, H, info());
      const heist = code === '19-1', duel = code === '19-4';
      // where they are: one number that grows as long as things go on
      const far = () => { const st = G.mst; if (duel) return (G.match ? G.match.round * 1000 : 0) + (st.n || 0) * 10 + (st.pl ? st.pl.reduce((a, q) => a + (q.pts || 0) + (4 - q.hats), 0) : 0); if (heist) return Math.min(H.x, A.x) + (st.rex ? 500 + 400 * (st.rex.n || 0) + (st.rex.st === 'gone' ? 9999 : 0) : 0) + (st.brake ? 9e4 + st.brake.t * 100 : 0) + (st.cut && st.cut.s ? 300 : 0); return st.car.x + (st.phase === 'won' ? 9e5 + G.time * 100 : 0) + (st.sh ? st.sh.d : 0) + (st.lode ? (st.lode.hp !== undefined ? 1000 - st.lode.hp : st.lode.n || 0) : 0); };
      // what a person does now: the sense of the level's brain, spoiled by the way they play
      const think = dt => {
        me.t += dt; const st = G.mst; let out = brain.think(S, H, A, dt, info()) || {}; const air = heist && !H.grounded, k = human;
        if (heist) {
          const m = MODES.heist, x = H.x + H.w / 2, ax = A.x + A.w / 2, mine = m.held() === k, g = m.wide(x), said = CPU.bubbles[1 - k] && CPU.bubbles[1 - k].t > 0 ? CPU.bubbles[1 - k].text : '';
          me.lost = me.far !== undefined && H.x > me.far + 30 ? 0 : (me.lost || 0) + dt; if (!me.lost) me.far = H.x; const wise = me.lost > 16 && me.lost % 24 > 12; // after a while everybody tries it another way
          if ((style === 'rush' || style === 'new') && !wise && !st.brake && H.alive && !(H.onMover && H.onMover.kind === 'horse') && st.part < 6 && !(st.rex && style === 'new')) {
            // run right, jump what is in the way; no look at the friend or the whistle
            out = { right: true }; const c = Math.floor((x + 24) / T), row = Math.floor((H.y + H.h - 4) / T), wall = '%Z'.includes(tile(c, row)) && !(tile(c, row) === 'Z' && G.level.sw.Z.on); let e = null; for (let q = 0; q < 70; q += 6) if (m.top(x + q, H.y) > 700) { e = q; break; }
            if (H.grounded && (wall || (e !== null && e < 14 + R() * 10)) && !(me.tap > 0)) { me.tap = 0.4; me.long = 0.34; out.jump = 'tap'; } me.tap -= dt; if (me.long > 0) { me.long -= dt; out.jump = out.jump || true; }
            const bm = m.beamIn(x); if (bm !== null && bm < 0.3 && bm > -0.1 && H.grounded) { const id = Math.round(st.bt * 0 + (st.nb || 0)); if (me.seen[id] === undefined) me.seen[id] = R() < (style === 'new' ? 0.4 : 0.65); if (me.seen[id]) { out = { down: true }; } }
            if (mine && g && g.x0 - x < 60 && A.alive) { me.wait += dt; if (me.wait > (style === 'rush' ? 0.8 : 2.5) && m.aim(H)) { out.act = 'tap'; me.wait = 0; } if (style === 'new' || me.wait < 0.8) out.right = out.jump = false; }
          }
          if (style === 'lead' && !wise && !st.brake && H.alive && !(H.onMover && H.onMover.kind === 'horse') && !(st.rex && st.rex.st !== 'gone')) { // (jumps well, waits for nobody)
            const c = Math.floor((x + 24) / T), row = Math.floor((H.y + H.h - 4) / T), wall = '%Z'.includes(tile(c, row)) && !(tile(c, row) === 'Z' && G.level.sw.Z.on); let e = null; for (let q = 0; q < 70; q += 6) if (m.top(x + q, H.y) > 700) { e = q; break; }
            if (x < 148 * T || x > 158 * T) { out = { right: true }; if (H.grounded && (wall || (e !== null && e < 9)) && !(me.tap > 0)) { me.tap = 0.4; me.long = 0.36; out.jump = 'tap'; } me.tap -= dt; if (me.long > 0) { me.long -= dt; out.jump = out.jump || true; } if (mine && g && g.x0 - x < 40 && R() < dt) out.act = 'tap'; }
          }
          if (style === 'toss' && mine && R() < dt * 0.7) out.act = 'tap';
          if (style === 'keep' && mine && out.act) { me.kept = (me.kept || 0) + dt; if (me.kept < 5 && !/Toss/.test(said)) out.act = false; else if (me.kept > 7) me.kept = 0; }
          void ax;
        }
        if (heist && st.brake) return out;
        if (style === 'chaos' && !(heist && H.onMover && H.onMover.kind === 'horse')) {
          me.turn = (me.turn ?? 5) - dt; if (me.turn <= 0) { me.wild = !me.wild; me.turn = me.wild ? 6 + R() * 10 : 14 + R() * 12; }
          if (me.wild) { me.tap -= dt; if (me.tap <= 0) { me.tap = 0.12 + R() * 1.1; const d = R(); me.mix = { left: d < 0.36, right: d > 0.5, jump: R() < 0.4, down: R() < 0.12, up: R() < 0.2 }; me.mix.jump = me.mix.jump && 'tap'; if (R() < 0.35) me.mix.act = 'tap'; } out = Object.assign({}, me.mix); if (me.mix.jump === 'tap') me.mix.jump = true; me.mix.act = R() < 0.5 && !!me.mix.act; return out; }
        }
        // stop and look; stand about; walk off; press things
        const safe = !air && !(heist && H.onMover && H.onMover.kind === 'horse') && !(heist && st.front > 0 && st.part < 6 && style !== 'wait'), odd = { good: 0, slow: 1, wait: 1, wander: 1 }[style] || 0;
        if (odd && safe) { me.next -= dt; if (me.next <= 0) { me.next = style === 'slow' ? 0.8 + R() * 1.8 : style === 'wait' ? 9 + R() * 12 : 4 + R() * 5; me.stop = style === 'slow' ? 0.6 + R() * 1.6 : style === 'wait' ? 6 + R() * 6 : 0.7 + R() * 1.6; me.dir = R() < 0.6 ? -1 : 1; me.hops = R() < 0.5; } }
        if (me.stop > 0 && safe) { me.stop -= dt; out = style === 'wander' ? { left: me.dir < 0, right: me.dir > 0, jump: me.hops && me.stop % 0.7 < 0.1, up: me.dir < 0, down: R() < 0.02 } : {}; return out; }
        if (style === 'mash') { me.tap -= dt; if (me.tap <= 0) { me.tap = 0.12 + R() * 0.3; if (R() < 0.8) out.act = 'tap'; if (R() < 0.12) out.jump = 'tap'; } }
        if (style === 'rush' && !heist) { if (R() < dt * 3) out.act = 'tap'; if (out.down && R() < 0.02) me.slip = 0.3; }
        if (style === 'new' && !heist) { for (const q of ['down', 'jump', 'right', 'left', 'up', 'act']) if (out[q]) { const id = q + Math.floor(me.t / 2.5); if (me.seen[id] === undefined) me.seen[id] = R() < Math.min(0.95, 0.35 + me.t * 0.006); if (!me.seen[id]) out[q] = false; } }
        if (R() < dt * ({ slow: 0.08, wander: 0.1, rush: 0.12, mash: 0.08, new: 0.14 }[style] || 0.05)) me.slip = 0.15 + R() * 0.3; if (me.slip > 0) { me.slip -= dt; out = me.last || {}; if (out.act === 'tap' || out.jump === 'tap') out = Object.assign({}, out, { act: false, jump: false }); }
        me.last = out; return out;
      };
      const run = window.__run = { n: 0, best: -1e9, at: 0, worst: 0, worstAt: '', idle: 0, turn: 0, turns: 0, bad: '', said: {}, falls: [] }; window.__in = false;
      const keys = o => (o.up ? Object.assign({}, o, { up: false, jump: o.jump || true }) : o); // (at a keyboard up and jump are one key: input.up comes only from a controller's stick)
      window.__go = (steps, stuck, watch) => {
        const P = window.__pipbo; for (let q = 0; q < steps && G.mode === 'play'; q++, run.n++) {
          window.__in = true; if (!(G.introT > 0)) cpuApply(H, keys(think(P.DT))); P.step(P.DT); G.clock += P.DT; window.__in = false; if (typeof HUD !== 'undefined') for (const w of [HUD.title, HUD.line]) if (w) w.t += P.DT;
          if (watch && run.n % 6 === 0 && A.x / T > watch[0] && A.x / T < watch[1]) (run.log = run.log || []).push(`   ${(run.n * P.DT).toFixed(2)} ${(A.x / T).toFixed(2)},${((A.y + A.h) / T).toFixed(2)}${A.grounded ? 'g' : 'a'} v ${Math.round(A.vx)},${Math.round(A.vy)} ${Object.keys(A.input).filter(k => A.input[k]).join('+')} | person ${(H.x / T).toFixed(1)},${((H.y + H.h) / T).toFixed(1)} ${Object.keys(H.input).filter(k => H.input[k]).join('+')} ${G.mst.sack ? `${G.mst.sack.s}${G.mst.sack.who} at ${(G.mst.sack.x / T).toFixed(1)},${(G.mst.sack.y / T).toFixed(1)}` : ''}${G.mst.rex ? ` rex ${G.mst.rex.st} ${(G.mst.rex.x / T).toFixed(1)}` : ''}`);
          const t = run.n * P.DT, f = far(); if (f > run.best + 8) { run.best = f; run.at = t; } else if (t - run.at > run.worst) { run.worst = t - run.at; const st = G.mst; run.worstAt = `${Math.round(run.at)}s part ${st.part ?? st.phase ?? st.ph} person ${Math.round(H.x / T)},${Math.round((H.y + H.h) / T)} computer ${Math.round(A.x / T)},${Math.round((A.y + A.h) / T)}` + (heist ? ` sack ${st.sack.s}${st.sack.who}` : ''); }
          const bub = CPU.bubbles[1 - human]; if (bub && bub.t > 0) run.said[bub.text] = (run.said[bub.text] || 0) + P.DT;
          if (heist && A.alive && A.grounded) { const d = Math.sign(A.input.right - A.input.left); if (d && d !== run.turn) { if (run.turn && t - (run.turnT || 0) < 0.25) { run.turns++; const c = Math.round(A.x / T / 4) * 4; run.turnAt = run.turnAt || {}; run.turnAt[c] = (run.turnAt[c] || 0) + 1; } run.turn = d; run.turnT = t; } }
          if (heist) { // why the computer fell: from where it jumped, with or without the sack, or who pushed it
            const m = MODES.heist, d = G.mst.down[1 - human]; if (A.stun > 0) run.shove = t; if (A.grounded) { run.off = (A.x / T).toFixed(1) + ' v' + Math.round(A.vx) + (m.held() === A.id ? ' with sack' : ''); run.offH = m.held() === A.id; } else if (!run.offH && m.held() === A.id && !/caught/.test(run.off)) run.off += ' caught in the air';
            if (d && !run.down) run.falls.push(Math.round(d.x0 / T) + (t - (run.shove || -9) < 1.3 ? ' pushed' : ' from ' + run.off)); run.down = !!d;
          }
          for (const z of G.players) if (!isFinite(z.x + z.y + z.vx + z.vy) || z.y > 5000 || z.x < -3000) run.bad = 'left the world: ' + z.name + ' ' + z.x + ',' + z.y;
          if (t - run.at > stuck) { run.bad = 'STUCK since ' + run.worstAt; return true; }
        }
        return G.mode !== 'play';
      };
      window.__i = i;
    }, { code, style, human, seed: r, sk, from });
    let done = false, t = 0; const lines = [];
    while (!done && t < 700) {
      done = await p.evaluate(({ s, stuck, draw, watch }) => { const P = window.__pipbo, d = window.__go(Math.round(s / P.DT), stuck, watch); if (draw) { if (P.updateParticles) P.updateParticles(1 / 60); P.render(1 / 60); } return d; }, { s: draw || 5, stuck: stuckT || (code === '19-4' ? 90 : 45), draw, watch: watch && watch.split(',').map(Number) }); t += draw || 5;
      if (trace && Math.round(t / (draw || 5)) % trace === 0) lines.push(await p.evaluate(({ t }) => { const st = G.mst, H = G.players; return t + 's ' + H.map(q => `${(q.x / T).toFixed(1)},${((q.y + q.h) / T).toFixed(1)}${q.grounded ? 'g' : 'a'}${q.alive ? '' : 'X'}`).join('  ') + ' ' + (st.part ?? st.phase ?? st.ph) + (st.sack ? ' sack ' + st.sack.s + st.sack.who + ' ' + (st.sack.x / T).toFixed(1) : '') + (st.rex ? ' rex ' + st.rex.st + st.rex.n : '') + ' ' + CPU.bubbles.map(b => (b && b.t > 0 ? '"' + b.text + '"' : '')).join(''); }, { t }));
      if (film && Math.round(t) % 6 === 0) fs.writeFileSync(path.join(film, `${code}-${String(r).padStart(2, '0')}-${style}-${String(Math.round(t)).padStart(3, '0')}.jpg`), Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.8))).split(',')[1], 'base64'));
    }
    const q = await p.evaluate(() => { const r = G.results[window.__i], u = window.__run; return { mode: G.mode, res: r && { kind: r.kind, winner: r.winner, rounds: r.rounds, falls: r.falls, time: Math.round(r.time), medal: r.medal && ['none', 'bronze', 'silver', 'gold'][r.medal.tier] }, simT: Math.round(u.n * window.__pipbo.DT), worst: Math.round(u.worst), worstAt: u.worstAt, bad: u.bad, turns: u.turns, turnAt: Object.entries(u.turnAt || {}).filter(e => e[1] > 11).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => ` (${n} near ${c})`).join(''), falls: u.falls.join(', '), said: Object.entries(u.said).map(([k, v]) => k + ' ' + v.toFixed(0) + 's').join(', '), cpu: [...CPU.errs], log: u.log }; });
    const fault = q.bad || (!q.res ? 'NOT FINISHED' : '') || (q.cpu.length ? 'computer: ' + q.cpu.join(',') : '') || (errs.length ? 'error: ' + [...new Set(errs)].join(' | ').slice(0, 500) : ''); if (fault) clean = 0; else best = Math.max(best, ++clean);
    if (lines.length) console.log(lines.join('\n')); if (q.log) console.log(q.log.join('\n'));
    console.log(`${code} run ${String(r).padStart(2)} ${style.padEnd(6)} as ${['Pip', 'Bo '][human]}${code === '19-4' ? ' vs ' + sk.padEnd(6) : ''} ${fault ? 'FAULT ' + fault : 'clean'}  ${q.res ? (q.res.kind === 'versus' ? `won by ${q.res.winner < 0 ? 'nobody' : q.res.winner === human ? 'the person' : 'the computer'} ${(q.res.rounds || []).join('-')}` : `${q.res.time}s, falls ${q.res.falls}, ${q.res.medal}`) : ''} [longest halt ${q.worst}s: ${q.worstAt}]${q.falls ? ' computer fell at ' + q.falls : ''}${q.turns ? ' dithers ' + q.turns + q.turnAt : ''}${q.said ? ' says: ' + q.said : ''}  (${q.simT}s in ${Math.round((Date.now() - t0) / 1000)}s)`);
  }
  console.log(`${code}: ${clean} clean runs in a row at the end, ${best} at best, of ${runs}`);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
