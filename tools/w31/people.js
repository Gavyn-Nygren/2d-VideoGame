#!/usr/bin/env node
// World 31's three team levels, played by the computer partner beside person-like players. The person's keys come from a
// player who knows the way, a moment late, and are then spoiled in the manner of a style:
//   good    0.15 to 0.3 s late                                slow    half a second late, looks away for 2 to 5 s now and then
//   kid     late, wrong keys now and then, forgets to duck    ahead   runs on to the right, looks what to do only after some seconds without getting on
//   crowd   goes to wherever the computer is, again and again back    turns round and walks back now and then
//   away    puts the controller down for 12 to 28 s, twice    still   hardly plays: 5 to 9 s of play, then 6 to 20 s of nothing
//   gone    leaves after 15 to 60 s and comes back 40 to 70 s later
//   mash    hammers every key a third of the time             chaos   any keys, held for a while, more than half of the time
//   tail    stays at the computer's heels for a while         lost    runs about, here and there
//   holder  lets go of every key up to a second too late      right   leans on the right key; does the rest only when it goes no further
//   glue    keeps one key down for 3 to 10 s, whatever else it does (▲ held on a dandelion seed flew over half a part)
//   reader  does only what the screen says, else drifts on to the right                 mix   another one of these every 8 to 20 s
// Usage: node tools/w31/people.js [mowrun,antheist,birddash] [--styles=good,slow] [--side=0,1] [--seeds=1,2 or 1-20] [--max=500] [--jobs=3]
//        [--trace=T0:T1:EVERY --expr="st.state"]  a line now and then     [--turns] where the computer turned round on its feet     [--where] where which count went up
//        [--draw=0.5] over http with painters and light, a picture drawn every 0.5 s [--shots=dir] one saved every 12 s (--every=2: every 2 s, --view=1600x900: larger)
//        [--quiet] only the last lines and the runs that went wrong
// A run is bad when the level isn't finished after --max s, on an error, when a number is lost (NaN), when nothing gets on for more than --stall
// (60) s although the person plays (half as much again for those who hardly look: right, chaos, ahead, lost, glue, mix), or when the computer trembles (turns round within a quarter of a second more than 12 times a minute).
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, has = k => args.includes('--' + k);
const ALL = ['good', 'slow', 'kid', 'ahead', 'crowd', 'back', 'away', 'gone', 'still', 'mash', 'chaos', 'tail', 'lost', 'holder', 'right', 'glue', 'reader', 'mix'], modes = (args.find(a => !a.startsWith('--')) || 'mowrun,antheist,birddash').split(',');
const styles = opt('styles', ALL.join()).split(','), sides = opt('side', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').flatMap(s => { const [a, b = a] = s.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const max = +opt('max', 500), stall = +opt('stall', 60), trace = opt('trace', '-1:-1:1').split(':').map(Number), expr = opt('expr', 'st.state');
const jobs = seeds.flatMap(seed => modes.flatMap(mode => styles.flatMap(style => sides.map(side => ({ mode, style, side, seed })))));

const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' }, root = path.resolve(__dirname, '../..'), draw = +opt('draw', 0), shots = opt('shots', ''), every = +opt('every', 12), view = opt('view', '960x540').split('x').map(Number);
// --draw: the real thing over http, with the painters in the background, the light and the picture
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); s.listen(0, () => ok(s)); });

