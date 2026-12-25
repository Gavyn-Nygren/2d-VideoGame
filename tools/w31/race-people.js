#!/usr/bin/env node
// 31-4 Snail Race: whole matches of the computer opponent against person-like players.
//   ace     as good, 0.12 s late, and mashes at the top of a long hill so that the snail rolls
//   good    taps up to the line, steers round things, 0.2 s late        kid     taps too fast in fits, steers late, forgets half of the things
//   mash    hammers the key and never looks                             hold    keeps the key down      line   taps well but never steers
//   slow    taps lazily, looks away for 2 to 4 s now and then           wander  steers up and down all the time
//   reader  does only what the screen says                              idle    never touches the controller       chaos   any keys
// Usage: node tools/w31/race-people.js [--styles=good,mash] [--side=0,1] [--seeds=1-3] [--skill=easy,normal,hard] [--jobs=4] [--log=T0:T1:EVERY] [--quiet]
//        [--draw=0.5] over http with painters and light, a picture drawn every 0.5 s   [--shots=dir] one saved every 12 s (--every=2: every 2 s, --view=1600x900: larger)
// Prints the rounds, who won and how long it took; at the end how often the person won in each style and difficulty. A match is bad when it has no
// end, on an error, when a number is lost, when a snail stands still for 8 s although its player taps, or when the computer changes paths to and fro.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, quiet = args.includes('--quiet');
const ALL = ['ace', 'good', 'kid', 'mash', 'hold', 'line', 'slow', 'wander', 'reader', 'idle', 'chaos'], styles = opt('styles', ALL.join()).split(','), sides = opt('side', '0,1').split(',').map(Number), skills = opt('skill', 'normal').split(','), max = +opt('max', 700), log = opt('log', '-1:-1:1').split(':').map(Number);
const seeds = opt('seeds', '1').split(',').flatMap(s => { const [a, b = a] = s.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }), jobs = seeds.flatMap(seed => skills.flatMap(skill => styles.flatMap(style => sides.map(side => ({ style, side, seed, skill })))));

const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' }, root = path.resolve(__dirname, '../..'), draw = +opt('draw', 0), shots = opt('shots', ''), every = +opt('every', 12), view = opt('view', '960x540').split('x').map(Number);
// --draw: the real thing over http, with the painters in the background, the light and the picture
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); s.listen(0, () => ok(s)); });