// in the page: one run from start to end
async function play({ mode, style: name, side, seed, max, trace, expr, ALL, draw, shots, every }) {
  const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.mode === mode), R = Math.random, DT = P.DT, KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], cx = p => p.x + p.w / 2, B = P.CPU.brains[mode];
  window.__seed(seed * 104729 + side * 77 + name.length * 1301 + name.charCodeAt(1) * 17); G.manual = true; G.cpuOn = [side !== 0, side !== 1]; P.CPU.skillOf = [side ? 'normal' : null, side ? null : 'normal']; P.CPU.errs.clear();
  const KINDS = ALL.filter(s => s !== 'mix'); let style = name === 'mix' ? KINDS[Math.floor(R() * KINDS.length)] : name, change = 8 + R() * 12, t = 0, wild = null, next = 1 + R() * 3, pause = 0, spell = 4 + R() * 6, free = true, best = -1e9, bestT = 0, comply = 0, seen = [];
  const late = { good: 0.15 + R() * 0.15, slow: 0.4 + R() * 0.25, kid: 0.25 + R() * 0.2 }, off = name === 'gone' ? [15 + R() * 45].map(a => [a, a + 40 + R() * 30]) : [10 + R() * 25, 55 + R() * 50].map(a => [a, a + 12 + R() * 16]), queue = [], held = {}, patience = 2 + R() * 3, deaf = R() < 0.6;
  if (mode === 'antheist') for (const k of ['tail', 'crowd']) if (style === k) style = 'back'; // (both have hold of one crumb: nobody can come closer)
  const pr = HUD.prompt; HUD.prompt = function (id, what, str, o) { if (id === side) seen.push([what, str]); return pr.call(this, id, what, str, o); };
  const read = () => { seen = []; const g = ctx; ctx = Quill.none.getContext('2d'); try { drawHook('hud'); drawHook('drawTop'); } finally { ctx = g; HUD.pts.length = 0; } };
  const rnd = (n, k) => Object.fromEntries(KEYS.map(z => [z, R() < k])), timed = (a, b, fn) => { if (next <= 0) { next = a + R() * b; wild = fn(); } return wild; };
  const gone = () => (style === 'away' || style === 'gone') && off.some(([a, b]) => t > a && t < b), person = (p, o, dt) => {
    if (G.mst.waiting && !gone() && !(style === 'still' && !free && spell > 0)) { t += dt; spell -= dt; return Math.floor(t * 2) % 4 === 0 ? { right: true } : {}; } // (it says 'taking a break' on the screen: press something)
    t += dt; next -= dt; const q = G.players[1 - side];
    if (name === 'mix' && (change -= dt) <= 0) { style = KINDS[Math.floor(R() * KINDS.length)]; change = 8 + R() * 12; wild = null; next = 0; free = false; spell = 0; }
    queue.push(o); const wait = late[style] || 0.2; let k = {}; while (queue.length > wait / dt) k = queue.shift(); const keys = KEYS.some(z => k[z]);
    if (style === 'good') return k;
    if (style === 'slow') { if (pause > 0) { pause -= dt; return {}; } if (next <= 0) { pause = 2 + R() * 3; next = 6 + R() * 7; } return k; }
    if (style === 'kid') { const w = timed(0.3, 1.2, () => (R() < 0.12 ? rnd(6, 0.3) : null)); return w || (deaf && k.down ? Object.assign({}, k, { down: Math.floor(t / 2) % 2 === 0 }) : k); }
    if (style === 'away' || style === 'gone') return gone() ? {} : k;
    if (style === 'glue') { const w = timed(3, 7, () => (wild && Object.keys(wild).length ? {} : { [KEYS[Math.floor(R() * KEYS.length)]]: true })); return Object.assign({}, k, w); } // (one key stays down for some seconds, whatever else it does)
    if (style === 'holder') { for (const z of KEYS) { if (k[z]) held[z] = t + 0.25 + R() * 0.75; } return Object.fromEntries(KEYS.map(z => [z, held[z] > t])); }
    if (style === 'reader') { if (timed(0.2, 0.2, () => { read(); const w = {}; for (const [a, s] of seen) for (const z of Array.isArray(a) ? [a[Math.floor(R() * a.length)]] : [a]) if (!/let go/i.test(s)) w[z === 'hop' ? 'jump' : z] = /hold|stay|low|lid|pinch|bend/i.test(s) ? 'hold' : true; return Object.keys(w).length ? w : R() < 0.75 ? { right: true } : {}; })) { const w = Object.assign({}, wild); if (next < 0.08) for (const z of ['act', 'jump']) if (w[z] === true) delete w[z]; return w; } }
    if (style === 'ahead' || style === 'right') { if (cx(p) > best + 20) { best = cx(p); bestT = t; } if (comply > 0) { comply -= dt; return k; } if (t - bestT > patience + (style === 'right' ? 2 : 0)) { comply = 3 + R() * 5; bestT = t + comply; } return style === 'right' ? { right: true } : { right: true, jump: k.jump || (p.grounded && Math.abs(p.vx) < 20 && Math.floor(t * 4) % 2 === 0) }; }
    if (['tail', 'lost', 'still'].includes(style)) { spell -= dt; if (spell <= 0) { free = !free; spell = style === 'still' ? (free ? 5 + R() * 4 : 6 + R() * 14) : style === 'tail' ? (free ? 8 + R() * 6 : 10 + R() * 12) : free ? 6 + R() * 7 : 3 + R() * 5; } if (free) return k; if (style === 'still') return {}; if (style === 'tail') { const d = cx(q) - cx(p); return { left: d < -8, right: d > 8, jump: q.y < p.y - 20 && Math.floor(t * 3) % 2 === 0, act: k.act }; } return timed(0.4, 1.6, () => { const d = R(); return { left: d < 0.45, right: d > 0.55, jump: R() < 0.3, up: R() < 0.2, down: R() < 0.15, act: R() < 0.2 }; }) || {}; }
    if (style === 'chaos') { const w = timed(0.15, 1.1, () => (R() < 0.6 ? rnd(6, 0.35) : null)); return w || k; }
    if (style === 'mash') { const w = timed(0.1, 0.7, () => (R() < 0.33 ? { hammer: rnd(6, 0.45) } : null)); return w ? Object.fromEntries(KEYS.map(z => [z, w.hammer[z] && Math.floor(t * 9) % 2 === 0])) : k; }
    if (style === 'crowd') { const w = timed(0.5, 1.4, () => (R() < 0.3 ? 1 : null)); if (!w) return k; const d = cx(q) - cx(p); return { left: d < -6, right: d > 6, act: k.act, jump: q.y < p.y - 20 && Math.floor(t * 3) % 2 === 0 }; }
    if (style === 'back') { const w = timed(0.5, 1.6, () => (R() < 0.24 ? { left: true, jump: R() < 0.2 } : null)); return w && keys ? w : k; }
    return k;
  };
  // the person's own thoughts are those of somebody who goes ahead (not of a computer that waits for its person)
  const own = {}, press = () => { const p = G.players[side], info = Object.assign(cpuInfo(p), { partnerCpu: true }); if (!own.ready) { own.ready = true; if (B.reset) B.reset(own, p, info); } cpuApply(p, G.mode === 'play' ? person(p, B.think(own, p, G.players[1 - side], DT, info) || {}, DT) : {}); };
  delete G.results[i]; P.loadLevel(i); G.introT = 0;
  const pics = []; if (draw) { document.getElementById('overlay').style.display = 'none'; for (let k = 0; k < 400 && Painters.on && Painters.tasks.size === 0; k++) await new Promise(q => setTimeout(q, 20)); }
  const C = G.players[1 - side], out = [], where = {}, turns = {}, bad = []; let n = 0, brk = 0, dir = 0, dirT = -9, nT = 0, sum = 0, front = -1e9, frontT = 0, worst = 0, worstAt = '', old = {}, state = '';
  const at = () => G.players.map(p => Math.round(cx(p)) + ',' + Math.round(p.y + p.h)).join(' | '), steps = Math.round(max / DT);
  while (n < steps && G.mode === 'play') {
    for (let k = 0; k < 480 && G.mode === 'play'; k++, n++) {
      press(); P.step(DT); const now = n * DT, st = G.mst, l = P.CPU.last[C.id] || {}, d = l.left ? -1 : l.right ? 1 : 0; if (n % 6 === 0) updateParticles(DT * 6);
      if (d) { if (dir && d !== dir && now - dirT < 0.25) { nT++; const w = (st.state || '') + ' ' + Math.round(cx(C) / 100) * 100; turns[w] = (turns[w] || 0) + 1; } dir = d; dirT = now; }
      if (st.waiting) brk += DT; if (n % 40 === 0) { const s = st.stats || {}; for (const z in s) if (typeof s[z] === 'number') { if (s[z] > (old[z] || 0)) { const w = z + '@' + Math.round(cx(G.players[side]) / 200) * 200; where[w] = (where[w] || 0) + s[z] - (old[z] || 0); } old[z] = s[z]; }
        const f = Math.min(...G.players.map(cx)), m = (st.state || '') + (st.part || 0) + (st.tug ? 'tug' + Math.round(st.tug.p !== undefined ? st.tug.p * 20 : 0) : '') + (st.fed !== undefined ? st.fed : '') + (st.state === 'nest' ? s.fed || st.chicks.map(c => c.fed || c.n || 0).join() : ''); if (f > front + 60 || m !== state) { front = Math.max(f, m !== state ? -1e9 : front); state = m; frontT = now; } if (now - frontT > worst) { worst = now - frontT; worstAt = at() + ' ' + m; }
        sum = (sum * 31 + Math.round(cx(G.players[side]) * 7 + cx(C) * 3)) % 1000000007; for (const p of G.players) if (!Number.isFinite(p.x + p.y)) { bad.push('NaN at ' + now.toFixed(0)); n = steps; } }
      if (draw && n % Math.round(draw / DT) === 0) { G.clock += draw; for (const p of G.players) P.heroAnim(p); render(DT); if (shots && Math.round(now / draw) % Math.round(every / draw) === 1 % Math.round(every / draw)) { render(DT); pics.push([now, canvas.toDataURL('image/jpeg', 0.8)]); } if (n % Math.round(4 * draw / DT) === 0) await new Promise(q => setTimeout(q, 0)); }
      if (now >= trace[0] && now <= trace[1] && n % Math.max(1, Math.round(trace[2] / DT)) === 0) { const last = z => KEYS.filter(q => (P.CPU.last[z] || {})[q]).join('+'); out.push(now.toFixed(2) + ' ' + at() + ' ' + last(0) + ' | ' + last(1) + ' ' + JSON.stringify(eval(expr))); }
    }
    await new Promise(q => setTimeout(q, 0));
  }
  HUD.prompt = pr; const res = G.results[i], errs = [...P.CPU.errs];
  return { pics, time: res ? res.time : 0, medal: res && res.medal ? ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier] : '', out, at: at() + ' ' + state, where, turns, brk, jitter: nT / (n * DT / 60), sum, worst, worstAt, bad: bad.concat(errs), stats: old };
}