async function play({ style, side, seed, skill, max, log, draw, shots, every }) {
  const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.mode === 'snailrace'), R = Math.random, DT = P.DT, KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'];
  window.__seed(seed * 104729 + side * 77 + style.length * 1301 + style.charCodeAt(1) * 17 + skill.length * 7); G.manual = true; G.cpuOn = [side !== 0, side !== 1]; P.CPU.skillOf = [side ? skill : null, side ? null : skill]; P.CPU.errs.clear();
  let t = 0, tap = 0, next = 0, w = null, pause = 0, look = 0, row = 1, fit = 0, seen = [], hush = {}; const pr = HUD.prompt; HUD.prompt = function (id, what, str, o) { if (id === side) seen.push([what, str]); return pr.call(this, id, what, str, o); };
  const read = () => { seen = []; const g = ctx; ctx = Quill.none.getContext('2d'); try { drawHook('hud'); drawHook('drawTop'); } finally { ctx = g; HUD.pts.length = 0; } };
  const person = dt => {
    t += dt; tap -= dt; next -= dt; look -= dt; const st = G.mst, k = {}; if (!st || !st.pl || matchFrozen()) return k; const q = st.pl[side], pl = P.MODES.snailrace.plan(st, side, 300);
    const steer = (late, miss) => { if (look <= 0) { look = late; const bad = r => { const n = pl.near[r], g = pl.good[r]; if (n && !(n.q.i in hush)) hush[n.q.i] = R() < miss; return (n && !hush[n.q.i] ? 200 - n.d * 0.3 : 0) + Math.abs(r - q.row) * 12 - (g ? 25 : 0); }; row = [0, 1, 2].sort((a, b) => bad(a) - bad(b))[0]; } if (Math.floor(t * 6) % 2 === 0) { if (row < q.row) k.up = true; else if (row > q.row) k.down = true; } };
    const tapTo = (part, gap) => { if (tap <= 0 && (pl.boat || pl.v < pl.line * part) && !pl.hide) { k.act = true; tap = gap * (0.8 + R() * 0.5); } }, hammer = () => { if (tap <= 0) { k.act = true; tap = 0.1 + R() * 0.05; } };
    if (style === 'idle') return k; if (style === 'hold') return { act: true }; if (style === 'mash') { hammer(); return k; }
    if (style === 'ace') { steer(0.12, 0.03); if (pl.hill >= 9 && pl.slope > 0.06 && !pl.boat) hammer(); else tapTo(0.94, 0.12); return k; }
    if (style === 'good') { steer(0.2, 0.08); tapTo(0.93, 0.15); return k; } if (style === 'line') { tapTo(0.93, 0.15); return k; }
    if (style === 'kid') { if (next <= 0) { fit = fit ? 0 : 1; next = fit ? 1 + R() * 1.5 : 2 + R() * 3; } steer(0.4, 0.5); if (fit) hammer(); else tapTo(0.9, 0.2); return k; }
    if (style === 'slow') { if (pause > 0) { pause -= dt; return {}; } if (next <= 0) { pause = 2 + R() * 2; next = 6 + R() * 8; } steer(0.45, 0.2); tapTo(0.85, 0.24); return k; }
    if (style === 'wander') { if (next <= 0) { next = 0.3 + R() * 0.6; w = R() < 0.5 ? 'up' : 'down'; } if (next > 0.15) k[w] = true; tapTo(0.9, 0.17); return k; }
    if (style === 'reader') { if (next <= 0) { next = 0.25; read(); w = {}; for (const [a, s] of seen) for (const z of Array.isArray(a) ? [a[Math.floor(R() * a.length)]] : [a]) w[z] = true; } if (next > 0.12) Object.assign(k, w); return k; }
    if (next <= 0) { next = 0.1 + R() * 0.6; w = Object.fromEntries(KEYS.map(z => [z, R() < 0.35])); } return w;
  };
  delete G.results[i]; P.loadLevel(i); G.introT = 0; const pics = []; if (draw) { document.getElementById('overlay').style.display = 'none'; for (let k = 0; k < 400 && Painters.on && Painters.tasks.size === 0; k++) await new Promise(q => setTimeout(q, 20)); }
  const C = 1 - side, out = [], rounds = [], bad = []; let n = 0, phase = '', sum = 0, stood = [0, 0], since = 0, flips = 0, last = 0, lastT = -9, live = 0, far = 0;
  while (n < max / DT && G.mode === 'play') {
    for (let j = 0; j < 480 && G.mode === 'play'; j++, n++) {
      if (G.mode === 'play') cpuApply(G.players[side], person(DT)); P.step(DT); const st = G.mst, m = G.match, now = n * DT; if (n % 6 === 0) updateParticles(DT * 6); if (draw && n % Math.round(draw / DT) === 0) { G.clock += draw; for (const p of G.players) P.heroAnim(p); render(DT); if (shots && Math.round(now / draw) % Math.round(every / draw) === 1 % Math.round(every / draw)) { render(DT); pics.push([now, canvas.toDataURL('image/jpeg', 0.8)]); } if (n % Math.round(4 * draw / DT) === 0) await new Promise(q => setTimeout(q, 0)); } if (!st || !st.pl) continue;
      if (m.phase !== phase) { phase = m.phase; if (phase === 'live') { since = now; hush = {}; } if (phase === 'end') rounds.push((now - since).toFixed(0) + 's ' + (['Pip', 'Bo'][m.end.winner] || 'tie') + ' by ' + Math.abs(st.pl[0].x - st.pl[1].x).toFixed(0)); }
      if (phase !== 'live') continue; live += DT; const a = st.pl[C], l = P.CPU.last[C.toString()] || {}, d = l.up ? -1 : l.down ? 1 : 0;
      if (d) { if (last && d !== last && now - lastT < 0.35) flips++; last = d; lastT = now; }
      for (const q of st.pl) { if (![q.x, q.y, q.v, q.ry].every(Number.isFinite)) { bad.push('a number lost at ' + now.toFixed(0)); n = 1e9; } if (q.v < 4 && !q.taxi && !(q.id === side && style === 'idle')) { if ((stood[q.id] += DT) > 8) { bad.push(['Pip', 'Bo'][q.id] + ' stood still for 8 s at ' + now.toFixed(0) + ' s, x ' + q.x.toFixed(0)); stood[q.id] = -1e9; } } else stood[q.id] = Math.max(stood[q.id] < -1 ? stood[q.id] : 0, stood[q.id] < -1 ? stood[q.id] : 0); }
      if (n % 60 === 0) { far = Math.max(far, Math.abs(st.pl[0].x - st.pl[1].x)); sum = (sum * 31 + Math.round(st.pl[0].x * 7 + st.pl[1].x * 3)) % 1000000007; }
      if (now >= log[0] && now <= log[1] && n % Math.max(1, Math.round(log[2] / DT)) === 0) out.push(now.toFixed(2) + ' ' + st.pl.map(q => q.x.toFixed(0) + ' v' + q.v.toFixed(0) + ' r' + q.row + (q.hide > 0 ? ' hid' : '') + (q.boat ? ' boat' : '') + (q.air ? ' air' : '') + (q.munch > 0 ? ' munch' : '') + (q.taxi ? ' taxi' : '')).join(' | '));
    }
    await new Promise(q => setTimeout(q, 0));
  }
  HUD.prompt = pr; const r = G.results[i]; if (!r) bad.push('NO END'); if (flips / (live / 60) > 8) bad.push('the computer changes paths to and fro ' + (flips / (live / 60)).toFixed(1) + ' times a minute');
  return { pics, time: n * DT, rounds, won: r ? r.winner : -9, bad: bad.concat([...P.CPU.errs]), out, sum, far };
}