(async () => {
  const web = draw ? await serve() : null, browser = await chromium.launch(), ways = new Set(), tally = {}, spots = {}; let good = 0, n = 0;
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: view[0], height: view[1] } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => (m.type() === 'error' || /Lighting is off|is not defined|threw/.test(m.text())) && errs.push(m.text().slice(0, 300)));
    await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let r = gen(1); window.__seed = n => { r = gen(n >>> 0 || 1); }; Math.random = () => r(); window.requestAnimationFrame = () => 0; });
    await page.goto(web ? 'http://localhost:' + web.address().port + '/index.html' : 'file://' + path.join(root, 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    while (jobs.length) {
      const job = jobs.shift(); errs.length = 0; const r = await page.evaluate(`(${play})(${JSON.stringify(Object.assign({ max: job.style === 'still' ? max * 1.5 : max, trace, expr, ALL, draw, every, shots: !!shots }, job))})`), why = [!r.time && 'NOT DONE at ' + r.at, r.brk > 1 && ['good', 'slow', 'kid', 'holder'].includes(job.style) && 'THE LEVEL TOOK A BREAK although somebody plays: ' + r.brk.toFixed(0) + ' s', r.worst > (['right', 'chaos', 'ahead', 'lost', 'glue', 'mix'].includes(job.style) ? stall * 1.5 : stall) && !['away', 'gone', 'still'].includes(job.style) && 'STUCK ' + r.worst.toFixed(0) + ' s at ' + r.worstAt, r.jitter > 12 && 'TREMBLES ' + r.jitter.toFixed(0) + ' a minute', ...r.bad, errs[0] && 'ERR ' + errs[0]].filter(Boolean);
      if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const [t, d] of r.pics) fs.writeFileSync(path.join(shots, `${job.mode}-${job.style}${job.side}-s${job.seed}-${String(Math.round(t)).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
      n++; if (!why.length) good++; ways.add(job.mode + job.side + job.style + r.sum); (tally[job.mode] = tally[job.mode] || []).push(r.time); for (const k in r.where) { const key = job.mode + ' ' + k; spots[key] = (spots[key] || 0) + r.where[k]; }
      if (!has('quiet') || why.length) console.log(`${job.mode} ${job.style.padEnd(6)} ${['Pip', 'Bo '][job.side]} s${job.seed} ${r.time ? r.time.toFixed(0) + ' s ' + r.medal : '-'} | longest halt ${r.worst.toFixed(0)} s, turns ${r.jitter.toFixed(1)}, breaks ${r.brk.toFixed(0)} s | ${Object.entries(r.stats).filter(q => q[1]).map(q => q.join(' ')).join(', ').slice(0, 150)}${why.length ? '\n   BAD ' + why.join('\n   BAD ') : ''}`);
      if (has('turns')) console.log('   turns: ' + Object.entries(r.turns).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => v + ' at ' + k).join(', ')); for (const l of r.out) console.log('   ' + l);
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: +opt('jobs', 3) }, work)); await browser.close(); if (web) web.close();
  for (const m in tally) { const a = tally[m].filter(Boolean).sort((p, q) => p - q); console.log(`${m}: ${a.length} of ${tally[m].length} finished, ${a.length ? a[0].toFixed(0) + ' / ' + a[a.length >> 1].toFixed(0) + ' / ' + a[a.length - 1].toFixed(0) + ' s (fastest, middle, slowest)' : ''}`); }
  if (has('where')) for (const m of modes) console.log(m + ': ' + Object.entries(spots).filter(q => q[0].startsWith(m)).sort((a, b) => b[1] - a[1]).slice(0, 60).map(q => q[0].slice(m.length + 1) + ' ' + q[1]).join(', '));
  console.log(`--- ${good} of ${n} runs without a fault, ${ways.size} different ones`); process.exitCode = good === n ? 0 : 1;
})();