(async () => {
  const web = draw ? await serve() : null, browser = await chromium.launch(), tally = {}, ways = new Set(), times = []; let good = 0, n = 0;
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: view[0], height: view[1] } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => (m.type() === 'error' || /Lighting is off|is not defined|threw/.test(m.text())) && errs.push(m.text().slice(0, 300)));
    await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let r = gen(1); window.__seed = n => { r = gen(n >>> 0 || 1); }; Math.random = () => r(); window.requestAnimationFrame = () => 0; });
    await page.goto(web ? 'http://localhost:' + web.address().port + '/index.html' : 'file://' + path.join(root, 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    while (jobs.length) {
      const job = jobs.shift(); errs.length = 0; const r = await page.evaluate(`(${play})(${JSON.stringify(Object.assign({ max, log, draw, every, shots: !!shots }, job))})`), why = r.bad.concat(errs[0] ? ['ERR ' + errs[0]] : []); n++; if (!why.length) good++; if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const [t, d] of r.pics) fs.writeFileSync(path.join(shots, `snailrace-${job.skill}-${job.style}${job.side}-s${job.seed}-${String(Math.round(t)).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); } ways.add(JSON.stringify(job.skill + job.style + job.side) + r.sum); times.push(r.time);
      const k = job.skill + ' ' + job.style; tally[k] = tally[k] || [0, 0]; tally[k][1]++; if (r.won === job.side) tally[k][0]++;
      if (!quiet || why.length) console.log(`${job.skill} ${job.style.padEnd(6)} ${['Pip', 'Bo '][job.side]} s${job.seed} ${r.time.toFixed(0)} s, ${r.won === job.side ? 'person' : r.won < 0 ? 'nobody' : 'computer'} wins | ${r.rounds.join(', ')} | furthest apart ${r.far.toFixed(0)}${why.length ? '\n   BAD ' + why.join('\n   BAD ') : ''}`); for (const l of r.out) console.log('   ' + l);
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, work)); await browser.close(); if (web) web.close();
  for (const s of skills) console.log(s + ': the person won ' + Object.entries(tally).filter(q => q[0].startsWith(s + ' ')).map(([k, v]) => k.slice(s.length + 1) + ' ' + v.join(' of ')).join(', ')); times.sort((a, b) => a - b); console.log(`a match takes ${times[0].toFixed(0)} / ${times[times.length >> 1].toFixed(0)} / ${times[times.length - 1].toFixed(0)} s`);
  console.log(`--- ${good} of ${n} matches without a fault, ${ways.size} different ones`); process.exitCode = good === n ? 0 : 1;
})();
